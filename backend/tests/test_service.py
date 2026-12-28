"""Fast tests: matching rules and the HTTP API, without the heavy models."""

import io

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app import main
from app.catalog import WineRecord, type_from_grape
from app.detection import central_bottles, merge_boxes, reading_order
from app.matching import WineMatcher
from app.pipeline import ScanPipeline, open_photo
from app.text import find_vintage, is_spirit, tokens


def record(wine_id, producer, name, **extra):
    fields = dict(description="d", description_kind="review", source="test", priority=1)
    return WineRecord(id=wine_id, producer=producer, name=name, **(fields | extra))


WINES = [
    record("1", "Quinta do Crasto", "Reserva Old Vines", vintage=2010),
    record("2", "Quinta do Crasto", "Superior"),
    record("3", "Yarden", "Cabernet Sauvignon", vintage=2019),
    record("4", "Yarden", "Cabernet Sauvignon", vintage=2021),
    record("5", "Perrier-Jouët", "Belle Epoque Brut"),
    record("6", "Trimbach", "Riesling"),
    *[record(f"f{i}", f"Filler{i} House", f"Blend Number{i}") for i in range(300)],
]


@pytest.fixture(scope="module")
def matcher():
    return WineMatcher(WINES)


def test_recognizes_a_clean_label(matcher):
    match = matcher.match("PERRIER JOUET Belle Epoque Brut Champagne")
    assert match.record.id == "5" and match.status == "recognized"


def test_tolerates_ocr_mistakes_and_split_words(matcher):
    assert matcher.match("PERRlER-JOUET BELLE EPOQUF").record.id == "5"
    assert matcher.match("TRIM BACH riesling").record.id == "6"


def test_vintage_picks_the_right_year(matcher):
    assert matcher.match("YARDEN Cabernet Sauvignon 2021").record.id == "4"
    assert matcher.match("YARDEN Cabernet Sauvignon 2019").record.id == "3"


def test_producer_alone_is_only_uncertain(matcher):
    match = matcher.match("CRASTO")
    assert match.status == "uncertain" and match.confidence < 0.72


@pytest.mark.parametrize(
    "text",
    ["", "RESERVA 2010 DOURO", "Cabernet Sauvignon dry red wine", "DELIDELUX", "13,5% vol 750 ml"],
)
def test_does_not_guess(matcher, text):
    assert matcher.match(text) is None


def test_one_short_or_misread_word_is_not_enough():
    matcher = WineMatcher(WINES + [record("o", "Pinot d'Oro", "Pinot Noir"), record("n", "Numantia", "Numantia")])
    assert matcher.match("ORO 2019 RIPASSO") is None
    assert matcher.match("NUMANTLA").status == "uncertain"
    assert matcher.match("NUMANTIA").status == "recognized"


def test_a_place_does_not_outweigh_the_producer():
    matcher = WineMatcher(WINES + [
        record("m1", "Marlborough Estate Reserve", "Pinot Noir", region="Marlborough", country="New Zealand"),
        record("m2", "Matua", "Pinot Noir", region="Marlborough", country="New Zealand"),
    ])
    assert matcher.match("MATUA PINOT NOIR Marlborough NEW ZEALAND").record.id == "m2"
    assert matcher.match("MATUA 1115 TARLBONICE").record.id == "m2"
    # Only a place is no wine at all.
    assert matcher.match("Marlborough New Zealand") is None


def test_words_run_together_by_ocr_are_split():
    matcher = WineMatcher(WINES + [record("c", "Coutada Velha", "Signature Tinto")])
    match = matcher.match("COUTADAVELHA SIGNATURE VINHO TINTO")
    assert match.record.id == "c" and match.status == "recognized"


def test_the_right_producer_but_another_wine_is_only_a_suggestion():
    matcher = WineMatcher(WINES + [
        record("m1", "Esporao", "Touriga Nacional Syrah"),
        record("m2", "Esporao", "Defesa Tinto"),
    ])
    # The producer is clear, but the label shows none of this wine's name.
    match = matcher.match("ESPORAO ALENTEJO PORTUGAL VINHO REGIONAL")
    assert match is None or match.status == "uncertain"
    assert matcher.match("ESPORAO Defesa Tinto ALENTEJO").record.id == "m2"


def test_spirits_are_not_wine():
    assert is_spirit("THE BALVENIE DOUBLEWOOD SINGLE MALT SCOTCH WHISKY 12 YEARS")
    assert is_spirit("REMY MARTIN VSOP COGNAC")
    assert is_spirit("BALVENIE PDOATHEOD") and is_spirit("RÉMY MARTIN V.S.O.P")
    assert not is_spirit("YARDEN CABERNET SAUVIGNON 2021")


def test_text_helpers():
    assert tokens("Château d'Été 2015, 750ml") == ["chateau", "ete", "750ml"]
    assert find_vintage("Est. 1885, harvest 2019") == 2019 or find_vintage("harvest 2019") == 2019
    assert find_vintage("7290000123456") is None
    assert type_from_grape("Sauvignon Blanc") == "white"
    assert type_from_grape("Cabernet Sauvignon") == "red"
    assert type_from_grape("Champagne Blend") == "sparkling"


def test_overlapping_boxes_are_merged_and_ordered():
    boxes = [(0.9, (100, 0, 140, 200)), (0.5, (102, 4, 141, 198)), (0.7, (10, 5, 50, 205)),
             (0.6, (10, 300, 50, 500)), (0.4, (12, 310, 48, 420))]
    kept = [box for _, box in merge_boxes(boxes)]
    assert len(kept) == 3
    assert reading_order(kept) == [(10, 5, 50, 205), (100, 0, 140, 200), (10, 300, 50, 500)]


def test_long_rows_are_cut_to_the_central_bottles():
    # 14 bottles on the upper shelf, 3 on the lower one.
    upper = [(i * 100, 0, i * 100 + 80, 200) for i in range(14)]
    lower = [(i * 100, 300, i * 100 + 80, 500) for i in range(3)]
    kept = central_bottles(upper + lower, 1400, 10)
    assert kept == upper[2:12] + lower


def test_sideways_photo_is_turned_upright():
    image = Image.new("RGB", (40, 20), "white")
    exif = image.getexif()
    exif[0x0112] = 6  # rotate 90 degrees
    buffer = io.BytesIO()
    image.save(buffer, "JPEG", exif=exif)
    assert open_photo(buffer.getvalue()).size == (20, 40)


class FakeDetector:
    def detect(self, image):
        return [(0, 0, 50, 100), (50, 0, 100, 100)]


class FakeReader:
    def __init__(self):
        self.texts = iter(["YARDEN CABERNET SAUVIGNON 2021 KOSHER", "???"])

    def read_all(self, image, boxes):
        return [next(self.texts) for _ in boxes]


@pytest.fixture
def client(monkeypatch, matcher, tmp_path):
    monkeypatch.setattr(main.config, "OWN_DB_PATH", tmp_path / "own.db")
    monkeypatch.setattr(main.config, "UNRECOGNIZED_CROPS_DIR", tmp_path / "crops")
    monkeypatch.setattr(
        main, "ScanPipeline", lambda **own: ScanPipeline(FakeDetector(), FakeReader(), matcher, **own)
    )
    with TestClient(main.app) as test_client:
        yield test_client


def jpeg(width=200, height=100):
    buffer = io.BytesIO()
    Image.new("RGB", (width, height)).save(buffer, "JPEG")
    return buffer.getvalue()


def test_scan_endpoint(client):
    response = client.post("/scan", files={"photo": ("shelf.jpg", jpeg(), "image/jpeg")})
    assert response.status_code == 200
    assert response.json()["skipped_bottles"] == 0
    first, second = response.json()["bottles"]
    assert first["status"] == "recognized" and first["wine"]["vintage"] == 2021
    assert first["wine"]["database_vintage"] == 2021
    assert first["wine"]["is_kosher"] is True
    assert first["bbox"] == {"x": 0.0, "y": 0.0, "width": 0.25, "height": 1.0}
    assert second["status"] == "not_recognized" and second["wine"] is None


def test_rejects_a_file_that_is_not_a_photo(client):
    response = client.post("/scan", files={"photo": ("x.jpg", b"hello", "image/jpeg")})
    assert response.status_code == 400
