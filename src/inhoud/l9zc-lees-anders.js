// ---------- Lezen: uitleg die past bij de soort vraag (kwaliteitscontrole 1-1-2027) ----------
// Bij L*.verbanden en L*.kritisch gaf "Andere uitleg" altijd dezelfde algemene tekst, ook bij een vraag over iets anders
// (beeldspraak, de afloop van een verhaal). Nu kiezen we de uitleg bij de soort vraag. Past geen soort, dan de gewone uitleg.
(function(){
  const V=[
    [/functie|wat doet (de|deze) (zin|alinea)|ten opzichte van/i,'Vraag je af wat dit stuk doet. Geeft het een voorbeeld, een reden of een tegenwerping? Of een conclusie?'],
    [/signaalwoord|welk woord|wat doet het woord|wat (geeft|laat|drukt|betekent)\b.*\b(toch|maar|echter|bovendien|daardoor|daarom|omdat|zo|pas)\b|verband|^"[^"]*"\s*(waardoor|waarom)\?$/i,'Kijk naar het signaalwoord. Maar en toch: een tegenstelling. Want en omdat: een reden. Daardoor en dus: een gevolg. Bovendien en ook: er komt iets bij.'],
    [/wie is|wie zijn|verwijst|bedoeld|naar wie|zulke|bij welke|dan wat|^"[^"]*"\s*wat is\b/i,'Een verwijswoord wijst terug. Zoek in de zin ervoor. Welk woord past op die plek?'],
    [/vergelijkt|beeldspraak|^wat is "[^"]*" in deze tekst/i,'Beeldspraak zegt iets op een andere manier. Wat is het echte ding? En wat lijkt erop?'],
    [/^(waarom|waardoor|wat gebeurt|wat doen)/i,'Zoek de plek in de tekst. Wat gebeurt er eerst? En wat komt daardoor?']
  ];
  const K=[
    [/feit|een mening\b|controleren/i,'Een feit kun je controleren. Een mening is wat iemand vindt.'],
    [/bedoelt .* met/i,'Lees de zinnen om deze woorden heen. Wat bedoelt de schrijver echt?'],
    [/standpunt|argument|voor of tegen|bewering|reageert|mening van|vindt de schrijver/i,'Het standpunt is wat de schrijver vindt. Een argument is een reden voor dat standpunt.'],
    [/wie vertelt|vanuit wie|wat voor verteller|ik-verteller/i,'Kijk naar de woorden ik en hij of zij. Vertelt iemand uit het verhaal het? Of iemand die erbuiten staat?'],
    [/loopt .* af|verhaal|trainer/i,'Lees het slot nog eens. Wat is er aan het eind anders dan aan het begin?'],
    [/doel|bedoeling|wil de schrijver|waarom schreef|wat voor tekst|soort tekst|instructie|informeren of overtuigen/i,'Vraag je af wat de schrijver wil. Informeren, overtuigen, amuseren of uitleggen hoe iets moet?'],
    [/waarom noemt|voorzichtig|hoe schrijft|laatste zin/i,'Vraag je af waarom de schrijver dit erbij zet. Maakt het iets duidelijk? Of wil hij je overtuigen?']
  ];
  const kies=(lijst,vraag)=>{ const t=String(vraag||'').replace(/<[^>]*>/g,'').trim(); const m=lijst.find(([re])=>re.test(t)); return m?m[1]:null };
  LDS.filter(l=>/^L\d+\.(verbanden|kritisch)$/.test(l.id)&&!l.anders).forEach(l=>{
    const lijst=/verbanden$/.test(l.id)?V:K;
    l.anders=v=>v&&v.q?kies(lijst,v.q.vraag):null;
  });
})();
