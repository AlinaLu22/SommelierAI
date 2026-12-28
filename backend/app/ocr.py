"""Reads the text of each bottle with PaddleOCR models (through RapidOCR)."""

import logging
import os
import threading
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image, ImageFilter
from rapidocr import RapidOCR

MIN_TEXT_SCORE = 0.5
TARGET_WIDTH = 420
MAX_SCALE = 5
WORKERS = max(1, min(6, (os.cpu_count() or 2) // 2))

ENOUGH_LETTERS = 8

Box = tuple[float, float, float, float]


def _readable_letters(text: str) -> int:
    """Letters in words of three or more: a measure of how much was really read."""
    return sum(len(word) for word in text.split() if len(word) >= 3 and word.isalpha())


def label_crop(image: Image.Image, box: Box) -> Image.Image | None:
    left, top, right, bottom = box
    # The neck rarely carries the name; labels sit on the lower part.
    if bottom - top > (right - left) * 1.8:
        top += (bottom - top) * 0.4
    crop = image.crop((int(left), int(top), int(right), int(bottom)))
    if crop.width < 8 or crop.height < 8:
        return None
    if crop.width < TARGET_WIDTH:
        scale = min(TARGET_WIDTH / crop.width, MAX_SCALE)
        crop = crop.resize((int(crop.width * scale), int(crop.height * scale)), Image.BICUBIC)
        crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=120, threshold=2))
    return crop


class LabelReader:
    """Reads several labels at once; each thread keeps its own OCR engine."""

    def __init__(self):
        self._local = threading.local()
        self._pool = ThreadPoolExecutor(WORKERS, thread_name_prefix="ocr")

    def _engine(self) -> RapidOCR:
        if not hasattr(self._local, "engine"):
            self._local.engine = RapidOCR(
                params={
                    "Global.log_level": "error",
                    # One core per engine, because several run side by side.
                    "EngineConfig.onnxruntime.intra_op_num_threads": 2,
                }
            )
            logging.getLogger("RapidOCR").setLevel(logging.ERROR)
        return self._local.engine

    def _read_crop(self, crop: Image.Image) -> str:
        result = self._engine()(np.asarray(crop)[:, :, ::-1])  # RGB -> BGR
        if not result.txts:
            return ""
        return " ".join(
            text for text, score in zip(result.txts, result.scores) if score >= MIN_TEXT_SCORE
        )

    def read(self, image: Image.Image, box: Box) -> str:
        crop = label_crop(image, box)
        if crop is None:
            return ""
        text = self._read_crop(crop)
        left, top, right, bottom = box
        # Turning costs two more readings, so only where it can pay off: lying
        # or tilted bottles, and labels large enough to hold vertical lettering.
        worth_turning = right - left > (bottom - top) * 0.6 or right - left >= 200
        if _readable_letters(text) >= ENOUGH_LETTERS or not worth_turning:
            return text
        # Lying bottles and vertical lettering: try the label turned both ways.
        for turn in (Image.Transpose.ROTATE_90, Image.Transpose.ROTATE_270):
            turned = self._read_crop(crop.transpose(turn))
            if _readable_letters(turned) > _readable_letters(text):
                text = turned
        return text

    def read_many(self, jobs: list[tuple[Image.Image, Box]]) -> list[str]:
        """Reads labels from different pictures at the same time."""
        for image, _ in jobs:
            image.load()
        return list(self._pool.map(lambda job: self.read(*job), jobs))

    def read_all(self, image: Image.Image, boxes: list[Box]) -> list[str]:
        image.load()  # decode before the threads share it
        return list(self._pool.map(lambda box: self.read(image, box), boxes))
