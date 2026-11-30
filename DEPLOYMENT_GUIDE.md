# 🚀 VoiceKhata Backend & Database Deployment Guide

This guide details how to run, configure, connect databases, integrate AI API keys, and deploy the **VoiceKhata** backend to cloud platforms (Render, Railway, Fly.io, Supabase, or Docker).

---

## 🛠️ Architecture & Runtimes

- **Backend Framework**: Express.js + TypeScript (ESM) with `tsx` runner.
- **Port**: Default `5000` (configurable via `PORT` environment variable).
- **Frontend Serving**: When built (`npm run build`), the Express server automatically serves the production React PWA directly from `/dist` on the same port! A single URL serves both the UI and REST API.
- **Database**:
  - **Local Default**: Persistent JSON/SQLite transactional file at `server/data/voicekhata.json` with 10 pre-seeded Indian demo customers. Requires zero external database setup.
  - **Cloud Database**: Compatible with any PostgreSQL / Supabase / Neon / Railway instance via `DATABASE_URL`.

---

## 🔑 Environment Variables Configuration

Create a `.env` in the root directory (or configure these in your cloud provider's dashboard):

```env
# Server Port
PORT=5000

# Frontend API Base URL (leave empty for same-origin production or set http://localhost:5000 for local dev)
VITE_API_BASE_URL=http://localhost:5000

# Set to false to use live backend; true for standalone client-side mock
VITE_MOCK_MODE=false

# (Optional) Cloud Database Connection String (Supabase / PostgreSQL / Neon)
# DATABASE_URL=postgresql://postgres:yourpassword@db.supabase.co:5432/postgres

# (Optional) AI API Keys for Advanced Multimodal Speech & Vision
# GEMINI_API_KEY=your_gemini_api_key_here
# OPENAI_API_KEY=your_openai_api_key_here
```

> [!NOTE]
> If `GEMINI_API_KEY` or `OPENAI_API_KEY` is not provided, the backend seamlessly uses its built-in rule-based Hindi/Hinglish NLP engine, so the entire app works 100% out of the box with zero external dependencies!

---

## ☁️ 1-Click Deployment Options

### Option 1: Deploy on Render (Recommended)
1. Fork or push this repository to GitHub.
2. Sign in to [Render.com](https://render.com) and click **New +** -> **Web Service**.
3. Select your repository.
4. Set the configuration:
   - **Environment**: `Docker` (Render will automatically detect the provided [Dockerfile](file:///c:/Users/LENOVO/OneDrive/Desktop/SCALAR%20HACKATON/Dockerfile)).
   - **Plan**: Free or Starter.
5. In **Environment Variables**, add:
   - `PORT=5000`
   - `NODE_ENV=production`
6. Click **Create Web Service**. Render will build the React frontend and deploy the Express backend together!

---

### Option 2: Deploy on Railway
1. Sign in to [Railway.app](https://railway.app).
2. Click **New Project** -> **Deploy from GitHub repo**.
3. Choose your repository.
4. (Optional) Add a PostgreSQL database service in Railway and link `DATABASE_URL`.
5. Railway will automatically build using the `Dockerfile` and provide a public `https://...up.railway.app` URL.

---

### Option 3: Docker Container
Build and run locally or on any VPS:
```bash
# Build Docker image
docker build -t voicekhata:latest .

# Run container on port 5000
docker run -p 5000:5000 -v $(pwd)/server/data:/app/server/data voicekhata:latest
```
Access the application at `http://localhost:5000`.

---

## ⚡ How the New Features Work

### 🔴 1. Real-Time Customer Arrival Detection & Spoken Greeting
When a customer walks up to the store counter:
1. The camera observes the person's face.
2. The shopkeeper taps **"अभी स्कैन करें (Scan Customer)"** or the camera automatically captures the frame.
3. The image is sent to `POST /api/face/arrival-scan`.
4. The backend identifies the customer from the database, inspects their balance, and generates a context-aware Hindi greeting:
   - **If Overdue**: *"सावधान! यह सुरेश वर्मा हैं। इनका ₹2,800 का उधार 4 दिन से ओवरड्यू है। कृपया इनसे आज भुगतान का तकादा करें।"*
   - **If Regular Udhar**: *"नमस्ते! यह रमेश कुमार हैं। इनके खाते में कुल ₹1,450 की उधारी बाकी है जो 2 दिसंबर तक देनी है।"*
   - **If Cleared**: *"नमस्ते! यह दीपक चौरसिया हैं। इनका कोई बकाया उधार नहीं है, पूरा हिसाब बराबर है।"*
   - **If Advance**: *"नमस्ते! यह कविता शर्मा हैं। इनके खाते में ₹200 एडवांस जमा हैं।"*
5. The app automatically **speaks the greeting aloud** in Hindi using the speech engine, and opens an alert card with 1-click WhatsApp reminder, payment recording, and ledger shortcuts.

---

## 💡 Recommended Next-Level Features for VoiceKhata

To make VoiceKhata the ultimate tool for Indian retail Kirana stores, consider these high-impact features:

1. **UPI Soundbox Integration (Paytm / PhonePe Soundbox API)**:
   - Integrate with UPI QR code generation (`upi://pay?pa=...&am=amount`).
   - When payment is received, soundbox or speaker announces: *"VoiceKhata पर ₹500 प्राप्त हुए"*.

2. **Automated Scheduled WhatsApp Reminders (Cron Job)**:
   - Daily morning 9:00 AM automated batch reminder to all customers whose udhar is due today or overdue.

3. **Multi-Dialect Indian Voice Models**:
   - Add dedicated speech support for Bhojpuri, Marathi, Punjabi, Gujarati, Tamil, and Bengali dialects.

4. **Khatabook / Vyapar / Tally CSV Import & Export**:
   - 1-click button to export the entire ledger to Excel / PDF statement to share with the customer or store CA.

5. **Voice Itemized Billing (बोलकर बिल बनाओ)**:
   - Support itemized groceries: *"2 kilo chini, 1 packet surf excel, aur 5 kilo aata Ramesh ke khate me likho"*, automatically calculating inventory stock and line items.
