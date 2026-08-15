import io
import numpy as np
from PIL import Image
from typing import Tuple
from app.config import settings

class ValidationResult:
    def __init__(
        self,
        is_valid: bool,
        message: str,
        dimensions: Tuple[int, int] = (0, 0),
        is_low_res: bool = False,
        low_res_warning: str = "",
        advisory_message: str = "Please ensure this is a valid brain MRI scan. The AI model is intended for brain MRI images."
    ):
        self.is_valid = is_valid
        self.message = message
        self.dimensions = dimensions
        self.is_low_res = is_low_res
        self.low_res_warning = low_res_warning
        self.advisory_message = advisory_message

def validate_mri_file(filename: str, content_type: str, file_bytes: bytes) -> ValidationResult:
    # 1. File size check
    size_mb = len(file_bytes) / (1024 * 1024)
    if size_mb > settings.MAX_FILE_SIZE_MB:
        return ValidationResult(
            is_valid=False,
            message=f"File size ({size_mb:.1f} MB) exceeds maximum limit of {settings.MAX_FILE_SIZE_MB} MB."
        )

    # 2. Extension check
    ext = "." + filename.split(".")[-1].lower() if "." in filename else ""
    if ext not in settings.ALLOWED_EXTENSIONS:
        return ValidationResult(
            is_valid=False,
            message="Invalid file type. Please upload a valid image in JPG, JPEG, or PNG format."
        )

    # 3. Readability & Dimensions check
    try:
        image = Image.open(io.BytesIO(file_bytes))
        image.verify()
        # Re-open stream after verify
        image = Image.open(io.BytesIO(file_bytes))
        width, height = image.size
        
        if width < settings.MIN_DIMENSION or height < settings.MIN_DIMENSION:
            return ValidationResult(
                is_valid=False,
                message=f"Image dimension ({width}x{height}) is too small. Minimum required size is {settings.MIN_DIMENSION}x{settings.MIN_DIMENSION} pixels.",
                dimensions=(width, height)
            )

        # 4. Low Resolution Notice (e.g. 148x148 or smaller than target 224x224)
        is_low_res = False
        low_res_warning = ""
        if width < 224 or height < 224:
            is_low_res = True
            low_res_warning = f"Low-resolution input detected ({width}x{height}). Resized to 224x224 for neural network inference. Analysis reliability may be reduced."

        return ValidationResult(
            is_valid=True,
            message="Image file validated successfully.",
            dimensions=(width, height),
            is_low_res=is_low_res,
            low_res_warning=low_res_warning,
            advisory_message="Please ensure this is a valid brain MRI scan. The AI model is intended for brain MRI images."
        )

    except Exception as e:
        return ValidationResult(
            is_valid=False,
            message="Corrupted or unreadable image file. Please upload a clear image file."
        )
