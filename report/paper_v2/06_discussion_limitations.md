## 6. Discussion: what held up, where it fails, and the limits of the study

### 6.1 What held up and what it means

Table 12 gives one verdict per question, using the decision rule of Section 3.4. Three readings follow from it.

**The value is in the bands.** The extra bands help with the model held fixed, and they help most in the settings that random-split, full-data benchmarks hide: scarce labels and unseen regions. Reporting only random-split accuracy on EuroSAT understates the value of the extra bands. It also slightly overstates absolute accuracy (by 0.3–0.7 points here). The spectral-only random forest (88.2 % vs 74.7 %) shows that the bands carry class information even without spatial structure.

**The selection landscape is flat, and the gate cannot choose within it.** RGB+NIR, mRMR, PCA and random subsets, the fixed BigEarthNet six-band set and the gate at *k* = 4 and 6 all land within about one point of each other and below the full input. The gate's near-0.5 band probabilities and its seed-driven choices tell the same story from inside the model. Many subsets that contain an infrared band are almost equally good, so a learned selector has little to find. It pays for learning the selection alongside the classifier with lower accuracy and larger seed spread. The gate's instability therefore reflects a flat selection landscape combined with a seed-dependent selector. It is not evidence that no band matters: the full-band networks rely on a consistent core of blue, red and SWIR 2, as their attributions show. If the goal is to know which bands a model uses, attribute a full-band model and report band frequencies across seeds, not a single learned set.

**Physics-named targets act as generic auxiliary targets here.** The NDVI/NDMI head equals a head that predicts arbitrary ratios, and NDVI-type index channels given as input (B5) do not help either. A plausible explanation, which we have not tested, is that a 12-band CNN already computes such band contrasts in its first layers, so the prior is redundant rather than wrong. On EuroSAT, the indices are also computed from TOA reflectance, which biases them. The null holds on Level-2A BigEarthNet as well, however.

**Table 12.** One verdict per question. Δ is the paired per-seed difference (95 % *t*-interval; seeds in which the first model is higher).

| Question (plan ID) | Key comparison | Δ [95 % interval] (higher) | Verdict |
|---|---|---|---|
| Do the extra bands help? (H1) | B3 − B2, EuroSAT grouped / 10 % labels | +1.29 [+0.93, +1.66] (5/5) / +6.67 [+4.10, +9.24] (3/3) | supported on both datasets |
| | B8 12 bands − RGB, BigEarthNet | +3.69 [+1.90, +5.48] (3/3) | |
| Does the gate beat fixed subsets? (H2) | F-RGBN − S5, EuroSAT *k* = 4 | +0.88 [−0.41, +2.17] (3/3) | rejected: gate lower in 8 of 9 comparisons, never reliably higher |
| | F-Fix6 − S5, BigEarthNet *k* = 6 | +0.57 [−2.09, +3.22] (2/3) | |
| Is *k* = 4 within 1.0 point of 12 bands? (H6) | B8 − S8, EuroSAT | +0.98 [+0.74, +1.21] (3/3) | at the margin, unresolved; saving is in bands read, not compute |
| Is the selection stable? (H5, part 1) | gate Jaccard vs chance | 0.13–0.39 vs 0.16–0.35 | rejected: at chance level |
| Are attributions faithful and stable? (H5, part 2) | IG deletion AUC vs random; top-4 Jaccard | 0.16 vs 0.40; 0.56–0.63 | supported, under mean-replacement deletion only |
| Does the physics head beat its control? (H3) | S6 − S6c, EuroSAT / BigEarthNet | −0.25 [−1.75, +1.25] (1/3) / +0.24 [−2.27, +2.75] (1/3) | not supported |
| Does consistency add robustness? (H4) | loss reduction at gain ×1.1, S7 vs S5 / vs F-RGBN | +0.69 [−0.38, +1.75] (3/3) / +0.68 [+0.08, +1.28] (3/3) | partly: one of three corruptions |
| Does it narrow the geographic gap? (H4) | S7 − S5, geographic split | −0.07 [−2.72, +2.58] (2/3) | not supported |
| Does the Transformer add value? (H7) | B3w − B8, EuroSAT | +0.21 [−0.37, +0.79] (2/3) | rejected |

<!-- widths: 24,26,30,20 -->

### 6.2 Where our methods fail

The components we built fail in specific, reproducible ways. We list them together so that none is hidden in a table.

- **The gate scores below fixed and random subsets.** At *k* = 4 on EuroSAT it is 0.88 points below RGB+NIR, and all three of its seeds score below all three random subsets. It costs 1.35 ± 0.49 points against its own 12-band host. Its seed spread is three to eight times that of the fixed subsets.
- **The gate is unstable across seeds.** Its selections overlap at chance level on both datasets, at every *k* and with every auxiliary loss. The training seed, not the auxiliary loss, decides most of the choice. A learned band set from one run should not be read as an explanation.
- **The physics head is no better than its control** on either dataset. On EuroSAT it is slightly worse in accuracy (−0.25) and in agricultural F1 (95.62 vs 96.23).
- **Radiometric-view training does not help in new regions.** Its clean-accuracy gains are within seed noise, and its robustness gain is confined to a +10 % gain shift that lies near the edge of its own training views. Adding the physics head on top of it (S8) changes nothing.
- **The Transformer stage adds nothing** over a CNN of equal size. It costs about 0.9 ms per patch (2.65 vs 1.74 ms, +52 %) on CPU.
- **Every full-band model collapses when one band is missing at test time.** Removing a single band costs 4–47 points (B12: −47 ± 4; B08: −28 ± 7). This rejects the plan's prediction that losing B08 would matter little because B07 and B8A are nearly redundant with it. None of the full-band models tolerates a missing band.
- **The savings are small.** Band selection does not reduce compute. At native resolution, RGB+NIR saves only 28 % of the bytes per patch, because the 10 m bands dominate the volume.
- **The RGB model's 18-point collapse under 3 % noise is unexplained.** The same corruption costs it 1.5 mAP on BigEarthNet. Because noise is defined relative to each band's patch mean, low-variance visible bands receive large noise in normalised units. This may be partly an artefact of the corruption, and we do not interpret its size.

### 6.3 Limitations and threats to validity

**Statistical power.** Most comparisons use three seeds, so a 95 % interval spans about ±2.5 standard deviations of the paired differences. Our nulls are "no effect detected", not "no effect". The random-subset baseline consists of three different subsets with one seed each. It gives a range, not a distribution in which the gate can be placed. The *k* = 3 physics and control runs on BigEarthNet have one seed each and are not used for any verdict. Each split type has one realisation. On BigEarthNet, the spread of macro mAP across countries (standard deviation 5.3 points for 12 bands) is about four times the seed spread, so geography matters more than training noise.

**Confounds we did not remove.** The consistency variant trains on the second radiometric view with a classification loss as well as a KL term. Without an augmentation-only control, its robustness gain cannot be credited to the consistency term rather than to augmentation. The deletion test shares its mean-replacement operator with the IG baseline. It is partly circular, and removing bands at test time is out of distribution. We did not run a retraining-based deletion test or an alternative removal operator.

**Scope of the negative results.** The gate was tested on one backbone, the CNN–Transformer. That backbone was chosen before Section 5.5 showed that it is no better than a CNN. The gate also had a fixed, untuned budget (30 or 20 epochs, freezing at 70 %, no gate-specific learning rate or temperature schedule). The auxiliary-loss weights (0.1 and 1.0) were fixed a priori. Our negative results therefore concern this gate recipe and these loss weights under a shared protocol, not learned band selection or physics guidance in general. EuroSAT resamples every band to 10 m, so the data-volume figures in Table 11 are computed arithmetically at native resolution, not measured on Sentinel-2 products. EuroSAT is TOA and BigEarthNet is Level-2A, which limits cross-dataset comparison of band choices (the gate favours B12 on EuroSAT and B11 on BigEarthNet). Agricultural F1 is reported only for EuroSAT. Our gap statements about prior work rest on the papers we examined, not on a systematic review.

**Deviations from the written plan.** The questions and rules were written down after the first single-seed baselines and before the main experiments (Section 3.4). The experiments deviated from that plan in the following ways:

- The gate comparison planned 5 seeds and at least 20 random subsets; we ran 3 seeds and 3 subsets.
- The physics test planned *k* = 3 and 4 at full and 10 % data; we ran *k* = 4 at full data (BigEarthNet *k* = 3 with one seed).
- A band-drop corruption was planned for the robustness test; it was not run.
- The deletion test planned at least 20 random draws and a retraining variant; we used 5 random permutations and no retraining.
- The *k*-band margin test planned S8 at *k* = 4 and 6 over 5 seeds; S8 ran at *k* = 4 with 3 seeds.
- The gate variant and the loss weights were to be chosen on validation data. Instead, the top-*k* gate was used for its exact *k*, and the weights were fixed.
- The planned bootstrap interval for EuroSAT test accuracy is replaced by paired seed intervals.
- The first CNN–Transformer run was early-stopped at epoch 14 under the one-cycle schedule. Early stopping was then disabled for every model, and all reported B8 runs use this setting; the configuration is otherwise unchanged.

Compute limits are behind most of these deviations. EuroSAT was trained on a laptop CPU and BigEarthNet on a weekly-limited GPU. Runs cut by the time limit were re-run in full and excluded from all averages.
