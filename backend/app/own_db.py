"""
Your own wine database, kept in a small SQLite file next to the other data.

Two tables:

* `unrecognized`: every bottle the service could not name, with its label text
  and a picture of the bottle, so that you can name it later. The same label is
  stored once, however often it is scanned.
* `own_wines`: wines you named yourself. They are matched before the ready-made
  databases, so a bottle you named once is recognized next time.

SQLite is part of Python, so this needs no extra library.
"""

import hashlib
import re
import sqlite3
import uuid
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from .catalog import WineRecord
from .sweetness import SWEETNESS, infer_sweetness
from .text import normalize

SCHEMA = """
CREATE TABLE IF NOT EXISTS unrecognized (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label_key TEXT NOT NULL UNIQUE,
    label_text TEXT NOT NULL,
    crop_file TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    seen_count INTEGER NOT NULL DEFAULT 1,
    first_seen TEXT NOT NULL,
    last_seen TEXT NOT NULL,
    own_wine_id TEXT
);
CREATE TABLE IF NOT EXISTS own_wines (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    producer TEXT NOT NULL,
    vintage INTEGER,
    type TEXT,
    sweetness TEXT NOT NULL,
    country TEXT,
    region TEXT,
    grapes TEXT,
    kosher INTEGER,
    description TEXT NOT NULL,
    label_text TEXT,
    created_at TEXT NOT NULL,
    from_unrecognized INTEGER
);
"""

WINE_TYPES = ("red", "white", "rose", "sparkling")
# A label that has fewer letters than this says too little to tell two bottles apart.
MIN_LABEL_LETTERS = 6


class InvalidWine(ValueError):
    """The wine to save is missing something or has a value we don't know."""


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def label_key(label_text: str, crop: bytes | None) -> str:
    """The same label gives the same key. Unreadable labels fall back to the picture."""
    plain = normalize(label_text)
    if len(re.sub(r"[^a-z\u0590-\u05ff]", "", plain)) >= MIN_LABEL_LETTERS:
        return "text:" + " ".join(sorted(set(plain.split())))
    return "crop:" + hashlib.sha1(crop or b"").hexdigest()


class OwnDatabase:
    def __init__(self, path: Path, crops_dir: Path):
        self.path = Path(path)
        self.crops_dir = Path(crops_dir)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.crops_dir.mkdir(parents=True, exist_ok=True)
        with self._connect() as db:
            db.executescript(SCHEMA)

    @contextmanager
    def _connect(self) -> Iterator[sqlite3.Connection]:
        db = sqlite3.connect(self.path)
        db.row_factory = sqlite3.Row
        try:
            yield db
        finally:
            db.close()

    # -- unrecognized bottles ------------------------------------------------

    def record_unrecognized(self, label_text: str, crop_jpeg: bytes | None) -> int | None:
        """Stores a bottle that was not recognized. Returns its ID.

        Returns `None` for a bottle you dismissed: it is not asked about again.
        A bottle you already named but that was not recognized again (the name
        you gave doesn't match its label) is put back in the waiting list.
        """
        key = label_key(label_text, crop_jpeg)
        now = _now()
        with self._connect() as db:
            row = db.execute("SELECT id, crop_file, status FROM unrecognized WHERE label_key = ?", (key,)).fetchone()
            if row and row["status"] == "dismissed":
                return None
            if row:
                db.execute(
                    "UPDATE unrecognized SET seen_count = seen_count + 1, last_seen = ?, status = 'pending' WHERE id = ?",
                    (now, row["id"]),
                )
                if crop_jpeg and not (row["crop_file"] and (self.crops_dir / row["crop_file"]).exists()):
                    self._save_crop(db, row["id"], crop_jpeg)
                db.commit()
                return int(row["id"])
            cursor = db.execute(
                "INSERT INTO unrecognized (label_key, label_text, first_seen, last_seen) VALUES (?, ?, ?, ?)",
                (key, label_text.strip(), now, now),
            )
            new_id = int(cursor.lastrowid)
            if crop_jpeg:
                self._save_crop(db, new_id, crop_jpeg)
            db.commit()
            return new_id

    def _save_crop(self, db: sqlite3.Connection, unrecognized_id: int, jpeg: bytes) -> None:
        name = f"{unrecognized_id}.jpg"
        (self.crops_dir / name).write_bytes(jpeg)
        db.execute("UPDATE unrecognized SET crop_file = ? WHERE id = ?", (name, unrecognized_id))

    def list_unrecognized(self, status: str = "pending", limit: int = 200) -> list[dict]:
        with self._connect() as db:
            rows = db.execute(
                "SELECT id, label_text, crop_file, status, seen_count, first_seen, last_seen, own_wine_id "
                "FROM unrecognized WHERE status = ? ORDER BY last_seen DESC LIMIT ?",
                (status, limit),
            ).fetchall()
        return [dict(row) for row in rows]

    def crop_path(self, unrecognized_id: int) -> Path | None:
        with self._connect() as db:
            row = db.execute("SELECT crop_file FROM unrecognized WHERE id = ?", (unrecognized_id,)).fetchone()
        if not row or not row["crop_file"]:
            return None
        path = self.crops_dir / row["crop_file"]
        return path if path.exists() else None

    def dismiss(self, unrecognized_id: int) -> bool:
        with self._connect() as db:
            cursor = db.execute(
                "UPDATE unrecognized SET status = 'dismissed' WHERE id = ? AND status = 'pending'",
                (unrecognized_id,),
            )
            db.commit()
            return cursor.rowcount > 0

    # -- own wines -----------------------------------------------------------

    def add_wine(self, fields: dict, from_unrecognized: int | None = None) -> WineRecord:
        """Saves a wine you named. Raises `InvalidWine` for a missing or unknown value."""
        name = str(fields.get("name") or "").strip()
        producer = str(fields.get("producer") or "").strip()
        if not name and not producer:
            raise InvalidWine("Give the wine a name or a producer.")
        wine_type = (fields.get("type") or "").strip().lower() or None
        if wine_type is not None and wine_type not in WINE_TYPES:
            raise InvalidWine(f"Type must be one of {', '.join(WINE_TYPES)}.")
        vintage = fields.get("vintage")
        if vintage in ("", None):
            vintage = None
        else:
            try:
                vintage = int(vintage)
            except (TypeError, ValueError) as error:
                raise InvalidWine("The vintage must be a year.") from error
            if not 1900 <= vintage <= datetime.now().year + 1:
                raise InvalidWine("The vintage must be a real year.")
        written = (fields.get("sweetness") or "").strip().lower()
        if written and written not in SWEETNESS:
            raise InvalidWine(f"Sweetness must be one of {', '.join(SWEETNESS)}.")
        description = str(fields.get("description") or "").strip()
        sweetness = written or infer_sweetness(fields.get("grapes") or "", name, description)
        kosher = fields.get("kosher")
        wine_id = "own-" + uuid.uuid4().hex[:12]
        label_text = ""
        with self._connect() as db:
            if from_unrecognized is not None:
                row = db.execute("SELECT label_text FROM unrecognized WHERE id = ?", (from_unrecognized,)).fetchone()
                label_text = row["label_text"] if row else ""
            db.execute(
                "INSERT INTO own_wines (id, name, producer, vintage, type, sweetness, country, region, grapes,"
                " kosher, description, label_text, created_at, from_unrecognized)"
                " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    wine_id, name or producer, producer or name, vintage, wine_type, sweetness,
                    fields.get("country") or None, fields.get("region") or None, fields.get("grapes") or None,
                    None if kosher is None else int(bool(kosher)), description, label_text, _now(),
                    from_unrecognized,
                ),
            )
            if from_unrecognized is not None:
                db.execute(
                    "UPDATE unrecognized SET status = 'identified', own_wine_id = ? WHERE id = ?",
                    (wine_id, from_unrecognized),
                )
            db.commit()
        return self.get_wine(wine_id)  # type: ignore[return-value]

    def get_wine(self, wine_id: str) -> WineRecord | None:
        with self._connect() as db:
            row = db.execute("SELECT * FROM own_wines WHERE id = ?", (wine_id,)).fetchone()
        return self._record(row) if row else None

    def list_wines(self) -> list[WineRecord]:
        with self._connect() as db:
            rows = db.execute("SELECT * FROM own_wines ORDER BY created_at").fetchall()
        return [self._record(row) for row in rows]

    @staticmethod
    def _record(row: sqlite3.Row) -> WineRecord:
        type_ = row["type"]
        description = row["description"] or _facts(row)
        return WineRecord(
            id=row["id"],
            name=row["name"],
            producer=row["producer"],
            vintage=row["vintage"],
            type=type_,
            country=row["country"],
            region=row["region"],
            grapes=row["grapes"],
            description=description,
            description_kind="review" if row["description"] else "facts",
            is_kosher=None if row["kosher"] is None else bool(row["kosher"]),
            sweetness=row["sweetness"],
            source="My own wines",
            priority=4,
        )


def _facts(row: sqlite3.Row) -> str:
    """A description for a wine that was saved without one."""
    sweetness = {"dry": "dry", "semi-dry": "semi-dry", "semi-sweet": "semi-sweet", "sweet": "sweet"}[row["sweetness"]]
    kind = f"{sweetness} {row['type']} wine" if row["type"] else f"{sweetness} wine"
    place = ", ".join(p for p in (row["region"], row["country"]) if p)
    text = f"{kind.capitalize()} by {row['producer']}" + (f" from {place}" if place else "") + "."
    if row["grapes"]:
        text += f" Grapes: {row['grapes']}."
    return text
