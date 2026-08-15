import io
from PIL import Image
import torch
from torchvision import transforms
from app.config import settings

# ImageNet normalization standard for transfer learning backbones
mri_transforms = transforms.Compose([
    transforms.Resize((settings.INPUT_SIZE, settings.INPUT_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

def load_image_from_bytes(image_bytes: bytes) -> Image.Image:
    """Loads bytes into an RGB PIL Image."""
    image = Image.open(io.BytesIO(image_bytes))
    if image.mode != "RGB":
        image = image.convert("RGB")
    return image

def preprocess_image_tensor(pil_image: Image.Image) -> torch.Tensor:
    """Converts PIL Image into a preprocessed PyTorch batch tensor [1, 3, 224, 224]."""
    tensor = mri_transforms(pil_image)
    return tensor.unsqueeze(0)  # Add batch dimension
