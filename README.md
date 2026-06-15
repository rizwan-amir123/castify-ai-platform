# 🎙️ Castify AI

**Castify AI** is an automated **multi-agent podcast generation platform** that transforms simple user prompts into high-quality, fully conversational audio shows.

Built with **scalability** and **mobile-first asynchronous processing** in mind, the platform leverages a background worker architecture to generate podcast scripts, perform neural text-to-speech synthesis, and dynamically inject contextual sponsor advertisements into the final audio output.

---

# 🚀 Key Features

## 🤖 Multi-Agent Podcast Generation

Utilizes Google's Gemini reasoning models (`gemini-2.5-flash` and `gemini-3.5-flash`) to generate natural conversations between multiple AI personas, including:

* 🎙️ Host
* 🎓 Expert
* 🤔 Skeptic

The result is a realistic and engaging podcast rather than a simple monologue.

---

## 🔄 Automatic Model Fallback

Supports automatic failover between multiple Gemini models to gracefully handle:

* Free-tier rate limits
* `503 Service Unavailable` responses
* Temporary API throttling

ensuring reliable podcast generation without user intervention.

---

## ⚡ Asynchronous Processing Pipeline

Powered by **Fastify**, **Redis**, and **BullMQ**, podcast generation is executed entirely in background workers.

The API immediately returns a **Job ID**, allowing mobile clients to poll for progress while expensive operations (such as TTS generation and audio mastering) execute asynchronously.

This architecture avoids HTTP timeouts and scales efficiently under heavy workloads.

---

## 💰 AI-Native Sponsor Advertisement Injection

Includes an optional monetization pipeline capable of generating natural mid-roll sponsor segments.

Instead of inserting static advertisements, the system accepts structured sponsor information (company name, value proposition, products, etc.) and uses AI to create context-aware advertisements that blend naturally into the generated podcast.

---

## 📱 Cross-Platform Mobile Client

Built with **React Native** and **Expo**, featuring:

* Live generation progress tracking
* Background job polling
* Streaming audio playback
* Cross-platform Android and iOS compatibility

---

# 🏗️ Architecture

```text
                    📱 Mobile Client (Expo)
                              │
                              │
                              ▼
     POST /api/podcast/generate (Topic + Style + Ad Toggle)
                              │
                              ▼
                  🚀 Fastify API Gateway
                              │
                              │
               Returns HTTP 202 + Background Job ID
                              │
                              ▼
                 📦 Redis Queue (BullMQ)
                              │
                              ▼
              🏗️ Background Worker Processing
                              │
        ┌──────────────────────────────────────┐
        │                                      │
        │  🧠 Retrieve Sponsor Information      │
        │  🧠 Generate Script via Gemini        │
        │  🔊 Generate Voice with Edge-TTS      │
        │  🎵 Merge Audio using FFmpeg          │
        │                                      │
        └──────────────────────────────────────┘
                              │
                              ▼
       Store Final MP3 + Update Progress Metadata
                              │
                              ▼
       📱 GET /api/podcast/status/:id (Polling)
                              │
                              ▼
                   Stream Generated Podcast
```

---

## Screenshots

![Dashboard](images/1.jpg)
![Dashboard](images/2.jpg)
![Dashboard](images/3.jpg)


# 📁 Repository Structure

```text
ai-podcast-generator/

├── backend/
│   ├── output/                  # Generated MP3 files
│   ├── queueWorker.ts           # BullMQ background worker
│   ├── server.ts                # Fastify API routes
│   ├── scriptGenerator.ts       # Gemini integration
│   ├── audioGenerator.ts        # Edge-TTS + FFmpeg pipeline
│   ├── sponsors.ts              # Sponsor metadata
│   ├── types.ts                 # Shared TypeScript types
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   └── api.ts               # API client & polling logic
│   ├── App.tsx                  # Mobile application UI
│   └── package.json
│
└── .gitignore
```

---

# 🛠️ Installation

## Prerequisites

Install the following software:

* Node.js 20+
* Python 3+
* Redis Server
* FFmpeg

```bash
sudo apt update

sudo apt install \
    redis-server \
    ffmpeg \
    python3-pip \
    python3-venv -y
```

---

# Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file:

```env
GEMINI_API_KEY=your_google_gemini_api_key
```

Start Redis:

```bash
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

---

# Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Modify `frontend/src/api.ts`:

```ts
const UBUNTU_HOST_IP = "192.168.X.X";
```

Use your machine's local IP address (obtain it via `hostname -I`) instead of `localhost` when testing on a physical mobile device.

---

# ▶️ Running the Project

## Start Backend

```bash
cd backend

npx tsx server.ts
```

---

## Start Expo Development Server

```bash
cd frontend

npx expo start
```

---

# 📲 Testing on Mobile

1. Install **Expo Go** on an Android or iOS device.

2. Connect both the mobile device and development machine to the same Wi-Fi network.

3. Launch the Expo development server.

4. Scan the generated QR code using Expo Go.

5. Enter a podcast topic, select the desired style, optionally enable sponsor insertion, and generate a fully AI-produced podcast.

---

# 🏛️ Technology Stack

* **Frontend:** React Native, Expo
* **Backend:** Fastify
* **Queue System:** BullMQ
* **Cache & Messaging:** Redis
* **LLM:** Gemini Flash Models
* **Text-to-Speech:** Edge-TTS
* **Audio Processing:** FFmpeg
* **Language:** TypeScript

---



