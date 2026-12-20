"""Check the plan's class-pair predictions (docs/hypotheses_and_plan.md) on the stored EuroSAT confusion matrices.

Reads the grouped-split, full-data runs of B2, B3 and B8 and writes results/confusion_pairs.md.
    python scripts/confusion_pairs.py
"""

import json

import numpy as np
import yaml

from agrispec import PROJECT_ROOT

MODELS = {"B2_cnn_rgb": "CNN, RGB", "B3_cnn_12band": "CNN, 12 bands", "B8_cnntr_12band_v2": "CNN-Transformer, 12 bands"}
PAIRS = [("PermanentCrop", "HerbaceousVegetation"), ("AnnualCrop", "PermanentCrop"), ("AnnualCrop", "Pasture"),
         ("Forest", "HerbaceousVegetation"), ("Industrial", "Residential"), ("Highway", "River"), ("River", "SeaLake")]


def main():
    conf, classes = {m: [] for m in MODELS}, None
    for f in sorted((PROJECT_ROOT / "results/runs").glob("2*/metrics.json")):
        ds = yaml.safe_load((f.parent / "config.yaml").read_text(encoding="utf-8"))["dataset"]
        m = json.loads(f.read_text(encoding="utf-8"))
        if m["name"] in MODELS and "grouped" in ds["split"] and ds.get("train_fraction", 1.0) >= 1:
            conf[m["name"]].append(np.array(m["test"]["confusion"]))
            classes = list(m["test"]["per_class_recall"])
    assert all(len(c) == 5 and all(x.sum() == 5400 for x in c) for c in conf.values()), "expected 5 seeds, 5,400 patches"

    def cell(v):
        return f"{np.mean(v):.1f} ± {np.std(v, ddof=1):.1f}"

    out = ["# Class-pair confusions on the EuroSAT grouped split", "",
           "Test patches confused in either direction, mean ± sample std over 5 seeds (5,400 test patches). "
           "Written by `scripts/confusion_pairs.py`.", "",
           "| Pair | " + " | ".join(MODELS.values()) + " |", "|---|" + "---|" * len(MODELS)]
    for a, b in PAIRS:
        i, j = classes.index(a), classes.index(b)
        out.append(f"| {a} / {b} | " + " | ".join(cell([c[i, j] + c[j, i] for c in conf[m]]) for m in MODELS) + " |")
    out.append("| All errors | " + " | ".join(cell([c.sum() - np.trace(c) for c in conf[m]]) for m in MODELS) + " |")
    path = PROJECT_ROOT / "results/confusion_pairs.md"
    path.write_text("\n".join(out) + "\n", encoding="utf-8")
    print("\n".join(out))


if __name__ == "__main__":
    main()
