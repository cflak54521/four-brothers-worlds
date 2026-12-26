# © 2026 Isaac Flake. All Rights Reserved.
# the canyon in six pictures: ./canyonsheet.sh times out.png [none = nobody steers]
cd /home/claude/work; timeout 400 node shiptest.js whalecanyon $1 $3 2>&1 | tail -10 | cut -c1-400; python3 - $2 <<'P'
import sys
from PIL import Image
c=Image.new('RGB',(1926,1086))
for i in range(6): c.paste(Image.open('/tmp/r%d.png'%i).convert('RGB').resize((960,540)),((i%2)*963,(i//2)*543)) if i<4 else None
c.save(sys.argv[1])
P
