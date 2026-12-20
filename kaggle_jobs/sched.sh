#!/usr/bin/env bash
# Push BigEarthNet jobs to Kaggle, at most MAX_RUNNING at a time, and collect each one's output into
# results/runs/<dest>/seed_<n> when it finishes. A job is pushed only if the weekly GPU quota left covers it and
# every running job; otherwise the script waits for the weekly reset.
# Usage: bash kaggle_jobs/sched.sh   (from the repo root; safe to rerun: finished and collected jobs are skipped)
cd "$(dirname "$0")/.." || exit 1
MAX_RUNNING=${MAX_RUNNING:-2}
LOG=results/logs/kaggle_sched.log
STATE=kaggle_jobs/.sched_state   # one line per job: <job> pushed|done|failed
mkdir -p results/logs; touch "$STATE"

QUEUE=(
  ben_s6_physics_k4_s1 ben_s6c_control_k4_s1 ben_s7_cons_k4_s1
  ben_s6_physics_k4_s2 ben_s6c_control_k4_s2 ben_s7_cons_k4_s2
  ben_resnet50_rgb ben_mnv3_12 ben_effb0_12 ben_s5_gate_k8
  ben_mrmr6 ben_pca6 ben_random6 ben_mnv3_fixed6
  ben_mrmr6_s12 ben_pca6_s12 ben_random6_s12 ben_resnet50_rgb_s12
  ben_effb0_12_s12 ben_mnv3_12_s12 ben_mnv3_fixed6_s12 ben_s5_gate_k8_s12
)

log() { echo "$(date '+%m-%d %H:%M') $*" | tee -a "$LOG"; }
state_of() { grep "^$1 " "$STATE" | tail -1 | cut -d' ' -f2; }
set_state() { echo "$1 $2" >> "$STATE"; }
kid() { python -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "kaggle_jobs/$1/kernel-metadata.json"; }
dest() {  # results folder for a job
  local j=${1%_s12}; j=${j%_s[0-9]}
  case $j in ben_mrmr6|ben_pca6|ben_random6) j=ben_b8_${j#ben_} ;; esac
  echo "results/runs/$j"
}

hours() {  # GPU hours to reserve for a job: both seeds plus a margin
  case $1 in ben_resnet50*_s12) echo 8 ;; ben_effb0*_s12) echo 7 ;; *_s12) echo 6 ;; *) echo 4 ;; esac
}
quota_left() { kaggle quota 2>/dev/null | awk '$1=="GPU" {sub("h","",$3); print int($3)}'; }

collect() {
  local job=$1 id tmp d
  id=$(kid "$job"); tmp=$(mktemp -d); d=$(dest "$job")
  kaggle kernels output "$id" -p "$tmp" >/dev/null 2>&1
  if ls -d "$tmp"/seed_* >/dev/null 2>&1; then
    mkdir -p "$d"; cp -r "$tmp"/seed_* "$d"/; cp "$tmp"/*.log "$d"/ 2>/dev/null
    log "COLLECTED $job -> $d ($(ls -d "$tmp"/seed_* | xargs -n1 basename | tr '\n' ' '))"
    set_state "$job" done
  else
    log "FAILED $job: no seed_* folder in output"; cp "$tmp"/*.log "results/logs/${job}_kaggle.log" 2>/dev/null
    set_state "$job" failed
  fi
  rm -rf "$tmp"
}

while :; do
  running=0; pending=0; reserved=0; waiting=0
  for job in "${QUEUE[@]}"; do
    s=$(state_of "$job")
    if [ "$s" = pushed ]; then
      st=$(kaggle kernels status "$(kid "$job")" 2>&1)
      case $st in
        *COMPLETE*) collect "$job" ;;
        *ERROR*|*CANCEL*) log "ERROR $job: $st"; collect "$job" ;;
        *) running=$((running + 1)); reserved=$((reserved + $(hours "$job"))) ;;
      esac
    elif [ -z "$s" ]; then pending=$((pending + 1)); fi
  done
  for job in "${QUEUE[@]}"; do
    [ $running -ge $MAX_RUNNING ] && break
    [ -n "$(state_of "$job")" ] && continue
    left=$(quota_left); need=$(hours "$job")
    if [ "${left:-0}" -lt $((reserved + need)) ]; then waiting=1; break; fi
    out=$(kaggle kernels push -p "kaggle_jobs/$job" 2>&1)
    if echo "$out" | grep -qi "quota"; then
      log "QUOTA reached: $out"; waiting=1; break
    elif echo "$out" | grep -qi "error\|denied\|invalid"; then
      log "PUSH FAILED $job: $out"; set_state "$job" failed
    else
      log "PUSHED $job"; set_state "$job" pushed; running=$((running + 1)); reserved=$((reserved + need)); pending=$((pending - 1))
    fi
  done
  if [ $running -eq 0 ] && [ $pending -le 0 ]; then log "DONE"; break; fi
  if [ $waiting = 1 ] && [ $running -eq 0 ]; then log "WAITING for GPU quota (left: ${left:-?} h, next job needs $need h)"; sleep 3600; else sleep 600; fi
done
