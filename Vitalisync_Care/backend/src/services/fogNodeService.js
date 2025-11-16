const FOG_API_URL = "http://10.12.48.249:8000";

/**
 * Forward a prepared emergency alert to the backend via the fog-node.
 * The fog-node will immediately POST to /api/alerts (with x-api-key)
 * and the backend will emit a "newAlert" socket event to dashboards.
 */
export async function forwardEmergency(alert) {
  const res = await fetch(`${FOG_API_URL}/forward`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(alert)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Fog forward failed ${res.status} ${text}`);
  }

  return res.json();
}
