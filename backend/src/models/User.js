import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
	{
		email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
		passwordHash: { type: String, required: true },
		name: { type: String, required: true, trim: true },
		role: { type: String, enum: ["doctor", "patient", "admin"], required: true, index: true },
		isApproved: { type: Boolean, default: false }, // for doctor approval by admin
		refreshTokenId: { type: String } // rotation
	},
	{ timestamps: true }
);

userSchema.methods.comparePassword = async function comparePassword(password) {
	return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model("User", userSchema);


