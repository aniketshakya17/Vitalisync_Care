import { Message } from "../models/Message.js";
import { Conversation } from "../models/Conversation.js";
import { EmergencySession } from "../models/EmergencySession.js";

const onlineUsers = new Map(); // userId -> socketId

export function registerSocketHandlers(io) {
	io.on("connection", (socket) => {
		const { userId } = socket.handshake.query || {};
		if (userId) {
			onlineUsers.set(userId, socket.id);
			io.emit("presence:update", Array.from(onlineUsers.keys()));
		}

		// Emergency: allow emitting from patients via sockets too
		socket.on("emergency_request", async ({ patientId }) => {
			const session = await EmergencySession.create({ patientId, status: "requested" });
			io.emit("emergency_alert", { sessionId: session._id.toString(), patientId, requestedAt: session.createdAt });
		});

		socket.on("emergency_accept", async ({ sessionId, doctorId }) => {
			const session = await EmergencySession.findOneAndUpdate(
				{ _id: sessionId, status: "requested" },
				{ status: "accepted", doctorId, acceptedAt: new Date() },
				{ new: true }
			);
			if (session) {
				io.emit("emergency_accepted", { sessionId, doctorId, acceptedAt: session.acceptedAt });
			}
		});

		socket.on("chat:send", async ({ conversationId, senderId, text }) => {
			const msg = await Message.create({ conversationId, senderId, text });
			await Conversation.findByIdAndUpdate(conversationId, { lastMessageAt: new Date() });
			io.to(conversationId).emit("chat:new", msg);
		});

		socket.on("chat:join", ({ conversationId }) => {
			socket.join(conversationId);
		});

		socket.on("disconnect", () => {
			if (userId) {
				onlineUsers.delete(userId);
				io.emit("presence:update", Array.from(onlineUsers.keys()));
			}
		});
	});
}


