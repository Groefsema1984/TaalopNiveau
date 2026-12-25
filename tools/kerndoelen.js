// Maakt kerndoelen/koppeling.json: per leerdoel de kerndoelen Nederlands (Besluit vernieuwde kerndoelen, Stb. 2026, 198)
// en het referentieniveau. Start eerst een webserver in de repo (python3 -m http.server 8765), draai dan: node tools/kerndoelen.js
// Niveau 1-6 = basisschool (po), 7-8 = onderbouw vo, 9-12 = bovenbouw (daar gelden examenprogramma's, geen kerndoelen).
const fs=require('fs');const {chromium}=require('playwright');
const URL=process.env.URL||'http://127.0.0.1:8765/index.html';
// Codes volgen het Besluit vernieuwde kerndoelen Nederlands en rekenen-wiskunde (Stb. 2026, 198; geldt sinds 1-8-2026,
// overgang tot 1-8-2031): kerndoel 1-9 met doelzin A/B/C/D. SUB hieronder gebruikt nog de nummers 1-19 uit de
// conceptkerndoelen (SLO 2024); BES zet die om naar de code uit het besluit.
const BES={1:'1A',2:'1B',3:'2A',4:'2B',8:'2C',5:'3A',6:'3B',7:'3C',9:'4A',10:'4B',11:'5A',12:'6A',13:'6B',14:'7A',15:'7B',16:'8A',17:'8B',18:'9A',19:'9B'};
const DOEL={'1A':'De school zorgt voor een rijke taal- en leesomgeving','1B':'De school stimuleert de taalontwikkeling in alle leergebieden',
 '2A':'Begrip van zakelijke en literaire teksten','2B':'Evalueren van en reflecteren op zakelijke en literaire teksten','2C':'De betrouwbaarheid van verschillende bronnen verkennen',
 '3A':'Spreken en schrijven afgestemd op doel, publiek en context','3B':'Creatief taalgebruik','3C':'Schrijven om kennis op te bouwen',
 '4A':'Gesprekken voeren afgestemd op doel en context','4B':'Gesprekken voeren om kennis op te bouwen of een aanpak te kiezen',
 '5A':'Reflecteren op proces en product van taalactiviteiten','6A':'De relatie tussen vorm en betekenis van taal','6B':'Regels en procedures voor spelling, formulering en interpunctie',
 '7A':'Taal en identiteit','7B':'Taalvariatie en taalverandering in het Nederlandse taalgebied','8A':'Een eigen leesvoorkeur ontwikkelen','8B':'De waarde van literatuur verkennen',
 '9A':'Inzicht in verhalende teksten','9B':'Inzicht in genrekenmerken van literatuur'};
const DOEL_VO={'6C':'Zakelijke tekstgenres (aanvulling havo/vwo)','6D':'Overtuigingskracht van argumentatie (aanvulling havo/vwo)','9C':'Literatuur uit verschillende periodes','9D':'Literatuur in haar tijd en context (aanvulling havo/vwo)'};
const KD={};for(const [k,v] of Object.entries(DOEL)){KD['PO-'+k]=v;KD['VO-'+k]=v}for(const [k,v] of Object.entries(DOEL_VO)) KD['VO-'+k]=v;
// conceptnummers (SLO 2024) per subdomein; BES zet ze om naar het besluit
const SUB={woordlezen:[3],vloeiend:[3],luisteren:[3],letterlijk:[3],hoofdzaak:[3],afleiden:[4],bewijs:[3,4],verbanden:[4],schema:[4,7],kritisch:[4,8],bronnen:[8,4],fictie:[18,19],
 klanken:[13,12],leestekens:[13],regels:[13],werkwoorden:[13],leenwoorden:[13,15],
 betekenis:[12],context:[12],relaties:[12],vorming:[12],figuurlijk:[12],schooltaal:[12,2],
 zinsbouw:[12,13],woordsoorten:[12],zinsdelen:[12],schrijven:[5,13],formuleren:[5,13],mondeling:[9],taalvariatie:[14,15]};
// extra kerndoelen per leerdoel (ld.kdExtra, codes uit het besluit; 6C/6D alleen vo): taalvariatie, creatief schrijven, terugkijken
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto(URL);await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>({lds:LDS.map(l=>({id:l.id,sub:l.sub,niv:l.niv,kx:l.kdExtra||[]})),niv:NIVEAUS.map(n=>[n.n,n.ref])}));await b.close();
 const REF=Object.fromEntries(r.niv.map(([n,ref])=>[n,/^Groep/.test(ref)?'op weg naar 1F':ref]));
 const out={versie:'2026',vak:'nederlands',bron:'Besluit vernieuwde kerndoelen Nederlands en rekenen-wiskunde, Stb. 2026, 198 (https://zoek.officielebekendmakingen.nl/stb-2026-198.html)',
  toelichting:'Niveau 1-6 basisschool (PO-codes), 7-8 onderbouw vo (VO-codes), 9-12 bovenbouw: examenprogramma, geen kerndoelen.',leerdoelen:{},kerndoelen:KD};
 const mis=[];for(const l of r.lds){const s=SUB[l.sub];if(!s&&l.niv<=8)mis.push(l.id);
  const kd=l.niv<=6?[...new Set((s||[]).map(n=>'PO-'+BES[n]).concat(l.kx.filter(k=>!/^6[CD]$/.test(k)).map(k=>'PO-'+k)))]:l.niv<=8?[...new Set((s||[]).map(n=>'VO-'+BES[n]).concat(l.kx.map(k=>'VO-'+k)))]:[];out.leerdoelen[l.id]={kd,ref:REF[l.niv]||''}}
 fs.writeFileSync('kerndoelen/koppeling.json',JSON.stringify(out,null,1)+'\n');
 console.log(r.lds.length+' leerdoelen, zonder koppeling (po/vo): '+mis.length+(mis.length?' '+mis.join(' '):''));if(mis.length)process.exit(1)})();
