"""Normalised-difference indices from raw Sentinel-2 DN (standard definitions, brief Sec. M3).

NDVI = (B8 - B4) / (B8 + B4 + eps)      NDMI = (B8 - B11) / (B8 + B11 + eps)
Valid pixel (EuroSAT, no cloud mask - decision D-010): all used bands finite and > 0.
"""

from __future__ import annotations

import numpy as np

EPS = 1e-6


def nd(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    return (a - b) / (a + b + EPS)


def index_targets_batch(x: np.ndarray, order: list[str]) -> np.ndarray:
    """x: (B, C, H, W) raw DN in ``order``. Returns (B, 5): ndvi mean/std, ndmi mean/std, valid fraction."""
    x = np.asarray(x, dtype=np.float64)
    b4, b8, b11 = (x[:, order.index(b)] for b in ("B04", "B08", "B11"))
    valid = np.isfinite(b4) & np.isfinite(b8) & np.isfinite(b11) & (b4 > 0) & (b8 > 0) & (b11 > 0)
    ndvi, ndmi = nd(b8, b4), nd(b8, b11)
    out = np.zeros((x.shape[0], 5))
    for i in range(x.shape[0]):
        v = valid[i]
        if v.sum() == 0:
            out[i] = np.nan
            continue
        out[i] = [ndvi[i][v].mean(), ndvi[i][v].std(), ndmi[i][v].mean(), ndmi[i][v].std(), v.mean()]
    return out


# Control pairs for the auxiliary head (same as the BigEarthNet S6c jobs): non-physical band ratios that
# avoid B04, B08 and B11, fixed in the plan and not tuned.
CONTROL_PAIRS = [("B02", "B09"), ("B05", "B01")]


def pair_targets_batch(x: np.ndarray, order: list[str], pairs=CONTROL_PAIRS) -> np.ndarray:
    """x: (B, C, H, W) raw DN. Returns (B, 2 * len(pairs)): mean and std of each normalised difference."""
    x = np.asarray(x, dtype=np.float64)
    used = sorted({b for pr in pairs for b in pr})
    valid = np.all([np.isfinite(x[:, order.index(b)]) & (x[:, order.index(b)] > 0) for b in used], axis=0)
    nds = [nd(x[:, order.index(a)], x[:, order.index(b)]) for a, b in pairs]
    out = np.full((x.shape[0], 2 * len(pairs)), np.nan)
    for i in range(x.shape[0]):
        v = valid[i]
        if v.sum():
            out[i] = [f(d[i][v]) for d in nds for f in (np.mean, np.std)]
    return out
