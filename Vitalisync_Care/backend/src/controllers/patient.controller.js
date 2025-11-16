import { PatientProfile } from "../models/PatientProfile.js";

export async function upsertProfile(req, res) {
	const { age, gender, bloodGroup, phone, address } = req.body;
	const profile = await PatientProfile.findOneAndUpdate(
		{ userId: req.user.userId },
		{ age, gender, bloodGroup, phone, address },
		{ upsert: true, new: true }
	);
	return res.json({ profile });
}


