import os
import logging
import torch
from pathlib import Path
from typing import Optional
from app.config import settings
from app.model.brain_model import BrainMRIModel

logger = logging.getLogger(__name__)

class ModelManager:
    _instance: Optional['ModelManager'] = None
    _model: Optional[BrainMRIModel] = None
    _device: torch.device = torch.device("cpu")
    _is_loaded: bool = False

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelManager, cls).__new__(cls)
        return cls._instance

    def initialize(self):
        """Loads the PyTorch model into memory ONCE during app initialization."""
        if self._is_loaded and self._model is not None:
            logger.info("Model already initialized.")
            return

        self._device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        logger.info(f"Using compute device: {self._device}")

        try:
            model = BrainMRIModel(num_classes=settings.NUM_CLASSES, pretrained=True)
            
            weight_path = settings.MODEL_PATH
            if weight_path.exists():
                logger.info(f"Loading weights from {weight_path}")
                checkpoint = torch.load(weight_path, map_location=self._device, weights_only=True)
                if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
                    model.load_state_dict(checkpoint["state_dict"])
                elif isinstance(checkpoint, dict):
                    model.load_state_dict(checkpoint)
                else:
                    model.load_state_dict(checkpoint.state_dict())
            else:
                logger.warning(f"Weights file not found at {weight_path}. Initializing with default pretrained backbone.")

            model.to(self._device)
            model.eval()
            
            # Verify dummy pass
            dummy_input = torch.randn(1, 3, settings.INPUT_SIZE, settings.INPUT_SIZE).to(self._device)
            with torch.no_grad():
                _ = model(dummy_input)
                
            self._model = model
            self._is_loaded = True
            logger.info("BrainScan AI PyTorch model successfully initialized and loaded in memory.")
        except Exception as e:
            logger.error(f"Error loading PyTorch model: {str(e)}", exc_info=True)
            # Fallback: create fresh model instance
            model = BrainMRIModel(num_classes=settings.NUM_CLASSES, pretrained=True)
            model.to(self._device)
            model.eval()
            self._model = model
            self._is_loaded = True

    @property
    def model(self) -> BrainMRIModel:
        if not self._is_loaded or self._model is None:
            self.initialize()
        return self._model

    @property
    def device(self) -> torch.device:
        return self._device

    @property
    def is_loaded(self) -> bool:
        return self._is_loaded

# Global singleton getter
def get_model_manager() -> ModelManager:
    manager = ModelManager()
    if not manager.is_loaded:
        manager.initialize()
    return manager
