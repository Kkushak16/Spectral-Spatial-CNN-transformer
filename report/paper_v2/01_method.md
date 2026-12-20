## 3. Methodology

### 3.1 Data

**EuroSAT** [@eurosat] contains 27,000 Sentinel-2 Level-1C patches of 64 × 64 pixels (about 640 m) in 10 classes. The values are top-of-atmosphere (TOA) reflectance, and every band is resampled to 10 m. We drop the cirrus band B10 and use 12 bands in BigEarthNet order. The GeoTIFFs carry no band descriptions, so we verified the band order from the pixels. File channel 12 correlates with B08 like narrow NIR (0.979 vs 0.736 for channel 8), and channels 8 and 9 have the dark and flat signatures of the water-vapour and cirrus bands. The stored order is therefore B01–B08, B09, B10, B11, B12, B8A. It matters because a loader that assumes wavelength order silently swaps four bands, and the per-band statistics in [@yassine] fit such a swap: their water-vapour band has a cirrus-like mean of 12.1 and their SWIR 2 band a NIR-like mean of 2,599. A random forest on per-band means and standard deviations alone (B0) reaches 88.2 ± 0.2 % with 12 bands and 74.7 % with RGB.

**BigEarthNet v2.0 (reBEN)** [@reben] contributes 237,871 training, 122,342 validation and 119,825 test patches (counts from the official metadata file, after the dataset's removal of snow- and cloud-affected patches) of 120 × 120 pixels with 19 multi-label classes. The data are Level-2A, and the official split is geographic. We use the 12 bands resampled to 10 m, with normalisation statistics computed from the training data only.

### 3.2 Leakage audit and splits

We compared EuroSAT patch footprints using their coordinates. 527 pairs of patches overlap, and 111 of these pairs carry different labels (label noise). 20,619 pairs lie within 1 km of each other, and 15,926 patches (59 %) fall into 3,742 neighbour groups. A random 70/10/20 split places 2,271 of these groups across the training and test sets. We built three splits. The random and grouped splits are stratified 70/10/20 splits with 5,400 test patches. The **random** split allows comparison with the literature. The **grouped** split is our primary split: every neighbour group stays within one part. The **geographic** split holds out whole 1° latitude–longitude blocks. It has 18,567 / 2,729 / 5,704 patches, and its class shares differ (AnnualCrop is 15.8 % of its test set, against 11.1 % in the other splits). Nested 10, 20 and 50 % subsets of the grouped training set (1,890, 3,780 and 9,450 of 18,900 patches) form a low-label arm. Normalisation and index-target constants are fitted on the full training split only, also in the low-label arm.

### 3.3 Protocol and statistics

Every model on a dataset uses the same protocol, and nothing is tuned per model. The recipe combines modern training methods; these are standard practice, not contributions of this paper. For fast and stable optimisation, the CNN uses ReLU activations [@alexnet], batch normalisation [@bn] and residual connections [@resnet], and the Transformer stage uses GELU and layer normalisation; all are trained with AdamW [@adamw] (learning rate 10⁻³, weight decay 10⁻⁴) and a one-cycle schedule [@onecycle]. Against overfitting, they use dropout [@alexnet] of 0.2 before the classifier, weight decay, flips and 90° rotations. The best-validation checkpoint is evaluated once on test. EuroSAT models train on a CPU for 30 epochs with batch 128 and no early stopping. BigEarthNet models train on one T4 GPU for 20 epochs with batch 256 and mixed precision [@amp]. We use 5 seeds for B2, B3 and B8 on the grouped split and 3 seeds otherwise.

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

**Backbones.** The compact CNN (B2, B3) has a stride-2 stem and four residual stages [@resnet] of 32, 64, 128 and 256 channels. It has 1.23 M parameters and costs 64–67 MFLOPs per 64 × 64 patch. Its variants are the widened B3w (1.60 M, matched to B8), B6 (SE [@se] inside the blocks), B7 (an image-adaptive SE gate over the input bands) and B5 (12 bands plus NDVI, NDMI, NDWI, NBR and NDRE channels). The CNN–Transformer (B8) projects the stride-8 feature map to 128-dimensional region tokens (64 on EuroSAT, 225 on BigEarthNet) and adds learned 2-D positions. A pre-norm Transformer encoder [@vit] with 2 layers and 4 heads processes the tokens. The mean token is fused with the CNN's pooled feature through a learned sigmoid gate. B8 has 1.59 M parameters (1.61 M on BigEarthNet) and costs 76.5 MFLOPs. It was chosen as the host for all *k*-band models before the architecture comparison (Section 5.5) was run.

**Sparse top-k gate with k-channel export (S5).** The gate holds one learnable score per band, shared by all images. The selection is static, because an image-adaptive selector must read every band to decide. The forward pass applies an exact *k*-hot mask to the *k* highest scores. The backward pass uses a straight-through sigmoid gradient [@ste]. Scores are excluded from weight decay, no sparsity penalty is needed, and the selection is frozen after 70 % of the epochs. The best checkpoint after the freeze is kept. The first convolution is then rebuilt with only the *k* selected input channels, and the gate is removed. In every run this exported network reproduces the gated logits to within 3 × 10⁻⁶, so all reported gate scores come from a model that never reads the other bands. We test *k* = 3, 4 and 6, and *k* = 8 once on BigEarthNet.

![Figure 1. Model overview. The CNN–Transformer host (B8) with the optional top-*k* band gate, which is exported as a *k*-channel first convolution, and the training-only auxiliary head and consistency loss (dashed). The compact CNN references (B2, B3) use the CNN branch alone.](fig_model.png)
<!-- fig: 5.7 -->

**Physics head and matched control (S6, S6c).** The physics head is an MLP (128 → 64 → 4) that predicts the per-patch mean and standard deviation of NDVI = (B08 − B04)/(B08 + B04) and NDMI = (B08 − B11)/(B08 + B11). The targets are computed from the raw full-band patch and z-scored with training constants, and the head is trained with a Smooth-L1 loss (λ = 0.1). It exists only during training. Any auxiliary target can regularise a network, so the control head has the same architecture and loss weight. It predicts the same statistics for (B02 − B09)/(B02 + B09) and (B05 − B01)/(B05 + B01), pairs with no physical meaning and no NDVI/NDMI band, fixed once in the plan. Physics guidance is supported only if S6 beats S6c.

**Radiometric consistency (S7) and the combination (S8).** Each training patch yields two views that differ only radiometrically. Each view has a per-patch gain drawn from N(1, 0.03) and shared by all bands, a per-band calibration factor drawn from N(1, 0.01), and a smooth noise field shared by all bands with σ equal to 1 % of each band's mean. Band ratios, and hence indices, are almost unchanged. The loss adds half the symmetric KL divergence between the two predictions (λ = 1.0) and half the cross-entropy on the second view, so S7 mixes consistency with augmentation. S8 adds the physics head to S7. The loss weights were fixed a priori and not swept.

**Attributions.** For the 12-band B3 and B8 models (5 seeds each), occlusion replaces one band by its training mean in all 5,400 grouped-split test patches. Integrated Gradients (IG) [@ig] uses the same all-mean baseline and 32 steps on 2,000 patches, with the median completeness error at 0.3 %. The deletion test removes bands from each patch in IG order, in reverse order and in random order (5 permutations), and reports the area under the accuracy curve (AUC). Stability is the mean pairwise Jaccard overlap of top-*k* sets across seeds. For two random *k*-of-12 subsets the chance values are 0.16, 0.22 and 0.35 for *k* = 3, 4 and 6.
