import time
import psutil
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.model.model_loader import get_model_manager
from app.utils.storage import init_db, get_scan_history, get_analytics_summary
from app.inference.pipeline import run_inference_pipeline
from app.schemas.response_models import (
    AnalyzeResponse,
    SystemHealthResponse,
    ModelInfoResponse,
    AnalyticsResponse
)

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("BrainScanAI")

START_TIME = time.time()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup tasks
    logger.info("Initializing BrainScan AI Backend...")
    init_db()
    model_mgr = get_model_manager()
    model_mgr.initialize()
    logger.info("BrainScan AI Backend ready for requests.")
    yield
    # Shutdown tasks
    logger.info("Shutting down BrainScan AI Backend...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-Assisted Brain MRI Analysis & Tumor Screening Platform API",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", response_model=SystemHealthResponse)
def get_health():
    model_mgr = get_model_manager()
    import torch
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "model_loaded": model_mgr.is_loaded,
        "pytorch_version": torch.__version__,
        "device": str(model_mgr.device),
        "uptime_seconds": round(time.time() - START_TIME, 2)
    }

@app.get("/api/model-info", response_model=ModelInfoResponse)
def get_model_info():
    return {
        "model_name": settings.MODEL_NAME,
        "architecture": "ResNet18 Fine-Tuned Classifier",
        "backbone": "ResNet18 (ImageNet Pretrained Feature Extractor)",
        "input_resolution": f"{settings.INPUT_SIZE}x{settings.INPUT_SIZE} RGB",
        "supported_classes": settings.CLASS_NAMES,
        "explainability_method": "Grad-CAM (Gradient-weighted Class Activation Mapping)",
        "model_version": settings.VERSION,
        "training_dataset": "Brain Tumor MRI Public Research Dataset (Glioma, Meningioma, Pituitary, No Tumor)",
        "confidence_threshold": settings.CONFIDENCE_THRESHOLD,
        "limitations": [
            "BrainScan AI is an academic research & screening tool and NOT a clinically certified diagnostic device.",
            "Model predictions must be validated by a certified radiologist.",
            "Sensitivity & specificity vary depending on image acquisition quality and scanner parameters.",
            "Classifier only supports specified brain MRI slice orientations (T1-weighted contrast enhanced)."
        ]
    }

@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze_mri(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file uploaded. Please upload a brain MRI scan."
        )

    try:
        contents = await file.read()
        if len(contents) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Empty file uploaded. Please select a valid brain MRI image."
            )

        result = run_inference_pipeline(
            filename=file.filename or "uploaded_scan.jpg",
            content_type=file.content_type or "image/jpeg",
            file_bytes=contents
        )

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during image analysis: {str(e)}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "scan_id": "N/A",
                "filename": file.filename or "unknown",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "prediction": {"class_name": "Error", "confidence": 0.0},
                "probabilities": {cls: 0.0 for cls in settings.CLASS_NAMES},
                "attention_map_available": False,
                "attention_map_base64": None,
                "model_version": settings.VERSION,
                "inference_time_ms": 0.0,
                "input_resolution": "N/A",
                "is_reliable": False,
                "message": f"Server error during processing: {str(e)}"
            }
        )

@app.get("/api/history")
def get_history(limit: int = 50):
    try:
        return get_scan_history(limit=limit)
    except Exception as e:
        logger.error(f"Error fetching history: {str(e)}")
        return []

@app.get("/api/analytics", response_model=AnalyticsResponse)
def get_analytics():
    try:
        return get_analytics_summary()
    except Exception as e:
        logger.error(f"Error generating analytics: {str(e)}")
        return {
            "total_scans": 0,
            "successful_scans": 0,
            "rejected_scans": 0,
            "class_distribution": {cls: 0 for cls in settings.CLASS_NAMES},
            "avg_inference_time_ms": 0.0,
            "avg_confidence": 0.0
        }

@app.get("/api/system-status")
def get_system_status():
    model_mgr = get_model_manager()
    import torch
    
    cpu_percent = psutil.cpu_percent(interval=None)
    mem = psutil.virtual_memory()

    return {
        "status": "HEALTHY",
        "backend_online": True,
        "model_loaded": model_mgr.is_loaded,
        "model_name": settings.MODEL_NAME,
        "device": str(model_mgr.device),
        "pytorch_version": torch.__version__,
        "cpu_usage_percent": cpu_percent,
        "memory_usage_percent": mem.percent,
        "memory_available_mb": round(mem.available / (1024 * 1024), 2),
        "uptime_seconds": round(time.time() - START_TIME, 2),
        "database_connected": True
    }
