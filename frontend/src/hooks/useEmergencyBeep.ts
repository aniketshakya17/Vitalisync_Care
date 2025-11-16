import { useEffect, useRef } from "react";

export default function useEmergencyBeep(active: boolean) {
	const ctxRef = useRef<AudioContext | null>(null);
	const oscRef = useRef<OscillatorNode | null>(null);
	const gainRef = useRef<GainNode | null>(null);

	useEffect(() => {
		if (active) {
			if (!ctxRef.current) ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
			const ctx = ctxRef.current;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.value = 880; // A5
			gain.gain.value = 0.05;
			osc.connect(gain).connect(ctx.destination);
			osc.start();
			oscRef.current = osc;
			gainRef.current = gain;
		} else {
			try {
				oscRef.current?.stop();
				oscRef.current?.disconnect();
				gainRef.current?.disconnect();
			} catch {
				// ignore
			}
			oscRef.current = null;
			gainRef.current = null;
		}
		return () => {
			try {
				oscRef.current?.stop();
				oscRef.current?.disconnect();
				gainRef.current?.disconnect();
			} catch {
				// ignore
			}
			oscRef.current = null;
			gainRef.current = null;
		};
	}, [active]);
}


