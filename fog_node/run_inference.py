import os
import time
import json
from datetime import datetime, timezone
import pandas as pd
import requests
from joblib import load


BACKEND_URL = os.environ.get("BACKEND_URL", "http://localhost:5000")
API_KEY = os.environ.get("FOG_API_KEY", "my_secret_key")
ALERT_ENDPOINT = f"{BACKEND_URL}/api/alerts"


def iter_records(df: pd.DataFrame):
    for i, row in df.iterrows():
        yield i, row


def build_patient_payload(idx: int, row: pd.Series, pred: int):
    # Try to include basic vitals if present
    def find(colnames):
        for c in colnames:
            if c in row.index:
                return row[c]
        return None

    patient_id = f"P{idx:03d}"
    payload = {
        "patient_id": str(row.get("patient_id", patient_id)),
        "age": int(row.get("age", 0)) if pd.notna(row.get("age", None)) else None,
        "heart_rate": float(find(["heart_rate", "hr", "thalach"])) if pd.notna(find(["heart_rate", "hr", "thalach"])) else None,
        "spo2": float(find(["spo2", "oxygen_saturation"])) if pd.notna(find(["spo2", "oxygen_saturation"])) else None,
        "prediction": "Emergency" if int(pred) == 1 else "Normal",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    # Remove None values
    return {k: v for k, v in payload.items() if v is not None}


def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "processed_data.csv")
    model_path = os.path.join(base_dir, "health_model.pkl")

    if not os.path.exists(data_path) or not os.path.exists(model_path):
        print("Missing processed_data.csv or health_model.pkl. Run preprocessing and training first.")
        return

    df = pd.read_csv(data_path)
    if "label" not in df.columns:
        print("processed_data.csv must contain a 'label' column")
        return

    X = df.drop(columns=["label"])  
    model = load(model_path)

    total = 0
    emergencies = 0
    latencies = []

    for idx, row in iter_records(X):
        start = time.perf_counter()
        pred = model.predict([row.values])[0]
        action_time = datetime.now(timezone.utc).isoformat()

        if int(pred) == 1:
            emergencies += 1
            payload = build_patient_payload(idx, row, pred)
            try:
                res = requests.post(ALERT_ENDPOINT, json=payload, headers={"x-api-key": API_KEY}, timeout=5)
                ok = res.status_code in (200, 201)
                print(f"[{action_time}] Predicted emergency ✅ - sent alert ({res.status_code}{'' if ok else ' err'})")
            except Exception as e:
                print(f"[{action_time}] Predicted emergency ✅ - send failed: {e}")
        else:
            print(f"[{action_time}] Normal ℹ")

        elapsed = (time.perf_counter() - start) * 1000
        latencies.append(elapsed)
        total += 1
        time.sleep(2)

    avg_latency = sum(latencies) / len(latencies) if latencies else 0
    summary = {
        "total_records": total,
        "emergency_count": emergencies,
        "avg_latency_ms": round(avg_latency, 2)
    }
    print("Run summary:")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
