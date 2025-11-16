import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
	{
		patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
		doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
		title: { type: String, required: true },
		filePath: { type: String, required: true },
		mimeType: { type: String, required: true },
		size: { type: Number, required: true }
	},
	{ timestamps: true }
);

export const Report = mongoose.model("Report", reportSchema);


