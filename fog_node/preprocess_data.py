import os
import sys
import glob
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from joblib import dump
import json


def find_csv(data_dir: str) -> str:
    files = sorted(glob.glob(os.path.join(data_dir, "*.csv")))
    if not files:
        print(f"No CSV found in {data_dir}")
        sys.exit(1)
    return files[0]


def detect_label_column(df: pd.DataFrame) -> str | None:
    candidates = [
        "label",
        "target",
        "outcome",
        "emergency",
        "is_emergency",
        "y",
    ]
    for c in candidates:
        if c in df.columns:
            return c
    # If a binary column exists, prefer it
    bin_cols = [c for c in df.columns if df[c].dropna().isin([0, 1]).all()]
    return bin_cols[0] if bin_cols else None


def synthesize_label(df: pd.DataFrame) -> pd.Series:
    hr_col = next((c for c in df.columns if c.lower() in ["heart_rate", "hr", "thalach"]), None)
    spo2_col = next((c for c in df.columns if c.lower() in ["spo2", "oxygen_saturation"]), None)
    bp_sys_col = next((c for c in df.columns if c.lower() in ["systolic_bp", "sbp", "trestbps"]), None)

    conds = []
    if hr_col and pd.api.types.is_numeric_dtype(df[hr_col]):
        conds.append(df[hr_col] > 120)
    if spo2_col and pd.api.types.is_numeric_dtype(df[spo2_col]):
        conds.append(df[spo2_col] < 90)
    if bp_sys_col and pd.api.types.is_numeric_dtype(df[bp_sys_col]):
        conds.append(df[bp_sys_col] > 160)

    if conds:
        emergency = np.logical_or.reduce(conds)
        return pd.Series(emergency.astype(int), index=df.index, name="label")
    # Fallback: label rare outliers as emergencies using z-score
    numeric_df = df.select_dtypes(include=[np.number])
    z = (numeric_df - numeric_df.mean()) / (numeric_df.std(ddof=0) + 1e-8)
    outlier = (np.abs(z) > 3).any(axis=1)
    return pd.Series(outlier.astype(int), index=df.index, name="label")


def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(base_dir, "data")
    csv_path = find_csv(data_dir)

    print(f"Loading dataset: {os.path.basename(csv_path)}")
    df = pd.read_csv(csv_path)

    # Drop fully empty columns and rows that are all NaN
    df = df.dropna(axis=1, how="all")
    df = df.dropna(axis=0, how="all").reset_index(drop=True)

    # Basic null imputation for numeric and categorical
    for col in df.columns:
        if pd.api.types.is_numeric_dtype(df[col]):
            df[col] = df[col].fillna(df[col].median())
        else:
            df[col] = df[col].fillna(df[col].mode().iloc[0] if not df[col].mode().empty else "unknown")

    label_col = detect_label_column(df)
    if label_col is None:
        y = synthesize_label(df)
    else:
        y = df[label_col].astype(int)
        df = df.drop(columns=[label_col])
        y.name = "label"

    # Remove obvious non-feature identifiers if present
    drop_ids = ["id", "patient_id", "patientId"]
    for c in drop_ids:
        if c in df.columns:
            df = df.drop(columns=[c])

    # One-hot encode categoricals
    df = pd.get_dummies(df, drop_first=True)

    # Normalize numeric features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(df.values)
    X = pd.DataFrame(X_scaled, columns=df.columns, index=df.index)

    processed = pd.concat([X, y], axis=1)
    out_path = os.path.join(base_dir, "processed_data.csv")
    processed.to_csv(out_path, index=False)

    # Persist artifacts for online inference
    scaler_path = os.path.join(base_dir, "scaler.joblib")
    dump(scaler, scaler_path)
    cols_path = os.path.join(base_dir, "feature_columns.json")
    with open(cols_path, "w", encoding="utf-8") as f:
        json.dump(list(df.columns), f)

    print("Processed sample:")
    print(processed.head(5))
    print(f"Processed shape: {processed.shape}")
    print(f"Saved: {out_path}")
    print(f"Saved scaler: {scaler_path}")
    print(f"Saved feature columns: {cols_path}")


if __name__ == "__main__":
    main()
