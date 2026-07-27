import io
import os
import numpy as np
from PIL import Image
import mediapipe as mp
from mediapipe import solutions

class ModelPredictor:
    def __init__(self):
        self.mp_hands = solutions.hands
        # 1. Lower detection confidence slightly and enable static mode for isolated frames
        self.hands = self.mp_hands.Hands(
            static_image_mode=True,       # Set to True if frames are intermittent over WebSocket
            max_num_hands=2,
            model_complexity=1,           # 0 = Lite, 1 = Full
            min_detection_confidence=0.3, # Lowered from 0.5 to catch dimmer frames
            min_tracking_confidence=0.3
        )
        
        # Load the trained ISL model if it exists
        self.model = None
        model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'isl_model.pkl')
        if os.path.exists(model_path):
            try:
                import joblib
                self.model = joblib.load(model_path)
                print(f"Successfully loaded ISL model from {model_path}")
            except Exception as e:
                print(f"Error loading model: {e}")

    def normalize_landmarks(self, hand_landmarks):
        """Normalize landmarks relative to the wrist."""
        landmarks = [[lm.x, lm.y, lm.z] for lm in hand_landmarks.landmark]
        base_x, base_y, base_z = landmarks[0]
        
        normalized = []
        max_val = 0.0
        
        for x, y, z in landmarks:
            nx = x - base_x
            ny = y - base_y
            nz = z - base_z
            normalized.append([nx, ny, nz])
            max_val = max(max_val, abs(nx), abs(ny), abs(nz))
            
        if max_val > 0:
            for i in range(len(normalized)):
                normalized[i][0] /= max_val
                normalized[i][1] /= max_val
                normalized[i][2] /= max_val
                
        return [val for point in normalized for val in point]

    def process_frame(self, frame_bytes: bytes):
        try:
            # Decode the JPEG frame
            pil_image = Image.open(io.BytesIO(frame_bytes)).convert("RGB")
            img_np = np.ascontiguousarray(np.array(pil_image))
            
            results = self.hands.process(img_np)

            if results.multi_hand_landmarks:
                # Use the first hand detected to determine gesture
                hand_landmarks = results.multi_hand_landmarks[0]
                
                if self.model:
                    features = self.normalize_landmarks(hand_landmarks)
                    prediction = self.model.predict([features])[0]
                    return {"status": "success", "hands_detected": len(results.multi_hand_landmarks), "gesture": str(prediction)}
                else:
                    return {"status": "success", "hands_detected": len(results.multi_hand_landmarks), "gesture": "Model not trained yet"}
            
            return {"status": "success", "hands_detected": 0, "gesture": ""}

        except Exception as e:
            print(f"Processing Error: {e}")
            return {"status": "error", "message": str(e)}