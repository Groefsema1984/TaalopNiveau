// ===== Ronde 6: een tweede vraagvorm voor leerdoelen die alleen meerkeuze hadden (11-12-2026) =====
// Zelf maken onthoud je beter dan herkennen (generatie-effect; Kang e.a. 2007). Bij spelling helpt het ook
// om niet steeds foute woordbeelden te zien. Per leerdoel komt er één vorm bij; meerkeuze blijft bestaan.
// - Dictee: woord horen en zelf schrijven (S2.woordbeeld, S7/S8.leenwoorden, S11/S12.regels).
// - Teken typen: "Typ het teken dat aan het eind hoort" (S2.hoofdletters).
// - Hoofdletters tikken: de zin staat er zonder hoofdletters; tik de woorden die er een krijgen (S1/S2).
// - Waar stopt de zin: twee zinnen zonder punt; tik het laatste woord van de eerste zin (Z1.zin).
// - Woordvolgorde: tik de delen aan in de goede volgorde; het eerste zinsdeel staat vast (Z5.zinsbouw).
// Z10/Z11.zinsbouw blijven meerkeuze: een zin herschrijven heeft daar meer dan één goed antwoord.
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').trim();
  const ldv=id=>LDS.find(l=>l.id===id);
  const fouten=ld=>v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']);
  const tikOk={};   // per leerdoel: is de tik-vorm geschikt voor deze vraag?
  const volgOk={};
  // past de vorm niet bij de gekozen vraag, dan maakt maakItem hieronder er meerkeuze van; tot die tijd een lege vulling
  const LEEG_TIK={vraag:'',woorden:['-'],goed:[0]}, LEEG_VOLG={vraag:'',delen:['-','-','-'],ook:[]};

  // 1) dictee
  const EEN_WOORD=/^[^\s<>]{2,25}$/, NIET_DICTEE=new Set(['ge-e-maild']);   // klinkt voorgelezen niet duidelijk
  const dicteeOk=v=>/^Wel(ke|k) (spelling|woord|meervoud) is goed/.test(kaal(v.vraag))&&EEN_WOORD.test(kaal(v.goed))&&!NIET_DICTEE.has(kaal(v.goed));
  for(const id of ['S2.woordbeeld','S7.leenwoorden','S8.leenwoorden','S11.regels','S12.regels']){
    const ld=ldv(id); if(!ld||ld.antw) continue;
    ld.antw=v=>kaal(v.goed); ld.fouten=fouten(ld); ld.openOk=dicteeOk;
    ld.dictee=v=>dicteeOk(v)?kaal(v.goed):'';
    ld.tweedeVorm='dictee';
  }

  // 2) teken typen
  const TEKEN=/^Welk teken hoort aan het eind\?/;
  { const ld=ldv('S2.hoofdletters'); if(ld&&!ld.antw){
    ld.leesteken=true; ld.antw=v=>kaal(v.goed); ld.fouten=fouten(ld);
    ld.openOk=v=>TEKEN.test(kaal(v.vraag))&&/^[.?!]$/.test(kaal(v.goed));
    ld.tweedeVorm='teken';
  } }

  // 3) hoofdletters tikken: alleen zinnen die verschillen in hoofdletters (niet in leestekens)
  const hoofdletterTik=v=>{ const g=kaal(v.goed); if(!/^Welke zin is goed geschreven\?/.test(kaal(v.vraag))) return null;
    const w=g.split(/\s+/); const goed=w.map((x,i)=>/^[A-Z]/.test(x)?i:-1).filter(i=>i>=0);
    if(!goed.length||!v.fout.some(f=>kaal(f[0]).toLowerCase()===g.toLowerCase())) return null;
    return {vraag:goed.length>1?'In deze zin ontbreken hoofdletters. Tik alle woorden die een hoofdletter krijgen.':'In deze zin ontbreekt een hoofdletter. Tik het woord dat een hoofdletter krijgt.',
      woorden:w.map(x=>x.toLowerCase()),goed,tag:'hoofdletter',
      uitleg:'Een zin begint met een hoofdletter. Een naam van een persoon, dier, plaats of straat krijgt ook altijd een hoofdletter.'} };
  for(const id of ['S1.leestekens','S2.hoofdletters']){ const ld=ldv(id); if(!ld||ld.tik) continue;
    ld.tik=v=>hoofdletterTik(v)||LEEG_TIK; tikOk[id]=v=>!!hoofdletterTik(v); }

  // 4) waar stopt de zin? Twee korte zinnen achter elkaar, zonder punt en hoofdletter in het midden.
  { const ld=ldv('Z1.zin'); if(ld&&ld.pool&&!ld.tik){
    const zinnen=ld.pool.map(q=>kaal(q.goed)).filter(z=>/^[A-Z][a-z ]+\.$/.test(z));
    const naam=z=>/^(Sem|Ik)\b/.test(z);   // een naam of "ik" midden in de rij verraadt waar de tweede zin begint
    const maak=v=>{ const a=kaal(v.goed); const i=zinnen.indexOf(a); if(i<0) return null;
      let b=null; for(let k=1;k<zinnen.length&&!b;k++){ const c=zinnen[(i+k*5)%zinnen.length]; if(c!==a&&!naam(c)) b=c }
      if(!b) return null;
      const wa=a.slice(0,-1).split(' '), wb=b.slice(0,-1).split(' ');
      const woorden=wa.map((x,j)=>j===0||x==='Sem'?x:x.toLowerCase()).concat(wb.map(x=>x.toLowerCase()));
      return {vraag:'Hier staan twee zinnen, maar de punt is weg. Tik het laatste woord van de eerste zin.',woorden,goed:[wa.length-1],tag:'zin',
        uitleg:`De eerste zin is: "${a}" Daarna begint een nieuwe zin: "${b}" Na het laatste woord van een zin komt een punt.`} };
    ld.tik=v=>maak(v)||LEEG_TIK; tikOk['Z1.zin']=v=>!!maak(v);
  } }

  // 5) woordvolgorde met vast eerste zinsdeel (persoonsvorm op de tweede plaats)
  { const ld=ldv('Z5.zinsbouw'); if(ld&&ld.pool&&!ld.volg){
    const maak=v=>{ if(!/^Welke zin is goed\?/.test(kaal(v.vraag))||!v.fout.length) return null;
      const g=kaal(v.goed), f=kaal(v.fout[0][0]); const gw=g.split(' '), fw=f.split(' ');
      if(gw.length!==fw.length||gw.slice().sort().join(' ')!==fw.slice().sort().join(' ')) return null;
      let p=0; while(p<gw.length&&gw[p]===fw[p]) p++;
      if(p<1||p>=gw.length-1) return null;
      const delen=[gw.slice(0,p).join(' ')].concat(gw.slice(p));
      // gelijke woorden mogen van plaats wisselen
      const ook=[]; for(let i=1;i<delen.length;i++) for(let j=i+1;j<delen.length;j++) if(delen[i]===delen[j]){ const o=delen.map((d,k)=>k); o[i]=j; o[j]=i; ook.push(o) }
      return {vraag:`Maak een goede zin. De zin begint met: <b>${esc(delen[0])}</b>`,delen:delen.map(esc),ook,eerste:delen[0]} };
    ld.volg=v=>maak(v)||LEEG_VOLG; volgOk['Z5.zinsbouw']=v=>!!maak(v);
    ld.volgWaarom=v=>{ const m=maak(v); return m?`De zin begint met "${m.eerste}". In een gewone zin komt de persoonsvorm direct daarna, op de tweede plaats. Daarna komt het onderwerp.`:'' };
  } }


  // ===== V2: minder meerkeuze vanaf niveau 4 (doel: hoogstens de helft) =====
  // a) spelling in een zin met een open plek: dictee (woord horen, zin zien, zelf schrijven)
  const SPEL_GAT=/^(Hoe schrijf je het\?|Welke spelling is goed:?)?\s*"?([^"]*___[^"]*?)"?\s*\??\s*$/;
  const gatZin=v=>{ const m=kaal(v.vraag).match(SPEL_GAT); return m&&/___/.test(m[2])?m[2].trim():'' };
  const gatOk=v=>!!gatZin(v)&&/^[A-Za-zÀ-ÿ’'-]{2,25}$/.test(kaal(v.goed));
  for(const ld of LDS){ if(ld.niv<4||ld.dom!=='S'||ld.antw||!ld.pool||ld.pool.length<4) continue;
    if(ld.pool.filter(gatOk).length<ld.pool.length/2) continue;
    ld.antw=v=>kaal(v.goed); ld.fouten=fouten(ld); ld.openOk=gatOk;
    ld.dictee=v=>gatOk(v)?`${kaal(v.goed)}. ${gatZin(v).replace(/___/,kaal(v.goed))}`:'';
    ld.tweedeVorm='dicteeZin'; }
  // b) "Welk woord past?" zelf typen met beginletter en aantal letters (zelfde vorm als niveau 10-12)
  const eenWoordPast=v=>/^Welk woord past\?/.test(kaal(v.vraag))&&/^[a-zà-ÿ]{3,20}$/i.test(kaal(v.goed));
  for(const ld of LDS){ if(ld.niv<4||ld.antw||!ld.pool||ld.pool.filter(eenWoordPast).length<4) continue;
    ld.antw=v=>kaal(v.goed); ld.openOk=eenWoordPast; ld.typHint=true; ld.fouten=fouten(ld); }

  // een vorm die niet past bij de gekozen vraag → meerkeuze met hetzelfde zaadje; dictee alleen bij zelf schrijven
  const _maakItemTweede=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemTweede(id,opt); const ld=LD[id]; if(!ld) return it;
    if((it.vorm==='tik'&&tikOk[id]&&!tikOk[id](it.v))||(it.vorm==='volgorde'&&volgOk[id]&&!volgOk[id](it.v)))
      it=_maakItemTweede(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
    if(ld.tweedeVorm==='dictee'){
      if(it.vorm==='open'&&it.dictee) it.vraag='Luister en schrijf het woord op.';
      else it.dictee='';
    }
    if(ld.tweedeVorm==='dicteeZin'){
      if(it.vorm==='open'&&it.dictee) it.vraag=`Luister en schrijf het woord op.<br><i>${esc(gatZin(it.v)).replace('___','<span class="gat"></span>')}</i>`;
      else it.dictee='';
    }
    if(ld.tweedeVorm==='teken'&&it.vorm==='open') it.vraag=String(it.vraag).replace('Welk teken hoort aan het eind?','Typ het teken dat aan het eind hoort.');
    return it };
})();
