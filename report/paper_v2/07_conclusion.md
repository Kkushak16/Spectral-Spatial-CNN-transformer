## 7. Conclusion

Tested against the controls their claims require, none of the four additions shows a resolved gain; the bands themselves do help. Under one shared, untuned recipe, the learned gate has no resolved advantage over fixed subsets of its size, and its choices overlap across seeds close to chance. The physics head equals its control. Radiometric-view training reduced the loss under one gain shift in every seed, without a resolved effect, and did not help across regions. On EuroSAT, the Transformer adds nothing.

When training from scratch on small labelled sets, use all bands. If bands must be cut, use a fixed subset with NIR or SWIR, such as RGB+NIR. To learn which bands matter, attribute a full-band model across seeds. Four questions remain open: whether the band gain survives when models start from pretrained weights; whether gate recipes designed for stable selection change the verdict; whether retraining-based deletion [@hooker] and other removal operators confirm the attribution ranking; and whether an augmentation-only control accounts for the robustness gain of radiometric-view training.

**Code and data availability.** The code (package `agrispec`), the EuroSAT split files, the run configurations and every per-run metric file are released with the paper.
