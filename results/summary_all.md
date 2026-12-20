# AgriSpec-XAI — summary of all finished runs

Generated 2026-12-20 15:26 by `scripts/summarize_all.py` from 111 EuroSAT and 40 BigEarthNet valid runs. Rerun the script after new runs land; nothing here is edited by hand.

Mean ± sample std over seeds. EuroSAT values in % (test set, 5,400 patches; 5,704 for the geographic split); BigEarthNet values are test-set scores ×100 (119,825 patches, official split). "1 seed" means no spread is available — not a claim.

## Headline: RGB vs band subsets vs 12 bands

Δ = config − reference on the primary metric (EuroSAT test accuracy, BigEarthNet test macro mAP), paired by seed (mean ± std of per-seed differences, number of seeds where the config is higher). "ranges overlap" compares the min–max seed ranges of the two configs; with ≤ 3 seeds, non-overlap is a weak but useful signal, not a test.

### EuroSAT — split `eurosat_geo_s0`, train fraction 1 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 3 | 92.57 ± 0.10 | 92.48–92.67 | ref | -1.85 ± 0.44 (n=3, 0/3 up); no overlap |
| S5 learned gate, k=4 | gate k=4 | 3 | 91.72 ± 0.50 | 91.18–92.16 | -0.85 ± 0.57 (n=3, 0/3 up); no overlap | -2.71 ± 0.80 (n=3, 0/3 up); no overlap |
| S7 gate + consistency, k=4 | gate k=4 | 3 | 91.65 ± 0.63 | 90.92–92.02 | -0.92 ± 0.63 (n=3, 0/3 up); no overlap | -2.78 ± 0.97 (n=3, 0/3 up); no overlap |
| Compact CNN (B3) | 12 | 3 | 94.42 ± 0.52 | 93.83–94.76 | +1.85 ± 0.44 (n=3, 3/3 up); no overlap | ref |
| CNN-Transformer (B8) | 12 | 3 | 93.79 ± 1.07 | 92.65–94.78 | +1.22 ± 1.13 (n=3, 2/3 up); ranges overlap | -0.63 ± 1.28 (n=3, 2/3 up); ranges overlap |

### EuroSAT — split `eurosat_grouped_s0`, train fraction 1 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 5 | 96.95 ± 0.19 | 96.65–97.13 | ref | -1.29 ± 0.29 (n=5, 0/5 up); no overlap |
| S5 learned gate, k=3 | gate k=3 | 3 | 96.72 ± 0.10 | 96.65–96.83 | -0.17 ± 0.34 (n=3, 1/3 up); ranges overlap | -1.44 ± 0.17 (n=3, 0/3 up); no overlap |
| H2_mrmr_k4 | 4: B02+B08+B8A+B12 | 3 | 96.82 ± 0.08 | 96.76–96.91 | -0.07 ± 0.19 (n=3, 1/3 up); ranges overlap | -1.34 ± 0.27 (n=3, 0/3 up); no overlap |
| H2_pca_k4 | 4: B06+B07+B08+B8A | 3 | 96.85 ± 0.05 | 96.81–96.91 | -0.04 ± 0.25 (n=3, 2/3 up); ranges overlap | -1.31 ± 0.16 (n=3, 0/3 up); no overlap |
| H2_random_k4 | 4: B02+B07+B08+B8A | 1 | 97.33 (1 seed) | 97.33–97.33 | +0.69 (n=1, 1/1 up); overlap n/a (1 seed) | -0.91 (n=1, 0/1 up); overlap n/a (1 seed) |
| H2_random_k4 | 4: B03+B05+B08+B09 | 1 | 97.28 (1 seed) | 97.28–97.28 | +0.15 (n=1, 1/1 up); overlap n/a (1 seed) | -0.67 (n=1, 0/1 up); overlap n/a (1 seed) |
| H2_random_k4 | 4: B02+B04+B06+B08 | 1 | 97.33 (1 seed) | 97.33–97.33 | +0.44 (n=1, 1/1 up); overlap n/a (1 seed) | -0.96 (n=1, 0/1 up); overlap n/a (1 seed) |
| H2_rgbn_k4 | RGB+NIR | 3 | 97.61 ± 0.12 | 97.48–97.72 | +0.72 ± 0.31 (n=3, 3/3 up); no overlap | -0.55 ± 0.25 (n=3, 0/3 up); no overlap |
| S5 learned gate, k=4 | gate k=4 | 3 | 96.73 ± 0.42 | 96.24–97.02 | -0.16 ± 0.23 (n=3, 1/3 up); ranges overlap | -1.43 ± 0.54 (n=3, 0/3 up); no overlap |
| S6 gate + physics head, k=4 | gate k=4 | 3 | 96.59 ± 0.62 | 95.87–97.00 | -0.30 ± 0.42 (n=3, 0/3 up); ranges overlap | -1.57 ± 0.73 (n=3, 0/3 up); no overlap |
| S6c gate + control head, k=4 | gate k=4 | 3 | 96.84 ± 0.11 | 96.76–96.96 | -0.05 ± 0.28 (n=3, 2/3 up); ranges overlap | -1.32 ± 0.13 (n=3, 0/3 up); no overlap |
| S7 gate + consistency, k=4 | gate k=4 | 3 | 97.08 ± 0.14 | 97.00–97.24 | +0.19 ± 0.37 (n=3, 2/3 up); ranges overlap | -1.08 ± 0.19 (n=3, 0/3 up); no overlap |
| S8 full model, k=4 | gate k=4 | 3 | 97.10 ± 0.10 | 96.98–97.17 | +0.21 ± 0.25 (n=3, 3/3 up); ranges overlap | -1.06 ± 0.27 (n=3, 0/3 up); no overlap |
| H2_mrmr_k6 | 6: B01+B02+B04+B08+B8A+B12 | 3 | 97.62 ± 0.12 | 97.54–97.76 | +0.73 ± 0.35 (n=3, 3/3 up); no overlap | -0.54 ± 0.19 (n=3, 0/3 up); no overlap |
| H2_pca_k6 | 6: B02+B06+B07+B08+B8A+B11 | 3 | 97.64 ± 0.18 | 97.46–97.81 | +0.75 ± 0.42 (n=3, 3/3 up); no overlap | -0.52 ± 0.12 (n=3, 0/3 up); no overlap |
| H2_random_k6 | 6: B01+B02+B04+B06+B07+B09 | 1 | 97.26 (1 seed) | 97.26–97.26 | +0.61 (n=1, 1/1 up); overlap n/a (1 seed) | -0.98 (n=1, 0/1 up); overlap n/a (1 seed) |
| H2_random_k6 | 6: B02+B03+B04+B07+B08+B09 | 1 | 97.91 (1 seed) | 97.91–97.91 | +0.78 (n=1, 1/1 up); overlap n/a (1 seed) | -0.04 (n=1, 0/1 up); overlap n/a (1 seed) |
| H2_random_k6 | 6: B02+B03+B04+B05+B06+B09 | 1 | 97.85 (1 seed) | 97.85–97.85 | +0.96 (n=1, 1/1 up); overlap n/a (1 seed) | -0.44 (n=1, 0/1 up); overlap n/a (1 seed) |
| S5 learned gate, k=6 | gate k=6 | 3 | 97.52 ± 0.22 | 97.35–97.78 | +0.64 ± 0.29 (n=3, 3/3 up); no overlap | -0.64 ± 0.22 (n=3, 0/3 up); no overlap |
| Compact CNN (B3) | 12 | 5 | 98.24 ± 0.18 | 97.94–98.44 | +1.29 ± 0.29 (n=5, 5/5 up); no overlap | ref |
| B3w_cnn_12band_wide | 12 | 3 | 98.28 ± 0.19 | 98.15–98.50 | +1.40 ± 0.10 (n=3, 3/3 up); no overlap | +0.12 ± 0.37 (n=3, 1/3 up); ranges overlap |
| B5_cnn_12band_indices | 12 | 3 | 98.14 ± 0.20 | 97.91–98.28 | +1.25 ± 0.42 (n=3, 3/3 up); no overlap | -0.02 ± 0.02 (n=3, 0/3 up); ranges overlap |
| CNN + SE (B6) | 12 | 3 | 98.04 ± 0.19 | 97.87–98.24 | +1.15 ± 0.39 (n=3, 3/3 up); no overlap | -0.12 ± 0.26 (n=3, 1/3 up); ranges overlap |
| CNN + input SE (B7) | 12 | 3 | 98.17 ± 0.14 | 98.07–98.33 | +1.28 ± 0.29 (n=3, 3/3 up); no overlap | +0.01 ± 0.14 (n=3, 2/3 up); ranges overlap |
| CNN-Transformer (B8) | 12 | 5 | 98.04 ± 0.08 | 97.93–98.15 | +1.10 ± 0.25 (n=5, 5/5 up); no overlap | -0.20 ± 0.22 (n=5, 1/5 up); ranges overlap |

### EuroSAT — split `eurosat_grouped_s0`, train fraction 0.5 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 3 | 95.50 ± 0.45 | 95.00–95.87 | ref | -2.17 ± 0.45 (n=3, 0/3 up); no overlap |
| Compact CNN (B3) | 12 | 3 | 97.67 ± 0.18 | 97.48–97.83 | +2.17 ± 0.45 (n=3, 3/3 up); no overlap | ref |

### EuroSAT — split `eurosat_grouped_s0`, train fraction 0.2 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 3 | 91.54 ± 0.82 | 90.72–92.37 | ref | -4.70 ± 0.84 (n=3, 0/3 up); no overlap |
| Compact CNN (B3) | 12 | 3 | 96.25 ± 0.02 | 96.22–96.26 | +4.70 ± 0.84 (n=3, 3/3 up); no overlap | ref |

### EuroSAT — split `eurosat_grouped_s0`, train fraction 0.1 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 3 | 86.94 ± 0.67 | 86.24–87.57 | ref | -6.67 ± 1.03 (n=3, 0/3 up); no overlap |
| Compact CNN (B3) | 12 | 3 | 93.61 ± 0.36 | 93.28–94.00 | +6.67 ± 1.03 (n=3, 3/3 up); no overlap | ref |

### EuroSAT — split `eurosat_random_s0`, train fraction 1 — metric: test_acc

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| Compact CNN (B2) | RGB | 3 | 97.54 ± 0.07 | 97.48–97.61 | ref | -1.02 ± 0.12 (n=3, 0/3 up); no overlap |
| Compact CNN (B3) | 12 | 3 | 98.56 ± 0.08 | 98.50–98.65 | +1.02 ± 0.12 (n=3, 3/3 up); no overlap | ref |
| CNN-Transformer (B8) | 12 | 3 | 98.72 ± 0.08 | 98.65–98.81 | +1.19 ± 0.13 (n=3, 3/3 up); no overlap | +0.16 ± 0.01 (n=3, 3/3 up); ranges overlap |

### BigEarthNet — split `official`, train fraction 1 — metric: macro_mAP

| Model | Bands | Seeds | Mean ± std | Seed range | Δ vs RGB | Δ vs 12 bands |
|---|---|---|---|---|---|---|
| CNN-Transformer, RGB | RGB | 3 | 64.79 ± 0.81 | 63.99–65.62 | ref | -3.69 ± 0.72 (n=3, 0/3 up); no overlap |
| resnet50_imagenet_rgb_ben | RGB | 1 | 67.58 (1 seed) | 67.58–67.58 | +2.81 (n=1, 1/1 up); overlap n/a (1 seed) | -1.68 (n=1, 0/1 up); overlap n/a (1 seed) |
| S5 learned gate, k=3 | gate k=3 | 3 | 65.53 ± 1.82 | 63.48–66.93 | +0.73 ± 1.35 (n=3, 2/3 up); ranges overlap | -2.96 ± 0.64 (n=3, 0/3 up); no overlap |
| S6 gate + physics head, k=3 | gate k=3 | 1 | 66.84 (1 seed) | 66.84–66.84 | +2.07 (n=1, 1/1 up); overlap n/a (1 seed) | -2.41 (n=1, 0/1 up); overlap n/a (1 seed) |
| S6c gate + control head, k=3 | gate k=3 | 1 | 66.90 (1 seed) | 66.90–66.90 | +2.13 (n=1, 1/1 up); overlap n/a (1 seed) | -2.36 (n=1, 0/1 up); overlap n/a (1 seed) |
| CNN-Transformer, RGB+NIR | RGB+NIR | 3 | 67.23 ± 0.45 | 66.72–67.59 | +2.44 ± 0.59 (n=3, 3/3 up); no overlap | -1.25 ± 0.78 (n=3, 0/3 up); ranges overlap |
| S5 learned gate, k=4 | gate k=4 | 3 | 67.30 ± 1.33 | 65.81–68.38 | +2.51 ± 0.97 (n=3, 3/3 up); no overlap | -1.18 ± 0.28 (n=3, 0/3 up); ranges overlap |
| S6 gate + physics head, k=4 | gate k=4 | 3 | 66.73 ± 0.74 | 66.15–67.57 | +1.94 ± 0.23 (n=3, 3/3 up); no overlap | -1.75 ± 0.94 (n=3, 0/3 up); ranges overlap |
| S6c gate + control head, k=4 | gate k=4 | 3 | 66.49 ± 1.68 | 64.78–68.13 | +1.70 ± 0.87 (n=3, 3/3 up); ranges overlap | -1.99 ± 0.89 (n=3, 0/3 up); ranges overlap |
| S7 gate + consistency, k=4 | gate k=4 | 3 | 67.81 ± 0.67 | 67.14–68.48 | +3.01 ± 0.14 (n=3, 3/3 up); no overlap | -0.68 ± 0.75 (n=3, 1/3 up); ranges overlap |
| CNN-Transformer, fixed 6 (gate seed-0 bands) | 6: B01+B04+B05+B8A+B11+B12 | 3 | 67.73 ± 0.90 | 67.20–68.77 | +2.94 ± 0.42 (n=3, 3/3 up); no overlap | -0.76 ± 1.13 (n=3, 1/3 up); ranges overlap |
| B8_cnntr_mrmr6_ben | 6: B02+B03+B08+B8A+B11+B12 | 1 | 68.88 (1 seed) | 68.88–68.88 | +4.11 (n=1, 1/1 up); overlap n/a (1 seed) | -0.37 (n=1, 0/1 up); overlap n/a (1 seed) |
| B8_cnntr_pca6_ben | 6: B02+B06+B07+B8A+B11+B12 | 1 | 68.06 (1 seed) | 68.06–68.06 | +3.29 (n=1, 1/1 up); overlap n/a (1 seed) | -1.20 (n=1, 0/1 up); overlap n/a (1 seed) |
| B8_cnntr_random6_ben | 6: B01+B02+B04+B06+B07+B09 | 1 | 66.35 (1 seed) | 66.35–66.35 | +1.58 (n=1, 1/1 up); overlap n/a (1 seed) | -2.91 (n=1, 0/1 up); overlap n/a (1 seed) |
| mobilenet_v3_small_fixed6_ben | 6: B01+B04+B05+B8A+B11+B12 | 1 | 64.67 (1 seed) | 64.67–64.67 | -0.10 (n=1, 0/1 up); overlap n/a (1 seed) | -4.59 (n=1, 0/1 up); overlap n/a (1 seed) |
| S5 learned gate, k=6 | gate k=6 | 3 | 67.16 ± 0.44 | 66.78–67.64 | +2.37 ± 1.14 (n=3, 3/3 up); no overlap | -1.33 ± 1.64 (n=3, 1/3 up); ranges overlap |
| S5 learned gate, k=8 | gate k=8 | 1 | 68.54 (1 seed) | 68.54–68.54 | +3.78 (n=1, 1/1 up); overlap n/a (1 seed) | -0.71 (n=1, 0/1 up); overlap n/a (1 seed) |
| CNN-Transformer, 12 bands | 12 | 3 | 68.49 ± 1.22 | 67.08–69.26 | +3.69 ± 0.72 (n=3, 3/3 up); no overlap | ref |
| efficientnet_b0_12band_ben | 12 | 1 | 68.84 (1 seed) | 68.84–68.84 | +4.07 (n=1, 1/1 up); overlap n/a (1 seed) | -0.42 (n=1, 0/1 up); overlap n/a (1 seed) |
| mobilenet_v3_small_12band_ben | 12 | 1 | 67.02 (1 seed) | 67.02–67.02 | +2.25 (n=1, 1/1 up); overlap n/a (1 seed) | -2.23 (n=1, 0/1 up); overlap n/a (1 seed) |

## Full table

### EuroSAT

| Split | Frac | Model | Bands | Seeds | Test acc | Test macro-F1 | Agri F1 | Val acc | Params (M) | MFLOPs |
|---|---|---|---|---|---|---|---|---|---|---|
| eurosat_geo_s0 | 1 | Compact CNN (B2) | RGB | 3 (0 1 2) | 92.57 ± 0.10 | 91.97 ± 0.13 | 92.62 ± 0.49 | 96.93 ± 0.55 | 1.23 | 64.2 |
| eurosat_geo_s0 | 1 | Compact CNN (B3) | 12 | 3 (0 1 2) | 94.42 ± 0.52 | 94.05 ± 0.50 | 95.96 ± 0.40 | 96.86 ± 0.27 | 1.23 | 66.8 |
| eurosat_geo_s0 | 1 | CNN-Transformer (B8) | 12 | 3 (0 1 2) | 93.79 ± 1.07 | 93.36 ± 1.12 | 95.75 ± 0.29 | 96.46 ± 0.43 | 1.59 | 76.5 |
| eurosat_geo_s0 | 1 | S5 learned gate, k=4 | gate k=4 | 3 (0 1 2) | 91.72 ± 0.50 | 91.15 ± 0.52 | 93.50 ± 1.03 | 95.19 ± 0.54 | 1.59 | 74.2 |
| eurosat_geo_s0 | 1 | S7 gate + consistency, k=4 | gate k=4 | 3 (0 1 2) | 91.65 ± 0.63 | 90.99 ± 0.64 | 93.57 ± 1.02 | 95.69 ± 0.06 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | Compact CNN (B2) | RGB | 5 (0 1 2 3 4) | 96.95 ± 0.19 | 96.86 ± 0.19 | 96.18 ± 0.36 | 96.60 ± 0.18 | 1.23 | 64.2 |
| eurosat_grouped_s0 | 1 | Compact CNN (B3) | 12 | 5 (0 1 2 3 4) | 98.24 ± 0.18 | 98.18 ± 0.17 | 98.29 ± 0.22 | 98.13 ± 0.19 | 1.23 | 66.8 |
| eurosat_grouped_s0 | 1 | B3w_cnn_12band_wide | 12 | 3 (0 1 2) | 98.28 ± 0.19 | 98.24 ± 0.18 | 98.04 ± 0.36 | 98.32 ± 0.27 | 1.60 | 85.0 |
| eurosat_grouped_s0 | 1 | B5_cnn_12band_indices | 12 | 3 (0 1 2) | 98.14 ± 0.20 | 98.08 ± 0.20 | 97.98 ± 0.09 | 98.15 ± 0.19 | 1.23 | 68.3 |
| eurosat_grouped_s0 | 1 | CNN + SE (B6) | 12 | 3 (0 1 2) | 98.04 ± 0.19 | 97.97 ± 0.20 | 97.84 ± 0.18 | 98.02 ± 0.08 | 1.28 | 66.9 |
| eurosat_grouped_s0 | 1 | CNN + input SE (B7) | 12 | 3 (0 1 2) | 98.17 ± 0.14 | 98.11 ± 0.16 | 98.15 ± 0.09 | 98.01 ± 0.19 | 1.23 | 66.9 |
| eurosat_grouped_s0 | 1 | CNN-Transformer (B8) | 12 | 5 (0 1 2 3 4) | 98.04 ± 0.08 | 97.97 ± 0.09 | 97.86 ± 0.17 | 97.98 ± 0.19 | 1.59 | 76.5 |
| eurosat_grouped_s0 | 1 | H2_mrmr_k4 | 4: B02+B08+B8A+B12 | 3 (0 1 2) | 96.82 ± 0.08 | 96.73 ± 0.08 | 95.95 ± 0.13 | 96.67 ± 0.16 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | H2_mrmr_k6 | 6: B01+B02+B04+B08+B8A+B12 | 3 (0 1 2) | 97.62 ± 0.12 | 97.54 ± 0.13 | 96.90 ± 0.19 | 97.65 ± 0.06 | 1.59 | 74.8 |
| eurosat_grouped_s0 | 1 | H2_pca_k4 | 4: B06+B07+B08+B8A | 3 (0 1 2) | 96.85 ± 0.05 | 96.74 ± 0.06 | 96.51 ± 0.26 | 95.80 ± 0.18 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | H2_pca_k6 | 6: B02+B06+B07+B08+B8A+B11 | 3 (0 1 2) | 97.64 ± 0.18 | 97.56 ± 0.20 | 97.60 ± 0.28 | 97.58 ± 0.06 | 1.59 | 74.8 |
| eurosat_grouped_s0 | 1 | H2_random_k4 | 4: B02+B07+B08+B8A | 1 (0) | 97.33 (1 seed) | 97.25 (1 seed) | 97.01 (1 seed) | 96.56 (1 seed) | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | H2_random_k4 | 4: B03+B05+B08+B09 | 1 (1) | 97.28 (1 seed) | 97.18 (1 seed) | 97.41 (1 seed) | 97.19 (1 seed) | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | H2_random_k4 | 4: B02+B04+B06+B08 | 1 (2) | 97.33 (1 seed) | 97.24 (1 seed) | 96.72 (1 seed) | 97.48 (1 seed) | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | H2_random_k6 | 6: B01+B02+B04+B06+B07+B09 | 1 (0) | 97.26 (1 seed) | 97.12 (1 seed) | 97.09 (1 seed) | 97.52 (1 seed) | 1.59 | 74.8 |
| eurosat_grouped_s0 | 1 | H2_random_k6 | 6: B02+B03+B04+B07+B08+B09 | 1 (1) | 97.91 (1 seed) | 97.82 (1 seed) | 97.77 (1 seed) | 97.37 (1 seed) | 1.59 | 74.8 |
| eurosat_grouped_s0 | 1 | H2_random_k6 | 6: B02+B03+B04+B05+B06+B09 | 1 (2) | 97.85 (1 seed) | 97.77 (1 seed) | 97.39 (1 seed) | 97.89 (1 seed) | 1.59 | 74.8 |
| eurosat_grouped_s0 | 1 | H2_rgbn_k4 | RGB+NIR | 3 (0 1 2) | 97.61 ± 0.12 | 97.52 ± 0.11 | 97.21 ± 0.36 | 97.53 ± 0.12 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | S5 learned gate, k=3 | gate k=3 | 3 (0 1 2) | 96.72 ± 0.10 | 96.62 ± 0.11 | 96.00 ± 0.21 | 96.25 ± 0.12 | 1.59 | 73.9 |
| eurosat_grouped_s0 | 1 | S5 learned gate, k=4 | gate k=4 | 3 (0 1 2) | 96.73 ± 0.42 | 96.61 ± 0.44 | 96.11 ± 0.93 | 96.64 ± 0.50 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | S5 learned gate, k=6 | gate k=6 | 3 (0 1 2) | 97.52 ± 0.22 | 97.44 ± 0.23 | 97.21 ± 0.27 | 97.42 ± 0.19 | 1.59 | 74.8 |
| eurosat_grouped_s0 | 1 | S6 gate + physics head, k=4 | gate k=4 | 3 (0 1 2) | 96.59 ± 0.62 | 96.46 ± 0.64 | 95.62 ± 1.15 | 96.14 ± 0.40 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | S6c gate + control head, k=4 | gate k=4 | 3 (0 1 2) | 96.84 ± 0.11 | 96.74 ± 0.11 | 96.23 ± 0.23 | 96.21 ± 0.73 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | S7 gate + consistency, k=4 | gate k=4 | 3 (0 1 2) | 97.08 ± 0.14 | 96.98 ± 0.11 | 96.51 ± 0.39 | 96.67 ± 0.29 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 1 | S8 full model, k=4 | gate k=4 | 3 (0 1 2) | 97.10 ± 0.10 | 97.00 ± 0.09 | 96.46 ± 0.07 | 96.88 ± 0.75 | 1.59 | 74.2 |
| eurosat_grouped_s0 | 0.5 | Compact CNN (B2) | RGB | 3 (0 1 2) | 95.50 ± 0.45 | 95.36 ± 0.47 | 94.35 ± 0.55 | 95.22 ± 0.15 | 1.23 | 64.2 |
| eurosat_grouped_s0 | 0.5 | Compact CNN (B3) | 12 | 3 (0 1 2) | 97.67 ± 0.18 | 97.61 ± 0.19 | 97.51 ± 0.17 | 97.47 ± 0.26 | 1.23 | 66.8 |
| eurosat_grouped_s0 | 0.2 | Compact CNN (B2) | RGB | 3 (0 1 2) | 91.54 ± 0.82 | 91.27 ± 0.87 | 89.69 ± 1.02 | 91.37 ± 0.70 | 1.23 | 64.2 |
| eurosat_grouped_s0 | 0.2 | Compact CNN (B3) | 12 | 3 (0 1 2) | 96.25 ± 0.02 | 96.15 ± 0.04 | 96.19 ± 0.61 | 94.81 ± 0.33 | 1.23 | 66.8 |
| eurosat_grouped_s0 | 0.1 | Compact CNN (B2) | RGB | 3 (0 1 2) | 86.94 ± 0.67 | 86.53 ± 0.71 | 84.98 ± 0.45 | 88.25 ± 0.38 | 1.23 | 64.2 |
| eurosat_grouped_s0 | 0.1 | Compact CNN (B3) | 12 | 3 (0 1 2) | 93.61 ± 0.36 | 93.44 ± 0.37 | 94.37 ± 0.65 | 92.37 ± 0.20 | 1.23 | 66.8 |
| eurosat_random_s0 | 1 | Compact CNN (B2) | RGB | 3 (0 1 2) | 97.54 ± 0.07 | 97.46 ± 0.08 | 96.63 ± 0.30 | 97.06 ± 0.09 | 1.23 | 64.2 |
| eurosat_random_s0 | 1 | Compact CNN (B3) | 12 | 3 (0 1 2) | 98.56 ± 0.08 | 98.50 ± 0.08 | 98.47 ± 0.09 | 98.49 ± 0.15 | 1.23 | 66.8 |
| eurosat_random_s0 | 1 | CNN-Transformer (B8) | 12 | 3 (0 1 2) | 98.72 ± 0.08 | 98.68 ± 0.08 | 98.71 ± 0.13 | 98.30 ± 0.16 | 1.59 | 76.5 |

### BigEarthNet

| Split | Frac | Model | Bands | Seeds | Macro mAP | Micro mAP | Macro F1 | Micro F1 | Params (M) | MFLOPs |
|---|---|---|---|---|---|---|---|---|---|---|
| official | 1 | CNN-Transformer, 12 bands | 12 | 3 (0 1 2) | 68.49 ± 1.22 | 84.59 ± 0.69 | 61.92 ± 1.35 | 74.57 ± 0.85 | 1.61 | — |
| official | 1 | CNN-Transformer, fixed 6 (gate seed-0 bands) | 6: B01+B04+B05+B8A+B11+B12 | 3 (0 1 2) | 67.73 ± 0.90 | 83.74 ± 0.50 | 60.01 ± 1.04 | 73.87 ± 0.73 | 1.61 | — |
| official | 1 | B8_cnntr_mrmr6_ben | 6: B02+B03+B08+B8A+B11+B12 | 1 (0) | 68.88 (1 seed) | 84.37 (1 seed) | 61.53 (1 seed) | 74.54 (1 seed) | 1.61 | — |
| official | 1 | B8_cnntr_pca6_ben | 6: B02+B06+B07+B8A+B11+B12 | 1 (0) | 68.06 (1 seed) | 84.14 (1 seed) | 60.40 (1 seed) | 74.30 (1 seed) | 1.61 | — |
| official | 1 | B8_cnntr_random6_ben | 6: B01+B02+B04+B06+B07+B09 | 1 (0) | 66.35 (1 seed) | 83.54 (1 seed) | 59.30 (1 seed) | 73.69 (1 seed) | 1.61 | — |
| official | 1 | CNN-Transformer, RGB | RGB | 3 (0 1 2) | 64.79 ± 0.81 | 82.71 ± 0.46 | 57.10 ± 1.48 | 72.25 ± 0.70 | 1.61 | — |
| official | 1 | CNN-Transformer, RGB+NIR | RGB+NIR | 3 (0 1 2) | 67.23 ± 0.45 | 83.94 ± 0.60 | 60.52 ± 0.84 | 73.80 ± 0.62 | 1.61 | — |
| official | 1 | S5 learned gate, k=3 | gate k=3 | 3 (0 1 2) | 65.53 ± 1.82 | 82.53 ± 1.30 | 56.54 ± 1.61 | 72.50 ± 1.37 | 1.61 | — |
| official | 1 | S5 learned gate, k=4 | gate k=4 | 3 (0 1 2) | 67.30 ± 1.33 | 83.87 ± 0.94 | 59.93 ± 1.15 | 73.61 ± 1.19 | 1.61 | — |
| official | 1 | S5 learned gate, k=6 | gate k=6 | 3 (0 1 2) | 67.16 ± 0.44 | 83.67 ± 0.89 | 59.00 ± 1.54 | 73.53 ± 0.86 | 1.61 | — |
| official | 1 | S5 learned gate, k=8 | gate k=8 | 1 (0) | 68.54 (1 seed) | 84.90 (1 seed) | 60.47 (1 seed) | 74.75 (1 seed) | 1.61 | — |
| official | 1 | S6 gate + physics head, k=3 | gate k=3 | 1 (0) | 66.84 (1 seed) | 83.58 (1 seed) | 57.96 (1 seed) | 73.59 (1 seed) | 1.61 | — |
| official | 1 | S6 gate + physics head, k=4 | gate k=4 | 3 (0 1 2) | 66.73 ± 0.74 | 83.44 ± 0.78 | 58.15 ± 2.11 | 73.24 ± 1.16 | 1.61 | — |
| official | 1 | S6c gate + control head, k=3 | gate k=3 | 1 (0) | 66.90 (1 seed) | 83.55 (1 seed) | 58.57 (1 seed) | 73.58 (1 seed) | 1.61 | — |
| official | 1 | S6c gate + control head, k=4 | gate k=4 | 3 (0 1 2) | 66.49 ± 1.68 | 83.22 ± 1.37 | 59.44 ± 1.63 | 73.05 ± 1.68 | 1.61 | — |
| official | 1 | S7 gate + consistency, k=4 | gate k=4 | 3 (0 1 2) | 67.81 ± 0.67 | 84.09 ± 0.82 | 60.25 ± 0.94 | 74.20 ± 0.78 | 1.61 | — |
| official | 1 | efficientnet_b0_12band_ben | 12 | 1 (0) | 68.84 (1 seed) | 84.99 (1 seed) | 61.40 (1 seed) | 75.21 (1 seed) | 4.03 | — |
| official | 1 | mobilenet_v3_small_12band_ben | 12 | 1 (0) | 67.02 (1 seed) | 84.03 (1 seed) | 58.89 (1 seed) | 73.64 (1 seed) | 1.54 | — |
| official | 1 | mobilenet_v3_small_fixed6_ben | 6: B01+B04+B05+B8A+B11+B12 | 1 (0) | 64.67 (1 seed) | 83.30 (1 seed) | 56.11 (1 seed) | 72.78 (1 seed) | 1.54 | — |
| official | 1 | resnet50_imagenet_rgb_ben | RGB | 1 (0) | 67.58 (1 seed) | 83.43 (1 seed) | 63.55 (1 seed) | 74.80 (1 seed) | 23.55 | — |

### Learned band selections (stability across seeds)

| Dataset | Config | Seeds | Selected bands per seed | Mean pairwise Jaccard |
|---|---|---|---|---|
| EuroSAT | S5_gate_k4_12band_geo | 3 | s0:B02,B8A,B09,B12; s1:B04,B07,B11,B12; s2:B01,B04,B8A,B11 | 0.21 |
| EuroSAT | S7_gate_cons_k4_12band_geo | 3 | s0:B02,B8A,B09,B12; s1:B04,B07,B09,B12; s2:B01,B04,B8A,B11 | 0.21 |
| EuroSAT | S5_gate_k3_12band | 3 | s0:B02,B05,B8A; s1:B03,B07,B09; s2:B03,B8A,B12 | 0.13 |
| EuroSAT | S5_gate_k4_12band | 3 | s0:B02,B08,B8A,B12; s1:B04,B07,B09,B11; s2:B03,B04,B08,B12 | 0.16 |
| EuroSAT | S5_gate_k6_12band | 3 | s0:B02,B07,B08,B8A,B09,B12; s1:B02,B05,B07,B08,B11,B12; s2:B03,B04,B8A,B09,B11,B12 | 0.34 |
| EuroSAT | S6_gate_physics_k4_12band | 3 | s0:B02,B07,B8A,B12; s1:B04,B07,B09,B11; s2:B03,B04,B05,B8A | 0.14 |
| EuroSAT | S6c_gate_control_k4_12band | 3 | s0:B02,B8A,B09,B12; s1:B04,B07,B11,B12; s2:B03,B04,B8A,B12 | 0.27 |
| EuroSAT | S7_gate_cons_k4_12band | 3 | s0:B02,B8A,B09,B12; s1:B01,B04,B07,B12; s2:B03,B04,B8A,B12 | 0.27 |
| EuroSAT | S8_gate_full_k4_12band | 3 | s0:B02,B08,B09,B12; s1:B04,B07,B11,B12; s2:B03,B04,B08,B12 | 0.27 |
| BigEarthNet | S5_gate_k3_ben | 3 | s0:B04,B08,B12; s1:B02,B8A,B11; s2:B04,B06,B11 | 0.13 |
| BigEarthNet | S5_gate_k4_ben | 3 | s0:B04,B8A,B11,B12; s1:B02,B05,B8A,B11; s2:B03,B05,B08,B11 | 0.27 |
| BigEarthNet | S5_gate_k6_ben | 3 | s0:B01,B04,B05,B8A,B11,B12; s1:B02,B04,B05,B08,B11,B12; s2:B01,B03,B04,B06,B08,B11 | 0.39 |
| BigEarthNet | S5_gate_k8_ben | 1 | s0:B01,B04,B05,B06,B07,B8A,B11,B12 | — (1 seed) |
| BigEarthNet | S6_gate_physics_k3_ben | 1 | s0:B04,B8A,B12 | — (1 seed) |
| BigEarthNet | S6_gate_physics_k4_ben | 3 | s0:B04,B05,B8A,B12; s1:B02,B04,B08,B11; s2:B03,B04,B08,B11 | 0.30 |
| BigEarthNet | S6c_gate_control_k3_ben | 1 | s0:B04,B8A,B12 | — (1 seed) |
| BigEarthNet | S6c_gate_control_k4_ben | 3 | s0:B01,B04,B8A,B11; s1:B02,B05,B09,B11; s2:B03,B05,B08,B11 | 0.21 |
| BigEarthNet | S7_gate_cons_k4_ben | 3 | s0:B04,B8A,B11,B12; s1:B02,B07,B11,B12; s2:B03,B04,B08,B11 | 0.27 |

## Excluded runs

| Dataset | Run | Reason |
|---|---|---|
| EuroSAT | `20261112-025952_B8_cnntr_12band_s0_e89993f64f` | early-stopped at epoch 14 under one-cycle LR (D-020) |
| BigEarthNet | `ben_s5_gate_k6/seed_1/metrics.json` | incomplete: 15/20 epochs (time limit) |
| BigEarthNet | `ben_s5_gate_k6/seed_2/metrics.json` | incomplete: 15/20 epochs (time limit) |

BigEarthNet params for gate runs are those of the exported k-channel model. BigEarthNet MFLOPs are not recorded by the Kaggle jobs yet (—).
