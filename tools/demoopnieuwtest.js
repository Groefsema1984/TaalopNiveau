// © 2026 Op Niveau. Schooldemo: met ?koppel=CODE&opnieuw=1 begint een proefleerling van een democode weer leeg;
// een echte leerling houdt zijn stand. Start eerst python3 -m http.server 8765, dan: node tools/demoopnieuwtest.js
const {chromium}=require('playwright');
const URL='http://127.0.0.1:'+(process.env.POORT||8765)+'/index.html';
let fouten=0; const ok=(v,t)=>{ if(!v){ fouten++; console.log('✗ '+t) } else console.log('✓ '+t) };
async function ronde(b,demo){
  const c=await b.newContext({viewport:{width:390,height:844}}); const errs=[];
  await c.route(/script\.google\.com|unsplash|texttospeech|op-niveau\.nl/,r=>r.abort());
  const staat={niv:4,klas:'groep 6',ld:{'S4.ww-tt':{n:9,b:80,tr:3}}};
  // koppel geeft de stand van de server; sync2 geeft alleen een stand terug als die van de server nieuwer is (hier niet)
  await c.route('https://pgdnappzbdlukhtjpkhk.supabase.co/**',r=>{ const koppel=/"actie":"koppel"/.test(r.request().postData()||'');
    r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(koppel?{ok:true,id:'k1',code:'X',naam:demo?'Demo':'Kim',klas:'groep 6',demo:demo||undefined,staat,toegang:{ok:true,tot:Date.now()+864e5}}:{ok:true,verwerkt:[]})}) });
  const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'?koppel=ABCD-EFGH'); await p.waitForTimeout(2500);
  ok(await p.evaluate(()=>S&&S.niv===4&&S.gezin),(demo?'demo':'echt')+': gekoppeld met stand van de server');
  ok(await p.evaluate(d=>!!S.demoAcc===d,demo),(demo?'demo':'echt')+': demoAcc '+(demo?'gezet':'niet gezet'));
  await p.goto(URL+'?koppel=ABCD-EFGH&opnieuw=1'); await p.waitForTimeout(2500);
  const na=await p.evaluate(()=>({niv:S.niv||0,id:S.id,ld:Object.keys(S.ld||{}).filter(k=>k==='S4.ww-tt').length}));
  if(demo) ok(na.id==='k1'&&!na.niv&&!na.ld,'demo + ?opnieuw=1: opnieuw gekoppeld en weer leeg ('+JSON.stringify(na)+')');
  else ok(na.niv===4&&na.ld>0,'echte leerling + ?opnieuw=1: stand blijft ('+JSON.stringify(na)+')');
  // schooldemo: de schoolleider kiest een groep op het startscherm (?groep=N); alleen een democode volgt die groep
  await p.goto(URL+'?koppel=ABCD-EFGH&opnieuw=1&groep=4'); await p.waitForTimeout(2500);
  const k=await p.evaluate(()=>S.klas);
  if(demo) ok(k==='groep 4','demo + ?groep=4: proefleerling zit in groep 4 ('+k+')');
  else ok(k==='groep 6','echte leerling + ?groep=4: klas blijft van de server ('+k+')');
  ok(!errs.length,(demo?'demo':'echt')+': geen fouten '+errs.join(' | '));
  await c.close();
}
(async()=>{ const b=await chromium.launch(); await ronde(b,true); await ronde(b,false); await b.close();
  console.log(fouten?fouten+' fout(en)':'Demo opnieuw: alles goed'); process.exit(fouten?1:0) })();
