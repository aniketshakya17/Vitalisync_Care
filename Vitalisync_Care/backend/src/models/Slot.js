import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
	{
		doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
		start: { type: Date, required: true },
		end: { type: Date, required: true },
		isBooked: { type: Boolean, default: false }
	},
	{ timestamps: true }
);

slotSchema.index({ doctorId: 1, start: 1, end: 1 }, { unique: true });

export const Slot = mongoose.model("Slot", slotSchema);


