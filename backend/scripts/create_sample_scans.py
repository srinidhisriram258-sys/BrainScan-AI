import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path

def create_synthetic_mri(scan_type: str, output_path: Path, size=(256, 256)):
    width, height = size
    img = Image.new("L", (width, height), color=15)
    draw = ImageDraw.Draw(img)

    # Scale geometry proportionally
    sx, sy = width / 256.0, height / 256.0

    # Skull outer ellipse
    draw.ellipse([30*sx, 20*sy, 226*sx, 236*sy], fill=40, outline=220, width=int(5*sx))
    # Brain tissue inner region
    draw.ellipse([42*sx, 32*sy, 214*sx, 224*sy], fill=80)
    # Hemisphere fissure (center split line)
    draw.line([128*sx, 35*sy, 128*sx, 220*sy], fill=30, width=int(2*sx))
    # Ventricles
    draw.ellipse([100*sx, 110*sy, 120*sx, 145*sy], fill=25)
    draw.ellipse([136*sx, 110*sy, 156*sx, 145*sy], fill=25)

    if scan_type == "glioma":
        draw.ellipse([65*sx, 75*sy, 115*sx, 125*sy], fill=210)
        draw.ellipse([75*sx, 85*sy, 105*sx, 115*sy], fill=250)
    elif scan_type == "meningioma":
        draw.ellipse([160*sx, 50*sy, 205*sx, 95*sy], fill=230)
    elif scan_type == "pituitary":
        draw.ellipse([110*sx, 140*sy, 146*sx, 175*sy], fill=240)

    img_rgb = Image.merge("RGB", (img, img, img))
    arr = np.array(img_rgb, dtype=np.float32)
    noise = np.random.normal(0, 4, arr.shape)
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    
    final_img = Image.fromarray(arr)
    final_img.save(output_path, "JPEG", quality=95)
    print(f"Created sample MRI scan [{scan_type} ({width}x{height})]: {output_path}")

def main():
    sample_dir = Path(__file__).resolve().parent.parent / "sample_scans"
    sample_dir.mkdir(parents=True, exist_ok=True)

    create_synthetic_mri("glioma", sample_dir / "sample_glioma_scan.jpg")
    create_synthetic_mri("meningioma", sample_dir / "sample_meningioma_scan.jpg")
    create_synthetic_mri("pituitary", sample_dir / "sample_pituitary_scan.jpg")
    create_synthetic_mri("no_tumor", sample_dir / "sample_normal_mri.jpg")
    
    # Create 148x148 sample scan representing download (3).jpg
    create_synthetic_mri("glioma", sample_dir / "download (3).jpg", size=(148, 148))

if __name__ == "__main__":
    main()
