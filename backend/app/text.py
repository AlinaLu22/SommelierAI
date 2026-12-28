"""Text clean-up shared by the wine database and the label reader."""

import re
import unicodedata

# Words that appear on so many labels that they can't identify a wine.
GENERIC_WORDS = frozenset(
    """
    wine wines vin vino vinho wein winery estate estates cellar cellars vineyard
    vineyards chateau domaine domain casa quinta bodega bodegas tenuta cantina
    reserve reserva riserva gran grand special selection seleccion selected
    classic classico superior superiore old vines vine family limited edition
    red white rose tinto blanco bianco rouge blanc rosso brut dry sec sweet extra
    product produce bottled contains sulfites sulphites alc vol ml cl the of de
    di du da do la le les el il los las and y e a o en con por
    cabernet sauvignon merlot chardonnay pinot noir grigio gris syrah shiraz
    malbec riesling tempranillo sangiovese zinfandel grenache garnacha muscat
    moscato gewurztraminer viognier chenin semillon nebbiolo barbera primitivo
    carignan petite sirah franc verdejo albarino touriga nacional blend
    valley hills mountain coast county river creek
    france italy spain portugal israel usa chile argentina australia germany
    california douro dao alentejo rioja bordeaux burgundy bourgogne toscana
    tuscany piedmont champagne prosecco cava galilee golan judean napa sonoma
    """.split()
)


def normalize(text: str) -> str:
    """Lowercase, without accents or punctuation."""
    decomposed = unicodedata.normalize("NFKD", text)
    plain = "".join(c for c in decomposed if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9\u0590-\u05ff]+", " ", plain.lower()).strip()


def tokens(text: str) -> list[str]:
    """Words worth comparing: two letters or more, not pure numbers."""
    return [w for w in normalize(text).split() if len(w) > 1 and not w.isdigit()]


SPIRIT_WORDS = frozenset(
    """
    whisky whiskey scotch bourbon cognac armagnac calvados brandy vodka gin rum
    tequila mezcal liqueur grappa ouzo arak absinthe vermouth
    vsop xo
    balvenie glenfiddich glenlivet macallan jameson hennessy courvoisier remy
    chivas absolut smirnoff bacardi jagermeister baileys monkey aberfeldy
    johnnie glenmorangie lagavulin talisker
    """.split()
)


def is_spirit(text: str) -> bool:
    """Whisky, cognac and the like stand on wine shelves but aren't wine."""
    return any(word in SPIRIT_WORDS for word in normalize(text).split())


def find_vintage(text: str) -> int | None:
    """The first plausible harvest year printed on a label."""
    match = re.search(r"(?<!\d)(19[5-9]\d|20[0-4]\d)(?!\d)", text)
    return int(match.group(1)) if match else None
