<div align="center">

# 🎙️ VoiceKhata

### *Bolo, Likhao — Voice-First Ledger for Every Kirana Store*

**A voice-powered, AI-driven Khata (ledger) app built for Indian shopkeepers.**  
Speak in natural Hindi/Hinglish, record udhar & payments instantly, and let AI handle the rest.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple.svg)](https://vitejs.dev/)

</div>

---

## 📖 Table of Contents

1. [What is VoiceKhata?](#-what-is-voicekhata)
2. [The Problem It Solves](#-the-problem-it-solves)
3. [Key Features](#-key-features)
4. [How It Works — Full User Flow](#-how-it-works--full-user-flow)
5. [Tech Stack](#-tech-stack)
6. [Project Structure](#-project-structure)
7. [API Reference](#-api-reference)
8. [Prerequisites](#-prerequisites)
9. [Installation & Setup](#-installation--setup)
10. [Environment Variables](#-environment-variables)
11. [Running the App](#-running-the-app)
12. [Building for Production](#-building-for-production)
13. [Docker Deployment](#-docker-deployment)
14. [Cloud Deployment](#-cloud-deployment)
15. [Contributing](#-contributing)

---

## 🏪 What is VoiceKhata?

**VoiceKhata** is a full-stack, voice-first digital ledger application designed specifically for **Indian Kirana store owners and small retailers**. It replaces the traditional paper-based *khata* (ledger book) with an intelligent, voice-driven experience.

Shopkeepers can simply **speak a command in Hindi or Hinglish** — like *"Ramesh ne 500 rupaye ka udhar liya"* — and the system automatically:
- Understands the intent (udhar or payment)
- Extracts the customer name, amount, and due date
- Matches the customer from the existing database
- Asks for confirmation before saving
- Speaks back a Hindi confirmation aloud

No typing. No internet dependency for the core flow. No literacy required.

> Built as a **Hackathon Project** for the **SCALAR Hackathon**.

---

## 🧩 The Problem It Solves

Millions of Kirana store owners across India still maintain credit (udhar) records in physical notebooks. This leads to:

| Pain Point | Traditional | VoiceKhata |
|---|---|---|
| Recording transactions | Manual pen & paper | Speak once, done ✅ |
| Remembering who owes what | Memory / torn notebooks | Real-time dashboard ✅ |
| Chasing overdue payments | Awkward in-person requests | 1-click WhatsApp reminder ✅ |
| Identifying walk-in customers | No system | Face scan + spoken greeting ✅ |
| Language barrier | English-only apps | Native Hindi/Hinglish NLP ✅ |

---

## ✨ Key Features

### 🎙️ Voice Command Engine
- **Speak naturally** in Hindi/Hinglish — the app understands you
- Real-time **live waveform visualizer** while recording
- **Web Speech API** integration for browser-based transcription
- Automatic **audio level detection** with animated mic button
- Fallback **manual text input** for noisy environments
- **Quick Chips** — pre-built shortcut phrases for common commands

### 🧠 AI-Powered NLP (Natural Language Processing)
- **Intent Classification**: Detects `add_udhar`, `record_payment`, `query_balance`, `query_overdue`
- **Entity Extraction**: Pulls out customer name, amount (₹), and due date from speech
- **Confidence Scoring**: Low-confidence inputs trigger a re-speak prompt
- **Smart Disambiguation**: If two customers share a name (e.g., two "Ramesh"), shows photo cards to pick the right one
- **New Customer Detection**: Automatically detects when a customer is new and asks for consent

### 📸 Camera + Face Recognition
- **Live camera preview** in the app (front/back camera toggle)
- **Auto snapshot** when mic recording starts (captures customer's face)
- **Customer Arrival Scanner**: Scan a walk-in customer's face and get an instant spoken Hindi greeting contextual to their balance status
  - Overdue → Polite reminder spoken aloud
  - Regular balance → Balance summary
  - Fully paid → Warm welcome

### 💬 Spoken Confirmations (Hindi TTS)
- Every confirmation, error, and result is **spoken aloud in Hindi** via Text-to-Speech
- Shopkeepers never need to look at the screen — fully eyes-free operation

### 📊 Dashboard & Analytics
- **Total Outstanding Amount** across all customers
- **Overdue Customers** count and amount
- **Today's Collections** summary
- **Top Debtors** list with photos
- **Collection Trend** chart (Recharts)

### 👤 Customer Management
- Full **customer ledger** with transaction history
- Each entry shows: type (udhar/payment), amount, date, due date, running balance
- **WhatsApp Reminder** — 1-click to generate a pre-filled WhatsApp message in Hindi
- Customer **profile page** with photo, phone, area, and full ledger

### 📱 Progressive Web App (PWA)
- **Installable** on Android/iOS home screen
- **Offline-ready** with service worker caching
- Mobile-first, responsive UI

### 🌙 Dark Mode
- Full **light/dark mode** support with smooth transitions

---

## 🔄 How It Works — Full User Flow

```
Shopkeeper opens VoiceKhata
         │
         ▼
   Customer walks in
         │
         ├─── [Optional] Face Scan → AI greets in Hindi based on balance
         │
         ▼
  Shopkeeper taps 🎙️ Mic Button
         │
         ├─── Camera auto-captures customer snapshot
         ├─── Mic starts recording
         └─── Live waveform shows audio levels
         │
         ▼
  Shopkeeper speaks:
  "Suresh ne 300 rupaye ka udhar liya, kal dega"
         │
         ▼
  Recording stops → Audio + Transcript sent to backend
         │
         ▼
  NLP Service processes:
  ├── Intent: add_udhar
  ├── Customer: Suresh (matched in DB)
  ├── Amount: ₹300
  └── Due Date: tomorrow
         │
         ▼
  Confirmation Sheet appears:
  "Suresh ke khate mein ₹300 ka udhar likhna hai?"
  [✅ Confirm] [❌ Cancel] [✏️ Edit]
         │
         ▼
  Shopkeeper taps ✅ Confirm
         │
         ▼
  Transaction saved → TTS speaks:
  "Suresh ke khate mein ₹300 ka udhar likh diya gaya hai."
         │
         ▼
  Dashboard updates in real-time ✅
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 18.3 | UI framework |
| **TypeScript** | 5.6 | Type safety |
| **Vite** | 5.4 | Build tool & dev server |
| **Tailwind CSS** | 3.4 | Utility-first styling |
| **Zustand** | 5.0 | Global state management |
| **React Router DOM** | 6.28 | Client-side routing |
| **Framer Motion** | 12 | Animations & transitions |
| **Recharts** | 2.13 | Charts & analytics |
| **Lucide React** | 1.16 | Icon set |
| **Canvas Confetti** | 1.9 | Success celebration animation |
| **Web Speech API** | Browser built-in | Real-time speech recognition |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 18+ | JavaScript runtime |
| **Express.js** | 5.3 | REST API framework |
| **TypeScript** | 5.6 | Type-safe server code |
| **tsx** | 4.23 | TypeScript executor (no compile step needed) |
| **Multer** | 2.5 | Audio/image file upload handling |
| **CORS** | 2.8 | Cross-origin request support |
| **dotenv** | 18 | Environment variable management |

### DevOps & Tooling
| Technology | Purpose |
|---|---|
| **concurrently** | Run frontend + backend simultaneously |
| **Docker** | Containerized deployment |
| **Vite PWA Plugin** | Service worker + manifest generation |
| **Vitest** | Unit testing |
| **PostCSS + Autoprefixer** | CSS processing |

### Data Storage
- **JSON file-based database** (`server/data/`) — zero setup, no external DB required
- Easily replaceable with PostgreSQL, MongoDB, or any database

---

## 📁 Project Structure

```
SCALAR HACKATON/
│
├── 📂 src/                          # React Frontend
│   ├── 📂 api/
│   │   ├── client.ts               # Axios API client (all backend calls)
│   │   ├── mockData.ts             # Seed/mock data for development
│   │   └── mockEngine.ts           # Mock NLP engine for offline testing
│   │
│   ├── 📂 components/
│   │   ├── 📂 voice/               # Core voice UI components
│   │   │   ├── MicButton.tsx       # Animated mic recording button
│   │   │   ├── LiveWaveform.tsx    # Real-time audio level visualizer
│   │   │   ├── StatusStepper.tsx   # Flow step indicator (idle→listening→saved)
│   │   │   ├── QuickChips.tsx      # Pre-built shortcut command chips
│   │   │   ├── CameraPreview.tsx   # Live camera + snapshot display
│   │   │   ├── SavedResultCard.tsx # Success result display card
│   │   │   └── CustomerArrivalScanner.tsx  # Walk-in face scan + greeting
│   │   │
│   │   └── 📂 modals/              # Dialog/modal components
│   │       ├── ConfirmationSheet.tsx    # Transaction confirmation bottom sheet
│   │       ├── DisambiguationModal.tsx  # Pick the right customer (name clash)
│   │       └── ConsentDialog.tsx        # New customer consent dialog
│   │
│   ├── 📂 hooks/
│   │   ├── useRecorder.ts          # Mic recording + Web Speech API hook
│   │   └── useCamera.ts            # Camera stream + snapshot hook
│   │
│   ├── 📂 pages/
│   │   ├── Home.tsx                # Main voice command page
│   │   ├── Dashboard.tsx           # Analytics & overview
│   │   ├── CustomerList.tsx        # All customers list
│   │   ├── CustomerProfile.tsx     # Individual customer ledger
│   │   └── Settings.tsx            # App settings (dark mode, language, etc.)
│   │
│   ├── 📂 store/
│   │   ├── useVoiceStore.ts        # Voice flow state machine (Zustand)
│   │   ├── useSettingsStore.ts     # App settings store
│   │   └── useOfflineStore.ts      # Offline queue store
│   │
│   ├── 📂 types/
│   │   └── index.ts                # All shared TypeScript interfaces
│   │
│   ├── 📂 utils/
│   │   ├── tts.ts                  # Text-to-Speech (Hindi) utility
│   │   ├── audioCues.ts            # Sound effects & haptic feedback
│   │   ├── formatting.ts           # Currency, date formatters
│   │   └── formatting2.ts          # Additional formatters
│   │
│   ├── App.tsx                     # Root component with router
│   ├── main.tsx                    # App entry point
│   └── index.css                   # Global styles
│
├── 📂 server/                       # Express Backend
│   ├── 📂 src/
│   │   ├── index.ts                # Server entry point
│   │   │
│   │   ├── 📂 routes/
│   │   │   ├── voiceRoutes.ts      # POST /api/voice/command, /confirm
│   │   │   ├── customerRoutes.ts   # GET/DELETE /api/customers, reminders
│   │   │   ├── dashboardRoutes.ts  # GET /api/dashboard
│   │   │   └── faceRoutes.ts       # POST /api/face/identify, /arrival-scan
│   │   │
│   │   ├── 📂 services/
│   │   │   ├── nlpService.ts       # NLP engine: intent, entity extraction
│   │   │   └── faceService.ts      # Face identification & arrival greeting
│   │   │
│   │   ├── 📂 db/
│   │   │   └── database.ts         # JSON file-based database layer
│   │   │
│   │   └── 📂 types/
│   │       └── index.ts            # Backend TypeScript types
│   │
│   └── 📂 data/                    # Persistent data files (JSON)
│       └── voicekhata.json         # Customer & ledger data storage
│
├── 📂 public/
│   ├── manifest.json               # PWA manifest
│   └── sw.js                       # Service worker (offline support)
│
├── Dockerfile                      # Docker container definition
├── DEPLOYMENT_GUIDE.md             # Deployment instructions
├── vite.config.ts                  # Vite + PWA configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── tsconfig.json                   # TypeScript configuration
├── postcss.config.js               # PostCSS configuration
├── package.json                    # Dependencies & scripts
├── .env.example                    # Example environment variables
└── index.html                      # HTML entry point
```

---

## 🌐 API Reference

### Base URL
- **Development**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/health`

---

### 🎙️ Voice Routes — `/api/voice`

#### `POST /api/voice/command`
Process a voice command (audio file or text transcript).

**Request** — `multipart/form-data`:
| Field | Type | Description |
|---|---|---|
| `audio` | File (optional) | Audio recording (max 10MB) |
| `image` | File (optional) | Customer face snapshot |
| `transcript_hint` | string | Text transcript of speech |
| `consent` | boolean | Whether user has given consent for new customer |

**Response**:
```json
{
  "transcript": "Ramesh ne 500 rupaye ka udhar liya",
  "intent": "add_udhar",
  "extracted": {
    "customer_name": "Ramesh",
    "amount": 500,
    "due_date": "2026-12-07",
    "type": "udhar"
  },
  "confidence": 0.96,
  "confirmation_text": "Ramesh ke khate mein ₹500 ka udhar likhna hai?",
  "pending_action_id": "pending_1234567890",
  "candidates": [{ "id": "cust_1", "name": "Ramesh Kumar", "balance": 1450, ... }]
}
```

**Intent Values**:
- `add_udhar` — Record a credit (money owed by customer)
- `record_payment` — Record a payment received
- `query_balance` — Ask for a customer's current balance
- `query_overdue` — Ask who has overdue payments today

---

#### `POST /api/voice/confirm`
Confirm or cancel a pending transaction.

**Request** — `application/json`:
```json
{
  "pending_action_id": "pending_1234567890",
  "confirmed": true,
  "selected_customer_id": "cust_1",
  "edits": {
    "amount": 600,
    "type": "udhar"
  }
}
```

**Response**:
```json
{
  "status": "success",
  "spoken_reply": "Ramesh ke khate mein ₹500 ka udhar likh diya gaya hai. Naya baaki ₹1,950 hai.",
  "new_balance": 1950,
  "customer_id": "cust_1",
  "entry": { "id": "led_xyz", "type": "udhar", "amount": 500, ... }
}
```

---

### 👤 Customer Routes — `/api/customers`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/customers` | List all customers |
| `GET` | `/api/customers/:id` | Get full customer profile + ledger |
| `DELETE` | `/api/customers/:id` | Delete a customer |
| `POST` | `/api/customers/:id/reminder` | Generate WhatsApp reminder URL |

#### WhatsApp Reminder Response:
```json
{
  "whatsapp_url": "https://wa.me/919876543210?text=Namaste%20Ramesh...",
  "message": "Namaste Ramesh ji, aapke VoiceKhata mein ₹1,950 ki udhaari baaki hai..."
}
```

---

### 📊 Dashboard Route — `/api/dashboard`

#### `GET /api/dashboard`
**Response**:
```json
{
  "total_outstanding": 48500,
  "overdue_amount": 12300,
  "today_collections": 3200,
  "overdue_count": 3,
  "overdue_customers": [ { "id": "cust_2", "name": "Suresh Verma", ... } ],
  "top_debtors": [ { "id": "cust_1", "name": "Ramesh Kumar", "amount": 5400 } ],
  "collection_trend": [ { "day": "Mon", "amount": 2500 }, ... ]
}
```

---

### 📸 Face Routes — `/api/face`

#### `POST /api/face/identify`
Identify a customer from a face image.

**Request** — `multipart/form-data`: `image` (File)

#### `POST /api/face/arrival-scan`
Scan a walk-in customer and get a contextual Hindi greeting.

**Request** — `multipart/form-data`:
| Field | Type | Description |
|---|---|---|
| `image` | File (optional) | Customer face photo |
| `customer_id` | string (optional) | Hint if customer ID is already known |

**Response**:
```json
{
  "identified": true,
  "customer": { "id": "cust_1", "name": "Ramesh Kumar", "balance": 1450, ... },
  "spoken_greeting": "Namaste! Yeh Ramesh Kumar hain. Inke khate mein kul ₹1,450 ki udhaari baaki hai jo 2 December tak deni hai.",
  "balance": 1450,
  "is_overdue": false,
  "due_label": "2 din mein due"
}
```

---

## ✅ Prerequisites

Before you begin, ensure you have the following installed on your system:

| Tool | Minimum Version | Download |
|---|---|---|
| **Node.js** | 18.0+ | [nodejs.org](https://nodejs.org/) |
| **npm** | 9.0+ (comes with Node) | Included with Node.js |
| **Git** | Any | [git-scm.com](https://git-scm.com/) |

> **Optional** (for Docker deployment):
> - [Docker Desktop](https://www.docker.com/products/docker-desktop/) 24+

**Check your versions:**
```bash
node --version    # Should be v18.0.0 or higher
npm --version     # Should be 9.0.0 or higher
git --version
```

---

## 🚀 Installation & Setup

### Step 1: Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/voicekhata.git
cd voicekhata
```

### Step 2: Install Dependencies
```bash
npm install
```
This installs all frontend and backend dependencies in one go.

### Step 3: Set Up Environment Variables
```bash
# Copy the example environment file
cp .env.example .env
```

Then open `.env` and fill in the values (see [Environment Variables](#-environment-variables) below).

### Step 4: Start the Application
```bash
npm run start
```
This command starts **both** the backend server and the frontend dev server simultaneously.

That's it! 🎉

---

## 🔧 Environment Variables

Create a `.env` file in the root directory. Here's what each variable means:

```env
# ─── Frontend Variables (exposed to React via Vite) ───────────────────────────

# URL of your backend API
# In development: http://localhost:5000
# In production: https://your-deployed-backend.com
VITE_API_BASE_URL=http://localhost:5000

# Enable mock mode (uses local mock data, no real backend calls)
# Set to "true" for frontend-only development, "false" for full-stack
VITE_MOCK_MODE=false

# ─── Backend Variables ────────────────────────────────────────────────────────

# Port the Express server listens on
PORT=5000

# Node environment
NODE_ENV=development
```

> **Note**: Variables prefixed with `VITE_` are automatically available in the React frontend code via `import.meta.env.VITE_API_BASE_URL`. Never put secrets in `VITE_` variables — they are exposed in the browser bundle.

---

## ▶️ Running the App

### Development Mode (Recommended)
Runs both frontend and backend simultaneously with hot-reload:
```bash
npm run start
```
- 🟢 **Frontend**: http://127.0.0.1:5173
- 🔵 **Backend**: http://localhost:5000
- 🏥 **Health Check**: http://localhost:5000/health

---

### Individual Commands

| Command | What it does |
|---|---|
| `npm run start` | Start both frontend + backend together |
| `npm run dev` | Start **only** the Vite frontend (port 5173) |
| `npm run server` | Start **only** the Express backend (port 5000) |
| `npm run server:dev` | Start backend with **file-watch auto-restart** |
| `npm run build` | Build frontend for production (`dist/` folder) |
| `npm run preview` | Preview the production build locally |
| `npm run test` | Run unit tests with Vitest |

---

## 🏗️ Building for Production

```bash
# 1. Build the React frontend
npm run build

# 2. The backend auto-serves the built frontend
#    when the dist/ folder exists
npm run server
```

After building, the **entire app** (frontend + backend) is served from a single port (5000). Visit `http://localhost:5000`.

---

## 🐳 Docker Deployment

Build and run the app in a Docker container:

```bash
# 1. Build the Docker image
docker build -t voicekhata:latest .

# 2. Run the container
#    -p 5000:5000     → expose port 5000
#    -v ...           → persist data directory (so data survives restarts)
docker run -p 5000:5000 \
  -v $(pwd)/server/data:/app/server/data \
  voicekhata:latest
```

Access the app at **http://localhost:5000**

---

## ☁️ Cloud Deployment

### Deploy on Render (Recommended — Free Tier Available)

1. Push this repository to GitHub
2. Go to [render.com](https://render.com) and sign in
3. Click **New** → **Web Service**
4. Connect your GitHub repository
5. Set the following:
   - **Environment**: Docker
   - **Plan**: Free or Starter
6. Add **Environment Variables**:
   ```
   PORT=5000
   NODE_ENV=production
   ```
7. Click **Create Web Service** — Render will auto-build and deploy!

---

### Deploy on Railway

1. Go to [railway.app](https://railway.app) and sign in
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your repository
4. Railway auto-detects the `Dockerfile` and deploys
5. Your app gets a public `https://...up.railway.app` URL

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/my-feature`
3. **Commit** your changes: `git commit -m 'Add some feature'`
4. **Push** to the branch: `git push origin feature/my-feature`
5. **Open** a Pull Request

Please make sure your code follows the existing TypeScript patterns and passes the test suite (`npm run test`).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ for Indian Kirana Store Owners**

*VoiceKhata — Bolo, Likhao. Kyunki aapka waqt keemat hai.*

</div>
