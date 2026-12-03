// Taal op Niveau © 2026 Op Niveau. Browsertest: op school via het platform van Op Niveau, zonder persoonsgegevens.
// Leerling logt in met het kaartje (10 tekens), voornaam blijft op het apparaat; leerkracht logt in met de docentcode van de groep.
// Het platform is hier nagebootst; de echte serverlogica wordt getest in RekenenopNiveau (platform/tests).
// Start eerst: python3 -m http.server 8765 --bind 127.0.0.1, dan: node tools/schooltest.js
const {chromium}=require('playwright');
const APP=(process.env.APP||'http://127.0.0.1:8765/index.html')+'?school=KU';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const KAART='ABCDE-FGH23', DOCENT='ABCD-EFGH-JKMN-PQRS';
const verzoeken=[], google=[], extern=[];
let leerlingen=[{id:'l1',nummer:1,klas:'6B'},{id:'l2',nummer:2,klas:'6B'}], staat=null, samenvatting={};
function platform(url,kop,b){
  verzoeken.push({url,kop,b});
  const app=new URL(url).searchParams.get('app'); if(app!=='taal') return [400,{ok:false,fout:'Onbekende app'}];
  const docent=kop.authorization==='Bearer dc.test';
  switch(b.actie){
    case 'aanmelden': return b.code.replace(/-/g,'').toUpperCase()===KAART.replace(/-/g,'')?[200,{ok:true,id:'l1',code:'gz_apparaat',naam:'Nr 1',klas:'groep 6',klasnaam:'6B',school:'Kindcentrum Test',staat,klasinst:{},sv:1}]:[403,{ok:false,fout:'Deze code klopt niet.'}];
    case 'sync2': if(b.code!=='gz_apparaat') return [401,{ok:false,fout:'Log opnieuw in.'}]; if(b.staat) staat=b.staat; if(b.samenvatting) samenvatting=b.samenvatting; return [200,{ok:true,verwerkt:(b.events||[]).map(e=>e.eid),sv:1}];
    case 'sjablonen': return [200,{ok:true,blok:[],sterk:[],sv:1}];
    case 'docent_code': return b.code.toUpperCase()===DOCENT?[200,{ok:true,token:'dc.test',uur:12}]:[403,{ok:false,fout:'Deze docentcode klopt niet.'}];
  }
  if(!docent) return [401,{ok:false,fout:'Log opnieuw in met de docentcode.'}];
  switch(b.actie){
    case 'overzicht': return [200,{ok:true,school:{naam:'Kindcentrum Test'},klassen:['6B'],leerlingen:leerlingen.map(l=>Object.assign({},l.id==='l1'?samenvatting:{},{'Leerling-ID':l.id,Naam:'Nr '+l.nummer,Klas:l.klas,Signalen:[]})),klasinst:{'6B':{}},topfouten:[],sv:1}];
    case 'klas_leerlingen': return [200,{ok:true,klas:{naam:'6B'},leerlingen:leerlingen.map(l=>({id:l.id,nummer:l.nummer,apparaten:0}))}];
    case 'leerling_erbij': { const n={id:'l'+(leerlingen.length+1),nummer:leerlingen.length+1,klas:'6B'}; leerlingen.push(n); return [200,{ok:true,leerlingen:[{id:n.id,nummer:n.nummer,code:'XYZWV-23456'}]}] }
    case 'leerling_verwijderen': leerlingen=leerlingen.filter(l=>l.id!==b.id); return [200,{ok:true}];
  }
  return [400,{ok:false,fout:'Onbekende actie '+b.actie}];
}
(async()=>{
  const browser=await chromium.launch(); const c=await browser.newContext({viewport:{width:1180,height:820}});
  await c.route(/pgdnappzbdlukhtjpkhk\.supabase\.co/,async r=>{
    if(r.request().method()==='OPTIONS') return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization, content-type'}});
    const [status,j]=platform(r.request().url(),r.request().headers(),JSON.parse(r.request().postData()||'{}'));
    await r.fulfill({status,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(j)});
  });
  await c.route(/script\.google\.com/,r=>{ google.push(r.request().url()); return r.fulfill({status:200,contentType:'application/json',body:'{"ok":false}'}) });
  await c.route(/unsplash/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  p.on('request',r=>{ const u=r.url(); if(!/127\.0\.0\.1|supabase\.co|script\.google\.com|unsplash/.test(u)&&!/^(data|blob):/.test(u)) extern.push(u) });
  await p.goto(APP); await p.waitForTimeout(500);
  ok(await p.locator('#pCode').count()===1,'schoolpagina (?school=KU): inloggen met het kaartje');
  await p.fill('#pCode','ABCDE-XXXXX'); await p.fill('#pNaam','Fleur'); await p.check('#pToe'); await p.click('#pStart'); await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!S||!S.school),'verkeerde code: niet ingelogd');
  await p.fill('#pCode',KAART.toLowerCase()); await p.click('#pStart'); await p.waitForTimeout(800);
  const S=await p.evaluate(()=>S);
  ok(S&&S.naam==='Fleur'&&S.klas==='groep 6'&&S.school&&S.school.klas==='6B'&&/school\?app=taal$/.test(S.srv),'leerling ingelogd: groep 6, nummer 1, voortgang naar het platform');
  await p.evaluate(()=>{ S.niv=4; S.max=4; S.aantal=20; bewaar(false); event({t:'fout',niveau:4,domein:'S',opgave:'x',gegeven:'a',juist:'b'}); return sync() }); await p.waitForTimeout(500);
  const sync=verzoeken.filter(v=>v.b.actie==='sync2').pop();
  ok(sync&&sync.b.staat&&sync.b.staat.niv===4&&samenvatting['Huidig niveau']===4&&'Spelling %' in samenvatting,'voortgang en samenvatting (alleen getallen) naar het platform');
  ok(!JSON.stringify(verzoeken).includes('Fleur'),'voornaam gaat nooit over internet');
  await p.evaluate(()=>go('account')); ok(/Kindcentrum Test/.test(await p.locator('#app').innerText()),'account toont het schoolaccount');
  // leerkracht met de docentcode van de groep
  await p.evaluate(()=>go('docentLogin')); await p.fill('#dCode',DOCENT.toLowerCase()); await p.click('#app >> text=Inloggen'); await p.waitForTimeout(800);
  const dt=await p.locator('#app').innerText();
  ok(/Kindcentrum Test/.test(dt)&&/Nr 1/.test(dt)&&!/Fleur/.test(dt),'docent ziet de groep, leerlingen als nummer');
  ok(verzoeken.filter(v=>v.b.actie==='overzicht').every(v=>v.kop.authorization==='Bearer dc.test'&&v.b.docentcode===undefined),'docent: sessietoken in de kop, geen code in het bericht');
  ok(await p.evaluate(()=>sessionStorage.getItem('ton-docent-sessie')!==null&&!/Voorleesstem/.test(document.body.innerText)),'sessie alleen in dit tabblad');
  await p.click('text=Codekaartjes'); await p.waitForTimeout(500);
  ok(await p.locator('#app tbody tr').count()===2,'kaartjesoverzicht: 2 nummers');
  await p.click('text=Extra kaartje'); await p.waitForTimeout(600);
  ok(await p.locator('.codekaartje').count()===1&&/nummer 3/.test(await p.locator('.codekaartje').innerText()),'extra kaartje nummer 3 om te printen');
  await p.locator('#app tbody tr').nth(1).locator('text=Wissen').click(); await p.waitForTimeout(600);
  ok(leerlingen.length===2&&!leerlingen.some(l=>l.id==='l2'),'docent wist de gegevens van een nummer');
  await p.evaluate(()=>docentUitloggen()); ok(await p.evaluate(()=>sessionStorage.getItem('ton-docent-sessie')===null&&!DOC.token),'uitloggen wist de sessie');
  // demo blijft lokaal
  const voor=verzoeken.length; await p.evaluate(()=>{ try{localStorage.removeItem(KEY)}catch(e){} S=null; go('pilotWelkom') });
  await p.fill('#pCode','demo'); await p.fill('#pNaam','Sam'); await p.check('#pToe'); await p.click('#pStart'); await p.waitForTimeout(400);
  await p.evaluate(()=>{ event({t:'fout',niveau:3}); return sync() });
  ok(await p.evaluate(()=>S.demo&&S.naam==='Sam')&&verzoeken.length===voor,'demo stuurt niets naar het platform');
  ok(google.length===0,'niets naar Google'); ok(extern.length===0,'geen verzoeken naar andere partijen'+(extern.length?': '+extern.slice(0,3).join(', '):''));
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
  await browser.close(); console.log(fouten?`\n${fouten} test(s) mislukt`:'\nAlle schooltests geslaagd'); process.exit(fouten?1:0);
})();
