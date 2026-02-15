const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.MODEL || "openrouter/free";

if (!OPENROUTER_API_KEY) {
  console.error("⚠️  OPENROUTER_API_KEY required! Get free key: https://openrouter.ai/settings/keys");
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Rate limiting
const rateLimiter = {};
const RATE_LIMIT = 18, RATE_WINDOW = 60000;
function checkRate(ip) {
  const now = Date.now();
  if (!rateLimiter[ip] || now - rateLimiter[ip].start > RATE_WINDOW) { rateLimiter[ip] = { start: now, count: 1 }; return true; }
  return ++rateLimiter[ip].count <= RATE_LIMIT;
}
setInterval(() => { const now = Date.now(); for (const ip in rateLimiter) if (now - rateLimiter[ip].start > RATE_WINDOW * 2) delete rateLimiter[ip]; }, 300000);

// API Proxy
app.post("/api/generate", async (req, res) => {
  if (!checkRate(req.ip)) return res.status(429).json({ error: { message: "Too many requests. Wait a minute." } });

  const { system, messages, max_tokens } = req.body;
  if (!messages?.length) return res.status(400).json({ error: { message: "Messages required." } });

  try {
    const orMessages = [];
    if (system) orMessages.push({ role: "system", content: system });
    orMessages.push(...messages);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://pitchcraft.app",
        "X-Title": "PitchCraft",
      },
      body: JSON.stringify({ model: MODEL, messages: orMessages, max_tokens: Math.min(max_tokens || 4000, 8000), temperature: 0.3 }),
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: { message: data.error?.message || "API failed." } });

    // Convert to Anthropic-like format (frontend expects this)
    res.json({ content: (data.choices || []).map(c => ({ type: "text", text: c.message?.content || "" })) });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: { message: "Server error." } });
  }
});

app.get("/api/health", (req, res) => res.json({ status: "ok", model: MODEL, provider: "OpenRouter" }));

app.use(express.static(path.join(__dirname, "public")));
app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`🚀 PitchCraft running on port ${PORT} | Model: ${MODEL}`));
