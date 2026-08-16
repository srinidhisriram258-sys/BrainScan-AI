import time
import gc
import logging
import torch
import torch.nn.functional as F
from typing import Dict, Any

from app.config import settings
from app.model.model_loader import get_model_manager
from app.preprocessing.image_processor import load_image_from_bytes, preprocess_image_tensor
from app.preprocessing.mri_validator import validate_mri_file
from app.explainability.gradcam import generate_gradcam_overlay
from app.utils.storage import save_scan_record

logger = logging.getLogger(__name__)

def run_inference_pipeline(filename: str, content_type: str, file_bytes: bytes) -> Dict[str, Any]:
    start_time = time.time()

    # 1. Validation Stage
    val_result = validate_mri_file(filename, content_type, file_bytes)
    if not val_result.is_valid:
        # File is unreadable or corrupted
        save_scan_record(
            filename=filename,
            predicted_class="Invalid Input",
            confidence=0.0,
            probabilities={cls: 0.0 for cls in settings.CLASS_NAMES},
            inference_time_ms=round((time.time() - start_time) * 1000, 2),
            is_reliable=False,
            status="REJECTED"
        )
        return {
            "success": False,
            "scan_id": "N/A",
            "filename": filename,
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "prediction": {"class_name": "Invalid File", "confidence": 0.0},
            "probabilities": {cls: 0.0 for cls in settings.CLASS_NAMES},
            "attention_map_available": False,
            "attention_map_base64": None,
            "model_version": settings.VERSION,
            "inference_time_ms": round((time.time() - start_time) * 1000, 2),
            "input_resolution": "N/A",
            "is_reliable": False,
            "is_low_res": False,
            "low_res_warning": None,
            "advisory_message": None,
            "message": val_result.message
        }

    # 2. Preprocessing Stage (PIL Convert RGB -> Resize to 224x224 -> Normalize)
    pil_image = load_image_from_bytes(file_bytes)
    orig_w, orig_h = pil_image.size
    input_tensor = preprocess_image_tensor(pil_image)

    # 3. PyTorch Model Inference
    model_mgr = get_model_manager()
    model = model_mgr.model
    device = model_mgr.device

    input_tensor = input_tensor.to(device)

    # Fast, low-RAM classification forward pass
    with torch.no_grad():
        logits = model(input_tensor)
        probs = F.softmax(logits, dim=1).squeeze(0).cpu().numpy()

    # 4. Process Class Probabilities
    prob_dict = {
        cls_name: float(prob)
        for cls_name, prob in zip(settings.CLASS_NAMES, probs)
    }

    top_idx = int(numpy_argmax(probs))
    top_class = settings.CLASS_NAMES[top_idx]
    top_confidence = float(probs[top_idx])

    # 5. Confidence Safety Threshold Check
    is_reliable = True
    message = "Analysis completed successfully."

    if top_confidence < settings.CONFIDENCE_THRESHOLD:
        is_reliable = False
        message = "The model could not confidently classify this image. Professional review is recommended."

    # 6. Grad-CAM Explainability Generation (layer4[-1])
    attention_map_b64 = None
    attention_map_available = False

    try:
        attention_map_b64 = generate_gradcam_overlay(
            model=model,
            input_tensor=input_tensor,
            original_pil=pil_image,
            target_class_idx=top_idx
        )
        attention_map_available = True
    except Exception as e:
        logger.warning(f"Grad-CAM generation failed: {str(e)}")
    finally:
        del input_tensor
        gc.collect()

    inference_duration_ms = round((time.time() - start_time) * 1000, 2)

    # 7. Save Record to Database Log
    scan_id = save_scan_record(
        filename=filename,
        predicted_class=top_class if is_reliable else f"{top_class} (Low Conf)",
        confidence=round(top_confidence, 4),
        probabilities={k: round(v, 4) for k, v in prob_dict.items()},
        inference_time_ms=inference_duration_ms,
        is_reliable=is_reliable,
        status="SUCCESS"
    )

    # 8. Return Response
    return {
        "success": True,
        "scan_id": scan_id,
        "filename": filename,
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "prediction": {
            "class_name": top_class,
            "confidence": round(top_confidence, 4)
        },
        "probabilities": {k: round(v, 4) for k, v in prob_dict.items()},
        "attention_map_available": attention_map_available,
        "attention_map_base64": attention_map_b64,
        "model_version": settings.VERSION,
        "inference_time_ms": inference_duration_ms,
        "input_resolution": f"{orig_w}x{orig_h}",
        "is_reliable": is_reliable,
        "is_low_res": val_result.is_low_res,
        "low_res_warning": val_result.low_res_warning if val_result.is_low_res else None,
        "advisory_message": val_result.advisory_message,
        "message": message
    }

def numpy_argmax(arr):
    max_idx = 0
    max_val = arr[0]
    for i in range(1, len(arr)):
        if arr[i] > max_val:
            max_val = arr[i]
            max_idx = i
    return max_idx
