"""Shared landmark-vector utilities used by training and live inference."""

LANDMARKS_PER_HAND = 21
COORDINATES_PER_LANDMARK = 3
VALUES_PER_HAND = LANDMARKS_PER_HAND * COORDINATES_PER_LANDMARK
FEATURE_COUNT = VALUES_PER_HAND * 2


def pad_hand_landmarks(hands: list[list[tuple[float, float, float]]]) -> list[float]:
    """Return two hands in stable order, padding missing hands with zeroes."""
    vector: list[float] = []
    for hand_index in range(2):
        landmarks = hands[hand_index] if hand_index < len(hands) else []
        for landmark in landmarks[:LANDMARKS_PER_HAND]:
            vector.extend(float(value) for value in landmark[:COORDINATES_PER_LANDMARK])
        vector.extend([0.0] * (VALUES_PER_HAND - len(landmarks[:LANDMARKS_PER_HAND]) * COORDINATES_PER_LANDMARK))
    return vector


def validate_feature_vector(vector: list[float]) -> None:
    if len(vector) != FEATURE_COUNT:
        raise ValueError(f"Expected {FEATURE_COUNT} numeric values, received {len(vector)}")
    if not all(isinstance(value, (int, float)) for value in vector):
        raise ValueError("Feature vector must contain only numeric values")
