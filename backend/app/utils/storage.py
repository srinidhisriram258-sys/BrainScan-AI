import sqlite3
import json
import random
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any, Optional
from app.config import settings

def get_db_connection():
    settings.DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(settings.DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scan_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        scan_id TEXT UNIQUE NOT NULL,
        timestamp TEXT NOT NULL,
        filename TEXT NOT NULL,
        predicted_class TEXT NOT NULL,
        confidence REAL NOT NULL,
        probabilities TEXT NOT NULL,
        inference_time_ms REAL NOT NULL,
        is_reliable INTEGER NOT NULL,
        status TEXT NOT NULL
    )
    """)
    conn.commit()
    conn.close()

def generate_scan_id() -> str:
    date_str = datetime.now().strftime("%Y%m%d")
    rand_num = random.randint(1000, 9999)
    return f"SCAN-{date_str}-{rand_num}"

def save_scan_record(
    filename: str,
    predicted_class: str,
    confidence: float,
    probabilities: Dict[str, float],
    inference_time_ms: float,
    is_reliable: bool,
    status: str = "SUCCESS"
) -> str:
    scan_id = generate_scan_id()
    timestamp = datetime.now().isoformat()
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO scan_records (scan_id, timestamp, filename, predicted_class, confidence, probabilities, inference_time_ms, is_reliable, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        scan_id,
        timestamp,
        filename,
        predicted_class,
        confidence,
        json.dumps(probabilities),
        inference_time_ms,
        1 if is_reliable else 0,
        status
    ))
    conn.commit()
    conn.close()
    return scan_id

def get_scan_history(limit: int = 50) -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM scan_records ORDER BY id DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    conn.close()

    history = []
    for row in rows:
        history.append({
            "scan_id": row["scan_id"],
            "timestamp": row["timestamp"],
            "filename": row["filename"],
            "predicted_class": row["predicted_class"],
            "confidence": row["confidence"],
            "probabilities": json.loads(row["probabilities"]),
            "inference_time_ms": row["inference_time_ms"],
            "is_reliable": bool(row["is_reliable"]),
            "status": row["status"]
        })
    return history

def get_analytics_summary() -> Dict[str, Any]:
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) as total FROM scan_records")
    total_scans = cursor.fetchone()["total"]

    cursor.execute("SELECT COUNT(*) as success FROM scan_records WHERE status = 'SUCCESS'")
    successful_scans = cursor.fetchone()["success"]

    cursor.execute("SELECT COUNT(*) as rejected FROM scan_records WHERE status = 'REJECTED'")
    rejected_scans = cursor.fetchone()["rejected"]

    cursor.execute("SELECT predicted_class, COUNT(*) as count FROM scan_records WHERE status = 'SUCCESS' GROUP BY predicted_class")
    class_rows = cursor.fetchall()
    class_distribution = {cls: 0 for cls in settings.CLASS_NAMES}
    for row in class_rows:
        class_distribution[row["predicted_class"]] = row["count"]

    cursor.execute("SELECT AVG(inference_time_ms) as avg_time FROM scan_records WHERE status = 'SUCCESS'")
    avg_time_row = cursor.fetchone()
    avg_inference_time = avg_time_row["avg_time"] if avg_time_row["avg_time"] is not None else 0.0

    cursor.execute("SELECT AVG(confidence) as avg_conf FROM scan_records WHERE status = 'SUCCESS'")
    avg_conf_row = cursor.fetchone()
    avg_confidence = avg_conf_row["avg_conf"] if avg_conf_row["avg_conf"] is not None else 0.0

    conn.close()

    return {
        "total_scans": total_scans,
        "successful_scans": successful_scans,
        "rejected_scans": rejected_scans,
        "class_distribution": class_distribution,
        "avg_inference_time_ms": round(avg_inference_time, 2),
        "avg_confidence": round(avg_confidence, 4)
    }
