## 5. Results and discussion

We first measure what the bands are worth, then test each component against that reference. EuroSAT numbers are test accuracy in % on the grouped split unless stated; BigEarthNet numbers are test scores ×100.

### 5.1 The extra bands help, most when labels are scarce or regions unseen

With the model held fixed, 12 bands beat RGB in every split, at every label fraction, on both datasets and in every seed (Table 3). On the EuroSAT grouped split the gain is +1.29 ± 0.29 points, and agricultural F1 (AnnualCrop + PermanentCrop) rises from 96.18 to 98.29. The gain on unseen regions (+1.85) is at least as large, although with three seeds the two gains are not separable. Label scarcity matters most (Figure 3). The gain grows to +6.7 points with 10 % of the labels, and with 20 % of the labels the 12-band CNN (96.25) is within 0.7 points of the RGB CNN trained on all of them. Half of the grouped-split gain comes from one class pair: confusions between PermanentCrop and HerbaceousVegetation fall from 40.8 to 6.2 of 5,400 test patches, out of a total fall from 164.8 to 95.0 errors. On BigEarthNet, 12 bands add 3.69 macro-mAP points; the scene bootstrap gives [+2.89, +4.54]. Adding NIR alone recovers two thirds of this gain (67.23 ± 0.45, +2.44 ± 0.59). The split changes the picture more than the model does (Figure 2). The random split is 0.3–0.7 points more optimistic than the grouped split, consistent with the measured leakage. The geographic split costs every model 3.8–4.4 points, part of which may come from its different class mix.

**Table 3.** Value of the extra bands with the model held fixed (EuroSAT: compact CNN B2 vs B3; BigEarthNet: CNN–Transformer B8 with RGB vs 12 bands). Δ is the paired per-seed difference with its 95 % *t*-interval; the last column counts the seeds in which 12 bands are higher.

| Dataset, split, training data | Seeds | RGB | 12 bands | Δ (12 − RGB) [95 % interval] | Higher |
|---|---|---|---|---|---|
| EuroSAT random, 100 % | 3 | 97.54 ± 0.07 | 98.56 ± 0.08 | +1.02 ± 0.12 [+0.72, +1.33] | 3/3 |
| EuroSAT grouped, 100 % | 5 | 96.95 ± 0.19 | 98.24 ± 0.18 | +1.29 ± 0.29 [+0.93, +1.66] | 5/5 |
| EuroSAT geographic, 100 % | 3 | 92.57 ± 0.10 | 94.42 ± 0.52 | +1.85 ± 0.44 [+0.77, +2.93] | 3/3 |
| EuroSAT grouped, 50 % | 3 | 95.50 ± 0.45 | 97.67 ± 0.18 | +2.17 ± 0.45 [+1.04, +3.29] | 3/3 |
| EuroSAT grouped, 20 % | 3 | 91.54 ± 0.82 | 96.25 ± 0.02 | +4.70 ± 0.84 [+2.61, +6.80] | 3/3 |
| EuroSAT grouped, 10 % | 3 | 86.94 ± 0.67 | 93.61 ± 0.36 | +6.67 ± 1.03 [+4.10, +9.24] | 3/3 |
| BigEarthNet, official (macro mAP) | 3 | 64.79 ± 0.81 | 68.49 ± 1.22 | +3.69 ± 0.72 [+1.90, +5.48] | 3/3 |

<!-- widths: 30,8,15,15,24,8 -->

![Figure 2. EuroSAT test accuracy of the RGB CNN (B2), 12-band CNN (B3) and CNN–Transformer (B8) on the random, grouped and geographic splits (mean ± std; 3 seeds, 5 on grouped).](../figures/fig_splits.png)
<!-- fig: 3.25 pair -->

![Figure 3. The 12-band advantage over RGB grows as training labels become scarce (EuroSAT grouped split, same compact CNN; 3 seeds, 5 at 100 %).](../figures/fig_lowdata.png)
<!-- fig: 3.25 -->

### 5.2 A learned gate has no resolved advantage over fixed subsets of the same size

The gate shows no advantage over fixed subsets (Table 4), although with three seeds the paired intervals resolve none of the differences. At *k* = 4 on EuroSAT, the gate's mean (96.73 ± 0.42) is below that of every fixed four-band input trained on the same backbone. Hand-picked RGB+NIR is 0.88 ± 0.52 points better in 3/3 seeds, with non-overlapping seed ranges (97.48–97.72 vs 96.24–97.02). The paired interval [−0.41, +2.17] still includes zero. All three random four-band subsets (97.28–97.33, one seed each) score above the gate's best seed. mRMR and PCA subsets tie with the gate (+0.09 and +0.12; no effect detected). At *k* = 6, the gate (97.52 ± 0.22) ties with the fixed subsets (97.62–97.67 on average); one of the three random subsets (97.26) scores below all three gate seeds. On BigEarthNet at *k* = 4, the gate equals RGB+NIR (paired +0.07 ± 0.88, 2/3 seeds) with three times its seed spread. At *k* = 6, it is below the fixed set made of its own seed-0 bands (−0.57 ± 1.07; bootstrap [−1.33, +0.10]). Across the nine gate-versus-fixed comparisons, the gate's mean is lower in eight and higher by 0.07 mAP in the ninth, far inside the seed noise. This count is descriptive, because the comparisons share the same gate runs.

Single-seed BigEarthNet runs at *k* = 6, which are not in that count, point both ways. The mRMR and PCA subsets (68.88 and 68.06) score above all three gate seeds (66.78–67.64). The random subset (66.35) scores below them. It has no SWIR band and neither B08 nor B8A, and the same subset was the weakest random draw on EuroSAT. A simple filter or a sensible hand-picked set is enough, but not every subset is. With *k* = 8 the gate reaches 68.54, against 69.26 for the 12-band model at the same seed; no fixed eight-band control was run.

Selection costs accuracy and saves little. Against its own 12-band host, the gate at *k* = 4 loses 1.35 ± 0.49 points (interval [+0.13, +2.56]). At *k* = 6 it loses 0.55 ± 0.27, an interval that includes zero. The plan set a 1.0-point margin for *k*-band models, and the full combination S8 lands on it: 0.94 points below B8 on means and +0.98 ± 0.10 [+0.74, +1.21] paired. Fixed RGB+NIR is closer (0.46 ± 0.08). Compute barely changes, because only the first convolution shrinks. The 4-band CNN–Transformer, which has the architecture of an exported *k* = 4 gate, takes 2.61 ms per patch against 2.65 ms with 12 bands (median of 300 CPU passes at batch 1). The data saving is also smaller than "4 of 12" suggests. At native 10/20/60 m resolution, a 640 m patch holds 45.5 kB (uint16) for 12 bands and 32.8 kB (72 %) for RGB+NIR. The gate's four-band sets range from 28 % to 58 %, depending on how many 20 m and 60 m bands they contain. Fixed six-band sets can also be cheaper than RGB+NIR at similar accuracy: 54 % for F-PCA on EuroSAT and 36 % for F-Fix6.

**Table 4.** The S5 gate against fixed band subsets of the same size, all on the B8 backbone (3 seeds unless stated). F-Rand is three different random subsets with one seed each, reported as mean (min–max). Filter rankings were computed per dataset, so the bands differ. — means not run. BigEarthNet gate *k* = 6 seeds 1–2 are re-runs after a GPU time-limit failure.

| *k* | Input (bands) | EuroSAT accuracy | BigEarthNet macro mAP |
|---|---|---|---|
| 3 | S5 gate (differs per seed) | 96.72 ± 0.10 | 65.53 ± 1.82 |
| 4 | S5 gate (differs per seed) | 96.73 ± 0.42 | 67.30 ± 1.33 |
| 4 | F-RGBN (B02 B03 B04 B08) | 97.61 ± 0.12 | 67.23 ± 0.45 |
| 4 | F-mRMR (B02 B08 B8A B12) / F-PCA (B06 B07 B08 B8A) | 96.82 ± 0.08 / 96.85 ± 0.05 | — |
| 4 | F-Rand, 3 draws × 1 seed | 97.31 (97.28–97.33) | — |
| 6 | S5 gate (differs per seed) | 97.52 ± 0.22 | 67.16 ± 0.44 |
| 6 | F-mRMR (B01 B02 B04 B08 B8A B12; BigEarthNet: B02 B03 B08 B8A B11 B12) | 97.62 ± 0.12 | 68.88 (1 seed) |
| 6 | F-PCA (B02 B06 B07 B08 B8A B11; BigEarthNet: B02 B06 B07 B8A B11 B12) | 97.64 ± 0.18 | 68.06 (1 seed) |
| 6 | F-Rand, 3 draws × 1 seed (BigEarthNet: B01 B02 B04 B06 B07 B09) | 97.67 (97.26–97.91) | 66.35 (1 seed) |
| 6 | F-Fix6 (gate seed-0: B01 B04 B05 B8A B11 B12) | — | 67.73 ± 0.90 |
| 8 | S5 gate (B01 B04 B05 B06 B07 B8A B11 B12) | — | 68.54 (1 seed) |
| 12 | B8, all bands | 98.04 ± 0.08 (5 seeds) | 68.49 ± 1.22 |

<!-- widths: 5,56,22,17 -->

### 5.3 The gate's choices are not reproducible; post-hoc attributions are

A learned band set can serve as an explanation only if it is stable across training runs. It is not (Table 5). No gate configuration reaches the planned threshold of 0.5 mean pairwise Jaccard. More tellingly, every gate's overlap is close to the overlap expected for random subsets of the same size. Neither auxiliary loss nor the geographic split changes this. Flat scores are only part of the cause. Band probabilities stay fairly close to 0.5 on EuroSAT (0.41–0.65 over the nine S5 runs) but spread widely on BigEarthNet (0.21–0.85), and the decisive *k* = 3 gates there still disagree across seeds (Jaccard 0.13). Across the four BigEarthNet gate variants at *k* = 4, every seed-0 run picks B04, every seed-1 run B02 and every seed-2 run B03, whatever the loss. Some regularities survive: a SWIR band appears in 7 of the 9 EuroSAT and all 9 BigEarthNet S5 selections, with B11 in 8 of 9 BigEarthNet runs and B12 in 6 of 9 EuroSAT runs.

**Table 5.** Stability across seeds: mean pairwise Jaccard overlap of selected (gates) or top-4 attributed (IG, occlusion) band sets. "Chance" is the expected overlap of two random *k*-of-12 subsets.

| Method | *k* | EuroSAT | BigEarthNet | Chance |
|---|---|---|---|---|
| S5 gate, 3 seeds | 3 / 4 / 6 | 0.13 / 0.16 / 0.34 | 0.13 / 0.27 / 0.39 | 0.16 / 0.22 / 0.35 |
| S6 / S6c / S7 gates, 3 seeds | 4 | 0.14 / 0.27 / 0.27 | 0.30 / 0.21 / 0.27 | 0.22 |
| S8 gate; S5 and S7 on the geographic split | 4 | 0.27; 0.21 and 0.21 | — | 0.22 |
| IG top-4, B3 / B8, 5 seeds (seeds 0–2) | 4 | 0.56 (0.51) / 0.63 (0.51) | — | 0.22 |
| Occlusion top-4, B3 / B8, 5 seeds | 4 | 0.61 / 0.72 | — | 0.22 |

<!-- widths: 36,9,20,18,17 -->

Post-hoc attributions of the 12-band models are stable where the gate is not (Figure 4). Their top-4 IG sets overlap with Jaccard 0.56 (CNN) and 0.63 (CNN–Transformer), and 0.51 for both on the gate's three seeds. Every seed pair overlaps by at least 0.33, against 0.22 by chance. IG and occlusion agree on the ranking (Spearman ρ 0.76 ± 0.16 and 0.84 ± 0.07). Both name blue (B02), red (B04) and SWIR 2 (B12) among the top four for both models, and the water-vapour band B09 as the least important. Removing bands in each patch's IG order destroys accuracy far faster than random removal: the deletion AUC is 0.162 ± 0.008 vs 0.404 ± 0.010 for the CNN and 0.178 vs 0.409 for the CNN–Transformer. Reverse-order removal is far slower (0.63 and 0.66), and per-patch IG order also beats one global occlusion order (0.16 vs 0.26). Two caveats apply: the deletion operator is the mean replacement that IG also uses as its baseline, so faithfulness is shown for that operator only, and test-time deletion is out of distribution.

### 5.4 The physics head equals its control; radiometric views help against one shift

On both datasets, the NDVI/NDMI head performs the same as the control head that predicts non-physical ratios (Table 6). On EuroSAT it is 0.25 ± 0.60 points *below* the control (higher in 1/3 seeds), and its agricultural F1 is lower too (95.62 vs 96.23). On BigEarthNet it is 0.24 ± 1.01 above (1/3 seeds). Single-seed BigEarthNet runs at *k* = 3 also tie (66.84 vs 66.90).

![Figure 4. Left: per-band IG share and occlusion drop for the 12-band CNN. Right: test accuracy as bands are removed in IG order, random order and reverse IG order (mean ± std over 5 seeds).](../figures/fig_xai_bands.png)
<!-- fig: 4.3 -->

S7 and S8 give the best gated scores (EuroSAT 97.08 and 97.10; S8 was not run on BigEarthNet). S7's gains over the gate alone (+0.35 ± 0.56 on EuroSAT and +0.51 ± 0.97 on BigEarthNet, each 2/3 seeds) are within noise, and it still trails fixed RGB+NIR on EuroSAT. Adding the physics head (S8) changes nothing (+0.02 ± 0.13). Its clearer effect is on robustness. Under a +10 % gain shift of the raw test images, S7 loses 0.55 ± 0.07 points against 1.23 ± 0.49 for the gate alone, a smaller loss in all three seeds. The paired interval [−0.38, +1.75] includes zero, so this is consistent but unresolved. Against fixed RGB+NIR, the reduction (+0.68 ± 0.24, interval [+0.08, +1.28]) is supported, but the interval is not corrected for multiple comparisons and the two models use different bands. Under a −10 % gain shift and 3 % correlated noise, no effect is detected. The ×1.1 shift lies about 3.3 σ from the mean of the training views' gain, so it is close to what S7 was trained on, and the KL term was not separated from the augmentation that the second view provides. Radiometric views do not help in new regions. On the geographic split, S7 scores 91.65 ± 0.63 and the gate 91.72 ± 0.50 (paired −0.07 ± 1.07), both about 2.1 points below the 12-band CNN–Transformer (93.79 ± 1.07).

**Table 6.** Auxiliary losses at *k* = 4 (B8 backbone) and the reference models: clean scores, and the change in EuroSAT accuracy (points) when the raw test images are corrupted before normalisation. Seeds: 5 for B2, B3 and B8 on EuroSAT, 3 otherwise. S8 was trained on EuroSAT only; B2 and B3 are EuroSAT models.

| Model | EuroSAT accuracy | BigEarthNet mAP | Gain × 0.9 | Gain × 1.1 | Noise 3 % |
|---|---|---|---|---|---|
| B2 CNN, RGB | 96.95 ± 0.19 | — | −2.16 ± 0.49 | −1.30 ± 0.39 | −17.93 ± 1.39 |
| B3 CNN, 12 bands | 98.24 ± 0.18 | — | −1.30 ± 0.22 | −1.41 ± 0.26 | −0.05 ± 0.10 |
| B8 CNN–Transformer, 12 bands | 98.04 ± 0.08 | 68.49 ± 1.22 | −1.06 ± 0.15 | −1.09 ± 0.19 | −0.09 ± 0.09 |
| F-RGBN, fixed 4 bands | 97.61 ± 0.12 | 67.23 ± 0.45 | −2.11 ± 0.21 | −1.23 ± 0.19 | −0.73 ± 0.13 |
| S5 gate | 96.73 ± 0.42 | 67.30 ± 1.33 | −1.75 ± 1.29 | −1.23 ± 0.49 | −0.44 ± 0.76 |
| S6 gate + physics head | 96.59 ± 0.62 | 66.73 ± 0.74 | −1.64 ± 1.40 | −1.52 ± 0.90 | −0.19 ± 0.33 |
| S6c gate + control head | 96.84 ± 0.11 | 66.49 ± 1.68 | −1.28 ± 0.60 | −1.22 ± 0.77 | −0.33 ± 0.20 |
| S7 gate + consistency | 97.08 ± 0.14 | 67.81 ± 0.67 | −0.81 ± 0.44 | −0.55 ± 0.07 | −0.27 ± 0.15 |
| S8 gate + physics + consistency | 97.10 ± 0.10 | — | −0.49 ± 0.42 | −0.55 ± 0.24 | −0.04 ± 0.05 |

<!-- widths: 30,15,15,13,13,14 -->

### 5.5 The Transformer adds nothing over an equal-size CNN

The host backbone does not earn its place. On the grouped split, B8 (98.04 ± 0.08) is 0.20 ± 0.22 points below the plain 12-band CNN (1/5 seeds higher), with 29 % more parameters and 15 % more FLOPs. A CNN widened to the same size (B3w, 98.28 ± 0.19) is 0.21 ± 0.23 above B8 (interval [−0.37, +0.79]). B8 is 0.16 ± 0.01 above the CNN on the random split and 0.63 ± 1.28 below it on the geographic split. Feature SE (B6, 98.04 ± 0.19), input-band SE (B7, 98.17 ± 0.14), extra width (B3w) and five index channels (B5, 98.14 ± 0.20) all have paired differences from B3 between −0.12 and +0.12 points. The plain CNN already extracts what these additions supply, including NDVI-type contrasts. B3w matches B8 in parameters, not in compute (85.0 vs 76.5 MFLOPs), and no plain compact CNN was run on BigEarthNet, so this verdict holds for EuroSAT only.

**Standard backbones.** Table 7 places the host among standard networks [@resnet; @effnet; @mnv3]. From scratch on 12 bands, EfficientNet-B0 scores like B8 with 2.5 times the parameters, and MobileNetV3-Small scores lower at about the same size. The compact host is thus a fair choice, but not a more accurate one. The ImageNet-pretrained ResNet-50 reaches 67.58 on RGB alone, so a large pretrained RGB model can recover much of the gap that we attribute to the extra bands.

**Table 7.** Reference backbones on BigEarthNet (official split, 20 epochs). B8 rows are 3-seed means; the others are single runs.

| Model | Bands | Parameters | Macro mAP | Micro mAP |
|---|---|---|---|---|
| B8 CNN–Transformer, from scratch | RGB / 12 | 1.61 M | 64.79 ± 0.81 / 68.49 ± 1.22 | 82.71 ± 0.46 / 84.59 ± 0.69 |
| ResNet-50, ImageNet-pretrained | RGB | 23.5 M | 67.58 | 83.43 |
| EfficientNet-B0, from scratch | 12 | 4.0 M | 68.84 | 84.99 |
| MobileNetV3-Small, from scratch | F-Fix6 / 12 | 1.5 M | 64.67 / 67.02 | 83.30 / 84.03 |

<!-- widths: 30,11,12,24,23 -->

### 5.6 What the results mean

Table 8 gives one verdict per question. **The value is in the bands.** Their benefit is largest when labels are scarce, and at least as large in new regions: the settings that random-split, full-data benchmarks hide. **Learning the selection does not pay.** Several subsets with NIR or SWIR bands perform similarly, which may leave a selector little to find; we did not test this explanation. Bands still matter: full-band networks rely on a consistent core of blue, red and SWIR 2. **Physics-named targets act as generic auxiliary targets.** A plausible but untested explanation is that a 12-band CNN already computes such contrasts.

**Table 8.** One verdict per question. Δ is the paired per-seed difference [95 % interval] (seeds in which the first model is higher).

| Question (plan ID) | Key comparison | Δ [95 % interval] (higher) | Verdict |
|---|---|---|---|
| Do the extra bands help? (H1) | B3 − B2 grouped; 10 % labels; BigEarthNet B8 12 − RGB | +1.29 [+0.93, +1.66] (5/5); +6.67 [+4.10, +9.24] (3/3); +3.69 [+1.90, +5.48] (3/3) | supported on both datasets |
| Does the gate beat fixed subsets? (H2) | F-RGBN − S5, EuroSAT *k* = 4; F-Fix6 − S5, BigEarthNet *k* = 6 | +0.88 [−0.41, +2.17] (3/3); +0.57 [−2.09, +3.22] (2/3) | not supported: mean lower in 8 of 9 |
| Is *k* = 4 within 1.0 point of 12 bands? (H6) | B8 − S8, EuroSAT | +0.98 [+0.74, +1.21] (3/3) | at the margin, unresolved; saves bands read, not compute |
| Is the selection stable? (H5a) | gate Jaccard vs chance | 0.13–0.39 vs 0.16–0.35 | rejected: close to chance |
| Are attributions faithful and stable? (H5b) | IG deletion AUC vs random; top-4 Jaccard | 0.16 vs 0.40; 0.56–0.63 | supported, under mean-replacement deletion only |
| Does physics beat its control? (H3) | S6 − S6c, EuroSAT; BigEarthNet | −0.25 [−1.75, +1.25] (1/3); +0.24 [−2.27, +2.75] (1/3) | not supported |
| Does consistency add robustness? (H4) | loss reduction at ×1.1: S7 vs S5; vs F-RGBN | +0.69 [−0.38, +1.75] (3/3); +0.68 [+0.08, +1.28] (3/3) | partly: one of three corruptions |
| Does it narrow the geographic gap? (H4) | S7 − S5, geographic split | −0.07 [−2.72, +2.58] (2/3) | not supported |
| Does the Transformer add value? (H7) | B3w − B8, EuroSAT | +0.21 [−0.37, +0.79] (2/3) | rejected |

<!-- widths: 26,25,28,21 -->

### 5.7 Where our methods fail

- **The gate has no resolved advantage over fixed subsets.** At *k* = 4 on EuroSAT, every gate seed scores below every random subset. A band set from one run is not an explanation, and selection saves almost no compute.
- **The physics head is no better than its control** on either dataset, and **radiometric-view training does not help in new regions.** Its robustness gain is confined to a +10 % gain shift near its own training views.
- **The host is small, not more accurate.** Its Transformer stage adds nothing over a parameter-matched CNN on EuroSAT and costs 0.9 ms more per patch (2.65 vs 1.74 ms). EfficientNet-B0 matches it, and a pretrained RGB ResNet-50 comes within 1 point of its 12-band mean.
- **The RGB model's 18-point collapse under 3 % noise is unexplained.** The same corruption costs 1.52 ± 0.80 mAP on BigEarthNet. Noise is defined relative to each band's mean, so it may be partly an artefact for the low-variance visible bands.

### 5.8 Limitations and deviations from the plan

**Power.** Most comparisons rest on three seeds, so our nulls mean "not detected". The random-subset baseline is three subsets on EuroSAT and one on BigEarthNet, with one seed each. All results marked “1 seed”, including the standard backbones, are indications, not conclusions. Each split type has a single realisation. On BigEarthNet the spread across countries (standard deviation 5.3 mAP for 12 bands) is about four times the seed spread. **Brittleness.** The 12-band reference models collapse when one band is missing at test time. For the CNN (B3), replacing a single band by its mean costs 4–47 points (B12 −47 ± 4, B08 −28 ± 7; for B8, −41 and −32). **Confounds.** There is no augmentation-only control for S7. No retraining-based or alternative-operator deletion was run. **Scope.** Apart from one RGB ResNet-50, every model is trained from scratch; we did not test pretrained multispectral models, or pretrained models with few labels, so the advice to use all bands is limited to training from scratch. Both datasets are European, so “unseen regions” means unseen European regions. The gate was tested on one backbone, chosen before it proved no better than a CNN, under a fixed and untuned budget (30 or 20 epochs, freeze at 70 %, no gate-specific learning rate or temperature). The loss weights were fixed. Our negatives concern this recipe, not learned selection or physics guidance in general. EuroSAT is resampled to 10 m and TOA while BigEarthNet is Level-2A, which limits cross-dataset comparison of band choices (B12 vs B11). The data volumes are computed, not measured. **Deviations from the written plan** (planned → run): a one-standard-deviation effect rule → the paired 95 % interval of Section 3.3, which changes only the verdict for S7 vs S5 at ×1.1; 5 seeds and ≥ 20 random subsets for the gate comparison → 3 seeds and 3 subsets; physics test at *k* = 3 and 4 with full and 10 % data → *k* = 4 at full data plus one-seed BigEarthNet *k* = 3; a band-drop corruption, an ImageNet-pretrained ResNet-50 on EuroSAT and a CNN initialised from RGB weights → not run; ≥ 20 random draws and a retraining variant for deletion → 5 permutations, no retraining; S8 at *k* = 4 and 6 over 5 seeds → *k* = 4 over 3 seeds; gate variant and loss weights chosen on validation → the top-*k* gate for its exact *k* and fixed weights; a EuroSAT bootstrap → the paired seed interval. The first CNN–Transformer run stopped early at epoch 14, so early stopping was disabled for all models and B8 was re-run. Runs cut by GPU time limits were re-run in full.
