import { Router } from "express";
import { requireRoles } from "../middleware/jwtAuth.js";
import { approveDoctor, listDoctors, listPatients, removeUser, me } from "../controllers/user.controller.js";

const router = Router();

router.get("/me", me);
router.get("/doctors", listDoctors);
router.get("/patients", listPatients);
router.post("/doctors/:userId/approve", requireRoles("admin"), approveDoctor);
router.delete("/:userId", requireRoles("admin"), removeUser);

export default router;


