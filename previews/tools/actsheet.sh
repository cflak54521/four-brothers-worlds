# © 2026 Isaac Flake. All Rights Reserved.
# one of the Livyatan's attacks on the ship in six pictures: ./actsheet.sh suck|slap|stun times out.png [hold]
cd /home/claude/work; timeout 280 node shiptest.js whaleacts $1 $2 $4 2>&1 | tail -8 | cut -c1-260; python3 - $3 <<'P'
import sys
from PIL import Image
c=Image.new('RGB',(1926,725))
for i in range(6): c.paste(Image.open('/tmp/r%d.png'%i).convert('RGB').resize((640,360)),((i%3)*643,(i//3)*363))
c.save(sys.argv[1])
P
