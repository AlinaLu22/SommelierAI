"""Settings. Every value can be overridden with an environment variable."""

import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.getenv("DATA_DIR", BACKEND_DIR / "data"))

# Replace with your own fine-tuned weights (e.g. trained from a Roboflow export).
MODEL_PATH = os.getenv("MODEL_PATH", str(BACKEND_DIR / "models" / "yolov8m.pt"))
# Class index of "bottle". 39 in the ready-made COCO model; usually 0 in your own.
BOTTLE_CLASS = int(os.getenv("BOTTLE_CLASS", "39"))
DETECTION_CONFIDENCE = float(os.getenv("DETECTION_CONFIDENCE", "0.2"))
DETECTION_IMAGE_SIZE = int(os.getenv("DETECTION_IMAGE_SIZE", "1280"))

MAX_BOTTLES = int(os.getenv("MAX_BOTTLES", "200"))
# A longer row is cut to its central bottles.
# Keep in step with MAX_BOTTLES_PER_ROW in src/constants/api.ts (it is only shown
# to the user there).
MAX_BOTTLES_PER_ROW = int(os.getenv("MAX_BOTTLES_PER_ROW", "12"))
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "20")) * 1024 * 1024
# Phone photos are about 4000 px wide; shrinking them loses the small print.
MAX_IMAGE_SIDE = int(os.getenv("MAX_IMAGE_SIDE", "4500"))

# Your own database of wines you named, and of bottles that were not recognized.
OWN_DB_PATH = Path(os.getenv("OWN_DB_PATH", DATA_DIR / "own_wines.db"))
UNRECOGNIZED_CROPS_DIR = Path(os.getenv("UNRECOGNIZED_CROPS_DIR", DATA_DIR / "unrecognized"))

# A photo smaller than this (on its longer side) is too small to read labels well.
MIN_PHOTO_SIDE = int(os.getenv("MIN_PHOTO_SIDE", "1600"))

# Optional AI reading of bottles the databases don't know. OFF unless you set
# VISION_FALLBACK=1. It costs money and sends a picture of the bottle to Anthropic.
VISION_FALLBACK = os.getenv("VISION_FALLBACK", "") == "1"
VISION_MODEL = os.getenv("VISION_MODEL", "claude-opus-5-6")
# At most this many bottles per photo are sent, which caps the cost of a scan.
VISION_MAX_PER_SCAN = int(os.getenv("VISION_MAX_PER_SCAN", "4"))
