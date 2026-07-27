# SignNode Together

Indian Sign Language interpreter with a two-person peer-to-peer video call. The repository follows the contracts in the supplied ISL overview and implementation plan:

- `frontend/` contains the browser call experience and WebRTC client.
- `signaling/` contains the Node.js/Express health endpoint and WebSocket signaling service.
- `backend/` contains the FastAPI frame validation and model inference boundary.

Camera and microphone media are exchanged directly between browsers through WebRTC. The signaling service only forwards JSON negotiation messages. The browser sends interpreter frames to FastAPI over a separate WebSocket.

## Manually start

### Signaling service

```powershell
cd signaling
npm install
npm run dev
```

### Backend

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt


python -m uvicorn backend.app.main:app --reload --port 8000
```

### Frontend

In a third terminal:

```powershell
cd frontend
python -m http.server 5173
```

## Quick start

in a terminal:

```
npm install
npm run dev
```

Open `http://localhost:5173` in two browser windows and join the same room code. Camera and microphone permission are required.

## Current scaffold status

The service contracts and call lifecycle are implemented. The trained ISL model and MediaPipe landmark extractor are intentionally not included because the dataset and generated model artifacts must remain local. Until a model bundle is installed, the backend reports `model_unavailable` rather than inventing predictions.

The shared feature shape is fixed at 126 numeric values: two ordered hands, 21 landmarks per hand, and x/y/z coordinates. Missing hands are zero-padded.

## Repository guides

- [Backend setup](backend/README.md)
- [Frontend setup](frontend/README.md)
- [Signaling setup](signaling/README.md)
- [Implementation plan](implementation-plan.md)
