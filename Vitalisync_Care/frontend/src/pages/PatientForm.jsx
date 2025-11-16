import { useState } from "react";
import { Button } from "@/components/ui/button";

const storeRecommendedSpecialization = (spec) => {
  try {
    if (!spec) return;
    localStorage.setItem("recommended_specialization", String(spec));
  } catch {
    // ignore storage errors
  }
};

export default function PatientForm() {
  const [form, setForm] = useState({
    patient_id: "",
    patient_name: "",
    phone: "",
    age: "",
    heart_rate: "",
    spo2: "",
    systolic_bp: "",
    diastolic_bp: "",
    symptoms: ""
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const payload = {
        patient_id: form.patient_id,
        patient_name: form.patient_name,
        phone: form.phone,
        age: form.age ? Number(form.age) : undefined,
        heart_rate: form.heart_rate ? Number(form.heart_rate) : undefined,
        spo2: form.spo2 ? Number(form.spo2) : undefined,
        systolic_bp: form.systolic_bp ? Number(form.systolic_bp) : undefined,
        diastolic_bp: form.diastolic_bp ? Number(form.diastolic_bp) : undefined,
        symptoms: form.symptoms
      };
      const protocol = typeof window !== "undefined" ? window.location.protocol : "http:";
      const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
      const base = import.meta?.env?.VITE_API_URL || `${protocol}//${host}:5000/api`;
      const res = await fetch(`${base}/patient/triage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff,45%,#eef5ff)] py-10">
      <div className="max-w-3xl mx-auto px-6">
        <div className="rounded-2xl shadow-sm border bg-white">
          <div className="border-b px-6 py-4">
            <h1 className="text-xl font-semibold">Patient Emergency Check</h1>
            <p className="text-sm text-slate-600">Enter vitals and symptoms. If EMERGENCY, doctors are alerted instantly.</p>
          </div>
          <div className="p-6">
            <form className="grid gap-5" onSubmit={onSubmit}>
              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium">Patient ID</label>
                  <input
                    className="w-full border rounded px-3 py-2"
                    name="patient_id"
                    value={form.patient_id}
                    onChange={onChange}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Patient Name</label>
                  <input
                    className="w-full border rounded px-3 py-2"
                    name="patient_name"
                    value={form.patient_name}
                    onChange={onChange}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Phone Number</label>
                  <input
                    className="w-full border rounded px-3 py-2"
                    name="phone"
                    value={form.phone}
                    onChange={onChange}
                  />
                </div>
              </div>

             
              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <label className="text-sm">Age</label>
                  <input className="w-full border rounded px-3 py-2" name="age" value={form.age} onChange={onChange} />
                </div>
                <div>
                  <label className="text-sm">Heart Rate</label>
                  <input className="w-full border rounded px-3 py-2" name="heart_rate" value={form.heart_rate} onChange={onChange} />
                </div>
                <div>
                  <label className="text-sm">SpO2</label>
                  <input className="w-full border rounded px-3 py-2" name="spo2" value={form.spo2} onChange={onChange} />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm">Systolic BP</label>
                  <input className="w-full border rounded px-3 py-2" name="systolic_bp" value={form.systolic_bp} onChange={onChange} />
                </div>
                <div>
                  <label className="text-sm">Diastolic BP</label>
                  <input className="w-full border rounded px-3 py-2" name="diastolic_bp" value={form.diastolic_bp} onChange={onChange} />
                </div>
              </div>

              <div>
                <label className="text-sm">Symptoms / History</label>
                <textarea
                  className="w-full border rounded px-3 py-2"
                  name="symptoms"
                  value={form.symptoms}
                  onChange={onChange}
                  rows={4}
                />
              </div>

        <div className="pt-4">
  <button
    type="submit"
    className="w-full px-4 py-3 rounded-xl !bg-blue-600 hover:!bg-blue-700 
               !text-black font-semibold shadow-md transition-all"
    disabled={loading}
  >
    {loading ? "Submitting..." : "Submit"}
  </button>
</div>



            </form>

            {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
            {result && (
              <div className="mt-6 p-4 border rounded-md bg-slate-50 space-y-2">
                <p className="font-semibold">Case Type: {result?.case_type}</p>
                {result?.reason && <p className="text-sm text-slate-700">Reason: {result.reason}</p>}
                {result?.case_type === "EMERGENCY" && (
                  <>
                    <div className="text-sm mt-1">
                      <p>
                        Emergency alert forwarded: {result?.alert_forwarded ? "Yes" : "No"}
                        {result?.backend_status ? ` (status ${result.backend_status})` : ""}
                      </p>
                      <p className="text-slate-600">Doctor dashboard should show the alert instantly.</p>
                    </div>
                    <div className="pt-2">
                      <Button
                        type="button"
                        size="sm"
                        className="rounded-full bg-blue-600 hover:bg-blue-700 text-black font-semibold shadow"
                        onClick={() => {
                          storeRecommendedSpecialization(result?.specialization || "");
                          window.location.href = "/patient-dashboard";
                        }}
                      >
                        View recommended doctors and book appointment
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
