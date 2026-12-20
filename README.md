# Spectral-Spatial CNN-Transformer

An experimental PyTorch project for classifying Sentinel-2 satellite patches from EuroSAT. It compares compact multispectral CNN baselines with a CNN-Transformer hybrid and optional learnable spectral-band selection. The implementation and experiment configs are organized under the package name **AgriSpec-XAI**.

<p align="center">
  <img src="assets/eurosat-spectral-composites.png" alt="EuroSAT RGB and false-colour spectral composites across land-cover classes" width="900">
</p>
<p align="center"><em>EuroSAT examples rendered as RGB and false-colour multispectral composites.</em></p>

## What this repository contains

- Compact residual CNN and CNN-Transformer classifiers for 64 × 64 patches.
- Optional static sparse gates for selecting a fixed set of Sentinel-2 bands.
- Training and evaluation utilities, model configs, and precomputed split definitions.
- The EuroSAT RGB and multispectral image files.
- BigEarthNet v2 packing and Kaggle GPU training code, with summary results.
- Tests for band selection, model export, augmentation, band mapping, and split integrity.

Research PDFs, literature files, personal documents, working master notes, local caches, training checkpoints, and run logs are intentionally not included.

## Model architecture

The main hybrid model keeps the CNN's local spatial features and adds attention over intermediate spatial tokens. A spectral gate can be enabled before the encoder; physics-index and consistency losses are optional training objectives.

```mermaid
flowchart LR
    I["Sentinel-2 patch<br/>12 or 13 bands · 64×64"] --> G["Optional static<br/>BandGate (k of C)"]
    G --> S["CNN stem + residual stages"]
    S --> F["Final CNN feature map"]
    S --> T["Stride-8 feature map<br/>8×8 spatial tokens"]
    T --> P["1×1 projection +<br/>learned 2-D positions"]
    P --> X["Pre-norm Transformer<br/>encoder"]
    X --> TP["Token mean pool"]
    F --> CP["CNN global average pool"]
    TP --> M["Gated fusion<br/>(or concatenation)"]
    CP --> M
    M --> C["Classifier<br/>10 land-cover classes"]
    M -. optional .-> A["Physics auxiliary head<br/>NDVI / NDMI statistics"]
```

### Components

| Component | Implementation |
|---|---|
| **BandGate** | One learnable logit per input band. `topk_st` and `hard_concrete` modes learn a shared, static selection; evaluation uses an exact k-hot mask. The selected first-layer weights can be exported as a genuine k-channel model. |
| **SmallResNet** | A stride-2 convolutional stem followed by four residual stages. The default stage widths are 32, 64, 128, and 256 channels. |
| **Squeeze-and-Excitation** | Optional channel attention inside residual blocks, or an optional input-band SE gate. Input-band weights are per-image and are distinct from the static `BandGate`. |
| **CNNTransformer** | Projects the CNN stride-8 feature map into spatial tokens (8 × 8 = 64 tokens for a 64 × 64 input), adds learned positional embeddings, applies pre-norm Transformer encoder layers, and pools the tokens. |
| **Fusion and head** | Combines pooled Transformer tokens with the final CNN embedding using a learned sigmoid gate (or concatenation), then predicts the class. |
| **Optional training heads/losses** | An auxiliary head predicts NDVI/NDMI summary targets. Training can also add a band-sparsity penalty and consistency loss between radiometric views. All can be disabled through config weights. |

### Included model variants

The YAML files in `configs/runs/` define experiment variants:

- **RGB CNN** — compact residual CNN using visible RGB bands.
- **12-/13-band CNN** — multispectral residual CNN baselines.
- **SE CNN / input-SE CNN** — feature-channel or input-band SE attention.
- **CNN-Transformer** — hybrid spatial-attention encoder with gated feature fusion.
- **Gated variants** — any supported encoder can use `topk_st` or `hard_concrete` spectral selection.
- **RGB ResNet-50 baseline** — the separate `scripts/b1_resnet50_rgb.py` baseline.

## EuroSAT data

Both dataset variants are included:

- `EuroSAT_MS/EuroSAT_MS/` — 27,000 multispectral GeoTIFF patches across 10 classes (13 bands per patch).
- `EuroSAT_RGB/` — 27,000 RGB images across the same 10 classes.

The raw multispectral files occupy approximately 2.7 GB; RGB files occupy approximately 88 MB. The processed NumPy cache is **not** included because it is reproducible and adds another multi-gigabyte copy. The training pipeline's canonical 12-band selection and file-order mapping are defined in `configs/band_map_eurosat.yaml` and `src/agrispec/data/eurosat.py`.

The project also includes random, grouped, and geographic split CSVs under `splits/`. If you redistribute or reuse the dataset, follow the dataset's applicable terms and attribution requirements.

<p align="center">
  <img src="assets/eurosat-band-spectra.png" alt="EuroSAT class-mean reflectance spectra across Sentinel-2 bands" width="900">
</p>
<p align="center"><em>Measured class-mean spectra and the verified Sentinel-2 band order.</em></p>

## Setup

Python 3.11 or newer is required.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e .
```

## Prepare the multispectral cache

The training loader reads a generated uint16 NumPy cache for efficient access. From the repository root:

```powershell
python scripts/build_eurosat_cache.py
```

This reads the GeoTIFFs in `EuroSAT_MS/EuroSAT_MS/` and writes generated files under `data/processed/`. They are ignored by Git. Split and normalization configs are already provided in this repository.

The optional physics auxiliary loss (`loss.lambda_index > 0`) also needs the per-patch NDVI/NDMI targets. Build them once after the cache:

```powershell
python scripts/make_index_targets.py
```

Baselines, the smoke test and the test suite do not need this step.

## Train and test

```powershell
# Quick model/gate smoke test
python scripts/smoke_test.py

# Train the CNN-Transformer configuration
python scripts/train.py configs/runs/b8_cnn_transformer_12band.yaml --set seed=1 train.epochs=5

# Example: same model with a 4-band gate and the physics auxiliary loss (needs make_index_targets.py)
python scripts/train.py configs/runs/b8_cnn_transformer_12band.yaml --set model.gate=topk_st model.k=4 loss.lambda_index=0.1

# Run the full test suite (data-dependent tests require the cache above)
python -m pytest -q
```

Each run appends a row to `results/results.csv` and writes its config and metrics to `results/runs/`. Checkpoints, logs and predictions stay local and are not committed.

`configs/base.yaml` sets `num_threads: 10` for CPU training. Change it to suit your machine, or override it per run with `--set num_threads=4`.

## Repository layout

```text
assets/                 README figures
configs/                Base, band-map, normalization, and run configurations
EuroSAT_MS/             Raw 13-band GeoTIFF dataset
EuroSAT_RGB/            Raw RGB dataset
scripts/                Cache building, index targets, analysis, training, and baseline scripts
splits/                 Random, grouped, and geographic split definitions
src/agrispec/data/      EuroSAT loading, augmentation, and index targets
src/agrispec/models/    Band gate, residual CNN, CNN-Transformer, model factory
src/agrispec/train/     Training and evaluation loop
tests/                  Focused model, data, and split tests
```

## BigEarthNet v2 training

BigEarthNet v2 (reBEN) is not stored here. `scripts/pack_bigearthnet.py` reads the official `BigEarthNet-S2.tar.zst` and `metadata.parquet` and writes compressed `.npz` shards for upload as a private Kaggle dataset. `kaggle_jobs/` holds the multi-label GPU training script. Add a `kernel-metadata.json` for your own account (`kaggle kernels init`), with the shard dataset and a dataset containing `metadata.parquet` and `src/agrispec/models/{cnn,gate,transformer,factory}.py` as sources.

```powershell
python scripts/pack_bigearthnet.py --metadata metadata.parquet --out D:\ben_shards
kaggle datasets create -p D:\ben_shards
kaggle kernels push -p kaggle_jobs/ben_b8 --accelerator NvidiaTeslaT4
kaggle kernels push -p kaggle_jobs/ben_rgb --accelerator NvidiaTeslaT4
kaggle kernels push -p kaggle_jobs/ben_s5_gate_k6 --accelerator NvidiaTeslaT4
kaggle kernels push -p kaggle_jobs/ben_fixed6 --accelerator NvidiaTeslaT4
kaggle kernels push -p kaggle_jobs/ben_rgbnir --accelerator NvidiaTeslaT4
```

Kaggle jobs for the gate, physics-head (`ben_s6_*`), control-head (`ben_s6c_*`) and consistency-loss (`ben_s7_*`) runs follow the same pattern; see `kaggle_jobs/`.

CNN-Transformer on the official test split (119,825 patches, 19 classes). Values are mean ± sample std over seeds; a single value means one seed.

| Input | Bands | Seeds | Macro mAP | Micro mAP | Macro F1 | Micro F1 |
|---|---|---|---|---|---|---|
| RGB (B04, B03, B02) | 3 | 3 | 0.648 ± 0.008 | 0.827 ± 0.005 | 0.571 ± 0.015 | 0.722 ± 0.007 |
| Learned gate, k = 3 | 3 | 3 | 0.655 ± 0.018 | 0.825 ± 0.013 | 0.565 ± 0.016 | 0.725 ± 0.014 |
| Gate k = 3 + physics head | 3 | 1 | 0.668 | 0.836 | 0.580 | 0.736 |
| Gate k = 3 + control head | 3 | 1 | 0.669 | 0.835 | 0.586 | 0.736 |
| RGB+NIR (adds B08) | 4 | 3 | 0.672 ± 0.005 | 0.839 ± 0.006 | 0.605 ± 0.008 | 0.738 ± 0.006 |
| Learned gate, k = 4 | 4 | 3 | 0.673 ± 0.013 | 0.839 ± 0.009 | 0.599 ± 0.011 | 0.736 ± 0.012 |
| Gate k = 4 + physics head | 4 | 3 | 0.667 ± 0.007 | 0.834 ± 0.008 | 0.582 ± 0.021 | 0.732 ± 0.012 |
| Gate k = 4 + control head | 4 | 3 | 0.665 ± 0.017 | 0.832 ± 0.014 | 0.594 ± 0.016 | 0.731 ± 0.017 |
| Gate k = 4 + consistency loss | 4 | 3 | 0.678 ± 0.007 | 0.841 ± 0.008 | 0.603 ± 0.009 | 0.742 ± 0.008 |
| Learned gate, k = 6 | 6 | 3 | 0.672 ± 0.004 | 0.837 ± 0.009 | 0.590 ± 0.015 | 0.735 ± 0.009 |
| Gate's seed-0 bands (B01, B04, B05, B8A, B11, B12), trained from scratch | 6 | 3 | 0.677 ± 0.009 | 0.837 ± 0.005 | 0.600 ± 0.010 | 0.739 ± 0.007 |
| All 12 bands | 12 | 3 | 0.685 ± 0.012 | 0.846 ± 0.007 | 0.619 ± 0.014 | 0.746 ± 0.009 |

External backbones on the same split (1 seed each):

| Backbone | Bands | Params | Macro mAP | Micro mAP | Macro F1 | Micro F1 |
|---|---|---|---|---|---|---|
| ResNet-50, ImageNet-pretrained | 3 (RGB) | 23.6 M | 0.676 | 0.834 | 0.636 | 0.748 |
| MobileNetV3-Small, from scratch | 12 | 1.5 M | 0.670 | 0.840 | 0.589 | 0.736 |
| MobileNetV3-Small, from scratch | 6 (gate's seed-0 bands) | 1.5 M | 0.647 | 0.833 | 0.561 | 0.728 |
| EfficientNet-B0, from scratch | 12 | 4.0 M | 0.688 | 0.850 | 0.614 | 0.752 |

A pretrained ResNet-50 on RGB alone scores 2.8 points above our RGB CNN-Transformer and only 0.9 below it with 12 bands, and EfficientNet-B0 on 12 bands matches our 12-band model (0.688 vs 0.685 ± 0.012). The compact CNN-Transformer is therefore not more accurate than standard backbones; its advantage is size.

More fixed subsets and a larger gate, CNN-Transformer (seed 0 only):

| Input | Bands | Macro mAP | Micro mAP | Macro F1 | Micro F1 |
|---|---|---|---|---|---|
| mRMR subset (B02, B03, B08, B8A, B11, B12) | 6 | 0.689 | 0.844 | 0.615 | 0.745 |
| PCA-loading subset (B02, B06, B07, B8A, B11, B12) | 6 | 0.681 | 0.841 | 0.604 | 0.743 |
| Random subset (B01, B02, B04, B06, B07, B09) | 6 | 0.664 | 0.835 | 0.593 | 0.737 |
| Learned gate, k = 6, same seed | 6 | 0.668 | | | |
| Learned gate, k = 8 | 8 | 0.685 | 0.849 | 0.605 | 0.748 |

With one seed each, these are indications, not conclusions. The mRMR and PCA subsets score above the k = 6 gate's 3-seed mean (0.672 ± 0.004); the random subset, which has no shortwave-infrared band, scores below it.

Bands chosen by the learned gate in each seed:

| Gate | Seed 0 | Seed 1 | Seed 2 | Mean Jaccard overlap |
|---|---|---|---|---|
| k = 3 | B04, B08, B12 | B02, B8A, B11 | B04, B06, B11 | 0.13 |
| k = 4 | B04, B8A, B11, B12 | B02, B05, B8A, B11 | B03, B05, B08, B11 | 0.27 |
| k = 4 + physics head | B04, B05, B8A, B12 | B02, B04, B08, B11 | B03, B04, B08, B11 | 0.30 |
| k = 4 + control head | B01, B04, B8A, B11 | B02, B05, B09, B11 | B03, B05, B08, B11 | 0.21 |
| k = 4 + consistency loss | B04, B8A, B11, B12 | B02, B07, B11, B12 | B03, B04, B08, B11 | 0.27 |
| k = 6 | B01, B04, B05, B8A, B11, B12 | B02, B04, B05, B08, B11, B12 | B01, B03, B04, B06, B08, B11 | 0.39 |

Every multispectral input beats RGB on average, and 12 bands have the highest 3-seed mean. The learned gate does not yet beat a hand-picked RGB+NIR input at k = 4, and each seed selects a different band set; only a shortwave-infrared band (B11 or B12) is chosen in every seed. Over 3 seeds the physics auxiliary head scores the same as a control head of equal size (0.667 and 0.665 macro mAP), so physics guidance brings no benefit here either. The consistency loss gives the best k = 4 score (0.678) with a smaller spread, but its gain over the gate alone (+0.005) is within seed noise. The chosen bands depend more on the seed than on the loss: seed 1 picks B02 and seed 2 picks B03 in every variant, and B11 is chosen in 11 of 12 runs. Seed 0 of the k = 6 gate comes from `ben_s5_gate_k6/`; seeds 1 and 2 come from `ben_s5_gate_k6_rerun/`, because the first attempts hit the Kaggle time limit. Runs that stopped early are kept in `results/runs/_incomplete/` and are excluded from the averages.

Averaging the three seeds' predictions (`scripts/ben_postprocess.py`) raises test macro mAP to 0.710 for 12 bands, 0.700 for the fixed 6 bands, 0.693 for RGB+NIR and 0.669 for RGB.

Per-seed and per-class scores are in `results/runs/ben_*_summary_3seeds.csv` (rebuild with `scripts/ben_summary.py`). The seed-by-seed comparison is in `results/runs/ben_b8_rgb_vs_12band.csv`.

## EuroSAT results

Test accuracy, mean ± sample std over seeds (30 epochs, no early stopping). The grouped split is the primary one; the random and geographic splits test how much the result depends on the split.

| Model | Grouped (5 seeds) | Random (3 seeds) | Geographic (3 seeds) |
|---|---|---|---|
| Compact CNN, RGB | 0.969 ± 0.002 | 0.975 ± 0.001 | 0.926 ± 0.001 |
| Compact CNN, 12 bands | 0.982 ± 0.002 | 0.986 ± 0.001 | 0.944 ± 0.005 |
| CNN-Transformer, 12 bands | 0.980 ± 0.001 | 0.987 ± 0.001 | 0.938 ± 0.011 |

Learned gate on the CNN-Transformer, grouped split, 3 seeds:

| Gate | Test accuracy | Mean Jaccard overlap of chosen bands |
|---|---|---|
| k = 3 | 0.967 ± 0.001 | 0.13 |
| k = 4 | 0.967 ± 0.004 | 0.16 |
| k = 6 | 0.975 ± 0.002 | 0.34 |

Twelve bands beat RGB in every seed on all three splits, by 1.0 to 1.9 points. The CNN-Transformer matches but does not beat the 12-band CNN. Half of the gain comes from one class pair: confusions between PermanentCrop and HerbaceousVegetation fall from 40.8 to 6.2 test patches (`results/confusion_pairs.md`). The 12-band advantage grows as training labels get scarcer (grouped split, 3 seeds; full data uses 5):

| Training data | RGB CNN | 12-band CNN | Gain |
|---|---|---|---|
| 10 % | 0.869 ± 0.007 | 0.936 ± 0.004 | +6.7 points |
| 20 % | 0.915 ± 0.008 | 0.963 ± 0.000 | +4.7 points |
| 50 % | 0.955 ± 0.005 | 0.977 ± 0.002 | +2.2 points |
| 100 % | 0.969 ± 0.002 | 0.982 ± 0.002 | +1.3 points |

Band attention does not help either. With squeeze-and-excitation (SE) blocks added inside the 12-band CNN, or a single SE layer re-weighting the input bands, accuracy stays within one standard deviation of the plain 12-band CNN (grouped split, 3 seeds):

| Model | Params | Test accuracy | Difference from 12-band CNN |
|---|---|---|---|
| Compact CNN, 12 bands (5 seeds) | 1.23 M | 0.982 ± 0.002 | — |
| CNN + SE blocks (B6) | 1.28 M | 0.980 ± 0.002 | −0.12 ± 0.26 points |
| CNN + input-band SE (B7) | 1.23 M | 0.982 ± 0.001 | +0.01 ± 0.14 points |
| Wider CNN, matched to the CNN-Transformer's size (B3w) | 1.60 M | 0.983 ± 0.002 | +0.12 ± 0.37 points |
| CNN + NDVI, NDMI, NDWI, NBR, NDRE input channels (B5) | 1.23 M | 0.981 ± 0.002 | −0.02 ± 0.02 points |

Extra width and hand-made spectral indices also add nothing: the 12-band CNN already learns what those indices encode.

Auxiliary losses on the k = 4 gate (CNN-Transformer, grouped split, 3 seeds):

| Gate k = 4 variant | Test accuracy |
|---|---|
| Gate only | 0.967 ± 0.004 |
| + physics head (predicts NDVI/NDMI statistics) | 0.966 ± 0.006 |
| + control head (predicts non-physical band ratios) | 0.968 ± 0.001 |
| + radiometric consistency loss | 0.971 ± 0.001 |

The physics head scores no better than the control head of the same size, so on EuroSAT it brings no benefit from physics. The consistency loss gives the highest mean and the smallest spread, but the gain over the gate alone (+0.35 points) is within seed noise. With 4 bands, every gate variant stays about 1 point below the 12-band CNN (0.982).

Fixed band subsets against the learned gate (same CNN-Transformer, grouped split, 3 seeds; the random subset is a different set in each seed):

| Input | k = 4 | k = 6 |
|---|---|---|
| Learned gate | 0.967 ± 0.004 | 0.975 ± 0.002 |
| RGB+NIR (B02, B03, B04, B08) | 0.976 ± 0.001 | — |
| mRMR subset | 0.968 ± 0.001 | 0.976 ± 0.001 |
| PCA-loading subset | 0.969 ± 0.001 | 0.976 ± 0.002 |
| Random subset | 0.973 ± 0.000 | 0.977 ± 0.004 |

The gate never beats the best fixed subset of the same size. At k = 4 it is 0.9 points below RGB+NIR and 0.6 points below a random choice of bands, so learning which bands to read costs accuracy here instead of adding it.

Adding the physics head on top of the consistency loss (S8: gate + physics head + consistency loss, k = 4) scores 0.971 ± 0.001, the same as the consistency loss alone (0.971 ± 0.001). On the geographic split the consistency loss does not help either: 0.917 ± 0.006 with it and 0.917 ± 0.005 without it (k = 4, 3 seeds).

As on BigEarthNet, the gate picks a different band set in each seed: its band probabilities stay between 0.41 and 0.65, and only B12 (6 of 9 gate runs), B8A (5) and B08 (4) recur. Report the gate as band frequency across seeds, not as a single chosen set.

### Robustness to radiometric shifts (EuroSAT, grouped split)

Change in test accuracy (points) when the raw test images are scaled or given correlated noise before normalisation (`scripts/eurosat_robustness.py`):

| Model | Seeds | Gain × 0.9 | Gain × 1.1 | Noise 3 % |
|---|---|---|---|---|
| Compact CNN, RGB | 5 | −2.16 ± 0.49 | −1.30 ± 0.39 | −17.93 ± 1.39 |
| Compact CNN, 12 bands | 5 | −1.30 ± 0.22 | −1.41 ± 0.26 | −0.05 ± 0.10 |
| Gate k = 4 | 3 | −1.75 ± 1.29 | −1.23 ± 0.49 | −0.44 ± 0.76 |
| Gate k = 4 + consistency loss | 3 | −0.81 ± 0.44 | −0.55 ± 0.07 | −0.27 ± 0.15 |
| Gate k = 4 + physics head + consistency loss (S8) | 3 | −0.49 ± 0.42 | −0.55 ± 0.24 | −0.04 ± 0.05 |
| Fixed RGB+NIR, CNN-Transformer | 3 | −2.11 ± 0.21 | −1.23 ± 0.19 | −0.73 ± 0.13 |

The consistency loss lowers the mean loss under gain shifts, with or without the physics head. Against the gate alone the gain at × 1.1 appears in all three seeds (+0.69 points), but its paired 95 % interval [−0.38, +1.75] includes zero. The fixed RGB+NIR input, the most accurate 4-band model on clean data, loses as much as RGB, so a low band count alone does not bring robustness. Infrared bands make every model almost immune to pixel noise, which costs the RGB model 18 points.

### CPU latency (EuroSAT, 64 × 64 patches)

Median of 300 forward passes at batch 1, 10 threads, on the study laptop (`scripts/eurosat_latency.py`, output in `results/latency_eurosat.csv`):

| Model | Bands read | Params | Latency (ms) |
|---|---|---|---|
| Compact CNN, RGB | 3 | 1.23 M | 1.58 |
| Compact CNN, 12 bands | 12 | 1.23 M | 1.74 |
| CNN-Transformer, 12 bands | 12 | 1.59 M | 2.65 |
| CNN-Transformer, 4 bands (same as an exported k = 4 gate) | 4 | 1.59 M | 2.61 |

Every model runs in under 3 ms per patch. Reading 4 bands instead of 12 saves almost no compute, because the first convolution is a small part of the network, so band selection saves data volume, not CPU time.

### Band explanations (EuroSAT, grouped split)

Integrated Gradients (IG) and band occlusion on the 12-band models, 5 seeds each (`scripts/xai_bands.py`, output in `results/xai/`). The deletion test removes bands one by one from each test patch and reports the area under the accuracy curve (lower = the ranking found the bands the model uses).

| Measure | 12-band CNN | 12-band CNN-Transformer |
|---|---|---|
| Deletion AUC, IG order / random / reverse IG order | 0.16 / 0.40 / 0.63 | 0.18 / 0.41 / 0.66 |
| Spearman ρ between IG and occlusion rankings | 0.76 ± 0.16 | 0.84 ± 0.07 |
| Jaccard overlap of the top-4 IG bands across seeds | 0.56 | 0.63 |
| Top bands (IG) | B02, B04, B12, B03 | B02, B12, B04, B03 |

<p align="center">
  <img src="report/figures/fig_xai_bands.png" alt="Per-band IG share and occlusion drop, and deletion curves, for the 12-band CNN" width="900">
</p>

The attributions are faithful under mean-replacement deletion and, unlike the gate's selections (Jaccard 0.13–0.34), stable across seeds. Blue, red and SWIR 2 matter most; the water-vapour band B09 matters least. Removing even one band at test time costs 4–47 points, so the 12-band models have no redundancy against a missing band.

All aggregated results, including per-seed differences against RGB and 12 bands, are in `results/summary_all.md` and `results/summary_all.csv`. Rebuild them with:

```powershell
python scripts/summarize_all.py
```

## Status (20 December 2026)

Seeds 1 and 2 of the single-seed BigEarthNet runs (fixed 6-band subsets, external backbones, gate k = 8) are training on Kaggle. All other runs are finished.

Planned but not run: ≥ 20 random subsets per k (3 were run), the pretrained ResNet-50 on EuroSAT (B1), the CNN initialised from RGB weights (B4), band-drop robustness, retraining-based deletion, SHAP and cross-dataset transfer.

## Notes

- Model outputs are experimental and should be evaluated on the intended geographic and class distribution before practical use.
- Generated caches, logs, predictions, and checkpoints are local-only. Summary metrics and run configs are kept under `results/`.
- The repository includes about 54,000 image files (~2.8 GB), so the first clone is slow. For code only, use `git clone --filter=blob:none --sparse` followed by `git sparse-checkout set src scripts configs splits tests assets`, then download EuroSAT separately from the official source below.

## Dataset credit

The EuroSAT images in `EuroSAT_MS/` and `EuroSAT_RGB/` are redistributed from the official EuroSAT release (<https://github.com/phelber/eurosat>), published under the MIT License. If you use them, cite:

> P. Helber, B. Bischke, A. Dengel, and D. Borth, "EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification," *IEEE Journal of Selected Topics in Applied Earth Observations and Remote Sensing*, vol. 12, no. 7, pp. 2217–2226, 2019.

```bibtex
@article{helber2019eurosat,
  title   = {EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification},
  author  = {Helber, Patrick and Bischke, Benjamin and Dengel, Andreas and Borth, Damian},
  journal = {IEEE Journal of Selected Topics in Applied Earth Observations and Remote Sensing},
  volume  = {12},
  number  = {7},
  pages   = {2217--2226},
  year    = {2019}
}
```

## License

The code in this repository is released under the MIT License (see `LICENSE`). The EuroSAT data keep their original license and attribution requirements.
