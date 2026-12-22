// Taal op Niveau © 2026 Op Niveau. Controleert alle leerdoelen: per leerdoel en per vraagvorm 300 opgaven maken en nagaan
// of alles klopt (geen lege of dubbele opties, precies één goed antwoord, saboteur met echte fout, enzovoort).
// Gebruik: node tools/controleer.js   (stopt met exitcode 1 bij een fout)
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;globalThis.vormen=vormen;globalThis.SUBDOMEINEN=SUBDOMEINEN;globalThis.LD=LD;globalThis.NIVEAUS=NIVEAUS;globalThis.DOMEINEN=DOMEINEN;globalThis.normTekst=normTekst;globalThis.TEKSTEN=TEKSTEN;globalThis.LEESBLOKKEN=LEESBLOKKEN;globalThis.SLEUTEL=SLEUTEL;',ctx,{filename:'alles.js'});
const {LDS,maakItem,vormen,SUBDOMEINEN,LD,NIVEAUS,DOMEINEN,normTekst,TEKSTEN,LEESBLOKKEN,SLEUTEL}=ctx; let fouten=0, waarsch=0; const meld=(ld,m)=>{ if(fouten<80) console.log('✗',ld.id,m); fouten++ };
const tekst=s=>String(s).replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,'x');
const N=+process.env.N||300;
const metTc=x=>/t$/.test(x)?x:x+'t';
for(const ld of LDS){
  // zoek-de-fout bij werkwoordspelling: de fout moet ook echt een werkwoordfout zijn
  if(ld.sub==='werkwoorden'&&ld.pool) ld.pool.forEach(v=>{ if(v.fw!==undefined&&!['dt','kofschip','stijl'].includes(v.tag)) meld(ld,'zoek-de-fout zonder werkwoordfout: '+v.fw+' → '+v.juist) });
  if(!SUBDOMEINEN[ld.dom]||!SUBDOMEINEN[ld.dom].some(s=>s.id===ld.sub)) meld(ld,'onbekend subdomein '+ld.sub);
  if(!(ld.niv>=1&&ld.niv<=12)) meld(ld,'niveau '+ld.niv);
  if(!ld.opties&&!ld.antw) meld(ld,'geen meerkeuze en geen open vorm (instaptoets en toets hebben er één nodig)');
  if(typeof ld.uitleg!=='string'||!ld.uitleg) meld(ld,'geen uitleg (tekst)');
  (ld.verwar||[]).forEach(id=>{ if(!LD[id]) meld(ld,'verwar naar onbekend leerdoel '+id) });
  const vs=[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
  let gezien=new Set();
  for(let s=1;s<=N;s++){
    for(const vorm of vs){
      let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm,trede:vorm==='faded1'?1:vorm==='faded2'?2:3}) }catch(e){ meld(ld,vorm+' seed '+s+': '+e.message); break }
      const alles=[it.vraag,it.tekst,(it.opties||[]).map(o=>o.t).join(' ')].join(' ');
      if(/undefined|NaN|\[object|null|§/.test(tekst(alles))){ meld(ld,vorm+': tekst bevat undefined/null: '+tekst(it.vraag).slice(0,140)); break }
      if(vorm==='open'&&it.vorm==='open'){ if(typeof it.antw!=='string'||!it.antw.trim()){ meld(ld,'open: geen antwoord'); break }
        if(it.vorm==='open'&&/^(Welke? (spelling|schrijfwijze|meervoud|notatie|vorm)\b|Hoe schrijf je (het|dit woord)\b)/i.test(tekst(it.vraag).trim())&&!/\([^)]+\)/.test(tekst(it.vraag))){ meld(ld,'open vraag zonder woord of hint (alleen met keuzes te beantwoorden): '+tekst(it.vraag).slice(0,100)); break }
        const fl=(ld.fouten?ld.fouten(it.v):[]); if(fl.some(f=>normTekst(f[0],ld)===normTekst(it.antw,ld))){ meld(ld,'een "fout" antwoord is gelijk aan het goede: '+it.antw); break } }
      if(vorm==='mc'&&it.vorm==='mc'){ if(it.opties.length<3){ meld(ld,'mc heeft maar '+it.opties.length+' opties: '+tekst(it.vraag).slice(0,100)); break }
        const t=it.opties.map(o=>tekst(o.t).trim()); // hoofdletters tellen mee (leestekenvragen)
        if(new Set(t).size!==t.length){ meld(ld,'dubbele mc-opties: '+t.join(' | ')); break }
        if(t.some(x=>!x)){ meld(ld,'lege mc-optie'); break }
        if(t.some(x=>x.includes('§'))){ meld(ld,'§ in een optie (feedback op de verkeerde plek): '+t.join(' | ')); break }
        if(it.opties.filter(o=>o.goed).length!==1){ meld(ld,'mc niet precies 1 goed'); break }
        gezien.add(tekst(it.vraag)+'|'+t.sort().join('|')) }
      if(vorm==='schema'&&it.vorm==='schema'){ let m='';
        it.schema.forEach((x,i)=>{ const t=x.opties.map(o=>tekst(o.t).trim()); if(t.length<2) m=m||`stap ${i+1} heeft maar ${t.length} keuze`; if(new Set(t).size!==t.length) m=m||`stap ${i+1} dubbele keuzes: ${t.join(' | ')}`; if(x.opties.filter(o=>o.goed).length!==1) m=m||`stap ${i+1} niet precies 1 goed`;
          const g=tekst(x.opties.find(o=>o.goed)?.t||''), a=String(it.antw).toLowerCase(); // antwoord aan zinsbegin heeft een hoofdletter
          const kof=g.match(/stam \+ (te|de)(n?)$/); if(kof&&a!==it.v.w.stam+kof[1]+kof[2]) m=m||`schema zegt stam + ${kof[1]+kof[2]}, maar het antwoord is ${a}`;
          if(/^t: /.test(g)&&!/t$/.test(a)) m=m||`schema zegt t, antwoord ${a}`; if(/^d: /.test(g)&&!/d$/.test(a)) m=m||`schema zegt d, antwoord ${a}`;
          if(/^Ja: er komt ge-/.test(g)&&!/^ge/.test(a)) m=m||`schema zegt ge-, antwoord ${a}`;
          if(/alleen de stam$/.test(g)&&a!==it.v.w.stam) m=m||`schema zegt alleen de stam, antwoord ${a}`;
          if(/stam \+ t$/.test(g)&&a!==metTc(it.v.w.stam)) m=m||`schema zegt stam + t, antwoord ${a}`;
          if(/het hele werkwoord$/.test(g)&&a!==it.v.w.inf) m=m||`schema zegt hele werkwoord, antwoord ${a}`; });
        if(m){ meld(ld,'schema: '+m+' ('+tekst(it.vraag).slice(0,80)+')'); break } }
      if(vorm==='faded1'||vorm==='faded2'){ if(it.stappen.some(x=>/undefined|NaN/.test(tekst(x[0])))){ meld(ld,'staptekst'); break }
        if(vorm==='faded2'&&it.leeg==null){ meld(ld,'geen lege stap'); break }
        if(vorm==='faded1'&&(!it.check||it.check.opties.length<2)){ meld(ld,'geen checkvraag'); break } }
      if(vorm==='sab'){ const sb=it.sab; if(!(sb.fout>=0&&sb.fout<sb.stappen.length)){ meld(ld,'sab zonder fout: '+sb.stappen.join(' / ')); break }
        if(!String(sb.juist).trim()){ meld(ld,'sab zonder verbetering'); break }
        if(sb.stappen.length<3||sb.stappen.length>7){ meld(ld,'sab aantal zinnen '+sb.stappen.length); break } }
      if(vorm==='tik'&&it.vorm==='tik'){ const t=it.tik; if(!t.goed.length||t.goed.some(i=>i<0||i>=t.woorden.length)){ meld(ld,'tik zonder doelwoord: '+t.woorden.join(' ')); break }
        if(t.goed.length===t.woorden.length){ meld(ld,'tik: alle woorden zijn goed'); break } }
      if(vorm==='volgorde'&&it.vorm==='volgorde'){ if(it.stappen.length<3){ meld(ld,'volgorde met < 3 delen'); break } }
      if(vorm==='koppel'){ const l=it.paren.map(p=>p[0]),r=it.paren.map(p=>p[1]); if(new Set(l).size!==l.length||new Set(r).size!==r.length){ meld(ld,'koppel niet uniek '+JSON.stringify(it.paren)); break } }
    }
  }
  if(ld.opties&&gezien.size<4&&!(ld.volg&&gezien.size===0)){ console.log('⚠',ld.id,'weinig verschillende meerkeuzevragen ('+gezien.size+')'); waarsch++ }
}
// leren lezen groep 3: een kind leest alleen woorden met klanken die het al kent; elk woord en elk sleutelwoord klopt met zijn klanken
{ const bekend=new Set(); const L0=LD['L0.letters1']||{id:'leesblokken'};
  for(const b of LEESBLOKKEN){ (b.nieuw||[]).forEach(x=>bekend.add(x));
    for(const [w,k] of b.woorden){ if(k.join('')!==w) meld(L0,'leesblok '+b.nr+': klanken van '+w+' vormen samen niet het woord');
      if(new Set(k).size!==k.length) meld(L0,'leesblok '+b.nr+': '+w+' heeft een dubbele klank (tikvolgorde niet eenduidig)');
      if(b.nieuw) k.forEach(x=>{ if(!bekend.has(x)) meld(L0,'leesblok '+b.nr+': '+w+' gebruikt de klank '+x+' die nog niet aan bod is geweest') }) }
    for(const l of (b.nieuw||[])){ const s=SLEUTEL[l]; if(!s){ meld(L0,'letter '+l+' heeft geen sleutelwoord'); continue }
      const [w,,k,plek]=s; const i=k.indexOf(l);
      if(k.join('')!==w) meld(L0,'sleutelwoord '+w+' klopt niet met zijn klanken');
      if(i<0||(plek==='begin'&&i!==0)||(plek==='eind'&&i!==k.length-1)||(plek==='midden'&&(i===0||i===k.length-1))) meld(L0,'letter '+l+' staat niet '+plek+' in '+w) } } }
// dekking: elk niveau elk domein minstens 3 leerdoelen (anders toets en instaptoets te eentonig)
const tel={}; LDS.forEach(l=>{ const k=l.niv+'.'+l.dom; tel[k]=(tel[k]||0)+1 });
for(let n=1;n<=NIVEAUS.length;n++) for(const d of DOMEINEN.map(x=>x.id)){ const k=tel[n+'.'+d]||0; if(k<1){ console.log('✗ Niveau '+n+' '+d+': geen leerdoelen'); fouten++ } else if(k<3){ console.log('⚠ Niveau '+n+' '+d+': '+k+' leerdoelen'); waarsch++ } }
const perNiv=NIVEAUS.map(x=>LDS.filter(l=>l.niv===x.n).length).join(' · ');
console.log(LDS.length+' leerdoelen ('+perNiv+'), '+TEKSTEN.length+' leesteksten gecontroleerd: '+fouten+' fouten, '+waarsch+' waarschuwingen');
process.exit(fouten?1:0);
