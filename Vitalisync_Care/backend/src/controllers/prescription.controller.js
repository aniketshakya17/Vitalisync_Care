import { StatusCodes } from "http-status-codes";
import { Prescription } from "../models/Prescription.js";
import { Appointment } from "../models/Appointment.js";

export async function upsert(req, res) {
	const { appointmentId, medications, advices } = req.body;
	const appt = await Appointment.findOne({ _id: appointmentId, doctorId: req.user.userId });
	if (!appt) {
		return res.status(StatusCodes.FORBIDDEN).json({ message: "Not your appointment" });
	}
	const pres = await Prescription.findOneAndUpdate(
		{ appointmentId },
		{ appointmentId, doctorId: appt.doctorId, patientId: appt.patientId, medications, advices },
		{ upsert: true, new: true }
	);
	return res.json({ prescription: pres });
}

export async function remove(req, res) {
	const { prescriptionId } = req.params;
	await Prescription.deleteOne({ _id: prescriptionId, doctorId: req.user.userId });
	return res.json({ ok: true });
}

export async function byAppointment(req, res) {
	const { appointmentId } = req.params;
	const pres = await Prescription.findOne({ appointmentId }).lean();
	return res.json({ prescription: pres });
}

export async function pdf(_req, res) {
	// Placeholder: Implement real PDF generation (e.g., pdfkit)
	res.setHeader("Content-Type", "application/pdf");
	res.send(Buffer.from("%PDF-1.4\n% Vitalisync Care Prescription (placeholder)\n"));
}


