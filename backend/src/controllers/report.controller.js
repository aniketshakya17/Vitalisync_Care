import fs from "fs";
import { StatusCodes } from "http-status-codes";
import { Report } from "../models/Report.js";

export async function uploadReport(req, res) {
	if (!req.file) {
		return res.status(StatusCodes.BAD_REQUEST).json({ message: "No file uploaded" });
	}
	const { title } = req.body;
	const { path: filePath, mimetype, size } = req.file;
	const report = await Report.create({
		patientId: req.user.userId,
		title,
		filePath: filePath.replace(process.cwd(), "").replace(/^[\\/]/, ""),
		mimeType: mimetype,
		size
	});
	return res.status(StatusCodes.CREATED).json({ report });
}

export async function listMyReports(req, res) {
	const reports = await Report.find({ patientId: req.user.userId }).sort({ createdAt: -1 }).lean();
	return res.json({ reports });
}

export async function listPatientReports(req, res) {
	const { patientId } = req.params;
	const reports = await Report.find({ patientId }).sort({ createdAt: -1 }).lean();
	return res.json({ reports });
}

export async function removeReport(req, res) {
	const { reportId } = req.params;
	const rpt = await Report.findOneAndDelete({ _id: reportId, patientId: req.user.userId });
	if (rpt) {
		try {
			fs.unlinkSync(rpt.filePath.startsWith("server") ? rpt.filePath : `server/${rpt.filePath}`);
		} catch {
			// ignore
		}
	}
	return res.json({ ok: true });
}


