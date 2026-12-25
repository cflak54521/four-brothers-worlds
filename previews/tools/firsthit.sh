# © 2026 Isaac Flake. All Rights Reserved.
# firsthit.sh <name> <tries>: again and again a fresh game, F9 to the Leviathan, the first sword hits; keeps every log that shows a freeze
for i in $(seq 1 $2); do SIZE=Small ROOT=${ROOT:-/tmp/livechk} timeout 170 node levfreeze.js left v4_heirloom 14 > /tmp/fh_$1.txt 2>&1; c=$?; echo "$i code $c $(grep -c FROZEN /tmp/fh_$1.txt) $(tail -n 2 /tmp/fh_$1.txt | tr '\n' ' ' | cut -c1-160)" >> /tmp/fh_$1.log; if [ $c -ne 0 ] || grep -q "FROZEN\|LOG\|PE " /tmp/fh_$1.txt; then cp /tmp/fh_$1.txt /tmp/fh_$1_bad$i.txt; fi; done
