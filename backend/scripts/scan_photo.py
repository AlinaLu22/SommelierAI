"""
Runs recognition on photos without the app and draws the result.

    python scripts/scan_photo.py samples/shelf.jpg

Green box: recognized. Orange: uncertain. Red: not recognized.
"""

import sys
from pathlib import Path

from PIL import ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.pipeline import ScanPipeline, open_photo  # noqa: E402

COLORS = {"recognized": "#1e7f45", "uncertain": "#e08a00", "not_recognized": "#c0392b"}


def main(paths: list[str]):
    pipeline = ScanPipeline()
    for path in map(Path, paths):
        image = open_photo(path.read_bytes())
        result = pipeline.scan(image)
        draw = ImageDraw.Draw(image)
        counts = {status: 0 for status in COLORS}
        print(f"\n{path.name}: {len(result.bottles)} bottles in {result.processing_seconds} s")
        for bottle in result.bottles:
            counts[bottle.status] += 1
            box = bottle.bbox
            left, top = box.x * image.width, box.y * image.height
            right, bottom = left + box.width * image.width, top + box.height * image.height
            draw.rectangle((left, top, right, bottom), outline=COLORS[bottle.status], width=4)
            draw.text((left + 4, top + 4), str(bottle.index), fill=COLORS[bottle.status])
            if bottle.wine:
                print(
                    f"  #{bottle.index:<3} {bottle.status:<10} {bottle.confidence:.2f}  "
                    f"{bottle.wine.producer} | {bottle.wine.name}  <- {bottle.label_text[:70]!r}"
                )
        print("  " + ", ".join(f"{status}: {count}" for status, count in counts.items()))
        output = path.with_name(path.stem + "_result.jpg")
        image.save(output, quality=85)
        path.with_name(path.stem + "_result.json").write_text(
            result.model_dump_json(indent=2), encoding="utf-8"
        )
        print(f"  saved {output.name}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
