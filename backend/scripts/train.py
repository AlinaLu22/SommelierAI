"""
Fine-tunes the bottle detector on your own shelf photos.

1. Label bottles in Roboflow and export the dataset in "YOLOv8" format.
2. python scripts/train.py path/to/dataset/data.yaml
3. Start the server with MODEL_PATH=runs/detect/train/weights/best.pt and
   BOTTLE_CLASS=0 (the index of "bottle" in your dataset).
"""

import sys
from pathlib import Path

from ultralytics import YOLO

ROOT = Path(__file__).resolve().parent.parent

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    model = YOLO(str(ROOT / "models" / "yolov8m.pt"))
    model.train(data=sys.argv[1], epochs=80, imgsz=1280, batch=8)
