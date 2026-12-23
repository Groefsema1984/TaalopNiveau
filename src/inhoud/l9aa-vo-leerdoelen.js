// ===== Ronde 9 stap 4: VO-leerdoelen woordenschat, zinnen en spelling naar minstens 12 vragen (12-12-2026) =====
// Deze leerdoelen hadden 8 of 9 verschillende vragen. Elke nieuwe vraag is nagekeken met de nakijklijst uit
// KWALITEIT.md: één goed antwoord, spelling en afkortingen volgens Woordenlijst.org, twijfelgevallen volgens
// Taaladvies.net (waar twee vormen mogen, staat de andere vorm nooit als fout), alleen verzonnen voorbeelden.
// Vorm: vraag|goed|fout§waarom|fout§waarom|fout§waarom
(function(){
  const erbij=(id,regels)=>{ const ld=LD[id]; if(!ld||!ld.pool||!ld.pool.length) throw new Error('Ronde 9 VO: onbekend leerdoel '+id);
    const gezien=new Set(ld.pool.map(q=>q.vraag+'|'+q.goed));
    for(const x of regels){ const q=parseMC(x); if(q.uitleg) q.eigen=true; if(ld.pool[0].uitleg&&!ld.pool[0].eigen&&!q.uitleg) q.uitleg=ld.pool[0].uitleg; const k=q.vraag+'|'+q.goed; if(gezien.has(k)) throw new Error('Ronde 9 VO: dubbel in '+id+': '+q.vraag); gezien.add(k); ld.pool.push(q) } };

  erbij('Z5.zinsbouw',[
    'Welke zin is goed?|Na het eten speelden we een spelletje.|Na het eten we speelden een spelletje.§Begin je met "na het eten", dan komt de persoonsvorm direct daarna: speelden we.|Na het eten een spelletje we speelden.§De persoonsvorm (speelden) staat op de tweede plaats.|We na het eten speelden een spelletje.§In een gewone zin staat de persoonsvorm op de tweede plaats: we speelden.',
    'Welke zin is goed?|Gisteren heeft mijn broer een prijs gewonnen.|Gisteren mijn broer heeft een prijs gewonnen.§Na "gisteren" komt eerst de persoonsvorm: heeft.|Gisteren mijn broer een prijs heeft gewonnen.§De persoonsvorm (heeft) staat op de tweede plaats.|Gisteren heeft een prijs gewonnen mijn broer.§Het onderwerp komt direct na de persoonsvorm.',
    'Welke zin is goed?|Op zaterdag werkt mijn moeder in de bakkerij.|Op zaterdag mijn moeder werkt in de bakkerij.§Na "op zaterdag" komt direct de persoonsvorm: werkt.|Op zaterdag in de bakkerij mijn moeder werkt.§De persoonsvorm (werkt) staat op de tweede plaats.|Mijn moeder op zaterdag werkt in de bakkerij.§In een gewone zin staat de persoonsvorm op de tweede plaats.',
    'Welke zin is goed?|Daarom blijven wij vandaag binnen.|Daarom wij blijven vandaag binnen.§Na "daarom" komt direct de persoonsvorm: blijven wij.|Daarom vandaag wij blijven binnen.§De persoonsvorm (blijven) staat op de tweede plaats.|Wij daarom blijven vandaag binnen.§De persoonsvorm staat op de tweede plaats: wij blijven.'
  ]);
  erbij('Z5.tijden',[
    '"Wij hadden de tent al opgezet." Welke tijd?|voltooid verleden tijd|voltooid tegenwoordige tijd§"Hadden" is verleden tijd; bij vtt staat "hebben".|onvoltooid verleden tijd§Er staat een voltooid deelwoord (opgezet): voltooid.',
    '"De bus vertrekt om acht uur." Welke tijd?|onvoltooid tegenwoordige tijd|onvoltooid verleden tijd§Vertrekt is tegenwoordige tijd. De verleden tijd is vertrok.|voltooid tegenwoordige tijd§Er staat geen voltooid deelwoord.',
    '"Ze is naar huis gefietst." Welke tijd?|voltooid tegenwoordige tijd|voltooid verleden tijd§"Is" is tegenwoordige tijd; bij vvt staat "was".|onvoltooid tegenwoordige tijd§Er staat een voltooid deelwoord (gefietst): voltooid.',
    '"Toen wij aankwamen, regende het." Welke tijd heeft "regende"?|onvoltooid verleden tijd|voltooid verleden tijd§Er staat geen voltooid deelwoord bij regende.|onvoltooid tegenwoordige tijd§Regende is verleden tijd. De tegenwoordige tijd is regent.'
  ]);
  erbij('Z7.bijzin',[
    'Wat is de bijzin in: "Ik vraag me af of het gaat sneeuwen."?|of het gaat sneeuwen|Ik vraag me af§Dit is de hoofdzin.|het gaat sneeuwen§"Of" hoort bij de bijzin.|vraag me af of§De bijzin begint met of en loopt tot het eind.',
    'Wat is de bijzin in: "Toen de bel ging, renden we naar buiten."?|Toen de bel ging|renden we naar buiten§Dit is de hoofdzin.|de bel ging§"Toen" hoort bij de bijzin.|we naar buiten§Dat is geen zin: er staat geen persoonsvorm in.',
    'Wat is de bijzin in: "Het boek dat ik lees, is spannend."?|dat ik lees|Het boek is spannend§Dit is de hoofdzin.|ik lees§"Dat" hoort bij de bijzin.|is spannend§Dit is een deel van de hoofdzin.',
    'Hoe herken je een bijzin?|De persoonsvorm staat aan het eind of bijna aan het eind.|Er staat altijd een komma vóór.§Niet elke bijzin heeft een komma: "Ik weet dat je komt."|Hij is korter dan de hoofdzin.§Een bijzin kan ook langer zijn dan de hoofdzin.|Hij begint altijd met een hoofdletter.§Een bijzin staat vaak midden in de zin.'
  ]);
  erbij('Z7.woordsoorten',[
    'Wat voor werkwoord is <b>blijft</b>? <i>Het weer blijft mooi.</i>|koppelwerkwoord|hulpwerkwoord§Er staat geen ander werkwoord. Blijft koppelt het weer aan mooi.|zelfstandig werkwoord§Blijft koppelt hier een eigenschap (mooi) aan het onderwerp.|voltooid deelwoord§Blijft is een persoonsvorm, geen voltooid deelwoord.',
    'Wat voor werkwoord is <b>moet</b>? <i>Je moet je kamer opruimen.</i>|hulpwerkwoord|koppelwerkwoord§Moet koppelt geen eigenschap. Het helpt opruimen.|zelfstandig werkwoord§Het belangrijkste werkwoord is opruimen.|infinitief§Moet is de persoonsvorm; opruimen is de infinitief.',
    'Wat voor werkwoord is <b>heb</b>? <i>Ik heb een nieuwe fiets.</i>|zelfstandig werkwoord|hulpwerkwoord§Er staat geen ander werkwoord om te helpen. Heb is hier het belangrijkste werkwoord.|koppelwerkwoord§Heb koppelt geen eigenschap aan ik.|voltooid deelwoord§Heb is een persoonsvorm.',
    'Wat voor werkwoord is <b>blijkt</b>? <i>Het antwoord blijkt fout.</i>|koppelwerkwoord|hulpwerkwoord§Er staat geen ander werkwoord. Blijkt koppelt het antwoord aan fout.|zelfstandig werkwoord§Blijkt koppelt hier het antwoord aan fout: dat is een koppelwerkwoord.|bijvoeglijk naamwoord§Blijkt is een werkwoord.',
  ]);
  erbij('Z8.discussie',[
    'Iemand zegt: "Dat is gewoon onzin." Wat is een betere manier om het oneens te zijn?|"Ik zie dat anders, omdat …"|"Jij snapt er niks van."§Dan val je de persoon aan, niet het argument.|"Laten we het over iets anders hebben."§Dan ga je de discussie uit de weg.|"Daar zeg ik maar niks over."§Dan geef je geen argument.',
    'Wat is een samenvatting door de gespreksleider?|Hij noemt kort de standpunten die tot nu toe zijn genoemd.|Hij geeft zijn eigen mening.§Een samenvatting is neutraal.|Hij vraagt wie er nog niet aan de beurt was.§Dat is beurten verdelen.|Hij noemt het onderwerp van het volgende gesprek.§Dat is een aankondiging.',
    'Waarom is doorvragen nuttig in een overleg?|Je begrijpt beter wat de ander bedoelt.|Dan duurt het overleg langer.§Dat is geen doel.|Dan heb jij het laatste woord.§Doorvragen gaat over begrijpen.|Dan hoef je zelf niets te zeggen.§Je doet juist actief mee.',
    'Hoe sluit je een overleg goed af?|Je noemt de afspraken en wie wat doet.|Je stopt zodra de tijd om is.§Dan is niet duidelijk wat er besloten is.|Je laat iedereen nog één keer zijn mening geven.§Dan begint de discussie opnieuw.|Je zegt wie er gelijk had.§Een overleg eindigt met afspraken.'
  ]);
  erbij('Z8.zinsbouw',[
    'Welk voegwoord is onderschikkend?|nadat|en§En verbindt twee hoofdzinnen.|want§Want is nevenschikkend: na want blijft de volgorde gewoon.|maar§Na maar volgt een hoofdzin.',
    'Welk voegwoord is nevenschikkend?|maar|terwijl§Na terwijl volgt een bijzin.|zodra§Zodra begint een bijzin.|omdat§Na omdat volgt een bijzin.',
    'Wat voor zin is dit? <i>Ik ga naar huis, want ik ben moe.</i>|twee hoofdzinnen|een hoofdzin en een bijzin (onderschikking)§Na want blijft de woordvolgorde gewoon: ik ben moe. Dat is een hoofdzin.|één enkelvoudige zin met een bepaling§Er staan twee persoonsvormen in: ga en ben.|twee bijzinnen (onderschikking)§Beide delen kunnen los staan.',
    'Wat voor zin is dit? <i>Ik ga naar huis, omdat ik moe ben.</i>|een hoofdzin en een bijzin|twee hoofdzinnen (nevenschikking)§Na omdat staat de persoonsvorm achteraan: een bijzin.|één enkelvoudige zin met een bepaling§Er staan twee persoonsvormen in: ga en ben.|twee bijzinnen (onderschikking)§"Ik ga naar huis" kan los staan: een hoofdzin.'
  ]);
  erbij('Z9.zinsbouw',[
    'Welke versie is het helderst?|We stellen het uitje uit. Er is te weinig geld.|Vanwege het feit dat er sprake is van een tekort aan financiële middelen, wordt het uitje uitgesteld.§Veel woorden voor iets eenvoudigs.|Het uitje, dat vanwege geld, dat er te weinig is, wordt uitgesteld, gaat niet door.§Bijzinnen in elkaar maken het onleesbaar.|Uitgesteld wordt het uitje, want te weinig geld is er.§Een vreemde volgorde maakt de zin lastig.',
    'Wat maakt deze zin lastig? <i>Het besluit om de bibliotheek, die al sinds 1965 in het oude stadhuis is gevestigd, te verhuizen, is genomen.</i>|Een lange bijzin staat midden in een andere zinsconstructie.|Er staat geen onderwerp in.§Het onderwerp is "het besluit".|De zin staat in de verleden tijd.§De zin staat in de voltooid tegenwoordige tijd en dat is niet het probleem.|Er staan te weinig komma\'s.§De komma\'s staan goed; de bouw is het probleem.',
    'Hoe maak je deze zin helderder? <i>Er werd door de leerlingen besloten dat er een petitie zou worden opgesteld.</i>|De leerlingen besloten een petitie op te stellen.|Er werd door de leerlingen een besluit genomen over een petitie.§Nog steeds lijdend en vaag.|Door de leerlingen werd besloten tot het opstellen van een petitie.§Nog steeds lijdend en met een naamwoordstijl.|Een petitie werd besloten door de leerlingen.§Dit klopt niet: je besluit geen petitie.',
    'Wat is een naamwoordstijl?|veel zelfstandige naamwoorden waar een werkwoord duidelijker is|veel bijvoeglijke naamwoorden in één zin§Het gaat om zelfstandige naamwoorden als "het opstellen".|een zin zonder persoonsvorm§Ook in naamwoordstijl staat een persoonsvorm.|een zin met alleen namen van personen§Het gaat om woorden als "de uitvoering" in plaats van "uitvoeren".'
  ]);
  erbij('Z12.zinsbouw',[
    'Waarom is deze zin dubbelzinnig? <i>Ik zag de man met de verrekijker.</i>|Het is onduidelijk wie de verrekijker had.|Er staat geen lijdend voorwerp in.§De man is het lijdend voorwerp.|De zin is lijdend.§De zin is bedrijvend: ik zag.|Er ontbreekt een komma.§Een komma lost de dubbelzinnigheid niet op.',
    'Waarop ligt de nadruk in: <i>Het was de keeper die de wedstrijd redde.</i>|op de keeper|op de wedstrijd§De constructie "het was … die" zet de keeper vooraan.|op redden§De nadruk ligt op wie het deed.|nergens: de zin is neutraal§Deze zinsbouw legt juist nadruk.',
    'Waarom is deze advertentie dubbelzinnig? <i>Gezocht: oppas voor drie kinderen met een rijbewijs.</i>|Het is onduidelijk of de oppas of de kinderen een rijbewijs moeten hebben.|Er staat geen persoonsvorm in.§Dat klopt, maar dat maakt de zin niet dubbelzinnig.|Het getal drie is onduidelijk.§Het aantal kinderen is duidelijk.|Het woord oppas heeft twee betekenissen.§Het gaat om de plek van "met een rijbewijs".',
    'Welke zin legt de meeste nadruk op de datum?|Pas op 3 mei werd de uitslag bekend.|De uitslag werd op 3 mei bekend.§Dit is de gewone volgorde zonder extra nadruk.|De uitslag werd bekend.§Hier staat geen datum.|Bekend werd de uitslag op 3 mei.§Hier ligt de nadruk op "bekend".'
  ]);
  erbij('Z10.woordsoorten',[
    'Welke woordsoort is <b>dat</b>? <i>Dat boek is van mij.</i>|aanwijzend voornaamwoord|voegwoord§Dat begint hier geen bijzin; het wijst een boek aan.|betrekkelijk voornaamwoord§Dat verwijst hier niet terug naar een woord ervoor.|lidwoord§Dat is nooit een lidwoord.',
    'Welke betekenis heeft <b>als</b>? <i>Zij is even groot als haar moeder.</i>|vergelijking|voorwaarde§Er staat geen voorwaarde: er worden twee personen vergeleken.|tijd§Als betekent hier niet "wanneer".|rol (in de hoedanigheid van)§Zij is haar moeder niet; ze wordt vergeleken.',
    'Welke functie heeft <b>er</b>? <i>Ik ben er nooit geweest.</i>|plaats (daar)|hoeveelheid§Er gaat hier niet over een aantal.|voorlopig onderwerp§Het onderwerp is ik.|deel van een voornaamwoordelijk bijwoord§Er hoort hier niet bij een voorzetsel.',
    'Welke woordsoort is <b>het</b>? <i>Waar is mijn boek? Het ligt op tafel.</i>|persoonlijk voornaamwoord (verwijst naar het boek)|lidwoord§Er staat geen zelfstandig naamwoord achter het.|aanwijzend voornaamwoord§Het wijst niet aan; het verwijst terug.|voegwoord§Het verbindt geen zinnen.'
  ]);
  erbij('Z10.zinsdelen',[
    'Wat is <b>op de bank</b>? <i>De kat op de bank slaapt.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling§Op de bank zegt welke kat; het hoort bij "de kat".|lijdend voorwerp§Slaapt heeft geen lijdend voorwerp.|meewerkend voorwerp§Er krijgt niemand iets.',
    'Wat is <b>op de bank</b>? <i>De kat slaapt op de bank.</i>|bijwoordelijke bepaling|bijvoeglijke bepaling§Hier zegt het waar de kat slaapt.|lijdend voorwerp§Slaapt heeft geen lijdend voorwerp.|naamwoordelijk deel§Slaapt is geen koppelwerkwoord.',
    'Wat is <b>van mijn oom</b>? <i>De auto van mijn oom is rood.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling§Van mijn oom zegt welke auto.|onderwerp§Het onderwerp is de auto van mijn oom; van mijn oom is daar een deel van.|meewerkend voorwerp§Er krijgt niemand iets.',
    'Hoe toets je of een woordgroep een bijvoeglijke bepaling is?|Je kunt hem niet los verplaatsen zonder dat de betekenis verandert.|Hij staat altijd aan het begin van de zin.§Een bijvoeglijke bepaling staat vast bij een zelfstandig naamwoord.|Hij begint altijd met "in".§Er zijn veel voorzetsels mogelijk.|Hij is altijd één woord.§Het kan ook een woordgroep of bijzin zijn.'
  ]);
  erbij('Z11.zinsdelen',[
    'Welk zinsdeel is de bijzin? <i>Hoewel hij moe was, liep hij door.</i>|bijwoordelijke bepaling|onderwerp§Het onderwerp is hij.|lijdend voorwerp§Liep heeft geen lijdend voorwerp.|bijvoeglijke bepaling§De bijzin hoort niet bij een zelfstandig naamwoord.',
    'Welk zinsdeel is de bijzin? <i>De leerling die het eerst klaar is, mag kiezen.</i>|bijvoeglijke bepaling|onderwerp§Het onderwerp is "de leerling die het eerst klaar is"; de bijzin is een deel daarvan.|bijwoordelijke bepaling§De bijzin zegt welke leerling.|lijdend voorwerp§Mag kiezen heeft hier geen lijdend voorwerp.',
    'Welk zinsdeel is de bijzin? <i>Dat hij gewonnen heeft, verbaast niemand.</i>|onderwerp|lijdend voorwerp§Wat verbaast niemand? Dat hij gewonnen heeft: dat is het onderwerp.|bijwoordelijke bepaling§De bijzin zegt wat er verbaast.|meewerkend voorwerp§Niemand is hier het lijdend voorwerp; de bijzin is het onderwerp.',
    'Welk zinsdeel is de bijzin? <i>Het probleem is dat niemand tijd heeft.</i>|naamwoordelijk deel van het gezegde|lijdend voorwerp§Is is een koppelwerkwoord; een koppelwerkwoord heeft geen lijdend voorwerp.|onderwerp§Het onderwerp is het probleem.|bijwoordelijke bepaling§De bijzin zegt wat het probleem is, niet hoe of wanneer.'
  ]);
  erbij('Z12.zinsdelen',[
    'Wat is <b>voorzitter</b>? <i>Zij werd vorig jaar voorzitter.</i>|naamwoordelijk deel van het gezegde|lijdend voorwerp§Werd is hier een koppelwerkwoord.|bijwoordelijke bepaling§Voorzitter zegt wat zij werd.|bijstelling§Een bijstelling staat tussen komma\'s naast een ander zinsdeel.',
    'Wat is <b>aan de wethouder</b>? <i>De bewoners boden de petitie aan de wethouder aan.</i>|meewerkend voorwerp|bijwoordelijke bepaling§De wethouder krijgt de petitie: meewerkend voorwerp.|lijdend voorwerp§Het lijdend voorwerp is de petitie.|voorzetselvoorwerp§Aanbieden heeft geen vast voorzetsel; aan de wethouder is de ontvanger.',
    'Wat is <b>op de uitslag</b>? <i>Iedereen wachtte op de uitslag.</i>|voorzetselvoorwerp|bijwoordelijke bepaling§Wachten op is een vaste combinatie: voorzetselvoorwerp.|meewerkend voorwerp§Niemand krijgt iets.|lijdend voorwerp§Een lijdend voorwerp heeft geen voorzetsel.',
    'Wat is het werkwoordelijk gezegde? <i>De vergadering is gisteren uitgesteld.</i>|is uitgesteld|uitgesteld§Ook de persoonsvorm hoort bij het gezegde.|is gisteren§Gisteren is een bijwoordelijke bepaling.|de vergadering is§De vergadering is het onderwerp.'
  ]);
  erbij('Z12.woordsoorten',[
    'Welke formulering drukt de meeste zekerheid uit?|Het staat vast dat het plan werkt.|Het plan zou kunnen werken.§Zou kunnen is voorzichtig.|Het plan werkt mogelijk.§Mogelijk is voorzichtig.|Waarschijnlijk werkt het plan.§Waarschijnlijk laat twijfel toe.',
    'Wat is de functie van "naar verluidt" in deze zin? <i>Het bedrijf gaat naar verluidt sluiten.</i>|De schrijver geeft aan dat hij het van anderen heeft gehoord.|De schrijver weet het zeker.§Naar verluidt betekent juist: dat wordt gezegd.|De schrijver ontkent het.§Hij ontkent het niet; hij neemt afstand.|De schrijver geeft een eigen mening.§Het gaat om de bron van de informatie.',
    'Welk woord maakt een bewering voorzichtiger?|vermoedelijk|ongetwijfeld§Ongetwijfeld maakt het juist zekerder.|beslist§Beslist maakt het juist zekerder.|altijd§Altijd maakt het juist sterker.',
    'Waarom gebruikt een wetenschapper vaak woorden als "lijkt" en "suggereert"?|Om aan te geven dat een uitkomst nog niet zeker bewezen is.|Om de tekst moeilijker te maken.§Het gaat om nauwkeurigheid over zekerheid.|Omdat hij niet weet waar het over gaat.§Hij weet het wel, maar is precies over de zekerheid.|Omdat dat in de spelling verplicht is.§Het is een keuze in formulering, geen spellingregel.'
  ]);
  erbij('Z12.mondeling',[
    'Je bent in een sollicitatiegesprek en begrijpt een vraag niet. Wat doe je?|Je vraagt beleefd of de vraag anders gesteld kan worden.|Je geeft een antwoord op een andere vraag.§Dan merkt de commissie dat je niet luistert.|Je zegt niets en wacht af.§Een stilte zonder uitleg werkt niet.|Je zegt dat de vraag slecht is.§Dat is onbeleefd.',
    'Hoe begin je een formele presentatie het best?|met een korte aanleiding en het doel van je verhaal|met een grap over de commissie§Dat kan verkeerd vallen in een formele setting.|direct met je conclusie, zonder inleiding§Het publiek moet eerst weten waar het over gaat.|met je excuses voor je zenuwen§Dat haalt de aandacht weg van je inhoud.',
    'Wat doe je met een opmerking die je niet kunt beantwoorden?|Je zegt eerlijk dat je het niet weet en hoe je het zou uitzoeken.|Je verzint een antwoord.§Dat valt op en schaadt je geloofwaardigheid.|Je negeert de opmerking.§Dat komt onbeleefd over.|Je geeft de vraag terug aan het publiek.§Dat werkt als ontwijken.',
    'Wat is de functie van een slotzin als "Samenvattend kunnen we stellen dat …"?|Het publiek weet dat de conclusie komt.|Het publiek weet dat er een nieuw onderwerp komt.§Samenvattend kondigt het einde aan.|Het publiek mag nu vragen stellen.§Dat volgt pas na de conclusie.|Het publiek weet dat de spreker twijfelt.§Samenvattend drukt geen twijfel uit.'
  ]);
  erbij('W7.verwar',[
    'Welke zin is correct Nederlands?|Hij is groter dan zijn broer.|Hij is groter als zijn broer.§Na een vergrotende trap gebruik je dan.|Hij is groter wie zijn broer.§Na groter komt dan.|Hij is groter van zijn broer.§Na groter komt dan.',
    'Wat betekent: "Hij is haast klaar"?|Hij is bijna klaar.|Hij heeft veel haast.§Haast betekent hier bijna.|Hij is te snel klaar.§Haast betekent hier bijna.|Hij is helemaal klaar.§Bijna klaar is nog niet helemaal.',
    'Welke zin is correct Nederlands?|Ik ben benieuwd naar de uitslag.|Ik ben benieuwd op de uitslag.§Het vaste voorzetsel is naar.|Ik ben benieuwd van de uitslag.§Het vaste voorzetsel is naar.|Ik ben benieuwd om de uitslag.§Het vaste voorzetsel is naar.',
    'Welke zin is correct Nederlands?|Zij hebben de wedstrijd gewonnen.|Hun hebben de wedstrijd gewonnen.§Hun is geen onderwerp. Als onderwerp gebruik je zij.|Hen hebben de wedstrijd gewonnen.§Hen is geen onderwerp. Als onderwerp gebruik je zij.|Ze heeft de wedstrijd gewonnen hun.§Hun hoort hier niet.'
  ]);
  erbij('W8.figuurlijk',[
    'Welk werkwoord hoort erbij? "Een conclusie ~."|trekken|nemen§Je trekt een conclusie.|leggen§Je trekt een conclusie.|zetten§Je trekt een conclusie.',
    'Welk werkwoord hoort erbij? "Een fout ~."|maken|doen§Je maakt een fout.|nemen§Je maakt een fout.|leggen§Je maakt een fout.',
    'Welk werkwoord hoort erbij? "Een einde ~ aan iets."|maken|doen§Je maakt een einde aan iets.|zetten§Je maakt een einde aan iets.|leggen§Je maakt een einde aan iets.',
    'Wat betekent: "Iets op de lange baan schuiven"?|iets uitstellen|iets snel regelen§Het betekent juist uitstellen.|iets heel goed doen§Het betekent uitstellen.|iets aan een ander geven§Het betekent uitstellen.'
  ]);
  erbij('W8.register',[
    'Welke zin past in een e-mail aan een docent die je niet kent?|Geachte heer De Vries, graag wil ik u iets vragen over de opdracht.|Hoi meneer, ff een vraagje over de opdracht.§"Hoi" en "ff" zijn te informeel.|Yo, hoe zat het ook alweer met die opdracht?§Dit is taal voor vrienden.|Hé De Vries, kun je even helpen?§Te informeel en je spreekt een docent aan met u.',
    'Wat is een formeler woord voor "helpen"?|ondersteunen|bijspringen§Bijspringen is spreektaal.|een handje helpen§Dat is informeel.|fixen§Fixen is informeel.',
    'Welke aanhef past in een formele brief aan een bedrijf?|Geachte heer, mevrouw,|Hoi allemaal,§Dat is informeel.|Hé,§Dat is spreektaal.|Yo team,§Dat is taal voor vrienden.',
    'Welk woord is informeel?|gaaf|uitstekend§Uitstekend is formeel.|voortreffelijk§Voortreffelijk is formeel.|goed§Goed is neutraal.'
  ]);
  erbij('W9.gevoelswaarde',[
    'Welk woord is <b>negatief</b>? Iemand die veel praat, is …|een kletskous|spraakzaam§Spraakzaam is neutraal tot positief.|welbespraakt§Welbespraakt is positief.|communicatief§Communicatief is positief.',
    'Welk woord is <b>positief</b>? Iemand die voorzichtig is met nieuwe dingen, is …|behoedzaam|bangelijk§Bangelijk is negatief.|laf§Laf is negatief.|schijterig§Schijterig is negatief en informeel.',
    'Welk woord is <b>neutraal</b>?|woning|krot§Krot is negatief.|paleis§Paleis klinkt positief, juist groots.|hok§Hok klinkt negatief voor een woning.',
    'Welk woord is <b>negatief</b>? Iemand die veel wil bereiken, is …|een streber|een doorzetter§Een doorzetter is positief.|een harde werker§Een harde werker is positief.|een kanjer§Een kanjer is positief.'
  ]);
  erbij('W10.figuurlijk',[
    'Het regent hard. Iemand zegt: "Lekker weertje, hè?" Wat is dit?|ironie|een compliment§Bij hard regenen bedoelt hij het niet echt.|een feit§Het weer is juist niet lekker.|een vraag om informatie§Hij verwacht geen echt antwoord.',
    'Wat is een understatement?|iets kleiner of zwakker zeggen dan het is|iets veel groter maken dan het is§Dat is een overdrijving.|iets met een vergelijking uitleggen§Dat is een vergelijking.|het omgekeerde zeggen van wat je bedoelt§Dat is ironie.',
    'Na een zware toets zegt Sara: "Dat was niet helemaal mijn beste toets." Wat is dit?|een understatement|een overdrijving§Ze maakt het juist kleiner.|sarcasme§Er zit niets kwetsends in.|een vergelijking§Er wordt niets vergeleken.',
    'Hoe herken je ironie in een tekst?|De woorden passen niet bij de situatie.|Er staan aanhalingstekens.§Aanhalingstekens kunnen, maar zijn geen bewijs.|De zin is heel lang.§De lengte zegt niets.|Er staat een uitroepteken.§Een uitroepteken is geen bewijs van ironie.'
  ]);
  erbij('W11.framing',[
    'Welk woord is een <b>eufemisme</b> voor "doodgaan"?|overlijden|creperen§Dat is juist harder (een dysfemisme).|kapotgaan§Dat is grof als het over mensen gaat.|sterven§Sterven is het gewone woord.',
    '"Een prijsaanpassing" in plaats van "een prijsverhoging". Wat gebeurt er?|De verhoging klinkt neutraler.|De prijs daalt.§Het gaat nog steeds om een verhoging.|De prijs blijft gelijk.§Er verandert wel iets.|De tekst wordt duidelijker.§Het wordt juist vager.',
    'Welk frame gebruikt "vluchtelingenstroom"?|mensen als een natuurkracht die over je heen komt|mensen als gasten die welkom zijn§Een stroom is iets wat je overspoelt.|mensen als individuen met een verhaal§Een stroom maakt van mensen juist een massa.|mensen als toeristen§Toerisme past niet bij het beeld van een stroom.',
    'Waarom is het nuttig om framing te herkennen?|Je ziet hoe woordkeus je mening kan sturen.|Dan kun je sneller lezen.§Het gaat om kritisch lezen.|Dan weet je wie gelijk heeft.§Framing herkennen zegt niet wie gelijk heeft.|Dan maak je minder spelfouten.§Framing gaat over betekenis, niet over spelling.'
  ]);
  erbij('S8.afkort',[
    'Wat is de goede afkorting van "ten opzichte van"?|t.o.v.|tov§Na elke letter komt een punt: t.o.v.|T.O.V.§Midden in een zin schrijf je kleine letters.|t.o.v§Na de v ontbreekt de punt.',
    'Wat is de goede afkorting van "met andere woorden"?|m.a.w.|maw§Na elke letter komt een punt: m.a.w.|m.a.w§Na de w ontbreekt de punt.|M.A.W.§Midden in een zin schrijf je kleine letters.',
    'Wat is de goede afkorting van "nummer"?|nr.|nmr.§De afkorting is nr.|nr§Na nr komt een punt.|Nr.§Midden in een zin schrijf je een kleine letter.',
    'Wat is de goede afkorting van "eventueel"?|evt.|evnt.§De afkorting is evt.|evt§Na evt komt een punt.|Evt.§Midden in een zin schrijf je een kleine letter.'
  ]);
})();
