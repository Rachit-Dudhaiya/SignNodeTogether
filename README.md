<h1 align="center">🤟 SignNodeTogether</h1>

<p align="center">
  <b>Real-time Indian Sign Language (ISL) interpreter over peer-to-peer video calls</b><br/>
  <sub>WebRTC · FastAPI · MediaPipe · Node.js · Socket.IO</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-blue?style=flat-square&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-0.100%2B-009688?style=flat-square&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/WebRTC-P2P-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" />
</p>

---

## ✨ Overview

**SignNodeTogether** connects two users in a browser-based peer-to-peer video call and translates Indian Sign Language gestures in real time. Camera frames from the local feed are streamed to a Python backend that runs landmark extraction and model inference — detected gestures appear as live subtitles with no software download required.

---

## 🏗️ Architecture

```
Browser A ──WebRTC──────────────────── Browser B
    │                                      │
    │ (frames via WebSocket)               │
    ▼                                      ▼
FastAPI Backend                   Signaling Server
(MediaPipe + ISL Model)           (Node.js / Socket.IO)
     Port 8000                         Port 9000
```

| Layer | Folder | Tech |
|---|---|---|
| 🌐 Frontend | `frontend/` | HTML · CSS · Vanilla JS · WebRTC |
| 📡 Signaling | `signaling/` | Node.js · Express · Socket.IO |
| 🧠 Backend | `backend/` | FastAPI · MediaPipe · scikit-learn |

> **How it works:** Browser media streams travel peer-to-peer via WebRTC. The signaling service only relays JSON negotiation messages. Separately, local camera frames are sent to the FastAPI backend over a WebSocket for ISL inference.

---

## 🚀 Getting Started

Run each service in its own terminal window.

### 1 · Signaling Server

```powershell
cd signaling
npm install
npm run dev
```

Starts on **`http://localhost:9000`**

---

### 2 · Backend (FastAPI)

```powershell
# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r backend\requirements.txt

# Start the server
python -m uvicorn backend.app.main:app --reload --port 8000
```

Starts on **`http://localhost:8000`**

---

### 3 · Frontend

```powershell
cd frontend
python -m http.server 5173
```

Open **`http://localhost:5173`** in **two browser tabs** and join the same room.  
Camera and microphone permissions are required.

---

### ⚡ Quick Start (root)

```powershell
npm install
npm run dev
```

---

## 📐 Feature Shape

The ISL model expects a fixed-length feature vector:

```
126 values = 2 hands × 21 landmarks × 3 coordinates (x, y, z)
```

Missing hands are **zero-padded** to maintain a consistent input shape.

---

## ⚠️ Model Status

The trained ISL model and MediaPipe landmark extractor are **not included** in this repository — dataset and model artifacts must remain local. Until a model bundle is installed, the backend returns:

```json
{ "status": "model_unavailable" }
```

rather than producing hallucinated predictions.

---

## 📚 Documentation

| Guide | Link |
|---|---|
| 🧠 Backend setup | [backend/README.md](backend/README.md) |
| 🌐 Frontend setup | [frontend/README.md](frontend/README.md) |
| 📡 Signaling setup | [signaling/README.md](signaling/README.md) |
| 📋 Implementation plan | [implementation-plan.md](implementation-plan.md) |

---

## 📁 Project Structure

```
SignNodeTogether/
├── backend/                  # FastAPI inference service
│   └── app/
│       ├── main.py
│       └── model_inference.py
├── frontend/                 # Browser UI & WebRTC client
│   ├── index.html
│   ├── app.html
│   ├── dashboard.html
│   ├── profile.html
│   └── js/
├── signaling/                # Node.js WebSocket signaling
└── README.md
```

---

## 🎬 Video Resources & Educational Attribution

**SignNodeTogether** incorporates authentic, high-quality Indian Sign Language (ISL) video demonstrations to give users and learners accurate visual models for two-handed finger spelling, daily greetings, and emergency vocabulary.

### 📺 Referenced Video Resources

| Category | Educational Focus | Direct Tutorial Link |
|---|---|---|
| 🤝 **Greetings & Common Vocabulary** | Namaste, Hello, Welcome, Thank You, Help, Friend | [Watch on YouTube](https://youtu.be/5vHmvYA8Z6Q) |
| 🔤 **A to Z Alphabet** | Standard Two-Handed ISL Finger-Spelling Guide (A–Z) | [Watch on YouTube](https://youtu.be/rSdMIbicwgs) |
| ⏰ **Time Greetings** | Good Morning, Afternoon, Evening, Night Phrases | [Watch on YouTube](https://youtu.be/YWQusITLYyE) |
| 🚨 **Emergency & Medical Signs** | Doctor, Hospital, Police, Danger, Emergency Terms | [Watch on YouTube](https://youtu.be/7V2e2RXZX8Y) |

### 📜 Attribution & Fair Use Statement
- **Creator Credit**: All instructional video demonstrations linked or embedded in this project are the intellectual property of their respective creators and YouTube channels.
- **Educational Purpose**: These materials are featured strictly for **non-commercial educational, accessibility, and informational learning purposes** to assist the deaf and hard-of-hearing communities and individuals learning Indian Sign Language.
- **Support Original Creators**: We encourage all learners to visit the original creator channels on YouTube, support their work, and subscribe to their content. Direct links with specific clip timestamps are provided throughout the application for clear, transparent attribution.

---

<p align="center">Made with ❤️ to empower the Deaf community through technology</p>
