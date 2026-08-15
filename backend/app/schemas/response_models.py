from typing import Dict, Optional, List
from pydantic import BaseModel, Field

class PredictionResult(BaseModel):
    class_name: str
    confidence: float = Field(..., description="Top probability score from 0.0 to 1.0")

class AnalyzeResponse(BaseModel):
    success: bool
    scan_id: str
    filename: str
    timestamp: str
    prediction: PredictionResult
    probabilities: Dict[str, float]
    attention_map_available: bool
    attention_map_base64: Optional[str] = None
    model_version: str
    inference_time_ms: float
    input_resolution: str
    is_reliable: bool
    is_low_res: bool = False
    low_res_warning: Optional[str] = None
    advisory_message: Optional[str] = None
    message: Optional[str] = None

class SystemHealthResponse(BaseModel):
    status: str
    service: str
    version: str
    model_loaded: bool
    pytorch_version: str
    device: str
    uptime_seconds: float

class ModelInfoResponse(BaseModel):
    model_name: str
    architecture: str
    backbone: str
    input_resolution: str
    supported_classes: List[str]
    explainability_method: str
    model_version: str
    training_dataset: str
    confidence_threshold: float
    limitations: List[str]

class AnalyticsResponse(BaseModel):
    total_scans: int
    successful_scans: int
    rejected_scans: int
    class_distribution: Dict[str, int]
    avg_inference_time_ms: float
    avg_confidence: float
