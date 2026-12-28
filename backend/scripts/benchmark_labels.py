"""Measures label reading on pictures whose wine is known.

    python scripts/benchmark_labels.py <labels folder> [--limit N]

The X-Wines "Slim 1K labels" download holds one picture per wine, named by the
X-Wines wine id (100001.jpeg). Each picture goes through the same OCR and
matching code the server uses, and the answer is compared with the truth.
Nothing here is installed in the app: run it from the backend folder.
"""

from __future__ import annotations

import argparse
import json
import sys
import time
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from PIL import Image  # noqa: E402
from rapidfuzz import fuzz  # noqa: E402

from app import config  # noqa: E402
from app.catalog import load_catalog  # noqa: E402
from app.matching import WineMatcher  # noqa: E402
from app.ocr import LabelReader  # noqa: E402
from app.text import normalize  # noqa: E402


def is_same_wine(record, truth) -> bool:
    if record.id == f"xw-{truth.id}":
        return True
    same_producer = fuzz.token_set_ratio(normalize(record.producer), normalize(truth.producer)) >= 90
    same_name = fuzz.token_set_ratio(normalize(record.name), normalize(truth.name)) >= 85
    return same_producer and same_name


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--show-misses", type=int, default=15)
    parser.add_argument("--cache", type=Path, help="JSON file with the OCR text of each picture; reused if present")
    arguments = parser.parse_args()

    records = load_catalog(config.DATA_DIR)
    truth_by_id = {r.id.removeprefix("xw-"): r for r in records if r.id.startswith("xw-")}
    matcher = WineMatcher(records)
    reader = LabelReader()

    files = sorted(arguments.folder.glob("*.jp*g"))
    if arguments.limit:
        files = files[: arguments.limit]
    sys.stdout.reconfigure(encoding="utf-8")
    cached: dict[str, str] = {}
    if arguments.cache and arguments.cache.exists():
        cached = json.loads(arguments.cache.read_text(encoding="utf-8"))
    todo = [path for path in files if path.stem not in cached]
    started = time.time()
    for start in range(0, len(todo), 100):
        batch = todo[start : start + 100]
        pictures = [Image.open(path).convert("RGB") for path in batch]
        jobs = [(picture, (0.0, 0.0, float(picture.width), float(picture.height))) for picture in pictures]
        for path, text in zip(batch, reader.read_many(jobs)):
            cached[path.stem] = text
        if arguments.cache:
            arguments.cache.write_text(json.dumps(cached, ensure_ascii=False), encoding="utf-8")
        print(f"read {start + len(batch)}/{len(todo)} in {time.time() - started:.0f} s", flush=True)
    images = [(path.stem, None) for path in files]
    texts = [cached[path.stem] for path in files]

    counts: Counter[str] = Counter()
    misses: list[str] = []
    for (wine_id, _), text in zip(images, texts):
        truth = truth_by_id.get(wine_id)
        if truth is None:
            continue
        match = matcher.match(text)
        if match is None:
            counts["not recognized"] += 1
            if len(misses) < arguments.show_misses:
                misses.append(f"  none   | truth: {truth.producer} / {truth.name} | read: {text[:90]!r}")
            continue
        right = is_same_wine(match.record, truth)
        counts[f"{match.status} {'right' if right else 'WRONG'}"] += 1
        if not right and len(misses) < arguments.show_misses:
            misses.append(
                f"  {match.status:9}| truth: {truth.producer} / {truth.name} | got: "
                f"{match.record.producer} / {match.record.name} | read: {text[:70]!r}"
            )
    total = sum(counts.values())
    for key in sorted(counts):
        print(f"{key:26} {counts[key]:5}  {counts[key] / total:6.1%}")
    print("examples:")
    print("\n".join(misses))
    return 0


if __name__ == "__main__":
    sys.exit(main())
