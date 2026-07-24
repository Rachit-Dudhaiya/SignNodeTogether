# Signaling service

Node.js/Express provides health checks and WebSocket-only WebRTC signaling. It never receives or proxies camera and microphone media.

```powershell
npm install
npm run dev
```

- `GET /health`
- `WS /signaling`

Rooms are memory-only and limited to two peers.
