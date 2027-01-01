// Taal op Niveau © 2026 Op Niveau. Andersgoedtest: een ander goed antwoord mag bij zelf typen niet fout tellen
// (ronde 27-12, keuring 16: "een vals fout is erger dan een vals goed"). Per geval zoeken we een open vraag met dit
// goede antwoord en kijken we met openGoed() uit src/vraag.js (zoals nakijk) of het andere antwoord goed telt.
// Ook een paar echte fouten, die moeten fout blijven. Gebruik: node tools/andersgoedtest.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.maakItem=maakItem;globalThis.LD=LD;globalThis.openGoed=openGoed;',ctx,{filename:'alles.js'});
const {maakItem,LD,openGoed}=ctx;
const kaal=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
// [leerdoel(en), goed antwoord, stukje uit de vraag (of ''), antwoorden die goed moeten tellen, antwoorden die fout moeten blijven]
const GEVALLEN=[
  [['W1.context'],'vies','',['vuil','ies'],['schoon']],
  [['W1.context'],'zacht','vacht',['zacht'],['hard']],
  [['W2.context'],'buurman','',['buurvrouw','uurman'],['buren']],
  [['W2.context'],'verstoppen','',['verbergen'],['vinden']],
  [['W2.context'],'dapper','meisje',['dapper','apper'],['bang','moedig']],
  [['W5.context'],'beïnvloeden','',['beinvloeden'],['beinvloed']],
  [['W5.context'],'zelfstandig','',['zelf'],['samen']],
  [['L0.blok5'],'kat','',['poes','de kat','een poes'],['kast','kot']],
  [['L0.blok4'],'web','',['spinnenweb'],['wep']],
  [['L0.blok9'],'brief','',['envelop'],['brif']],
  [['L0.blok6'],'muur','',['baksteen','stenen'],['muir']],
  [['L0.blok2','L0.blok3','L0.blok4','L0.blok5','L0.blok6','L0.blok7','L0.blok8','L0.blok9','L0.blok10'],'kip','',['een kip','de kip'],['kop','de kop']],
  [['W6.vorming'],'keuze','',['keus','de keuze'],['kiezing']],
  [['W1.vorming'],'bloempot','',['bloempot','de bloempot'],['bloem pot','zonbril']],
  [['Z9.betrekkelijk'],'waarin','huis',['waar','waarin'],['dat','in dat']],
  [['Z9.betrekkelijk'],'waar','stad',['waarin'],['die']],
  [['Z3.leesbaar'],'Daarna aten we een ijsje.','',['Daarna aten wij een ijsje.','Daarna aten we een ijsje','daarna aten we een ijsje.'],['Daarna aten wij we een ijsje.','daarna aten wij we een ijsje.']],
  [['Z8.stijlfouten'],'Dat heeft geen zin.','',['Dat heeft geen nut.'],['Dat heeft geen nut zin.']],
  [['Z12.formuleren'],'Zowel de inhoud als de vorm schiet tekort.','',['Zowel de inhoud als de vorm schieten tekort.'],['Zowel de inhoud en de vorm schiet tekort.']],
  [['Z3.zinsbouw'],'Ik blijf thuis, omdat ik ziek ben.','',['Ik blijf thuis omdat ik ziek ben.','Ik blijf thuis, omdat ik ziek ben'],['Ik blijf thuis, omdat ik ben ziek.']],
  [['W2.context'],'verstoppen','',['verbergen'],['verven','verzamelen']],
  [['Z2.lidwoord'],'Het','',['Het'],['de Het','De']],
  [['Z9.betrekkelijk'],'dat','',['dat'],['de dat','die']],
  [['Z7.hunhen'],'hun','',['hun'],['de hun','hen']],
  // ronde 28-12: inleiding ervoor, rest na de beginletter, kleine letter bij verbeteren, andere namen bij leeswoorden
  [['W4.context'],'eigenwijs','',['het is eigenwijs','Het is eigenwijs.','igenwijs'],['het is eigenzin','wijs']],
  [['L0.blok2','L0.blok3','L0.blok4','L0.blok5','L0.blok6','L0.blok7','L0.blok8','L0.blok9','L0.blok10'],'kip','',['Het is een kip.','dat is een kip','hen'],['het is een kop']],
  [['L0.blok2','L0.blok3','L0.blok4','L0.blok5','L0.blok6','L0.blok7','L0.blok8','L0.blok9','L0.blok10'],'sok','',['sokken'],['sik']],
  [['L0.blok2','L0.blok3','L0.blok4','L0.blok5','L0.blok6','L0.blok7','L0.blok8','L0.blok9','L0.blok10'],'pen','',['balpen'],['pan']],
  [['W3.woordenlijn-schooltaal'],'kenmerk','',['enmerk','kenmerk'],['merk','kenmerken van']],
  // kwaliteitscontrole 1-1-2027: "Het antwoord is ...", ander goed woord, deelwoord na werd
  [['L0.blok2','L0.blok3','L0.blok4','L0.blok5','L0.blok6','L0.blok7','L0.blok8','L0.blok9','L0.blok10'],'kip','',['Het antwoord is kip','het goede antwoord is kip.'],['Het antwoord is kop']],
  [['W12.vorming'],'desastreuze','',['dramatische'],['desastre']],
  [['S10.ww-lastig'],'gepresenteerd','commissie',['gepresenteerd'],['gepresenteert','gepresenteerde']],
  [['W10.verwar'],'insinueert','gemene',['impliceert'],['interpreteert']],
  [['W8.woordenlijn-vaktaal'],'revolutie','',['revolutie'],['evolutie']],   // rest na beginletter die zelf een woord is telt niet (kwaliteitscontrole 1-1-2027)
  [['W8.context'],'aanvaarden','',['aannemen'],['afwijzen']],
  [['W9.context'],'marginaal','',['minimaal','miniem'],['maximaal']],
  [['W9.context'],'efficiënt','',[],['effectief','eerlijk']],   // effectief = het werkt, efficiënt = zonder verspilling (keuring 16)
  [['W10.context'],'coherent','',[],['consistent','compleet']],   // consistent = zonder tegenspraak (keuring 16)
  [['S1.beginklank'],'d','dak',['met d','Met de d.'],['zonder d','met t']],   // voorzetsel uit de vraag (kwaliteitscontrole 1-1-2027)
];
let fout=0, getest=0;
for(const [ids,antw,stuk,goed,mis] of GEVALLEN){
  let it=null;
  for(const id of ids){ if(!LD[id]) continue;
    for(let s=0;s<3000&&!it;s++){ let x; try{ x=maakItem(id,{seed:s*7919+3,trede:3,vorm:'open'}) }catch(e){ break }
      if(x.vorm==='open'&&kaal(x.antw)===antw&&(!stuk||kaal(x.vraag).includes(stuk))) it=x }
    if(it) break }
  if(!it){ console.log('✗ geen open vraag gevonden:',ids.join('/'),antw,stuk); fout++; continue }
  const ld=LD[it.ld];
  for(const g of goed){ getest++; if(!openGoed(it,g,ld)){ console.log('✗ telt fout, maar is goed:',it.ld,'|',kaal(it.vraag).slice(0,80),'|',g); fout++ } }
  for(const m of mis){ getest++; if(openGoed(it,m,ld)){ console.log('✗ telt goed, maar is fout:',it.ld,'|',kaal(it.vraag).slice(0,80),'|',m); fout++ } }
}
if(fout){ console.log(`✗ andersgoedtest: ${fout} van ${getest} klopt niet`); process.exit(1) }
console.log(`✓ andersgoedtest: ${getest} antwoorden bij ${GEVALLEN.length} vragen tellen zoals het hoort`);
