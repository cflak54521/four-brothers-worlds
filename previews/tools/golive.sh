#!/bin/bash
# © 2026 Isaac Flake. All Rights Reserved.
# all tests before going live, one after another, on the copy in /tmp/live. Results: /tmp/lv_all.txt (ends with ALLDONE). Start: setsid nohup bash golive.sh &
cd /home/claude/work; export ROOT=/tmp/live; run(){ n=$1; shift; timeout 580 node "$@" > /tmp/lv_$n.txt 2>&1; echo "== $n exit $?" >> /tmp/lv_all.txt; tail -${T:-4} /tmp/lv_$n.txt | cut -c1-400 >> /tmp/lv_all.txt; }
rm -f /tmp/lv_all.txt; run site4 site4.js; run menu menutest.js; run hero herogame.js; run maker makertest.js; run rooms roomstest.js; run smw smithtest.js weapon 1 good; run town towntest.js; run hunt hunttest.js play; run thief thieftest.js give; run old oldhero.js; run boot boottest.js medium; run nr nrcheck.js; run cls classtest.js; run masters fightnew.js masters; run rules fightnew.js rules; run hits fightnew.js hits; run edits trialtest.js edits; run go trialgo.js; echo ALLDONE >> /tmp/lv_all.txt
