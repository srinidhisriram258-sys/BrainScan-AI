import io
import gc
import base64
import numpy as np
import cv2
from PIL import Image
import torch
import torch.nn.functional as F
from app.model.brain_model import BrainMRIModel

def generate_gradcam_overlay(
    model: BrainMRIModel,
    input_tensor: torch.Tensor,
    original_pil: Image.Image,
    target_class_idx: int
) -> str:
    """
    Generates a Grad-CAM model attention overlay map for the target predicted class.
    Frees intermediate activation and gradient graph tensors after computation.
    """
    model.eval()
    tensor_for_grad = input_tensor.clone().detach().requires_grad_(True)

    try:
        # 1. Forward pass registering activations
        output = model.forward_with_gradcam(tensor_for_grad)
        
        # 2. Zero gradients and backward pass for target class
        model.zero_grad()
        score = output[0, target_class_idx]
        score.backward()

        # 3. Extract gradients and activations
        gradients = model.get_activations_gradient()
        activations = model.activations.detach()

        # 4. Global average pooling of gradients
        pooled_gradients = torch.mean(gradients, dim=[0, 2, 3])
        
        # 5. Weight activations by pooled gradients
        for i in range(activations.size(1)):
            activations[:, i, :, :] *= pooled_gradients[i]
            
        # 6. Heatmap generation with ReLU
        heatmap = torch.mean(activations, dim=1).squeeze().cpu().numpy()
        heatmap = np.maximum(heatmap, 0)
        
        # Handle zero/flat heatmap case
        max_val = np.max(heatmap)
        if max_val > 0:
            heatmap /= max_val
        else:
            heatmap = np.zeros_like(heatmap)

        # 7. Resize heatmap to original image dimensions
        orig_w, orig_h = original_pil.size
        heatmap_resized = cv2.resize(heatmap, (orig_w, orig_h))
        heatmap_uint8 = np.uint8(255 * heatmap_resized)

        # 8. Apply JET colormap
        colormap = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)
        colormap_rgb = cv2.cvtColor(colormap, cv2.COLOR_BGR2RGB)

        # 9. Blend colormap with original image
        orig_np = np.array(original_pil.convert("RGB"))
        blended = cv2.addWeighted(orig_np, 0.6, colormap_rgb, 0.4, 0)

        # 10. Encode as base64 JPEG
        pil_result = Image.fromarray(blended)
        buffered = io.BytesIO()
        pil_result.save(buffered, format="JPEG", quality=90)
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
        
        return f"data:image/jpeg;base64,{img_str}"

    finally:
        # Cleanup temporary tensor references and model hook state immediately
        model.gradients = None
        model.activations = None
        model.zero_grad()
        if 'tensor_for_grad' in locals():
            del tensor_for_grad
        if 'output' in locals():
            del output
        if 'gradients' in locals():
            del gradients
        if 'activations' in locals():
            del activations
        gc.collect()
