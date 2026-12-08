## 3. Data and evaluation protocol

### 3.1 Datasets

**EuroSAT.** EuroSAT [@eurosat] contains 27,000 Sentinel-2 Level-1C patches of 64 × 64 pixels (about 640 m) in 10 land-cover classes from 34 European countries. The values are top-of-atmosphere (TOA) reflectance and every band is resampled to 10 m. We drop the cirrus band B10 and use the 12 bands B01–B08, B8A, B09, B11 and B12, in the same order as BigEarthNet. The GeoTIFFs carry no band descriptions, so we verified the band order from the pixels before modelling. File channel 12, not channel 8, behaves like narrow NIR (correlation with B08 of 0.979 vs 0.736). Channel 9 averages 12 digital numbers in every class, as the cirrus band B10 does over clear scenes. Channel 8 is dark everywhere, as the 945 nm water-vapour band B09 is. The stored order is therefore B01–B08, B09, B10, B11, B12, B8A. Some public loaders already handle this order. We report it as a verification, not as a discovery, because a loader that assumes wavelength order silently swaps four bands, and the per-band statistics reported by Yassine et al. [@yassine] are consistent with such a swap. Other checks found no exact duplicates, 7 patches with some zero-valued pixels (none above 1 % of the patch) and no saturation. A random forest on per-band means and standard deviations alone (B0) reaches 88.2 ± 0.2 % with 12 bands and 74.7 % with RGB, so the extra bands carry class information even without spatial structure.

**BigEarthNet v2.0 (reBEN).** We use the official reBEN split [@reben]: 237,871 training, 122,342 validation and 119,825 test patches of 120 × 120 pixels (1.2 km), 19 multi-label classes and Level-2A (atmospherically corrected) Sentinel-2 data. The split assigns geographic regions to train, validation and test, so it is a leakage-aware split by construction. The 12 bands were read from the official archive, resampled to 10 m and packed into compressed shards. Normalisation statistics come from the training shards only.

### 3.2 Leakage audit and splits

EuroSAT has no official split and is usually evaluated with a random one. Patches close in space are correlated, so a random split can overestimate accuracy [@meyer]. We compared patch footprints using their coordinates. 527 pairs of patches overlap, and 111 of these pairs carry different labels, which is a label-noise finding in its own right. 20,619 pairs lie within 1 km of each other, and 15,926 patches (59 %) belong to one of 3,742 neighbour groups (the largest has 145 patches). A random 70/10/20 split places 2,271 of these groups across the training and test sets.

We therefore built three stratified 70/10/20 splits with one fixed split seed (5,400 test patches each):

- **Random**, for comparison with the literature.
- **Grouped** (primary): every neighbour group stays within one part.
- **Geographic**: 1° latitude–longitude blocks are held out, so the test regions are unseen in training.

Nested 10, 20 and 50 % subsets of the grouped training set (1,890, 3,780 and 9,450 of 18,900 patches) form a low-label arm. Normalisation statistics and index-target constants are fitted on each split's training part only.

### 3.3 Training protocol

Every model on a dataset uses the same protocol, and nothing is tuned per model (Table 1). On EuroSAT we train on a laptop CPU for 30 epochs with no early stopping. On BigEarthNet we train on one NVIDIA T4 GPU for 20 epochs. The checkpoint with the best validation score is evaluated once on the test set; for gated models the checkpoint is taken after the gate is frozen (Section 4.2), so the evaluated model always has its final bands.

**Table 1.** Training protocol, shared by all models on a dataset.

| Setting | EuroSAT | BigEarthNet v2.0 |
|---|---|---|
| Hardware | CPU (Intel i7-13620H) | NVIDIA Tesla T4, mixed precision |
| Optimiser | AdamW, lr 10⁻³, weight decay 10⁻⁴ | same |
| Schedule | one-cycle, 30 epochs, no early stopping | 20 epochs |
| Batch / input | 128 / 64 × 64 | 256 / 120 × 120 |
| Augmentation | flips and 90° rotations, all bands together | same |
| Checkpoint | best validation accuracy | best validation macro mAP |
| Seeds | 5 (B2, B3, B8 on the grouped split); 3 otherwise | 3 |

<!-- widths: 22,40,38 -->

### 3.4 Statistics and decision rule

We report the mean ± sample standard deviation over training seeds. A value from a single run is marked "1 seed". For every comparison that the conclusions rest on, we also report the **paired per-seed difference** (runs that share a seed index), its 95 % *t*-interval, and the number of seeds in which the first model is higher. With three seeds the *t*-interval is wide (its half-width is 2.5 times the standard deviation of the differences). We call an effect **supported** when the interval excludes zero. We call it **consistent but unresolved** when every seed has the same sign but the interval includes zero. Otherwise we say that **no effect is detected**. On BigEarthNet we add a scene-level bootstrap (1,000 resamples of the 100 test scenes, seed-averaged predictions). This bootstrap measures test-sample uncertainty only, not training variance.

The research questions and their rejection rules were written down in the project log on 18 November 2026. This was after the first single-seed RGB, 12-band and CNN–Transformer runs (12 November) and before all multi-seed, low-label, gate, auxiliary-loss and attribution experiments. They were not registered externally, so we do not call them pre-registered. Section 6.3 lists where the experiments deviated from that plan. The original rejection rule compared a mean difference with one seed standard deviation. It gives the same verdicts as the paired interval everywhere except one robustness comparison, which we flag where it occurs.

## 4. Models: baselines and the components under test

Table 2 separates the reference models and fixed-subset baselines from the components we built and test. Run identifiers match the released code.

### 4.1 Backbones

**Compact CNN (B2, B3).** A stride-2 convolutional stem is followed by four residual stages [@resnet] of widths 32, 64, 128 and 256 channels, one block per stage. The model has 1.23 M parameters and costs 64–67 MFLOPs per 64 × 64 patch. B2 reads RGB and B3 reads 12 bands; nothing else differs, so B3 − B2 measures the value of the extra bands with the model held fixed. Three variants of B3 serve as architecture controls: B3w is widened to 36/72/146/292 channels (1.60 M parameters) to match the CNN–Transformer's size; B6 adds squeeze-and-excitation (SE) [@se] inside the residual blocks; and B7 adds a soft, image-adaptive SE gate over the input bands. B5 appends five index channels (NDVI, NDMI, NDWI, NBR, NDRE) to the 12 bands.

**CNN–Transformer (B8).** The stride-8 feature map of the same CNN (8 × 8 positions on EuroSAT, 15 × 15 on BigEarthNet) is projected by a 1 × 1 convolution to 128 dimensions. This gives 64 or 225 region tokens. Learned 2-D positional embeddings are added, and a pre-norm Transformer encoder [@vit] with 2 layers and 4 heads processes the tokens. The mean output token is fused with the CNN's global-pooled feature through a learned sigmoid gate. The model has 1.59 M parameters (1.61 M on BigEarthNet) and costs 76.5 MFLOPs. B8 was chosen as the host backbone for every gated and fixed-subset model before the architecture comparison of Section 5.5 was run. On BigEarthNet, every input (RGB, RGB+NIR, a fixed six-band set, the gates and 12 bands) uses this backbone, so only the bands change.

### 4.2 Sparse top-k band gate with k-channel export (S5)

The gate holds one learnable score *s*_c per band, shared by all images. The selection is static by design: an image-adaptive selector would have to read every band to decide which bands to read. In the forward pass, a straight-through top-*k* estimator [@ste] applies an exact *k*-hot mask to the *k* highest-scoring bands. In the backward pass, all scores receive the gradient of a temperature softmax over the scores. Gate scores are excluded from weight decay, which otherwise pulls them together. No sparsity penalty is used, because the mask is exactly *k*-hot. The selection is frozen after 70 % of the epochs, and the network then fine-tunes on the fixed *k* bands. After training, the first convolution is rebuilt with only the *k* selected input channels, by copying their weights, and the gate is removed. In every EuroSAT and BigEarthNet run, this exported model reproduces the gated model's logits to within 3 × 10⁻⁶. All reported gate scores are therefore those of a network that never reads the unselected bands. We test *k* = 3, 4 and 6.

### 4.3 Physics head and matched control head (S6, S6c)

Theory-guided learning holds that scientific knowledge used as a training signal should improve generalisation and sample efficiency [@tgds]. We test this claim with a physics head: a two-layer MLP (128 → 64 → 4) on the fused embedding that predicts the per-patch mean and standard deviation of NDVI = (B08 − B04)/(B08 + B04) and NDMI = (B08 − B11)/(B08 + B11). The targets are computed from the raw full-band patch on valid pixels, z-scored with training-split constants and regressed with a Smooth-L1 loss (weight λ_index = 0.1). Because the targets use all bands, the head exists only during training.

Any auxiliary target can regularise a network, so a gain from the physics head alone would not show that the physics helped. The **control head** (S6c) therefore has the same architecture and loss weight. It predicts the same statistics for two normalised differences with no established physical meaning and no band in common with NDVI or NDMI: (B02 − B09)/(B02 + B09) and (B05 − B01)/(B05 + B01). The pairs were fixed once in the plan and never tuned. Physics guidance is supported only if S6 beats S6c.

### 4.4 Radiometric consistency loss and the combined model (S7, S8)

Ordinary colour jitter or independent per-band noise changes the ratios between bands, and with them the spectral meaning of the input. Our consistency variant (S7) instead creates two views of each training patch that share geometry and differ only radiometrically. Each view has a per-patch gain drawn from N(1, 0.03) and shared by all bands, a per-band calibration factor drawn from N(1, 0.01), and a spatially smooth noise field shared by all bands, with σ equal to 1 % of each band's patch mean. Inter-band ratios, and hence indices, stay almost unchanged. The loss adds a symmetric KL divergence between the two predictions (weight λ_cons = 1.0) and the classification loss on the second view. S7 therefore combines a consistency term with radiometric augmentation, and we did not train an augmentation-only control (Section 6.2). S8 adds the physics head to S7. It is the full combination that the study set out to build. The loss weights were fixed a priori and not swept.

**Table 2.** Baselines, controls and the components under test. All gated and fixed-subset models use the B8 backbone and the protocol of Table 1. "EuroSAT" means the grouped split unless stated.

| ID | Input | Model | Role | What it tests or adds |
|---|---|---|---|---|
| B0 | per-band mean/std | random forest | reference | spectral-only floor |
| B2 / B3 | RGB / 12 bands | compact CNN | reference | value of the extra bands, model held fixed |
| B3w | 12 bands | CNN widened to 1.60 M | control | parameter match for B8 |
| B5 | 12 bands + 5 indices | compact CNN | baseline | hand-made index channels |
| B6 / B7 | 12 bands | CNN + SE on features / on input bands | baseline | channel attention; image-adaptive band weighting |
| B8 | 12 bands (RGB, RGB+NIR on BigEarthNet) | CNN–Transformer | reference, host backbone | attention stage; 12-band reference for all *k*-band models |
| F-RGBN | B02, B03, B04, B08 | B8 | fixed-subset baseline | hand-picked 4 bands |
| F-mRMR | top-4 / top-6 by mRMR | B8 | fixed-subset baseline (EuroSAT) | filter selection from training data |
| F-PCA | top-4 / top-6 by PCA loading | B8 | fixed-subset baseline (EuroSAT) | unsupervised ranking |
| F-Rand | 3 random draws, 1 seed each | B8 | fixed-subset baseline (EuroSAT) | chance-level selection |
| F-Fix6 | gate seed-0 bands at *k* = 6 | B8 | fixed-subset reference (BigEarthNet) | same bands, selection removed (not independent of S5) |
| **S5** | *k* of 12 (learned) | B8 + sparse top-*k* gate, *k*-channel export | **under test** | learned static selection |
| **S6** | *k* of 12 | S5 + NDVI/NDMI head | **under test** | physics guidance |
| S6c | *k* of 12 | S5 + non-physical control head | matched control | generic auxiliary-loss effect |
| **S7** | *k* of 12 | S5 + radiometric consistency | **under test** | ratio-preserving radiometric views |
| **S8** | *k* of 12 | S5 + physics head + consistency | **under test** | the full combination |

<!-- widths: 9,19,24,18,30 -->

### 4.5 Band attributions and the deletion test

We explain the 12-band models B3 and B8 (5 seeds each) on the EuroSAT grouped test set. **Band occlusion** replaces one band by its training mean (zero after normalisation) in all 5,400 test patches and records the accuracy drop. **Integrated Gradients** (IG) [@ig] uses the same all-mean baseline, 32 midpoint steps and the predicted class as target, on a fixed random subset of 2,000 test patches. A band's attribution is the sum of its absolute pixel attributions. The median completeness error of IG (the sum of attributions against the change in the logit) is 0.3 %. The **deletion test** removes bands from each patch one at a time, in its own IG order (most important first), in reverse order and in random order (5 permutations per patch), and records the accuracy after each removal. A lower area under this curve (AUC) means the ranking found the bands the model uses. The deletion operator is the same mean replacement that IG uses as its baseline, so the test is partly circular (Section 6.2). We measure stability as the mean pairwise Jaccard overlap of top-*k* band sets across seeds. We compare it with the overlap expected for two random *k*-of-12 subsets: 0.16, 0.22 and 0.35 for *k* = 3, 4 and 6.
