# Frontend

Static browser client for the ISL call. It uses WebRTC for media, WebSocket signaling for control messages, and a separate FastAPI WebSocket for interpreter status.

Serve this directory with any static server, for example:

```powershell
cd frontend
python -m http.server 5173
```

Open `http://localhost:5173`. The client defaults to signaling at `ws://localhost:3000/signaling` and inference at `ws://localhost:8000/ws/interpreter`; override these before loading the module with `window.SIGNALLING_URL` and `window.INTERPRETER_URL` when deploying.
