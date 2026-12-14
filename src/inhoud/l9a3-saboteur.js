// ===== Saboteurteksten naar 12 per niveau (verbeterronde 5, voorstel 3) =====
// Waarom: met 5 tot 8 teksten per niveau kwam dezelfde tekst snel terug en onthield een kind waar de fout zat.
// Elke tekst heeft precies één fout in een werkwoord. Alle andere zinnen zijn gecontroleerd en goed.
// Laadt na l9a2 en vóór l9b-vormen. SB legt de pool vast in het leerdoel, dus toevoegen aan LD[id].pool werkt.
(function(){
  const erbij=(id,regels)=>{ const ld=LD[id]; if(!ld||!ld.pool) throw new Error('Saboteur: onbekend leerdoel '+id);
    for(const x of regels){ const q=parseSab(x); if(q.fout<0) throw new Error('Saboteur zonder fout: '+x); ld.pool.push(q) } };
  erbij('S5.saboteur',[
    'Lees het verhaaltje.|Lisa heeft een nieuwe puppy. # Elke ochtend loopt ze een rondje met hem. # De puppy {snuffeld→snuffelt} aan elke boom. # Daarna drinkt hij een bak water leeg.|De puppy (één dier) + stam + t: snuffelt.|dt',
    'Lees het verhaaltje.|Gisteren was het sportdag. # Eerst deden we een estafette. # Daarna {voetbalde→voetbalden} we tot de lunch. # Mijn team won met 3-2.|We is meervoud: voetbalden, met -en.|dt',
    'Lees het briefje.|Beste meester Tom, # mijn zus {word→wordt} morgen geopereerd. # Daarom ben ik er morgen niet. # Ik maak het werk thuis. # Groetjes, Jayden|Mijn zus (één persoon) + stam + t: wordt.|dt',
    'Lees het verhaaltje.|Vorige zomer bouwden Tom en Ella een hut. # Ze {zaagte→zaagden} takken van een dode boom. # Opa hielp met de spijkers. # De hut stond er de hele zomer.|Zagen: stam zaag. De g zit niet in \'t kofschip, dus -de. Ze zijn met z\'n tweeën: zaagden.|kofschip',
  ]);
  erbij('S6.saboteur',[
    'Lees de tekst over de verjaardag.|Mijn broer is gisteren twaalf geworden. # Hij had zelf een grote taart {besteldt→besteld}. # Al zijn vrienden kwamen langs. # Het was een gezellige dag.|Voltooid deelwoord: verleng het woord, de bestelde taart. Je hoort een d. Een voltooid deelwoord eindigt nooit op dt.|kofschip',
    'Lees het bericht.|Hoi Daan, # {Vindt→Vind} jij het ook zo spannend morgen? # Ik heb mijn spreekbeurt goed geoefend. # Ik hoop dat het lukt! # Groetjes, Sem|Jij staat achter de persoonsvorm: dan geen t. Vind jij.|dt',
    'Lees de tekst over de markt.|Elke zaterdag is er markt op het plein. # Mijn vader {koopd→koopt} daar altijd vis. # De visboer kent ons al. # Soms krijg ik een stukje kibbeling.|Mijn vader (één persoon) + stam + t: koopt.|dt',
    'Lees het verhaaltje.|De kat zat de hele dag in de vensterbank. # Ze {loerte→loerde} naar de vogels in de tuin. # Eén mus kwam heel dichtbij. # Toen sprong de kat tegen het raam.|Loeren: stam loer. De r zit niet in \'t kofschip, dus loerde.|kofschip',
    'Lees het nieuwsbericht.|In onze straat is een nieuwe speeltuin {geopent→geopend}. # De burgemeester knipte het lint door. # Er staan een glijbaan en een klimrek. # Alle kinderen uit de buurt kwamen kijken.|Voltooid deelwoord: verleng het woord, de geopende speeltuin. Je hoort een d.|kofschip',
  ]);
  erbij('S7.saboteur',[
    'Lees de mail.|Beste mevrouw De Groot, # Hierbij {stuurt→stuur} ik u mijn verslag. # Ik heb het gisteren afgemaakt. # Met vriendelijke groet, Lars|Ik staat achter de persoonsvorm. Bij ik schrijf je altijd alleen de stam: stuur.|dt',
    'Lees de tekst over de excursie.|Vorige week bezochten we het Rijksmuseum. # Een gids {vertelden→vertelde} over De Nachtwacht. # We mochten vragen stellen. # Daarna kregen we een opdracht.|Het onderwerp (een gids) is enkelvoud: vertelde, zonder n.|dt',
    'Lees de tekst over de wedstrijd.|Het team had hard {getraint→getraind}. # Toch verloren ze de finale. # De coach was er niet blij mee. # Volgend jaar willen ze revanche.|Voltooid deelwoord: verleng het woord, de getrainde spelers. Je hoort een d.|kofschip',
    'Lees de tekst over de app.|Ik heb gisteren een nieuwe app {gedownloadt→gedownload}. # Je kunt er woordjes mee oefenen. # De app geeft je elke dag tien woorden. # Na een week ken je ze uit je hoofd.|Downloaden: stam download. De d zit niet in \'t kofschip, dus gedownload, met een d.|kofschip',
    'Lees de tekst over het schoolplein.|De school wil een groener schoolplein. # De leerlingenraad {verzamelden→verzamelde} vorige maand ideeën. # Er komen bomen, bankjes en een moestuin. # De werkzaamheden beginnen in april.|Het onderwerp (de leerlingenraad) is enkelvoud: verzamelde, zonder n.|dt',
    'Lees het verhaaltje.|Gisteren {verbrande→verbrandde} ik mijn hand aan de oven. # Ik hield hem meteen onder koud water. # Het deed best pijn. # Nu zit er een pleister op.|Verbranden: stam verbrand. De d zit niet in \'t kofschip: verbrand + de = verbrandde, met dd.|kofschip',
  ]);
  erbij('S8.saboteur',[
    'Lees het verslag.|Wat er gisteren in de klas is {gebeurt→gebeurd}, weet niemand precies. # De ramen stonden open. # Het lokaal was een rommel. # De conciërge heeft alles opgeruimd.|Is gebeurd is een voltooid deelwoord: verleng het woord, de gebeurde dingen. Je hoort een d.|kofschip',
    'Lees de tekst over het concert.|De zaal was helemaal uitverkocht. # De band {speelden→speelde} twee uur lang. # Het publiek zong alle liedjes mee. # Na afloop was iedereen schor.|Het onderwerp (de band) is enkelvoud: speelde, zonder n.|dt',
    'Lees de mail.|Geachte heer Jansen, # Van mijn bestelling van 3 maart heb ik nog niets {ontvangt→ontvangen}. # Kunt u nagaan waar het pakket is? # Ik hoor graag van u.|Na heb komt een voltooid deelwoord. Ontvangen is een sterk werkwoord: het voltooid deelwoord is ontvangen.|dt',
    'Lees de tekst over de proef.|We hebben het water tot honderd graden {verwarmt→verwarmd}. # Toen begon het te koken. # De damp sloeg neer op het deksel. # Zo zagen we hoe water verdampt.|Voltooid deelwoord na hebben: verleng het woord, het verwarmde water. Je hoort een d.|kofschip',
    'Lees de tekst over de krant.|Elke ochtend {bezorgd→bezorgt} Mohammed de krant. # Hij staat daarvoor om zes uur op. # Met het geld spaart hij voor een scooter. # Volgend jaar wordt hij zestien.|Mohammed (één persoon) + stam + t: bezorgt. Het is geen voltooid deelwoord, want er staat geen heeft of is bij.|dt',
    'Lees de tekst over de verhuizing.|Mijn ouders {verhuisde→verhuisden} vorig jaar naar Groningen. # Ik moest wennen aan mijn nieuwe school. # Inmiddels heb ik veel vrienden. # Ik fiets elke dag langs het water.|Het onderwerp (mijn ouders) is meervoud: verhuisden.|dt',
  ]);
  erbij('S9.saboteur',[
    'Lees het betoog.|Veel jongeren {gebruikt→gebruiken} hun telefoon tot laat in de avond. # Dat is slecht voor hun nachtrust. # Scholen zouden daar meer aandacht aan moeten besteden. # Ouders kunnen ook helpen.|Het onderwerp (veel jongeren) is meervoud: gebruiken.|dt',
    'Lees het verslag.|Het onderzoek werd vorig jaar {uitgevoert→uitgevoerd}. # Er deden ruim duizend leerlingen mee. # De resultaten waren opvallend. # Bijna de helft sliep minder dan acht uur.|Voltooid deelwoord: verleng het woord, het uitgevoerde onderzoek. Je hoort een d.|kofschip',
    'Lees de tekst.|De meeste leerlingen vinden de pauze te kort. # Een kwartier {word→wordt} als te weinig ervaren. # De directie overweegt de pauze te verlengen. # Een besluit volgt na de zomer.|Het onderwerp (een kwartier) is enkelvoud: stam + t, wordt.|dt',
    'Lees de tekst over de wedstrijd.|In de laatste minuut {scoorden→scoorde} de spits het winnende doelpunt. # Het publiek juichte. # De trainer rende het veld op. # Het kampioenschap was binnen.|Het onderwerp (de spits) is enkelvoud: scoorde, zonder n.|dt',
    'Lees het bericht.|Het {verbaasd→verbaast} mij dat zo weinig mensen gaan stemmen. # Stemmen is toch een recht? # In veel landen mogen mensen niet vrij kiezen. # Wij zouden zuiniger op dat recht moeten zijn.|Het (enkelvoud) + stam + t. De stam is verbaas, dus verbaast.|dt',
    'Lees de tekst.|Ik {antwoorde→antwoordde} snel op zijn bericht. # Hij had gevraagd of ik mee wilde. # Natuurlijk wilde ik mee. # We spraken om acht uur af.|Antwoorden: stam antwoord. De d zit niet in \'t kofschip: antwoord + de = antwoordde.|kofschip',
  ]);
  erbij('S10.saboteur',[
    'Lees de tekst.|De gemeente heeft besloten de bibliotheek te sluiten. # Veel inwoners {reageerde→reageerden} boos op het besluit. # Er werd een petitie gestart. # Binnen een week tekenden vijfduizend mensen.|Het onderwerp (veel inwoners) is meervoud: reageerden.|dt',
    'Lees de klachtenbrief.|Geachte heer, mevrouw, # De wasmachine die u mij vorige maand {leverden→leverde}, lekt sinds gisteren. # Ik verzoek u de machine te vervangen. # Met vriendelijke groet, J. Peters|U is enkelvoud: leverde, zonder n.|dt',
    'Lees het artikel.|Steeds meer mensen werken een deel van de week thuis. # Het aantal thuiswerkers {zijn→is} in vijf jaar flink gestegen. # Werkgevers zien voordelen en nadelen. # Over de gevolgen voor het verkeer is minder bekend.|Het onderwerp is "het aantal" (enkelvoud), niet "thuiswerkers": is.|dt',
    'Lees de notulen.|De voorzitter opende de vergadering om acht uur. # Eerst werden de notulen {goedgekeurt→goedgekeurd}. # Daarna besprak het bestuur de begroting. # De vergadering eindigde om tien uur.|Voltooid deelwoord: verleng het woord, de goedgekeurde notulen. Je hoort een d.|kofschip',
    'Lees de tekst op de website.|{Word→Wordt} u als klant goed geholpen? # Laat het ons weten via het formulier. # Wij gebruiken uw mening om onze service te verbeteren. # Alvast bedankt!|Bij u krijgt de persoonsvorm een t, ook als u erachter staat: wordt u.|dt',
    'Lees het persbericht.|Het museum is na een lange verbouwing weer open. # In de {vernieuwden→vernieuwde} zalen zijn ruim tweehonderd schilderijen te zien. # Bezoekers kunnen online een tijdslot reserveren. # Kinderen tot twaalf jaar mogen gratis naar binnen.|Vernieuwde staat hier als bijvoeglijk naamwoord bij zalen: de vernieuwde zalen, zonder n.|kofschip',
    'Lees het betoog.|Wie {beweerd→beweert} dat lezen saai is, heeft nog nooit het juiste boek gevonden. # Er bestaat voor iedereen een verhaal dat pakt. # Bibliothecarissen helpen graag met zoeken. # Geef lezen dus nog een kans.|Wie is het onderwerp (enkelvoud) en de zin staat in de tegenwoordige tijd: stam + t, beweert.|dt',
  ]);
  erbij('S11.saboteur',[
    'Lees het rapport.|Uit de enquête {blijken→blijkt} dat een meerderheid tevreden is. # Vooral de bereikbaarheid scoort goed. # Over de prijs zijn de meningen verdeeld. # De resultaten worden in mei besproken.|Het onderwerp is de bijzin "dat een meerderheid tevreden is". Dat geldt als enkelvoud: blijkt.|dt',
    'Lees de tekst.|Niemand {verwachte→verwachtte} dat de fusie zo snel zou gaan. # De medewerkers hoorden het nieuws op een maandag. # Er volgden weken van onrust. # Inmiddels is de rust teruggekeerd.|Verwachten: stam verwacht, die eindigt op t. Verleden tijd: verwacht + te = verwachtte, met tt.|kofschip',
    'Lees de column.|Het {irriteerd→irriteert} me mateloos dat mensen in de trein hardop bellen. # Niemand wil weten wat jij vanavond eet. # Toch hoor ik het elke dag. # Een stiltecoupé biedt gelukkig uitkomst.|Het (enkelvoud) + stam + t: irriteert.|dt',
    'Lees het verslag.|De subsidieaanvraag werd in maart {ingedient→ingediend}. # De gemeente reageerde pas in juni. # Daardoor liep het project vertraging op. # Inmiddels is er een nieuwe planning.|Voltooid deelwoord: verleng het woord, de ingediende aanvraag. Je hoort een d.|kofschip',
    'Lees de melding.|Het programma is gisteren {geüpdated→geüpdatet}. # Alle gebruikers kregen een melding. # Wie de nieuwe versie niet installeert, mist belangrijke functies. # Een handleiding staat op de website.|Updaten: stam update. De laatste klank is een t, en die zit in \'t kofschip: geüpdatet.|kofschip',
    'Lees het betoog.|Of strengere regels werken, {weten→weet} nog niemand zeker. # Wel is duidelijk dat voorlichting alleen niet genoeg is. # Daarom pleit ik voor een combinatie. # Zo pakken we het probleem van twee kanten aan.|Het onderwerp is niemand (enkelvoud): weet.|dt',
    'Lees de brief.|Hierbij {bevestigd→bevestig} ik onze afspraak van dinsdag. # Ik kom om tien uur naar uw kantoor. # Mocht het niet uitkomen, dan hoor ik het graag. # Met vriendelijke groet, M. Bakker|Ik staat achter de persoonsvorm. Bij ik schrijf je alleen de stam: bevestig.|dt',
  ]);
  erbij('S12.saboteur',[
    'Lees de beschouwing.|Een van de redenen waarom jongeren minder boeken lezen, {zijn→is} het aanbod aan schermen. # Toch is het beeld genuanceerder. # Jongeren lezen wel, maar anders. # Korte teksten hebben de plaats van boeken deels ingenomen.|Het onderwerp is "een van de redenen": enkelvoud, dus is.|dt',
    'Lees het nieuwsbericht.|De commissie, die uit vijf leden bestaat, {hebben→heeft} haar advies uitgebracht. # Het advies is unaniem. # De minister neemt het over. # Een wetsvoorstel volgt in het najaar.|Het onderwerp is de commissie (enkelvoud). De bijzin ertussen verandert dat niet: heeft.|dt',
    'Lees het artikel.|De bezwaren die de omwonenden {inbrachte→inbrachten}, werden serieus genomen. # Er kwam een nieuw ontwerp. # Daarin is de weg verlegd. # De omwonenden reageerden opgelucht.|In de bijzin is "de omwonenden" het onderwerp (meervoud): inbrachten.|dt',
    'Lees de recensie.|De regisseur {situeerd→situeert} het verhaal in een naamloze stad. # Dat geeft de film iets tijdloos. # De dialogen zijn sober. # Juist daardoor maakt de film diepe indruk.|De regisseur (enkelvoud) + stam + t: situeert.|dt',
    'Lees het persverslag.|De woordvoerder {beantwoorde→beantwoordde} de vragen van de pers. # Over de oorzaak wilde hij nog niets kwijt. # Het onderzoek loopt nog. # Volgende week volgt meer informatie.|Beantwoorden: stam beantwoord. De d zit niet in \'t kofschip: beantwoord + de = beantwoordde.|kofschip',
    'Lees de productinformatie.|De tassen zijn gemaakt van {gerecyclet→gerecycled} plastic. # Ze gaan jaren mee. # Bovendien is er minder nieuw plastic nodig. # De winkel verkoopt ze tegen kostprijs.|Recyclen: de laatste klank van de stam is een l. Die zit niet in \'t kofschip: gerecycled.|kofschip',
    'Lees de column.|Wat mij het meest {stoord→stoort}, is de vanzelfsprekendheid. # Alsof elke vraag direct beantwoord moet worden. # Stilte wordt een probleem. # En twijfel wordt gezien als een zwakte.|Wat ... is het onderwerp (enkelvoud) en de zin staat in de tegenwoordige tijd: stam + t, stoort.|dt',
  ]);
})();
