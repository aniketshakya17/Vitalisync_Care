import jwt from "jsonwebtoken";
import crypto from "crypto";

export function signAccessToken(payload) {
	return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m" });
}

export function signRefreshToken(payload) {
	return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d" });
}

export function verifyRefreshToken(token) {
	return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
}

export function generateTokenId() {
	return crypto.randomBytes(16).toString("hex");
}


