import { Router } from "express";
import { requireRoles } from "../middleware/jwtAuth.js";
import { acceptEmergency, requestEmergency } from "../controllers/emergency.controller.js";

const router = Router();

router.post("/request", requireRoles("patient"), requestEmergency);
router.post("/accept", requireRoles("doctor"), acceptEmergency);

export default router;


