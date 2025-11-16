import { Router } from "express";
import { requireRoles } from "../middleware/jwtAuth.js";
import { upsertProfile } from "../controllers/patient.controller.js";

const router = Router();

router.use(requireRoles("patient"));
router.post("/profile", upsertProfile);

export default router;


