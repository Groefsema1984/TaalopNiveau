// ===== Aanvulling: gaten in de leerlijn grammatica en spelling, en extra leesteksten =====
// Na een dekkingscontrole per niveau en subdomein (tools/dekking.js): zinsbouw, woordsoorten en zinsdelen hadden op
// een aantal niveaus geen leerdoel, spellingregels ontbraken op niveau 5 en 10, en lezen had op niveau 2–5 te weinig
// vragen over hoofdzaak, verbanden en kritisch lezen.

// ---------------- Zinsbouw ----------------
P(Z_('Z3.zinsbouw',3,'zinsbouw','Twee zinnen aan elkaar: en, maar, want, omdat','Met en, maar en want plak je twee zinnen aan elkaar zonder dat de volgorde verandert. Na omdat schuift het werkwoord naar achteren: "Ik blijf thuis, omdat ik ziek <b>ben</b>."',{tag:'zinsbouw'}),[
 'Welke zin is goed?|Ik blijf thuis, omdat ik ziek ben.|Ik blijf thuis, omdat ik ben ziek.§Na omdat komt het werkwoord achteraan.|Ik blijf thuis, omdat ben ik ziek.|Ik blijf thuis, omdat ziek ik ben.',
 'Welke zin is goed?|We gaan naar buiten, want de zon schijnt.|We gaan naar buiten, want de zon schijnen.|We gaan naar buiten, want schijnt de zon.§Na want blijft de volgorde gewoon.|We gaan naar buiten, want de zon schijnt het.',
 'Welke zin is goed?|Ik wil buiten spelen, maar het regent.|Ik wil buiten spelen, maar regent het.§Na maar blijft de volgorde gewoon.|Ik wil buiten spelen, maar het regenen.|Ik wil buiten spelen, maar het regent niet regent.',
 'Welk woord past? <i>Sam is moe, ___ hij heeft slecht geslapen.</i>|want|maar§Er is geen tegenstelling.|en|of',
 'Welk woord past? <i>Ik wil buiten spelen, ___ het regent.</i>|maar|want§Regen is geen reden om buiten te willen spelen.|omdat|dus',
 'Welke zin is goed?|Ze lacht, omdat de clown valt.|Ze lacht, omdat valt de clown.|Ze lacht, omdat de clown vallen.|Ze lacht, omdat de clown valt hij.',
 'Welk woord past? <i>Ik ga naar bed, ___ het is al laat.</i>|want|maar|of|en toch',
 'Welke zin is goed?|Tom komt niet, omdat hij op vakantie is.|Tom komt niet, omdat hij is op vakantie.§Na omdat: werkwoord achteraan.|Tom komt niet, omdat is hij op vakantie.|Tom komt niet, omdat op vakantie hij is.'
]);
P(Z_('Z5.zinsbouw',5,'zinsbouw','De persoonsvorm op de tweede plaats','In een gewone zin staat de persoonsvorm op de tweede plaats. Begin je met iets anders dan het onderwerp (bijvoorbeeld een tijd of plaats), dan komt het onderwerp ná de persoonsvorm: "Morgen <b>gaan</b> wij zwemmen." Dat heet inversie.',{tag:'zinsbouw'}),[
 'Welke zin is goed?|Morgen gaan wij naar het museum.|Morgen wij gaan naar het museum.§Begin je met morgen, dan komt de persoonsvorm direct daarna.|Wij morgen gaan naar het museum.|Morgen naar het museum wij gaan.',
 'Welke zin is goed?|In de zomer zwemmen we vaak in het meer.|In de zomer we zwemmen vaak in het meer.|In de zomer vaak we zwemmen in het meer.|We in de zomer zwemmen vaak in het meer.',
 'Welke zin is goed?|Gisteren heb ik een boek gelezen.|Gisteren ik heb een boek gelezen.|Gisteren heb gelezen ik een boek.|Ik gisteren heb een boek gelezen.',
 'Welke zin is goed?|Na school speel ik met Ali.|Na school ik speel met Ali.|Na school met Ali ik speel.|Na school speel met Ali ik.',
 'Hoe heet het als het onderwerp ná de persoonsvorm komt?|inversie|bijzin§Een bijzin begint met een voegwoord.|meervoud|vraagzin',
 'Welke zin is goed?|Dat boek heb ik al gelezen.|Dat boek ik heb al gelezen.|Dat boek al ik heb gelezen.|Dat boek heb al gelezen ik.',
 'Welke zin is goed?|Waarschijnlijk komt het pakket morgen.|Waarschijnlijk het pakket komt morgen.|Waarschijnlijk het pakket morgen komt.|Het pakket waarschijnlijk komt morgen.',
 'Welke zin is goed?|Op het plein staat een grote boom.|Op het plein een grote boom staat.|Op het plein een grote boom staan.|Op het plein staan een grote boom.§Het onderwerp is één boom: staat.'
]);
P(Z_('Z8.zinsbouw',8,'zinsbouw','Nevenschikken en onderschikken','Nevenschikkende voegwoorden (en, maar, of, want, dus) verbinden twee gelijkwaardige zinnen: de volgorde verandert niet. Onderschikkende voegwoorden (omdat, doordat, hoewel, als, terwijl, zodat, nadat) beginnen een bijzin: de persoonsvorm gaat naar achteren.',{tag:'zinsbouw'}),[
 'Welk voegwoord is onderschikkend?|hoewel|maar§Na maar volgt een hoofdzin.|want|dus',
 'Welk voegwoord is nevenschikkend?|want|omdat§Na omdat volgt een bijzin.|doordat|zodat',
 'Welke zin is goed?|Hij haalde een voldoende, hoewel hij weinig had geleerd.|Hij haalde een voldoende, hoewel hij had weinig geleerd.|Hij haalde een voldoende, hoewel had hij weinig geleerd.|Hij haalde een voldoende, hoewel weinig hij had geleerd.',
 'Welk verschil is er tussen "omdat" en "doordat"?|Omdat geeft een reden (bewuste keuze), doordat een oorzaak (vanzelf).|Er is geen verschil.|Doordat gebruik je alleen in spreektaal.|Omdat gebruik je alleen aan het begin van de zin.',
 'Welk woord past? <i>De trein had vertraging ___ er een storing was.</i>|doordat|omdat§Een storing is geen bewuste reden maar een oorzaak.|want het|maar',
 'Welk woord past? <i>Ik zet een wekker, ___ ik op tijd wakker word.</i>|zodat|doordat|hoewel|terwijl',
 'Welke zin heeft een nevenschikkend verband?|Het was koud, dus we bleven binnen.|Omdat het koud was, bleven we binnen.|Toen het koud werd, bleven we binnen.|Hoewel het koud was, gingen we naar buiten.',
 'Welke zin is goed?|Nadat we hadden gegeten, gingen we wandelen.|Nadat we hadden gegeten, we gingen wandelen.§Na de bijzin komt eerst de persoonsvorm van de hoofdzin.|Nadat hadden we gegeten, gingen we wandelen.|Nadat we gegeten hadden, wij gingen wandelen.'
]);
P(Z_('Z9.zinsbouw',9,'zinsbouw','Lange zinnen helder maken','Een zin is lastig te lezen als er te veel in staat, als het onderwerp en de persoonsvorm ver uit elkaar staan of als er veel bijzinnen in elkaar zitten. Knip zo’n zin op in twee of drie zinnen en zet wat bij elkaar hoort bij elkaar.',{tag:'stijl'}),[
 'Welke versie is het helderst?|De gemeente bouwt een nieuwe sporthal. Die moet in 2027 klaar zijn.|De gemeente, die al jaren, na veel overleg met de verenigingen die er gebruik van gaan maken, plannen had, bouwt een sporthal die in 2027 klaar moet zijn.§Te veel bijzinnen in elkaar.|De sporthal, die nieuw is, wordt gebouwd door de gemeente, en in 2027 moet die klaar zijn, de sporthal.|In 2027 moet klaar zijn de nieuwe sporthal die de gemeente bouwt.',
 'Wat maakt deze zin lastig? <i>De leerlingen die vorige week tijdens de excursie naar het museum in Amsterdam hun jas in de bus hadden laten liggen, kunnen die ophalen.</i>|Onderwerp en persoonsvorm staan te ver uit elkaar.|Er staat geen persoonsvorm in.|Er is geen onderwerp.|De zin is te kort.',
 'Welke zin heeft een tangconstructie (een lang stuk tussen lidwoord en zelfstandig naamwoord)?|De door de minister gisteren in de Kamer gepresenteerde plannen zijn omstreden.|De plannen van de minister zijn omstreden.|De minister presenteerde gisteren plannen.|De plannen die de minister presenteerde, zijn omstreden.',
 'Hoe herschrijf je: <i>De door veel leerlingen als zwaar ervaren toetsweek wordt ingekort.</i>|Veel leerlingen ervaren de toetsweek als zwaar. Daarom wordt hij ingekort.|De toetsweek wordt door veel leerlingen ingekort.§Nu klopt de betekenis niet meer.|Ingekort wordt de toetsweek die door veel leerlingen als zwaar ervaren wordt door de school.|De toetsweek, zwaar, wordt ingekort door leerlingen.',
 'Waarom is één gedachte per zin vaak beter?|De lezer kan de informatie stap voor stap verwerken.|Korte zinnen zijn altijd mooier.|Lange zinnen zijn grammaticaal fout.|Dan heb je minder woorden nodig.',
 'Welke zin is het helderst?|Omdat het hard regende, ging de wedstrijd niet door.|De wedstrijd ging, omdat het, wat al de hele ochtend zo was, hard regende, niet door.|Niet door ging de wedstrijd omdat het regende hard.|De wedstrijd, het regende hard, ging niet door want.',
 'Wat is de beste eerste stap bij het verbeteren van een te lange zin?|Zoek de kern: wie doet wat?|Haal alle komma’s weg.|Vervang alle woorden door synoniemen.|Zet de zin tussen haakjes.',
 'Welke zin is níet te lang of te ingewikkeld?|De school wil minder papier gebruiken. Daarom krijgen alle leerlingen een laptop.|De school, die minder papier wil gebruiken omdat dat beter is voor het milieu, wat veel ouders ook vinden, geeft alle leerlingen, ook die van de brugklas, een laptop.|Alle leerlingen krijgen een, omdat de school minder papier, laptop.|Minder papier wil de school gebruiken, die daarom alle leerlingen een laptop geeft, wat ook goed is.'
]);
P(Z_('Z12.zinsbouw',12,'zinsbouw','Dubbelzinnigheid en nadruk in zinsbouw','Een zin kan dubbelzinnig zijn door de plaats van een bepaling ("Hij zag de man met de verrekijker") of door een onduidelijke verwijzing. Met woordvolgorde leg je nadruk: wat vooraan of juist helemaal achteraan staat, valt op. Een lijdende vorm kan de handelende persoon verbergen.',{tag:'stijl'}),[
 'Waarom is deze zin dubbelzinnig? <i>De politie heeft de demonstranten met wapenstokken verwijderd.</i>|Het is onduidelijk wie de wapenstokken had.|Er staat geen persoonsvorm in.|Het is een lijdende zin.|De tijd klopt niet.',
 'Hoe maak je de zin ondubbelzinnig: <i>Ik heb de leraar met de gebroken arm geholpen.</i> (jij had een gebroken arm)?|Met mijn gebroken arm heb ik de leraar geholpen.|Ik heb met de gebroken arm de leraar geholpen.§Nog steeds onduidelijk van wie de arm is.|Ik heb de leraar geholpen, die een gebroken arm had.§Nu heeft de leraar de gebroken arm.|De leraar met de gebroken arm is door mij geholpen.',
 'Welke zin legt de meeste nadruk op "nooit"?|Nooit eerder was de opkomst zo laag.|De opkomst was nooit eerder zo laag.|De opkomst was zo laag als nooit eerder.|Zo laag was de opkomst nog nooit eerder.',
 'Wat is het effect van deze lijdende zin: <i>Er zijn fouten gemaakt.</i>|De verantwoordelijke blijft buiten beeld.|De zin wordt duidelijker.|De fouten worden groter gemaakt.|Er is geen effect.',
 'Welke zin is dubbelzinnig?|Ik sprak de buurman aan met een hoed op.|Ik sprak de buurman aan, die een hoed op had.|Met een hoed op sprak ik de buurman aan.|Ik zette een hoed op en sprak de buurman aan.',
 'Wat is een ‘contaminatie’ in zinsbouw?|Twee constructies lopen door elkaar, zoals "Dat hangt ervan af wat je bedoelt" + "Dat hangt af van wat je bedoelt".|Een herhaling van hetzelfde woord.|Een zin zonder werkwoord.|Een zin met inversie.',
 'Welke zin heeft een foute samentrekking?|Hij heeft een boek en zijn vriendin een cd gekregen.|Hij en zijn vriendin hebben een cadeau gekregen.|Hij kreeg een boek en zij een cd.|Zij heeft gelezen en geschreven.',
 'Welke formulering is het meest neutraal?|Bij de botsing raakten twee fietsers gewond.|Twee fietsers werden door een roekeloze automobilist geschept.§Roekeloos en geschept kleuren de zin.|Een automobilist ramde twee fietsers.|Twee fietsers lieten zich aanrijden.'
]);

// ---------------- Woordsoorten ----------------
P(Z_('Z7.woordsoorten',7,'woordsoorten','Zelfstandig werkwoord, hulpwerkwoord en koppelwerkwoord','Een zelfstandig werkwoord is het belangrijkste werkwoord (lopen, eten). Een hulpwerkwoord helpt een ander werkwoord (hebben, zijn, worden, zullen, kunnen, moeten, willen, mogen). Een koppelwerkwoord koppelt het onderwerp aan een eigenschap: zijn, worden, blijven, lijken, blijken, schijnen, heten, dunken.',{tag:'woordsoort',verwar:['Z8.ng']}),[
 'Wat voor werkwoord is <b>heeft</b>? <i>Zij heeft een taart gebakken.</i>|hulpwerkwoord|zelfstandig werkwoord§Het belangrijkste werkwoord is gebakken.|koppelwerkwoord|voltooid deelwoord',
 'Wat voor werkwoord is <b>lijkt</b>? <i>De opdracht lijkt makkelijk.</i>|koppelwerkwoord|hulpwerkwoord|zelfstandig werkwoord|bijvoeglijk naamwoord',
 'Wat voor werkwoord is <b>is</b>? <i>Mijn zus is verpleegkundige.</i>|koppelwerkwoord|hulpwerkwoord§Er staat geen ander werkwoord.|zelfstandig werkwoord|lidwoord',
 'Wat voor werkwoord is <b>is</b>? <i>Mijn zus is naar Spanje gevlogen.</i>|hulpwerkwoord|koppelwerkwoord§Hier helpt "is" het werkwoord gevlogen.|zelfstandig werkwoord|voorzetsel',
 'Wat voor werkwoord is <b>kan</b>? <i>Ik kan goed tekenen.</i>|hulpwerkwoord (van modaliteit)|koppelwerkwoord|zelfstandig werkwoord|bijwoord',
 'Wat voor werkwoord is <b>wordt</b>? <i>Het wordt donker.</i>|koppelwerkwoord|hulpwerkwoord§"Donker" is een eigenschap, geen werkwoord.|zelfstandig werkwoord|voegwoord',
 'Wat voor werkwoord is <b>wordt</b>? <i>Het huis wordt verbouwd.</i>|hulpwerkwoord (van de lijdende vorm)|koppelwerkwoord|zelfstandig werkwoord|bijvoeglijk naamwoord',
 'Welk werkwoord is een zelfstandig werkwoord in: <i>We hebben de hele middag gevoetbald.</i>?|gevoetbald|hebben§Dit is een hulpwerkwoord.|hele|middag'
]);
P(Z_('Z8.woordsoorten',8,'woordsoorten','Soorten voornaamwoorden','Persoonlijk (ik, hem), bezittelijk (mijn, hun), aanwijzend (deze, die, dit, dat, zo’n), vragend (wie, wat, welk), betrekkelijk (die, dat, wat aan het begin van een bijzin), wederkerend (zich, mezelf), wederkerig (elkaar) en onbepaald (iemand, niets, alle, sommige).',{tag:'woordsoort',verwar:['Z9.betrekkelijk']}),[
 'Welk soort voornaamwoord is <b>deze</b>? <i>Deze fiets is van mij.</i>|aanwijzend|bezittelijk§"Van mij" geeft het bezit aan, niet "deze".|vragend|persoonlijk',
 'Welk soort voornaamwoord is <b>zich</b>? <i>Hij vergist zich.</i>|wederkerend|wederkerig§Wederkerig is "elkaar".|persoonlijk|onbepaald',
 'Welk soort voornaamwoord is <b>elkaar</b>? <i>Ze helpen elkaar.</i>|wederkerig|wederkerend|aanwijzend|bezittelijk',
 'Welk soort voornaamwoord is <b>welke</b>? <i>Welke trui kies je?</i>|vragend|betrekkelijk|aanwijzend|onbepaald',
 'Welk soort voornaamwoord is <b>iemand</b>? <i>Er staat iemand voor de deur.</i>|onbepaald|persoonlijk|aanwijzend|vragend',
 'Welk soort voornaamwoord is <b>die</b>? <i>De jongen die daar loopt, is mijn neef.</i>|betrekkelijk|aanwijzend§Hier begint "die" een bijzin.|persoonlijk|vragend',
 'Welk soort voornaamwoord is <b>die</b>? <i>Die schoenen wil ik hebben.</i>|aanwijzend|betrekkelijk§Hier begint geen bijzin; "die" wijst iets aan.|bezittelijk|onbepaald',
 'Welk soort voornaamwoord is <b>hun</b>? <i>Hun huis staat aan het water.</i>|bezittelijk|persoonlijk§Hier gaat het om van wie het huis is.|aanwijzend|wederkerend'
]);
P(Z_('Z10.woordsoorten',10,'woordsoorten','Woorden met meer functies: er, het, dat, als','Sommige woorden hebben meerdere functies. "Er" kan plaats aangeven (ik woon er), een voornaamwoordelijk bijwoord vormen (ik denk erover), onbepaald onderwerp inleiden (er loopt een kat) of aantal aangeven (ik heb er drie). "Dat" kan een aanwijzend voornaamwoord (dat boek), een betrekkelijk voornaamwoord (het boek dat ik las) of een voegwoord (ik weet dat je komt) zijn. "Als" is vergelijkend of voorwaardelijk.',{tag:'woordsoort'}),[
 'Welke functie heeft <b>er</b>? <i>Er staat een man voor de deur.</i>|voorlopig onderwerp (plaatsonderwerp)|plaats (daar)|hoeveelheid|deel van een voornaamwoordelijk bijwoord',
 'Welke functie heeft <b>er</b>? <i>Ik heb er nog drie.</i>|hoeveelheid|plaats|voorlopig onderwerp|voegwoord',
 'Welke functie heeft <b>er</b>? <i>Ik heb er lang over nagedacht.</i>|deel van een voornaamwoordelijk bijwoord (erover)|plaats|hoeveelheid|voorlopig onderwerp',
 'Welke woordsoort is <b>dat</b>? <i>Ik weet dat je gelijk hebt.</i>|onderschikkend voegwoord|aanwijzend voornaamwoord|betrekkelijk voornaamwoord§Er gaat geen zelfstandig naamwoord aan vooraf.|lidwoord',
 'Welke woordsoort is <b>dat</b>? <i>Het boek dat ik las, was spannend.</i>|betrekkelijk voornaamwoord|voegwoord|aanwijzend voornaamwoord|bijwoord',
 'Welke betekenis heeft <b>als</b>? <i>Als het regent, blijven we thuis.</i>|voorwaarde|vergelijking|tijd in het verleden|tegenstelling',
 'Welke betekenis heeft <b>als</b>? <i>Hij werkt als kok.</i>|in de hoedanigheid van (rol)|voorwaarde|vergelijking na een vergrotende trap|reden',
 'Welke woordsoort is <b>het</b>? <i>Het regent al de hele dag.</i>|persoonlijk voornaamwoord (formeel onderwerp)|lidwoord§Er volgt geen zelfstandig naamwoord.|aanwijzend voornaamwoord|bijwoord'
]);

// ---------------- Zinsdelen ----------------
P(Z_('Z10.zinsdelen',10,'zinsdelen','Bijvoeglijke bepaling of bijwoordelijke bepaling?','Een bijvoeglijke bepaling hoort bij een zelfstandig naamwoord en is een deel van een zinsdeel (het huis <b>aan de gracht</b>). Een bijwoordelijke bepaling is een zelfstandig zinsdeel en zegt iets over de hele zin (waar, wanneer, hoe, waarom). Proef: kun je het los verplaatsen? Dan is het een zelfstandig zinsdeel.',{tag:'zinsdeel',verwar:['Z7.bb']}),[
 'Wat is <b>aan de gracht</b>? <i>Het huis aan de gracht is verkocht.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling§Je kunt het niet los verplaatsen: "Aan de gracht is het huis verkocht" betekent iets anders.|lijdend voorwerp|voorzetselvoorwerp',
 'Wat is <b>aan de gracht</b>? <i>Wij wonen aan de gracht.</i>|bijwoordelijke bepaling|bijvoeglijke bepaling§Hier zegt het waar wij wonen.|meewerkend voorwerp|naamwoordelijk deel',
 'Wat is <b>met rode haren</b>? <i>Het meisje met rode haren won de prijs.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling|onderwerp|lijdend voorwerp',
 'Wat is <b>met de fiets</b>? <i>Ik ga morgen met de fiets.</i>|bijwoordelijke bepaling|bijvoeglijke bepaling|voorzetselvoorwerp|meewerkend voorwerp',
 'Hoeveel zinsdelen heeft deze zin? <i>De man in het blauwe pak opende gisteren de vergadering.</i>|vier|vijf§"In het blauwe pak" hoort bij "de man" en is geen eigen zinsdeel.|zes|drie',
 'Wat is <b>van gisteren</b>? <i>De krant van gisteren ligt op tafel.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling van tijd|onderwerp|naamwoordelijk gezegde',
 'Wat is <b>snelle</b>? <i>Een snelle auto reed voorbij.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling|persoonsvorm|bijvoeglijk naamwoord als zinsdeel',
 'Wat is <b>snel</b>? <i>De auto reed snel voorbij.</i>|bijwoordelijke bepaling|bijvoeglijke bepaling§Snel zegt hier hoe de auto reed.|naamwoordelijk deel|lijdend voorwerp'
]);
P(Z_('Z11.zinsdelen',11,'zinsdelen','Bijzinnen als zinsdeel','Een bijzin kan een heel zinsdeel zijn: onderwerp (<i>Wie dit leest, is gek.</i>), lijdend voorwerp (<i>Ik weet dat je komt.</i>), bijwoordelijke bepaling (<i>Toen ik thuiskwam, regende het.</i>) of bijvoeglijke bepaling (<i>De man die daar loopt …</i>). Vraag je af welke rol de bijzin in de hoofdzin speelt.',{tag:'zinsdeel',verwar:['Z9.zinsdelen']}),[
 'Welk zinsdeel is de bijzin? <i>Wie te laat komt, mist de uitleg.</i>|onderwerp|lijdend voorwerp|bijwoordelijke bepaling|bijvoeglijke bepaling',
 'Welk zinsdeel is de bijzin? <i>Ik hoop dat het morgen droog is.</i>|lijdend voorwerp|onderwerp|bijwoordelijke bepaling|meewerkend voorwerp',
 'Welk zinsdeel is de bijzin? <i>Nadat de bel was gegaan, liep iedereen naar buiten.</i>|bijwoordelijke bepaling|onderwerp|lijdend voorwerp|bijvoeglijke bepaling',
 'Welke functie heeft de bijzin? <i>De film die we gisteren zagen, was spannend.</i>|bijvoeglijke bepaling bij "de film"|onderwerp|lijdend voorwerp|bijwoordelijke bepaling',
 'Welk zinsdeel is de bijzin? <i>Het is duidelijk dat we moeten bezuinigen.</i>|onderwerp (het is voorlopig onderwerp)|lijdend voorwerp§"Is" is een koppelwerkwoord; er is geen lijdend voorwerp.|bijwoordelijke bepaling|naamwoordelijk deel',
 'Welk zinsdeel is de bijzin? <i>Hij vroeg of ik mee wilde.</i>|lijdend voorwerp|onderwerp|meewerkend voorwerp|bijwoordelijke bepaling',
 'Welk zinsdeel is de bijzin? <i>Omdat de trein uitviel, kwam ik te laat.</i>|bijwoordelijke bepaling van reden|onderwerp|lijdend voorwerp|voorzetselvoorwerp',
 'Welk zinsdeel is de bijzin? <i>Ik reken erop dat je komt.</i>|voorzetselvoorwerp (met "erop" als aankondiging)|lijdend voorwerp§Rekenen op is een vaste combinatie.|bijwoordelijke bepaling|onderwerp'
]);
P(Z_('Z12.zinsdelen',12,'zinsdelen','Volledige redekundige ontleding','Ontleed in vaste volgorde: persoonsvorm, onderwerp, gezegde (werkwoordelijk of naamwoordelijk), lijdend voorwerp, meewerkend voorwerp, voorzetselvoorwerp, bijwoordelijke bepalingen. Let op bijstellingen (Rutte, <b>de premier</b>, …): die horen bij het zinsdeel waar ze naast staan.',{tag:'zinsdeel',verwar:['Z11.zinsdelen','Z9.zinsdelen']}),[
 'Wat is <b>de oud-minister</b>? <i>Haar vader, de oud-minister, gaf de studenten een gastcollege.</i>|bijstelling bij het onderwerp|meewerkend voorwerp|lijdend voorwerp|bijwoordelijke bepaling',
 'Wat is het meewerkend voorwerp? <i>Haar vader, de oud-minister, gaf de studenten een gastcollege.</i>|de studenten|een gastcollege§Dat is het lijdend voorwerp.|Haar vader|de oud-minister',
 'Wat is het naamwoordelijk deel van het gezegde? <i>Die beslissing bleek achteraf een vergissing.</i>|een vergissing|achteraf§Dat is een bijwoordelijke bepaling.|Die beslissing|bleek',
 'Wat is het onderwerp? <i>Aan de oplossing van dit probleem wordt al jaren gewerkt door onderzoekers.</i>|Er is geen onderwerp; het is een onpersoonlijke lijdende zin.|onderzoekers§Dat is de handelende persoon (bijwoordelijke bepaling).|de oplossing|dit probleem',
 'Wat is <b>door onderzoekers</b>? <i>Aan de oplossing van dit probleem wordt al jaren gewerkt door onderzoekers.</i>|bijwoordelijke bepaling (handelende persoon)|onderwerp|meewerkend voorwerp|voorzetselvoorwerp',
 'Wat is het voorzetselvoorwerp? <i>De commissie twijfelt nog aan de haalbaarheid van het plan.</i>|aan de haalbaarheid van het plan|nog|van het plan§Dat is een bijvoeglijke bepaling binnen het voorzetselvoorwerp.|De commissie',
 'Wat is het werkwoordelijk gezegde? <i>Het rapport had eerder openbaar moeten worden gemaakt.</i>|had moeten worden gemaakt|had§Dat is alleen de persoonsvorm.|openbaar moeten worden gemaakt|gemaakt',
 'Wat is het lijdend voorwerp? <i>Wat de minister precies bedoelde, begreep niemand.</i>|Wat de minister precies bedoelde|niemand§Dat is het onderwerp.|de minister|precies'
]);

// ---------------- Spellingregels ----------------
PO({id:'S5.regels',niv:5,dom:'S',sub:'regels',naam:'Meervoud: één of twee medeklinkers?',tag:'regel',
  uitleg:'Hoor je in het meervoud een korte klank (bom → bommen), dan verdubbel je de medeklinker, zodat de klank kort blijft. Hoor je een lange klank (boom → bomen), dan schrijf je in het meervoud maar één klinker, want de klank staat aan het eind van een klankgroep: bo-men.'},[
 'Eén bom, twee …|bommen|bomen§Bomen is het meervoud van boom (lange oo).|bomme|bommmen',
 'Eén boom, twee …|bomen|boomen§Aan het eind van een klankgroep schrijf je één o: bo-men.|bommen|boomer',
 'Eén pet, twee …|petten|peten§Met één t lees je een lange ee: pe-ten.|pets|pettten',
 'Eén peer, twee …|peren|peeren|perren§Met rr wordt de klank kort: per-ren.|peers',
 'Eén vis, twee …|vissen|visen|viss|vise',
 'Eén maan, twee …|manen|maanen|mannen§Mannen is het meervoud van man.|maans',
 'Eén kat, twee …|katten|katen|kats|kaaten',
 'Eén muur, twee …|muren|muuren|murren|muurs',
 'Eén bus, twee …|bussen|busen|busses|bussen’s',
 'Eén boot, twee …|boten|booten|botten§Botten is het meervoud van bot.|boots'
]);
PO({id:'S10.regels',niv:10,dom:'S',sub:'regels',naam:'Bastaardwoorden: -isch, -ief, -iek en c of k',tag:'regel',
  uitleg:'Bijvoeglijke naamwoorden op -isch krijgen een sch (logisch, praktisch); met een -e erachter wordt het -ische (logische). Woorden op -ief krijgen met -e een v (actief → actieve). De c die als k klinkt, blijft in veel bastaardwoorden (medicijn, concreet), maar vernederlandste woorden hebben een k (kritiek, praktijk).'},[
 'Welke spelling is goed: <i>een ___ redenering</i>?|logische|logiese|logisse|loogische',
 'Welke spelling is goed: <i>een ___ houding</i>?|actieve|actiefe|aktieve|active',
 'Welke spelling is goed: <i>Het plan is erg ___.</i>|praktisch|praktiesch|prakties|praktisc',
 'Welke spelling is goed: <i>Hij heeft veel ___ op het plan.</i>|kritiek|critiek|kritiec|krietiek',
 'Welke spelling is goed: <i>Wees iets ___ in je antwoord.</i>|concreter|konkreter|concreeter|concretter',
 'Welke spelling is goed: <i>een ___ ontwikkeling</i>|positieve|positiefe|posietieve|positive',
 'Welke spelling is goed: <i>De ___ rekenmachine</i>|elektrische|electrische|elektriese|elektrisse',
 'Welke spelling is goed: <i>een ___ beslissing</i>|definitieve|definitiefe|deffinitieve|definitive'
]);

// ---------------- Extra leesteksten ----------------
TEKST(2,{titel:'Het vogelhuisje',tekst:['Opa en Jesse maken een vogelhuisje. Eerst zagen ze de planken. Daarna timmeren ze alles vast. Jesse verft het huisje groen.','Ze zetten het huisje vast in de boom. Na een week komt er een mees. Hij brengt takjes en veertjes mee naar binnen.'],vragen:[
 ['hoofdzaak','Waar gaat dit verhaal vooral over?','Opa en Jesse maken een vogelhuisje en er komt een mees.','Jesse verft iets groen.§Dat is maar een klein stukje.','Opa zaagt planken.','Een mees eet zaadjes.'],
 ['verbanden','Wat doen ze ná het zagen?','Ze timmeren alles vast.','Ze verven het huisje.§Dat komt nog later.','Ze zetten het in de boom.','Ze kopen planken.'],
 ['verbanden','"Hij brengt takjes en veertjes mee naar binnen." Wie is hij?','de mees','opa§Kijk naar de zin ervoor.','Jesse','de boom'],
 ['letterlijk','Welke kleur krijgt het huisje?','groen','rood','blauw','geel'],
 ['afleiden','Waarom brengt de mees takjes mee?','Hij gaat een nest bouwen.','Hij wil spelen.','Hij heeft honger.','Hij is bang.']]});
TEKST(2,{titel:'Een dag op de boerderij',tekst:['De klas van juf Ans gaat naar de boerderij. Daar wonen koeien, varkens en kippen. De boer laat zien hoe hij de koeien melkt. Dat doet hij met een machine.','Daarna mogen de kinderen de kalfjes eten geven. De kalfjes zijn nog klein. Ze drinken melk uit een grote fles. Aan het eind krijgt iedereen een beker verse melk.'],vragen:[
 ['hoofdzaak','Wat is een goede titel voor het tweede stukje?','De kalfjes eten geven','De koeien melken§Dat staat in het eerste stukje.','De bus naar huis','Juf Ans'],
 ['hoofdzaak','Waar gaat de tekst over?','een uitje van de klas naar de boerderij','hoe je melk maakt§Dat is een klein stukje.','kippen','juf Ans'],
 ['verbanden','"Dat doet hij met een machine." Wat doet hij met een machine?','de koeien melken','de kippen voeren','de kalfjes eten geven','de klas ophalen'],
 ['verbanden','Wat gebeurt er aan het eind?','Iedereen krijgt een beker verse melk.','De kalfjes drinken uit een fles.','De boer melkt de koeien.','De kinderen gaan zwemmen.'],
 ['afleiden','Waarom drinken de kalfjes uit een fles?','Ze zijn nog te klein om zelf te eten.','Ze hebben dorst van het spelen.§Daar staat niets over in de tekst.','De boer heeft geen emmer.','Ze houden niet van gras.']]});
TEKST(2,{titel:'De verloren knuffel',tekst:['Noor heeft een knuffel. Het is een bruine beer. Hij heet Bram. Noor neemt Bram overal mee naartoe.','Op een dag gaan ze naar het park. Noor speelt op de schommel. Bram zit op het bankje. Als Noor naar huis gaat, is ze hem vergeten.','Thuis zoekt Noor overal. Ze begint te huilen. Dan gaat de bel. De buurvrouw staat voor de deur. Ze heeft Bram in haar hand!'],vragen:[
 ['hoofdzaak','Waar gaat dit verhaal vooral over?','Noor is haar knuffel kwijt en krijgt hem terug.','Noor speelt op de schommel.§Dat is maar een klein stukje.','De buurvrouw gaat naar het park.','Noor krijgt een nieuwe beer.'],
 ['letterlijk','Hoe heet de knuffel?','Bram','Noor','Beer','Bruin'],
 ['verbanden','"Ze heeft Bram in haar hand!" Wie is ze?','de buurvrouw','Noor§Kijk naar de zin ervoor.','de juf','mama'],
 ['verbanden','Wat gebeurt er nadat Noor begint te huilen?','De bel gaat.','Noor gaat naar het park.§Dat gebeurde eerder.','Noor speelt op de schommel.','Bram zit op het bankje.'],
 ['afleiden','Waarom huilt Noor?','Ze is Bram kwijt.','Ze is gevallen.§Daar staat niets over in de tekst.','Ze wil naar het park.','Ze is moe.'],
 ['afleiden','Waar heeft de buurvrouw Bram waarschijnlijk gevonden?','in het park, op het bankje','in de tuin van Noor','in de winkel','op school']]});
TEKST(2,{titel:'Een taart voor papa',tekst:['Papa is vandaag jarig. Lotte en Sem willen een taart voor hem bakken. Mama helpt mee.','Eerst doen ze meel, suiker en eieren in een kom. Sem roert alles goed door elkaar. Daarna doet mama het beslag in een vorm. De vorm gaat in de oven. Na een half uur is de taart klaar.','Lotte versiert de taart met aardbeien. Als papa thuiskomt, zingen ze een liedje. Papa lacht en geeft iedereen een dikke knuffel.'],vragen:[
 ['hoofdzaak','Waar gaat de tekst vooral over?','Lotte en Sem bakken een taart voor papa.','Sem roert in een kom.§Dat is maar een klein stukje.','Papa koopt aardbeien.','Mama is jarig.'],
 ['letterlijk','Waarmee versiert Lotte de taart?','met aardbeien','met kaarsjes','met slagroom','met chocolade'],
 ['verbanden','Wat doen ze eerst?','Ze doen meel, suiker en eieren in een kom.','Ze zetten de vorm in de oven.§Dat gebeurt daarna.','Ze zingen een liedje.','Lotte versiert de taart.'],
 ['verbanden','Hoe lang staat de taart in de oven?','een half uur','een uur','een dag','vijf minuten'],
 ['afleiden','Hoe voelt papa zich als hij thuiskomt?','blij','boos§Papa lacht.','verdrietig','bang']]});
TEKST(2,{titel:'De huisjesslak',tekst:['Een huisjesslak heeft een huisje op zijn rug. Als hij bang is, kruipt hij erin. Zo is hij veilig.','Een slak heeft geen poten. Hij glijdt op zijn buik over de grond. Daarbij maakt hij slijm. Daardoor gaat het glijden makkelijker.','Slakken houden van nat weer. Na een regenbui zie je er vaak veel. Als het warm en droog is, blijven ze in hun huisje.'],vragen:[
 ['hoofdzaak','Waar gaat deze tekst over?','hoe een huisjesslak leeft','hoe je een slak vangt','wat een slak eet§Daar staat niets over in de tekst.','waarom het regent'],
 ['letterlijk','Waar zit het huisje van een slak?','op zijn rug','op zijn buik','onder de grond','in een boom'],
 ['verbanden','"Zo is hij veilig." Hoe is hij veilig?','Hij kruipt in zijn huisje.','Hij maakt slijm.§Dat staat in het tweede stukje.','Hij glijdt snel weg.','Hij verstopt zich in het gras.'],
 ['verbanden','Waarom maakt een slak slijm?','Dan gaat het glijden makkelijker.','Dan is hij niet meer bang.','Dan gaat het regenen.','Dan groeit zijn huisje.'],
 ['afleiden','Wanneer zie je de meeste slakken buiten?','op een natte dag','op een warme, droge dag§Dan blijven ze in hun huisje.','als het hard vriest','midden op een zonnige middag']]});
TEKST(3,{titel:'Waarom hebben zebra’s strepen?',tekst:['Zebra’s lijken op paarden, maar ze hebben strepen. Al heel lang vragen wetenschappers zich af waarom.','Eerst dachten ze dat de strepen zebra’s helpen om zich te verstoppen voor leeuwen. Maar leeuwen zien zebra’s ook gewoon met strepen.','Nu weten we meer. Vliegen landen bijna nooit op zebra’s. De strepen maken de vliegen in de war. Zo worden zebra’s minder vaak gestoken. Dat is belangrijk, want vliegen kunnen ziektes overbrengen.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','De strepen beschermen zebra’s waarschijnlijk tegen vliegen.','Zebra’s lijken op paarden.§Dat is een detail.','Leeuwen eten zebra’s.','Wetenschappers weten niets.'],
 ['verbanden','Welk woord laat een tegenstelling zien in de tweede alinea?','Maar','Eerst','Al','gewoon'],
 ['verbanden','"Dat is belangrijk." Wat is belangrijk?','dat zebra’s minder vaak gestoken worden','dat leeuwen zebra’s zien','dat zebra’s paarden zijn','dat wetenschappers vragen stellen'],
 ['hoofdzaak','Hoe is de tekst opgebouwd?','vraag, oud idee, nieuw antwoord','probleem, oplossing, nog een probleem','verhaal met een begin en een eind','alleen een opsomming van dieren'],
 ['kritisch','Wat wil de schrijver met deze tekst?','uitleggen waarom zebra’s strepen hebben','de lezer overhalen een zebra te kopen','een spannend verhaal vertellen','vertellen hoe je vliegen vangt'],
 ['letterlijk','Waarom zijn vliegen gevaarlijk?','Ze kunnen ziektes overbrengen.','Ze eten gras.','Ze lokken leeuwen.','Ze maken veel lawaai.']]});
TEKST(3,{titel:'Een brief aan de burgemeester',tekst:['Beste burgemeester,','Wij zijn de kinderen van groep 5 van De Linde. Wij willen graag een speeltuin in onze wijk. Nu spelen we op straat. Dat is gevaarlijk, want er rijden veel auto’s.','Ook is er geen plek om te voetballen. Daarom vragen wij u: wilt u een speeltuin met een voetbalveldje bouwen?','Met vriendelijke groet, groep 5'],vragen:[
 ['kritisch','Wat is het doel van deze brief?','De burgemeester overhalen om een speeltuin te bouwen.','De burgemeester iets leren over auto’s.','Een grappig verhaal vertellen.','De burgemeester bedanken.'],
 ['verbanden','Welk woord geeft een reden?','want','Ook','Daarom§Daarom geeft een gevolg of conclusie.','Nu'],
 ['hoofdzaak','Wat is de belangrijkste zin van de brief?','Wilt u een speeltuin met een voetbalveldje bouwen?','Wij zijn de kinderen van groep 5.','Beste burgemeester,','Met vriendelijke groet.'],
 ['kritisch','Welke twee argumenten geven de kinderen?','Op straat spelen is gevaarlijk en er is geen plek om te voetballen.','Ze vinden de burgemeester aardig en ze zitten in groep 5.','Er zijn veel auto’s en de school heet De Linde.','Ze willen een speeltuin en een voetbalveldje.'],
 ['verbanden','"Dat is gevaarlijk." Wat is gevaarlijk?','op straat spelen','een speeltuin bouwen','voetballen','een brief schrijven']]});
TEKST(4,{titel:'Moeten huisdieren in de klas?',tekst:['In sommige klassen woont een huisdier, zoals een cavia of een vis. Is dat een goed idee?','Voorstanders zeggen dat kinderen ervan leren. Ze leren voor een dier zorgen en worden er rustig van. Ook vinden veel kinderen het gezellig.','Tegenstanders zeggen dat het niet goed is voor het dier. In het weekend en in de vakantie is er niemand. Ook is het in een klas vaak druk en lawaaierig. Sommige kinderen zijn bovendien allergisch.','Ik vind dat een vis in de klas wel kan, maar een cavia niet. Een vis heeft minder last van drukte.'],vragen:[
 ['kritisch','Wat is de mening van de schrijver?','Een vis in de klas kan wel, een cavia niet.','Huisdieren horen nooit in de klas.§Kijk naar de laatste alinea.','Alle huisdieren mogen in de klas.','Kinderen moeten zelf kiezen.'],
 ['kritisch','Welke zin is een feit?','Sommige kinderen zijn allergisch.','Het is gezellig met een dier in de klas.§Dat is een mening.','Een vis in de klas kan wel.','Een huisdier in de klas is een goed idee.'],
 ['kritisch','Welk argument gebruiken de tegenstanders?','In de vakantie is er niemand voor het dier.','Kinderen leren voor een dier zorgen.','Kinderen worden er rustig van.','Het is gezellig.'],
 ['hoofdzaak','Hoe is de tekst opgebouwd?','vraag, voorstanders, tegenstanders, mening','verhaal met een probleem en een oplossing','alleen argumenten voor','uitleg over cavia’s'],
 ['verbanden','Wat laat het woord "bovendien" zien?','Er komt nog een argument bij.','Er komt een tegenstelling.','Er komt een voorbeeld.','Er komt een conclusie.']]});
TEKST(5,{titel:'De opmars van de wolf',tekst:['Meer dan honderd jaar was de wolf verdwenen uit Nederland. Sinds 2015 is hij terug. Inmiddels leven er meerdere roedels, vooral op de Veluwe.','Natuurbeschermers zijn blij. De wolf jaagt op herten en wilde zwijnen en houdt zo de natuur in evenwicht. Bovendien laten wolven zieke en zwakke dieren niet lang leven, waardoor ziektes zich minder verspreiden.','Schapenhouders zijn minder enthousiast. Wolven doden ook schapen. De overheid betaalt de schade terug en geeft subsidie voor hogere hekken. Toch vinden veel boeren dat niet genoeg.','De komende jaren zal blijken of mens en wolf samen kunnen leven in een dichtbevolkt land als het onze.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte?','De terugkeer van de wolf heeft voor- en nadelen; het is de vraag of mens en wolf samen kunnen leven.','De wolf is terug op de Veluwe.§Dat is een feit uit de eerste alinea, niet de hoofdgedachte.','Wolven doden schapen.','De overheid geeft subsidie voor hekken.'],
 ['hoofdzaak','Welke functie heeft de laatste alinea?','een afsluitende vooruitblik','een nieuw argument','een voorbeeld','een tegenargument'],
 ['hoofdzaak','Welke kopjes passen bij alinea 2 en 3?','Voordelen voor de natuur – Problemen voor boeren','Geschiedenis – Toekomst','Herten – Zwijnen','Subsidie – Hekken'],
 ['verbanden','Wat drukt "Toch" in de derde alinea uit?','een tegenstelling met de vorige zin','een oorzaak','een opsomming','een tijd'],
 ['afleiden','Waarom noemt de schrijver Nederland "dichtbevolkt"?','Omdat er weinig ruimte is voor mens en wolf naast elkaar.','Omdat er veel wolven zijn.','Omdat de Veluwe groot is.','Omdat boeren veel schapen hebben.']]});
TEKST(10,{titel:'De mythe van de multitasker',tekst:['Wie tegelijk appt, muziek luistert en een samenvatting maakt, noemt zichzelf graag een multitasker. Neurowetenschappers zijn daar sceptisch over. Het brein kan, op een paar geautomatiseerde handelingen na, niet twee taken die aandacht vragen tegelijk uitvoeren. Wat we multitasken noemen, is in werkelijkheid razendsnel schakelen.','Dat schakelen heeft een prijs. Bij elke wissel moet het brein de ene taak "parkeren" en de andere opnieuw "laden". Onderzoek laat zien dat dit tot veertig procent productiviteitsverlies kan leiden. Opvallend is bovendien dat juist mensen die veel multitasken, slechter scoren op tests die meten hoe goed je afleiding kunt negeren.','Toch zou het te kort door de bocht zijn om alle gelijktijdigheid af te wijzen. Wie strijkt en ondertussen een podcast luistert, combineert een automatische handeling met een aandachtstaak, en dat gaat prima. Het probleem ontstaat pas wanneer twee taken om dezelfde mentale bronnen concurreren.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Echt multitasken bestaat nauwelijks; schakelen tussen aandachtstaken kost veel, al kunnen automatische handelingen goed samengaan met één aandachtstaak.','Multitasken is altijd slecht.§De derde alinea nuanceert dat.','Podcasts luisteren tijdens het strijken is gezond.','Neurowetenschappers zijn sceptisch over appen.'],
 ['verbanden','Welke functie heeft de derde alinea ten opzichte van de tweede?','nuancering','oorzaak','voorbeeld','opsomming'],
 ['kritisch','Welke uitspraak is een conclusie van de schrijver en geen onderzoeksresultaat?','Het probleem ontstaat pas wanneer twee taken om dezelfde mentale bronnen concurreren.','Schakelen kan tot veertig procent productiviteitsverlies leiden.','Mensen die veel multitasken, scoren slechter op afleidingstests.','Het brein kan niet twee aandachtstaken tegelijk uitvoeren.'],
 ['afleiden','Waarom zet de schrijver "parkeren" en "laden" tussen aanhalingstekens?','Het zijn beeldspraak uit de computerwereld, niet letterlijk bedoeld.','Het zijn citaten van wetenschappers.','Het zijn vaktermen uit de neurologie.','De schrijver is het er niet mee eens.'],
 ['verbanden','Waar verwijst "Dat schakelen" naar?','het razendsnel wisselen tussen taken','het luisteren naar muziek','het maken van een samenvatting','de scepsis van wetenschappers']]});
TEKST(11,{titel:'Moet de stad de auto uitbannen?',tekst:['Steeds meer Europese steden weren de auto uit het centrum. Gent, Oslo en Utrecht gingen voor. De resultaten worden vaak als succes gepresenteerd: schonere lucht, minder ongelukken en meer ruimte voor groen en terrassen.','Critici wijzen erop dat de lasten ongelijk verdeeld zijn. Wie in het centrum woont en werkt, profiteert. Wie aan de rand van de stad woont, slecht ter been is of een beroep heeft waarvoor gereedschap nodig is, ondervindt vooral nadelen. Ondernemers vrezen bovendien dat klanten uitwijken naar winkelcentra buiten de stad, al wijzen de eerste cijfers daar niet op.','De vraag is daarom niet óf de stad autoluw moet worden, maar hoe. Een autoluw centrum zonder goed openbaar vervoer, betaalbare deelauto’s en uitzonderingen voor wie echt afhankelijk is van de auto, verschuift de problemen naar de groepen die al het minst te kiezen hebben.'],vragen:[
 ['kritisch','Wat is het standpunt van de schrijver?','Een autoluwe stad kan, mits er goede voorzieningen en uitzonderingen zijn.','De auto moet helemaal uit de stad.§De schrijver stelt voorwaarden.','Autoluwe steden zijn mislukt.','Ondernemers hebben gelijk.'],
 ['kritisch','Hoe gaat de schrijver om met de vrees van ondernemers?','Hij noemt die, maar zwakt haar af met de eerste cijfers.','Hij neemt die volledig over.','Hij noemt haar onzin.','Hij gaat er niet op in.'],
 ['hoofdzaak','Hoe is de tekst opgebouwd?','ontwikkeling en voordelen, kritiek, eigen conclusie','probleem, oorzaken, gevolgen','stelling, drie argumenten, slot','chronologische beschrijving'],
 ['verbanden','Welk verband geeft "daarom" aan het begin van de derde alinea?','conclusie uit het voorgaande','tegenstelling','opsomming','tijd'],
 ['afleiden','Wie bedoelt de schrijver met "de groepen die al het minst te kiezen hebben"?','mensen aan de rand van de stad, minder mobiele mensen en vakmensen die gereedschap vervoeren','inwoners van het centrum','toeristen','ondernemers in het centrum']]});
TEKST(12,{titel:'Over de waarde van twijfel',tekst:['In het publieke debat lijkt twijfel een zwakte. Politici die toegeven het niet zeker te weten, worden afgerekend op "draaien"; deskundigen die onzekerheidsmarges noemen, worden weggezet als vaag. Zekerheid verkoopt.','Toch is twijfel de motor van de wetenschap. Een hypothese is pas waardevol als zij kan worden weerlegd, en de geschiedenis van de kennis is grotendeels een geschiedenis van gecorrigeerde vergissingen. Wie nooit twijfelt, leert niets bij.','Dat betekent niet dat alle twijfel gelijkwaardig is. Er is een wezenlijk verschil tussen twijfel die zich laat leiden door argumenten en bewijs, en twijfel die als strategie wordt ingezet om onwelgevallige conclusies te ondermijnen, zoals de tabaksindustrie decennialang deed. De eerste vorm verrijkt het debat; de tweede vergiftigt het.','Een volwassen samenleving zou daarom niet de twijfel moeten wantrouwen, maar het vermogen moeten koesteren om de ene vorm van de andere te onderscheiden.'],vragen:[
 ['hoofdzaak','Wat is de centrale stelling van de tekst?','De samenleving moet leren oprechte twijfel te onderscheiden van strategische twijfel, in plaats van twijfel als zodanig te wantrouwen.','Twijfel is altijd goed.§De derde alinea maakt een onderscheid.','Politici moeten zekerder overkomen.','De tabaksindustrie heeft de wetenschap vergiftigd.'],
 ['kritisch','Welke functie heeft het voorbeeld van de tabaksindustrie?','Het illustreert twijfel die als strategie wordt gebruikt.','Het bewijst dat roken ongezond is.','Het weerlegt de stelling van de schrijver.','Het laat zien dat wetenschap altijd gelijk heeft.'],
 ['verbanden','Welk verband heeft de derde alinea met de tweede?','nuancering/beperking','oorzaak','gevolg','opsomming'],
 ['afleiden','Wat bedoelt de schrijver met "Zekerheid verkoopt"?','Wie stellig spreekt, krijgt meer steun en aandacht.','Zekere producten worden beter verkocht.','Verzekeringen zijn populair.','Deskundigen verdienen meer.'],
 ['kritisch','Welk stijlmiddel gebruikt de schrijver in "De eerste vorm verrijkt het debat; de tweede vergiftigt het"?','een antithese (tegenstelling) met beeldspraak','een retorische vraag','een opsomming','een understatement']]});

// ---------------- Laatste gaten uit de dekkingscontrole ----------------
P(Z_('Z4.zinsbouw',4,'zinsbouw','Een vraagzin, een gebiedende zin of een mededeling?','Een mededelende zin vertelt iets en eindigt met een punt. Een vraagzin begint vaak met de persoonsvorm of een vraagwoord (wie, wat, waar) en eindigt met een vraagteken. Een gebiedende zin geeft een opdracht en begint met het werkwoord: "Pak je jas."',{tag:'zinsbouw'}),[
 'Wat voor zin is dit? <i>Doe de deur dicht.</i>|gebiedende zin|vraagzin|mededelende zin|uitroep',
 'Wat voor zin is dit? <i>Ga je mee naar het park?</i>|vraagzin|gebiedende zin§Een vraagteken en de persoonsvorm vooraan: een vraag.|mededelende zin|uitroep',
 'Wat voor zin is dit? <i>Mijn broer speelt gitaar.</i>|mededelende zin|vraagzin|gebiedende zin|uitroep',
 'Maak er een vraagzin van: <i>Jij hebt je huiswerk gemaakt.</i>|Heb jij je huiswerk gemaakt?|Jij hebt je huiswerk gemaakt?§In een echte vraagzin komt de persoonsvorm vooraan.|Maak je huiswerk!|Hebt jij je huiswerk gemaakt?§Bij jij achter de persoonsvorm valt de t weg: heb jij.',
 'Maak er een gebiedende zin van: <i>Jij ruimt je kamer op.</i>|Ruim je kamer op.|Ruimt je kamer op.§Bij een gebiedende zin gebruik je de stam: ruim.|Ruim jij je kamer op?|Jij ruimt je kamer op!',
 'Welke zin is een vraagzin?|Waar woont jouw oma?|Mijn oma woont in Gouda.|Bel je oma.|Wat een mooie tuin heeft oma!§Dit is een uitroep.',
 'Welke zin is een gebiedende zin?|Lees de tekst twee keer.|Lees jij de tekst twee keer?|Ik lees de tekst twee keer.|Wie leest de tekst?',
 'Hoe begint een gebiedende zin meestal?|met het werkwoord|met het onderwerp|met een vraagwoord|met een lidwoord'
]);
P(Z_('Z6.zinsbouw',6,'zinsbouw','Zinnen combineren en variëren','Een tekst leest prettiger als niet elke zin hetzelfde begint. Je kunt zinnen combineren met een voegwoord (en, maar, omdat, toen) of een zin met iets anders beginnen dan het onderwerp (tijd, plaats). Let op: de persoonsvorm blijft dan op de tweede plaats.',{tag:'stijl'}),[
 'Welke combinatie is het best? <i>Ik ging naar huis. Ik had hoofdpijn.</i>|Ik ging naar huis, omdat ik hoofdpijn had.|Ik ging naar huis, omdat ik had hoofdpijn.§Na omdat komt de persoonsvorm achteraan.|Ik ging naar huis, maar ik had hoofdpijn.§Maar geeft een tegenstelling.|Ik had hoofdpijn, dus ging naar huis.',
 'Welke combinatie is het best? <i>De wekker ging. Ik stond meteen op.</i>|Toen de wekker ging, stond ik meteen op.|Toen de wekker ging, ik stond meteen op.|De wekker ging, want ik stond meteen op.§Want geeft een reden; hier is het een tijdsvolgorde.|De wekker ging, hoewel ik meteen opstond.',
 'Hoe maak je deze tekst gevarieerder? <i>Ik ging naar de stad. Ik kocht een broek. Ik dronk een milkshake.</i>|Ik ging naar de stad. Daar kocht ik een broek en daarna dronk ik een milkshake.|Ik ging naar de stad. Ik kocht een broek. Ik dronk ook een milkshake.|Ik, ik ging naar de stad, kocht broek, milkshake.|Naar de stad ik ging en kocht een broek.',
 'Welke zin begint met een tijdsbepaling en heeft de goede volgorde?|Na de wedstrijd dronken we samen thee.|Na de wedstrijd we dronken samen thee.|Na de wedstrijd samen thee we dronken.|We na de wedstrijd dronken samen thee.',
 'Welk woord past het best? <i>Het was koud. ___ gingen we naar het strand.</i>|Toch|Daarom§Er is geen gevolg, maar een tegenstelling.|Omdat§Na omdat volgt een bijzin; hier staat de persoonsvorm direct na het eerste woord.|Want',
 'Welke combinatie is het best? <i>Ze oefende elke dag. Ze won de wedstrijd.</i>|Doordat ze elke dag oefende, won ze de wedstrijd.|Ze oefende elke dag, maar ze won de wedstrijd.§Er is geen tegenstelling.|Hoewel ze elke dag oefende, won ze de wedstrijd.|Ze oefende elke dag, of ze won de wedstrijd.',
 'Wat is het probleem in deze tekst? <i>De hond rende weg. De hond sprong over het hek. De hond ging naar het bos.</i>|Elke zin begint hetzelfde; gebruik ook "hij" of combineer zinnen.|Er staan spelfouten in.|De zinnen zijn te lang.|Er staat geen persoonsvorm in.',
 'Welke zin is goed gecombineerd?|Ik bleef binnen, want het onweerde.|Ik bleef binnen, want onweerde het.|Ik bleef binnen, omdat onweerde het.|Ik bleef binnen, omdat het onweerde het.'
]);
P(Z_('Z11.woordsoorten',11,'woordsoorten','Woordsoorten in taalbeschouwing: naamwoorden en werkwoordsvormen','Een woord kan van woordsoort wisselen: "het lezen" (zelfstandig gebruikt werkwoord), "de lachende man" (bijvoeglijk gebruikt tegenwoordig deelwoord), "de gestolen fiets" (bijvoeglijk gebruikt voltooid deelwoord), "zij zingt mooi" (mooi als bijwoord). Kijk naar de functie in de zin.',{tag:'woordsoort'}),[
 'Welke woordsoort is <b>lezen</b>? <i>Het lezen van romans ontspant mij.</i>|zelfstandig gebruikt werkwoord|werkwoord (persoonsvorm)|bijvoeglijk naamwoord|bijwoord',
 'Welke woordsoort is <b>lachende</b>? <i>De lachende toeschouwers klapten.</i>|tegenwoordig deelwoord, bijvoeglijk gebruikt|persoonsvorm|zelfstandig naamwoord|bijwoord',
 'Welke woordsoort is <b>mooi</b>? <i>Zij zingt mooi.</i>|bijwoord|bijvoeglijk naamwoord§Het zegt iets over zingen, niet over een zelfstandig naamwoord.|werkwoord|lidwoord',
 'Welke woordsoort is <b>gestolen</b>? <i>De gestolen fiets is teruggevonden.</i>|voltooid deelwoord, bijvoeglijk gebruikt|persoonsvorm|bijwoord|zelfstandig naamwoord',
 'Welke woordsoort is <b>armen</b>? <i>De armen kregen voedsel.</i>|zelfstandig gebruikt bijvoeglijk naamwoord|bijvoeglijk naamwoord§Er volgt geen zelfstandig naamwoord; "armen" is zelf het onderwerp.|werkwoord|bijwoord',
 'Welke woordsoort is <b>zeer</b>? <i>Het was een zeer spannende film.</i>|bijwoord|bijvoeglijk naamwoord|voorzetsel|telwoord',
 'Welke woordsoort is <b>derde</b>? <i>Zij eindigde als derde.</i>|rangtelwoord|hoofdtelwoord|bijvoeglijk naamwoord|bijwoord',
 'Welke woordsoort is <b>ondanks</b>? <i>Ondanks de regen ging de wedstrijd door.</i>|voorzetsel|voegwoord§Er volgt geen zin, maar een woordgroep.|bijwoord|werkwoord'
]);
P(Z_('Z12.woordsoorten',12,'woordsoorten','Taalbeschouwing: modaliteit en woordkeus','Met modale woorden (misschien, waarschijnlijk, zeker, kunnen, moeten, zullen, blijken, schijnen) geeft een schrijver aan hoe zeker iets is of hoe verplichtend. Nominalisaties (de besluitvorming) en lijdende vormen maken een tekst abstracter en verbergen de handelende persoon. Herken deze middelen om een tekst kritisch te lezen.',{tag:'stijl'}),[
 'Welke formulering drukt de minste zekerheid uit?|Het zou kunnen dat de prijzen stijgen.|De prijzen stijgen.|De prijzen zullen stijgen.|Het staat vast dat de prijzen stijgen.',
 'Wat is de functie van "blijkt" in: <i>Het plan blijkt te duur.</i>?|Het geeft aan dat de conclusie op waarneming of onderzoek berust.|Het maakt de zin onzekerder dan "is".§"Blijkt" baseert zich juist op een vaststelling.|Het is een hulpwerkwoord van tijd.|Het verbergt het onderwerp.',
 'Wat is een nominalisatie?|een werkwoord of bijvoeglijk naamwoord dat als zelfstandig naamwoord wordt gebruikt (beslissen → de besluitvorming)|een zin zonder onderwerp|een lijdende vorm|een samengesteld woord',
 'Wat is het effect van deze zin? <i>Er wordt besloten tot sluiting van de afdeling.</i>|De verantwoordelijke blijft onzichtbaar en de tekst wordt afstandelijk.|De tekst wordt persoonlijker.|De zin wordt actiever.|De lezer weet precies wie besluit.',
 'Welke herschrijving is het meest direct?|Het bestuur sluit de afdeling.|Tot sluiting van de afdeling wordt overgegaan.|De sluiting van de afdeling is besloten.|Er is sprake van sluiting van de afdeling.',
 'Welk woord heeft hier een deontische (verplichtende) betekenis? <i>Leerlingen moeten hun telefoon inleveren.</i>|moeten|leerlingen|hun|inleveren',
 'Welk woord heeft hier een epistemische (zekerheids)betekenis? <i>Hij moet de trein gemist hebben.</i>|moet|hij|trein|gemist',
 'Welke formulering is ‘hedging’ (voorzichtig formuleren)?|De resultaten suggereren een verband.|De resultaten bewijzen een verband.|Er is zonder twijfel een verband.|Iedereen ziet het verband.'
]);
PO({id:'S7.leenwoorden',niv:7,dom:'S',sub:'leenwoorden',naam:'Woorden met c, k, s, ch, sj en x',tag:'leenwoord',
  uitleg:'Veel leenwoorden behouden hun oorspronkelijke spelling: centrum, cadeau (c), chauffeur, chef (ch als sj), extra (x), quiz (qu). Twijfel je, denk dan aan verwante woorden: centrum – centraal – concentreren.'},[
 'Welke spelling is goed?|chauffeur|sjauffeur|chauffuer|chaufeur',
 'Welke spelling is goed?|cadeau|kado|cadou|kadeau',
 'Welke spelling is goed?|centrum|sentrum|centrom|zentrum',
 'Welke spelling is goed?|machine|masjine|machiene|masjiene',
 'Welke spelling is goed?|excuus|exkuus|ekscuus|excuses§Excuses is het meervoud.',
 'Welke spelling is goed?|quiz|kwiz|quis|kwis',
 'Welke spelling is goed?|recept|resept|reccept|recepd',
 'Welke spelling is goed?|douche|doesje|douch|douce',
 'Welke spelling is goed?|bureau|buro|burau|bureaux',
 'Welke spelling is goed?|camping|kamping|campink|camppin'
]);
PO({id:'S8.leenwoorden',niv:8,dom:'S',sub:'leenwoorden',naam:'Engelse leenwoorden en hun meervoud',tag:'leenwoord',
  uitleg:'Engelse leenwoorden schrijf je meestal zoals in het Engels: computer, meeting, deadline. Het meervoud krijgt meestal -s (computers, meetings). Woorden op -y krijgen -’s (baby’s, hobby’s). Samenstellingen schrijf je aaneen: computerscherm, smartphonegebruik.'},[
 'Welk meervoud is goed?|baby’s|babies§In het Nederlands schrijf je baby’s.|babys|babyes',
 'Welk meervoud is goed?|hobby’s|hobbies|hobbys|hobbyes',
 'Welke spelling is goed?|smartphonegebruik|smartphone gebruik§Samenstellingen schrijf je aaneen.|smartphone-gebruik|smart phonegebruik',
 'Welk meervoud is goed?|deadlines|deadline’s|deadlinen|deadlins',
 'Welke spelling is goed?|ge-e-maild|geëmaild§In het Groene Boekje staat ge-e-maild, met koppeltekens.|geemaild|gee-maild',
 'Welke spelling is goed?|computerscherm|computer scherm|computer-scherm|komputerscherm',
 'Welk meervoud is goed?|party’s|parties|partys|partyen',
 'Welke spelling is goed?|online|on line|on-line|onlijn'
]);
PO({id:'S11.regels',niv:11,dom:'S',sub:'regels',naam:'Lastige spellingregels: trema, koppelteken en aaneenschrijven',tag:'regel',
  uitleg:'Trema bij klinkerbotsing die anders verkeerd gelezen wordt (geïnteresseerd, ideeën); koppelteken als klinkers botsen in een samenstelling (zee-egel, auto-ongeluk). Samenstellingen schrijf je aaneen (hogeschoolstudent), ook met een Engels deel (internetaankoop).'},[
 'Welke spelling is goed?|zee-egel|zeeëgel§In samenstellingen gebruik je een koppelteken, geen trema.|zeeegel|zee egel',
 'Welke spelling is goed?|geïnteresseerd|geinteresseerd|ge-interesseerd|geïnteresserd',
 'Welke spelling is goed?|auto-ongeluk|autoongeluk|autoöngeluk|auto ongeluk',
 'Welke spelling is goed?|ideeën|ideeen|idee-en|ideën',
 'Welke spelling is goed?|internetaankoop|internet aankoop|internet-aankoop|internetaan koop',
 'Welke spelling is goed?|na-apen|naäpen|naapen|na apen',
 'Welke spelling is goed?|coöperatie|cooperatie|co-operatie|coöpperatie',
 'Welke spelling is goed?|tweeënhalf|twee en half|twee-en-half|tweeenhalf'
]);
PO({id:'S12.regels',niv:12,dom:'S',sub:'regels',naam:'Spelling van bastaardwoorden en woorden uit het Latijn',tag:'regel',
  uitleg:'Bij woorden uit het Latijn en Grieks blijft de oorspronkelijke spelling vaak behouden: psychologie (ps), theorie (th), synthese (y), chaos (ch als k). Soms is een woord wel vernederlandst: rhythme werd ritme. Let op dubbele medeklinkers: accommodatie, commissie, millennium. Kijk bij twijfel naar verwante woorden of naar het Engels/Frans.'},[
 'Welke spelling is goed?|accommodatie|accomodatie|acommodatie|akkommodatie',
 'Welke spelling is goed?|millennium|millenium|milennium|millenniun',
 'Welke spelling is goed?|commissie|comissie|kommissie|commisie',
 'Welke spelling is goed?|psychologie|psygologie|psychlogie|sychologie',
 'Welke spelling is goed?|synthese|sinthese|synthesse|syntese',
 'Welke spelling is goed?|ritme|rhythme|ritm|rytme',
 'Welke spelling is goed?|hypothese|hypothesse|hipothese|hypotese',
 'Welke spelling is goed?|parallel|paralel|parrallel|parralel'
]);
