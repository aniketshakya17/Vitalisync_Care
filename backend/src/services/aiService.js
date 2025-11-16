const FOG_API_URL ="http://10.12.48.249:8000";

export async function analyzePatientData(data) {

  // Let the fog node handle forwarding of EMERGENCY alerts
  const url = `${FOG_API_URL}/infer`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    throw new Error(`Fog AI error ${res.status}`);
  }
  const ai = await res.json();
  // Fog node is responsible for forwarding EMERGENCY alerts to the backend.
  return ai;
}
