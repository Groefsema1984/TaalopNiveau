// ===== Ronde 9: meer luisterfragmenten (4 extra per niveau) =====
// Doel: elk luister-leerdoel minstens 12 verschillende vragen, zodat een kind niet steeds hetzelfde fragment hoort.
// Opbouw per fragment: titel, soort, tekst (wordt voorgelezen, staat niet in beeld) en 4 vragen in parseMC-vorm
// (vraag|goed|fout§waarom|fout|fout). Het goede antwoord is bewust niet steeds het langste.
function LUISTER_ERBIJ(niv,fragmenten){
  const ld=LD[`L${niv}.luisteren`]; if(!ld||!ld.frag) throw new Error('Geen luister-leerdoel op niveau '+niv);
  fragmenten.forEach(f=>{ ld.frag.push(f); f.vragen.forEach(q=>ld.pool.push({f,q:parseMC(q)})) });
}

LUISTER_ERBIJ(1,[
 {titel:'De rode bal',soort:'verhaal',tekst:'Sam heeft een rode bal. Hij schopt de bal heel hard. De bal rolt de sloot in. Sam is boos. Dan komt een eend. De eend duwt de bal naar de kant. Sam lacht.',vragen:[
  'Welke kleur heeft de bal?|rood|blauw|geel|groen',
  'Waar rolt de bal in?|de sloot|de tuin|de kast|de schuur§De bal rolt in het water.',
  'Wie helpt Sam?|een eend|een hond|zijn mama|een vis',
  'Hoe voelt Sam zich aan het eind?|blij|boos§Eerst is Sam boos, maar aan het eind lacht hij.|bang|moe']},
 {titel:'Taart bakken',soort:'verhaal',tekst:'Lot bakt een taart met papa. Eerst doen ze meel in een kom. Dan doen ze er eieren en suiker bij. Lot mag roeren. De taart gaat in de oven. Na een uur is hij klaar. Hij ruikt heel lekker.',vragen:[
  'Met wie bakt Lot een taart?|met papa|met mama|met oma|met haar zus',
  'Wat doen ze eerst in de kom?|meel|eieren§Die komen er pas daarna bij.|suiker|melk',
  'Wat mag Lot doen?|roeren|de oven aanzetten|de eieren breken|de taart snijden',
  'Hoe lang is de taart in de oven?|een uur|tien minuten|een dag|twee uur']},
 {titel:'Het nieuwe huisje',soort:'verhaal',tekst:'Ruben krijgt een konijn. Het konijn heet Snuf. Snuf woont in een hok in de tuin. Ruben geeft Snuf elke dag een wortel. En vers water. Snuf vindt het fijn om te springen.',vragen:[
  'Hoe heet het konijn?|Snuf|Ruben§Zo heet de jongen.|Pluis|Bonnie',
  'Waar woont Snuf?|in een hok in de tuin|in de keuken|in een mand|in de schuur',
  'Wat krijgt Snuf elke dag?|een wortel|een appel|een koekje|brood',
  'Wat vindt Snuf fijn?|springen|slapen|zwemmen|rennen']},
 {titel:'Naar het strand',soort:'verhaal',tekst:'Het is warm. Noor gaat met haar broer naar het strand. Ze bouwen een kasteel van zand. Dan komt er een golf. Het kasteel is weg! Ze bouwen gauw een nieuw kasteel, nu verder van het water.',vragen:[
  'Hoe is het weer?|warm|koud|nat|het sneeuwt',
  'Met wie gaat Noor naar het strand?|met haar broer|met haar zus|met haar vader|met een vriendin',
  'Waardoor is het kasteel weg?|door een golf|door een hond|door de wind§De zee maakt het kasteel kapot.|door een kind',
  'Waar bouwen ze het nieuwe kasteel?|verder van het water|dichter bij het water|op een rots|in de duinen']}
]);

LUISTER_ERBIJ(2,[
 {titel:'De verloren want',soort:'verhaal',tekst:'Het sneeuwt. Jesse speelt buiten met zijn zus Fien. Ze maken een sneeuwpop. Als ze naar binnen gaan, mist Jesse een want. Fien zoekt mee. Ze vinden de want op het hoofd van de sneeuwpop. Fien had hem daar als muts neergelegd!',vragen:[
  'Wat maken Jesse en Fien?|een sneeuwpop|een iglo|een glijbaan|een sneeuwbal',
  'Wat mist Jesse?|een want|een muts§Fien legde de want als muts op de sneeuwpop. Jesse mist dus een want.|een sjaal|een laars',
  'Waar ligt de want?|op het hoofd van de sneeuwpop|in de gang|onder de sneeuw|in de jaszak',
  'Wie had de want daar neergelegd?|Fien|Jesse|mama|de buurjongen']},
 {titel:'Hoe groeit een zonnebloem?',soort:'uitleg',tekst:'Een zonnebloem begint als een klein zaadje. Je stopt het zaadje in de aarde. Je geeft het water. Na een week zie je een klein groen sprietje. De plant groeit elke dag een stukje. Na een paar maanden is de zonnebloem soms wel twee meter hoog. De bloem draait mee met de zon.',vragen:[
  'Waar begint een zonnebloem mee?|een zaadje|een bol|een blad|een stekje',
  'Wanneer zie je het eerste sprietje?|na een week|na een dag|na een maand|na een jaar',
  'Hoe hoog kan een zonnebloem worden?|twee meter|tien centimeter|een halve meter|tien meter',
  'Wat doet de bloem met de zon?|Hij draait mee.|Hij gaat dicht.§Dat staat niet in het stukje.|Hij wordt geel.|Hij valt om.']},
 {titel:'Mededeling: gymles',soort:'mededeling',tekst:'Jongens en meisjes, even luisteren. Morgen hebben we geen gym in de zaal. We gaan naar buiten, naar het grasveld. Neem stevige schoenen mee, geen slippers. Als het regent, gaan we toch naar de zaal. Dan heb je je gymschoenen nodig.',vragen:[
  'Waar is de gymles morgen?|op het grasveld|in de zaal§Alleen als het regent.|in het zwembad|op het schoolplein',
  'Welke schoenen neem je mee?|stevige schoenen|slippers|laarzen|sandalen',
  'Wat gebeurt er als het regent?|Ze gaan naar de zaal.|De gymles gaat niet door.|Ze gymmen in de klas.|Ze gaan naar huis.',
  'Wat heb je nodig in de zaal?|gymschoenen|een regenjas|een bal|een handdoek']},
 {titel:'De kat van de buren',soort:'verhaal',tekst:'Elke ochtend zit de kat van de buren op onze schutting. Hij heet Tijger, want hij heeft strepen. Tijger kijkt naar de vogels in onze tuin. Maar hij vangt ze nooit. Hij is veel te lui. Na een tijdje gaat hij in de zon liggen slapen.',vragen:[
  'Waar zit Tijger elke ochtend?|op de schutting|op het dak|in de boom|voor de deur',
  'Waarom heet de kat Tijger?|Hij heeft strepen.|Hij is heel groot.|Hij is heel wild.|Hij brult hard.',
  'Waarom vangt Tijger geen vogels?|Hij is te lui.|Hij is te klein.|Hij is bang voor vogels.|De vogels zijn te snel.§Dat zegt het verhaal niet.',
  'Wat doet Tijger daarna?|in de zon slapen|naar huis gaan|eten|met de hond spelen']}
]);

LUISTER_ERBIJ(3,[
 {titel:'Mededeling: de bibliotheek',soort:'mededeling',tekst:'Goedemorgen allemaal. Vanaf volgende week mag elke groep op dinsdag naar de schoolbibliotheek. Je mag dan twee boeken lenen. Na drie weken breng je ze terug. Is een boek kapot? Zeg het dan tegen de juf. Je hoeft het niet zelf te betalen.',vragen:[
  'Op welke dag mag je naar de bibliotheek?|dinsdag|maandag|woensdag|vrijdag',
  'Hoeveel boeken mag je lenen?|twee|één|drie§Na drie weken breng je ze terug.|vier',
  'Wat doe je als een boek kapot is?|het tegen de juf zeggen|het zelf betalen|het weggooien|het zelf maken',
  'Wanneer breng je de boeken terug?|na drie weken|na een week|na twee dagen|aan het eind van het jaar']},
 {titel:'Waarom slapen egels in de winter?',soort:'uitleg',tekst:'In de winter is er weinig eten voor een egel. Er zijn bijna geen slakken en kevers. Daarom gaat de egel slapen. Dat heet een winterslaap. In de herfst eet de egel heel veel, zodat hij dik wordt. Van dat vet leeft hij tijdens de winter. In de lente wordt hij weer wakker.',vragen:[
  'Waarom gaat een egel in winterslaap?|Er is weinig eten.|Het is te donker.|Hij is moe van de zomer.|Hij is bang voor sneeuw.',
  'Wat doet een egel in de herfst?|veel eten|een hol graven§Dat zegt het stukje niet.|al gaan slapen|op reis gaan',
  'Waar leeft de egel van tijdens de winter?|van zijn vet|van slakken|van bessen|van water',
  'Wanneer wordt de egel weer wakker?|in de lente|in de zomer|in de herfst|met kerst']},
 {titel:'De verjaardag van opa Kees',soort:'verhaal',tekst:'Opa Kees wordt tachtig. Iedereen komt naar zijn huis. Mijn neefje Daan heeft een tekening gemaakt. Ik heb een gedicht geschreven. Als ik het voorlees, moet opa een beetje huilen. Hij zegt: "Dat is het mooiste cadeau." Daarna eten we taart in de tuin.',vragen:[
  'Hoe oud wordt opa Kees?|tachtig|zeventig|negentig|zestig',
  'Wat heeft de verteller gemaakt?|een gedicht|een tekening§Die heeft Daan gemaakt.|een taart|een kaart',
  'Waarom moet opa een beetje huilen?|Hij vindt het gedicht mooi.|Hij is verdrietig.|Hij is gevallen.|Hij krijgt geen taart.',
  'Waar eten ze de taart?|in de tuin|in de keuken|in de kamer|bij Daan']},
 {titel:'Instructie: een bootje vouwen',soort:'instructie',tekst:'Zo vouw je een bootje. Pak een vel papier. Vouw het eerst dubbel. Vouw dan de twee bovenhoeken naar het midden. Nu heb je een dakje. Vouw de randen onderaan omhoog. Trek het papier voorzichtig open en druk het plat. Klaar is je bootje!',vragen:[
  'Wat doe je eerst?|het papier dubbel vouwen|de hoeken naar het midden vouwen|het papier openmaken|de randen omhoog vouwen',
  'Welke hoeken vouw je naar het midden?|de twee bovenhoeken|alle vier de hoeken|de onderste hoeken|één hoek',
  'Wat heb je na het vouwen van de hoeken?|een dakje|een bootje§Dat komt pas aan het eind.|een vliegtuig|een hoed',
  'Wat voor tekst is dit?|een instructie|een verhaal|een mededeling|een gedicht']}
]);

LUISTER_ERBIJ(4,[
 {titel:'Interview met een brandweervrouw',soort:'interview',tekst:'Kind: Wat doet u als er een melding komt? Brandweervrouw: Dan gaat er een pieper af. Binnen een minuut zitten we in de wagen. Kind: Bent u nooit bang? Brandweervrouw: Soms wel. Maar we oefenen elke week. Daardoor weet ik precies wat ik moet doen. Kind: Wat vindt u het leukst? Brandweervrouw: Mensen helpen. En heel eerlijk: ook hard rijden met de sirene aan.',vragen:[
  'Hoe weet de brandweervrouw dat er een melding is?|Er gaat een pieper af.|De telefoon gaat.|Er klinkt een sirene.§De sirene gaat aan als ze rijden.|Iemand komt het zeggen.',
  'Hoe snel zitten ze in de wagen?|binnen een minuut|binnen tien minuten|binnen een uur|binnen vijf seconden',
  'Waarom weet ze precies wat ze moet doen?|Ze oefenen elke week.|Ze is nooit bang.|Ze werkt er al lang.|Ze heeft een boek.',
  'Wat vindt ze het leukst?|mensen helpen|oefenen|in de kazerne zijn|branden blussen']},
 {titel:'Hoe maakt een bij honing?',soort:'uitleg',tekst:'Een bij vliegt van bloem naar bloem. Met haar lange tong zuigt ze nectar op. Dat is een zoet sap. Ze bewaart de nectar in een soort tweede maag. In de bijenkast geeft ze de nectar door aan andere bijen. Die maken er met hun vleugels wind over. Zo verdampt het water. Wat overblijft, is dikke honing.',vragen:[
  'Wat zuigt een bij op uit een bloem?|nectar|honing§Honing wordt pas later gemaakt.|stuifmeel|water',
  'Waar bewaart de bij de nectar?|in een soort tweede maag|in haar poten|in haar vleugels|in een bloem',
  'Waarom maken de bijen wind met hun vleugels?|Zo verdampt het water.|Zo blijft het koel.|Zo jagen ze vijanden weg.|Zo kunnen ze praten.',
  'Wat is de volgorde?|nectar zuigen, doorgeven, water laten verdampen|water laten verdampen, nectar zuigen, doorgeven|doorgeven, nectar zuigen, water laten verdampen|nectar zuigen, water laten verdampen, doorgeven']},
 {titel:'Mededeling: het schoolreisje',soort:'mededeling',tekst:'Beste kinderen, het schoolreisje gaat dit jaar naar een pretpark. We gaan op donderdag twaalf juni. De bus vertrekt om acht uur precies. Wie te laat is, kan niet mee. Neem zelf eten mee, maar drinken krijg je van school. We zijn rond vijf uur terug. Je ouders kunnen je dan ophalen bij het hek.',vragen:[
  'Waar gaat het schoolreisje naartoe?|naar een pretpark|naar de dierentuin|naar het strand|naar een museum',
  'Op welke dag gaan ze?|donderdag twaalf juni|dinsdag twaalf juni|donderdag twintig juni|vrijdag twaalf juli',
  'Wat krijg je van school?|drinken|eten§Eten moet je zelf meenemen.|een cadeautje|een pet',
  'Wat gebeurt er als je te laat bent?|Je kunt niet mee.|De bus wacht op je.|Je gaat met je ouders.|Je krijgt strafwerk.']},
 {titel:'De wedstrijd',soort:'verhaal',tekst:'Het was de laatste wedstrijd van het seizoen. Als we wonnen, werden we kampioen. Het stond lang nul-nul. Toen kreeg ik de bal. Ik zag de keeper staan en schoot. De bal raakte de paal. Ik baalde enorm. Maar Yara pakte de bal en schoot hem er alsnog in. We werden toch kampioen!',vragen:[
  'Wat stond er op het spel?|het kampioenschap|een beker voor de beste speler|een plek in een ander team|een reisje',
  'Wat gebeurde er met het schot van de verteller?|Het raakte de paal.|Het ging erin.|De keeper pakte het.|Het ging naast.',
  'Wie scoorde het doelpunt?|Yara|de verteller§Zijn schot raakte de paal.|de keeper|de trainer',
  'Hoe voelde de verteller zich na zijn schot?|Hij baalde.|Hij was trots.|Hij was opgelucht.|Hij was boos op Yara.']}
]);

LUISTER_ERBIJ(5,[
 {titel:'Jeugdjournaal: speeltuin dicht',soort:'nieuws',tekst:'In een dorp in Gelderland is de speeltuin gesloten. Bij een controle bleek dat de klimtoren niet meer veilig is. Het hout is op een paar plekken rot. De gemeente wil een nieuwe toren neerzetten, maar dat duurt een paar maanden. Kinderen uit het dorp hebben al een brief geschreven. Ze vragen of het sneller kan, want de zomervakantie komt eraan.',vragen:[
  'Waarom is de speeltuin gesloten?|De klimtoren is niet veilig.|Er is te veel lawaai.|Er komen huizen.|Er was een brand.',
  'Wat is er mis met het hout?|Het is op een paar plekken rot.|Het is te glad.|Het is gestolen.|Het is beschilderd.',
  'Hoe lang duurt het bouwen van een nieuwe toren?|een paar maanden|een paar dagen|een paar jaar|een week',
  'Waarom vragen de kinderen of het sneller kan?|De zomervakantie komt eraan.|Ze vervelen zich op school.§Dat zeggen ze niet; het gaat om de vakantie.|De gemeente heeft het beloofd.|Ze willen de oude toren terug.']},
 {titel:'Spreekbeurt: de walvis',soort:'spreekbeurt',tekst:'Mijn spreekbeurt gaat over de blauwe vinvis. Dat is het grootste dier dat ooit heeft geleefd, groter dan elke dinosaurus. Hij kan wel dertig meter lang worden. Toch eet hij alleen piepkleine kreeftjes: krill. Per dag eet hij er miljoenen. Vroeger werd er veel op walvissen gejaagd. Nu zijn ze beschermd, maar er zijn er nog steeds weinig.',vragen:[
  'Wat is bijzonder aan de blauwe vinvis?|Het is het grootste dier dat ooit heeft geleefd.|Het is de snelste zwemmer van de zee.|Hij kan heel lang onder water blijven.|Hij leeft het langst van alle dieren.',
  'Wat eet de blauwe vinvis?|krill|vissen|zeehonden|zeewier',
  'Hoe lang kan hij worden?|dertig meter|drie meter|honderd meter|tien meter',
  'Hoe gaat het nu met de walvissen?|Ze zijn beschermd, maar er zijn er nog weinig.|Er zijn er weer heel veel.§De spreker zegt dat er nog steeds weinig zijn.|Er wordt nog steeds veel op gejaagd.|Ze zijn uitgestorven.']},
 {titel:'Gesprek in de klas: een huisdier in de klas?',soort:'gesprek',tekst:'Juf: Sommigen willen een huisdier in de klas. Wat vinden jullie? Mo: Ik wil wel een cavia. Dat is gezellig en we leren zorgen. Lisa: Maar ik ben allergisch voor haren. Dan krijg ik het benauwd. Juf: Goed punt, Lisa. Zijn er dieren zonder haren? Mo: Een vis! Die kun je ook verzorgen. Lisa: Dat vind ik een goed idee.',vragen:[
  'Waarom wil Mo een cavia?|Het is gezellig en ze leren zorgen.|Hij heeft thuis ook een cavia.|Een cavia is goedkoop.|Een cavia maakt geen lawaai.',
  'Waarom is Lisa tegen een cavia?|Ze is allergisch voor haren.|Ze is bang voor dieren.|Ze vindt cavia\'s vies.|Ze wil liever een hond.',
  'Wat stelt Mo daarna voor?|een vis|een hamster|een konijn|geen huisdier',
  'Hoe eindigt het gesprek?|Lisa vindt het idee goed.|Lisa en Mo krijgen ruzie.|De juf zegt nee.§De juf beslist niets in dit stukje.|Mo geeft het op.']},
 {titel:'Instructie: een spreekbeurt voorbereiden',soort:'instructie',tekst:'Zo bereid je een spreekbeurt voor. Kies eerst een onderwerp dat je zelf leuk vindt. Zoek daarna informatie in boeken en op betrouwbare websites. Schrijf de belangrijkste punten op kaartjes, niet je hele tekst. Oefen thuis hardop, het liefst voor iemand anders. En neem iets mee om te laten zien, zoals een foto of een voorwerp.',vragen:[
  'Wat doe je eerst?|een onderwerp kiezen|informatie zoeken|kaartjes maken|hardop oefenen',
  'Wat schrijf je op de kaartjes?|de belangrijkste punten|je hele tekst§Dat raadt de spreker juist af.|de namen van je bronnen|vragen voor de klas',
  'Hoe oefen je het best?|hardop, voor iemand anders|in je hoofd, in bed|door de tekst over te schrijven|niet, dan klinkt het spontaner',
  'Waarom neem je iets mee om te laten zien?|Dat maakt je spreekbeurt duidelijker en leuker.|Dat is verplicht.|Dan hoef je minder te vertellen.|Dan krijg je een hoger cijfer.']}
]);

LUISTER_ERBIJ(6,[
 {titel:'Radio: de nieuwe fietsenstalling',soort:'nieuws',tekst:'Bij het station in Utrecht staat de grootste fietsenstalling ter wereld. Er is plek voor ruim twaalfduizend fietsen. Toch is het op drukke ochtenden soms vol. Volgens de gemeente komt dat doordat steeds meer mensen met de fiets naar de trein gaan. Dat is goed nieuws voor het milieu. De gemeente onderzoekt nu waar er nog een stalling kan komen.',vragen:[
  'Wat is bijzonder aan de stalling in Utrecht?|Het is de grootste ter wereld.|Hij is gratis.|Hij is helemaal onder water.|Hij is nieuw gebouwd.§Dat zegt de radio niet.',
  'Waarom is de stalling soms vol?|Steeds meer mensen fietsen naar de trein.|Er staan veel oude fietsen.|Veel rekken zijn kapot.|Toeristen zetten er hun fiets neer.',
  'Hoe kijkt de gemeente naar de drukte?|als goed nieuws voor het milieu|als een groot probleem dat niet op te lossen is|als iets wat vanzelf overgaat|als de schuld van de NS',
  'Wat gaat de gemeente nu doen?|onderzoeken waar nog een stalling kan komen|fietsen verbieden bij het station|een parkeergarage bouwen|de stalling duurder maken']},
 {titel:'Podcast: waarom gapen we?',soort:'podcast',tekst:'Iedereen gaapt, maar waarom eigenlijk? Lange tijd dachten wetenschappers dat we gapen omdat we zuurstof tekortkomen. Dat blijkt niet te kloppen. Een nieuwere verklaring is dat gapen je hersenen afkoelt. Je haalt diep adem en daardoor stroomt er koelere lucht en meer bloed naar je hoofd. En waarom is gapen besmettelijk? Dat weten we nog steeds niet precies.',vragen:[
  'Wat dachten wetenschappers vroeger?|dat we gapen door een tekort aan zuurstof|dat gapen je hersenen afkoelt§Dat is juist de nieuwere verklaring.|dat gapen besmettelijk is|dat alleen mensen die moe zijn gapen',
  'Wat is de nieuwere verklaring?|Gapen koelt je hersenen af.|Gapen maakt je wakker.|Gapen geeft je meer zuurstof.|Gapen helpt je in slaap te vallen.',
  'Wat weten we nog niet precies?|waarom gapen besmettelijk is|hoe vaak mensen gapen|of dieren ook gapen|of gapen gezond is',
  'Welke functie heeft de vraag aan het begin?|De luisteraar nieuwsgierig maken.|Een antwoord geven.|Een tegenargument noemen.|De podcast samenvatten.']},
 {titel:'Discussie: een snoepverbod op school',soort:'discussie',tekst:'Voorzitter: De stelling is: er moet een snoepverbod komen op school. Iris: Ik ben voor. Snoep is slecht voor je tanden, en na de pauze kunnen veel kinderen zich slecht concentreren. Thijs: Ik ben tegen. Ouders moeten zelf kiezen wat hun kind meeneemt. Bovendien neem je bij een verbod ook de traktaties weg, en die zijn juist gezellig. Iris: Dan maak je een uitzondering voor verjaardagen.',vragen:[
  'Wat vindt Iris van de stelling?|Ze is voor een snoepverbod.|Ze is tegen een snoepverbod.|Ze twijfelt.|Ze vindt dat ouders moeten kiezen.§Dat is het argument van Thijs.',
  'Welk argument noemt Thijs?|Ouders moeten zelf kiezen.|Snoep is slecht voor je tanden.|Kinderen concentreren zich slecht.|Snoep is te duur.',
  'Hoe reageert Iris op het argument over traktaties?|Ze stelt een uitzondering voor verjaardagen voor.|Ze zegt dat traktaties niet gezellig zijn.|Ze geeft Thijs gelijk en is nu tegen.|Ze zegt dat traktaties ook verboden moeten worden.',
  'Wat is de rol van de voorzitter?|De stelling noemen en het gesprek leiden.|Zelf een mening geven.|Beslissen wie gelijk heeft.|Argumenten voor het verbod geven.']},
 {titel:'Uitleg: hoe werkt een sluis?',soort:'uitleg',tekst:'Een sluis helpt schepen om van hoog naar laag water te gaan, of andersom. Een sluis heeft twee deuren. Een schip vaart naar binnen en de deur achter het schip gaat dicht. Dan laat men water in of uit de sluis lopen. Het schip gaat daardoor langzaam omhoog of omlaag. Als het water even hoog staat als aan de andere kant, gaat de tweede deur open.',vragen:[
  'Waarvoor is een sluis?|Schepen van hoog naar laag water helpen, of andersom.|Water schoonmaken.|Schepen laten tanken.|Overstromingen tegenhouden.§Dat doet een dijk; de spreker legt iets anders uit.',
  'Hoeveel deuren heeft een sluis?|twee|één|drie|vier',
  'Waardoor gaat het schip omhoog of omlaag?|Er loopt water in of uit de sluis.|Een kraan tilt het schip op.|De motor van het schip.|De deuren duwen het schip.',
  'Wanneer gaat de tweede deur open?|als het water aan beide kanten even hoog staat|meteen als het schip binnen is|als de kapitein toetert|na precies tien minuten']}
]);

LUISTER_ERBIJ(7,[
 {titel:'Betoog: gratis ov voor scholieren',soort:'betoog',tekst:'Ik vind dat scholieren gratis met het openbaar vervoer moeten kunnen reizen. Ten eerste fietsen veel leerlingen op het platteland elke dag meer dan vijftien kilometer, ook in regen en storm. Ten tweede kunnen niet alle ouders een buskaart betalen, en dan kiest een leerling soms een school die dichterbij is, maar minder goed past. Tegenstanders zeggen dat het te veel kost. Maar wat het oplevert, is dat elke leerling de school kan kiezen die bij hem past.',vragen:[
  'Wat is het standpunt van de spreker?|Scholieren moeten gratis met het ov kunnen reizen.|Scholieren moeten meer fietsen.|Het ov is te duur voor iedereen.|Scholen op het platteland moeten dicht.',
  'Welk argument noemt de spreker als tweede?|Niet alle ouders kunnen een buskaart betalen.|Leerlingen fietsen ver, ook in regen en storm.§Dat is het eerste argument.|Het ov is slecht voor het milieu.|Bussen zijn vaak te laat.',
  'Welk tegenargument noemt de spreker?|Het kost te veel.|Leerlingen worden lui.|Bussen zitten al vol.|Fietsen is gezonder.',
  'Welk signaalwoord laat horen dat er een tegenargument komt?|tegenstanders|ten eerste|ten tweede|dan']},
 {titel:'Nieuws: minder vogels in de stad',soort:'nieuws',tekst:'Het aantal huismussen in Nederlandse steden is de afgelopen dertig jaar sterk gedaald. Dat blijkt uit tellingen van vogelorganisaties. Een belangrijke oorzaak is dat nieuwe huizen zo goed zijn afgesloten dat mussen er geen nestplek meer vinden. Ook zijn er minder struiken en meer tegels in tuinen. Gemeenten proberen het tij te keren met nestkasten en groene schoolpleinen.',vragen:[
  'Waarover gaat het nieuwsbericht?|De huismus komt minder voor in de stad.|Er komen meer vogels in de stad.|Vogelorganisaties hebben nieuwe vogels ontdekt.|Mussen veroorzaken schade aan huizen.',
  'Waarom vinden mussen geen nestplek in nieuwe huizen?|De huizen zijn te goed afgesloten.|Er zijn te veel katten.§Katten worden in het bericht niet genoemd.|De daken zijn te hoog.|Er is te veel lawaai.',
  'Wat doen gemeenten eraan?|nestkasten ophangen en schoolpleinen groener maken|tegels in tuinen verbieden|mussen uit het buitenland halen|minder huizen bouwen',
  'Wat betekent "het tij keren" hier?|een slechte ontwikkeling omdraaien|de zee tegenhouden|de vogels tellen|nieuwe tegels leggen']},
 {titel:'Discussie: telefoon in de klas',soort:'discussie',tekst:'Docent: Sinds dit schooljaar mogen telefoons niet meer in de klas. Hoe bevalt dat? Sanne: Beter dan ik dacht. Ik let beter op en in de pauze praten we meer met elkaar. Jayden: Ik vind het lastig. Ik gebruikte mijn telefoon als agenda en om woorden op te zoeken. Docent: Dat is een terecht punt. Daarvoor kun je ook de laptop van school gebruiken. Jayden: Dat klopt, maar die is vaak traag.',vragen:[
  'Wat vindt Sanne van het telefoonverbod?|Het bevalt haar beter dan ze dacht.|Ze vindt het lastig.§Dat vindt Jayden.|Ze wil het verbod afschaffen.|Ze heeft geen mening.',
  'Waarvoor gebruikte Jayden zijn telefoon?|als agenda en om woorden op te zoeken|om te gamen in de pauze|om muziek te luisteren|om zijn ouders te bellen',
  'Wat stelt de docent voor?|de laptop van school gebruiken|de telefoon toch toestaan|een papieren woordenboek kopen|thuis woorden opzoeken',
  'Welk nadeel noemt Jayden van de laptop?|Hij is vaak traag.|Hij is te zwaar.|Hij heeft geen internet.|Hij is van school.']},
 {titel:'Instructie: een sollicitatiegesprek voor een bijbaan',soort:'instructie',tekst:'Ga je solliciteren naar een bijbaan? Bereid je dan goed voor. Zoek eerst op wat het bedrijf doet. Bedenk daarna waarom jij geschikt bent, met een voorbeeld: heb je al eens opgepast of geholpen bij een vereniging? Zorg dat je op tijd bent, liefst vijf minuten te vroeg. Geef een stevige hand en kijk de ander aan. En stel aan het eind zelf ook een vraag, bijvoorbeeld over de werktijden.',vragen:[
  'Wat doe je als eerste?|opzoeken wat het bedrijf doet|een vraag bedenken over werktijden|een stevige hand oefenen|je cv printen',
  'Waarom geef je een voorbeeld?|Om te laten zien waarom je geschikt bent.|Om het gesprek langer te maken.|Om over je hobby\'s te praten.|Omdat dat verplicht is.',
  'Hoe laat ben je er het liefst?|vijf minuten te vroeg|precies op tijd|een half uur te vroeg|maakt niet uit',
  'Wat doe je aan het eind van het gesprek?|zelf een vraag stellen|meteen naar je loon vragen|je cijferlijst laten zien|bedanken en snel weggaan§De spreker raadt iets anders aan.']}
]);

LUISTER_ERBIJ(8,[
 {titel:'Radioreportage: een dag bij de voedselbank',soort:'reportage',tekst:'Het is dinsdagochtend en in een oude loods staan vrijwilligers kratten te vullen. Er is brood, groente en houdbare melk. Coördinator Ellen vertelt dat het aantal klanten dit jaar met een kwart is gestegen. Dat komt vooral door de hoge kosten voor energie en boodschappen. Opvallend is dat er steeds meer werkende mensen komen. Ellen: Mensen schamen zich vaak. Ze wachten te lang voordat ze hulp vragen.',vragen:[
  'Wat is er dit jaar veranderd bij de voedselbank?|Er zijn ongeveer een kwart meer klanten.|Er zijn een kwart minder vrijwilligers.|De voedselbank is verhuisd naar een loods.|Er wordt alleen nog brood uitgedeeld.',
  'Wat noemt Ellen als belangrijkste oorzaak?|hoge kosten voor energie en boodschappen|minder werk in de regio|een nieuwe wet|minder giften van supermarkten',
  'Wat vindt de verslaggever opvallend?|Er komen steeds meer werkende mensen.|Er zijn veel jonge vrijwilligers.|De kratten zijn erg zwaar.|Er is genoeg groente.',
  'Waarom wachten mensen volgens Ellen te lang?|Ze schamen zich.|Ze weten niet waar de voedselbank is.§Dat zegt Ellen niet; zij noemt schaamte.|Ze hebben geen tijd.|De wachtlijst is lang.']},
 {titel:'College: hoe ontstaat een gewoonte?',soort:'college',tekst:'Een gewoonte bestaat uit drie delen. Eerst is er een prikkel: bijvoorbeeld je telefoon die trilt. Dan volgt het gedrag: je pakt je telefoon. Tot slot is er een beloning: een leuk bericht. Hoe vaker die drie delen samen voorkomen, hoe automatischer het gedrag wordt. Wil je een gewoonte afleren, dan is wilskracht alleen meestal niet genoeg. Effectiever is het om de prikkel weg te nemen, bijvoorbeeld door je telefoon in een andere kamer te leggen.',vragen:[
  'Uit welke drie delen bestaat een gewoonte?|prikkel, gedrag, beloning|wil, actie, resultaat|doel, plan, uitvoering|prikkel, beloning, gedrag§De volgorde is anders.',
  'Wanneer wordt gedrag automatischer?|als de drie delen vaak samen voorkomen|als je er veel aan denkt|als je het opschrijft|als je het een keer heel lang doet',
  'Wat is volgens de spreker effectiever dan wilskracht?|de prikkel weghalen|jezelf straffen|de beloning groter maken|het aan iedereen vertellen',
  'Welke functie heeft het voorbeeld van de telefoon?|Het maakt de theorie concreet.|Het is een tegenargument.|Het bewijst dat telefoons slecht zijn.|Het is de conclusie van het college.']},
 {titel:'Interview met een jonge ondernemer',soort:'interview',tekst:'Interviewer: Je begon op je vijftiende met het repareren van telefoons. Hoe ging dat? Lotte: Eerst deed ik het voor vrienden, gratis. Toen kwamen hun ouders ook. Toen dacht ik: hier kan ik geld voor vragen. Interviewer: Wat was het moeilijkst? Lotte: Nee zeggen. Ik wilde iedereen helpen, maar ik had ook school. Nu werk ik alleen op woensdagmiddag en zaterdag. Interviewer: En je cijfers? Lotte: Die zijn juist beter, want ik plan alles strakker.',vragen:[
  'Hoe begon Lotte met haar bedrijfje?|door gratis telefoons te repareren voor vrienden|door een winkel te openen|door een cursus te volgen|door telefoons te verkopen',
  'Wat vond Lotte het moeilijkst?|nee zeggen|telefoons repareren|geld vragen§Dat besloot ze juist vrij snel.|klanten vinden',
  'Wanneer werkt Lotte nu?|op woensdagmiddag en zaterdag|elke avond|alleen in de vakantie|op zondag',
  'Waarom zijn haar cijfers beter?|Ze plant alles strakker.|Ze werkt minder.|Ze krijgt bijles.|Ze leert van haar klanten.']},
 {titel:'Betoog: een vierdaagse schoolweek?',soort:'betoog',tekst:'Er wordt steeds vaker gepleit voor een vierdaagse schoolweek, om het lerarentekort op te vangen. Ik ben daartegen. Leerlingen krijgen dan minder les, terwijl de leesvaardigheid nu al achteruitgaat. Bovendien moeten veel ouders dan een dag extra opvang regelen, en dat kan niet iedereen betalen. Natuurlijk is het lerarentekort een groot probleem. Maar de oplossing moet zijn: het vak aantrekkelijker maken, niet het onderwijs inkorten.',vragen:[
  'Wat is het standpunt van de spreker?|Ze is tegen een vierdaagse schoolweek.|Ze is voor een vierdaagse schoolweek.|Ze vindt het lerarentekort geen probleem.§Ze noemt het juist een groot probleem.|Ze wil langere schooldagen.',
  'Welk argument noemt de spreker?|Leerlingen krijgen minder les, terwijl de leesvaardigheid daalt.|Leraren verdienen te weinig.|Leerlingen worden er moe van.|Een vierdaagse week is duurder voor scholen.',
  'Welke functie heeft de zin "Natuurlijk is het lerarentekort een groot probleem"?|De spreker erkent een punt van de andere kant.|De spreker geeft haar standpunt.|De spreker trekt een conclusie.|De spreker geeft een voorbeeld.',
  'Welke oplossing stelt de spreker voor?|het leraarsvak aantrekkelijker maken|meer ouders voor de klas zetten|een vijfdaagse week voor leraren|meer online les']}
]);

LUISTER_ERBIJ(9,[
 {titel:'Debat: moet de minimumleeftijd voor sociale media omhoog?',soort:'debat',tekst:'Voorstander: Sociale media zijn ontworpen om je zo lang mogelijk vast te houden. Jonge tieners kunnen zich daar slecht tegen wapenen. Een minimumleeftijd van vijftien jaar beschermt hen. Tegenstander: Een verbod klinkt stoer, maar wie controleert het? Kinderen vullen gewoon een andere geboortedatum in. Ik pleit liever voor lessen mediawijsheid op school, zodat jongeren leren hoe die apps werken. Voorstander: Die lessen zijn prima, maar ze werken pas als de wet ook een grens trekt.',vragen:[
  'Welk argument geeft de voorstander?|Jonge tieners kunnen zich slecht wapenen tegen apps die hen vasthouden.|Sociale media zijn duur.|Op sociale media staat veel nepnieuws.|Ouders willen het zelf.',
  'Wat is het belangrijkste bezwaar van de tegenstander?|Een verbod is niet te controleren.|Een verbod is te streng.|Jongeren hebben sociale media nodig voor school.|Een minimumleeftijd bestaat al.',
  'Wat stelt de tegenstander in plaats van een verbod voor?|lessen mediawijsheid|een hogere boete|ouderlijk toezicht via een app|een schermtijdlimiet',
  'Hoe reageert de voorstander op dat voorstel?|Lessen werken pas als de wet ook een grens trekt.|Lessen zijn zinloos.§Hij noemt de lessen juist prima.|Hij is het er helemaal mee eens en trekt zijn voorstel in.|Lessen zijn te duur.']},
 {titel:'Column: de wachtkamer',soort:'column',tekst:'Gisteren zat ik in de wachtkamer van de huisarts. Twaalf mensen, twaalf schermen. Niemand keek op. Toen kwam er een klein meisje binnen met haar opa. Ze vroeg hardop: Waarom praat hier niemand? Het werd stil, nou ja, stiller dan het al was. Een man legde zijn telefoon weg en begon over het weer. Binnen vijf minuten praatte de halve wachtkamer. Soms is er een kind van vier nodig om ons eraan te herinneren hoe het ook kan.',vragen:[
  'Wat valt de schrijver op in de wachtkamer?|Iedereen kijkt naar een scherm.|Het is er erg druk en lawaaierig.|De huisarts is laat.|Er zijn veel kinderen.',
  'Wat gebeurt er na de vraag van het meisje?|Mensen gaan met elkaar praten.|Iedereen moet lachen.|De opa schaamt zich en vertrekt.|De huisarts roept het meisje binnen.',
  'Wat bedoelt de schrijver met "nou ja, stiller dan het al was"?|Het was al stil, dus het verschil was klein.|Het werd juist luider.|Het meisje bleef praten.|De schrijver weet het niet meer.§Het is een grapje over de stilte die er al was.',
  'Wat is de boodschap van de column?|We vergeten soms gewoon met elkaar te praten.|Kinderen moeten stil zijn in de wachtkamer.|Telefoons moeten verboden worden bij de huisarts.|Ouderen praten liever dan jongeren.']},
 {titel:'Lezing: waarom we slecht zijn in kansen schatten',soort:'lezing',tekst:'Veel mensen zijn banger om te vliegen dan om auto te rijden, terwijl autorijden veel gevaarlijker is. Hoe komt dat? Een vliegtuigongeluk komt groot in het nieuws. Een auto-ongeluk meestal niet. Daardoor schatten we de kans op een vliegramp te hoog in. Psychologen noemen dit de beschikbaarheidsheuristiek: hoe makkelijker we ons iets kunnen herinneren, hoe vaker we denken dat het voorkomt. Kennis van dit verschijnsel helpt je om nieuws kritischer te volgen.',vragen:[
  'Wat is volgens de spreker gevaarlijker?|autorijden|vliegen§Dat vinden veel mensen, maar de spreker zegt iets anders.|treinreizen|fietsen',
  'Waarom schatten we de kans op een vliegramp te hoog in?|Vliegrampen komen groot in het nieuws.|Vliegtuigen zijn oud.|We vliegen bijna nooit.|Piloten maken vaak fouten.',
  'Wat is de beschikbaarheidsheuristiek?|denken dat iets vaak voorkomt omdat je het makkelijk kunt herinneren|de kans dat een vliegtuig beschikbaar is|het nieuws dat altijd beschikbaar is|een rekenmethode om kansen precies te berekenen',
  'Wat wil de spreker dat luisteraars doen?|het nieuws kritischer volgen|nooit meer vliegen|minder autorijden|geen nieuws meer kijken']},
 {titel:'Interview met een kraamverzorgende',soort:'interview',tekst:'Interviewer: Wat houdt uw werk precies in? Kraamverzorgende: Ik kom de eerste week na de geboorte bij een gezin. Ik controleer hoe het met moeder en baby gaat, en ik leer de ouders hoe ze de baby kunnen verzorgen. Interviewer: Wat is het mooiste? Kraamverzorgende: Als ouders aan het eind van de week zelfverzekerd zijn. Op dag één durven ze de baby soms nauwelijks in bad te doen. Interviewer: En het zwaarste? Kraamverzorgende: De onregelmatige diensten. Een baby houdt zich niet aan kantoortijden.',vragen:[
  'Wanneer komt de kraamverzorgende bij een gezin?|de eerste week na de geboorte|tijdens de zwangerschap|als de baby een jaar is|alleen bij problemen',
  'Wat vindt ze het mooiste aan haar werk?|dat ouders aan het eind zelfverzekerd zijn|dat ze baby\'s mag wassen|de onregelmatige diensten§Die noemt ze juist het zwaarst.|dat ze veel verdient',
  'Wat bedoelt ze met "Een baby houdt zich niet aan kantoortijden"?|Een baby wordt ook \'s nachts en in het weekend geboren.|Baby\'s slapen niet.|Ze werkt op een kantoor.|Ouders komen te laat.',
  'Wat voor tekst is dit?|een interview|een betoog|een nieuwsbericht|een instructie']}
]);

LUISTER_ERBIJ(10,[
 {titel:'Lezing: de prijs van gratis apps',soort:'lezing',tekst:'Wie een gratis app downloadt, betaalt meestal toch. Niet met geld, maar met gegevens: waar je bent, wat je zoekt, met wie je praat. Die gegevens worden gebruikt om advertenties precies op jou af te stemmen. Daar is op zich niets illegaals aan, want je hebt immers akkoord gegeven. Maar wie leest die voorwaarden? Uit onderzoek blijkt dat minder dan één procent van de gebruikers ze echt leest. Het probleem is dus niet dat bedrijven het verbergen, maar dat toestemming een formaliteit is geworden.',vragen:[
  'Waarmee betaal je volgens de spreker voor een gratis app?|met je gegevens|met geld|met je tijd|met reclame kijken§Reclame is het gevolg, niet de betaling zelf.',
  'Waarom is het gebruik van die gegevens niet illegaal?|De gebruiker heeft akkoord gegeven.|De wet is nog niet af.|De bedrijven zitten in het buitenland.|De gegevens zijn anoniem.',
  'Wat is volgens de spreker het eigenlijke probleem?|Toestemming is een formaliteit geworden.|Bedrijven verbergen wat ze doen.|Apps zijn te duur.|Advertenties zijn onbetrouwbaar.',
  'Welke functie heeft het onderzoek naar het lezen van voorwaarden?|Het onderbouwt de stelling dat toestemming een formaliteit is.|Het weerlegt de hele lezing.|Het is een voorbeeld van een gratis app.|Het laat zien dat bedrijven liegen.']},
 {titel:'Interview met een stadsbioloog',soort:'interview',tekst:'Interviewer: U zegt dat de stad soms rijker aan natuur is dan het platteland. Dat klinkt vreemd. Bioloog: Het klinkt vreemd, maar op veel akkers groeit maar één gewas en wordt er gespoten. In de stad vind je parken, oude muren, tuinen en bermen, allemaal verschillende leefplekken. Interviewer: Dus we hoeven ons geen zorgen te maken? Bioloog: Zeker wel. Die stadsnatuur is kwetsbaar. Elke tuin die wordt betegeld, elke berm die te vaak wordt gemaaid, kost soorten.',vragen:[
  'Waarom kan de stad rijker aan natuur zijn dan het platteland?|De stad heeft veel verschillende leefplekken.|In de stad is het warmer.|In de stad wordt meer gespoten.|Er wonen minder mensen.',
  'Wat is het probleem op veel akkers?|Er groeit één gewas en er wordt gespoten.|Er zijn te veel bermen.|Er staan te veel oude muren.|Er is te weinig water.',
  'Hoe reageert de bioloog op "Dus we hoeven ons geen zorgen te maken?"|Ze nuanceert: de stadsnatuur is kwetsbaar.|Ze is het ermee eens.|Ze zegt dat het platteland beter is.§Ze legde net uit dat de stad soms rijker is.|Ze verandert van onderwerp.',
  'Wat bedoelt de bioloog met "kost soorten"?|Er verdwijnen planten- en diersoorten.|Het kost de gemeente geld.|Er komen nieuwe soorten bij.|Tuinen worden duurder.']},
 {titel:'Betoog: stemrecht vanaf zestien',soort:'betoog',tekst:'In Oostenrijk mogen jongeren al sinds 2007 vanaf hun zestiende stemmen bij landelijke verkiezingen. In Nederland is de grens achttien jaar. Ik pleit ervoor om die te verlagen. Zestienjarigen betalen belasting als ze een bijbaan hebben, en beslissingen over klimaat en onderwijs raken juist hen. Critici zeggen dat zestienjarigen nog niet rijp genoeg zijn. Maar onderzoek in Oostenrijk laat zien dat zestienjarigen even bewust stemmen als jongvolwassenen. Wie meebetaalt en de gevolgen draagt, verdient een stem.',vragen:[
  'Wat is het standpunt van de spreker?|De stemleeftijd moet naar zestien.|De stemleeftijd moet naar achttien.§Dat is hij nu al.|Jongeren moeten meer belasting betalen.|Oostenrijk moet de stemleeftijd verhogen.',
  'Welk voorbeeld gebruikt de spreker?|Oostenrijk, waar zestienjarigen al stemmen|Duitsland, waar iedereen moet stemmen|België, waar jongeren een eigen partij hebben|Engeland, waar stemmen online kan',
  'Hoe weerlegt de spreker het tegenargument?|met onderzoek uit Oostenrijk|met een persoonlijk verhaal|door het tegenargument belachelijk te maken|door het tegenargument te negeren',
  'Welke zin vat het betoog het best samen?|Wie meebetaalt en de gevolgen draagt, verdient een stem.|Jongeren weten alles beter dan volwassenen.|Oostenrijk is in alles een voorbeeld voor Nederland.|Stemmen is niet belangrijk.']},
 {titel:'Radioreportage: het laatste kolenschip',soort:'reportage',tekst:'In de haven van Amsterdam ligt een enorm schip aan de kade. Het is een van de laatste schepen die hier steenkool aanvoeren. Jarenlang was Amsterdam een van de grootste kolenhavens van Europa. Havenarbeider Mustafa werkt hier al vijfentwintig jaar. Hij is dubbel over het einde: Voor het klimaat is het goed, dat snap ik. Maar ik moet wel ander werk vinden. De haven belooft omscholing naar werk in duurzame energie, zoals het onderhoud van windturbines.',vragen:[
  'Waarom is dit schip bijzonder?|Het is een van de laatste kolenschepen.|Het is het grootste schip ter wereld.|Het vaart op windenergie.|Het is net gebouwd.',
  'Wat bedoelt de verslaggever met "Mustafa is dubbel over het einde"?|Hij heeft gemengde gevoelens.|Hij werkt twee keer zo hard.|Hij is erg blij.§Hij noemt ook een nadeel voor zichzelf.|Hij is twee keer ontslagen.',
  'Welk nadeel noemt Mustafa?|Hij moet ander werk vinden.|Het klimaat wordt slechter.|De haven gaat dicht.|Hij verdient minder.',
  'Wat belooft de haven?|omscholing naar werk in duurzame energie|een hoger salaris|vervroegd pensioen|nieuwe kolenschepen']}
]);

LUISTER_ERBIJ(11,[
 {titel:'Betoog: tegen de zesjescultuur?',soort:'betoog',tekst:'Er wordt vaak geklaagd over de zesjescultuur: leerlingen doen precies genoeg om over te gaan. Ik wil die klacht omdraaien. Een leerling die zijn tijd verdeelt en bewust kiest waar hij zijn energie in steekt, handelt rationeel. Het probleem zit niet bij die leerling, maar bij een systeem waarin een cijfer het enige is wat telt. Zolang een acht niets meer oplevert dan een zes, is de zesjescultuur geen luiheid, maar een logische reactie. Wie dat wil veranderen, moet beginnen bij de beoordeling.',vragen:[
  'Wat doet de spreker met de klacht over de zesjescultuur?|Hij draait de klacht om en legt de oorzaak bij het systeem.|Hij is het er volledig mee eens.|Hij zegt dat leerlingen lui zijn.§Hij noemt het juist geen luiheid.|Hij ontkent dat de zesjescultuur bestaat.',
  'Waarom handelt zo\'n leerling volgens de spreker rationeel?|Hij verdeelt zijn tijd en kiest bewust.|Hij haalt hoge cijfers.|Hij doet alles wat de docent zegt.|Hij werkt harder dan anderen.',
  'Wat is volgens de spreker de kern van het probleem?|Een cijfer is het enige wat telt.|Docenten geven te hoge cijfers.|Leerlingen hebben te veel vrije tijd.|Ouders letten niet op.',
  'Welke conclusie trekt de spreker?|Verandering moet beginnen bij de beoordeling.|Leerlingen moeten harder werken.|Cijfers moeten worden afgeschaft voor alle vakken.|Een zes moet een onvoldoende worden.']},
 {titel:'College: de cognitieve dissonantie',soort:'college',tekst:'Stel: je vindt jezelf een milieubewust mens, maar je boekt een vliegvakantie. Die twee dingen botsen. Psychologen noemen dat ongemak cognitieve dissonantie. Mensen willen dat ongemak kwijt. Dat kan door het gedrag te veranderen, dus toch de trein nemen. Maar veel vaker passen we onze gedachten aan: één vlucht maakt toch niet uit, of: ik eet ook geen vlees. Het verraderlijke is dat we dat meestal niet doorhebben.',vragen:[
  'Wat is cognitieve dissonantie?|het ongemak als gedachten en gedrag botsen|een vliegangst|een vorm van milieubewustzijn|het vergeten van je goede voornemens',
  'Hoe lossen mensen dat ongemak volgens de spreker meestal op?|door hun gedachten aan te passen|door hun gedrag te veranderen§Dat kan, maar het gebeurt minder vaak.|door er met anderen over te praten|door het ongemak te negeren zonder iets te veranderen',
  'Welke functie heeft "ik eet ook geen vlees"?|een voorbeeld van een gedachte die het gedrag goedpraat|een argument voor vegetarisch eten|een tegenvoorbeeld voor de theorie|een conclusie van het college',
  'Wat noemt de spreker "verraderlijk"?|dat we niet doorhebben dat we onze gedachten aanpassen|dat vliegen slecht is voor het milieu|dat psychologen het niet eens zijn|dat de trein duurder is']},
 {titel:'Interview met een historicus over standbeelden',soort:'interview',tekst:'Interviewer: Moeten we standbeelden van omstreden figuren weghalen? Historicus: Ik vind dat een te simpele keuze tussen laten staan en weghalen. Een standbeeld zegt vooral iets over de tijd waarin het is neergezet, niet alleen over de persoon. Je kunt er ook een bord bij zetten dat het hele verhaal vertelt. Interviewer: Is dat niet een slap compromis? Historicus: Nee. Weghalen is vergeten, kritiekloos laten staan is verheerlijken. Uitleggen is het enige wat recht doet aan de geschiedenis.',vragen:[
  'Wat vindt de historicus van de keuze tussen laten staan en weghalen?|Die is te simpel.|Weghalen is de beste keuze.|Laten staan is de beste keuze.|Daar heeft ze geen mening over.',
  'Waarover zegt een standbeeld volgens haar vooral iets?|over de tijd waarin het is neergezet|over de kunstenaar|over de stad waar het staat|over de huidige politiek',
  'Wat stelt ze voor?|een bord met het hele verhaal erbij|het beeld naar een museum brengen§Dat noemt ze niet.|een nieuw beeld ernaast zetten|het beeld laten staan zonder uitleg',
  'Hoe verdedigt ze zich tegen het verwijt "slap compromis"?|Ze zet de drie keuzes tegenover elkaar en noemt uitleggen de enige goede.|Ze geeft toe dat het een compromis is.|Ze verandert van onderwerp.|Ze zegt dat de interviewer het niet begrijpt.']},
 {titel:'Beschouwing: het nut van fouten maken',soort:'beschouwing',tekst:'Op school zijn fouten vaak iets om te vermijden: elke fout kost punten. Toch laat leeronderzoek zien dat fouten maken juist kan helpen. Wie eerst zelf een antwoord probeert en zich vergist, onthoudt het goede antwoord daarna beter dan wie het meteen krijgt. Voorwaarde is wel dat de fout snel wordt verbeterd en dat de leerling begrijpt waarom het fout was. Een fout zonder uitleg leert weinig. Een fout met uitleg is misschien wel het beste leermoment dat er is.',vragen:[
  'Hoe worden fouten op school vaak gezien?|als iets om te vermijden|als het beste leermoment|als iets wat niet voorkomt|als bewijs van luiheid',
  'Wat laat leeronderzoek volgens de spreker zien?|Wie zich eerst vergist, onthoudt het goede antwoord daarna beter.|Fouten maken heeft geen enkel effect.|Leerlingen maken steeds meer fouten.|Leerlingen moeten fouten zelf opzoeken.',
  'Onder welke voorwaarde helpt een fout?|als hij snel verbeterd en uitgelegd wordt|als er punten voor worden afgetrokken|als niemand het merkt|als de leerling hem zelf vergeet§Dan leert de leerling juist weinig.',
  'Welke zin geeft de kern van de beschouwing het best weer?|Een fout met uitleg is een sterk leermoment.|Fouten moeten altijd worden bestraft.|Leerlingen maken te weinig fouten.|Punten aftrekken werkt het best.']}
]);

LUISTER_ERBIJ(12,[
 {titel:'Essay op de radio: de tirannie van de keuze',soort:'beschouwing',tekst:'We denken dat meer keuze ons vrijer en gelukkiger maakt. In de supermarkt staan tientallen soorten pindakaas, op een streamingdienst duizenden series. Toch toont onderzoek van de psycholoog Barry Schwartz dat te veel keuze kan leiden tot uitstel, twijfel en spijt: hoe meer opties, hoe groter de kans dat je achteraf denkt dat een andere beter was geweest. Dat betekent niet dat keuzevrijheid een vergissing is. Het betekent dat vrijheid ook vraagt om het vermogen om tevreden te zijn met goed genoeg.',vragen:[
  'Welk algemeen beeld zet de spreker ter discussie?|dat meer keuze ons altijd gelukkiger maakt|dat supermarkten te weinig keuze bieden|dat streamingdiensten te duur zijn|dat psychologen het oneens zijn',
  'Welke gevolgen van te veel keuze noemt de spreker?|uitstel, twijfel en spijt|verveling en luiheid|hogere prijzen|minder vrijheid voor bedrijven',
  'Welke functie heeft de zin "Dat betekent niet dat keuzevrijheid een vergissing is"?|Een te stellige conclusie voorkomen.|Een nieuw argument geven tegen keuzevrijheid.§De spreker wil juist nuanceren.|Een voorbeeld geven.|Het onderzoek van Schwartz weerleggen.',
  'Wat bedoelt de spreker met "tevreden zijn met goed genoeg"?|niet steeds naar de allerbeste optie blijven zoeken|altijd de goedkoopste optie kiezen, ook als die slechter is|helemaal niet meer kiezen en alles laten zoals het is|anderen voor je laten kiezen, zodat jij geen spijt krijgt']},
 {titel:'Lezing: taal en denken',soort:'lezing',tekst:'Bepaalt onze taal hoe we denken? In zijn sterkste vorm is die gedachte weerlegd: je kunt prima denken aan iets waar je taal geen woord voor heeft. Maar een zwakkere vorm vindt wel steun. Sprekers van talen die geen links en rechts gebruiken, maar windrichtingen, blijken zich opvallend goed te oriënteren. Taal lijkt dus geen gevangenis te zijn, eerder een gewoonte: ze stuurt waar we op letten, zonder te bepalen wat we kunnen denken.',vragen:[
  'Wat zegt de spreker over de sterkste vorm van de gedachte dat taal het denken bepaalt?|Die is weerlegd.|Die is bewezen.|Die is nog niet onderzocht.|Die geldt alleen voor kinderen.',
  'Welk voorbeeld geeft steun aan de zwakkere vorm?|Sprekers die windrichtingen gebruiken, oriënteren zich goed.|Kinderen die twee talen spreken, leren sneller rekenen.|Dichters denken vaker in beelden dan in woorden.|Sommige talen hebben geen apart woord voor de kleur blauw.§Dat voorbeeld noemt de spreker niet.',
  'Met welk beeld vat de spreker haar standpunt samen?|Taal is geen gevangenis, eerder een gewoonte.|Taal is een spiegel waarin je de ziel van een volk ziet.|Taal is een gereedschapskist die je zelf kunt vullen.|Taal is een muur tussen culturen die je moet slopen.',
  'Hoe is de lezing opgebouwd?|vraag, sterke vorm weerlegd, zwakke vorm onderbouwd, conclusie|stelling, drie argumenten, een tegenargument en een slot|voorbeeld, regel, uitzondering en een korte samenvatting|probleem, oorzaak, gevolg en een mogelijke oplossing']},
 {titel:'Debat: kunstmatige intelligentie in het onderwijs',soort:'debat',tekst:'Spreker A: AI-programma\'s kunnen leerlingen persoonlijke feedback geven, op elk moment. Dat kan geen enkele docent met dertig leerlingen. Het zou onverantwoord zijn om dat niet te gebruiken. Spreker B: Ik bestrijd niet dat het kan. Ik bestrijd dat het verstandig is om leerlingen het denkwerk te laten uitbesteden voordat ze het zelf beheersen. Wie nooit zelf een betoog heeft opgebouwd, kan ook niet beoordelen of de machine het goed doet. Spreker A: Daarom pleit ik ook niet voor uitbesteden, maar voor feedback. Dat is een wezenlijk verschil.',vragen:[
  'Wat is het belangrijkste argument van spreker A?|AI kan op elk moment persoonlijke feedback geven.|AI is op de lange termijn goedkoper dan extra docenten.|Leerlingen vinden werken met AI leuker dan met boeken.|AI maakt minder fouten bij het nakijken dan docenten.',
  'Wat bestrijdt spreker B precies?|dat het verstandig is om denkwerk uit te besteden voordat je het zelf beheerst|dat AI-programma\'s feedback kunnen geven aan leerlingen§Dat bestrijdt B uitdrukkelijk niet.|dat docenten met dertig leerlingen te weinig tijd hebben voor feedback|dat AI in het onderwijs al op veel scholen wordt gebruikt',
  'Waarom moet je volgens B eerst zelf een betoog kunnen opbouwen?|Anders kun je niet beoordelen of de machine het goed doet.|Anders haal je op het eindexamen geen voldoende voor schrijven.|Anders word je lui en ga je alles aan de computer overlaten.|Anders begrijp je de uitleg van de docent over betogen niet.',
  'Hoe reageert A op het bezwaar van B?|A maakt onderscheid tussen uitbesteden en feedback.|A geeft B gelijk en trekt het standpunt in.|A noemt B ouderwets.|A gaat niet op het bezwaar in.']},
 {titel:'Toespraak: bij de opening van een bibliotheek',soort:'toespraak',tekst:'Dames en heren, er wordt weleens gezegd dat bibliotheken overbodig zijn geworden, nu alles online staat. Ik denk het tegenovergestelde. Juist nu informatie overal is, hebben we plekken nodig waar je zonder te betalen, zonder reclame en zonder dat iemand je gegevens verzamelt, kunt lezen, leren en elkaar kunt ontmoeten. Een bibliotheek is geen boekenkast met een deur. Het is een van de laatste openbare ruimtes waar je welkom bent zonder iets te hoeven kopen.',vragen:[
  'Op welke opvatting reageert de spreker?|dat bibliotheken overbodig zijn, nu alles online staat|dat er te weinig boeken zijn|dat bibliotheken te duur zijn voor de gemeente|dat jongeren niet meer lezen',
  'Waarom zijn bibliotheken volgens de spreker juist nu nodig?|Het zijn plekken zonder betalen, reclame of gegevens verzamelen.|Er staan meer boeken dan je online ooit kunt vinden.§Dat zegt de spreker niet.|Online informatie is altijd onjuist en dus onbetrouwbaar.|Ze hebben sneller internet dan de meeste mensen thuis.',
  'Welk stijlmiddel gebruikt de spreker in "geen boekenkast met een deur"?|Ze zet een te beperkt beeld tegenover haar eigen opvatting.|Ze overdrijft sterk om het publiek aan het lachen te maken.|Ze stelt een retorische vraag waar geen antwoord op komt.|Ze herhaalt hetzelfde woord drie keer om het te benadrukken.',
  'Welke zin vat de toespraak het best samen?|De bibliotheek is een openbare ruimte waar iedereen welkom is.|Bibliotheken moeten meer boeken kopen, want alles staat online.|Online lezen is beter dan lezen in een boek van papier.|De bibliotheek moet reclame toelaten om te kunnen blijven bestaan.']}
]);
