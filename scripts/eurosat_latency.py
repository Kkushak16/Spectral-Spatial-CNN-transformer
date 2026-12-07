"""CPU latency of trained EuroSAT models (report section 6.11).

Builds each model from the config of its seed-0 run (grouped split, full data), loads the weights,
and times forward passes on random 64 x 64 inputs with the model's own number of input bands.
Reports the median and 90th-percentile wall-clock time over 300 passes after 30 warm-up passes,
at batch 1 and batch 64. Run on an otherwise idle machine.
Writes results/latency_eurosat.csv and .md.
Usage: python scripts/eurosat_latency.py [--threads 10]
"""

from __future__ import annotations

import argparse
import time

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
    "S5 gate k=6": "S5_gate_k6_12band",
    "H2 RGB+NIR, CNN-Transformer": "H2_rgbn_k4",
}


@torch.no_grad()
def time_model(model, in_ch, bs, n=300, warm=30):
    x = torch.randn(bs, in_ch, 64, 64)
    for _ in range(warm):
        model(x)
    t = []
    for _ in range(n):
        t0 = time.perf_counter()
        model(x)
        t.append((time.perf_counter() - t0) * 1000)
    return float(np.median(t)), float(np.percentile(t, 90))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--threads", type=int, default=10)
    a = ap.parse_args()
    torch.set_num_threads(a.threads)
    df = pd.read_csv(PROJECT_ROOT / "results/results.csv")
    df = df[(df["split"] == "eurosat_grouped_s0") & (df["train_fraction"] == 1.0)]
    rows = []
    for label, name in MODELS.items():
        runs = df[df["name"] == name].sort_values("run")
        if runs.empty:
            print("skip", label); continue
        rd = PROJECT_ROOT / "results/runs" / runs["run"].iloc[-1]
        cfg = yaml.safe_load(open(rd / "config.yaml"))
        d = cfg["dataset"]
        in_ch = len(EuroSATSplit(split_csv=d["split"], norm_yaml=d["norm"], bands=d["bands"], label_set=d["label_set"]).band_names)
        model = build_model(cfg["model"], in_ch, 10)
        if getattr(model, "gate", None) is not None:
            model.gate.freeze()
        model.load_state_dict(torch.load(rd / "best.pt", map_location="cpu")["model"])
        model.eval()
        params = sum(p.numel() for p in model.parameters()) / 1e6
        m1, p1 = time_model(model, in_ch, 1)
        m64, p64 = time_model(model, in_ch, 64, n=50, warm=5)
        rows.append({"model": label, "bands_in": in_ch, "params_M": round(params, 2),
                     "ms_batch1_median": round(m1, 2), "ms_batch1_p90": round(p1, 2),
                     "ms_per_image_batch64": round(m64 / 64, 3)})
        print(rows[-1], flush=True)
    r = pd.DataFrame(rows)
    r.to_csv(PROJECT_ROOT / "results/latency_eurosat.csv", index=False)
    (PROJECT_ROOT / "results/latency_eurosat.md").write_text(
        f"CPU threads: {a.threads}; torch {torch.__version__}\n\n" + r.to_markdown(index=False), encoding="utf-8")
    print(r.to_string(index=False))


if __name__ == "__main__":
    main()
