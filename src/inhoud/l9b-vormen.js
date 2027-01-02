// ===== Meer vraagvormen (standaardroutine Op Niveau, 3-12-2026) =====
// Onderzoek naar toetsend leren: gemengde vormen werken het best, en wat een kind later zelf moet schrijven
// (werkwoordsvormen, meervoud, verkleinwoorden) oefent het ook door het zelf te typen.
// 1) Zelf typen: leerdoelen met een vraagbank waarin elk antwoord één kort woord(groepje) is en de vraag
//    duidelijk maakt wat er moet komen (een open plek met het hele werkwoord, "meervoud van", ...).
// 2) Zin verbeteren: bij "Welke zin is goed?" ziet het kind één foute zin (een van de afleiders die maar een paar
//    tekens verschilt) en typt de zin goed over. Hoofdletters en leestekens tellen dan mee.
// 3) Koppelen: leerdoelen waarin elke vraag één woord of uitdrukking uitlicht en het antwoord een korte betekenis is.
// Meerkeuze blijft bestaan; de app wisselt af. Spelling telt bij typen gewoon mee (geen tikfout-coulance in Taal).
(function(){
  // kopjes boven de rijtjes bij "Koppel wat bij elkaar hoort" (ronde 12): per leerdoel, anders per subdomein
  const KOP_L9B={vorming:['Woorden','Betekenissen'],schooltaal:['Woorden','Betekenissen'],figuurlijk:['Uitdrukkingen','Betekenissen'],
    'W7.vorming':['Woorddelen','Betekenissen'],'W8.vorming':['Woorddelen','Betekenissen'],'W9.figuurlijk':['Zinnen','Stijlfiguren'],'W12.literair':['Zinnen','Stijlfiguren'],
    'S8.afkort':['Woorden','Afkortingen'],'Z3.tijd':['Nu','Verleden tijd'],'Z7.bijzin':['Zinnen','Bijzinnen'],'W12.schooltaal':['Woorden','Betekenissen']};
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').trim();
  // vraag waarin duidelijk is wat er moet komen: het hele werkwoord of grondwoord staat erbij, of het is een vaste opdracht
  const OPEN_VRAAG=/___[^(]*\([a-zë .,…]+\)|\(([a-zë ]+)\)\s*$|meervoud van|verkleinwoord van|maak je van|zelfstandig naamwoord hoort bij|^Eén [^,]+, (twee|drie|vier|zes|veel) …$/i;
  // gesloten keuze die elk kind kent (de/het, hun/hen/zij, die/dat/wat): daar mag een open plek zonder hint
  const GESLOTEN={'Z2.lidwoord':1,'Z7.hunhen':1,'Z9.betrekkelijk':1};
  const NIET_OPEN=/Kies het goede woord|Welke? (zin|notatie|schrijfwijze|teken|leesteken)|afkorting|overtreffende trap/i;
  const kortWoord=g=>{ const t=kaal(g); return t.length>0&&t.length<=30&&t.split(/\s+/).length<=3&&!/[.?!]$/.test(t)&&!/[<>]/.test(g) };
  const openOk=(ld,q)=>kortWoord(q.goed)&&!NIET_OPEN.test(kaal(q.vraag))&&(OPEN_VRAAG.test(kaal(q.vraag))||(GESLOTEN[ld.id]&&/___/.test(q.vraag)));
  const term=q=>{ const b=String(q.vraag).match(/<b>([^<]{2,60})<\/b>/); if(b) return b[1].trim();
    const a=String(q.vraag).match(/"([^"]{2,70})"/); return a?a[1].trim():'' };
  const lev=(a,b)=>{ if(Math.abs(a.length-b.length)>6) return 99; const d=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t } } return d[b.length] };
  // alleen een vraag zonder eigen inhoud ("Welke zin is goed?"): staat er iets in de stam ("Welke zin zegt dat alle …"),
  // dan valt die stam weg bij overtypen en is de opdracht niet meer eenduidig (keuring 28-12, S12.leestekens)
  const ZIN_VRAAG=/^Welke? (zin|schrijfwijze|notatie)( van een bedrag| voor een groot getal)? is (het best gepunctueerd|het best|goed geschreven|goed|correct)\?$/i;
  // "Welke zin betekent ...?" en "Welke zin bevat een fout?": daar is de andere zin niet fout of juist wél het antwoord, dus geen zin verbeteren
  const NIET_VERBETER=/betekent|bevat|fout/i;
  // de foute zin die het dichtst bij de goede ligt (1 tot 4 tekens anders), anders geen
  const bijnaZin=v=>{ const g=kaal(v.goed); let best=null, bd=5; v.fout.forEach(f=>{ const t=kaal(f[0]); const d=lev(t,g); if(d>0&&d<bd){ bd=d; best=t } }); return best };
  const ALLEEN_MC=/^(Welke? (spelling|schrijfwijze|meervoud|notatie|vorm)\b|Hoe schrijf je (het|dit woord)\b)/i;
  const openGeschikt=q=>!(ALLEEN_MC.test(kaal(q.vraag))&&!/\([^)]+\)/.test(kaal(q.vraag)));
  let open=0, kp=0, verb=0;
  for(const ld of LDS){
    const pool=ld.pool; if(!pool||!pool.length||ld.dom==='L'||ld.antw||ld.v3) continue; // V3 heeft een eigen vorm (bijna goed / fout)
    // 1) zelf typen: alleen de vragen die er geschikt voor zijn (de rest blijft meerkeuze)
    const ok=pool.filter(q=>openOk(ld,q));
    if(ok.length>=4&&ok.length>=pool.length/2){
      ld.openOk=v=>openOk(ld,v);
      ld.antw=v=>kaal(v.goed);
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']);
      open++; continue;
    }
    // 1b) verwarwoorden: zelf typen, met de twee woorden die je door elkaar haalt als hint
    const vw=pool.filter(q=>/^Kies het goede woord/.test(kaal(q.vraag))&&kortWoord(q.goed)&&q.fout.length&&kortWoord(q.fout[0][0]));
    if(ld.niv>=3&&vw.length>=4&&vw.length>=pool.length/2){
      ld.typVerwar=true;
      ld.openOk=v=>/^Kies het goede woord/.test(kaal(v.vraag))&&kortWoord(v.goed)&&v.fout.length>0&&kortWoord(v.fout[0][0]);
      ld.antw=v=>kaal(v.goed);
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']);
      open++; continue;
    }
    // 2) zin verbeteren (vanaf groep 5)
    const zin=pool.filter(q=>ZIN_VRAAG.test(kaal(q.vraag))&&!NIET_VERBETER.test(kaal(q.vraag))&&kaal(q.goed).length<=90&&bijnaZin(q));
    if(ld.niv>=3&&zin.length>=4&&zin.length>=pool.length/2){
      ld.verbeter=true; ld.hoofd=true; ld.leesteken=true;
      ld.openOk=v=>ZIN_VRAAG.test(kaal(v.vraag))&&!NIET_VERBETER.test(kaal(v.vraag))&&!!bijnaZin(v);
      ld.antw=v=>kaal(v.goed);
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'Deze zin is nog niet goed. Kijk naar hoofdletters, leestekens en spelling.',f[2]||ld.tag||'']);
      verb++; continue;
    }
    // 3) koppelen
    if(ld.koppel) continue;
    // alleen vragen met hetzelfde patroon (bv. 'Wat betekent: "#"?'), zodat het uitgelichte deel echt het onderwerp is
    const patroon=q=>{ const t=term(q); return t?kaal(String(q.vraag).split(t).join('#')):'' };
    const n={}; pool.forEach(q=>{ const p=patroon(q); if(p) n[p]=(n[p]||0)+1 });
    const BETEKENIS=/\bWat (betekent|bedoelt|bedoel je|doet|doe je|is een|is de|is het)\b/i;
    const vaak=Object.keys(n).filter(p=>n[p]>=5);
    const paren=[], links=new Set(), rechts=new Set();
    pool.forEach(q=>{ const t=term(q), g=kaal(q.goed); if(!t||!g||g.length>60||/___|~/.test(q.vraag)||!(vaak.includes(patroon(q))||BETEKENIS.test(kaal(q.vraag)))) return;
      const lk=t.toLowerCase(), rk=g.toLowerCase(); if(links.has(lk)||rechts.has(rk)) return; links.add(lk); rechts.add(rk); paren.push([esc(t),esc(g)]) });
    if(paren.length>=5){ const kop=KOP_L9B[ld.id]||KOP_L9B[ld.sub]||null; ld.koppel=(v,r)=>({vraag:'Koppel wat bij elkaar hoort.',paren:koppelVier(r.shuffle(paren)),kop}); kp++ }
  }
  // 4) leerdoelen die al zelf schrijven hadden (meerkeuze én typen): een vraag die alleen met de keuzes te beantwoorden is
  //    ("Welke spelling is goed?", "Hoe schrijf je het?" zonder het woord of een hint erbij) blijft meerkeuze
  for(const ld of LDS){ if(!ld.antw||ld.openOk||!ld.opties||!ld.pool||!ld.pool.length||!ld.pool[0].vraag) continue;
    const n=ld.pool.filter(openGeschikt).length;
    if(!n){ delete ld.antw; delete ld.fouten }   // geen enkele vraag is zonder keuzes te beantwoorden: alleen meerkeuze
    else if(n<ld.pool.length) ld.openOk=openGeschikt }
  // een open vorm bij een vraag die er niet geschikt voor is → meerkeuze met hetzelfde zaadje
  const _maakItemVorm=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemVorm(id,opt); const ld=LD[id];
    if(ld&&ld.openOk&&(it.vorm==='open'||it.vorm==='faded2')&&!ld.openOk(it.v)) it=_maakItemVorm(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
    if(ld&&ld.typVerwar&&it.vorm==='open'){ const twee=[kaal(it.v.goed),kaal(it.v.fout[0][0])].sort((a,b)=>a.localeCompare(b,'nl'));
      it.vraag=String(it.vraag).replace('Kies het goede woord','Typ het goede woord')+`<br><i>Typ ${esc(twee[0])} of ${esc(twee[1])}.</i>` }   // geen "Kies uit": er zijn geen knoppen (scan 28-12)
    if(ld&&ld.verbeter&&it.vorm==='open'){ it.vraag=`Deze zin bevat een fout. Typ de zin goed over.<span class="breedvak"></span><br><i>${esc(bijnaZin(it.v))}</i>` }
    return it };
  // synoniemen en tegenstellingen: koppelen met de woordenlijst van het niveau (verzameld uit de generator)
  for(const ld of LDS){ if(ld.sub!=='relaties'||ld.koppel||!/\.relaties$/.test(ld.id)) continue;
    const syn=new Map(), teg=new Map();
    for(let s=1;s<=400;s++){ let v; try{ v=ld.gen(RNG(s*31+7)) }catch(e){ break } if(!v||!v.e) break;
      if(v.e.syn&&!syn.has(v.e.w)) syn.set(v.e.w,v.e.syn); if(v.e.teg&&!teg.has(v.e.w)) teg.set(v.e.w,v.e.teg) }
    const uniek=m=>{ const r=new Set(), out=[]; m.forEach((b,w)=>{ const k=b.toLowerCase(); if(!r.has(k)&&!m.has(b)){ r.add(k); out.push([esc(w),esc(b)]) } }); return out };
    const ps=uniek(syn), pt=uniek(teg);
    if(ps.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel woorden die hetzelfde betekenen.',paren:r.shuffle(ps).slice(0,4)});
    else if(pt.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel elk woord aan het tegenovergestelde.',paren:r.shuffle(pt).slice(0,4)});
    if(ld.koppel) kp++ }
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__vormenExtra={open,verbeter:verb,koppel:kp};
})();
// Z9.betrekkelijk zelf typen: na alles/iets/niets, het enige en een overtreffende trap zijn "wat" en "dat" allebei goed
// (scan uitleg-alle-antwoorden 25-12; de uitleg zegt "dat mag ook", dus het nakijken moet dat ook goed rekenen).
// Ook Z7.hunhen ("Alles ___ hij zei"; keuring 16, 25-12).
['Z9.betrekkelijk','Z7.hunhen'].forEach(id=>{ const ld=LD[id]; if(!ld) return;
  ld.alt=v=>String(v.goed||'').replace(/<[^>]*>/g,'').trim()==='wat'?['dat']:[];
});
// Andere goede antwoorden bij zelf typen (ronde 27-12, keuring 16). Regel: een goed antwoord mag nooit fout tellen.
// Koppelen: nooit twee betekenissen in één koppelvraag die hetzelfde kernwoord hebben ("toch, ondanks dat" en "toch, echter";
// twee keer "niet terug te draaien"): dan zijn ze niet te scheiden (controle 2-1-2027).
const KOPPEL_STOP=new Set(['niet','een','het','van','voor','iets','heel','met','dat','die','wat','als','bij','aan','naar','door','over','zijn','maar','ook','nog','wel','geen','meer','heeft','wordt','hebt','kan','kunnen','doen','zonder','tussen','waar','elkaar','andere','ander','iemand','alles','niets','zoals','tekst','schrijver','argument','lezer','lezers']);
function koppelKern(t){ return String(t).toLowerCase().replace(/<[^>]*>/g,' ').split(/[^a-zà-ÿ]+/).filter(w=>w.length>=4&&!KOPPEL_STOP.has(w)||w==='toch') }
function koppelBotst(a,b){ const x=koppelKern(a); if(koppelKern(b).some(w=>x.some(y=>y===w||Math.min(y.length,w.length)>=5&&(y.startsWith(w)||w.startsWith(y))))) return true;   // terug / teruggedraaid
  return false }
function koppelVier(paren,n=4){ const uit=[]; for(const p of paren){ if(uit.length>=n) break; if(uit.some(q=>koppelBotst(q[1],p[1]))) continue; uit.push(p) }
  return uit.length>=3?uit:paren.slice(0,n) }
(function(){
  const kaalT=x=>String(x||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  // per leerdoel: goed antwoord -> ook goed
  const WOORD={'W6.vorming':{keuze:['keus']},'W10.verwar':{insinueert:['impliceert']},   // keuring 1-1-2027: wie impliceert typt, is ook goed te verdedigen
    'Z9.betrekkelijk':{waarin:['waar'],waarop:['waar'],waar:['waarin']}};   // het huis waar/waarin ik ben geboren (Taaladvies: allebei goed)
  // zin verbeteren: de fout is ook op een andere goede manier weg
  const ZIN={'Daarna aten we een ijsje.':['Daarna aten wij een ijsje.'],'Later op de dag gingen we zwemmen.':['Later op de dag gingen wij zwemmen.'],
    'Omdat het regende, bleven we binnen.':['Omdat het regende, bleven wij binnen.'],'Dat heeft geen zin.':['Dat heeft geen nut.'],
    'Ondanks de regen gingen we wandelen.':['Ondanks het regenen gingen we wandelen.'],
    'Niemand twijfelt eraan dat het klimaat verandert.':['Niemand betwijfelt dat het klimaat verandert.'],
    'Zowel de inhoud als de vorm schiet tekort.':['Zowel de inhoud als de vorm schieten tekort.']};
  for(const ld of LDS){
    const w=WOORD[ld.id], zin=ld.verbeter&&ld.dom==='Z';
    if(!w&&!zin) continue;
    const oud=ld.alt;
    ld.alt=v=>{ const g=kaalT(v.goed), uit=(oud?oud(v):[]).concat(w&&w[g]||[]);
      if(zin){ const z=[g].concat(ZIN[g]||[]);
        z.forEach(x=>{ uit.push(x);
          const k=x.replace(/, (omdat|doordat|als|toen|wanneer|terwijl)\b/g,' $1'); if(k!==x) uit.push(k);   // komma voor een bijzin mag weg (Taaladvies)
        });
        // de punt aan het eind is bij Zinnen niet waar het om gaat: zonder slotpunt telt ook goed
        uit.slice().forEach(x=>{ if(/\.$/.test(x)) uit.push(x.slice(0,-1)) });
        // ook de hoofdletter aan het begin is bij Zinnen niet de gevraagde fout (zinsbouw, stijl): met kleine letter telt ook goed (scan 28-12)
        uit.slice().forEach(x=>{ const k=x.charAt(0).toLowerCase()+x.slice(1); if(k!==x) uit.push(k) });
      }
      return uit.filter((x,i,a)=>x&&x!==g&&a.indexOf(x)===i) };
  }
})();
// Werkwoorden: bij houden, rijden, snijden en glijden mag de d in de stam weg (ik hou, hou jij, rij!; Taaladvies / Team Taaladvies
// "werkwoorden vervoegen 1"). De stam is alleen het goede antwoord bij ik, bij jij/je achter de persoonsvorm en in de gebiedende wijs,
// dus precies daar telt de vorm zonder d ook goed. Bij jij/hij ervoor blijft het houdt/rijdt (controle 2-1-2027).
(function(){
  const ZONDER_D=/^(houd|rijd|snijd|glijd)$/i;
  for(const ld of LDS){
    if(ld.dom!=='S'||!/^S\d+\.ww/.test(ld.id)) continue;
    const oud=ld.alt;
    ld.alt=v=>{ const uit=(oud?oud(v):[]).slice(); const g=String(v.goed||'').replace(/<[^>]*>/g,'').trim();
      if(ZONDER_D.test(g)) uit.push(g.slice(0,-1));
      return uit.filter((x,i,a)=>x&&x!==g&&a.indexOf(x)===i) };
  }
})();
// Stijl verbeteren in een beschouwing of essay (Z11.formuleren, Z12.redactie): een goede herschrijving kan op veel manieren,
// en geen lijst met varianten dekt ze allemaal. Daarom hier alleen meerkeuze: in welke zin staat de fout (controle 2-1-2027).
['Z11.formuleren','Z12.redactie'].forEach(id=>{ const ld=LD[id]; if(ld) delete ld.sab });
