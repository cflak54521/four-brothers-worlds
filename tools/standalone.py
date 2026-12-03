# © 2026 Isaac Flake. All Rights Reserved.
# Makes the game pages stand on their own: no outside accounts, admin messages, outside links or studio names.
# Run from the site root after copying games in (tools/sync_from_flake.sh does it). Safe to run more than once.
import glob, os, re

SITE = 'https://cflak54521.github.io/four-brothers-worlds/'
pages = [p for p in glob.glob('four-brothers-world*/*.html')]
for p in pages:
    s = open(p, encoding='utf-8').read()
    lines = []
    for ln in s.split('\n'):
        if 'application/ld+json' in ln: continue                      # search-engine card naming the old studio
        if re.search(r'<link rel="canonical"|og:url|og:image|twitter:image', ln): continue
        if re.search(r'<script src="\.\./js/(config\.js|core/broadcast\.js|flake/account\.js)', ln): continue   # accounts, admin panel
        lines.append(ln)
    s = '\n'.join(lines)
    s = re.sub(r' *[|—-] *Flake Games(?=[<"])', '', s)
    s = s.replace(', by Flake Games', '').replace(' by Flake Games', '').replace(' from Flake Games', '')
    s = s.replace('Flake Games, ', '').replace('Dya’Akara, Dyaakara, Mbaru Tatu, ', '')
    s = re.sub(r'(<meta property="og:site_name" content=")[^"]*', r'\1The 4 Brothers Worlds', s)
    s = s.replace('Back to Flake Games', 'Back to the home page').replace('Go to Flake Games', 'Back to the home page')
    s = s.replace('Your hero is saved to your Flake Games account, so you can play the same hero on any computer. Sign in on the Flake Games home page, then pick The 4 Brothers Worlds.', 'Your heroes and worlds are saved in this browser.')
    s = s.replace('save to your Flake Games account', 'save to your account')
    s = s.replace('https://dyaakara-yak.web.app/', SITE)
    s = s.replace('../js/flake/', '../js/lib/')
    open(p, 'w', encoding='utf-8').write(s)
for f in glob.glob('four-brothers-world*/*.js'):
    s = open(f, encoding='utf-8').read(); t = s.replace('js/flake/', 'js/lib/')
    if t != s: open(f, 'w', encoding='utf-8').write(t)
for f in glob.glob('js/lib/*.js'):
    s = open(f, encoding='utf-8').read(); t = re.sub(r'FLAKE GAMES — js/flake/', 'js/lib/', s).replace('js/flake/', 'js/lib/')
    if t != s: open(f, 'w', encoding='utf-8').write(t)
print('standalone:', len(pages), 'pages')
