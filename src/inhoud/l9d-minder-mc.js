// ===== Minder meerkeuze in niveau 10-12 (verbeterronde 4, voorstel 4) =====
// Waarom: in 3F/4F was 62-69% van de vragen meerkeuze. Herkennen is makkelijker dan zelf ophalen,
// en op dit niveau moet een leerling begrippen en woorden actief kunnen gebruiken.
// 1) Koppelen: een uitspraak, fragment of begrip koppelen aan de juiste term (vier tegelijk).
// 2) Zelf typen: bij "Welk woord past?" typt de leerling het woord zelf, met beginletter en lengte als steun,
//    zodat er maar één goed antwoord is.
// Beide vormen komen naast meerkeuze, niet in plaats ervan.
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  const KOPPEL=[
    {id:'L10.argumentatie',vraag:'Koppel elke uitspraak aan het type argument.',re:/^("[^"]{10,140}")\s*Op welk type argument berust dit\?$/},
    {id:'L11.drogreden',vraag:'Koppel elke uitspraak aan de drogreden.',re:/^("[^"]{10,140}")\s*Welke (?:drogreden|fout) is dit\?$/},
    {id:'L11.fictie',vraag:'Koppel elk fragment aan het stijlmiddel.',re:/^(.{5,120}?)\s*Welk stijlmiddel (?:zie je in |is )?("[^"]{3,60}"|dit)\?$/,links:m=>m[2]==='dit'?m[1]:m[2]},
    {id:'Z10.debat',vraag:'Koppel elke vraag aan het goede antwoord.',re:/^(.{10,90}\?)$/,maxG:80},
    {id:'L12.fictie',vraag:'Koppel elke beschrijving aan de periode of stroming.',re:/^(.{20,150}?)\s*Bij welke (?:periode|stroming|beweging)[^?]*\?$/}
  ];
  let kp=0;
  for(const c of KOPPEL){ const ld=LD[c.id]; if(!ld||ld.koppel||!ld.pool) continue;
    const paren=[], l=new Set(), r=new Set();
    for(const q of ld.pool){ const m=kaal(q.vraag).match(c.re); const g=kaal(q.goed); if(!m||!g||g.length>(c.maxG||60)) continue;
      const links=c.links?c.links(m):m[1], lk=links.toLowerCase(), rk=g.toLowerCase(); if(l.has(lk)||r.has(rk)) continue; l.add(lk); r.add(rk);
      paren.push([esc(links),esc(g)]) }
    if(paren.length>=5){ ld.koppel=(v,rng)=>({vraag:c.vraag,paren:rng.shuffle(paren).slice(0,4)}); ld.koppelParen=paren; ld.koppelHoog=true; kp++ }
  }
  // zelf typen bij "Welk woord past?" (één woord als antwoord)
  const TYPEN=['W10.schooltaal','W12.vorming','Z10.verwijzen'];
  const OOK_GOED={derhalve:['daardoor','daarom','dus'],desastreuze:['dramatische']};
  const eenWoord=v=>/^Welk woord past\?/.test(kaal(v.vraag))&&/^[a-zà-ÿ]{3,20}$/i.test(kaal(v.goed));
  let ty=0;
  for(const id of TYPEN){ const ld=LD[id]; if(!ld||ld.antw||!ld.pool) continue;
    if(ld.pool.filter(eenWoord).length<4) continue;
    ld.antw=v=>kaal(v.goed); ld.openOk=eenWoord; ld.typHint=true; ld.alt=v=>(OOK_GOED[kaal(v.goed).toLowerCase()]||[]);   // ander woord dat in de open vorm ook past
    ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']); ty++ }
  const _vormenHoog=vormen;
  vormen=function(ld){ const v=_vormenHoog(ld); if(ld.koppelHoog) v.push('koppel'); return v };
  const _maakItemHoog=maakItem;
  maakItem=function(id,opt={}){ const it=_maakItemHoog(id,opt); const ld=LD[id];
    if(ld&&ld.typHint&&it.vorm==='open'){ const g=kaal(it.v.goed);
      it.vraag=String(it.vraag).replace(/^Welk woord past\?/,'Typ het woord dat past.').replace(/~/g,'___')+`<br><i>Beginletter: <b>${esc(g[0].toLowerCase())}</b>. Aantal letters: ${g.length}.</i>` }
    return it };
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__minderMc={koppel:kp,typen:ty};
})();
