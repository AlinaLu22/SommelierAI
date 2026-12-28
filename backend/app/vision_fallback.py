"""
Optional last resort for a bottle the databases don't know: ask an AI model to
read the label from the picture of that one bottle.

It is OFF by default, because it costs money and sends the picture of the
bottle to Anthropic. To turn it on:

    pip install anthropic
    set VISION_FALLBACK=1        # and sign in: `ant auth login`, or set ANTHROPIC_API_KEY

Rules this module keeps:

* Only bottles that were not recognized are sent, at most `VISION_MAX_PER_SCAN`
  per photo, so one scan has a known maximum cost.
* The answer is only a suggestion. It is shown as "uncertain", marked as an AI
  reading, and never saved into your databases unless you confirm it.
* Nothing is invented: a label that can't be read gives no answer.
"""

import base64
import hashlib
import json
import logging
import re
from dataclasses import dataclass

from . import config
from .sweetness import SWEETNESS

log = logging.getLogger(__name__)

PROMPT = """This is a photo of one wine bottle, cropped from a shelf photo. Read its label.

Reply with one JSON object and nothing else:
{"readable": true or false, "producer": string or null, "name": string or null,
 "vintage": year as a number or null, "type": "red" | "white" | "rose" | "sparkling" | null,
 "sweetness": "dry" | "semi-dry" | "semi-sweet" | "sweet" | null,
 "country": string or null, "region": string or null, "grapes": string or null}

Use only what is printed on the label or what the label's own words state clearly.
If the label is too small, blurred or hidden to read, set "readable" to false and
the rest to null. Do not guess a wine from the bottle's shape or colour."""

WINE_TYPES = {"red", "white", "rose", "sparkling"}


class VisionUnavailable(RuntimeError):
    """The optional AI reading can't run (library or sign-in missing)."""


@dataclass(frozen=True)
class VisionGuess:
    id: str
    producer: str
    name: str
    vintage: int | None
    type: str | None
    sweetness: str
    country: str | None
    region: str | None
    grapes: str | None


def parse_answer(text: str) -> VisionGuess | None:
    """Turns the model's reply into a guess, or `None` if it isn't a usable one."""
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return None
    if not isinstance(data, dict) or data.get("readable") is not True:
        return None

    def clean(key: str) -> str | None:
        value = data.get(key)
        return value.strip() or None if isinstance(value, str) else None

    producer, name = clean("producer"), clean("name")
    if not producer and not name:
        return None
    vintage = data.get("vintage")
    vintage = vintage if isinstance(vintage, int) and 1900 <= vintage <= 2100 else None
    wine_type = clean("type")
    sweetness = clean("sweetness")
    identity = f"{producer}|{name}|{vintage}".lower()
    return VisionGuess(
        id="ai-" + hashlib.sha1(identity.encode("utf-8")).hexdigest()[:12],
        producer=producer or name or "",
        name=name or producer or "",
        vintage=vintage,
        type=wine_type.lower() if wine_type and wine_type.lower() in WINE_TYPES else None,
        sweetness=sweetness.lower() if sweetness and sweetness.lower() in SWEETNESS else "dry",
        country=clean("country"),
        region=clean("region"),
        grapes=clean("grapes"),
    )


class VisionReader:
    """Reads one bottle's label with an AI model. `client` is for tests."""

    def __init__(self, client=None, model: str | None = None):
        self._client = client
        self.model = model or config.VISION_MODEL

    def _get_client(self):
        if self._client is None:
            try:
                import anthropic
            except ImportError as error:
                raise VisionUnavailable("Install the library first: pip install anthropic") from error
            self._client = anthropic.Anthropic()
        return self._client

    def read(self, crop_jpeg: bytes) -> VisionGuess | None:
        client = self._get_client()
        response = client.messages.create(
            model=self.model,
            max_tokens=1500,
            output_config={"effort": "low"},
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": "image/jpeg",
                                "data": base64.standard_b64encode(crop_jpeg).decode("ascii"),
                            },
                        },
                        {"type": "text", "text": PROMPT},
                    ],
                }
            ],
        )
        if response.stop_reason != "end_turn":
            # A refusal or a cut-off answer is not a reading.
            log.info("AI reading gave no answer (%s)", response.stop_reason)
            return None
        text = "".join(block.text for block in response.content if block.type == "text")
        return parse_answer(text)


def vision_from_settings() -> VisionReader | None:
    """The reader if it was switched on, otherwise `None`."""
    if not config.VISION_FALLBACK:
        return None
    return VisionReader()
