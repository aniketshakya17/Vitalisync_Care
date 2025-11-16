import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
	{
		memberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
		lastMessageAt: { type: Date, default: Date.now }
	},
	{ timestamps: true }
);
conversationSchema.index({ memberIds: 1 });

export const Conversation = mongoose.model("Conversation", conversationSchema);


