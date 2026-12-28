"""Finds bottles in a photo with YOLOv8."""

from PIL import Image
from ultralytics import YOLO

from . import config

TILE_OVERLAP = 0.25
# Photos larger than this are also scanned in pieces, to catch small bottles.
TILING_THRESHOLD = 1600
EDGE_MARGIN = 4

Box = tuple[float, float, float, float]  # left, top, right, bottom in pixels


def _starts(length: int, tile: int) -> list[int]:
    if length <= tile:
        return [0]
    step = int(tile * (1 - TILE_OVERLAP))
    starts = list(range(0, length - tile, step))
    return starts + [length - tile]


def _area(box: Box) -> float:
    return max(0.0, box[2] - box[0]) * max(0.0, box[3] - box[1])


def _is_duplicate(a: Box, b: Box) -> bool:
    overlap = _area((max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])))
    if not overlap:
        return False
    union = _area(a) + _area(b) - overlap
    # Also drops a box lying almost entirely inside another (a half bottle).
    return overlap / union > 0.45 or overlap / min(_area(a), _area(b)) > 0.8


def merge_boxes(found: list[tuple[float, Box]]) -> list[tuple[float, Box]]:
    """Keeps the most confident of every group of overlapping boxes."""
    kept: list[tuple[float, Box]] = []
    for score, box in sorted(found, reverse=True):
        if not any(_is_duplicate(box, other) for _, other in kept):
            kept.append((score, box))
    return kept


def shelf_rows(boxes: list[Box]) -> list[list[Box]]:
    """Boxes grouped into shelves, from the top, each from left to right."""
    rows: list[list[Box]] = []
    for box in sorted(boxes, key=lambda b: (b[1] + b[3]) / 2):
        middle = (box[1] + box[3]) / 2
        if rows and middle < rows[-1][0][3]:
            rows[-1].append(box)
        else:
            rows.append([box])
    return [sorted(row) for row in rows]


def reading_order(boxes: list[Box]) -> list[Box]:
    """Shelf by shelf from the top, each from left to right."""
    return [box for row in shelf_rows(boxes) for box in row]


def central_bottles(boxes: list[Box], image_width: int, per_row: int) -> list[Box]:
    """At most `per_row` bottles of each shelf: those nearest the middle of the photo."""
    kept = []
    for row in shelf_rows(boxes):
        nearest = sorted(row, key=lambda b: abs((b[0] + b[2]) / 2 - image_width / 2))
        kept += sorted(nearest[:per_row])
    return kept


class BottleDetector:
    def __init__(self, model_path: str = config.MODEL_PATH):
        self.model = YOLO(model_path)

    def _predict(self, image: Image.Image) -> list[tuple[float, Box]]:
        result = self.model.predict(
            image,
            classes=[config.BOTTLE_CLASS],
            conf=config.DETECTION_CONFIDENCE,
            imgsz=config.DETECTION_IMAGE_SIZE,
            max_det=config.MAX_BOTTLES,
            verbose=False,
        )[0]
        return [
            (float(score), tuple(box))
            for score, box in zip(result.boxes.conf.tolist(), result.boxes.xyxy.tolist())
        ]

    def _predict_turned(self, image: Image.Image) -> list[tuple[float, Box]]:
        """The model knows standing bottles best; turning the photo finds lying ones."""
        width, height = image.size
        clockwise = self._predict(image.transpose(Image.Transpose.ROTATE_270))
        counter = self._predict(image.transpose(Image.Transpose.ROTATE_90))
        return [(s, (y1, height - x2, y2, height - x1)) for s, (x1, y1, x2, y2) in clockwise] + [
            (s, (width - y2, x1, width - y1, x2)) for s, (x1, y1, x2, y2) in counter
        ]

    def detect(self, image: Image.Image) -> list[Box]:
        found = self._predict(image)
        width, height = image.size
        # A turned photo of standing bottles only produces false boxes, so look
        # there only for boxes wider than they are tall.
        found += [
            (score, box)
            for score, box in self._predict_turned(image)
            if box[2] - box[0] > (box[3] - box[1]) * 1.2
        ]
        if max(width, height) > TILING_THRESHOLD:
            tile = max(960, max(width, height) // 2)
            for top in _starts(height, tile):
                for left in _starts(width, tile):
                    right, bottom = min(left + tile, width), min(top + tile, height)
                    piece = image.crop((left, top, right, bottom))
                    for score, (x1, y1, x2, y2) in self._predict(piece):
                        # A box cut by the tile border is seen whole elsewhere.
                        cut = (
                            (left > 0 and x1 < EDGE_MARGIN)
                            or (top > 0 and y1 < EDGE_MARGIN)
                            or (right < width and x2 > right - left - EDGE_MARGIN)
                            or (bottom < height and y2 > bottom - top - EDGE_MARGIN)
                        )
                        if not cut:
                            found.append((score, (x1 + left, y1 + top, x2 + left, y2 + top)))
        boxes = [box for _, box in merge_boxes(found)[: config.MAX_BOTTLES]]
        return reading_order(boxes)
