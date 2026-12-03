// ===== Koppelen bij leerdoelen die alleen meerkeuze hadden (standaardroutine vraagvormen, 3-12-2026) =====
// Alleen vaste patronen waarbij elk paar maar op één manier klopt:
//   "Wat is (een) X?" / "Wat betekent X?" → begrip koppelen aan de betekenis (niet "Wat doet een X?": dat is geen betekenis)
//   "A, B en C zijn allemaal …"           → rijtje koppelen aan het groepswoord
//   "Iemand die … is …" / "… Je bent …"   → beschrijving koppelen aan het gevoelswoord
//   "Welk soort voornaamwoord / Welke woordsoort / Welk zinsdeel is X? zin" → deel van de zin koppelen aan de soort
//   "Wat is het lijdend voorwerp? zin" (antwoord staat letterlijk in de zin) → de woorden aantikken
// Een antwoord met een toelichting tussen haakjes doet niet mee (dan lijken twee antwoorden op elkaar).
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').trim();
  const PATRONEN=[
    { re:/^Wat (?:is|betekent) (?:een |de |het )?(.{2,40}?)(?: letterlijk| bij een onderzoek| in een onderzoek)?\?$/, vraag:'Koppel elk begrip aan wat het betekent.', links:m=>m[1] },
    { re:/^(.{5,70}) zijn allemaal …$/, vraag:'Koppel elk rijtje aan het woord voor de hele groep.', links:m=>m[1] },
    { re:/^((?:Iemand die .{5,90}|.{5,90}\. Je (?:bent|voelt je))) …$/, vraag:'Koppel elke beschrijving aan het goede woord.', links:m=>m[1].replace(/,? (?:is|Je bent|Je voelt je)$/,'').replace(/\.$/,'') + ' …' },
    { re:/^Welk soort voornaamwoord is (\S+)\? (.{5,80})$/, vraag:'Koppel elk vet gedrukt woord aan de soort voornaamwoord.', links:m=>`<b>${esc(m[1])}</b> in: ${esc(m[2])}`, html:true },
    { re:/^Welke woordsoort is (\S+)(?: in: "(.{5,80})"\?|\? (.{5,80}))$/, vraag:'Koppel elk vet gedrukt woord aan de woordsoort.', links:m=>`<b>${esc(m[1])}</b> in: ${esc(m[2]||m[3])}`, html:true },
    { re:/^Welk zinsdeel is ((?!de bijzin)[^?]{2,40})\? (.{5,90})$/, vraag:'Koppel elk vet gedrukt deel aan het zinsdeel.', links:m=>`<b>${esc(m[1])}</b> in: ${esc(m[2])}`, html:true },
  ];
  let n=0;
  for(const ld of LDS){
    if(ld.koppel||ld.dom==='L'||!ld.pool||!ld.pool.length) continue;
    if(typeof vormen==='function'&&vormen(ld).some(v=>v!=='mc')) continue;   // alleen leerdoelen die nog geen andere vorm hebben
    for(const P of PATRONEN){
      const paren=[], l=new Set(), r=new Set();
      for(const q of ld.pool){ const m=kaal(q.vraag).match(P.re); const g=kaal(q.goed); if(!m||!g||g.length>90||/[()]/.test(g)) continue;
        const links=P.links(m), lk=kaal(links).toLowerCase(), rk=g.toLowerCase(); if(l.has(lk)||r.has(rk)) continue; l.add(lk); r.add(rk);
        paren.push([P.html?links:esc(links),esc(g)]) }
      if(paren.length>=5){ ld.koppel=(v,rng)=>({vraag:P.vraag,paren:rng.shuffle(paren).slice(0,4)}); ld.koppelParen=paren; n++; break }
    }
  }
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__koppelExtra=n;
})();
