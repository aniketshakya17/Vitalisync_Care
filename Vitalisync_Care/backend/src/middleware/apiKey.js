export function apiKey(req, res, next) {
  const headerKey = req.header("x-api-key");
  const expected = process.env.FOG_API_KEY || "my_secret_key";
  if (!headerKey || headerKey !== expected) {
    return res.status(401).json({ message: "Invalid API key" });
  }
  next();
}
