import { StatusCodes } from "http-status-codes";
import { Appointment } from "../models/Appointment.js";
import { Slot } from "../models/Slot.js";

export async function listByUser(req, res) {
	const filter = {};
	if (req.user.role === "doctor") filter.doctorId = req.user.userId;
	if (req.user.role === "patient") filter.patientId = req.user.userId;
	const appts = await Appointment.find(filter).populate("slotId").sort({ createdAt: -1 }).lean();
	return res.json({ appointments: appts });
}

export async function listAvailableSlotsForDoctor(req, res) {
	const { doctorId } = req.params;
	const slots = await Slot.find({ doctorId, isBooked: false }).sort({ start: 1 }).lean();
	return res.json({ slots });
}

export async function book(req, res) {
	const { doctorId, slotId, notes, fee } = req.body;
	const slot = await Slot.findOne({ _id: slotId, doctorId, isBooked: false });
	if (!slot) {
		return res.status(StatusCodes.BAD_REQUEST).json({ message: "Slot not available" });
	}
	const appt = await Appointment.create({ doctorId, patientId: req.user.userId, slotId, status: "booked", notes, fee });
	slot.isBooked = true;
	await slot.save();
	return res.status(StatusCodes.CREATED).json({ appointment: appt });
}

export async function updateStatus(req, res) {
	const { appointmentId } = req.params;
	const { status } = req.body;
	const allowed = ["approved", "rejected", "cancelled", "completed"];
	if (!allowed.includes(status)) {
		return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid status" });
	}
	const appt = await Appointment.findOneAndUpdate(
		{ _id: appointmentId, doctorId: req.user.userId },
		{ status },
		{ new: true }
	);
	if (!appt) {
		return res.status(StatusCodes.NOT_FOUND).json({ message: "Appointment not found" });
	}
	return res.json({ appointment: appt });
}


