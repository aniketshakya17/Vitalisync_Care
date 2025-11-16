import mongoose from "mongoose";

export async function connectDb() {
	const uri = process.env.MONGO_URI;
	if (!uri) {
		throw new Error("MONGO_URI is not set");
	}
	mongoose.set("strictQuery", true);
	await mongoose.connect(uri, {
		autoIndex: true
	});
	// eslint-disable-next-line no-console
	console.log("MongoDB connected");
}


