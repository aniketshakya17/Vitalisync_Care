import mongoose from "mongoose";

const emergencySessionSchema = new mongoose.Schema(
	{
		patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
		doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
		status: { type: String, enum: ["requested", "accepted", "dismissed", "resolved"], default: "requested", index: true },
		acceptedAt: { type: Date }
	},
	{ timestamps: true }
);

export const EmergencySession = mongoose.model("EmergencySession", emergencySessionSchema);


