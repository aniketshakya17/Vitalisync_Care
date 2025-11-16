import http from "http";
import os from "os";
import path from "path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import xss from "xss-clean";
import morgan from "morgan";
import { Server as SocketIOServer } from "socket.io";
import dotenv from "dotenv";
import { connectDb } from "./lib/db.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { jwtAuth } from "./middleware/jwtAuth.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import doctorRoutes from "./routes/doctor.routes.js";
import patientRoutes from "./routes/patient.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import prescriptionRoutes from "./routes/prescription.routes.js";
import reportRoutes from "./routes/report.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import emergencyRoutes from "./routes/emergency.routes.js";
import alertRoutes from "./routes/alert.routes.js";
import patientTriageRoutes from "./routes/patientRoutes.js";
import { registerSocketHandlers } from "./sockets/index.js";

dotenv.config();

// Build robust CORS options that allow localhost and common LAN ranges
const rawOrigins = process.env.CLIENT_ORIGIN || "";
const originList = rawOrigins.split(",").map((s) => s.trim()).filter(Boolean);
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // same-origin or curl
    const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    const isLan = /^https?:\/\/(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/i.test(origin);
    const fromEnv = originList.includes(origin);
    if (isLocalhost || isLan || fromEnv) return callback(null, true);
    return callback(new Error(`Not allowed by CORS: ${origin}`), false);
  },
  credentials: true
};

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    // Socket.IO CORS is less strict; allow all for WS handshake
    origin: "*",
    credentials: true
  }
});
app.set("socket", { io });

// Security and CORS
app.use(helmet());
app.use(cors(corsOptions));
app.use(xss());
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "test") {
	app.use(morgan("dev"));
}

// Static for uploads (updated for backend/ directory)
app.use("/uploads", express.static(path.join(process.cwd(), "backend", "server", "uploads")));

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "vitalisync-care", time: new Date().toISOString() }));

// Friendly roots
app.get("/", (_req, res) => {
	res.json({
		service: "vitalisync-care",
		status: "running",
		health: "/api/health",
		apiBase: "/api",
		docs: "See README for endpoints"
	});
});
app.get("/api", (_req, res) => {
	res.json({
		api: "v1",
		endpoints: [
			"/api/health",
			"/api/auth/*",
			"/api/users/*",
			"/api/doctors/*",
			"/api/patients/*",
			"/api/appointments/*",
			"/api/prescriptions/*",
			"/api/reports/*",
			"/api/chat/*",
			"/api/alerts/*"
		]
	});
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", jwtAuth, userRoutes);
app.use("/api/doctors", jwtAuth, doctorRoutes);
app.use("/api/patients", jwtAuth, patientRoutes);
app.use("/api/appointments", jwtAuth, appointmentRoutes);
app.use("/api/prescriptions", jwtAuth, prescriptionRoutes);
app.use("/api/reports", jwtAuth, reportRoutes);
app.use("/api/chat", jwtAuth, chatRoutes);
app.use("/api/emergency", jwtAuth, emergencyRoutes);
// Alerts from fog node use API key auth, not JWT
app.use("/api/alerts", alertRoutes);
// Public triage endpoint to accept patient inputs and route via fog AI
app.use("/api/patient", patientTriageRoutes);

// 404 and error handler
app.use(notFound);
app.use(errorHandler);

// Socket.io
registerSocketHandlers(io);

// Helper to print LAN URLs
function getLanUrls(port) {
  const nets = os.networkInterfaces();
  const urls = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        urls.push(`http://${net.address}:${port}`);
      }
    }
  }
  return urls;
}

// Start
const PORT = process.env.PORT || 5000;
await connectDb();
server.listen(PORT, "0.0.0.0", () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on 0.0.0.0:${PORT}`);
  console.log(`- Local:   http://localhost:${PORT}`);
  const lans = getLanUrls(PORT);
  lans.forEach((u) => console.log(`- Network: ${u}`));
});


