// Taal op Niveau © 2026 Op Niveau. Test "Lees mee" (grote ronde 22-12, groep 3-5): eerst luisteren, dan zelf hardop lezen, dan één vraag.
// Deel 1 (zonder browser): L1-L3.leesmee bestaan, hebben genoeg teksten en elke vraag heeft één goed antwoord.
// Deel 2 (browser): bij oefenen eerst de stappen, de vraag en Zeker/Gok pas na "Ik heb het hardop gelezen"; de zin die je hoort licht op;
// in een toets is het een gewone leesvraag zonder stappen. Er wordt niets opgenomen (de app vraagt nooit om de microfoon).
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/leesmeetest.js
const fs=require('fs'),path=require('path'),vm=require('vm');
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;globalThis.LEESMEE_POOL=LEESMEE_POOL;',ctx,{filename:'alles.js'});
for(const niv of [1,2,3]){
  const ld=ctx.LDS.find(l=>l.id===`L${niv}.leesmee`);
  ok(ld&&ld.niv===niv&&ld.sub==='vloeiend',`L${niv}.leesmee bestaat op niveau ${niv}`);
  ok(ctx.LEESMEE_POOL[niv].length>=8,`L${niv}.leesmee heeft genoeg vragen (${ctx.LEESMEE_POOL[niv].length})`);
  let goed=true, zinnen=true;
  for(let s=1;s<=60;s++){ const it=ctx.maakItem(`L${niv}.leesmee`,{seed:s,trede:3,vorm:'mc'});
    if(it.opties.filter(o=>o.goed).length!==1) goed=false;
    if(!/class="lmzin"/.test(it.tekst||'')) zinnen=false; }
  ok(goed,`L${niv}.leesmee: elke vraag heeft precies één goed antwoord`);
  ok(zinnen,`L${niv}.leesmee: de tekst staat in losse zinnen (om op te lichten)`);
}
(async()=>{
  const {chromium}=require('playwright');
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1000,height:900}});
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await c.route(/unsplash|script\.google\.com|supabase/,r=>r.abort());
  await p.addInitScript(()=>{ if(!localStorage.getItem('taalniveau-v1')) localStorage.setItem('taalniveau-v1',JSON.stringify({id:'T-1',code:'123456',naam:'Test',klas:'groep 3',niv:1,max:1,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()}));
    // microfoon: de app mag er nooit om vragen
    window.__mic=0; try{ if(navigator.mediaDevices) navigator.mediaDevices.getUserMedia=()=>{ window.__mic++; return Promise.reject(new Error('nee')) } }catch(e){} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800);
  let gevonden=false;
  for(let i=0;i<80&&!gevonden;i++){ await p.evaluate(()=>{ S.ld['L1.leesmee']=Object.assign({n:0,b:0},S.ld['L1.leesmee']||{},{n:5}); S.lo=Object.assign(S.lo||{},{'L1.leesmee':1}); startOefen({modus:'ld',niv:1,ld:'L1.leesmee'}) }); await p.waitForTimeout(40);
    gevonden=await p.evaluate(()=>Q&&Q.it&&Q.it.ld==='L1.leesmee'&&Q.it.vorm==='mc') }
  ok(gevonden,'L1.leesmee komt in beeld bij oefenen');
  if(gevonden){
    ok(await p.locator('#lmStap').isVisible(),'eerst staan de stappen: luisteren, dan zelf hardop lezen');
    ok(await p.locator('#lmRest').isHidden()&&!(await p.locator('.zekerknop').isVisible()),'de vraag en Zeker/Gok komen pas na het hardop lezen');
    // luisteren: stem nagebootst, kijk of elke zin om de beurt oplicht
    const licht=await p.evaluate(async()=>{ const gezien=[]; const echt=aoedeLees;
      aoedeLees=async()=>{ gezien.push($$('#qbody .lmzin').findIndex(s=>s.classList.contains('aan'))) };
      await leesMeeLuister(); aoedeLees=echt; return {gezien,n:$$('#qbody .lmzin').length,uit:$$('#qbody .lmzin.aan').length} });
    ok(licht.n>1&&licht.gezien.length===licht.n&&licht.gezien.every((x,i)=>x===i)&&licht.uit===0,`luisteren: elke zin licht om de beurt op (${licht.gezien.join(',')} van ${licht.n})`);
    // stem faalt (geen internet, dagrem): het oplichten stopt na de eerste zin
    const faal=await p.evaluate(async()=>{ const gezien=[]; const echt=aoedeLees;
      aoedeLees=async()=>{ gezien.push($$('#qbody .lmzin').findIndex(s=>s.classList.contains('aan'))); melding('Voorlezen lukt nu even niet. Probeer het zo nog eens.',10) };
      await leesMeeLuister(); aoedeLees=echt; return {gezien,uit:$$('#qbody .lmzin.aan').length} });
    ok(faal.gezien.length===1&&faal.uit===0,`stem faalt: oplichten stopt (${faal.gezien.length} zin, ${faal.uit} nog aan)`);
    // stem met wachttijd: per zin blijft dezelfde zin aan tot de stem klaar is
    const traag=await p.evaluate(async()=>{ const goed=[]; const echt=aoedeLees;
      aoedeLees=async()=>{ const k=$$('#qbody .lmzin').findIndex(s=>s.classList.contains('aan')); await new Promise(r=>setTimeout(r,200)); goed.push($$('#qbody .lmzin').findIndex(s=>s.classList.contains('aan'))===k) };
      await leesMeeLuister(); aoedeLees=echt; return goed });
    ok(traag.length>1&&traag.every(Boolean),'stem met 200 ms per zin: de goede zin blijft aan');
    await p.locator('#lmKlaar').click(); await p.waitForTimeout(100);
    ok(await p.locator('.lmgoed').isVisible(),'na hardop lezen: "Goed gedaan" als gewone tekst');
    ok(await p.locator('#lmRest').isVisible()&&await p.locator('.zekerknop').isVisible(),'na "Ik heb het hardop gelezen" verschijnen de vraag en Zeker/Gok');
    const v=await p.evaluate(()=>voorleesTekst());
    ok(v.length>20,'voorlezen werkt bij deze vraag');
    // toets: gewone leesvraag zonder stappen
    await p.evaluate(()=>{ SES.soort='toets'; toonItem(maakItem('L1.leesmee',{seed:3,trede:3,vorm:'mc',bron:'toets'})) }); await p.waitForTimeout(100);
    ok(await p.locator('#lmStap').count()===0&&await p.locator('.optie').first().isVisible(),'in een toets: gewone leesvraag zonder de stappen');
  }
  ok(await p.evaluate(()=>window.__mic)===0,'de app vraagt nooit om de microfoon (er wordt niets opgenomen)');
  ok(!errs.length,'geen fouten in de pagina'+(errs.length?': '+errs.slice(0,2).join(' | '):''));
  await b.close();
  console.log(fouten?`✗ ${fouten} fout(en)`:'Lees mee werkt');
  process.exit(fouten?1:0);
})();
