#!/bin/bash
. ./env.sh; n=$1; (env $2 $3 $PY $4 $5 $n.npz 2>&1 | grep "triang\|Err"; env $2 $3 $PY lod.py $n 2>&1 | tail -1; $PY gates.py $n.npz 2>&1 | head -5) > d/t_$n.log 2>&1
