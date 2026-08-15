import sys
import requests
import json
import time
from pathlib import Path

BASE_URL = "http://127.0.0.1:8000"

def test_endpoints():
    print("Testing BrainScan AI Backend Endpoints...")
    
    # 1. Health check
    res = requests.get(f"{BASE_URL}/health")
    print(f"GET /health: {res.status_code}")
    print(json.dumps(res.json(), indent=2))
    assert res.status_code == 200

    # 2. Model Info
    res = requests.get(f"{BASE_URL}/api/model-info")
    print(f"\nGET /api/model-info: {res.status_code}")
    print(json.dumps(res.json(), indent=2))
    assert res.status_code == 200

    # 3. Analyze Valid Glioma Scan
    sample_dir = Path(__file__).resolve().parent.parent / "sample_scans"
    glioma_path = sample_dir / "sample_glioma_scan.jpg"
    
    with open(glioma_path, "rb") as f:
        files = {"file": ("sample_glioma_scan.jpg", f, "image/jpeg")}
        res = requests.post(f"{BASE_URL}/api/analyze", files=files)
    
    print(f"\nPOST /api/analyze (Glioma Scan 256x256): {res.status_code}")
    data = res.json()
    print(f"Scan ID: {data.get('scan_id')}")
    print(f"Prediction: {data.get('prediction')}")
    print(f"Probabilities: {data.get('probabilities')}")
    print(f"Attention Map Available: {data.get('attention_map_available')}")
    print(f"Inference Time: {data.get('inference_time_ms')} ms")
    assert res.status_code == 200
    assert data["success"] is True

    # 4. Analyze Previously Rejected 148x148 image "download (3).jpg"
    download3_path = sample_dir / "download (3).jpg"
    with open(download3_path, "rb") as f:
        files = {"file": ("download (3).jpg", f, "image/jpeg")}
        res = requests.post(f"{BASE_URL}/api/analyze", files=files)
    
    print(f"\nPOST /api/analyze (download (3).jpg 148x148): {res.status_code}")
    data = res.json()
    print(f"Success: {data.get('success')}")
    print(f"Prediction: {data.get('prediction')}")
    print(f"Is Low Res: {data.get('is_low_res')}")
    print(f"Low Res Warning: {data.get('low_res_warning')}")
    print(f"Attention Map Available: {data.get('attention_map_available')}")
    assert res.status_code == 200
    assert data["success"] is True
    assert data["is_low_res"] is True

    # 5. History check
    res = requests.get(f"{BASE_URL}/api/history")
    print(f"\nGET /api/history: {res.status_code}, Records: {len(res.json())}")
    assert res.status_code == 200

    # 6. Analytics check
    res = requests.get(f"{BASE_URL}/api/analytics")
    print(f"\nGET /api/analytics: {res.status_code}")
    print(json.dumps(res.json(), indent=2))
    assert res.status_code == 200

    print("\nALL BACKEND API TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_endpoints()
