"""The JSON returned to the app."""

from typing import Literal

from pydantic import BaseModel

Status = Literal["recognized", "uncertain", "not_recognized"]
WineType = Literal["red", "white", "rose", "sparkling"]
Sweetness = Literal["dry", "semi-dry", "semi-sweet", "sweet"]


class BoundingBox(BaseModel):
    """Fractions (0-1) of the photo's width and height."""

    x: float
    y: float
    width: float
    height: float


class Wine(BaseModel):
    id: str
    name: str
    producer: str
    # Read from the label; OCR can misread a digit.
    vintage: int | None = None
    # The year the database description is about.
    database_vintage: int | None = None
    type: WineType | None = None
    sweetness: Sweetness = "dry"
    country: str | None = None
    region: str | None = None
    grapes: str | None = None
    description: str
    # "review": written by a critic. "facts": composed from database fields.
    description_kind: Literal["review", "facts"]
    critic_points: int | None = None
    is_kosher: bool | None = None
    source: str


class Bottle(BaseModel):
    index: int
    bbox: BoundingBox
    status: Status
    confidence: float
    label_text: str
    wine: Wine | None = None
    # Set for a bottle that was not recognized: its ID in the unrecognized
    # bottles database, used to name the wine later.
    unrecognized_id: int | None = None


class ScanResponse(BaseModel):
    image_width: int
    image_height: int
    bottles: list[Bottle]
    # Bottles left out because their row was too long.
    skipped_bottles: int = 0
    # Things the user can fix, e.g. a photo that is too small to read labels.
    warnings: list[str] = []
    processing_seconds: float
