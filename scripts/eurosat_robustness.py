"""Robustness of trained EuroSAT models to radiometric corruption of the test set (H4).

Corruptions are applied to the raw DN before normalisation, the same for every model:
  gain_0.9 / gain_1.1 : all bands scaled by 0.9 / 1.1 (illumination or calibration shift)
  noise_3pct          : spatially varying noise shared by all bands, sigma = 3 % of each band's patch mean
Reports the change in test accuracy (points) vs the clean test set, per seed, and mean ± std per model.
Writes results/robustness_eurosat.csv and .md.
Usage: python scripts/eurosat_robustness.py
"""

from __future__ import annotations

import numpy as np
import pandas as pd
import torch
import yaml

from agrispec import PROJECT_ROOT
from agrispec.data.eurosat import EuroSATSplit
from agrispec.models.factory import build_model

MODELS = {
    "B2 CNN, RGB": "B2_cnn_rgb",
    "B3 CNN, 12 bands": "B3_cnn_12band",
    "B8 CNN-Transformer, 12 bands": "B8_cnntr_12band_v2",
    "S5 gate k=4": "S5_gate_k4_12band",
    "S6 gate + physics k=4": "S6_gate_physics_k4_12band",
    "S6c gate + control k=4": "S6c_gate_control_k4_12band",
    "S7 gate + consistency k=4": "S7_gate_cons_k4_12band",
    "S8 gate + physics + consistency k=4": "S8_gate_full_k4_12band",
    "H2 RGB+NIR (fixed 4 bands)": "H2_rgbn_k4",
}


def corrupt(x: torch.Tensor, kind: str, gen: torch.Generator) -> torch.Tensor:
    if kind == "clean":
        return x
    if kind.startswith("gain_"):
        return x * float(kind.split("_")[1])
    if kind == "noise_3pct":
        field = torch.randn(x.shape[0], 1, *x.shape[2:], generator=gen)
        return (x + 0.03 * x.mean(dim=(2, 3), keepdim=True) * field).clamp_min(0)
    raise ValueError(kind)


@torch.no_grad()
def accuracy(model, te, kind, bs=512):
    gen = torch.Generator().manual_seed(0)
    correct = 0
    for s in range(0, len(te), bs):
        xr = torch.from_numpy(te.x[s:s + bs].astype(np.float32))
        p = model(te.normalise(corrupt(xr, kind, gen))).argmax(1).numpy()
        correct += int((p == te.y[s:s + bs]).sum())
    return 100 * correct / len(te)


def main():
    torch.set_num_threads(4)
    df = pd.read_csv(PROJECT_ROOT / "results/results.csv")
    df = df[(df["split"] == "eurosat_grouped_s0") & (df["train_fraction"] == 1.0)]
    kinds = ["clean", "gain_0.9", "gain_1.1", "noise_3pct"]
    rows = []
    for label, name in MODELS.items():
        runs = df[df["name"] == name].sort_values("run").drop_duplicates("seed", keep="last").sort_values("seed")
        for run, seed in zip(runs["run"], runs["seed"]):
            rd = PROJECT_ROOT / "results/runs" / run
            cfg = yaml.safe_load(open(rd / "config.yaml"))
            d = cfg["dataset"]
            ds = EuroSATSplit(split_csv=d["split"], norm_yaml=d["norm"], bands=d["bands"], label_set=d["label_set"])
            model = build_model(cfg["model"], len(ds.band_names), 10)
            if getattr(model, "gate", None) is not None:
                model.gate.freeze()  # creates the frozen_mask buffer; its saved value is loaded below
            model.load_state_dict(torch.load(rd / "best.pt", map_location="cpu")["model"])
            model.eval()
            te = ds.load("test")
            acc = {k: accuracy(model, te, k) for k in kinds}
            rows.append({"model": label, "seed": seed, **acc, **{f"d_{k}": acc[k] - acc["clean"] for k in kinds[1:]}})
            print(label, seed, {k: round(v, 2) for k, v in acc.items()}, flush=True)
    r = pd.DataFrame(rows)
    r.to_csv(PROJECT_ROOT / "results/robustness_eurosat.csv", index=False)
    cols = ["clean"] + [f"d_{k}" for k in kinds[1:]]
    agg = r.groupby("model", sort=False)[cols].agg(["mean", "std"])
    out = pd.DataFrame({c: [f"{m:+.2f} ± {s:.2f}" if c != "clean" else f"{m:.2f} ± {s:.2f}"
                            for m, s in zip(agg[(c, "mean")], agg[(c, "std")])] for c in cols}, index=agg.index)
    out.insert(0, "seeds", r.groupby("model", sort=False).size())
    (PROJECT_ROOT / "results/robustness_eurosat.md").write_text(out.to_markdown(), encoding="utf-8")
    print(out.to_string())


if __name__ == "__main__":
    main()
