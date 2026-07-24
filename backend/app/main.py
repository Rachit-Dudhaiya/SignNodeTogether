"""FastAPI endpoints for frame validation and ISL prediction."""

import base64
import binascii
import io
import os

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from PIL import Image, UnidentifiedImageError

from .model_inference import ModelPredictor

app = FastAPI(title="ISL Interpreter API", version="0.1.0")
predictor = ModelPredictor(os.getenv("ISL_MODEL_PATH"))


@app.get("/health")
def health() -> dict[str, str | bool]:
    return {"status": "ok", "model_available": predictor.available}


def decode_frame(data_url: str) -> bytes:
    if not isinstance(data_url, str) or "," not in data_url:
        raise ValueError("Frame must be a base64 data URL")
    header, encoded = data_url.split(",", 1)
    if not header.startswith("data:image/jpeg;base64"):
        raise ValueError("Only base64 JPEG data URLs are supported")
    try:
        return base64.b64decode(encoded, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("Frame contains invalid base64 data") from exc


def validate_jpeg(frame: bytes) -> None:
    if len(frame) > 2_000_000:
        raise ValueError("Frame exceeds the 2 MB limit")
    try:
        with Image.open(io.BytesIO(frame)) as image:
            if image.format != "JPEG":
                raise ValueError("Frame is not a JPEG image")
    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError("Frame is not a readable JPEG image") from exc


@app.websocket("/ws/interpreter")
async def interpreter_socket(websocket: WebSocket) -> None:
    await websocket.accept()
    await websocket.send_json({"type": "ready", "message": "Interpreter connected"})
    try:
        while True:
            data_url = await websocket.receive_text()
            try:
                frame = decode_frame(data_url)
                validate_jpeg(frame)
                if not predictor.available:
                    await websocket.send_json({"type": "error", "code": "model_unavailable"})
                    continue
                await websocket.send_json({"type": "prediction", "label": "unknown", "confidence": None})
            except ValueError as exc:
                await websocket.send_json({"type": "invalid_frame", "message": str(exc)})
    except WebSocketDisconnect:
        return
