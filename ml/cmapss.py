"""Core C-MAPSS data logic (numpy-only, so unit tests need no pandas).

NASA C-MAPSS FD001 files are whitespace-separated with 26 columns:
unit, cycle, 3 operational settings, 21 sensor measurements.
"""
from __future__ import annotations

import numpy as np

COLUMNS = (
    ["unit", "cycle", "setting_1", "setting_2", "setting_3"]
    + [f"s{i}" for i in range(1, 22)]
)
FEATURE_COLUMNS = COLUMNS[2:]  # settings + sensors
RUL_CAP = 125
NEAR_FAILURE_RUL = 30   # RUL <= 30  -> degraded / anomaly label
HEALTHY_RUL = 50        # RUL > 50   -> healthy label (31-50 = grey zone, excluded)


def load_cmapss(path):
    """Load a C-MAPSS .txt file -> float ndarray of shape (rows, 26)."""
    data = np.loadtxt(path, dtype=float)
    if data.ndim == 1:
        data = data.reshape(1, -1)
    if data.shape[1] != 26:
        raise ValueError(f"expected 26 columns, got {data.shape[1]} in {path}")
    return data


def compute_rul(data, cap=RUL_CAP):
    """RUL per row = (engine's max cycle - cycle), capped piecewise at `cap`.

    Only valid for run-to-failure trajectories (train_FD001). Returns
    (rul_uncapped, rul_capped) arrays.
    """
    units, cycles = data[:, 0].astype(int), data[:, 1]
    max_cycle = {u: cycles[units == u].max() for u in np.unique(units)}
    rul = np.array([max_cycle[u] - c for u, c in zip(units, cycles)], dtype=float)
    return rul, np.minimum(rul, cap)


def anomaly_labels(rul):
    """1 = near failure (RUL<=30), 0 = healthy (RUL>50), -1 = grey zone."""
    labels = np.full(len(rul), -1, dtype=int)
    labels[rul > HEALTHY_RUL] = 0
    labels[rul <= NEAR_FAILURE_RUL] = 1
    return labels


def split_units(units, val_fraction=0.2, seed=42):
    """Split engine ids into (train_units, val_units) — never split by row,
    so cycles from one engine cannot appear on both sides (leakage)."""
    unique = np.array(sorted(set(int(u) for u in units)))
    rng = np.random.RandomState(seed)
    shuffled = rng.permutation(unique)
    n_val = int(round(len(unique) * val_fraction))
    return sorted(shuffled[n_val:].tolist()), sorted(shuffled[:n_val].tolist())


def near_constant_columns(X, names, eps=1e-6):
    """Names of columns with (near-)zero variance in X (fit on train only)."""
    return [n for n, std in zip(names, X.std(axis=0)) if std <= eps]


def nasa_score(y_true, y_pred):
    """NASA PHM asymmetric score: late predictions penalised more.

    d = pred - true; score = sum(exp(-d/13)-1) for d<0, sum(exp(d/10)-1) for d>=0.
    Lower is better.
    """
    d = np.asarray(y_pred, dtype=float) - np.asarray(y_true, dtype=float)
    return float(np.where(d < 0, np.exp(-d / 13.0) - 1, np.exp(d / 10.0) - 1).sum())
