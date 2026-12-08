"""Draw the model schematic (Figure in Section 4) -> fig_model.png. Boxes and arrows only; no data."""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

HERE = os.path.dirname(os.path.abspath(__file__))
fig, ax = plt.subplots(figsize=(10.0, 2.3), dpi=220)
ax.set_xlim(-0.5, 101.5); ax.set_ylim(0, 26); ax.axis("off")

BLUE, GREY, ORANGE, GREEN = "#dbe7f3", "#eeeeee", "#fbe3cc", "#dff0dc"


def box(x, y, w, h, text, fc, dashed=False, bold=False, fs=7.0):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.25,rounding_size=0.8", fc=fc,
                                ec="#333333", lw=1.0, ls="--" if dashed else "-"))
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=fs,
            fontweight="bold" if bold else "normal", linespacing=1.15)


def arrow(x0, y0, x1, y1, dashed=False):
    ax.annotate("", xy=(x1, y1), xytext=(x0, y0),
                arrowprops=dict(arrowstyle="-|>", lw=1.0, color="#333333", ls="--" if dashed else "-",
                                shrinkA=0, shrinkB=0, mutation_scale=9))


y, h = 13, 8
box(0.5, y, 10, h, "Sentinel-2 patch\n12 bands", GREY)
box(13, y, 13, h, "Top-k band gate\n(S5–S8); exported\nas k-channel stem", ORANGE, bold=False)
box(28.5, y, 14, h, "CNN: stem +\n4 residual stages\n(32–256 ch.)", BLUE)
box(45, y + 4.6, 15, 5.4, "Region tokens +\n2-layer Transformer", BLUE)
box(45, y - 2.0, 15, 4.6, "Global pooling", BLUE)
box(63, y, 11, h, "Learned\nsigmoid-gated\nfusion", BLUE)
box(77, y, 9.5, h, "Classifier\n(class logits)", GREEN, bold=True)
arrow(10.5, y + h / 2, 13, y + h / 2)
arrow(26, y + h / 2, 28.5, y + h / 2)
arrow(42.5, y + h / 2 + 2, 45, y + 7.3)
arrow(42.5, y + h / 2 - 2, 45, y + 0.3)
arrow(60, y + 7.3, 63, y + h / 2 + 1.5)
arrow(60, y + 0.3, 63, y + h / 2 - 1.5)
arrow(74, y + h / 2, 77, y + h / 2)

# training-only branches (dashed)
box(62, 1.0, 18.5, 7.2, "Auxiliary head (training only)\nS6: NDVI/NDMI statistics\nS6c: non-physical ratios", ORANGE, dashed=True, fs=6.5)
arrow(68.5, y, 70, 8.2, dashed=True)
box(82.5, 1.0, 17.5, 7.2, "Consistency (S7, S8; training)\nKL between two radiometric\nviews of each patch", ORANGE, dashed=True, fs=6.5)
arrow(83, y, 88, 8.2, dashed=True)

fig.savefig(os.path.join(HERE, "fig_model.png"), bbox_inches="tight", pad_inches=0.03, facecolor="white")
print("wrote fig_model.png")
