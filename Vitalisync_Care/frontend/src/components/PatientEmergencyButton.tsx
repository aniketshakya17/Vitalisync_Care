import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import api from "@/api/client";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

let socket: Socket | null = null;

export default function PatientEmergencyButton({ userId }: { userId: string }) {
	const [sessionId, setSessionId] = useState<string | null>(null);

	useEffect(() => {
		if (!userId) return;
    if (!socket) {
            const hostBase = typeof window !== "undefined" ? `http://${window.location.hostname}:5000` : "http://localhost:5000";
            socket = io((import.meta.env.VITE_API_URL?.replace("/api", "") || hostBase), {
                transports: ["websocket"],
                query: { userId }
            });
        }
		socket.on("emergency_accepted", (data: any) => {
			if (data.sessionId === sessionId) {
				toast({ title: "Doctor connected", description: "A doctor accepted your emergency. Opening chat..." });
			}
		});
		return () => {
			socket?.off("emergency_accepted");
		};
	}, [userId, sessionId]);

	const trigger = async () => {
		const res = await api.post("/emergency/request");
		setSessionId(res.data.session._id);
		// also emit over socket for instant alert
		socket?.emit("emergency_request", { patientId: userId });
		toast({ title: "Emergency sent", description: "Nearby doctors are being alerted." });
	};

	return (
		<Button variant="destructive" onClick={trigger}>
			🚨 Emergency
		</Button>
	);
}


