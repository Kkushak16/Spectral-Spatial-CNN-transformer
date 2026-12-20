# Class-pair confusions on the EuroSAT grouped split

Test patches confused in either direction, mean ± sample std over 5 seeds (5,400 test patches). Written by `scripts/confusion_pairs.py`.

| Pair | CNN, RGB | CNN, 12 bands | CNN-Transformer, 12 bands |
|---|---|---|---|
| PermanentCrop / HerbaceousVegetation | 40.8 ± 5.5 | 6.2 ± 0.4 | 8.4 ± 1.5 |
| AnnualCrop / PermanentCrop | 18.4 ± 2.6 | 12.4 ± 1.7 | 12.0 ± 1.4 |
| AnnualCrop / Pasture | 12.2 ± 2.0 | 12.4 ± 1.1 | 15.4 ± 1.7 |
| Forest / HerbaceousVegetation | 1.6 ± 0.9 | 2.6 ± 1.8 | 2.2 ± 2.4 |
| Industrial / Residential | 8.6 ± 1.7 | 5.4 ± 1.9 | 4.4 ± 0.9 |
| Highway / River | 11.0 ± 3.9 | 7.0 ± 2.5 | 7.0 ± 2.7 |
| River / SeaLake | 3.8 ± 0.8 | 3.4 ± 0.5 | 3.8 ± 0.8 |
| All errors | 164.8 ± 10.2 | 95.0 ± 9.9 | 105.6 ± 4.3 |
