import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";

export async function myConversations(req, res) {
	const convos = await Conversation.find({ memberIds: req.user.userId }).sort({ updatedAt: -1 }).lean();
	return res.json({ conversations: convos });
}

export async function messages(req, res) {
	const { conversationId } = req.params;
	const msgs = await Message.find({ conversationId }).sort({ createdAt: 1 }).lean();
	return res.json({ messages: msgs });
}

export async function startConversation(req, res) {
	const { peerUserId } = req.body;
	let convo = await Conversation.findOne({ memberIds: { $all: [req.user.userId, peerUserId] } });
	if (!convo) {
		convo = await Conversation.create({ memberIds: [req.user.userId, peerUserId] });
	}
	return res.json({ conversation: convo });
}


