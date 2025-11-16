import mongoose from "mongoose";

const patientProfileSchema = new mongoose.Schema(
	{
		userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
		age: { type: Number },
		gender: { type: String, enum: ["male", "female", "other"] },
		bloodGroup: { type: String },
		phone: { type: String },
		address: { type: String }
	},
	{ timestamps: true }
);

export const PatientProfile = mongoose.model("PatientProfile", patientProfileSchema);


