import mongoose from "mongoose";

const prescriptionSchema = new mongoose.Schema(
	{
		appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true, unique: true },
		doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
		patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
		medications: [
			{
				name: { type: String, required: true },
				dosage: { type: String, required: true },
				frequency: { type: String, required: true },
				duration: { type: String, required: true },
				notes: { type: String }
			}
		],
		advices: { type: String }
	},
	{ timestamps: true }
);

export const Prescription = mongoose.model("Prescription", prescriptionSchema);


