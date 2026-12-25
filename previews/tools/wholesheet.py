# © 2026 Isaac Flake. All Rights Reserved.
# the whole whale and its tail close up, after shiptest.js whalewhole: /tmp/z.png
from PIL import Image,ImageEnhance
a=[ImageEnhance.Brightness(Image.open('/tmp/r%d.png'%i).convert('RGB')).enhance(1.5) for i in (0,3)];w,h=a[0].size
c=Image.new('RGB',(w,h+1010));c.paste(a[0],(0,0));c.paste(a[1].crop((0,60,560,430)).resize((1512,999),0),(0,h+8));c.save('/tmp/z.png')
