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

def normalize_landmarks(hand_landmarks):
    """Normalize landmarks relative to the wrist to make the model invariant to position and scale."""
    # Convert to list of [x, y, z]
    landmarks = [[lm.x, lm.y, lm.z] for lm in hand_landmarks.landmark]
    
    # Base is the wrist (landmark 0)
    base_x, base_y, base_z = landmarks[0]
    
    normalized = []
    max_val = 0.0
    
    for x, y, z in landmarks:
        nx = x - base_x
        ny = y - base_y
        nz = z - base_z
        normalized.append([nx, ny, nz])
        max_val = max(max_val, abs(nx), abs(ny), abs(nz))
        
    # Scale by max absolute value to keep within [-1, 1]
    if max_val > 0:
        for i in range(len(normalized)):
            normalized[i][0] /= max_val
            normalized[i][1] /= max_val
            normalized[i][2] /= max_val
            
    # Flatten the list of lists into a single 1D array (21 * 3 = 63 features)
    return [val for point in normalized for val in point]

def main():
    data_dir = os.path.join(os.path.dirname(__file__), 'data', 'indian')
    models_dir = os.path.join(os.path.dirname(__file__), 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    mp_hands = mp.solutions.hands
    hands = mp_hands.Hands(
        static_image_mode=True, 
        max_num_hands=1, 
        min_detection_confidence=0.5
    )
    
    print(f"Searching for data in {data_dir}...")
    
    classes = sorted([d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))])
    print(f"Found {len(classes)} classes: {classes}")
    
    X = []
    y = []
    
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
            results = hands.process(img_rgb)
            
            if results.multi_hand_landmarks:
                # We only take the first hand for classification training
                landmarks = results.multi_hand_landmarks[0]
                features = normalize_landmarks(landmarks)
                X.append(features)
                y.append(cls)
                
    hands.close()
    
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
