// Werkwoordspelling "kies de goede zin" (1-1-2027): elke opgave heeft precies één goede zin, de foute zin verschilt van de goede
// in precies één woord (het werkwoord), geen foute zin is elders een goede zin, en de zinnen passen bij de leesnorm van het niveau.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LD=LD;globalThis.maakItem=maakItem;globalThis.vormen=vormen;',ctx,{filename:'alles.js'});
const fout=[]; const ok=(c,m)=>{ if(!c) fout.push(m) };
const NORM=n=>n<=2?8:n<=4?12:n<=6?15:20;
const woorden=s=>s.replace(/[.,?!]/g,'').split(/\s+/).filter(Boolean);
let n=0;
for(const id of Object.keys(ctx.LD)){ const ld=ctx.LD[id]; if(!ld.zkParen) continue; n++;
  ok(ctx.vormen(ld).includes('zinkeus'),id+': vorm zinkeus ontbreekt');
  ok(ld.zkParen.length>=8,id+': te weinig zinparen');
  const goede=new Set(ld.zkParen.map(p=>p[0]));
  for(const [g,f,u] of ld.zkParen){
    const a=woorden(g), b=woorden(f);
    ok(a.length===b.length&&a.filter((w,i)=>w!==b[i]).length===1,id+': goed en fout verschillen niet in precies één woord: '+g);
    ok(!goede.has(f),id+': foute zin is elders goed: '+f);
    ok(a.length<=NORM(ld.niv),id+': zin te lang voor niveau '+ld.niv+': '+g);
    ok(u&&u.split(/(?<=[.!?])\s+/).every(z=>woorden(z).length<=NORM(ld.niv)),id+': uitleg te lang: '+u);
  }
  for(let s=1;s<=40;s++){ const it=ctx.maakItem(id,{seed:s*7919,vorm:'zinkeus'});
    ok(it.vorm==='mc'&&it.opties.length===4&&it.opties.filter(o=>o.goed).length===1,id+': opgave zonder precies één goede zin');
    ok(new Set(it.opties.map(o=>o.t)).size===4,id+': dubbele keuze');
    ok(it.opties.filter(o=>!o.goed).every(o=>/fout/.test(o.fb)),id+': foute keuze zonder uitleg') }
  const gewoon=ctx.maakItem(id,{seed:5,vorm:'open'}); ok(gewoon.vorm==='open'&&!/In welke zin/.test(gewoon.vraag),id+': de typvorm is kapot');
}
ok(n>=6,'minder dan 6 leerdoelen met kies-de-goede-zin');
if(fout.length){ console.log(fout.join('\n')); process.exit(1) } console.log('zinkeustest: '+n+' leerdoelen, alles goed');
