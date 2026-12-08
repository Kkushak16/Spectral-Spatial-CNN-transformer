## 5. Results

We first establish what the extra bands are worth when the split, the model and the seed are controlled (5.1). Against that reference we then test the three components we built: the learned gate (5.2, 5.3), the physics head and the consistency loss (5.4). The architecture controls (5.5) and the cost (5.6) close the section. EuroSAT numbers are test accuracy in % on the grouped split unless stated. BigEarthNet numbers are test scores ×100.

### 5.1 The extra bands help, most when labels are scarce or regions unseen

With the compact CNN held fixed, 12 bands beat RGB on every EuroSAT split, at every training-set size and in every seed (Table 3). The gain is +1.29 ± 0.29 points on the grouped split (5/5 seeds, 95 % interval [+0.93, +1.66]). It is +1.02 ± 0.12 on the random split and +1.85 ± 0.44 on the geographic split. Agricultural F1 (AnnualCrop + PermanentCrop) rises from 96.18 ± 0.36 to 98.29 ± 0.22. The gain on unseen regions is at least as large as on the grouped split, although with three seeds and one geographic split the two gains are not separable.

**Table 3.** Value of the extra bands on EuroSAT: the same compact CNN with RGB (B2) or 12 bands (B3). Δ is the paired per-seed difference, with its 95 % *t*-interval and the number of seeds in which 12 bands are higher.

| Split, training data | Seeds | RGB (B2) | 12 bands (B3) | Δ (12 − RGB) | 95 % interval | Higher |
|---|---|---|---|---|---|---|
| Random, 100 % | 3 | 97.54 ± 0.07 | 98.56 ± 0.08 | +1.02 ± 0.12 | [+0.72, +1.33] | 3/3 |
| Grouped, 100 % | 5 | 96.95 ± 0.19 | 98.24 ± 0.18 | +1.29 ± 0.29 | [+0.93, +1.66] | 5/5 |
| Geographic, 100 % | 3 | 92.57 ± 0.10 | 94.42 ± 0.52 | +1.85 ± 0.44 | [+0.77, +2.93] | 3/3 |
| Grouped, 50 % (9,450) | 3 | 95.50 ± 0.45 | 97.67 ± 0.18 | +2.17 ± 0.45 | [+1.04, +3.29] | 3/3 |
| Grouped, 20 % (3,780) | 3 | 91.54 ± 0.82 | 96.25 ± 0.02 | +4.70 ± 0.84 | [+2.61, +6.80] | 3/3 |
| Grouped, 10 % (1,890) | 3 | 86.94 ± 0.67 | 93.61 ± 0.36 | +6.67 ± 1.03 | [+4.10, +9.24] | 3/3 |

<!-- widths: 25,8,15,15,14,14,9 -->

The split changes the picture more than the model does (Figure 1). Accuracy on the random split is 0.3–0.7 points above the grouped split, which is consistent with the measured leakage. The geographic split costs every model 3.8–4.4 points, and this is the honest estimate of performance in a new region. Label scarcity matters most (Figure 2): the 12-band gain grows from +1.3 points with the full training set to +6.7 points with 10 % of it. With 20 % of the labels, the 12-band CNN (96.25 ± 0.02) is within 0.7 points of the RGB CNN trained on all of them. On EuroSAT's grouped split, spectral input partly substitutes for labelled data.

![Figure 1. Test accuracy of the RGB CNN (B2), 12-band CNN (B3) and CNN–Transformer (B8) on the random, grouped and geographic EuroSAT splits (mean ± std; 3 seeds on random and geographic, 5 on grouped).](../figures/fig_splits.png)
<!-- fig: 3.05 pair -->

![Figure 2. The 12-band advantage over RGB grows as training labels become scarce (EuroSAT grouped split, same compact CNN; 3 seeds, 5 at 100 %).](../figures/fig_lowdata.png)
<!-- fig: 3.05 -->

BigEarthNet confirms the result at scale and with a geographic split by design (Table 4, Figure 3). With the CNN–Transformer, 12 bands raise test macro mAP from 64.79 ± 0.81 to 68.49 ± 1.22: +3.69 ± 0.72 points, higher in 3/3 seeds and on every metric, with a paired interval of [+1.90, +5.48]. The scene bootstrap gives a test-sample interval of [+2.89, +4.54]. Adding only NIR to RGB recovers two thirds of the gain (+2.44 ± 0.59, interval [+0.98, +3.90]). On both datasets, infrared bands make the models almost insensitive to correlated pixel noise. A 3 % noise field costs the RGB model 1.52 ± 0.80 mAP on BigEarthNet and the 12-band model 0.14 ± 0.23 (EuroSAT: Table 9).

**Table 4.** BigEarthNet v2.0, official test split (119,825 patches), CNN–Transformer for every input, 3 seeds each. Δ is the paired difference from RGB. The *k* = 6 gate's seeds 1 and 2 are re-runs after the first attempts hit the GPU time limit; incomplete runs are excluded.

| Input | Bands read | Macro mAP | Micro mAP | Macro F1 | Δ vs RGB (higher) |
|---|---|---|---|---|---|
| RGB | 3 | 64.79 ± 0.81 | 82.71 ± 0.46 | 57.10 ± 1.48 | ref |
| S5 gate, *k* = 3 | 3 | 65.53 ± 1.82 | 82.53 ± 1.30 | 56.54 ± 1.61 | +0.73 ± 1.35 (2/3) |
| F-RGBN (RGB+NIR) | 4 | 67.23 ± 0.45 | 83.94 ± 0.60 | 60.52 ± 0.84 | +2.44 ± 0.59 (3/3) |
| S5 gate, *k* = 4 | 4 | 67.30 ± 1.33 | 83.87 ± 0.94 | 59.93 ± 1.15 | +2.51 ± 0.97 (3/3) |
| S5 gate, *k* = 6 | 6 | 67.16 ± 0.44 | 83.67 ± 0.89 | 59.00 ± 1.54 | +2.37 ± 1.14 (3/3) |
| F-Fix6 (gate seed-0 bands) | 6 | 67.73 ± 0.90 | 83.74 ± 0.50 | 60.01 ± 1.04 | +2.94 ± 0.42 (3/3) |
| All 12 bands (B8) | 12 | 68.49 ± 1.22 | 84.59 ± 0.69 | 61.92 ± 1.35 | +3.69 ± 0.72 (3/3) |

<!-- widths: 26,11,15,15,15,18 -->

![Figure 3. BigEarthNet test macro mAP by input (mean ± std over 3 seeds; orange = learned gate, green = fixed subsets).](../figures/fig_ben_bands.png)
<!-- fig: 3.4 -->

### 5.2 A learned gate does not beat fixed subsets of the same size

If a learned gate is worth its added complexity, it should at least match the fixed subsets it is meant to replace. It does not (Table 5). At *k* = 4 on EuroSAT, the gate (96.73 ± 0.42) is below every fixed four-band input trained on the same backbone. Hand-picked RGB+NIR is 0.88 ± 0.52 points better, higher in 3/3 seeds and with non-overlapping seed ranges (97.48–97.72 vs 96.24–97.02). With three seeds, however, the paired interval [−0.41, +2.17] does not exclude zero. All three random four-band subsets (97.28–97.33, one seed each) score above the gate's best seed. mRMR and PCA-ranked subsets tie with the gate (paired differences +0.09 and +0.12, no effect detected). At *k* = 6 the gate (97.52 ± 0.22) ties with every fixed subset: the mRMR, PCA and random inputs lie between 97.62 and 97.67 on average. A fixed subset trained from the start also varies less across seeds than the gate (standard deviation 0.05–0.12 vs 0.42 at *k* = 4).

**Table 5.** EuroSAT, grouped split: the S5 gate against fixed band subsets of the same size, all on the B8 backbone with the same protocol. F-Rand is three different random subsets with one seed each. Its "±" is therefore not a seed spread, and we report the mean (min–max).

| *k* | Input | Bands | Seeds | Accuracy | Macro-F1 | Agri F1 |
|---|---|---|---|---|---|---|
| 3 | S5 gate | differ per seed | 3 | 96.72 ± 0.10 | 96.62 ± 0.11 | 96.00 ± 0.21 |
| 4 | S5 gate | differ per seed | 3 | 96.73 ± 0.42 | 96.61 ± 0.44 | 96.11 ± 0.93 |
| 4 | F-RGBN | B02 B03 B04 B08 | 3 | **97.61 ± 0.12** | **97.52 ± 0.11** | **97.21 ± 0.36** |
| 4 | F-mRMR | B02 B08 B8A B12 | 3 | 96.82 ± 0.08 | 96.73 ± 0.08 | 95.95 ± 0.13 |
| 4 | F-PCA | B06 B07 B08 B8A | 3 | 96.85 ± 0.05 | 96.74 ± 0.06 | 96.51 ± 0.26 |
| 4 | F-Rand | 3 draws × 1 seed | 3 × 1 | 97.31 (97.28–97.33) | 97.22 (97.18–97.25) | 97.05 (96.72–97.41) |
| 6 | S5 gate | differ per seed | 3 | 97.52 ± 0.22 | 97.44 ± 0.23 | 97.21 ± 0.27 |
| 6 | F-mRMR | B01 B02 B04 B08 B8A B12 | 3 | 97.62 ± 0.12 | 97.54 ± 0.13 | 96.90 ± 0.19 |
| 6 | F-PCA | B02 B06 B07 B08 B8A B11 | 3 | 97.64 ± 0.18 | 97.56 ± 0.20 | 97.60 ± 0.28 |
| 6 | F-Rand | 3 draws × 1 seed | 3 × 1 | 97.67 (97.26–97.91) | 97.57 (97.12–97.82) | 97.42 (97.09–97.77) |
| 12 | B8 (no selection) | all | 5 | 98.04 ± 0.08 | 97.97 ± 0.09 | 97.86 ± 0.17 |

<!-- widths: 5,15,24,8,17,17,14 -->

BigEarthNet shows the same pattern with fewer comparators (Table 4). At *k* = 4 the gate equals RGB+NIR (67.30 ± 1.33 vs 67.23 ± 0.45, paired +0.07 ± 0.88, 2/3 seeds) and has three times its seed spread. At *k* = 6 it is below the fixed set that holds the seed-0 gate's own bands (−0.57 ± 1.07, 1/3 seeds; scene bootstrap −0.57, interval [−1.33, +0.10]). Retraining with the selection removed did no worse. Across the nine gate-versus-fixed-subset comparisons on the two datasets, the gate's mean is lower in eight. In the ninth it is higher by 0.07 mAP, an amount far inside the seed noise.

Selection costs accuracy relative to the full input. On EuroSAT the gate at *k* = 4 is 1.35 ± 0.49 points below its 12-band host (interval [+0.13, +2.56] for B8 − S5). At *k* = 6 it is 0.55 ± 0.27 points below, an interval that includes zero. The plan set a margin of 1.0 point for a *k*-band model relative to 12 bands. The full combination S8 at *k* = 4 lands on that margin: it is 0.94 points below B8 on means and 0.98 ± 0.10 paired (interval [0.74, 1.21]). Fixed RGB+NIR is closer (0.46 ± 0.08 below).

### 5.3 The gate's choices are not reproducible; post-hoc attributions are

A learned band set is often read as an explanation of which bands matter. That reading requires the set to be stable across training runs. It is not (Table 6, Figure 4). No gate configuration on either dataset reaches the planned stability threshold of 0.5 mean pairwise Jaccard. More tellingly, the gate's overlap is no higher than the overlap expected for random subsets of the same size. At *k* = 4 on EuroSAT, the three seeds selected B02-B08-B8A-B12, B04-B07-B09-B11 and B03-B04-B08-B12 (Jaccard 0.16 vs 0.22 expected by chance). Neither auxiliary loss changes this (0.14–0.30). Nor does the geographic split, where the gate and the consistency variant both reach 0.21.

**Table 6.** Stability of band choices across seeds: mean pairwise Jaccard overlap of the selected (gates) or top-4 attributed (IG, occlusion) band sets. "Chance" is the expected overlap of two random *k*-of-12 subsets.

| Method | Dataset | *k* | Seeds | Jaccard | Chance |
|---|---|---|---|---|---|
| S5 gate | EuroSAT / BigEarthNet | 3 | 3 | 0.13 / 0.13 | 0.16 |
| S5 gate | EuroSAT / BigEarthNet | 4 | 3 | 0.16 / 0.27 | 0.22 |
| S5 gate | EuroSAT / BigEarthNet | 6 | 3 | 0.34 / 0.39 | 0.35 |
| S5 gate, geographic split | EuroSAT | 4 | 3 | 0.21 | 0.22 |
| S6 / S6c / S7 / S8 gates | EuroSAT | 4 | 3 | 0.14 / 0.27 / 0.27 / 0.27 | 0.22 |
| S6 / S6c / S7 gates | BigEarthNet | 4 | 3 | 0.30 / 0.21 / 0.27 | 0.22 |
| IG top-4, B3 / B8 | EuroSAT | 4 | 5 (seeds 0–2) | 0.56 (0.51) / 0.63 (0.51) | 0.22 |
| Occlusion top-4, B3 / B8 | EuroSAT | 4 | 5 | 0.61 / 0.72 | 0.22 |

<!-- widths: 26,22,6,13,22,11 -->

The instability has a visible cause. The gate's band probabilities stay close to 0.5 (0.45–0.56 on EuroSAT, 0.35–0.58 on BigEarthNet), so many subsets score almost the same, and the training seed decides among them. Across the four BigEarthNet gate variants at *k* = 4, every seed-0 run picks B04, every seed-1 run picks B02 and every seed-2 run picks B03, whatever the loss. On EuroSAT, all five seed-1 runs pick B04 and B07, and all five seed-2 runs pick B03 and B04. Some regularities do survive across seeds. A short-wave infrared band is present in almost every selection: B11 appears in 8 of 9 BigEarthNet gate runs and B12 in 6 of 9 EuroSAT runs (Figure 4). The data seem to admit many near-equivalent subsets, and the gate, under this recipe, has no means of preferring one over another.

![Figure 4. How often each band was selected across the nine S5 gate runs per dataset (k = 3, 4, 6 × 3 seeds).](../figures/fig_band_frequency.png)
<!-- fig: 4.2 -->

Post-hoc attributions of the 12-band models are stable where the gate is not (Tables 6 and 7, Figure 5). The top-4 IG bands overlap across seeds with Jaccard 0.56 (CNN) and 0.63 (CNN–Transformer). On the gate's three seeds only, both are 0.51, and every seed pair overlaps by at least 0.33, against 0.22 expected by chance. IG and occlusion agree on the ranking (Spearman ρ 0.76–0.84). Both methods name blue (B02), red (B04) and SWIR 2 (B12) among the four most important bands for both models, and the water-vapour band B09 as the least important. Under the deletion test, removing bands in each patch's IG order destroys accuracy far faster than random removal (AUC 0.16 vs 0.40 for the CNN). Removing them in reverse order is far slower (0.63). This holds in every seed and for both models, and a per-patch IG order also beats a single global occlusion order (0.16 vs 0.26). The trained networks therefore rely on a reproducible set of bands, even though the gate does not find a reproducible set to select. Two caveats bound this result. The deletion operator is the mean replacement that IG also uses as its baseline, so the test confirms that IG ranks bands by the model's sensitivity to mean replacement. It is not an operator-independent proof of faithfulness. Test-time deletion is also far from the training distribution: removing one band costs 4–47 points (B12: −47 ± 4 for the CNN), far more than the 1–2 points that separate band subsets trained from scratch.

**Table 7.** Band attributions of the 12-band models on EuroSAT (grouped split, 5 seeds each). Deletion AUC is the area under the accuracy curve as bands are removed (lower = faster destruction).

| Measure | B3 CNN | B8 CNN–Transformer |
|---|---|---|
| Deletion AUC: IG order / random order / reverse IG order | 0.162 ± 0.008 / 0.404 ± 0.010 / 0.627 ± 0.025 | 0.178 ± 0.011 / 0.409 ± 0.015 / 0.659 ± 0.049 |
| Deletion AUC: one global occlusion order | 0.257 ± 0.025 | 0.251 ± 0.010 |
| Spearman ρ, IG vs occlusion ranking | 0.76 ± 0.16 | 0.84 ± 0.07 |
| IG ranking across seeds, mean pairwise ρ | 0.65 | 0.72 |
| Top-4 bands, IG / occlusion | B02 B04 B12 B03 / B12 B02 B04 B08 | B02 B12 B04 B03 / B12 B02 B08 B04 |
| Least important band (both methods) | B09 | B09 |

<!-- widths: 38,31,31 -->

![Figure 5. Left: per-band IG share and occlusion drop for the 12-band CNN. Right: test accuracy as bands are removed in IG order, random order and reverse IG order (mean ± std over 5 seeds).](../figures/fig_xai_bands.png)
<!-- fig: 5.6 -->

### 5.4 The physics head equals its control; radiometric views help against one shift

**Physics guidance.** On both datasets the NDVI/NDMI head performs the same as the control head that predicts non-physical band ratios (Table 8). On EuroSAT the physics head is 0.25 ± 0.60 points *below* the control (1/3 seeds higher), and its agricultural F1 is also lower (95.62 vs 96.23). On BigEarthNet it is 0.24 ± 1.01 mAP above the control, but higher in only 1/3 seeds. Both heads leave the selection as unstable as before (Table 6). At *k* = 3 on BigEarthNet, single-seed runs give 66.84 for the physics head and 66.90 for the control, and both picked B04, B8A and B12. Predicting NDVI and NDMI gives the encoder nothing that predicting arbitrary band ratios does not.

**Table 8.** Auxiliary losses on the *k* = 4 gate (B8 backbone, 3 seeds each). F-RGBN is the fixed four-band reference. S8 was trained on EuroSAT only.

| Variant | EuroSAT accuracy | EuroSAT Agri F1 | BigEarthNet macro mAP | BigEarthNet macro F1 |
|---|---|---|---|---|
| S5 gate | 96.73 ± 0.42 | 96.11 ± 0.93 | 67.30 ± 1.33 | 59.93 ± 1.15 |
| S6 gate + physics head | 96.59 ± 0.62 | 95.62 ± 1.15 | 66.73 ± 0.74 | 58.15 ± 2.11 |
| S6c gate + control head | 96.84 ± 0.11 | 96.23 ± 0.23 | 66.49 ± 1.68 | 59.44 ± 1.63 |
| S7 gate + consistency | 97.08 ± 0.14 | 96.51 ± 0.39 | 67.81 ± 0.67 | 60.25 ± 0.94 |
| S8 gate + physics + consistency | 97.10 ± 0.10 | 96.46 ± 0.07 | — | — |
| F-RGBN (fixed, reference) | 97.61 ± 0.12 | 97.21 ± 0.36 | 67.23 ± 0.45 | 60.52 ± 0.84 |

<!-- widths: 30,17,17,18,18 -->

**Radiometric consistency.** The consistency variant S7 gives the best gated score on both datasets: 97.08 ± 0.14 on EuroSAT and 67.81 ± 0.67 on BigEarthNet. Its gains over the gate alone (+0.35 ± 0.56 and +0.51 ± 0.97, each higher in 2/3 seeds) are within seed noise, and it still trails fixed RGB+NIR on EuroSAT. Adding the physics head (S8) changes nothing (+0.02 ± 0.13 over S7). Its clearer effect is on robustness (Table 9). Under a +10 % gain shift of the raw test images, S7 loses 0.55 ± 0.07 points against 1.23 ± 0.49 for the gate alone (3/3 seeds). The paired interval [−0.38, +1.75] includes zero. This is the one comparison where the original one-standard-deviation rule passes and the paired interval does not, so we rate it consistent but unresolved. S7 also loses less than fixed RGB+NIR at ×1.1 (+0.68 ± 0.24, interval [+0.08, +1.28]), and this comparison is supported. At a −10 % gain shift and under 3 % correlated noise, no effect is detected. In one out of three corruptions, therefore, training with radiometric views measurably reduced the loss. Two qualifications apply. A gain of ×1.1 lies about 3.3 standard deviations from the mean of the training views' gain distribution, so the test is close to what S7 was trained on. And we did not separate the KL consistency term from the augmentation that the second view provides.

**Table 9.** EuroSAT grouped split: clean accuracy and the change in points when the raw test images are corrupted before normalisation (same corruption for every model).

| Model | Seeds | Clean | Gain × 0.9 | Gain × 1.1 | Noise 3 % |
|---|---|---|---|---|---|
| B2 CNN, RGB | 5 | 96.95 ± 0.19 | −2.16 ± 0.49 | −1.30 ± 0.39 | −17.93 ± 1.39 |
| B3 CNN, 12 bands | 5 | 98.24 ± 0.18 | −1.30 ± 0.22 | −1.41 ± 0.26 | −0.05 ± 0.10 |
| B8 CNN–Transformer, 12 bands | 5 | 98.04 ± 0.08 | −1.06 ± 0.15 | −1.09 ± 0.19 | −0.09 ± 0.09 |
| F-RGBN, fixed 4 bands | 3 | 97.61 ± 0.12 | −2.11 ± 0.21 | −1.23 ± 0.19 | −0.73 ± 0.13 |
| S5 gate, *k* = 4 | 3 | 96.73 ± 0.42 | −1.75 ± 1.29 | −1.23 ± 0.49 | −0.44 ± 0.76 |
| S6 gate + physics head | 3 | 96.59 ± 0.62 | −1.64 ± 1.40 | −1.52 ± 0.90 | −0.19 ± 0.33 |
| S6c gate + control head | 3 | 96.84 ± 0.11 | −1.28 ± 0.60 | −1.22 ± 0.77 | −0.33 ± 0.20 |
| S7 gate + consistency | 3 | 97.08 ± 0.14 | −0.81 ± 0.44 | **−0.55 ± 0.07** | −0.27 ± 0.15 |
| S8 gate + physics + consistency | 3 | 97.10 ± 0.10 | −0.49 ± 0.42 | **−0.55 ± 0.24** | −0.04 ± 0.05 |

<!-- widths: 32,8,15,15,15,15 -->

The consistency loss does not help in new regions. On the geographic split, S7 scores 91.65 ± 0.63 and the gate alone 91.72 ± 0.50 (paired −0.07 ± 1.07). Both are about 2.1 points below the 12-band CNN–Transformer (93.79 ± 1.07; B8 − S5 = +2.07 ± 0.57, interval [+0.65, +3.50]). Moving from the grouped to the geographic split costs the *k* = 4 gate 5.0 points and the 12-band models 3.8–4.3 points. The radiometric views vary brightness and band gains. Between European regions, land-cover composition and appearance change instead.

### 5.5 The Transformer adds nothing over an equal-size CNN

The host backbone itself does not earn its place (Table 10). On the grouped split, the CNN–Transformer (98.04 ± 0.08) is 0.20 ± 0.22 points below the plain 12-band CNN (higher in 1/5 seeds), with 29 % more parameters and 15 % more FLOPs. A CNN widened to the same parameter count (B3w, 98.28 ± 0.19) is 0.21 ± 0.23 points above it (interval [−0.37, +0.79]). The Transformer is 0.16 ± 0.01 points above the CNN on the random split (3/3 seeds) and 0.63 ± 1.28 below it on the geographic split. Its one consistent property is a smaller seed spread on the grouped split (0.08 vs 0.18). None of the other additions to the 12-band CNN helps either: SE on features, SE on input bands, extra width and five index channels all have paired differences from B3 between −0.12 and +0.12 points. The plain CNN already extracts what these additions are meant to supply, including NDVI-type contrasts.

**Table 10.** Architecture controls on the EuroSAT grouped split. Δ is the paired difference from the 12-band CNN B3 (seeds in which the model is higher).

| Model | Params | MFLOPs | Seeds | Accuracy | Δ vs B3 |
|---|---|---|---|---|---|
| B3 compact CNN, 12 bands | 1.23 M | 66.8 | 5 | 98.24 ± 0.18 | ref |
| B8 CNN–Transformer | 1.59 M | 76.5 | 5 | 98.04 ± 0.08 | −0.20 ± 0.22 (1/5) |
| B3w CNN widened to B8's size | 1.60 M | 85.0 | 3 | 98.28 ± 0.19 | +0.12 ± 0.37 (1/3) |
| B6 CNN + SE on features | 1.28 M | 66.9 | 3 | 98.04 ± 0.19 | −0.12 ± 0.26 (1/3) |
| B7 CNN + SE on input bands | 1.23 M | 66.9 | 3 | 98.17 ± 0.14 | +0.01 ± 0.14 (2/3) |
| B5 CNN + 5 index channels | 1.23 M | 68.3 | 3 | 98.14 ± 0.20 | −0.02 ± 0.02 (0/3) |

<!-- widths: 32,11,11,8,18,20 -->

### 5.6 Cost: fewer bands read, not less compute

Band selection saves data, not arithmetic (Table 11). Only the first convolution shrinks, so the 4-band CNN–Transformer, which has the same architecture as an exported *k* = 4 gate, takes 2.61 ms per patch against 2.65 ms for 12 bands. In gate form, before export, the model still reads all 12 bands and is slightly slower (2.76 ms). The data saving is also smaller than "4 of 12 bands" suggests. EuroSAT stores every band at 10 m, but at native Sentinel-2 resolution the four 10 m bands carry 72 % of the bytes of a 12-band patch. RGB+NIR therefore saves only 28 % of the data volume. The four-band sets chosen by the EuroSAT gate range from 28 % to 58 % of the native volume, depending on how many 20 m and 60 m bands they contain.

**Table 11.** Cost on EuroSAT (64 × 64 patch). Latency is the median (90th percentile) of 300 forward passes at batch 1 on 10 CPU threads, measured in one session after training. Volume is uint16 bytes per 640 m patch at native resolution (10/20/60 m), computed from the band list.

| Model | Bands read | Params | MFLOPs | Latency, ms | Native volume |
|---|---|---|---|---|---|
| B2 compact CNN, RGB | 3 | 1.23 M | 64.2 | 1.58 (1.87) | 24.6 kB (54 %) |
| B3 compact CNN, 12 bands | 12 | 1.23 M | 66.8 | 1.74 (2.00) | 45.5 kB (100 %) |
| B8 CNN–Transformer, 12 bands | 12 | 1.59 M | 76.5 | 2.65 (3.05) | 45.5 kB (100 %) |
| S5 gate *k* = 4, gate form | 12 | 1.59 M | 74.2 | 2.76 (3.23) | 45.5 kB (100 %) |
| S5 gate *k* = 6, gate form | 12 | 1.59 M | 74.8 | 2.81 (3.24) | 45.5 kB (100 %) |
| 4-band CNN–Transformer (F-RGBN = exported *k* = 4 architecture) | 4 | 1.59 M | 74.2 | 2.61 (3.12) | 32.8 kB (72 %) for RGB+NIR; 12.5–26.6 kB (28–58 %) for the gate's sets |

<!-- widths: 33,9,10,10,14,24 -->
