# NurseHandoff

A voice-first nurse shift handoff tool powered by GPT-4o. Outgoing nurses speak their patient report, which gets transcribed and turned into a structured AI summary. Incoming nurses review the summary, ask follow-up questions grounded in the original transcript, and acknowledge receipt.

## How It Works

1. **Outgoing nurse** selects a patient, hits record, and verbally gives their handoff report
2. Browser speech-to-text transcribes the audio in real time
3. The transcript is sent to GPT-4o, which produces a structured summary (vitals, meds, key events, action items, alerts)
4. **Incoming nurse** reviews the AI summary, expands the raw transcript if needed, and asks follow-up questions
5. The AI answers questions using only what was said in the original transcript
6. Incoming nurse acknowledges the handoff to complete the transfer

## Tech Stack

- **Frontend:** React, Tailwind CSS, Vite, React Router, Lucide icons
- **Backend:** Express, Prisma ORM, SQLite
- **AI:** OpenAI GPT-4o (summary generation + Q&A)
- **Speech:** Web Speech API (browser-native, no extra dependencies)

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI API key

### Setup

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/nurse-handoff.git
cd nurse-handoff

# Server
cd server
npm install
echo "OPENAI_API_KEY=your_key_here" > .env
npx prisma db push
node seed.js
node index.js

# Client (in a separate terminal)
cd client
npm install
npm run dev
```

The client runs on `http://localhost:5173` and proxies API requests to the server on port `3001`.

### Seed Data

The seed script creates five sample patients with realistic medical details (diagnoses, allergies, code statuses) so you can test immediately.

## Project Structure

```
nurse-handoff/
├── client/
│   ├── src/
│   │   ├── App.jsx            # Routing, nav bars, incoming handoff list
│   │   ├── api.js             # Fetch wrapper for all API calls
│   │   ├── main.jsx           # Entry point
│   │   ├── index.css          # Tailwind + custom animations
│   │   └── pages/
│   │       ├── RoleSelect.jsx  # Landing page (outgoing vs incoming)
│   │       ├── Dashboard.jsx   # Patient list for outgoing nurse
│   │       ├── Record.jsx      # Speech recording + transcript editing
│   │       └── HandoffView.jsx # AI summary, Q&A chat, acknowledgment
│   ├── vite.config.js
│   └── tailwind.config.js
└── server/
    ├── index.js               # Express app entry point
    ├── seed.js                # Sample patient data
    ├── prisma/
    │   └── schema.prisma      # Patient, Handoff, and QA models
    └── routes/
        ├── patients.js        # GET /api/patients
        └── handoffs.js        # CRUD + AI summary + Q&A endpoints
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/patients` | List all patients |
| GET | `/api/patients/:id` | Get a single patient with handoff history |
| POST | `/api/handoffs` | Create a handoff (triggers AI summary) |
| GET | `/api/handoffs` | List all ready handoffs |
| GET | `/api/handoffs/:id` | Get a handoff with Q&A pairs |
| GET | `/api/handoffs/patient/:patientId` | Get handoffs for a patient |
| POST | `/api/handoffs/:id/ask` | Ask a follow-up question (AI-answered) |
| PATCH | `/api/handoffs/:id/ack` | Acknowledge a handoff |

## License

MIT
