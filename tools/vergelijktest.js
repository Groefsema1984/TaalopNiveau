// Taal op Niveau © 2026 Op Niveau. Test schrijfaanpak (grote ronde 22-12): eerst twee teksten vergelijken, dan zelf schrijven.
// Deel 1 (zonder browser): elke schrijfopdracht heeft een zwakkere tekst die precies één zichtbaar punt van de checklist mist,
// en de vergelijkvraag in toetsen heeft één goed antwoord. Deel 2 (browser): de vergelijkstap in de echte opdracht.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/vergelijktest.js
const fs=require('fs'),path=require('path'),vm=require('vm');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;globalThis.OPDR_TAKEN=OPDR_TAKEN;',ctx,{filename:'alles.js'});
const {LDS,maakItem,OPDR_TAKEN}=ctx;
let n=0,zonder=[];
for(const id in OPDR_TAKEN) for(const t of OPDR_TAKEN[id]){ if(t.soort==='spreek') continue; n++; if(!t.zwak) zonder.push(id+': '+t.taak.slice(0,40)) }
ok(n>0&&!zonder.length,`elke schrijfopdracht heeft een zwakkere tekst om te vergelijken (${n})`+(zonder.length?' mist: '+zonder.slice(0,3).join(' | '):''));
let vgl=0,slecht=[];
for(const ld of LDS){ if(!ld.opdrachtLd||/spreek/.test(ld.id)) continue;
  for(let i=0;i<40;i++){ const it=maakItem(ld.id,{seed:3+i*7919,trede:3,vorm:'mc'}); if(!it||it.vorm!=='mc'||!it.v||!it.v.vgl) continue; vgl++;
    const g=it.opties.filter(o=>o.goed); if(g.length!==1||it.opties.length<3||!/Wat ontbreekt er in tekst [AB]\?/.test(it.vraag)||(it.vraag.match(/class="leestekst"/g)||[]).length!==3) slecht.push(ld.id) } }
ok(vgl>50&&!slecht.length,`vergelijkvraag in toetsen: één goed antwoord, twee teksten en de opdracht (${vgl} vragen)`+(slecht.length?' fout bij '+slecht.slice(0,3).join(','):''));
(async()=>{
  const {chromium}=require('playwright');
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1000,height:900}});
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
  await p.addInitScript(()=>{ if(!localStorage.getItem('taalniveau-v1')) localStorage.setItem('taalniveau-v1',JSON.stringify({id:'T-1',code:'123456',naam:'Test',klas:'groep 7',niv:5,max:5,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800);
  let gevonden=false;
  for(let i=0;i<80&&!gevonden;i++){ await p.evaluate(()=>{ S.ld['Z5.schrijfopdracht']=Object.assign({n:0,b:0},S.ld['Z5.schrijfopdracht']||{},{n:5}); startOefen({modus:'ld',niv:5,ld:'Z5.schrijfopdracht'}) }); await p.waitForTimeout(40);
    gevonden=await p.evaluate(()=>Q&&Q.it&&Q.it.vorm==='opdracht') }
  ok(gevonden,'Z5.schrijfopdracht: de echte opdracht komt in beeld');
  if(gevonden){
    ok(await p.locator('#vglStap').isVisible()&&await p.locator('#vglStap .vgltekst').count()===2,'eerst staan er twee teksten om te vergelijken');
    ok(await p.locator('#opdrRest').isHidden()&&await p.locator('#kCheck').isHidden(),'plannen, schrijven en Controleer komen pas na het vergelijken');
    const info=await p.evaluate(()=>({goed:vglLetter(Q.it.v,true),mist:Q.it.opdr.zwakMist}));
    await p.locator(`#vglKies button:has-text("Tekst ${info.goed} is beter")`).click();
    ok(/is beter/.test(await p.locator('#vglFb').innerText())&&await p.locator('#vglWaarom').isVisible(),'na de keuze: terugkoppeling en de vraag wat er mist');
    await p.locator(`#vglWaarom button[onclick="vglPunt(${info.mist})"]`).click();
    ok(/Goed gezien!/.test(await p.locator('#vglFb').innerText()),'het goede punt kiezen geeft "Goed gezien!"');
    ok(await p.locator('#opdrRest').isVisible()&&await p.locator('#kCheck').isVisible(),'daarna verschijnen plannen, schrijven en Controleer');
    const v=await p.evaluate(()=>voorleesTekst());
    ok(/Tekst A/.test(v)&&!/vergelijk, plan.*vergelijk, plan/.test(v),'voorlezen leest de vergelijkstap één keer voor');
  }
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.slice(0,2).join(' | '):''));
  await b.close();
  console.log(fouten?`✗ ${fouten} fout(en)`:'Schrijfaanpak met vergelijken werkt');
  process.exit(fouten?1:0);
})();
