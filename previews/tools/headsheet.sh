# © 2026 Isaac Flake. All Rights Reserved.
# the whale's head from closed to wide open and close up: /tmp/z.png
cd /home/claude/work; timeout 200 node shiptest.js whalewhole 2>&1 | tail -1 | cut -c1-400; python3 - <<'P'
from PIL import Image,ImageEnhance
a=[ImageEnhance.Brightness(Image.open('/tmp/r%d.png'%i).convert('RGB')).enhance(1.6) for i in (0,1,3,2)]
c=Image.new('RGB',(1640,1980))
for k in range(4): c.paste(a[k].crop((930,40,1590,679)).resize((816,790),0).crop((0,0,816,650)),((k%2)*822,(k//2)*655))
c.paste(a[3].crop((1040,240,1450,410)).resize((1640,680),0),(0,1310)); c.save('/tmp/z.png')
P
