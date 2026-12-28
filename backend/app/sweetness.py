"""How sweet a wine is, guessed from what the databases say about it.

The wine databases rarely have a "sweetness" column, so it is read from the
words of the review and the grape. A wine with no clue is called dry, because
most table wines are. A wrong guess only changes which recipes are suggested.
"""

import re

SWEETNESS = ("dry", "semi-dry", "semi-sweet", "sweet")

# "not sweet", "isn't sweet": these say the opposite and must not count.
_NEGATED = re.compile(r"\b(?:not|never|no|without|isn't|isnt|nothing)\b[^.;,]{0,14}\bsweet\w*", re.I)

_SWEET = re.compile(
    r"late[- ]harvest|vendanges tardives|ice ?wine|eiswein|icewine|sauternes|tokaj|beerenauslese|trockenbeeren|"
    r"botryti|noble rot|grains nobles|passito|vin santo|dessert wine|port wine|vintage port|"
    r"tawny|ruby port|late[- ]bottled|\bsweet wine\b|\bvery sweet\b|\bpedro ximenez\b|"
    r"\bmoscatel\b|\bmuscat de\b|\bmadeira\b|\bsweet dessert\b|\bdessert-style\b",
    re.I,
)
_SEMI_SWEET = re.compile(
    r"medium[- ]sweet|semi[- ]?sweet|demi[- ]sec|\bspatlese\b|\bspätlese\b|"
    r"\bamabile\b|\bmoscato\b|\bdolce\b|\bdulce\b",
    re.I,
)
_SEMI_DRY = re.compile(
    r"off[- ]dry|slightly sweet|touch of (?:sweetness|sugar)|hint of (?:sweetness|sugar)|"
    r"medium[- ]dry|semi[- ]?dry|halbtrocken|\bkabinett\b|\bsecco\b|\bresidual\b|"
    r"\bsemisecco\b|\bsemi secco\b|residual sugar|\bsweet (?:finish|palate|on the)|\ba bit sweet\b|\blightly sweet\b",
    re.I,
)
_DRY = re.compile(r"\bbone[- ]dry\b|\bbrut\b|\btrocken\b|\bextra[- ]dry\b|\bvery dry\b|\bcrisp and dry\b", re.I)


def infer_sweetness(*texts: str, dessert: bool = False) -> str:
    """One of "dry", "semi-dry", "semi-sweet", "sweet".

    `texts` are the grape, the name and the description. `dessert` is for a
    database that already says the wine is a dessert wine.
    """
    text = " ".join(t for t in texts if t)
    if dessert:
        return "sweet"
    text = _NEGATED.sub(" ", text)
    if _DRY.search(text):
        return "dry"
    if _SWEET.search(text):
        return "sweet"
    if _SEMI_SWEET.search(text):
        return "semi-sweet"
    if _SEMI_DRY.search(text):
        return "semi-dry"
    # A bare "sweet" is mostly "sweet cherry" or "sweet oak" in a dry wine's
    # review, so it is deliberately not a sign of sweetness.
    return "dry"
