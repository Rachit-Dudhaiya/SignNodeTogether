import os
import glob
import cv2
import mediapipe as mp
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
from tqdm import tqdm
from mediapipe.tasks.python import vision
from mediapipe.tasks.python.core.base_options import BaseOptions

def extract_features(multi_hand_landmarks):
    """Extract and normalize features for up to 2 hands using a global bounding box."""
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

def main():
    # Support both 'Indian' and 'indian' case for cross-platform compatibility (Windows vs Linux)
    data_dir = os.path.join(os.path.dirname(__file__), 'data', 'Indian')
    if not os.path.exists(data_dir):
        data_dir = os.path.join(os.path.dirname(__file__), 'data', 'indian')

    models_dir = os.path.join(os.path.dirname(__file__), 'models')
    os.makedirs(models_dir, exist_ok=True)

    if not os.path.exists(data_dir):
        print(f"Dataset directory not found at: {data_dir}")
        print("Note: The dataset is only needed for local training. For deployment, the pre-trained 'backend/models/isl_model.pkl' is loaded directly by the server.")
        return

    landmarker_model_path = os.path.join(models_dir, 'hand_landmarker.task')
    landmarker_options = vision.HandLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=landmarker_model_path),
        running_mode=vision.RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.5,
        min_hand_presence_confidence=0.5,
        min_tracking_confidence=0.5,
    )
    
    print(f"Searching for data in {data_dir}...")
    
    classes = sorted([d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))])
    print(f"Found {len(classes)} classes: {classes}")
    
    X = []
    y = []

    with vision.HandLandmarker.create_from_options(landmarker_options) as hands:
        for cls in classes:
            cls_dir = os.path.join(data_dir, cls)
            # Try both .jpg and .png
            images = glob.glob(os.path.join(cls_dir, '*.jpg')) + glob.glob(os.path.join(cls_dir, '*.png'))

            print(f"Processing class '{cls}' ({len(images)} images)...")
            # Use tqdm for progress bar
            for img_path in tqdm(images, desc=cls, leave=False):
                img = cv2.imread(img_path)
                if img is None:
                    continue

                # Convert to RGB for MediaPipe
                img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img_rgb))
                results = hands.detect(mp_image)

                if results.hand_landmarks:
                    features = extract_features(results.hand_landmarks)
                    X.append(features)
                    y.append(cls)
    
    if not X:
        print("No hands detected in the dataset. Exiting.")
        return
        
    print(f"\nSuccessfully extracted features from {len(X)} images.")
    
    # Train test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training RandomForestClassifier...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    clf.fit(X_train, y_train)
    
    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Validation Accuracy: {acc * 100:.2f}%")
    
    model_path = os.path.join(models_dir, 'isl_model.pkl')
    print(f"Saving model to {model_path}...")
    joblib.dump(clf, model_path)
    print("Done!")

if __name__ == "__main__":
    main()
