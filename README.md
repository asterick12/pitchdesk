# 🚀 PitchCraft — AI-Powered Pitch Deck Generator

PitchCraft generates investor-ready pitch deck content with market data, financial projections, and competitive analysis — in seconds. Export to PPTX with one click.

## Features

- **12 Investor-Ready Slides**: Title, Problem, Solution, Market Size (TAM/SAM/SOM), Business Model, Traction, Competition, Go-to-Market, Financials, Team, The Ask, Contact
- **Real Data Integration**: Founders can input actual metrics (revenue, users, valuation, burn rate) and PitchCraft uses exact numbers
- **PPTX Export**: Download a real PowerPoint file ready to present
- **Visual Slide Preview**: Interactive slide viewer with navigation
- **AI-Powered**: Uses LLMs to generate realistic, data-driven content

## Quick Start

### Prerequisites
- Node.js 18+
- An OpenRouter API key (free: [openrouter.ai](https://openrouter.ai))

### Local Development
```bash
# Backend
cd backend && npm install
OPENROUTER_API_KEY=sk-or-v1-YOUR_KEY node server.js

# Frontend (new terminal)
cd frontend && npm install && npm start
```

### Deploy to Google Cloud Run
```bash
gcloud run deploy pitchcraft \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars "OPENROUTER_API_KEY=sk-or-v1-YOUR_KEY"
```

## Tech Stack

- **Frontend**: React 18
- **Backend**: Express.js (API proxy)
- **AI**: OpenRouter (Llama 3.3 70B / auto-routing)
- **Export**: pptxgenjs
- **Hosting**: Google Cloud Run

## Screenshots

*Coming soon*

## License

MIT

---

Built by **Ashutosh Gupta** · BITS Pilani · 2026
