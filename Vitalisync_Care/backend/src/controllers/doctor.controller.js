import { StatusCodes } from "http-status-codes";
import { DoctorProfile } from "../models/DoctorProfile.js";
import { Slot } from "../models/Slot.js";

export async function upsertProfile(req, res) {
	const { specialization, yearsOfExperience, licenseNumber, clinicAddress, consultationFee, bio } = req.body;
	const profile = await DoctorProfile.findOneAndUpdate(
		{ userId: req.user.userId },
		{ specialization, yearsOfExperience, licenseNumber, clinicAddress, consultationFee, bio },
		{ upsert: true, new: true }
	);
	return res.json({ profile });
}

export async function getMyProfile(req, res) {
	const profile = await DoctorProfile.findOne({ userId: req.user.userId }).lean();
	return res.json({ profile });
}

export async function mySlots(_req, res) {
	const slots = await Slot.find({ doctorId: res.req.user.userId }).sort({ start: 1 }).lean();
	return res.json({ slots });
}

export async function addSlot(req, res) {
	const { start, end } = req.body;
	const s = new Date(start);
	const e = new Date(end);
	if (!(s < e)) {
		return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid time range" });
	}
	// prevent overlaps
	const overlapping = await Slot.findOne({
		doctorId: req.user.userId,
		$or: [{ start: { $lt: e }, end: { $gt: s } }]
	});
	if (overlapping) {
		return res.status(StatusCodes.CONFLICT).json({ message: "Overlapping slot" });
	}
	const slot = await Slot.create({ doctorId: req.user.userId, start: s, end: e });
	return res.status(StatusCodes.CREATED).json({ slot });
}

export async function updateSlot(req, res) {
	const { slotId } = req.params;
	const { start, end } = req.body;
	const s = new Date(start);
	const e = new Date(end);
	const overlapping = await Slot.findOne({
		_id: { $ne: slotId },
		doctorId: req.user.userId,
		$or: [{ start: { $lt: e }, end: { $gt: s } }]
	});
	if (overlapping) {
		return res.status(StatusCodes.CONFLICT).json({ message: "Overlapping slot" });
	}
	const slot = await Slot.findOneAndUpdate({ _id: slotId, doctorId: req.user.userId, isBooked: false }, { start: s, end: e }, { new: true });
	if (!slot) {
		return res.status(StatusCodes.NOT_FOUND).json({ message: "Slot not found or booked" });
	}
	return res.json({ slot });
}

export async function deleteSlot(req, res) {
	const { slotId } = req.params;
	const slot = await Slot.findOneAndDelete({ _id: slotId, doctorId: req.user.userId, isBooked: false });
	if (!slot) {
		return res.status(StatusCodes.NOT_FOUND).json({ message: "Slot not found or booked" });
	}
	return res.json({ ok: true });
}

export async function uploadAvatar(req, res) {
	if (!req.file) {
		return res.status(StatusCodes.BAD_REQUEST).json({ message: "No file uploaded" });
	}
	const relative = req.file.path.replace(process.cwd(), "").replace(/^[\\/]/, "");
	const profile = await DoctorProfile.findOneAndUpdate(
		{ userId: req.user.userId },
		{ avatarUrl: "/" + relative.replace(/\\\\/g, "/") },
		{ upsert: true, new: true }
	);
	return res.json({ profile });
}


