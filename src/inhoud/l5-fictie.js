// ===== Fictie en literatuur (referentiekader: "Lezen van fictionele, narratieve en literaire teksten", 1F–4F) =====
// Opbouw volgens de literaire competentie (Witte): van belevend lezen (wie, waar, hoe voelt iemand?) via herkennend lezen
// (verhaalopbouw, verteller, genre) naar interpreterend en literair lezen (perspectief, tijd, thema, poëzie, stromingen).
// Elke vraag heeft een kort fragment, zodat de leerling het begrip in een echte tekst toepast in plaats van een definitie te stampen.
const FRAG = (t) => `<span class="fragment"><i>${t}</i></span><br>`;
P({id:'L1.fictie',niv:1,dom:'L',sub:'fictie',naam:'Wie is er in het verhaal?',flits:true,
  uitleg:'In een verhaal gaat het over iemand: de hoofdpersoon. Lees goed over wie het gaat en wat die doet.'},[
 FRAG('Sam zit in de zandbak. Hij bouwt een hoge toren.')+'Wie zit in de zandbak?|Sam|de juf§De juf staat er niet in.|een hond§Er staat geen hond in het verhaal.',
 FRAG('Mia heeft een rode bal. Ze gooit de bal naar Bo.')+'Wie heeft de bal?|Mia|Bo§Bo krijgt de bal, maar Mia heeft hem.|mama§Mama staat er niet in.',
 FRAG('De kat is op het dak. Opa haalt een ladder.')+'Wie haalt de ladder?|opa|de kat§De kat zit op het dak.|oma§Oma staat er niet in.',
 FRAG('Tim is jarig. Hij krijgt een fiets.')+'Wie is jarig?|Tim|de fiets§Een fiets kan niet jarig zijn.|papa§Papa staat er niet in.',
 FRAG('Een vos loopt in het bos. Hij zoekt eten.')+'Wie zoekt eten?|de vos|het bos§Een bos zoekt geen eten.|een uil§Er staat geen uil in.',
 FRAG('Lot is ziek. Ze ligt in bed. Papa leest voor.')+'Wie is ziek?|Lot|papa§Papa leest voor.|het bed§Een bed is niet ziek.',
 FRAG('Ik zie een eend in de sloot. De eend zwemt weg.')+'Wat zwemt weg?|de eend|de sloot§In de sloot zwemt iets.|ik§Ik kijk alleen.',
 FRAG('Nina en Jet spelen op het plein. Nina valt.')+'Wie valt er?|Nina|Jet§Jet speelt mee, maar valt niet.|het plein§Een plein kan niet vallen.',
]);
P({id:'L2.fictie',niv:2,dom:'L',sub:'fictie',naam:'Waar en wanneer speelt het verhaal?',flits:true,
  uitleg:'Een verhaal speelt ergens (de plaats) en op een bepaald moment (de tijd). Zoek woorden als: in, op, bij, \'s ochtends, in de winter.'},[
 FRAG('Het sneeuwt. Kim maakt een sneeuwpop in de tuin.')+'Waar is Kim?|in de tuin|op school§School staat er niet.|in bed§Kim is buiten.',
 FRAG('Het sneeuwt. Kim maakt een sneeuwpop in de tuin.')+'Wanneer speelt het verhaal?|in de winter|in de zomer§In de zomer sneeuwt het niet.|op een feest§Er is geen feest.',
 FRAG('\'s Avonds laat hoort Ruben een geluid op zolder.')+'Wanneer hoort Ruben het geluid?|\'s avonds|\'s ochtends§Er staat: \'s avonds laat.|tussen de middag',
 FRAG('Op het strand bouwt Fien een kasteel. De zon schijnt.')+'Waar is Fien?|op het strand|in het bos|in de klas',
 FRAG('In de klas is het stil. De juf deelt de toets uit.')+'Waar speelt dit verhaal?|in de klas|thuis|in de winkel',
 FRAG('Het is de eerste dag van de vakantie. Daan pakt zijn koffer.')+'Wanneer speelt dit?|aan het begin van de vakantie|op de laatste schooldag§Het is al vakantie.|op zijn verjaardag',
 FRAG('In de dierentuin kijkt Sara naar de apen. Het is zaterdag.')+'Waar is Sara?|in de dierentuin|in het bos§De apen zitten in de dierentuin.|op de boerderij',
 FRAG('Lang geleden woonde er een koning in een groot kasteel.')+'Wanneer speelt dit verhaal?|lang geleden|vandaag§"Lang geleden" betekent: vroeger.|morgen',
]);
P({id:'L3.fictie',niv:3,dom:'L',sub:'fictie',naam:'Hoe voelt de hoofdpersoon zich?',
  uitleg:'Hoe iemand zich voelt, staat er vaak niet letterlijk. Kijk naar wat de persoon doet en zegt: huilen, lachen, trillen, stampen.'},[
 FRAG('Joris stampt met zijn voeten en gooit de deur dicht.')+'Hoe voelt Joris zich?|boos|blij§Wie blij is, gooit geen deur dicht.|moe',
 FRAG('Esra krijgt haar rapport. Ze springt een gat in de lucht.')+'Hoe voelt Esra zich?|blij|bang|verdrietig§Een gat in de lucht springen doe je van blijdschap.',
 FRAG('Met trillende knieën stapt Bram het podium op.')+'Hoe voelt Bram zich?|zenuwachtig|boos|verveeld§Trillende knieën passen bij spanning, niet bij verveling.',
 FRAG('Toen de hamster dood was, wilde Lieke niet meer eten.')+'Hoe voelt Lieke zich?|verdrietig|vrolijk|nieuwsgierig',
 FRAG('Max kijkt steeds naar de klok. Hij gaapt en zucht.')+'Hoe voelt Max zich?|verveeld|bang§Gapen en zuchten passen bij verveling.|trots',
 FRAG('"Kijk, dat heb ik helemaal zelf gemaakt!" zegt Yara en ze houdt de taart omhoog.')+'Hoe voelt Yara zich?|trots|jaloers|boos',
 FRAG('Ties kijkt naar de nieuwe fiets van zijn buurjongen. "Die wil ik ook," moppert hij.')+'Hoe voelt Ties zich?|jaloers|trots§Hij is niet trots, hij wil iets wat een ander heeft.|blij',
 FRAG('In het donkere bos hoort Ilse takken kraken. Ze houdt haar adem in.')+'Hoe voelt Ilse zich?|bang|vrolijk|verveeld',
]);
P({id:'L4.fictie',niv:4,dom:'L',sub:'fictie',naam:'Soorten verhalen: sprookje, fabel, gedicht',
  uitleg:'Een sprookje begint vaak met "Er was eens" en heeft toverij. Een fabel heeft dieren die praten en een les. Een gedicht heeft korte regels, vaak met rijm. Een informatieve tekst vertelt feiten.'},[
 FRAG('Er was eens een arme molenaar die een slimme kat had. De kat kon praten en droeg laarzen.')+'Wat voor tekst is dit?|een sprookje|een fabel§In een fabel praten dieren ook, maar "Er was eens" en toverlaarzen horen bij een sprookje.|een nieuwsbericht',
 FRAG('De haas lachte de schildpad uit. Maar de schildpad won de wedstrijd. Wie langzaam en volhoudend werkt, komt ook aan.')+'Wat voor tekst is dit?|een fabel|een sprookje§Er is geen toverij, wel een les met dieren: een fabel.|een gedicht',
 FRAG('De regen tikt / op het dak / ik lig in bed / en lach')+'Wat voor tekst is dit?|een gedicht|een verhaal§De korte regels laten zien dat het een gedicht is.|een recept',
 FRAG('Een egel heeft ongeveer 6000 stekels. Hij houdt een winterslaap van november tot maart.')+'Wat voor tekst is dit?|een informatieve tekst|een fabel§De egel praat niet en er is geen les; het zijn feiten.|een sprookje',
 FRAG('De vos zei tegen de raaf: "Wat zing je mooi!" De raaf opende zijn snavel en liet de kaas vallen. Pas op voor vleiers.')+'Wat is de les van deze fabel?|pas op voor mensen die je alleen maar complimentjes geven|raven kunnen mooi zingen§Dat zegt de vos alleen om de kaas te krijgen.|vossen houden van kaas',
 FRAG('Het was een donkere nacht. Lisa hoorde voetstappen op de trap. Wie kon dat zijn?')+'Wat voor verhaal is dit waarschijnlijk?|een spannend verhaal|een grappig verhaal|een sprookje§Er is geen "Er was eens" of toverij.',
 FRAG('Hoe maak je een vlieger? Pak twee stokjes en leg ze in een kruis.')+'Wat voor tekst is dit?|een instructie|een gedicht|een fabel',
 FRAG('In een land hier ver vandaan woonde een prinses die alles in goud veranderde wat ze aanraakte.')+'Waaraan zie je dat dit een sprookje is?|er is toverij en het speelt in een verzonnen land|er staan feiten in§Goud maken door aanraken is geen feit.|er praten dieren',
]);
P({id:'L5.fictie',niv:5,dom:'L',sub:'fictie',naam:'Opbouw van een verhaal: begin, probleem, oplossing',
  uitleg:'Een verhaal heeft meestal een begin (wie, waar, wanneer), een probleem of conflict, een spannend hoogtepunt en een oplossing of afloop. Zoek eerst het probleem: daar draait het verhaal om.'},[
 FRAG('Noor wil heel graag meedoen aan de musical, maar ze is bang om te zingen waar anderen bij zijn.')+'Wat is het probleem in dit verhaal?|Noor durft niet te zingen voor publiek|Noor kan niet dansen§Daar staat niets over.|er is geen musical',
 FRAG('Tijdens het kamp raakt Jesse de groep kwijt in het bos. Het wordt donker.')+'Welk deel van het verhaal is dit?|het probleem|de oplossing§Er is nog niets opgelost.|het einde',
 FRAG('Uiteindelijk vindt de hond de weg naar huis, en het hele gezin rent naar buiten.')+'Welk deel van het verhaal is dit?|de afloop|het begin§Het probleem is al opgelost: dit is het einde.|het probleem',
 FRAG('In een klein dorp aan zee woonde de twaalfjarige Ilias met zijn moeder.')+'Welk deel van het verhaal is dit?|het begin|het hoogtepunt|de afloop§Er wordt pas iemand voorgesteld.',
 FRAG('De bal rolt naar de rand van het dak. Nog één centimeter en hij valt naar beneden...')+'Welk deel van het verhaal is dit waarschijnlijk?|het spannende hoogtepunt|het begin§We zitten midden in de spanning.|de afloop',
 FRAG('Femke krijgt ruzie met haar beste vriendin. Op het eind maken ze het weer goed.')+'Wat is de oplossing in dit verhaal?|ze maken het weer goed|ze krijgen ruzie§Dat is het probleem, niet de oplossing.|Femke zoekt een nieuwe vriendin',
 FRAG('Het verhaal stopt als Kai op het punt staat de deur te openen. Wat erachter zit, lees je niet.')+'Hoe noem je zo\'n einde?|een open einde|een gesloten einde§Bij een gesloten einde weet je hoe het afloopt.|een begin',
 FRAG('Aan het eind van het boek is de schat gevonden, zijn de vrienden verzoend en gaat iedereen tevreden naar huis.')+'Hoe noem je zo\'n einde?|een gesloten einde|een open einde§Alles is opgelost: dat is een gesloten einde.|een hoogtepunt',
]);
P({id:'L6.fictie',niv:6,dom:'L',sub:'fictie',naam:'Wie vertelt het verhaal?',
  uitleg:'In een ik-verhaal vertelt een personage zelf ("ik"); je weet alleen wat die persoon weet. In een hij/zij-verhaal vertelt iemand buiten het verhaal. Let op: de verteller is niet hetzelfde als de schrijver.'},[
 FRAG('Ik keek door het raam en zag mijn broer wegfietsen. Waar ging hij zo laat nog heen?')+'Wie vertelt dit verhaal?|een ik-verteller|een hij-verteller§De verteller zegt "ik".|de broer§De broer fietst weg; hij vertelt niet.',
 FRAG('Ayla liep langzaam naar huis. Ze wist nog niet dat haar moeder een verrassing had.')+'Wat voor verteller is dit?|een zij-verteller die meer weet dan Ayla|een ik-verteller§Er staat nergens "ik".|Ayla zelf§Ayla weet het nog niet, dus zij kan dit niet vertellen.',
 FRAG('Ik keek door het raam en zag mijn broer wegfietsen.')+'Wie is de "ik" in dit fragment?|een personage in het verhaal|de schrijver van het boek§De ik-verteller is een verzonnen personage, niet de schrijver.|de lezer',
 FRAG('Ik weet niet wat Mila dacht. Ze keek alleen maar naar haar schoenen.')+'Waarom weet de verteller niet wat Mila dacht?|een ik-verteller kan niet in het hoofd van anderen kijken|Mila liegt§Er staat niet dat Mila liegt.|de schrijver is het vergeten',
 FRAG('Hoofdstuk 1 wordt verteld door Sem, hoofdstuk 2 door zijn zus Lin.')+'Wat is het effect van deze opbouw?|je ziet het verhaal door de ogen van twee personen|het verhaal wordt korter|je weet niet meer wie de hoofdpersoon is§Beiden zijn belangrijk; je leest juist twee kanten.',
 FRAG('Bas dacht dat niemand het gezien had. Maar achter het gordijn stond Nora, en zij had alles gezien.')+'Wat weet de lezer dat Bas niet weet?|dat Nora alles heeft gezien|dat Bas iets verkeerd deed|dat het gordijn dicht is§Dat is niet wat Bas mist.',
 FRAG('Ik ben Max, ik ben dertien en ik haat verhuizen.')+'Waarom kiest een schrijver vaak voor een ik-verteller?|de lezer leeft dan dichter mee met de hoofdpersoon|zo kan de lezer alles weten§Bij een ik-verteller weet je juist minder.|het is makkelijker te lezen',
 FRAG('Het was een gewone dinsdag in het dorp. De bakker bakte brood, de juf fietste naar school en in huize Jansen werd geruzied.')+'Wat voor verteller is dit?|een alwetende verteller die overal kan kijken|een ik-verteller|de bakker§De bakker wordt genoemd, maar vertelt niet.',
]);
P({id:'L7.fictie',niv:7,dom:'L',sub:'fictie',naam:'Genres: thriller, fantasy, historische roman en meer',
  uitleg:'Een genre is een soort verhaal met vaste kenmerken. Thriller: spanning en gevaar. Fantasy: een magische wereld. Sciencefiction: de toekomst en techniek. Historische roman: speelt in het verleden met echte geschiedenis. Detective: een misdaad die wordt opgelost.'},[
 FRAG('In het jaar 2190 ontdekt een ruimteschip een planeet waar de lucht ademend lijkt te leven.')+'Bij welk genre past dit?|sciencefiction|fantasy§Fantasy heeft magie; hier gaat het om toekomst en ruimtevaart.|historische roman',
 FRAG('Amsterdam, 1943. Elf-jarige Hanna moet onderduiken op een zolder in de Jordaan.')+'Bij welk genre past dit?|historische roman|sciencefiction|detective',
 FRAG('Met een zwaai van zijn staf liet de elfenprins de rivier stilstaan.')+'Bij welk genre past dit?|fantasy|sciencefiction§Een toverstaf en elfen zijn magie, geen techniek.|thriller',
 FRAG('Inspecteur De Wit bekeek de voetafdrukken bij het raam. De dader moest linkshandig zijn.')+'Bij welk genre past dit?|detective|fantasy|historische roman',
 FRAG('Ze hoorde de sleutel in het slot draaien. Niemand anders had een sleutel. Ze greep haar telefoon: geen bereik.')+'Bij welk genre past dit?|thriller|sprookje|sciencefiction',
 FRAG('Lars schrijft in zijn dagboek over zijn eerste verliefdheid en de ruzies met zijn ouders.')+'Bij welk genre past dit?|realistische (jeugd)roman|fantasy§Er is geen magie.|detective',
 'Wat is een kenmerk van een <b>thriller</b>?|spanning: de hoofdpersoon is in gevaar|er komen altijd draken in voor§Dat past bij fantasy.|het speelt altijd in de toekomst',
 'Wat maakt een roman <b>historisch</b>?|het speelt in een echt bestaande periode uit het verleden|het is heel oud geschreven§Een historische roman kan pas vorig jaar geschreven zijn.|alles is echt gebeurd§De personages zijn vaak verzonnen.',
]);
P({id:'L8.fictie',niv:8,dom:'L',sub:'fictie',naam:'Personages: karakter en motieven',
  uitleg:'Een rond personage heeft meerdere kanten en verandert in het verhaal. Een vlak personage heeft één eigenschap en verandert niet. Het motief van een personage is de reden waarom het iets doet. Leid het karakter af uit wat iemand doet en zegt.'},[
 FRAG('Aan het begin is Jonas een egoïst die alleen aan zichzelf denkt. Na de brand helpt hij de buren hun huis op te bouwen.')+'Wat voor personage is Jonas?|een rond personage, want hij verandert|een vlak personage§Een vlak personage verandert niet; Jonas wel.|een bijfiguur',
 FRAG('De gemene stiefmoeder is in het hele sprookje alleen maar gemeen.')+'Wat voor personage is de stiefmoeder?|een vlak personage|een rond personage§Ze heeft maar één kant en verandert niet.|de verteller',
 FRAG('Hamid steelt een brood, omdat zijn kleine zusje al twee dagen niets heeft gegeten.')+'Wat is het motief van Hamid?|hij wil zijn zusje te eten geven|hij houdt van stelen§Er staat een reden bij: zijn zusje heeft honger.|hij heeft zelf honger',
 FRAG('"Natuurlijk help ik je," zei Vera met een glimlach. Toen hij weg was, gooide ze zijn huiswerk in de prullenbak.')+'Wat leer je over het karakter van Vera?|ze doet aardig, maar is onbetrouwbaar|ze is behulpzaam§Wat ze doet, spreekt haar woorden tegen.|ze is vergeetachtig',
 FRAG('De oude visser praat weinig. Maar elke ochtend legt hij een vis bij de deur van de weduwe.')+'Welke eigenschap past het best bij de visser?|zorgzaam, zonder het te laten merken|onvriendelijk§Hij praat weinig, maar zijn daad laat iets anders zien.|lui',
 'Wat is een <b>antagonist</b>?|de tegenstander van de hoofdpersoon|de hoofdpersoon zelf§Dat is de protagonist.|de verteller',
 FRAG('Liv liegt tegen haar ouders over het feest, omdat ze bang is dat ze anders haar vrienden kwijtraakt.')+'Wat is het motief van Liv?|ze wil haar vrienden niet kwijtraken|ze wil haar ouders pesten|ze vergeet de waarheid',
 'Hoe leer je het karakter van een personage in een goed verhaal meestal kennen?|door wat het doet en zegt|doordat de verteller het precies opsomt§Dat kan, maar sterker is laten zien ("show, don\'t tell").|door de titel van het boek',
]);
P({id:'L9.fictie',niv:9,dom:'L',sub:'fictie',naam:'Tijd en perspectief in een roman',
  uitleg:'Chronologisch vertellen: in de volgorde waarin het gebeurde. Flashback (terugblik): een sprong naar het verleden. Vooruitwijzing: een hint naar wat later komt. Personaal perspectief: hij/zij-vertelling, maar je kijkt mee door de ogen van één personage.'},[
 FRAG('Terwijl ze naar het graf keek, dacht ze terug aan die zomer van 1998, toen ze samen op de dijk zaten.')+'Welke tijdsprong zie je hier?|een flashback (terugblik)|een vooruitwijzing§Ze denkt terug, dus het gaat naar het verleden.|chronologisch vertellen',
 FRAG('Hij zette de koffer bij de deur. Hij wist toen nog niet dat hij hem nooit meer zou openen.')+'Hoe heet dit procedé?|een vooruitwijzing|een flashback§Er wordt vooruit gekeken naar later.|een open einde',
 FRAG('Het boek begint met de begrafenis van de hoofdpersoon en vertelt daarna hoe het zover kwam.')+'Hoe is dit verhaal opgebouwd?|niet-chronologisch: het einde staat aan het begin|chronologisch§Dan zou het met de geboorte of het begin beginnen.|met een open einde',
 FRAG('Emma keek naar de lege stoel. Zou hij nog komen? Ze had hem toch duidelijk gezegd dat het belangrijk was.')+'Welk perspectief is dit?|personaal: zij-vorm, maar je kijkt mee met Emma|ik-perspectief§Er staat geen "ik".|alwetend: de verteller weet alles§Je weet alleen wat Emma denkt.',
 'Wat is het verschil tussen <b>vertelde tijd</b> en <b>verteltijd</b>?|vertelde tijd is hoe lang het verhaal in de werkelijkheid duurt; verteltijd is hoe lang het lezen duurt|het is hetzelfde§Een roman van 300 bladzijden kan over 40 jaar gaan.|verteltijd is de tijd waarin de schrijver leefde',
 FRAG('Toen werd het winter. En lente. En weer winter. Pas drie jaar later zag hij haar terug.')+'Wat doet de schrijver hier met de tijd?|een tijdsversnelling: veel tijd in een paar zinnen|een tijdvertraging§Hier gaan juist jaren voorbij in één regel.|een flashback',
 FRAG('Het gesprek duurde maar één minuut, maar de schrijver besteedt er vier bladzijden aan, met elke gedachte en elk gebaar.')+'Wat doet de schrijver hier?|een tijdvertraging: kort moment, veel tekst|een tijdsprong|een tijdsversnelling§Er wordt juist uitgebreid verteld.',
 'Waarom gebruikt een schrijver een <b>onbetrouwbare ik-verteller</b>?|de lezer moet zelf ontdekken dat de verteller de werkelijkheid verdraait|om het verhaal korter te maken|omdat de schrijver liegt§De verteller is verzonnen; de schrijver kiest dit bewust.',
]);
P({id:'L10.fictie',niv:10,dom:'L',sub:'fictie',naam:'Thema, motief en titel interpreteren',
  uitleg:'Het thema is het abstracte onderwerp waar het verhaal over gaat (bijv. eenzaamheid, schuld, vriendschap). Een motief is een element dat steeds terugkomt en het thema ondersteunt (bijv. een kapotte klok voor stilstaande tijd). Een titel verwijst vaak naar het thema.'},[
 FRAG('Een jongen verliest zijn vader. In het boek komen steeds lege stoelen, stille kamers en ongelezen brieven voor.')+'Wat is het thema?|rouw en gemis|meubels§De lege stoelen zijn motieven, niet het thema.|brieven schrijven',
 FRAG('Een jongen verliest zijn vader. In het boek komen steeds lege stoelen, stille kamers en ongelezen brieven voor.')+'Wat zijn de lege stoelen?|een motief dat het gemis zichtbaar maakt|het thema§Het thema is abstract (gemis); de stoel is een concreet, terugkerend beeld.|de titel',
 'Wat is het verschil tussen <b>onderwerp</b> en <b>thema</b> van een roman?|het onderwerp is concreet (een meisje vlucht uit Syrië), het thema abstract (ontheemding)|er is geen verschil|het thema is de titel§De titel kan naar het thema verwijzen, maar is het niet.',
 FRAG('In de roman "Het Bittere Kruid" (Marga Minco) overleeft de ik-figuur als enige van haar familie de Jodenvervolging.')+'Welk thema past het best?|verlies en schuldgevoel van de overlevende|oorlogstechniek§Het gaat om de beleving, niet om techniek.|reizen',
 FRAG('In een verhaal over een oude vrouw die haar geheugen verliest, blijft de klok in haar kamer steeds op tien over drie staan.')+'Wat betekent die stilstaande klok waarschijnlijk?|haar tijd en herinneringen staan stil of raken zoek|de klok is kapot en moet gemaakt worden§Dat is de letterlijke lezing; in fictie heeft zo\'n detail vaak een diepere betekenis.|het verhaal speelt om tien over drie',
 'Wat is een <b>leidmotief</b>?|een motief dat steeds terugkomt en het hele verhaal verbindt|het belangrijkste personage|de reden waarom een personage iets doet§Dat is het motief van een personage, een andere betekenis van "motief".',
 FRAG('Een roman heet "De avonden" en gaat over een jonge man die zijn dagen doelloos doorbrengt.')+'Waar verwijst de titel waarschijnlijk naar?|de leegte en sleur van het bestaan|een tijdstip§Letterlijk wel, maar de titel zegt iets over het thema: verveling en zinloosheid.|de schrijver werkte \'s avonds',
 FRAG('Op de eerste en de laatste bladzijde van het boek staat de hoofdpersoon op hetzelfde perron.')+'Hoe noem je deze opbouw, en wat kan het betekenen?|cyclische opbouw: er is niets veranderd, of hij is wel veranderd en ziet hetzelfde anders|chronologische opbouw|een flashback§Er wordt niet teruggesprongen; begin en eind spiegelen elkaar.',
]);
P({id:'L11.fictie',niv:11,dom:'L',sub:'fictie',naam:'Poëzie lezen: klank, beeld en vorm',
  uitleg:'Rijm: gelijke klanken (eindrijm aan het eind van regels, beginrijm/alliteratie bij gelijke beginklanken). Enjambement: een zin loopt door over het einde van de regel. Metafoor: iets wordt met een ander woord benoemd zonder "als". Vergelijking: met "als" of "zoals". Personificatie: iets levenloos krijgt menselijke eigenschappen.'},[
 FRAG('De wind / fluistert mijn naam / door de kieren van het huis')+'Welk stijlmiddel zie je in "de wind fluistert"?|personificatie|vergelijking§Er staat geen "als" of "zoals".|alliteratie',
 FRAG('Haar ogen waren meren / waarin ik verdronk')+'Welk stijlmiddel is "haar ogen waren meren"?|metafoor|vergelijking§Bij een vergelijking staat "als": haar ogen waren als meren.|personificatie',
 FRAG('Ik ging / naar buiten en zag / hoe de zon / onderging')+'Hoe heet het dat de zin over de regels doorloopt?|enjambement|eindrijm|refrein§Een refrein is een regel die terugkomt.',
 FRAG('Wie wind zaait, zal storm oogsten')+'Welke klankherhaling zit in "wie wind"?|alliteratie (beginrijm)|eindrijm§Eindrijm is gelijke klank aan het eind van regels.|assonantie',
 FRAG('Zijn hart was zo koud als ijs')+'Welk stijlmiddel is dit?|vergelijking|metafoor§Er staat "als": dan is het een vergelijking.|ironie',
 'Wat is een <b>sonnet</b>?|een gedicht van veertien regels, meestal een octaaf en een sextet met een wending (volta)|een gedicht zonder rijm|een lang verhalend gedicht§Dat is een epos of ballade.',
 FRAG('Het is te laat. Het is te laat. / Het licht gaat uit. Het is te laat.')+'Wat is het effect van de herhaling?|het benadrukt het gevoel van onomkeerbaarheid en wanhoop|het maakt het gedicht vrolijker|de dichter wist niets anders te bedenken§Herhaling is in poëzie vrijwel altijd een bewuste keuze.',
 FRAG('Een gedicht beschrijft in de eerste strofe een bloeiende tuin en in de laatste dezelfde tuin, verwilderd en leeg.')+'Wat doet de dichter hier?|een contrast maken dat vergankelijkheid laat zien|een tuin beschrijven voor tuiniers§Het gaat niet om tuinieren maar om wat de tuin symboliseert.|een flashback maken',
]);
P({id:'L12.fictie',niv:12,dom:'L',sub:'fictie',naam:'Literatuurgeschiedenis: stromingen herkennen',
  uitleg:'Middeleeuwen: ridders, heiligen, moraal (Karel ende Elegast). Renaissance: klassieke oudheid, de mens centraal (Hooft, Vondel). Verlichting: rede en opvoeding. Romantiek: gevoel, natuur, verlangen. Realisme/naturalisme: het gewone of harde leven, mens bepaald door milieu (Couperus). Tachtigers: "de allerindividueelste expressie". Modernisme en na 1945: experiment, oorlog, twijfel (Mulisch, Hermans, Reve). Postmodernisme: spel met vorm en werkelijkheid.'},[
 FRAG('Een ridder krijgt van een engel opdracht om te gaan stelen bij nacht, met koning Karel.')+'Bij welke periode past deze tekst?|Middeleeuwen|Romantiek§Ridders, engelen en een religieuze opdracht passen bij de middeleeuwen.|Postmodernisme',
 FRAG('De dichter bezingt de goden van Olympus en de schoonheid van de mens in strenge, klassieke versvormen.')+'Bij welke stroming past dit?|Renaissance|Naturalisme§Het naturalisme beschrijft juist het harde, gewone leven.|Middeleeuwen',
 FRAG('Eenzaam dwaalt de dichter door het maanverlichte woud, vol verlangen naar een geliefde die hij nooit zal bereiken.')+'Bij welke stroming past dit?|Romantiek|Verlichting§De Verlichting stelt de rede centraal, niet het gevoel.|Realisme',
 FRAG('De roman laat zien hoe een familie langzaam ten onder gaat, bepaald door erfelijkheid en omgeving, beschreven tot in het kleinste detail.')+'Bij welke stroming past dit?|Naturalisme|Romantiek|Renaissance§Erfelijkheid en milieu als lot zijn typisch naturalistisch.',
 '"Kunst is de allerindividueelste expressie van de allerindividueelste emotie." Bij welke beweging hoort deze uitspraak?|de Tachtigers|de Verlichting§De Verlichting draait om de rede en het algemeen nut, niet om individuele emotie.|de middeleeuwen',
 FRAG('De schrijver onderbreekt zijn eigen roman om de lezer te vertellen dat het personage verzonnen is, en twijfelt of hij het boek wel moet afmaken.')+'Bij welke stroming past dit?|Postmodernisme|Realisme§Een realist probeert de illusie van werkelijkheid juist vast te houden.|Romantiek',
 FRAG('Na de oorlog schrijven auteurs over schuld, morele twijfel en de onmogelijkheid om te weten wie goed en fout was.')+'Bij welke periode past dit?|de naoorlogse literatuur (Hermans, Mulisch)|de Renaissance|de middeleeuwen§In de middeleeuwen was goed en kwaad juist heel duidelijk.',
 FRAG('Een toneelstuk wil het volk leren verstandig en deugdzaam te leven; gevoelens moeten wijken voor de rede.')+'Bij welke stroming past dit?|Verlichting|Romantiek§De Romantiek zet juist het gevoel boven de rede.|Postmodernisme',
]);

// ----- argumentatie: extra leerdoelen bij kritisch lezen -----
P({id:'L9.drogreden',niv:9,dom:'L',sub:'kritisch',naam:'Drogredenen herkennen (1)',tag:'mening',
  uitleg:'Een drogreden is een argument dat overtuigend lijkt, maar niet deugt. Persoonlijke aanval: je valt de persoon aan in plaats van het argument. Overhaaste generalisatie: één of twee voorbeelden gelden voor iedereen. Beroep op autoriteit: iemand zegt het, dus het is waar (terwijl die persoon geen deskundige is). Beroep op de massa: iedereen doet het, dus het is goed.'},[
 '"Je kunt niet serieus nemen wat hij over het klimaat zegt; hij rijdt zelf in een dikke auto." Welke drogreden is dit?|persoonlijke aanval|overhaaste generalisatie§Er wordt niet veralgemeniseerd; de persoon wordt aangevallen.|beroep op de massa',
 '"Mijn buurjongen haalde zonder huiswerk te maken een zes. Huiswerk is dus overbodig." Welke drogreden is dit?|overhaaste generalisatie|persoonlijke aanval|beroep op autoriteit§Er wordt geen deskundige genoemd.',
 '"Deze crème werkt echt, want een bekende voetballer gebruikt hem ook." Welke drogreden is dit?|beroep op een ondeskundige autoriteit|overhaaste generalisatie|persoonlijke aanval§Niemand wordt aangevallen.',
 '"Iedereen in mijn klas heeft die app, dus hij moet wel goed zijn." Welke drogreden is dit?|beroep op de massa|persoonlijke aanval|cirkelredenering§Er wordt niet in een kringetje geredeneerd, maar verwezen naar wat iedereen doet.',
 '"Alle Italianen zijn goede koks; ik heb er vorige zomer twee ontmoet die heerlijk kookten." Wat is er mis met deze redenering?|twee voorbeelden zijn te weinig om iets over alle Italianen te zeggen|niets, het is een sterk argument§Twee voorbeelden zeggen niets over miljoenen mensen.|er wordt een autoriteit genoemd',
 '"Volgens een hoogleraar voedingskunde is te veel suiker slecht voor je tanden." Is dit een drogreden?|nee: dit is een terecht beroep op een deskundige|ja: een beroep op autoriteit is altijd fout§Een beroep op een echte deskundige op zijn eigen vakgebied is een redelijk argument.|ja: persoonlijke aanval',
 '"Wat weet jij nou van politiek? Je bent pas zestien." Welke drogreden is dit?|persoonlijke aanval|beroep op de massa|overhaaste generalisatie',
 '"Miljoenen mensen kijken dat programma, dus het is van hoge kwaliteit." Welke drogreden is dit?|beroep op de massa|beroep op autoriteit§Er wordt geen deskundige genoemd, maar een grote groep.|persoonlijke aanval',
]);
P({id:'L10.argumentatie',niv:10,dom:'L',sub:'kritisch',naam:'Soorten argumenten en hun zwakke plek',tag:'mening',
  uitleg:'Argumentatie op basis van oorzaak en gevolg (A leidt tot B), voor- en nadelen, vergelijking (net als bij X), voorbeeld (bij Y ging het zo), gezag (een deskundige zegt het) of kenmerk/eigenschap. Elke soort heeft een kritische vraag: klopt het verband? Is de vergelijking terecht? Is het voorbeeld representatief? Is de deskundige echt deskundig?'},[
 '"In Denemarken werkt de suikertaks goed, dus zal hij ook in Nederland werken." Op welk type argument berust dit?|vergelijking|oorzaak en gevolg§Het argument vergelijkt twee landen.|gezag',
 '"In Denemarken werkt de suikertaks goed, dus zal hij ook in Nederland werken." Wat is de kritische vraag?|zijn de situaties in Denemarken en Nederland wel vergelijkbaar?|is Denemarken een groot land?§De grootte is niet het punt; het gaat om relevante overeenkomsten.|wie heeft dit gezegd?',
 '"Als we de snelheid verlagen naar 100 km per uur, daalt de uitstoot van stikstof." Op welk type argument berust dit?|oorzaak en gevolg|voorbeeld|gezag',
 '"Volgens het RIVM is luchtvervuiling een groot gezondheidsrisico." Op welk type argument berust dit?|gezag (deskundigheid)|vergelijking|voorbeeld§Er wordt geen voorbeeld gegeven, maar een instantie aangehaald.',
 '"Neem mijn opa: die rookte zijn hele leven en werd negentig. Roken is dus niet zo slecht." Wat is de zwakke plek?|één voorbeeld is niet representatief|de opa is geen deskundige§Dat speelt niet; het gaat om de bewijskracht van één geval.|het is een vergelijking',
 '"Als we tablets toestaan in de klas, gaan leerlingen gamen, dan halen ze lagere cijfers, en uiteindelijk vinden ze geen baan." Welke redeneerfout dreigt hier?|hellend vlak: een keten van steeds onwaarschijnlijkere gevolgen|beroep op autoriteit|persoonlijke aanval§Niemand wordt aangevallen.',
 '"Een goede docent is geduldig. Mevrouw Bakker is erg geduldig. Dus is zij een goede docent." Wat is er mis?|geduld is nodig, maar niet genoeg om een goede docent te zijn|er is niets mis§Uit één noodzakelijk kenmerk volgt niet dat het geheel klopt.|het is een persoonlijke aanval',
 '"Het is beter om voor de toets gespreid te leren: dan onthoud je meer en heb je minder stress." Welk type argumentatie is dit?|voordelen noemen (pragmatische argumentatie)|vergelijking|gezag',
]);
P({id:'L11.drogreden',niv:11,dom:'L',sub:'kritisch',naam:'Drogredenen herkennen (2)',tag:'mening',
  uitleg:'Stroman: het standpunt van de ander overdrijven of verdraaien en dat dan aanvallen. Vals dilemma: doen alsof er maar twee keuzes zijn. Cirkelredenering: de conclusie zit al in het argument. Hellend vlak: een kleine stap leidt volgens de spreker onvermijdelijk tot een ramp. Bewijslast verschuiven: de ander moet bewijzen dat jij ongelijk hebt.'},[
 '"Mijn tegenstander wil minder vlees eten. Hij wil dus dat alle boeren failliet gaan!" Welke drogreden is dit?|stroman|vals dilemma§Er worden geen twee opties gegeven; het standpunt wordt verdraaid.|cirkelredenering',
 '"Je bent voor ons of je bent tegen ons." Welke drogreden is dit?|vals dilemma|stroman|hellend vlak',
 '"Deze website is betrouwbaar, want op de website staat dat alle informatie klopt." Welke drogreden is dit?|cirkelredenering|beroep op de massa|stroman',
 '"Als we het blowen op schoolpleinen gedogen, gebruikt over vijf jaar de halve school harddrugs." Welke drogreden is dit?|hellend vlak|vals dilemma§Er wordt geen keuze tussen twee opties voorgesteld, maar een keten van gevolgen.|cirkelredenering',
 '"Bewijs maar eens dat spoken niet bestaan!" Welke drogreden is dit?|verschuiven van de bewijslast|persoonlijke aanval|stroman',
 '"Na de invoering van de nieuwe rector daalden de cijfers. Die rector is dus een slechte leider." Welke fout is dit?|onterecht oorzakelijk verband: na iets betekent niet door iets|stroman|vals dilemma§Er worden geen twee opties gesteld.',
 '"Of we bouwen meer snelwegen, of de economie stort in." Welke drogreden is dit?|vals dilemma|hellend vlak§Er wordt geen keten van stappen geschetst, maar slechts twee opties.|cirkelredenering',
 '"Hij is de beste kandidaat, omdat er niemand beter is dan hij." Welke drogreden is dit?|cirkelredenering|vals dilemma|beroep op de massa',
]);
P({id:'L12.argumentatie',niv:12,dom:'L',sub:'kritisch',naam:'Argumentatiestructuur en weerlegging analyseren',tag:'mening',
  uitleg:'Enkelvoudige argumentatie: één argument. Meervoudige (nevenschikkende) argumentatie: meerdere argumenten die elk los het standpunt steunen. Onderschikkende argumentatie: een argument wordt zelf weer onderbouwd (subargument). Een weerlegging bestrijdt een tegenargument. Een toegeving erkent een tegenargument maar houdt het standpunt overeind ("weliswaar…, maar").'},[
 '"Er moet een vleestaks komen, want vleesproductie belast het klimaat sterk. De veehouderij stoot namelijk veel methaan uit." Welke structuur heeft deze argumentatie?|onderschikkend: het tweede argument onderbouwt het eerste|nevenschikkend: twee losse argumenten§Het tweede argument steunt niet het standpunt direct, maar het eerste argument.|enkelvoudig',
 '"Thuiswerken is goed: je bespaart reistijd, je hebt minder afleiding en het is beter voor het milieu." Welke structuur is dit?|nevenschikkend (meervoudig)|onderschikkend§De drie argumenten steunen elk los het standpunt.|enkelvoudig',
 '"Weliswaar kost de nieuwe dijk veel geld, maar de schade van een overstroming is vele malen groter." Wat doet de schrijver?|een tegenargument toegeven en het daarna ontkrachten|een nieuw standpunt innemen§Het standpunt blijft hetzelfde.|een persoonlijke aanval',
 '"Critici zeggen dat de maatregel de vrijheid inperkt. Dat is onjuist: niemand wordt iets verboden; er wordt alleen een prijs aan gekoppeld." Wat doet de schrijver?|een tegenargument weerleggen|een argument geven voor het standpunt van de critici|een voorbeeld geven§Er staat geen voorbeeld; het tegenargument wordt bestreden.',
 '"Je kunt beter met het OV gaan, want het is goedkoper." Welk onuitgesproken argument (verzwegen premisse) zit hierachter?|je moet de goedkoopste manier kiezen|het OV is altijd op tijd§Daar zegt het argument niets over.|auto\'s zijn verboden',
 '"Hij heeft een rijbewijs, dus hij mag autorijden." Welke verzwegen premisse maakt dit argument geldig?|wie een rijbewijs heeft, mag autorijden|hij heeft een auto§Een auto hebben is iets anders dan mogen rijden.|hij is ouder dan achttien',
 'Een betoog noemt drie argumenten voor, en eindigt met: "Natuurlijk zijn er ook bezwaren, maar die wegen niet op tegen de voordelen." Wat ontbreekt er voor een sterke afweging?|de bezwaren worden niet genoemd en niet weerlegd|er zijn te veel argumenten§Drie argumenten is prima.|er staat geen standpunt',
 'Wat is het verschil tussen een <b>pragmatisch</b> en een <b>principieel</b> argument?|pragmatisch: wijst op gevolgen of nut; principieel: beroept zich op waarden of rechten|pragmatisch is altijd sterker§Geen van beide is altijd sterker.|principieel is een drogreden',
]);
