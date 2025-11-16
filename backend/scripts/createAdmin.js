import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDb } from "../src/lib/db.js";
import { User } from "../src/models/User.js";

dotenv.config();

async function main() {
	const email = process.env.SEED_ADMIN_EMAIL || "admin@vitalisync.com";
	const password = process.env.SEED_ADMIN_PASSWORD || "Admin!2345";
	const name = process.env.SEED_ADMIN_NAME || "Admin";

	await connectDb();
	const existing = await User.findOne({ email });
	if (existing) {
		// eslint-disable-next-line no-console
		console.log("Admin already exists:", email);
		process.exit(0);
	}
	const passwordHash = await bcrypt.hash(password, 10);
	await User.create({ email, passwordHash, name, role: "admin", isApproved: true });
	// eslint-disable-next-line no-console
	console.log("Admin created:", email);
	process.exit(0);
}

main().catch((e) => {
	// eslint-disable-next-line no-console
	console.error(e);
	process.exit(1);
});


