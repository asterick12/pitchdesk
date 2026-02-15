import { useState, useRef, useEffect, useCallback } from "react";

// ─── DESIGN TOKENS ───
const C = {
  bg: "#0A0A0F",
  surface: "#14141F",
  surfaceHover: "#1E1E2E",
  card: "#1A1A28",
  border: "rgba(255,255,255,0.06)",
  text: "#F0EEF6",
  textDim: "#8B89A0",
  textMuted: "#5A5870",
  // Bold accent palette
  violet: "#7C5CFC",
  violetGlow: "rgba(124,92,252,0.25)",
  pink: "#F472B6",
  pinkGlow: "rgba(244,114,182,0.2)",
  cyan: "#22D3EE",
  cyanGlow: "rgba(34,211,238,0.15)",
  orange: "#FB923C",
  orangeGlow: "rgba(251,146,60,0.2)",
  green: "#34D399",
  greenGlow: "rgba(52,211,153,0.15)",
  yellow: "#FBBF24",
  red: "#F87171",
  gradient1: "linear-gradient(135deg, #7C5CFC 0%, #F472B6 50%, #FB923C 100%)",
  gradient2: "linear-gradient(135deg, #22D3EE 0%, #7C5CFC 100%)",
  gradient3: "linear-gradient(135deg, #F472B6 0%, #7C5CFC 50%, #22D3EE 100%)",
};

const SLIDE_COLORS = [
  { bg: "linear-gradient(135deg, #7C5CFC, #5B3FD9)", accent: "#F472B6" },
  { bg: "linear-gradient(135deg, #1E1E2E, #2D1B69)", accent: "#22D3EE" },
  { bg: "linear-gradient(135deg, #F472B6, #C026D3)", accent: "#FFF" },
  { bg: "linear-gradient(135deg, #0F766E, #22D3EE)", accent: "#FBBF24" },
  { bg: "linear-gradient(135deg, #1E1E2E, #14141F)", accent: "#7C5CFC" },
  { bg: "linear-gradient(135deg, #FB923C, #EA580C)", accent: "#FFF" },
  { bg: "linear-gradient(135deg, #1E293B, #334155)", accent: "#22D3EE" },
  { bg: "linear-gradient(135deg, #7C3AED, #2563EB)", accent: "#34D399" },
  { bg: "linear-gradient(135deg, #14141F, #1E1E2E)", accent: "#FB923C" },
  { bg: "linear-gradient(135deg, #34D399, #059669)", accent: "#FFF" },
  { bg: "linear-gradient(135deg, #1E1E2E, #2D1B69)", accent: "#F472B6" },
  { bg: "linear-gradient(135deg, #7C5CFC, #F472B6)", accent: "#FFF" },
];

const SLIDE_TYPES = [
  { id: "title", name: "Title", icon: "🎯", num: "01" },
  { id: "problem", name: "Problem", icon: "🔥", num: "02" },
  { id: "solution", name: "Solution", icon: "💡", num: "03" },
  { id: "market", name: "Market Size", icon: "📊", num: "04" },
  { id: "model", name: "Business Model", icon: "💰", num: "05" },
  { id: "traction", name: "Traction", icon: "📈", num: "06" },
  { id: "competition", name: "Competition", icon: "⚔️", num: "07" },
  { id: "gtm", name: "Go-to-Market", icon: "🚀", num: "08" },
  { id: "financials", name: "Financials", icon: "💹", num: "09" },
  { id: "team", name: "Team", icon: "👥", num: "10" },
  { id: "ask", name: "The Ask", icon: "🤝", num: "11" },
  { id: "contact", name: "Contact", icon: "📧", num: "12" },
];

const EXAMPLES = [
  { label: "AI Resume Builder SaaS", icon: "📄", info: "" },
  { label: "Sustainable Fashion Marketplace", icon: "👗", info: "" },
  { label: "Mental Health App for Gen-Z", icon: "🧠", info: "" },
  { label: "EV Charging Network India", icon: "⚡", info: "" },
  { label: "AI Tutor for Competitive Exams", icon: "📚", info: "" },
];

const DETAILED_EXAMPLE = {
  idea: "SkillForge — An AI-powered upskilling platform for working professionals that creates personalized learning paths with real-world projects, mentorship matching, and employer-recognized micro-credentials",
  info: `Company Name: SkillForge
Founded: March 2024
Current Stage: Seed
Valuation: $4.2M (post-money, last round)
Annual Revenue (ARR): $380K
Monthly Revenue (MRR): $35K
MRR Growth: 22% month-over-month
Total Users: 12,400 registered users
Paid Users: 1,850 subscribers
Conversion Rate: 14.9% free-to-paid
Churn Rate: 4.2% monthly
Average Revenue Per User: $19/month
Customer Acquisition Cost (CAC): $32
Lifetime Value (LTV): $420
LTV/CAC Ratio: 13.1x
Burn Rate: $45K/month
Runway: 14 months
Team Size: 8 full-time (4 engineering, 2 content, 1 marketing, 1 ops)
Key Partnerships: 3 employer partners (TCS, Infosys, Wipro) recognizing our credentials
Funding Raised: $600K pre-seed from angel investors
Seeking: $2.5M Seed round
Use of Funds: 40% product/engineering, 25% marketing, 20% content, 15% operations
Competitors: Coursera, Udemy, LinkedIn Learning, Scaler
Our Edge: AI personalization + employer-recognized credentials + project-based learning
Target Market: India's 50M+ working professionals seeking upskilling
Founder: Ashutosh Gupta, BITS Pilani CS '26, prev intern at Google
Co-founder: Priya Sharma, IIT Delhi, 3 years at McKinsey`
};

const SYSTEM_PROMPT = `You are PitchCraft, an expert pitch deck content generator for startups. Given a startup idea, generate complete pitch deck content.
If the founder provides real data (revenue, users, valuation, team, etc.), use their EXACT numbers — do not fabricate or override real metrics. Integrate their data naturally into the appropriate slides.
Respond ONLY with valid JSON, no markdown, no backticks.
{
  "company_name":"Short catchy name",
  "tagline":"One-line description (max 10 words)",
  "problem":{"headline":"Problem in 5 words","points":["Pain point 1 (1 sentence)","Pain point 2","Pain point 3"],"stat":"A shocking statistic about the problem"},
  "solution":{"headline":"Solution in 5 words","description":"2-3 sentence description of your product","features":["Feature 1: brief description","Feature 2: brief description","Feature 3: brief description"]},
  "market":{"tam":"$X billion - Total Addressable Market description","sam":"$X billion - Serviceable Addressable Market","som":"$X million - Serviceable Obtainable Market (Year 1)","growth_rate":"X% CAGR","source":"Market research source"},
  "business_model":{"type":"SaaS/Marketplace/Freemium/etc","revenue_streams":["Stream 1: description","Stream 2: description"],"pricing":"Pricing strategy in 1 sentence","unit_economics":"Key unit economics in 1 sentence (use real CAC/LTV if provided)"},
  "traction":{"metrics":[{"label":"Metric name","value":"Number/amount","growth":"X% growth"},{"label":"Metric 2","value":"Value","growth":"Growth"},{"label":"Metric 3","value":"Value","growth":"Growth"}],"milestones":["Milestone 1","Milestone 2","Milestone 3"]},
  "competition":{"advantage":"Your key unfair advantage in 1 sentence","competitors":[{"name":"Competitor 1","weakness":"Their weakness"},{"name":"Competitor 2","weakness":"Their weakness"},{"name":"Competitor 3","weakness":"Their weakness"}]},
  "gtm":{"channels":["Channel 1: strategy","Channel 2: strategy","Channel 3: strategy"],"phase1":"First 6 months plan","phase2":"6-18 months plan"},
  "financials":{"year1":"Revenue projection Year 1","year2":"Revenue projection Year 2","year3":"Revenue projection Year 3","burn_rate":"Monthly burn rate","breakeven":"When you break even"},
  "team":{"members":[{"name":"Founder Name","role":"CEO","background":"1 sentence background"},{"name":"Co-founder","role":"CTO","background":"1 sentence background"}],"hiring":"Key hires planned"},
  "ask":{"amount":"$X funding amount","use_of_funds":[{"category":"Category","percentage":"X%","detail":"Brief"},{"category":"Category 2","percentage":"X%","detail":"Brief"},{"category":"Category 3","percentage":"X%","detail":"Brief"}],"runway":"X months runway"},
  "contact":{"email":"founder@company.com","website":"www.company.com"}
}
Generate realistic, investor-ready content. Use real market data where possible. Be specific with numbers. If the founder provided real data, those numbers are ground truth — build the narrative around them.`;

// ─── SLIDE RENDERERS ───
function SlideTitle({ data, sc }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", padding: 40 }}>
      <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "0.3em", textTransform: "uppercase", color: sc.accent, marginBottom: 16, opacity: 0.9 }}>INVESTOR DECK 2026</div>
      <h1 style={{ fontSize: "clamp(36px,6vw,56px)", fontWeight: 900, margin: "0 0 12px", letterSpacing: "-0.03em", color: "#fff", lineHeight: 1.1 }}>{data.company_name || "Company Name"}</h1>
      <p style={{ fontSize: "clamp(16px,2.5vw,22px)", fontWeight: 300, color: "rgba(255,255,255,0.8)", maxWidth: 500, lineHeight: 1.4 }}>{data.tagline || "Your tagline here"}</p>
      <div style={{ marginTop: 32, padding: "10px 28px", borderRadius: 50, background: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.2)", fontSize: 13, color: "#fff", letterSpacing: "0.05em" }}>PITCHCRAFT GENERATED</div>
    </div>
  );
}

function SlideProblem({ data, sc }) {
  const p = data.problem || {};
  return (
    <div style={{ padding: "40px 44px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", color: sc.accent, marginBottom: 8 }}>THE PROBLEM</div>
      <h2 style={{ fontSize: 32, fontWeight: 800, color: "#fff", margin: "0 0 20px", lineHeight: 1.2 }}>{p.headline || "Problem Headline"}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
        {(p.points || []).map((pt, i) => (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>⚡</div>
            <p style={{ margin: 0, fontSize: 15, color: "rgba(255,255,255,0.85)", lineHeight: 1.5 }}>{pt}</p>
          </div>
        ))}
      </div>
      {p.stat && <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: "16px 20px", borderLeft: `3px solid ${sc.accent}` }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: sc.accent, lineHeight: 1.5 }}>📊 {p.stat}</p>
      </div>}
    </div>
  );
}

function SlideSolution({ data, sc }) {
  const s = data.solution || {};
  return (
    <div style={{ padding: "40px 44px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", color: sc.accent, marginBottom: 8 }}>THE SOLUTION</div>
      <h2 style={{ fontSize: 30, fontWeight: 800, color: "#fff", margin: "0 0 12px" }}>{s.headline || "Solution"}</h2>
      <p style={{ fontSize: 15, color: "rgba(255,255,255,0.8)", lineHeight: 1.6, marginBottom: 24 }}>{s.description}</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {(s.features || []).map((f, i) => {
          const [title, ...desc] = f.split(":");
          return (
            <div key={i} style={{ background: "rgba(255,255,255,0.06)", borderRadius: 12, padding: 16, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>{["✨", "🔧", "🎯"][i] || "⭐"}</div>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#fff", margin: "0 0 4px" }}>{title}</h4>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.4 }}>{desc.join(":").trim()}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SlideMarket({ data, sc }) {
  const m = data.market || {};
  const circles = [
    { label: "TAM", value: m.tam, size: 180, color: "rgba(124,92,252,0.3)", border: C.violet },
    { label: "SAM", value: m.sam, size: 130, color: "rgba(244,114,182,0.3)", border: C.pink },
    { label: "SOM", value: m.som, size: 80, color: "rgba(34,211,238,0.4)", border: C.cyan },
  ];
  return (
    <div style={{ padding: "40px 44px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", color: sc.accent, marginBottom: 8 }}>MARKET OPPORTUNITY</div>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ position: "relative", width: 200, height: 200, flexShrink: 0 }}>
          {circles.map((c, i) => (
            <div key={i} style={{ position: "absolute", width: c.size, height: c.size, borderRadius: "50%", background: c.color, border: `2px solid ${c.border}`, left: "50%", top: "50%", transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>{c.label}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
          {[["TAM", m.tam, C.violet], ["SAM", m.sam, C.pink], ["SOM", m.som, C.cyan]].map(([l, v, c]) => (
            <div key={l} style={{ borderLeft: `3px solid ${c}`, paddingLeft: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: c, letterSpacing: "0.1em" }}>{l}</div>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "rgba(255,255,255,0.8)", lineHeight: 1.4 }}>{v}</p>
            </div>
          ))}
          {m.growth_rate && <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: "8px 12px", fontSize: 13, color: C.green }}>📈 {m.growth_rate} CAGR</div>}
        </div>
      </div>
    </div>
  );
}

function SlideGeneric({ data, slideType, sc }) {
  const content = data[slideType.id] || data[slideType.id.replace("-", "_")] || {};
  const entries = Object.entries(content).filter(([k, v]) => v && typeof v === "string");
  const arrays = Object.entries(content).filter(([k, v]) => Array.isArray(v));
  return (
    <div style={{ padding: "30px 36px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.2em", color: sc.accent, marginBottom: 6 }}>{slideType.name.toUpperCase()}</div>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: "#fff", margin: "0 0 14px" }}>{slideType.icon} {slideType.name}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, overflow: "hidden", flex: 1 }}>
        {entries.slice(0, 3).map(([k, v]) => (
          <div key={k} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: "8px 12px" }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: sc.accent, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 2 }}>{k.replace(/_/g, " ")}</div>
            <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.85)", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{v}</p>
          </div>
        ))}
        {arrays.slice(0, 2).map(([k, arr]) => (
          <div key={k}>
            <div style={{ fontSize: 9, fontWeight: 700, color: sc.accent, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{k.replace(/_/g, " ")}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {arr.slice(0, 3).map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
                  <span style={{ color: sc.accent, fontSize: 11, flexShrink: 0, marginTop: 1 }}>▸</span>
                  <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.8)", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{typeof item === "string" ? item : Object.values(item).join(" — ")}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SlideRenderer({ data, slideIdx, slideType }) {
  const sc = SLIDE_COLORS[slideIdx % SLIDE_COLORS.length];
  const props = { data, sc };
  const map = {
    title: SlideTitle,
    problem: SlideProblem,
    solution: SlideSolution,
    market: SlideMarket,
  };
  const Comp = map[slideType.id] || SlideGeneric;
  return (
    <div style={{ width: "100%", aspectRatio: "16/9", background: sc.bg, borderRadius: 16, overflow: "hidden", position: "relative", boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>
      {/* Decorative elements */}
      <div style={{ position: "absolute", top: -60, right: -60, width: 200, height: 200, borderRadius: "50%", background: `${sc.accent}08`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -40, left: -40, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.02)", pointerEvents: "none" }} />
      {/* Slide number */}
      <div style={{ position: "absolute", bottom: 16, right: 20, fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em" }}>{slideType.num}/12</div>
      <Comp {...props} slideType={slideType} />
    </div>
  );
}

// ─── PPTX EXPORT ───
async function exportPPTX(data) {
  // Dynamically load pptxgenjs from CDN
  if (!window.PptxGenJS) {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/pptxgenjs/3.12.0/pptxgenjs.bundle.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  const pptx = new window.PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "PitchCraft AI";

  const addSlide = (bgColor, titleText, bodyParts) => {
    const slide = pptx.addSlide();
    slide.background = { color: bgColor };
    if (titleText) {
      slide.addText(titleText, { x: 0.6, y: 0.4, w: "90%", fontSize: 28, bold: true, color: "FFFFFF", fontFace: "Arial" });
    }
    bodyParts.forEach((part, i) => {
      slide.addText(part.text, {
        x: part.x || 0.6, y: part.y || (1.3 + i * 0.55),
        w: part.w || "85%", fontSize: part.size || 14,
        color: part.color || "CCCCCC", bold: part.bold || false,
        fontFace: "Arial", lineSpacing: 22,
      });
    });
  };

  // Title
  const s1 = pptx.addSlide();
  s1.background = { color: "7C5CFC" };
  s1.addText(data.company_name || "Company", { x: 0.6, y: 1.5, w: "90%", fontSize: 44, bold: true, color: "FFFFFF", fontFace: "Arial", align: "center" });
  s1.addText(data.tagline || "", { x: 0.6, y: 2.8, w: "90%", fontSize: 20, color: "E0D4FF", fontFace: "Arial", align: "center" });

  // Problem
  const prob = data.problem || {};
  addSlide("1E1E2E", "🔥 The Problem", [
    { text: prob.headline || "", size: 20, bold: true, color: "FFFFFF" },
    ...(prob.points || []).map((p, i) => ({ text: `⚡ ${p}`, y: 1.8 + i * 0.6 })),
    ...(prob.stat ? [{ text: `📊 ${prob.stat}`, y: 3.8, color: "F472B6", bold: true }] : []),
  ]);

  // Solution
  const sol = data.solution || {};
  addSlide("0F766E", "💡 The Solution", [
    { text: sol.headline || "", size: 20, bold: true, color: "FFFFFF" },
    { text: sol.description || "", y: 1.8 },
    ...(sol.features || []).map((f, i) => ({ text: `✨ ${f}`, y: 2.6 + i * 0.5 })),
  ]);

  // Market
  const mkt = data.market || {};
  addSlide("2D1B69", "📊 Market Opportunity", [
    { text: `TAM: ${mkt.tam || ""}`, size: 16, color: "7C5CFC", bold: true },
    { text: `SAM: ${mkt.sam || ""}`, size: 16, color: "F472B6", bold: true },
    { text: `SOM: ${mkt.som || ""}`, size: 16, color: "22D3EE", bold: true },
    ...(mkt.growth_rate ? [{ text: `📈 Growth: ${mkt.growth_rate}`, y: 3.5, color: "34D399" }] : []),
  ]);

  // Remaining slides
  const sections = [
    ["model", "💰 Business Model", "FB923C"],
    ["traction", "📈 Traction", "1E293B"],
    ["competition", "⚔️ Competition", "7C3AED"],
    ["gtm", "🚀 Go-to-Market", "14141F"],
    ["financials", "💹 Financial Projections", "059669"],
    ["team", "👥 Team", "1E1E2E"],
    ["ask", "🤝 The Ask", "7C5CFC"],
  ];

  sections.forEach(([key, title, bg]) => {
    const d = data[key] || {};
    const parts = [];
    Object.entries(d).forEach(([k, v]) => {
      if (typeof v === "string") parts.push({ text: `${k.replace(/_/g, " ").toUpperCase()}: ${v}`, size: 13 });
      if (Array.isArray(v)) v.forEach(item => {
        if (typeof item === "string") parts.push({ text: `▸ ${item}`, size: 12 });
        else if (typeof item === "object") parts.push({ text: `▸ ${Object.values(item).join(" — ")}`, size: 12 });
      });
    });
    addSlide(bg, title, parts.slice(0, 8).map((p, i) => ({ ...p, y: 1.3 + i * 0.5 })));
  });

  // Contact
  const s12 = pptx.addSlide();
  s12.background = { color: "7C5CFC" };
  s12.addText("Thank You", { x: 0.6, y: 1.8, w: "90%", fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial", align: "center" });
  s12.addText(`${data.contact?.email || ""}\n${data.contact?.website || ""}`, { x: 0.6, y: 3, w: "90%", fontSize: 18, color: "E0D4FF", fontFace: "Arial", align: "center" });
  s12.addText("Generated by PitchCraft AI", { x: 0.6, y: 4.2, w: "90%", fontSize: 11, color: "B0A4E0", fontFace: "Arial", align: "center" });

  await pptx.writeFile({ fileName: `${(data.company_name || "PitchDeck").replace(/\s+/g, "_")}_PitchDeck.pptx` });
}

// ─── LOADING ANIMATION ───
function PitchLoader({ idea }) {
  const [step, setStep] = useState(0);
  const steps = ["Analyzing your idea...", "Researching market data...", "Building competitive landscape...", "Crafting financial projections...", "Designing slide content...", "Polishing the deck..."];
  useEffect(() => { const i = setInterval(() => setStep(s => Math.min(s + 1, steps.length - 1)), 2000); return () => clearInterval(i); }, []);
  return (
    <div style={{ textAlign: "center", padding: "80px 20px" }}>
      <div style={{ width: 80, height: 80, borderRadius: 20, background: C.gradient1, margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, animation: "pulse 2s ease infinite" }}>🚀</div>
      <h3 style={{ fontSize: 22, fontWeight: 700, color: C.text, margin: "0 0 8px" }}>Crafting Your Pitch Deck</h3>
      <p style={{ fontSize: 14, color: C.textDim, marginBottom: 30, maxWidth: 400, margin: "0 auto 30px" }}>"{idea}"</p>
      <div style={{ maxWidth: 400, margin: "0 auto" }}>
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", opacity: i <= step ? 1 : 0.3, transition: "all .5s" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: i < step ? C.green : i === step ? C.violet : C.surface, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff", transition: "all .5s", border: i === step ? `2px solid ${C.violet}` : "2px solid transparent" }}>
              {i < step ? "✓" : i === step ? "◆" : "○"}
            </div>
            <span style={{ fontSize: 13, color: i <= step ? C.text : C.textMuted }}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ───
export default function PitchCraft() {
  const [idea, setIdea] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [showAdditional, setShowAdditional] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [exporting, setExporting] = useState(false);
  const inputRef = useRef(null);

  const generate = useCallback(async (customIdea, customInfo) => {
    const q = customIdea || idea;
    if (!q.trim()) return;
    setIdea(q);
    if (customInfo !== undefined) setAdditionalInfo(customInfo);
    const info = customInfo !== undefined ? customInfo : additionalInfo;
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveSlide(0);

    const userMsg = info.trim()
      ? `Generate a complete pitch deck for this startup idea: ${q}\n\nIMPORTANT — The founder has provided real data. Use these EXACT numbers in the deck instead of generating estimates:\n${info}`
      : `Generate a complete pitch deck for this startup idea: ${q}`;

    try {
      const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userMsg }],
        }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error.message);
      const txt = d.content.filter(b => b.type === "text").map(b => b.text).join("");
      let clean = txt.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      const parsed = JSON.parse(clean);
      if (parsed.error) throw new Error(parsed.error);
      setResult(parsed);
    } catch (e) {
      setError(e.message || "Failed to generate. Try again.");
    } finally {
      setLoading(false);
    }
  }, [idea, additionalInfo]);

  const handleExport = async () => {
    if (!result) return;
    setExporting(true);
    try { await exportPPTX(result); } catch (e) { alert("Export failed: " + e.message); }
    setExporting(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@300;400;500;600;700;800&family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}}
        @keyframes gradientMove{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
        .pc-input{transition:all .3s}.pc-input:focus{outline:none;border-color:${C.violet}!important;box-shadow:0 0 0 4px ${C.violetGlow}!important}
        .pc-input::placeholder{color:${C.textMuted}}
        .pc-btn{transition:all .2s}.pc-btn:hover{transform:translateY(-2px);box-shadow:0 8px 30px ${C.violetGlow}}
        .pc-chip{transition:all .2s}.pc-chip:hover{background:${C.surfaceHover}!important;border-color:${C.violet}50!important;transform:scale(1.03)}
        .pc-slide-btn{transition:all .2s}.pc-slide-btn:hover{background:${C.surfaceHover}!important}
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-thumb{background:${C.violet}40;border-radius:3px}
      `}</style>

      {/* NAV */}
      <nav style={{ padding: "14px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: `${C.bg}ee`, backdropFilter: "blur(12px)", zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: C.gradient1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🚀</div>
          <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em" }}>Pitch<span style={{ background: C.gradient1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Craft</span></span>
          <span style={{ fontSize: 9, fontWeight: 600, color: C.violet, background: C.violetGlow, padding: "2px 8px", borderRadius: 4, fontFamily: "'JetBrains Mono'" }}>AI</span>
        </div>
        {result && (
          <button className="pc-btn" onClick={handleExport} disabled={exporting} style={{ padding: "9px 20px", fontSize: 13, fontWeight: 600, background: C.gradient1, color: "#fff", border: "none", borderRadius: 10, cursor: exporting ? "wait" : "pointer" }}>
            {exporting ? "⏳ Exporting..." : "📥 Export PPTX"}
          </button>
        )}
      </nav>

      {/* HERO / INPUT */}
      {!result && !loading && (
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "60px 20px", textAlign: "center", animation: "fadeIn .6s ease" }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.15em", color: C.violet, marginBottom: 12 }}>AI-POWERED PITCH DECK GENERATOR</div>
          <h1 style={{ fontSize: "clamp(32px,6vw,52px)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.03em", marginBottom: 16 }}>
            Describe your startup.{" "}
            <span style={{ background: C.gradient1, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Get a pitch deck.</span>
          </h1>
          <p style={{ fontSize: 16, color: C.textDim, maxWidth: 500, margin: "0 auto 32px", lineHeight: 1.6 }}>
            PitchCraft generates investor-ready pitch deck content with market data, financial projections, and competitive analysis — in seconds.
          </p>

          <div style={{ display: "flex", gap: 10 }}>
            <textarea ref={inputRef} value={idea} onChange={e => setIdea(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !showAdditional) { e.preventDefault(); generate(); } }}
              className="pc-input" placeholder="Describe your startup idea... e.g. 'An AI-powered resume builder that helps job seekers create ATS-optimized resumes with one click'"
              style={{ flex: 1, padding: "16px 18px", fontSize: 15, fontFamily: "'DM Sans'", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, color: C.text, resize: "none", height: 100, lineHeight: 1.5 }} />
          </div>

          {/* Additional Info Toggle */}
          <button onClick={() => setShowAdditional(!showAdditional)}
            style={{ marginTop: 10, padding: "8px 16px", fontSize: 12, fontWeight: 600, background: showAdditional ? C.violetGlow : C.surface, border: `1px solid ${showAdditional ? C.violet + "50" : C.border}`, borderRadius: 10, color: showAdditional ? C.violet : C.textDim, cursor: "pointer", fontFamily: "'DM Sans'", transition: "all .2s" }}>
            {showAdditional ? "▾ Hide Additional Info" : "▸ I have real numbers (revenue, users, valuation...)"} 
          </button>

          {showAdditional && (
            <div style={{ marginTop: 10, animation: "fadeIn .3s" }}>
              <textarea value={additionalInfo} onChange={e => setAdditionalInfo(e.target.value)}
                className="pc-input" placeholder={`Paste your real startup data here, for example:\n\nAnnual Revenue: $380K\nMonthly Users: 12,400\nValuation: $4.2M\nTeam Size: 8\nBurn Rate: $45K/month\nFunding Raised: $600K\nSeeking: $2.5M Seed\nCompetitors: Coursera, Udemy\nFounder: Your Name, Background\n\n...any numbers you have — PitchCraft will use your EXACT data`}
                style={{ width: "100%", padding: "14px 16px", fontSize: 13, fontFamily: "'DM Sans'", background: C.surface, border: `1px dashed ${C.violet}30`, borderRadius: 12, color: C.text, resize: "vertical", minHeight: 120, lineHeight: 1.6 }} />
              <p style={{ fontSize: 11, color: C.violet, marginTop: 6, textAlign: "left" }}>💡 The AI will use your exact numbers instead of generating estimates</p>
            </div>
          )}

          <button className="pc-btn" onClick={() => generate()} disabled={!idea.trim()} style={{ marginTop: 12, width: "100%", padding: "14px", fontSize: 16, fontWeight: 700, background: idea.trim() ? C.gradient1 : C.surface, color: idea.trim() ? "#fff" : C.textMuted, border: "none", borderRadius: 12, cursor: idea.trim() ? "pointer" : "not-allowed" }}>
            🚀 Generate Pitch Deck
          </button>

          <div style={{ marginTop: 28 }}>
            <p style={{ fontSize: 12, color: C.textMuted, marginBottom: 10 }}>TRY AN EXAMPLE</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
              {EXAMPLES.map(e => (
                <button key={e.label} className="pc-chip" onClick={() => { setIdea(e.label); setAdditionalInfo(""); setShowAdditional(false); generate(e.label, ""); }}
                  style={{ padding: "8px 16px", fontSize: 13, fontFamily: "'DM Sans'", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, color: C.textDim, cursor: "pointer" }}>
                  {e.icon} {e.label}
                </button>
              ))}
              {/* Detailed example with real data */}
              <button className="pc-chip" onClick={() => { setIdea(DETAILED_EXAMPLE.idea); setAdditionalInfo(DETAILED_EXAMPLE.info); setShowAdditional(true); generate(DETAILED_EXAMPLE.idea, DETAILED_EXAMPLE.info); }}
                style={{ padding: "8px 16px", fontSize: 13, fontFamily: "'DM Sans'", background: C.violetGlow, border: `1px solid ${C.violet}40`, borderRadius: 20, color: C.violet, cursor: "pointer", fontWeight: 600 }}>
                ⭐ Full Example with Real Data
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginTop: 50 }}>
            {[{ icon: "⚡", title: "12 Slides", desc: "Complete deck from title to ask" }, { icon: "📊", title: "Real Data", desc: "Market sizing & financials" }, { icon: "📥", title: "PPTX Export", desc: "Download & present instantly" }].map(f => (
              <div key={f.title} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20, textAlign: "left" }}>
                <span style={{ fontSize: 24 }}>{f.icon}</span>
                <h3 style={{ fontSize: 14, fontWeight: 700, margin: "8px 0 4px" }}>{f.title}</h3>
                <p style={{ fontSize: 12, color: C.textDim, lineHeight: 1.4, margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LOADING */}
      {loading && <PitchLoader idea={idea} />}

      {/* ERROR */}
      {error && (
        <div style={{ maxWidth: 500, margin: "60px auto", textAlign: "center", padding: 20 }}>
          <div style={{ background: `${C.red}15`, border: `1px solid ${C.red}30`, borderRadius: 14, padding: 20 }}>
            <p style={{ fontSize: 14, color: C.red, margin: "0 0 12px" }}>{error}</p>
            <button className="pc-btn" onClick={() => generate()} style={{ padding: "8px 20px", fontSize: 13, background: C.gradient1, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>Try Again</button>
          </div>
        </div>
      )}

      {/* RESULT — SLIDE DECK VIEWER */}
      {result && (
        <div style={{ display: "flex", minHeight: "calc(100vh - 60px)", animation: "fadeIn .5s" }}>
          {/* Sidebar */}
          <div style={{ width: 220, borderRight: `1px solid ${C.border}`, padding: "16px 10px", overflowY: "auto", flexShrink: 0, background: C.surface }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, letterSpacing: "0.1em", padding: "0 8px 10px" }}>SLIDES ({SLIDE_TYPES.length})</div>
            {SLIDE_TYPES.map((st, i) => (
              <button key={st.id} className="pc-slide-btn" onClick={() => setActiveSlide(i)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: activeSlide === i ? C.violetGlow : "transparent", border: activeSlide === i ? `1px solid ${C.violet}40` : "1px solid transparent", borderRadius: 10, cursor: "pointer", textAlign: "left", marginBottom: 2 }}>
                <span style={{ fontSize: 16 }}>{st.icon}</span>
                <div>
                  <span style={{ fontSize: 9, fontFamily: "'JetBrains Mono'", color: C.textMuted }}>{st.num}</span>
                  <div style={{ fontSize: 13, fontWeight: activeSlide === i ? 600 : 400, color: activeSlide === i ? C.text : C.textDim }}>{st.name}</div>
                </div>
              </button>
            ))}
            <div style={{ padding: "16px 8px 8px", borderTop: `1px solid ${C.border}`, marginTop: 10 }}>
              <button className="pc-btn" onClick={handleExport} disabled={exporting} style={{ width: "100%", padding: "10px", fontSize: 12, fontWeight: 600, background: C.gradient1, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>
                {exporting ? "Exporting..." : "📥 Export PPTX"}
              </button>
            </div>
          </div>

          {/* Main slide area */}
          <div style={{ flex: 1, padding: "30px 40px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: "100%", maxWidth: 860 }}>
              {/* Company name header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{result.company_name}</h2>
                  <p style={{ fontSize: 13, color: C.textDim, margin: "2px 0 0" }}>{result.tagline}</p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setActiveSlide(Math.max(0, activeSlide - 1))} disabled={activeSlide === 0}
                    style={{ width: 36, height: 36, borderRadius: 10, background: C.surface, border: `1px solid ${C.border}`, cursor: activeSlide > 0 ? "pointer" : "not-allowed", color: C.text, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>←</button>
                  <button onClick={() => setActiveSlide(Math.min(SLIDE_TYPES.length - 1, activeSlide + 1))} disabled={activeSlide === SLIDE_TYPES.length - 1}
                    style={{ width: 36, height: 36, borderRadius: 10, background: C.surface, border: `1px solid ${C.border}`, cursor: activeSlide < SLIDE_TYPES.length - 1 ? "pointer" : "not-allowed", color: C.text, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>→</button>
                </div>
              </div>

              {/* Active Slide */}
              <div key={activeSlide} style={{ animation: "fadeIn .3s ease" }}>
                <SlideRenderer data={result} slideIdx={activeSlide} slideType={SLIDE_TYPES[activeSlide]} />
              </div>

              {/* Slide dots */}
              <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 20 }}>
                {SLIDE_TYPES.map((_, i) => (
                  <button key={i} onClick={() => setActiveSlide(i)}
                    style={{ width: activeSlide === i ? 24 : 8, height: 8, borderRadius: 4, background: activeSlide === i ? C.violet : C.surface, border: "none", cursor: "pointer", transition: "all .3s" }} />
                ))}
              </div>

              {/* New deck button */}
              <div style={{ textAlign: "center", marginTop: 30 }}>
                <button className="pc-chip" onClick={() => { setResult(null); setIdea(""); setAdditionalInfo(""); setShowAdditional(false); }}
                  style={{ padding: "8px 20px", fontSize: 12, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, color: C.textDim, cursor: "pointer" }}>
                  ✨ Generate New Deck
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      {!result && !loading && (
        <footer style={{ textAlign: "center", padding: "40px 20px", borderTop: `1px solid ${C.border}` }}>
          <p style={{ fontSize: 10, color: C.textMuted, fontFamily: "'JetBrains Mono'" }}>PitchCraft v1.0 · Ashutosh · BITS Pilani · 2026</p>
        </footer>
      )}
    </div>
  );
}
