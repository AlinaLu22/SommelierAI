"""
The wine database. It merges three sources, in order of trust:

1. data/my_wines.csv   - your own list (e.g. Israeli and kosher wines)
2. data/winemag.csv    - Wine Enthusiast reviews, with written descriptions
3. data/XWines*.csv    - X-Wines, wine facts without descriptions
"""

import ast
import csv
import hashlib
import logging
import re
from dataclasses import dataclass
from pathlib import Path

from .sweetness import SWEETNESS, infer_sweetness
from .text import find_vintage, normalize

log = logging.getLogger(__name__)

WHITE_GRAPES = (
    "white", "chardonnay", "sauvignon blanc", "riesling", "pinot grigio", "pinot gris",
    "viognier", "chenin", "gewurztraminer", "gruner", "albarino", "verdejo", "semillon",
    "moscato", "muscat", "torrontes", "vermentino", "soave", "garganega", "bianco", "blanc",
)
RED_GRAPES = (
    "red", "cabernet", "merlot", "pinot noir", "syrah", "shiraz", "malbec", "tempranillo",
    "sangiovese", "zinfandel", "nebbiolo", "barbera", "grenache", "garnacha", "primitivo",
    "carignan", "petite sirah", "touriga", "carmenere", "pinotage", "gamay", "nero",
    "corvina", "montepulciano", "petit verdot", "mourvedre", "aglianico",
)


@dataclass(frozen=True)
class WineRecord:
    id: str
    name: str
    producer: str
    description: str
    description_kind: str
    source: str
    priority: int
    vintage: int | None = None
    type: str | None = None
    country: str | None = None
    region: str | None = None
    grapes: str | None = None
    critic_points: int | None = None
    is_kosher: bool | None = None
    # "dry", "semi-dry", "semi-sweet" or "sweet"; a guess unless you wrote it yourself.
    sweetness: str = "dry"


def wine_id(*parts: str) -> str:
    """The same wine always gets the same ID, also after a restart."""
    return "db-" + hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:12]


def type_from_grape(variety: str) -> str | None:
    text = normalize(variety)
    if "sparkling" in text or "champagne" in text or "prosecco" in text:
        return "sparkling"
    if "rose" in text.split():
        return "rose"
    # White first: "sauvignon blanc" must not be read as a red "sauvignon".
    if any(grape in text for grape in WHITE_GRAPES):
        return "white"
    if any(grape in text for grape in RED_GRAPES):
        return "red"
    return None


def _read_csv(path: Path):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        yield from csv.DictReader(handle)


def load_own_wines(path: Path) -> list[WineRecord]:
    records = []
    for row in _read_csv(path):
        kosher = (row.get("kosher") or "").strip().lower()
        written = (row.get("sweetness") or "").strip().lower()
        records.append(
            WineRecord(
                id=wine_id("own", row["name"], row["producer"], row.get("vintage") or ""),
                name=row["name"].strip(),
                producer=row["producer"].strip(),
                vintage=int(row["vintage"]) if (row.get("vintage") or "").isdigit() else None,
                type=(row.get("type") or "").strip().lower() or None,
                country=row.get("country") or None,
                region=row.get("region") or None,
                grapes=row.get("grapes") or None,
                description=row.get("description") or "",
                description_kind="review",
                is_kosher={"yes": True, "no": False}.get(kosher),
                sweetness=written
                if written in SWEETNESS
                else infer_sweetness(row.get("grapes") or "", row["name"], row.get("description") or ""),
                source="My wine list",
                priority=3,
            )
        )
    return records


def load_winemag(path: Path) -> list[WineRecord]:
    records: dict[str, WineRecord] = {}
    for row in _read_csv(path):
        title, winery = row.get("title", ""), row.get("winery", "")
        if not title or not winery or title in records:
            continue
        # "Nicosia 2013 Vulka Bianco  (Etna)" -> name "Vulka Bianco"
        vintage = find_vintage(title)
        name = re.sub(r"\([^)]*\)\s*$", "", title)
        name = name.replace(winery, "", 1).replace(str(vintage or ""), "", 1)
        name = " ".join(name.split()) or row.get("variety", "")
        points = row.get("points", "")
        records[title] = WineRecord(
            id=wine_id("winemag", title),
            name=name,
            producer=winery,
            vintage=vintage,
            type=type_from_grape(f"{row.get('variety', '')} {name}"),
            country=row.get("country") or None,
            region=row.get("region_1") or row.get("province") or None,
            grapes=row.get("variety") or None,
            description=row.get("description", ""),
            description_kind="review",
            critic_points=int(points) if points.isdigit() else None,
            sweetness=infer_sweetness(row.get("variety", ""), name, row.get("description", "")),
            source="Wine Enthusiast reviews",
            priority=2,
        )
    return list(records.values())


def _as_list(value: str) -> list[str]:
    try:
        parsed = ast.literal_eval(value)
        return [str(item) for item in parsed] if isinstance(parsed, list) else []
    except (ValueError, SyntaxError):
        return []


def load_xwines(path: Path) -> list[WineRecord]:
    records = []
    types = {"red": "red", "white": "white", "rose": "rose", "sparkling": "sparkling"}
    for row in _read_csv(path):
        is_dessert = normalize(row.get("Type", "")).startswith("dessert")
        grapes = ", ".join(_as_list(row.get("Grapes", "")))
        food = ", ".join(_as_list(row.get("Harmonize", ""))).lower()
        place = ", ".join(p for p in (row.get("RegionName"), row.get("Country")) if p)
        parts = [f"{row.get('Body', '')} {row.get('Type', '').lower()} wine".strip().capitalize()]
        parts.append(f"by {row.get('WineryName', '')}" + (f" from {place}" if place else ""))
        description = " ".join(parts) + "."
        if grapes:
            description += f" Grapes: {grapes}."
        if row.get("Acidity"):
            description += f" Acidity: {row['Acidity'].lower()}."
        if row.get("ABV"):
            description += f" Alcohol: {row['ABV']}%."
        if food:
            description += f" Goes well with: {food}."
        records.append(
            WineRecord(
                id=f"xw-{row['WineID']}",
                name=row.get("WineName", ""),
                producer=row.get("WineryName", ""),
                type=types.get(normalize(row.get("Type", "")))
                or (type_from_grape(grapes) if is_dessert else None),
                country=row.get("Country") or None,
                region=row.get("RegionName") or None,
                grapes=grapes or None,
                description=description,
                description_kind="facts",
                sweetness=infer_sweetness(grapes, row.get("WineName", ""), "", dessert=is_dessert),
                source="X-Wines",
                priority=1,
            )
        )
    return records


def load_catalog(data_dir: Path) -> list[WineRecord]:
    """Loads whatever sources are present in the data folder."""
    records: list[WineRecord] = []
    own = data_dir / "my_wines.csv"
    if own.exists():
        records += load_own_wines(own)
    if (data_dir / "winemag.csv").exists():
        records += load_winemag(data_dir / "winemag.csv")
    for path in sorted(data_dir.glob("[Xx][Ww]ines*.csv")):
        if "rating" not in path.name.lower():
            records += load_xwines(path)
    log.info("Loaded %d wines from %s", len(records), data_dir)
    return records
