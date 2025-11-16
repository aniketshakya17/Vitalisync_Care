import { StatusCodes } from "http-status-codes";
import { User } from "../models/User.js";
import { DoctorProfile } from "../models/DoctorProfile.js";

export async function me(req, res) {
	const user = await User.findById(req.user.userId).select("_id name email role isApproved").lean();
	return res.json({ user });
}

export async function listDoctors(req, res) {
	const { q, specialization } = req.query;
	const userFilter = { role: "doctor" };
	if (q) {
		userFilter.name = { $regex: String(q), $options: "i" };
	}
	const users = await User.find(userFilter).select("_id name email isApproved").lean();
	const userIds = users.map((u) => u._id);
	const profFilter = { userId: { $in: userIds } };
	if (specialization) {
		profFilter.specialization = { $regex: String(specialization), $options: "i" };
	}
	const profiles = await DoctorProfile.find(profFilter).select("userId specialization consultationFee").lean();
	const byUserId = new Map(profiles.map((p) => [String(p.userId), p]));
	const doctors = users.map((u) => ({
		...u,
		specialization: byUserId.get(String(u._id))?.specialization,
		consultation_fee: byUserId.get(String(u._id))?.consultationFee ?? 0
	}));
	return res.json({ doctors });
}

export async function listPatients(_req, res) {
	const patients = await User.find({ role: "patient" }).select("_id name email").lean();
	return res.json({ patients });
}

export async function approveDoctor(req, res) {
	const { userId } = req.params;
	const doctor = await User.findOneAndUpdate({ _id: userId, role: "doctor" }, { isApproved: true }, { new: true });
	if (!doctor) {
		return res.status(StatusCodes.NOT_FOUND).json({ message: "Doctor not found" });
	}
	return res.json({ ok: true });
}

export async function removeUser(req, res) {
	const { userId } = req.params;
	await User.findByIdAndDelete(userId);
	return res.json({ ok: true });
}


