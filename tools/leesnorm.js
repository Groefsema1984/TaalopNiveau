// Taal op Niveau © 2026 Op Niveau. Leesnorm: hoe lang zijn de zinnen die een kind leest?
// Norm (kwaliteitsronde 14-12, keuze Sander): groep 3-4 (niveau 1-2) hoogstens 8 woorden per zin,
// groep 5-6 (niveau 3-4) hoogstens 12, groep 7-8 (niveau 5-6) hoogstens 15. Voortgezet onderwijs (niveau 7-12) hoogstens 20.
// Gemeten per leerdoel over 40 trekkingen: vraag, keuzes, uitleg bij een foute keuze en de uitleg van het leerdoel.
// Leesteksten tellen apart mee (kolom "tekst"), want daar is een langere zin soms nodig om te oefenen.
// Ook: verklapt een lege invulstap het antwoord (staat het antwoord letterlijk in de vraag of in een zichtbare stap)?
// Stappen ná de lege stap toont de app zonder antwoord (vraag.js verbergIn), dus die tellen alleen met hun tekst mee.
// Gebruik: node tools/leesnorm.js [--lijst] [--basis] [--check]
//   --check: faalt als een leerdoel meer te lange zinnen heeft dan in tools/leesnorm-basis.txt (de lijst wordt kleiner per ronde).
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
const {LDS,maakItem}=ctx;
const NORM={1:8,2:8,3:12,4:12,5:15,6:15,7:20,8:20,9:20,10:20,11:20,12:20}, N=+(process.env.LEESNORM_N||300), basisPad=path.join(__dirname,'leesnorm-basis.txt');
const txt=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&[a-z#0-9]+;/g,'x').replace(/\s+/g,' ').trim();
// zinnen: knip na . ! ? ; ook na : als daarna een hoofdletter komt (dan is het een nieuwe zin)
const zinnen=s=>String(s||'').replace(/<\/(div|p|li|h\d)>|<br\s*\/?>/gi,'\n').split('\n').map(txt).join('\n').split(/\n+|\s\/\s|(?<=[.!?]["”]?)\s+|(?<=…["”]?)\s+(?=[A-Z"„“])|(?<=:)\s+(?=[A-Z"„“])/).map(z=>z.trim()).filter(Boolean);
const woorden=z=>z.replace(/[„"“”'‘’()…]/g,' ').split(/\s+/).filter(w=>/[A-Za-zÀ-ÿ0-9]/.test(w)).length;
const basis={}; if(fs.existsSync(basisPad)) fs.readFileSync(basisPad,'utf8').split('\n').forEach(r=>{ const m=r.match(/^(\S+)\s+(\d+)/); if(m) basis[m[1]]=+m[2] });
const uit={}, perNiv={}, verklapt=[];
for(const ld of LDS){ const norm=NORM[ld.niv]; if(!norm) continue;
  const te=new Map(), tt=new Map(); // zin -> woorden (te lang)
  const kijk=(s,doel)=>{ for(const z of zinnen(s)){ const w=woorden(z); if(w>norm) doel.set(z,w) } };
  kijk(ld.uitleg,te);
  if(ld.leestip) kijk(ld.leestip,te);
  for(let i=0;i<N;i++){ let it; try{ it=maakItem(ld.id,{seed:11+i*7919,trede:3+(i%2?0:-1)}) }catch(e){ continue } if(!it) continue;
    // een leestekst in de vraag (bijvoorbeeld de twee teksten bij een vergelijkvraag) telt als leestekst, niet als vraagzin
    const lt=String(it.vraag||'').match(/<div class="leestekst">[\s\S]*?<\/div>/g)||[]; lt.forEach(x=>kijk(x,tt));
    kijk(lt.reduce((v,x)=>v.replace(x,' '),String(it.vraag||'')),te); kijk(it.vvraag,te); kijk(it.kvraag,te); if(it.tik) kijk(it.tik.vraag,te); if(it.sab) kijk(it.sab.vraag,te); if(it.check) kijk(it.check.vraag,te);
    // ook de uitleg na een fout (uitleg:-regels in de vraagbank, goedUitleg) en de andere uitleg (scan 28-12)
    try{ if(ld.goedUitleg) kijk(ld.goedUitleg(it.v),ld.sub==='luisteren'?tt:te) }catch(e){}   // bij luisteren is dat de tekst die je hoorde try{ if(ld.anders){ const a=ld.anders(it.v); kijk(a&&a.tekst||a,te) } }catch(e){}
    (it.opties||[]).forEach(o=>{ if(ld.sub!=='bewijs') kijk(o.t,te); kijk(o.fb,te) }); // bij bewijs zijn de keuzes zinnen uit de leestekst
    if(it.tekst) kijk(it.tekst,tt);
    // de laatste stap is de conclusie van het voorbeeld: daarvoor staan de eerdere stappen er juist
    if(it.vorm==='faded2'&&it.stappen&&it.leeg!=null&&it.leeg<it.stappen.length-1){ const a=txt(it.stappen[it.leeg][1]).toLowerCase();
      if(a.length>=2){ const rest=[txt(it.vraag).replace(/^(Schrijf|Vul|Kies) [^.?!]*[.?!]\s*/,'')].concat(it.stappen.filter((s,j)=>j<it.leeg).map(s=>txt(s[0])+' '+(typeof s[1]==='string'?txt(s[1]):'')).concat(it.stappen.filter((s,j)=>j>it.leeg).map(s=>txt(s[0])))).join(' | ').toLowerCase();
        if(new RegExp('(^|[^a-zà-ÿ])'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-zà-ÿ])').test(rest)) verklapt.push(ld.id+': "'+a+'" staat al in '+rest.slice(0,120)) } } }
  uit[ld.id]={niv:ld.niv,n:te.size,nt:tt.size,vb:[...te].sort((a,b)=>b[1]-a[1]),vt:[...tt].sort((a,b)=>b[1]-a[1])};
  const p=perNiv[ld.niv]||(perNiv[ld.niv]={ld:0,te:0,tt:0}); p.ld++; if(te.size) p.te++; if(tt.size) p.tt++ }
if(process.argv.includes('--basis')){ fs.writeFileSync(basisPad,'# Leerdoelen met zinnen boven de leesnorm (alleen nog voorbeeld- en modelteksten in het VO); getal = aantal te lange zinnen (mag niet stijgen). Wordt per ronde kleiner.\n'+Object.entries(uit).filter(([k,v])=>v.n).map(([k,v])=>k+' '+v.n).join('\n')+'\n') }
if(process.argv.includes("--lijst")) for(const [k,v] of Object.entries(uit)){ if(!v.n&&!v.nt) continue; console.log(`${k} (niv ${v.niv}, norm ${NORM[v.niv]}): ${v.n} zinnen te lang`+(v.nt?`, ${v.nt} in leestekst`:''));
  v.vb.forEach(([z,w])=>console.log(`    ${w}w  ${z}`)); v.vt.slice(0,3).forEach(([z,w])=>console.log(`    tekst ${w}w  ${z}`)) }
let fout=0; if(process.argv.includes('--check')) for(const [k,v] of Object.entries(uit)){ const b=basis[k]||0; if(v.n>b){ console.log('✗',k,v.n+' zinnen boven de leesnorm (basis '+b+')'); fout++ } }
verklapt.forEach(x=>console.log('✗ invulstap verklapt het antwoord:',x)); fout+=verklapt.length;
console.log('leesnorm: '+Object.entries(perNiv).map(([n,p])=>`niv ${n}: ${p.te}/${p.ld} leerdoelen met te lange zinnen (${p.tt} met lange zinnen in de leestekst)`).join('; ')+`; invulstap verklapt: ${verklapt.length}`);
process.exit(fout?1:0);
