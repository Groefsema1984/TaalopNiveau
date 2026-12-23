// Taal op Niveau © 2026 Op Niveau. Gelijke-uitlegcheck (keuring 23-12): binnen één meerkeuzevraag krijgt elke foute keuze
// een eigen uitleg. Schema's, woorden lezen en L1-L4 hoofdzaak/verbanden/kritisch/fictie moeten op 0 staan. Voor de
// andere leerdoelen staat het huidige aantal in tools/gelijkeuitleg-basis.json: dat mag alleen kleiner worden.
// Algemene zinnen ("Dat staat niet in de tekst.") tellen voorlopig wel mee in de basislijst.
// Gebruik: node tools/gelijkeuitlegcheck.js [--basis]   (--basis schrijft de huidige stand als nieuwe basislijst)
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
const NUL=/^(L\d+\.schema|L[1-3]\.woordlezen|L[1-4]\.(hoofdzaak|verbanden|kritisch|fictie))$/;
const per={}; const vb={};
for(const ld of ctx.LDS){ const zien=new Set(); for(let s=1;s<300;s++){ let it; try{ it=ctx.maakItem(ld.id,{seed:s*7919,vorm:'mc'}) }catch(e){ continue } if(!it||!it.opties) continue;
  const q=String(it.vraag).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); if(zien.has(q)) continue; zien.add(q);
  const f=it.opties.filter(o=>!o.goed&&o.fb).map(o=>String(o.fb)); if(new Set(f).size<f.length){ per[ld.id]=(per[ld.id]||0)+1; vb[ld.id]=vb[ld.id]||q.slice(-80) } } }
const bestand=path.join(__dirname,'gelijkeuitleg-basis.json');
if(process.argv.includes('--basis')){ const b={}; for(const [k,v] of Object.entries(per)) if(!NUL.test(k)) b[k]=v; fs.writeFileSync(bestand,JSON.stringify(b,null,1)+'\n'); console.log('basislijst geschreven:',Object.keys(b).length,'leerdoelen'); process.exit(0) }
const basis=fs.existsSync(bestand)?JSON.parse(fs.readFileSync(bestand,'utf8')):{};
const fout=[];
for(const [k,v] of Object.entries(per)){ if(NUL.test(k)) fout.push(`${k}: ${v} vragen met twee keer dezelfde uitleg (moet 0 zijn), bv. "${vb[k]}"`); else if(v>(basis[k]||0)) fout.push(`${k}: ${v} vragen met dezelfde uitleg, basislijst ${basis[k]||0}, bv. "${vb[k]}"`) }
const totaal=Object.values(per).reduce((a,b)=>a+b,0);
if(fout.length){ console.log(fout.join('\n')); console.log(`✗ gelijkeuitlegcheck: ${fout.length} leerdoelen te veel`); process.exit(1) }
console.log(`✓ gelijkeuitlegcheck: 0 bij schema's, woorden lezen en L1-L4; elders ${totaal} vragen (niet meer dan de basislijst)`);
