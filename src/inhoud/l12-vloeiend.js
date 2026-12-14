// ===== Vloeiend lezen groep 4 t/m 6 (niveau 2-4) =====
// Verbeterronde 3, stap 5 (akkoord Sander 11-12). Na groep 3 moet het woordlezen vlot en automatisch worden.
// Twee oefenvormen uit het leesonderwijs:
// - flitsen (Wentink 1997): het woord of de zin staat er maar even; je leert het woordbeeld in één keer herkennen;
// - wisselrijen (Van den Broeck 1997): de keuzes lijken op elkaar en verschillen in één letter of klank,
//   zodat je nauwkeurig moet lezen in plaats van raden.
// Meelezen kan bij elke vraag met de voorleesknop (stem Aoede met meeloopbalk). Er wordt geen stem opgenomen.
// Alleen oefenen (oefen:true): flitsen met een tijd past niet in een toets.
// Elk woord in een rij is een bestaand woord: dit is geen spellingoefening, het gaat om goed kijken.
const VLOEIEND={
  2:{ms:1500,zinMs:2800,naam:'Vlot lezen: korte woorden flitsen',
    rijen:[['kast','kist','kost','kust'],['bal','bel','bol','bil'],['tent','rent','vent','kent'],['slak','slik','slok','slim'],
      ['stoel','stoep','stoer','steel'],['vlag','vlak','vlek','vlok'],['krab','kras','krat','kraag'],['plank','plant','plas','plak'],
      ['meer','meel','mees','mier'],['boom','boon','boor','boot'],['maan','man','mand','maand'],['vis','vos','vies','vlies'],
      ['kaas','kaars','kaart','kaal'],['spin','spil','spit','spek'],['hond','hand','rond','mond'],['pen','pan','pin','pon']],
    zinnen:[['De kat zit op de mat.','De kat zit op de mand.','De kat zat op de mat.','De rat zit op de mat.'],
      ['Ik heb een rode bal.','Ik heb een rode bel.','Ik had een rode bal.','Ik heb een rode sok.'],
      ['Sam loopt naar school.','Sam rent naar school.','Sam loopt naar huis.','Sem loopt naar school.'],
      ['Mama bakt een taart.','Mama bakt een koek.','Mama at een taart.','Papa bakt een taart.'],
      ['De hond blaft hard.','De hond blaft niet.','De hond blaft hier.','De hond graaft hard.'],
      ['Wij gaan naar het bos.','Wij gaan naar het bad.','Wij gingen naar het bos.','Jij gaat naar het bos.'],
      ['Het regent en het waait.','Het regent en het vriest.','Het regende en het waait.','Het sneeuwt en het waait.'],
      ['Lisa eet een appel.','Lisa eet een peer.','Lisa at een appel.','Lisa pakt een appel.']]},
  3:{ms:1000,zinMs:2400,naam:'Vlot lezen: langere woorden flitsen',
    rijen:[['fietsen','fietser','fietste','fietsje'],['lepel','lepels','label','labels'],['regen','regel','reken','reden'],
      ['winkel','winkels','wankel','wikkel'],['kasteel','kastelen','kastje','kastanje'],['bloemen','bloempot','bloemkool','bloesem'],
      ['zwemmen','zwemmer','zwembad','zwerven'],['school','scholen','schoen','schol'],['verkeer','verkeerd','verkeren','verkeert'],
      ['jarig','jaren','jagen','jasje'],['koffer','koffie','koper','kopie'],['vogel','vogels','vleugel','kogel'],
      ['tekenen','tekening','rekenen','rekening'],['bakker','bakken','bakkerij','bakje']],
    zinnen:[['De bakker bakt vers brood.','De bakker bakt veel brood.','De bakker bakte vers brood.','De bakker verkoopt vers brood.'],
      ['Mijn opa woont in een dorp.','Mijn oma woont in een dorp.','Mijn opa woonde in een dorp.','Mijn opa woont in een stad.'],
      ['We fietsen samen naar het strand.','We fietsten samen naar het strand.','We lopen samen naar het strand.','We fietsen samen naar het park.'],
      ['De vogels zingen in de boom.','De vogels zitten in de boom.','De vogel zingt in de boom.','De vogels zingen op het dak.'],
      ['Na school speel ik buiten.','Na school speelde ik buiten.','Na school speel ik binnen.','Voor school speel ik buiten.'],
      ['De juf leest een verhaal voor.','De juf las een verhaal voor.','De juf leest een gedicht voor.','De meester leest een verhaal voor.'],
      ['In de winter is het vaak koud.','In de winter is het soms koud.','In de zomer is het vaak koud.','In de winter was het vaak koud.'],
      ['Tim zoekt zijn rode jas.','Tim zocht zijn rode jas.','Tim zoekt zijn rode tas.','Tom zoekt zijn rode jas.']]},
  4:{ms:700,zinMs:2000,naam:'Vlot lezen: lange woorden en zinnen flitsen',
    rijen:[['verjaardag','verjaardagen','vervaldag','verlofdag'],['ontbijten','ontbijtje','ontbijt','ontbeten'],
      ['bibliotheek','bibliotheken','bibliothecaris','biologie'],['vakantie','vakanties','vacature','vakantiehuis'],
      ['onderwijzer','onderwijzers','onderwerpen','onderwijzen'],['schildpad','schildpadden','schilderij','schilder'],
      ['olifant','olifanten','oliebol','olijfolie'],['computer','computers','component','compliment'],
      ['avontuur','avonturen','avondeten','avondrood'],['geschiedenis','geschiedenissen','geschieden','gescheiden'],
      ['temperatuur','temperaturen','temperament','tempo'],['wandelen','wandeling','wandelaar','wandelde']],
    zinnen:[['Op woensdag gaan we naar de bibliotheek.','Op woensdag gingen we naar de bibliotheek.','Op donderdag gaan we naar de bibliotheek.','Op woensdag gaan we naar de boekwinkel.'],
      ['De olifanten drinken bij de rivier.','De olifanten dronken bij de rivier.','De olifanten drinken bij de vijver.','De olifant drinkt bij de rivier.'],
      ['Tijdens de vakantie kampeerden we in Frankrijk.','Tijdens de vakantie kampeerden we in Spanje.','Tijdens de vakantie kamperen we in Frankrijk.','Na de vakantie kampeerden we in Frankrijk.'],
      ['De temperatuur daalt vannacht onder nul.','De temperatuur daalde vannacht onder nul.','De temperatuur stijgt vannacht boven nul.','De temperatuur daalt morgen onder nul.'],
      ['Mijn zus heeft een spannend avontuur beleefd.','Mijn zus heeft een spannend avontuur gelezen.','Mijn broer heeft een spannend avontuur beleefd.','Mijn zus had een spannend avontuur beleefd.'],
      ['Na het ontbijt fietsen we naar school.','Na het ontbijt fietsten we naar school.','Voor het ontbijt fietsen we naar school.','Na het ontbijt lopen we naar school.'],
      ['De schildpad wandelt langzaam door de tuin.','De schildpad wandelde langzaam door de tuin.','De schildpad wandelt langzaam door het gras.','De schildpad kruipt langzaam door de tuin.'],
      ['Bij geschiedenis leren we over de ridders.','Bij geschiedenis leerden we over de ridders.','Bij geschiedenis leren we over de kastelen.','Bij aardrijkskunde leren we over de ridders.']]},
};
[2,3,4].forEach(niv=>{ const V=VLOEIEND[niv];
  L({id:`L${niv}.vloeiend`,niv,dom:'L',sub:'woordlezen',naam:V.naam,oefen:true,
    uitleg:'Lees het woord in één keer. Kijk naar het hele woord tegelijk. Let op: de keuzes lijken op elkaar. Soms scheelt het maar één letter.',
    gen:r=>{ const zin=r.f()<0.4; const rij=r.pick(zin?V.zinnen:V.rijen); const w=r.pick(rij); return {zin,w,f:r.shuffle(rij.filter(x=>x!==w)).slice(0,3)} },
    vraag:v=>`${v.zin?'De zin':'Het woord'} staat er maar even. Lees goed!<div class="flitswoord${v.zin?' zin':''}" data-ms="${v.zin?V.zinMs:V.ms}">${v.w}</div><button type="button" class="knop zacht klein flitsopnieuw" style="display:none" onclick="flitsStart(true)">Nog één keer flitsen</button>`,
    opties:v=>[[v.w,true]].concat(v.f.map(x=>[x,false,`Er stond: "${v.w.replace(/[.?!]$/,'')}". Jij koos: "${x.replace(/[.?!]$/,'')}". Kijk nog eens goed.`,'woordbeeld'])),
    goedUitleg:v=>`Goed gelezen: ${v.w}`
  });
});
