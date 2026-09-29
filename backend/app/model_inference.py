import io
import os
import numpy as np
from PIL import Image
import mediapipe as mp
from mediapipe.tasks.python import vision
from mediapipe.tasks.python.core.base_options import BaseOptions


class ModelPredictor:
    def __init__(self):
        model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'hand_landmarker.task')
        options = vision.HandLandmarkerOptions(
            base_options=BaseOptions(model_asset_path=model_path),
            running_mode=vision.RunningMode.IMAGE,
            num_hands=2,
            min_hand_detection_confidence=0.3,
            min_hand_presence_confidence=0.3,
            min_tracking_confidence=0.3,
        )
        self.hands = vision.HandLandmarker.create_from_options(options)
        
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
            landmarks = getattr(hand, "landmark", hand)
            wrist_x = landmarks[0].x
            hands_data.append((wrist_x, landmarks))
        hands_data.sort(key=lambda x: x[0])
        
        # Take up to 2 hands
        hands_to_process = [h[1] for h in hands_data[:2]]
        
        # Global bounding box across all processed hands
        all_x = []
        all_y = []
        for hand in hands_to_process:
            all_x.extend([lm.x for lm in hand])
            all_y.extend([lm.y for lm in hand])
            
        if not all_x:
            return [0.0] * 84
            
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
                for lm in hand:
                    features.append((lm.x - min_x) / scale)
                    features.append((lm.y - min_y) / scale)
            else:
                # Pad missing hand with zeros
                features.extend([0.0] * 42)
                
        return features

    def process_frame(self, frame_bytes: bytes):
        try:
            # Decode the JPEG frame
            pil_image = Image.open(io.BytesIO(frame_bytes)).convert("RGB")
            img_np = np.ascontiguousarray(np.array(pil_image))

            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_np)
            results = self.hands.detect(mp_image)

            landmarks_data = []
            if results.hand_landmarks:
                for hand in results.hand_landmarks:
                    landmarks_data.append([{"x": float(lm.x), "y": float(lm.y), "z": float(lm.z)} for lm in hand])

                if self.model:
                    features = self.extract_features(results.hand_landmarks)
                    
                    # Use predict_proba for confidence thresholding
                    probabilities = self.model.predict_proba([features])[0]
                    max_prob = max(probabilities)
                    best_class_idx = np.argmax(probabilities)
                    prediction = self.model.classes_[best_class_idx]
                    
                    if max_prob > 0.4:
                        return {"status": "success", "hands_detected": len(results.hand_landmarks), "gesture": str(prediction), "landmarks": landmarks_data}
                    else:
                        return {"status": "success", "hands_detected": len(results.hand_landmarks), "gesture": "Unrecognized", "landmarks": landmarks_data}
                else:
                    return {"status": "success", "hands_detected": len(results.hand_landmarks), "gesture": "Model not trained yet", "landmarks": landmarks_data}
            
            return {"status": "success", "hands_detected": 0, "gesture": "", "landmarks": []}

        except Exception as e:
            print(f"Processing Error: {e}")
            return {"status": "error", "message": str(e)}