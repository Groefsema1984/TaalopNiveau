// Maakt kerndoelen/koppeling.json: per leerdoel de kerndoelen Nederlands (SLO, definitieve conceptkerndoelen 2024)
// en het referentieniveau. Start eerst een webserver in de repo (python3 -m http.server 8765), draai dan: node tools/kerndoelen.js
// Niveau 1-6 = basisschool (po), 7-8 = onderbouw vo, 9-12 = bovenbouw (daar gelden examenprogramma's, geen kerndoelen).
const fs=require('fs');const {chromium}=require('playwright');
const URL=process.env.URL||'http://127.0.0.1:8765/index.html';
const PO={1:'Rijke taal- en leesomgeving',2:'Taal in de leergebieden',3:'Luisteren en lezen met begrip',4:'Luisteren en lezen met diep begrip',5:'Doelgericht spreken en schrijven',
 6:'Creatief taalgebruik',7:'Schrijven om te leren',8:'Betrouwbaarheid van bronnen verkennen',9:'Doelgericht gesprekken voeren',10:'Gesprekken voeren om te leren',
 11:'Reflecteren op taalactiviteiten',12:'Relatie tussen vorm en betekenis van taal',13:'Spelling, formulering en interpunctie',14:'Talige identiteit',15:'Taalvariatie en taalverandering',
 16:'Ontwikkelen van een eigen leesvoorkeur',17:'Verkennen van de waarde van literatuur',18:'Inzicht in verhalende teksten',19:'Inzicht in genrekenmerken van literatuur'};
const VOX={16:'Inzicht in zakelijke tekstgenres (3 havo/vwo)',17:'Overtuigingskracht van argumentatie (3 havo/vwo)',18:'Ontwikkelen van een eigen leesvoorkeur',19:'Verkennen van de waarde van literatuur',
 20:'Inzicht in verhalende teksten',21:'Inzicht in genrekenmerken van literatuur',22:'Verkennen van literatuur uit verschillende tijden',23:'Literatuur in haar tijd en context (3 havo/vwo)'};
const KD={};for(const [k,v] of Object.entries(PO)) KD['PO-'+k]=v;for(let k=1;k<=15;k++) KD['VO-'+k]=PO[k];for(const [k,v] of Object.entries(VOX)) KD['VO-'+k]=v;
// po-nummers per subdomein; in het vo schuiven de literatuurdoelen op (po 18 = vo 20, po 19 = vo 21)
const SUB={woordlezen:[3],luisteren:[3],letterlijk:[3],hoofdzaak:[3],afleiden:[4],verbanden:[4],schema:[4,7],kritisch:[4,8],fictie:[18,19],
 klanken:[13,12],leestekens:[13],regels:[13],werkwoorden:[13],leenwoorden:[13,15],
 betekenis:[12],context:[12],relaties:[12],vorming:[12],figuurlijk:[12],schooltaal:[12,2],
 zinsbouw:[12,13],woordsoorten:[12],zinsdelen:[12],schrijven:[5,13],formuleren:[5,13],mondeling:[9]};
const naarVO=n=>n===18?20:n===19?21:n;
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto(URL);await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>({lds:LDS.map(l=>({id:l.id,sub:l.sub,niv:l.niv})),niv:NIVEAUS.map(n=>[n.n,n.ref])}));await b.close();
 const REF=Object.fromEntries(r.niv.map(([n,ref])=>[n,/^Groep/.test(ref)?'op weg naar 1F':ref]));
 const out={versie:'2026',vak:'nederlands',bron:'https://slo.nl/publish/pages/22236/definitieve-conceptkerndoelen-nederlands-toelichtingsdocument.pdf',
  toelichting:'Niveau 1-6 basisschool (PO-codes), 7-8 onderbouw vo (VO-codes), 9-12 bovenbouw: examenprogramma, geen kerndoelen.',leerdoelen:{},kerndoelen:KD};
 const mis=[];for(const l of r.lds){const s=SUB[l.sub];if(!s&&l.niv<=8)mis.push(l.id);
  const kd=l.niv<=6?(s||[]).map(n=>'PO-'+n):l.niv<=8?(s||[]).map(n=>'VO-'+naarVO(n)):[];out.leerdoelen[l.id]={kd,ref:REF[l.niv]||''}}
 fs.writeFileSync('kerndoelen/koppeling.json',JSON.stringify(out,null,1)+'\n');
 console.log(r.lds.length+' leerdoelen, zonder koppeling (po/vo): '+mis.length+(mis.length?' '+mis.join(' '):''));if(mis.length)process.exit(1)})();
