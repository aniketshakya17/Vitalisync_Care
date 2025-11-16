import { Router } from "express";
import { requireRoles } from "../middleware/jwtAuth.js";
import { upload } from "../middleware/upload.js";
import { listMyReports, listPatientReports, removeReport, uploadReport } from "../controllers/report.controller.js";

const router = Router();

router.get("/", requireRoles("patient"), listMyReports);
router.post("/", requireRoles("patient"), upload.single("file"), uploadReport);
router.delete("/:reportId", requireRoles("patient"), removeReport);
router.get("/patient/:patientId", requireRoles("doctor"), listPatientReports);

export default router;


