"""Downloads the open wine databases and the ready-made bottle model."""

import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

FILES = {
    "data/winemag.csv": "https://raw.githubusercontent.com/rfordatascience/tidytuesday/master/data/2019/2019-05-28/winemag-data-130k-v2.csv",
    # The test version (100 wines). The full set of 100,000 wines is on the Google
    # Drive linked from https://github.com/rogerioxavier/X-Wines - put its CSV in
    # data/ with a name starting "XWines".
    "data/XWines_Test_100_wines.csv": "https://github.com/rogerioxavier/X-Wines/raw/main/Dataset/last/XWines_Test_100_wines.csv",
    "models/yolov8m.pt": "https://github.com/ultralytics/assets/releases/download/v8.3.0/yolov8m.pt",
}


def main():
    for name, url in FILES.items():
        target = ROOT / name
        if target.exists():
            print(f"already there: {name}")
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        print(f"downloading {name} ...")
        partial = target.with_suffix(target.suffix + ".part")
        urllib.request.urlretrieve(url, partial)
        partial.replace(target)
    print("done")


if __name__ == "__main__":
    main()
