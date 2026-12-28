// Taal op Niveau © 2026 Op Niveau. Woordcontexttest: elk woord uit de woordenlijn van niveau 3-12 staat in drie zinnen
// en heeft twee zinnen waarin het niet goed gebruikt is (l10b- en l10c-woorden-context*.js). Controleert ook de leesnorm en de vraagsoort "gebruik het woord".
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.LD=LD;globalThis.maakItem=maakItem;globalThis.WL_CONTEXT=WL_CONTEXT;',ctx,{filename:'alles.js'});
let fout=0; const meld=m=>{ fout++; console.log('FOUT: '+m) };
const woorden={}; for(const l of ctx.LDS) if(l.woordenlijn) for(const e of l.lijst) woorden[e.w]={e,l};
const telW=z=>z.split(/\s+/).filter(Boolean).length;
for(const [w,c] of Object.entries(ctx.WL_CONTEXT)){
  const x=woorden[w]; if(!x){ meld(`${w}: staat niet in de woordenlijn`); continue }
  const max=x.l.niv<=4?12:x.l.niv<=6?15:20;
  if(c.zinnen.length!==2||c.fout.length!==2) meld(`${w}: niet precies 2 zinnen en 2 foute zinnen`);
  c.zinnen.forEach(z=>{ if((z.match(/~/g)||[]).length!==1) meld(`${w}: zin zonder precies één ~: ${z}`); if(telW(z)>max) meld(`${w}: zin te lang (${telW(z)} > ${max}): ${z}`); if(z===x.e.zin) meld(`${w}: zelfde zin als de woordenlijn`) });
  c.fout.forEach(z=>{ if(!new RegExp('(^|[^a-zà-ÿ])'+w.toLowerCase()+'([^a-zà-ÿ]|$)','i').test(z)) meld(`${w}: foute zin zonder het woord: ${z}`); if(telW(z)>max) meld(`${w}: foute zin te lang: ${z}`); if(/~/.test(z)) meld(`${w}: ~ in foute zin`) });
  if(new Set(c.zinnen.concat(c.fout,[x.e.zin])).size!==5) meld(`${w}: dubbele zin`);
}
// elke woordenlijst van niveau 3-12 heeft voor elk woord drie zinnen
for(const l of ctx.LDS) if(l.woordenlijn&&l.niv>=3&&l.niv<=12) for(const e of l.lijst) if(!ctx.WL_CONTEXT[e.w]) meld(`${e.w} (${l.id}): geen extra zinnen`);
// de vraagsoorten komen allemaal voor en hebben één goed antwoord
const soorten={}; let gebruik=0;
for(const l of ctx.LDS) if(l.woordenlijn&&l.niv>=3&&l.niv<=12) for(let i=0;i<120;i++){
  const it=ctx.maakItem(l.id,{vorm:'mc'}); if(!it||!it.v||!it.v.e) continue; soorten[it.v.modus]=(soorten[it.v.modus]||0)+1;
  if(it.vorm==='mc'){ const g=(it.opties||[]).filter(o=>o.goed||o[1]===true).length; if(it.opties&&g!==1) meld(`${l.id}: ${g} goede opties`) }
  if(it.v.modus==='gebruik'){ gebruik++; if(!/goed gebruikt/.test(it.vraag)) meld(`${l.id}: gebruik-vraag mist vraagzin`) }
}
if(!soorten.gebruik||!soorten.bet) meld('niet alle vraagsoorten gezien: '+JSON.stringify(soorten));
if(soorten.zin) meld('meerkeuze met een open plek in de zin (op te lossen met de beginletter, ronde 28-12): '+soorten.zin+'x');
console.log(`woordcontexttest: ${Object.keys(ctx.WL_CONTEXT).length} woorden met drie zinnen, soorten ${JSON.stringify(soorten)}: ${fout} fouten`);
process.exit(fout?1:0);
