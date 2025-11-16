import { Router } from "express";
import { requireRoles } from "../middleware/jwtAuth.js";
import { book, listByUser, listAvailableSlotsForDoctor, updateStatus } from "../controllers/appointment.controller.js";

const router = Router();

router.get("/", listByUser);
router.get("/doctor/:doctorId/slots", listAvailableSlotsForDoctor);
router.post("/", requireRoles("patient"), book);
router.patch("/:appointmentId/status", requireRoles("doctor"), updateStatus);

export default router;


