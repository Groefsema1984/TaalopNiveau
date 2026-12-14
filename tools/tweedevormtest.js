// Taal op Niveau © 2026 Op Niveau. Browsertest ronde 6: tweede vraagvorm (dictee, teken typen, hoofdletters tikken,
// waar stopt de zin, woordvolgorde) en uitleg bij een foute volgorde.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/tweedevormtest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1000,height:900}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' });
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
  await p.addInitScript(()=>{ if(!localStorage.getItem('taalniveau-v1')) localStorage.setItem('taalniveau-v1',JSON.stringify({id:'T-1',code:'123456',naam:'Test',klas:'groep 7',niv:5,max:5,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await p.goto(URL); await p.waitForTimeout(800);
  // jonge leerlingen tikken eerst (invoerStap): doe alsof het leerdoel al een paar keer geoefend is
  const zoek=async(id,niv,vorm)=>{ for(let i=0;i<60;i++){ await p.evaluate(([id,niv])=>{ S.ld[id]=Object.assign({n:0,b:0},S.ld[id]||{},{n:5}); startOefen({modus:'ld',niv,ld:id}) },[id,niv]); await p.waitForTimeout(40);
    if(await p.evaluate(v=>Q&&Q.it&&Q.it.vorm===v,vorm)) return true } return false };
  const indienen=async()=>{ await p.locator('.zekerknop').first().click(); await p.waitForTimeout(250) };
  const laatste=()=>p.evaluate(()=>SES.res[SES.res.length-1]);

  // 1) dictee: woord horen, zelf schrijven; geen dictee bij meerkeuze
  for(const [id,niv] of [['S2.woordbeeld',2],['S7.leenwoorden',7],['S4.tie',4],['S7.homofonen',7]]){
    ok(await zoek(id,niv,'open'),id+': komt als dictee');
    const r=await p.evaluate(()=>({vraag:Q.it.vraag,dictee:Q.it.dictee,knop:!!document.querySelector('.dicteeknop'),goed:Q.it.antw}));
    ok(/^Luister en schrijf het woord op/.test(r.vraag)&&r.dictee&&r.knop,id+': vraag, dictee en luisterknop ('+r.dictee+')');
    ok(!r.vraag.replace(/<[^>]+>/g,'').includes(r.goed),id+': het woord staat niet in beeld');
    await p.locator('#antw, input.antw, input[type=text]').first().fill(r.goed); await indienen();
    ok(await laatste()===true,id+': het goede woord typen telt als goed');
    const mc=await p.evaluate(id=>{ for(let s=1;s<80;s++){ const it=maakItem(id,{seed:s,vorm:'mc'}); if(it.vorm==='mc') return it.dictee } return 'x' },id);
    ok(mc==='',id+': meerkeuze leest het goede woord niet voor');
  }
  // 2) teken typen
  ok(await zoek('S2.hoofdletters',2,'open'),'S2.hoofdletters: komt als teken typen');
  ok(/^Typ het teken dat aan het eind hoort/.test(await p.evaluate(()=>Q.it.vraag)),'S2.hoofdletters: vraag zegt wat je typt');
  const tk=await p.evaluate(()=>Q.it.antw); await p.locator('#antw, input.antw, input[type=text]').first().fill('.'===tk?'?':'.'); await indienen();
  ok(await laatste()===false,'S2.hoofdletters: een ander teken telt als fout');
  // 3) hoofdletters tikken en 4) waar stopt de zin
  for(const [id,niv] of [['S1.leestekens',1],['Z1.zin',1]]){
    ok(await zoek(id,niv,'tik'),id+': komt als tikvraag');
    const t=await p.evaluate(()=>({w:Q.it.tik.woorden,g:Q.it.tik.goed,v:Q.it.tik.vraag}));
    ok(t.g.length>=1&&t.g.every(i=>i>=0&&i<t.w.length),id+': '+t.v.slice(0,40)+' '+t.w.join(' ')+' -> '+t.g);
    for(const i of t.g) await p.locator(`.tikwoord[data-i="${i}"]`).click();
    await indienen(); ok(await laatste()===true,id+': de goede woorden tikken telt als goed');
  }
  const naam=await p.evaluate(()=>{ for(let s=1;s<300;s++){ const it=maakItem('S1.leestekens',{seed:s,vorm:'tik'}); if(it.vorm==='tik'&&it.tik.goed.length>1) return it.tik.woorden.join(' ')+' -> '+it.tik.goed } return '' });
  ok(!!naam,'S1.leestekens: zin met naam vraagt twee hoofdletters ('+naam+')');
  const zinnen=await p.evaluate(()=>{ const r=[]; for(let s=1;s<200;s++){ const it=maakItem('Z1.zin',{seed:s,vorm:'tik'}); if(it.vorm!=='tik') continue;
    const w=it.tik.woorden; if(w.slice(1).some(x=>/^[A-Z]/.test(x)&&x!=='Sem')) r.push(w.join(' ')) } return r });
  ok(!zinnen.length,'Z1.zin: geen hoofdletter midden in de rij die de grens verraadt '+zinnen.slice(0,2).join(' | '));
  // 5) woordvolgorde met vast begin; uitleg bij een foute volgorde
  ok(await zoek('Z5.zinsbouw',5,'volgorde'),'Z5.zinsbouw: komt als volgorde');
  const n=await p.evaluate(()=>Q.it.stappen.length);
  for(const i of [0].concat([...Array(n).keys()].slice(1).reverse())) await p.locator(`#volgBron [data-i="${i}"]`).first().click();
  await p.waitForTimeout(100);
  const klaar=await p.evaluate(()=>(Q.volg||[]).length);
  if(klaar===n){ await indienen(); ok(await laatste()===false,'Z5.zinsbouw: verkeerde volgorde telt als fout');
    ok(/persoonsvorm/.test(await p.locator('body').innerText()),'Z5.zinsbouw: uitleg noemt de persoonsvorm') }
  else ok(false,'Z5.zinsbouw: volgorde aantikken lukte niet ('+klaar+'/'+n+')');
  const w=await p.evaluate(()=>{ const it=maakItem('Z1.zinsbouw',{seed:7,vorm:'volgorde'}); const n=it.stappen.length;
    return [volgWaarom(it,[...Array(n).keys()].reverse()), volgWaarom(it,[0].concat([...Array(n).keys()].slice(1).reverse()))] });
  ok(w.every(x=>x&&x.length>20),'volgorde: uitleg bij fout begin en fout eind ('+w.join(' / ')+')');
  // 6) ronde 7: bij letterlijke leesvragen het antwoord aantikken in de tekst
  for(const [id,niv] of [['L2.letterlijk',2],['L5.letterlijk',5]]){
    ok(await zoek(id,niv,'tik'),id+': komt als tikvraag in de tekst');
    const t=await p.evaluate(()=>({g:Q.it.tik.goed,n:document.querySelectorAll('.bewijszin').length,v:Q.it.tik.vraag.replace(/<[^>]+>/g,'')}));
    ok(t.n>=3&&t.g.length===1&&/Tik (in de tekst|op de zin)/.test(t.v),id+': tekst met aantikbare zinnen ('+t.n+' zinnen)');
    await p.locator(`.bewijszin[data-i="${t.g[0]}"]`).click(); await indienen();
    ok(await laatste()===true,id+': de goede zin aantikken telt als goed');
  }
  const hz=await p.evaluate(()=>{ const s=new Set(); for(let i=1;i<300;i++){ const it=maakItem('L6.hoofdzaak',{seed:i,vorm:'mc'}); s.add(it.vraag.replace(/<[^>]+>/g,'').split('?')[0]) } return s.size });
  ok(hz>=7,'L6.hoofdzaak: '+hz+' soorten vraagzinnen');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} fout(en)`:'\nTweede vraagvorm werkt'); process.exit(fouten?1:0);
})();
