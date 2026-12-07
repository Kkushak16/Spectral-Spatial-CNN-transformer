// Builds report/AgriSpec_XAI_Research_Report.docx.
// Run from the project root:  node report/build_report_docx.js
// (needs the "docx" npm package; figures come from report/make_figures.py and results/figures/)
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, AlignmentType,
  HeadingLevel, LevelFormat, BorderStyle, WidthType, ShadingType, PageBreak, Footer, PageNumber,
  TableOfContents,
} = require("docx");

const ROOT = path.resolve(__dirname, "..");
const FONT = "Calibri";
const W = 9026; // A4 text width in DXA with 1-inch margins
const PENDING_FILL = "FFF4CC";
const HEAD_FILL = "DCE6F0";

// ---------- helpers ----------
function runs(text, base = {}) {
  // **bold** and _italic_ markup
  const out = [];
  const re = /(\*\*[^*]+\*\*|_[^_]+_)/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}
const P = (text, opts = {}) => new Paragraph({ children: runs(text), spacing: { after: 120, line: 276 }, alignment: AlignmentType.JUSTIFIED, ...opts });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const B = (text, level = 0) => new Paragraph({ numbering: { reference: "bullets", level }, children: runs(text), spacing: { after: 60, line: 264 } });
const N = (text) => new Paragraph({ numbering: { reference: "numbers", level: 0 }, children: runs(text), spacing: { after: 60, line: 264 } });
function PENDING(text) {
  return new Paragraph({
    children: [new TextRun({ text: "Result pending. ", bold: true, italics: true, color: "7A5B00" }), ...runs(text, { italics: true, color: "5C4400" })],
    shading: { type: ShadingType.CLEAR, color: "auto", fill: PENDING_FILL },
    border: { left: { style: BorderStyle.SINGLE, size: 18, color: "D9A400", space: 6 } },
    spacing: { before: 60, after: 160, line: 264 }, indent: { left: 120, right: 120 },
  });
}
let tableNo = 0, figNo = 0;
function caption(kind, text) {
  const n = kind === "Table" ? ++tableNo : ++figNo;
  return new Paragraph({
    children: [new TextRun({ text: `${kind} ${n}. `, bold: true, size: 20 }), ...runs(text, { size: 20 })],
    spacing: { before: kind === "Table" ? 160 : 60, after: kind === "Table" ? 80 : 200 },
    keepNext: kind === "Table",
  });
}
const border = { style: BorderStyle.SINGLE, size: 4, color: "A0A8B0" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(header, rows, widths, opts = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = W / total;
  const wd = widths.map((w) => Math.floor(w * scale));
  wd[wd.length - 1] += W - wd.reduce((a, b) => a + b, 0);
  const PEND = /^(pending|running|queued|not run|not scheduled)/i;
  const cell = (txt, i, head, rowPending) => {
    const s = String(txt);
    const pending = !head && (PEND.test(s) || (rowPending && s === ""));
    return new TableCell({
      borders, width: { size: wd[i], type: WidthType.DXA },
      shading: head ? { fill: HEAD_FILL, type: ShadingType.CLEAR, color: "auto" }
        : pending ? { fill: PENDING_FILL, type: ShadingType.CLEAR, color: "auto" } : undefined,
      margins: { top: 50, bottom: 50, left: 90, right: 90 },
      children: [new Paragraph({
        children: runs(s, { size: 18, bold: head ? true : undefined, italics: pending ? true : undefined }),
        alignment: i === 0 || opts.leftAll ? AlignmentType.LEFT : AlignmentType.CENTER,
      })],
    });
  };
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: wd,
    rows: [new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, i, true)) }),
      ...rows.map((r) => {
        const rp = r.some((x) => PEND.test(String(x)));
        return new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, rp)) });
      })],
  });
}
function figure(file, wIn, hIn, text) {
  const data = fs.readFileSync(path.join(ROOT, file));
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 },
      children: [new ImageRun({ type: "png", data, transformation: { width: wIn * 96, height: hIn * 96 } })] }),
    caption("Figure", text),
  ];
}
const spacer = () => new Paragraph({ children: [], spacing: { after: 60 } });

// ---------- content ----------
const c = [];

// Title page
c.push(new Paragraph({ spacing: { before: 2200, after: 200 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "AgriSpec-XAI", font: FONT, size: 28, color: "2F6F9F", bold: true })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 },
  children: [new TextRun({ text: "Physics-Guided Sparse Band Selection in a Compact CNN–Transformer for Sentinel-2 Land-Cover Classification", size: 40, bold: true })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 },
  children: [new TextRun({ text: "A multi-seed, leakage-aware study on EuroSAT and BigEarthNet v2.0 (reBEN)", size: 26, italics: true, color: "444444" })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: "Kushak Dohare", size: 26 })] }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1200 }, children: [new TextRun({ text: "Research report · working draft · 7 December 2026", size: 22, color: "555555" })] }));
c.push(new Paragraph({
  shading: { type: ShadingType.CLEAR, color: "auto", fill: PENDING_FILL },
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: "D9A400", space: 6 } },
  indent: { left: 600, right: 600 }, spacing: { after: 120 },
  children: [new TextRun({ text: "How to read this draft. ", bold: true, size: 20 }),
    new TextRun({ text: "Every number in this report was measured by the project code and is the mean ± sample standard deviation over independent training seeds unless marked “1 seed”. Experiments that are still running or not yet scheduled are shown in yellow boxes and yellow table cells marked “pending”; their space is reserved so the results can be filled in without restructuring the document.", size: 20 })],
}));
c.push(new Paragraph({ children: [new PageBreak()] }));

// TOC
c.push(new Paragraph({ children: [new TextRun({ text: "Contents", bold: true, size: 32 })], spacing: { after: 200 } }));
c.push(new TableOfContents("Contents", { hyperlink: true, headingStyleRange: "1-2" }));
c.push(new Paragraph({ children: [new PageBreak()] }));

// Abstract
c.push(H1("Abstract"));
c.push(P("Sentinel-2 records 13 spectral bands, yet most deep-learning work on patch-level land-cover classification either uses only the three visible bands or feeds all bands to a large network. We ask whether a compact CNN–Transformer with a learned, static, sparse band gate can keep accuracy with far fewer bands, whether physics-based supervision (NDVI and NDMI distillation) and a radiometric consistency loss make the selection better or more stable, and whether the selected bands are faithful and reproducible. We evaluate on EuroSAT (27,000 patches, 10 classes) and BigEarthNet v2.0 / reBEN (480,038 patches, 19 multi-label classes, official geographic split) with at least three seeds per configuration."));
c.push(P("Before modelling, we found that the EuroSAT multispectral files store band B8A last rather than in wavelength order, and that 59 % of EuroSAT patches have another patch within 1 km, so a random split leaks spatial information. We therefore report results on a grouped (leakage-safe) split as primary, plus random and geographic splits. With the same compact CNN, 12 bands beat RGB on every split and every seed: +1.29 ± 0.29 accuracy points on the grouped split (5 seeds), +1.85 ± 0.44 on the geographic split, and +6.67 ± 1.03 when only 10 % of the training labels are used. On BigEarthNet, 12 bands raise test macro mAP from 64.79 ± 0.81 to 68.49 ± 1.22. Any 4–6-band input that contains near- or short-wave-infrared bands recovers most of this gain. The learned gate, however, does not beat a hand-picked RGB+NIR input at k = 4 (67.30 ± 1.33 vs 67.23 ± 0.45 macro mAP), and its selected bands change from seed to seed (mean Jaccard overlap 0.13–0.39, below the pre-registered 0.5). The CNN–Transformer matches but does not beat a CNN of the same family on EuroSAT."));
c.push(P("A CNN widened to the same parameter count as the CNN–Transformer is as accurate (98.28 ± 0.19 vs 98.04 ± 0.08 on the EuroSAT grouped split), so attention adds no accuracy at equal size. Neither do squeeze-and-excitation attention, extra width or hand-made index channels on top of the 12-band CNN. On EuroSAT (3 seeds, k = 4), an NDVI/NDMI auxiliary head is no better than a control head of the same size that predicts non-physical band ratios (96.59 ± 0.62 vs 96.84 ± 0.11), and the consistency loss gives the highest gated accuracy (97.08 ± 0.14 vs 96.73 ± 0.42 for the gate alone), a gain within seed noise."));
c.push(P("The consistency loss also halves the accuracy lost under ±10 % gain shifts (−0.55 ± 0.07 vs −1.23 ± 0.49 points at ×1.1). Post-hoc band attributions of the 12-band models are faithful and far more stable than the learned gate: removing bands in Integrated-Gradients order destroys accuracy much faster than random removal (area under the deletion curve 0.16 vs 0.40), and the top-4 attributed bands overlap across seeds with Jaccard 0.56–0.63, above the 0.5 threshold the gate never reached. Blue (B02), red (B04) and SWIR 2 (B12) are consistently the most important bands; the water-vapour band B09 is consistently the least."));
c.push(P("Fixed band subsets of the same size beat or match the gate on EuroSAT: at k = 4, RGB+NIR reaches 97.61 ± 0.12 and random four-band subsets 97.31 ± 0.03, against 96.73 ± 0.42 for the gate, so H2 is rejected there. On BigEarthNet (3 seeds, k = 4) the physics head again equals its control (66.73 ± 0.74 vs 66.49 ± 1.68 macro mAP), and the consistency loss gives the best gated score (67.81 ± 0.67), within seed noise. The consistency loss does not improve accuracy on unseen regions (EuroSAT geographic split: 91.65 ± 0.63 vs 91.72 ± 0.50), and combining it with the physics head adds nothing (97.10 ± 0.10 vs 97.08 ± 0.14). The gate's chosen bands depend mostly on the random seed, not on the auxiliary loss."));
c.push(P("**Keywords:** Sentinel-2, band selection, multispectral classification, CNN–Transformer, physics-guided learning, EuroSAT, BigEarthNet, spatial leakage, explainability."));

// 1 Introduction
c.push(H1("1. Introduction"));
c.push(P("Optical Earth-observation satellites such as Sentinel-2 sample the reflected spectrum in many bands, from the coastal-aerosol band at 443 nm to short-wave infrared at 2,190 nm. Each band responds to different surface properties: red light is absorbed by chlorophyll, near-infrared (NIR) is scattered by leaf structure, and short-wave infrared (SWIR) is absorbed by water and reflects soil minerals. These physical differences are the reason multispectral data should separate land-cover classes better than ordinary colour photographs, and they are especially relevant to agriculture, where crops, pasture and natural grassland can look alike in RGB but differ in vigour and moisture."));
c.push(P("In practice, deep-learning benchmarks on Sentinel-2 patches report very high accuracy with RGB alone. On EuroSAT, a pretrained ResNet-50 reaches 98.57 % with RGB [1], which leaves little headroom for showing the value of extra bands on a random split. At the same time, reading, storing and transmitting all 13 bands has real costs, for example on board a satellite or for large-area mapping. A model that learns which few bands it needs, and then reads only those bands at inference, would reduce these costs, and the bands it chooses could serve as an explanation if they are stable and faithful."));
c.push(P("Learned band selection is not new: concrete and hard-concrete selector layers have been used for hyperspectral band selection [12–16]. What is less studied is whether such a gate, inside a compact network for multispectral _patch_ classification, (i) beats simple fixed subsets of the same size, (ii) can be steered by physical knowledge such as vegetation and moisture indices, (iii) gives the same bands across training seeds, and (iv) holds up under a leakage-aware evaluation. This report studies these questions on two Sentinel-2 datasets under a pre-registered protocol."));
c.push(H2("1.1 Research question and hypotheses"));
c.push(P("**Research question.** Can a sparse, physics-guided, consistency-regularised band selector inside a compact CNN–Transformer keep accuracy with far fewer bands, give faithful band explanations, and generalise across geography, compared with fair baselines?"));
c.push(P("The hypotheses below were fixed before the experiments, each with the result that would reject it (Section 4.8). Null results are reported as findings."));
c.push(table(["ID", "Hypothesis", "Rejected if"], [
  ["H1", "12 bands beat RGB with the same model (EuroSAT, then BigEarthNet).", "12-band mean ≤ RGB mean + 1 seed std"],
  ["H2", "A learned sparse gate at k ≤ 6 beats random, RGB, RGB+NIR, PCA-based and mRMR subsets of the same size.", "Gate not above the best fixed subset by more than 1 seed std at any k ≤ 6"],
  ["H3", "An NDVI/NDMI auxiliary head improves low-k accuracy or agricultural F1 beyond a control auxiliary head.", "Physics ≤ control within seed std"],
  ["H4", "A consistency term improves robustness to radiometric noise and narrows the geographic gap.", "No improvement larger than seed std"],
  ["H5", "Band explanations are faithful (deleting top-ranked bands hurts more than random bands) and stable across seeds.", "Top-m deletion drop ≤ random-m drop; Jaccard < 0.5"],
  ["H6", "k = 4–6 stays within 1.0 accuracy point of 12 bands at lower cost (EuroSAT, margin pre-registered).", "Gap > 1.0 point (mean over seeds)"],
  ["H7", "The Transformer adds value over the CNN alone at equal parameters.", "CNN–Transformer ≤ parameter-matched CNN within seed std"],
], [700, 5200, 3100]));
c.push(caption("Table", "Pre-registered hypotheses and rejection rules."));
c.push(H2("1.2 Contributions"));
c.push(P("The contributions below are stated at the level the evidence currently supports. Items that depend on pending experiments are marked."));
c.push(N("**Data-integrity findings for EuroSAT.** We show empirically that the EuroSAT multispectral GeoTIFFs store the bands as B01–B08, B09, B10, B11, B12, B8A (B8A last), so a loader assuming wavelength order mislabels four bands. We also quantify spatial leakage: 527 overlapping patch pairs and 59 % of patches with a neighbour within 1 km. We release grouped (leakage-safe) and geographic (1° block) splits with nested 10/20/50 % low-data subsets."));
c.push(N("**A model-matched, multi-seed, leakage-aware measurement of the value of extra bands.** The same compact CNN is trained on RGB and on 12 bands, across three EuroSAT splits, four training-set sizes and five seeds, and on the official BigEarthNet v2.0 split with three seeds. The 12-band gain is consistent and grows sharply as labels become scarce."));
c.push(N("**A static sparse band gate with genuine k-channel deployment.** The gate learns one score per band and is exported as a network whose first layer has only k input channels, so unselected bands are never read; the exported model reproduces the gated model to within 3 × 10⁻⁶ in the logits."));
c.push(N("**Tests of physics guidance and consistency with matched controls.** An NDVI/NDMI distillation head is compared with a control head of identical size that predicts non-physical band ratios, and a consistency loss uses physically plausible radiometric views that preserve inter-band ratios. On both datasets (3 seeds) the physics head brings no benefit over the control. The consistency loss gives the best gated accuracy within seed noise, halves the loss under gain shifts on EuroSAT, and does not help on unseen regions."));
c.push(N("**A stability analysis of learned band selection.** Across seeds the gate picks different band sets on both datasets (Jaccard 0.13–0.39). This negative result, together with near-tied gate scores, argues against reading a single learned band set as an explanation."));
c.push(N("**A reproducible pipeline.** Every run stores its configuration, data-split and normalisation hashes, training history and metrics; all tables in this report are regenerated by one script from the stored runs."));
c.push(H2("1.3 Report structure"));
c.push(P("Section 2 reviews related work. Section 3 describes the data and the quality checks. Section 4 gives the method, models, losses and evaluation protocol. Section 5 lists the experiments and their status. Section 6 presents the results, Section 7 discusses them hypothesis by hypothesis, and Section 8 concludes."));

// 2 Literature
c.push(H1("2. Literature survey"));
c.push(H2("2.1 Benchmark datasets"));
c.push(P("**EuroSAT** [1] contains 27,000 labelled, georeferenced Sentinel-2 patches of 64 × 64 pixels (about 640 m) in 10 classes from 34 European countries. The data are top-of-atmosphere values without atmospheric correction, and all bands are resampled to 10 m. The original paper reports 98.57 % accuracy for a pretrained ResNet-50 on RGB with a random 80/20 split, 96.43 % when trained from scratch, and a single-band study in which RGB bands, B05 and B12 are strongest. There is no official split. Yassine et al. [2] trained DenseNet-201 from scratch and reported 96.83 % (RGB), 98.78 % (13 bands) and 99.58 % (13 bands plus 12 indices); these are single runs, some index formulas in that paper are ambiguous, and its per-band statistics are consistent with the band-order shift we identify in Section 3.2."));
c.push(P("**BigEarthNet** began as a Sentinel-2 multi-label archive and was extended to BigEarthNet-MM with 590,326 Sentinel-1/Sentinel-2 pairs and a 19-class nomenclature derived from CORINE Land Cover [5]. **BigEarthNet v2.0 (reBEN)** [6] re-processes the archive into 549,488 pairs of 1.2 km patches with Level-2A (atmospherically corrected) Sentinel-2 data, CLC 2018 labels and a geography-based split with lower spatial correlation than the earlier grid split. Papoutsis et al. [4] benchmarked CNNs, MLPs and Vision Transformers on BigEarthNet and found that compact EfficientNet- and Wide-ResNet-based models with channel attention match much larger models at about a tenth of the parameters."));
c.push(H2("2.2 Spectral band selection"));
c.push(P("Band selection has a long history in hyperspectral imaging, where hundreds of narrow bands are highly redundant. Filter methods rank bands by statistics such as mutual information or minimum-redundancy maximum-relevance (mRMR); principal component analysis (PCA) reduces dimensionality but produces mixtures of bands rather than bands. Embedded methods learn the selection inside the classifier. The concrete autoencoder [12] introduced a differentiable selector layer that picks exactly k inputs using a Gumbel-softmax relaxation with an annealed temperature. It has been adapted to unsupervised hyperspectral band selection (CAE-UBS [13]) and to direct-k selection with dropout ranking [14]. Supervised embedded selection with structured L0 (hard-concrete) and concrete gates was proposed for hyperspectral pixel classification [15], and a 2026 study combined band ranking with hard-concrete gates and spatially disjoint evaluation [16]. The hard-concrete distribution itself comes from L0 regularisation of network weights [17], and straight-through estimators [18] allow hard top-k masks to be trained by gradient descent."));
c.push(P("These works target hyperspectral, per-pixel classification. For 12–13-band multispectral _patch_ classification, learned band selection with a deployable k-channel model, and its stability across seeds, have received much less attention."));
c.push(H2("2.3 Attention over spectral channels"));
c.push(P("Squeeze-and-excitation (SE) [19] re-weights feature channels using global statistics, and efficient variants such as ECA and CBAM are common in remote sensing. Papoutsis et al. [4] used ECA inside EfficientNet on BigEarthNet; GLUSE [10] combines a ResNet with a gated-linear-unit SE block for on-board classification, reaching 94.63 % on EuroSAT with 33× fewer parameters than MobileViT. Li et al. [3] survey spectral and spatial attention and CNN–Transformer hybrids for hyperspectral images. Feature-channel attention differs from band selection: it re-weights learned features, not wavelengths, and it is image-adaptive, so all bands must still be read. We therefore treat image-adaptive input attention only as a baseline (B7)."));
c.push(H2("2.4 Transformers and self-supervised models for multispectral data"));
c.push(P("Vision Transformers [20] treat an image as a sequence of patch tokens. SatMAE [8] pretrains a ViT with masked autoencoding on Sentinel-2 using hand-designed spectral band groups (RGB+NIR, red edge, SWIR) and reaches 98.98 % on EuroSAT with a ViT-Large. SSL4EO-S12 [7] provides a large unlabelled Sentinel-1/2 corpus for MoCo, DINO, MAE and data2vec pretraining and reports up to 99.1 % on EuroSAT after fine-tuning, plus low-label linear-probing results. These models are large; our study instead uses a compact CNN that feeds a small Transformer (two layers, four heads, width 128) with region tokens, and asks whether the Transformer adds anything at equal parameters (H7). Efficient CNN backbones such as MobileNetV3 [11] and EfficientNet [21] are included as external baselines on BigEarthNet."));
c.push(H2("2.5 Low-label learning"));
c.push(P("MSMatch [9] applies FixMatch-style semi-supervised learning to EuroSAT and reaches 95.86 % (multispectral) with five labels per class. Self-supervised pretraining [7] is another route to label efficiency. Our low-data arm is simpler and model-matched: it trains the same CNN on 10, 20, 50 and 100 % of the training set, with RGB or 12 bands, to measure how the value of spectral information changes with label scarcity."));
c.push(H2("2.6 Physics-guided learning with spectral indices"));
c.push(P("Normalised-difference indices encode physical knowledge in a single number: NDVI = (B08 − B04)/(B08 + B04) measures green-vegetation vigour, and NDMI = (B08 − B11)/(B08 + B11) measures canopy water content. Indices are often added as extra input channels [2]. Using them instead as auxiliary regression targets, computed from all bands at training time only, could steer a sparse gate towards physically meaningful bands. A risk is circularity: a head that predicts NDVI and NDMI may simply pull the gate to B04, B08 and B11 by construction. A control head that predicts non-physical band ratios with the same capacity is needed to separate a physics effect from a generic auxiliary-loss effect. We did not find prior work that tests index distillation with such a control for band selection."));
c.push(H2("2.7 Consistency regularisation and robustness"));
c.push(P("Consistency losses encourage a model to give the same prediction for two augmented views of an input and are central to semi-supervised methods such as FixMatch. For multispectral data, ordinary colour jitter or independent per-band noise breaks inter-band ratios and therefore the spectral meaning of the input. We use views that change illumination and add spatially correlated noise shared across bands, keeping band ratios almost unchanged (Section 4.6)."));
c.push(H2("2.8 Spatial leakage and geographic evaluation"));
c.push(P("Remote-sensing samples close in space are correlated, so random train/test splits can overestimate accuracy; Meyer and Pebesma [22] discuss this for spatial prediction models. reBEN [6] moved to a geographic split for this reason. EuroSAT is usually evaluated with a random split. We quantify the leakage in EuroSAT and provide grouped and geographic splits (Section 3.3)."));
c.push(H2("2.9 Explainability"));
c.push(P("Integrated Gradients [23] and SHAP [24] attribute a prediction to input features; for multispectral input they can be aggregated per band. Attributions can be unfaithful, so they should be checked with deletion tests: removing the bands ranked most important should hurt more than removing random bands. Gate scores of a learned selector are a second, built-in explanation, which is only useful if it is stable across seeds."));
c.push(H2("2.10 Research gap"));
c.push(table(["Component", "Exists already?", "Where", "What this study adds"], [
  ["Learned static band gate (concrete / hard-concrete / L0)", "Yes", "[12–16], hyperspectral", "Applied to 12-band Sentinel-2 patch classification with genuine k-channel deployment and a stability analysis"],
  ["Band grouping / spectral tokens", "Yes", "SatMAE [8]", "Learned rather than hand-designed subsets"],
  ["Feature-channel attention on Sentinel-2", "Yes", "[4], GLUSE [10]", "Contrast with input-band selection, which maps to wavelengths"],
  ["Index-based auxiliary loss with a control head", "Not found", "—", "Candidate contribution (H3)"],
  ["Consistency under physically plausible radiometric views with band selection", "Not found", "—", "Candidate contribution (H4)"],
  ["Deletion-test faithfulness and cross-seed stability of selected bands", "Partly", "General XAI literature", "Systematic test on EuroSAT and BigEarthNet (H5)"],
  ["Leakage-aware EuroSAT evaluation", "Not standard", "—", "Measured leakage; grouped and geographic splits"],
], [2600, 1100, 1700, 3600], { leftAll: true }));
c.push(caption("Table", "Novelty map. The gate alone is not new; the contribution is the combination and its validation. A systematic database search is still to be done before the final write-up."));

// 3 Data
c.push(H1("3. Data"));
c.push(H2("3.1 Sentinel-2 bands"));
c.push(table(["Band", "Wavelength (nm)", "Region", "Native resolution", "Used"], [
  ["B01", "443", "Coastal aerosol", "60 m", "yes"], ["B02", "490", "Blue", "10 m", "yes"], ["B03", "560", "Green", "10 m", "yes"],
  ["B04", "665", "Red", "10 m", "yes"], ["B05", "705", "Red edge 1", "20 m", "yes"], ["B06", "740", "Red edge 2", "20 m", "yes"],
  ["B07", "783", "Red edge 3", "20 m", "yes"], ["B08", "842", "NIR", "10 m", "yes"], ["B8A", "865", "Narrow NIR", "20 m", "yes"],
  ["B09", "945", "Water vapour", "60 m", "yes"], ["B10", "1375", "SWIR cirrus", "60 m", "no (absent in reBEN)"],
  ["B11", "1610", "SWIR 1", "20 m", "yes"], ["B12", "2190", "SWIR 2", "20 m", "yes"],
], [900, 1500, 2200, 1700, 2000]));
c.push(caption("Table", "Sentinel-2 bands. Both datasets share the 12 bands used here; B10 is dropped. In EuroSAT all bands are resampled to 10 m, so 20 m and 60 m bands add spectral but not spatial detail."));
c.push(H2("3.2 EuroSAT: band order and quality checks"));
c.push(P("All 27,000 GeoTIFFs were read once into a uint16 cache of shape (27,000, 13, 64, 64). The files carry no band descriptions. Pixel correlations showed that file channel 12, not channel 8, behaves like narrow NIR (correlation with B08: 0.979 vs 0.736); channel 9 averages 12 digital numbers in every class (cirrus band B10 over clear scenes); and channel 8 is dark everywhere (945 nm water-vapour absorption). The file order is therefore **B01–B08, B09, B10, B11, B12, B8A**. A loader that assumes wavelength order would silently swap four bands. The model uses the canonical 12-band order B01–B08, B8A, B09, B11, B12, which matches BigEarthNet."));
c.push(P("Other checks: no exact duplicates; 7 patches contain zero-valued pixels (none above 1 % of the patch); no saturation; 10 UTM zones with recoverable coordinates (latitude 28–65°, longitude −21 to 34°). A random forest on per-band mean and standard deviation only, with no spatial information, reaches 88.2 ± 0.2 % with 12 bands against 74.7 % with RGB, which already shows that the extra bands carry class information. Fisher ratios rank B8A, B06, B08, B07 and B11 highest across the 10 classes, but for the three agricultural classes (AnnualCrop, PermanentCrop, Pasture) red (B04) and SWIR 2 (B12) separate best."));
c.push(...figure("results/figures/phase3_class_spectra.png", 6.0, 3.2, "Class-mean spectra of EuroSAT in the verified band order (training split)."));
c.push(H2("3.3 Spatial leakage and splits"));
c.push(P("Patch footprints were compared using their coordinates. 527 pairs of patches overlap (111 of them with different labels), 20,619 pairs lie within 1 km of each other, and 15,926 patches (59 %) belong to one of 3,742 neighbour groups, the largest with 145 patches. A random split places 2,271 such groups across training and test sets."));
c.push(P("We built three stratified 70/10/20 splits with one fixed split seed: **random** (for comparison with the literature), **grouped** (every neighbour group kept within one part; the primary split) and **geographic** (1° latitude–longitude blocks held out). Nested 10, 20 and 50 % subsets of the grouped training set (1,890, 3,780 and 9,450 patches) form the low-data arm. Normalisation statistics and index-target constants are fitted on each split's training part only. The test set has 5,400 patches in every split."));
c.push(...figure("results/figures/phase4_geography.png", 5.6, 3.4, "Geographic distribution of EuroSAT patches, used to build the geographic split."));
c.push(H2("3.4 BigEarthNet v2.0 (reBEN)"));
c.push(P("We use the official reBEN split: 237,871 training, 122,342 validation and 119,825 test patches with 19 multi-label classes. Patches are 120 × 120 pixels at 10 m. The 12 Sentinel-2 L2A bands were read from the official archive, resampled to 10 m and packed into compressed shards (51 GB) with a project script, then trained on Kaggle (NVIDIA Tesla T4). Normalisation statistics are computed from training shards only."));
c.push(H2("3.5 Agricultural labels"));
c.push(P("For EuroSAT, the agricultural class is AnnualCrop + PermanentCrop (20.4 % of patches); a variant adds Pasture (27.8 %), because pasture may be grazing land or semi-natural grassland. We report agricultural F1 for the first definition."));
c.push(PENDING("The BigEarthNet agricultural mapping (Arable land, Permanent crops, Pastures, Complex cultivation patterns, Land principally occupied by agriculture with natural vegetation, Agro-forestry) and the rule for mixed-label patches are drafted but not yet evaluated."));

// 4 Methodology
c.push(H1("4. Methodology"));
c.push(H2("4.1 Overview"));
c.push(P("A Sentinel-2 patch with C = 12 bands passes through an optional static band gate that keeps k bands. A compact residual CNN extracts features; the stride-8 feature map is projected into region tokens that a small Transformer encoder processes. The pooled tokens and the CNN's global feature are fused, and a classification head predicts the classes. During training only, an auxiliary head may predict physical index statistics, and a consistency loss may compare two radiometric views of the same patch. At inference, the gate is removed and replaced by a network whose first layer reads only the k selected bands."));
c.push(...figure("assets/eurosat-spectral-composites.png", 6.2, 2.6, "EuroSAT examples as RGB and false-colour composites, illustrating information outside the visible bands."));
c.push(H2("4.2 Static sparse band gate"));
c.push(P("The gate holds one learnable score s_c per band c, shared by all images (static selection). We implemented two variants:"));
c.push(B("**Straight-through top-k (topk_st).** The forward pass applies an exact k-hot mask to the k highest-scoring bands; the backward pass uses the gradient of a softmax over the scores with a temperature, so all scores receive gradients."));
c.push(B("**Hard-concrete (L0).** Each band has a stochastic gate drawn from a stretched, clipped concrete distribution [17]; an expected-L0 penalty controls sparsity, and evaluation uses an exact k-hot mask from the scores."));
c.push(P("All reported gate runs use the straight-through top-k gate, chosen for its exact k. Two details proved important. First, gate scores are excluded from weight decay, which otherwise pulls all scores together. Second, the selection is frozen after 70 % of the epochs and the network then fine-tunes on the fixed k bands; the reported checkpoint is the best validation epoch _after_ the freeze, so the evaluated model always has its final bands. Selection is static by design: an image-adaptive selector would need all bands to decide which bands to read, which defeats band reduction at inference."));
c.push(P("**Genuine k-channel export.** After training, the first convolution is rebuilt with only the k selected input channels (copying their weights), the gate is removed, and the exported model is evaluated. In every EuroSAT and BigEarthNet run the exported model reproduces the gated model to within 3 × 10⁻⁶ in the logits, so the reported scores are those of a model that never reads the unselected bands."));
c.push(H2("4.3 Encoder: compact residual CNN"));
c.push(P("The encoder (SmallResNet) has a stride-2 convolutional stem followed by four residual stages with widths 32, 64, 128 and 256 channels at strides 2, 4, 8 and 16, one block per stage. It has 1.23 M parameters and costs 64–67 MFLOPs per 64 × 64 patch. Variants add squeeze-and-excitation inside the residual blocks (B6) or a soft, image-adaptive SE gate over the input bands (B7). A widened version with stages of 36, 72, 146 and 292 channels (1.60 M parameters) matches the CNN–Transformer's size for the H7 test."));
c.push(H2("4.4 CNN–Transformer"));
c.push(P("The stride-8 feature map (8 × 8 positions for a 64 × 64 EuroSAT patch, 15 × 15 for a 120 × 120 BigEarthNet patch) is projected by a 1 × 1 convolution to 128 dimensions, giving 64 or 225 region tokens. Learned two-dimensional positional embeddings are added, and a pre-norm Transformer encoder with 2 layers and 4 heads processes the tokens. The mean of the output tokens is fused with the CNN's global-average-pooled final feature through a learned sigmoid gate (fusion = g · tokens + (1 − g) · CNN). The model has 1.59 M parameters (1.61 M for BigEarthNet) and 76.5 MFLOPs on EuroSAT. Reading the stride-8 stage instead of the final stride-16 stage gives enough tokens for attention to matter while keeping cost low on CPU."));
c.push(H2("4.5 Auxiliary heads: physics and control"));
c.push(P("The physics head is a two-layer MLP (128 → 64 → 4) on the fused embedding that predicts the per-patch mean and standard deviation of NDVI and NDMI. Targets are computed from the raw full-band data on valid pixels, z-scored with training-split constants, and regressed with a Smooth-L1 loss. Because targets use all bands, the head can only be trained, not used at inference; its purpose is to steer the shared features and, through them, the gate."));
c.push(P("The control head has exactly the same architecture and loss weight but predicts the mean and standard deviation of two normalised differences of band pairs with no established physical meaning and no overlap with the NDVI/NDMI bands: (B02 − B09)/(B02 + B09) and (B05 − B01)/(B05 + B01). The pairs were fixed once in the plan, not tuned. If the physics head helps only as much as the control head, any gain is a generic multi-task effect rather than physics guidance."));
c.push(H2("4.6 Consistency regularisation"));
c.push(P("For the consistency variant, each training patch is turned into two views that share geometry but differ radiometrically: a per-patch gain drawn from N(1, 0.03) and shared by all bands, a small per-band calibration factor drawn from N(1, 0.01), and a spatially smooth noise field shared by all bands with σ equal to 1 % of each band's patch mean. These views mimic illumination and atmospheric changes while keeping inter-band ratios, and hence indices, almost unchanged. The loss adds a symmetric KL divergence between the two predictions (weight 1.0) and the classification loss on the second view."));
c.push(H2("4.7 Training objective and protocol"));
c.push(P("The full objective is L = L_task + λ_sparse·L_sparse + λ_index·L_index + λ_cons·L_consistency, where L_task is cross-entropy (EuroSAT) or binary cross-entropy (BigEarthNet). Terms are added one at a time, each with its own ablation; weights are chosen on validation data only. Current runs use λ_index = 0.1 and λ_cons = 1.0, the same on both datasets."));
c.push(table(["Setting", "EuroSAT", "BigEarthNet"], [
  ["Hardware", "CPU (Intel i7-13620H, 16 threads)", "NVIDIA Tesla T4 (Kaggle), mixed precision"],
  ["Optimiser", "AdamW, lr 1e-3, weight decay 1e-4", "AdamW, lr 1e-3, weight decay 1e-4"],
  ["Schedule", "One-cycle, 30 epochs, no early stopping", "20 epochs"],
  ["Batch size", "128", "256"],
  ["Augmentation", "Flips and 90° rotations applied to all bands together", "Flips and 90° rotations"],
  ["Input size", "Native 64 × 64", "Native 120 × 120"],
  ["Checkpoint", "Best validation accuracy (after gate freeze for gated models)", "Best validation macro mAP (after gate freeze)"],
  ["Seeds", "5 (grouped split, main models); 3 otherwise", "3"],
  ["Test set", "Evaluated once per final model", "Evaluated once per final model"],
], [1800, 3600, 3600], { leftAll: true }));
c.push(caption("Table", "Training protocol. The same protocol is used for every model on a dataset; nothing is tuned per model. Early stopping was disabled after it stopped one model at epoch 14 while the others ran 30 epochs (decision D-020)."));
c.push(H2("4.8 Evaluation and statistics"));
c.push(B("**EuroSAT:** test accuracy, macro-F1, agricultural F1 (AnnualCrop + PermanentCrop vs rest), per-class recall, parameters, FLOPs (fvcore) and CPU latency."));
c.push(B("**BigEarthNet:** macro and micro mean average precision (mAP), macro and micro F1 at threshold 0.5, per-class AP, and per-country macro mAP."));
c.push(B("**Uncertainty:** mean ± sample standard deviation over seeds; paired per-seed differences against RGB and against 12 bands; scene-level bootstrap (1,000 resamples of the 100 BigEarthNet test scenes) for test-sample uncertainty."));
c.push(B("**Band stability:** mean pairwise Jaccard overlap of the selected band sets across seeds (pre-registered threshold 0.5)."));
c.push(B("**Faithfulness (pending):** deleting the top-m attributed bands vs m random bands (≥ 20 draws) vs the bottom-m bands, both at test time and with retraining."));
c.push(P("A difference is called supported when it exceeds one seed standard deviation and holds in most seeds; with three seeds, non-overlapping seed ranges are a useful signal but not a formal test."));

// 5 Models and experiments
c.push(H1("5. Models and experiments"));
c.push(P("Table 6 lists the experiment ladder. The B-series are baselines; the S-series build the proposed model in stages so that each component has its own ablation."));
c.push(table(["ID", "Input", "Model", "Purpose", "Status"], [
  ["B0", "Per-band mean/std", "Random forest", "Spectral-only floor", "Done (3 seeds)"],
  ["B1", "RGB", "ResNet-50, ImageNet-pretrained", "Reproduce the published result", "Pending (GPU)"],
  ["B2", "RGB", "Compact CNN, from scratch", "RGB reference", "Done"],
  ["B3", "12 bands", "Same compact CNN", "Value of bands (H1)", "Done"],
  ["B3w", "12 bands", "Compact CNN widened to 1.60 M", "Parameter-matched control (H7)", "Done"],
  ["B4", "12 bands", "B3 with first conv from pretrained RGB weights", "Fair pretrained baseline", "Pending (GPU)"],
  ["B5", "12 bands + 5 indices", "Same compact CNN", "Strong spectral baseline", "Done"],
  ["B6", "12 bands", "B3 + SE on feature channels", "Cheap attention", "Done"],
  ["B7", "12 bands", "B3 + soft SE on input bands", "Image-adaptive band weighting", "Done"],
  ["B8", "12 bands", "CNN–Transformer, no selection", "Token-model control", "Done"],
  ["S1–S4", "k bands", "Random, RGB/RGB+NIR, mRMR, PCA-ranked subsets", "Fixed-subset baselines (H2)", "Done on EuroSAT (k = 4, 6); BigEarthNet running"],
  ["S5", "k of 12", "B8 + learned gate", "Learned selection alone", "Done (k = 3, 4, 6)"],
  ["S6", "k of 12", "S5 + physics head", "Physics guidance (H3)", "Done (k = 4, both datasets)"],
  ["S6c", "k of 12", "S5 + control head", "Control for H3", "Done (k = 4, both datasets)"],
  ["S7", "k of 12", "S5 + consistency", "Robustness (H4)", "Done (k = 4, both datasets)"],
  ["S8", "k of 12", "S5 + physics + consistency", "Full model (H6)", "Done (EuroSAT, k = 4)"],
], [700, 1400, 2700, 2300, 1900], { leftAll: true }));
c.push(caption("Table", "Experiment ladder and status on 7 December 2026."));
c.push(P("On BigEarthNet the same CNN–Transformer is used for every input so that only the bands change; external backbones (EfficientNet-B0, MobileNetV3-Small, ResNet-50) are running as additional baselines."));

// 6 Results
c.push(H1("6. Results"));
c.push(H2("6.1 EuroSAT: value of the extra bands (H1)"));
c.push(table(["Model", "Bands", "Seeds", "Test accuracy", "Macro-F1", "Agri F1", "Params", "MFLOPs"], [
  ["B0 Random forest (mean/std)", "12", "3", "88.2 ± 0.2", "87.8", "—", "—", "—"],
  ["B0 Random forest (mean/std)", "RGB", "3", "74.7", "73.7", "—", "—", "—"],
  ["B2 Compact CNN", "RGB", "5", "96.95 ± 0.19", "96.86 ± 0.19", "96.18 ± 0.36", "1.23 M", "64.2"],
  ["B3 Compact CNN", "12", "5", "**98.24 ± 0.18**", "**98.18 ± 0.17**", "**98.29 ± 0.22**", "1.23 M", "66.8"],
  ["B8 CNN–Transformer", "12", "5", "98.04 ± 0.08", "97.97 ± 0.09", "97.86 ± 0.17", "1.59 M", "76.5"],
], [2700, 700, 700, 1300, 1300, 1300, 800, 800]));
c.push(caption("Table", "EuroSAT, grouped split, full training set (5,400 test patches; values in %)."));
c.push(P("With the same CNN, 12 bands beat RGB by **+1.29 ± 0.29** points in all five seeds, and the seed ranges do not overlap (96.65–97.13 vs 97.94–98.44). The pre-registered rejection rule is clearly not met, so **H1 is supported on EuroSAT**. Agricultural F1 rises from 96.2 to 98.3 %. For context, the from-scratch ResNet-50 in the original paper reached about 96.4 % on RGB with a random split [1]; our 1.23 M-parameter RGB CNN reaches 97.0 % on the stricter grouped split."));
c.push(...figure("report/figures/fig_splits.png", 6.0, 3.2, "Test accuracy on the random, grouped and geographic EuroSAT splits (mean ± std; 3 seeds for random and geographic, 5 for grouped)."));
c.push(table(["Split", "RGB CNN (B2)", "12-band CNN (B3)", "CNN–Transformer (B8)", "12 bands − RGB (paired)"], [
  ["Random (3 seeds)", "97.54 ± 0.07", "98.56 ± 0.08", "98.72 ± 0.08", "+1.02 ± 0.12 (3/3)"],
  ["Grouped (5 seeds)", "96.95 ± 0.19", "98.24 ± 0.18", "98.04 ± 0.08", "+1.29 ± 0.29 (5/5)"],
  ["Geographic (3 seeds)", "92.57 ± 0.10", "94.42 ± 0.52", "93.79 ± 1.07", "+1.85 ± 0.44 (3/3)"],
], [2100, 1600, 1700, 1800, 1800]));
c.push(caption("Table", "Effect of the split on EuroSAT test accuracy (%)."));
c.push(P("The random split is optimistic by 0.3–0.7 points relative to the grouped split, consistent with the measured leakage. The geographic split is much harder: every model loses 4–5 points, which is the honest estimate of performance in unseen regions. The 12-band advantage is largest on the geographic split (+1.85), so the extra bands help generalisation to new regions rather than only fitting the training regions."));
c.push(H3("Low-data arm"));
c.push(table(["Training data", "Training patches", "RGB CNN (B2)", "12-band CNN (B3)", "Gain"], [
  ["10 %", "1,890", "86.94 ± 0.67", "93.61 ± 0.36", "+6.67 ± 1.03 (3/3)"],
  ["20 %", "3,780", "91.54 ± 0.82", "96.25 ± 0.02", "+4.70 ± 0.84 (3/3)"],
  ["50 %", "9,450", "95.50 ± 0.45", "97.67 ± 0.18", "+2.17 ± 0.45 (3/3)"],
  ["100 %", "18,900", "96.95 ± 0.19", "98.24 ± 0.18", "+1.29 ± 0.29 (5/5)"],
], [1500, 1600, 1900, 1900, 2100]));
c.push(caption("Table", "Low-data arm, grouped split, test accuracy (%), 3 seeds (5 at 100 %)."));
c.push(...figure("report/figures/fig_lowdata.png", 6.0, 3.4, "The 12-band advantage over RGB grows as training labels become scarce."));
c.push(P("The gain from the extra bands grows steadily as labels become scarce, from +1.3 points with the full training set to +6.7 points with 10 %. With 20 % of the data, the 12-band CNN (96.25 %) is only 0.7 points below the RGB CNN trained on all the data. This is the strongest result of the study so far: spectral information substitutes for labelled data."));
c.push(H2("6.2 EuroSAT: architecture comparisons (H7)"));
c.push(P("On the grouped split, the CNN–Transformer (98.04 ± 0.08) is 0.20 ± 0.22 points _below_ the 12-band CNN (98.24 ± 0.18), higher in only 1 of 5 seeds, with 29 % more parameters and 15 % more FLOPs. It is more stable across seeds (std 0.08 vs 0.18). On the random split it is 0.16 points above in all 3 seeds, and on the geographic split 0.63 points below with large variance. There is no evidence so far that the Transformer adds accuracy."));
c.push(table(["Model", "Params", "Test accuracy", "Macro-F1", "Agri F1"], [
  ["B3 Compact CNN, 12 bands", "1.23 M", "98.24 ± 0.18", "98.18 ± 0.17", "98.29 ± 0.22"],
  ["B8 CNN–Transformer, 12 bands", "1.59 M", "98.04 ± 0.08", "97.97 ± 0.09", "97.86 ± 0.17"],
  ["B3w Compact CNN, widened (parameter-matched to B8)", "1.60 M", "98.28 ± 0.19", "98.24 ± 0.18", "98.04 ± 0.36"],
  ["B6 CNN + SE on features", "1.28 M", "98.04 ± 0.19", "97.97 ± 0.20", "97.84 ± 0.18"],
  ["B7 CNN + soft SE on input bands", "1.23 M", "98.17 ± 0.14", "98.11 ± 0.16", "98.15 ± 0.09"],
  ["B5 CNN, 12 bands + 5 index channels", "1.23 M", "98.14 ± 0.20", "98.08 ± 0.20", "97.98 ± 0.09"],
  ["B4 CNN, first conv from pretrained RGB weights", "—", "not scheduled", "", ""],
  ["B1 ResNet-50 pretrained, RGB, 224 px", "23.5 M", "not scheduled", "", ""],
], [3600, 1000, 1500, 1500, 1400]));
c.push(caption("Table", "EuroSAT architecture baselines, grouped split, 3 seeds each (B3 and B8: 5 seeds; values in %)."));
c.push(P("**H7 is rejected.** The formal test compares the CNN–Transformer with a CNN widened to the same parameter count (B3w, 1.60 M). B3w scores 98.28 ± 0.19, 0.24 points _above_ B8, so the attention stage adds no accuracy at equal size. None of the other additions to the 12-band CNN helps either: squeeze-and-excitation on the feature channels (B6, −0.20), a soft re-weighting of the input bands (B7, −0.07), extra width (B3w, +0.04) and five hand-made index channels (B5, −0.10) all stay within one seed standard deviation of the plain 12-band CNN. The plain CNN already extracts what these additions are meant to supply; in particular it does not need NDVI-type indices to be given explicitly."));
c.push(PENDING("B1 (pretrained ResNet-50, RGB, 224 px) and B4 (12-band CNN with first convolution from pretrained RGB weights) need a GPU on EuroSAT and are not yet scheduled; the BigEarthNet ResNet-50 baseline is queued on Kaggle (Section 6.9)."));

c.push(H2("6.3 EuroSAT: learned band gate (H2, H6)"));
c.push(table(["Configuration", "Bands read", "Seeds", "Test accuracy", "Macro-F1", "Agri F1", "MFLOPs", "Jaccard"], [
  ["RGB CNN (B2)", "3", "5", "96.95 ± 0.19", "96.86 ± 0.19", "96.18 ± 0.36", "64.2", "—"],
  ["S5 gate, k = 3", "3", "3", "96.72 ± 0.10", "96.62 ± 0.11", "96.00 ± 0.21", "73.9", "0.13"],
  ["S5 gate, k = 4", "4", "3", "96.73 ± 0.42", "96.61 ± 0.44", "96.11 ± 0.93", "74.2", "0.16"],
  ["S5 gate, k = 6", "6", "3", "97.52 ± 0.22", "97.44 ± 0.23", "97.21 ± 0.27", "74.8", "0.34"],
  ["B8 CNN–Transformer, 12 bands", "12", "5", "98.04 ± 0.08", "97.97 ± 0.09", "97.86 ± 0.17", "76.5", "—"],
  ["S5 gate, k = 8", "8", "3", "not scheduled", "", "", "", ""],
], [2400, 700, 600, 1300, 1300, 1300, 700, 700]));
c.push(caption("Table", "EuroSAT gate results, grouped split (values in %). The gate uses the CNN–Transformer backbone, so B8 is its 12-band reference."));
c.push(table(["Input (CNN–Transformer)", "k", "Bands", "Seeds", "Test accuracy", "Macro-F1", "Agri F1"], [
  ["S5 learned gate", "4", "different per seed", "3", "96.73 ± 0.42", "96.61 ± 0.44", "96.11 ± 0.93"],
  ["RGB+NIR", "4", "B02, B03, B04, B08", "3", "**97.61 ± 0.12**", "**97.52 ± 0.11**", "**97.21 ± 0.36**"],
  ["mRMR top-4", "4", "B02, B08, B8A, B12", "3", "96.82 ± 0.08", "96.73 ± 0.08", "95.95 ± 0.13"],
  ["PCA-ranked top-4", "4", "B06, B07, B08, B8A", "3", "96.85 ± 0.05", "96.74 ± 0.06", "96.51 ± 0.26"],
  ["Random 4 bands", "4", "new draw per seed", "3", "97.31 ± 0.03", "97.22 ± 0.04", "97.05 ± 0.35"],
  ["S5 learned gate", "6", "different per seed", "3", "97.52 ± 0.22", "97.44 ± 0.23", "97.21 ± 0.27"],
  ["mRMR top-6", "6", "B01, B02, B04, B08, B8A, B12", "3", "97.62 ± 0.12", "97.54 ± 0.13", "96.90 ± 0.19"],
  ["PCA-ranked top-6", "6", "B02, B06, B07, B08, B8A, B11", "3", "97.64 ± 0.18", "97.56 ± 0.20", "**97.60 ± 0.28**"],
  ["Random 6 bands", "6", "new draw per seed", "3", "**97.67 ± 0.36**", "**97.57 ± 0.39**", "97.42 ± 0.34"],
], [2000, 400, 2400, 600, 1300, 1200, 1100]));
c.push(caption("Table", "H2 on EuroSAT: learned gate vs fixed band subsets of the same size, same backbone and training protocol, grouped split (values in %). Random draws: B02,B07,B08,B8A / B03,B05,B08,B09 / B02,B04,B06,B08 at k = 4 and B01,B02,B04,B06,B07,B09 / B02,B03,B04,B07,B08,B09 / B02,B03,B04,B05,B06,B09 at k = 6."));
c.push(P("**H2 is rejected on EuroSAT.** The gate never beats the best fixed subset of the same size. At k = 4 it is 0.88 points below RGB+NIR and 0.58 points below random four-band subsets, and below them in every seed; mRMR and PCA ranking are no better than the gate. At k = 6 all four inputs lie within 0.15 points of each other (97.52–97.67), so the gate only ties with fixed subsets, including random ones. A fixed subset trained from the start also has a lower seed spread than the gate (0.03–0.12 vs 0.42 at k = 4)."));
c.push(P("At k = 3 and k = 4, the gated CNN–Transformer is about 0.2 points _below_ the RGB CNN and 1.3 points below its own 12-band version. At k = 6 it recovers part of the gap (97.52 ± 0.22, 0.52 points below B8 and 0.64 above RGB in all 3 seeds). Against the pre-registered H6 margin of 1.0 point, k = 6 is within the margin and k = 4 is not. The full model S8 (gate + physics head + consistency, k = 4) reaches 97.10 ± 0.10, 0.94 points below B8, so it meets the margin only narrowly; it is 1.14 points below the 12-band CNN (Section 6.4)."));
c.push(P("Band reduction saves bands read, not computation: FLOPs fall only from 76.5 to 74–75 M because only the first convolution shrinks. The practical saving is in data volume (3–6 of 12 bands to read, store or downlink), not in arithmetic."));

c.push(H2("6.4 EuroSAT: physics head, control head and consistency (H3, H4)"));
c.push(table(["Configuration (k = 4)", "Seeds", "Test accuracy", "Macro-F1", "Agri F1", "Selected bands per seed", "Jaccard"], [
  ["S5 gate only", "3", "96.73 ± 0.42", "96.61 ± 0.44", "96.11 ± 0.93", "B02,B08,B8A,B12 / B04,B07,B09,B11 / B03,B04,B08,B12", "0.16"],
  ["S6 gate + physics head", "3", "96.59 ± 0.62", "96.46 ± 0.64", "95.62 ± 1.15", "B02,B07,B8A,B12 / B04,B07,B09,B11 / B03,B04,B05,B8A", "0.14"],
  ["S6c gate + control head", "3", "96.84 ± 0.11", "96.74 ± 0.11", "96.23 ± 0.23", "B02,B8A,B09,B12 / B04,B07,B11,B12 / B03,B04,B8A,B12", "0.27"],
  ["S7 gate + consistency", "3", "97.08 ± 0.14", "96.98 ± 0.11", "96.51 ± 0.39", "B02,B8A,B09,B12 / B01,B04,B07,B12 / B03,B04,B8A,B12", "0.27"],
  ["S8 gate + physics + consistency", "3", "97.10 ± 0.10", "97.00 ± 0.09", "96.46 ± 0.07", "B02,B08,B09,B12 / B04,B07,B11,B12 / B03,B04,B08,B12", "0.27"],
], [2300, 600, 1200, 1100, 1000, 2400, 700]));
c.push(caption("Table", "EuroSAT, grouped split. The H3 comparison is S6 vs S6c; H4 is S7 vs S5 on corrupted test sets and on the geographic split."));
c.push(P("**H3 is not supported on EuroSAT.** The physics head (96.59 ± 0.62) scores 0.25 points _below_ the control head of the same size (96.84 ± 0.11), and its agricultural F1 is also lower (95.62 vs 96.23). Predicting NDVI and NDMI statistics therefore gives the encoder nothing that predicting arbitrary band ratios does not. Neither head changes the selection much: the bands still differ from seed to seed (Jaccard 0.14 and 0.27)."));
c.push(P("**H4 is open, with a weak positive sign.** The consistency loss gives the best gated result (97.08 ± 0.14), 0.35 points above the gate alone, higher in 2 of 3 seeds and with a third of the variance. The gain is smaller than the gate's seed standard deviation (0.42), so by the pre-registered rule it is not yet an improvement. S6c and S7 pick B12 in every seed and B04 in two of three."));
c.push(table(["Model", "Seeds", "Clean", "Gain × 0.9", "Gain × 1.1", "Noise 3 %"], [
  ["B2 CNN, RGB", "5", "96.95 ± 0.19", "−2.16 ± 0.49", "−1.30 ± 0.39", "**−17.93 ± 1.39**"],
  ["B3 CNN, 12 bands", "5", "98.24 ± 0.18", "−1.30 ± 0.22", "−1.41 ± 0.26", "−0.05 ± 0.10"],
  ["B8 CNN–Transformer, 12 bands", "5", "98.04 ± 0.08", "−1.06 ± 0.15", "−1.09 ± 0.19", "−0.09 ± 0.09"],
  ["S5 gate, k = 4", "3", "96.73 ± 0.42", "−1.75 ± 1.29", "−1.23 ± 0.49", "−0.44 ± 0.76"],
  ["S6 gate + physics head", "3", "96.59 ± 0.62", "−1.64 ± 1.40", "−1.52 ± 0.90", "−0.19 ± 0.33"],
  ["S6c gate + control head", "3", "96.84 ± 0.11", "−1.28 ± 0.60", "−1.22 ± 0.77", "−0.33 ± 0.20"],
  ["S7 gate + consistency", "3", "97.08 ± 0.14", "**−0.81 ± 0.44**", "**−0.55 ± 0.07**", "−0.27 ± 0.15"],
  ["S8 gate + physics + consistency", "3", "97.10 ± 0.10", "**−0.49 ± 0.42**", "**−0.55 ± 0.24**", "−0.04 ± 0.05"],
  ["Fixed RGB+NIR (CNN–Transformer)", "3", "97.61 ± 0.12", "−2.11 ± 0.21", "−1.23 ± 0.19", "−0.73 ± 0.13"],
], [2900, 700, 1400, 1400, 1400, 1400]));
c.push(caption("Table", "EuroSAT grouped split: clean test accuracy (%) and change in points under radiometric corruption of the raw test images (applied before normalisation, same corruption for every model)."));
c.push(P("The consistency loss roughly halves the loss under gain shifts compared with the gate alone (×1.1: −0.55 ± 0.07 vs −1.23 ± 0.49; ×0.9: −0.81 ± 0.44 vs −1.75 ± 1.29). At ×1.1 the difference (0.68 points) exceeds the seed standard deviation of both models, so the robustness part of H4 is supported for brightening; at ×0.9 the gate-only seeds vary too much for the rule to be met. The physics and control heads do not change robustness on their own; S8, which adds the physics head to the consistency loss, is as robust as S7 (×0.9: −0.49 ± 0.42; ×1.1: −0.55 ± 0.24). The fixed RGB+NIR input, the most accurate 4-band model on clean data, loses as much under gain shifts as the RGB CNN (−2.11 ± 0.21 at ×0.9), so the consistency loss, not band count, is what buys robustness. As on BigEarthNet, infrared bands make every model almost immune to correlated pixel noise, whereas the RGB model loses 18 points; on EuroSAT the visible bands have a small spread relative to their mean, so 3 % noise is large in normalised units for an RGB-only model."));
c.push(table(["Model (geographic split)", "Bands read", "Seeds", "Test accuracy", "Macro-F1", "Agri F1"], [
  ["B2 CNN, RGB", "3", "3", "92.57 ± 0.10", "91.97 ± 0.13", "92.62 ± 0.49"],
  ["B3 CNN, 12 bands", "12", "3", "**94.42 ± 0.52**", "**94.05 ± 0.50**", "**95.96 ± 0.40**"],
  ["B8 CNN–Transformer, 12 bands", "12", "3", "93.79 ± 1.07", "93.36 ± 1.12", "95.75 ± 0.29"],
  ["S5 gate, k = 4", "4", "3", "91.72 ± 0.50", "91.15 ± 0.52", "93.50 ± 1.03"],
  ["S7 gate + consistency, k = 4", "4", "3", "91.65 ± 0.63", "90.99 ± 0.64", "93.57 ± 1.02"],
], [2900, 900, 700, 1500, 1500, 1500]));
c.push(caption("Table", "EuroSAT geographic split (test regions unseen in training), values in %."));
c.push(P("**The consistency loss does not narrow the geographic gap.** On the geographic split the gate with consistency (91.65 ± 0.63) scores the same as the gate alone (91.72 ± 0.50), and both are about 2.7 points below the 12-band CNN and 0.9 points below the RGB CNN. The geographic part of H4 is therefore rejected; only the robustness to gain shifts is supported. Moving to new regions costs every k = 4 gate about 5 points, against about 4 for the 12-band models."));
c.push(P("**The full model adds nothing over consistency alone.** S8, which combines the physics head with the consistency loss, scores 97.10 ± 0.10 against 97.08 ± 0.14 for S7, and its bands again change from seed to seed (Jaccard 0.27; B12 in all three seeds). Adding physics supervision on top of consistency therefore brings no further gain."));

c.push(H2("6.5 BigEarthNet: bands and learned selection (H1, H2)"));
c.push(table(["Input", "Bands", "Seeds", "Macro mAP", "Micro mAP", "Macro F1", "Micro F1", "Δ vs RGB (paired)"], [
  ["RGB (B02–B04)", "3", "3", "64.79 ± 0.81", "82.71 ± 0.46", "57.10 ± 1.48", "72.25 ± 0.70", "ref"],
  ["S5 gate, k = 3", "3", "3", "65.53 ± 1.82", "82.53 ± 1.30", "56.54 ± 1.61", "72.50 ± 1.37", "+0.73 ± 1.35"],
  ["RGB+NIR (adds B08)", "4", "3", "67.23 ± 0.45", "83.94 ± 0.60", "60.52 ± 0.84", "73.80 ± 0.62", "+2.44 ± 0.59"],
  ["S5 gate, k = 4", "4", "3", "67.30 ± 1.33", "83.87 ± 0.94", "59.93 ± 1.15", "73.61 ± 1.19", "+2.51 ± 0.97"],
  ["S5 gate, k = 6", "6", "3", "67.16 ± 0.44", "83.67 ± 0.89", "59.00 ± 1.54", "73.53 ± 0.86", "+2.37 ± 1.14"],
  ["Fixed 6 (gate seed-0 bands)", "6", "3", "67.73 ± 0.90", "83.74 ± 0.50", "60.01 ± 1.04", "73.87 ± 0.73", "+2.94 ± 0.42"],
  ["All 12 bands", "12", "3", "**68.49 ± 1.22**", "**84.59 ± 0.69**", "**61.92 ± 1.35**", "**74.57 ± 0.85**", "+3.69 ± 0.72"],
  ["S5 gate, k = 8", "8", "3", "queued", "", "", "", ""],
  ["mRMR top-6", "6", "3", "queued", "", "", "", ""],
  ["PCA-ranked top-6", "6", "3", "queued", "", "", "", ""],
  ["Random 6 bands", "6", "3", "queued", "", "", "", ""],
], [2200, 700, 600, 1150, 1150, 1100, 1100, 1300]));
c.push(caption("Table", "BigEarthNet v2.0, official test split (119,825 patches), CNN–Transformer for every input; scores ×100."));
c.push(...figure("report/figures/fig_ben_bands.png", 6.0, 3.4, "BigEarthNet test macro mAP by input (mean ± std over 3 seeds)."));
c.push(P("**H1 is supported on BigEarthNet.** Twelve bands beat RGB by +3.69 ± 0.72 macro-mAP points in every seed and every metric; the scene bootstrap gives a 95 % interval of [+2.89, +4.54]. Every 4–6-band input that includes NIR or SWIR recovers about two thirds of this gain."));
c.push(P("**H2 is not supported by the current evidence.** At k = 4 the learned gate equals a hand-picked RGB+NIR input (67.30 ± 1.33 vs 67.23 ± 0.45) with three times the seed variance. At k = 6 it is below a fixed six-band set trained from scratch (−0.57; bootstrap 95 % interval [−1.33, +0.10]), although that fixed set is itself the seed-0 gate selection and therefore not an independent baseline. At k = 3 the gate is barely above RGB (+0.73 ± 1.35, 2 of 3 seeds)."));
c.push(table(["Comparison (A − B)", "Seeds A/B", "Δ macro mAP", "95 % interval", "A better in"], [
  ["12 bands − RGB", "3/3", "+3.70", "[+2.89, +4.54]", "100 %"],
  ["Fixed 6 − RGB+NIR", "3/3", "+0.50", "[−0.27, +1.29]", "89 %"],
  ["Gate k = 6 − Fixed 6", "3/3", "−0.57", "[−1.33, +0.10]", "4.9 %"],
], [2800, 1200, 1500, 2000, 1500]));
c.push(caption("Table", "Scene-level bootstrap on BigEarthNet (1,000 resamples of the 100 test scenes, seed-averaged predictions). It measures test-sample uncertainty only."));
c.push(PENDING("Gate k = 8 and the mRMR, PCA-ranked and random six-band subsets (3 seeds each) complete the H2 test on BigEarthNet. They are running on Kaggle (two parallel GPU sessions, 30-hour weekly quota) and are expected between about 8 and 13 Dec 2026; the runs that do not fit in this week's quota start after it resets. On EuroSAT the same test rejects H2 (Section 6.3)."));

c.push(H2("6.6 BigEarthNet: physics head, control head and consistency (H3, H4)"));
c.push(table(["Configuration", "k", "Seeds", "Macro mAP", "Micro mAP", "Macro F1", "Selected bands"], [
  ["S5 gate only", "3", "3", "65.53 ± 1.82", "82.53 ± 1.30", "56.54 ± 1.61", "varies by seed (Jaccard 0.13)"],
  ["S6 gate + physics head", "3", "1", "66.84", "83.58", "57.96", "B04, B8A, B12"],
  ["S6c gate + control head", "3", "1", "66.90", "83.55", "58.57", "B04, B8A, B12"],
  ["S5 gate only", "4", "3", "67.30 ± 1.33", "83.87 ± 0.94", "59.93 ± 1.15", "varies by seed (Jaccard 0.27)"],
  ["S6 gate + physics head", "4", "3", "66.73 ± 0.74", "83.44 ± 0.78", "58.15 ± 2.11", "varies by seed (Jaccard 0.30)"],
  ["S6c gate + control head", "4", "3", "66.49 ± 1.68", "83.22 ± 1.37", "59.44 ± 1.63", "varies by seed (Jaccard 0.21)"],
  ["S7 gate + consistency", "4", "3", "**67.81 ± 0.67**", "**84.09 ± 0.82**", "**60.25 ± 0.94**", "varies by seed (Jaccard 0.27)"],
  ["RGB+NIR, fixed (reference)", "4", "3", "67.23 ± 0.45", "83.94 ± 0.60", "60.52 ± 0.84", "B02, B03, B04, B08"],
], [2300, 500, 700, 1200, 1200, 1100, 2000]));
c.push(caption("Table", "BigEarthNet auxiliary-loss variants (scores ×100). The k = 3 physics and control rows have one seed; their k = 3 seeds 1–2 are not scheduled."));
c.push(P("**H3 is not supported on BigEarthNet either.** With three seeds at k = 4, the physics head (66.73 ± 0.74) and the control head of the same size (66.49 ± 1.68) score the same within seed noise, and both score slightly below the gate alone (67.30 ± 1.33). At k = 3 (one seed) they also score the same (66.84 vs 66.90) and select the same three bands. Predicting NDVI and NDMI therefore adds nothing that predicting arbitrary band ratios does not, on either dataset."));
c.push(P("**Consistency gives the best gated result, but within noise.** The consistency loss gives the highest k = 4 macro mAP (67.81 ± 0.67), half the seed spread of the gate alone, and is above the gate in 2 of 3 seeds. The gain over the gate (+0.5 points) is smaller than the gate's seed standard deviation, so by the pre-registered rule it is not an improvement in accuracy, the same picture as on EuroSAT. It is 0.6 points above the fixed RGB+NIR input and 0.7 below 12 bands."));
c.push(PENDING("Robustness of S7 vs S5 on BigEarthNet under the corruptions of Section 6.8 needs the saved Kaggle checkpoints to be scored on the test set; it is not yet scheduled."));

c.push(H2("6.7 Stability of the learned band selection (H5, selection part)"));
c.push(table(["Dataset", "k", "Seed 0", "Seed 1", "Seed 2", "Jaccard"], [
  ["EuroSAT", "3", "B02, B05, B8A", "B03, B07, B09", "B03, B8A, B12", "0.13"],
  ["EuroSAT", "4", "B02, B08, B8A, B12", "B04, B07, B09, B11", "B03, B04, B08, B12", "0.16"],
  ["EuroSAT", "6", "B02, B07, B08, B8A, B09, B12", "B02, B05, B07, B08, B11, B12", "B03, B04, B8A, B09, B11, B12", "0.34"],
  ["BigEarthNet", "3", "B04, B08, B12", "B02, B8A, B11", "B04, B06, B11", "0.13"],
  ["BigEarthNet", "4", "B04, B8A, B11, B12", "B02, B05, B8A, B11", "B03, B05, B08, B11", "0.27"],
  ["BigEarthNet", "6", "B01, B04, B05, B8A, B11, B12", "B02, B04, B05, B08, B11, B12", "B01, B03, B04, B06, B08, B11", "0.39"],
], [1300, 500, 2100, 2100, 2100, 900]));
c.push(caption("Table", "Bands chosen by the S5 gate in each seed, and the mean pairwise Jaccard overlap (pre-registered stability threshold: 0.5)."));
c.push(...figure("report/figures/fig_band_frequency.png", 6.2, 2.8, "How often each band was selected across the nine S5 gate runs per dataset (k = 3, 4, 6 × 3 seeds)."));
c.push(P("No configuration reaches the 0.5 stability threshold. Overlap grows with k, as expected by chance, and is higher on BigEarthNet than on EuroSAT. Some regularities do appear. On BigEarthNet, SWIR 1 (B11) was chosen in 8 of 9 runs and red (B04) in 6; on EuroSAT, SWIR 2 (B12) was chosen in 6 of 9 runs and narrow NIR (B8A) in 5. At least one SWIR band is present in almost every selection. The gate's band probabilities stay close to 0.5 (0.45–0.56 on EuroSAT, 0.35–0.58 on BigEarthNet), so many band sets score almost the same; the gate is choosing among near-equivalent subsets."));
c.push(P("Two practical consequences follow. First, the selection should be reported as band frequencies across seeds, not as one chosen set. Second, stable selection probably needs a different recipe, for example a higher learning rate for the gate scores, a temperature schedule or an explicit sparsity loss; we kept the recipe fixed so that EuroSAT and BigEarthNet remain comparable."));
c.push(P("On EuroSAT the auxiliary losses do not make the selection stable either: Jaccard is 0.14 with the physics head, 0.27 with the control head and 0.27 with the consistency loss, against 0.16 for the gate alone at k = 4. SWIR 2 (B12) is again the most frequent choice (8 of these 9 runs)."));
c.push(table(["BigEarthNet, k = 4", "Seed 0", "Seed 1", "Seed 2", "Jaccard"], [
  ["S5 gate only", "B04, B8A, B11, B12", "B02, B05, B8A, B11", "B03, B05, B08, B11", "0.27"],
  ["S6 gate + physics head", "B04, B05, B8A, B12", "B02, B04, B08, B11", "B03, B04, B08, B11", "0.30"],
  ["S6c gate + control head", "B01, B04, B8A, B11", "B02, B05, B09, B11", "B03, B05, B08, B11", "0.21"],
  ["S7 gate + consistency", "B04, B8A, B11, B12", "B02, B07, B11, B12", "B03, B04, B08, B11", "0.27"],
], [2400, 1900, 1900, 1900, 900]));
c.push(caption("Table", "Bands chosen at k = 4 on BigEarthNet by each gate variant and seed."));
c.push(P("On BigEarthNet the auxiliary losses do not stabilise the selection either (Jaccard 0.21–0.30). The selected set depends more on the seed than on the loss: every seed-1 run picks B02 and every seed-2 run picks B03, whatever the loss, and seed 0 picks B04 in all four variants. B11 is chosen in 11 of the 12 runs. The same pattern holds on EuroSAT, where every seed-1 run picks B04 and B07 and every seed-2 run picks B03 and B04, across the five gate variants. The gate's choice is therefore largely fixed by its random initialisation."));

c.push(H2("6.8 BigEarthNet: ensembles, test-time augmentation, robustness and geography"));
c.push(P("These analyses re-use the saved models; nothing is retrained and nothing is selected on the test set."));
c.push(B("**Seed ensembles.** Averaging the predictions of the three seeds raises macro mAP to 70.99 (12 bands), 70.0 (fixed 6), 69.3 (RGB+NIR) and 66.87 (RGB), a gain of 2.1–2.5 points. Per-class thresholds tuned on validation data add 2.6 macro-F1 points to the 12-band ensemble (0.632 → 0.658). A gate ensemble reads the union of its seeds' bands (9 bands for k = 6), so it is not a k-band result."));
c.push(B("**Test-time augmentation.** Averaging the eight flip/rotation passes adds +0.4 to +0.6 macro mAP for every model (12 bands +0.41 ± 0.02; RGB +0.60 ± 0.08)."));
c.push(B("**Per-country results.** The ordering 12 bands (58.0) > fixed 6 (57.2) > RGB+NIR (56.4) ≈ gate k = 6 (56.2) > RGB (53.6) holds in most countries. Portugal is hardest for every model (44.8–50.2) and Lithuania and Finland easiest (about 59–63). The spread across countries (std ≈ 5 points) is about four times the seed spread."));
c.push(table(["Model", "Seeds", "Gain × 0.9", "Gain × 1.1", "Noise 3 %"], [
  ["RGB", "3", "−0.55 ± 0.19", "−0.67 ± 0.16", "**−1.52 ± 0.80**"],
  ["RGB+NIR", "3", "−0.97 ± 0.56", "−0.38 ± 0.60", "−1.00 ± 0.56"],
  ["Gate k = 6", "3", "−1.08 ± 0.22", "−0.75 ± 0.31", "−0.27 ± 0.21"],
  ["Fixed 6", "3", "−0.58 ± 0.27", "−1.02 ± 0.43", "−0.19 ± 0.29"],
  ["12 bands", "3", "−1.36 ± 0.90", "−0.27 ± 0.79", "−0.14 ± 0.23"],
  ["S7 gate + consistency, k = 4", "3", "pending", "pending", "pending"],
], [2800, 800, 1800, 1800, 1800]));
c.push(caption("Table", "Change in BigEarthNet macro mAP under radiometric corruption of the test set (baseline robustness profile)."));
c.push(P("More bands make the model much less sensitive to pixel noise (−1.5 points for RGB vs −0.1 for 12 bands). Gain shifts cost 0.3–1.4 points with large seed variance, so no ordering by band count is claimed for gain."));

c.push(H2("6.9 External backbones on BigEarthNet"));
c.push(table(["Backbone", "Input", "Pretrained", "Seeds", "Macro mAP", "Micro mAP", "Params"], [
  ["CNN–Transformer (ours)", "12 bands", "no", "3", "68.49 ± 1.22", "84.59 ± 0.69", "1.61 M"],
  ["EfficientNet-B0", "12 bands", "ImageNet (adapted)", "3", "queued", "", ""],
  ["MobileNetV3-Small", "12 bands", "ImageNet (adapted)", "3", "queued", "", ""],
  ["MobileNetV3-Small", "Fixed 6", "ImageNet (adapted)", "3", "queued", "", ""],
  ["ResNet-50", "RGB", "ImageNet", "3", "queued", "", ""],
], [2400, 1100, 1600, 700, 1200, 1200, 800]));
c.push(caption("Table", "External backbones on BigEarthNet (scores ×100)."));
c.push(PENDING("These runs are running on Kaggle (ResNet-50 and MobileNetV3 started on 7 Dec 2026) and are expected between about 8 and 13 Dec 2026; the runs that do not fit in this week's GPU quota start after it resets. A local CPU run of MobileNetV3-Small was timed at about 100 patches per second, about 17 hours per seed, so the GPU route is faster."));

c.push(H2("6.10 Explanations and faithfulness (H5)"));
c.push(P("We explain the 12-band models (B3 CNN and B8 CNN–Transformer, 5 seeds each) on the EuroSAT grouped test set with two methods. **Band occlusion** replaces one band by its training mean (zero after normalisation) for all 5,400 test patches and records the accuracy drop. **Integrated Gradients (IG)** uses the same all-mean baseline, 32 midpoint steps and the predicted class as target, on a fixed random subset of 2,000 test patches; a band's attribution is the sum over its pixels. The median completeness error of IG (sum of attributions vs change in the logit) is 0.3 %, so the attributions are numerically sound. The **deletion test** removes bands one at a time from each patch in its own IG order (most important first), in the reverse order, and in random order (5 random permutations per patch), and records accuracy after each removal; a lower area under the curve (AUC) means the ranking found bands the model really uses."));
c.push(table(["Measure", "B3 CNN, 12 bands", "B8 CNN–Transformer, 12 bands"], [
  ["Deletion AUC, IG order (most important first)", "**0.162 ± 0.008**", "**0.178 ± 0.011**"],
  ["Deletion AUC, random order", "0.404 ± 0.010", "0.409 ± 0.015"],
  ["Deletion AUC, IG order (least important first)", "0.627 ± 0.025", "0.659 ± 0.049"],
  ["Deletion AUC, global occlusion order", "0.257 ± 0.025", "0.251 ± 0.010"],
  ["Spearman ρ, IG vs occlusion ranking (per seed)", "0.76 ± 0.16", "0.84 ± 0.07"],
  ["IG ranking across seeds: mean pairwise Spearman ρ", "0.65", "0.72"],
  ["IG top-4 bands across seeds: mean Jaccard", "**0.56**", "**0.63**"],
  ["Occlusion top-4 bands across seeds: mean Jaccard", "0.61", "0.72"],
  ["Top-4 bands, IG (mean share)", "B02, B04, B12, B03", "B02, B12, B04, B03"],
  ["Top-4 bands, occlusion (mean drop)", "B12, B02, B04, B08", "B12, B02, B08, B04"],
  ["Least important band (both methods)", "B09", "B09"],
], [4600, 2200, 2200]));
c.push(caption("Table", "Band explanations on EuroSAT, grouped split, 5 seeds per model (mean ± std over seeds). For comparison, the learned gate's band sets overlap with Jaccard 0.13–0.34 on EuroSAT."));
c.push(...figure("report/figures/fig_xai_bands.png", 6.4, 2.3, "Left: per-band IG share and occlusion drop for the 12-band CNN. Right: test accuracy as bands are removed in IG order, random order and reverse IG order (mean ± std over 5 seeds)."));
c.push(P("**The faithfulness part of H5 is supported for post-hoc attributions.** Removing bands in IG order lowers accuracy far faster than random removal (AUC 0.16 vs 0.40 for B3), and removing them in reverse order far slower (0.63), in every seed and for both models; a per-patch IG ranking is also better than a single global occlusion ranking (0.16 vs 0.26). IG and occlusion agree on the ranking (ρ = 0.76–0.84)."));
c.push(P("**Post-hoc attributions are stable where the learned gate is not.** The top-4 IG bands of different seeds overlap with Jaccard 0.56 (CNN) and 0.63 (CNN–Transformer), and the occlusion top-4 with 0.61–0.72, all above the pre-registered 0.5 threshold, whereas the gate's selections overlap with only 0.13–0.34 on the same data. The trained 12-band networks therefore rely on a reproducible set of bands even though the gate does not find a reproducible set to select: the gate's instability is a property of the selection procedure, not of the data. Blue (B02), red (B04) and SWIR 2 (B12) are the most important bands for both models and both methods, with B08 close behind in occlusion; the water-vapour band B09 and the aerosol band B01 are the least important, which matches their physical role as atmospheric bands."));
c.push(P("**Test-time deletion is out of distribution.** Removing even a single band costs 4–47 accuracy points (B12: −47 ± 4 for the CNN), far more than the 1–2 points that separate band subsets trained from scratch. This shows that a network trained on 12 bands has no redundancy against a missing band at test time, and it means test-time deletion ranks bands by how much the model depends on them, not by how much information they carry. The pre-registered prediction that deleting B08 alone would have little effect because B8A and B07 are nearly redundant with it is rejected at test time (−28 ± 7 points)."));
c.push(table(["Test", "EuroSAT", "BigEarthNet"], [
  ["Deletion test: IG order vs random vs reverse, at test time", "**Done** (above)", "not scheduled"],
  ["Deletion test with retraining on the reduced band set", "partly: fixed subsets trained from scratch (Section 6.3)", "not scheduled"],
  ["Integrated Gradients, per-band attribution", "**Done** (above)", "not scheduled"],
  ["SHAP, per-band attribution", "not scheduled", "not scheduled"],
  ["Spatial saliency maps for confusable class pairs", "not scheduled", "not scheduled"],
  ["Pair-level checks (e.g. AnnualCrop vs PermanentCrop vs Pasture; Highway vs River)", "not scheduled", "not scheduled"],
], [5000, 2300, 1700], { leftAll: false }));
c.push(caption("Table", "Status of the explanation and faithfulness tests."));
c.push(PENDING("SHAP is not computed: with IG and occlusion already agreeing (ρ = 0.76–0.84) it is unlikely to change the conclusions, and it is the lowest-priority item. Per-class attributions are stored in results/xai/ and will be summarised for the agricultural classes in the final version."));

c.push(H2("6.11 Efficiency"));
c.push(table(["Model", "Bands read", "Params", "MFLOPs (64 × 64)", "CPU latency (ms, batch 1)", "Test accuracy (EuroSAT)"], [
  ["B2 Compact CNN, RGB", "3", "1.23 M", "64.2", "1.58", "96.95 ± 0.19"],
  ["B3 Compact CNN, 12 bands", "12", "1.23 M", "66.8", "1.74", "98.24 ± 0.18"],
  ["B8 CNN–Transformer, 12 bands", "12", "1.59 M", "76.5", "2.65", "98.04 ± 0.08"],
  ["S5 gate, k = 4 (gate form, reads 12)", "4", "1.59 M", "74.2", "2.76", "96.73 ± 0.42"],
  ["S5 gate, k = 6 (gate form, reads 12)", "6", "1.59 M", "74.8", "2.81", "97.52 ± 0.22"],
  ["CNN–Transformer, 4-band input (= exported k = 4 network)", "4", "1.59 M", "74.2", "2.61", "97.61 ± 0.12 (RGB+NIR)"],
  ["B1 ResNet-50, RGB, 224 px", "3", "23.5 M", "≈ 4,100", "not run", "not run"],
], [2600, 900, 900, 1300, 1600, 1700]));
c.push(caption("Table", "Cost of the EuroSAT models. FLOPs are fvcore multiply-accumulate counts."));
c.push(P("CPU latency is the median wall-clock time of 300 forward passes at batch 1 with 10 threads on the study laptop, measured in one session after all training had finished. Every model runs in under 3 ms per patch. Reading fewer bands barely changes the cost: the exported 4-band CNN–Transformer is only 0.04 ms faster than the 12-band one, because the first convolution is a small part of the network. The saving from band selection is therefore in data volume and sensor bandwidth, not in compute. The Transformer stage adds about 0.9 ms (50 %) over the CNN of the same input."));
c.push(PENDING("BigEarthNet FLOPs and latency for the external backbones will be added with the Kaggle runs."));

c.push(H2("6.12 Cross-dataset transfer"));
c.push(PENDING("Transfer from BigEarthNet (Level-2A, multi-label) to EuroSAT (top-of-atmosphere, single-label) and the reverse, with and without fine-tuning, is planned as an exploratory analysis because the two datasets differ in atmospheric processing. Not yet scheduled."));

// 7 Discussion
c.push(H1("7. Discussion"));
c.push(H2("7.1 Status of each hypothesis"));
c.push(table(["ID", "Verdict so far", "Evidence", "What is still needed"], [
  ["H1", "**Supported** on both datasets", "+1.29 ± 0.29 (EuroSAT grouped, 5/5 seeds); +1.85 geographic; +6.67 at 10 % data; +3.69 ± 0.72 mAP on BigEarthNet (3/3 seeds, bootstrap interval excludes 0)", "—"],
  ["H2", "**Rejected** on EuroSAT; not supported so far on BigEarthNet", "EuroSAT k = 4: gate 96.73 ± 0.42 vs RGB+NIR 97.61 ± 0.12 and random 97.31 ± 0.03; k = 6: gate 97.52 ± 0.22 ties with mRMR, PCA and random (97.62–97.67). BigEarthNet: gate k = 4 ≈ RGB+NIR; gate k = 6 below fixed 6", "mRMR, PCA, random subsets and gate k = 8 on BigEarthNet (running)"],
  ["H3", "**Not supported** on either dataset", "EuroSAT k = 4: physics 96.59 ± 0.62 vs control 96.84 ± 0.11; BigEarthNet k = 4: physics 66.73 ± 0.74 vs control 66.49 ± 1.68 mAP (3 seeds each)", "—"],
  ["H4", "**Partly supported**: gain robustness yes, geographic gap no", "EuroSAT loss under gain ×1.1 −0.55 ± 0.07 vs −1.23 ± 0.49; geographic split 91.65 ± 0.63 vs 91.72 ± 0.50; clean accuracy within noise on both datasets (BigEarthNet 67.81 ± 0.67 vs 67.30 ± 1.33)", "Robustness of S7 on BigEarthNet"],
  ["H5", "**Split**: gate selection unstable; post-hoc attributions faithful and stable", "Gate Jaccard 0.13–0.39 < 0.5; IG deletion AUC 0.16 vs 0.40 random; IG top-4 Jaccard 0.56–0.63", "Deletion with retraining; BigEarthNet attributions"],
  ["H6", "**Met only narrowly**, and not because of the full model", "Full model S8 (k = 4) 97.10 ± 0.10, 0.94 below B8 (1.14 below the 12-band CNN); S7 without physics 0.96 below; fixed RGB+NIR 0.43 below; gate k = 6 0.52 below. Saving is in bands read, not FLOPs", "CPU latency (Section 6.11)"],
  ["H7", "**Rejected**", "B8 98.04 ± 0.08 vs parameter-matched CNN B3w 98.28 ± 0.19 on EuroSAT", "—"],
], [600, 1900, 3700, 2800], { leftAll: true }));
c.push(caption("Table", "Hypothesis status on 7 December 2026."));
c.push(H2("7.2 What the results show"));
c.push(P("**Spectral information matters most where it is needed most.** The 12-band advantage is modest on the full EuroSAT training set (+1.3 points) because RGB is already strong, but it grows to +6.7 points with 10 % of the labels and to +1.85 points on the geographic split. Reporting only random-split, full-data accuracy, as is common, hides most of the value of the extra bands. The random-forest floor (88.2 % vs 74.7 % with band statistics alone) confirms that the gain comes from spectral content, not from a larger input layer."));
c.push(P("**A few infrared bands carry most of the gain, but which ones matters little.** On BigEarthNet, RGB+NIR, the fixed six-band set and the gate at k = 4 and k = 6 all land within about one point of each other and about one point below 12 bands. The gate's near-tied band probabilities and its seed-to-seed changes say the same thing from the inside: many subsets that contain at least one NIR and one SWIR band are almost equally good. B11 (BigEarthNet) and B12 (EuroSAT) are the closest to a consistent choice, in line with the Fisher analysis that singled out red and SWIR 2 for the crop classes."));
c.push(P("**The learned gate is not better than simple choices.** Under a fixed protocol, the gate does not beat an obvious hand-picked subset at the same k, and on EuroSAT at k = 3–4 it falls below an RGB CNN. The gate adds a selection problem on top of the classification problem, and with only 30 (EuroSAT) or 20 (BigEarthNet) epochs it may not have time to separate the bands. This is a useful negative result: claims that a learned gate 'discovers' the right bands should be checked against simple baselines and across seeds."));
c.push(P("**The Transformer adds stability, not accuracy.** On EuroSAT the CNN–Transformer is as accurate as the CNN but has lower seed variance on the grouped split. A CNN widened to the same parameter count is slightly more accurate still (98.28 ± 0.19), so at this scale the attention stage buys some stability but no accuracy."));
c.push(P("**Physics supervision does not help in this form.** Predicting NDVI and NDMI statistics from the shared features is no better than predicting arbitrary band ratios with a head of the same size, and giving NDVI-type indices to the CNN as extra input channels changes nothing either. The likely reason is that a 12-band CNN already computes such band contrasts in its first layers; the physical prior is redundant rather than wrong. The radiometric consistency loss, which acts on the input rather than on an auxiliary target, is the only addition that moves the gated model in the right direction, and it also reduces seed variance."));
c.push(P("**Explain the trained model, not the gate.** The gate's selections change from seed to seed, but the band attributions of the 12-band models do not: IG and occlusion agree with each other, pass the deletion test, and give the same top bands (B02, B04, B12) across seeds and across the two architectures. For a stable, faithful statement of which bands matter, post-hoc attribution of a full-band model is the better tool in our experiments; a learned gate is useful to reduce input bands, not to explain."));
c.push(P("**Consistency helps robustness more than accuracy.** The radiometric consistency loss barely changes clean accuracy but halves the loss under gain shifts, the kind of perturbation it was trained on. It is the only auxiliary loss with a measurable effect in our experiments."));
c.push(P("**Simple fixed subsets beat the learned gate.** On EuroSAT, four bands chosen by hand (RGB+NIR) or even at random beat the gate at k = 4, and at k = 6 every fixed subset ties with it. mRMR and PCA ranking, which use the training data, do no better than random draws. When almost any subset with an infrared band works, a learned selector has nothing to find, and the cost of learning the selection while training the classifier shows up as lower accuracy and larger seed variance."));
c.push(P("**Consistency helps against gain shifts, not new regions.** On the geographic split the consistency loss leaves accuracy unchanged (91.65 vs 91.72). The views it is trained on change brightness and band gains, which are not what changes between European regions; land-cover composition and appearance do. Combining it with the physics head (S8) changes nothing, so the full model is no better than its best single part. On BigEarthNet the physics head is again equal to the control head with three seeds, so H3 fails on both datasets."));
c.push(H2("7.3 Limitations and threats to validity"));
c.push(B("**Few seeds for some comparisons.** Three seeds give a rough spread; the k = 3 physics and control runs on BigEarthNet have one seed and are not interpreted."));
c.push(B("**One fixed data split per type.** Seed variance measures training variance; split variance is studied only through the three split types."));
c.push(B("**Fixed training budget.** All models use the same 30 or 20 epochs and the same optimiser settings without per-model tuning. This is fair but may disadvantage models that need longer training, such as the gate."));
c.push(B("**Resampled bands.** EuroSAT resamples all bands to 10 m, so 20 m and 60 m bands add no spatial detail; band-selection results may differ at native resolution."));
c.push(B("**Different processing levels.** EuroSAT is top-of-atmosphere and BigEarthNet is Level-2A, which limits direct comparison of band choices and index statistics between the datasets."));
c.push(B("**Literature coverage.** The literature survey is based on the papers read in full plus abstracts found by targeted searches; a systematic database search is still to be done before novelty is claimed."));
c.push(B("**Compute limits.** EuroSAT runs on a laptop CPU and BigEarthNet on a weekly-limited free GPU; some runs were cut by the time limit and re-run, and incomplete runs are excluded from all averages."));

// 8 Conclusion
c.push(H1("8. Conclusion and future work"));
c.push(P("Under a leakage-aware, multi-seed protocol, the extra Sentinel-2 bands consistently improve land-cover classification on both EuroSAT and BigEarthNet, and the improvement is several times larger when labels are scarce or the test region is new. A handful of bands containing near- and short-wave infrared recovers most of the 12-band gain. A learned static band gate, however, does not outperform simple fixed subsets, even random ones on EuroSAT, and selects different bands in each training run, so its selection should not be read as a stable explanation. Post-hoc attributions of the 12-band models, in contrast, are faithful under a deletion test and stable across seeds, and point consistently to blue, red and SWIR 2. Physics supervision through an NDVI/NDMI head brings no benefit over a matched control on EuroSAT, while a radiometric consistency loss improves robustness to gain shifts."));
c.push(P("Fixed band subsets of the same size, including random ones, match or beat the learned gate on EuroSAT (H2 rejected). The NDVI/NDMI head brings no benefit over a matched control on BigEarthNet either, and adding it to the consistency loss in the full model changes nothing. The consistency loss gives the best gated accuracy on both datasets, within seed noise, and does not improve accuracy on unseen regions. The gated models' choice of bands is fixed largely by the random seed, not by the loss. The BigEarthNet fixed-subset baselines and external backbones are still running and will complete the H2 test there."));
c.push(P("**Future work.** (i) Complete the BigEarthNet fixed-subset baselines and external backbones; (ii) try gate recipes aimed at stable selection (gate-score learning rate, temperature schedules, sparsity loss, longer training, several restarts); (iii) run SHAP and deletion tests with retraining; (iv) evaluate cross-dataset transfer; (v) measure latency and energy for on-board deployment; (vi) run a systematic literature search before final novelty claims."));

// References
c.push(H1("References"));
const refs = [
  "P. Helber, B. Bischke, A. Dengel and D. Borth, “EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 12, no. 7, pp. 2217–2226, 2019.",
  "H. Yassine, K. Tout and M. Jaber, “Improving LULC Classification from Satellite Imagery Using Deep Learning – EuroSAT Dataset,” Int. Arch. Photogramm. Remote Sens. Spatial Inf. Sci., vol. XLIII-B3-2021, 2021.",
  "Li et al., review of spectral–spatial attention and CNN–Transformer hybrids for hyperspectral image classification, Sensors, 2024. (Full bibliographic details to be completed.)",
  "I. Papoutsis, N. I. Bountos, A. Zavras, D. Michail and C. Tryfonopoulos, “Benchmarking and scaling of deep learning models for land cover image classification,” ISPRS J. Photogramm. Remote Sens., vol. 195, pp. 250–268, 2023.",
  "G. Sumbul, A. de Wall, T. Kreuziger, F. Marcelino, H. Costa, P. Benevides, M. Caetano, B. Demir and V. Markl, “BigEarthNet-MM: A Large-Scale, Multimodal, Multilabel Benchmark Archive for Remote Sensing Image Classification and Retrieval,” IEEE Geosci. Remote Sens. Mag., vol. 9, no. 3, pp. 174–180, 2021.",
  "K. N. Clasen, L. Hackel, T. Burgert, G. Sumbul, B. Demir and V. Markl, “reBEN: Refined BigEarthNet Dataset for Remote Sensing Image Analysis,” arXiv:2407.03653, 2024.",
  "Y. Wang, N. A. A. Braham, Z. Xiong, C. Liu, C. M. Albrecht and X. X. Zhu, “SSL4EO-S12: A large-scale multimodal, multitemporal dataset for self-supervised learning in Earth observation,” IEEE Geosci. Remote Sens. Mag., vol. 11, no. 3, pp. 98–106, 2023.",
  "Y. Cong, S. Khanna, C. Meng, P. Liu, E. Rozi, Y. He, M. Burke, D. B. Lobell and S. Ermon, “SatMAE: Pre-training Transformers for Temporal and Multi-Spectral Satellite Imagery,” in Proc. NeurIPS, 2022.",
  "P. Gómez and G. Meoni, “MSMatch: Semisupervised Multispectral Scene Classification With Few Labels,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 14, 2021.",
  "Le et al., GLUSE: ResNet with gated-linear-unit squeeze-and-excitation for on-board Earth-observation classification, IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., 2026 (arXiv:2504.12484). (Full author list to be completed.)",
  "A. Howard, M. Sandler, G. Chu, L.-C. Chen, B. Chen, M. Tan, W. Wang, Y. Zhu, R. Pang, V. Vasudevan, Q. V. Le and H. Adam, “Searching for MobileNetV3,” in Proc. ICCV, 2019.",
  "A. Abid, M. F. Balin and J. Zou, “Concrete Autoencoders for Differentiable Feature Selection and Reconstruction,” in Proc. ICML, 2019 (arXiv:1901.09346).",
  "Sun et al., “Concrete autoencoder for unsupervised hyperspectral band selection (CAE-UBS),” IEEE Trans. Geosci. Remote Sens., 2021. (Full details to be completed.)",
  "Xu, Ahishali and Gabbouj, dropout concrete autoencoder for band selection, arXiv:2401.16522, 2024.",
  "Supervised embedded hyperspectral band selection with structured L0 (EHBS) and concrete (CHBS) gates, arXiv:2401.11420, 2024.",
  "SGBR-HC: band ranking with hard-concrete gates and spatially disjoint evaluation, arXiv:2606.06684, 2026.",
  "C. Louizos, M. Welling and D. P. Kingma, “Learning Sparse Neural Networks through L0 Regularization,” in Proc. ICLR, 2018.",
  "Y. Bengio, N. Léonard and A. Courville, “Estimating or Propagating Gradients Through Stochastic Neurons for Conditional Computation,” arXiv:1308.3432, 2013.",
  "J. Hu, L. Shen and G. Sun, “Squeeze-and-Excitation Networks,” in Proc. CVPR, 2018.",
  "A. Dosovitskiy et al., “An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale,” in Proc. ICLR, 2021.",
  "M. Tan and Q. V. Le, “EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks,” in Proc. ICML, 2019.",
  "H. Meyer and E. Pebesma, “Machine learning-based global maps of ecological variables and the challenge of assessing them,” Nature Communications, vol. 13, 2208, 2022.",
  "M. Sundararajan, A. Taly and Q. Yan, “Axiomatic Attribution for Deep Networks,” in Proc. ICML, 2017.",
  "S. M. Lundberg and S.-I. Lee, “A Unified Approach to Interpreting Model Predictions,” in Proc. NeurIPS, 2017.",
  "K. He, X. Zhang, S. Ren and J. Sun, “Deep Residual Learning for Image Recognition,” in Proc. CVPR, 2016.",
];
refs.forEach((r, i) => c.push(new Paragraph({ children: [new TextRun({ text: `[${i + 1}] `, bold: true, size: 20 }), new TextRun({ text: r, size: 20 })], spacing: { after: 80 }, indent: { left: 480, hanging: 480 } })));
c.push(P("_Entries marked “to be completed” were identified from abstracts and the project's literature notes; their full bibliographic details must be checked against the published versions before submission._"));

// Appendix
c.push(H1("Appendix A. Key design decisions"));
c.push(table(["ID", "Decision", "Reason"], [
  ["D-006", "Static band selection (one score per band, shared by all images)", "Image-adaptive selection needs all bands to decide, which defeats band reduction at inference"],
  ["D-007", "Transformer reads the stride-8 stage (64 tokens on EuroSAT)", "The stride-32 stage would give only 4 tokens"],
  ["D-008", "EuroSAT file band order verified as B01–B08, B09, B10, B11, B12, B8A", "Pixel correlations and physical checks"],
  ["D-011", "Grouped split is primary; random kept for comparison; geographic for generalisation", "59 % of patches have a neighbour within 1 km"],
  ["D-014", "Consistency views keep inter-band ratios (shared gain, correlated noise)", "Independent per-band noise breaks spectral meaning"],
  ["D-018", "RGB and 12-band baselines use the same compact CNN", "Makes H1 model-matched on a CPU budget"],
  ["D-019/020", "Same optimiser and schedule for every model; fixed epochs, no early stopping", "Early stopping under one-cycle LR stopped one model too early"],
  ["D-022", "Gate scores without weight decay; selection frozen at 70 % of epochs; checkpoint after freeze", "Reported model always has its final k bands"],
], [1100, 4200, 3700], { leftAll: true }));
c.push(caption("Table", "Selected entries from the project decision log (docs/decision_log.md)."));
c.push(H1("Appendix B. Reproducibility"));
c.push(B("Code: package src/agrispec (data loading, band gate, models, trainer); BigEarthNet jobs in kaggle_jobs/."));
c.push(B("Configurations: configs/base.yaml and configs/runs/*.yaml; every run directory stores the resolved configuration and hashes of the split, normalisation and band-map files."));
c.push(B("Results: results/results.csv (EuroSAT, one row per run) and results/runs/ben_*/seed_*/metrics.json (BigEarthNet). All tables are regenerated with scripts/summarize_all.py into results/summary_all.md."));
c.push(B("This report: report/make_figures.py builds the figures and report/build_report_docx.js builds this document from the current numbers."));

// ---------- document ----------
const doc = new Document({
  creator: "Kushak Dohare",
  title: "AgriSpec-XAI research report",
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: FONT, color: "1F3B57" }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: FONT, color: "2F6F9F" }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 23, bold: true, font: FONT, color: "333333" }, paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [
    { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } },
      { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1080, hanging: 270 } } } }] },
    { reference: "numbers", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "AgriSpec-XAI research report · draft · page ", size: 18, color: "777777" }), new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "777777" })] })] }) },
    children: c,
  }],
});
const out = path.join(ROOT, "report", "AgriSpec_XAI_Research_Report.docx");
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log("wrote", out); });
