// Taal op Niveau © 2026 Op Niveau. Browsertest dyslexiemodus (src/hulpstand.js).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/steuntest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:900,height:900}});
  await c.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('taalniveau-v1')) localStorage.setItem('taalniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'groep 6',niv:4,max:4,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})); window.__gelezen=0; });
  await c.route(/unsplash|script\.google|elevenlabs|supabase/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(700);
  let r=await p.evaluate(()=>({lees:leesSteun(),tijd:extraTijd()}));
  ok(!r.lees&&!r.tijd,'standaard staat de dyslexiemodus uit');
  r=await p.evaluate(()=>{ go('account'); const t=document.querySelector('.steunkaart'); return {t:t?t.textContent:'',n:document.querySelectorAll('.steunkaart input[type=checkbox]').length} });
  ok(r.n===1&&/Dyslexiemodus/.test(r.t)&&/Lezen en Woordenschat/.test(r.t)&&/landelijke richtlijnen/.test(r.t),'accountscherm: vinkje dyslexiemodus met uitleg (geen dyscalculie in Taal)');
  await p.click('.steunkaart input[onchange*="leessteun"]');
  r=await p.evaluate(()=>({lees:S.leessteun,body:document.body.className,tijd:extraTijd()}));
  ok(r.lees&&/leessteun/.test(r.body)&&/rustig/.test(r.body)&&r.tijd,'dyslexiemodus aan: ruimere tekst, rustig scherm, extra tijd');
  r=await p.evaluate(async()=>{ window.voorlezen=()=>{ window.__gelezen++ }; startOefen({modus:'slim'}); await new Promise(z=>setTimeout(z,600)); return window.__gelezen });
  ok(r>=1,'opgave wordt vanzelf voorgelezen');
  // kleine spelfout: bij Woordenschat goed, bij Spelling fout
  r=await p.evaluate(()=>{
    const probeer=(dom)=>{ for(const l of LDS.filter(l=>l.dom===dom)){ for(let k=0;k<6;k++){ let it; try{ it=maakItem(l.id,{trede:3,bron:'oefen',vorm:'open'}) }catch(e){ continue }
      if(!it||it.vorm!=='open'||!it.antw||String(it.antw).length<5||/\s/.test(it.antw)) continue;
      const a=String(it.antw), fout=a.slice(0,2)+(a[2]==='e'?'a':'e')+a.slice(3);
      toonItem(it); document.querySelector('#antw').value=fout; const res=nakijk(); return {goed:res.goed,hint:Q.spelHint||''} } } return null };
    return {W:probeer('W')||probeer('L'),S:probeer('S')};
  });
  ok(r.W&&r.W.goed&&/Let op de spelling/.test(r.W.hint),'dyslexiemodus: kleine spelfout bij Woordenschat telt niet mee'+(r.W?'':' (geen open vraag gevonden)'));
  ok(r.S&&!r.S.goed,'dyslexiemodus: bij Spelling telt een spelfout wel'+(r.S?'':' (geen open vraag gevonden)'));
  r=await p.evaluate(()=>{ S.gezin=true; zetSteun('leessteun',false); steunVanServer({lezen:true,rekenen:false}); return S.leessteun });
  ok(r,'stand uit het ouderportaal wordt overgenomen');
  r=await p.evaluate(()=>{ const it=maakItem('L0.letters1',{vorm:'koppel',seed:7}); let d=document.getElementById('qbody'); if(d) d.remove();
    document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+itemHtml(it)+'</div>'); Q={it}; const t=voorleesTekst(); document.getElementById('qbody').remove(); return t });
  ok(!/\p{Extended_Pictographic}/u.test(r)&&/\b(\w+)\. /.test(r),'voorlezen: plaatjes (emoji) worden niet voorgelezen, alleen het woord ('+r.slice(-60)+')');
  r=await p.evaluate(()=>{ const ld=LDS.find(l=>l.schema); const it=maakItem(ld.id,{vorm:'schema',seed:9}); let d=document.getElementById('qbody'); if(d) d.remove();
    document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+itemHtml(it)+'</div>'); Q={it}; const q=document.getElementById('qbody');
    const verborgen=[...q.querySelectorAll('[hidden]')].map(x=>x.textContent.replace(/\s+/g,' ').trim()).filter(t=>t.length>8); const t=voorleesTekst(); q.remove();
    return {n:verborgen.length, lek:verborgen.filter(v=>t.includes(v)).length} });
  ok(r.n>0&&r.lek===0,'voorlezen: verborgen stappen van het werkwoordschema worden niet voorgelezen ('+r.lek+' van '+r.n+')');
  r=await p.evaluate(()=>{ const uit={}; for(const [id,vorm] of [['L0.woordplaatje','mc'],['L0.blok3','mc'],['L3.woordlezen','mc']]){ const it=maakItem(id,{vorm,seed:5}); let d=document.getElementById('qbody'); if(d) d.remove();
    document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+itemHtml(it)+'</div>'); Q={it}; const woord=String(it.v.w||it.v.q&&it.v.q.goed||''); uit[id]={t:voorleesTekst(),woord}; document.getElementById('qbody').remove() } return uit });
  ok(Object.values(r).every(x=>x.woord&&!x.t.toLowerCase().includes(x.woord.toLowerCase())),'voorlezen: bij zelf lezen (woorden lezen) leest de stem het te lezen woord niet voor ('+Object.entries(r).map(([k,x])=>k+': '+x.woord).join(', ')+')');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
  console.log(fouten?`\n${fouten} fout`:'\nDyslexiemodus Taal: alles goed'); process.exit(fouten?1:0);
})();
