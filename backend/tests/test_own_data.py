"""Your own wine database, the optional AI reading, sweetness and the recipe database."""

import io
import json
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app import main
from app.catalog import WineRecord
from app.matching import WineMatcher
from app.own_db import InvalidWine, OwnDatabase
from app.pipeline import ScanPipeline
from app.sweetness import infer_sweetness
from app.vision_fallback import VisionReader, VisionUnavailable, parse_answer


def record(wine_id, producer, name, **extra):
    fields = dict(description="d", description_kind="review", source="test", priority=1)
    return WineRecord(id=wine_id, producer=producer, name=name, **(fields | extra))


CATALOG = [
    record("1", "Yarden", "Cabernet Sauvignon", vintage=2019),
    record("v", "Faustino", "V Rosado"),
    *[record(f"f{i}", f"Filler{i} House", f"Blend Number{i}") for i in range(300)],
]


class OneBottleDetector:
    def detect(self, image):
        return [(0, 0, 80, 200)]


class TextReader:
    """Reads whatever text was set last."""

    def __init__(self):
        self.text = "???"

    def read_all(self, image, boxes):
        return [self.text for _ in boxes]


def jpeg(width=2000, height=1600):
    buffer = io.BytesIO()
    Image.new("RGB", (width, height), "white").save(buffer, "JPEG")
    return buffer.getvalue()


@pytest.fixture
def reader():
    return TextReader()


@pytest.fixture
def client(monkeypatch, tmp_path, reader):
    monkeypatch.setattr(main.config, "OWN_DB_PATH", tmp_path / "own.db")
    monkeypatch.setattr(main.config, "UNRECOGNIZED_CROPS_DIR", tmp_path / "crops")
    monkeypatch.setattr(
        main,
        "ScanPipeline",
        lambda **own: ScanPipeline(OneBottleDetector(), reader, WineMatcher(CATALOG), **own),
    )
    with TestClient(main.app) as test_client:
        yield test_client


def scan(client, size=(2000, 1600)):
    response = client.post("/scan", files={"photo": ("shelf.jpg", jpeg(*size), "image/jpeg")})
    assert response.status_code == 200
    return response.json()


# --- unrecognized bottles and your own wines ---------------------------------


def test_an_unrecognized_bottle_is_stored_once_with_its_picture(client, reader):
    reader.text = "BRAVDO CABERNET SAUVIGNON 2019"
    first = scan(client)["bottles"][0]
    again = scan(client)["bottles"][0]
    assert first["status"] == "not_recognized" and first["wine"] is None
    assert first["unrecognized_id"] == again["unrecognized_id"]

    waiting = client.get("/unrecognized").json()
    assert len(waiting) == 1 and waiting[0]["seen_count"] == 2
    picture = client.get(f"/unrecognized/{first['unrecognized_id']}/crop")
    assert picture.status_code == 200 and picture.headers["content-type"] == "image/jpeg"


def test_a_named_bottle_is_recognized_from_the_next_scan_on(client, reader):
    reader.text = "BRAVDO CABERNET SAUVIGNON 2019"
    bottle_id = scan(client)["bottles"][0]["unrecognized_id"]

    named = client.post(
        f"/unrecognized/{bottle_id}/identify",
        json={"name": "Cabernet Sauvignon", "producer": "Bravdo", "vintage": 2019, "type": "red", "sweetness": "dry"},
    )
    assert named.status_code == 200
    assert named.json()["source"] == "My own wines" and named.json()["sweetness"] == "dry"
    assert client.get("/unrecognized").json() == []

    bottle = scan(client)["bottles"][0]
    assert bottle["status"] == "recognized" and bottle["wine"]["producer"] == "Bravdo"
    assert bottle["unrecognized_id"] is None


def test_your_own_wine_beats_the_ready_made_databases(client, reader):
    client.post("/own-wines", json={"name": "Cabernet Sauvignon", "producer": "Yarden", "description": "Mine."})
    reader.text = "YARDEN CABERNET SAUVIGNON"
    wine = scan(client)["bottles"][0]["wine"]
    assert wine["source"] == "My own wines" and wine["description"] == "Mine."


def test_a_bottle_can_be_dismissed_and_only_once(client, reader):
    reader.text = "SOME UNKNOWN WINERY RESERVE"
    bottle_id = scan(client)["bottles"][0]["unrecognized_id"]
    assert client.delete(f"/unrecognized/{bottle_id}").status_code == 200
    assert client.delete(f"/unrecognized/{bottle_id}").status_code == 404
    assert client.post(f"/unrecognized/{bottle_id}/identify", json={"name": "x"}).status_code == 404
    # A dismissed bottle is not offered again.
    assert scan(client)["bottles"][0]["unrecognized_id"] is None


def test_a_wrongly_named_bottle_comes_back_to_the_waiting_list(client, reader):
    reader.text = "GATO NEGRO CABERNET SAUVIGNON 2010"
    bottle_id = scan(client)["bottles"][0]["unrecognized_id"]
    # The name given doesn't match what is printed on the label.
    client.post(f"/unrecognized/{bottle_id}/identify", json={"name": "Merlot", "producer": "Somebody Else"})
    again = scan(client)["bottles"][0]
    assert again["status"] == "not_recognized" and again["unrecognized_id"] == bottle_id
    assert client.post(f"/unrecognized/{bottle_id}/identify", json={"name": "Gato Negro", "producer": "Gato Negro"}).status_code == 200


@pytest.mark.parametrize(
    "fields",
    [{}, {"name": "x", "vintage": 1500}, {"name": "x", "type": "green"}, {"name": "x", "sweetness": "sticky"}],
)
def test_a_wine_without_a_name_or_with_a_wrong_value_is_refused(client, fields):
    assert client.post("/own-wines", json=fields).status_code in (400, 422)


def test_the_database_keeps_wines_after_a_restart(tmp_path):
    db = OwnDatabase(tmp_path / "x.db", tmp_path / "crops")
    db.add_wine({"name": "Merlot", "producer": "Dalton", "type": "red"})
    reopened = OwnDatabase(tmp_path / "x.db", tmp_path / "crops")
    assert [wine.producer for wine in reopened.list_wines()] == ["Dalton"]
    with pytest.raises(InvalidWine):
        reopened.add_wine({"producer": ""})


def test_a_small_photo_gets_a_warning(client, reader):
    assert scan(client, (1280, 960))["warnings"]
    assert scan(client, (2400, 1800))["warnings"] == []


# --- numerals ------------------------------------------------------------------


def test_another_numeral_on_the_label_is_another_wine():
    matcher = WineMatcher(CATALOG)
    assert matcher.match("FAUSTINO V ROSADO").record.id == "v"
    other = matcher.match("FAUSTINO VII ROSADO")
    assert other is None or other.status != "recognized"


# --- sweetness -----------------------------------------------------------------


@pytest.mark.parametrize(
    "texts, expected",
    [
        (("Riesling", "", "Off-dry with peach"), "semi-dry"),
        (("", "", "medium-sweet finish"), "semi-sweet"),
        (("Moscato", "", ""), "semi-sweet"),
        (("Tokaji", "", "honeyed, very sweet"), "sweet"),
        (("Merlot", "", "Dry and tannic, not sweet"), "dry"),
        (("Pinot Noir", "", "brown sugar and sweet cherry"), "dry"),
        (("", "", ""), "dry"),
    ],
)
def test_sweetness_is_read_from_the_description(texts, expected):
    assert infer_sweetness(*texts) == expected


def test_a_dessert_wine_is_sweet():
    assert infer_sweetness("Merlot", dessert=True) == "sweet"


# --- the optional AI reading ----------------------------------------------------

READABLE = '{"readable": true, "producer": "Bravdo", "name": "Cabernet", "vintage": 2019, "type": "red", "sweetness": "dry", "country": "Israel"}'


def test_the_ai_answer_is_checked():
    guess = parse_answer("Here you go: " + READABLE)
    assert guess and guess.producer == "Bravdo" and guess.vintage == 2019 and guess.id.startswith("ai-")
    assert parse_answer('{"readable": false}') is None
    assert parse_answer('{"readable": true, "producer": null, "name": null}') is None
    assert parse_answer("I can't read it") is None
    odd = parse_answer('{"readable": true, "name": "X", "vintage": 3000, "type": "orange", "sweetness": "sticky"}')
    assert odd.vintage is None and odd.type is None and odd.sweetness == "dry"


class FakeClaude:
    def __init__(self, text=READABLE, stop_reason="end_turn", fail=False):
        self.calls = 0
        self.messages = self
        self._text, self._stop, self._fail = text, stop_reason, fail

    def create(self, **request):
        self.calls += 1
        if self._fail:
            raise RuntimeError("network down")
        assert request["messages"][0]["content"][0]["type"] == "image"
        return SimpleNamespace(stop_reason=self._stop, content=[SimpleNamespace(type="text", text=self._text)])


def pipeline_with(tmp_path, reader, vision):
    db = OwnDatabase(tmp_path / "o.db", tmp_path / "c")
    return ScanPipeline(OneBottleDetector(), reader, WineMatcher(CATALOG), own_db=db, vision=vision)


def photo():
    return Image.new("RGB", (2000, 1600), "white")


def test_the_ai_suggests_a_wine_but_marks_it_unchecked(tmp_path, reader):
    fake = FakeClaude()
    result = pipeline_with(tmp_path, reader, VisionReader(client=fake)).scan(photo())
    bottle = result.bottles[0]
    assert fake.calls == 1
    assert bottle.status == "uncertain" and bottle.confidence <= 0.6
    assert bottle.wine.producer == "Bravdo" and "not checked" in bottle.wine.source
    # Still waiting to be named by you, and nothing was added to your wines.
    assert bottle.unrecognized_id is not None


def test_the_ai_is_not_asked_about_recognized_bottles(tmp_path, reader):
    reader.text = "YARDEN CABERNET SAUVIGNON 2019"
    fake = FakeClaude()
    result = pipeline_with(tmp_path, reader, VisionReader(client=fake)).scan(photo())
    assert fake.calls == 0 and result.bottles[0].status == "recognized"


@pytest.mark.parametrize("fake", [FakeClaude(fail=True), FakeClaude(stop_reason="refusal"), FakeClaude(text="no")])
def test_a_failed_ai_reading_never_fails_the_scan(tmp_path, reader, fake):
    result = pipeline_with(tmp_path, reader, VisionReader(client=fake)).scan(photo())
    assert result.bottles[0].status == "not_recognized"


def test_the_ai_budget_per_photo_is_respected(tmp_path, reader, monkeypatch):
    monkeypatch.setattr("app.pipeline.config.VISION_MAX_PER_SCAN", 2)

    class Five:
        def detect(self, image):
            return [(i * 100, 0, i * 100 + 80, 200) for i in range(5)]

    fake = FakeClaude()
    pipeline = pipeline_with(tmp_path, reader, VisionReader(client=fake))
    pipeline.detector = Five()
    pipeline.scan(photo())
    assert fake.calls == 2


def test_a_missing_library_switches_the_ai_off_quietly(tmp_path, reader):
    class Missing(VisionReader):
        def _get_client(self):
            raise VisionUnavailable("not installed")

    pipeline = pipeline_with(tmp_path, reader, Missing())
    assert pipeline.scan(photo()).bottles[0].status == "not_recognized"
    assert pipeline.vision is None


def test_the_ai_is_off_unless_switched_on(monkeypatch):
    from app import vision_fallback

    monkeypatch.setattr(vision_fallback.config, "VISION_FALLBACK", False)
    assert vision_fallback.vision_from_settings() is None


# --- the recipe database ---------------------------------------------------------

DATABASE = Path(__file__).resolve().parents[2] / "src" / "data" / "recipeDatabase.json"
GROUPS = [f"{c}-{s}" for c in ("white", "red", "rose") for s in ("dry", "semi-dry", "semi-sweet", "sweet")]


@pytest.fixture(scope="module")
def recipes():
    return json.loads(DATABASE.read_text(encoding="utf-8"))


def test_the_recipe_database_has_the_agreed_size_and_groups(recipes):
    assert 500 <= len(recipes["dishes"]) + len(recipes["cocktails"]) <= 1000
    assert list(recipes["groups"]) == GROUPS
    for group, ids in recipes["groups"].items():
        assert len(ids["dishes"]) >= 40, group
        assert len(ids["cocktails"]) >= 15, group


def test_every_group_entry_points_to_a_recipe_that_belongs_there(recipes):
    for group, ids in recipes["groups"].items():
        for dish_id in ids["dishes"]:
            assert group in recipes["dishes"][dish_id]["fits"]
            assert recipes["dishes"][dish_id]["fits"][group] in recipes["reasons"]
        for cocktail_id in ids["cocktails"]:
            assert group in recipes["cocktails"][cocktail_id]["fits"]


def test_the_recipes_can_be_shown(recipes):
    for dish in recipes["dishes"].values():
        assert dish["title"] and len(dish["ingredients"]) >= 3 and len(dish["steps"]) >= 2
        assert dish["kashrut"] in ("meat", "dairy", "parve")
        assert dish["category"] in ("meat", "fish", "cheese", "vegetarian", "dessert", "other")
        names = [i["name"].lower() for i in dish["ingredients"]]
        assert len(names) == len(set(names))
    for cocktail in recipes["cocktails"].values():
        assert cocktail["wineType"] in ("white", "red") and cocktail["steps"]
        assert cocktail["fits"][0].startswith(cocktail["wineType"])


def test_the_dishes_follow_the_dietary_rules(recipes):
    forbidden = ("pork", "bacon", "prawn", "shrimp", "crab", "lobster", "mussel", "oyster", "squid", "sausage")
    for dish in recipes["dishes"].values():
        text = (dish["title"] + " " + " ".join(i["name"] for i in dish["ingredients"])).lower()
        assert not any(word in text for word in forbidden), dish["title"]


def test_nothing_in_the_database_is_made_for_sparkling_wine(recipes):
    for cocktail in recipes["cocktails"].values():
        text = " ".join(i["name"].lower() for i in cocktail["ingredients"])
        assert not any(word in text for word in ("champagne", "prosecco", "sparkling", "cava"))


def test_rose_has_its_own_groups_without_red_meat(recipes):
    for group in ("rose-dry", "rose-semi-dry", "rose-semi-sweet", "rose-sweet"):
        for dish_id in recipes["groups"][group]["dishes"]:
            title = recipes["dishes"][dish_id]["title"].lower()
            assert not any(word in title for word in ("beef", "lamb", "goat", "steak")), title
        for cocktail_id in recipes["groups"][group]["cocktails"]:
            names = " ".join(i["name"].lower() for i in recipes["cocktails"][cocktail_id]["ingredients"])
            assert not any(word in names for word in ("whiskey", "bourbon", "coffee", "cream", "advocaat")), names


def test_every_group_has_its_own_cocktail_note(recipes):
    assert set(recipes["cocktailNotes"]) == set(GROUPS)
