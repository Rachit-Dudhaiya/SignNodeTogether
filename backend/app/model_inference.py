"""Model loading and prediction boundary.

The baseline service is runnable without a downloaded model. Replace the placeholder
predictor with the versioned model bundle produced by the training scripts.
"""

from dataclasses import dataclass


@dataclass
class Prediction:
    label: str
    confidence: float | None = None


class ModelPredictor:
    def __init__(self, model_path: str | None = None):
        self.model_path = model_path
        self.available = False

    def predict(self, features: list[float]) -> Prediction:
        if not self.available:
            return Prediction(label="model_unavailable")
        raise NotImplementedError("Load the trained ISL model before enabling inference")
