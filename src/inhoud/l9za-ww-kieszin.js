// ===== Werkwoordspelling: kies de goede zin (referentiesets 1-1-2027, keuze Sander via thread 16) =====
// Groep 8 scoort het laagst op werkwoordspelling (1F 68%, 2F 52%). De app oefende dat bijna alleen door te typen.
// Nieuwe vorm naast typen: "In welke zin is het werkwoord goed gespeld?" met vier eigen zinnen (geen zinnen uit ankersets).
// Per leerdoel een lijst zinparen [goede zin, zin met een echte kindfout, uitleg]. Een opgave = de goede zin uit één paar
// en de foute zinnen uit drie andere paren. In elke zin wordt maar één werkwoord beoordeeld.
// Dit is strenge spelling: meerkeuze, dus geen tikfoutregel. De afwisselregel telt deze vorm als meerkeuze.
(function(){
  const ZK_VRAAG='In welke zin is het werkwoord goed gespeld?';
  const BANK={
    // groep 6: stam op d in de tegenwoordige tijd (max 12 woorden)
    'S4.ww-d':[
      ['Hij vindt zijn pen niet meer.','Hij vind zijn pen niet meer.','Hij is enkelvoud: stam vind + t = vindt.'],
      ['Mijn zus wordt morgen negen jaar.','Mijn zus word morgen negen jaar.','Mijn zus is zij: stam word + t = wordt.'],
      ['Ik word later dierenarts.','Ik wordt later dierenarts.','Bij ik schrijf je alleen de stam: ik word.'],
      ['Opa rijdt elke dag naar de markt.','Opa rijd elke dag naar de markt.','Opa is hij: stam rijd + t = rijdt.'],
      ['Ik houd niet van spinazie.','Ik houdt niet van spinazie.','Bij ik schrijf je alleen de stam: ik houd.'],
      ['Word jij ook moe van dat lawaai?','Wordt jij ook moe van dat lawaai?','Jij staat achter de persoonsvorm. Dan komt er geen t: word jij.'],
      ['Zij antwoordt meteen op de vraag.','Zij antwoord meteen op de vraag.','Zij is enkelvoud: stam antwoord + t = antwoordt.'],
      ['Mijn broer bindt zijn veters vast.','Mijn broer bind zijn veters vast.','Mijn broer is hij: stam bind + t = bindt.'],
      ['Vind jij dit boek ook leuk?','Vindt jij dit boek ook leuk?','Jij staat achter de persoonsvorm. Dan komt er geen t: vind jij.'],
      ['Het water in de pan wordt heet.','Het water in de pan word heet.','Het water is het: stam word + t = wordt.'],
      ['Ik vind de toets best makkelijk.','Ik vindt de toets best makkelijk.','Bij ik schrijf je alleen de stam: ik vind.'],
      ['De juf zendt een mail naar de ouders.','De juf zend een mail naar de ouders.','De juf is zij: stam zend + t = zendt.']
    ],
    // groep 7: verleden tijd, 't kofschip (max 15 woorden)
    'S5.ww-vt':[
      ['Gisteren fietste ik naar school.','Gisteren fietsde ik naar school.','De stam fiets eindigt op een s. Die zit in \'t kofschip: fietste.'],
      ['Vorige week speelde Mila in het park.','Vorige week speelte Mila in het park.','De stam speel eindigt op een l. Die zit niet in \'t kofschip: speelde.'],
      ['Opa rookte vroeger elke dag een sigaar.','Opa rookde vroeger elke dag een sigaar.','De stam rook eindigt op een k. Die zit in \'t kofschip: rookte.'],
      ['Ik wachtte lang op de bus.','Ik wachte lang op de bus.','Stam wacht + te = wachtte, met twee keer een t.'],
      ['Zij verhuisde vorig jaar naar een ander dorp.','Zij verhuiste vorig jaar naar een ander dorp.','Kijk naar het hele werkwoord: verhuizen, met een z. De z zit niet in \'t kofschip: verhuisde.'],
      ['De koning leefde lang en gelukkig.','De koning leefte lang en gelukkig.','Leven heeft een v. De v zit niet in \'t kofschip: leefde.'],
      ['Ik maakte mijn huiswerk aan de keukentafel.','Ik maakde mijn huiswerk aan de keukentafel.','De stam maak eindigt op een k. Die zit in \'t kofschip: maakte.'],
      ['De baby huilde de hele nacht.','De baby huilte de hele nacht.','De stam huil eindigt op een l. Die zit niet in \'t kofschip: huilde.'],
      ['Tim stopte vorig jaar met voetbal.','Tim stopde vorig jaar met voetbal.','De stam stop eindigt op een p. Die zit in \'t kofschip: stopte.'],
      ['De hond blafte naar de postbode.','De hond blafde naar de postbode.','De stam blaf eindigt op een f. Die zit in \'t kofschip: blafte.'],
      ['Mijn moeder belde de dokter.','Mijn moeder belte de dokter.','De stam bel eindigt op een l. Die zit niet in \'t kofschip: belde.'],
      ['Ik antwoordde snel op zijn vraag.','Ik antwoorde snel op zijn vraag.','Stam antwoord + de = antwoordde, met twee keer een d.']
    ],
    // groep 7: voltooid deelwoord, d of t (max 15 woorden)
    'S5.ww-vd':[
      ['Ik heb de hele dag gefietst.','Ik heb de hele dag gefietsd.','De stam fiets eindigt op een s. Die zit in \'t kofschip: gefietst.'],
      ['Hij heeft zijn kamer opgeruimd.','Hij heeft zijn kamer opgeruimt.','De stam ruim eindigt op een m. Die zit niet in \'t kofschip: opgeruimd.'],
      ['Zij heeft een mooie tekening gemaakt.','Zij heeft een mooie tekening gemaakd.','De stam maak eindigt op een k. Die zit in \'t kofschip: gemaakt.'],
      ['Het heeft vannacht flink gesneeuwd.','Het heeft vannacht flink gesneeuwt.','De stam sneeuw eindigt op een w. Die zit niet in \'t kofschip: gesneeuwd.'],
      ['Ik heb mijn oma gebeld.','Ik heb mijn oma gebelt.','De stam bel eindigt op een l. Die zit niet in \'t kofschip: gebeld.'],
      ['Er is iets vreemds gebeurd.','Er is iets vreemds gebeurt.','Na het woord is komt het voltooid deelwoord. De r zit niet in \'t kofschip: gebeurd.'],
      ['Opa heeft het hek geverfd.','Opa heeft het hek geverft.','Verven heeft een v. De v zit niet in \'t kofschip: geverfd.'],
      ['Mijn broer is vorige maand verhuisd.','Mijn broer is vorige maand verhuist.','Verhuizen heeft een z. De z zit niet in \'t kofschip: verhuisd.'],
      ['Je hebt goed geoefend voor de toets.','Je hebt goed geoefent voor de toets.','De stam oefen eindigt op een n. Die zit niet in \'t kofschip: geoefend.'],
      ['De kat heeft de muis gepakt.','De kat heeft de muis gepakd.','De stam pak eindigt op een k. Die zit in \'t kofschip: gepakt.'],
      ['Zij heeft de hele zomer gewerkt.','Zij heeft de hele zomer gewerkd.','De stam werk eindigt op een k. Die zit in \'t kofschip: gewerkt.'],
      ['Het brood is al gesmeerd.','Het brood is al gesmeert.','De stam smeer eindigt op een r. Die zit niet in \'t kofschip: gesmeerd.']
    ],
    // groep 8: d, t of dt gemengd (max 15 woorden)
    'S6.ww-mix':[
      ['De moeder van Sem wordt snel boos.','De moeder van Sem word snel boos.','Het onderwerp is de moeder: enkelvoud. Stam word + t = wordt.'],
      ['Wordt het morgen mooi weer?','Word het morgen mooi weer?','Het onderwerp is het: stam word + t = wordt. Alleen bij jij erachter komt er geen t.'],
      ['Gebeurt dat elke dag?','Gebeurd dat elke dag?','Gebeurt is hier de persoonsvorm in de tegenwoordige tijd: stam gebeur + t.'],
      ['Jij vindt dit vast moeilijk.','Jij vind dit vast moeilijk.','Jij staat vóór de persoonsvorm: stam vind + t = vindt.'],
      ['Hij verbrandt het oude papier.','Hij verbrand het oude papier.','Hij is enkelvoud: stam verbrand + t = verbrandt.'],
      ['De kinderen worden steeds groter.','De kinderen wordt steeds groter.','Het onderwerp is de kinderen: meervoud. Dan schrijf je het hele werkwoord: worden.'],
      ['Ik antwoord altijd eerlijk.','Ik antwoordt altijd eerlijk.','Bij ik schrijf je alleen de stam: ik antwoord.'],
      ['Iedereen in de klas vindt het leuk.','Iedereen in de klas vind het leuk.','Iedereen is enkelvoud: stam vind + t = vindt.'],
      ['Rijd jij morgen mee naar het strand?','Rijdt jij morgen mee naar het strand?','Jij staat achter de persoonsvorm. Dan komt er geen t: rijd jij.'],
      ['Het meisje met de rode jas houdt van paarden.','Het meisje met de rode jas houd van paarden.','Het onderwerp is het meisje: enkelvoud. Stam houd + t = houdt.'],
      ['Hij praat veel te hard.','Hij praatt veel te hard.','De stam praat eindigt al op een t. Er komt geen tweede t bij.'],
      ['Wacht je even op mij?','Wachtt je even op mij?','De stam wacht eindigt al op een t. Er komt geen tweede t bij.']
    ],
    // groep 8: bijvoeglijk gebruikt voltooid deelwoord of verleden tijd (max 15 woorden)
    'S6.ww-bn':[
      ['Het verbrande brood ligt in de prullenbak.','Het verbrandde brood ligt in de prullenbak.','Hier staat het voltooid deelwoord verbrand voor een zelfstandig naamwoord. Met een e erachter: verbrande, één d.'],
      ['De geplakte band hield het niet lang.','De geplakde band hield het niet lang.','Plakken: de k zit in \'t kofschip, dus geplakt. Met een e erachter: geplakte.'],
      ['Gisteren verbrandde ik mijn vingers aan de pan.','Gisteren verbrande ik mijn vingers aan de pan.','Dit is de verleden tijd: stam verbrand + de = verbrandde.'],
      ['Het geverfde hek glimt in de zon.','Het geverfte hek glimt in de zon.','Verven heeft een v, dus geverfd. Met een e erachter: geverfde.'],
      ['De verhuisde buren sturen ons een kaartje.','De verhuiste buren sturen ons een kaartje.','Verhuizen heeft een z, dus verhuisd. Met een e erachter: verhuisde.'],
      ['Hij antwoordde meteen op mijn bericht.','Hij antwoorde meteen op mijn bericht.','Dit is de verleden tijd: stam antwoord + de = antwoordde.'],
      ['De gepoetste schoenen staan bij de deur.','De gepoetsde schoenen staan bij de deur.','Poetsen: de s zit in \'t kofschip, dus gepoetst. Met een e erachter: gepoetste.'],
      ['Het vliegtuig landde veilig op het vliegveld.','Het vliegtuig lande veilig op het vliegveld.','Dit is de verleden tijd: stam land + de = landde.'],
      ['De geleende fiets was veel te groot.','De geleente fiets was veel te groot.','Lenen: de n zit niet in \'t kofschip, dus geleend. Met een e erachter: geleende.'],
      ['De gewaarschuwde kinderen bleven binnen.','De gewaarschuwte kinderen bleven binnen.','Waarschuwen: de w zit niet in \'t kofschip, dus gewaarschuwd. Met een e erachter: gewaarschuwde.'],
      ['Het gebruikte bord staat op het aanrecht.','Het gebruikde bord staat op het aanrecht.','Gebruiken: de k zit in \'t kofschip, dus gebruikt. Met een e erachter: gebruikte.'],
      ['De brandweer redde de kat uit de boom.','De brandweer rede de kat uit de boom.','Dit is de verleden tijd van redden: stam red + de = redde.']
    ],
    // 2F (klas 1-2): werkwoordspelling in langere zinnen (max 20 woorden)
    'S8.ww-zin':[
      ['Een van mijn vrienden wordt volgende week twaalf jaar.','Een van mijn vrienden word volgende week twaalf jaar.','Het onderwerp is een (van mijn vrienden): enkelvoud. Stam word + t = wordt.'],
      ['Het boek dat ik van mijn oom kreeg, vind ik erg spannend.','Het boek dat ik van mijn oom kreeg, vindt ik erg spannend.','Het onderwerp is ik, en dat staat achter de persoonsvorm: ik vind.'],
      ['Volgens de weerman wordt het morgen in het hele land zonnig.','Volgens de weerman word het morgen in het hele land zonnig.','Het onderwerp is het: stam word + t = wordt.'],
      ['De buurvrouw die naast ons woont, antwoordt nooit op onze vragen.','De buurvrouw die naast ons woont, antwoord nooit op onze vragen.','Het onderwerp is de buurvrouw: enkelvoud. Stam antwoord + t = antwoordt.'],
      ['Toen de bel ging, verbrandde de kok per ongeluk de soep.','Toen de bel ging, verbrande de kok per ongeluk de soep.','Dit is de verleden tijd: stam verbrand + de = verbrandde.'],
      ['Waarom word jij altijd zo boos als je verliest?','Waarom wordt jij altijd zo boos als je verliest?','Jij staat achter de persoonsvorm. Dan komt er geen t: word jij.'],
      ['Het pas geschilderde hek mag je nog niet aanraken.','Het pas geschilderte hek mag je nog niet aanraken.','Schilderen: de r zit niet in \'t kofschip, dus geschilderd. Met een e erachter: geschilderde.'],
      ['Wat er in de pauze is gebeurd, vertelt de mentor straks.','Wat er in de pauze is gebeurt, vertelt de mentor straks.','Na het woord is komt het voltooid deelwoord: gebeurd, met een d.'],
      ['De trainer zegt dat hij het team volgend jaar ook leidt.','De trainer zegt dat hij het team volgend jaar ook leid.','Het onderwerp is hij: stam leid + t = leidt.'],
      ['Mijn ouders, die al twintig jaar in de stad wonen, verhuisden vorige maand.','Mijn ouders, die al twintig jaar in de stad wonen, verhuisten vorige maand.','Verhuizen heeft een z. De z zit niet in \'t kofschip: verhuisden.'],
      ['Hoewel het hard regende, fietste mijn broer toch naar zijn werk.','Hoewel het hard regende, fietsde mijn broer toch naar zijn werk.','De stam fiets eindigt op een s. Die zit in \'t kofschip: fietste.'],
      ['Iedereen die mee wil naar het museum, meldt zich vóór vrijdag aan.','Iedereen die mee wil naar het museum, meld zich vóór vrijdag aan.','Iedereen is enkelvoud: stam meld + t = meldt.']
    ]
  };
  const LEEG={vraag:ZK_VRAAG,stappen:[],fouten:[],schema:[]};
  for(const [id,paren] of Object.entries(BANK)){
    const ld=LD[id]; if(!ld) throw new Error('Kies de goede zin: onbekend leerdoel '+id);
    ld.zkParen=paren;
    ld.zinKeus=r=>{ const idx=r.shuffle(paren.map((p,i)=>i)); return {zk:1,a:idx[0],f:idx.slice(1,4)} };
    const h={
      vraag:()=>ZK_VRAAG,
      opties:v=>[[esc(paren[v.a][0]),true,'','']].concat(v.f.map(i=>[esc(paren[i][1]),false,`Deze zin is fout. ${paren[i][2]}`,'ww'])),
      antw:v=>paren[v.a][0],
      goedUitleg:v=>paren[v.a][2].replace(/^Kijk naar het hele werkwoord: /,'Het hele werkwoord is ')
    };
    if(!ld.goedUitleg) ld.goedUitleg=v=>v&&v.zk?h.goedUitleg(v):'';
    for(const k of Object.keys(ld)){
      if(typeof ld[k]!=='function'||k==='gen'||k==='zinKeus') continue;
      const oud=ld[k];
      ld[k]=function(v,...rest){ if(v&&v.zk) return h[k]?h[k](v):(k in LEEG?LEEG[k]:''); return oud.call(this,v,...rest) };
    }
  }
})();
