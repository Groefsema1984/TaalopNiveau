# Taal op Niveau © 2026 S. Groefsema · bouwt index.html uit src/ (zelfde opzet als src/build.py van Rekenen op Niveau)
import os,sys,glob,hashlib,re
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
# volgorde: kern, vraagmodel, engine, dan de vragenbanken (b*) en leerdoelen (l*), dan de schermen
basis=['master.js','core.js','vraag.js','adaptief.js','grafiek.js']
inhoud=sorted(glob.glob(os.path.join(d,'inhoud','*.js')))
app=['didactiek.js','opdracht.js','ui.js','gezin.js','installeren.js','jong.js','kwaliteit.js','herhalen.js','motivatie.js','toets.js','flits.js','misconcepties.js','steun.js','docent.js','ouders.js','oefentoets.js','meting.js','dev.js']
js='\n'.join([r(f) for f in basis]+[open(f,encoding='utf-8').read() for f in inhoud]+[r(f) for f in app])
css=r('app-basis.css')+'\n'+r('app.css')
out=r('shell.html').replace('/*CSS*/',css).replace('/*JS*/',js)
url=os.environ.get('ENDPOINT','')
if url: out=re.sub(r'const TON_SERVER = "[^"]*";','const TON_SERVER = "%s";'%url,out,count=1)   # andere server: ENDPOINT=https://script.google.com/... python3 src/build.py
bouw=hashlib.sha1(out.encode('utf-8')).hexdigest()[:10]
out=out.replace("const BOUW = '/*BOUW*/';","const BOUW = '%s';"%bouw)
dest=sys.argv[1] if len(sys.argv)>1 else os.path.join(d,'..','index.html')
open(dest,'w',encoding='utf-8').write(out); print(dest,len(out),bouw)
