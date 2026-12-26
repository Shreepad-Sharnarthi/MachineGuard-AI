"""Unit tests for C-MAPSS core logic — synthetic fixture, no download needed.
Run: python -m pytest ml/tests -q
"""
import os
import sys

import numpy as np
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from cmapss import (  # noqa: E402
    anomaly_labels, compute_rul, load_cmapss, nasa_score,
    near_constant_columns, split_units,
)


def fixture():
    # 2 engines: unit 1 runs 5 cycles, unit 2 runs 3 cycles; 26 cols.
    rows = []
    for unit, cycles in ((1, 5), (2, 3)):
        for cycle in range(1, cycles + 1):
            rows.append([unit, cycle] + [float(cycle)] * 24)
    return np.array(rows, dtype=float)


def test_compute_rul_and_cap():
    rul, capped = compute_rul(fixture(), cap=3)
    assert rul.tolist() == [4, 3, 2, 1, 0, 2, 1, 0]
    assert capped.tolist() == [3, 3, 2, 1, 0, 2, 1, 0]


def test_anomaly_labels_grey_zone():
    labels = anomaly_labels(np.array([100, 51, 50, 31, 30, 0]))
    assert labels.tolist() == [0, 0, -1, -1, 1, 1]


def test_split_units_no_engine_overlap():
    train_units, val_units = split_units(range(1, 101), 0.2, seed=42)
    assert len(train_units) == 80 and len(val_units) == 20
    assert set(train_units).isdisjoint(val_units)
    assert sorted(train_units + val_units) == list(range(1, 101))


def test_split_units_deterministic():
    assert split_units(range(1, 101), seed=42) == split_units(range(1, 101), seed=42)


def test_near_constant_columns():
    X = np.array([[1.0, 5.0], [1.0, 6.0], [1.0, 7.0]])
    assert near_constant_columns(X, ["const", "varies"]) == ["const"]


def test_nasa_score_penalises_late_more():
    late = nasa_score([50], [60])    # predicted 10 cycles too late
    early = nasa_score([50], [40])   # predicted 10 cycles too early
    assert late > early > 0
    assert nasa_score([50], [50]) == 0


def test_load_cmapss_rejects_wrong_width(tmp_path):
    bad = tmp_path / "bad.txt"
    bad.write_text("1 1 2 3\n")
    with pytest.raises(ValueError):
        load_cmapss(str(bad))


def test_load_cmapss_roundtrip(tmp_path):
    path = tmp_path / "mini.txt"
    np.savetxt(path, fixture())
    data = load_cmapss(str(path))
    assert data.shape == (8, 26)
