import { StatusCodes } from "http-status-codes";
import { EmergencySession } from "../models/EmergencySession.js";

export async function requestEmergency(req, res) {
	const { io } = req.app.get("socket");
	const session = await EmergencySession.create({ patientId: req.user.userId, status: "requested" });
	const payload = { sessionId: session._id.toString(), patientId: req.user.userId, requestedAt: session.createdAt };
	// broadcast to all connected doctors
	io.emit("emergency_alert", payload);
	return res.status(StatusCodes.CREATED).json({ session });
}

export async function acceptEmergency(req, res) {
	const { sessionId } = req.body;
	const session = await EmergencySession.findOneAndUpdate(
		{ _id: sessionId, status: "requested" },
		{ status: "accepted", doctorId: req.user.userId, acceptedAt: new Date() },
		{ new: true }
	);
	if (!session) {
		return res.status(StatusCodes.NOT_FOUND).json({ message: "Session not found or already accepted" });
	}
	const { io } = req.app.get("socket");
	const payload = { sessionId: session._id.toString(), doctorId: req.user.userId, acceptedAt: session.acceptedAt };
	io.emit("emergency_accepted", payload);
	return res.json({ session });
}


