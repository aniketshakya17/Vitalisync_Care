# Fog Node

Kaggle Dataset → AI Model → Fog Node → MERN Backend → Doctor Dashboard

## Overview

- Runs local AI/ML on patient vitals to detect emergencies.
- Sends only emergency alerts to the MERN backend for instant doctor visibility.
- Reduces latency and bandwidth by deciding at the fog layer.

## Structure

```
fog_node/
├── data/                        # Place Kaggle CSV here
├── preprocess_data.py           # Cleans and prepares dataset
├── train_model.py               # Trains ML model on processed data
├── run_inference.py             # Streams predictions and posts alerts
├── requirements.txt
└── README.md
```

## Dataset

Place a CSV in `fog_node/data/` (e.g., heart disease or patient vitals). If no label column is found, the pipeline synthesizes a binary label using sensible thresholds (e.g., high HR, low SpO2) or outliers.

## Setup

1. `pip install -r fog_node/requirements.txt`
2. `python fog_node/preprocess_data.py`
3. `python fog_node/train_model.py`
4. `python fog_node/run_inference.py`
5. Run your MERN app (backend on port 5000 by default). For a different host, set `BACKEND_URL` env var. Use `FOG_API_KEY` to set the API key.

## API

- Fog → Backend: POST `/api/alerts` with header `x-api-key: my_secret_key` and body:
```
{
  "patient_id": "P001",
  "age": 54,
  "heart_rate": 128,
  "spo2": 87,
  "prediction": "Emergency",
  "timestamp": "2025-11-13T09:00:00Z"
}
```

## Why Fog

Processing near the data source enables sub-second inference and transmits only emergencies to the cloud/backend. This reduces network usage and improves time-to-alert.
