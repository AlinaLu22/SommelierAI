# SommelierAI recognition service

Takes a photo of a wine shelf and returns every bottle found: its box on the
photo and, when the label can be read, the wine and its description.

## Set up (once)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # Windows; use `source .venv/bin/activate` elsewhere
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
python scripts/download_data.py   # wine databases and the bottle model
```

## Run

```bash
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Then start the app as usual (`npx expo start`).

- **Android emulator:** run `adb reverse tcp:8000 tcp:8000` after it starts.
  Android 17 blocks the usual `10.0.2.2` address unless Expo Go has "local
  network" access.
- **Real phone:** same Wi-Fi as the computer; allow port 8000 in the firewall.
- **Another address:** put `EXPO_PUBLIC_API_URL=http://host:8000` in `.env.local`.

The server has no authentication. Run it only on a network you trust.

## API

`POST /scan` with the multipart field `photo` returns the schema in
`app/schemas.py`. `GET /health` reports how many wines are loaded.

Your own database (see below):

| Call | What it does |
|---|---|
| `GET /unrecognized` | bottles waiting to be named (`?status=identified` or `dismissed` for the others) |
| `GET /unrecognized/{id}/crop` | the picture of that bottle |
| `POST /unrecognized/{id}/identify` | names it; the next scan recognizes it |
| `DELETE /unrecognized/{id}` | "not a wine, don't ask again" |
| `GET /own-wines`, `POST /own-wines` | the wines you named, or add one by hand |

## Your own database: bottles that were not recognized

Every bottle that no database knows is saved in `data/own_wines.db` (SQLite,
nothing to install) with the text read from its label and a picture of the
bottle (`data/unrecognized/`). The same label is stored once, however often it
is scanned. In the app, such a bottle has an **Add this wine** button. The wine
you name goes into the `own_wines` table, which is searched **before** the
ready-made databases, so that bottle is recognized from then on. A bottle you
dismiss is never offered again. Back up `data/own_wines.db` and
`data/unrecognized/`: they are the only copy of your work.

## Optional: AI reading for a bottle nobody knows

Off by default. When switched on, a bottle that no database knows (at most
`VISION_MAX_PER_SCAN`, default 4, per photo) is sent as a small picture to an
AI model that reads the label. The answer is shown as an **unchecked
suggestion** and is never saved into your databases unless you confirm it.

```bash
pip install anthropic
set VISION_FALLBACK=1        # then sign in with `ant auth login`, or set ANTHROPIC_API_KEY
```

It costs money (a few cents at most per photo) and sends a picture of the
bottle to Anthropic. `VISION_MODEL` chooses the model.

## Recipe database

`scripts/build_recipes.py` downloads open recipe data (TheMealDB and
TheCocktailDB), removes what the project can't use (pork, shellfish, meat with
dairy, sparkling-wine drinks, crude names), sorts every dish and cocktail into
the groups `white|red` × `dry|semi-dry|semi-sweet|sweet`, and writes
`src/data/recipeDatabase.json`, which the app bundles. The sorting is done by
rules (ingredients, heat, sweetness, cooking), so have a sommelier review it.
Cooking time and servings are estimated from the text.
`python scripts/build_recipes.py --offline` rebuilds from `data/raw` without
downloading.

## Try it without the app

```bash
python scripts/scan_photo.py samples/my_shelf.jpg
```

It saves `my_shelf_result.jpg` (green: recognized, orange: uncertain, red: not
recognized) and the JSON.

## Better results

What to do, most useful first:

1. **Send original photos.** A photo shrunk by a messenger (960-1280 px) loses
   the small print; the service warns when a photo is under 1600 px.
2. **Photograph fewer bottles, closer:** up to 12 in a row, labels facing you.
3. **Name the bottles that were not found** (Add this wine). Israeli wines
   are poorly covered by the public databases, so your own list matters most.
4. **Your own wines in bulk:** copy `data/my_wines.example.csv` to
   `data/my_wines.csv` (columns include `sweetness`). They take priority.
5. **All of X-Wines** is connected: `data/XWines_Full_100K_wines.csv` (100,646 wines, from the
   official Google Drive folder in the X-Wines repository). Do not keep the 100-wine test
   files next to it: they repeat the same wines.
   Measure label reading with `scripts/benchmark_labels.py` and the X-Wines
   "Slim 1K labels" pictures (one label picture per wine, with the right answer).
6. **Your own detector** trained on shelf photos: see `scripts/train.py`.
7. Later: Hebrew OCR, and a second photo of the back label (kosher mark).

## Licences to check before publishing the app

- Ultralytics YOLOv8 is AGPL-3.0 (or a paid licence).
- The Wine Enthusiast review data is scraped from a magazine and is published
  for non-commercial use.
- X-Wines is published under a free licence; its paper must be cited in any
  publication that uses it (de Azambuja et al., Big Data Cogn. Comput. 2023, 7, 20).
  RapidOCR and the PaddleOCR models are Apache-2.0.
- Checked and not used: unwrap_labels and wine_label_reader_toolkit have no licence
  (all rights reserved), Open Food Facts has only 7 Israeli wines.
- TheMealDB and TheCocktailDB: free for development and learning with their
  public test key; a published app needs their paid licence (or other recipes).
  Every recipe keeps its source name and link.

## Tests

```bash
python -m pytest tests
```
