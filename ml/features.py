"""Phase 2 feature engineering for C-MAPSS (rolling / lag / trend / EWMA).

Leakage rules (enforced by construction + unit tests in ml/tests/test_features.py):
- Every feature at cycle t of an engine uses only that engine's rows with
  cycle <= t. Rolling windows are trailing (never centred), lags shift
  backwards, EWMA is causal.
- All computations are grouped by engine (`unit`), so no value ever bleeds
  across engine boundaries, and train/validation/test files are featurised
  separately by the caller.
- Early cycles: rolling uses min_periods=1 (window = whatever history exists),
  rolling std is 0 until 2+ points exist, a lag longer than the available
  history falls back to the engine's first observed value (so delta/trend
  features are 0 at the start), EWMA is seeded with the first value. The
  exact same rules apply at inference time on a partial trajectory.
"""
from __future__ import annotations

import pandas as pd

ROLLING_WINDOWS = (5, 10, 20)
LAGS = (1, 5, 10)
TREND_WINDOWS = (5, 10, 20)
EWMA_ALPHA = 0.1

FEATURE_SETS = ("snapshot", "rolling", "full")


def build_features(df, base_cols, sensor_cols, feature_set="full"):
    """Build a feature matrix from raw C-MAPSS rows.

    df: DataFrame with at least unit, cycle and base_cols columns.
    base_cols: snapshot features kept as-is (settings + sensors).
    sensor_cols: subset of base_cols that gets rolling/lag/trend features
        (operational settings are excluded: they describe operating
        condition, not degradation).
    feature_set: "snapshot" (Phase 1) | "rolling" (+rolling mean/std) |
        "full" (+lags, trend deltas, EWMA).

    Returns (X, feature_names) with rows sorted by (unit, cycle); the
    returned frame carries unit/cycle columns for alignment, which callers
    drop before fitting.
    """
    if feature_set not in FEATURE_SETS:
        raise ValueError(f"feature_set must be one of {FEATURE_SETS}")
    work = df.sort_values(["unit", "cycle"]).reset_index(drop=True)
    cols = {"unit": work["unit"], "cycle": work["cycle"]}
    for col in base_cols:
        cols[col] = work[col].astype(float)
    if feature_set == "snapshot":
        return pd.DataFrame(cols), list(base_cols)

    grouped = work.groupby("unit", sort=False)
    for col in sensor_cols:
        series = work[col].astype(float)
        g = grouped[col]
        for w in ROLLING_WINDOWS:
            rolled = g.rolling(w, min_periods=1)
            cols[f"{col}_rollmean{w}"] = rolled.mean().reset_index(level=0, drop=True)
            cols[f"{col}_rollstd{w}"] = (
                rolled.std().reset_index(level=0, drop=True).fillna(0.0)
            )
        if feature_set == "rolling":
            continue
        first_value = g.transform("first")
        for lag in LAGS:
            cols[f"{col}_lag{lag}"] = g.shift(lag).fillna(first_value)
        for w in TREND_WINDOWS:
            # Trend = change over the last w cycles (x_t - x_{t-w}); 0 while
            # fewer than w cycles of history exist. Slope = delta / w is a
            # constant rescale, so delta alone carries the same information.
            cols[f"{col}_delta{w}"] = series - g.shift(w).fillna(first_value)
        cols[f"{col}_ewma"] = (
            g.ewm(alpha=EWMA_ALPHA, adjust=False).mean()
            .reset_index(level=0, drop=True)
        )

    out = pd.DataFrame(cols)
    names = [c for c in out.columns if c not in ("unit", "cycle")]
    return out, names
