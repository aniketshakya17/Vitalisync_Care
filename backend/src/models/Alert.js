import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    patient_id: { type: String, index: true },
    age: { type: Number },
    heart_rate: { type: Number },
    spo2: { type: Number },
    prediction: { type: String, enum: ["Emergency", "Normal"], required: true },
    timestamp: { type: Date, required: true }
  },
  { timestamps: true }
);

export const Alert = mongoose.model("Alert", alertSchema);
