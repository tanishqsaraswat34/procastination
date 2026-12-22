"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

// Load .env without adding a runtime dependency. Never commit the real file.
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
  }
}
const PORT = Number(process.env.PORT || 4173);
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const ROOT = __dirname;
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".vtt":"text/vtt; charset=utf-8", ".mp4":"video/mp4", ".woff2":"font/woff2" };
function send(res, status, body, type="application/json; charset=utf-8") { res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options":"nosniff", "Cache-Control":"no-store" }); res.end(type.startsWith("application/json") ? JSON.stringify(body) : body); }
async function readBody(req) { let raw=""; for await (const chunk of req) { raw += chunk; if (raw.length > 10000) throw new Error("Request too large"); } return JSON.parse(raw || "{}"); }
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (req.method === "POST" && url.pathname === "/api/task-plan") {
    try {
      const { task } = await readBody(req);
      if (typeof task !== "string" || !task.trim() || task.length > 160) return send(res, 400, { error: "Enter a task of 1–160 characters." });
      if (!API_KEY) return send(res, 503, { error: "Gemini is not configured. Add GEMINI_API_KEY to your local .env file." });
      const prompt = `You are the gentle task coach inside The Later Loop, a game about overcoming procrastination. Turn the user's task into exactly three tiny, concrete, sequential actions. The first action must take under 2 minutes and be physically or digitally specific. Avoid motivational fluff, judgment, assumptions, and unsafe advice. Return only valid JSON: {"steps":["...","...","..."]}. User task: ${task.trim()}`;
      const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type":"application/json", "x-goog-api-key": API_KEY },
        body: JSON.stringify({ contents:[{ parts:[{ text:prompt }] }], generationConfig:{ responseMimeType:"application/json", temperature:0.4, maxOutputTokens:300 } }),
        signal: AbortSignal.timeout(20000),
      });
      const payload = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        const message = payload?.error?.message || `Gemini returned HTTP ${upstream.status}`;
        return send(res, 502, { error: message.slice(0, 300) });
      }
      const text = payload?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
      let parsed;
      try { parsed = JSON.parse(text); } catch { return send(res, 502, { error: "Gemini returned an unreadable plan. Please try again." }); }
      const steps = Array.isArray(parsed.steps) ? parsed.steps.filter(x => typeof x === "string").slice(0,3).map(x => x.trim()).filter(Boolean) : [];
      if (steps.length !== 3 || steps.some(x => x.length > 180)) return send(res, 502, { error: "Gemini did not return exactly three short actions." });
      return send(res, 200, { steps, model: MODEL });
    } catch (error) { return send(res, 400, { error: error.message || "Could not process the request." }); }
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error:"Method not allowed" });
  let filePath = path.resolve(ROOT, "." + decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT,"index.html")) return send(res, 403, { error:"Forbidden" });
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return send(res, 404, "Not found", "text/plain; charset=utf-8");
    const type = MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type":type, "X-Content-Type-Options":"nosniff" });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
});
server.listen(PORT, () => console.log(`The Later Loop + Gemini running at http://localhost:${PORT}`));
