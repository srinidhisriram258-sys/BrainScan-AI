import os
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent

class Settings(BaseModel):
    PROJECT_NAME: str = "BrainScan AI"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Model configuration
    MODEL_PATH: Path = BASE_DIR / "models" / "weights" / "brain_model.pt"
    MODEL_NAME: str = "ResNet18 Brain MRI Classifier"
    INPUT_SIZE: int = 224
    NUM_CLASSES: int = 4
    CLASS_NAMES: list[str] = ["Glioma", "Meningioma", "Pituitary Tumor", "No Tumor"]
    CONFIDENCE_THRESHOLD: float = 0.35
    
    # Image constraints
    MAX_FILE_SIZE_MB: int = 15
    ALLOWED_EXTENSIONS: list[str] = [".jpg", ".jpeg", ".png"]
    ALLOWED_MIME_TYPES: list[str] = ["image/jpeg", "image/png", "image/jpg"]
    MIN_DIMENSION: int = 16
    
    # Storage
    DB_PATH: Path = BASE_DIR / "data" / "scans.db"
    
    # CORS origins
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "*"
    ]

settings = Settings()
