# AgriSpec-XAI — summary of all finished runs

Generated 2026-11-29 00:24 by `scripts/summarize_all.py` from 18 EuroSAT and 18 BigEarthNet valid runs. Rerun the script after new runs land; nothing here is edited by hand.

Mean ± sample std over seeds. EuroSAT values in % (test set, 5,400 patches); BigEarthNet values are test-set scores ×100 (119,825 patches, official split). "1 seed" means no spread is available — not a claim.

## Headline: RGB vs band subsets vs 12 bands

Δ = config − reference on the primary metric (EuroSAT test accuracy, BigEarthNet test macro mAP), paired by seed (mean ± std of per-seed differences, number of seeds where the config is higher). "ranges overlap" compares the min–max seed ranges of the two configs; with ≤ 3 seeds, non-overlap is a weak but useful signal, not a test.

### EuroSAT — split `eurosat_grouped_s0`, train fraction 1 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 5 | 96.95 ± 0.19 | 96.65–97.13 | ref | -1.29 ± 0.29 (n=5, 0/5 up); no overlap |
| Compact CNN (B3) | 12 | 5 | 98.24 ± 0.18 | 97.94–98.44 | +1.29 ± 0.29 (n=5, 5/5 up); no overlap | ref |
| CNN-Transformer (B8) | 12 | 5 | 98.04 ± 0.08 | 97.93–98.15 | +1.10 ± 0.25 (n=5, 5/5 up); no overlap | -0.20 ± 0.22 (n=5, 1/5 up); ranges overlap |

### EuroSAT — split `eurosat_random_s0`, train fraction 1 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 1 | 97.48 (1 seed) | 97.48–97.48 | ref | -1.06 (n=1, 0/1 up); overlap n/a (1 seed) |
| Compact CNN (B3) | 12 | 1 | 98.54 (1 seed) | 98.54–98.54 | +1.06 (n=1, 1/1 up); overlap n/a (1 seed) | ref |
| CNN-Transformer (B8) | 12 | 1 | 98.70 (1 seed) | 98.70–98.70 | +1.22 (n=1, 1/1 up); overlap n/a (1 seed) | +0.17 (n=1, 1/1 up); overlap n/a (1 seed) |

### BigEarthNet — split `official`, train fraction 1 — metric: macro_mAP

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| CNN-Transformer, RGB | RGB | 3 | 64.79 ± 0.81 | 63.99–65.62 | ref | -3.69 ± 0.72 (n=3, 0/3 up); no overlap |
| S5 learned gate, k=3 | gate k=3 | 1 | 66.93 (1 seed) | 66.93–66.93 | +2.16 (n=1, 1/1 up); overlap n/a (1 seed) | -2.33 (n=1, 0/1 up); overlap n/a (1 seed) |
| CNN-Transformer, RGB+NIR | RGB+NIR | 3 | 67.23 ± 0.45 | 66.72–67.59 | +2.44 ± 0.59 (n=3, 3/3 up); no overlap | -1.25 ± 0.78 (n=3, 0/3 up); ranges overlap |
| S5 learned gate, k=4 | gate k=4 | 2 | 67.10 ± 1.82 | 65.81–68.38 | +2.72 ± 1.27 (n=2, 2/2 up); no overlap | -1.07 ± 0.28 (n=2, 0/2 up); ranges overlap |
| CNN-Transformer, fixed 6 (gate seed-0 bands) | 6: B01+B04+B05+B8A+B11+B12 | 3 | 67.73 ± 0.90 | 67.20–68.77 | +2.94 ± 0.42 (n=3, 3/3 up); no overlap | -0.76 ± 1.13 (n=3, 1/3 up); ranges overlap |
| S5 learned gate, k=6 | gate k=6 | 3 | 67.16 ± 0.44 | 66.78–67.64 | +2.37 ± 1.14 (n=3, 3/3 up); no overlap | -1.33 ± 1.64 (n=3, 1/3 up); ranges overlap |
| CNN-Transformer, 12 bands | 12 | 3 | 68.49 ± 1.22 | 67.08–69.26 | +3.69 ± 0.72 (n=3, 3/3 up); no overlap | ref |

## Full table

### EuroSAT

| Split | Frac | Model | Bands | Seeds | Test acc | Test macro-F1 | Agri F1 | Val acc | Params (M) | MFLOPs |
|---|---|---|---|---|---|---|---|---|---|---|
| eurosat_grouped_s0 | 1 | Compact CNN (B2) | RGB | 5 (0 1 2 3 4) | 96.95 ± 0.19 | 96.86 ± 0.19 | 96.18 ± 0.36 | 96.60 ± 0.18 | 1.23 | 64.2 |
| eurosat_grouped_s0 | 1 | Compact CNN (B3) | 12 | 5 (0 1 2 3 4) | 98.24 ± 0.18 | 98.18 ± 0.17 | 98.29 ± 0.22 | 98.13 ± 0.19 | 1.23 | 66.8 |
| eurosat_grouped_s0 | 1 | CNN-Transformer (B8) | 12 | 5 (0 1 2 3 4) | 98.04 ± 0.08 | 97.97 ± 0.09 | 97.86 ± 0.17 | 97.98 ± 0.19 | 1.59 | 76.5 |
| eurosat_random_s0 | 1 | Compact CNN (B2) | RGB | 1 (0) | 97.48 (1 seed) | 97.40 (1 seed) | 96.29 (1 seed) | 96.96 (1 seed) | 1.23 | 64.2 |
| eurosat_random_s0 | 1 | Compact CNN (B3) | 12 | 1 (0) | 98.54 (1 seed) | 98.48 (1 seed) | 98.50 (1 seed) | 98.33 (1 seed) | 1.23 | 66.8 |
| eurosat_random_s0 | 1 | CNN-Transformer (B8) | 12 | 1 (0) | 98.70 (1 seed) | 98.66 (1 seed) | 98.63 (1 seed) | 98.37 (1 seed) | 1.59 | 76.5 |

### BigEarthNet

| Split | Frac | Model | Bands | Seeds | Macro mAP | Micro mAP | Macro F1 | Micro F1 | Params (M) | MFLOPs |
|---|---|---|---|---|---|---|---|---|---|---|
| official | 1 | CNN-Transformer, 12 bands | 12 | 3 (0 1 2) | 68.49 ± 1.22 | 84.59 ± 0.69 | 61.92 ± 1.35 | 74.57 ± 0.85 | 1.61 | — |
| official | 1 | CNN-Transformer, fixed 6 (gate seed-0 bands) | 6: B01+B04+B05+B8A+B11+B12 | 3 (0 1 2) | 67.73 ± 0.90 | 83.74 ± 0.50 | 60.01 ± 1.04 | 73.87 ± 0.73 | 1.61 | — |
| official | 1 | CNN-Transformer, RGB | RGB | 3 (0 1 2) | 64.79 ± 0.81 | 82.71 ± 0.46 | 57.10 ± 1.48 | 72.25 ± 0.70 | 1.61 | — |
| official | 1 | CNN-Transformer, RGB+NIR | RGB+NIR | 3 (0 1 2) | 67.23 ± 0.45 | 83.94 ± 0.60 | 60.52 ± 0.84 | 73.80 ± 0.62 | 1.61 | — |
| official | 1 | S5 learned gate, k=3 | gate k=3 | 1 (0) | 66.93 (1 seed) | 83.67 (1 seed) | 57.81 (1 seed) | 73.60 (1 seed) | 1.61 | — |
| official | 1 | S5 learned gate, k=4 | gate k=4 | 2 (0 1) | 67.10 ± 1.82 | 83.42 ± 0.75 | 59.55 ± 1.31 | 73.11 ± 1.18 | 1.61 | — |
| official | 1 | S5 learned gate, k=6 | gate k=6 | 3 (0 1 2) | 67.16 ± 0.44 | 83.67 ± 0.89 | 59.00 ± 1.54 | 73.53 ± 0.86 | 1.61 | — |

### Learned band selections (stability across seeds)

| Dataset | Config | Seeds | Selected bands per seed | Mean pairwise Jaccard |
|---|---|---|---|---|
| BigEarthNet | S5_gate_k3_ben | 1 | s0:B04,B08,B12 | — (1 seed) |
| BigEarthNet | S5_gate_k4_ben | 2 | s0:B04,B8A,B11,B12; s1:B02,B05,B8A,B11 | 0.33 |
| BigEarthNet | S5_gate_k6_ben | 3 | s0:B01,B04,B05,B8A,B11,B12; s1:B02,B04,B05,B08,B11,B12; s2:B01,B03,B04,B06,B08,B11 | 0.39 |

## Excluded runs

| Dataset | Run | Reason |
|---|---|---|
| EuroSAT | `20261112-025952_B8_cnntr_12band_s0_e89993f64f` | early-stopped at epoch 14 under one-cycle LR (D-020) |
| BigEarthNet | `ben_s5_gate_k6/seed_1/metrics.json` | incomplete: 15/20 epochs (time limit) |
| BigEarthNet | `ben_s5_gate_k6/seed_2/metrics.json` | incomplete: 15/20 epochs (time limit) |

BigEarthNet params for gate runs are those of the exported k-channel model. BigEarthNet MFLOPs are not recorded by the Kaggle jobs yet (—).
