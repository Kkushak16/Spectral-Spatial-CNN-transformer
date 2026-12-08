// Builds report/paper_v2/AgriSpec_Paper_v2.docx from report/paper_v2/paper.md.
// Run from the project root (needs the "docx" npm package):
//   python report/paper_v2/assemble_paper.py      (rebuilds paper.md from the section files)
//   node report/paper_v2/build_paper_docx.js
// Styling helpers follow report/build_report_docx.js (Calibri, A4, 1-inch margins, blue headings,
// shaded table headers, DXA column widths); the pending-box helpers are intentionally absent.
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, AlignmentType,
  HeadingLevel, LevelFormat, BorderStyle, WidthType, ShadingType, Footer, PageNumber,
} = require("docx");

const HERE = __dirname;
const FONT = "Calibri";
const MARGIN = 1134; // 2.0 cm
const W = 11906 - 2 * MARGIN; // A4 text width in DXA
const HEAD_FILL = "DCE6F0";
const BODY = 20; // half-points (10 pt)
const SMALL = 17; // tables (8.5 pt)

// ---------- inline markup: **bold**, *italic*, `code`, subscripts after λ / italic s ----------
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|_(?:index|cons|c)\b)/g;
  let last = 0, m;
  const push = (t, extra = {}) => { if (t) out.push(new TextRun({ text: t, font: FONT, ...base, ...extra })); };
  while ((m = re.exec(text)) !== null) {
    push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("**")) out.push(...runs(t.slice(2, -2), { ...base, bold: true }));
    else if (t.startsWith("`")) push(t.slice(1, -1), { font: "Consolas", size: (base.size || BODY) - 2 });
    else if (t.startsWith("_")) push(t.slice(1), { subScript: true });
    else out.push(...runs(t.slice(1, -1), { ...base, italics: true }));
    last = m.index + t.length;
  }
  push(text.slice(last));
  return out;
}
const P = (text, opts = {}) => new Paragraph({ children: runs(text), spacing: { after: 80, line: 247 }, alignment: AlignmentType.JUSTIFIED, ...opts });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t, font: FONT })] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t, font: FONT })] });
const B = (text) => new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: runs(text), spacing: { after: 50, line: 252 }, alignment: AlignmentType.JUSTIFIED });
const N = (text, ref) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(text), spacing: { after: 50, line: 252 }, alignment: AlignmentType.JUSTIFIED });

function caption(text, keepNext) {
  // text starts with **Table N.** or Figure N.
  return new Paragraph({ children: runs(text, { size: 18 }), spacing: { before: keepNext ? 140 : 40, after: keepNext ? 70 : 160 }, keepNext, alignment: AlignmentType.JUSTIFIED });
}
const border = { style: BorderStyle.SINGLE, size: 4, color: "A0A8B0" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(header, rows, widths) {
  const total = widths.reduce((a, b) => a + b, 0);
  const wd = widths.map((w) => Math.floor((w * W) / total));
  wd[wd.length - 1] += W - wd.reduce((a, b) => a + b, 0);
  const leftAll = rows.some((r) => r.some((c, i) => i > 0 && String(c).length > 38));
  const keep = rows.length <= 14;
  const cell = (txt, i, head, last) => new TableCell({
    borders, width: { size: wd[i], type: WidthType.DXA },
    shading: head ? { fill: HEAD_FILL, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 30, bottom: 30, left: 70, right: 70 },
    children: [new Paragraph({
      children: runs(String(txt), { size: SMALL, bold: head ? true : undefined }),
      alignment: i === 0 || leftAll ? AlignmentType.LEFT : AlignmentType.CENTER,
      keepNext: keep && !last, spacing: { after: 0, line: 240 },
    })],
  });
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: wd,
    rows: [new TableRow({ tableHeader: true, cantSplit: true, children: header.map((h, i) => cell(h, i, true, false)) }),
      ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, ri === rows.length - 1)) }))],
  });
}
function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), data: b };
}
function figure(file, wIn, capText) {
  const { w, h, data } = pngSize(file);
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 100, after: 40 },
      children: [new ImageRun({ type: "png", data, transformation: { width: Math.round(wIn * 96), height: Math.round((wIn * 96 * h) / w) } })] }),
    caption(capText, false),
  ];
}

// ---------- markdown -> docx blocks ----------
const md = fs.readFileSync(path.join(HERE, "paper.md"), "utf8").replace(/\r\n/g, "\n").split("\n");
const c = [];
let i = 0, numberedLists = 0, inAbstract = false, inRefs = false, pendingCaption = null;
const splitRow = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((s) => s.trim());

while (i < md.length) {
  const line = md[i];
  if (!line.trim()) { i++; continue; }
  if (line.startsWith("# ")) {
    c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 160 },
      children: [new TextRun({ text: line.slice(2), bold: true, size: 34, color: "1F3B57", font: FONT })] }));
    i++;
    // author line
    while (!md[i].trim()) i++;
    c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: md[i].trim(), size: 22, font: FONT })] }));
    i++; continue;
  }
  if (line.startsWith("## ")) {
    const t = line.slice(3);
    inAbstract = t === "Abstract"; inRefs = t === "References";
    if (inAbstract) c.push(new Paragraph({ children: [new TextRun({ text: "Abstract", bold: true, size: 22, font: FONT, color: "1F3B57" })], spacing: { after: 60 } }));
    else c.push(H1(t));
    i++; continue;
  }
  if (line.startsWith("### ")) { c.push(H2(line.slice(4))); i++; continue; }
  if (line.startsWith("<!--")) { i++; continue; }
  if (line.startsWith("**Table ")) { pendingCaption = line; i++; continue; }
  if (line.startsWith("![")) {
    const m = line.match(/^!\[(.*)\]\((.*)\)/);
    let wIn = 5.0;
    const nxt = md[i + 1] || "";
    const fm = nxt.match(/<!-- fig: ([\d.]+)( pair)? -->/);
    if (fm) { wIn = parseFloat(fm[1]); i++; }
    const capText = m[1].replace(/^(Figure \d+\.)/, "**$1**");
    i++;
    if (fm && fm[2]) {
      // side-by-side pair: this figure and the next image line
      while (!md[i].trim()) i++;
      const m2 = md[i].match(/^!\[(.*)\]\((.*)\)/); i++;
      const f2 = (md[i] || "").match(/<!-- fig: ([\d.]+) -->/); const w2 = f2 ? parseFloat(f2[1]) : wIn; if (f2) i++;
      const cap2 = m2[1].replace(/^(Figure \d+\.)/, "**$1**");
      const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
      const nb = { top: none, bottom: none, left: none, right: none };
      const half = Math.floor(W / 2);
      const cellOf = (file, wi, cap) => new TableCell({ borders: nb, width: { size: half, type: WidthType.DXA },
        margins: { left: 60, right: 60 }, children: figure(path.join(HERE, file), wi, cap) });
      c.push(new Table({ width: { size: half * 2, type: WidthType.DXA }, columnWidths: [half, half],
        borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
        rows: [new TableRow({ cantSplit: true, children: [cellOf(m[2], wIn, capText), cellOf(m2[2], w2, cap2)] })] }));
      continue;
    }
    c.push(...figure(path.join(HERE, m[2]), wIn, capText));
    continue;
  }
  if (line.startsWith("|")) {
    const header = splitRow(line);
    i += 2; // skip separator
    const rows = [];
    while (i < md.length && md[i].startsWith("|")) { rows.push(splitRow(md[i])); i++; }
    let widths = header.map(() => 1);
    let j = i; while (j < md.length && !md[j].trim()) j++;
    const wm = (md[j] || "").match(/<!-- widths: ([\d,\s]+) -->/);
    if (wm) { widths = wm[1].split(",").map((x) => parseFloat(x)); i = j + 1; }
    if (pendingCaption) { c.push(caption(pendingCaption, true)); pendingCaption = null; }
    c.push(table(header, rows, widths));
    c.push(new Paragraph({ children: [], spacing: { after: 80 } }));
    continue;
  }
  if (/^- /.test(line)) { c.push(B(line.slice(2))); i++; continue; }
  if (/^\d+\. /.test(line)) {
    const ref = `num${numberedLists++}`;
    while (i < md.length && /^\d+\. /.test(md[i])) { c.push(N(md[i].replace(/^\d+\. /, ""), ref)); i++; }
    continue;
  }
  if (inRefs && /^\[\d+\]/.test(line)) {
    const m = line.match(/^(\[\d+\]) (.*)$/);
    c.push(new Paragraph({ children: [new TextRun({ text: m[1] + " ", bold: true, size: 17, font: FONT }), ...runs(m[2], { size: 17 })],
      spacing: { after: 30, line: 230 }, indent: { left: 440, hanging: 440 }, alignment: AlignmentType.LEFT }));
    i++; continue;
  }
  if (inAbstract) {
    const kw = line.startsWith("**Keywords");
    c.push(new Paragraph({ children: runs(line, { size: 20 }), alignment: AlignmentType.JUSTIFIED,
      spacing: { after: kw ? 200 : 80, line: 252 }, indent: { left: 360, right: 360 },
      shading: kw ? undefined : { type: ShadingType.CLEAR, color: "auto", fill: "F2F5F9" },
      border: kw ? undefined : { left: { style: BorderStyle.SINGLE, size: 12, color: "2F6F9F", space: 6 } } }));
    i++; continue;
  }
  c.push(P(line));
  i++;
}

const numCfg = [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 240 } } } }] }];
for (let k = 0; k < numberedLists; k++) numCfg.push({ reference: `num${k}`, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] });

const doc = new Document({
  creator: "Kushak Dohare",
  title: "Do Sentinel-2 Classifiers Need a Learned Band Selector?",
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: BODY } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: FONT, color: "1F3B57" }, paragraph: { spacing: { before: 260, after: 100 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: FONT, color: "2F6F9F" }, paragraph: { spacing: { before: 180, after: 70 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: numCfg },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: MARGIN, bottom: 1134, left: MARGIN } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "777777", font: FONT })] })] }) },
    children: c,
  }],
});
const out = path.join(HERE, "AgriSpec_Paper_v2.docx");
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log("wrote", out, c.length, "blocks"); });
