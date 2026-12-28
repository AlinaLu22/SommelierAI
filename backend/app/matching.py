"""
Finds the wine whose producer and name best explain the text on a label.

OCR text is noisy and incomplete, so words are compared approximately and rare
words count for more. It is better to say "not recognized" than to name the
wrong wine.
"""

import math
import re
from collections import defaultdict
from dataclasses import dataclass

from rapidfuzz import fuzz, process

from .catalog import WineRecord
from .text import GENERIC_WORDS, find_vintage, normalize, tokens

# How alike two words must be (0-100). Short words have to match exactly.
WORD_SIMILARITY = 82
MIN_FUZZY_LENGTH = 5
RECOGNIZED = 0.72
UNCERTAIN = 0.55
# Words found in more wines than this can't point at a wine by themselves.
MAX_WINES_PER_KEY_WORD = 600
# A producer read as one word only counts if the word is at least this long.
MIN_SINGLE_WORD = 5
# "Faustino V" and "Faustino VII" are different wines. On a label, only the
# longer numerals count: a lone "V" or "I" is as likely a misread letter.
LABEL_NUMERAL = re.compile(r"\b(ii|iii|iv|vi|vii|viii|ix|xi|xii)\b")
RECORD_NUMERAL = re.compile(r"\b(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\b")
# What a wine's score is multiplied by when the label shows another numeral.
NUMERAL_MISMATCH = 0.6
# To be "recognized" the label must show most of the producer and most of the
# name. Measured on 1000 labels with known answers, this cut confident mistakes
# (right producer, wrong wine of its range) from 12.8% to 8.0%. The wines it
# moves to "uncertain" are shown as suggestions the user can confirm.
MIN_PRODUCER_SEEN = 0.5
MIN_NAME_SEEN = 0.5
# Words run together by OCR ("COUTADAVELHA") are split only if long enough.
MIN_JOINED_LENGTH = 8
MIN_PART_LENGTH = 3


@dataclass(frozen=True)
class Match:
    record: WineRecord
    confidence: float
    status: str  # "recognized" or "uncertain"


class WineMatcher:
    def __init__(self, records: list[WineRecord]):
        self.records = records
        self._producer = [set(tokens(r.producer)) for r in records]
        self._name = [set(tokens(r.name)) for r in records]
        index: dict[str, list[int]] = defaultdict(list)
        for position in range(len(records)):
            for word in self._producer[position] | self._name[position]:
                index[word].append(position)
        # Places ("marlborough", "italy") name regions as often as producers.
        self._places = {
            word
            for record in records
            for word in tokens(f"{record.region or ''} {record.country or ''}")
        }
        self._numerals = [set(RECORD_NUMERAL.findall(normalize(r.name))) for r in records]
        self._index = dict(index)
        self._vocabulary = list(self._index)
        total = max(len(records), 2)
        self._weight = {
            word: math.log(total / len(wines)) + 0.5 for word, wines in self._index.items()
        }
        # Only distinctive words may introduce a candidate.
        self._key_words = {
            word
            for word, wines in self._index.items()
            if word not in GENERIC_WORDS and len(word) > 2 and len(wines) <= MAX_WINES_PER_KEY_WORD
        }

    def _read_words(self, text: str) -> dict[str, float]:
        """Database words present on the label, with how well each matched (0-1)."""
        words = tokens(text)
        # OCR often splits a word in two, so also try neighbours joined together.
        joined = [a + b for a, b in zip(words, words[1:])]
        found: dict[str, float] = {}
        for word in words + joined:
            if word in self._index:
                found[word] = 1.0
                continue
            if len(word) < MIN_FUZZY_LENGTH or word in GENERIC_WORDS:
                continue
            parts = self._split_joined(word)
            if parts:
                for part in parts:
                    found[part] = max(found.get(part, 0.0), 0.95)
                continue
            best = process.extractOne(
                word, self._vocabulary, scorer=fuzz.ratio, score_cutoff=WORD_SIMILARITY
            )
            if best:
                found[best[0]] = max(found.get(best[0], 0.0), best[1] / 100)
        return found

    def _split_joined(self, word: str) -> tuple[str, str] | None:
        """"coutadavelha" -> ("coutada", "velha") if both are words of the
        database and at least one of them can point at a wine."""
        if len(word) < MIN_JOINED_LENGTH:
            return None
        for cut in range(MIN_PART_LENGTH, len(word) - MIN_PART_LENGTH + 1):
            left, right = word[:cut], word[cut:]
            if left in self._index and right in self._index and (
                left in self._key_words or right in self._key_words
            ):
                return left, right
        return None

    def _seen(self, position: int, found: dict[str, float]) -> tuple[float, float]:
        """How much of the producer and of the name is on the label (0-1)."""
        producer = self._producer[position]
        name = self._name[position] - producer
        producer_seen = self._coverage((producer & self._key_words) or producer, found)
        name_seen = self._coverage(name, found) if name else 1.0
        return producer_seen, name_seen

    def _coverage(self, expected: set[str], found: dict[str, float]) -> float:
        total = sum(self._weight[w] for w in expected)
        return sum(self._weight[w] * found.get(w, 0.0) for w in expected) / total if total else 0.0

    def _score(self, position: int, found: dict[str, float]) -> float:
        producer, name = self._producer[position], self._name[position]
        producer_keys = producer & self._key_words
        # Brackets matter: `-` binds tighter than `&`, and copying the whole
        # vocabulary for every candidate made big catalogs very slow.
        name_keys = (name - producer) & self._key_words
        producer_hit = any(w in found for w in producer_keys)
        # Without the producer, two distinctive words of the name are needed.
        if not producer_hit and sum(w in found for w in name_keys) < 2:
            return 0.0

        producer_score = self._coverage(producer_keys or producer, found)
        name_score = self._coverage(name - producer, found) if name - producer else producer_score
        if producer_hit:
            score = 0.7 * producer_score + 0.3 * name_score
        else:
            score = 0.8 * name_score
        # One short word ("oro", "pape") is too often an accident of bad reading.
        evidence = [w for w in (producer_keys | name_keys) if w in found]
        # A place alone ("marlborough") says where the wine is from, not which.
        if evidence and all(w in self._places for w in evidence):
            score *= 0.7
        if len(evidence) == 1:
            word = evidence[0]
            if len(word) < MIN_SINGLE_WORD:
                return 0.0
            # A single word that was only nearly read can suggest, not confirm.
            if found[word] < 1.0:
                score = min(score, 0.69)
        return score

    def match(self, text: str) -> Match | None:
        found = self._read_words(text)
        candidates = {
            position
            for word in found
            if word in self._key_words
            for position in self._index[word]
        }
        if not candidates:
            return None

        vintage = find_vintage(text)
        label_numerals = set(LABEL_NUMERAL.findall(normalize(text)))

        def rank(position: int):
            record = self.records[position]
            score = self._score(position, found)
            wine_numerals = self._numerals[position]
            if label_numerals and wine_numerals and not label_numerals & wine_numerals:
                score *= NUMERAL_MISMATCH
            # Ties are settled by the matched words, vintage, then source trust.
            matched = sum(found.get(w, 0.0) for w in self._producer[position] | self._name[position])
            same_vintage = vintage is not None and record.vintage == vintage
            return (round(score, 3), matched, same_vintage, record.priority)

        ranked = sorted(candidates, key=rank, reverse=True)
        best = ranked[0]
        score = rank(best)[0]
        if score < UNCERTAIN:
            return None

        record = self.records[best]
        # Several different wines explaining the label equally well: the producer
        # may be right, but the exact bottle is a guess.
        rivals = {
            frozenset(self._name[p] - self._producer[p])
            for p in ranked[:25]
            if rank(p)[:2] == rank(best)[:2]
        }
        ambiguous = len(rivals) > 1
        producer_seen, name_seen = self._seen(best, found)
        complete = producer_seen >= MIN_PRODUCER_SEEN and name_seen >= MIN_NAME_SEEN
        sure = score >= RECOGNIZED and not ambiguous and complete
        status = "recognized" if sure else "uncertain"
        confidence = min(score, 0.99) if sure else min(score, 0.69)
        return Match(record, round(confidence, 2), status)
