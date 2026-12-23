# © 2026 Isaac Flake. All Rights Reserved.
cd /home/claude/work && timeout 250 node flatpic.js && python3 -c "
from PIL import Image
for a,b,z in(('/tmp/fl0.png','out/flat-room.png',2),('/tmp/fl1.png','out/flat-room-close.png',4)):
    i=Image.open(a).convert('RGB'); i.resize((i.width*z,i.height*z),0).save(b)"
