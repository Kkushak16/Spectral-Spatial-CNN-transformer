"""Band-level explanations for trained EuroSAT models (H5) and checks of how faithful they are.

For each trained 12-band model (run folder with config.yaml + best.pt), on the test part of its split:
  1. Band occlusion: set one band to its training mean (0 after normalisation); importance = accuracy drop.
  2. Integrated Gradients (IG), baseline = training mean (all zeros), target = predicted class;
     band attribution = sum of attributions over pixels. Completeness error is reported.
  3. Deletion test (faithfulness): per sample, remove bands cumulatively in IG order (most important first)
     and in random order, and least important first; record accuracy after each removal. Area under the curve (AUC, mean accuracy over
     0..12 removed) is lower when the ranking finds bands the model really uses.
  4. Agreement between IG and occlusion rankings (Spearman), and stability of IG rankings across seeds
     (pairwise Spearman, Jaccard of top-4 bands), for comparison with the gate's Jaccard overlap.

Writes results/xai/xai_bands_<model>.json and results/xai/xai_summary.csv / .md.
Usage: python scripts/xai_bands.py [--n-ig 2000] [--steps 32] [--models B3 B8]
"""

from __future__ import annotations

import argparse
import itertools
import json
import time
from pathlib import Path

import numpy as np
import pandas as pd
import torch
import yaml
from scipy.stats import spearmanr

from agrispec import PROJECT_ROOT
from agrispec.data.eurosat import EuroSATSplit
from agrispec.models.factory import build_model

RUNS = {  # model label -> results.csv name, grouped split, full data
    "B3": "B3_cnn_12band",
    "B8": "B8_cnntr_12band_v2",
    "B2": "B2_cnn_rgb",
}
OUT = PROJECT_ROOT / "results/xai"



def run_dirs(name: str) -> list[Path]:
    df = pd.read_csv(PROJECT_ROOT / "results/results.csv")
    df = df[(df["name"] == name) & (df["split"] == "eurosat_grouped_s0") & (df["train_fraction"] == 1.0)]
    df = df.sort_values("run").drop_duplicates("seed", keep="last").sort_values("seed")
    return [PROJECT_ROOT / "results/runs" / r for r in df["run"]]


def load(run: Path):
    cfg = yaml.safe_load(open(run / "config.yaml"))
    d = cfg["dataset"]
    ds = EuroSATSplit(split_csv=d["split"], norm_yaml=d["norm"], bands=d["bands"], label_set=d["label_set"])
    model = build_model(cfg["model"], len(ds.band_names), 10)
    model.load_state_dict(torch.load(run / "best.pt", map_location="cpu")["model"])
    model.eval()
    return cfg, ds, model


@torch.no_grad()
def predict(model, x, bs=512):
    return torch.cat([model(x[i:i + bs]).argmax(1) for i in range(0, len(x), bs)])


def integrated_gradients(model, x, target, steps=32, bs=64):
    """Band attributions (N, C) = sum over pixels of IG with an all-zero (training-mean) baseline."""
    alphas = (torch.arange(steps, dtype=torch.float32) + 0.5) / steps  # midpoint Riemann sum
    attr = torch.zeros(x.shape[:2])
    gap = torch.zeros(len(x))
    for i in range(0, len(x), bs):
        xb, tb = x[i:i + bs], target[i:i + bs]
        grads = torch.zeros_like(xb)
        for a in alphas:
            xi = (a * xb).requires_grad_(True)
            out = model(xi).gather(1, tb[:, None]).sum()
            grads += torch.autograd.grad(out, xi)[0]
        ig = xb * grads / steps
        attr[i:i + bs] = ig.sum((2, 3)).detach()
        with torch.no_grad():
            fx = model(xb).gather(1, tb[:, None]).squeeze(1)
            f0 = model(torch.zeros_like(xb)).gather(1, tb[:, None]).squeeze(1)
        gap[i:i + bs] = (attr[i:i + bs].sum(1) - (fx - f0)).abs() / (fx - f0).abs().clamp_min(1e-6)
    return attr, gap


@torch.no_grad()
def deletion_curve(model, x, y, order):
    """order: (N, C) band indices, most important first. Returns accuracy after removing 0..C bands."""
    xs = x.clone()
    accs = [float((predict(model, xs) == y).float().mean())]
    rows = torch.arange(len(x))
    for j in range(order.shape[1]):
        xs[rows, order[:, j]] = 0.0
        accs.append(float((predict(model, xs) == y).float().mean()))
    return accs


def analyse(label: str, n_ig: int, steps: int, n_random: int, max_seeds: int = 99) -> dict:
    res = {"model": label, "seeds": []}
    for run in run_dirs(RUNS[label])[:max_seeds]:
        t0 = time.time()
        cfg, ds, model = load(run)
        te = ds.load("test")
        x = torch.cat([b["x"] for b in te.batches(512)])
        y = torch.from_numpy(te.y).long()
        C, bands = x.shape[1], ds.band_names
        pred = predict(model, x)
        base = float((pred == y).float().mean())
        # 1. occlusion on the whole test set
        occ = []
        for c in range(C):
            xo = x.clone(); xo[:, c] = 0.0
            occ.append(base - float((predict(model, xo) == y).float().mean()))
        # 2. IG on a fixed random subset (same for every seed)
        rng = np.random.default_rng(0)
        sub = np.sort(rng.choice(len(x), size=min(n_ig, len(x)), replace=False))
        xs, ys, ps = x[sub], y[sub], pred[sub]
        attr, gap = integrated_gradients(model, xs, ps, steps)
        imp = attr.abs().mean(0)              # model-level band importance
        signed = attr.mean(0)
        per_class = {ds.classes[k]: attr[ys == k].mean(0).tolist() for k in range(len(ds.classes))}
        # 3. deletion: per-sample IG order (largest positive attribution first) vs random orders
        ig_order = attr.argsort(1, descending=True)
        del_ig = deletion_curve(model, xs, ys, ig_order)
        del_ig_least = deletion_curve(model, xs, ys, ig_order.flip(1))  # least important first
        g = torch.Generator().manual_seed(0)
        del_rand = np.mean([deletion_curve(model, xs, ys, torch.stack([torch.randperm(C, generator=g)
                                                                      for _ in range(len(xs))]))
                            for _ in range(n_random)], 0).tolist()
        occ_order = torch.tensor(np.argsort(occ)[::-1].copy()).repeat(len(xs), 1)
        del_occ = deletion_curve(model, xs, ys, occ_order)
        seed_res = {
            "run": run.name, "seed": cfg["seed"], "bands": bands, "test_acc": base,
            "occlusion_drop": dict(zip(bands, np.round(occ, 5).tolist())),
            "ig_abs_importance": dict(zip(bands, np.round(imp.tolist(), 5))),
            "ig_signed_mean": dict(zip(bands, np.round(signed.tolist(), 5))),
            "ig_per_class_signed": {k: dict(zip(bands, np.round(v, 5).tolist())) for k, v in per_class.items()},
            "ig_completeness_rel_err_median": float(gap.median()),
            "spearman_ig_vs_occlusion": float(spearmanr(imp.numpy(), occ).correlation),
            "deletion_ig": del_ig, "deletion_ig_least_first": del_ig_least, "deletion_random": del_rand, "deletion_occlusion_global": del_occ,
            "auc_ig": float(np.mean(del_ig)), "auc_ig_least_first": float(np.mean(del_ig_least)), "auc_random": float(np.mean(del_rand)),
            "auc_occlusion_global": float(np.mean(del_occ)),
            "subset_acc": del_ig[0], "n_ig": len(sub), "ig_steps": steps, "seconds": round(time.time() - t0, 1),
        }
        res["seeds"].append(seed_res)
        print(f"[{label} s{cfg['seed']}] acc={base:.4f} top-IG={[bands[i] for i in imp.argsort(descending=True)[:4]]} "
              f"top-occ={[bands[i] for i in np.argsort(occ)[::-1][:4]]} AUC ig={seed_res['auc_ig']:.3f} "
              f"rand={seed_res['auc_random']:.3f} rho={seed_res['spearman_ig_vs_occlusion']:.2f} "
              f"compl={seed_res['ig_completeness_rel_err_median']:.3f} ({seed_res['seconds']}s)", flush=True)
    # 4. stability across seeds
    S = res["seeds"]
    bands = S[0]["bands"]
    vec = lambda s, k: np.array([s[k][b] for b in bands])
    top4 = lambda v: set(np.argsort(v)[::-1][:4])
    pairs = list(itertools.combinations(range(len(S)), 2))
    res["stability"] = {
        "ig_spearman_pairwise_mean": float(np.mean([spearmanr(vec(S[i], "ig_abs_importance"),
                                                              vec(S[j], "ig_abs_importance")).correlation for i, j in pairs])),
        "occ_spearman_pairwise_mean": float(np.mean([spearmanr(vec(S[i], "occlusion_drop"),
                                                               vec(S[j], "occlusion_drop")).correlation for i, j in pairs])),
        "ig_top4_jaccard_mean": float(np.mean([len(top4(vec(S[i], "ig_abs_importance")) & top4(vec(S[j], "ig_abs_importance")))
                                               / len(top4(vec(S[i], "ig_abs_importance")) | top4(vec(S[j], "ig_abs_importance")))
                                               for i, j in pairs])),
        "occ_top4_jaccard_mean": float(np.mean([len(top4(vec(S[i], "occlusion_drop")) & top4(vec(S[j], "occlusion_drop")))
                                                / len(top4(vec(S[i], "occlusion_drop")) | top4(vec(S[j], "occlusion_drop")))
                                                for i, j in pairs])),
    }
    imp_all = np.stack([vec(s, "ig_abs_importance") / vec(s, "ig_abs_importance").sum() for s in S])
    occ_all = np.stack([vec(s, "occlusion_drop") for s in S])
    res["mean_ig_share"] = dict(zip(bands, np.round(imp_all.mean(0), 4).tolist()))
    res["std_ig_share"] = dict(zip(bands, np.round(imp_all.std(0, ddof=1), 4).tolist()))
    res["mean_occlusion_drop"] = dict(zip(bands, np.round(occ_all.mean(0), 4).tolist()))
    res["std_occlusion_drop"] = dict(zip(bands, np.round(occ_all.std(0, ddof=1), 4).tolist()))
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", nargs="+", default=["B3", "B8"])
    ap.add_argument("--n-ig", type=int, default=2000)
    ap.add_argument("--steps", type=int, default=32)
    ap.add_argument("--n-random", type=int, default=5)
    ap.add_argument("--threads", type=int, default=10)
    ap.add_argument("--max-seeds", type=int, default=99)
    a = ap.parse_args()
    torch.set_num_threads(a.threads)
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    for m in a.models:
        r = analyse(m, a.n_ig, a.steps, a.n_random, a.max_seeds)
        json.dump(r, open(OUT / f"xai_bands_{m}.json", "w"), indent=1)
        S = r["seeds"]
        f = lambda k: (np.mean([s[k] for s in S]), np.std([s[k] for s in S], ddof=1))
        rows.append({"model": m, "seeds": len(S),
                     **{f"{k}_{t}": v for k in ("auc_ig", "auc_ig_least_first", "auc_random", "auc_occlusion_global",
                                                 "spearman_ig_vs_occlusion", "ig_completeness_rel_err_median")
                        for t, v in zip(("mean", "std"), f(k))},
                     **r["stability"],
                     "top_ig_bands": ",".join(sorted(r["mean_ig_share"], key=r["mean_ig_share"].get, reverse=True)[:4]),
                     "top_occ_bands": ",".join(sorted(r["mean_occlusion_drop"], key=r["mean_occlusion_drop"].get,
                                                      reverse=True)[:4])})
    df = pd.DataFrame(rows)
    df.to_csv(OUT / "xai_summary.csv", index=False)
    (OUT / "xai_summary.md").write_text(df.round(4).to_markdown(index=False), encoding="utf-8")
    print(df.round(4).to_string(index=False))


if __name__ == "__main__":
    main()
