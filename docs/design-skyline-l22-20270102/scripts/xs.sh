P="../v/bin/python -W ignore"
x(){ mkdir -p fs$1; FS=$1 PRE=fs$1/ $P ext.py > fs$1/b.txt 2>&1; for l in desktop tablet; do $P mine_sp.py plane fs$1/p$l.json fs$1/well_ext_$l.npz > fs$1/r$l.txt 2>&1; done; echo "falls $1 $(grep -ohE '(desktop|tablet) [0-9]+' fs$1/b.txt | tr '\n' ' ') $(grep -ohE 'IN VIEW [0-9]+ pairs [0-9.]+' fs$1/r*.txt | tr '\n' '|')"; }
for i in "$@"; do x $i & done; wait
