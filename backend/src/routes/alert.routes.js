import express from "express";
import { Alert } from "../models/Alert.js";
import { apiKey } from "../middleware/apiKey.js";

const router = express.Router();

// Receive alert from fog node
router.post("/", apiKey, async (req, res) => {
  try {
    const payload = req.body || {};
    // Normalize timestamp
    const ts = payload.timestamp ? new Date(payload.timestamp) : new Date();
    const alert = await Alert.create({ ...payload, timestamp: ts });

    const sock = req.app.get("socket");
    if (sock?.io) {
      sock.io.emit("newAlert", alert);
    }

    return res.status(201).json({ alert });
  } catch (e) {
    return res.status(500).json({ message: "Failed to save alert", error: String(e) });
  }
});

// Fetch all alerts
router.get("/", async (_req, res) => {
  const alerts = await Alert.find().sort({ createdAt: -1 }).lean();
  res.json({ alerts });
});

export default router;
