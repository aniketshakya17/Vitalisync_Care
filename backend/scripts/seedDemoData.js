import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../src/lib/db.js";
import { User } from "../src/models/User.js";
import { DoctorProfile } from "../src/models/DoctorProfile.js";
import { PatientProfile } from "../src/models/PatientProfile.js";

dotenv.config();

async function upsertUser({ email, name, role, password, isApproved }) {
  const existing = await User.findOne({ email });
  const passwordHash = await bcrypt.hash(password, 10);
  if (existing) {
    existing.name = name;
    existing.role = role;
    existing.isApproved = isApproved;
    existing.passwordHash = passwordHash;
    await existing.save();
    return existing;
  }
  return User.create({ email, name, role, isApproved, passwordHash });
}

async function main() {
  await connectDb();

  const doctors = [
    { email: "dr.house@example.com", name: "Gregory House", role: "doctor", password: "Passw0rd!", isApproved: true, specialization: "Diagnostics", licenseNumber: "DOC-1001", consultationFee: 800 },
    { email: "dr.meredith@example.com", name: "Meredith Grey", role: "doctor", password: "Passw0rd!", isApproved: true, specialization: "General Surgery", licenseNumber: "DOC-1002", consultationFee: 700 },
    { email: "dr.shepherd@example.com", name: "Derek Shepherd", role: "doctor", password: "Passw0rd!", isApproved: true, specialization: "Neurosurgery", licenseNumber: "DOC-1003", consultationFee: 1200 }
  ];

  const patients = [
    { email: "patient.anna@example.com", name: "Anna Patel", role: "patient", password: "Passw0rd!", age: 34, gender: "female" },
    { email: "patient.rahul@example.com", name: "Rahul Verma", role: "patient", password: "Passw0rd!", age: 52, gender: "male" },
    { email: "patient.sara@example.com", name: "Sara Khan", role: "patient", password: "Passw0rd!", age: 61, gender: "female" }
  ];

  const createdDoctors = [];
  for (const d of doctors) {
    const user = await upsertUser(d);
    await DoctorProfile.findOneAndUpdate(
      { userId: user._id },
      {
        userId: user._id,
        specialization: d.specialization,
        yearsOfExperience: Math.floor(Math.random() * 15) + 5,
        licenseNumber: d.licenseNumber,
        clinicAddress: "City Hospital, Main St",
        consultationFee: d.consultationFee,
        bio: `${d.specialization} specialist`
      },
      { upsert: true, new: true }
    );
    createdDoctors.push({ email: d.email, password: d.password });
  }

  const createdPatients = [];
  for (const p of patients) {
    const user = await upsertUser(p);
    await PatientProfile.findOneAndUpdate(
      { userId: user._id },
      {
        userId: user._id,
        age: p.age,
        gender: p.gender,
        bloodGroup: "O+",
        phone: "+91-90000-00000",
        address: "123, MG Road, Bengaluru"
      },
      { upsert: true, new: true }
    );
    createdPatients.push({ email: p.email, password: p.password });
  }

  // eslint-disable-next-line no-console
  console.log("Seed complete. Demo credentials:\n");
  // eslint-disable-next-line no-console
  console.log("Doctors:");
  for (const d of createdDoctors) console.log(`- ${d.email} / ${d.password}`);
  // eslint-disable-next-line no-console
  console.log("\nPatients:");
  for (const p of createdPatients) console.log(`- ${p.email} / ${p.password}`);

  await mongoose.connection.close();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
