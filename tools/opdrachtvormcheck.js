// Taal op Niveau © 2026 Op Niveau. Opdrachtvormcheck: de opdracht past bij de vorm van de vraag.
// Bij meerkeuze mag de opdracht niet "Schrijf", "Typ" of "Vul in" zeggen:
// het kind schrijft dan niets, het kiest. Bij een invulvak mag de opdracht niet "Kies" of "Tik aan" zeggen.
// Aanleiding: scan opdracht-vorm 25-12 (Sander vond "Kies of schrijf" bij Engels). Gebruik: node tools/opdrachtvormcheck.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;globalThis.vormen=vormen;',ctx,{filename:'alles.js'});
const {LDS,maakItem,vormen}=ctx;
const kaal=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
const KIES=/^(schrijf|typ|vul in)\b/i, SCHRIJF=/^(kies|tik .*aan)\b/i;
const fout=new Map();
for(const ld of LDS){
  let vs=[]; try{ vs=vormen(ld) }catch(e){}
  if(ld.opties&&!vs.includes('mc')) vs=vs.concat('mc');
  for(const vorm of vs.filter(v=>['mc','open'].includes(v))){   // v3: het kind schrijft eerst zelf, dus "Schrijf" klopt daar
    for(let s=0;s<30;s++){
      let it; try{ it=maakItem(ld.id,{seed:s*7919+17,trede:3,vorm}) }catch(e){ break }
      if(it.vorm!==vorm) continue;
      const q=kaal(vorm==='v3'&&it.v3?it.v3.vraag:it.vraag);
      const slecht=vorm==='open'?SCHRIJF.test(q):KIES.test(q);
      if(slecht){ const k=ld.id+' ('+vorm+')'; if(!fout.has(k)) fout.set(k,q.slice(0,110)) }
    }
  }
}
for(const [k,q] of fout) console.log('✗',k,'|',q);
if(fout.size){ console.log(`✗ ${fout.size} leerdoel(en): de opdracht past niet bij de vorm (keuzes: "Kies …" of een vraag; invulvak: "Schrijf/Typ …").`); process.exit(1) }
console.log('✓ opdrachtvormcheck: elke opdracht past bij de vorm (keuzes of invulvak)');
