# Phase report — AgriSpec-XAI (PG-ASST / COPS)

> **Historical document, last updated 28 November 2026.** Items marked running, queued or open below have since finished or were dropped. Current results are in `results/summary_all.md`, current status is in `README.md`, and the conclusions are in `report/paper_v2/paper.md`.

Updated 2026-11-28 (Phases 0–6 unchanged since 2026-11-12; Phases 7–9 rewritten with multi-seed EuroSAT and BigEarthNet results). For each phase: **what was done · what was used · what is special · what was achieved · gate**.
Numbers are measured by the named script unless marked as from a paper.

---

## Phase 0 — Setup and ground rules ✅

* **Done:** project package `agrispec` (`src/`), YAML config system with inheritance (`configs/base.yaml` → `configs/runs/*.yaml`), run directories with config + manifest (split/norm/band-map hashes) + history + metrics + checkpoint, a global `results/results.csv`, decision log, pytest suite.
* **Used:** Python 3.14 venv, PyTorch 2.15 (CPU), rasterio, numpy/pandas/scikit-learn, fvcore (FLOPs), captum/shap (for Phase 9), timm/torchvision.
* **Special:** the sparse **BandGate** (one logit per band; straight-through top-k *and* hard-concrete/L0) plus `export_k_channel`, which rebuilds the network with a genuinely *k-input-channel* first convolution — unselected bands are never read at inference.
* **Achieved:** smoke test on random (B, 12, 64, 64): for every k ∈ {3,4,6,8,12} and both gate types the gate keeps exactly k bands, unselected channels are exactly zero, gradients reach the gate, and the k-channel copy reproduces the masked model (max |Δlogit| ≈ 1e-8).
* **Hardware finding:** no NVIDIA GPU (Intel UHD only) → CPU training (D-001).
* **Gate:** passed (`scripts/smoke_test.py`, `tests/test_gate.py`).

## Phase 1 — Dataset knowledge and literature ✅

* **Done:** all 10 uploaded PDFs text-extracted and read for facts; web search on differentiable band selection; `docs/fact_sheet.md`, `docs/literature_review.md` (novelty table).
* **Special findings:** `BigEarth.pdf` is **BigEarthNet-MM (2021, 590,326 pairs)**, not reBEN v2.0 (549,488) — reBEN facts still need the primary paper (D-017). Hard-concrete/L0 band gates already exist for *hyperspectral* data (EHBS/CHBS 2024, SGBR-HC 2026), so the gate alone is not novel; the physics-distillation + consistency + faithfulness + leakage-aware evaluation package on Sentinel-2 was not found → candidate contribution, not a "first" claim.
* **Gate:** passed (every number tagged with a source; novelty table drafted).

## Phase 2 — Bands and classes ✅

* **Done:** 12-band table with measured separability, 10 class cards each with a testable prediction, NDVI/NDMI definitions and class means, agricultural label rules (EuroSAT binary, +Pasture variant, BigEarthNet draft mapping) — `docs/bands_and_classes.md`.
* **Gate:** passed.

## Phase 3 — Obtain and inspect the data ✅

* **Done:** read all 27,000 GeoTIFFs once into a uint16 cache (≈1 min, 2.9 GB) with a metadata table (CRS, coordinates, hashes, QC stats).
* **Key discovery — band order:** the EuroSAT MS files store **B01…B08, B09, B10, B11, B12, B8A** (B8A *last*). Proven from data: pixel correlation with B08 is 0.979 for file channel 12 vs 0.736 for channel 8; channel 9 averages 12 DN (cirrus); channel 8 is dark for every class (945 nm water vapour). A loader assuming standard order would mislabel four bands — this also explains the inconsistent band table in Yassine et al.
* **Georeferencing:** yes — 10 UTM zones, per-patch lat/lon recovered → geographic splits possible.
* **Gate:** passed (band order verified, georeferencing known; BigEarthNet split files pending its download).

## Phase 4 — Visualisation and quality checks ✅

* **Done:** composites (RGB, NIR false colour), class counts, geography map, invalid/constant/duplicate checks, spatial-overlap analysis, class spectral signatures and NDVI/NDMI by class (train split only), Fisher ratios, spectral-only baseline B0 — `docs/qc_report.md`.
* **Key discovery — spatial leakage:** 527 patch pairs have overlapping footprints (111 across classes) and **59 % of patches have another patch within 1 km**. A random split puts 2,271 such neighbour groups across train/test.
* **Decisive cheap test:** bands *do* differ between classes. A random forest on per-band mean/std only (no spatial information) reaches **88.2 ± 0.2 % (12 bands) vs 74.7 % (RGB)** test accuracy. Crop classes are best separated by **B04 (red) and B12 (SWIR2)**, not NIR.
* **Gate:** passed (every issue has a logged decision).

## Phase 5 — Data preparation pipeline ✅

* **Done:** three 70/10/20 stratified splits — `random` (literature-comparable), **`grouped`** (neighbour groups kept whole; primary), `geo` (1° blocks; geographic hold-out) — plus 10/20/50 % low-data subsets; train-only per-band normalisation; per-patch NDVI/NDMI mean/std targets; `EuroSATSplit` loader with band-aligned flips/rotations and physically plausible consistency views (shared gain + correlated noise, no colour jitter).
* **Training data flow:** cache (uint16) → select canonical bands → batch → float → (augment geometry on all bands together) → (two radiometric views for consistency) → normalise with train mean/std → model.
* **Gate:** passed — 21 pytest tests: flips change all bands identically; no path in two splits; grouped/geo splits keep every neighbour group in one split; B8A read from the right channel; normalisation fitted on train only.

## Phase 6 — Link data to the research question ✅

* **Done:** hypothesis table H1–H7, each with the experiment and the result that would reject it; pair-level predictions; static selection decided; control auxiliary head designed; H6 margin pre-registered at 1.0 point — `docs/hypotheses_and_plan.md`.
* **Gate:** passed.

## Phase 7 — Baselines, protocol, experiment plan ⏳ (mostly done; B1 and low-data arm open)

* **Done:** protocol fixed (D-019, D-020); baseline models implemented (compact ResNet B2/B3, SE B6, input-band SE B7, CNN→Transformer B8 with 64 region tokens and gated fusion); trainer with fixed 30 epochs + best-val checkpoint, single test evaluation, bootstrap CI, agricultural metrics, cost report; filter-selection subsets (mRMR, PCA loadings, 20 random draws, RGB, RGB+NIR); B1 ResNet-50 reproduction script (GPU-ready).
* **Multi-seed EuroSAT ladder:** B2/B3/B8 v2 trained with seeds 0–3 (grouped split, full training data). Seed 4 is running locally (`eurosat-runs`, 2026-11-28: B2 s4 running, then B3 s4, B8 s4); the earlier aborted B2 s4 folder was moved to `results/runs/_incomplete/`. Queued next: random and geo splits (B2/B3/B8, seeds 0–2), then EuroSAT gate S5 k=4, 6, 3 (seeds 0–2, grouped). About 30 runs, ~18 h. **No low-data runs are queued.**
* **Still open for the gate:** B1 ResNet-50 RGB reproduction (GPU), seed 4, low-data (10/20/50 %) runs, random/geo splits, B4–B7, parameter-matched B3-wide.

### Results (multi-seed; source: `results/summary_all.md`, generated by `scripts/summarize_all.py`)

Grouped split, 5,400 test patches, mean ± sample std over seeds 0–3. Paired Δ is per-seed difference.

| ID | Model | Bands | Seeds | Test acc | Test macro-F1 | Agri F1 | Params | MFLOPs |
|---|---|---|---|---|---|---|---|---|
| B0 | Random forest (mean/std) | 12 | 3 | 88.2 ± 0.2 % | 87.8 % | — | — | — |
| B0 | Random forest (mean/std) | RGB | 3 | 74.7 % | 73.7 % | — | — | — |
| B2 | Compact CNN, scratch | RGB | 4 | **96.92 ± 0.21 %** | 96.83 ± 0.21 % | 96.14 ± 0.39 % | 1.23 M | 64.2 |
| B3 | Same compact CNN, scratch | 12 | 4 | **98.19 ± 0.17 %** | 98.13 ± 0.15 % | 98.23 ± 0.19 % | 1.23 M | 66.8 |
| B8 v2 | CNN→Transformer (64 tokens) | 12 | 4 | **98.07 ± 0.05 %** | 98.01 ± 0.05 % | 97.88 ± 0.18 % | 1.59 M | 76.5 |

*The first B8 run (seed 0, early-stopped at epoch 14) is invalid (D-020) and excluded everywhere.*

* **H1 on EuroSAT — supported on full data (4 seeds).** B3 − B2 = **+1.27 ± 0.33 points** (paired, 4/4 seeds higher); seed ranges do not overlap (96.65–97.13 vs 97.94–98.30). The pre-registered rejection rule (12-band mean ≤ RGB mean + 1 seed-std) is clearly not met. Agricultural F1 rises 96.1 → 98.2 %. The 10 %-data arm of H1 and seed 4 are still outstanding.
* **H7 — no evidence for the Transformer.** B8 v2 − B3 = −0.12 ± 0.16 points (1/4 seeds higher, ranges overlap) with 29 % more parameters and 15 % more FLOPs. B8 is more seed-stable (std 0.05). The formal H7 test needs the parameter-matched B3-wide, not yet run.
* Seed-0 reading from 2026-11-12 (+1.6 points) was an upper draw; the 4-seed gap is +1.27.
* Context: published from-scratch ResNet-50 on RGB ≈ 96.4 % (Helber Table II, random split); our compact RGB CNN reaches 96.9 % on the stricter grouped split.

## Phase 8 — PG-ASST build in stages; BigEarthNet baselines and band selection ⏳

All BigEarthNet (reBEN, official split: 237,871 train / 122,342 val / 119,825 test, 19 classes) runs use the **same CNN-Transformer** (1.61 M params, 225 region tokens, 120×120 px, 20 epochs, Tesla T4 on Kaggle); only the input bands differ. Gate runs use the straight-through top-k gate and are scored with the **exported k-channel model** (`k_channel_logit_gap` = 0.0 in every run). Metric = test macro mAP ×100 unless noted; mean ± sample std over seeds.

| Input | Bands read | Seeds | Macro mAP | Micro mAP | Macro F1 | Micro F1 | Δ vs RGB (paired) | Δ vs 12 bands (paired) |
|---|---|---|---|---|---|---|---|---|
| RGB (B02-B04) | 3 | 3 | 64.79 ± 0.81 | 82.71 ± 0.46 | 57.10 ± 1.48 | 72.25 ± 0.70 | ref | −3.69 ± 0.72 |
| Learned gate k=3 (B04, B08, B12) | 3 | **1** | 66.93 | 83.67 | 57.81 | 73.60 | +2.16 (1 seed) | −2.33 (1 seed) |
| RGB+NIR (B02-B04, B08) | 4 | 3 | 67.23 ± 0.45 | 83.94 ± 0.60 | 60.52 ± 0.84 | 73.80 ± 0.62 | +2.44 ± 0.59 | −1.25 ± 0.78 |
| Learned gate k=4 (B04, B8A, B11, B12) | 4 | **1** | 68.38 | 83.95 | 60.47 | 73.94 | +3.61 (1 seed) | −0.87 (1 seed) |
| Fixed 6 = gate seed-0 bands, from scratch (B01, B04, B05, B8A, B11, B12) | 6 | 3 | 67.73 ± 0.90 | 83.74 ± 0.50 | 60.01 ± 1.04 | 73.87 ± 0.73 | +2.94 ± 0.42 | −0.76 ± 1.13 |
| Learned gate k=6 | 6 | 3 | 67.16 ± 0.44 | 83.67 ± 0.89 | 59.00 ± 1.54 | 73.53 ± 0.86 | +2.37 ± 1.14 | −1.33 ± 1.64 |
| All 12 bands (B8) | 12 | 3 | 68.49 ± 1.22 | 84.59 ± 0.69 | 61.92 ± 1.35 | 74.57 ± 0.85 | +3.69 ± 0.72 | ref |

Excluded: `ben_s5_gate_k6/seed_1` and `seed_2` (cut at 15/20 epochs by the Kaggle time limit; superseded by `ben_s5_gate_k6_rerun`).

**Scene bootstrap** (`scripts/ben_bootstrap.py`; 1,000 resamples of the 100 test scenes, seed-averaged; measures test-sample uncertainty only):

| Pair (A − B) | Seeds A/B | Δ macro mAP | 95 % interval | A better in |
|---|---|---|---|---|
| 12 bands − RGB | 3/3 | +3.70 | [+2.89, +4.54] | 100 % |
| Fixed 6 − RGB+NIR | 3/3 | +0.50 | [−0.27, +1.29] | 89 % |
| Gate k=6 − Fixed 6 | 3/3 | −0.57 | [−1.33, +0.10] | 4.9 % |
| Gate k=3 − RGB | 1/3 | +2.10 | [+1.14, +2.92] | 100 % |
| Gate k=4 − RGB+NIR | 1/3 | +1.17 | [+0.24, +2.10] | 99 % |
| Gate k=4 − 12 bands | 1/3 | −0.14 | [−0.94, +0.60] | 34 % |

**Band stability (H5, selection part):** k=6 gate, 3 seeds chose {B01,B04,B05,B8A,B11,B12}, {B02,B04,B05,B08,B11,B12}, {B01,B03,B04,B06,B08,B11}; only B04 and B11 in all three; mean pairwise **Jaccard 0.39** (pre-registered threshold 0.5). Gate probabilities stayed in 0.35–0.58 with near ties.

What this supports and what it does not:

* **H1 on BigEarthNet — supported (3 seeds).** 12 bands beat RGB by +3.69 ± 0.72 mAP points, in every seed and every overall metric; seed ranges and the scene-bootstrap interval exclude zero.
* **Any 4–6 band set with NIR/SWIR recovers most of the 12-band gain** (multi-seed for RGB+NIR, fixed 6, gate k=6: +2.4 to +2.9 over RGB).
* **H2 (gate beats fixed subsets) — open; current multi-seed evidence does not support it.** At k=6 the learned gate is *below* a fixed set trained from scratch (−0.57, bootstrap 95 % [−1.33, +0.10]); note that fixed set is itself the seed-0 gate selection, so it is not an independent baseline. At k=3 and k=4 the gate beats RGB / RGB+NIR, but with **one seed only**. Random, mRMR and PCA subsets of equal size have not been trained.
* **H6 (k=4–6 within 1.0 point of 12 bands)** — the pre-registered margin is for EuroSAT accuracy, where no gate run exists yet. On BigEarthNet (not pre-registered): fixed 6 −0.76 ± 1.13, gate k=6 −1.33 ± 1.64, gate k=4 −0.87 (1 seed). Not a claim.
* **H5 stability — fails the Jaccard ≥ 0.5 criterion at k=6 on BigEarthNet (3 seeds).** Combined with the near-tied gate scores, the k=6 choice is close to arbitrary among NIR/SWIR-containing sets. Needs k=3/4 seeds and EuroSAT before a conclusion.
* **H3 (physics head), H4 (consistency), H7 at BigEarthNet scale** — not tested yet: S6/S6c (k=3, 4) and S7 (k=4) jobs are built in `kaggle_jobs/` but no results are in `results/runs/`.

## Phase 9 — Experiments, explanations, write-up ⏳ (evaluation tools done on BigEarthNet; explanations not started)

Post-hoc evaluation of the saved BigEarthNet models, no retraining, nothing selected on test.

* **Seed ensembles and tuned thresholds** (`scripts/ben_postprocess.py`, 3 seeds each): ensembling adds +2.1 (RGB), +2.5 (12 bands), +2.3 (fixed 6) macro-mAP points; 12-band ensemble 70.99 vs RGB ensemble 66.87. Per-class thresholds tuned on val add +2.6 macro F1 to the 12-band ensemble (0.632 → 0.658). The gate k=6 ensemble (70.13) reads 9 distinct bands, so it is not a 6-band result.
* **Test-time augmentation** (`scripts/ben_tta.py`, full test set, 17 models): the 8 dihedral passes differ by only 0.04–0.15 points (std), and averaging them adds **+0.4 to +0.6** macro mAP for every model (12 bands +0.41 ± 0.02, RGB +0.60 ± 0.08, 3 seeds each).
* **Radiometric corruption (baseline robustness, input for H4):** change in macro mAP vs clean, mean ± std over seeds:

| Model | Seeds | Gain ×0.9 | Gain ×1.1 | Noise 3 % |
|---|---|---|---|---|
| RGB | 3 | −0.55 ± 0.19 | −0.67 ± 0.16 | **−1.52 ± 0.80** |
| RGB+NIR | 3 | −0.97 ± 0.56 | −0.38 ± 0.60 | −1.00 ± 0.56 |
| Gate k=3 | 1 | −0.42 | −1.02 | −0.79 |
| Gate k=4 | 1 | −0.88 | −0.51 | −1.22 |
| Gate k=6 | 3 | −1.08 ± 0.22 | −0.75 ± 0.31 | −0.27 ± 0.21 |
| Fixed 6 | 3 | −0.58 ± 0.27 | −1.02 ± 0.43 | −0.19 ± 0.29 |
| 12 bands | 3 | −1.36 ± 0.90 | −0.27 ± 0.79 | −0.14 ± 0.23 |

  More bands → much less sensitive to pixel noise (RGB −1.5 vs 12 bands −0.1). Gain shifts cost 0.3–1.4 points with large seed variance, so no ranking by band count is claimed for gain. This is the *baseline* robustness profile; H4 needs S7 vs S5, not run yet.
* **Per-country** (`ben_by_country.csv`; macro mAP per country with ≥ 2,000 test patches, seed-averaged): the ordering 12 bands (58.0) > fixed 6 (57.2) ≈ gate k=4 (57.0, 1 seed) > RGB+NIR (56.4) ≈ gate k=6 (56.2) > gate k=3 (55.4, 1 seed) > RGB (53.6) holds in most countries; Portugal is hardest for every model (44.8–50.2), Lithuania/Finland easiest (≈ 59–63). Spread over countries (std ≈ 5 points) is ~4× the seed std.
* **Not started:** IG/SHAP band attribution, deletion tests (top/bottom/random-m, ≥ 20 draws, plus retrained variant), Jaccard/rank stability across splits and datasets, EuroSAT geo split, cross-dataset transfer, write-up.

## Status at a glance (2026-11-28)

| Item | EuroSAT | BigEarthNet |
|---|---|---|
| RGB vs 12 bands, same model | **Done, 4 seeds** (seed 4 running) | **Done, 3 seeds** |
| CNN-Transformer B8 vs CNN | Done, 4 seeds (no param-matched control) | B8 only (no CNN baseline) |
| Random / geo split (B2/B3/B8) | Queued (`eurosat-runs`, seeds 0–2) | n/a (official split) |
| RGB+NIR, fixed 6 | Subsets prepared, not trained | **Done, 3 seeds** |
| Gate k=6 | Queued (`eurosat-runs`, seeds 0–2) | **Done, 3 seeds** |
| Gate k=3, k=4 | Queued (`eurosat-runs`, seeds 0–2) | Seed 0 done; **k=3 seeds 1–2 running on Kaggle**, k=4 seeds 1–2 queued (`ben-kaggle`, 2026-11-28 18:35) |
| Gate k=8, random/mRMR/PCA 6 | Not run | Queued (`ben-kaggle`); may not fit this week's ~30 GPU-h quota |
| Physics head + control (S6/S6c), consistency (S7) | Not run | Queued after k=4 seeds, waiting on local smoke tests (`ben-kaggle`) |
| MobileNetV3 / EfficientNet-B0 / ResNet-50 RGB | B1 script ready | Queued last (`ben-kaggle`); likely beyond this week's quota |
| Bootstrap, per-country, TTA, corruption | Bootstrap CI per run | **Done** for all 17 runs |
| Low-data 10/20/50 % | **Not queued** | Not run |
| Band-drop, explanations, deletion tests | Not run | Not run |

To refresh all multi-seed numbers after new runs land: `.venv/Scripts/python.exe scripts/summarize_all.py` → `results/summary_all.md`.
