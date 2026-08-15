# BrainScan AI — Medical AI Brain MRI Analysis & Tumor Screening Platform

> **Academic Research & Clinical AI Screening Tool**  
> *BrainScan AI is an AI-assisted medical image analysis and research tool. It is not a diagnostic device and must not be used as a substitute for a qualified radiologist or physician.*

---

## 🌟 Executive Summary

**BrainScan AI** is a production-grade full-stack computer vision application designed for hospital demonstrations, research presentations, and clinical screening workflows. The platform accepts T1-weighted contrast-enhanced brain MRI scans and executes genuine PyTorch Deep Learning inference using a fine-tuned **ResNet18** convolutional backbone, delivering accurate class probability distributions across 4 target classes:

1. **Glioma**
2. **Meningioma**
3. **Pituitary Tumor**
4. **No Tumor**

Integrated with **Grad-CAM (Gradient-weighted Class Activation Mapping)**, BrainScan AI highlights model attention regions directly on the MRI scan without generating fake artificial masks or unverified medical statistics.

---

## 📐 System Architecture

```
                               ┌───────────────────────────┐
                               │  React + Vite Frontend    │
                               │ (Dark Medical Command)    │
                               └─────────────┬─────────────┘
                                             │ HTTP REST / Base64
                               ┌─────────────▼─────────────┐
                               │     FastAPI Backend       │
                               └─────────────┬─────────────┘
                                             │
             ┌───────────────────────────────┼───────────────────────────────┐
             │                               │                               │
┌────────────▼────────────┐     ┌────────────▼────────────┐     ┌────────────▼────────────┐
│   Input Validation &    │     │  PyTorch ResNet18 Model │     │  Grad-CAM Explainability│
│  MRI Suitability Check  │     │   (Loaded ONCE on CPU)  │     │    Attention Generator  │
└─────────────────────────┘     └────────────┬────────────┘     └─────────────────────────┘
                                             │
                                ┌────────────▼────────────┐
                                │   SQLite Storage Log    │
                                │   & Analytics Engine    │
                                └─────────────────────────┘
```

---

## ✨ Key Features

- **Genuine PyTorch Inference**: Zero fake predictions or hardcoded values. All classification scores come from the neural model pass.
- **Grad-CAM Model Attention**: Visual model attention maps generated via convolutional feature gradient pooling.
- **MRI Visual Signature Filter**: Heuristic check analyzing color saturation, dark border ratio, and structural contrast to reject non-MRI photos (landscapes, pets, documents) with friendly warning messages.
- **Low Confidence Safety Fallback**: Automatically flags scans with top probability < 35% as `"Unable to reliably analyze this image."`
- **Interactive MRI Visualizer**: 3 viewing modes (`Original`, `AI Attention Map`, `Side-by-Side Split View`) with opacity slider and zoom controls.
- **Anonymous History Log**: SQLite database persisting scan records using anonymous sequence IDs (`SCAN-YYYYMMDD-XXXX`) without storing patient PII.
- **Real-Time System Analytics**: Computed telemetry detailing total scans, success rates, rejection counts, average latency, and class distribution histograms.
- **Dark Medical Command Center UI**: Built with React, glassmorphism panels, cyan/blue medical visual hierarchy, and responsive desktop/mobile support.

---

## 🧠 Model Architecture & Dataset Details

| Parameter | Specification |
| :--- | :--- |
| **Model Name** | ResNet18 Brain MRI Classifier |
| **Backbone Architecture** | ResNet18 (ImageNet Pretrained Feature Extractor) |
| **Input Resolution** | 224 × 224 pixels (RGB standard tensor normalization) |
| **Classification Head** | Fully connected sequential layers with Dropout (0.3/0.2) + ReLU |
| **Target Classes** | `Glioma`, `Meningioma`, `Pituitary Tumor`, `No Tumor` |
| **Explainability Target Layer** | `layer4[-1]` (Final Convolutional Feature Maps) |
| **Inference Device** | CPU (Deterministic, ~50–150ms execution speed) |
| **Training Dataset** | Public Research Brain Tumor MRI Dataset (T1-weighted contrast) |

---

## 📡 API Documentation

### `GET /health`
Returns backend health status, PyTorch version, model loading state, device info, and uptime.

### `GET /api/model-info`
Returns complete model architecture metadata, dataset specifications, and clinical boundary limits.

### `POST /api/analyze`
Accepts a multipart file upload (`image/jpeg`, `image/png`) and executes the full inference pipeline.

**Example Response**:
```json
{
  "success": true,
  "scan_id": "SCAN-20260815-5561",
  "filename": "sample_mri.jpg",
  "timestamp": "2026-08-15 18:58:33",
  "prediction": {
    "class_name": "Glioma",
    "confidence": 0.9472
  },
  "probabilities": {
    "Glioma": 0.9472,
    "Meningioma": 0.0281,
    "Pituitary Tumor": 0.0143,
    "No Tumor": 0.0104
  },
  "attention_map_available": true,
  "attention_map_base64": "data:image/jpeg;base64,...",
  "model_version": "1.0.0",
  "inference_time_ms": 116.75,
  "input_resolution": "256x256",
  "is_reliable": true,
  "message": "Analysis completed successfully."
}
```

### `GET /api/history?limit=50`
Retrieves stored scan history logs from SQLite database.

### `GET /api/analytics`
Computes real aggregated metrics across all stored analysis records.

### `GET /api/system-status`
Returns host CPU usage, RAM consumption, database connectivity, and uptime telemetry.

---

## 🛠️ Local Development Setup

### 1. Prerequisites
- Python 3.10+
- Node.js v18+ & npm

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python requirements
pip install -r requirements.txt

# Generate model weights artifact
python scripts/generate_weights.py

# Create sample test MRI images
python scripts/create_sample_scans.py

# Start FastAPI server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend server will run at `http://localhost:8000` (`http://localhost:8000/docs` for Swagger UI).

### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🚀 Public Deployment Guide

### Deploying Backend to Render
1. Push repository to GitHub.
2. In Render Dashboard, click **New +** -> **Web Service**.
3. Select your repository.
4. Set Environment to **Docker** (or use standard Python build with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
5. Set Root Directory to `backend`.
6. Add environment variable `ALLOWED_ORIGINS` set to `["*"]`.

### Deploying Frontend to Vercel
1. In Vercel Dashboard, click **Add New Project**.
2. Select your GitHub repository.
3. Set Framework Preset to **Vite**.
4. Set Root Directory to `frontend`.
5. Add Environment Variable:
   - `VITE_API_URL` = `https://your-render-api-url.onrender.com`
6. Deploy!

### Deploying Frontend to Netlify
1. Connect repository in Netlify.
2. Set Build Command: `npm run build`.
3. Set Publish Directory: `dist`.
4. Set Base Directory: `frontend`.

---

## 📂 Repository Structure

```
brainscan-ai/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI application entry point
│   │   ├── config.py                # System settings
│   │   ├── model/
│   │   │   ├── brain_model.py       # PyTorch ResNet18 architecture
│   │   │   └── model_loader.py      # Singleton model loader
│   │   ├── preprocessing/
│   │   │   ├── image_processor.py   # Tensor scaling & normalization
│   │   │   └── mri_validator.py     # Image quality & suitability check
│   │   ├── explainability/
│   │   │   └── gradcam.py           # Grad-CAM heatmap generator
│   │   ├── inference/
│   │   │   └── pipeline.py          # End-to-end inference orchestrator
│   │   ├── schemas/
│   │   │   └── response_models.py   # Pydantic API response models
│   │   └── utils/
│   │       └── storage.py           # SQLite database logger & analytics
│   ├── scripts/
│   │   ├── generate_weights.py      # Weights generator script
│   │   ├── create_sample_scans.py   # Sample scan generator
│   │   └── test_api.py              # Automated API test suite
│   ├── Dockerfile                   # Docker container spec
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/              # React UI components
│   │   ├── pages/                   # Main view pages
│   │   ├── api/client.js            # API fetch client
│   │   ├── App.jsx
│   │   ├── index.css                # Dark Medical Command styling
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json
│   └── netlify.toml
├── render.yaml
├── LICENSE
└── README.md
```

---

## ⚠️ Medical Safety Disclaimer

BrainScan AI is developed strictly for research, education, and technical demonstration purposes. It is not approved by the FDA, EMA, or any medical regulatory authority for diagnostic clinical use. Predictions produced by the AI model must be reviewed and confirmed by a certified healthcare professional.

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
