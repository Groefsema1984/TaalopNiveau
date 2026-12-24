// Taal op Niveau © 2026 Op Niveau. Saboteurspreiding (checkronde 17-12, M55): de fout mag niet steeds in dezelfde zin staan,
// anders leert een kind waar hij zit. Per saboteur-leerdoel staat de fout in hoogstens de helft van de teksten in dezelfde zin.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
let fout=0, n=0;
for(const ld of ctx.LDS){ if(!/\.saboteur$/.test(ld.id)) continue; const d={}, zien=new Set();
  for(let s=1;s<=600;s++){ let it; try{ it=ctx.maakItem(ld.id,{seed:s*31}) }catch(e){ continue } if(!it||!it.sab) continue; const k=it.sab.stappen.join('|'); if(zien.has(k)) continue; zien.add(k); d[it.sab.fout]=(d[it.sab.fout]||0)+1 }
  n++; const max=Math.max(...Object.values(d)); if(zien.size&&max>zien.size/2){ fout++; console.log(`✗ ${ld.id}: de fout staat ${max} van de ${zien.size} keer in dezelfde zin`, JSON.stringify(d)) } }
console.log(fout?`✗ saboteurspreiding: ${fout} leerdoelen`:`✓ saboteurspreiding: ${n} leerdoelen, de fout staat nergens in meer dan de helft van de teksten in dezelfde zin`);
process.exit(fout?1:0);
