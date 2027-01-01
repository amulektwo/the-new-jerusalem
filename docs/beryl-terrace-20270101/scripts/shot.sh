#!/bin/bash
. ./env.sh; TIER=$1 $PY views.py $2 $3 $4 $5 $6 $7 $8 $9 > $4.log 2>&1
