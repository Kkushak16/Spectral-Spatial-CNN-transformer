# Simulated peer review (round 2): "Do Sentinel-2 Classifiers Need a Learned Band Selector? A Leakage-Aware, Multi-Seed Study with Negative Results on EuroSAT and BigEarthNet"

- **Manuscript reviewed:** `report/paper_v2/paper.md` (source of the 11-page Word/PDF build from `build_paper_docx.js`; the PDF has 11 pages).
- **Cross-checked against:** `results/summary_all.md`, `results/robustness_eurosat.md`, `results/latency_eurosat.md`, `results/xai/xai_summary.md` and `xai_bands_B3/B8.json`, `results/runs/ben_*_summary_3seeds.csv`, `ben_bootstrap.csv`, `ben_bootstrap_pairs.csv`, `ben_by_country.csv`, `report/paper_v2/paired_stats.txt`.
- **Previous review:** `report/paper_v2/review_old_report.md`. Its status is tracked in Section 6.
- **Target venue:** IEEE JSTARS (full paper) or the CVPR EarthVision workshop.
- **Mode:** full review (academic-paper-reviewer skill): five reviewer seats and an editorial synthesis.
- **Line numbers** (`L123`) refer to `paper.md`.

**Process notes (skipped steps).**
- The user was not available. The Phase 0 reviewer cards were therefore not shown for confirmation; they are listed in Section 0.
- All five seats were run inline, in one session, by one model family. They are role-separated personas, not independent reviewers.
- The skill's checker scripts were not run: panel synthesis, acronym check, suggested-reference lookup, reviewer-claim audit and the author-letter check. No separate author letter was written; this file is the record.
- The PDF could not be rendered here because poppler is not installed. The page count (11) was checked, but the figures and layout were **not** inspected visually.
- Suggested references (Section 4, R14) and the bibliographic details proposed for existing entries (R2) have **not** been checked against an index. Verify them before use.
- Section order follows the user's deliberate choice (Introduction → Literature → Methodology → Model → Results → Abstract → Conclusion) and is not penalised. One note only: both target venues require the abstract first.

---

## 0. Panel configuration (Phase 0)

| Seat | Identity | Focus in this round |
|---|---|---|
| Journal-Fit Reviewer (EIC) | Associate editor, IEEE JSTARS; remote-sensing ML | Fit, framing, strength of the abstract and introduction, readiness, length |
| R1 Methodology | ML evaluation and statistics reviewer | Whether the claims match the paired statistics; decision-rule consistency; disclosed deviations |
| R2 Domain | Sentinel-2 / EO classification researcher | Literature, domain correctness, references |
| R3 Perspective | XAI and practitioner-facing EO researcher | Storytelling, practical message, attribution claims |
| Devil's Advocate | Fixed seat | Strongest counter-argument, overclaiming, residual unfinished work |

**Coverage.** All of `paper.md` was read: title, Sections 1–7, Tables 1–7, figure captions and references. The figure images were not inspected.

---

## 1. Summary verdict

**Decision: Minor Revision** for JSTARS. For EarthVision, the same fixes are needed, and the paper must also be cut to 8 pages in the CVPR template and anonymised.

This version is a major improvement and is now a paper, not a report. The reframing asked for in round 1 has been carried out in full. The title, the research question, the contributions and the conclusion all present a controlled, leakage-aware negative-result study. Baselines, controls and components under test are separated cleanly (Table 2, with its Role column). The paired 95 % intervals replace the weak one-standard-deviation rule. Pre-registration language is gone, and the deviations are listed. Section 5.7 ("Where our methods fail") is exemplary in its honesty. Almost every number I spot-checked (about 70 values) matches the result files exactly (Section 5).

What remains is mostly a matter of **calibrating the claims in the most-read places** (the abstract, introduction paragraph 5, contribution 4 and the conclusion) to the paper's own decision rule, plus some residual unfinished-work markers:

1. **The radiometric-view robustness claim is stated more strongly in the abstract and introduction than the matched comparison supports.** The matched comparison, S7 against the gate alone, is "consistent but unresolved" (+0.69, [−0.38, +1.75]). Only the comparison against F-RGBN, which uses a different input, is supported (R1).
2. **"Overlap no more than chance" is slightly stronger than the data.** The BigEarthNet *k* = 4 gates are at 0.21–0.30 against a chance level of 0.22, *k* = 6 is at 0.39 against 0.35, and there is no interval. Say "close to chance" (R4).
3. **A change of decision rule is used but not disclosed.** Section 5.4 refers to "the original one-standard-deviation rule", which the paper never defines. The switch from that rule to paired intervals is missing from the deviations list (R3).
4. **Unfinished-work markers remain.** Seven references carry "[venue unverified]", three have incomplete author lists, and L97 reads "No architecture figure is provided" (R2).
5. **The introduction's research question names only the components.** The band-value question that carries the paper's main positive result (H1, contribution 2) is never posed as a question (R7). Introduction paragraph 5 also repeats the abstract almost word for word (R11).

None of these needs a new experiment. All can be fixed within the 9–11-page budget, and the cuts proposed in R11 pay for the additions.

---

## 2. Scores per dimension

Scale 1–10 (10 = ready for an archival venue as is). The scores are the panel's consensus judgement and are not calibrated.

| Dimension | Round 1 (old report) | Round 2 | Comment |
|---|---|---|---|
| Framing and journal fit | 4 | **8** | Clear negative-result study; fits JSTARS. EarthVision needs an 8-page cut. |
| **Abstract strength** (user priority) | 3 | **7.5** | One paragraph, 249 words, question-first, numbers and a takeaway. Weak spots: the robustness clause, the "no more than chance" wording, the missing "grouped split" and "untuned recipe" qualifiers. |
| **Introduction strength** (user priority) | 4 | **7.5** | Excellent "promise → missing control" logic (P2–P3) and honest scoping ("we do not claim that this has happened"). Weak spots: the RQ omits band value; P1 asserts a trend without citations; P5 is a dense list of results that the abstract and contributions then repeat. |
| Storytelling coherence | 4 | **8** | Bands → gate → physics/consistency → Transformer → meaning → failures is easy to follow. The same findings are restated about five times (P5, contributions, Table 7, 5.7, abstract, conclusion). |
| Claim–evidence alignment | 5 | **7.5** | Numbers are accurate. Some wording is stronger than the paper's own rule allows (R1, R4, R8, R9, R13). |
| Honesty about failures | 7 | **9** | Section 5.7, the deviations list, the scoped negatives ("this recipe") and the unexplained RGB noise collapse are all reported. One undisclosed rule change (R3). |
| Baselines vs our methods (clarity) | 4 | **9** | Table 2 with B/F/S prefixes and a Role column; "ours" removed; the gate is compared only within the B8 family. |
| Methodological rigour | 6 | **7.5** | Paired intervals, matched controls, k-channel export, chance-level Jaccard. Still underpowered: 3 seeds, and 3 random subsets × 1 seed. There is no augmentation-only control and no alternative deletion operator. Both gaps are disclosed. |
| Literature coverage | 4 | **6** | Foundation models, reality-check papers and XAI-in-RS work were added. Spatial-CV, ROAR and loader acknowledgements are still missing. |
| Length and presentation | 3 | **8** | 11 pages, inside the 9–11 target. No architecture figure. |
| Completeness (no unfinished work) | 2 | **8** | Almost clean. "[venue unverified]" ×7 and L97 remain. |
| **Overall** | Major Revision | **Minor Revision** | |

---

## 3. Reviewer reports

### 3.1 Journal-Fit Reviewer (EIC)

**Fit and framing.** The round-1 P0 framing problem is solved. The title asks a falsifiable question, and the subtitle declares negative results. The introduction sets up each component as a "promise", names the control that each promise needs, and reports that the controls were missing in the work the authors examined. This is the right structure for a negative-result paper at JSTARS. The scoping sentence at L11 ("We do not claim that this has happened in remote sensing. We claim that the controls needed to rule it out are missing.") is exactly the tone a referee wants.

**Abstract (user priority).** It is strong: a one-paragraph, 249-word structure that opens with a question and runs through the audit, the band value, each component's verdict and the attribution counterpoint before ending on a takeaway. Four weaknesses:
- (a) "reduces the loss under a +10 % gain shift" states as fact a matched effect that the paper itself calls unresolved (R1).
- (b) "1.3 accuracy points on EuroSAT" does not say which split, while the 6.7-point figure is clearly a grouped-split number (R5).
- (c) Nothing in the abstract scopes the negatives to "one shared, untuned recipe". Section 5.8 does this, and a referee will look for it in the abstract (R5; round-1 M8).
- (d) "with 3–5 seeds" covers the random-subset baseline, which has 1 seed per subset (R6).

A revised abstract within 250 words is given under R5.

**Introduction (user priority).** Paragraphs 2–4 are the best writing in the paper. Paragraph 1 and paragraph 5 are weaker:
- **P1 (L7)** combines two ideas: the physical value of the bands, with RGB saturation, and the claim that "deep models … increasingly add three components". The second is a claim about a trend and has no citation; the citations only appear in P2. Either cite two or three representative recent works at the point of the claim, or soften it to "a common recipe adds …".
- **The research question (L9, last sentence)** asks only "whether these components deliver what they promise". The paper's main positive finding, and contribution 2, answers a different question: what the bands are worth under controlled evaluation. It enters the story only implicitly, through the saturation remark. State the RQ in two parts (R7).
- **P5 (L15)** packs about twelve results and three pieces of advice into one paragraph. Each reappears in the contributions (L19–22), in Table 7, in Section 5.7, in the abstract and in the conclusion. Keep the three headline findings and the takeaway here, and let the contributions list carry the rest (R11).

**Length.** Eleven pages fit the 9–11 target. Use the room freed by R11 (about 120 words in the introduction and about 150 in Section 5.6) for the fixes rather than for new material. For EarthVision (8 pages in the CVPR template, references excluded): move Section 5.5, the latency and data-volume paragraph, Figure 3 and most of Section 5.8's deviations list to a supplement, and anonymise. The author name, the `agrispec` package name and the AgriSpec file names identify the authors.

**Readiness.** Close. Fix R1–R7 and the paper is submittable.

### 3.2 Reviewer 1: Methodology

**M1 (major). The robustness claim is not aligned with the matched comparison.** L188 correctly says S7 against S5 at ×1.1 is "consistent but unresolved" ([−0.38, +1.75], 3/3), and only the comparison with F-RGBN is supported ([+0.08, +1.28]). F-RGBN differs from S7 in its input bands *and* in the training views, so it is not the matched control for "radiometric-view training". The headline places still state it as an effect:
- Abstract L247: "Training with ratio-preserving radiometric views reduces the loss under a +10 % gain shift".
- Introduction L15: "reduces the loss under a +10 % gain shift".
- Contribution 4, L22: "helps against one gain shift".
- Conclusion L253: "helps against one gain shift".

Table 7's verdict ("partly: one of three corruptions") is reasonable. The prose should say "in every seed, but unresolved against the gate alone". See R1.

**M2 (major). The decision-rule switch is undisclosed.** L188: "it is the one case where the original one-standard-deviation rule passes and the paired interval does not". Section 3.3 defines only the paired-interval rule, and the 18 November plan is described as containing "rejection rules". The reader therefore learns of a different original rule only in passing. Section 5.8 lists eight deviations but not this one. Replacing a decision rule after results exist is exactly the kind of deviation that must be listed. See R3.

**M3 (moderate). "Below" against "not detected".** Under Section 3.3's own rule, none of the gate-versus-fixed-subset differences is *supported*. F-RGBN − S5 is "consistent but unresolved" (3/3, [−0.41, +2.17]). mRMR and PCA at *k* = 4 and all *k* = 6 comparisons are "no effect detected". The phrases "the gate … is below every fixed four-band input" (L139) and "The gate is below fixed and random subsets" (L232) are true of the means but read as established effects. "Lower in 8 of 9 comparisons" is a vote count over comparisons that reuse the same three gate runs, so the nine are not independent. The verdict "never beats" is fully supported and is the stronger, safer claim. See R8.

**M4 (moderate). The stability-versus-chance claim has no interval.** Each gate Jaccard is the mean of three seed pairs. BigEarthNet *k* = 4 S5 is 0.27, S6 0.30 and S7 0.27 against a chance level of 0.22, and *k* = 6 is 0.39 against 0.35. These are slightly *above* chance, and no test separates them. "Close to chance" is supported; "no more than chance" (abstract) and "no more reproducible than random draws" (L21) are not quite. See R4.

**M5 (minor). The scope of "every comparison uses 3–5 seeds" (L13).** F-Rand is 3 subsets × 1 seed, and the BigEarthNet *k* = 3 physics/control runs are 1 seed. Section 3.3 handles this correctly ("mark single runs as '1 seed'"). L13 and the abstract should match. See R6.

**M6 (residual, disclosed).** The random-subset baseline is still 3 draws × 1 seed, against ≥ 20 planned. It now matters more, because the abstract and introduction lead with "including subsets drawn at random". At *k* = 4 the descriptive evidence is clean: all three gate seeds (96.24–97.02) fall below all three random subsets (97.28–97.33). If CPU time allows, 10–20 more *k* = 4 draws at 1 seed each would turn "below three random subsets" into "below the *p*-th percentile of random subsets". This is the single cheapest experiment that would strengthen the headline. It is optional; the paper is acceptable without it given the honest disclosure at L243.

**M7 (residual, disclosed).** There is no augmentation-only control for S7 (L243), and no alternative deletion operator (L179, L243). Both are disclosed and listed as open questions in the conclusion. This is acceptable for a minor revision.

**Spot-checks.** See Section 5. Every statistic in Tables 3–7 that I checked matches `summary_all.md`, `paired_stats.txt`, `robustness_eurosat.md` and the BigEarthNet CSVs.

### 3.3 Reviewer 2: Domain

**D1 (major, presentation). The reference list still carries draft markers.**
- "[venue unverified]" appears on [3], [6], [8], [13], [14] and [18].
- [3] ("Xu, Ahishali and Gabbouj"), [8] ("Vaze et al.") and [11] ("Klotz, Burgert and Demir") lack initials or full author lists.

From my own knowledge, *to be verified*:
- [18] is the IGARSS 2019 paper (pp. 5901–5904).
- [6] is IEEE TKDE vol. 29, no. 10, 2017.
- [13] is ECCV 2020.
- [14] is ACM RecSys 2019.

For [3] and [11], if no peer-reviewed venue can be confirmed, cite the arXiv version only and drop the venue. See R2.

**D2 (moderate). Related work: partly addressed.** Added: foundation models (SatMAE, SSL4EO-S12), the reality-check literature, XAI-in-RS evaluations and a scoped Table 1. Still missing from round-1 item 17:
- the spatial cross-validation literature beyond Meyer and Pebesma (e.g. Roberts et al., 2017, *Ecography*; Ploton et al., 2020, *Nat. Commun.*);
- remove-and-retrain (Hooker et al., NeurIPS 2019), which the paper effectively names as the missing test at L243 and L253;
- an acknowledgement of loaders that already handle the B8A-last ordering (L58 says "some public loaders already handle this" without a citation, e.g. TorchGeo).

Two or three of these references fit in the existing paragraphs at little cost. See R14.

**D3 (moderate). The claim about [17] (L58).** "The per-band statistics in [17] are consistent with such a swap" implies an error in another paper. Either show the evidence in one clause (which band's mean or std does not fit its wavelength) or soften the claim to "we could not reconcile the per-band statistics in [17] with wavelength order". A referee from that group will check it. See R16.

**D4 (minor). SWIR frequency (L162).** "A SWIR band appears in almost every selection": in the EuroSAT S5 runs, *k* = 3 seeds 0 and 1 (B02, B05, B8A and B03, B07, B09) contain no SWIR band, and neither does S6 seed 2 (B03, B04, B05, B8A). That is 7 of 9 S5 runs on EuroSAT and 9 of 9 on BigEarthNet. Give the counts. See R20.

**D5 (minor). The TOA/L2A caveat is well handled** (L212, L243). Round-1 D4 is resolved.

**D6 (minor). Agriculture.** The title drops "Agri", agricultural F1 is reported on EuroSAT only, and this is disclosed (L243). Resolved. For anonymity at EarthVision, also rename the code package and the PDF (currently "AgriSpec").

### 3.4 Reviewer 3: Perspective (storytelling, XAI, practice)

**P1 (storytelling).** The narrative arc is now clear: bands matter → the gate cannot find a better subset and is unstable → physics and consistency are generic → attribute a full-band model instead. The "promise" device in the introduction (L7) gives the reader a checklist that the results then close one by one. Table 7 is an effective one-glance summary. Keep it.

**P2 (redundancy).** Each headline result is stated in about six places: introduction P5, contributions, Table 7, Section 5.7, the abstract and the conclusion. Section 5.6 then restates Section 5.2–5.3 in prose before Table 7 restates it again. With the abstract placed after the results (by the user's choice), the reader meets the same sentences a seventh time. Suggested cuts are in R11. They free room for the R1–R7 qualifiers without leaving the 11-page limit.

**P3 (XAI claim).** The attribution claim is now properly qualified ("supported, under mean-replacement deletion only"; L179 states both caveats). Round-1 P1 is resolved in wording. "Rank blue, red and SWIR 2 highest" (abstract, introduction) is true of the *aggregate* IG ranking (`xai_summary.md`: B3 B02, B04, B12, B03; B8 B02, B12, B04, B03). Individual seeds differ: B8 seed 2's top four are B02, B04, B07, B08. L179's "among the top four for both models" is the accurate form; use it in the abstract and introduction too, or add "on average".

**P4 (failures section).** Section 5.7 is a strength. Two bullets need work:
- **"Full-band models collapse when one band is missing" (L237)** is not a failure of "our methods". It concerns the B3/B8 references. The numbers given (B12 −47 ± 4, B08 −28 ± 7) are B3's only; B8's are B12 −40.7 and B08 −32.4. "The plan's prediction" is never introduced. Move the bullet to Section 5.3 or 5.8, name the model, and state the prediction in one clause. See R10.
- **"The gate is below fixed and random subsets" (L232)**: see M3/R8.

**P5 (practical message).** The takeaway is now in the abstract, introduction and conclusion, as round 1 asked. One inconsistency: the abstract says "a fixed RGB+NIR subset", while the introduction and conclusion say "RGB+NIR or SWIR-containing subset". The SWIR-containing fixed sets (mRMR-6, PCA-6, F-Fix6) are as good as the gate, but no better. RGB+NIR is the only fixed set that is numerically above the gate in all seeds. Pick one formulation. "Fixed RGB+NIR (or another fixed subset with NIR/SWIR)" is accurate.

**P6 (figure).** L97, "No architecture figure is provided; this section specifies every component", reads as an apology. Either add a compact schematic (input → optional *k*-channel stem → CNN stages → token Transformer → gated fusion, with the training-only heads drawn dashed; about ⅓ column) or delete the sentence. JSTARS referees usually expect the figure. EarthVision readers can do without it. See R2.

### 3.5 Devil's Advocate

**Strongest counter-argument (≈250 words).** Every negative in this paper concerns *one* gate recipe (a static straight-through top-*k*, a fixed 30/20-epoch budget, a freeze at 70 %, no gate learning rate or temperature) on *one* backbone that the paper itself shows to be no better than a CNN. It rests on three seeds. Under the paper's own decision rule, almost none of the gate-versus-fixed differences is resolved. The one resolved negative is against the 12-band host, which nobody disputes. Read strictly, the evidence says that "this untuned gate was not detected to be better, and was numerically worse". It does not say that "learned selectors do not beat fixed subsets". The physics-head null is likewise one λ and one pair of indices; the robustness gain is one corruption, unresolved against its matched control; and the stability null is three seed pairs per configuration, two of which on BigEarthNet sit slightly above chance. The positive H1 result is expected in direction, although its magnitudes are new.

The paper's defence is substantial. It states the recipe scope explicitly (L243), uses "not detected, not absent" (L70), and its central claim is a *ceiling*: no configuration of the gate was ever reliably better. That ceiling is informative. The remaining risk is that the abstract and introduction, where most readers stop, drop the scoping that Section 5.8 provides. A referee who reads only the abstract will accuse the paper of overclaiming. Adding the scope there (R5) disarms that.

**Issue list.**

| # | Severity | Dimension | Location | Issue | Evidence anchor |
|---|---|---|---|---|---|
| DA-1 | MAJOR | Claim–evidence | L247, L15, L22, L253 | The radiometric-view robustness gain is stated as an effect; the matched comparison is unresolved. | `paired_stats.txt` L27: cons-G d_gain_1.1 +0.69 [−0.38, +1.75] |
| DA-2 | MAJOR | Scope | Abstract L247 | The negatives are not scoped to the single untuned recipe in the abstract (they are in L243). | L243 "Our negatives therefore concern this recipe" |
| DA-3 | MAJOR | Process disclosure | L188 vs L70, L243 | The switch from the one-std rule to paired intervals is not listed as a deviation. | L188 "the original one-standard-deviation rule" |
| DA-4 | MAJOR | Completeness | L261–276, L97 | "[venue unverified]" ×7; incomplete author lists; the "No architecture figure" apology. | Reference list |
| DA-5 | MINOR | Overclaim | L15, L21, L247, L253 | "No more than chance": BigEarthNet gates 0.27/0.30/0.27 vs 0.22 and 0.39 vs 0.35; three pairs, no interval. | Table 5; `paired_stats.txt` L55–61 |
| DA-6 | MINOR | Overclaim | L212 | "Largest in … new regions" contradicts L115 ("the two gains are not separable"). | Table 3: +1.85 [+0.77, +2.93] vs +1.29 [+0.93, +1.66] |
| DA-7 | MINOR | Accuracy | L188 | "S7 gives the best gated score on both datasets": S8 (97.10) is above S7 (97.08) on EuroSAT. | `summary_all.md` grouped table |
| DA-8 | MINOR | Statistics | L139, L219, L247 | "8 of 9" is a sign count over non-independent comparisons sharing gate runs. Keep it as descriptive and do not present it as a test. | Table 4 |
| DA-9 | MINOR | Logic | L253 | "The three additions" but four are listed (gate, physics head, radiometric views, Transformer). | L253 |

**There is no CRITICAL issue.** The core claim, that the gate never reliably beats fixed subsets of its size and adds no reproducible band explanation, is supported by the evidence when phrased as a ceiling.

**Ignored alternative explanations.**
- (i) The gate's flat probabilities (0.45–0.56) may reflect the straight-through softmax gradient or the score learning rate, not a flat landscape alone. L212 acknowledges "combined with a seed-dependent selector". The conclusion's open question covers this adequately.
- (ii) The B12 dominance in occlusion (−47) may partly reflect the out-of-distribution severity of mean replacement for a high-variance band. It is already caveated.

**Observations (non-defects).** The paper reports a result that favours the gate and does not use it. In `ben_bootstrap_pairs.csv`, gate *k* = 4 seed 0 beats RGB+NIR by 1.17 mAP ([+0.24, +2.10]); the paper correctly uses the 3-seed paired comparison instead (+0.07). This is the opposite of cherry-picking and is worth keeping in mind if a referee asks for the bootstrap.

---

## 4. Editorial synthesis

**Consensus (all seats).** The reframing has succeeded. Baselines and components under test are clearly separated. Numbers are accurate. The remaining work is wording calibration in the abstract, introduction and conclusion, plus cleanup of the reference list.

**Corroborated by two or more seats.**
- Robustness overclaim: R1, DA.
- Decision-rule disclosure: R1, DA.
- "No more than chance": R1, DA.
- Unfinished markers: EIC, R2, R3, DA.
- Introduction RQ and redundancy: EIC, R3.
- Abstract scope: EIC, DA.

**Disagreement.** R1 would like 10–20 more random subsets before submission. The EIC and DA consider the current disclosure sufficient for a minor revision. *Resolution:* the experiment is optional (P2). If it is not run, the abstract should not lean on the random-subset comparison more than on RGB+NIR.

**DA CRITICAL adjudication.** None was raised. The MAJOR items DA-1 to DA-4 are all validated and enter the required changes as R1–R5.

**Decision: Minor Revision.**

---

## 5. Spot-check of numbers against the result files

| Claim (location) | File | Status |
|---|---|---|
| B3 − B2: +1.29 [+0.93, +1.66] 5/5; random +1.02; geo +1.85; 10 % +6.67 [+4.10, +9.24]; 20 % +4.70; 50 % +2.17 (Table 3) | `paired_stats.txt` L1–6 | Match |
| BigEarthNet 12 − RGB +3.69 [+1.90, +5.48]; bootstrap [+2.89, +4.54]; RGB+NIR +2.44 ± 0.59 | `paired_stats.txt` L43–44; `ben_bootstrap_pairs.csv` | Match |
| Class means: 64.79, 68.49, 67.23, 67.73, 65.53, 67.30, 67.16, 66.73, 66.49, 67.81 | `paired_stats.txt` L33–42; `summary_all.md` | Match |
| Agricultural F1 96.18 → 98.29; S6 95.62 vs S6c 96.23 | `summary_all.md` | Match |
| Random split 0.3–0.7 points more optimistic; geographic costs 3.8–4.4 | `summary_all.md` (0.32 / 0.59 / 0.68; 3.82 / 4.38 / 4.25) | Match |
| 20 % labels 12-band (96.25) within 0.7 of full RGB (96.95) | `summary_all.md` | Match (0.70) |
| Gate *k* = 4: 96.73 ± 0.42; RGBN +0.88 [−0.41, +2.17] 3/3; mRMR +0.09; PCA +0.12; random 97.28–97.33 | `paired_stats.txt` L10–12; `summary_all.md` | Match |
| *k* = 6 gate 97.52 vs 97.62–97.67; random-6 mean 97.67 (97.26–97.91) | `summary_all.md` | Match |
| BigEarthNet G4 − RGBN +0.07 ± 0.88 2/3; G6 − Fix6 −0.57 ± 1.07, bootstrap [−1.33, +0.10] | `paired_stats.txt` L45–46; `ben_bootstrap_pairs.csv` | Match |
| "Lower in 8 of 9" | Counted from Table 4 (EuroSAT *k* = 4: 4; *k* = 6: 3; BigEarthNet: 2) | Match (descriptive) |
| B8 − G4 +1.35 [+0.13, +2.56]; B8 − G6 +0.55; B8 − S8 +0.98 [+0.74, +1.21]; B8 − RGBN +0.46 | `paired_stats.txt` L15–18 | Match. Note: L158 writes "0.98 [0.74, 1.21]" without the ± 0.10 that it gives elsewhere. |
| Latency 2.61 / 2.65 / 2.76 ms; Transformer +0.9 ms (2.65 vs 1.74, +52 %) | `latency_eurosat.md` | Match |
| Data volume 45.5 kB; RGBN 72 %; gate sets 28–58 % | `paired_stats.txt` L62–66 | Match |
| Gate Jaccard (Table 5); chance 0.16 / 0.22 / 0.35; IG 0.56 / 0.63, seeds 0–2 0.51; min pair 0.33 | `summary_all.md`; `paired_stats.txt` L51–61; `xai_summary.md` | Match |
| IG–occlusion ρ 0.76 ± 0.16 / 0.84 ± 0.07; deletion AUC 0.162 ± 0.008 vs 0.404 ± 0.010; 0.178 vs 0.409; reverse 0.63 / 0.66; global occlusion 0.26 | `xai_summary.md` | Match |
| Seed-pattern claims (BigEarthNet seed 0 → B04, seed 1 → B02, seed 2 → B03; EuroSAT seed 1 → B04 + B07; B11 in 8/9; B12 in 6/9) | `summary_all.md` selections table | Match |
| "SWIR band in almost every selection" | same | **Generous**: 7/9 EuroSAT S5 runs (R20) |
| Physics −0.25 ± 0.60 1/3; BigEarthNet +0.24 ± 1.01 1/3; *k* = 3 66.84 vs 66.90 | `paired_stats.txt` L19, L47; `summary_all.md` | Match |
| S7 gains +0.35 ± 0.56 / +0.51 ± 0.97 (2/3); S8 − S7 +0.02 | `paired_stats.txt` L20–21, L48 | Match |
| ×1.1: S7 −0.55 ± 0.07 vs S5 −1.23 ± 0.49; paired [−0.38, +1.75]; vs RGBN +0.68 [+0.08, +1.28] | `robustness_eurosat.md`; `paired_stats.txt` L27–28 | Match. The **wording in the abstract and introduction overstates it** (R1). |
| Geographic S7 91.65, gate 91.72, paired −0.07 ± 1.07; B8 93.79; "about 2.1 below" | `summary_all.md`; `paired_stats.txt` L22–23 | Match |
| B8 − B3 −0.20 ± 0.22 1/5; B3w − B8 +0.21 [−0.37, +0.79]; random +0.16 ± 0.01; geo −0.63 ± 1.28; B5/B6/B7/B3w paired within ±0.12 | `paired_stats.txt` L7–9; `summary_all.md` | Match |
| 29 % more parameters; 15 % more FLOPs | 1.59 / 1.23; 76.5 / 66.8 | Match |
| Single-band removal B12 −47 ± 4; B08 −28 ± 7; 4–47 | `xai_bands_B3.json` | Match, **for B3 only**. Name the model (R10). |
| Country spread 5.3 mAP | `ben_by_country.csv` (0.0533) | Match |
| "S7 gives the best gated score on both datasets" (L188) | `summary_all.md` | **Inaccurate on EuroSAT**: S8 97.10 > S7 97.08 (R13) |

---

## 6. Status of the round-1 review's required changes

Legend: **Addressed** / **Partly** / **Not addressed**.

| # | Round-1 item (short) | Status | Evidence in v2 / what remains |
|---|---|---|---|
| 1 | Reframe title, RQ and contributions as a benchmark/negative-result study | **Addressed** | New title and subtitle; L9 RQ; contributions L19–22. Residual: the RQ omits band value (R7). |
| 2 | Remove all pending, queued and not-scheduled content | **Partly** | All boxes, queued rows and status columns are gone. Remaining: "[venue unverified]" ×7 and L97 "No architecture figure is provided" (R2). |
| 3 | Abstract ≤ 250 words, one paragraph, no repetition | **Addressed** | 249 words, one paragraph. No headroom for additions without cuts (see R5). |
| 4 | BigEarthNet H2 depends on queued runs | **Addressed** | BigEarthNet H2 uses RGB+NIR and F-Fix6 only. Table 4 marks mRMR, PCA and random as EuroSAT-only. |
| 5 | Complete references; drop the "systematic search still to be done" sentences | **Partly** | The search sentences are replaced by honest scoping (L40, L243). The references still carry "[venue unverified]" and incomplete authors (R2). |
| 6 | Random-subset baseline: relabel; ideally ≥ 10–20 draws | **Partly** | Correctly relabelled "3 draws × 1 seed, mean (min–max)"; the seed pairing is removed. No additional draws (optional, M6). |
| 7 | Robustness confounded with augmentation; "±10 %" overstated | **Partly** | Credited to "radiometric-view training"; the confound is stated (L188, L243); "±10 %" is gone. New issue: the matched S7–S5 effect is unresolved but stated as an effect in the abstract and introduction (R1). No augmentation-only control. |
| 8 | "Pre-registered" → dated plan plus a deviations paragraph | **Addressed** | L70 and L243. Residual: the decision-rule switch is not listed (R3). |
| 9 | Separate baselines from tested methods; drop "ours"; Role column | **Addressed** | Table 2 (B/F/S, Role column); the B8 host is labelled as a reference. |
| 10 | The gate was compared with the RGB CNN (different backbone) | **Addressed** | All gate comparisons are within the B8 family (Table 4). The backbone choice is justified at L99 ("chosen … before the architecture comparison"). No CNN-hosted gate, which is disclosed at L243. |
| 11 | Deletion test circular; soften "faithful" | **Partly** | Softened ("under mean-replacement deletion only"; L179, Table 7). No alternative operator or ROAR; disclosed as an open question. |
| 12 | "Property of the procedure, not the data" contradiction | **Addressed** | L212: "flat landscape combined with a seed-dependent selector". |
| 13 | One H4 verdict used everywhere | **Addressed** | Table 7: "partly: one of three corruptions". See R1 for the matching wording elsewhere. |
| 14 | H6 restated; stale "still needed" cell | **Addressed** | L158, Table 7 H6 row ("at the margin, unresolved; saves bands read, not compute"). |
| 15 | On-board/bandwidth motivation not measured | **Addressed** | Native-resolution bytes per patch (L158), labelled "computed, not measured" (L243). |
| 16 | B8A ordering already handled by loaders | **Addressed** (mostly) | L58 presents it as a verification. Add a loader citation (R14). |
| 17 | Related work: spatial CV, band importance, ROAR, foundation models, XAI surveys | **Partly** | Foundation models, reality checks and XAI-in-RS added. Spatial CV, ROAR and band-importance studies still missing (R14). |
| 18 | Like-for-like stability comparison; chance level | **Addressed** | Chance values in Table 5; IG on seeds 0–2 (0.51) matches the gate's seed count. |
| 19 | RGB noise collapse sanity check | **Partly** | Reported as unexplained, with a plausible cause (L239). No 1/2/3 % sweep. |
| 20 | Hard-concrete variant described but not reported | **Addressed** | Removed. |
| 21 | λ "chosen on validation" contradiction | **Addressed** | L105 "fixed a priori and not swept"; listed as a deviation. |
| 22 | Agricultural framing not delivered | **Addressed** | "Agri" removed from the title and framing; EuroSAT-only agricultural F1 disclosed. |
| 23 | Overclaims DA-5, DA-9, DA-10, DA-11, DA-12 | **Addressed** | "At least as large" (L115); "training seed" (L162); the random forest no longer used to argue about the input layer; NIR/SWIR claim narrowed. New minor instance at L212 (R9). |
| 24 | Caption note for the BigEarthNet *k* = 6 reruns | **Addressed** | Table 4 caption. |
| 25 | Conclusion repetition; future work without "complete runs" | **Addressed** | One paragraph plus three genuine open questions. |
| 26 | Length and redundancy; draft notice; headers | **Addressed** | 11 pages; draft furniture gone. Some redundancy remains across the abstract, introduction and conclusion (R11). |
| 27 | Latency table "bands read" error; file names | **Addressed** | The table was removed and the text is correct (2.76 ms "still reads all 12 bands"); file names render correctly at L255. |
| 28 | "Faithfulness (pending)" stale | **Addressed** | Protocol described at L107. |
| 29 | Seed-ensemble and threshold results off-story | **Addressed** | Removed. |
| 30 | Add EuroSAT geographic gate stability | **Addressed** | Table 5 row 3 (0.21 and 0.21). |
| §6 | 28-item pending/not-done list | **Addressed except two** | Items 1–25 and 27–28 are gone. Item 26 (incomplete references) is partly open (R2). The new L97 sentence is a similar kind of marker. |

**Summary:** 23 addressed, 7 partly, 0 not addressed (items 1–30). The 7 partial items are 3 wording or cleanup fixes (2, 5, 7) and 4 optional experiments or literature additions (6, 11, 17, 19); item 7 also lacks its optional augmentation-only control.

---

## 7. Prioritised required changes

Priority: **P1** = required before submission. **P2** = strongly recommended. **P3** = polish. There is no P0 (nothing blocking).

| # | Pri | Location | Problem | Concrete fix |
|---|---|---|---|---|
| R1 | P1 | Abstract L247; introduction L15; contribution 4 L22; conclusion L253 | The radiometric-view robustness gain is stated as an effect; the matched S7 − S5 comparison at ×1.1 is unresolved (+0.69 [−0.38, +1.75]). | Abstract: "…shrinks the loss under a +10 % gain shift in every seed, although the paired interval includes zero, and does not help under other corruptions or in unseen regions." Introduction L15: "Training with radiometric views lowered the loss under a +10 % gain shift in all three seeds (0.55 vs 1.23 points; unresolved at three seeds), but not under two other corruptions and not in unseen regions." Contribution 4 and the conclusion: "radiometric-view training reduced the loss under one gain shift in every seed, without a resolved effect, and did not help across regions". |
| R2 | P1 | References [3], [6], [8], [11], [13], [14], [18]; L97 | Draft markers: "[venue unverified]" ×7, incomplete author lists, and "No architecture figure is provided". | Verify each entry and delete every "[venue unverified]" tag. Likely details (verify): [18] Proc. IGARSS 2019, pp. 5901–5904; [6] IEEE TKDE 29(10), 2017; [13] ECCV 2020; [14] ACM RecSys 2019. Give full initials and author lists for [3], [8] and [11]; where no peer-reviewed venue is confirmed, cite as arXiv only. L97: delete the sentence, or add a ⅓-column architecture schematic and pay for it with the R11 cuts. |
| R3 | P1 | L188; L70; L243 | The switch from the planned one-standard-deviation rule to paired 95 % intervals is used but not disclosed. | Add to Section 5.8 Deviations: "The written plan judged effects by whether the mean difference exceeded one seed standard deviation; we replaced this with the paired 95 % *t*-interval (Section 3.3). The verdicts differ only for S7 vs S5 at ×1.1." Also define the old rule in one clause in Section 3.3, or delete the clause at L188. |
| R4 | P1 | L15 ("no more than random subsets would"); L21 ("no more reproducible than random draws"); L247 ("no more than chance"); L253 ("at chance") | Three seed pairs per configuration with no interval; the BigEarthNet *k* = 4 gates (0.27, 0.30, 0.27) and *k* = 6 (0.39) are slightly above chance. | Use "close to the chance level for random subsets (0.13–0.39 vs 0.16–0.35)" or "indistinguishable from chance with three seeds". Use the same phrasing in all four places. |
| R5 | P1 | Abstract L247 | Missing scope ("one shared, untuned recipe"); "1.3 points on EuroSAT" has no split; R1 and R4 wording. | Replace with the version below (249 words; recount after any edit). |
| R6 | P1 | L13 "Every comparison uses 3–5 seeds"; abstract | The random-subset baseline is 3 subsets × 1 seed, and the BigEarthNet *k* = 3 physics/control runs are 1 seed. | "Every comparison that a conclusion rests on uses 3–5 seeds; the random-subset baseline is three subsets with one seed each." |
| R7 | P1 | Introduction L9 (last sentence) | The RQ covers only the components; the band-value question (the H1 result, contribution 2) is never posed. | "This paper asks two questions: what the extra bands are worth once the split, model and seed are controlled, and whether these components add anything beyond them." Optionally add a bridging sentence in P1 after the saturation remark: "Near-saturated random-split accuracy hides both what the bands add and whether the components help." |
| R8 | P2 | L139 "is below every fixed four-band input"; L232 bullet; L219; L247 "lower in 8 of 9" | Under Section 3.3's rule most gate–fixed differences are "no effect detected" or "unresolved"; "8 of 9" is a vote count over non-independent comparisons. | Lead with the ceiling: "The gate never beats a fixed subset of its size; its mean is lower in 8 of 9 comparisons (a descriptive count; the comparisons share the gate runs), and the paired intervals resolve none of these differences." In Section 5.7: "The gate is never above fixed subsets, and at *k* = 4 every gate seed is below every random subset." |
| R9 | P2 | L212 "largest in … scarce labels and new regions" | Contradicts L115 ("not separable" for geographic vs grouped). | "largest when labels are scarce, and at least as large in new regions". |
| R10 | P2 | L237 (Section 5.7 bullet) | Not a failure of the methods under test; model unnamed (the numbers are B3's); "the plan's prediction" undefined. | Move to Section 5.3 or 5.8: "For the 12-band CNN (B3), replacing a single band by its mean costs 4–47 points (B12 −47 ± 4, B08 −28 ± 7; B8: −41 and −32), contrary to our planned expectation that B07 and B8A would cover a missing B08." |
| R11 | P2 | Introduction P5 (L15); Section 5.6 (L212) | The findings are restated about six times. | Introduction P5: keep the first sentence, one sentence each on band value, the gate (ceiling plus stability), physics and consistency, the IG counterpoint and the takeaway (~110 words, down from ~230). Section 5.6: drop the sentences that restate Sections 5.2–5.4 ("RGB+NIR, mRMR, PCA … within about one point", the physics restatement) and keep the interpretation (flat landscape, redundancy hypothesis, TOA/L2A note). Use the ~250 words saved for R1–R7 and, optionally, the schematic. |
| R12 | P2 | Introduction L7 "deep models … increasingly add three components" | A trend claim without a citation. | Cite 2–3 representative works at that point (the ones in P2 can move up), or soften to "a common recipe adds three components". |
| R13 | P2 | L188 | "S7 gives the best gated score on both datasets": S8 is 0.02 higher on EuroSAT. | "S7 and S8 give the best gated scores (EuroSAT 97.08 and 97.10; S8 was not run on BigEarthNet)". |
| R14 | P2 | Section 2 (L28, L30, L36), L58 | Missing: spatial CV, ROAR, a loader acknowledgement. | Add, after verification: Roberts et al. 2017 (*Ecography*, block CV) and Ploton et al. 2020 (*Nat. Commun.*) at L28; Hooker et al. 2019 (NeurIPS, ROAR) at L36 and in the conclusion's open question; the TorchGeo EuroSAT loader at L58. About 4 lines in total. |
| R15 | P2 | Whole paper | Venue format. | JSTARS: abstract first (both venues require it; the current order is the user's deliberate choice), IEEE template; check the current overlength-page policy. EarthVision: 8 pages in the CVPR template plus a supplement (move Section 5.5, the latency and volume paragraph, Figure 3 and the details of Section 5.8), and double-blind anonymisation (author line, `agrispec` package, AgriSpec file names, code link). |
| R16 | P2 | L58 "the per-band statistics in [17] are consistent with such a swap" | Implies another paper erred, with no evidence shown. | Add one clause of evidence (which band's statistic does not fit), or soften: "we could not reconcile the per-band statistics reported in [17] with wavelength order". |
| R17 | P2 (optional experiment) | Table 4, abstract | The random baseline is 3 draws, yet the abstract leans on it. | If CPU time allows, add 10–20 *k* = 4 random draws (1 seed each) and report the gate's percentile. Otherwise lead with RGB+NIR in the abstract and keep "random" as supporting evidence. |
| R18 | P3 | Abstract and introduction "rank blue, red and SWIR 2 highest" | True of the aggregate ranking only (B8 seed 2 lacks B12). | "rank blue, red and SWIR 2 among the top four on average". |
| R19 | P3 | Abstract "a fixed RGB+NIR subset"; introduction and conclusion "RGB+NIR or SWIR-containing subset" | Inconsistent takeaway. | Use one form everywhere, e.g. "a fixed RGB+NIR subset (or another fixed subset with NIR or SWIR)". |
| R20 | P3 | L162 "a SWIR band appears in almost every selection" | 7/9 EuroSAT S5 runs (*k* = 3 seeds 0–1 lack SWIR), 9/9 BigEarthNet. | Give the counts. |
| R21 | P3 | L253 "the three additions" | Four are then listed. | "the three components and the Transformer host", or "none of the four additions". |
| R22 | P3 | Table 6 bold at ×1.1 | Bold implies a winner where S7 vs S5 is unresolved. | Remove the bold, or footnote "unresolved vs S5; supported vs F-RGBN". |
| R23 | P3 | L158 "0.98 [0.74, 1.21] paired" | Format differs from elsewhere (no ± and no sign). | "+0.98 ± 0.10 [+0.74, +1.21]". |
| R24 | P3 | Figures (not inspected) | Legibility unchecked. | Check that Figures 3 and 4 are legible at one-column width and that the axis labels use band names (B02 …), not channel indices. |

**Suggested abstract (R5).** For illustration; recount after editing and keep it within 250 words.

> Do Sentinel-2 patch classifiers need a learned band selector, a physics-guided target or a radiometric consistency loss, or does the benefit come from the bands themselves? We test each component against a matched control. A footprint audit shows that 59 % of EuroSAT patches have a neighbour within 1 km, so we evaluate on grouped and geographic EuroSAT splits, low-label subsets and the geographic split of BigEarthNet v2.0, with 3–5 seeds. With the model held fixed, 12 bands beat RGB in every seed: by 1.3 points on the grouped EuroSAT split, 6.7 points with 10 % of the labels and 3.7 macro-mAP points on BigEarthNet. Under one shared, untuned recipe, a static top-*k* gate with true *k*-channel export never beats fixed subsets of the same size: its mean is lower in 8 of 9 comparisons, including random subsets, and its selections overlap across seeds about as much as random subsets do. An NDVI/NDMI auxiliary head matches a size-matched head that predicts non-physical band ratios. Radiometric-view training shrinks the loss under a +10 % gain shift in every seed, although the paired interval includes zero, and does not help under other corruptions or in unseen regions. The CNN–Transformer host adds nothing over a parameter-matched CNN. Integrated Gradients attributions of full-band models are seed-stable and rank blue, red and SWIR 2 among the top bands. The benefit lies in the bands, not in learning which to keep: with few labels, use all bands; to cut bands, use a fixed RGB+NIR subset.

---

## 8. Unfinished-work check (this version)

| Location | Text | Action |
|---|---|---|
| L97 | "No architecture figure is provided; this section specifies every component." | Delete, or add the figure (R2) |
| L261 [3] | "[venue unverified]"; authors without initials | Verify and complete (R2) |
| L264 [6] | "[venue unverified]" | Verify and remove the tag |
| L266 [8] | "Vaze et al." … "[venue unverified]" | Full author list; arXiv or venue |
| L269 [11] | "Klotz, Burgert and Demir" (no initials) | Complete |
| L271 [13], L272 [14], L276 [18] | "[venue unverified]" | Verify and remove the tags |
| L253 | "Three questions remain open: …" | **Fine.** These are genuine research questions, not unfinished runs. |
| L243 | Deviations and "runs cut by GPU time limits were re-run in full" | **Fine.** This is a disclosure, not pending work. |

No "pending", "queued", "to be completed", "not yet", "will be added" or date-stamped status text remains.
