CPU threads: 10; torch 2.15.0+cpu

| model                        |   bands_in |   params_M |   ms_batch1_median |   ms_batch1_p90 |   ms_per_image_batch64 |
|:-----------------------------|-----------:|-----------:|-------------------:|----------------:|-----------------------:|
| B2 CNN, RGB                  |          3 |       1.23 |               1.58 |            1.87 |                  0.496 |
| B3 CNN, 12 bands             |         12 |       1.23 |               1.74 |            2    |                  0.499 |
| B8 CNN-Transformer, 12 bands |         12 |       1.59 |               2.65 |            3.05 |                  0.736 |
| S5 gate k=4                  |         12 |       1.59 |               2.76 |            3.23 |                  0.755 |
| S5 gate k=6                  |         12 |       1.59 |               2.81 |            3.24 |                  0.757 |
| H2 RGB+NIR, CNN-Transformer  |          4 |       1.59 |               2.61 |            3.12 |                  0.723 |