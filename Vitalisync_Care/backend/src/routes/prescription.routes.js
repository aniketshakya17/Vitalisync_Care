import { Router } from "express";
import { requireRoles } from "../middleware/jwtAuth.js";
import { byAppointment, pdf, remove, upsert } from "../controllers/prescription.controller.js";

const router = Router();

router.get("/appointment/:appointmentId", byAppointment);
router.post("/", requireRoles("doctor"), upsert);
router.delete("/:prescriptionId", requireRoles("doctor"), remove);
router.get("/:prescriptionId/pdf", pdf);

export default router;


