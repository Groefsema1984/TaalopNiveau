// Taal op Niveau © 2026 Op Niveau. Rangcheck (keuring PR 159): bij nieuw materiaal mag het goede antwoord in hoogstens 40% van de
// vragen als enige het langst zijn (strenger dan lengtecheck, die alleen 'duidelijk langer' meet). Een koppelvorm geeft minstens 4 paren.
// Geldt voor de leerdoelen in STRENG; nieuwe leerdoelen komen erbij.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
const STRENG=/^L\d\.bronnen$/, GRENS=40;
const txt=x=>String(x).replace(/<[^>]+>/g,'').trim();
let fout=0, n=0;
for(const ld of ctx.LDS){ if(!STRENG.test(ld.id)) continue; n++; const zien=new Map();
  for(let s=1;s<=400;s++){ let it; try{ it=ctx.maakItem(ld.id,{seed:s*31,vorm:'mc'}) }catch(e){ continue } if(!it||it.vorm!=='mc'||!it.opties) continue;
    const k=txt(it.vraag); if(zien.has(k)) continue; const L=it.opties.map(o=>txt(o.t).length), g=it.opties.findIndex(o=>o.goed);
    zien.set(k, L[g]>Math.max(...L.filter((x,j)=>j!==g))) }
  const lang=[...zien.values()].filter(Boolean).length, pct=Math.round(100*lang/zien.size);
  if(pct>GRENS){ fout++; console.log(`✗ ${ld.id}: goed antwoord als enige het langst in ${lang} van ${zien.size} vragen (${pct}%, grens ${GRENS}%)`) }
  if(ld.koppel){ let min=99; for(let s=1;s<=50;s++){ const k=ld.koppel({}, ctx.rng?ctx.rng(s):{shuffle:a=>a.slice().sort(()=>Math.sin(s++)-.5)}); min=Math.min(min,k.paren.length) }
    if(min<4){ fout++; console.log(`✗ ${ld.id}: koppelvorm geeft soms maar ${min} paren (minstens 4)`) } } }
console.log(fout?`✗ rangcheck: ${fout} meldingen`:`✓ rangcheck: ${n} leerdoelen, goed antwoord nergens vaker dan ${GRENS}% als enige het langst, koppelvormen minstens 4 paren`);
process.exit(fout?1:0);
