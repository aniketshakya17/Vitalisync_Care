import mongoose from "mongoose";

const doctorProfileSchema = new mongoose.Schema(
	{
		userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
		specialization: { type: String, required: true, index: true },
		yearsOfExperience: { type: Number, default: 0 },
		licenseNumber: { type: String, required: true },
		clinicAddress: { type: String },
		consultationFee: { type: Number, default: 0 },
		bio: { type: String },
		avatarUrl: { type: String }
	},
	{ timestamps: true }
);

export const DoctorProfile = mongoose.model("DoctorProfile", doctorProfileSchema);


