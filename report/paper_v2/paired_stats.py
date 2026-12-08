"""Derived statistics used in paper.md: paired per-seed differences with 95 % t-intervals,
chance-level Jaccard for random k-of-12 subsets, IG top-4 stability on seeds 0-2, and
native-resolution data volume per EuroSAT patch. Reads only files under results/.
Run from anywhere:  python report/paper_v2/paired_stats.py  > report/paper_v2/paired_stats.txt
"""
import csv, statistics as st, math, glob, os
import os
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
T = {1:12.706, 2:4.303, 3:3.182, 4:2.776}
rows = list(csv.DictReader(open(root+"/results/results.csv")))
def get(name, split="eurosat_grouped_s0", frac="1.0"):
    d = {}
    for r in rows:
        if r["name"]==name and r["split"]==split and float(r["train_fraction"])==float(frac):
            d[int(r["seed"])] = 100*float(r["test_acc"])
    return d
def paired(a, b, label):
    s = sorted(set(a)&set(b)); d=[a[i]-b[i] for i in s]; n=len(d)
    m=st.mean(d); sd=st.stdev(d) if n>1 else float('nan'); h=T[n-1]*sd/math.sqrt(n) if n>1 else float('nan')
    print(f"{label:45s} n={n} diff={m:+.2f} ± {sd:.2f}  95%CI [{m-h:+.2f}, {m+h:+.2f}]  up {sum(x>0 for x in d)}/{n}")
G="eurosat_grouped_s0"
paired(get("B3_cnn_12band"),get("B2_cnn_rgb"),"B3-B2 grouped")
paired(get("B3_cnn_12band_random","eurosat_random_s0"),get("B2_cnn_rgb_random","eurosat_random_s0"),"B3-B2 random")
paired(get("B3_cnn_12band_geo","eurosat_geo_s0"),get("B2_cnn_rgb_geo","eurosat_geo_s0"),"B3-B2 geo")
for f in ["0.1","0.2","0.5"]:
    paired(get("B3_cnn_12band",G,f),get("B2_cnn_rgb",G,f),"B3-B2 frac "+f)
paired(get("B8_cnntr_12band_v2"),get("B3_cnn_12band"),"B8-B3 grouped")
paired(get("B3w_cnn_12band_wide"),get("B8_cnntr_12band_v2"),"B3w-B8")
paired(get("B3w_cnn_12band_wide"),get("B3_cnn_12band"),"B3w-B3")
paired(get("H2_rgbn_k4"),get("S5_gate_k4_12band"),"RGBN-G k4")
paired(get("H2_mrmr_k4"),get("S5_gate_k4_12band"),"mRMR4-G")
paired(get("H2_pca_k4"),get("S5_gate_k4_12band"),"PCA4-G")
paired(get("H2_mrmr_k6"),get("S5_gate_k6_12band"),"mRMR6-G6")
paired(get("H2_pca_k6"),get("S5_gate_k6_12band"),"PCA6-G6")
paired(get("B8_cnntr_12band_v2"),get("S5_gate_k6_12band"),"B8-G6")
paired(get("B8_cnntr_12band_v2"),get("S5_gate_k4_12band"),"B8-G4")
paired(get("B8_cnntr_12band_v2"),get("S8_gate_full_k4_12band"),"B8-S8")
paired(get("B8_cnntr_12band_v2"),get("H2_rgbn_k4"),"B8-RGBN")
paired(get("S6_gate_physics_k4_12band"),get("S6c_gate_control_k4_12band"),"phys-ctrl")
paired(get("S7_gate_cons_k4_12band"),get("S5_gate_k4_12band"),"cons-G")
paired(get("S8_gate_full_k4_12band"),get("S7_gate_cons_k4_12band"),"S8-S7")
paired(get("S7_gate_cons_k4_12band_geo","eurosat_geo_s0"),get("S5_gate_k4_12band_geo","eurosat_geo_s0"),"cons-G geo")
paired(get("B8_cnntr_12band_v2_geo","eurosat_geo_s0"),get("S5_gate_k4_12band_geo","eurosat_geo_s0"),"B8-G geo")
# robustness
rr = list(csv.DictReader(open(root+"/results/robustness_eurosat.csv")))
def rob(model,col):
    return {int(r["seed"]):float(r[col]) for r in rr if r["model"]==model}
for col in ["d_gain_0.9","d_gain_1.1","d_noise_3pct"]:
    paired(rob("S7 gate + consistency k=4",col),rob("S5 gate k=4",col),"rob cons-G "+col)
    paired(rob("S7 gate + consistency k=4",col),rob("H2 RGB+NIR (fixed 4 bands)",col),"rob cons-RGBN "+col)
    paired(rob("S6 gate + physics k=4",col),rob("S6c gate + control k=4",col),"rob phys-ctrl "+col)
# BEN
def ben(f):
    for r in csv.DictReader(open(root+"/results/runs/"+f)):
        if r["split"]=="test" and r["name"]=="macro_mAP":
            return {i:100*float(r[f"seed{i}"]) for i in range(3)}
B={k:ben(f"ben_{k}_summary_3seeds.csv") for k in ["b8","b8_rgb","b8_rgbnir","b8_fixed6","s5_gate_k3","s5_gate_k4","s5_gate_k6","s6_physics_k4","s6c_control_k4","s7_cons_k4"]}
for k,v in B.items(): print(k, {i:round(x,2) for i,x in v.items()}, round(st.mean(v.values()),2), round(st.stdev(v.values()),2))
paired(B["b8"],B["b8_rgb"],"BEN 12-RGB")
paired(B["b8_rgbnir"],B["b8_rgb"],"BEN RGBN-RGB")
paired(B["s5_gate_k4"],B["b8_rgbnir"],"BEN G4-RGBN")
paired(B["s5_gate_k6"],B["b8_fixed6"],"BEN G6-fixed6")
paired(B["s6_physics_k4"],B["s6c_control_k4"],"BEN phys-ctrl")
paired(B["s7_cons_k4"],B["s5_gate_k4"],"BEN cons-G")
paired(B["b8"],B["b8_rgbnir"],"BEN 12-RGBN")
paired(B["b8"],B["s7_cons_k4"],"BEN 12-cons")

# ---- attribution stability, chance Jaccard, data volume ----
import json, itertools
from math import comb
def jac(a,b): a,b=set(a),set(b); return len(a&b)/len(a|b)
for m in ["B3","B8"]:
    d=json.load(open(f"{root}/results/xai/xai_bands_{m}.json"))
    tops={}
    for s in d["seeds"]:
        imp=s["ig_abs_importance"]; tops[s["seed"]]=sorted(imp,key=lambda b:-imp[b])[:4]
        occ=s["occlusion_drop"]
    pairs=list(itertools.combinations(sorted(tops),2))
    js=[jac(tops[a],tops[b]) for a,b in pairs]
    sub=[jac(tops[a],tops[b]) for a,b in pairs if a<3 and b<3]
    print(m, "top4 per seed", tops)
    print(m, "all pairs mean %.3f min %.2f max %.2f"%(sum(js)/len(js),min(js),max(js)), "seeds0-2 mean %.3f"%(sum(sub)/len(sub)), [round(x,2) for x in sub])
# chance Jaccard for random k-of-12
for k in [3,4,6]:
    n=12; e=sum(comb(k,i)*comb(n-k,k-i)/comb(n,k)*i/(2*k-i) for i in range(0,k+1))
    print("chance Jaccard k=%d: %.3f"%(k,e))
# gate per-seed pairwise jaccards (EuroSAT k4)
g={"EuroSAT k3":[["B02","B05","B8A"],["B03","B07","B09"],["B03","B8A","B12"]],
   "EuroSAT k4":[["B02","B08","B8A","B12"],["B04","B07","B09","B11"],["B03","B04","B08","B12"]],
   "EuroSAT k6":[["B02","B07","B08","B8A","B09","B12"],["B02","B05","B07","B08","B11","B12"],["B03","B04","B8A","B09","B11","B12"]],
   "BEN k4":[["B04","B8A","B11","B12"],["B02","B05","B8A","B11"],["B03","B05","B08","B11"]]}
for k,v in g.items():
    js=[jac(a,b) for a,b in itertools.combinations(v,2)]; print(k,[round(x,2) for x in js], round(sum(js)/3,3))
# data volume, EuroSAT 640 m patch, uint16
res={"B01":60,"B02":10,"B03":10,"B04":10,"B05":20,"B06":20,"B07":20,"B08":10,"B8A":20,"B09":60,"B11":20,"B12":20}
def vol(bands): return sum(2*(640/res[b])**2 for b in bands)
all12=list(res); print("12 native bytes %.0f, resampled %.0f"%(vol(all12), 12*64*64*2))
for name,b in [("RGB",["B02","B03","B04"]),("RGBN",["B02","B03","B04","B08"]),("g s0",["B02","B08","B8A","B12"]),("g s1",["B04","B07","B09","B11"]),("g s2",["B03","B04","B08","B12"]),("mrmr4",["B02","B08","B8A","B12"]),("pca4",["B06","B07","B08","B8A"])]:
    print(name, round(vol(b)), "%.0f%%"%(100*vol(b)/vol(all12)), "resampled %.0f%%"%(100*len(b)/12))
