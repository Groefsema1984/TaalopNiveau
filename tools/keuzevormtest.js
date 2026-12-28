// Taal op Niveau © 2026 Op Niveau. Keuzevormtest (ronde 28-12, keuring 16):
// 1) Woordenschat-meerkeuze (W*.context en woordenlijn) mag niet op te lossen zijn met alleen de beginletter:
//    geen open plek met beginletter in de vraag, en keuzes van één woord beginnen niet allemaal met dezelfde letter.
// 2) S12.leestekens wordt nooit "Typ de zin goed over" (zonder de zin zelf is de vraag niet eerlijk na te kijken).
// Gebruik: node tools/keuzevormtest.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.maakItem=maakItem;globalThis.LD=LD;',ctx,{filename:'alles.js'});
const {maakItem,LD}=ctx;
const kaal=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
let fout=0, mc=0, s12=0;
const meld=(...a)=>{ if(fout<20) console.log('✗',...a); fout++ };
for(const id of Object.keys(LD)){
  const ws=/^W\d+\.context$/.test(id)||LD[id].woordenlijn;
  if(!ws&&id!=='S12.leestekens') continue;
  for(let s=0;s<90;s++){ let it; const vorm=id==='S12.leestekens'?['mc','open',undefined][s%3]:'mc'; try{ it=maakItem(id,{seed:s*104729+11,trede:3,vorm}) }catch(e){ break }
    if(id==='S12.leestekens'){ s12++; if(/Typ de zin goed over/i.test(kaal(it.vraag))) meld(id,'wordt "Typ de zin goed over":',kaal(it.vraag).slice(0,80)); continue }
    if(it.vorm!=='mc'||!it.opties) continue; mc++;
    const v=kaal(it.vraag);
    if(/[a-zà-ÿ]…|\b[a-z]\.\.\./i.test(v)) meld(id,'open plek met beginletter in een keuzevraag:',v.slice(0,90));
    const eerste=new Set(it.opties.map(o=>kaal(o.t).charAt(0).toLowerCase()));
    if(it.opties.length>=3&&eerste.size===1&&it.opties.every(o=>!/\s/.test(kaal(o.t)))) meld(id,'alle keuzes beginnen met dezelfde letter:',it.opties.map(o=>kaal(o.t)).join(' / ').slice(0,90));
  }
}
if(fout){ console.log(`✗ keuzevormtest: ${fout} meldingen`); process.exit(1) }
console.log(`✓ keuzevormtest: ${mc} woordenschat-keuzevragen zonder beginletter-hint, S12.leestekens ${s12}x zonder overtypen`);
