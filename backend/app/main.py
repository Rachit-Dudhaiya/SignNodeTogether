import asyncio
import base64
import sys
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

# Ensure backend root is on sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.model_inference import ModelPredictor

app = FastAPI(title="SignNodeTogether API")

ALLOWED_ORIGINS = [
    "https://signnodetogether-frontend.vercel.app",
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:8000",
    "http://localhost:9000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8000",
    "http://127.0.0.1:9000",
]

# Enable CORS for HTTP routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"^https:\/\/.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize model predictor on startup
predictor = ModelPredictor()

@app.get("/")
def read_root():
    return {"message": "SignNodeTogether Backend is running!"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.websocket("/ws/interpreter")
async def websocket_endpoint(websocket: WebSocket):
    # Validate browser's Origin header for WebSocket connection
    origin = websocket.headers.get("origin")
    if origin:
        is_allowed = (
            origin in ALLOWED_ORIGINS
            or origin.endswith(".vercel.app")
        )
        if not is_allowed:
            print(f"WebSocket rejected: unauthorized origin '{origin}'")
            await websocket.close(code=1008)
            return

    await websocket.accept()
    print(f"Client connected to WebSocket from origin: {origin or 'unknown'}")
    
    try:
        while True:
            # Receive generic WebSocket frame
            message = await websocket.receive()
            if message.get("type") == "websocket.disconnect":
                print("Client disconnected cleanly (receive type disconnect)")
                break

            bytes_data = None

            # Handle Binary bytes (ArrayBuffer / Blob)
            if "bytes" in message and message["bytes"]:
                bytes_data = message["bytes"]

            # Handle Text / Base64 string (canvas.toDataURL)
            elif "text" in message and message["text"]:
                text_data = message["text"]
                if "," in text_data:
                    text_data = text_data.split(",")[1]  # Strip 'data:image/jpeg;base64,' prefix
                bytes_data = base64.b64decode(text_data)

            if bytes_data:
                try:
                    # Run CPU-bound prediction in worker thread so event loop remains non-blocking
                    result = await asyncio.to_thread(predictor.process_frame, bytes_data)
                    await websocket.send_json(result)
                except Exception as frame_err:
                    print(f"Error processing frame: {frame_err}")

    except WebSocketDisconnect:
        print("Client disconnected cleanly")
    except Exception as e:
        print(f"WebSocket Error: {e}")
