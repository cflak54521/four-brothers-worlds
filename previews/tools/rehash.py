# © 2026 Isaac Flake. All Rights Reserved.
# usage: python3 rehash.py <index.html> : refresh every ?v= hash
import re,hashlib,os,sys
p=sys.argv[1]; d=os.path.dirname(os.path.abspath(p)); s=open(p,encoding='utf-8').read(); n=[]
def f(m):
    q=os.path.join(d,m[1])
    if not os.path.exists(q): return m[0]
    h=hashlib.sha256(open(q,'rb').read()).hexdigest()[:10]
    if h!=m[2]: n.append(m[1])
    return m[1]+'?v='+h
s=re.sub(r'([\w./-]+\.(?:js|css))\?v=(\w+)',f,s); open(p,'w',encoding='utf-8').write(s); print('new hashes:',n)
