# CHANGES: paper v2 compared with the old report

- **Old:** `report/paper_v2/old_report.txt` (the text of `report/AgriSpec_XAI_Research_Report.docx`, built by `report/build_report_docx.js`; 32 pages).
- **New:** `report/paper_v2/paper.md` and `report/paper_v2/AgriSpec_Paper_v2.docx` (14 A4 pages; the abstract is 235 words, or 249 whitespace-separated tokens).
- **References in this file:** "R#" is a numbered item in the consolidated list of required changes (Section 4 of `review_old_report.md`). "P#" is an item in the review's pending list (Section 6). "M#", "D#", "P#"/"P-" (with a reviewer prefix) and "DA-#" are reviewer comments. "Rule #" is a rule in `research_abstract_intro.md`, Section 3. "U#" is a numbered requirement in the user's brief.

## Files and how they were produced (writing order, U7)

| Step | File | Content |
|---|---|---|
| 1 | `01_method.md` | Sections 3 (data and protocol) and 4 (models) |
| 2 | `02_results.md` | Section 5 |
| 3 | `03_introduction.md` | Section 1, written after the results |
| 4 | `04_abstract.md` | Abstract, written last |
| 5 | `05_related_work.md`, `06_discussion_limitations.md`, `07_conclusion.md` | Sections 2, 6 and 7 |
| 6 | `assemble_paper.py` → `paper.md` | Puts the sections in reading order, numbers the `[@key]` citations by first appearance, appends the references |
| 7 | `build_paper_docx.js` → `AgriSpec_Paper_v2.docx` | Converts `paper.md` to Word (docx package; styling follows `build_report_docx.js`; DXA table widths; 5 embedded figures) |
| — | `paired_stats.py` → `paired_stats.txt` | Derived statistics: paired 95 % *t*-intervals, chance-level Jaccard, IG stability on seeds 0–2, native-resolution bytes per patch. Reads only `results/` |

To rebuild, run from the project root: `python report/paper_v2/assemble_paper.py`, then `NODE_PATH=<node_modules> node report/paper_v2/build_paper_docx.js`. The PDF check used Word COM: open the file, update fields, SaveAs2 with format 17. Pages were then rendered with PyMuPDF. The output has 14 pages, and pages 1, 5, 7 and 12 were inspected at 110 dpi.

## 1. Change table

| # | Section (new) | What changed | Why |
|---|---|---|---|
| 1 | Title | The method title ("AgriSpec-XAI: Physics-Guided Sparse Band Selection in a Compact CNN–Transformer…") becomes a question title: "Do Sentinel-2 Classifiers Need a Learned Band Selector? A Leakage-Aware, Multi-Seed Study with Negative Results on EuroSAT and BigEarthNet". | R1, DA-1, EIC; U5; Rule 2 (question-style title, after Recht et al.) |
| 2 | Whole paper | Reframed from "we propose a method" to "we test what the components promise against matched controls". The story runs: promise → missing controls → design → what held up → what failed → what it means. The negative results are the headline. | R1, U1, U5; Rules 1–5 |
| 3 | Whole paper | The "AgriSpec" name and the agricultural framing are dropped. Agricultural F1 stays as a column on EuroSAT. The package name appears only in the availability note. | R22, D5 |
| 4 | Whole paper | Every pending, queued, "not scheduled" and "running" item, every yellow box, the draft notice, the "draft · page n" footer and the date stamps are removed. See list 2. | R2, U2 |
| 5 | Abstract | 520 words in four paragraphs become one paragraph of 235 words. It opens with the question and gives five result numbers (59 %, 1.3, 6.7, 3.7, 8 of 9). It reports each finding once and in story order, and ends with the mechanism ("the gain lies in the bands…") and the practical takeaway. | R3, P6 (practitioner message); U6; Rules 1–5, 6, 8, 11–13 |
| 6 | Abstract | "Halves the accuracy lost under ±10 % gain shifts" becomes "reduces the loss under a +10 % gain shift, but not under other corruptions or in unseen regions". | R7, M4; Rule 8 (split results in one sentence) |
| 7 | Abstract, 5.2 | The "random 4-band 97.31 ± 0.03" claim is removed. The abstract uses a count ("lower in 8 of 9 comparisons, including against random subsets"). | R6, M1, DA-3; Rule 11 (counts for nulls), Rule 6 (say compared to what) |
| 8 | 1 Introduction | Rewritten in 7 paragraphs: promise; source of each promise (with citations); four missing controls; our design; findings preview; practical guidance; 4 verb-first contributions; one-sentence roadmap. The research question and the hypothesis table are gone from the introduction. | U6; Rules 14–17; R1 |
| 9 | 1 Introduction | The gap statements are scoped to "the band-selection papers we examined". The paper claims that the controls are missing, not that progress was illusory. | Memo verification note; Rule 10 (calm register) |
| 10 | 1 Contributions | The old six contributions become four verb-first items (audit, measure, test, show), and protocol and findings are mixed. The band-order finding is no longer a primary contribution. The "reproducible pipeline" item is moved to the availability note. | Rule 16; R16, D1 |
| 11 | 3.1 | The EuroSAT B8A-last order is presented as "a verification, not a discovery" and noted as already handled by some public loaders. TorchGeo is not cited, because it is in neither allowed reference list. | R16, D1 |
| 12 | 3.2 | The 111 conflicting-label overlaps are called a label-noise finding. | D2 |
| 13 | 3.4 | New decision rule: the paired per-seed difference with a 95 % *t*-interval is the primary statistic, with three verdict levels (supported, consistent but unresolved, no effect detected). It is used everywhere, and the one case where the old 1-std rule disagrees (gain ×1.1) is flagged. | R13, M6 |
| 14 | 3.4, 6.3 | "Pre-registered" (6 occurrences) is removed. The paper now states that the questions were written down on 18 Nov 2026, after the first single-seed baselines (12 Nov) and before all main experiments, and were not registered externally. | R8, M2, DA-6; U3 |
| 15 | 6.3 | A new "Deviations from the written plan" paragraph covers seeds, random draws, *k* values, the missing band-drop corruption, the deletion design, S8 coverage, the gate-variant and λ choice, the bootstrap, and B8 "v2" (early stopping disabled, configuration otherwise unchanged; decision log D-020/D-021). | R8, M2, M7 |
| 16 | 4, Table 2 | A new ladder table with a Role column (reference / control / baseline / fixed-subset baseline / under test / matched control) and a "What it tests or adds" column. Fixed subsets are renamed F-RGBN, F-mRMR, F-PCA, F-Rand and F-Fix6, so the "S" prefix now marks only our components: S5 gate, S6 physics, S6c control, S7 consistency, S8 combination. | R9; U4 |
| 17 | 4.1, 5.5 | The CNN–Transformer is labelled "reference, host backbone", never "ours". Section 5.5 states plainly that it adds nothing over an equal-size CNN. | R9; U3, U4 |
| 18 | 4.1, 6.3 | The paper states why the gate sits on the CNN–Transformer (chosen before the H7 result) and flags it as a limitation of scope. | R10, M5, DA alternative (i) |
| 19 | 5.2, 6 | Every "below the RGB CNN" comparison of the gate (a cross-backbone comparison) is removed. The gate is compared only within the B8 family (F-subsets and B8). | R10, M5 |
| 20 | 4.2 | The hard-concrete variant, which was described but never reported, is removed. | R20, M9 |
| 21 | 4.4 | "Weights are chosen on validation data only" becomes "the loss weights were fixed a priori and not swept". | R21 |
| 22 | 4.4, 5.4, 6.2, 6.3 | The consistency result is credited to "training with radiometric views". The paper says S7 also trains on the second view with cross-entropy and that no augmentation-only control exists. The ×1.1 test is noted to lie about 3.3 σ from the mean of the training gain distribution. | R7, M3, DA-4; U3 |
| 23 | 4.5, 5.3, 6.3 | Faithfulness is narrowed to "faithful under mean-replacement deletion". The paper states that the deletion operator equals the IG baseline (partial circularity) and that test-time deletion is out of distribution. The plan said ≥ 20 random draws; the paper reports the 5 permutations actually used. | R11, P1, DA-8, R28; U3 |
| 24 | 5.3, Table 6 | Chance-level Jaccard is added (0.16, 0.22 and 0.35 for *k* = 3, 4, 6). The IG stability is also given on the gate's seeds 0–2 (0.51 for both models), so the comparison is like for like. Both are derived from stored results by `paired_stats.py`. | R18, P3, DA alternative (iii) |
| 25 | 5.3, Table 6 | The EuroSAT geographic-split gate Jaccard (0.21, S5 and S7) is added. | R30 |
| 26 | 5.3, 6.1 | "The gate's instability is a property of the selection procedure, not of the data" becomes "a flat selection landscape combined with a seed-dependent selector; full-band models nonetheless rely on consistent bands". | R12, P2, DA-7 |
| 27 | 5.3 | "Fixed by its random initialisation" becomes "the training seed decides". | DA-12 |
| 28 | 5.2, Table 5 | F-Rand is reported as "3 draws × 1 seed", with mean (min–max). The invalid per-seed pairing is replaced by a range statement: all three random subsets (97.28–97.33) score above the gate's best seed (97.02). | R6, M1, DA-3 |
| 29 | 5.2 | H2 is stated as tested on EuroSAT with five fixed comparators, and on BigEarthNet descriptively (gate ≈ RGB+NIR at *k* = 4; below F-Fix6 at *k* = 6, which is not an independent baseline). The BigEarthNet mRMR, PCA, random and *k* = 8 rows are removed. | R4, DA-2, DA-5; U2 |
| 30 | 5.2, Table 12 | H6 is merged into the gate section. S8 is 0.94 points below B8 on means and 0.98 [0.74, 1.21] paired, "at the margin, unresolved". The saving is in bands read only. The stale "still needed: CPU latency" cell is removed. | R14, M6 |
| 31 | 5.4, Table 12 | One verdict for H4, used everywhere: "partly — one of three corruptions; geographic gap not narrowed". | R13, M4 |
| 32 | 5.4 | The BigEarthNet *k* = 3 physics and control rows (1 seed) leave the table. They are mentioned once in the text, marked "single-seed", and not used for a verdict. | R13 / P13 note, M9 |
| 33 | 5.6, Table 11 | The cost table sets "Bands read = 12" for the gate-form rows. The exported/4-band row is the 4-band cost. p90 latency is added, so the old claim "every model under 3 ms" is no longer made. A native-resolution data-volume column is added (RGB+NIR = 72 % of the 12-band bytes). | R27, R15, P4, D6 |
| 34 | 1, 6.2 | The on-board and downlink motivation is reduced to "fewer bands to read, store or transmit", and Section 6.2 states that the saving is small (28 % for RGB+NIR at native resolution) and involves no compute saving. | R15, P4, D6 |
| 35 | 5.4, 6.2 | The RGB 18-point noise collapse is flagged as unexplained and possibly an artefact of the relative-noise definition, with the BigEarthNet value (−1.5) for contrast. | R19, P5 |
| 36 | 5.1 | Overclaims are narrowed: "spectral information substitutes for labelled data" → "on EuroSAT's grouped split, spectral input partly substitutes"; "helps generalisation to new regions rather than fitting" → "at least as large on unseen regions… not separable". | R23, DA-9, DA-11 |
| 37 | 6.1 | The random-forest sentence keeps only "the bands carry class information even without spatial structure". The "not from a larger input layer" clause is deleted. | R23, DA-10 |
| 38 | 2 | Related work is condensed from 10 subsections and the novelty table (Table 2) to five paragraphs. The "Candidate contribution" wording is dropped. Added: Vaze et al. (closest analogue), TGDS (claim under test), sanity checks and remote-sensing XAI evaluations, and reality-check papers (all from the research memo). | R17, D3; Rules 9, 15 |
| 39 | References | Every "to be completed" entry is removed: [3] Li et al., [10] GLUSE, [13] CAE-UBS, [15] EHBS/CHBS and [16] SGBR-HC could not be completed from the allowed sources, so they are dropped. MobileNetV3, EfficientNet and SHAP are dropped because nothing in the paper uses them. ResNet [25] is now cited. Nine papers are added from `research_abstract_intro.md`, and venues the memo did not verify are marked "[venue unverified]". The closing "must be checked" note is removed. | R5, P26 |
| 40 | 6.2 | New "Where our methods fail" list: gate below fixed and random subsets; gate unstable at chance level; physics = control; no geographic benefit; S8 = S7; Transformer adds nothing and costs +52 % latency; collapse under a single missing band (−4 to −47 points; the B08 prediction is rejected); small savings; unexplained RGB noise collapse. | U3 |
| 41 | 6.3 | Limitations are rewritten as four themes: statistical power (3 seeds; random subsets 3 × 1 seed; one split per type; per-country spread ≈ 4× the seed spread), confounds (augmentation, deletion circularity), scope (one backbone, untuned budget, fixed λ, resampling, TOA vs L2A, agriculture only on EuroSAT), and deviations. The bullet "systematic search still to be done" is replaced by "gap statements rest on the papers we examined, not on a systematic review". | U3; R5, P23; D4 |
| 42 | 6.1 | The physics null is explained as a hypothesis ("plausible, not tested": redundant prior; TOA bias on EuroSAT), and the paper notes that the null also holds on L2A BigEarthNet. | D4, DA alternative (ii); Rule 7 |
| 43 | 6.1, Table 12 | The seven-row "Hypothesis status" table with "What is still needed" is replaced by one verdict per question, with the paired interval and seed count. H5 is split into 5a (selection stability) and 5b (attribution faithfulness). | R13, Section 7 of the review (H5a/H5b, merge H6 into H2) |
| 44 | 7 | The conclusion is one paragraph of findings and advice plus one short paragraph of three open questions, with no "complete the runs" items. | R25, P25; U2 |
| 45 | Removed sections | The Sentinel-2 band table (old Table 3), Appendix A (decision log), the per-seed band-list tables (old Tables 18/19, now summarised in the text with examples), Section 6.8 (seed ensembles, TTA, per-country), Section 6.9 (external backbones), Section 6.12 (transfer) and the XAI status table (old Table 23). Per-country spread survives as one sentence in the limitations. | R26, R29, P16, P17, P21 |
| 46 | Tables | The old Tables 10/11 are merged into one gate-vs-fixed table (Table 5). The old Tables 12/17 are merged into one auxiliary-loss table covering both datasets (Table 8). The old Tables 6/7/8 are merged into one bands-value table (Table 3). This brings 26 tables down to 12. | R26 |
| 47 | 5, captions | The caption of Table 4 says that BigEarthNet gate *k* = 6 seeds 1–2 are re-runs after a time-limit failure. | R24 |
| 48 | 3.3, Table 1 | The protocol table is condensed. The note on early stopping moves to the deviations paragraph. | R26, M7 |
| 49 | Format | A4, 2 cm margins, 10 pt Calibri, 8.5 pt tables. Figures 1 and 2 sit side by side. There is no table of contents and no draft footer (page numbers only). | U7 (10–14 pages) |

## 2. Removed pending and not-done items

Every item in Section 6 of the review was removed. No sentence in the new paper refers to future runs, except the three open questions in the conclusion.

1. "How to read this draft" notice, the yellow-box legend, "working draft" and the "draft · page n" footer (P1).
2. "Items that depend on pending experiments are marked" (P2).
3. "A systematic database search is still to be done" in the Table 2 caption and the limitations (P3, P23).
4. The BigEarthNet agricultural mapping box, "drafted but not yet evaluated" (P4).
5. "Faithfulness (pending)", including "with retraining" (P5, R28).
6. The Status column of the experiment ladder, with "Pending (GPU)" for B1/B4 and "BigEarthNet running" for S1–S4 (P6).
7. The B1 (ResNet-50 pretrained) and B4 (pretrained first conv) rows, everywhere (P6, P8, P9, P19).
8. "External backbones (EfficientNet-B0, MobileNetV3-Small, ResNet-50) are running" (P7) and the whole Section 6.9 with Table 21 (P16).
9. The BigEarthNet ResNet-50 "queued on Kaggle" box (P9).
10. The S5 gate *k* = 8 rows on EuroSAT ("not scheduled") and BigEarthNet ("queued") (P10, P11).
11. The BigEarthNet mRMR top-6, PCA top-6 and random-6 rows ("queued") (P11).
12. The Kaggle schedule box, "expected between about 8 and 13 Dec 2026 … quota resets" (P12).
13. "Their *k* = 3 seeds 1–2 are not scheduled" (P13).
14. The box on S7 robustness on BigEarthNet, "not yet scheduled" (P14), and the S7 "pending" row of the BigEarthNet robustness table (P15). The BigEarthNet robustness table itself is dropped. Its noise numbers for RGB and 12 bands survive as one sentence.
15. The XAI test-status table: BigEarthNet deletion and IG, retraining deletion, SHAP ×2, saliency maps ×2, pair-level checks (P17).
16. "SHAP is not computed … will be summarised for the agricultural classes in the final version" (P18). SHAP is no longer mentioned or cited.
17. "BigEarthNet FLOPs and latency for the external backbones will be added" (P20).
18. Section 6.12, cross-dataset transfer, "planned… Not yet scheduled" (P21).
19. The "What is still needed" column of the hypothesis table, and "so far" in its verdicts (P22).
20. Conclusion: "The BigEarthNet fixed-subset baselines and external backbones are still running" (P24).
21. Future-work items (i) "complete the BigEarthNet runs" and (vi) "run a systematic literature search", plus (iii) SHAP, (iv) cross-dataset transfer and (v) on-board energy. They are replaced by three research questions (P25).
22. Reference notes: "Full bibliographic details to be completed", "Full author list to be completed", and the closing "must be checked" note (P26).
23. "Hypothesis status on 7 December 2026" and "status on 7 December 2026" (P27).
24. "Stable selection probably needs a different recipe…; we kept the recipe fixed" is now one clause in the open questions and the scope limitation (P28).
25. The README's "Work in progress" table is not carried into the paper. The README itself was not edited.

## 3. Claims softened or corrected (old → new wording)

| # | Old wording (old_report.txt) | New wording (paper.md) | Reason |
|---|---|---|---|
| 1 | "Can a sparse, physics-guided, consistency-regularised band selector … keep accuracy with far fewer bands, give faithful band explanations, and generalise across geography" (research question) | "Do Sentinel-2 patch classifiers need a learned band selector, physics-guided targets or a radiometric consistency loss, or does the benefit come from the bands themselves?" | R1 |
| 2 | "The consistency loss also halves the accuracy lost under ±10 % gain shifts" | "Training with ratio-preserving radiometric views reduces the loss under a +10 % gain shift, but not under other corruptions or in unseen regions" | R7, M4 |
| 3 | "the consistency loss, not band count, is what buys robustness" | "Without an augmentation-only control, its robustness gain cannot be credited to the consistency term rather than to augmentation" | M3, DA-4 |
| 4 | "the robustness part of H4 is supported for brightening" (1-std rule) | "consistent but unresolved" against the gate alone (+0.69 [−0.38, +1.75], 3/3); "supported" only against F-RGBN (+0.68 [+0.08, +1.28]) | R13, M6 |
| 5 | "random four-band subsets 97.31 ± 0.03 … below them in every seed" | "F-Rand: 97.31 (97.28–97.33), 3 draws × 1 seed … all three random four-band subsets score above the gate's best seed" | R6, M1 |
| 6 | "Any 4–6-band input that contains near- or short-wave-infrared bands recovers most of this gain" | "Adding only NIR to RGB recovers two thirds of the gain" (BigEarthNet), plus a description of the inputs actually tested | DA-5 |
| 7 | "Post-hoc band attributions … are faithful" | "supported, under mean-replacement deletion only … not an operator-independent proof of faithfulness" | R11, P1 |
| 8 | "the gate's instability is a property of the selection procedure, not of the data" | "reflects a flat selection landscape combined with a seed-dependent selector" | R12, P2 |
| 9 | "The gate's choice is therefore largely fixed by its random initialisation" | "the training seed decides among them" | DA-12 |
| 10 | "the top-4 attributed bands overlap … 0.56–0.63, above the 0.5 threshold the gate never reached" | adds chance level 0.22 and the seeds-0–2 value 0.51 for both models | R18, P3 |
| 11 | "selected bands change from seed to seed (mean Jaccard 0.13–0.39, below the pre-registered 0.5)" | "overlap across seeds no more than chance (0.13–0.39 vs 0.16–0.35)" | R8 (wording), R18 (stronger, correct baseline) |
| 12 | "pre-registered" (×6) | "written down … after the first single-seed baselines and before the main experiments … not registered externally, so we do not call them pre-registered" | R8, U3 |
| 13 | "H6 … met narrowly" | "lands on that margin: 0.94 on means and 0.98 ± 0.10 paired (interval [0.74, 1.21])… at the margin, unresolved" | R14 |
| 14 | "At k = 3 and k = 4, the gated CNN–Transformer is about 0.2 points below the RGB CNN" / "falls below an RGB CNN" | removed (cross-backbone comparison) | R10, M5 |
| 15 | "This is the strongest result… spectral information substitutes for labelled data" | "On EuroSAT's grouped split, spectral input partly substitutes for labelled data" | DA-9 |
| 16 | "the extra bands help generalisation to new regions rather than only fitting the training regions" | "The gain on unseen regions is at least as large as on the grouped split, although … the two gains are not separable" | DA-11 |
| 17 | "The random-forest floor confirms that the gain comes from spectral content, not from a larger input layer" | "the bands carry class information even without spatial structure" | DA-10 |
| 18 | "Every model runs in under 3 ms per patch" | median (p90) is reported; no "under 3 ms" claim | review Section 5 (p90 3.05–3.24) |
| 19 | "The practical saving is in data volume (3–6 of 12 bands to read, store or downlink)" | "RGB+NIR therefore saves only 28 % of the data volume" at native resolution | R15, D6 |
| 20 | "We show empirically that the EuroSAT multispectral GeoTIFFs store the bands as … (B8A last)" (contribution 1) | "Some public loaders already handle this order. We report it as a verification, not as a discovery" | R16, D1 |
| 21 | "The geographic split is much harder: every model loses 4–5 points" | "costs every model 3.8–4.4 points" (B3 loses 3.82, so "4–5" was inexact) | number check against summary_all.md |
| 22 | "The Transformer adds stability, not accuracy" | "adds nothing over an equal-size CNN … Its one consistent property is a smaller seed spread on the grouped split" | U3 (no "ours" winner framing) |
| 23 | "None of the other additions … helps" (mean differences −0.20/−0.07/+0.04/−0.10) | "all have paired differences from B3 between −0.12 and +0.12 points" (paired values from summary_all.md) | consistency with the paired statistic |
| 24 | "B11 (BigEarthNet) and B12 (EuroSAT) are the closest to a consistent choice, in line with the Fisher analysis…" | the Fisher link is dropped; B11/B12 frequencies are reported per dataset, and the TOA/L2A difference is named as a limit on comparison | D7 |
| 25 | "The radiometric consistency loss … is the only addition that moves the gated model in the right direction" | "Its gains over the gate alone … are within seed noise, and it still trails fixed RGB+NIR" | M6 |
| 26 | Test-time deletion: "rejected at test time (−28 ± 7)" (buried) | listed as a failure: "Every full-band model collapses when one band is missing at test time" | U3 |

## 4. Decisions made without the user (recorded)

1. **Framing.** The paper is a findings and negative-results paper with a question title (review R1, U5). The S-components are "under test", and the paper does not call them "proposed improvements".
2. **Naming.** The "S" prefix is kept for our components, matching the run IDs in the code. Fixed subsets get an "F-" prefix. B8 is a reference/host backbone. The mapping to the old IDs is S1–S4 → F-Rand/F-RGBN/F-mRMR/F-PCA, plus F-Fix6 for the BigEarthNet "fixed 6".
3. **Primary statistic.** Paired per-seed differences with 95 % *t*-intervals are computed from `results/results.csv`, `results/robustness_eurosat.csv` and `results/runs/ben_*_summary_3seeds.csv` by `paired_stats.py`. These are derived values. No new experiments were run.
4. **Derived analyses added without new runs:** the chance-level Jaccard (closed form), IG stability on seeds 0–2 (from `results/xai/xai_bands_*.json`), and native-resolution bytes per patch (arithmetic from the Sentinel-2 band resolutions). All three are labelled as computed.
5. **References.** Old entries that could not be completed from the allowed sources were dropped rather than guessed. Author initials not available in the memo are omitted (Xu et al., Klotz et al., Vaze et al.). The BigEarthNet (2019) title is given from the arXiv record, with its venue marked unverified.
6. **Figures.** All five existing figures are reused unchanged. Their captions name the old run IDs only where the figure axes use them (B2, B3, B8, "gate").
7. **Length.** The paper is 14 pages. Material moved out of the paper (the band table, decision log, per-seed lists, ensembles/TTA/per-country, BigEarthNet robustness table) still lives in `results/` and in the old report.

## 5. What could not be done

- No experiments were added (by instruction). The review items that require new runs are therefore disclosed as limitations instead of resolved. These are: more random subsets (R6), an augmentation-only control (R7), an alternative deletion operator or retraining deletion (R11), an RGB CNN–Transformer or a gate on the CNN (R10), a gate hyperparameter sweep (M8), a noise sweep (R19), BigEarthNet fixed-subset baselines (R4) and BigEarthNet agricultural metrics (R22).
- The extra literature suggested by the review (Roberts et al. 2017, Ploton et al. 2020, ROAR/Hooker et al. 2019, multispectral foundation models, XAI-in-RS surveys) is not cited, because the brief restricts references to the old list plus the memo. The ROAR-type retraining test is mentioned without a citation.
- Venues marked unverified in the memo stay unverified.
