// ===== Schrijf- en formuleerleerdoelen naar minstens 12 verschillende vragen (verbeterronde 8, voorstel V2) =====
// Waarom: deze leerdoelen hadden 8 tot 11 verschillende vragen, zodat dezelfde tekst of volgorde snel terugkwam.
// Elke nieuwe vraag is nagekeken met de nakijklijst uit KWALITEIT.md: één goed antwoord, feiten gecontroleerd
// (geen echte cijfers of nieuwsberichten, alleen verzonnen voorbeelden), spelling volgens Woordenlijst.org.
// Saboteurteksten hebben precies één fout; volgordes hebben maar één logische volgorde.
// Laadt na l9-slot en vóór l9b-vormen.
(function(){
  const vg=x=>{ const [vraag,delen,ook]=x.split('|').map(y=>(y||'').trim()); return {vraag,delen:delen.split('#').map(y=>y.trim()),ook:ook?ook.replace(/^ook=/,'').split(';').map(o=>o.split(',').map(Number)):[]} };
  const erbij=(id,regels)=>{ const ld=LD[id]; if(!ld||!ld.pool||!ld.pool.length) throw new Error('Ronde 8 schrijven: onbekend leerdoel '+id);
    const soort=ld.pool[0].zinnen?'sab':ld.pool[0].delen?'vg':'mc';
    for(const x of regels){ let q;
      if(soort==='sab'){ q=parseSab(x); if(q.fout<0) throw new Error('Saboteur zonder fout: '+x) }
      else if(soort==='vg') q=vg(x);
      else { q=parseMC(x); if(q.uitleg) q.eigen=true; if(ld.pool[0].uitleg&&!ld.pool[0].eigen&&!q.uitleg) q.uitleg=ld.pool[0].uitleg }
      ld.pool.push(q) } };

  // ---------- Volgorde: verhaal, instructie, verslag ----------
  erbij('Z3.verhaal',[
    'Zet het verhaal in de goede volgorde.|Noor ging met opa vissen bij het meer. # Ze gooide haar hengel uit. # Lange tijd gebeurde er niets. # Toen trok er iets aan de lijn. # Noor haalde een grote vis binnen en opa juichte.',
    'Zet het verhaal in de goede volgorde.|Op maandagochtend kwam er een nieuwe jongen in de klas. # Hij heette Ravi en hij keek een beetje bang. # In de pauze stond hij alleen bij het hek. # Toen vroeg Jesse of hij mee wilde voetballen. # Sindsdien zijn Ravi en Jesse beste vrienden.',
    'Zet het verhaal in de goede volgorde.|Het was de dag voor de schoolreis. # Ella pakte haar rugzak in. # De volgende ochtend stond ze vroeg op. # Maar toen ze bij school kwam, regende het hard. # Gelukkig klaarde het op en werd het toch een mooie dag.',
    'Zet het verhaal in de goede volgorde.|Bas vond een klein katje in de tuin. # Het katje miauwde zacht en was nat van de regen. # Bas droogde het af met een handdoek. # Daarna gaf hij het een bakje water. # Mama belde het asiel, en de eigenaar kwam het katje blij ophalen.'
  ]);
  erbij('Z6.instructie',[
    'Zet de stappen van thee zetten in volgorde.|Vul de waterkoker met water. # Zet de waterkoker aan. # Doe een theezakje in je kopje. # Giet het kokende water in het kopje. # Haal na drie minuten het zakje eruit.|ook=2,0,1,3,4;0,2,1,3,4',
    'Zet de stappen van een cake bakken in volgorde.|Meng boter, suiker en eieren in een kom. # Roer de bloem erdoor. # Giet het beslag in een ingevette cakevorm. # Zet de vorm in de voorverwarmde oven. # Laat de cake na het bakken afkoelen.',
    'Zet de stappen van een schaafwond verzorgen in volgorde.|Was je handen. # Spoel de wond schoon met lauw water. # Dep de huid rondom de wond droog. # Plak er een pleister op.'
  ]);
  erbij('Z8.verslag',[
    'Zet de stappen van een enquête houden in volgorde.|Bepalen wat je wilt weten # Vragen opstellen # De vragenlijst testen bij een paar mensen # De vragenlijst afnemen # De antwoorden verwerken in tabellen',
    'Zet de onderdelen van een bronvermelding (APA) van een boek in volgorde.|Naam van de auteur # Jaar van uitgave # Titel van het boek # Uitgever',
    'Zet de stappen van een interview voor je werkstuk in volgorde.|Een geschikte deskundige zoeken # Een afspraak maken # Vragen voorbereiden # Het interview afnemen # Het interview uitwerken in je werkstuk|ook=0,2,1,3,4'
  ]);

  // ---------- Zoek de zin die niet goed loopt (saboteur) ----------
  erbij('Z6.formuleren',[
    'Lees de tekst.|Ons team speelt zaterdag een toernooi. # We moeten om acht uur verzamelen. # {Meestal gaan we altijd met de auto→Meestal gaan we met de auto}. # Na afloop eten we samen friet.|Meestal en altijd spreken elkaar tegen: kies er één.|stijl',
    'Lees de tekst.|Fenna heeft een nieuwe fiets. # De fiets is rood en heeft zeven versnellingen. # {Haar opa die heeft hem voor haar gekocht→Haar opa heeft hem voor haar gekocht}. # Ze fietst er elke dag mee naar school.|"Die" na "haar opa" is dubbelop.|stijl',
    'Lees de tekst.|Mijn moeder en mijn tante gingen samen winkelen. # {Ze kocht een nieuwe jas→Mijn tante kocht een nieuwe jas}. # Daarna dronken ze koffie. # Om vijf uur waren ze weer thuis.|Met "ze" is niet duidelijk wie de jas kocht: je moeder of je tante.|stijl'
  ]);
  erbij('Z9.formuleren',[
    'Lees het fragment.|{De openingstijden van de bibliotheek is aangepast→De openingstijden van de bibliotheek zijn aangepast}. # Op zondag is de bibliotheek voortaan gesloten. # Veel leerlingen zijn daar niet blij mee. # Zij studeren er in het weekend graag.|Het onderwerp is "de openingstijden" (meervoud): zijn.|stijl',
    'Lees het fragment.|Mijn ouders hebben een elektrische auto gekocht. # Zaterdag maakten ze de eerste lange rit. # {Ik reed met hun mee naar Groningen→Ik reed met hen mee naar Groningen}. # De accu was na de reis nog voor de helft vol.|Na een voorzetsel (met) gebruik je hen.|stijl',
    'Lees het fragment.|Het nieuwe zwembad is in mei geopend. # {Iedereen die wil zwemmen die betaalt vier euro→Iedereen die wil zwemmen, betaalt vier euro}. # Kinderen onder de vier jaar mogen gratis naar binnen. # Op woensdag is er een speciaal kinderuur.|"Die" staat er twee keer: dubbelop. Tussen de twee persoonsvormen komt een komma.|stijl'
  ]);
  erbij('Z11.formuleren',[
    'Lees het fragment uit een beschouwing.|Tijdens de coronacrisis volgden veel leerlingen thuis les. # Docenten en leerlingen waren daar vaak niet tevreden over. # {Online lessen waren volgens hen minder effectief als lessen in de klas→Online lessen waren volgens hen minder effectief dan lessen in de klas}. # Vooral het contact met klasgenoten werd gemist.|Na een vergrotende trap (minder effectief) gebruik je dan, niet als.|stijl',
    'Lees het fragment.|Het kabinet presenteerde gisteren zijn plannen. # {Het belangrijkste hoofdpunt is een lagere belasting op arbeid→Het belangrijkste punt is een lagere belasting op arbeid}. # Werkgevers reageren positief. # Vakbonden zijn kritischer.|"Belangrijkste" en "hoofd-" zeggen hetzelfde: dat is een pleonasme.|stijl',
    'Lees het fragment.|De leerlingenraad kwam dinsdag bijeen. # {De voorzitter opende de vergadering en werd daarna de begroting besproken→De voorzitter opende de vergadering en daarna werd de begroting besproken}. # Er was geld over voor een schoolfeest. # Het feest vindt plaats in juni.|Onjuiste samentrekking: "de voorzitter" is geen onderwerp van "werd besproken".|stijl'
  ]);
  erbij('Z12.redactie',[
    'Lees het fragment uit een essay.|Steeds meer steden weren auto\'s uit het centrum. # Winkeliers vrezen dat ze klanten verliezen. # {Onderzoek in één stad laat zien dat de omzet steeg, dus geldt dat voor alle steden→Onderzoek in één stad laat zien dat de omzet steeg, maar of dat overal geldt, is onzeker}. # Meer onderzoek is daarom nodig.|Van één voorbeeld kun je geen algemene conclusie trekken.|mening',
    'Lees het fragment uit een beleidsnotitie.|Het college wil het aantal laadpalen uitbreiden. # Volgend jaar komen er driehonderd bij. # {De kosten zijn best wel hoog, maar dat is op zich geen probleem→De kosten zijn hoog, maar passen binnen de begroting}. # De gemeenteraad beslist in maart.|"Best wel" en "op zich" zijn vaag en informeel: dat past niet in een beleidsnotitie.|stijl',
    'Lees het fragment.|Leerlingen die ontbijten, halen gemiddeld hogere cijfers. # {Ontbijten zorgt dus voor betere cijfers→Of ontbijten zelf voor betere cijfers zorgt, blijkt hier niet uit}. # Leerlingen die ontbijten, slapen misschien ook beter. # Zulke verklaringen moet je eerst uitsluiten.|Dat twee dingen samen voorkomen, bewijst nog niet dat het een de oorzaak is van het ander.|mening'
  ]);

  // ---------- Meerkeuze ----------
  erbij('Z2.verbinden',[
    'Welk woord past? <i>Ik eet mijn bord leeg, ___ ik heb honger.</i>|want|maar§Je hebt honger: dat is de reden. Dan gebruik je want.|en§Er komt een reden: ik heb honger. Dan gebruik je want.',
    'Welk woord past? <i>Tim wil zwemmen, ___ hij is ziek.</i>|maar|want§Ziek zijn is geen reden om te gaan.|en§Tegenstelling: hij wil mee, maar is ziek. Dan gebruik je maar.',
    'Welk woord past? <i>In de tuin staan een appelboom ___ een perenboom.</i>|en|want§Er komt geen reden. Je noemt twee bomen. Dan gebruik je en.|maar§Er is geen tegenstelling. Je noemt twee bomen: en.'
  ]);
  erbij('Z10.samenhang',[
    'Welk signaalwoord past? <i>Sporten is goed voor je hart. ___ helpt het tegen stress.</i>|Bovendien|Daarom§Daarom geeft een gevolg. Hier komt een extra voordeel: bovendien.|Toch§Toch geeft een tegenstelling. Hier komt een extra voordeel.|Kortom§Kortom gebruik je voor een samenvatting of conclusie.',
    'Wat is het verband tussen: "Veel winkels in het centrum staan leeg." en "Zo is de schoenwinkel op de hoek al een jaar dicht."?|voorbeeld|oorzaak en gevolg§De schoenwinkel is geen gevolg, maar een voorbeeld van leegstand.|tegenstelling§De tweede zin spreekt de eerste niet tegen.|opsomming§De tweede zin noemt geen nieuw punt, maar een voorbeeld.',
    'Welke zin is de beste kernzin voor een alinea over de nadelen van fast fashion?|Fast fashion heeft grote nadelen voor het milieu en voor de mensen die de kleding maken.|Ik koop zelf ook weleens een goedkoop T-shirt.§Dat is een persoonlijke opmerking, geen kernzin.|Er wordt wereldwijd ontzettend veel kleding verkocht.§Dat is een los feit; het zegt niets over de nadelen.|Fast fashion is kleding die snel en goedkoop wordt gemaakt.§Dat is een omschrijving, maar de alinea gaat over de nadelen.',
    'Waarvoor dient de laatste zin van een alinea vaak?|het punt afronden of een overgang maken naar de volgende alinea|een nieuw onderwerp beginnen dat niets met de alinea te maken heeft§Een nieuw onderwerp zonder verband breekt de samenhang.|de kernzin herhalen met precies dezelfde woorden§Letterlijk herhalen voegt niets toe.|een bron vermelden§Bronnen vermeld je in de tekst of in de bronnenlijst, niet als vaste slotzin.'
  ]);
  erbij('Z11.bronnen',[
    'Welke bron is het meest geschikt voor actuele cijfers over de Nederlandse bevolking?|het CBS (Centraal Bureau voor de Statistiek)|een blog van een reiziger§Een blog is persoonlijk en geeft geen officiële cijfers.|een schoolboek van twintig jaar geleden§Dat boek is niet actueel.|een reclamefolder§Reclame wil iets verkopen; het is geen betrouwbare bron voor cijfers.',
    'Wanneer is er sprake van plagiaat?|als je tekst of ideeën van een ander gebruikt zonder de bron te vermelden|als je een citaat tussen aanhalingstekens zet en de bron noemt§Dat is juist de goede manier van citeren.|als je in je bronnenlijst alle bronnen noemt§Dat hoort bij een goed werkstuk.|als je informatie in eigen woorden zet en de bron vermeldt§Dat is parafraseren, en dat mag.',
    'Welke bronvermelding van een webartikel is volledig (APA)?|Jansen, L. (2024, 3 mei). Meer jongeren kiezen voor een tussenjaar. Onderwijsblad. https://www.voorbeeld.nl/tussenjaar|Onderwijsblad, internet§De auteur, de datum, de titel en de url ontbreken.|https://www.voorbeeld.nl/tussenjaar§Alleen de url is niet genoeg: auteur, datum en titel ontbreken.|Meer jongeren kiezen voor een tussenjaar (Jansen)§Het jaar, de bron en de url ontbreken.',
    'Je wilt weten of een nieuwsbericht klopt. Wat doe je het best?|je controleert of andere betrouwbare bronnen hetzelfde melden|je kijkt hoe vaak het bericht gedeeld is§Vaak gedeeld zegt niets over of het klopt.|je leest de kop goed door§De kop zegt niet of het bericht klopt.|je gelooft het als er een foto bij staat§Een foto kan bewerkt zijn of uit een ander verband komen.'
  ]);
  erbij('Z12.publiek',[
    'Welke zin past het best in een folder voor ouders van jonge kinderen?|Lees elke dag een kwartier voor. Zo leert uw kind spelenderwijs nieuwe woorden.|Dagelijkse voorleesinterventies leiden tot significante woordenschatgroei.§Dat is te wetenschappelijk voor ouders.|Ff voorlezen is echt goed voor je kid!§Te informeel; ouders spreek je in een folder aan met u.|Voorlezen kan in principe op zich wel nuttig zijn.§"In principe" en "op zich" maken de zin vaag.',
    'Welke zin is het meest precies?|Het aantal verkeersdoden in de gemeente daalde vorig jaar van 12 naar 9.|Het aantal verkeersdoden is eigenlijk wel wat gedaald.§"Eigenlijk wel wat" is vaag.|Er vallen veel minder verkeersdoden dan vroeger.§"Veel minder" en "vroeger" zijn niet precies.|Het aantal verkeersdoden daalde enorm.§"Enorm" is niet precies.',
    'Je schrijft een bericht voor de schoolwebsite over de sportdag. Welke openingszin past?|Op 14 juni sporten alle leerlingen op het terrein van de atletiekvereniging.|Hierbij delen wij u mede dat er een sportdag plaatsvindt.§"Hierbij delen wij u mede" is stijf en ouderwets.|Yo, sportdag komt eraan, be there!§Te informeel voor een schoolwebsite.|Er is binnenkort iets leuks, raad maar wat!§De lezer weet nog niet waar het over gaat.',
    'Welk effect heeft de lijdende vorm in een krantenbericht als "Er werden fouten gemaakt"?|het blijft onduidelijk wie de fouten maakte|de zin wordt preciezer§Juist niet: wie het deed, verdwijnt uit de zin.|de zin wordt korter en actiever§De lijdende vorm is meestal langer en minder actief.|de lezer weet precies wat er misging§De zin zegt niet wat er misging of wie het deed.'
  ]);
})();
