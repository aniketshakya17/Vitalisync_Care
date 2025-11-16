import { Router } from "express";
import { requireRoles } from "../middleware/jwtAuth.js";
import { upload } from "../middleware/upload.js";
import { addSlot, deleteSlot, mySlots, updateSlot, upsertProfile, getMyProfile, uploadAvatar } from "../controllers/doctor.controller.js";

const router = Router();

router.use(requireRoles("doctor"));
router.get("/profile", getMyProfile);
router.post("/profile", upsertProfile);
router.post("/profile/avatar", upload.single("avatar"), uploadAvatar);
router.get("/slots", mySlots);
router.post("/slots", addSlot);
router.put("/slots/:slotId", updateSlot);
router.delete("/slots/:slotId", deleteSlot);

export default router;


