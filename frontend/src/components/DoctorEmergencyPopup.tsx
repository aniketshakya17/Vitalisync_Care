import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import api from "@/api/client";
import useEmergencyBeep from "@/hooks/useEmergencyBeep";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";

let socket: Socket | null = null;

export default function DoctorEmergencyPopup({ userId }: { userId: string }) {
  const [alert, setAlert] = useState<{ sessionId: string; patientId: string } | null>(null);
  const [beep, setBeep] = useState(false);
  useEmergencyBeep(beep);

  useEffect(() => {
    if (!userId) return;
    if (!socket) {
      const hostBase = typeof window !== "undefined" ? `http://${window.location.hostname}:5000` : "http://localhost:5000";
      socket = io((import.meta.env.VITE_API_URL?.replace("/api", "") || hostBase), {
        transports: ["websocket"],
        query: { userId }
      });
    }

    socket.on("emergency_alert", (data: any) => {
      setAlert({ sessionId: data.sessionId, patientId: data.patientId });
      setBeep(true);
    });

    // Also react to fog-node EMERGENCY alerts broadcast as "newAlert"
    socket.on("newAlert", (data: any) => {
      const rawPred = data?.prediction;
      const normalized = String(rawPred ?? "").toLowerCase();
      const isEmergency =
        normalized === "emergency" ||
        normalized === "1" ||
        normalized === "true";
      if (!isEmergency) return;
      setAlert({ sessionId: data._id || "", patientId: data.patient_id || "" });
      setBeep(true);
    });

    socket.on("emergency_accepted", () => {
      setBeep(false);
    });

    return () => {
      socket?.off("emergency_alert");
      socket?.off("emergency_accepted");
      socket?.off("newAlert");
    };
  }, [userId]);

  const accept = async () => {
    if (!alert) return;
    setBeep(false);
    // Close immediately before waiting for request
setAlert(null);
await api.post("/emergency/accept", { sessionId: alert.sessionId });
    setAlert(null);
  };

  const dismiss = () => {
    setBeep(false);
    setAlert(null);
  };

  return (
    <AnimatePresence>
      {alert && (
        <motion.div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 15 }}
          >
            <Card className="w-full max-w-md shadow-2xl border border-red-300 rounded-2xl">
              <CardHeader className="flex flex-row items-center gap-3">
                <AlertTriangle className="text-red-500 w-7 h-7" />
                <CardTitle className="text-xl font-semibold text-red-600">
                  Emergency Alert
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-gray-700">
                <motion.p
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-base"
                >
                  A patient has requested immediate medical assistance.
                </motion.p>

                <div className="flex gap-3 justify-end mt-6">
                  <Button
                    variant="outline"
                    onClick={dismiss}
                    className="rounded-xl px-4 py-2"
                  >
                    Dismiss
                  </Button>
                  <Button
                    onClick={accept}
                    className="rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-white shadow-md"
                  >
                    Accept
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
