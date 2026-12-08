"""Assemble report/paper_v2/paper.md from the section files in reading order.

Sections were written in the order 01_method -> 02_results -> 03_introduction -> 04_abstract
-> related work, discussion/limitations, conclusion; this script puts them in reading order,
numbers the citations [@key] by first appearance and appends the reference list.
Run:  python report/paper_v2/assemble_paper.py
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))

TITLE = "Do Sentinel-2 Classifiers Need a Learned Band Selector? A Leakage-Aware, Multi-Seed Study with Negative Results on EuroSAT and BigEarthNet"
AUTHOR = "Kushak Dohare"

ORDER = ["04_abstract.md", "03_introduction.md", "05_related_work.md", "01_method.md",
         "02_results.md", "06_discussion_limitations.md", "07_conclusion.md"]

REFS = {
    "eurosat": "P. Helber, B. Bischke, A. Dengel and D. Borth, “EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 12, no. 7, pp. 2217–2226, 2019.",
    "yassine": "H. Yassine, K. Tout and M. Jaber, “Improving LULC Classification from Satellite Imagery Using Deep Learning – EuroSAT Dataset,” Int. Arch. Photogramm. Remote Sens. Spatial Inf. Sci., vol. XLIII-B3-2021, 2021.",
    "bigearthnet": "G. Sumbul, M. Charfuelan, B. Demir and V. Markl, “BigEarthNet: A Large-Scale Benchmark Archive for Remote Sensing Image Understanding,” arXiv:1902.06148, 2019 [venue unverified].",
    "ben_mm": "G. Sumbul, A. de Wall, T. Kreuziger, F. Marcelino, H. Costa, P. Benevides, M. Caetano, B. Demir and V. Markl, “BigEarthNet-MM: A Large-Scale, Multimodal, Multilabel Benchmark Archive for Remote Sensing Image Classification and Retrieval,” IEEE Geosci. Remote Sens. Mag., vol. 9, no. 3, pp. 174–180, 2021.",
    "reben": "K. N. Clasen, L. Hackel, T. Burgert, G. Sumbul, B. Demir and V. Markl, “reBEN: Refined BigEarthNet Dataset for Remote Sensing Image Analysis,” arXiv:2407.03653, 2024.",
    "papoutsis": "I. Papoutsis, N. I. Bountos, A. Zavras, D. Michail and C. Tryfonopoulos, “Benchmarking and scaling of deep learning models for land cover image classification,” ISPRS J. Photogramm. Remote Sens., vol. 195, pp. 250–268, 2023.",
    "ssl4eo": "Y. Wang, N. A. A. Braham, Z. Xiong, C. Liu, C. M. Albrecht and X. X. Zhu, “SSL4EO-S12: A large-scale multimodal, multitemporal dataset for self-supervised learning in Earth observation,” IEEE Geosci. Remote Sens. Mag., vol. 11, no. 3, pp. 98–106, 2023.",
    "satmae": "Y. Cong, S. Khanna, C. Meng, P. Liu, E. Rozi, Y. He, M. Burke, D. B. Lobell and S. Ermon, “SatMAE: Pre-training Transformers for Temporal and Multi-Spectral Satellite Imagery,” in Proc. NeurIPS, 2022.",
    "msmatch": "P. Gómez and G. Meoni, “MSMatch: Semisupervised Multispectral Scene Classification With Few Labels,” IEEE J. Sel. Topics Appl. Earth Observ. Remote Sens., vol. 14, 2021.",
    "concrete_ae": "A. Abid, M. F. Balin and J. Zou, “Concrete Autoencoders for Differentiable Feature Selection and Reconstruction,” in Proc. ICML, 2019 (arXiv:1901.09346).",
    "dropout_cae": "Xu, Ahishali and Gabbouj, “Dropout Concrete Autoencoder for Band Selection on HSI Scenes,” IEEE Geosci. Remote Sens. Lett., 2025 [venue unverified] (arXiv:2401.16522).",
    "l0": "C. Louizos, M. Welling and D. P. Kingma, “Learning Sparse Neural Networks through L0 Regularization,” in Proc. ICLR, 2018.",
    "ste": "Y. Bengio, N. Léonard and A. Courville, “Estimating or Propagating Gradients Through Stochastic Neurons for Conditional Computation,” arXiv:1308.3432, 2013.",
    "se": "J. Hu, L. Shen and G. Sun, “Squeeze-and-Excitation Networks,” in Proc. CVPR, 2018.",
    "vit": "A. Dosovitskiy et al., “An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale,” in Proc. ICLR, 2021.",
    "resnet": "K. He, X. Zhang, S. Ren and J. Sun, “Deep Residual Learning for Image Recognition,” in Proc. CVPR, 2016.",
    "meyer": "H. Meyer and E. Pebesma, “Machine learning-based global maps of ecological variables and the challenge of assessing them,” Nature Communications, vol. 13, 2208, 2022.",
    "ig": "M. Sundararajan, A. Taly and Q. Yan, “Axiomatic Attribution for Deep Networks,” in Proc. ICML, 2017.",
    "vaze": "Vaze et al., “Optimal Use of Multi-spectral Satellite Data with Convolutional Neural Networks,” arXiv:2009.07000, 2020 [venue unverified].",
    "tgds": "A. Karpatne et al., “Theory-guided Data Science: A New Paradigm for Scientific Discovery from Data,” IEEE Trans. Knowl. Data Eng., 2017 [venue unverified] (arXiv:1612.08544).",
    "recht": "B. Recht, R. Roelofs, L. Schmidt and V. Shankar, “Do ImageNet Classifiers Generalize to ImageNet?,” in Proc. ICML, 2019 (arXiv:1902.10811).",
    "musgrave": "K. Musgrave, S. Belongie and S.-N. Lim, “A Metric Learning Reality Check,” in Proc. ECCV, 2020 [venue unverified] (arXiv:2003.08505).",
    "dacrema": "M. Ferrari Dacrema, P. Cremonesi and D. Jannach, “Are We Really Making Much Progress? A Worrying Analysis of Recent Neural Recommendation Approaches,” in Proc. ACM RecSys, 2019 [venue unverified] (arXiv:1907.06902).",
    "adebayo": "J. Adebayo, J. Gilmer, M. Muelly, I. Goodfellow, M. Hardt and B. Kim, “Sanity Checks for Saliency Maps,” in Proc. NeurIPS, 2018 (arXiv:1810.03292).",
    "kakogeorgiou": "I. Kakogeorgiou and K. Karantzalos, “Evaluating explainable artificial intelligence methods for multi-label deep learning classification tasks in remote sensing,” Int. J. Appl. Earth Obs. Geoinf., vol. 103, 102520, 2021.",
    "klotz": "Klotz, Burgert and Demir, “On the Effectiveness of Methods and Metrics for Explainable AI in Remote Sensing Image Scene Classification,” arXiv:2507.05916, 2025.",
}

def main():
    body = "\n\n".join(open(os.path.join(HERE, f), encoding="utf-8").read().strip() for f in ORDER)
    order = []
    def num(m):
        keys = [k.strip().lstrip("@") for k in m.group(1).split(";")]
        for k in keys:
            if k not in REFS:
                raise SystemExit(f"unknown citation key {k}")
            if k not in order:
                order.append(k)
        ns = sorted(order.index(k) + 1 for k in keys)
        return "[" + ", ".join(str(n) for n in ns) + "]"
    body = re.sub(r"\[(@[^\]]+)\]", num, body)
    unused = [k for k in REFS if k not in order]
    if unused:
        print("note: unused references dropped:", unused)
    refs = "\n".join(f"[{i + 1}] {REFS[k]}" for i, k in enumerate(order))
    out = f"# {TITLE}\n\n{AUTHOR}\n\n{body}\n\n## References\n\n{refs}\n"
    open(os.path.join(HERE, "paper.md"), "w", encoding="utf-8").write(out)
    words = len(re.sub(r"<!--.*?-->", "", out).split())
    print(f"wrote paper.md: {len(order)} references, about {words} words")

if __name__ == "__main__":
    main()
