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

    def extract_features(self, multi_hand_landmarks):
        # Sort hands by wrist x coordinate (left to right in the image)
        hands_data = []
        for hand in multi_hand_landmarks:
            wrist_x = hand.landmark[0].x
            hands_data.append((wrist_x, hand))
        hands_data.sort(key=lambda x: x[0])
        
        # Take up to 2 hands
        hands_to_process = [h[1] for h in hands_data[:2]]
        
        # Global bounding box across all processed hands
        all_x = []
        all_y = []
        for hand in hands_to_process:
            all_x.extend([lm.x for lm in hand.landmark])
            all_y.extend([lm.y for lm in hand.landmark])
            
        if not all_x:
            return [0.0] * 126
            
        min_x = min(all_x)
        min_y = min(all_y)
        max_x = max(all_x)
        max_y = max(all_y)
        
        scale = max(max_x - min_x, max_y - min_y)
        if scale < 1e-6:
            scale = 1.0
            
        features = []
        for i in range(2):
            if i < len(hands_to_process):
                hand = hands_to_process[i]
                for lm in hand.landmark:
                    features.append((lm.x - min_x) / scale)
                    features.append((lm.y - min_y) / scale)
                    features.append(lm.z)
            else:
                # Pad missing hand with zeros
                features.extend([0.0] * 63)
                
        return features

    def process_frame(self, frame_bytes: bytes):
        try:
            # Decode the JPEG frame
            pil_image = Image.open(io.BytesIO(frame_bytes)).convert("RGB")
            img_np = np.ascontiguousarray(np.array(pil_image))
            
            results = self.hands.process(img_np)

            if results.multi_hand_landmarks:
                if self.model:
                    features = self.extract_features(results.multi_hand_landmarks)
                    
                    # Use predict_proba for confidence thresholding
                    probabilities = self.model.predict_proba([features])[0]
                    max_prob = max(probabilities)
                    best_class_idx = np.argmax(probabilities)
                    prediction = self.model.classes_[best_class_idx]
                    
                    if max_prob > 0.4:
                        return {"status": "success", "hands_detected": len(results.multi_hand_landmarks), "gesture": str(prediction)}
                    else:
                        return {"status": "success", "hands_detected": len(results.multi_hand_landmarks), "gesture": "Unrecognized"}
                else:
                    return {"status": "success", "hands_detected": len(results.multi_hand_landmarks), "gesture": "Model not trained yet"}
            
            return {"status": "success", "hands_detected": 0, "gesture": ""}

        except Exception as e:
            print(f"Processing Error: {e}")
            return {"status": "error", "message": str(e)}