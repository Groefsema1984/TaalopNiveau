// Taal op Niveau © 2026 Op Niveau. Browsertest: korte leeropdracht bij een nieuw leerdoel (alle niveaus) en het
// beslisschema bij werkwoordspelling (eerst de stappen aantikken, dan zelf het woord schrijven).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/schematest.js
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
  await p.evaluate(()=>{ startOefen({modus:'ld',niv:5,ld:'S5.ww-vt'}) }); await p.waitForTimeout(400);
  const it=await p.evaluate(()=>({vorm:Q.it.vorm,lo:!!Q.it.leeropdracht,antw:Q.it.antw,n:Q.it.schema&&Q.it.schema.length}));
  ok(it.lo&&await p.locator('.leeropdracht').count()===1,'nieuw leerdoel op niveau 5: eerst een korte leeropdracht');
  ok(/Het antwoord is/.test(await p.locator('.leeropdracht').innerText()),'leeropdracht heeft een uitgewerkt voorbeeld');
  ok(it.vorm==='schema','eerste opgave van een nieuw werkwoordleerdoel gaat met het beslisschema ('+it.vorm+')');
  ok(await p.locator('.wwstap[data-s="1"]').isHidden(),'stap 2 is nog verborgen');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/leeropdracht-schema.png',fullPage:true});
  // stap 1 fout tikken: rood, groen en uitleg, daarna gaat stap 2 open
  const fout1=await p.evaluate(()=>Q.it.schema[0].opties.findIndex(o=>!o.goed));
  await p.locator(`.wwstap[data-s="0"] .sopt[data-i="${fout1}"]`).click();
  ok(await p.locator('.wwstap[data-s="0"] .sopt.fout').count()===1&&await p.locator('.wwstap[data-s="0"] .sopt.goed').count()===1,'fout getikt: fout rood, goed groen');
  ok(await p.locator('.wwstap[data-s="0"] .wwfb').isVisible(),'uitleg bij de foute stap');
  for(let s=1;s<it.n;s++){ const g=await p.evaluate(s=>Q.it.schema[s].opties.findIndex(o=>o.goed),s); await p.locator(`.wwstap[data-s="${s}"] .sopt[data-i="${g}"]`).click() }
  ok(await p.locator('#wwslot').isVisible(),'na alle stappen: zelf het woord schrijven');
  await p.fill('#antw',it.antw);
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/schema-ingevuld.png',fullPage:true});
  await p.locator('.zekerknop').click(); await p.waitForTimeout(300);
  ok(await p.locator('.fb.goed').count()===1,'goed geschreven woord telt als goed');
  // tweede keer hetzelfde leerdoel: geen leeropdracht meer
  await p.evaluate(()=>{ volgendeItem() }); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!Q.it.leeropdracht),'leeropdracht komt één keer per leerdoel');
  // in een toets geen schema
  ok(await p.evaluate(()=>maakItem('S5.ww-vt',{trede:3,vorm:'schema',bron:'toets'}).vorm)==='open','in een toets wordt het schema een open vraag');
  // alle niveaus: ook op niveau 1 en 10 een leeropdracht, en die toont zonder fouten
  // ook als de afwisselregel een andere vorm kiest (twee keer meerkeuze achter elkaar), blijft de leeropdracht staan
  { const r=await p.evaluate(()=>{ const oud=SES; const id=LDS.find(l=>l.niv===10&&l.dom==='S').id; let lo=true,vorm=''; for(let k=0;k<40;k++){ SES={soort:'oefen',vormen:['mc','mc']}; S.ld={}; S.lo={}; const a=itemVoor(id); if(!a.leeropdracht){ lo=false; vorm=a.vorm } } SES=oud; return {lo,vorm:vorm||'40 keer goed',id} });
    ok(r.lo,'leeropdracht blijft bij een andere vorm na twee keer meerkeuze ('+r.id+', '+r.vorm+')') }
  for(const n of [1,10]){ const r=await p.evaluate(n=>{ S.ld={}; S.lo={}; const id=LDS.find(l=>l.niv===n&&l.dom==='S').id; const a=itemVoor(id); const h=leeropdrachtHtml(a); return {ok:!!a.leeropdracht&&!/undefined|NaN/.test(h),id,lo:!!a.leeropdracht,h:h.replace(/<[^>]+>/g,' ').slice(0,400)} },n); ok(r.ok,'leeropdracht ook op niveau '+n+(r.ok?'':' ('+r.id+', leeropdracht='+r.lo+': '+r.h+')')) }
  // woordenschat die blijft: elk woord krijgt een eigen herhaalplanning
  const wl=await p.evaluate(()=>{ S.wl={}; S.lo={W5x:1}; startOefen({modus:'ld',niv:5,ld:'W5.woordenlijn-schooltaal'}); let it=Q.it; if(it.vorm==='koppel'){ it=maakItem(it.ld,{trede:3,vorm:'mc',bron:'oefen'}); Q.it=it }
    const w=it.v.e.w; verwerk(it,{goed:true,zeker:true,gegeven:w,juist:w}); const a=Object.assign({},S.wl[w]);
    verwerk(it,{goed:false,zeker:true,gegeven:'x',juist:w}); const b=Object.assign({},S.wl[w]); return {a,b,tekst:LD[it.ld].goedUitleg(it.v)} });
  ok(wl.a.s===0&&wl.a.d>Date.now()+20*3600e3,'goed: het woord komt morgen terug');
  ok(wl.b.s===-1&&wl.b.d<Date.now()+3600e3,'fout: het woord komt dezelfde dag terug');
  ok(await p.evaluate(()=>{ const w=LD['W5.woordenlijn-schooltaal'].lijst[0].w; S.wl={[w]:{s:1,d:0,n:2}}; let n=0; for(let i=0;i<20;i++){ const it=maakItem('W5.woordenlijn-schooltaal',{trede:3,vorm:'mc'}); if(it.v.e.w===w) n++ } return n>=8 }),'een woord dat aan de beurt is, komt vaker terug');
  // schrijfopdracht: voorbeeld, zelf schrijven, nakijken met de checklist
  await p.evaluate(()=>{ S.ld={}; S.lo={'Z5.schrijfopdracht':1}; startOefen({modus:'ld',niv:5,ld:'Z5.schrijfopdracht'}); if(Q.it.vorm!=='opdracht') toonItem(maakItem('Z5.schrijfopdracht',{trede:3,vorm:'opdracht',bron:'oefen'})) }); await p.waitForTimeout(300);
  // schrijfaanpak (22-12): eerst twee teksten vergelijken; het open voorbeeld vervalt, plannen/schrijven/Controleer komen daarna
  ok(await p.locator('#vglStap').isVisible()&&!(await p.locator('#eigen').isVisible())&&!(await p.locator('#kCheck').isVisible()),'schrijfopdracht: eerst vergelijken, schrijfvak en Controleer nog verborgen');
  await p.evaluate(()=>{ vglKies(vglLetter(Q.it.v,true)); vglPunt(Q.it.opdr.zwakMist) }); await p.waitForTimeout(100);
  ok(await p.locator('#eigen').isVisible()&&await p.locator('#kCheck').isVisible(),'schrijfopdracht: na het vergelijken een schrijfvak en Controleer');
  await p.locator('#kCheck').click(); await p.waitForTimeout(100);
  ok(await p.locator('#opdrCheck').isHidden(),'te korte tekst: nog geen checklist');
  await p.fill('#eigen','Ik vind dat er een dag zonder huiswerk moet komen, want dan heb je tijd om te sporten. Bovendien ben je dan uitgerust. Toch kan huiswerk soms helpen. Daarom vind ik één dag zonder huiswerk goed. Ook kun je dan afspreken met vrienden of muziek maken. Natuurlijk moet je wel blijven oefenen voor toetsen, maar dat kan op de andere dagen. Zo blijft er genoeg tijd over voor andere dingen.');
  await p.locator('#kCheck').click(); await p.waitForTimeout(100);
  ok(await p.locator('#opdrCheck').isVisible(),'na het schrijven: zelf nakijken met de checklist');
  ok(await p.locator('#plan').count()===1&&/Stap 1/.test(await p.locator('.opdrstap').innerText()),'stap 1: eerst plannen (steekwoorden, mag leeg)');
  ok(/\d+ woorden/.test(await p.locator('#opdrTel').innerText()),'woorden tellen tijdens het schrijven');
  ok(/Check van de app/.test(await p.locator('#opdrApp').innerText()),'na het schrijven: gratis check van de app (telt niet mee)');
  ok(await p.evaluate(()=>!JSON.stringify(S).includes('dag zonder huiswerk')&&!JSON.stringify(localStorage).includes('dag zonder huiswerk')),'de tekst van het kind wordt nergens bewaard');
  ok(await p.evaluate(()=>/hoofdletter/.test(opdrAppCheck('ik ga naar school. daarna ga ik spelen.',{check:['Ik gebruik volgordewoorden.'],min:5}))&&/eerst/.test(opdrAppCheck('Ik ga naar school. Ik speel.',{check:['Ik gebruik volgordewoorden, zoals eerst en daarna.'],min:3}))),'de check ziet ontbrekende hoofdletters en volgordewoorden');
  // 28-12 (Sander): bovenaan welke onderdelen erin moeten, een planvakje per onderdeel; "daarom" telt als conclusiewoord
  ok(await p.evaluate(()=>{ const kp=opdrKaartPlan(Q.it.opdr,Q.it.ld); return kp.kaart.length>0&&document.querySelectorAll('.opdrkaart li').length===kp.kaart.length&&document.querySelectorAll('.planveld').length===kp.plan.length }),'schrijfopdracht: onderdelen bovenaan en een planvakje per onderdeel');
  ok(await p.evaluate(()=>{ const mis=[]; for(const id in OPDR_TAKEN){ const kort=/^Z[34]\./.test(id)||/spreek/.test(id); for(const o of OPDR_TAKEN[id]){
      if(kort) opdrDelen(o).forEach(d=>{ if(!(d in PLAN_LABEL)) mis.push(d) });
      const kp=opdrKaartPlan(o,id); if(!kp.plan.length) mis.push('leeg plan '+id);
      if(kort) kp.kaart.concat(kp.plan).forEach(l=>{ if(l.split(/\s+/).length>8) mis.push('te lang: '+l) });
      if(o.soort==='spreek') kp.plan.forEach(l=>{ if(/^Ik (bleef|praatte|sprak|gaf|zei|vertelde)\b/.test(l)) mis.push('verleden tijd: '+l) }) } }
    if(mis.length) console.log(mis.slice(0,10)); return !mis.length }),'schrijfopdracht groep 3-4 en spreken: korte labels (max 8 woorden) op de kaart en in het plan');
  ok(await p.evaluate(()=>{ const o=OPDR_TAKEN['Z11.schrijfopdracht'].concat(OPDR_TAKEN['Z9.schrijfopdracht']).find(o=>o.check.some(c=>/sterke en zwakke punten|positieve en negatieve punten/.test(c)));
    return !o||opdrKaartPlan(o,'Z11.schrijfopdracht').plan.some(l=>/punten/.test(l)) }),'"sterke en zwakke punten" is inhoud en staat in het plan');
  ok(await p.evaluate(()=>{ const o={check:['Ik eindig met een conclusie, bijvoorbeeld met "daarom".'],min:5};
    return !/daarom|kortom/.test(opdrAppCheck('Het regent vandaag. Daarom blijf ik binnen.',o))&&/daarom/.test(opdrAppCheck('Het regent vandaag. Ik blijf binnen.',o)) }),'check van de app: "daarom" telt als conclusie, en de app noemt het woord uit de checklist');
  ok(await p.evaluate(()=>{ const e=$('#eigen'); e.disabled=false; e.value='Het regent. dus ik blijf binnen.'; opdrTel(); const a=$('#opdrApp').innerText; e.value='Het regent. Dus ik blijf binnen.'; opdrTel(); return /hoofdletter/.test(a)&&!/hoofdletter/.test($('#opdrApp').innerText) }),'check van de app volgt de tekst na verbeteren');
  const vk=p.locator('#opdrCheck input'); for(let i=0;i<await vk.count()-1;i++) await vk.nth(i).check();
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/schrijfopdracht.png',fullPage:true});
  await p.locator('#kCheck').click(); await p.waitForTimeout(200);
  ok(/Verbeter nu één punt/.test(await p.locator('#qfb').innerText())&&await p.locator('#qfb li').count()===1&&!(await p.locator('#eigen').isDisabled()),'niet alles afgevinkt: eerst één punt verbeteren, tekst weer bewerkbaar');
  ok(await p.evaluate(()=>!Q.klaar),'nog niet nagekeken na de eerste checklist');
  await p.fill('#eigen',(await p.inputValue('#eigen'))+' Ik heb nog een zin toegevoegd.'); await vk.nth(await vk.count()-1).check();
  await p.locator('#kCheck').click(); await p.waitForTimeout(200);
  ok(/Goed verbeterd/.test(await p.locator('#qfb').innerText())&&await p.evaluate(()=>Q.klaar),'na het verbeteren: opnieuw nagekeken, goed verbeterd');
  // stap 4 terugkijken (kerndoel 5A): één punt voor de volgende keer, alleen op dit scherm
  ok(await p.locator('#terugblik').count()===1&&/Dit ging goed/.test(await p.locator('#terugblik').innerText()),'stap 4: terugkijken met wat goed ging');
  await p.locator('.tbkeuze button').first().click(); await p.fill('#tbVolgende','GEHEIMTEKST terugblik');
  ok(await p.evaluate(()=>!JSON.stringify(S).includes('GEHEIMTEKST')&&!Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('GEHEIMTEKST'))),'terugblik wordt niet bewaard');
  ok(await p.evaluate(()=>maakItem('Z5.schrijfopdracht',{trede:3,vorm:'opdracht',bron:'toets'}).vorm)==='mc','in een toets wordt de opdracht een meerkeuzevraag');
  // letters groep 3 in de volgorde van school: eerst i k m s p, dan aa r e v n, ...
  ok(await p.evaluate(()=>LEESBLOKKEN[0].nieuw.join(' ')==='i k m s p'&&LEESBLOKKEN[1].nieuw.join(' ')==='aa r e v n'),'letterblokken in de schoolvolgorde');
  const lt=await p.evaluate(()=>{ S.niv=1; S.ld={}; S.lo={L0x:1}; startOefen({modus:'ld',niv:1,ld:'L0.letters1'}); let it=Q.it; if(it.vorm!=='mc'){ it=maakItem('L0.letters1',{trede:3,vorm:'mc',bron:'oefen'}); toonItem(it) } return {ok:it.opties.every(o=>['i','k','m','s','p'].includes(o.t.replace(/<[^>]+>/g,'').trim())),n:it.opties.length} });
  ok(lt.ok&&lt.n===3,'letteroefening blok 1 gebruikt alleen i, k, m, s, p');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/letters-blok1.png',fullPage:true});
  // per letter bijhouden: na 3 keer goed is een letter geleerd en kleurt hij op de kaart
  const kaart=await p.evaluate(()=>{ S.lt={}; for(let i=0;i<3;i++) ['i','k'].forEach(l=>letterBij(l,true)); letterBij('m',true); return letterKaartHtml() });
  ok(/2 van de 34/.test(kaart)&&(kaart.match(/class="af"/g)||[]).length===2,'letterkaart per letter: i en k geleerd, m nog niet');
  ok(await p.evaluate(()=>{ letterBij('i',false); return !letterGeleerd('i') }),'een fout maakt de letter weer open');
  ok(await p.evaluate(()=>{ const it=maakItem('L0.letters1',{trede:3,vorm:'mc',bron:'oefen'}); toonItem(it); const n=Object.keys(S.lt).length; verwerk(it,{goed:true,zeker:true}); return S.lt[it.v.l].g>=1 }),'een antwoord in de letteroefening telt voor die letter');
  ok(await p.evaluate(()=>{ toonItem(maakItem('L0.letters1',{trede:3,vorm:'mc',bron:'oefen',seed:3})); return voorleesTekst().includes(Q.it.v.w) }),'Lees voor leest ook het woord bij het plaatje');
  ok(await p.evaluate(()=>{ S.lt={}; FEESTBLOKKEN.flatMap(b=>b.nieuw).forEach(l=>{ for(let i=0;i<3;i++) letterBij(l,true) }); return /Lettercertificaat/.test(letterKaartHtml())&&BADGES.find(b=>b.id==='letterfeest').test() }),'alle letters: lettercertificaat en letterfeest');
  await p.evaluate(()=>{ go('start') }); await p.waitForTimeout(300);
  await p.locator('text=Print je lettercertificaat').click(); await p.waitForTimeout(200);
  const pc=await p.locator('#printcert').innerText();
  ok(/Lettercertificaat/.test(pc)&&/au\s+ui\s+f\s+ei/.test(pc)&&/Naam: \.\.\./.test(pc),'printbaar certificaat met alle letters en een lege naamregel');
  if(process.env.FOTO) await p.screenshot({path:process.env.FOTO+'/certificaat.png',fullPage:true});
  await p.evaluate(()=>document.getElementById('printcert').remove());
  ok(!errs.length,'geen JavaScript-fouten'+(errs.length?': '+errs.join(' | '):''));
  await b.close(); console.log(fouten?`${fouten} fout(en)`:'Alles goed'); process.exit(fouten?1:0);
})();
