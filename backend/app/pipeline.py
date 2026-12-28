"""Photo in, list of bottles out: detect, read each label, match, answer."""

import io
import logging
import re
import time

from PIL import Image, ImageOps

from . import config
from .catalog import load_catalog
from .detection import BottleDetector, central_bottles
from .matching import Match, WineMatcher
from .ocr import LabelReader
from .own_db import OwnDatabase
from .schemas import Bottle, BoundingBox, ScanResponse, Wine
from .text import find_vintage, is_spirit
from .vision_fallback import VisionGuess, VisionReader, VisionUnavailable, vision_from_settings

log = logging.getLogger(__name__)

# Bottle pictures kept for naming later are shrunk to this size.
CROP_SIDE = 700
# A box smaller than this (in pixels) is not worth keeping a picture of.
MIN_CROP_SIDE = 40
AI_SOURCE = "AI reading of the photo (not checked)"

KOSHER_PATTERN = re.compile(r"kosher|mevushal|כשר", re.IGNORECASE)


def open_photo(data: bytes) -> Image.Image:
    """Decodes an upload, turned upright and not larger than needed."""
    image = Image.open(io.BytesIO(data))
    # Phones store portrait photos sideways, with a note saying how to turn them.
    image = ImageOps.exif_transpose(image).convert("RGB")
    image.thumbnail((config.MAX_IMAGE_SIDE, config.MAX_IMAGE_SIDE))
    return image


def to_wine(match: Match, label_text: str) -> Wine:
    record = match.record
    return Wine(
        id=record.id,
        name=record.name,
        producer=record.producer,
        # The year on this bottle may differ from the reviewed one.
        vintage=find_vintage(label_text) or record.vintage,
        database_vintage=record.vintage,
        type=record.type,
        sweetness=record.sweetness,
        country=record.country,
        region=record.region,
        grapes=record.grapes,
        description=record.description,
        description_kind=record.description_kind,
        critic_points=record.critic_points,
        is_kosher=True if KOSHER_PATTERN.search(label_text) else record.is_kosher,
        source=record.source,
    )


def photo_warnings(image: Image.Image) -> list[str]:
    """Problems with the photo that the user can fix by taking another one."""
    width, height = image.size
    if max(width, height) < config.MIN_PHOTO_SIDE:
        return [
            f"The photo is small ({width}×{height}). Labels are hard to read at this size. "
            "Send the original photo, not a copy shrunk by a messenger, or move closer."
        ]
    return []


def crop_jpeg(image: Image.Image, box: tuple[int, int, int, int]) -> bytes | None:
    """The bottle as a small JPEG, or `None` if its box is too tiny to be useful."""
    left, top, right, bottom = box
    if min(right - left, bottom - top) < MIN_CROP_SIDE:
        return None
    crop = image.crop(box)
    crop.thumbnail((CROP_SIDE, CROP_SIDE))
    buffer = io.BytesIO()
    crop.save(buffer, format="JPEG", quality=85)
    return buffer.getvalue()


def guess_to_wine(guess: VisionGuess) -> Wine:
    """What the AI read, shown as a suggestion the user has to check."""
    return Wine(
        id=guess.id,
        name=guess.name,
        producer=guess.producer,
        vintage=guess.vintage,
        type=guess.type,
        sweetness=guess.sweetness,
        country=guess.country,
        region=guess.region,
        grapes=guess.grapes,
        description="Read from the bottle's label by an AI model. It was not found in any wine database, so check it against the label.",
        description_kind="facts",
        source=AI_SOURCE,
    )


class ScanPipeline:
    def __init__(
        self,
        detector=None,
        reader=None,
        matcher=None,
        own_db: OwnDatabase | None = None,
        vision: VisionReader | None = None,
    ):
        self.detector = detector or BottleDetector()
        self.reader = reader or LabelReader()
        self.matcher = matcher or WineMatcher(load_catalog(config.DATA_DIR))
        self.own_db = own_db
        self.vision = vision
        self.own_matcher: WineMatcher | None = None
        self.reload_own_wines()

    def reload_own_wines(self) -> None:
        """Call after a wine was added to your own database, so it is matched at once."""
        wines = self.own_db.list_wines() if self.own_db else []
        self.own_matcher = WineMatcher(wines) if wines else None

    def match_text(self, text: str) -> Match | None:
        """Your own wines first, then the ready-made databases."""
        own = self.own_matcher.match(text) if self.own_matcher else None
        if own and own.status == "recognized":
            return own
        ready_made = self.matcher.match(text)
        if own and (not ready_made or own.confidence >= ready_made.confidence):
            return own
        return ready_made

    def _ask_vision(self, crops: dict[int, tuple[int, bytes]]) -> dict[int, VisionGuess]:
        """AI readings for the bottles that were not recognized, within the budget.

        `crops` maps a bottle number to (picture area, picture). The biggest
        pictures go first: they are the ones with a readable label.
        """
        guesses: dict[int, VisionGuess] = {}
        if not self.vision:
            return guesses
        biggest_first = sorted(crops.items(), key=lambda item: item[1][0], reverse=True)
        for index, (_area, crop) in biggest_first[: config.VISION_MAX_PER_SCAN]:
            try:
                guess = self.vision.read(crop)
            except VisionUnavailable as error:
                log.warning("AI reading is switched on but can't run: %s", error)
                self.vision = None
                break
            except Exception:
                # A failed reading must never fail the scan.
                log.exception("AI reading failed")
                continue
            if guess:
                guesses[index] = guess
        return guesses

    def scan(self, image: Image.Image) -> ScanResponse:
        started = time.perf_counter()
        width, height = image.size
        bottles = []
        found = self.detector.detect(image)
        boxes = central_bottles(found, width, config.MAX_BOTTLES_PER_ROW)
        texts = self.reader.read_all(image, boxes)
        unnamed: dict[int, tuple[int, bytes]] = {}
        for index, (box, text) in enumerate(zip(boxes, texts), start=1):
            left, top, right, bottom = box
            spirit = bool(text) and is_spirit(text)
            match = None if not text or spirit else self.match_text(text)
            unrecognized_id = None
            if not match and not spirit:
                crop = crop_jpeg(image, box)
                if crop:
                    unnamed[index] = ((right - left) * (bottom - top), crop)
                if self.own_db and (crop or text):
                    unrecognized_id = self.own_db.record_unrecognized(text, crop)
            bottles.append(
                Bottle(
                    index=index,
                    bbox=BoundingBox(
                        x=left / width,
                        y=top / height,
                        width=(right - left) / width,
                        height=(bottom - top) / height,
                    ),
                    status=match.status if match else "not_recognized",
                    confidence=match.confidence if match else 0.0,
                    label_text=text,
                    wine=to_wine(match, text) if match else None,
                    unrecognized_id=unrecognized_id,
                )
            )
        # Last resort, only if switched on: the biggest unnamed bottles first.
        for index, guess in self._ask_vision(unnamed).items():
            bottle = bottles[index - 1]
            bottle.status, bottle.confidence, bottle.wine = "uncertain", 0.5, guess_to_wine(guess)
        return ScanResponse(
            image_width=width,
            image_height=height,
            bottles=bottles,
            skipped_bottles=len(found) - len(boxes),
            warnings=photo_warnings(image),
            processing_seconds=round(time.perf_counter() - started, 1),
        )
