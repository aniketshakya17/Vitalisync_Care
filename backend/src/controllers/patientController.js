import { analyzePatientData } from "../services/aiService.js";
import { Alert } from "../models/Alert.js";
import Joi from "joi";

export async function triage(req, res) {
  try {
    const payload = req.body || {};

    const schema = Joi.object({
      patient_id: Joi.string().trim().min(1).required(),
      age: Joi.number().integer().min(0).optional(),
      heart_rate: Joi.number().min(0).optional(),
      spo2: Joi.number().min(0).max(100).optional(),
      systolic_bp: Joi.number().min(0).optional(),
      diastolic_bp: Joi.number().min(0).optional(),
      symptoms: Joi.string().max(2000).allow("", null).optional()
    })
      .custom((val, helpers) => {
        const hasVitals = ["age", "heart_rate", "spo2", "systolic_bp", "diastolic_bp"].some((k) => val[k] !== undefined && val[k] !== null && val[k] !== "");
        if (!hasVitals && !val.symptoms) {
          return helpers.error("any.custom", { message: "Provide at least one vital or symptoms" });
        }
        return val;
      }, "Require some data");

    const { error, value } = schema.validate(payload, { abortEarly: false, stripUnknown: true });
    if (error) {
      return res.status(400).json({ message: "Validation error", details: error.details.map((d) => d.message) });
    }

    const result = await analyzePatientData(value);

    // Backend fallback: if fog-node did not forward the emergency alert,
    // create and emit an alert directly so doctor dashboards are notified.
    if (result?.case_type === "EMERGENCY" && !result?.alert_forwarded) {
      const alertPayload = {
        patient_id: value.patient_id,
        age: value.age,
        heart_rate: value.heart_rate,
        spo2: value.spo2,
        prediction: "Emergency",
        timestamp: new Date()
      };

      try {
        const alert = await Alert.create(alertPayload);
        const sock = req.app.get("socket");
        if (sock?.io) {
          sock.io.emit("newAlert", alert);
        }
        result.alert_forwarded = true;
        result.backend_status = 201;
      } catch {
        // If fallback fails, we still return the triage result
      }
    }

    return res.status(200).json(result);
  } catch (e) {
    return res.status(500).json({ message: "Failed to triage patient", error: String(e) });
  }
}
