// Taal op Niveau © 2026 Op Niveau. Browsertest: bewijszin. Klik in de tekst op de zin waaruit het antwoord blijkt.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/bewijstest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1000,height:900}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' });
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await c.route(/unsplash|script\.google\.com/,r=>r.abort());
  await p.addInitScript(()=>{ if(!localStorage.getItem('taalniveau-v1')) localStorage.setItem('taalniveau-v1',JSON.stringify({id:'T-1',code:'123456',naam:'Test',klas:'groep 7',niv:5,max:5,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await p.goto(URL); await p.waitForTimeout(800);
  ok(await p.evaluate(()=>[2,3,4,5,6,7,8,9,10,11,12].every(n=>LDS.some(l=>l.id===`L${n}.bewijs`))),'leerdoel bewijszin op niveau 2 tot en met 12');
  let tik=false;
  for(let i=0;i<30&&!tik;i++){ await p.evaluate(()=>{ startOefen({modus:'ld',niv:5,ld:'L5.bewijs'}) }); await p.waitForTimeout(80); tik=await p.evaluate(()=>Q&&Q.it&&Q.it.vorm==='tik') }
  ok(tik,'bewijszin komt als klikvraag');
  const n=await p.locator('.bewijstekst .bewijszin').count();
  ok(n>=5,'de tekst bestaat uit aanklikbare zinnen ('+n+')');
  ok(await p.locator('.bewijstekst p').count()>=2,'alinea’s blijven zichtbaar');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/bewijszin.png',fullPage:true});
  const g=await p.evaluate(()=>Q.it.tik.goed[0]); const f=g===0?1:0;
  await p.locator(`.bewijszin[data-i="${f}"]`).click(); await p.locator('.zekerknop').click(); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>SES.res[SES.res.length-1]===false),'verkeerde zin telt als fout');
  ok(await p.locator(`.bewijszin[data-i="${g}"].goed`).count()===1,'daarna licht de goede zin op');
  ok((await p.locator('body').innerText()).includes('Zoek het bewijs in de tekst'),'feedback: zoek het bewijs in de tekst');
  // meerkeuzevorm (toetsen) heeft zinnen uit de tekst als keuzes
  const mc=await p.evaluate(()=>{ const it=maakItem('L9.bewijs',{seed:5,trede:3,vorm:'mc'}); return it.opties.length===4&&it.opties.filter(o=>o.goed).length===1 });
  ok(mc,'meerkeuzevorm: vier zinnen, één goed');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} fout(en)`:'\nBewijszin werkt'); process.exit(fouten?1:0);
})();
