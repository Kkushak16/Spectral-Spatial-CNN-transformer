# How strong papers write the abstract and introduction: notes for AgriSpec-XAI

Mode: quick brief, using a three-way scan (WHY / HOW / WHAT) adapted to rhetorical structure. Compiled 2026-12-08.

Method: I read 13 papers through arXiv, ar5iv or arXiv-HTML pages. The fetch tool caps each verbatim quote at about 125 characters, so the quotes below are **excerpts** (marked "...") and the rest is close paraphrase. Paragraph counts are approximate; ar5iv rendering can merge or split paragraphs. Venue details I did not check during this pass are marked **[unverified]**.

---

## 1. Per-paper notes

### A. Remote sensing datasets and foundation models

#### A1. EuroSAT (Helber, Bischke, Dengel, Borth): https://arxiv.org/abs/1709.00029
- **Abstract opening:** it starts by naming the task (LULC classification with openly available Sentinel-2 Copernicus imagery). Excerpt: "We present a novel dataset based on Sentinel-2 satellite images."
- **Intro opening:** "We are currently at the edge of having public and continuous access to satellite image data for Earth observation." The next sentence is about ESA Copernicus and NASA Landsat making data free.
- **Move structure:** opportunity (free data) → missing piece (no labelled benchmark) → what we did (dataset plus CNN benchmark) → one headline number → application (change detection, map correction).
- **Numbers in abstract:** 4 (13 bands, 10 classes, 27,000 images, 98.57% OA).
- **Intro:** about 6 paragraphs and about 500 words. Ends with a **3-bullet contribution list** ("We introduce the first large-scale patch-based ... dataset").
- **Hook:** timing and opportunity ("we are at the edge of ...").
- **Venue:** IEEE JSTARS 2019 **[unverified in this pass]**.

#### A2. BigEarthNet (Sumbul, Charfuelan, Demir, Markl): https://arxiv.org/abs/1902.06148
- **Abstract opening:** "This paper presents the BigEarthNet that is a new large-scale multi-label Sentinel-2 benchmark archive."
- **Intro opening:** "Recent advances in deep learning have attracted great attention in remote sensing (RS)..." The next sentence says training needs very large annotated sets, which RS lacks.
- **Move structure:** trend → bottleneck (no labels) → archive → experiment (shallow CNN trained on BigEarthNet vs. ImageNet-pretrained).
- **Numbers in abstract:** only dataset descriptors (590,326 patches, patch sizes, resolutions). No performance numbers.
- **Intro:** **one paragraph**, about 300 words. No contribution list. A four-page IGARSS-style paper.
- **Hook:** the deep learning trend and the label bottleneck.

#### A3. reBEN / BigEarthNet v2 (Clasen, Hackel, Burgert, Sumbul, Demir, Markl): https://arxiv.org/abs/2407.03653
- **Abstract:** introduces reBEN, a refined multimodal S1/S2 dataset (549,488 pairs) with new atmospheric correction, CLC 2018 labels, and a **geographic train/val/test split**.
- **Intro opening:** "The rapid evolution of satellite systems results in a significant growth of remote sensing (RS) image archives." Then: "For an accurate analysis of the vast amount of data available, it is necessary to define automatic methods."
- **Move structure:** archive growth → need for automatic methods → **numbered list of five issues in the original BigEarthNet** → one sentence introducing reBEN.
- **Numbers in abstract:** 5 (all descriptors).
- **Intro:** about 3 paragraphs plus the numbered problem list. No contribution list.
- **Lesson for us:** the gap is stated as an **enumerated list of concrete defects**, which works well for a "pitfalls" framing. Cite reBEN's geographic split when we discuss geographic transfer.

#### A4. SatMAE (Cong, Khanna, Meng, Liu, Rozi, He, Burke, Lobell, Ermon), NeurIPS 2022: https://arxiv.org/abs/2207.08051
- **Abstract opening:** "Unsupervised pre-training methods for large vision models have shown to enhance performance on downstream supervised tasks."
- **Motivation (abstract):** "Developing similar techniques for satellite imagery presents significant opportunities as unlabelled data is plentiful." The gap is framed as an **opportunity**, not as a failure of prior work.
- **Intro opening:** "In recent years, self-supervised learning techniques have quickly become the norm for pre-training models..."
- **Numbers in abstract:** 2 ("up to ↑7%" supervised, "up to ↑14%" land-cover transfer). Uses "up to" bounds.
- **Intro:** about 3 paragraphs (appeal of SSL, limits of existing methods, SatMAE) plus a **3-item numbered contribution list** ("We propose a novel method to leverage temporal or multi-spectral information...").
- **Lesson:** "up to X" is the accepted way to report the best-case gain. Our "up to 6.7 points at 10% labels" follows the same pattern.

#### A5. SSL4EO-S12 (Wang, Braham, Xiong, Liu, Albrecht, Zhu): https://arxiv.org/abs/2211.07044
- **Abstract opening:** "Self-supervised pre-training bears potential to generate expressive representations..."
- **Intro opening:** "Self-supervised learning (SSL) has attracted wide attention in the remote sensing (RS) community..." Then: "Numerous studies in the literature have proven the potential of SSL in Earth observation (EO) beyond natural images."
- **Numbers in abstract:** **0**. The results are qualitative ("outperforms existing datasets").
- **Intro:** 3 paragraphs. Contributions are given in prose, with no list.
- **Venue:** IEEE GRSM 2023 **[unverified in this pass]**.

### B. Band selection

#### B1. Vaze et al., "Optimal Use of Multi-spectral Satellite Data with Convolutional Neural Networks": https://arxiv.org/abs/2009.07000
- **Abstract opening:** "The analysis of satellite imagery will prove a crucial tool in the pursuit of sustainable development."
- **Key claims:** "standard industry practice of using bands selected by a domain expert leads to a significantly worse test accuracy..." and "simply using all available band information already increases test time performance". Bayesian optimisation "can be used to further boost accuracy."
- **Intro opening:** about the UN SDGs. The hook is the societal stakes.
- **Numbers in abstract:** 0.
- **Intro:** 5 paragraphs. Contributions are given inline as a **semicolon-separated list of compared strategies** (expert bands; all bands; attention maps; Bayesian optimisation).
- **How negatives are presented:** in the body, attention over channels had a "negligible" effect and is reported plainly with an explanation. The compute cost of BO (about 13 h per run) is conceded.
- **Lesson (closest analogue to our gate result):** the paper is framed as **a comparison of band-use strategies**, not as a proposal of one method. It finds that "all bands" is a strong baseline and that learned attention adds little. Our paper can use the same framing: *the question is how to use bands, and the answer includes "learned selection does not beat fixed subsets."*

#### B2. Xu, Ahishali, Gabbouj, "Dropout Concrete Autoencoder for Band Selection on HSI Scenes" (IEEE GRSL 2025 per search snippet **[venue unverified]**): https://arxiv.org/abs/2401.16522
- **Abstract opening:** "Deep learning-based informative band selection methods on hyperspectral images..." (it then states a limitation of prior deep band selectors, which need post-processing).
- **Key claim:** "...the proposed network is trained directly given the required band subset".
- **Numbers in abstract:** 0 (it says "four" HSI scenes in words).
- **Intro:** about 7 paragraphs. Contributions are given in prose and the intro ends with a roadmap paragraph.
- **Lesson:** a typical method-proposal band selection paper. It does **not** compare against random subsets, and neither does B1. That gap is our opening for the gate-vs-random-subset finding. *The claim that random-subset baselines are rare is my inference from these two papers only; it is not a verified literature-wide claim.*

### C. Physics- and theory-guided ML

#### C1. Karpatne et al., "Theory-guided Data Science: A New Paradigm for Scientific Discovery from Data" (IEEE TKDE 2017 **[venue unverified]**): https://arxiv.org/abs/1612.08544
- **Abstract opening:** "Data science models, although successful in a number of commercial domains, have had limited applicability in scientific problems..."
- **Core claim:** TGDS "aims to leverage the wealth of scientific knowledge..." and treats "scientific consistency as an essential component for learning generalizable models."
- **Intro opening:** "From satellites in space to wearable computing devices..." The next sentences cover the data deluge and the "golden age of data science".
- **Intro:** about 8 paragraphs. Hook (data deluge) → failure case (Google Flu Trends) → two specific obstacles (under-constrained problems with few samples; the need for interpretable or mechanistic results) → paradigm → roadmap. No bullet list.
- **Lesson:** TGDS **promises** that theory improves generalisation and sample efficiency. That promise is the hypothesis our physics head tests. Quote it as the claim under test, then report that a matched non-physical control head performs equally well. This is how a "do X really help?" paper sets up its target fairly.

### D. Negative-result and "reality check" papers

#### D1. Recht, Roelofs, Schmidt, Shankar, "Do ImageNet Classifiers Generalize to ImageNet?" (ICML 2019): https://arxiv.org/abs/1902.10811
- **Abstract opening:** "We build new test sets for the CIFAR-10 and ImageNet datasets." The **first sentence is the action**, with no context preamble.
- **Key numbers sentence:** "We evaluate a broad range of models and find accuracy drops of 3% – 15% on CIFAR-10 and 11% – 14% on ImageNet."
- **Last sentence:** "Our results suggest that the accuracy drops are not caused by adaptivity, but by the models' inability to generalize..." It **rules out one explanation and names the surviving one**.
- **Intro opening:** "The overarching goal of machine learning is to produce models that generalize."
- **Numbers in abstract:** 4, given as **ranges**.
- **Intro:** about 5 paragraphs, built around a thought experiment (a new test set drawn from the same distribution should give the same accuracy). No contribution list.
- **Lesson:** the title is a **question**. The abstract reports effect sizes as ranges and ends with a **mechanistic attribution**, not a value judgement.

#### D2. Musgrave, Belongie, Lim, "A Metric Learning Reality Check" (ECCV 2020): https://arxiv.org/abs/2003.08505
- **Abstract opening:** "Deep metric learning papers from the past four years have consistently claimed great advances in accuracy..." It states the field's claim first and then overturns it.
- **Key claim:** "...the actual improvements over time have been marginal at best".
- **Numbers in abstract:** 0 numerals. Ends with the code URL.
- **Intro:** long (subsections 1.1–1.7, about 15 paragraphs). Survey of claimed advances → prior critiques and their gaps → §1.7 "Contributions" in prose, naming **three flaws** (unfair comparisons, weak metrics, training with test-set feedback) and the corrected protocol.
- **Lesson:** a negative paper is credible when it (i) names the specific **methodological flaw** that produced the optimistic claims and (ii) offers a **fixed protocol**. For us, the flaw is that band gates and physics heads are rarely compared against random subsets or matched control heads.

#### D3. Ferrari Dacrema, Cremonesi, Jannach, "Are We Really Making Much Progress? A Worrying Analysis of Recent Neural Recommendation Approaches" (RecSys 2019): https://arxiv.org/abs/1907.06902
- **Abstract opening:** "Deep learning techniques have become the method of choice for researchers working on algorithmic aspects..."
- **Key finding:** "Only 7 of them could be reproduced with reasonable effort." Then: "...6 of them can often be outperformed with comparably simple heuristic methods".
- **Last sentence:** "...sheds light on a number of potential problems in today's machine learning scholarship" and calls for improved practice.
- **Numbers in abstract:** 3 (18, 7, 6). They are **counts**, which are easy to remember.
- **Intro:** about 10 paragraphs: hype → "However" → evidence of stagnation in neighbouring fields → causes (weak baselines) → **two research questions** (Reproducibility; Progress) as a short numbered list.
- **Lesson:** state the negative result as a **count or fraction of conditions** ("in 0 of N settings did the gate beat a fixed subset"). Hedge with "often" and "consistently" only where the data support it. Frame the contributions as **research questions**.

#### D4. Adebayo, Gilmer, Muelly, Goodfellow, Hardt, Kim, "Sanity Checks for Saliency Maps" (NeurIPS 2018): https://arxiv.org/abs/1810.03292
- **Abstract opening:** "Saliency methods have emerged as a popular tool to highlight features in an input..."
- **Key finding:** "We find that reliance, solely, on visual assessment can be misleading."
- **Last sentence:** "Theory in the case of a linear model and a single-layer convolutional neural network supports our experimental findings..."
- **Numbers in abstract:** 0.
- **Intro:** about 9 paragraphs plus a **5-item numbered contribution list** that mixes tests (methodology) with findings (which methods pass or fail). It explicitly calls itself "a stepping stone towards a more rigorous evaluation," not "a verdict on existing methods."
- **Lesson:** package the negative findings as **reusable tests** (e.g., a random-subset control, a matched-control-head test, a seed-stability test). Seed stability for IG vs. the gate maps directly onto this paper's randomization logic.

### E. XAI evaluation in remote sensing

#### E1. Kakogeorgiou & Karantzalos, "Evaluating explainable artificial intelligence methods for multi-label deep learning classification tasks in remote sensing" (JAG vol. 103, 2021, 102520; confirmed on the arXiv page): https://arxiv.org/abs/2104.01375
- **Abstract opening:** "Although deep neural networks hold the state-of-the-art in several remote sensing tasks..." The concessive "although" sets up the black-box gap.
- **Key finding:** "According to our findings, Occlusion, Grad-CAM and Lime were the most interpretable and reliable XAI methods."
- **Last sentence:** "We also highlight different aspects of XAI performance and elaborate with insights on black-box decisions..."
- **Numbers in abstract:** 0 numerals ("Ten" methods, in words). Datasets: BigEarthNet and SEN12MS.
- **Lesson:** an evaluation paper **names the winners** in the abstract and lists trade-offs (resolution, cost).

#### E2. Klotz, Burgert, Demir, "On the Effectiveness of Methods and Metrics for Explainable AI in Remote Sensing Image Scene Classification" (2025): https://arxiv.org/abs/2507.05916
- **Abstract opening:** "The development of explainable artificial intelligence (xAI) methods for scene classification problems..." (it then says these were developed for natural images).
- **Key findings:** "Localization metrics and complexity metrics are unreliable for classes with a large spatial extent." and "Gradient-based approaches like GradCAM struggle when multiple labels are present in the same image..."
- **Numbers in abstract:** 4, all in words (ten metrics, five categories, five methods, three datasets).
- **Intro:** about 8 paragraphs plus a **3-bullet contribution list** ("We provide... / we conduct... / we develop...").
- **How negatives are presented:** each failure is attributed to a **mismatch between natural-image assumptions and RS data** (multi-label scenes, large class extent). Each one is paired with practical guidance.
- **Lesson:** this is the best template for our XAI section. The finding is stated as "metric/method X is unreliable **when** condition Y holds." For us: "a learned gate is unreliable as an explanation **because** it changes across seeds, while IG is faithful and stable."

---

## 2. Cross-paper synthesis

### Common WHY
Every paper opens with a field-level trend or promise (free Sentinel-2 data; SSL; DL in recsys; saliency; TGDS) and turns it into a specific, testable deficit. The negative-result papers (D1–D4) state the **field's claim first** and then test it.

### Divergent HOW (rhetorical)
| Pattern | Papers | Numbers in abstract | Contribution list |
|---|---|---|---|
| Resource or dataset | A1, A2, A3, A5 | 0–5, mostly descriptors | bullets (A1) or none |
| Method with gains | A4, B2 | 0–2, "up to X%" | numbered (A4) or prose |
| Strategy comparison | B1, E1, E2 | 0 numerals | inline list or 3 bullets |
| Reality check | D1, D2, D3, D4 | 0–4; ranges or counts | none, prose, RQs, or 5 numbered items |

### Strongest WHAT for us
D1 (question title, range numbers, mechanistic closing sentence), D3 (counts of conditions), D4 (findings packaged as tests), E2 (failure tied to a condition), and B1 (a band-use strategy comparison in Sentinel-type data).

### Unresolved gap (our opening)
None of the band selection papers read here (B1, B2) compare learned selection against **random fixed subsets** across seeds. TGDS (C1) promises generalisation gains but does not prescribe a **matched non-physical control**. E1 and E2 evaluate post-hoc XAI but do not compare it to **built-in "interpretable" gates** for seed stability. *This is scoped to the papers read; it is not a systematic claim.*

---

## 3. Rules for writing our abstract and introduction

### Storytelling arc
1. **Open with the promise under test, not with generic background.** Use one sentence of context at most (Sentinel-2 offers 13 bands; RS DL increasingly adds band selection, physics priors and consistency losses because they promise efficiency, interpretability and robustness). D1 and D2 show the opening can go straight to the claim or the action.
2. **Make the question explicit, ideally as a question.** Example: "Do these additions help a compact CNN-Transformer?" (D1 title; D3's RQ framing.)
3. **Put the design that makes the answer credible right after the question.** Name the controls: random and fixed band subsets, a matched non-physical auxiliary head, multiple seeds, a geographic split, brightness shifts. Negative results are accepted when the controls are visibly strong (D2, D3).
4. **Report findings in the same order as the components, with one sentence each.** Lead with the robust positive (12 bands beat RGB, especially in low-label regimes) so the reader trusts the setup, then the nulls, then the nuanced results.
5. **Close on the mechanism or lesson, not a slogan.** Example: "Gains come from spectral input itself, not from learned selection or physics-named targets" (D1's closing move). Add one actionable recommendation, such as reporting random-subset and matched-head controls (D2 and D4 give the fixed protocol).

### Framing negative findings as findings
6. **Never write "failed to improve" without saying compared to what.** Write "the learned gate never outperformed fixed band subsets, including random ones." The comparator is the finding.
7. **Attribute each null to a condition or mechanism where the data allow it** (E2, D1): the gate is seed-unstable, so its selected bands are not identifiable; the physics head matches a control, so its benefit is a multi-task regularisation effect, not physics. Do not go beyond what the experiments show; mark anything else as a hypothesis.
8. **Present split results as split results.** "Halves the accuracy loss under brightness shifts **but** does not improve geographic transfer." Both halves belong in the same sentence.
9. **Package the nulls as reusable checks** (D4): random-subset baseline, matched control head, cross-seed stability of explanations. Put these in the contribution list as "evaluation protocol" items.
10. **Use a calm register.** A question-style title is fine; words like "worrying" (D3's title) are optional and risky for an RS venue. Use "we find", "consistently", "in all N settings" only when they are literally true.

### Quantitative claims
11. **Use 3–5 numbers in the abstract**, as the empirical papers do (A1: 4, D1: 4, D3: 3). Use ranges ("1–2 points") and bounds ("up to 6.7 points at 10% labels") as D1 and A4 do. Use counts or ratios for nulls ("halves", "never", "0 of N").
12. **Every abstract number must appear in a results table** with seeds and spread. Do not round in ways that change the claim.
13. **Use "up to" only alongside the typical value** ("1–2 points; up to 6.7 at 10% labels") so it does not read as cherry-picking.

### Introduction mechanics
14. **Length:** 5–8 paragraphs (the A1, B1, D1, E2 range). Skip D2-style subsections unless the venue is long-form.
15. **Paragraph plan:** (1) promise and context → (2) the three popular additions and what each claims, with C1 for physics and B1/B2 for band selection → (3) why existing evaluations cannot tell us whether they help, with the missing controls listed, possibly enumerated as in A3 → (4) our study design → (5) findings preview → contribution list → optional roadmap.
16. **Contribution list:** 3–5 numbered or bulleted items, each starting with a verb (A4, D4, E2). Mix one protocol item with finding items, as D4 does.
17. **Dataset framing:** cite EuroSAT (A1) and reBEN (A3). Use reBEN's geographic split as the reason geographic transfer is a fair test.

---

## 4. Draft skeletons (using only the supplied findings)

Placeholders in `[brackets]` must be filled from our results tables. I have not added any number beyond those in the brief.

### Abstract skeleton A: "question-first" (in the style of D1/D3)

> Spectral band gating, physics-guided auxiliary targets, and radiometric consistency losses are increasingly added to deep models for multispectral Earth observation, with promises of efficiency, interpretability, and robustness. Do they actually help? We test each addition in a compact CNN-Transformer on Sentinel-2 13-band imagery (EuroSAT and BigEarthNet v2), comparing against fixed and random band subsets, a matched non-physical auxiliary head, [N] random seeds, brightness shifts, and a geographic split. Using 12 spectral bands instead of RGB improves accuracy by 1–2 points, and by up to 6.7 points when only 10% of labels are available. In contrast, the learned sparse band gate never outperforms fixed band subsets, including randomly chosen ones, and selects different bands for different seeds. An NDVI/NDMI physics-guided head performs no better than a matched non-physical control head. The radiometric consistency loss halves the accuracy lost under brightness shifts but does not improve geographic transfer, and the Transformer adds nothing over a CNN of equal size. For interpretation, Integrated Gradients band attributions are faithful and stable across seeds, whereas the gate is not. The benefit of multispectral input therefore comes from the bands themselves, not from learned selection or physics-named targets. We recommend random-subset, matched-control, and cross-seed checks as standard practice.

(About 200 words, with 3 numeric claims plus "halves".)

### Abstract skeleton B: "lessons-first" (in the style of E2/B1)

> Sentinel-2 provides 13 spectral bands, yet it remains unclear which modelling choices actually turn this spectral richness into better land-cover classification. We present AgriSpec-XAI, a controlled study of three popular additions to a compact CNN-Transformer: a learned sparse band gate, a physics-guided NDVI/NDMI auxiliary head, and a radiometric consistency loss. We evaluate them on EuroSAT and BigEarthNet v2 against strong controls. We draw four lessons. (i) Spectral input matters: 12 bands beat RGB by 1–2 points, rising to 6.7 points with 10% of labels. (ii) Learned band selection does not: the gate never beats fixed or even random band subsets, and its selected bands change with the seed, so they should not be read as an explanation. Integrated Gradients attributions, by contrast, are faithful and seed-stable. (iii) Physics naming is not physics benefit: the NDVI/NDMI head is indistinguishable from a matched non-physical head. (iv) Robustness is shift-specific: the consistency loss halves the accuracy drop under brightness shifts but does not help geographic transfer. The Transformer component adds nothing over an equally sized CNN. We release [code/protocol] so that future band selection and physics-guided claims can be tested against the same controls.

### Introduction outline (6 paragraphs plus a list, about 900–1,100 words)

**P1 Hook and promise (3–4 sentences).** Sentinel-2's 13 bands are freely available (cite A1-style context). Most deep models still use RGB-like inputs or treat all bands alike. Three additions have become popular to "use the spectrum well": learned band selection (B1, B2), physics- or theory-guided targets (C1), and radiometric consistency objectives. Each promises efficiency, interpretability, or robustness.

**P2 What each addition claims (one sentence per addition, with citations).**
- Band gates: select informative bands and are often read as explanations (B2; B1 compares band strategies).
- Physics-guided heads: inject domain knowledge (NDVI/NDMI) for scientific consistency and generalisation (C1, quoting "scientific consistency as an essential component").
- Consistency losses: invariance to radiometric variation, expected to transfer across regions.

**P3 The gap: why we do not yet know if they help.** Enumerate the missing controls in the style of A3's numbered defects:
(1) learned selectors are rarely compared with random fixed subsets;
(2) physics heads are rarely compared with an equally sized non-physical auxiliary head, so physics is confounded with multi-task regularisation;
(3) gate-based "explanations" are rarely checked across seeds (cite D4 for the sanity-check logic and E1/E2 for RS XAI evaluation);
(4) robustness is often tested on one shift type only.
Mark (1)–(4) as observations from the literature we surveyed, not universal claims. Note the analogy to D2/D3: weak controls inflate apparent progress.

**P4 Our study.** Compact CNN-Transformer; EuroSAT and BigEarthNet v2 (reBEN, cite its geographic split, A3); label-fraction sweep including 10%; fixed, random and learned band subsets; physics vs. matched control head; brightness shifts and geographic transfer; Integrated Gradients vs. gate attributions across [N] seeds; CNN of equal size as an architectural control.

**P5 Findings preview (one sentence per finding, same order as the abstract).** 12 bands > RGB (1–2 points; up to 6.7 at 10% labels) → gate ≤ fixed/random subsets and seed-unstable → physics head = control head → consistency loss halves the brightness-shift drop but does not help geographic transfer → IG faithful and seed-stable, gate not → Transformer = equal-size CNN. End with the one-line lesson: *the gain is in the bands, not in learned selection or physics labels.*

**Contribution list (4 items, verb-first, mixing protocol and findings as in D4/E2):**
1. **We design** a controlled evaluation protocol for multispectral additions: random-subset baselines, matched auxiliary-head controls, multi-seed stability, and two shift types.
2. **We show** that spectral input helps, most in low-label regimes, while learned sparse band gating gives no gain over fixed or random subsets and is not reproducible across seeds.
3. **We show** that a physics-guided NDVI/NDMI head is indistinguishable from a matched non-physical head, and that a radiometric consistency loss improves brightness robustness but not geographic transfer.
4. **We show** that Integrated Gradients band attributions are faithful and seed-stable whereas gate weights are not, and **we recommend** [practice] for reporting band importance.

**P6 (optional) Roadmap.** One sentence.

**Title options in the style of D1/D3/E2 (suggestions):**
- "Do Band Gates and Physics Heads Help? A Controlled Study of Multispectral Deep Learning on Sentinel-2"
- "It's the Bands, Not the Gate: Lessons from a Controlled Sentinel-2 Study"

---

## 5. Verification status
- All 13 URLs above were fetched in this session (2104.01375 through its arXiv abstract page; the others through ar5iv or arXiv HTML).
- Quotes are verbatim excerpts, truncated by the tool's quote limit.
- Marked **[unverified]**: the EuroSAT venue (JSTARS 2019), the SSL4EO-S12 venue (GRSM 2023), the TGDS venue (TKDE 2017), and the Dropout-CAE venue (GRSL 2025). The ECCV 2020 and RecSys 2019 venues for D2 and D3 are from memory and also unverified.
- Gap statements in §2 and §4-P3 are scoped to the papers read here. A wider search is needed before writing "rarely" in the final paper, or soften it to "often not reported".
- AI disclosure: this memo was compiled with AI-assisted search and summarisation.
