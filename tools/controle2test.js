// Taal op Niveau © 2026 Op Niveau. Tweede kwaliteitscontrole 2-1-2027 (thread 31, tegen-3.tsv): elk herstel een controle
// die zonder het herstel faalt. Inhoud via vm (zoals andersgoedtest.js); het lege afdrukscherm met de browser.
// Gebruik: POORT=8765 node tools/controle2test.js   (zonder POORT alleen het inhoudsdeel)
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.maakItem=maakItem;globalThis.LD=LD;globalThis.LDS=LDS;globalThis.openGoed=openGoed;',ctx,{filename:'alles.js'});
const {maakItem,LD,LDS,openGoed}=ctx;
let fouten=0; const ok=(c,m)=>{ console.log((c?'✓ ':'✗ ')+m); if(!c) fouten++ };
const kaal=x=>String(x||'').replace(/<[^>]*>/g,' ').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
const items=(id,vorm,n=600)=>{ const uit=[]; for(let s=1;s<=n;s++){ let it; try{ it=maakItem(id,{seed:s*7919,vorm}) }catch(e){ continue } if(it) uit.push(it) } return uit };

// 1. blokker W10.verwar: "___ je" achter de persoonsvorm vroeg een vorm met t
const verwar=items('W10.verwar','mc').filter(it=>/gemene opmerking/.test(kaal(it.vraag)));
ok(verwar.length>0&&verwar.every(it=>/___ hij\b/.test(kaal(it.vraag))),'W10.verwar: "Met die gemene opmerking ___ hij" (insinueert klopt bij hij)');
ok(!LDS.some(ld=>(ld.pool||[]).some(q=>/___ (je|jij)\b/.test(kaal(q.vraag))&&/^[a-zë]{4,}t$/.test(kaal(q.goed))&&!/^(wat|dat)$/.test(kaal(q.goed)))),'geen keuzevraag met "___ je/jij" en een antwoord op -t');

// 2. Z2.lidwoord: de opdracht zegt dat het om de of het gaat
const lw=items('Z2.lidwoord','open',200).filter(it=>it.vorm==='open');
ok(lw.length>0&&lw.every(it=>/^De of het\?/.test(kaal(it.vraag))),'Z2.lidwoord: opdracht "De of het?"');

// 3. werkwoorden: hou, rij, snij en glij zonder d tellen goed waar de stam het antwoord is; houdt/rijdt blijven streng
let stam=0,stamGoed=0,vals=0;
for(const ld of LDS.filter(l=>/^S\d+\.ww/.test(l.id))) for(const it of items(ld.id,'open',400)){ if(it.vorm!=='open') continue; const g=String(it.antw);
  if(/^(houd|rijd|snijd|glijd)$/i.test(g)){ stam++; if(openGoed(it,g.slice(0,-1),ld)) stamGoed++ }
  if(/^(houdt|rijdt|snijdt|glijdt)$/i.test(g)) for(const w of [g.slice(0,-1),g.slice(0,-2)]) if(openGoed(it,w,ld)) vals++ }
ok(stam>20&&stamGoed===stam,`werkwoorden: ${stamGoed} van ${stam} keer hou/rij/snij zonder d goed`);
ok(vals===0,`werkwoorden: hij/jij houdt blijft streng (${vals} valse goed)`);

// 4. S10.notatie: 12% en 35 000 staan in de uitleg, dus ook goed
const s10=items('S10.notatie','open',600).filter(it=>it.vorm==='open'), zoek=a=>s10.find(it=>it.antw===a);
const proc=zoek('Het aandeel steeg met 12 procent.'), groot=zoek('35.000 inwoners');
ok(proc&&openGoed(proc,'Het aandeel steeg met 12%.',LD['S10.notatie'])&&!openGoed(proc,'Het aandeel steeg met 12-procent.',LD['S10.notatie']),'S10.notatie: 12% goed, 12-procent fout');
ok(groot&&openGoed(groot,'35 000 inwoners',LD['S10.notatie'])&&!openGoed(groot,'35,000 inwoners',LD['S10.notatie']),'S10.notatie: 35 000 goed, 35,000 fout');

// 5. andere goede woorden bij de open plek, alleen in de zin waar ze passen
const woord=[['W4.context','overzicht','opsomming',/nodig hebt/,true],['W5.woordenlijn-schooltaal','opsomming','overzicht',/meeneemt op kamp/,true],
  ['W5.woordenlijn-schooltaal','opsomming','overzicht',/Rood, wit en blauw/,false],['W12.context','impliceren','insinueren',/daarmee/,true],
  ['W8.woordenlijn-vaktaal','aardplaat','aardschol',/Japan/,true],['W8.woordenlijn-vaktaal','molecuul','molecule',/Elk/,false],
  ['W10.woordenlijn-schooltaal','marginaal','minuscuul',/één cent/,true],['W7.woordenlijn-schooltaal','benadrukken','beklemtonen',/vet gedrukte/,true],
  ['W9.context','efficiënt','effectief',/verspilt geen tijd/,false]];
for(const [id,g,a,zin,moet] of woord){ const it=items(id,'open',1500).find(x=>x.vorm==='open'&&x.antw===g&&zin.test(kaal(x.vraag)));
  ok(it&&openGoed(it,a,LD[id])===moet,`${id}: "${a}" ${moet?'telt goed':'blijft fout'} (${zin.source})`) }

// 6. koppelen: nooit twee betekenissen die niet te scheiden zijn
const sam=items('W12.schooltaal','koppel',1500).filter(it=>it.paren&&it.paren.map(p=>kaal(p[0])).filter(w=>/^(niettemin|evenwel)$/.test(w)).length===2).length;
const terug=items('W10.vorming','koppel',1500).filter(it=>it.paren&&it.paren.filter(p=>/terug/.test(kaal(p[1]))).length>1).length;
ok(sam===0,`W12.schooltaal: niettemin en evenwel ${sam} keer samen in een koppelvraag`);
ok(terug===0,`W10.vorming: onherroepelijk en onomkeerbaar ${terug} keer samen`);

// 7. Z11.formuleren en Z12.redactie: geen zelf herschrijven meer (geen lijst dekt alle goede herschrijvingen)
for(const id of ['Z11.formuleren','Z12.redactie']) ok(items(id,undefined,300).every(it=>it.vorm!=='sab'),`${id}: alleen meerkeuze`);

// 8. bewijsvragen: de goede zin is de zin die de vraag letterlijk bedoelt; de zwakkere aanwijzing is geen foute keuze
const bw=(id,re)=>items(id,'mc',600).filter(it=>re.test(kaal(it.vraag)));
const l2=bw('L2.bewijs',/zegt dat er weinig eten is/), l4=bw('L4.bewijs',/op aarde water/), l6=bw('L6.bewijs',/gemeenten kunnen doen/), l7=bw('L7.bewijs',/hetzelfde lokaal/);
const goedZin=it=>kaal((it.opties||[]).find(o=>o.goed)&&(it.opties||[]).find(o=>o.goed).html||((it.opties||[]).find(o=>o.goed)||{}).tekst||'');
ok(l2.length&&l2.every(it=>/weinig eten voor vogels/.test(JSON.stringify(it.opties))),'L2.bewijs: vraag over weinig eten in de winter');
ok(l4.length&&l6.length,'L4.bewijs en L6.bewijs: nieuwe vragen');
ok(l7.length&&l7.every(it=>!/hetzelfde rooster/.test(JSON.stringify(it.opties))),'L7.bewijs: de roosterzin is geen foute keuze');

// 9. volgorde: ook de andere goede volgorde telt
const vg=(id,re)=>{ for(const it of items(id,'mc',600)) if(re.test(JSON.stringify(it))) return it; return null };
ok(LD['Z8.verslag'].pool.some(q=>/Een afspraak maken/.test(JSON.stringify(q))&&q.ook&&q.ook.length),'Z8.verslag: eerst vragen voorbereiden mag ook');
ok(LD['Z4.brief']?LD['Z4.brief'].pool.some(q=>/mevrouw Jansen/.test(JSON.stringify(q))&&q.ook&&q.ook.length):true,'Z4.brief: brief aan mevrouw Jansen met twee goede volgordes');

// 10. feiten en zinnen
const bron=files.map(f=>fs.readFileSync(f,'utf8')).join('\n');
ok(!/een paar keer per uur/.test(bron),'geeuwen: geen "een paar keer per uur" (gewoon is 5 tot 30 keer per dag)');
ok(!/loopt met een sisser af". Wat betekent dat\?\|er komt uiteindelijk weinig van/.test(bron),'sisser: loopt beter af dan gedacht');
ok(/Lees de tekst eerst ~ door: alleen de kopjes/.test(bron),'globaal: de zin sluit grondig uit');

(async()=>{
  // 11. afdrukken van een gewoon scherm (Ouders) is niet leeg; alleen bij een open certificaat de rest verbergen
  if(process.env.POORT){
    const {chromium}=require('playwright'); const b=await chromium.launch(), p=await b.newPage();
    await p.route(/supabase|googleapis|texttospeech|unsplash|script\.google/,r=>r.abort());
    await p.goto(`http://127.0.0.1:${process.env.POORT}/`,{waitUntil:'load'}); await p.waitForTimeout(600);
    await p.emulateMedia({media:'print'});
    const zicht=()=>p.evaluate(()=>[...document.body.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.innerText).join(' ').trim().split(/\s+/).filter(Boolean).length);
    const gewoon=await zicht();
    await p.evaluate(()=>printCertificaat()); const cert=await p.evaluate(()=>[...document.body.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.id));
    await p.evaluate(()=>sluitCertificaat()); const na=await zicht();
    ok(gewoon>20,`afdrukken: het scherm toont ${gewoon} woorden (was 0)`);
    ok(cert.length===1&&cert[0]==='printcert','afdrukken met certificaat: alleen het certificaat');
    ok(na>20,'na sluiten van het certificaat is de afdruk weer gewoon');
    await b.close();
  }
  console.log(fouten?`✗ controle2test: ${fouten} fout(en)`:'✓ controle2test: alles goed'); process.exit(fouten?1:0);
})();
