"""Build the result figures for report/AgriSpec_XAI_Research_Report.docx from results/summary_all.csv.

Run from the project root:  .venv/Scripts/python.exe report/make_figures.py
"""
import csv
from collections import Counter
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = Path("report/figures")
OUT.mkdir(parents=True, exist_ok=True)
rows = list(csv.DictReader(open("results/summary_all.csv", encoding="utf-8")))
INK, MUTED, GRID = "#1f2933", "#616e7c", "#e4e7eb"
RGB_C, MS_C, GATE_C, OTHER_C = "#9aa5b1", "#2f6f9f", "#d9822b", "#3e8e5e"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10, "axes.edgecolor": MUTED,
                     "axes.labelcolor": INK, "xtick.color": INK, "ytick.color": INK,
                     "axes.spines.top": False, "axes.spines.right": False})


def get(dataset, config, split=None, frac="1.0"):
    for r in rows:
        if r["dataset"] == dataset and r["config"] == config and (split is None or r["split"] == split) \
                and float(r["train_fraction"]) == float(frac):
            return r
    raise KeyError((dataset, config, split, frac))


# Figure 1: low-data arm (EuroSAT, grouped split)
fr = [0.1, 0.2, 0.5, 1.0]
fig, ax = plt.subplots(figsize=(6.4, 3.6), dpi=200)
for cfg, lab, col in [("B2_cnn_rgb", "Compact CNN, RGB (B2)", RGB_C), ("B3_cnn_12band", "Compact CNN, 12 bands (B3)", MS_C)]:
    m = [float(get("EuroSAT", cfg, "eurosat_grouped_s0", f)["test_acc_mean"]) * 100 for f in fr]
    s = [float(get("EuroSAT", cfg, "eurosat_grouped_s0", f)["test_acc_std"]) * 100 for f in fr]
    ax.errorbar([f * 100 for f in fr], m, yerr=s, marker="o", ms=5, lw=2, color=col, capsize=3, label=lab)
    if cfg == "B3_cnn_12band":
        m3 = m
    else:
        m2 = m
for x, a, b in zip(fr, m2, m3):
    ax.annotate(f"+{b - a:.1f}", (x * 100, (a + b) / 2), xytext=(6, 0), textcoords="offset points",
                fontsize=9, color=INK, va="center")
ax.set_xscale("log"); ax.set_xticks([10, 20, 50, 100]); ax.set_xticklabels(["10 %", "20 %", "50 %", "100 %"])
ax.set_xlabel("Share of the training set used"); ax.set_ylabel("Test accuracy (%)")
ax.grid(axis="y", color=GRID); ax.legend(frameon=False, loc="lower right")
fig.tight_layout(); fig.savefig(OUT / "fig_lowdata.png"); plt.close(fig)

# Figure 2: BigEarthNet macro mAP by input
items = [("B8_cnntr_rgb_ben", "RGB (3)", RGB_C), ("S5_gate_k3_ben", "Gate k=3", GATE_C),
         ("B8_cnntr_rgbnir_ben", "RGB+NIR (4)", OTHER_C), ("S5_gate_k4_ben", "Gate k=4", GATE_C),
         ("S5_gate_k6_ben", "Gate k=6", GATE_C), ("B8_cnntr_fixed6_ben", "Fixed 6", OTHER_C),
         ("B8_cnntr_12band_ben", "All 12", MS_C)]
fig, ax = plt.subplots(figsize=(6.4, 3.6), dpi=200)
for i, (cfg, lab, col) in enumerate(items):
    r = get("BigEarthNet", cfg)
    m, s = float(r["macro_mAP_mean"]) * 100, float(r["macro_mAP_std"]) * 100
    ax.bar(i, m, color=col, width=0.62, yerr=s, capsize=3, error_kw={"ecolor": INK, "lw": 1})
    ax.text(i, m + s + 0.15, f"{m:.1f}", ha="center", fontsize=9, color=INK)
ax.set_xticks(range(len(items))); ax.set_xticklabels([l for _, l, _ in items], fontsize=9)
ax.set_ylim(62, 71); ax.set_ylabel("Test macro mAP (×100)")
ax.grid(axis="y", color=GRID); ax.set_axisbelow(True)
fig.tight_layout(); fig.savefig(OUT / "fig_ben_bands.png"); plt.close(fig)

# Figure 3: how often each band was chosen by the S5 gate (all k, 3 seeds each)
BANDS = ["B01", "B02", "B03", "B04", "B05", "B06", "B07", "B08", "B8A", "B09", "B11", "B12"]
fig, axes = plt.subplots(1, 2, figsize=(6.6, 3.0), dpi=200, sharey=True)
for ax, ds, cfgs in [(axes[0], "EuroSAT", ["S5_gate_k3_12band", "S5_gate_k4_12band", "S5_gate_k6_12band"]),
                     (axes[1], "BigEarthNet", ["S5_gate_k3_ben", "S5_gate_k4_ben", "S5_gate_k6_ben"])]:
    c = Counter()
    for cfg in cfgs:
        for part in get(ds, cfg)["selected_bands"].split(";"):
            c.update(part.split(":")[1].strip().split(","))
    ax.bar(range(12), [c[b] for b in BANDS], color=GATE_C, width=0.7)
    ax.set_xticks(range(12)); ax.set_xticklabels(BANDS, rotation=90, fontsize=8)
    ax.set_title(f"{ds} (9 gate runs)", fontsize=10, color=INK)
    ax.grid(axis="y", color=GRID); ax.set_axisbelow(True)
axes[0].set_ylabel("Times selected")
fig.tight_layout(); fig.savefig(OUT / "fig_band_frequency.png"); plt.close(fig)

# Figure 4: EuroSAT split comparison
splits = [("eurosat_random_s0", "Random"), ("eurosat_grouped_s0", "Grouped"), ("eurosat_geo_s0", "Geographic")]
models = [("B2_cnn_rgb", "RGB CNN (B2)", RGB_C), ("B3_cnn_12band", "12-band CNN (B3)", MS_C),
          ("B8_cnntr_12band_v2", "CNN-Transformer (B8)", OTHER_C)]
fig, ax = plt.subplots(figsize=(6.4, 3.4), dpi=200)
w = 0.26
for j, (cfg, lab, col) in enumerate(models):
    for i, (sp, _) in enumerate(splits):
        name = cfg + {"eurosat_random_s0": "_random", "eurosat_geo_s0": "_geo"}.get(sp, "")
        r = get("EuroSAT", name, sp)
        m, s = float(r["test_acc_mean"]) * 100, float(r["test_acc_std"]) * 100
        ax.bar(i + (j - 1) * w, m, w, color=col, yerr=s, capsize=2, error_kw={"ecolor": INK, "lw": 1},
               label=lab if i == 0 else None)
ax.set_xticks(range(3)); ax.set_xticklabels([l for _, l in splits])
ax.set_ylim(90, 100); ax.set_ylabel("Test accuracy (%)"); ax.grid(axis="y", color=GRID); ax.set_axisbelow(True)
ax.legend(frameon=False, ncol=3, fontsize=8, loc="upper center", bbox_to_anchor=(0.5, 1.12))
fig.tight_layout(); fig.savefig(OUT / "fig_splits.png"); plt.close(fig)
print("figures written to", OUT)
