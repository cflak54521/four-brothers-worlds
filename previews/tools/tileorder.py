# © 2026 Isaac Flake. All Rights Reserved.
# go-live check: every block that is live must keep its number. tileorder.py live.txt new.txt (both printed by oldsame.js)
import sys
def T(f): return [l for l in open(f) if l.startswith('tiles ')][0][6:].strip().split(',')
a,b=T(sys.argv[1]),T(sys.argv[2]); print('BLOCK NUMBERS OK, %d new after them'%(len(b)-len(a)) if b[:len(a)]==a else 'BLOCK NUMBERS SHIFT at %d: %s / %s'%next((i,x,y) for i,(x,y) in enumerate(zip(a,b)) if x!=y))
