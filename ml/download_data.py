"""Download NASA C-MAPSS FD001 files into ml/data/ (raw data stays out of git).

Primary source: NASA Prognostics Center of Excellence (PCoE) repository
  https://www.nasa.gov/ames/intelligent-systems/pcoe/datasets/
  Direct zip: https://phm-datasets.s3.amazonaws.com/NASA/6.+Turbofan+Engine+Degradation+Simulation+Data+Set.zip
  (returned HTTP 403 when checked 2026-12-26, so a mirror fallback is used.)
Mirror fallback: Hugging Face dataset Fer2545/NASA-C-MAPSS-Turbofan-Engine,
which redistributes the original NASA .txt files unchanged.

Citation: A. Saxena and K. Goebel (2008), "Turbofan Engine Degradation
Simulation Data Set", NASA Prognostics Data Repository, NASA Ames Research
Center, Moffett Field, CA. The repository page carries no explicit licence;
it asks publications to acknowledge the repository and data donor. That is
why raw files are downloaded, not committed to this repo.

Usage: python ml/download_data.py
"""
import hashlib
import os
import sys
import urllib.request

FILES = {
    "train_FD001.txt": 20631,
    "test_FD001.txt": 13096,
    "RUL_FD001.txt": 100,
}
MIRROR = (
    "https://huggingface.co/datasets/Fer2545/NASA-C-MAPSS-Turbofan-Engine"
    "/resolve/main/data/{name}"
)
DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")


def download(name, dest):
    url = MIRROR.format(name=name)
    print(f"Downloading {name} from mirror ...")
    urllib.request.urlretrieve(url, dest)


def verify(name, path):
    with open(path, "rb") as fh:
        raw = fh.read()
    rows = raw.decode().strip().splitlines()
    expected = FILES[name]
    if len(rows) != expected:
        raise SystemExit(f"{name}: expected {expected} rows, got {len(rows)}")
    if name != "RUL_FD001.txt":
        widths = {len(r.split()) for r in rows}
        if widths != {26}:
            raise SystemExit(f"{name}: expected 26 columns, got widths {widths}")
    digest = hashlib.sha256(raw).hexdigest()
    print(f"  ok: {len(rows)} rows, sha256={digest}")
    return digest


def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    for name in FILES:
        dest = os.path.join(DATA_DIR, name)
        if not os.path.exists(dest):
            download(name, dest)
        verify(name, dest)
    print("C-MAPSS FD001 ready in", DATA_DIR)


if __name__ == "__main__":
    sys.exit(main())
