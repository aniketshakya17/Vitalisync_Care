import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
	{
		doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
		patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
		slotId: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true, unique: true },
		status: {
			type: String,
			enum: ["booked", "approved", "rejected", "cancelled", "completed"],
			default: "booked",
			index: true
		},
		notes: { type: String },
		fee: { type: Number, default: 0 }
	},
	{ timestamps: true }
);

export const Appointment = mongoose.model("Appointment", appointmentSchema);


