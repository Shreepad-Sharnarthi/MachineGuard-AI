"""Leakage tests for Phase 2 feature engineering — synthetic fixture.
Run: python -m pytest ml/tests -q
"""
import os
import sys

import numpy as np
import pandas as pd
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from features import build_features  # noqa: E402

BASE = ["setting_1", "s2", "s3"]
SENSORS = ["s2", "s3"]


def fixture():
    # Engine 1: s2 = 10,20,30,40 ; engine 2: s2 = 100,200 (very different
    # level, so any cross-engine bleed is obvious).
    rows = []
    for cycle, s2 in enumerate((10.0, 20.0, 30.0, 40.0), start=1):
        rows.append({"unit": 1, "cycle": cycle, "setting_1": 0.0,
                     "s2": s2, "s3": s2 * 2})
    for cycle, s2 in enumerate((100.0, 200.0), start=1):
        rows.append({"unit": 2, "cycle": cycle, "setting_1": 0.0,
                     "s2": s2, "s3": s2 * 2})
    return pd.DataFrame(rows)


def test_feature_set_sizes():
    df = fixture()
    _, snap = build_features(df, BASE, SENSORS, "snapshot")
    _, roll = build_features(df, BASE, SENSORS, "rolling")
    _, full = build_features(df, BASE, SENSORS, "full")
    assert len(snap) == 3
    # + rolling mean/std x 3 windows x 2 sensors
    assert len(roll) == 3 + 2 * 3 * 2
    # + lags(3) + deltas(3) + ewma(1) per sensor
    assert len(full) == len(roll) + 2 * 7


def test_no_cross_engine_bleed():
    X, _ = build_features(fixture(), BASE, SENSORS, "full")
    first_of_engine2 = X[(X.unit == 2) & (X.cycle == 1)].iloc[0]
    # Rolling mean / lag / EWMA at engine 2's first cycle must come from
    # engine 2 alone (100), never from engine 1's history (10..40).
    assert first_of_engine2["s2_rollmean5"] == 100.0
    assert first_of_engine2["s2_lag1"] == 100.0
    assert first_of_engine2["s2_ewma"] == 100.0
    assert first_of_engine2["s2_delta5"] == 0.0


def test_no_future_leakage():
    df = fixture()
    X_before, names = build_features(df, BASE, SENSORS, "full")
    mutated = df.copy()
    mutated.loc[(mutated.unit == 1) & (mutated.cycle == 4), ["s2", "s3"]] = 9999.0
    X_after, _ = build_features(mutated, BASE, SENSORS, "full")
    early = (X_before.unit == 1) & (X_before.cycle <= 3)
    pd.testing.assert_frame_equal(
        X_before.loc[early, names].reset_index(drop=True),
        X_after.loc[early, names].reset_index(drop=True),
    )


def test_rolling_and_lag_values():
    X, _ = build_features(fixture(), BASE, SENSORS, "full")
    e1 = X[X.unit == 1].reset_index(drop=True)
    assert e1.loc[2, "s2_rollmean5"] == pytest.approx(20.0)   # mean(10,20,30)
    assert e1.loc[3, "s2_rollmean5"] == pytest.approx(25.0)   # mean(10..40)
    assert e1.loc[3, "s2_lag1"] == 30.0
    assert e1.loc[3, "s2_lag5"] == 10.0        # falls back to first value
    assert e1.loc[3, "s2_delta5"] == 30.0      # 40 - first value 10
    assert e1.loc[0, "s2_rollstd5"] == 0.0     # single point -> std 0
    assert e1.loc[0, "s2_delta10"] == 0.0


def test_ewma_is_causal_and_seeded_with_first_value():
    X, _ = build_features(fixture(), BASE, SENSORS, "full")
    e1 = X[X.unit == 1].reset_index(drop=True)
    assert e1.loc[0, "s2_ewma"] == 10.0
    assert e1.loc[1, "s2_ewma"] == pytest.approx(0.1 * 20 + 0.9 * 10)


def test_row_order_sorted_by_unit_cycle():
    shuffled = fixture().sample(frac=1.0, random_state=0)
    X, _ = build_features(shuffled, BASE, SENSORS, "full")
    assert list(zip(X.unit, X.cycle)) == [(1, 1), (1, 2), (1, 3), (1, 4),
                                           (2, 1), (2, 2)]
    assert not X.isna().any().any()


def test_invalid_feature_set():
    with pytest.raises(ValueError):
        build_features(fixture(), BASE, SENSORS, "everything")
