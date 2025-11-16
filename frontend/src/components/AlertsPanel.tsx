import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/api/client";
import { io, Socket } from "socket.io-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Alert = {
  _id: string;
  patient_id?: string;
  age?: number;
  heart_rate?: number;
  spo2?: number;
  prediction: "Emergency" | "Normal";
  timestamp: string;
  createdAt: string;
  // Local field: when this dashboard instance first received the alert (for latency)
  receivedAt?: string;
};

export default function AlertsPanel() {
  const STORAGE_KEY = "alerts_cache_v1";
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const initialized = useRef(false);

  useEffect(() => {
    let mounted = true;
    if (!initialized.current) {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed: Alert[] = JSON.parse(cached).map((a: Alert) => ({
            ...a,
            receivedAt: a.receivedAt || new Date().toISOString(),
          }));
          setAlerts(parsed);
        }
      } catch {}
      initialized.current = true;
    }
    api.get("/alerts").then((res) => {
      if (!mounted) return;
      const serverAlerts: Alert[] = (res.data.alerts || []).map((a: Alert) => ({
        ...a,
        receivedAt: new Date().toISOString(),
      }));
      setAlerts((prev) => {
        const map = new Map<string, Alert>();
        [...serverAlerts, ...prev].forEach((a) => {
          map.set(a._id, a);
        });
        const merged = Array.from(map.values()).sort((a, b) => new Date(b.createdAt || b.timestamp).getTime() - new Date(a.createdAt || a.timestamp).getTime());
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged.slice(0, 200))); } catch {}
        return merged;
      });
    });
    const protocol = typeof window !== "undefined" ? window.location.protocol : "http:";
    const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
    const url = `${protocol}//${host}:5000`;
    const s: Socket = io(url, { transports: ["websocket"], autoConnect: true });
    s.on("newAlert", (alert: Alert) => {
      const receivedAt = new Date().toISOString();
      setAlerts((prev) => {
        const withTs: Alert = { ...alert, receivedAt };
        const exists = prev.find((p) => p._id === alert._id);
        const next = exists ? prev.map((p) => (p._id === alert._id ? withTs : p)) : [withTs, ...prev];
        const trimmed = next.slice(0, 200);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed)); } catch {}
        return trimmed;
      });
    });
    return () => {
      mounted = false;
      s.close();
    };
  }, []);

  const emergencyCount = useMemo(() => alerts.filter((a) => a.prediction === "Emergency").length, [alerts]);

  // Filters
  const [searchParams, setSearchParams] = useSearchParams();
  const [onlyEmergency, setOnlyEmergency] = useState(searchParams.get("only") === "1" || !searchParams.has("only"));
  const initialRange = (searchParams.get("range") as any) || "1h";
  const [range, setRange] = useState<"all" | "1h" | "24h">(initialRange);
  const [query, setQuery] = useState(searchParams.get("q") || "");

  // Sync filters -> URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (onlyEmergency) params.set("only", "1"); else params.delete("only");
    if (range && range !== "all") params.set("range", range); else params.delete("range");
    if (query) params.set("q", query); else params.delete("q");
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlyEmergency, range, query]);

  const filtered = useMemo(() => {
    const now = Date.now();
    const cutoff = range === "1h" ? now - 60 * 60 * 1000 : range === "24h" ? now - 24 * 60 * 60 * 1000 : 0;
    return alerts.filter((a) => {
      const ts = new Date(a.timestamp || a.createdAt).getTime();
      if (cutoff && ts < cutoff) return false;
      if (onlyEmergency && a.prediction !== "Emergency") return false;
      if (query && !(a.patient_id || "").toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [alerts, onlyEmergency, range, query]);

  const downloadCsv = () => {
    const headers = ["_id","patient_id","age","heart_rate","spo2","prediction","timestamp"]; 
    const rows = filtered.map(a => [a._id, a.patient_id ?? "", a.age ?? "", a.heart_rate ?? "", a.spo2 ?? "", a.prediction, a.timestamp || a.createdAt]);
    const escapeCsv = (val: any) => {
      const s = String(val ?? "");
      const escaped = s.replace(/"/g, '""');
      const needsQuotes = /[",\n]/.test(escaped);
      return needsQuotes ? `"${escaped}"` : escaped;
    };
    const lines = [headers.join(","), ...rows.map(r => r.map(escapeCsv).join(","))];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alerts_${new Date().toISOString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-4">
          <span>Live Alerts</span>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden md:inline">Emergencies:</span>
            <span className="font-medium">{emergencyCount}</span>
          </div>
        </CardTitle>
        <div className="mt-3 flex flex-col md:flex-row gap-2 md:items-center">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyEmergency} onChange={(e) => setOnlyEmergency(e.target.checked)} />
            Emergency only
          </label>
          <select className="border rounded-md px-2 py-1 text-sm" value={range} onChange={(e) => setRange(e.target.value as any)}>
            <option value="all">All time</option>
            <option value="1h">Last 1h</option>
            <option value="24h">Last 24h</option>
          </select>
          <div className="flex-1" />
          <Input placeholder="Search patient id" value={query} onChange={(e) => setQuery(e.target.value)} className="md:w-56" />
          <Button variant="outline" onClick={downloadCsv}>Export CSV</Button>
        </div>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <p className="text-muted-foreground text-sm">No alerts yet</p>
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 pr-4">Patient ID</th>
                  <th className="py-2 pr-4">Vitals</th>
                  <th className="py-2 pr-4">Prediction</th>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Latency</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a._id} className={`border-b ${a.prediction === "Emergency" ? "bg-red-50" : ""}`}>
                    <td className="py-2 pr-4">{a.patient_id || "-"}</td>
                    <td className="py-2 pr-4">
                      <div className="flex flex-col gap-1 text-xs">
                        {typeof a.age !== "undefined" && <span>Age: {a.age}</span>}
                        {typeof a.heart_rate !== "undefined" && <span>HR: {a.heart_rate}</span>}
                        {typeof a.spo2 !== "undefined" && <span>SpO2: {a.spo2}</span>}
                      </div>
                    </td>
                    <td className="py-2 pr-4 font-medium">{a.prediction}</td>
                    <td className="py-2 pr-4">{new Date(a.timestamp || a.createdAt).toLocaleString()}</td>
                    <td className="py-2 pr-4">
                      {(() => {
                        const sent = new Date(a.timestamp || a.createdAt).getTime();
                        const recv = a.receivedAt ? new Date(a.receivedAt).getTime() : Date.now();
                        const diffMs = Math.max(0, recv - sent);
                        if (!Number.isFinite(diffMs)) return "-";
                        if (diffMs < 1000) return `${diffMs} ms`;
                        return `${(diffMs / 1000).toFixed(2)} s`;
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
