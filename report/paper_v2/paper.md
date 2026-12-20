# Do Sentinel-2 Classifiers Need a Learned Band Selector? A Leakage-Aware, Multi-Seed Study with Negative Results on EuroSAT and BigEarthNet

Kushak Dohare

## 1. Introduction

Sentinel-2 measures 13 spectral bands between 443 and 2,190 nm. These bands carry physical information that a colour photograph lacks: chlorophyll absorbs red light, leaf structure scatters near-infrared (NIR) light, and water absorbs short-wave infrared (SWIR). Yet patch-level land-cover benchmarks report near-saturated accuracy from the visible bands alone. A pretrained ResNet-50 reaches 98.57 % on EuroSAT with RGB on a random split [1], which leaves little room to see what the other bands add. Near-saturated random-split accuracy hides both what the bands contribute and whether add-on components help. To "use the spectrum well", a common recipe for multispectral deep models adds three components: a learned band selector that reads only the bands it needs, a physics-guided target such as a vegetation index, and a radiometric consistency loss. Each component makes a promise. The selector promises fewer bands to read, store or transmit, and a band set that explains the model. The physics target promises features that generalise. The consistency loss promises robustness to radiometric shift.

Each promise has a specific source. Differentiable selectors, such as concrete autoencoders [2, 3] and L0 or straight-through gates [4, 5], pick exactly *k* bands end to end, and the set they select is often presented as the bands that matter. Theory-guided data science argues that scientific knowledge used as a training signal makes models more physically consistent and more data-efficient [6]. For Sentinel-2, NDVI- and NDMI-type indices are the natural form of such knowledge. Consistency between augmented views underpins semi-supervised multispectral classification [7], and views that preserve band ratios are a natural fit for spectral data. This paper asks two questions: what the extra bands are worth once the split, model and seed are controlled, and whether these components add anything beyond them.

As usually reported, the evidence cannot answer that question, for four reasons. First, in the band-selection papers we examined, learned selectors are compared with other selectors or with the full input [3, 8], not with random fixed subsets of the same size. A gate that merely ties with chance therefore looks like a gate that finds informative bands. Second, physics-guided heads are compared with no auxiliary head, not with an equally sized non-physical one, so a physics effect is confounded with generic multi-task regularisation. Third, selected band sets and attributions are rarely checked across training seeds, although sanity checks show that plausible explanations can be insensitive to the model [9], and remote-sensing evaluations question the reliability of attributions [10, 11]. Fourth, EuroSAT is usually evaluated on a random split with one seed, although nearby patches are correlated [12]. In other fields, missing controls have produced apparent progress that disappeared under fair comparison [13, 14, 15]. We do not claim that this has happened in remote sensing. We claim that the controls needed to rule it out are missing.

We therefore built all three components into one compact pipeline and tested each against a matched control. The gate is exported with only *k* input channels, the NDVI/NDMI head is paired with an identical head that predicts non-physical band ratios, and the consistency loss compares two ratio-preserving radiometric views of each patch. A leakage audit shows that 59 % of EuroSAT patches have another patch within 1 km. We therefore evaluate on grouped and geographic EuroSAT splits with nested low-label subsets, and on BigEarthNet v2.0, whose official split is geographic [16]. Every comparison that a conclusion rests on uses 3–5 seeds and paired intervals; the random-subset baseline and the standard reference backbones use one seed per run. Comparisons are made against hand-picked, filter-based and random band subsets, the matched control head, and a parameter-matched CNN.

The extra bands matter; our components largely do not. With the model held fixed and trained from scratch, 12 bands beat RGB in every seed, by 6.7 points with 10 % of the EuroSAT labels and by 3.7 macro-mAP points on BigEarthNet. Under one shared, untuned recipe, the learned gate shows no resolved advantage over fixed subsets of its size, and its selections overlap across seeds close to the chance level for random subsets. The NDVI/NDMI head performs the same as its non-physical control. Radiometric-view training lowered the loss under a +10 % gain shift in all three seeds (0.55 vs 1.23 points; unresolved at three seeds), but not under two other corruptions and not in unseen regions. Integrated Gradients attributions of full-band models, by contrast, are seed-stable. The practical advice is simple: when training from scratch with few labels, use all bands; to cut bands, use a fixed subset with NIR or SWIR, such as RGB+NIR, rather than a learned gate.

Our main contributions are:

1. **We audit** EuroSAT for spatial leakage and band order. We find 527 overlapping patch pairs (111 with conflicting labels), and 59 % of patches have a neighbour within 1 km. We release grouped and geographic splits with nested low-label subsets.
2. **We measure** the value of the extra Sentinel-2 bands with the model held fixed, across three split types, four label fractions and two datasets, with 3–5 seeds and paired intervals.
3. **We test** a sparse top-*k* gate with true *k*-channel export against hand-picked, filter-based and random subsets. It has no resolved advantage over them, and its selections are about as reproducible as random draws, whereas attributions of full-band models are reproducible.
4. **We show**, with matched controls, that an NDVI/NDMI head is indistinguishable from a non-physical head, that radiometric-view training reduced the loss under one gain shift in every seed, without a resolved effect, and did not help across regions, and that a Transformer stage adds nothing over a parameter-matched CNN. We report each control so that future band-selection and physics-guided claims can be checked against them.

## 2. Literature and survey

**Datasets and benchmarks.** EuroSAT [1] offers 27,000 labelled Sentinel-2 patches without an official split. Its reference results use a random 80/20 split: 98.57 % for an ImageNet-pretrained ResNet-50 on RGB, and 96.43 % for ResNet-50 in its main benchmark table. A single-band study in the same paper found the visible bands, B05 and B12 strongest. Yassine et al. [17] report 96.83 % (RGB), 98.78 % (13 bands) and 99.58 % (13 bands plus indices), all from single runs. BigEarthNet [18, 19] is a large multi-label Sentinel-2 archive. reBEN [16] re-processes it to Level-2A with updated labels and a geographic split. Compact CNNs with channel attention match much larger models on BigEarthNet [20]. Large pretrained models reach 98.98 % (SatMAE [21]) and up to 99.1 % (SSL4EO-S12 [22]) on EuroSAT. We ask a narrower question: what the bands and three add-on components are worth in a compact model.

**Spatial leakage.** Spatially autocorrelated samples make random splits optimistic [12], which is why reBEN moved to a geographic split. EuroSAT is still mostly evaluated on random splits. We quantify the leakage and report grouped and geographic results.

**Band selection.** Filter methods rank bands by statistics such as minimum-redundancy maximum-relevance (mRMR) or principal-component loadings. Embedded methods learn the selection inside the classifier. The concrete autoencoder selects exactly *k* inputs through an annealed Gumbel-softmax [2]. The dropout concrete autoencoder adapts this to hyperspectral bands [3]. Hard-concrete L0 gates [4] and straight-through estimators [5] make sparse masks trainable. Squeeze-and-excitation [23] instead re-weights channels per image, so it must read every band. The closest study to ours compares band-use strategies on Sentinel-type data. It finds that using all bands is a strong baseline and that channel attention has a negligible effect [8].

**Physics-guided learning.** Theory-guided data science [6] makes scientific consistency a training objective and expects better generalisation when labels are scarce. Spectral indices are usually given to classifiers as extra input channels [17]. We use NDVI and NDMI as auxiliary targets instead, and add a matched non-physical control.

**Consistency and robustness.** Consistency between augmented views is central to semi-supervised multispectral classification [7]. Colour jitter or independent per-band noise changes band ratios. Our views keep the ratios and vary only illumination and calibration, and we test robustness and geographic transfer separately.

**Explainability and reality checks.** Integrated Gradients [24] attributes a prediction to input features and can be summed per band. Sanity checks [9] and remote-sensing evaluations [10, 11] show that the reliability of an explanation depends on the model and the data. Reality-check studies have shown that progress claimed under weak baselines can vanish under controlled comparison [13, 14, 15].

**The gap.** Table 1 summarises the controls in the prior work we examined. None of these studies combines a learned selector with a random-subset control, a physics target with a matched control, a cross-seed check of the selected bands, and a leakage-aware split. This study adds all four.

**Table 1.** Controls reported in the prior work we examined, compared with this study. "—" means outside the paper's scope or not assessed by us. This is a scoped reading, not a systematic review.

| Work | Setting | Learned selection | Random-subset control | Matched auxiliary control | Cross-seed stability check | Leakage-aware split |
|---|---|---|---|---|---|---|
| EuroSAT [1] | S2 benchmark | — | — | — | — | no (random) |
| reBEN [16] | S2 benchmark | — | — | — | — | yes (geographic) |
| Vaze et al. [8] | band-use strategies | yes (optimisation, attention) | no | — | — | — |
| Dropout CAE [3] | hyperspectral bands | yes | no | — | — | — |
| TGDS [6] | theory-guided ML | — | — | not prescribed | — | — |
| XAI in RS [10, 11] | post-hoc explanations | — | — | — | not for learned band sets | — |
| **This study** | S2 patches, 2 datasets | yes, *k*-channel export | yes | yes | yes, vs chance | yes (grouped, geographic) |

<!-- widths: 17,16,15,12,13,15,14 -->

## 3. Methodology

### 3.1 Data

**EuroSAT** [1] contains 27,000 Sentinel-2 Level-1C patches of 64 × 64 pixels (about 640 m) in 10 classes. The values are top-of-atmosphere (TOA) reflectance, and every band is resampled to 10 m. We drop the cirrus band B10 and use 12 bands in BigEarthNet order. The GeoTIFFs carry no band descriptions, so we verified the band order from the pixels. File channel 12 correlates with B08 like narrow NIR (0.979 vs 0.736 for channel 8), and channels 8 and 9 have the dark and flat signatures of the water-vapour and cirrus bands. The stored order is therefore B01–B08, B09, B10, B11, B12, B8A. It matters because a loader that assumes wavelength order silently swaps four bands, and the per-band statistics in [17] fit such a swap: their water-vapour band has a cirrus-like mean of 12.1 and their SWIR 2 band a NIR-like mean of 2,599. A random forest on per-band means and standard deviations alone (B0) reaches 88.2 ± 0.2 % with 12 bands and 74.7 % with RGB.

**BigEarthNet v2.0 (reBEN)** [16] contributes 237,871 training, 122,342 validation and 119,825 test patches (counts from the official metadata file, after the dataset's removal of snow- and cloud-affected patches) of 120 × 120 pixels with 19 multi-label classes. The data are Level-2A, and the official split is geographic. We use the 12 bands resampled to 10 m, with normalisation statistics computed from the training data only.

### 3.2 Leakage audit and splits

We compared EuroSAT patch footprints using their coordinates. 527 pairs of patches overlap, and 111 of these pairs carry different labels (label noise). 20,619 pairs lie within 1 km of each other, and 15,926 patches (59 %) fall into 3,742 neighbour groups. A random 70/10/20 split places 2,271 of these groups across the training and test sets. We built three splits. The random and grouped splits are stratified 70/10/20 splits with 5,400 test patches. The **random** split allows comparison with the literature. The **grouped** split is our primary split: every neighbour group stays within one part. The **geographic** split holds out whole 1° latitude–longitude blocks. It has 18,567 / 2,729 / 5,704 patches, and its class shares differ (AnnualCrop is 15.8 % of its test set, against 11.1 % in the other splits). Nested 10, 20 and 50 % subsets of the grouped training set (1,890, 3,780 and 9,450 of 18,900 patches) form a low-label arm. Normalisation and index-target constants are fitted on the full training split only, also in the low-label arm.

### 3.3 Protocol and statistics

Every model on a dataset uses the same protocol, and nothing is tuned per model. The recipe combines modern training methods; these are standard practice, not contributions of this paper. For fast and stable optimisation, the CNN uses ReLU activations [25], batch normalisation [26] and residual connections [27], and the Transformer stage uses GELU and layer normalisation; all are trained with AdamW [28] (learning rate 10⁻³, weight decay 10⁻⁴) and a one-cycle schedule [29]. Against overfitting, they use dropout [25] of 0.2 before the classifier, weight decay, flips and 90° rotations. The best-validation checkpoint is evaluated once on test. EuroSAT models train on a CPU for 30 epochs with batch 128 and no early stopping. BigEarthNet models train on one T4 GPU for 20 epochs with batch 256 and mixed precision [30]. We use 5 seeds for B2, B3 and B8 on the grouped split and 3 seeds otherwise.

We report the mean ± sample standard deviation over seeds and mark single runs as "1 seed". For every comparison that a conclusion rests on, we also give the **paired per-seed difference** with its 95 % *t*-interval and the number of seeds in which the first model is higher. An effect is **supported** if the interval excludes zero. It is **consistent but unresolved** if every seed agrees in sign but the interval includes zero. Otherwise we say that **no effect is detected**. With three seeds the interval spans about ±2.5 standard deviations of the differences, so a null means "not detected", not "absent". On BigEarthNet we add a scene-level bootstrap (1,000 resamples of the 100 test scenes), which measures test-sample uncertainty only. The questions and their rejection rules were written down on 18 November 2026. That was after the first single-seed baselines (12 November) and before all multi-seed, low-label, gate, auxiliary-loss and attribution runs. They were not registered externally, so we do not call them pre-registered. The plan judged an effect by whether the mean difference exceeded one seed standard deviation; we replaced that rule with the paired interval above. Deviations are listed in Section 5.8.

### 3.4 Baselines versus the components under test

Table 2 separates the baselines from the components we built. All *k*-band models share the B8 backbone.

**Table 2.** Baselines, controls and components under test. Run IDs match the released code.

| ID | Input | Model | Role | What it tests |
|---|---|---|---|---|
| B0 | per-band mean/std | random forest | reference | spectral-only floor |
| B2 / B3 | RGB / 12 bands | compact CNN | reference | value of the bands, model fixed |
| B3w, B5, B6, B7 | 12 bands (+5 indices for B5) | wider CNN; CNN + indices; SE on features; SE on input bands | controls, baselines | width, index channels, channel attention |
| B8 | 12 bands (also RGB, RGB+NIR on BigEarthNet) | CNN–Transformer | reference, host backbone | attention stage; 12-band reference |
| F-RGBN, F-mRMR, F-PCA, F-Rand | 4 or 6 fixed bands | B8 | fixed-subset baselines | hand-picked, filter, PCA and random subsets |
| F-Fix6 | gate seed-0 bands, *k* = 6 | B8 | fixed reference | same bands, selection removed |
| ResNet-50; EfficientNet-B0, MobileNetV3-Small | RGB; 12 bands | ImageNet-pretrained; from scratch | reference | standard backbones |
| **S5** | *k* of 12, learned | B8 + sparse top-*k* gate, *k*-channel export | **under test** | learned static selection |
| **S6** / S6c | *k* of 12 | S5 + NDVI/NDMI head / + non-physical control head | **under test** / matched control | physics guidance vs generic auxiliary loss |
| **S7** | *k* of 12 | S5 + radiometric consistency | **under test** | ratio-preserving radiometric views |
| **S8** | *k* of 12 | S5 + physics head + consistency | **under test** | the full combination |

<!-- widths: 20,18,24,16,22 -->

## 4. Model

Figure 1 shows how the components fit together; B8 is this network with all 12 bands and no gate.

**Backbones.** The compact CNN (B2, B3) has a stride-2 stem and four residual stages [27] of 32, 64, 128 and 256 channels. It has 1.23 M parameters and costs 64–67 MFLOPs per 64 × 64 patch. Its variants are the widened B3w (1.60 M, matched to B8), B6 (SE [23] inside the blocks), B7 (an image-adaptive SE gate over the input bands) and B5 (12 bands plus NDVI, NDMI, NDWI, NBR and NDRE channels). The CNN–Transformer (B8) projects the stride-8 feature map to 128-dimensional region tokens (64 on EuroSAT, 225 on BigEarthNet) and adds learned 2-D positions. A pre-norm Transformer encoder [31] with 2 layers and 4 heads processes the tokens. The mean token is fused with the CNN's pooled feature through a learned sigmoid gate. B8 has 1.59 M parameters (1.61 M on BigEarthNet) and costs 76.5 MFLOPs. It was chosen as the host for all *k*-band models before the architecture comparison (Section 5.5) was run.

**Sparse top-k gate with k-channel export (S5).** The gate holds one learnable score per band, shared by all images. The selection is static, because an image-adaptive selector must read every band to decide. The forward pass applies an exact *k*-hot mask to the *k* highest scores. The backward pass uses a straight-through sigmoid gradient [5]. Scores are excluded from weight decay, no sparsity penalty is needed, and the selection is frozen after 70 % of the epochs. The best checkpoint after the freeze is kept. The first convolution is then rebuilt with only the *k* selected input channels, and the gate is removed. In every run this exported network reproduces the gated logits to within 3 × 10⁻⁶, so all reported gate scores come from a model that never reads the other bands. We test *k* = 3, 4 and 6, and *k* = 8 once on BigEarthNet.

![Figure 1. Model overview. The CNN–Transformer host (B8) with the optional top-*k* band gate, which is exported as a *k*-channel first convolution, and the training-only auxiliary head and consistency loss (dashed). The compact CNN references (B2, B3) use the CNN branch alone.](fig_model.png)
<!-- fig: 5.7 -->

**Physics head and matched control (S6, S6c).** The physics head is an MLP (128 → 64 → 4) that predicts the per-patch mean and standard deviation of NDVI = (B08 − B04)/(B08 + B04) and NDMI = (B08 − B11)/(B08 + B11). The targets are computed from the raw full-band patch and z-scored with training constants, and the head is trained with a Smooth-L1 loss (λ = 0.1). It exists only during training. Any auxiliary target can regularise a network, so the control head has the same architecture and loss weight. It predicts the same statistics for (B02 − B09)/(B02 + B09) and (B05 − B01)/(B05 + B01), pairs with no physical meaning and no NDVI/NDMI band, fixed once in the plan. Physics guidance is supported only if S6 beats S6c.

**Radiometric consistency (S7) and the combination (S8).** Each training patch yields two views that differ only radiometrically. Each view has a per-patch gain drawn from N(1, 0.03) and shared by all bands, a per-band calibration factor drawn from N(1, 0.01), and a smooth noise field shared by all bands with σ equal to 1 % of each band's mean. Band ratios, and hence indices, are almost unchanged. The loss adds half the symmetric KL divergence between the two predictions (λ = 1.0) and half the cross-entropy on the second view, so S7 mixes consistency with augmentation. S8 adds the physics head to S7. The loss weights were fixed a priori and not swept.

**Attributions.** For the 12-band B3 and B8 models (5 seeds each), occlusion replaces one band by its training mean in all 5,400 grouped-split test patches. Integrated Gradients (IG) [24] uses the same all-mean baseline and 32 steps on 2,000 patches, with the median completeness error at 0.3 %. The deletion test removes bands from each patch in IG order, in reverse order and in random order (5 permutations), and reports the area under the accuracy curve (AUC). Stability is the mean pairwise Jaccard overlap of top-*k* sets across seeds. For two random *k*-of-12 subsets the chance values are 0.16, 0.22 and 0.35 for *k* = 3, 4 and 6.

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

**Standard backbones.** Table 7 places the host among standard networks [27, 32, 33]. From scratch on 12 bands, EfficientNet-B0 scores like B8 with 2.5 times the parameters, and MobileNetV3-Small scores lower at about the same size. The compact host is thus a fair choice, but not a more accurate one. The ImageNet-pretrained ResNet-50 reaches 67.58 on RGB alone, so a large pretrained RGB model can recover much of the gap that we attribute to the extra bands.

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

## 6. Abstract

Do Sentinel-2 patch classifiers need a learned band selector, a physics-guided target or a radiometric consistency loss, or do the bands themselves bring the benefit? We test each component against a matched control. All our networks share one untuned recipe of modern training methods: batch normalisation, residual connections, dropout, AdamW, a one-cycle learning rate and, on the GPU, mixed precision. Because 59 % of EuroSAT patches have a neighbour within 1 km, we evaluate on grouped and geographic splits, low-label subsets and BigEarthNet v2.0, with 3–5 seeds per conclusion. With the model fixed and trained from scratch, 12 bands beat RGB in every seed: by 1.3 points on grouped EuroSAT, 6.7 points with 10 % of the labels and 3.7 macro-mAP points on BigEarthNet. A learned top-*k* gate shows no resolved advantage over fixed subsets of its size: its mean is lower in 8 of 9 comparisons, and its selections overlap across seeds about as much as random subsets. An NDVI/NDMI head matches a control head that predicts non-physical ratios. Radiometric-view training reduces the loss under a +10 % gain shift in every seed, but the paired interval includes zero, and unseen regions do not benefit. On EuroSAT, the Transformer stage adds nothing over a parameter-matched CNN. Integrated Gradients attributions are far more seed-stable than the gate's selections. The benefit lies in the bands, not in learning which to keep. When training from scratch with few labels, use all bands; to cut bands, use a fixed subset such as RGB+NIR.

**Keywords:** Sentinel-2, band selection, spatial leakage, negative results, explainability, EuroSAT, BigEarthNet.

## 7. Conclusion

Tested against the controls their claims require, none of the four additions shows a resolved gain; the bands themselves do help. Under one shared, untuned recipe, the learned gate has no resolved advantage over fixed subsets of its size, and its choices overlap across seeds close to chance. The physics head equals its control. Radiometric-view training reduced the loss under one gain shift in every seed, without a resolved effect, and did not help across regions. On EuroSAT, the Transformer adds nothing.

When training from scratch on small labelled sets, use all bands. If bands must be cut, use a fixed subset with NIR or SWIR, such as RGB+NIR. To learn which bands matter, attribute a full-band model across seeds. Four questions remain open: whether the band gain survives when models start from pretrained weights; whether gate recipes designed for stable selection change the verdict; whether retraining-based deletion [34] and other removal operators confirm the attribution ranking; and whether an augmentation-only control accounts for the robustness gain of radiometric-view training.

**Code and data availability.** The code (package `agrispec`), the EuroSAT split files, the run configurations and every per-run metric file are released with the paper.

## References

[1] P. Helber, B. Bischke, A. Dengel and D. Borth, “EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 12, no. 7, pp. 2217–2226, 2019, doi: 10.1109/JSTARS.2019.2918242.
[2] A. Abid, M. F. Balin and J. Zou, “Concrete Autoencoders for Differentiable Feature Selection and Reconstruction,” in Proc. ICML, PMLR vol. 97, pp. 444–453, 2019 (arXiv:1901.09346).
[3] L. Xu, M. Ahishali and M. Gabbouj, “Dropout Concrete Autoencoder for Band Selection on Hyperspectral Image Scenes,” IEEE Geosci. Remote Sens. Lett., vol. 22, pp. 1–5, 2025, doi: 10.1109/LGRS.2025.3564478.
[4] C. Louizos, M. Welling and D. P. Kingma, “Learning Sparse Neural Networks through L0 Regularization,” in Proc. ICLR, 2018 (arXiv:1712.01312).
[5] Y. Bengio, N. Léonard and A. Courville, “Estimating or Propagating Gradients Through Stochastic Neurons for Conditional Computation,” arXiv:1308.3432, 2013.
[6] A. Karpatne et al., “Theory-Guided Data Science: A New Paradigm for Scientific Discovery from Data,” IEEE Trans. Knowl. Data Eng., vol. 29, no. 10, pp. 2318–2331, 2017, doi: 10.1109/TKDE.2017.2720168.
[7] P. Gómez and G. Meoni, “MSMatch: Semisupervised Multispectral Scene Classification With Few Labels,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 14, pp. 11643–11654, 2021, doi: 10.1109/JSTARS.2021.3126082.
[8] S. Vaze, C. J. Foley, M. Seddiq, A. Unagaev and N. Efremova, “Optimal Use of Multi-spectral Satellite Data with Convolutional Neural Networks,” AI for Social Good Workshop (Harvard CRCS), 2020, arXiv:2009.07000.
[9] J. Adebayo, J. Gilmer, M. Muelly, I. Goodfellow, M. Hardt and B. Kim, “Sanity Checks for Saliency Maps,” in Proc. NeurIPS, 2018 (arXiv:1810.03292).
[10] I. Kakogeorgiou and K. Karantzalos, “Evaluating explainable artificial intelligence methods for multi-label deep learning classification tasks in remote sensing,” Int. J. Appl. Earth Obs. Geoinf., vol. 103, 102520, 2021, doi: 10.1016/j.jag.2021.102520.
[11] J. Klotz, T. Burgert and B. Demir, “On the Effectiveness of Methods and Metrics for Explainable AI in Remote Sensing Image Scene Classification,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 18, pp. 27764–27780, 2025, doi: 10.1109/JSTARS.2025.3624789.
[12] H. Meyer and E. Pebesma, “Machine learning-based global maps of ecological variables and the challenge of assessing them,” Nature Communications, vol. 13, 2208, 2022, doi: 10.1038/s41467-022-29838-9.
[13] K. Musgrave, S. Belongie and S.-N. Lim, “A Metric Learning Reality Check,” in Proc. ECCV, 2020, LNCS, pp. 681–699, doi: 10.1007/978-3-030-58595-2_41.
[14] M. Ferrari Dacrema, P. Cremonesi and D. Jannach, “Are We Really Making Much Progress? A Worrying Analysis of Recent Neural Recommendation Approaches,” in Proc. ACM RecSys, 2019, pp. 101–109, doi: 10.1145/3298689.3347058.
[15] B. Recht, R. Roelofs, L. Schmidt and V. Shankar, “Do ImageNet Classifiers Generalize to ImageNet?,” in Proc. ICML, PMLR vol. 97, pp. 5389–5400, 2019 (arXiv:1902.10811).
[16] K. N. Clasen, L. Hackel, T. Burgert, G. Sumbul, B. Demir and V. Markl, “reBEN: Refined BigEarthNet Dataset for Remote Sensing Image Analysis,” in Proc. IEEE Int. Geosci. Remote Sens. Symp. (IGARSS), 2025, pp. 1264–1268, doi: 10.1109/IGARSS55030.2025.11242834.
[17] H. Yassine, K. Tout and M. Jaber, “Improving LULC Classification from Satellite Imagery Using Deep Learning – EuroSAT Dataset,” Int. Arch. Photogramm. Remote Sens. Spatial Inf. Sci., vol. XLIII-B3-2021, pp. 369–376, 2021, doi: 10.5194/isprs-archives-XLIII-B3-2021-369-2021.
[18] G. Sumbul, M. Charfuelan, B. Demir and V. Markl, “BigEarthNet: A Large-Scale Benchmark Archive for Remote Sensing Image Understanding,” in Proc. IEEE Int. Geosci. Remote Sens. Symp. (IGARSS), 2019, pp. 5901–5904, doi: 10.1109/IGARSS.2019.8900532.
[19] G. Sumbul, A. de Wall, T. Kreuziger, F. Marcelino, H. Costa, P. Benevides, M. Caetano, B. Demir and V. Markl, “BigEarthNet-MM: A Large-Scale, Multimodal, Multilabel Benchmark Archive for Remote Sensing Image Classification and Retrieval,” IEEE Geosci. Remote Sens. Mag., vol. 9, no. 3, pp. 174–180, 2021, doi: 10.1109/MGRS.2021.3089174.
[20] I. Papoutsis, N. I. Bountos, A. Zavras, D. Michail and C. Tryfonopoulos, “Benchmarking and scaling of deep learning models for land cover image classification,” ISPRS J. Photogramm. Remote Sens., vol. 195, pp. 250–268, 2023, doi: 10.1016/j.isprsjprs.2022.11.012.
[21] Y. Cong, S. Khanna, C. Meng, P. Liu, E. Rozi, Y. He, M. Burke, D. B. Lobell and S. Ermon, “SatMAE: Pre-training Transformers for Temporal and Multi-Spectral Satellite Imagery,” in Proc. NeurIPS, vol. 35, pp. 197–211, 2022.
[22] Y. Wang, N. A. A. Braham, Z. Xiong, C. Liu, C. M. Albrecht and X. X. Zhu, “SSL4EO-S12: A large-scale multimodal, multitemporal dataset for self-supervised learning in Earth observation,” IEEE Geosci. Remote Sens. Mag., vol. 11, no. 3, pp. 98–106, 2023, doi: 10.1109/MGRS.2023.3281651.
[23] J. Hu, L. Shen and G. Sun, “Squeeze-and-Excitation Networks,” in Proc. CVPR, 2018, pp. 7132–7141, doi: 10.1109/CVPR.2018.00745.
[24] M. Sundararajan, A. Taly and Q. Yan, “Axiomatic Attribution for Deep Networks,” in Proc. ICML, PMLR vol. 70, pp. 3319–3328, 2017.
[25] A. Krizhevsky, I. Sutskever and G. E. Hinton, “ImageNet classification with deep convolutional neural networks,” Commun. ACM, vol. 60, no. 6, pp. 84–90, 2017, doi: 10.1145/3065386.
[26] S. Ioffe and C. Szegedy, “Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift,” in Proc. ICML, PMLR vol. 37, pp. 448–456, 2015.
[27] K. He, X. Zhang, S. Ren and J. Sun, “Deep Residual Learning for Image Recognition,” in Proc. CVPR, 2016, pp. 770–778, doi: 10.1109/CVPR.2016.90.
[28] I. Loshchilov and F. Hutter, “Decoupled Weight Decay Regularization,” arXiv:1711.05101, 2017.
[29] L. N. Smith and N. Topin, “Super-convergence: very fast training of neural networks using large learning rates,” in Proc. SPIE, 2019, doi: 10.1117/12.2520589.
[30] P. Micikevicius et al., “Mixed Precision Training,” arXiv:1710.03740, 2017.
[31] A. Dosovitskiy et al., “An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale,” in Proc. ICLR, 2021.
[32] M. Tan and Q. V. Le, “EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks,” in Proc. ICML, PMLR vol. 97, pp. 6105–6114, 2019.
[33] A. Howard et al., “Searching for MobileNetV3,” in Proc. ICCV, 2019, pp. 1314–1324, doi: 10.1109/ICCV.2019.00140.
[34] S. Hooker, D. Erhan, P.-J. Kindermans and B. Kim, “A Benchmark for Interpretability Methods in Deep Neural Networks,” arXiv:1806.10758, 2018.
