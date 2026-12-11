// ===== Ronde 7 V1: bij letterlijke leesvragen het antwoord terugzoeken en aantikken in de tekst (11-12-2026) =====
// Terugzoeken ("waar staat het?") is een eigen leesstrategie. Bij meerkeuze herkent een kind het antwoord;
// hier moet het zelf de plek in de tekst vinden. Zelfde vorm als de bewijszin en Begrijpend Lezen (klik, doel zin).
// Alleen als het goede antwoord letterlijk in precies één zin van de tekst staat; anders blijft het meerkeuze.
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  const norm=s=>kaal(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').trim();
  const cache={};
  const opbouw=(v)=>{ if(cache[v.tid]) return cache[v.tid];
    const t=TEKSTEN.find(x=>x.id===v.tid); if(!t||!t.tekst||!t.tekst.length) return cache[v.tid]=null;
    const woorden=[], alineas=[]; t.tekst.forEach(a=>{ const p=[]; bewijsZinnen(a).forEach(z=>{ p.push(woorden.length); woorden.push(z) }); alineas.push(p) });
    return cache[v.tid]={titel:t.titel,woorden,alineas} };
  const maak=v=>{ if(!v||!v.q) return null; const g=norm(v.q.goed); if(g.length<4) return null;
    const o=opbouw(v); if(!o||o.woorden.length<3) return null;
    const goed=o.woorden.map((z,i)=>norm(z).includes(g)?i:-1).filter(i=>i>=0);
    if(goed.length!==1) return null;
    // een foute keuze die ook in die zin staat, maakt aanwijzen dubbelzinnig
    if(v.q.fout.some(f=>{ const n=norm(f[0]); return n.length>=4&&norm(o.woorden[goed[0]]).includes(n) })) return null;
    return {vraag:`${esc(kaal(v.q.vraag))} <b>Tik in de tekst op de zin waarin het antwoord staat.</b>`,titel:o.titel,woorden:o.woorden,alineas:o.alineas,goed,tag:'letterlijk',
      uitleg:`Zoek terug in de tekst. Het antwoord is: ${esc(kaal(v.q.goed))}. De zin waarin dat staat, is nu groen.`} };
  const LEEG={vraag:'',woorden:['-'],goed:[0]};
  const ok={};
  for(const ld of LDS){ if(ld.sub!=='letterlijk'||ld.dom!=='L'||ld.tik||ld.niv<2) continue;
    ld.tik=v=>maak(v)||LEEG; ok[ld.id]=v=>!!maak(v); }
  const _maakItemTekstTik=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemTekstTik(id,opt);
    if(it.vorm==='tik'&&ok[id]&&!ok[id](it.v)) it=_maakItemTekstTik(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
    return it };
})();
