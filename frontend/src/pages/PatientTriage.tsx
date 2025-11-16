import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const fogBase = (import.meta as any).env?.VITE_FOG_API_URL || `${window.location.protocol}//${window.location.hostname}:8000`;

export default function PatientTriage() {
  const [form, setForm] = useState({
    patient_id: "P-LIVE",
    age: "",
    heart_rate: "",
    spo2: "",
    systolic_bp: "",
    diastolic_bp: "",
    symptoms: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const onChange = (e: any) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const payload: any = {
        patient_id: form.patient_id || "P-LIVE",
        age: form.age ? Number(form.age) : undefined,
        heart_rate: form.heart_rate ? Number(form.heart_rate) : undefined,
        spo2: form.spo2 ? Number(form.spo2) : undefined,
        systolic_bp: form.systolic_bp ? Number(form.systolic_bp) : undefined,
        diastolic_bp: form.diastolic_bp ? Number(form.diastolic_bp) : undefined,
        symptoms: form.symptoms,
      };
      const res = await fetch(`${fogBase}/infer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Fog API error ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff,45%,#eef5ff)] py-10">
      <div className="max-w-3xl mx-auto px-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Patient Triage (Fog)</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={onSubmit}>
              <div>
                <label className="text-sm">Patient ID</label>
                <Input name="patient_id" value={form.patient_id} onChange={onChange} />
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <label className="text-sm">Age</label>
                  <Input name="age" value={form.age} onChange={onChange} />
                </div>
                <div>
                  <label className="text-sm">Heart Rate</label>
                  <Input name="heart_rate" value={form.heart_rate} onChange={onChange} />
                </div>
                <div>
                  <label className="text-sm">SpO2</label>
                  <Input name="spo2" value={form.spo2} onChange={onChange} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm">Systolic BP</label>
                  <Input name="systolic_bp" value={form.systolic_bp} onChange={onChange} />
                </div>
                <div>
                  <label className="text-sm">Diastolic BP</label>
                  <Input name="diastolic_bp" value={form.diastolic_bp} onChange={onChange} />
                </div>
              </div>
              <div>
                <label className="text-sm">Symptoms / History</label>
                <Textarea name="symptoms" value={form.symptoms} onChange={onChange} rows={4} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={loading}>{loading ? "Submitting..." : "Submit for Triage"}</Button>
                <Button type="button" variant="outline" onClick={() => setForm({ patient_id: "P-LIVE", age: "", heart_rate: "", spo2: "", systolic_bp: "", diastolic_bp: "", symptoms: "" })}>Reset</Button>
              </div>
            </form>

            {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

            {result && (
              <div className="mt-6 p-4 border rounded-md bg-white">
                <p className="font-semibold">Case Type: {result.case_type}</p>
                {result.reason && <p className="text-sm text-slate-600">Reason: {result.reason}</p>}
                {result.case_type === "EMERGENCY" && (
                  <div className="text-sm mt-2">
                    <p>Emergency alert forwarded: {result.alert_forwarded ? "Yes" : "No"} {result.backend_status ? `(status ${result.backend_status})` : ""}</p>
                    <p className="text-slate-600">Doctor dashboard should show the alert instantly.</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
