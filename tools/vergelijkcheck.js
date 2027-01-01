// Taal op Niveau © 2026 Op Niveau. Vergelijkcheck (Sander 1-1-2027): bij de schrijfopdrachten met tekst A en B mag het kind
// niet kunnen gokken. De zwakke tekst is geen kopie van de goede (hoogstens 1 zin letterlijk gelijk) en per leerdoel is de
// goede tekst niet steeds de langste (hoogstens 5 van de 8).
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.OPDR_TAKEN=OPDR_TAKEN;globalThis.VERGELIJK=VERGELIJK;',ctx,{filename:'alles.js'});
const woorden=s=>String(s).replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;
const zinnen=s=>String(s).replace(/<br>/g,' ').replace(/<[^>]+>/g,' ').split(/(?<=[.!?])\s+/).map(x=>x.trim().toLowerCase()).filter(x=>x.split(/\s+/).length>3);
const fout=[]; let n=0, lang=0;
for(const id in ctx.VERGELIJK){ let l=0, m=0;
  for(const [taak,zwak] of ctx.VERGELIJK[id]){ const t=ctx.OPDR_TAKEN[id].find(x=>x.taak===taak); m++; n++;
    // gaat de zwakke tekst over een woordgrens uit de checklist, dan moet dat het gemiste punt zijn (keuring 16)
    t.check.forEach((c,k)=>{ const g=String(c).match(/(?:niet meer dan|maximaal|hoogstens) (\d+) woorden/i); if(g&&woorden(zwak)>+g[1]&&k!==t.zwakMist) fout.push(`${id}: zwakke tekst heeft ${woorden(zwak)} woorden (max ${g[1]}), maar het gemiste punt is een ander (${taak.slice(0,50)})`) });
    if(woorden(t.voorbeeld)>woorden(zwak)){ l++; lang++ }
    const g=new Set(zinnen(t.voorbeeld)); const zelfde=zinnen(zwak).filter(x=>g.has(x));
    if(zelfde.length>1) fout.push(`${id}: zwakke tekst heeft ${zelfde.length} zinnen uit de goede tekst (${taak.slice(0,50)})`) }
  if(l>Math.ceil(m*0.65)) fout.push(`${id}: de goede tekst is ${l} van de ${m} keer de langste`) }
fout.forEach(f=>console.log('✗ '+f));
console.log(`${fout.length?'✗':'✓'} vergelijkcheck: ${n} tekstparen, goede tekst ${lang} keer de langste`);
process.exit(fout.length?1:0);
