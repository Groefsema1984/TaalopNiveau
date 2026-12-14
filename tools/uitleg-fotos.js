// Taal op Niveau © 2026 Op Niveau. Schermafbeeldingen voor de uitlegpagina (uitleg/), uit de echte app.
// Start eerst: python3 -m http.server 8765 --bind 127.0.0.1 (in de hoofdmap), dan: node tools/uitleg-fotos.js
// Demo-profiel (DEMO6 of demoStart): er gaat niets naar een server. Elke foto is 1440x960.
const {chromium}=require('playwright'); const fs=require('fs'); const path=require('path');
const BASE=process.env.BASE||'http://127.0.0.1:8765'; const UIT=path.join(__dirname,'..','uitleg');
(async()=>{
  const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:960,height:640},deviceScaleFactor:1.5});
  await c.route(/unsplash|script\.google|elevenlabs|supabase|texttospeech|op-niveau\.nl/,r=>r.abort());
  await c.addInitScript(()=>{ try{ window.speechSynthesis&&(window.speechSynthesis.speak=()=>{}) }catch(e){} });
  const p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(BASE+'/index.html?school=geen'); await p.waitForTimeout(800);
  await p.evaluate(()=>{ try{localStorage.clear()}catch(e){} ; try{ go('pilotWelkom') }catch(e){} }); await p.waitForTimeout(300);
  if(await p.locator('#pCode').count()){ await p.fill('#pCode','DEMO6'); await p.fill('#pNaam','Noor'); await p.check('#pToe'); await p.click('#pStart') }
  else await p.evaluate(()=>{ demoStart(); S.naam='Noor'; S.klas='groep 6' });
  await p.waitForTimeout(400);
  // een kind in groep 6 dat al een tijdje oefent
  await p.evaluate(()=>{ SES=null; S.niv=4;S.max=4; S.diplomas={1:{tijd:Date.now()-60*864e5,score:88,poging:1},2:{tijd:Date.now()-40*864e5,score:85,poging:1},3:{tijd:Date.now()-20*864e5,score:82,poging:2}};
    for(const n of [1,2,3]) for(const l of LDS.filter(l=>l.niv===n)) S.ld[l.id]={b:90,n:6,tr:3,rij:3,frij:0,l:Date.now()-5*864e5,u:0};
    const bs=[72,55,64,40,80,50,68,58]; LDS.filter(l=>l.niv===4).forEach((l,j)=>{ S.ld[l.id]={b:bs[j%bs.length],n:5,tr:3,rij:1,frij:0,l:Date.now()-2*864e5,u:0} });
    S.week[weekId()]=38*60; S.tijd=(S.tijd||0)+9*3600; bewaar(false); go('home'); scrollTo(0,0) });
  await p.addStyleTag({content:'.melding{display:none!important} *{caret-color:transparent!important}'});
  await p.waitForTimeout(500);
  const foto=async f=>{ await p.waitForTimeout(400); await p.screenshot({path:path.join(UIT,f+'.png')}); console.log('✓',f) };
  const toon=async(id,opt)=>{ await p.evaluate(([id,opt])=>{ if(!SES) startOefen({modus:'slim'}); const it=maakItem(id,opt); if(opt.leeropdracht) it.leeropdracht=true; toonItem(it); scrollTo(0,0) },[id,opt]); await p.waitForTimeout(500) };
  await foto('dashboard');
  await toon('S4.ww-d',{seed:21,trede:3,vorm:'mc',bron:'nieuw',leeropdracht:true}); await foto('uitleg-vooraf');
  await toon('S4.ww-d',{seed:21,trede:3,vorm:'schema',bron:'oefen'}); await foto('schema');
  await toon('L4.letterlijk',{seed:5,trede:3,vorm:'tik'}); await foto('tekst-tik');
  await toon('Z3.bijvnw',{seed:4,trede:3,vorm:'tik'}); await foto('tikken');
  await toon('W4.relaties',{seed:3,trede:3,vorm:'koppel'}); await foto('koppelen');
  await toon('L0.blok3',{seed:2,trede:3}); await foto('leesblok');
  // fout antwoord: de uitleg waarom
  await toon('S4.ww-d',{seed:33,trede:3,vorm:'mc'});
  await p.evaluate(()=>{ const i=Q.it.opties.findIndex(o=>!o.goed&&o.fb); kiesOptie(i<0?Q.it.opties.findIndex(o=>!o.goed):i) });
  await p.locator('.zekerknop').first().click().catch(()=>{}); await p.waitForTimeout(600); await p.evaluate(()=>scrollTo(0,0)); await foto('waarom');
  await b.close();
  // png -> jpg
  for(const f of fs.readdirSync(UIT).filter(f=>f.endsWith('.png'))){ const s=path.join(UIT,f);
    require('child_process').execFileSync('python3',['-c','from PIL import Image;import sys;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=84)',s,s.replace(/\.png$/,'.jpg')]); fs.unlinkSync(s) }
})();
