"""Aggregate every finished run (EuroSAT + BigEarthNet) into one multi-seed summary.

Reads
  results/results.csv                          EuroSAT runs (one row per run; agri F1 joined from the run's metrics.json)
  results/runs/ben_*/**/metrics.json           BigEarthNet runs (Kaggle outputs)
Writes
  results/summary_all.csv       one row per (dataset, split, train_fraction, config) with n_seeds and mean/std per metric
  results/summary_headline.csv  paired comparisons vs the RGB and 12-band reference of each dataset/split
  results/summary_all.md        both tables in Markdown, plus excluded runs and gate band stability

Idempotent and read-only with respect to runs: rerun whenever new runs land.
    .venv/Scripts/python.exe scripts/summarize_all.py

Exclusion rules
  * EuroSAT: rows whose note starts with "INVALID" (e.g. first B8 run, D-020), rows without a test score, and
    run ids listed in EXCLUDE.
  * BigEarthNet: runs whose mode is not "full", whose epochs_run < epochs_planned (cut by the Kaggle time limit),
    which have no test block, or whose path is listed in EXCLUDE. If the same (config, seed) is present twice,
    the complete one wins; among complete duplicates a "rerun" folder wins, then the newest file.
Std is the sample std (ddof = 1); it is blank when n_seeds = 1.
"""

from __future__ import annotations

import csv
import json
import math
import re
import statistics as st
from datetime import datetime
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "results"
RUNS = RES / "runs"

# Manual exclusions: EuroSAT run id or BigEarthNet metrics path relative to results/runs -> reason
EXCLUDE: dict[str, str] = {
    "20261112-025952_B8_cnntr_12band_s0_e89993f64f": "early-stopped at epoch 14 under one-cycle LR (D-020)",
}

RGB = {"B02", "B03", "B04"}
ALL12 = {"B01", "B02", "B03", "B04", "B05", "B06", "B07", "B08", "B8A", "B09", "B11", "B12"}

EU_METRICS = [("test_acc", "Test acc"), ("test_f1", "Test macro-F1"), ("agri_f1", "Agri F1"), ("val_acc", "Val acc")]
BEN_METRICS = [("macro_mAP", "Macro mAP"), ("micro_mAP", "Micro mAP"), ("macro_f1", "Macro F1"), ("micro_f1", "Micro F1")]
PRIMARY = {"EuroSAT": "test_acc", "BigEarthNet": "macro_mAP"}

# Human-readable names; unknown configs fall back to their raw name
PRETTY = {
    "B2_cnn_rgb": "Compact CNN (B2)",
    "B3_cnn_12band": "Compact CNN (B3)",
    "B8_cnntr_12band": "CNN-Transformer (B8, invalid v1)",
    "B8_cnntr_12band_v2": "CNN-Transformer (B8)",
    "B6_cnn_se_12band": "CNN + SE (B6)",
    "B7_cnn_inputse_12band": "CNN + input SE (B7)",
    "B8_cnntr_rgb_ben": "CNN-Transformer, RGB",
    "B8_cnntr_rgbnir_ben": "CNN-Transformer, RGB+NIR",
    "B8_cnntr_fixed6_ben": "CNN-Transformer, fixed 6 (gate seed-0 bands)",
    "B8_cnntr_12band_ben": "CNN-Transformer, 12 bands",
}


# ---- helpers ---------------------------------------------------------------------------------------------
def fnum(x):
    try:
        v = float(x)
        return None if math.isnan(v) else v
    except (TypeError, ValueError):
        return None


def mean_std(vals):
    vals = [v for v in vals if v is not None]
    if not vals:
        return None, None
    return st.mean(vals), (st.stdev(vals) if len(vals) > 1 else None)


def band_label(bands: list[str] | None, k=None, gate=False) -> str:
    if gate:
        return f"gate k={k}"
    if not bands:
        return "?"
    s = set(bands)
    if s == ALL12:
        return "12"
    if s == RGB:
        return "RGB"
    if s == RGB | {"B08"}:
        return "RGB+NIR"
    return f"{len(bands)}: " + "+".join(bands)


def jaccard_mean(sets):
    pairs = list(combinations(sets, 2))
    if not pairs:
        return None
    return st.mean(len(a & b) / len(a | b) for a, b in pairs)


# ---- EuroSAT ---------------------------------------------------------------------------------------------
def load_eurosat(excluded):
    rows = []
    path = RES / "results.csv"
    if not path.exists():
        return rows
    with open(path, newline="", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            run = r.get("run", "")
            note = (r.get("note") or "").strip()
            if run in EXCLUDE:
                excluded.append(("EuroSAT", run, EXCLUDE[run]))
                continue
            if note.upper().startswith("INVALID"):
                excluded.append(("EuroSAT", run, note))
                continue
            if fnum(r.get("test_acc")) is None:
                excluded.append(("EuroSAT", run, "no test score (incomplete)"))
                continue
            agri = None
            mpath = RUNS / run / "metrics.json"
            if mpath.exists():
                try:
                    agri = json.loads(mpath.read_text(encoding="utf8"))["test"]["agri_from_multiclass"]["f1"]
                except (KeyError, json.JSONDecodeError, TypeError):
                    pass
            bands = (r.get("bands") or "").split("+")
            # gate runs (S5_gate_k4_12band, S6..., S7...) store the *selected* bands per seed; group them by k instead
            gk = re.match(r"S\d+c?_.*?_k(\d+)(?:_|$)", r["name"])
            selected = None
            if gk:
                selected = bands
                if mpath.exists():
                    try:
                        selected = json.loads(mpath.read_text(encoding="utf8")).get("selected_bands") or bands
                    except json.JSONDecodeError:
                        pass
            rows.append({
                "dataset": "EuroSAT",
                "split": r.get("split", ""),
                "train_fraction": fnum(r.get("train_fraction")) or 1.0,
                "label_set": r.get("label_set", ""),
                "config": r["name"],
                "bands": band_label(bands, gk.group(1), True) if gk else band_label(bands),
                "seed": int(float(r["seed"])),
                "run": run,
                "metrics": {"test_acc": fnum(r["test_acc"]), "test_f1": fnum(r["test_f1"]), "agri_f1": agri,
                            "val_acc": fnum(r.get("val_acc"))},
                "params": fnum(r.get("params")),
                "mflops": fnum(r.get("mflops")),
                "selected": selected,
            })
    # if a (config, split, fraction, seed) was rerun, keep the newest run id (ids start with a timestamp)
    best = {}
    for r in rows:
        key = (r["config"], r["split"], r["train_fraction"], r["label_set"], r["seed"])
        if key in best and best[key]["run"] >= r["run"]:
            excluded.append(("EuroSAT", r["run"], f"duplicate of {best[key]['run']}"))
            continue
        if key in best:
            excluded.append(("EuroSAT", best[key]["run"], f"superseded by {r['run']}"))
        best[key] = r
    return list(best.values())


# ---- BigEarthNet -----------------------------------------------------------------------------------------
def load_ben(excluded):
    cands = {}
    for mpath in sorted(RUNS.glob("ben_*/**/metrics.json")):
        rel = mpath.relative_to(RUNS).as_posix()
        if "_incomplete" in rel:
            continue
        try:
            m = json.loads(mpath.read_text(encoding="utf8"))
        except json.JSONDecodeError:
            excluded.append(("BigEarthNet", rel, "unreadable metrics.json"))
            continue
        cfg = {}
        if (mpath.parent / "config.json").exists():
            try:
                cfg = json.loads((mpath.parent / "config.json").read_text(encoding="utf8"))
            except json.JSONDecodeError:
                pass
        reason = None
        if rel in EXCLUDE or rel.rsplit("/metrics.json", 1)[0] in EXCLUDE:
            reason = EXCLUDE.get(rel) or EXCLUDE.get(rel.rsplit("/metrics.json", 1)[0])
        elif m.get("mode", "full") != "full":
            reason = f"mode={m.get('mode')} (not a full run)"
        elif "test" not in m or "macro_mAP" not in m.get("test", {}):
            reason = "no test metrics"
        elif m.get("epochs_planned") and (m.get("epochs_run") or 0) < m["epochs_planned"]:
            reason = f"incomplete: {m.get('epochs_run')}/{m['epochs_planned']} epochs (time limit)"
        if reason:
            excluded.append(("BigEarthNet", rel, reason))
            continue
        gate = "k" in m and "selected_bands" in m
        bands = cfg.get("bands")
        row = {
            "dataset": "BigEarthNet",
            "split": "official",
            "train_fraction": float(cfg.get("train_fraction", 1.0) or 1.0),
            "label_set": "multilabel-19",
            "config": m.get("name") or mpath.parent.parent.name,
            "bands": band_label(bands, m.get("k"), gate),
            "seed": int(m.get("seed", cfg.get("seed", 0))),
            "run": rel.rsplit("/metrics.json", 1)[0],
            "metrics": {k: fnum(m["test"].get(k)) for k, _ in BEN_METRICS},
            "params": fnum(m.get("params_k_channel") if gate else m.get("params")),
            "mflops": fnum(m.get("mflops")) or (fnum((m.get("cost") or {}).get("flops")) or 0) / 1e6 or None,
            "selected": m.get("selected_bands") if gate else None,
            "_mtime": mpath.stat().st_mtime,
        }
        key = (row["config"], row["train_fraction"], row["seed"])
        cands.setdefault(key, []).append(row)
    out = []
    for key, rs in cands.items():
        rs.sort(key=lambda r: ("rerun" in r["run"], r["_mtime"]), reverse=True)
        out.append(rs[0])
        for r in rs[1:]:
            excluded.append(("BigEarthNet", r["run"], f"duplicate seed; using {rs[0]['run']}"))
    return out


# ---- aggregation -----------------------------------------------------------------------------------------
def group(rows):
    g = {}
    for r in rows:
        key = (r["dataset"], r["split"], r["train_fraction"], r["config"], r["bands"])
        g.setdefault(key, []).append(r)
    for rs in g.values():
        rs.sort(key=lambda r: r["seed"])
    return g


DS_ORDER = {"EuroSAT": 0, "BigEarthNet": 1}


def pretty(config):
    if config in PRETTY:
        return PRETTY[config]
    base, _, suffix = config.rpartition("_")
    if suffix in ("random", "geo") and base in PRETTY:  # e.g. B3_cnn_12band_random -> split is shown separately
        return PRETTY[base]
    m = re.match(r"(S\d+c?)_(\w+?)_k(\d+)(_.*)?$", config)
    if m:
        kind = {"S5": "learned gate", "S6": "gate + physics head", "S6c": "gate + control head",
                "S7": "gate + consistency", "S8": "full model"}.get(m.group(1), m.group(2))
        return f"{m.group(1)} {kind}, k={m.group(3)}"
    return config


def summary_rows(groups):
    out = []
    for (ds, split, frac, config, bands), rs in sorted(groups.items(), key=lambda kv: (DS_ORDER.get(kv[0][0], 9), kv[0][1], -kv[0][2], kv[0][3])):
        metric_keys = EU_METRICS if ds == "EuroSAT" else BEN_METRICS
        row = {"dataset": ds, "split": split, "train_fraction": frac, "config": config,
               "model": pretty(config), "bands": bands, "n_seeds": len(rs),
               "seeds": " ".join(str(r["seed"]) for r in rs)}
        for k, _ in metric_keys:
            m, s = mean_std([r["metrics"].get(k) for r in rs])
            row[f"{k}_mean"], row[f"{k}_std"] = m, s
            vals = [r["metrics"].get(k) for r in rs if r["metrics"].get(k) is not None]
            row[f"{k}_min"], row[f"{k}_max"] = (min(vals), max(vals)) if vals else (None, None)
        row["params"] = mean_std([r["params"] for r in rs])[0]
        row["mflops"] = mean_std([r["mflops"] for r in rs])[0]
        sel = [r["selected"] for r in rs if r["selected"]]
        row["selected_bands"] = "; ".join(f"s{r['seed']}:" + ",".join(r["selected"]) for r in rs if r["selected"])
        row["band_jaccard"] = jaccard_mean([set(s) for s in sel]) if len(sel) > 1 else None
        row["runs"] = " ".join(r["run"] for r in rs)
        out.append(row)
    return out


def pick_refs(groups, ds, split, frac):
    """RGB and 12-band references for one dataset/split. EuroSAT: the compact CNN (B2/B3); BEN: CNN-Transformer."""
    pref = {"EuroSAT": ("B2_cnn_rgb", "B3_cnn_12band"), "BigEarthNet": ("B8_cnntr_rgb_ben", "B8_cnntr_12band_ben")}[ds]
    cfgs = {k[3]: k for k in groups if k[:3] == (ds, split, frac)}
    rgb = cfgs.get(pref[0]) or next((k for k in cfgs.values() if k[4] == "RGB"), None)
    full = cfgs.get(pref[1]) or next((k for k in cfgs.values() if k[4] == "12"), None)
    return rgb, full


def paired(a_rows, b_rows, metric):
    a = {r["seed"]: r["metrics"].get(metric) for r in a_rows}
    b = {r["seed"]: r["metrics"].get(metric) for r in b_rows}
    common = sorted(s for s in a if s in b and a[s] is not None and b[s] is not None)
    diffs = [a[s] - b[s] for s in common]
    av = [v for v in a.values() if v is not None]
    bv = [v for v in b.values() if v is not None]
    overlap = None  # undefined when either side has a single seed
    if len(av) > 1 and len(bv) > 1:
        overlap = not (min(av) > max(bv) or max(av) < min(bv))
    unpaired = (st.mean(av) - st.mean(bv)) if av and bv else None
    m, s = mean_std(diffs)
    return {"n_pairs": len(common), "diff_mean": m, "diff_std": s, "diff_unpaired": unpaired,
            "wins": sum(d > 0 for d in diffs), "overlap": overlap}


def headline_rows(groups):
    out = []
    splits = sorted({k[:3] for k in groups}, key=lambda t: (DS_ORDER.get(t[0], 9), t[1], -t[2]))
    for ds, split, frac in splits:
        rgb, full = pick_refs(groups, ds, split, frac)
        metric = PRIMARY[ds]
        keys = [k for k in groups if k[:3] == (ds, split, frac)]
        # order: RGB, then by band count / k, 12-band last
        def order(k):
            b = k[4]
            n = 3 if b == "RGB" else 4 if b == "RGB+NIR" else 12 if b == "12" else int(b.split("=")[1]) if b.startswith("gate") else int(b.split(":")[0]) if b[0].isdigit() else 99
            return (n, b.startswith("gate"), k[3])
        for k in sorted(keys, key=order):
            rs = groups[k]
            m, s = mean_std([r["metrics"].get(metric) for r in rs])
            vals = [r["metrics"].get(metric) for r in rs if r["metrics"].get(metric) is not None]
            row = {"dataset": ds, "split": split, "train_fraction": frac, "config": k[3], "model": pretty(k[3]),
                   "bands": k[4], "metric": metric, "n_seeds": len(rs), "mean": m, "std": s,
                   "min": min(vals) if vals else None, "max": max(vals) if vals else None}
            for tag, ref in (("vs_rgb", rgb), ("vs_12", full)):
                if ref is None or ref == k:
                    continue
                p = paired(rs, groups[ref], metric)
                for kk, vv in p.items():
                    row[f"{tag}_{kk}"] = vv
            out.append(row)
    return out


# ---- output ----------------------------------------------------------------------------------------------
def write_csv(path, rows):
    cols = []
    for r in rows:
        for c in r:
            if c not in cols:
                cols.append(c)
    with open(path, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=cols)
        w.writeheader()
        for r in rows:
            w.writerow({c: ("" if r.get(c) is None else round(r[c], 6) if isinstance(r.get(c), float) else r[c]) for c in cols})


def fmt(m, s, scale=1.0, d=2):
    if m is None:
        return "—"
    if s is None:
        return f"{m * scale:.{d}f} (1 seed)"
    return f"{m * scale:.{d}f} ± {s * scale:.{d}f}"


def fmt_diff(row, tag, scale, d):
    if f"{tag}_n_pairs" not in row:
        return "ref"
    n = row[f"{tag}_n_pairs"]
    if n == 0:
        u = row.get(f"{tag}_diff_unpaired")
        return f"{u * scale:+.{d}f} (unpaired)" if u is not None else "—"
    m, s = row[f"{tag}_diff_mean"], row[f"{tag}_diff_std"]
    txt = f"{m * scale:+.{d}f}" + (f" ± {s * scale:.{d}f}" if s is not None else "")
    txt += f" (n={n}, {row[f'{tag}_wins']}/{n} up)"
    ov = row.get(f"{tag}_overlap")
    txt += "; ranges overlap" if ov else "; no overlap" if ov is not None else "; overlap n/a (1 seed)"
    return txt


def write_md(path, summ, head, excluded, n_runs, stamp):
    L = [f"# AgriSpec-XAI — summary of all finished runs", "",
         f"Generated {stamp} by `scripts/summarize_all.py` from {n_runs['EuroSAT']} EuroSAT and {n_runs['BigEarthNet']} BigEarthNet valid runs. "
         "Rerun the script after new runs land; nothing here is edited by hand.", "",
         "Mean ± sample std over seeds. EuroSAT values in % (test set, 5,400 patches; 5,704 for the geographic split); BigEarthNet values are test-set "
         "scores ×100 (119,825 patches, official split). \"1 seed\" means no spread is available — not a claim.", "",
         "## Headline: RGB vs band subsets vs 12 bands", "",
         "Δ = config − reference on the primary metric (EuroSAT test accuracy, BigEarthNet test macro mAP), paired by seed "
         "(mean ± std of per-seed differences, number of seeds where the config is higher). \"ranges overlap\" compares the "
         "min–max seed ranges of the two configs; with ≤ 3 seeds, non-overlap is a weak but useful signal, not a test.", ""]
    for (ds, split, frac) in sorted({(r["dataset"], r["split"], r["train_fraction"]) for r in head}, key=lambda t: (DS_ORDER.get(t[0], 9), t[1], -t[2])):
        rows = [r for r in head if (r["dataset"], r["split"], r["train_fraction"]) == (ds, split, frac)]
        L += [f"### {ds} — split `{split}`, train fraction {frac:g} — metric: {rows[0]['metric']}", "",
              "| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |", "|---|---|---|---|---|---|---|"]
        for r in rows:
            L.append(f"| {r['model']} | {r['bands']} | {r['n_seeds']} | {fmt(r['mean'], r['std'], 100)} | "
                     f"{100 * r['min']:.2f}–{100 * r['max']:.2f} | {fmt_diff(r, 'vs_rgb', 100, 2)} | {fmt_diff(r, 'vs_12', 100, 2)} |")
        L.append("")
    L += ["## Full table", ""]
    for ds, mkeys in (("EuroSAT", EU_METRICS), ("BigEarthNet", BEN_METRICS)):
        rows = [r for r in summ if r["dataset"] == ds]
        if not rows:
            continue
        L += [f"### {ds}", "", "| Split | Frac | Model | Bands | Seeds | " + " | ".join(l for _, l in mkeys) + " | Params (M) | MFLOPs |",
              "|---|---|---|---|---|" + "---|" * len(mkeys) + "---|---|"]
        for r in rows:
            cells = [fmt(r[f"{k}_mean"], r[f"{k}_std"], 100) for k, _ in mkeys]
            L.append(f"| {r['split']} | {r['train_fraction']:g} | {r['model']} | {r['bands']} | {r['n_seeds']} ({r['seeds']}) | "
                     + " | ".join(cells) + f" | {r['params'] / 1e6:.2f} | " + (f"{r['mflops']:.1f}" if r['mflops'] else "—") + " |")
        L.append("")
    gates = [r for r in summ if r["selected_bands"]]
    if gates:
        L += ["### Learned band selections (stability across seeds)", "", "| Dataset | Config | Seeds | Selected bands per seed | Mean pairwise Jaccard |", "|---|---|---|---|---|"]
        for r in gates:
            j = f"{r['band_jaccard']:.2f}" if r["band_jaccard"] is not None else "— (1 seed)"
            L.append(f"| {r['dataset']} | {r['config']} | {r['n_seeds']} | {r['selected_bands']} | {j} |")
        L.append("")
    L += ["## Excluded runs", "", "| Dataset | Run | Reason |", "|---|---|---|"]
    L += [f"| {d} | `{r}` | {why} |" for d, r, why in excluded]
    L += ["", "BigEarthNet params for gate runs are those of the exported k-channel model. BigEarthNet MFLOPs are not "
          "recorded by the Kaggle jobs yet (—).", ""]
    path.write_text("\n".join(L), encoding="utf-8")


def main():
    excluded: list[tuple[str, str, str]] = []
    rows = load_eurosat(excluded) + load_ben(excluded)
    groups = group(rows)
    summ = summary_rows(groups)
    head = headline_rows(groups)
    stamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    n_runs = {d: sum(r["dataset"] == d for r in rows) for d in ("EuroSAT", "BigEarthNet")}
    write_csv(RES / "summary_all.csv", summ)
    write_csv(RES / "summary_headline.csv", head)
    write_md(RES / "summary_all.md", summ, head, excluded, n_runs, stamp)
    print(f"{stamp}: {n_runs} valid runs, {len(summ)} configs, {len(excluded)} excluded")
    print("wrote", RES / "summary_all.csv", RES / "summary_headline.csv", RES / "summary_all.md")


if __name__ == "__main__":
    main()
