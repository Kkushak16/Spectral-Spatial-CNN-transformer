## 2. Literature and survey

**Datasets and benchmarks.** EuroSAT [@eurosat] offers 27,000 labelled Sentinel-2 patches without an official split. Its reference results use a random 80/20 split: 98.57 % for an ImageNet-pretrained ResNet-50 on RGB, and 96.43 % for ResNet-50 in its main benchmark table. A single-band study in the same paper found the visible bands, B05 and B12 strongest. Yassine et al. [@yassine] report 96.83 % (RGB), 98.78 % (13 bands) and 99.58 % (13 bands plus indices), all from single runs. BigEarthNet [@bigearthnet; @ben_mm] is a large multi-label Sentinel-2 archive. reBEN [@reben] re-processes it to Level-2A with updated labels and a geographic split. Compact CNNs with channel attention match much larger models on BigEarthNet [@papoutsis]. Large pretrained models reach 98.98 % (SatMAE [@satmae]) and up to 99.1 % (SSL4EO-S12 [@ssl4eo]) on EuroSAT. We ask a narrower question: what the bands and three add-on components are worth in a compact model.

**Spatial leakage.** Spatially autocorrelated samples make random splits optimistic [@meyer], which is why reBEN moved to a geographic split. EuroSAT is still mostly evaluated on random splits. We quantify the leakage and report grouped and geographic results.

**Band selection.** Filter methods rank bands by statistics such as minimum-redundancy maximum-relevance (mRMR) or principal-component loadings. Embedded methods learn the selection inside the classifier. The concrete autoencoder selects exactly *k* inputs through an annealed Gumbel-softmax [@concrete_ae]. The dropout concrete autoencoder adapts this to hyperspectral bands [@dropout_cae]. Hard-concrete L0 gates [@l0] and straight-through estimators [@ste] make sparse masks trainable. Squeeze-and-excitation [@se] instead re-weights channels per image, so it must read every band. The closest study to ours compares band-use strategies on Sentinel-type data. It finds that using all bands is a strong baseline and that channel attention has a negligible effect [@vaze].

**Physics-guided learning.** Theory-guided data science [@tgds] makes scientific consistency a training objective and expects better generalisation when labels are scarce. Spectral indices are usually given to classifiers as extra input channels [@yassine]. We use NDVI and NDMI as auxiliary targets instead, and add a matched non-physical control.

**Consistency and robustness.** Consistency between augmented views is central to semi-supervised multispectral classification [@msmatch]. Colour jitter or independent per-band noise changes band ratios. Our views keep the ratios and vary only illumination and calibration, and we test robustness and geographic transfer separately.

**Explainability and reality checks.** Integrated Gradients [@ig] attributes a prediction to input features and can be summed per band. Sanity checks [@adebayo] and remote-sensing evaluations [@kakogeorgiou; @klotz] show that the reliability of an explanation depends on the model and the data. Reality-check studies have shown that progress claimed under weak baselines can vanish under controlled comparison [@recht; @musgrave; @dacrema].

**The gap.** Table 1 summarises the controls in the prior work we examined. None of these studies combines a learned selector with a random-subset control, a physics target with a matched control, a cross-seed check of the selected bands, and a leakage-aware split. This study adds all four.

**Table 1.** Controls reported in the prior work we examined, compared with this study. "—" means outside the paper's scope or not assessed by us. This is a scoped reading, not a systematic review.

| Work | Setting | Learned selection | Random-subset control | Matched auxiliary control | Cross-seed stability check | Leakage-aware split |
|---|---|---|---|---|---|---|
| EuroSAT [@eurosat] | S2 benchmark | — | — | — | — | no (random) |
| reBEN [@reben] | S2 benchmark | — | — | — | — | yes (geographic) |
| Vaze et al. [@vaze] | band-use strategies | yes (optimisation, attention) | no | — | — | — |
| Dropout CAE [@dropout_cae] | hyperspectral bands | yes | no | — | — | — |
| TGDS [@tgds] | theory-guided ML | — | — | not prescribed | — | — |
| XAI in RS [@kakogeorgiou; @klotz] | post-hoc explanations | — | — | — | not for learned band sets | — |
| **This study** | S2 patches, 2 datasets | yes, *k*-channel export | yes | yes | yes, vs chance | yes (grouped, geographic) |

<!-- widths: 17,16,15,12,13,15,14 -->
