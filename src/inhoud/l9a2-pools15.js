// ===== Kleine leerdoelen naar minstens 15 vragen (verbeterronde 5, voorstel 2) =====
// Waarom: deze leerdoelen hadden maar 8 vragen. Bij gespreid herhalen kwam dezelfde vraag dan snel terug en
// onthield een kind het antwoord in plaats van te leren lezen of de betekenis te begrijpen.
// Eerst niveau 1 tot en met 6 (groep 3 tot en met 8). De schema's voor L2-6.schema staan in l7-luisteren-schema.js.
// Laadt na l9a-generatoren en vóór l9b-vormen.
(function(){
  const erbij=(id,regels)=>{ const ld=LD[id]; if(!ld||!ld.pool) throw new Error('Aanvulling: onbekend leerdoel '+id);
    const bestaand=new Set(ld.pool.map(q=>String(q.vraag)+'|'+String(q.goed)));
    for(const x of regels){ const q=parseMC(x); if(ld.pool[0]&&ld.pool[0].uitleg&&!q.uitleg) q.uitleg=ld.pool[0].uitleg;
      if(bestaand.has(String(q.vraag)+'|'+String(q.goed))) continue; bestaand.add(String(q.vraag)+'|'+String(q.goed)); ld.pool.push(q) } };
  const LET='Dat is de letterlijke betekenis. Een uitdrukking bedoel je niet letterlijk.';

  // ---------- Uitdrukkingen en spreekwoorden ----------
  erbij('W3.figuurlijk',[
    `Wat betekent: "Hij heeft een gat in zijn hand"?|hij geeft zijn geld snel uit|hij heeft een wond in zijn hand§${LET}|hij laat alles uit zijn handen vallen§Het gaat niet over vasthouden, maar over geld uitgeven.|hij spaart al zijn geld op§Dat is het omgekeerde: hij geeft het juist snel uit.`,
    `Wat betekent: "Ze is zo stil als een muis"?|ze is heel erg stil|ze is heel erg klein§Het gaat niet over hoe groot ze is, maar over hoe stil.|ze eet graag kaas§Dat heeft niets met de uitdrukking te maken.|ze is bang voor de kat§Het gaat niet over bang zijn, maar over heel stil zijn.`,
    `Wat betekent: "Hij valt als een blok in slaap"?|hij slaapt heel snel en diep|hij slaapt op een blok hout§${LET}|hij slaapt heel erg slecht§Dat is het omgekeerde: hij slaapt juist meteen en diep.|hij valt uit zijn bed§${LET}`,
    `Wat betekent: "Iemand in de maling nemen"?|iemand voor de gek houden|iemand helpen met koffie malen§${LET}|iemand een cadeautje geven§Dat heeft niets met de uitdrukking te maken.|iemand iets goed uitleggen§Het is bijna het omgekeerde: je houdt iemand juist voor de gek.`,
    `Wat betekent: "Met je neus in de boter vallen"?|heel veel geluk hebben|op je neus vallen in de keuken§${LET}|je neus stoten tegen de tafel§${LET}|heel veel pech hebben§Dat is het omgekeerde: je hebt juist geluk.`,
    `Wat betekent: "Iets uit je duim zuigen"?|iets verzinnen|op je duim zuigen als een baby§${LET}|iets heel goed weten§Dat is het omgekeerde: je verzint het juist.|iets stiekem opeten§Het gaat niet over eten, maar over verzinnen.`,
    `Wat betekent: "Een kat in de zak kopen"?|iets kopen dat tegenvalt|een kat kopen in de winkel§${LET}|een tas kopen voor je kat§${LET}|iets heel goedkoops kopen§Het gaat niet om de prijs, maar om iets wat tegenvalt.`,
  ]);
  erbij('W4.figuurlijk',[
    `Wat betekent: "De koe bij de horens vatten"?|een probleem flink aanpakken|een koe vangen op de boerderij§${LET}|heel bang zijn voor koeien§Het gaat niet over bang zijn, maar over iets aanpakken.|een probleem uit de weg gaan§Dat is het omgekeerde: je pakt het juist aan.`,
    `Wat betekent: "Iemand de wind van voren geven"?|iemand flink de les lezen|iemand een compliment geven§Dat is het omgekeerde: je bent juist streng.|iemand helpen met fietsen§${LET}|iemand een waaier geven§${LET}`,
    `Wat betekent: "Een oogje in het zeil houden"?|goed opletten|een gat in een zeil maken§${LET}|met één oog dicht kijken§${LET}|gaan zeilen op een meer§${LET}`,
    `Wat betekent: "Tussen de regels door lezen"?|snappen wat er niet letterlijk staat|alleen de witte stukjes lezen§${LET}|een tekst heel snel lezen§Het gaat niet over snel lezen, maar over wat er niet letterlijk staat.|een paar regels overslaan§${LET}`,
    `Wat betekent: "Iemand een loer draaien"?|iemand een gemene streek leveren|iemand een rondje laten draaien§${LET}|iemand stiekem bekijken§Loeren is kijken, maar iemand een loer draaien is iemand een streek leveren.|iemand helpen met een klusje§Dat is het omgekeerde: je doet iemand juist iets gemeens.`,
    `Wat betekent: "In de wolken zijn"?|heel blij zijn|in een vliegtuig zitten§${LET}|heel verdrietig zijn§Dat is het omgekeerde: je bent juist heel blij.|hoog in een boom zitten§${LET}`,
    `Wat betekent: "Op rolletjes lopen"?|heel goed en vlot gaan|op rolschaatsen lopen§${LET}|heel langzaam gaan§Dat is het omgekeerde: het gaat juist vlot.|helemaal mislukken§Dat is het omgekeerde: het gaat juist goed.`,
  ]);
  erbij('W5.figuurlijk',[
    `Wat betekent: "Wie niet waagt, die niet wint"?|als je niets durft, bereik je ook niets|je moet nooit iets nieuws proberen§Dat is het omgekeerde: het spreekwoord zegt juist dat je moet durven.|winnen is het allerbelangrijkste§Het gaat niet over winnen, maar over durven.|wie altijd wint, gaat ook eens verliezen§Het spreekwoord gaat over durven, niet over verliezen.`,
    `Wat betekent: "Na regen komt zonneschijn"?|na een moeilijke tijd komt weer een fijne tijd|na een regenbui wordt het altijd warm§Dat is de letterlijke betekenis. Een spreekwoord bedoel je niet letterlijk.|als het regent, kun je beter binnen blijven§Het gaat niet over het weer, maar over moeilijke tijden.|regen is goed voor de planten in de tuin§Het gaat niet over planten, maar over moeilijke en fijne tijden.`,
    `Wat betekent: "Eind goed, al goed"?|als het goed afloopt, is de rest niet zo erg|het einde van een verhaal is altijd het leukst§Het gaat niet over verhalen, maar over hoe iets afloopt.|je moet altijd tot het einde blijven kijken§Het spreekwoord zegt niets over blijven kijken.|wat goed begint, eindigt ook altijd goed§Het gaat juist om het einde, niet om het begin.`,
    `Wat betekent: "Stille wateren hebben diepe gronden"?|rustige mensen denken vaak meer dan je ziet|in een stille sloot is het water heel diep§Dat is de letterlijke betekenis. Een spreekwoord bedoel je niet letterlijk.|stille mensen weten meestal niet zo veel§Dat is het omgekeerde van wat het spreekwoord bedoelt.|je mag niet zwemmen in heel diep water§Dat is de letterlijke betekenis. Een spreekwoord bedoel je niet letterlijk.`,
    `Wat betekent: "Wie a zegt, moet ook b zeggen"?|als je ergens aan begint, moet je het afmaken|je moet het alfabet goed uit je hoofd kennen§Dat is de letterlijke betekenis. Een spreekwoord bedoel je niet letterlijk.|je mag bij het lezen geen letter overslaan§Het gaat niet over lezen, maar over afmaken waar je aan begint.|wie iets zegt, moet daarna lang stil zijn§Het gaat niet over stil zijn, maar over afmaken waar je aan begint.`,
    `Wat betekent: "Beter laat dan nooit"?|iets laat doen is beter dan het helemaal niet doen|je mag op school altijd te laat komen§Het spreekwoord zegt niet dat te laat komen goed is.|wie te laat is, hoeft niet meer te komen§Dat is het omgekeerde: het is juist beter om toch nog te komen.|het is beter om heel vroeg te komen§Het gaat niet over vroeg komen, maar over het toch nog doen.`,
    `Wat betekent: "Een goed begin is het halve werk"?|als je goed begint, gaat de rest makkelijker|je hoeft maar de helft van je werk te doen§Dat is de letterlijke betekenis. Een spreekwoord bedoel je niet letterlijk.|het begin van een taak is altijd het moeilijkst§Dat zegt het spreekwoord niet: een goed begin helpt juist.|na een goed begin mag je stoppen met werken§Het is maar het halve werk: je moet het nog afmaken.`,
  ]);
  erbij('W6.figuurlijk',[
    `De wethouder "zit met de gebakken peren". Wat betekent dat?|hij moet de vervelende gevolgen oplossen|hij heeft te veel fruit gekocht§${LET}|hij kookt graag met fruit§${LET}|hij krijgt een beloning voor zijn werk§Dat is het omgekeerde: hij zit juist met de problemen.`,
    `De nieuwe trainer "zet de puntjes op de i". Wat doet hij?|hij maakt het werk tot in de details af|hij schrijft de letter i netjes op het bord§${LET}|hij begint helemaal opnieuw met het team§Dat is het omgekeerde: hij maakt het juist af.|hij geeft de spelers punten voor hun inzet§Het gaat niet over punten geven, maar over iets heel precies afmaken.`,
    `De gemeente "trekt aan de bel". Wat betekent dat?|ze waarschuwt dat er een probleem is|ze belt aan bij alle huizen in de stad§${LET}|ze geeft een groot feest voor iedereen§Dat heeft niets met de uitdrukking te maken.|ze lost het probleem meteen zelf op§Ze waarschuwt alleen; dat is nog geen oplossing.`,
    `Het grote plan "loopt met een sisser af". Wat betekent dat?|er komt uiteindelijk weinig van|het wordt een heel groot succes§Dat is het omgekeerde: er komt juist weinig van.|het eindigt met een vuurwerkshow§${LET}|het wordt steeds spannender en luider§Een sisser maakt maar een klein geluidje: er komt weinig van.`,
    `De burgemeester "neemt geen blad voor de mond". Wat betekent dat?|hij zegt eerlijk wat hij vindt|hij eet geen sla tijdens de lunch§${LET}|hij praat heel zacht en voorzichtig§Dat is het omgekeerde: hij zegt het juist recht voor zijn raap.|hij houdt zijn mening voor zich§Dat is het omgekeerde: hij zegt juist wat hij vindt.`,
    `De gestolen schilderijen "komen boven water". Wat betekent dat?|ze worden teruggevonden|ze dobberen in een rivier§${LET}|ze worden opnieuw gestolen§Dat is het omgekeerde: ze worden juist gevonden.|ze worden nat van de regen§${LET}`,
    `De voetbalclub "komt met de schrik vrij". Wat betekent dat?|het liep net goed af|de spelers waren bang voor de tegenstander§Het gaat niet over bang zijn voor iemand, maar over een gevaar dat net goed afloopt.|ze kregen een boete voor hun gedrag§Het is het omgekeerde: ze kwamen er juist zonder straf van af.|ze verloren met heel veel doelpunten§Het liep juist net goed af.`,
  ]);

  // ---------- Schooltaal: woorden in opdrachten en vaktaal bij teksten ----------
  erbij('W4.schooltaal',[
    'De opdracht is: "<b>Omcirkel</b> het goede woord." Wat doe je?|je zet een cirkel om het goede woord|je zet een streep onder het goede woord§Dat is onderstrepen. Omcirkelen is een cirkel eromheen zetten.|je streept de foute woorden door§Doorstrepen is iets anders: je zet een cirkel om het goede woord.|je schrijft het goede woord over§Overschrijven is iets anders: je zet er een cirkel omheen.',
    'De opdracht is: "<b>Kruis aan</b> wat klopt." Wat doe je?|je zet een kruisje bij wat klopt|je streept door wat niet klopt§Doorstrepen is iets anders: je zet een kruisje bij wat klopt.|je schrijft op waarom het klopt§Uitleggen wordt hier niet gevraagd.|je zet een cirkel om wat klopt§Dat is omcirkelen. Aankruisen is een kruisje zetten.',
    'De opdracht is: "<b>Vul in</b>." Wat doe je?|je schrijft het woord op de lege plek|je leest de zin hardop voor§Voorlezen is iets anders: je schrijft iets op de lege plek.|je zet de zinnen in volgorde§Dat is ordenen. Invullen is iets op de lege plek schrijven.|je zoekt de moeilijke woorden op§Opzoeken wordt niet gevraagd: je vult de lege plek in.',
    'De opdracht is: "<b>Kies</b> het goede antwoord." Wat doe je?|je neemt het ene antwoord dat goed is|je schrijft alle antwoorden over§Je hoeft niet alles over te schrijven: je kiest er één.|je bedenkt zelf een nieuw antwoord§Bij kiezen neem je een antwoord dat er al staat.|je legt uit waarom de rest fout is§Uitleggen wordt hier niet gevraagd.',
    'De opdracht is: "<b>Zoek op</b> wat een fabel is." Wat doe je?|je kijkt het na in een boek of woordenboek|je bedenkt zelf wat het zou kunnen zijn§Bij opzoeken gebruik je een bron, je bedenkt het niet zelf.|je schrijft zelf een korte fabel§Een fabel schrijven is iets anders: je zoekt op wat het is.|je leest een fabel voor aan de klas§Voorlezen is iets anders: je zoekt op wat een fabel is.',
    'De opdracht is: "<b>Teken</b> wat er gebeurt." Wat doe je?|je maakt een tekening van wat er gebeurt|je schrijft op wat er gebeurt§Opschrijven is iets anders: je maakt een tekening.|je vertelt het aan de juf§Vertellen is iets anders: je maakt een tekening.|je zet je naam onder je werk§Je naam zetten is iets anders: je tekent wat er gebeurt.',
    'De opdracht is: "<b>Verbind</b> de woorden met de plaatjes." Wat doe je?|je trekt een lijn van elk woord naar het plaatje|je schrijft de woorden onder de plaatjes§Opschrijven is iets anders: je trekt een lijn.|je kleurt de plaatjes netjes in§Inkleuren is iets anders: je trekt een lijn.|je zet de woorden op alfabet§Op alfabet zetten is ordenen, niet verbinden.',
  ]);
  erbij('W5.schooltaal',[
    'De opdracht is: "<b>Onderbouw</b> je mening." Wat doe je?|je geeft redenen of bewijs voor je mening|je schrijft alleen je mening op§Alleen je mening is te weinig: je geeft er redenen bij.|je herhaalt wat de schrijver vindt§Het gaat om jouw mening, met redenen erbij.|je vat de tekst kort samen§Samenvatten is iets anders: je geeft redenen voor je mening.',
    'De opdracht is: "<b>Leid af</b> hoe de jongen zich voelt." Wat doe je?|je haalt het uit aanwijzingen in de tekst|je schrijft de zin over waar het in staat§Bij afleiden staat het er juist niet letterlijk.|je bedenkt hoe jij je zelf zou voelen§Het gaat om de jongen, niet om jou.|je zoekt het woord op in het woordenboek§Opzoeken is iets anders: je gebruikt aanwijzingen uit de tekst.',
    'De opdracht is: "<b>Parafraseer</b> de zin." Wat doe je?|je zegt hetzelfde in je eigen woorden|je schrijft de zin letterlijk over§Dat is citeren. Parafraseren doe je in je eigen woorden.|je maakt de zin veel langer§Langer maken is niet de bedoeling: je zegt hetzelfde op een andere manier.|je zegt waarom de zin fout is§Je beoordeelt de zin niet: je zegt hetzelfde in je eigen woorden.',
    'De opdracht is: "<b>Benoem</b> de tekstsoort." Wat doe je?|je zegt welke tekstsoort het is|je legt uit wat er in de tekst staat§Dat is de inhoud. Je noemt alleen de tekstsoort.|je schrijft zelf een tekst van die soort§Zelf schrijven wordt niet gevraagd.|je geeft je mening over de tekst§Je mening wordt niet gevraagd: je noemt de tekstsoort.',
    'De opdracht is: "<b>Geef een voorbeeld</b>." Wat doe je?|je noemt één geval dat bij de regel past|je herhaalt de regel in andere woorden§Dat is parafraseren. Een voorbeeld is een geval dat bij de regel past.|je legt de regel heel uitgebreid uit§Uitleggen is iets anders: je noemt één geval.|je noemt een uitzondering op de regel§Een uitzondering past juist niet bij de regel.',
    'De opdracht is: "<b>Stel een hypothese op</b>." Wat doe je?|je schrijft op wat je denkt dat er uitkomt|je schrijft op wat er echt uitkwam§Dat is de conclusie: die komt pas na het onderzoek.|je schrijft op welke spullen je nodig hebt§Dat is de materiaallijst, geen hypothese.|je stelt een vraag aan de juf§Een hypothese is geen vraag, maar een verwachting.',
    'De opdracht is: "<b>Motiveer</b> je keuze." Wat doe je?|je legt uit waarom je dat kiest|je schrijft alleen op wat je kiest§Zonder reden is je keuze niet gemotiveerd.|je kiest twee antwoorden tegelijk§Motiveren gaat niet over meer kiezen, maar over je reden geven.|je laat een ander voor je kiezen§Je kiest zelf en legt uit waarom.',
  ]);
  erbij('W6.schooltaal',[
    'Wat is een <b>tekstsoort</b>?|het soort tekst, zoals een verhaal of een brief|het lettertype waarin de tekst gedrukt is§Het lettertype is de vorm van de letters, geen tekstsoort.|het onderwerp waar de tekst over gaat§Het onderwerp is iets anders: dat is waar de tekst over gaat.|het aantal bladzijden van de tekst§De lengte zegt niets over de tekstsoort.',
    'Wat is een <b>signaalwoord</b>?|een woord dat het verband tussen zinnen laat zien|een woord dat dik gedrukt staat in een tekst§Dik gedrukt is een opmaak. Een signaalwoord is bijvoorbeeld "want" of "daarom".|een moeilijk woord met uitleg erbij§Dat is een begrip met uitleg, geen signaalwoord.|het eerste woord van een nieuwe alinea§Een signaalwoord kan overal staan, bijvoorbeeld "maar" of "omdat".',
    'Wat is het <b>schrijfdoel</b>?|wat de schrijver met de tekst wil bereiken|de plek waar de schrijver de tekst schreef§Waar de tekst geschreven is, is niet het doel.|het aantal mensen dat de tekst leest§Het aantal lezers is niet het doel van de tekst.|de dag waarop de tekst af moest zijn§Dat is een inleverdatum, geen schrijfdoel.',
    'Wat is een <b>citaat</b>?|letterlijk overgenomen woorden tussen aanhalingstekens|een korte samenvatting in je eigen woorden§In je eigen woorden is een samenvatting of parafrase, geen citaat.|een plaatje met een korte tekst eronder§Dat is een bijschrift.|de titel van het boek waar het uit komt§De titel is de bron, niet het citaat.',
    'Wat is een <b>trefwoord</b>?|een woord waarmee je informatie opzoekt|het belangrijkste woord van een gedicht§Een trefwoord gebruik je om te zoeken, bijvoorbeeld in een zoekmachine.|een woord dat rijmt op een ander woord§Dat is een rijmwoord.|een woord met een spelfout erin§Een woord met een fout is geen trefwoord.',
    'Wat is een <b>feit</b>?|iets wat waar is en wat je kunt nakijken|iets wat de schrijver zelf vindt§Dat is een mening.|iets wat later misschien gebeurt§Wat nog moet gebeuren, kun je niet nakijken: dat is geen feit.|iets wat in een verhaal verzonnen is§Iets verzonnens is geen feit.',
    'Wat is een <b>inhoudsopgave</b>?|een lijst van de hoofdstukken met de bladzijden|een lijst van moeilijke woorden met uitleg§Dat is een woordenlijst.|een korte tekst over de schrijver§Dat is een tekst over de schrijver, geen inhoudsopgave.|de samenvatting achter op het boek§Dat is de achterflap.',
  ]);

  // ---------- Fictie ----------
  erbij('L1.fictie',[
    FRAG('Bo heeft een vis. De vis is rood.')+'Wie heeft een vis?|Bo|de vis§De vis is het dier zelf.|mama§Mama staat er niet in.',
    FRAG('Kim en Sem gaan naar het bos. Sem ziet een uil.')+'Wie ziet een uil?|Sem|Kim§Kim gaat mee, maar Sem ziet de uil.|de uil§De uil wordt gezien.',
    FRAG('Papa bakt een taart. Ik doe de room op de taart.')+'Wie bakt de taart?|papa|ik§Ik doe de room erop.|oma§Oma staat er niet in.',
    FRAG('Een hond rent naar Teun. Teun lacht.')+'Wie lacht er?|Teun|de hond§De hond rent.|de juf§De juf staat er niet in.',
    FRAG('Juf Ria leest een boek voor. De kinderen zijn stil.')+'Wie leest voor?|juf Ria|de kinderen§De kinderen luisteren.|het boek§Een boek kan niet voorlezen.',
    FRAG('Een mier tilt een blad op. Het blad is groot.')+'Wie tilt het blad op?|de mier|het blad§Het blad wordt opgetild.|een kever§Er staat geen kever in.',
    FRAG('Roos zit op de bank. Haar kat ligt op haar schoot.')+'Wie ligt op de schoot?|de kat|Roos§Roos zit op de bank.|de bank§Op de bank zit Roos.',
  ]);
  erbij('L2.fictie',[
    FRAG('In de keuken bakt oma koekjes. Het ruikt lekker.')+'Waar bakt oma koekjes?|in de keuken|in de tuin§De tuin staat er niet in.|op school',
    FRAG('Na het eten gaat Jip in bad.')+'Wanneer gaat Jip in bad?|na het eten|voor het ontbijt§Er staat: na het eten.|in de pauze',
    FRAG('Op de boerderij voert Liv de kalfjes. Het is lente.')+'Wanneer speelt dit verhaal?|in de lente|in de herfst§Er staat: het is lente.|in de nacht',
    FRAG('Op de boerderij voert Liv de kalfjes. Het is lente.')+'Waar is Liv?|op de boerderij|in de dierentuin§Er staat: op de boerderij.|in het zwembad',
    FRAG('Op zondagochtend gaan Mats en opa vissen bij de rivier.')+'Waar gaan ze vissen?|bij de rivier|bij de zee§Er staat: bij de rivier.|in de sloot',
    FRAG('Op zondagochtend gaan Mats en opa vissen bij de rivier.')+'Wanneer gaan ze vissen?|op zondagochtend|op zaterdagavond§Er staat: zondagochtend.|op maandag na school',
    FRAG('Het is donker buiten. De maan schijnt. Lina kan niet slapen.')+'Wanneer speelt dit verhaal?|\'s nachts|\'s middags§Het is donker en de maan schijnt.|in de ochtend',
  ]);
  erbij('L3.fictie',[
    FRAG('Bas kijkt uit het raam. Het regent al de hele dag. Hij zucht diep.')+'Hoe voelt Bas zich?|verveeld|blij§Wie blij is, zucht meestal niet diep.|boos',
    FRAG('Als Noor het cadeau openmaakt, roept ze: "Wauw, precies wat ik wilde!"')+'Hoe voelt Noor zich?|blij|bang|jaloers§Ze krijgt zelf wat ze wilde, dus ze is niet jaloers.',
    FRAG('Met een rood hoofd kijkt Daan naar de grond. Iedereen heeft gezien dat hij viel.')+'Hoe voelt Daan zich?|beschaamd|trots§Een rood hoofd en naar de grond kijken passen bij schaamte.|verveeld',
    FRAG('Lena gluurt om de hoek. Wat zit er in die grote doos?')+'Hoe voelt Lena zich?|nieuwsgierig|verdrietig|boos§Ze is niet boos: ze wil weten wat er in de doos zit.',
    FRAG('"Het is niet eerlijk!" roept Mo. Hij balt zijn vuisten.')+'Hoe voelt Mo zich?|boos|blij|moe§Wie moe is, balt geen vuisten.',
    FRAG('Fleur heeft haar beste vriendin al een week niet gezien. Ze mist haar erg.')+'Hoe voelt Fleur zich?|verdrietig|trots|bang§Ze is niet bang: ze mist haar vriendin.',
    FRAG('Na de lange wandeling ploft Jesse op de bank. Zijn ogen vallen bijna dicht.')+'Hoe voelt Jesse zich?|moe|boos|nieuwsgierig',
  ]);
  erbij('L4.fictie',[
    FRAG('Er was eens een kikker die eigenlijk een prins was. Alleen een kus kon hem redden.')+'Wat voor tekst is dit?|een sprookje|een fabel§Er is toverij en het begint met "Er was eens": een sprookje.|een recept',
    FRAG('De mier werkte de hele zomer hard. De krekel zong alleen maar. In de winter had de krekel honger. Wie vooruitdenkt, komt niets tekort.')+'Wat voor tekst is dit?|een fabel|een gedicht§Er zijn geen korte regels met rijm.|een nieuwsbericht',
    FRAG('Neem 200 gram bloem. Doe er twee eieren bij en roer het goed.')+'Wat voor tekst is dit?|een recept|een sprookje|een gedicht',
    FRAG('Ik zag een kat / zo zwart als roet / hij liep heel stil / op zachte voet')+'Wat voor tekst is dit?|een gedicht|een fabel§Er zijn korte regels met rijm: roet en voet.|een recept',
    FRAG('Gisteren is in onze stad een nieuwe brug geopend. De brug is 80 meter lang.')+'Wat voor tekst is dit?|een nieuwsbericht|een sprookje§Er is geen toverij: het gaat over iets wat echt gebeurd is.|een gedicht',
    FRAG('De wolf zei tegen het lam: "Jij maakt mijn water vies!" Het lam stond verder stroomafwaarts, maar de wolf luisterde niet. Wie sterk is, zoekt altijd een reden.')+'Waaraan zie je dat dit een fabel is?|dieren praten en er zit een les in|het begint met "Er was eens"§Dat staat er niet, en het hoort bij een sprookje.|er staan feiten over wolven in§Het zijn geen feiten: echte dieren praten niet.',
    FRAG('Wat is het verschil tussen een kikker en een pad? Een pad heeft een droge, bobbelige huid. Een kikker is gladder en natter.')+'Wat voor tekst is dit?|een informatieve tekst|een fabel over een kikker§De dieren praten niet en er is geen les: het zijn feiten.|een gedicht over een pad',
  ]);
  erbij('L5.fictie',[
    FRAG('Op een zonnige zaterdag fietst Thijs met zijn zusje naar het strand.')+'Welk deel van het verhaal is dit waarschijnlijk?|het begin|het probleem§Er gaat nog niets mis.|de afloop',
    FRAG('Halverwege krijgt Thijs een lekke band. Er is niemand in de buurt.')+'Welk deel van het verhaal is dit?|het probleem|de oplossing§Er is nog niets opgelost.|het begin',
    FRAG('Een boer stopt met zijn tractor en helpt Thijs de band te plakken.')+'Welk deel van het verhaal is dit?|de oplossing|het probleem§Het probleem wordt hier juist opgelost.|het begin',
    FRAG('Sanne is haar sleutel kwijt. Ze zoekt overal. Uiteindelijk ligt hij in de koelkast, naast de melk.')+'Wat is het probleem in dit verhaal?|Sanne is haar sleutel kwijt|de melk in de koelkast is op§Over de melk gaat het probleem niet.|de koelkast is kapot gegaan',
    FRAG('Sanne is haar sleutel kwijt. Ze zoekt overal. Uiteindelijk ligt hij in de koelkast, naast de melk.')+'Wat is de oplossing in dit verhaal?|de sleutel ligt in de koelkast|Sanne zoekt overal naar de sleutel§Zoeken is nog geen oplossing.|Sanne koopt een nieuwe sleutel§Dat staat er niet.',
    FRAG('Het hele dorp houdt zijn adem in. Kan de brandweer de kat nog net op tijd van het dak halen?')+'Welk deel van het verhaal is dit?|het spannende hoogtepunt|het rustige begin|de afloop§We weten nog niet hoe het afloopt.',
    FRAG('Jaren later woont Ilias in de stad. Soms denkt hij nog terug aan die zomer aan zee.')+'Welk deel van het verhaal is dit waarschijnlijk?|het slot|het probleem§Er wordt niets meer opgelost: het verhaal kijkt terug.|het hoogtepunt',
  ]);
  erbij('L6.fictie',[
    FRAG('Ik pakte snel mijn tas. Als ik nu niet ging, miste ik de bus.')+'Wat voor verteller is dit?|een ik-verteller|een zij-verteller§De verteller zegt "ik".|een alwetende verteller§Een ik-verteller weet niet alles.',
    FRAG('Jens rende naar huis. Hij wist niet dat zijn vader al lang thuis was.')+'Wat weet de verteller dat Jens niet weet?|dat zijn vader al thuis is|dat Jens naar huis rent§Dat weet Jens zelf ook.|dat het al donker is§Dat staat er niet.',
    FRAG('Mila dacht: "Dit wordt de beste dag ooit." Haar broer dacht precies het omgekeerde.')+'Wat voor verteller is dit?|een verteller die weet wat meer personen denken|een ik-verteller die over zichzelf vertelt§Er staat geen "ik" in de vertelling; "Dit wordt ..." is wat Mila denkt.|Mila zelf, die haar eigen verhaal vertelt§Mila wordt "haar" en "Mila" genoemd, dus zij vertelt niet.',
    FRAG('Ik heb mijn moeder nooit verteld wat er die avond gebeurde. Tot nu.')+'Wat is het effect van dit begin?|je wordt nieuwsgierig naar wat er gebeurde|je weet meteen hoe het verhaal afloopt§Het geheim wordt juist nog niet verteld.|je leert de moeder meteen goed kennen§Over de moeder weet je nog bijna niets.',
    FRAG('Ik was negen en ik wist zeker dat er een monster onder mijn bed woonde.')+'Wat voor verteller is dit?|een ik-verteller die terugkijkt op vroeger|een ik-verteller die nu negen jaar is§"Ik was negen": de verteller is nu ouder en kijkt terug.|een hij-verteller die over een kind vertelt§De verteller zegt "ik".',
    FRAG('Daar stond hij dan, Pim, de nieuwe jongen. Niemand keek op. Alleen Sara glimlachte even naar hem.')+'Wat voor verteller is dit?|een hij/zij-verteller|een ik-verteller§Er staat nergens "ik".|Sara zelf§Sara wordt bij naam genoemd: zij vertelt niet.',
    FRAG('Ik dacht dat Lucas mijn vriend was. Pas veel later begreep ik dat hij me alleen gebruikte.')+'Wat laat dit fragment zien over een ik-verteller?|hij begrijpt niet altijd alles meteen|hij weet altijd wat anderen denken§Dat is juist niet zo: hij begreep het pas later.|hij vertelt alleen over vrolijke dingen§Dit fragment is juist niet vrolijk.',
  ]);
})();
