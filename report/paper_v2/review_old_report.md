# Simulated peer review: "AgriSpec-XAI: Physics-Guided Sparse Band Selection in a Compact CNN–Transformer for Sentinel-2 Land-Cover Classification"

- **Manuscript reviewed:** `report/paper_v2/old_report.txt` (text of `report/AgriSpec_XAI_Research_Report.docx`, working draft dated 7 Dec 2026, 32 pages)
- **Cross-checked against:** `results/summary_all.md`, `results/robustness_eurosat.md`, `results/latency_eurosat.md`, `results/xai/xai_summary.md`, `docs/hypotheses_and_plan.md`, `results/runs/ben_bootstrap.csv`
- **Target venue:** IEEE JSTARS (full paper) or CVPR EarthVision workshop (8 pages)
- **Mode:** full review (academic-paper-reviewer skill, 5 reviewer seats plus editorial synthesis)
- **Process notes:** The user was not available, so the Phase 0 reviewer cards were not shown for confirmation. They are listed in Section 0 so the reader can see who reviewed from which angle. The five seats were run inline in one session by one model family. They are role-separated personas, not independent reviewers. The skill's checker scripts (panel synthesis, acronym check, suggested-reference lookup, claim audit) were **not** run. The suggested references in Section 4 have not been checked against bibliographic indexes and must be verified before they are cited.
- **Line numbers** (`L123`) refer to `old_report.txt`.

---

## 0. Panel configuration (Phase 0)

| Seat | Identity | Focus |
|---|---|---|
| Journal-Fit Reviewer (EIC) | Associate editor, IEEE JSTARS, remote-sensing ML | Fit, novelty, whether the story and the claims are ready for an archival venue |
| R1 Methodology | ML evaluation and statistics reviewer | Baseline fairness, seeds and statistics, confounds, pre-registration fidelity |
| R2 Domain | Sentinel-2 / EO classification researcher (band selection, BigEarthNet, EuroSAT) | Literature coverage, novelty of the dataset findings, domain correctness |
| R3 Perspective | XAI and on-board / edge EO deployment researcher | Explanation validity, the deployment motivation, practical value |
| Devil's Advocate | Fixed seat | Core argument, overclaiming, alternative explanations |

**Coverage:** Every page was read: abstract, Sections 1–8, the references, and Appendices A–B. Figures 1–8 are not in the text extract (captions only), so no comment is made on the figures themselves.

---

## 1. Summary verdict

**Decision: Major Revision. Not submittable in its current form.**

The document is an honest, carefully measured **research report**, not yet a paper. Its experimental core is strong for a small-compute study: model-matched RGB vs 12-band comparisons across three split types, five seeds, a low-label arm, a leakage audit of EuroSAT, matched control heads, and genuinely k-channel exported models. Its main findings are useful and mostly **negative or null**:

- Extra bands help. The gain grows when labels are scarce and on the geographic split.
- A learned static gate does not beat fixed subsets and is unstable across seeds.
- The NDVI/NDMI head performs the same as a non-physical control head.
- The Transformer adds nothing over a parameter-matched CNN.
- Post-hoc attributions are stable where the gate is not.

The manuscript has five blocking problems:

1. **The title, research question and framing promise the method that the results reject.** The title sells "physics-guided sparse band selection in a compact CNN–Transformer". The evidence shows that physics guidance, the learned gate and the Transformer each fail their own hypotheses (H2, H3, H7). The paper's real story is a leakage-aware benchmark and a negative result. It must be reframed around that story.
2. **Pending and unscheduled work is woven through the text**: yellow boxes, "queued", "not scheduled" and "not run" cells, plus "to be completed" references. All of it must go (Section 6 lists every item).
3. **The abstract is about 520 words in four paragraphs and repeats itself.** IEEE JSTARS allows at most 250 words, and so does a typical workshop. The H2, H3 and consistency results each appear twice.
4. **Several statistical and causal claims go beyond the evidence.** These include the "random 4-band 97.31 ± 0.03" baseline, the "halves the loss under ±10 % gain shifts" claim, the claim that the consistency loss causes the robustness gain, "gate instability is a property of the procedure, not the data", and "pre-registered".
5. **Baselines and proposed components are not cleanly separated.** S1–S4 are baselines but carry the "S" (proposed) prefix. The CNN–Transformer is labelled "ours" although H7 rejects it. The gate runs on the CNN–Transformer but is compared against an RGB *CNN*.

After reframing and the fixes below, the work is a plausible EarthVision workshop paper. With the BigEarthNet fixed-subset baselines finished (or the claim confined to EuroSAT), it is a plausible JSTARS paper.

---

## 2. Reviewer reports

### 2.1 Journal-Fit Reviewer (EIC)

**Fit.** The topic (Sentinel-2 band value, band selection, leakage-aware evaluation, XAI) fits JSTARS and EarthVision. Many papers on EuroSAT and BigEarthNet report saturated random-split accuracy, and a rigorous negative result on learned band gates is useful to the community.

**Main concern: the paper does not know what it is.** The title, the abstract's opening question (L80–83), the research question (L145–147) and contribution 3 present a *method*. Sections 6–8 then report that every distinctive part of that method fails: the gate fails H2, physics guidance fails H3, and the Transformer fails H7. Contribution 4 (L206–211) and the conclusion (L2066–2081) admit this. A reader who comes for the method leaves with "use RGB+NIR". The honest and stronger framing is:

> *How much do the extra Sentinel-2 bands matter, and can a learned gate find them? A leakage-aware, multi-seed study on EuroSAT and BigEarthNet.*

Under that framing the negative results are the contribution, not an embarrassment. It also makes it clear which models are baselines and which are the objects under test.

**Strengths to keep.**
- The EuroSAT band-order and leakage audit (Sections 3.2–3.3) is concrete and reusable.
- The model-matched H1 design across random, grouped and geographic splits and the low-label arm (Tables 7–8) makes the cleanest point in the paper.
- The matched control head for H3 is good experimental design and is rarely done.
- The paper reports null results and explicit rejection rules.

**Length and format.** At 32 pages with 26 tables it is too long for a workshop and long for JSTARS. Remove the pending rows and boxes, merge Tables 10/11/12 and Tables 18/19, move the Sentinel-2 band table (Table 3), the decision log (Appendix A) and the per-seed band lists to supplementary material, and cut the duplicated text in the abstract and conclusion. With those changes the content fits about 12 JSTARS pages or 8 workshop pages (with a supplement).

**Readiness.** Not ready. The reference list contains placeholder entries, [3], [10], [13], [14], [15] and [16] (L2095–2125), and the paper says novelty cannot be claimed until "a systematic database search is still to be done" (L364–365, L2059–2061, L2086). A venue will not accept a paper that says this about itself.

### 2.2 Reviewer 1: Methodology

**M1. The "random four-band subsets" baseline is not a 3-seed result** (Table 11, L1015–1021; abstract L111–113). `summary_all.md` shows three *different* band subsets, each trained with *one* seed (97.33, 97.28, 97.33). The reported "97.31 ± 0.03" mixes subset variance with seed variance and is presented as if it were seed spread. The claim that the gate is "below them in every seed" (L1055) pairs runs that share only a seed index, not an input. The same applies at k = 6 (97.26 / 97.91 / 97.85; the reported ± 0.36 is between-subset spread). The pre-registered plan (`docs/hypotheses_and_plan.md`) called for **at least 20 random draws** and 5 seeds. *Fix:* relabel the row as "3 random subsets, 1 seed each" and report the mean with min–max. Do not call it seed std. Remove the "every seed" pairing. Ideally run more draws (cheap on CPU), which turns the random baseline into a distribution the gate can be placed within.

**M2. Undisclosed deviations from the pre-registered protocol.** The paper uses "pre-registered" at least 6 times (L148, L160, L181, L614, L1144, L1819). Comparing it with `docs/hypotheses_and_plan.md` shows these deviations:
- H2: 5 seeds and ≥ 20 random draws were planned; 3 seeds and 3 draws were run.
- H3: k = 3 and 4, at full and 10 % data, was planned; EuroSAT has k = 4 at full data only, and BigEarthNet k = 3 has 1 seed.
- H4: band-drop corruption was planned and is not reported.
- H5: ≥ 20 random draws and deletion with retraining were planned; 5 permutations were run, with no retraining.
- H6: S8 at k = 4 *and* 6, mean over 5 seeds, was planned; S8 was run at k = 4 with 3 seeds.
- Gate variant and λ "chosen on validation": the paper instead says top-k was "chosen for its exact k" (L514), and the λ values are fixed (L563–564).
- The planned bootstrap CI on EuroSAT test accuracy is not reported.
- The pair-level predictions are mostly not reported.

In addition, the plan file's first commit (2026-11-18) is later than the first B2/B3/B8 runs (2026-11-12). *Fix:* either provide a timestamped registration that predates the experiments, or replace "pre-registered" with "fixed before the gate experiments and recorded in the project log". In either case, add a short "Deviations from the plan" paragraph.

**M3. The consistency loss is confounded with radiometric augmentation** (Sections 4.6 and 6.4). S7 adds the KL term *and* "the classification loss on the second view" (L559). It therefore trains on gain-perturbed images, and gain-perturbed images are exactly what the robustness test applies (×0.9 / ×1.1 is about 3σ of the N(1, 0.03) training gain). The claim "the consistency loss, not band count, is what buys robustness" (L1222–1223) cannot be separated from plain augmentation. RGB+NIR, the comparator, was trained without the radiometric views. *Fix:* add an augmentation-only control (radiometric views, cross-entropy on both views, no KL), or reword the claim to "training with radiometric views (augmentation + consistency)". Also state that the test corruptions lie close to the training distribution of the views.

**M4. H4 robustness was tested selectively.** Of three corruptions, only gain × 1.1 meets the rule (L1216–1219). Gain × 0.9 does not, and noise 3 % does not (−0.27 ± 0.15 vs −0.44 ± 0.76). The abstract still says the consistency loss "halves the accuracy lost under ±10 % gain shifts" (L104), which implies both directions passed. With 3 corruptions × several variants and a one-std rule, one pass is close to what chance would give. *Fix:* state that 1 of 3 robustness tests passes the rule, and drop "±10 %" from the abstract.

**M5. The gate and its comparators use different backbones.** The gate is built on the CNN–Transformer (Table 10 caption, L977–978), but the text compares it with the RGB **CNN** (B2), for example "about 0.2 points below the RGB CNN" (L1059) and "falls below an RGB CNN" (L2008). On EuroSAT no RGB CNN–Transformer was run. In addition, the CNN outperforms the CNN–Transformer (H7). The selector was therefore attached to the weaker backbone, which leaves open whether a CNN gate would do better. *Fix:* compare the gate only with CNN–Transformer inputs (RGB+NIR, mRMR, PCA, random, 12 bands = B8). Either add an RGB CNN–Transformer row or drop the "below RGB" claim. Justify why the gate sits on the CNN–Transformer, or run S5 on the CNN at k = 4.

**M6. The statistical decision rule is weak and is applied inconsistently.** "Exceeds one seed std" with 3 seeds is not a test, and the paper says so (L617–618). However, the rule is applied to some comparisons and not to others:
- H6 is declared "met narrowly" at a 0.94-point gap from 3 seeds, although the plan required 5.
- Section 6.4 calls H4 "open" (L1142); Table 25 calls it "partly supported".
- The H2 rule is "not above the best fixed subset by more than 1 std". That rejects H2 even when the gate ties. This is fine, but say so explicitly.

*Fix:* use paired per-seed differences with a t-interval, or a scene/patch bootstrap on EuroSAT as planned, as the primary statistic. State one verdict per hypothesis and use it everywhere.

**M7. The B8 model was revised during the study.** The run directories show `B8_cnntr_12band` (excluded, early-stopped) and then `B8_cnntr_12band_v2` for all reported seeds. If "v2" means the architecture or configuration changed after the first result was seen, disclose what changed. If only the early-stopping flag changed, say so (decision D-020 implies the latter).

**M8. Hyperparameters were not tuned per method, and this favours the baselines.** The gate uses a fixed 30/20-epoch budget, a freeze at 70 %, and no gate-specific learning rate (L1593–1596, L2052–2054). The paper notes this, which is honest. A referee will still say "the gate was not tuned". *Fix:* run one small, validation-selected sweep for the gate only (gate-score LR × temperature) at k = 4 on EuroSAT. Otherwise state the limitation in the abstract-level claim ("under a shared, untuned protocol").

**M9. Minor methodology points.**
- The hard-concrete gate is described (L511–513) but never reported. Remove it or report it.
- Section 4.8 still says "Faithfulness (pending)" (L615), although Section 6.10 reports it.
- Table 25 lists "CPU latency (Section 6.11)" as still needed for H6 (L1987), although Section 6.11 reports it.
- BigEarthNet gate k = 6 seeds 1–2 come from `ben_s5_gate_k6_rerun` after time-limit failures. State this in the caption.

### 2.3 Reviewer 2: Domain

**D1. The novelty of the band-order finding is overstated.** Contribution 1 (L193–197) claims to "show empirically" that the EuroSAT MS GeoTIFFs store B8A last. Widely used loaders, for example TorchGeo's EuroSAT dataset class, already list B08A after B12. Several users have documented this. The finding is still valuable, and the evidence about Yassine et al. [2] is interesting. Present it as a verified data note with prior acknowledgement, not as a primary contribution. *[Verify the TorchGeo band list before citing.]*

**D2. The leakage claim needs positioning.** Spatial autocorrelation in random splits is well established. The paper cites only Meyer & Pebesma [22]. Add the spatial cross-validation literature: Roberts et al., 2017 (Ecography) on block CV; Ploton et al., 2020 (Nat. Commun.); and work on spatial CV in deep RS models. The specific numbers for EuroSAT (527 overlapping pairs, 111 of them with conflicting labels, 59 % of patches with a neighbour within 1 km) are the new part. The 111 conflicting-label overlaps are a label-noise finding in their own right and deserve a sentence.

**D3. The related-work coverage is too thin for JSTARS.** These areas are missing:
- (a) Sentinel-2 band importance for land cover and crops, for example random-forest importance studies and the band ablations in the original BigEarthNet paper (Sumbul et al., 2019).
- (b) Attention- or gate-based band selection for multispectral data, not only hyperspectral.
- (c) Remove-and-retrain (ROAR; Hooker et al., NeurIPS 2019). This is directly relevant to the planned "deletion with retraining" and to the OOD caveat in L1815–1821.
- (d) Recent multispectral foundation models (SpectralGPT, DOFA, Prithvi, SatlasPretrain, Galileo) as context for "compact model" claims.
- (e) Surveys of XAI in remote sensing.

The self-disclosed lack of a systematic search (L364–365, L2059–2061) must be resolved, not reported.

**D4. TOA vs L2A.** The difference is correctly noted (L2057–2058). Its consequence for the "B12 vs B11" difference (EuroSAT vs BigEarthNet, L2005) and for the NDVI/NDMI targets on TOA data deserves one sentence in the discussion. Index statistics on TOA reflectance are biased, which may partly explain the H3 null on EuroSAT.

**D5. The agricultural framing is not delivered.** The project name ("AgriSpec"), the introduction (L128–130) and Section 3.5 emphasise agriculture. Agricultural F1 is reported only on EuroSAT (AnnualCrop + PermanentCrop). The BigEarthNet agricultural mapping is "drafted but not yet evaluated" (L488–490). Either make agriculture a short secondary analysis on both datasets, or drop "agri" from the framing and keep agricultural F1 as a column.

**D6. The resampling caveat matters for the deployment story.** In EuroSAT every band is resampled to 10 m. "Reading 4 of 12 bands" therefore does not correspond to a real Sentinel-2 L1C/L2A product, where the 20 m and 60 m bands are separate rasters. This weakens the data-volume argument (Section 6.11) and should be quantified in bytes per patch at native resolution, or toned down.

**D7. Minor domain points.**
- Table 3: B09 at 945 nm is "water vapour", and B10 is "SWIR – cirrus". Both are correct. The "Used" column says B10 is absent in reBEN; it is also *dropped* from EuroSAT. Make that explicit.
- "64 × 64 pixels (about 640 m)" is correct. For reBEN, "1.2 km patches" is correct.
- L2002–2006 says "B11 (BigEarthNet) and B12 (EuroSAT) are the closest to a consistent choice, in line with the Fisher analysis that singled out red and SWIR 2 for the crop classes". The Fisher analysis was on EuroSAT TOA data and covers the crop classes only. Do not use it to support the BigEarthNet B11 result.

### 2.4 Reviewer 3: Perspective (XAI and deployment)

**P1. The deletion-test faithfulness result is partly circular.** IG uses an all-mean baseline (zero after normalisation), and the deletion test removes a band by replacing it with its mean (L1749–1757). The attribution method and the deletion operator therefore use the *same* perturbation. IG is close to being optimised for this test, which inflates the IG vs random gap (AUC 0.16 vs 0.40). The paper concedes that test-time deletion is out of distribution (L1815–1821). Combined, these two facts mean the faithfulness claim is "IG ranks bands by the model's sensitivity to mean-replacement", which is weaker than "faithful". *Fix:* add one alternative removal operator (for example noise, or a blurred or neighbour-band replacement) or ROAR-style retraining for the top-m and bottom-m sets, which was already planned. Then soften "faithful" to "faithful under mean-replacement deletion".

**P2. "The gate's instability is a property of the selection procedure, not of the data" (L1809–1811) contradicts the paper's own explanation.** Section 6.7 and Section 7.2 argue that "many subsets are almost equally good" (L1591–1592, L2003–2005). That is a property of the *data*: spectral redundancy creates a flat selection landscape. The stable IG ranking shows that a *trained full-band model* depends on consistent bands. It does not show that the data admit a unique best subset. *Fix:* rewrite as "the gate's instability reflects a flat selection landscape (many near-equivalent subsets) combined with an initialisation-dependent selector. Full-band models nonetheless rely on a consistent set of bands."

**P3. The stability comparison is not like-for-like.** Gate stability uses 3 seeds of binary k-sets. IG stability uses 5 seeds of top-4 rankings from *12-band* models. The expected Jaccard of two random 4-of-12 sets is about 0.2, so give this chance level for both. Use the same number of seeds (or bootstrap over seed pairs) and report an interval for each, so the reader can see that 0.56 vs 0.16 is not a seed-count artefact.

**P4. The on-board and bandwidth motivation is asserted, not measured.** The introduction (L133–137) and contribution 3 motivate band reduction by on-board, storage and transmission costs. Section 6.11 shows compute does not fall (the exported 4-band model is 0.04 ms faster). No data-volume, energy or downlink figure is given. "Measure latency and energy for on-board deployment" is listed as future work (L2085). *Fix:* add one table row giving bytes per patch at native resolution for 12 vs k bands. Otherwise move the motivation from "on-board" to "reduced data requirements" and keep it short.

**P5. The 18-point noise collapse of the RGB CNN (Table 13: −17.93 ± 1.39) needs a sanity check.** The same corruption costs RGB only −1.5 mAP on BigEarthNet. The explanation offered (L1224–1226: small spread of the visible bands relative to the mean on TOA data) is plausible but untested. A reviewer will suspect an artefact of defining σ relative to each band's patch mean. *Fix:* report noise in normalised units, or show one corruption sweep (1 %, 2 %, 3 %).

**P6. Practical takeaway.** The most useful practitioner message is buried. It is: "with small labelled sets, use all bands; if you must cut bands, a fixed RGB+NIR(+SWIR) set is as good as a learned gate and more stable". Put it in the abstract's last sentence and in the conclusion.

### 2.5 Devil's Advocate

**Strongest counter-argument.** The study sets out to build a physics-guided sparse band selector and finds that each of its three components (learned gate, physics head, Transformer) does no better than a simple alternative. Calling the remaining findings "contributions" is post-hoc. Under that reading, the paper is a set of ablations around a method that did not work.

The only clearly positive results are:
- H1 (extra bands help). This is expected and widely reported, although the low-label and geographic magnitudes are new.
- A robustness gain that cannot be separated from augmentation (M3).
- A faithfulness result whose test shares its perturbation with the attribution method (P1).

The gate was also tested under a fixed, untuned budget on the weaker backbone (M5, M8). A sceptic would therefore say the negative H2 result shows "this gate, untuned, on this backbone", not "learned gates". The paper partly defends itself (honest rejection rules, matched controls). It needs to narrow every negative claim to the configuration actually tested and every positive claim to what the controls support.

**Issue list.**

| # | Severity | Dimension | Location | Issue |
|---|---|---|---|---|
| DA-1 | CRITICAL | Claim–evidence alignment | Title, L80–83, L145–147, contribution 3 | The paper is framed as proposing a method its own results reject (H2, H3, H7). As framed, the core claim is unsupported. Resolution: reframe as a benchmark and negative-result study (Section 1). |
| DA-2 | CRITICAL | Completeness | L9–13, Sections 3.5, 6.2, 6.5, 6.6, 6.8–6.12, refs | Pending, queued and not-scheduled content throughout. The H2 claim on BigEarthNet depends on runs that do not exist yet. Resolution: remove the items (Section 6) and confine H2 to EuroSAT, or finish the runs. |
| DA-3 | MAJOR | Statistics | Table 11, L111–113, L1055 | The random-subset baseline's ± is between-subset spread from single-seed runs (M1). |
| DA-4 | MAJOR | Causal attribution | L1222–1223, L2031–2033 | Robustness gain attributed to the consistency loss; confounded with radiometric augmentation (M3). |
| DA-5 | MAJOR | Overgeneralisation | L92–93 ("Any 4–6-band input that contains NIR or SWIR recovers most of this gain") | On BigEarthNet only 4 such inputs were tested, and the planned mRMR, PCA and random subsets did not run. On EuroSAT, PCA top-4 (B06, B07, B08, B8A, NIR-heavy) reaches 96.85, 1.19 below B8, which is "most" only loosely. Narrow the claim to "the 4–6-band inputs we tested". |
| DA-6 | MAJOR | Process claim | "pre-registered" ×6 | Plan committed after the first runs; several undisclosed deviations (M2). |
| DA-7 | MAJOR | Logic | L1809–1811 | "Property of the procedure, not the data" contradicts the "many near-equivalent subsets" explanation (P2). |
| DA-8 | MAJOR | Faithfulness | Section 6.10 | The IG baseline and the deletion operator are the same perturbation (P1). |
| DA-9 | MINOR | Overclaim | L851–852 | "Spectral information substitutes for labelled data" is shown on one dataset and split. Add "on EuroSAT, grouped split". |
| DA-10 | MINOR | Overclaim | L1998–2000 | "The random-forest floor confirms that the gain comes from spectral content, not from a larger input layer." A random forest on band statistics says nothing about input-layer capacity. Delete the second half of the sentence. |
| DA-11 | MINOR | Overclaim | L815–817 | "the extra bands help generalisation to new regions rather than only fitting the training regions": +1.85 ± 0.44 (geo) vs +1.29 ± 0.29 (grouped), 3 seeds, one geo split. Say "the gain is at least as large on unseen regions". |
| DA-12 | MINOR | Wording | L1632–1633 | "Choice is largely fixed by its random initialisation": the seed controls both initialisation and data order. Say "by the training seed". |

**Ignored alternative explanations.**
- (i) The gate fails because it sits on the CNN–Transformer under a short schedule. It may not fail because selection is inherently unhelpful.
- (ii) The physics head fails because TOA indices (EuroSAT) are poor targets, or because λ = 0.1 is too weak. It may not fail because the prior is redundant.
- (iii) Higher stability of IG than of the gate may partly reflect 5 vs 3 seeds and continuous vs binary scores.

**Missing stakeholder perspective.** The paper does not say who benefits from band reduction. The beneficiaries would be on-board or downlink operators, but EuroSAT's resampled 10 m stack does not represent their data (D6, P4).

**Observations (not defects).** The paper reports its null results without spin in most places (for example L1137–1141, L2007–2014). This is a real strength and should survive the reframing.

---

## 3. Editorial synthesis

**Consensus (all seats):** reframe the paper; remove pending content; shorten the abstract to 250 words or fewer; narrow the claims to the configurations actually tested.

**Corroborated by 2+ seats:** consistency vs augmentation confound (R1, DA); random-subset statistics (R1, DA); faithfulness circularity (R3, DA); pre-registration wording (R1, DA); unmeasured on-board motivation (R3, R2); thin related work (EIC, R2).

**Disagreement:** The EIC would accept an EuroSAT-only H2 claim for a workshop paper. R2 and the DA say a JSTARS paper needs the BigEarthNet fixed-subset baselines. *Resolution:* for EarthVision, confine H2 to EuroSAT and report BigEarthNet as "gate ≈ RGB+NIR". For JSTARS, complete the runs.

**DA CRITICAL adjudication:** DA-1 and DA-2 are both **validated**, and both block acceptance. Both are fixable by rewriting. Neither needs new experiments, except DA-2 if the BigEarthNet H2 claim is kept.

---

## 4. Consolidated prioritized list of required changes

Priority: **P0** = blocking. **P1** = required for acceptance. **P2** = strongly recommended. **P3** = polish.

| # | Pri | Location in old report | Problem | Suggested fix |
|---|---|---|---|---|
| 1 | P0 | Title (L2–5), abstract L78–85, RQ L145–147, contributions L190–217 | Framed as a method paper; the method's components fail H2, H3 and H7. | Retitle, for example: "Do Sentinel-2 Patch Classifiers Need a Learned Band Selector? A Leakage-Aware Multi-Seed Study on EuroSAT and BigEarthNet". Restate the RQ as three questions: value of the bands, learned vs fixed selection, auxiliary physics/consistency losses. Make the negative results the headline. |
| 2 | P0 | Whole document (see Section 6) | Pending, queued and not-scheduled content. | Delete every item in Section 6. Rewrite the surrounding sentences so that nothing refers to future runs. |
| 3 | P0 | Abstract L77–118 | About 520 words, 4 paragraphs; H2, H3 and consistency each stated twice (L94–96 and L111–113; L100–102 and L113–115; L102–104 and L115–117). | One paragraph, ≤ 250 words: problem → leakage audit → H1 numbers (grouped, geographic, 10 %, BigEarthNet) → gate vs fixed subsets and stability → physics = control; consistency/augmentation helps gain robustness only → IG stable where the gate is not → practical takeaway. (A sketch follows this table.) |
| 4 | P0 | Section 7.1 Table 25; Section 6.5 L1404–1408, L1438–1442; Section 8 L2080–2081 | H2 on BigEarthNet depends on queued runs. | Either finish the mRMR, PCA, random and k = 8 runs, or state H2 as tested on EuroSAT only and report BigEarthNet descriptively ("gate ≈ RGB+NIR at k = 4; below the fixed seed-0 set at k = 6"). |
| 5 | P0 | References L2095–2125, L2141–2142; L364–365; L2059–2061; L2086 | Incomplete references and a self-admitted missing literature search. | Complete [3], [10], [13], [14], [15], [16] and verify [16] (arXiv:2606.06684). Check that [25] (ResNet) is cited in the text; it is currently uncited. Do the search, and delete every sentence saying it is still to be done. |
| 6 | P1 | Table 11 L1015–1021, L1043–1049; abstract L111–113; L1053–1058 | Random-subset "± std" is between-subset spread from single-seed runs; "below them in every seed" is invalid. | Report "3 subsets × 1 seed, mean (min–max)". Remove the seed pairing. Better: run ≥ 10–20 random subsets at k = 4 and k = 6 and place the gate's percentile within that distribution. |
| 7 | P1 | Sections 4.6, 6.4 L1216–1223; Section 7.2 L2031–2033; abstract L104 | Robustness credited to the consistency loss, but it is confounded with training on radiometric views. Only 1 of 3 corruptions passes the rule. "±10 %" is overstated. | Add an augmentation-only control, or credit the result to "radiometric-view training". In the abstract say "reduces the loss under a +10 % gain shift (−0.55 vs −1.23); no reliable effect at −10 % or under noise". |
| 8 | P1 | L148, L160, L181, L614, L1144, L1819; Section 4.8 | "Pre-registered" without a dated registration; undisclosed deviations (M2). | Replace with "fixed before the gate experiments (project log, dd-mm-yyyy)" and add a "Deviations from plan" paragraph listing the seeds, draws, k values, missing band-drop corruption, λ and gate-variant choice, and retraining deletion. |
| 9 | P1 | Section 5 Table 5 (L619–726); Table 21 L1695 ("CNN–Transformer (ours)"); L620–621 | Baselines and tested methods are blurred: S1–S4 are baselines but carry the "S" prefix; "ours" is used for a backbone rejected by H7. | Rename: B-series = reference models (B0–B8, B3w); F-series = fixed-subset baselines (RGB+NIR, mRMR, PCA, random); G-series = learned-gate variants under test (G, G+phys, G+ctrl, G+cons, G+phys+cons). Drop "ours". Add a "Role" column to the ladder: reference / baseline / tested. Also fix the text reference: L620 says "Table 6", but the ladder is Table 5. |
| 10 | P1 | Section 6.3 L1059–1066; Table 10; Section 7.2 L2007–2009 | The gate (CNN–Transformer) is compared with the RGB CNN (a different backbone). | Compare only within the CNN–Transformer family. Add an RGB CNN–Transformer run, or remove "below the RGB CNN". Justify the backbone choice, or add S5 on the CNN at k = 4. |
| 11 | P1 | Section 6.10 L1749–1757, L1802–1814; abstract L105–108 | Deletion uses the same mean-replacement as the IG baseline (circular); test-time deletion is OOD. | Add one alternative removal operator or ROAR retraining for top-m and bottom-m. Soften to "faithful under mean-replacement deletion". |
| 12 | P1 | L1809–1811 | "Property of the selection procedure, not of the data" contradicts Section 6.7 and Section 7.2. | Rewrite (see P2 in Section 2.4). |
| 13 | P1 | Section 6.4 L1142–1145 vs Table 25 L1959–1968 vs abstract | H4 verdict inconsistent ("open" / "partly supported" / "halves"). | Give one verdict, used everywhere: "H4 partly supported: robustness to +10 % gain only; geographic gap not narrowed." |
| 14 | P1 | Section 6.3 L1063–1066; Table 25 H6 row L1979–1987 | H6 judged on S8 with 3 seeds at k = 4 only, against a planned 5 seeds at k = 4 and 6. "Lower cost" is not met for compute. "Still needed: CPU latency" is stale. | State: "H6 at k = 4: gap 0.94 (S8, 3 seeds), within margin; at k = 6 the gate alone is 0.52 below. Cost reduction is in bands read only; FLOPs and latency are unchanged." Delete the stale "still needed" cell. |
| 15 | P1 | Intro L133–137; contribution 3 L202–205; Section 6.11 | On-board and bandwidth motivation is not measured; EuroSAT is resampled to 10 m. | Add bytes per patch at native resolution for 12 vs k bands, or reduce the motivation to one hedged sentence. |
| 16 | P2 | Contribution 1 L193–197; Section 3.2 | The B8A-last ordering is already handled in common loaders (for example TorchGeo, *verify*). | Present it as a verification with prior acknowledgement. Keep the Yassine et al. [2] consequence and the 111 conflicting-label overlaps as the novel data findings. |
| 17 | P2 | Section 2 (L225–365) | Related work missing on spatial CV, Sentinel-2 band-importance studies, ROAR, multispectral foundation models and XAI-in-RS surveys. | Add about 8–12 references (verify each). Shrink Table 2 to 4 rows and drop the "Candidate contribution" wording. |
| 18 | P2 | Section 6.7 / Section 6.10 L1806–1809; Table 22 | The gate vs IG stability comparison is not like-for-like (3 vs 5 seeds, binary vs ranked). | Give the chance-level Jaccard (about 0.2 for 4-of-12) and use matched seed counts or a bootstrap interval. |
| 19 | P2 | Table 13 L1157 (RGB noise −17.93) | Implausibly large next to BigEarthNet (−1.5); possible artefact of the noise definition. | Report a 1/2/3 % sweep, or noise in normalised units, and explain. |
| 20 | P2 | Section 4.2 L511–514 | Hard-concrete variant described but not reported. | Delete it, or report one k = 4 result. |
| 21 | P2 | Section 4.7 L562–564 | "weights are chosen on validation data only" is contradicted by fixed λ. | State that the λ values were fixed a priori (no sweep), or report the sweep. |
| 22 | P2 | Section 3.5 L484–490; intro L128–130; "AgriSpec" name | Agricultural framing is not delivered on BigEarthNet. | Drop the agri framing (keep the Agri F1 column), or compute BigEarthNet agri metrics. |
| 23 | P2 | L851–852, L815–817, L1998–2000, L1632–1633, L92–93 | Overclaims DA-5, DA-9, DA-10, DA-11, DA-12. | Narrow each claim as in the DA table. |
| 24 | P2 | Table 15 / Section 6.5 | BigEarthNet gate k = 6 seeds 1–2 are reruns after time-limit failures. | Note this in the caption. |
| 25 | P3 | Section 8 L2066–2081 | The conclusion repeats itself: paragraph 2 restates paragraph 1 (H2, H3 and consistency again). | One paragraph of findings plus one practical-takeaway sentence. Future work in 2–3 items, without "complete runs". |
| 26 | P3 | Tables 10/11/12, Tables 18/19, Table 3, Appendix A, L9–13 "How to read this draft", running header "draft · page n", Section 1.3 | Length and redundancy. | Merge the tables. Move Table 3, Appendix A and the per-seed band lists to a supplement. Delete the draft notice and the headers. Section 1.3 can be one sentence. |
| 27 | P3 | Table 24 L1883–1896 | "Bands read = 4/6" for the gate-form rows that actually read 12, as the row label itself says. | Set "Bands read = 12" for the gate-form rows. Keep the exported/RGB+NIR row as the 4-band cost. Also fix the file names (`eurosatlatency.py` → `eurosat_latency.py`, `latencyeurosat.csv` → `latency_eurosat.csv`, `summarizeall.py`, `buildreport_docx.js`); the underscores were lost in rendering. |
| 28 | P3 | Section 4.8 L615 | "Faithfulness (pending)" is stale. | Remove "(pending)" and describe the protocol actually run (5 permutations, no retraining). |
| 29 | P3 | Section 6.8 L1636–1640 | The seed-ensemble and threshold results are off-story and use a 9-band union for the gate. | Move to the supplement or delete. |
| 30 | P3 | Tables | EuroSAT geographic gate selections (Jaccard 0.21, in `summary_all.md`) are not reported. | Add to the stability table; this supports the instability claim cheaply. |

**Abstract sketch (≈ 210 words, for illustration only; the numbers are from the report):**

> Sentinel-2 offers 12 usable spectral bands, yet patch-level land-cover benchmarks are dominated by RGB models evaluated on random splits. We ask how much the extra bands matter under leakage-aware evaluation, and whether a learned static band gate finds a better subset than simple fixed choices. We first show that 59 % of EuroSAT patches have a neighbour within 1 km and build grouped and geographic splits. With a model-matched compact CNN and 3–5 seeds, 12 bands beat RGB by 1.29 ± 0.29 points (grouped), 1.85 ± 0.44 (geographic) and 6.67 ± 1.03 with 10 % of the labels, and by 3.69 ± 0.72 macro mAP on BigEarthNet v2.0. A straight-through top-k gate does not beat fixed subsets of the same size: on EuroSAT at k = 4 it trails RGB+NIR (96.73 vs 97.61), and its selections vary across seeds (Jaccard 0.13–0.39). An NDVI/NDMI auxiliary head is no better than a size-matched non-physical control on either dataset, and training with ratio-preserving radiometric views improves robustness to a +10 % gain shift but not accuracy on unseen regions. Post-hoc Integrated-Gradients rankings of full-band models are, in contrast, stable across seeds (top-4 Jaccard 0.56–0.63). For small labelled sets, use all bands; to cut bands, a fixed RGB+NIR(+SWIR) subset is as good as a learned gate and more stable.

---

## 5. Claims not supported by the numbers (checklist)

| Claim (location) | Status |
|---|---|
| "random four-band subsets 97.31 ± 0.03" as seed std (L112, Table 11) | **Misreported.** 3 different subsets × 1 seed each (`summary_all.md` L29–31). |
| Gate "below them in every seed" vs random subsets (L1055) | **Invalid pairing.** Each "seed" uses a different random subset. |
| "halves the accuracy lost under ±10 % gain shifts" (L104) | **Partly.** Passes the rule at ×1.1 only; ×0.9 −0.81 ± 0.44 vs −1.75 ± 1.29 does not; noise does not. |
| "the consistency loss, not band count, is what buys robustness" (L1222–1223) | **Confounded** with radiometric augmentation. |
| "Any 4–6-band input that contains NIR or SWIR recovers most of this gain" (L92–93) | **Overgeneralised.** Only 4 such inputs tested on BigEarthNet; the BigEarthNet mRMR, PCA and random runs are queued. |
| "the gate's instability is a property of the selection procedure, not of the data" (L1809–1811) | **Contradicted** by the paper's own near-equivalent-subsets explanation. |
| "pre-registered" (×6) | **Unsupported** without a dated registration; protocol deviations undisclosed. |
| "The random-forest floor confirms that the gain comes from spectral content, not from a larger input layer" (L1998–2000) | **Non sequitur** for the second half. |
| "post-hoc band attributions are faithful" (abstract L105–108) | **Qualified.** Deletion operator = IG baseline; OOD per L1815. |
| H6 "met narrowly … at lower cost" (Table 25) | **Partly.** 3 seeds, k = 4 only. Cost is lower only in bands read; latency of the gate form is *higher* (2.76 vs 2.65 ms). |
| "This is the strongest result… spectral information substitutes for labelled data" (L851–852) | **Supported on EuroSAT grouped only.** Needs scoping. |
| "12-band advantage … helps generalisation to new regions" (L815–817) | **Weak.** One geographic split, 3 seeds, overlapping uncertainty with the grouped gain. |
| "every model runs in under 3 ms per patch" (L1914) | Supported for the median (`latency_eurosat.md`). The p90 exceeds 3 ms for B8/S5 (3.05–3.24). Say "median". |
| All other numbers spot-checked (Tables 6–8, 12–15, 17–19, 22, 24) | **Match** `summary_all.md`, `robustness_eurosat.md`, `latency_eurosat.md` and `xai_summary.md`. |

---

## 6. Pending / not-done items to drop (complete list)

Remove each item below. Where a sentence depends on one, rewrite the sentence so it neither mentions nor implies future work.

1. **L9–13** "How to read this draft": the yellow-box and pending-cell explanation. Delete the whole notice, plus the "draft · page n" running headers and "working draft" (L8).
2. **L191–192** "Items that depend on pending experiments are marked."
3. **L364–365** Table 2 caption: "A systematic database search is still to be done before the final write-up."
4. **L488–490** Section 3.5 box: BigEarthNet agricultural mapping "drafted but not yet evaluated".
5. **L615–616** Section 4.8 bullet "Faithfulness (pending)", including "with retraining", which was not done.
6. **Table 5 (L619–726)** Status column, all of it: "Pending (GPU)" for B1 and B4; "BigEarthNet running" for S1–S4; and the B1 and B4 rows themselves. Delete the Status column; the ladder should list only what was run.
7. **L727–729** "external backbones (EfficientNet-B0, MobileNetV3-Small, ResNet-50) are running as additional baselines."
8. **Table 9 L895–905** B4 and B1 rows ("not scheduled").
9. **L916–918** Section 6.2 box: B1 and B4 "not yet scheduled"; BigEarthNet ResNet-50 "queued on Kaggle".
10. **Table 10 L969–976** S5 gate k = 8 row ("not scheduled").
11. **Table 15 L1366–1397** BigEarthNet rows: gate k = 8, mRMR top-6, PCA-ranked top-6 and random 6 bands ("queued").
12. **L1438–1442** Section 6.5 box: Kaggle runs "expected between about 8 and 13 Dec 2026 … quota resets".
13. **Table 17 caption L1512–1513** "their k = 3 seeds 1–2 are not scheduled." Also consider dropping the two 1-seed k = 3 rows (S6, S6c), which the paper itself says are not interpreted (L2047), or moving them to the supplement.
14. **L1524–1525** Section 6.6 box: S7 robustness on BigEarthNet "not yet scheduled".
15. **Table 20 L1677–1681** S7 gate + consistency row ("pending" ×3).
16. **Section 6.9 entirely (L1687–1746)**: Table 21 has only queued rows (EfficientNet-B0, MobileNetV3-Small ×2, ResNet-50) plus the box about the Kaggle schedule and the CPU timing of MobileNetV3. Delete the section and its TOC entry (L61). Put the CNN–Transformer BigEarthNet number elsewhere if it is needed.
17. **Table 23 L1822–1850** (XAI test status): all "not scheduled" rows (BigEarthNet deletion, retraining deletion, BigEarthNet IG, SHAP ×2, saliency maps ×2, pair-level checks ×2). Delete the table.
18. **L1851–1853** Section 6.10 box: "SHAP is not computed … will be summarised for the agricultural classes in the final version."
19. **Table 24 L1905–1910** B1 ResNet-50 row ("not run", ≈ 4,100 MFLOPs).
20. **L1919–1920** Section 6.11 box: "BigEarthNet FLOPs and latency for the external backbones will be added."
21. **Section 6.12 entirely (L1921–1924)**: cross-dataset transfer, "planned… Not yet scheduled." Delete the section and its TOC entry (L64).
22. **Table 25 L1928–1993**: the "What is still needed" column (mRMR/PCA/random/k = 8 BigEarthNet "running"; robustness of S7 on BigEarthNet; deletion with retraining; BigEarthNet attributions; CPU latency). Delete the column. Drop "so far" from the verdicts ("Verdict so far", "not supported so far").
23. **L2059–2061** Limitations bullet: "a systematic database search is still to be done before novelty is claimed."
24. **L2080–2081** Conclusion: "The BigEarthNet fixed-subset baselines and external backbones are still running and will complete the H2 test there."
25. **L2082–2086** Future work items (i) "Complete the BigEarthNet fixed-subset baselines and external backbones" and (vi) "run a systematic literature search before final novelty claims". These are unfinished work, not future research. Keep (ii)–(v) only as genuine research directions, condensed.
26. **References L2096, L2114, L2120, L2141–2142**: "(Full bibliographic details to be completed.)", "(Full author list to be completed.)", "(Full details to be completed.)", and the closing note that the entries "must be checked … before submission". Complete the entries and delete the notes. Also complete [14], [15] and [16], which have no authors.
27. **Table 25 "Hypothesis status on 7 December 2026"** and **Table 5 "status on 7 December 2026"**: remove the date stamps.
28. **L1593–1596** "stable selection probably needs a different recipe…; we kept the recipe fixed". This is fine as a limitation. Make sure it does not read as an untested promise; move it to future work as one clause.

---

## 7. Notes on structure and length

- **Suggested outline (JSTARS, about 12 pages):**
  1. Introduction (gap: band value under leakage, learned vs fixed selection; 4 contributions)
  2. Related work (condensed, 1 page)
  3. Data and leakage audit
  4. Models and protocol (one ladder table with a Role column)
  5. Results:
     - 5.1 Band value: splits and low label
     - 5.2 Learned gate vs fixed subsets, and stability
     - 5.3 Auxiliary losses: physics vs control, radiometric views, robustness
     - 5.4 Attribution stability and faithfulness
     - 5.5 Cost
  6. Discussion and limitations, including deviations from the plan
  7. Conclusion
- **EarthVision (8 pages):** drop the architecture-baseline table (H7) to one sentence, keep the BigEarthNet results to a single table, and move robustness and XAI details to the supplement.
- **Redundancy hot spots:** the abstract (H2, H3 and consistency each twice); Section 6.4 vs Section 7.2 (the consistency and H3 paragraphs are restated almost verbatim in the "Simple fixed subsets…" and "Consistency helps against gain shifts…" paragraphs, L2034–2044); Section 8, where paragraph 2 restates paragraph 1; Tables 12, 18 and 19 (per-seed band lists repeated three times).
- **Hypothesis count:** seven hypotheses with two-part verdicts are hard to follow. Consider merging H6 into H2 (both concern k-band accuracy) and splitting H5 into H5a (gate stability) and H5b (attribution faithfulness and stability), so that every hypothesis has one verdict.
