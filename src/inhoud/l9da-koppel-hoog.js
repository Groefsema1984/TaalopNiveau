// ===== Minder meerkeuze in niveau 10-12, deel 2 (ronde 10, voorstel 5; startsein Sander 14-12-2026) =====
// Doel: buiten lezen hoogstens 50% meerkeuze per niveau. Twee vormen naast meerkeuze, niet in plaats ervan:
// 1) Koppelen: vier vragen uit het leerdoel koppelen aan hun antwoord (zelf ophalen in plaats van herkennen).
//    Vragen zonder eigen inhoud ("Welke zin is goed?") doen niet mee. Elke rechterkant komt maar één keer voor, ook als je "bij ..." weglaat, zodat er nooit twee goede paren zijn.
// 2) Leesteken typen bij "Welk leesteken past het best?" (alleen tekens die op elk toetsenbord staan).
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  const KOPPEL=['W10.figuurlijk','Z10.samenhang','Z10.woordsoorten','Z10.zinsdelen','W11.framing','Z11.bronnen','Z11.zinsdelen',
    'S12.leestekens','Z12.publiek','Z12.mondeling','Z12.zinsbouw','Z12.zinsdelen','Z12.woordsoorten'];
  // vragen zonder eigen inhoud ("Welke zin is goed?") niet koppelen: dan past een ander antwoord er ook bij
  const ALGEMEEN=/^Welke (zin|formulering|afsluiting|uitspraak|openingszin)\b(?![^?]*betekent dat)[^?]*\?$/;
  const sleutel=g=>g.toLowerCase().replace(/\s+bij\s+.*$/,'').replace(/[.!?]+$/,'');
  let kp=0;
  for(const id of KOPPEL){ const ld=LD[id]; if(!ld||ld.koppel||!ld.pool) continue;
    const paren=[], l=new Set(), r=new Set();
    for(const q of ld.pool){ const links=kaal(q.vraag), g=kaal(q.goed);
      if(!links||!g||links.length>150||g.length>90||ALGEMEEN.test(links)) continue;
      const lk=links.toLowerCase(), rk=sleutel(g); if(l.has(lk)||r.has(rk)) continue; l.add(lk); r.add(rk);
      paren.push([esc(links),esc(g)]) }
    if(paren.length>=4){ ld.koppel=(v,rng)=>({vraag:'Koppel elke vraag aan het goede antwoord.',paren:rng.shuffle(paren).slice(0,4)}); ld.koppelParen=paren; ld.koppelHoog=true; kp++ }
  }
  // leerdoelen die al een koppelvorm hebben: die vorm komt vaker aan de beurt
  for(const id of ['Z11.woordsoorten','W11.figuurlijk','W11.relaties']){ const ld=LD[id]; if(ld&&ld.koppel&&!ld.koppelHoog){ ld.koppelHoog=true; kp++ } }
  // leesteken typen
  const TEKEN_VRAAG=/^Welk leesteken past het best\?/, TEKENS=/^[:;,.?!]$/;
  let ty=0;
  for(const id of ['S10.leestekens']){ const ld=LD[id]; if(!ld||ld.antw||!ld.pool) continue;
    const ok=v=>TEKEN_VRAAG.test(kaal(v.vraag))&&TEKENS.test(kaal(v.goed));
    if(ld.pool.filter(ok).length<4) continue;
    ld.leesteken=true; ld.antw=v=>kaal(v.goed); ld.openOk=ok; ld.tekenTypen=true;
    ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']); ty++ }
  const _maakItemTeken=maakItem;
  maakItem=function(id,opt={}){ const it=_maakItemTeken(id,opt); const ld=LD[id];
    if(ld&&ld.tekenTypen&&it.vorm==='open') it.vraag=String(it.vraag).replace(/^Welk leesteken past het best\?/,'Typ het leesteken dat past.');
    return it };
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__koppelHoog={koppel:kp,typen:ty};
})();
