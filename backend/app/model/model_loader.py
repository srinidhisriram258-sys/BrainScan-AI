import os
import gc
import logging
import torch
from pathlib import Path
from typing import Optional
from app.config import settings
from app.model.brain_model import BrainMRIModel

logger = logging.getLogger(__name__)

# Restrict PyTorch CPU thread pool to 1 thread for low-memory Render free 512MB RAM instances
torch.set_num_threads(1)
try:
    torch.set_num_interop_threads(1)
except Exception:
    pass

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
        """Loads the PyTorch model into memory ONCE during app initialization with minimal RAM footprint."""
        if self._is_loaded and self._model is not None:
            logger.info("Model already initialized in memory.")
            return

        self._device = torch.device("cpu")  # Force CPU for lightweight Render deployment
        logger.info(f"Using compute device: {self._device} (single-thread memory mode)")

        try:
            weight_path = settings.MODEL_PATH
            has_weights = weight_path.exists()
            
            # Avoid downloading ImageNet weights if local weights file exists to save ~90MB RAM
            model = BrainMRIModel(num_classes=settings.NUM_CLASSES, pretrained=not has_weights)

            if has_weights:
                logger.info(f"Loading weights from {weight_path}")
                checkpoint = torch.load(weight_path, map_location=self._device, weights_only=True)
                
                if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
                    model.load_state_dict(checkpoint["state_dict"])
                elif isinstance(checkpoint, dict):
                    model.load_state_dict(checkpoint)
                else:
                    model.load_state_dict(checkpoint.state_dict())
                
                # Immediately release checkpoint dictionary memory
                del checkpoint
                gc.collect()
            else:
                logger.warning(f"Weights file not found at {weight_path}. Initializing with default backbone.")

            model.to(self._device)
            model.eval()
            
            # Perform dummy inference pass to compile execution graph
            dummy_input = torch.randn(1, 3, settings.INPUT_SIZE, settings.INPUT_SIZE, device=self._device)
            with torch.no_grad():
                _ = model(dummy_input)
            del dummy_input
            gc.collect()

            self._model = model
            self._is_loaded = True
            logger.info("BrainScan AI PyTorch model successfully loaded in memory (<100MB RAM footprint).")
        except Exception as e:
            logger.error(f"Error loading PyTorch model: {str(e)}", exc_info=True)
            # Fallback
            model = BrainMRIModel(num_classes=settings.NUM_CLASSES, pretrained=False)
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
