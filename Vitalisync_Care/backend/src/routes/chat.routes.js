import { Router } from "express";
import { messages, myConversations, startConversation } from "../controllers/chat.controller.js";

const router = Router();

router.get("/conversations", myConversations);
router.get("/conversations/:conversationId/messages", messages);
router.post("/conversations", startConversation);

export default router;


