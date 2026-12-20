# Simulated peer review (round 3): "Do Sentinel-2 Classifiers Need a Learned Band Selector?"

- **Manuscript:** `report/paper_v2/paper.md`, revision 3. `L123` means a line of that file.
- **Target venue:** IEEE JSTARS, or the CVPR EarthVision workshop.
- **Mode:** full review (academic-paper-reviewer skill): five reviewer seats and an editorial synthesis.
- **Checked against:** `results/summary_all.md` (generated 18 December), `paired_stats.txt`, `robustness_eurosat.md`, `latency_eurosat.md`, `xai_summary.md`, the BigEarthNet CSVs, `phase4_qc.json`, `phase5_splits.json`, the split files and the per-run `metrics.json` and `config.json` files.
- **Earlier reviews:** `review_old_report.md` (round 1) and `review_paper_v2.md` (round 2).

One line on section order: both venues normally put the abstract first. The current order is the author's deliberate choice and is not penalised.

**Skipped or reduced steps**

- **Reviewer-card confirmation.** The skill requires the user to confirm the cards before the review starts. The user was not available, so the cards in Section 2 are unconfirmed. If they are wrong, the review should be rerun.
- **Separate reviewers.** One model wrote all five seats in one session. They are different viewpoints, not independent reviewers, and agreement between them is weak evidence.
- **Contract process.** The paper-blind first pass, the provenance record and the panel-synthesis checks were not run. The decision follows the skill's qualitative standards, and the scores are not calibrated.
- **Advisory checks.** The acronym check was run (Section 8). The suggested-reference, reviewer-claim and retraction checks were not.
- **Author letter and revision coaching.** Not produced. This file is the only record.
- **Layout.** The Word file was not rendered. Only Figure 1 was viewed.
- **Not verified:** the 3 × 10⁻⁶ export error, the suggested references and the paper's reading of prior work in Table 1.

---

## 1. Editorial verdict

**Decision: Minor Revision.** No required change needs a new experiment or a new structure.

Revision 3 fixed nearly everything round 2 asked for. The claims now follow the paper's own decision rule, the rule change is disclosed, the references are clean and there is a model figure. The central finding holds: the gate shows no resolved advantage over a fixed band subset of the same size, and its choices do not repeat across seeds.

Five things must be fixed before submission. The first three are errors that the earlier rounds missed.

1. **"Never beats fixed or random subsets" is too strong.** On EuroSAT at *k* = 6, all three gate seeds (97.35–97.78) beat one of the three random subsets (97.26). A new BigEarthNet run of that same subset scores 66.35, also below all three gate seeds (66.78–67.64).
2. **The gate probability ranges are wrong.** The stated ranges match only the seed-0, *k* = 4 runs. The real ranges are wider, especially on BigEarthNet (0.21–0.85), and this weakens the explanation built on them.
3. **The geographic split is misdescribed.** It has 5,704 test patches, not 5,400.
4. **The new baselines limit the practical advice.** An ImageNet-pretrained RGB ResNet-50 scores 67.58 on BigEarthNet, close to the 12-band model (68.49 ± 1.22). "Use all bands" is therefore shown only for models trained from scratch.
5. **The new band-subset runs belong in the paper**, marked as one seed, and all of them must be reported, including the random one.

---

## 2. Panel and scores

| Seat | Identity | Focus |
|---|---|---|
| Journal-Fit Reviewer | Associate editor, IEEE JSTARS | Fit, framing, readiness |
| R1 Methodology | Machine-learning evaluation and statistics | Whether the claims match the statistics |
| R2 Domain | Sentinel-2 classification researcher | Baselines, literature, domain correctness |
| R3 Perspective | Explainability and applied Earth observation | Practical advice, who the results serve |
| Devil's Advocate | Fixed seat | Strongest counter-argument |

**Coverage.** All of `paper.md` was read, including tables, captions and references. Figures 2–5 were not viewed.

**Who is affected.** R3 covers this. The paper assumes its readers train small models from scratch on European data. Users with pretrained RGB models and users outside Europe are not covered.

Scores are out of 10 and are a panel judgement.

| Dimension | Round 2 | Round 3 | Reason |
|---|---|---|---|
| Framing and journal fit | 8 | **8.5** | Two clear research questions |
| Abstract | 7.5 | **8.5** | Scoped and calibrated; one phrase to change |
| Introduction | 7.5 | **8.5** | Results paragraph is shorter and easier to follow |
| Storytelling | 8 | **8.5** | Clear line from bands to components to failures |
| Claim–evidence alignment | 7.5 | **7.5** | Round-2 overclaims are gone; three new mismatches found |
| Honesty about failures | 9 | **9** | Rule change disclosed; Section 5.7 remains a strength |
| Baselines versus methods | 9 | **8.5** | Clear roles, but no standard or pretrained backbone yet |
| Methodological rigour | 7.5 | **7.5** | Good controls; still three seeds and three random subsets |
| Literature | 6 | **6.5** | Entries corrected; the round-2 additions are still missing |
| Length and presentation | 8 | **8.5** | 11 pages according to the change log; model figure added |
| Completeness | 8 | **9.5** | No draft markers remain |
| **Overall** | Minor Revision | **Minor Revision** | |

---

## 3. Reviewer reports

### 3.1 Journal-Fit Reviewer — Minor Revision

**Strengths**
- The title asks a question the experiments can answer, and L9 now poses both halves of it.
- The paper says what it does not claim (L11) and limits its negatives to one untuned recipe (L243, L247).
- Section 5.7 states the failures plainly.

**Weaknesses**
- **No familiar reference model (minor).** A JSTARS reader cannot tell whether a 1.6 M-parameter network is a fair host. The new EfficientNet-B0 and MobileNetV3-Small runs answer this and should be added.
- **The conclusion overreaches slightly (minor, L253).** "None of the four additions delivers what it promises" conflicts with Table 7, which rates the consistency loss "partly". The introduction also never describes a promise for the Transformer.
- **Venue format is still open (minor).** For EarthVision, the paper must be cut to 8 pages and anonymised: the author line, the `agrispec` package name and the file name all identify the author.

### 3.2 Reviewer 1, Methodology — Minor Revision

**Strengths**
- Each component has a matched control, and the gate is tested as a true *k*-channel network.
- Paired intervals are reported throughout, and unresolved results are called unresolved.
- The numbers are reliable. Of the claims checked in Section 7, only the mismatches listed there failed.

**Weaknesses**
- **M1 (major). The "never beats" wording is contradicted by individual subsets.** Table 4 reports random subsets as a mean, 97.67 (97.26–97.91). The gate's seeds at *k* = 6 span 97.35–97.78, so all of them beat the weakest random subset. L253 says the gate "never beats fixed or random subsets". The accurate claim is about means and resolved differences.
- **M2 (major). The probability ranges at L163 are wrong.** The paper gives 0.45–0.56 for EuroSAT and 0.35–0.58 for BigEarthNet. Those are the seed-0, *k* = 4 values. Across the nine S5 runs per dataset:

  | Dataset | Paper | All nine S5 runs | Widest run |
  |---|---|---|---|
  | EuroSAT | 0.45–0.56 | 0.41–0.65 | *k* = 3, seed 0 |
  | BigEarthNet | 0.35–0.58 | 0.21–0.85 | *k* = 3, seeds 1 and 2 |

  The text then argues that probabilities near 0.5 explain the instability. But the BigEarthNet *k* = 3 gate has the most decisive probabilities and still the lowest overlap (0.13, below chance). Flat scores cannot be the whole cause.
- **M3 (major). The geographic split is misreported at L64.** The paper says all three splits are 70/10/20 with 5,400 test patches. The geographic split has 18,567 / 2,729 / 5,704 patches, and its class shares differ (AnnualCrop is 15.8 % of its test set, against 11.1 % in the others). Part of the 3.8–4.4-point geographic drop may come from this changed class mix.
- **M4 (minor). One "supported" result is fragile.** The gain of S7 over fixed RGB+NIR at ×1.1 has an interval of [+0.08, +1.28]. It is one of several robustness comparisons, with no correction for multiple tests, and the two models also use different bands.
- **M5 (minor). "Equal-size" refers to parameters only.** B3w costs 85.0 MFLOPs and B8 costs 76.5, so the wider CNN uses 11 % more compute.

### 3.3 Reviewer 2, Domain — Minor Revision

**Strengths**
- The band-order check is useful, and the claim about [17] now shows its evidence.
- The BigEarthNet split counts are now traced to the official metadata.
- The bibliography is complete and consistent.

**Weaknesses**
- **D1 (major). There is no pretrained comparison.** L7 opens with a pretrained ResNet-50, but every model in the paper is trained from scratch. The new ResNet-50 run closes most of the RGB-to-12-band gap. Section 5 of this review says how to report it.
- **D2 (minor). Key references are still missing.** The conclusion names retraining-based deletion as an open question without citing the work that introduced it (Hooker et al., 2019). Work on spatial cross-validation (Roberts et al., 2017; Ploton et al., 2020) and a loader that handles the band order (TorchGeo) are also absent. These suggestions are from memory and must be verified.
- **D3 (minor). The Transformer verdict comes from EuroSAT only.** No plain compact CNN was run on BigEarthNet. Table 7 and the abstract should say so.

### 3.4 Reviewer 3, Perspective — Minor Revision

**Strengths**
- The advice to attribute a full-band model instead of trusting a gate is practical and supported.
- The computed data volumes make the limited savings concrete.

**Weaknesses**
- **P1 (major). "Use RGB+NIR" is not the best advice for saving data.** RGB+NIR keeps three 10 m visible bands plus NIR, so it holds 72 % of the native volume. Other fixed sets do as well with less:

  | Fixed set | Share of 12-band volume | EuroSAT | BigEarthNet |
  |---|---|---|---|
  | RGB+NIR (4 bands) | 72 % | 97.61 ± 0.12 | 67.23 ± 0.45 |
  | PCA-6, EuroSAT version | 54 % | 97.64 ± 0.18 | — |
  | F-Fix6 | 36 % | — | 67.73 ± 0.90 |
  | mRMR-6, BigEarthNet version | 68 % | — | 68.88 (1 seed) |
  | PCA-6, BigEarthNet version | 40 % | — | 68.06 (1 seed) |

  I computed the shares with the paper's own method. RGB+NIR is the simplest choice and needs the fewest bands. It is not the cheapest in data, and it has no accuracy advantage over these sets.
- **P2 (minor). "Unseen regions" means unseen parts of Europe.** Both datasets are European. State this once in Section 5.8.
- **P3 (minor). "Seed-stable" needs its comparison.** On matched seeds the attribution overlap is 0.51 against a chance level of 0.22. That is far more stable than the gate, but not fixed.

### 3.5 Devil's Advocate

**Strongest counter-argument.** The paper says the benefit "lies in the bands". Its evidence is that 12 bands beat RGB when a small network is trained from scratch. That is a narrow condition. Few practitioners with scarce labels train from scratch; they start from a pretrained network, and the most common pretrained networks read RGB. The project's own new run shows what happens then. A pretrained RGB ResNet-50 reaches 67.58 mAP, above the paper's RGB+NIR model and above its *k* = 3, 4 and 6 gate means, and higher than one of the three 12-band seeds (67.08). Its macro-F1 (63.55) is higher than the 12-band mean (61.92). So about three quarters of the gap that the paper credits to extra bands can be closed without any extra band. The low-label result, the paper's most striking number, was never tested against a pretrained model, yet it carries the main advice: "with few labels, use all bands". Meanwhile the negative result on the gate rests on one untuned recipe, and one random subset per dataset does lose to the gate.

The reply is that the paper's question is what the bands add *with the model held fixed*, and that result is solid. ResNet-50 is also about 15 times larger and has only one seed. The finding survives; the general advice does not, unless it is limited to training from scratch.

| # | Severity | Location | Issue | Evidence |
|---|---|---|---|---|
| DA-1 | MAJOR | L15, L247, L253 | The advice assumes no pretrained model is available, and the paper never says so | ResNet-50 RGB 67.58 |
| DA-2 | MAJOR | L253, L233 | "Never beats … random subsets" fails for one subset on each dataset | 97.26 on EuroSAT; 66.35 on BigEarthNet |
| DA-3 | MAJOR | L163, L213 | The "flat landscape" explanation rests on wrong probability ranges | Per-run `metrics.json` |
| DA-4 | MINOR | L213 | Subset quality is not flat on BigEarthNet: single-seed six-band sets span 66.35–68.88 | New runs |

**No CRITICAL issue was raised.** All four points can be fixed by correcting or narrowing the text.

**Alternative explanation not considered.** Seeds may decide the gate's choice through early training dynamics: a band that starts slightly ahead gets trained, and so stays ahead. This would fit decisive but unstable gates.

---

## 4. Editorial synthesis

**Agreement.** All seats find the study sound, honest and close to ready. R1 and the Devil's Advocate both raise the "never beats" wording and the probability ranges. R2 and the Devil's Advocate both raise the missing pretrained baseline.

**Disagreement.** The Devil's Advocate sees the pretrained result as a challenge to the main message. The Journal-Fit Reviewer sees it as a scope limit. *Resolution:* it is a scope limit, because every band claim already says "with the model held fixed". The advice sentences do not say it, so they must change.

**Why not Accept.** The paper contains three factual mismatches, and its advice goes further than its evidence.

**Why not Major Revision.** No analysis has to be redone, and the main conclusions survive every correction.

---

## 5. How to include the new BigEarthNet results

All are macro mAP × 100 with one seed (seed 0), trained with the paper's 20-epoch recipe.

| Run | Bands | Score | Seed-0 reference | Difference |
|---|---|---|---|---|
| Fixed mRMR-6 | B02 B03 B08 B8A B11 B12 | 68.88 | Gate *k* = 6: 66.78 | +2.10 |
| Fixed PCA-6 | B02 B06 B07 B8A B11 B12 | 68.06 | Gate *k* = 6: 66.78 | +1.28 |
| **Fixed random-6** | B01 B02 B04 B06 B07 B09 | **66.35** | Gate *k* = 6: 66.78 | **−0.43** |
| Gate *k* = 8 | B01 B04 B05 B06 B07 B8A B11 B12 | 68.54 | 12 bands: 69.26 | −0.72 |
| ResNet-50, ImageNet, RGB (23.5 M) | B02 B03 B04 | 67.58 | B8 with RGB: 64.77 | +2.81 |
| EfficientNet-B0, scratch (4.0 M) | 12 | 68.84 | B8 with 12 bands: 69.26 | −0.42 |
| MobileNetV3-Small, scratch (1.5 M) | 12 | 67.02 | B8 with 12 bands: 69.26 | −2.23 |

**The random-6 run was not in the request.** It is on disk (`results/runs/ben_b8_random6`, dated 20 December) but not yet in `summary_all.md`. It must be reported with the other two. Showing only the two subsets that beat the gate would be selective.

### 5.1 mRMR-6, PCA-6 and random-6

**Include them in Table 4**, in the BigEarthNet column, marked "(1 seed)". They fill the gap that the caption currently explains away.

- The two filter-ranked sets support the main finding: both score above every gate *k* = 6 seed (highest 67.64).
- The random set limits it. It has no SWIR band and neither of the NIR bands B08 and B8A. The same set was also the weakest *k* = 6 random subset on EuroSAT.
- Together they suggest a clearer message: *a simple filter or a sensible hand-picked set is enough, but not every subset is*.
- **Keep the "8 of 9" count as it is.** It covers three-seed gate means against the original comparisons. Do not add one-seed runs to it.

Suggested text for Section 5.2:

> On BigEarthNet, single-seed runs of mRMR and PCA six-band subsets (68.88 and 68.06) score above all three gate seeds (66.78–67.64). One random subset without SWIR, B08 or B8A scores below them (66.35). The same subset was the weakest random draw on EuroSAT.

### 5.2 Gate *k* = 8

**Give it one sentence at most, and do not put it in the abstract.** It has no fixed eight-band control, so it says nothing about whether learned selection helps. With one seed, it also has no stability value. It shows only that a gate keeping 8 of 12 bands comes close to the 12-band model.

> With *k* = 8 (1 seed), the gate reaches 68.54, against 69.26 for the 12-band model at the same seed; no fixed eight-band control was run.

Avoid saying that accuracy rises steadily with *k*. At seed 0 the gate scores 66.93, 68.38, 66.78 and 68.54 for *k* = 3, 4, 6 and 8.

### 5.3 Reference backbones

**Add a small table or three rows in Section 5.5, labelled "reference backbones, 1 seed".** Keep them out of Table 3, which holds the model fixed.

- **EfficientNet-B0 and MobileNetV3-Small** show that the host is a reasonable choice: its three-seed mean (68.49) lies between them. They do not test the Transformer stage, because their size and design differ.
- **ResNet-50** needs a plain statement in Section 5.1 or 5.6, and a limitation in Section 5.8. It differs from the host in size, design and pretraining, so its gain cannot be credited to pretraining alone.

Suggested text:

> An ImageNet-pretrained ResNet-50 on RGB (23.5 M parameters, 1 seed) reaches 67.58, against 64.79 for our RGB model and 68.49 ± 1.22 with 12 bands. A large pretrained RGB model can therefore recover much of the gap. Our band results apply to a fixed compact model trained from scratch; we did not test pretrained multispectral models or pretrained models with few labels.

### 5.4 Which extra runs are worth the compute

None is required for this decision. In order of value:

1. Seeds 1 and 2 for mRMR-6, PCA-6 and random-6. This would give a proper paired test of the gate on BigEarthNet.
2. A pretrained RGB ResNet-50 on EuroSAT with 10 % of the labels. This tests the paper's main advice directly.
3. Seeds 1 and 2 for ResNet-50 on BigEarthNet.

More seeds for gate *k* = 8 are not worthwhile without a fixed eight-band control.

---

## 6. Prioritised required changes

**P1** = needed before submission. **P2** = strongly recommended. **P3** = polish.

| # | Pri | Location | Problem | Fix |
|---|---|---|---|---|
| C1 | P1 | L253; also L15, L21, L138, L233, L247 | "Never beats fixed or random subsets" is false for one random subset on each dataset | L253: "the learned gate shows no resolved advantage over fixed subsets of its size, and its mean is lower in 8 of 9 comparisons". Abstract: replace "never beats fixed subsets of the same size: its mean is lower" with "shows no resolved advantage over fixed subsets of the same size: its mean is lower". Section 5.2: add "one of three random *k* = 6 subsets (97.26) scores below all gate seeds". L233 heading: "The gate has no resolved advantage over fixed subsets" |
| C2 | P1 | L163 | Wrong probability ranges, and a cause built on them | "Band probabilities stay near 0.5 in most EuroSAT runs (0.41–0.65 over the nine S5 runs) but spread more widely on BigEarthNet (0.21–0.85). Even the decisive *k* = 3 gates on BigEarthNet disagree across seeds (Jaccard 0.13), so flat scores alone do not explain the instability." |
| C3 | P1 | L213 | "The selection landscape is flat" is stated as a finding | "Several subsets with NIR or SWIR bands perform similarly, which may leave a selector little to find. We did not test this explanation." |
| C4 | P1 | L64 | Wrong size and class balance for the geographic split | "The random and grouped splits are stratified 70/10/20 splits with 5,400 test patches. The geographic split holds out whole 1° blocks and has 18,567 / 2,729 / 5,704 patches; its class shares differ (AnnualCrop is 15.8 % of the test set, against 11.1 %)." Add at L116 that the geographic drop includes this change in class mix |
| C5 | P1 | L15, L213, L247, L253 | The advice ignores pretrained models | Write "when training from scratch with few labels, use all bands" everywhere. Add the ResNet-50 text from Section 5.3 and a limitation in Section 5.8 |
| C6 | P1 | Table 4, Section 5.2, L142 caption | The new subset runs are missing | Add mRMR-6, PCA-6 **and** random-6 as "(1 seed)", give the BigEarthNet band lists (they differ from the EuroSAT ones), and correct the caption, which says these subsets were evaluated on EuroSAT only |
| C7 | P2 | L15, L238, L247, L253 | RGB+NIR is recommended although other fixed sets match it with less data | "to cut bands, use a fixed subset such as RGB+NIR". In Section 5.2, add the volume of F-Fix6 (36 %) and EuroSAT PCA-6 (54 %) |
| C8 | P2 | Section 5.5 | No standard backbone for comparison | Add the three reference backbones as one-seed rows (Section 5.3) |
| C9 | P2 | L227, L237, L247 | The Transformer verdict is based on EuroSAT only | Add "on EuroSAT" in Table 7 and the abstract. State that B3w matches B8 in parameters, not compute (85.0 vs 76.5 MFLOPs) |
| C10 | P2 | L253 | "None of the four additions delivers what it promises" conflicts with Table 7 | "none of the four additions shows a resolved gain over its matched control" |
| C11 | P2 | L189, L225 | One narrow "supported" result among several tests | Add: "this interval is not corrected for multiple comparisons, and the two models use different bands" |
| C12 | P2 | Section 2, L180, L253 | Missing references from round 2 | Verify and add Hooker et al. 2019 first, then Roberts et al. 2017, Ploton et al. 2020 and TorchGeo |
| C13 | P2 | Whole paper | Venue format | JSTARS: use the IEEE template. EarthVision: cut to 8 pages and anonymise |
| C14 | P3 | L243 | Geographic scope | Add "both datasets are European, so 'unseen regions' means unseen European regions" |
| C15 | P3 | L247 | "Seed-stable" has no reference point | "far more stable across seeds than the gate's selections" |
| C16 | P3 | L100 | B8 has 1.59 M parameters on EuroSAT but 1.61 M on BigEarthNet | Give both |
| C17 | P3 | Figure 1 | The text in the "Sentinel-2 patch", "Classifier" and "Consistency" boxes touches the borders | Widen those boxes |
| C18 | P3 | L7, L9, L26, L100 | Some acronyms are never spelled out | Define NDVI, NDMI, mAP and the other index names at first use |

**Space.** The additions come to about 150 words and a few table rows. To stay at 11 pages, shorten Section 5.7, which repeats Sections 5.2–5.5, and the deviations list in Section 5.8. The abstract is at 249 words, so C5, C9 and C15 need matching cuts there. Removing "with true *k*-channel export" is the easiest one.

---

## 7. Claim–evidence spot checks

| Claim | Source | Result |
|---|---|---|
| Table 3: all seven RGB vs 12-band rows | `paired_stats.txt` | Match |
| Table 4: gate, RGB+NIR, mRMR, PCA and random scores | `summary_all.md` | Match |
| Gate vs RGB+NIR, EuroSAT *k* = 4: +0.88 [−0.41, +2.17] | `paired_stats.txt` | Match |
| Gate at *k* = 4 scores below every random subset | 96.24–97.02 vs 97.28–97.33 | Match |
| **"Never beats fixed or random subsets" (L253)** | *k* = 6: 97.35–97.78 vs 97.26 | **Mismatch** (C1) |
| **Gate probabilities 0.45–0.56 and 0.35–0.58 (L163)** | 18 S5 `metrics.json` files | **Mismatch** (C2) |
| **Three splits with 5,400 test patches each (L64)** | `phase5_splits.json` | **Mismatch** for the geographic split (C4) |
| 527 overlapping pairs, 111 with different labels, 20,619 pairs within 1 km, 15,926 patches, 3,742 groups | `phase4_qc.json` | Match |
| 2,271 groups cross the random split | `phase5_splits.json` | Match |
| Low-label subsets are nested | `eurosat_grouped_s0.csv` | Match: 10 % is inside 20 %, which is inside 50 %. A code comment in `phase5_make_splits.py` suggests otherwise and should be corrected |
| Jaccard values and chance levels in Table 5 | `summary_all.md`, `paired_stats.txt` | Match |
| SWIR in 7 of 9 EuroSAT and 9 of 9 BigEarthNet gate runs; B11 in 8 of 9; B12 in 6 of 9 | Selection table | Match |
| Seed patterns in the *k* = 4 selections (L163) | Selection table | Match |
| Deletion AUC 0.162 vs 0.404 and 0.178 vs 0.409; rank correlations 0.76 and 0.84 | `xai_summary.md` | Match |
| Table 6 robustness values | `robustness_eurosat.md` | Match |
| S7 vs gate at ×1.1: +0.69 [−0.38, +1.75]; vs RGB+NIR: +0.68 [+0.08, +1.28] | `paired_stats.txt` | Match |
| Physics head vs control: −0.25 and +0.24 | `paired_stats.txt` | Match |
| RGB loses 1.52 ± 0.80 mAP under noise on BigEarthNet | `ben_tta.csv` | Match |
| Latency 1.74, 2.61, 2.65 and 2.76 ms | `latency_eurosat.md` | Match |
| RGB+NIR holds 72 % of the native volume; gate sets 28–58 % | `paired_stats.txt` | Match |
| Country spread 5.3 mAP | `ben_by_country.csv` | Match |
| Random forest 88.2 % and 74.7 % | `docs/hypotheses_and_plan.md` | Match with a project note; no result file was checked |
| New results: 67.58, 67.02, 68.84, 68.88, 68.06, 68.54 | `summary_all.md` | Match the figures supplied |

The header of `summary_all.md` also says that every EuroSAT test set has 5,400 patches. Correct `scripts/summarize_all.py` so that the error does not return.

---

## 8. Status of the round-2 required changes

| # | Round-2 item | Status | Note |
|---|---|---|---|
| R1 | Robustness gain overstated | **Addressed** | All four places now say the result is unresolved |
| R2 | Draft markers; missing model figure | **Addressed** | References cleaned and Figure 1 added. See C17 |
| R3 | Change of decision rule not disclosed | **Addressed** | L70 and L243 |
| R4 | "No more than chance" | **Addressed** | Now "close to chance" |
| R5 | Abstract scope and wording | **Addressed** | 249 words |
| R6 | "Every comparison uses 3–5 seeds" | **Addressed** | L13 |
| R7 | Research question omits band value | **Addressed** | L9 |
| R8 | "Below" versus "not detected" | **Partly** | Section 5.2 is careful, but "never beats" remains too strong. Round 2 itself recommended that phrase; the *k* = 6 random subset shows it was wrong (C1) |
| R9 | "Largest in new regions" | **Addressed** | L213 |
| R10 | Single-band collapse in the wrong section | **Addressed** | Moved to L243, with the model named |
| R11 | Repetition | **Addressed** | Introduction results paragraph cut to about 150 words |
| R12 | Trend claim without a citation | **Addressed** | Softened at L7 |
| R13 | "S7 is best on both datasets" | **Addressed** | L189 |
| R14 | Missing references | **Not addressed** | Left out because they were unverified (C12) |
| R15 | Venue format | **Deferred** | Left for submission time (C13) |
| R16 | Claim about [17] | **Addressed** | Evidence added at L58 |
| R17 | More random subsets (optional) | **Partly** | Not run on EuroSAT. One BigEarthNet random subset now exists |
| R18 | "Rank highest" | **Addressed** | "among the top four bands on average" |
| R19 | Inconsistent advice | **Partly** | The abstract still has the short form. C7 replaces the wording |
| R20 | "SWIR in almost every selection" | **Addressed** | Counts given and checked |
| R21 | "Three additions" | **Addressed** | Now "four". See C10 |
| R22 | Bold values in Table 6 | **Addressed** | Removed |
| R23 | Interval format | **Addressed** | L159 |
| R24 | Figure legibility | **Reported as done** | The author checked it. Only Figure 1 was viewed here |

**Total:** 18 addressed, 3 partly, 1 not addressed, 1 deferred and 1 reported as done but not confirmed here.

**Round-1 items still open:** more random subsets, an augmentation-only control, a second deletion method and the remaining references. The paper discloses the first three as limits, so they do not block submission.

**Acronym check (advisory).** The script lists NDVI, NDMI, mAP, NDWI, NBR, NDRE, MLP, KL, PCA, CPU and GPU as undefined in the body. It also flags names such as SatMAE and B8A, which need no definition. The abstract uses NDVI, NDMI, NIR, RGB, SWIR, CNN and mAP without defining them.
