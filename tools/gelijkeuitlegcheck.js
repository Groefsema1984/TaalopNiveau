// Taal op Niveau © 2026 Op Niveau. Gelijke-uitlegcheck (keuring 23-12): binnen één meerkeuzevraag krijgt elke foute keuze
// een eigen uitleg. Schema's, woorden lezen en L1-L4 hoofdzaak/verbanden/kritisch/fictie moeten op 0 staan. Voor de
// andere leerdoelen staat in tools/gelijkeuitleg-basis.json per leerdoel hoeveel VRAGEN (niet keuzes) nog een dubbele
// uitleg hebben: komt er een vraag met dubbele uitleg bij, dan wordt de check rood. Per vraag opslaan kan niet: de
// woordbetekenis-generatoren maken tienduizenden vragen (dat werd een bestand van 10 MB). Per leerdoel worden seeds getrokken tot er
// 400 achter elkaar geen nieuwe vraag meer opleveren (hoogstens 4000), zodat bijna de hele pool wordt gezien.
// Gebruik: node tools/gelijkeuitlegcheck.js [--basis]   (--basis schrijft de huidige stand als nieuwe basislijst)
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
const NUL=/^(L\d+\.schema|L[1-3]\.woordlezen|L[1-4]\.(hoofdzaak|verbanden|kritisch|fictie))$/;
const nu={}; let vragen=0;
for(const ld of ctx.LDS){ const zien=new Set(); let leeg=0;
  for(let s=1;s<=4000&&leeg<400;s++){ let it; try{ it=ctx.maakItem(ld.id,{seed:s*7919,vorm:'mc'}) }catch(e){ leeg++; continue } if(!it||!it.opties){ leeg++; continue }
    const q=String(it.vraag).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()+' ['+it.opties.map(o=>String(o.t).replace(/<[^>]+>/g,'')).sort().join('|')+']';
    if(zien.has(q)){ leeg++; continue } zien.add(q); leeg=0; vragen++;
    const f=it.opties.filter(o=>!o.goed&&o.fb).map(o=>String(o.fb)); const dub=f.length-new Set(f).size; if(dub>0) nu[ld.id+' | '+q.slice(0,160)]=dub } }
const bestand=path.join(__dirname,'gelijkeuitleg-basis.json');
const telLd=o=>{ const t={}; for(const k of Object.keys(o)){ const id=k.split(' | ')[0]; t[id]=(t[id]||0)+o[k] } return t };
const perLd=o=>{ const t={}; for(const k of Object.keys(o)){ const id=k.split(' | ')[0]; if(!NUL.test(id)) t[id]=(t[id]||0)+1 } return t };
if(process.argv.includes('--basis')){ const b=perLd(nu); fs.writeFileSync(bestand,JSON.stringify(b,null,1)+'\n'); console.log('basislijst geschreven:',Object.keys(b).length,'leerdoelen,',Object.values(b).reduce((x,y)=>x+y,0),'vragen'); process.exit(0) }
const basis=fs.existsSync(bestand)?JSON.parse(fs.readFileSync(bestand,'utf8')):{};
const fout=[]; const nuLd=perLd(nu);
for(const [k,v] of Object.entries(nu)) if(NUL.test(k.split(' | ')[0])) fout.push(`${k}: ${v}x dezelfde uitleg (moet 0 zijn)`);
for(const [id,n] of Object.entries(nuLd)) if(n>(basis[id]||0)){ const vb=Object.keys(nu).filter(k=>k.startsWith(id+' | ')).slice(0,2).join(' ; '); fout.push(`${id}: ${n} vragen met dubbele uitleg, basislijst ${basis[id]||0} (bv. ${vb})`) }
const totaal=Object.values(nuLd).reduce((a,b)=>a+b,0), btot=Object.values(basis).reduce((a,b)=>a+b,0);
if(fout.length){ console.log(fout.slice(0,30).join('\n')); console.log(`✗ gelijkeuitlegcheck: ${fout.length} meldingen`); process.exit(1) }
console.log(`✓ gelijkeuitlegcheck: ${vragen} vragen bekeken; 0 dubbele uitleg bij schema's, woorden lezen en L1-L4 hoofdzaak/verbanden/kritisch/fictie; elders ${totaal} vragen met dubbele uitleg (basislijst ${btot})`+(totaal<btot?'. Lager dan de basislijst: draai node tools/gelijkeuitlegcheck.js --basis':''));
