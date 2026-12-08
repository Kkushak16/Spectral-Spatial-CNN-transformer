# Do Sentinel-2 Classifiers Need a Learned Band Selector? A Leakage-Aware, Multi-Seed Study with Negative Results on EuroSAT and BigEarthNet

Kushak Dohare

## Abstract

Do Sentinel-2 patch classifiers need a learned band selector, physics-guided targets or a radiometric consistency loss, or does the benefit come from the bands themselves? We test each against a matched control under leakage-aware evaluation. A footprint audit shows that 59 % of EuroSAT patches have a neighbour within 1 km. We therefore use grouped and geographic EuroSAT splits, low-label subsets and the geographic split of BigEarthNet v2.0, with 3–5 seeds. With the model held fixed, 12 bands beat RGB in every seed. The margin is 1.3 accuracy points on EuroSAT, 6.7 points with 10 % of the labels, and 3.7 macro-mAP points on BigEarthNet. A static top-*k* gate with true *k*-channel export does not beat fixed subsets of the same size. Its mean is lower in 8 of 9 comparisons, including against random subsets, and its selected bands overlap across seeds no more than chance. An NDVI/NDMI auxiliary head performs the same as a size-matched head that predicts non-physical band ratios. Training with ratio-preserving radiometric views reduces the loss under a +10 % gain shift, but not under other corruptions or in unseen regions. The CNN–Transformer host adds nothing over a parameter-matched CNN. Integrated Gradients attributions of full-band models, by contrast, are seed-stable and rank blue, red and SWIR 2 highest. The gain lies in the bands, not in learning which to keep. With few labels, use all bands. If bands must be cut, a fixed RGB+NIR subset is as accurate as a learned gate and more stable.

**Keywords:** Sentinel-2, band selection, spatial leakage, negative results, physics-guided learning, explainability, EuroSAT, BigEarthNet.

## 1. Introduction

Sentinel-2 measures 13 spectral bands between 443 and 2,190 nm. These bands carry physical information that a colour photograph lacks. Chlorophyll absorbs red light, leaf structure scatters near-infrared (NIR) light, and water absorbs short-wave infrared (SWIR). Patch-level land-cover benchmarks nonetheless report near-saturated accuracy from the three visible bands alone. On EuroSAT, a pretrained ResNet-50 reaches 98.57 % with RGB on a random split [1], which leaves little room to see what the other bands add. To "use the spectrum well", deep models for multispectral data increasingly add three components. A learned band selector reads only the bands it needs. A physics-guided target, such as a vegetation index, steers the features towards known spectral relations. A radiometric consistency loss makes predictions invariant to illumination and calibration changes. Each component makes a promise: fewer bands to read, store or transmit; a band set that explains the model; features that generalise; and robustness to radiometric shift.

Each promise has a specific source. Differentiable selectors, such as concrete autoencoders [2], dropout concrete autoencoders [3] and L0 or straight-through gates [4, 5], pick exactly *k* informative bands and are trained end to end. The band set they select is often presented as the bands that matter. Theory-guided data science argues that scientific knowledge used as a training signal makes models more consistent with physics and more data-efficient [6]. NDVI- and NDMI-type indices are the natural form of such knowledge for Sentinel-2. Consistency objectives between augmented views underpin semi-supervised multispectral classification [7], and views that preserve band ratios are a natural fit for spectral data. The question this paper asks is whether these components deliver what they promise once the comparison is controlled.

As usually reported, the evidence cannot answer that question, for four reasons. In the band-selection papers we examined, learned selectors are compared with other selectors or with the full input, not with random fixed subsets of the same size [3, 8]. A gate that merely ties with chance therefore cannot be told apart from one that finds informative bands. Physics-guided heads are compared with no auxiliary head, not with an equally sized head that predicts something non-physical. A physics effect is therefore confounded with generic multi-task regularisation. Selected band sets and attributions are rarely checked for stability across training seeds, although sanity checks in explainable AI show that plausible-looking explanations can be insensitive to the model [9, 10, 11]. Finally, EuroSAT is usually evaluated on a random split, even though nearby patches are correlated [12], and usually with one seed. In other fields, weak baselines and missing controls have produced apparent progress that disappeared under a fair comparison [13, 14, 15]. We do not claim that this has happened in multispectral remote sensing. We claim that the controls needed to rule it out are missing.

We therefore built all three components into one compact pipeline and tested each against a matched control. Our gate is a static top-*k* selector whose trained network is exported with only *k* input channels, so its accuracy is that of a model that never reads the other bands. The physics head predicts NDVI and NDMI statistics. Its matched control predicts the same statistics for non-physical band ratios with the same head and loss weight. The consistency loss compares two ratio-preserving radiometric views of each patch. We evaluate on EuroSAT after a leakage audit, which shows that 59 % of its patches have another patch within 1 km. We do so on a grouped split, a geographic split and nested low-label subsets. We also evaluate on BigEarthNet v2.0, whose official split is geographic [16]. Every comparison uses 3–5 seeds and paired per-seed intervals. The comparators are hand-picked, filter-based and random band subsets, the matched control head, and a CNN widened to the CNN–Transformer's size. Attributions are checked with a deletion test and against the stability expected by chance.

The extra bands matter, and our components largely do not. With the model held fixed, 12 bands beat RGB in every seed: by 1.3 points on the EuroSAT grouped split, by 6.7 points when only 10 % of the labels are available, and by 3.7 macro mAP points on BigEarthNet. The learned gate scores below a fixed subset of the same size in 8 of 9 comparisons, including subsets drawn at random. Its selected bands overlap across seeds no more than random subsets would. The NDVI/NDMI head performs the same as its non-physical control on both datasets. Training with radiometric views reduces the accuracy lost under a +10 % gain shift, but not under the other two corruptions and not on unseen regions. The CNN–Transformer that hosts these components is no more accurate than a CNN of equal size. Post-hoc Integrated Gradients attributions of the full-band models, by contrast, overlap across seeds far above chance and rank blue, red and SWIR 2 highest. The benefit of multispectral input comes from the bands themselves, not from learning which ones to keep.

These results give simple guidance. With few labels, use all bands. If bands must be cut, a fixed RGB+NIR or SWIR-containing subset is as accurate as a learned gate and more stable. To find out which bands a model relies on, attribute a full-band model rather than read a gate. Our contributions are:

1. **We audit** EuroSAT for spatial leakage and band order. We find 527 overlapping patch pairs (111 with conflicting labels), and 59 % of patches have a neighbour within 1 km. We release grouped and geographic splits with nested low-label subsets.
2. **We measure** the value of the extra Sentinel-2 bands with the model held fixed. The comparison covers three split types, four label fractions and two datasets, with 3–5 seeds and paired intervals.
3. **We test** a sparse top-*k* gate with true *k*-channel export against hand-picked, filter-based and random subsets. It never reliably beats them, and its selections are no more reproducible than random draws, whereas attributions of full-band models are reproducible.
4. **We show**, with matched controls, three further null or narrow results. An NDVI/NDMI head is indistinguishable from a non-physical head. Radiometric-view training helps against one gain shift but not across regions. A Transformer stage adds nothing over a parameter-matched CNN. We report the controls behind each result so that future band-selection and physics-guided claims can be checked against them.

Section 2 reviews related work. Section 3 describes the data and the protocol, Section 4 the models, Section 5 the results, and Section 6 where the methods fail and the limits of the study.

## 2. Related work

**Sentinel-2 benchmarks and spatial leakage.** EuroSAT [1] offers 27,000 labelled Sentinel-2 patches without an official split. Its reference results use a random 80/20 split: 98.57 % for an ImageNet-pretrained ResNet-50 on RGB and 96.43 % when the same network is trained from scratch. A single-band study in the same paper found the visible bands, B05 and B12 strongest. Yassine et al. [17] report 96.83 % (RGB), 98.78 % (13 bands) and 99.58 % (13 bands plus indices) from single runs. BigEarthNet [18] and BigEarthNet-MM [19] provide a large multi-label Sentinel-2 archive. reBEN [16] re-processes it to Level-2A with updated labels and a geographic split that lowers spatial correlation between training and test patches. Papoutsis et al. [20] show that compact CNNs with channel attention match much larger models on BigEarthNet. Spatially autocorrelated samples make random splits optimistic [12]. We quantify this effect for EuroSAT and evaluate on grouped and geographic splits.

**Band selection.** Filter methods rank bands by statistics such as minimum-redundancy maximum-relevance (mRMR) or principal-component loadings. Embedded methods learn the selection inside the classifier. The concrete autoencoder [2] selects exactly *k* inputs through an annealed Gumbel-softmax. The dropout concrete autoencoder [3] adapts it to hyperspectral band selection with the required subset size given directly. L0 regularisation with hard-concrete gates [4] and straight-through estimators [5] make sparse masks trainable by gradient descent. Most of this work targets hyperspectral, per-pixel classification. The closest analogue to our study is Vaze et al. [8], who compare band-use strategies for Sentinel-type data. They find that using all bands is a strong baseline and that attention over channels has a negligible effect. We add three things that this line of work does not report: random fixed subsets of the same size as a baseline, a deployable *k*-channel model, and the stability of the selection across seeds.

**Attention and Transformers for multispectral data.** Squeeze-and-excitation [21] re-weights feature channels per image. It is therefore image-adaptive and must read every band, unlike a static selector. Vision Transformers [22] treat an image as a sequence of tokens. SatMAE [23] pretrains a ViT on Sentinel-2 with hand-designed spectral band groups and reaches 98.98 % on EuroSAT. SSL4EO-S12 [24] reports up to 99.1 % after self-supervised pretraining. These models are large. We ask a narrower question: whether a small Transformer stage adds anything over a CNN with the same number of parameters. For low-label learning, MSMatch [7] applies consistency-based semi-supervised learning to EuroSAT. Our low-label arm is simpler: it trains the same model with and without the extra bands at four label fractions.

**Physics- and theory-guided learning.** Theory-guided data science [6] argues that scientific consistency should be a training objective, because it improves generalisation when labelled data are scarce. Spectral indices are commonly given to classifiers as extra input channels [17]. We use NDVI and NDMI instead as auxiliary regression targets, and we add the matched non-physical control that separates a physics effect from a generic auxiliary-task effect.

**Explanations and reality checks.** Integrated Gradients [25] attributes a prediction to input features and can be summed per band. Sanity checks for saliency maps [9] show that plausible explanations can be insensitive to the model. Evaluations in remote sensing [10, 11] find that the reliability of an explanation method depends on the data and the label structure. Our stability test applies the same logic to band sets: a band set that changes with the training seed is not an explanation of the data. Several "reality check" studies have shown that progress claimed under weak baselines can disappear under controlled comparison [13, 14, 15]. We follow their design: we name the missing controls, add them, and report what remains.

## 3. Data and evaluation protocol

### 3.1 Datasets

**EuroSAT.** EuroSAT [1] contains 27,000 Sentinel-2 Level-1C patches of 64 × 64 pixels (about 640 m) in 10 land-cover classes from 34 European countries. The values are top-of-atmosphere (TOA) reflectance and every band is resampled to 10 m. We drop the cirrus band B10 and use the 12 bands B01–B08, B8A, B09, B11 and B12, in the same order as BigEarthNet. The GeoTIFFs carry no band descriptions, so we verified the band order from the pixels before modelling. File channel 12, not channel 8, behaves like narrow NIR (correlation with B08 of 0.979 vs 0.736). Channel 9 averages 12 digital numbers in every class, as the cirrus band B10 does over clear scenes. Channel 8 is dark everywhere, as the 945 nm water-vapour band B09 is. The stored order is therefore B01–B08, B09, B10, B11, B12, B8A. Some public loaders already handle this order. We report it as a verification, not as a discovery, because a loader that assumes wavelength order silently swaps four bands, and the per-band statistics reported by Yassine et al. [17] are consistent with such a swap. Other checks found no exact duplicates, 7 patches with some zero-valued pixels (none above 1 % of the patch) and no saturation. A random forest on per-band means and standard deviations alone (B0) reaches 88.2 ± 0.2 % with 12 bands and 74.7 % with RGB, so the extra bands carry class information even without spatial structure.

**BigEarthNet v2.0 (reBEN).** We use the official reBEN split [16]: 237,871 training, 122,342 validation and 119,825 test patches of 120 × 120 pixels (1.2 km), 19 multi-label classes and Level-2A (atmospherically corrected) Sentinel-2 data. The split assigns geographic regions to train, validation and test, so it is a leakage-aware split by construction. The 12 bands were read from the official archive, resampled to 10 m and packed into compressed shards. Normalisation statistics come from the training shards only.

### 3.2 Leakage audit and splits

EuroSAT has no official split and is usually evaluated with a random one. Patches close in space are correlated, so a random split can overestimate accuracy [12]. We compared patch footprints using their coordinates. 527 pairs of patches overlap, and 111 of these pairs carry different labels, which is a label-noise finding in its own right. 20,619 pairs lie within 1 km of each other, and 15,926 patches (59 %) belong to one of 3,742 neighbour groups (the largest has 145 patches). A random 70/10/20 split places 2,271 of these groups across the training and test sets.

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

**Compact CNN (B2, B3).** A stride-2 convolutional stem is followed by four residual stages [26] of widths 32, 64, 128 and 256 channels, one block per stage. The model has 1.23 M parameters and costs 64–67 MFLOPs per 64 × 64 patch. B2 reads RGB and B3 reads 12 bands; nothing else differs, so B3 − B2 measures the value of the extra bands with the model held fixed. Three variants of B3 serve as architecture controls: B3w is widened to 36/72/146/292 channels (1.60 M parameters) to match the CNN–Transformer's size; B6 adds squeeze-and-excitation (SE) [21] inside the residual blocks; and B7 adds a soft, image-adaptive SE gate over the input bands. B5 appends five index channels (NDVI, NDMI, NDWI, NBR, NDRE) to the 12 bands.

**CNN–Transformer (B8).** The stride-8 feature map of the same CNN (8 × 8 positions on EuroSAT, 15 × 15 on BigEarthNet) is projected by a 1 × 1 convolution to 128 dimensions. This gives 64 or 225 region tokens. Learned 2-D positional embeddings are added, and a pre-norm Transformer encoder [22] with 2 layers and 4 heads processes the tokens. The mean output token is fused with the CNN's global-pooled feature through a learned sigmoid gate. The model has 1.59 M parameters (1.61 M on BigEarthNet) and costs 76.5 MFLOPs. B8 was chosen as the host backbone for every gated and fixed-subset model before the architecture comparison of Section 5.5 was run. On BigEarthNet, every input (RGB, RGB+NIR, a fixed six-band set, the gates and 12 bands) uses this backbone, so only the bands change.

### 4.2 Sparse top-k band gate with k-channel export (S5)

The gate holds one learnable score *s*_c per band, shared by all images. The selection is static by design: an image-adaptive selector would have to read every band to decide which bands to read. In the forward pass, a straight-through top-*k* estimator [5] applies an exact *k*-hot mask to the *k* highest-scoring bands. In the backward pass, all scores receive the gradient of a temperature softmax over the scores. Gate scores are excluded from weight decay, which otherwise pulls them together. No sparsity penalty is used, because the mask is exactly *k*-hot. The selection is frozen after 70 % of the epochs, and the network then fine-tunes on the fixed *k* bands. After training, the first convolution is rebuilt with only the *k* selected input channels, by copying their weights, and the gate is removed. In every EuroSAT and BigEarthNet run, this exported model reproduces the gated model's logits to within 3 × 10⁻⁶. All reported gate scores are therefore those of a network that never reads the unselected bands. We test *k* = 3, 4 and 6.

### 4.3 Physics head and matched control head (S6, S6c)

Theory-guided learning holds that scientific knowledge used as a training signal should improve generalisation and sample efficiency [6]. We test this claim with a physics head: a two-layer MLP (128 → 64 → 4) on the fused embedding that predicts the per-patch mean and standard deviation of NDVI = (B08 − B04)/(B08 + B04) and NDMI = (B08 − B11)/(B08 + B11). The targets are computed from the raw full-band patch on valid pixels, z-scored with training-split constants and regressed with a Smooth-L1 loss (weight λ_index = 0.1). Because the targets use all bands, the head exists only during training.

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

We explain the 12-band models B3 and B8 (5 seeds each) on the EuroSAT grouped test set. **Band occlusion** replaces one band by its training mean (zero after normalisation) in all 5,400 test patches and records the accuracy drop. **Integrated Gradients** (IG) [25] uses the same all-mean baseline, 32 midpoint steps and the predicted class as target, on a fixed random subset of 2,000 test patches. A band's attribution is the sum of its absolute pixel attributions. The median completeness error of IG (the sum of attributions against the change in the logit) is 0.3 %. The **deletion test** removes bands from each patch one at a time, in its own IG order (most important first), in reverse order and in random order (5 permutations per patch), and records the accuracy after each removal. A lower area under this curve (AUC) means the ranking found the bands the model uses. The deletion operator is the same mean replacement that IG uses as its baseline, so the test is partly circular (Section 6.2). We measure stability as the mean pairwise Jaccard overlap of top-*k* band sets across seeds. We compare it with the overlap expected for two random *k*-of-12 subsets: 0.16, 0.22 and 0.35 for *k* = 3, 4 and 6.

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

## 7. Conclusion

We asked whether three popular additions help Sentinel-2 patch classifiers use the spectrum: a learned band gate, a physics-guided auxiliary head and a radiometric consistency loss. We tested them with the controls that their claims require. These were a leakage-aware split, several seeds, random and fixed band subsets, a matched non-physical head and a parameter-matched backbone. The extra bands help on both datasets, and most where labels are scarce or regions are new. The additions do not deliver what they promise. The learned gate does not beat fixed or random subsets, and its choices overlap across seeds no more than chance. The physics head equals its control. Radiometric-view training helps against one gain shift but not across regions, and the Transformer host adds nothing over an equal-size CNN. Post-hoc attributions of full-band models, by contrast, are stable and pass a deletion test. Our practical advice follows from these results. With small labelled sets, use all bands. If bands must be cut, use a fixed RGB+NIR or SWIR-containing subset rather than a learned gate. To learn which bands matter, attribute a full-band model across seeds. Claims for learned selectors and physics-guided heads should be checked against random subsets, matched control heads and cross-seed stability.

Three open questions follow from the limitations. The first is whether gate recipes designed for stable selection change the verdict: a separate learning rate or temperature schedule for the gate scores, longer training, or restarts. The second is whether retraining-based deletion and other removal operators confirm the attribution ranking. The third is whether an augmentation-only control accounts for the robustness gain of radiometric-view training.

**Code and data availability.** The code (package `agrispec`), the grouped and geographic EuroSAT split files, the run configurations and every per-run metric file are released with the paper. All tables are regenerated from the stored runs by `scripts/summarize_all.py`. The paired intervals in this paper are computed from the per-seed results by `report/paper_v2/paired_stats.py`.

## References

[1] P. Helber, B. Bischke, A. Dengel and D. Borth, “EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 12, no. 7, pp. 2217–2226, 2019.
[2] A. Abid, M. F. Balin and J. Zou, “Concrete Autoencoders for Differentiable Feature Selection and Reconstruction,” in Proc. ICML, 2019 (arXiv:1901.09346).
[3] Xu, Ahishali and Gabbouj, “Dropout Concrete Autoencoder for Band Selection on HSI Scenes,” IEEE Geosci. Remote Sens. Lett., 2025 [venue unverified] (arXiv:2401.16522).
[4] C. Louizos, M. Welling and D. P. Kingma, “Learning Sparse Neural Networks through L0 Regularization,” in Proc. ICLR, 2018.
[5] Y. Bengio, N. Léonard and A. Courville, “Estimating or Propagating Gradients Through Stochastic Neurons for Conditional Computation,” arXiv:1308.3432, 2013.
[6] A. Karpatne et al., “Theory-guided Data Science: A New Paradigm for Scientific Discovery from Data,” IEEE Trans. Knowl. Data Eng., 2017 [venue unverified] (arXiv:1612.08544).
[7] P. Gómez and G. Meoni, “MSMatch: Semisupervised Multispectral Scene Classification With Few Labels,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 14, 2021.
[8] Vaze et al., “Optimal Use of Multi-spectral Satellite Data with Convolutional Neural Networks,” arXiv:2009.07000, 2020 [venue unverified].
[9] J. Adebayo, J. Gilmer, M. Muelly, I. Goodfellow, M. Hardt and B. Kim, “Sanity Checks for Saliency Maps,” in Proc. NeurIPS, 2018 (arXiv:1810.03292).
[10] I. Kakogeorgiou and K. Karantzalos, “Evaluating explainable artificial intelligence methods for multi-label deep learning classification tasks in remote sensing,” Int. J. Appl. Earth Obs. Geoinf., vol. 103, 102520, 2021.
[11] Klotz, Burgert and Demir, “On the Effectiveness of Methods and Metrics for Explainable AI in Remote Sensing Image Scene Classification,” arXiv:2507.05916, 2025.
[12] H. Meyer and E. Pebesma, “Machine learning-based global maps of ecological variables and the challenge of assessing them,” Nature Communications, vol. 13, 2208, 2022.
[13] K. Musgrave, S. Belongie and S.-N. Lim, “A Metric Learning Reality Check,” in Proc. ECCV, 2020 [venue unverified] (arXiv:2003.08505).
[14] M. Ferrari Dacrema, P. Cremonesi and D. Jannach, “Are We Really Making Much Progress? A Worrying Analysis of Recent Neural Recommendation Approaches,” in Proc. ACM RecSys, 2019 [venue unverified] (arXiv:1907.06902).
[15] B. Recht, R. Roelofs, L. Schmidt and V. Shankar, “Do ImageNet Classifiers Generalize to ImageNet?,” in Proc. ICML, 2019 (arXiv:1902.10811).
[16] K. N. Clasen, L. Hackel, T. Burgert, G. Sumbul, B. Demir and V. Markl, “reBEN: Refined BigEarthNet Dataset for Remote Sensing Image Analysis,” arXiv:2407.03653, 2024.
[17] H. Yassine, K. Tout and M. Jaber, “Improving LULC Classification from Satellite Imagery Using Deep Learning – EuroSAT Dataset,” Int. Arch. Photogramm. Remote Sens. Spatial Inf. Sci., vol. XLIII-B3-2021, 2021.
[18] G. Sumbul, M. Charfuelan, B. Demir and V. Markl, “BigEarthNet: A Large-Scale Benchmark Archive for Remote Sensing Image Understanding,” arXiv:1902.06148, 2019 [venue unverified].
[19] G. Sumbul, A. de Wall, T. Kreuziger, F. Marcelino, H. Costa, P. Benevides, M. Caetano, B. Demir and V. Markl, “BigEarthNet-MM: A Large-Scale, Multimodal, Multilabel Benchmark Archive for Remote Sensing Image Classification and Retrieval,” IEEE Geosci. Remote Sens. Mag., vol. 9, no. 3, pp. 174–180, 2021.
[20] I. Papoutsis, N. I. Bountos, A. Zavras, D. Michail and C. Tryfonopoulos, “Benchmarking and scaling of deep learning models for land cover image classification,” ISPRS J. Photogramm. Remote Sens., vol. 195, pp. 250–268, 2023.
[21] J. Hu, L. Shen and G. Sun, “Squeeze-and-Excitation Networks,” in Proc. CVPR, 2018.
[22] A. Dosovitskiy et al., “An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale,” in Proc. ICLR, 2021.
[23] Y. Cong, S. Khanna, C. Meng, P. Liu, E. Rozi, Y. He, M. Burke, D. B. Lobell and S. Ermon, “SatMAE: Pre-training Transformers for Temporal and Multi-Spectral Satellite Imagery,” in Proc. NeurIPS, 2022.
[24] Y. Wang, N. A. A. Braham, Z. Xiong, C. Liu, C. M. Albrecht and X. X. Zhu, “SSL4EO-S12: A large-scale multimodal, multitemporal dataset for self-supervised learning in Earth observation,” IEEE Geosci. Remote Sens. Mag., vol. 11, no. 3, pp. 98–106, 2023.
[25] M. Sundararajan, A. Taly and Q. Yan, “Axiomatic Attribution for Deep Networks,” in Proc. ICML, 2017.
[26] K. He, X. Zhang, S. Ren and J. Sun, “Deep Residual Learning for Image Recognition,” in Proc. CVPR, 2016.
