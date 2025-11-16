import express from "express";
import { triage } from "../controllers/patientController.js";

const router = express.Router();

// Public endpoint for patient triage; relies on server-side cookies for auth if required
router.post("/triage", triage);

export default router;
