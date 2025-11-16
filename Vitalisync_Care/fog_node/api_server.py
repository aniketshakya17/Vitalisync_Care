import os
import json
from datetime import datetime, timezone
from typing import Optional, Dict, Any

import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from joblib import load
import requests

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "health_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "scaler.joblib")
COLS_PATH = os.path.join(BASE_DIR, "feature_columns.json")

BACKEND_URL = os.environ.get("BACKEND_URL", "http://localhost:5000")
API_KEY = os.environ.get("FOG_API_KEY", "my_secret_key")
ALERT_ENDPOINT = f"{BACKEND_URL}/api/alerts"

app = FastAPI(title="Fog Node Inference API", version="1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load artifacts at startup
try:
    model = load(MODEL_PATH)
    scaler = load(SCALER_PATH)
    with open(COLS_PATH, "r", encoding="utf-8") as f:
        FEATURE_COLUMNS = json.load(f)
except Exception as e:
    model = None
    scaler = None
    FEATURE_COLUMNS = None
    print(f"[Fog API] Warning: failed to load artifacts: {e}")


@app.get("/health")
async def health():
    return {"ok": True, "service": "fog-node", "time": datetime.now(timezone.utc).isoformat()}


def build_features(payload: Dict[str, Any]) -> pd.DataFrame:
    """Map incoming patient data into the trained feature space."""
    if FEATURE_COLUMNS is None or scaler is None:
        raise HTTPException(status_code=500, detail="Artifacts not loaded. Run preprocessing and training.")

    # Start with zeros for all expected columns
    row: Dict[str, Any] = {c: 0.0 for c in FEATURE_COLUMNS}

    # Map common vitals directly if present
    mapping = {
        "age": "age",
        "heart_rate": "heart_rate",
        "hr": "heart_rate",
        "spo2": "spo2",
        "systolic_bp": "systolic_bp",
        "diastolic_bp": "diastolic_bp",
        "trestbps": "systolic_bp",
        "thalach": "heart_rate",
    }

    for src, dst in mapping.items():
        if src in payload and dst in row and payload[src] is not None:
            try:
                row[dst] = float(payload[src])
            except Exception:
                pass

    # Any one-hot categorical columns cannot be generated without known categories; leave 0
    X_df = pd.DataFrame([row], columns=FEATURE_COLUMNS)
    # Scale
    X_scaled = scaler.transform(X_df.values)
    return pd.DataFrame(X_scaled, columns=FEATURE_COLUMNS)


def rule_based_triage(data: Dict[str, Any]) -> Dict[str, Any]:
    """Simple rule-based triage using vitals and symptoms text.

    Returns a dict with keys: case_type, specialization, reason.
    """
    symptoms_text = (data.get("symptoms") or data.get("reason") or "").lower()
    age = data.get("age")
    heart_rate = data.get("heart_rate") or data.get("hr")
    spo2 = data.get("spo2")
    systolic_bp = data.get("systolic_bp") or data.get("trestbps")
    diastolic_bp = data.get("diastolic_bp")

    case_type = "NON-EMERGENCY"
    specialization = "No doctor specialist required"
    base_reason = "Vitals appear normal."

    # Helper predicates
    def low_spo2():
        return spo2 is not None and spo2 < 92

    def very_low_spo2():
        return spo2 is not None and spo2 < 90

    def high_hr():
        return heart_rate is not None and heart_rate > 120

    def abnormal_bp():
        return (
            (systolic_bp is not None and (systolic_bp < 90 or systolic_bp > 180)) or
            (diastolic_bp is not None and (diastolic_bp < 50 or diastolic_bp > 110))
        )

    # Text-based triggers
    chest_pain = "chest pain" in symptoms_text or "chest tight" in symptoms_text
    breathing_problem = "breath" in symptoms_text or "breathing" in symptoms_text or "shortness of breath" in symptoms_text
    fainting_or_seizure = "faint" in symptoms_text or "seizure" in symptoms_text or "loss of consciousness" in symptoms_text
    stomach_pain = "stomach" in symptoms_text or "abdominal" in symptoms_text
    fever_or_infection = "fever" in symptoms_text or "infection" in symptoms_text or "flu" in symptoms_text

    # Count abnormal vitals
    abnormal_count = 0
    if high_hr():
        abnormal_count += 1
    if low_spo2():
        abnormal_count += 1
    if abnormal_bp():
        abnormal_count += 1

    # Rule ordering roughly matches the description
    if chest_pain or (very_low_spo2() and high_hr()):
        case_type = "EMERGENCY"
        specialization = "Cardiology"
        base_reason = "Very low oxygen levels and/or abnormal heart rate with chest symptoms."
    elif breathing_problem or (low_spo2() and not chest_pain):
        case_type = "EMERGENCY"
        specialization = "Pulmonology"
        base_reason = "Breathing difficulty and low oxygen levels."
    elif fainting_or_seizure:
        case_type = "EMERGENCY"
        specialization = "Neurology"
        base_reason = "Fainting or seizure-like symptoms."
    elif stomach_pain:
        specialization = "Gastroenterology"
        base_reason = "Stomach or abdominal pain described."
    elif fever_or_infection:
        specialization = "General Medicine"
        base_reason = "Fever or infection symptoms that appear mild."

    # Multiple abnormal vitals escalate to ED
    if abnormal_count >= 2:
        case_type = "EMERGENCY"
        specialization = "Emergency Department"
        base_reason = "Multiple vital signs are outside normal range."

    # Build natural-language reason sentence
    if case_type == "EMERGENCY":
        reason = f"EMERGENCY — Refer to {specialization}. Reason: {base_reason}"
    else:
        reason = f"NON-EMERGENCY — {specialization}. Reason: {base_reason}"

    return {
        "case_type": case_type,
        "specialization": specialization,
        "reason": reason,
    }


def send_alert_to_backend(alert: Dict[str, Any]) -> Optional[int]:
    try:
        res = requests.post(ALERT_ENDPOINT, json=alert, headers={"x-api-key": API_KEY}, timeout=5)
        return res.status_code
    except Exception:
        return None


@app.post("/infer")
async def infer(data: Dict[str, Any], forward: bool = Query(True, description="Forward emergency to backend")):
    """Rule-based triage endpoint used by the backend.

    Accepts patient data and returns EMERGENCY / NON-EMERGENCY plus a human
    explanation. If classified as EMERGENCY and "forward" is true, sends a
    structured alert to the backend so dashboards receive it in real time.
    """

    triage = rule_based_triage(data)
    case_type = triage["case_type"]

    # Build alert payload when emergency
    alert_status = None
    if case_type == "EMERGENCY" and forward:
        alert = {
            "patient_id": str(data.get("patient_id") or "P-LIVE"),
            "age": data.get("age"),
            "heart_rate": data.get("heart_rate") or data.get("hr"),
            "spo2": data.get("spo2"),
            "prediction": "Emergency",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        alert_status = send_alert_to_backend(alert)

    return {
        "case_type": case_type,
        "reason": triage["reason"],
        "specialization": triage["specialization"],
        "alert_forwarded": bool(alert_status and alert_status in (200, 201)),
        "backend_status": alert_status,
    }


@app.post("/forward")
async def forward(alert: Dict[str, Any]):
    """Forward a prepared emergency alert to backend without re-running prediction."""
    if not isinstance(alert, dict):
        raise HTTPException(status_code=400, detail="Invalid alert payload")
    if not alert.get("patient_id"):
        raise HTTPException(status_code=400, detail="Missing patient_id")
    if not alert.get("prediction"):
        alert["prediction"] = "Emergency"
    if not alert.get("timestamp"):
        alert["timestamp"] = datetime.now(timezone.utc).isoformat()
    status = send_alert_to_backend(alert)
    ok = bool(status and status in (200, 201))
    if not ok:
        raise HTTPException(status_code=502, detail=f"Backend forward failed with status {status}")
    return {"ok": True, "status": status}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("FOG_API_PORT", 8000)))
