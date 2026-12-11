// Taal op Niveau © 2026 Op Niveau. Browsertest: vloeiend lezen: het woord flitst even, daarna verschijnen de keuzes.
// (groep 4-6, flitsen met wisselrijen).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/vloeiendtest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1000,height:900}}); await c.addInitScript(()=>{ window.TON_ENDPOINT='' });
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await c.route(/unsplash|script\.google\.com/,r=>r.abort());
  await p.addInitScript(()=>{ if(!localStorage.getItem('taalniveau-v1')) localStorage.setItem('taalniveau-v1',JSON.stringify({id:'T-1',code:'123456',naam:'Test',klas:'groep 7',niv:5,max:5,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await p.goto(URL); await p.waitForTimeout(800);
  // nieuw leerdoel: leeropdracht + beslisschema
  await p.evaluate(()=>{ startOefen({modus:'ld',niv:3,ld:'L3.vloeiend'}) }); await p.waitForTimeout(150);
  ok(await p.evaluate(()=>Q&&Q.it&&Q.it.ld==='L3.vloeiend'),'opgave vloeiend lezen staat klaar (niet overgeslagen)');
  const w=await p.evaluate(()=>Q.it.v.w), ms=await p.evaluate(()=>+document.querySelector('.flitswoord').dataset.ms);
  ok(await p.locator('.flitswoord').innerText()===w,'het woord is eerst te zien');
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.opties')).visibility==='hidden'),'de keuzes zijn eerst verborgen');
  await p.waitForTimeout(ms+300);
  ok(await p.locator('.flitswoord').innerText()!==w,'daarna is het woord weg');
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.opties')).visibility==='visible'),'daarna zijn de keuzes te zien');
  ok(await p.locator('.flitsopnieuw').isVisible(),'knop: nog één keer flitsen');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/vloeiend.png',fullPage:true});
  await p.locator('.flitsopnieuw').click(); await p.waitForTimeout(100);
  ok(await p.locator('.flitswoord').innerText()===w,'opnieuw flitsen laat het woord weer zien');
  await p.waitForTimeout(ms+300);
  ok(await p.locator('.flitsopnieuw').isHidden(),'opnieuw flitsen kan maar één keer');
  ok(!(await p.evaluate(()=>voorleesTekst())).includes(w),'voorlezen verklapt het woord niet');
  const g=await p.evaluate(()=>Q.it.opties.findIndex(o=>o.goed)); await p.locator(`.optie[data-i="${g}"]`).click(); await p.locator('.zekerknop').click(); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>SES.res[SES.res.length-1]===true),'goed antwoord telt als goed');
  ok(!errs.length,'geen JavaScript-fouten '+errs.join(' | '));
  await b.close(); console.log(fouten?`\n${fouten} fout(en)`:'\nVloeiend lezen werkt'); process.exit(fouten?1:0);
})();
