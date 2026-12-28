"""HTTP API: POST /scan with a photo returns the bottles found on it."""

import logging
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel

from . import config
from .matching import Match
from .own_db import InvalidWine, OwnDatabase
from .pipeline import ScanPipeline, open_photo, to_wine
from .schemas import ScanResponse, Sweetness, Wine, WineType
from .vision_fallback import vision_from_settings

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger("wine-scan")

# The models are not thread safe, so photos are processed one at a time.
model_lock = threading.Lock()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Loading takes a while; do it once, before the first request.
    own_db = OwnDatabase(config.OWN_DB_PATH, config.UNRECOGNIZED_CROPS_DIR)
    app.state.own_db = own_db
    app.state.pipeline = ScanPipeline(own_db=own_db, vision=vision_from_settings())
    yield


app = FastAPI(title="SommelierAI recognition", lifespan=lifespan)
# For development: lets the web build of the app call the service.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"])


@app.get("/health")
def health():
    return {
        "status": "ok",
        "wines": len(app.state.pipeline.matcher.records),
        "own_wines": len(app.state.own_db.list_wines()),
        "ai_reading": app.state.pipeline.vision is not None,
    }


# A plain "def" runs in a worker thread, so the server stays responsive.
@app.post("/scan", response_model=ScanResponse)
def scan(photo: UploadFile = File(...)):
    data = photo.file.read(config.MAX_UPLOAD_BYTES + 1)
    if len(data) > config.MAX_UPLOAD_BYTES:
        raise HTTPException(413, "The photo is too large.")
    try:
        image = open_photo(data)
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
        raise HTTPException(400, "This file isn't a readable photo.") from error

    with model_lock:
        result = app.state.pipeline.scan(image)
    log.info(
        "Scanned %dx%d: %d bottles, %d recognized, %.1f s",
        result.image_width,
        result.image_height,
        len(result.bottles),
        sum(b.status == "recognized" for b in result.bottles),
        result.processing_seconds,
    )
    return result


# --- Your own database -------------------------------------------------------


class OwnWineIn(BaseModel):
    """A wine you name yourself."""

    name: str = ""
    producer: str = ""
    vintage: int | None = None
    type: WineType | None = None
    sweetness: Sweetness | None = None
    country: str | None = None
    region: str | None = None
    grapes: str | None = None
    description: str = ""
    kosher: bool | None = None


def _save_own_wine(fields: OwnWineIn, from_unrecognized: int | None = None) -> Wine:
    try:
        record = app.state.own_db.add_wine(fields.model_dump(), from_unrecognized)
    except InvalidWine as error:
        raise HTTPException(400, str(error)) from error
    # So that the next scan already knows this wine.
    app.state.pipeline.reload_own_wines()
    return to_wine(Match(record, 1.0, "recognized"), "")


@app.get("/unrecognized")
def list_unrecognized(status: str = "pending"):
    """Bottles that were not recognized and are waiting to be named."""
    return app.state.own_db.list_unrecognized(status)


@app.get("/unrecognized/{unrecognized_id}/crop")
def unrecognized_crop(unrecognized_id: int):
    path = app.state.own_db.crop_path(unrecognized_id)
    if not path:
        raise HTTPException(404, "There is no picture of this bottle.")
    return FileResponse(path, media_type="image/jpeg")


@app.post("/unrecognized/{unrecognized_id}/identify", response_model=Wine)
def identify_unrecognized(unrecognized_id: int, fields: OwnWineIn):
    """Names a bottle that was not recognized. It is then recognized from now on."""
    if not any(row["id"] == unrecognized_id for row in app.state.own_db.list_unrecognized()):
        raise HTTPException(404, "This bottle is not waiting to be named.")
    return _save_own_wine(fields, unrecognized_id)


@app.delete("/unrecognized/{unrecognized_id}")
def dismiss_unrecognized(unrecognized_id: int):
    if not app.state.own_db.dismiss(unrecognized_id):
        raise HTTPException(404, "This bottle is not waiting to be named.")
    return {"status": "dismissed"}


@app.get("/own-wines", response_model=list[Wine])
def list_own_wines():
    return [to_wine(Match(record, 1.0, "recognized"), "") for record in app.state.own_db.list_wines()]


@app.post("/own-wines", response_model=Wine)
def add_own_wine(fields: OwnWineIn):
    return _save_own_wine(fields)
