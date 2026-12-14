// ===== Minder meerkeuze in niveau 8-9 (ronde 11, voorstel V4; keuze Sander 14-12-2026) =====
// Doel: buiten lezen hoogstens 50% meerkeuze per niveau, net als niveau 10-12 (l9da-koppel-hoog.js).
// 1) Leerdoelen op niveau 8-9 die al een koppelvorm hebben: die vorm komt vaker aan de beurt (koppelHoog).
// 2) Drie leerdoelen die alleen meerkeuze hadden, krijgen een koppelvorm met vaste, met de hand gekozen paren.
//    Elk paar heeft precies één goede partner, ook als je alle vier de paren naast elkaar ziet.
(function(){
  const KOP={
    'W8.figuurlijk':{vraag:'Welk werkwoord hoort bij de vaste verbinding? Koppel ze.',paren:[
      ['Een besluit …','nemen'],['Kritiek …','leveren'],['Een vraag …','stellen'],['Rekening … met iets','houden'],
      ['Aandacht … aan iets','besteden'],['Een rol …','spelen'],['Een conclusie …','trekken'],['Een beroep … op iemand','doen'],
      ['Ergens een stokje voor …','steken'],['Iets op de lange baan …','schuiven']]},
    'Z8.discussie':{vraag:'Koppel elk begrip aan de goede uitleg.',paren:[
      ['compromis','een oplossing waarbij beide partijen iets toegeven'],
      ['debat','een gesprek met vaste standpunten en vaste spreektijd'],
      ['notulen','een verslag van wat er in een overleg is besproken'],
      ['gespreksleider','iemand die de beurten verdeelt en tussendoor samenvat'],
      ['actiepunt','een afspraak over wie wat voor wanneer doet'],
      ['agenda','de lijst met onderwerpen voor het overleg'],
      ['tegenargument','een reden die ingaat tegen een standpunt'],
      ['doorvragen','nog een vraag stellen om de ander beter te begrijpen']]},
    'Z9.zinsbouw':{vraag:'Koppel elk begrip aan de goede uitleg.',paren:[
      ['tangconstructie','een lang stuk tussen lidwoord en zelfstandig naamwoord'],
      ['naamwoordstijl','veel zelfstandige naamwoorden waar een werkwoord duidelijker is'],
      ['lijdende vorm','een zin met worden of zijn, waarin wie iets doet naar achteren gaat of wegvalt'],
      ['tussenzin','een stuk dat midden in een andere zin staat, vaak tussen komma\'s'],
      ['samengestelde zin','een zin met twee of meer persoonsvormen']]}
  };
  let kp=0, hoog=0;
  for(const [id,k] of Object.entries(KOP)){ const ld=LD[id]; if(!ld||ld.koppel) continue;
    const paren=k.paren.map(p=>[esc(p[0]),esc(p[1])]);
    ld.koppel=(v,rng)=>({vraag:k.vraag,paren:rng.shuffle(paren).slice(0,4)}); ld.koppelParen=paren; ld.koppelHoog=true; kp++ }
  for(const ld of LDS){ if((ld.niv===8||ld.niv===9)&&ld.dom!=='L'&&ld.koppel&&!ld.koppelHoog){ ld.koppelHoog=true; hoog++ } }
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__koppel89={koppel:kp,hoog};
})();
