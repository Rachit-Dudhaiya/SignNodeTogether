import base64
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from app.model_inference import ModelPredictor

app = FastAPI(title="SignNodeTogether API")

# Initialize model predictor on startup
predictor = ModelPredictor()

@app.get("/")
def read_root():
    return {"message": "SignNodeTogether Backend is running!"}

@app.websocket("/ws/interpreter")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("Client connected to WebSocket!")
    
    try:
        while True:
         # Receive generic WebSocket frame
            message = await websocket.receive()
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
                # Process image through model predictor
                result = predictor.process_frame(bytes_data)
                await websocket.send_json(result)

    except WebSocketDisconnect:
        print("Client disconnected cleanly")
    except Exception as e:
        print(f"WebSocket Error: {e}")