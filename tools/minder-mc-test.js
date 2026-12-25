// Taal op Niveau © 2026 Op Niveau. Browsertest: minder meerkeuze in niveau 10-12 (koppelen en zelf typen met beginletter).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/minder-mc-test.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1000,height:900}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' });
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await c.route(/unsplash|script\.google\.com/,r=>r.abort());
  await p.addInitScript(()=>{ if(!localStorage.getItem('taalniveau-v1')) localStorage.setItem('taalniveau-v1',JSON.stringify({id:'T-1',code:'123456',naam:'Test',klas:'groep 7',niv:5,max:5,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await p.goto(URL); await p.waitForTimeout(800);
  // koppelen: vier uitspraken of beschrijvingen aan de juiste term
  for(const id of ['L10.argumentatie','L11.drogreden','L11.fictie','L12.fictie','Z10.debat']){
    const r=await p.evaluate(id=>{ const ld=LD[id]; if(!ld.koppel||!vormen(ld).includes('koppel')) return 'geen koppelvorm';
      const it=maakItem(id,{seed:11,vorm:'koppel'}); const k=it.koppel||(ld.koppel(it.v,RNG(3)));
      const p=k.paren; const l=new Set(p.map(x=>x[0])), r=new Set(p.map(x=>x[1]));
      return p.length===4&&l.size===4&&r.size===4?'ok':'paren '+p.length },id);
    ok(r==='ok',id+': koppelvraag met vier verschillende paren ('+r+')');
  }
  // niveau 8-9 (ronde 11): vaste koppelparen, en creatief schrijven heeft 8 opdrachten per niveau
  for(const id of ['W8.figuurlijk','Z8.discussie','Z9.zinsbouw']){
    const r=await p.evaluate(id=>{ const ld=LD[id]; if(!ld.koppel) return 'geen koppel'; const v=vormen(ld); if(v.filter(x=>x==='koppel').length<2) return 'koppel te weinig';
      const k=ld.koppel(null,RNG(5)); const l=new Set(k.paren.map(x=>x[0])), r=new Set(k.paren.map(x=>x[1])); return k.paren.length===4&&l.size===4&&r.size===4?'ok':'paren '+k.paren.length },id);
    ok(r==='ok',id+': koppelvorm met vier paren, vaker aan de beurt ('+r+')');
  }
  const mc89=await p.evaluate(()=>[8,9].map(n=>{ const l=LDS.filter(x=>x.niv===n&&x.dom!=='L'); return Math.round(100*l.reduce((s,x)=>{ const v=vormen(x); return s+v.filter(y=>y==='mc').length/v.length },0)/l.length) }));
  ok(mc89.every(x=>x<=50),'meerkeuze niveau 8 en 9 hoogstens 50% ('+mc89.join('% en ')+'%)');
  const cr=await p.evaluate(()=>[3,4,5,6,7,8].map(n=>(OPDR_TAKEN['Z'+n+'.creatief']||[]).length));
  ok(cr.every(x=>x>=8),'creatief schrijven: 8 opdrachten per niveau ('+cr.join(',')+')');
  // koppelen op de telefoon: kopjes boven de twee rijtjes
  for(let i=0;i<40;i++){ await p.evaluate(()=>{ startOefen({modus:'ld',niv:8,ld:'Z8.discussie'}) }); await p.waitForTimeout(60); if(await p.evaluate(()=>Q&&Q.it&&Q.it.vorm==='koppel')) break }
  const kk=await p.evaluate(()=>[...document.querySelectorAll('.kopkop')].map(x=>x.textContent));
  ok(kk.join('|')==='Begrippen|Uitleg','koppelvraag met begrippen heeft de kopjes Begrippen en Uitleg ('+kk.join('|')+')');
  ok(await p.evaluate(()=>!/Uitleg/.test(voorleesTekst())&&(voorleesTekst().match(/Begrippen/g)||[]).length===1),'Lees voor slaat de kopjes over (alleen de uitleg "Tik eerst iets aan bij Begrippen" noemt het kopje)');
  ok(await p.evaluate(()=>[...document.querySelectorAll('.kp.rechts')].every(b=>/^[A-Z]/.test(b.textContent)||b.textContent.trim().split(/\s+/).length<3)),'antwoorden die een zin zijn, beginnen met een hoofdletter');
  let kop=false;
  for(let i=0;i<40&&!kop;i++){ await p.evaluate(()=>{ startOefen({modus:'ld',niv:12,ld:'L12.fictie'}) }); await p.waitForTimeout(60); kop=await p.evaluate(()=>Q&&Q.it&&Q.it.vorm==='koppel') }
  ok(kop,'L12.fictie komt ook als koppelvraag in het oefenen');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/koppel-hoog.png',fullPage:true});
  // zelf typen met beginletter en lengte
  let open=false;
  for(let i=0;i<40&&!open;i++){ await p.evaluate(()=>{ startOefen({modus:'ld',niv:10,ld:'W10.schooltaal'}) }); await p.waitForTimeout(60); open=await p.evaluate(()=>Q&&Q.it&&Q.it.vorm==='open') }
  ok(open,'W10.schooltaal komt als typvraag');
  const tekst=await p.locator('body').innerText();
  ok(/Beginletter: .+\. Aantal letters: \d+/.test(tekst),'typvraag geeft beginletter en lengte');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/typen-hoog.png',fullPage:true});
  const g=await p.evaluate(()=>Q.it.v.goed.replace(/<[^>]+>/g,''));
  await p.locator('#antw, input.antw, input[type=text]').first().fill(g); await p.locator('.zekerknop').first().click(); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>SES.res[SES.res.length-1]===true),'het goede woord typen telt als goed');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} fout(en)`:'\nMinder meerkeuze 10-12 werkt'); process.exit(fouten?1:0);
})();
