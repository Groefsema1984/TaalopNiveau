// ===== Creatief schrijven (kerndoel 3B en 5A, Stb. 2026, 198) — ronde 10, 14-12-2026 =====
// Niveau 3-8 (groep 5 tot en met klas 2): 4 creatieve opdrachten per niveau, elk met voorbeeld, checklist,
// minimaal aantal woorden en een meerkeuzevraag over de aanpak (alleen die komt in toetsen). Zelfde stappen als
// de schrijfopdrachten: plannen, schrijven, nakijken, terugkijken. Niets wordt bewaard (anoniem door ontwerp).
// Bij gedichten (gedicht:true) slaat de app-check hoofdletters en punten over: in een gedicht mag dat anders.
// Voorbeelden zijn zelf geschreven; sprookjes en fabels (Roodkapje, De drie biggetjes, De haas en de schildpad) zijn
// vrij van rechten.
(function(){
  const G=o=>Object.assign(o,{gedicht:true});
  const CR=(niv,naam,uitleg,taken)=>OPDRACHT({id:`Z${niv}.creatief`,niv,sub:'schrijven',naam,uitleg,kdExtra:['3B','5A']},taken);

  CR(3,'Creatief schrijven: elfje, gesprek en een ander einde',
   'Bij creatief schrijven verzin je zelf iets. Je kiest je woorden met zorg. Zo ziet de lezer het voor zich. Bekijk eerst het voorbeeld en schrijf dan je eigen tekst.',[
   G(OPS(`Schrijf een elfje over een seizoen. Een elfje heeft vijf regels en elf woorden: 1, 2, 3, 4 en 1 woord.`,
    `Herfst<br>bladeren vallen<br>ze dwarrelen rond<br>ik spring er middenin<br>heerlijk`,
    [`Mijn elfje heeft vijf regels.`,`Ik gebruik precies elf woorden: 1, 2, 3, 4 en 1.`,`Elke regel gaat over hetzelfde onderwerp.`,`Het laatste woord zegt wat ik ervan vind of voel.`],11,
    `Hoeveel woorden heeft een elfje?|elf|vijf§Een elfje heeft vijf regels, maar elf woorden.|tien§Tel maar: 1 + 2 + 3 + 4 + 1 = 11.|twaalf§Een elfje heeft er één minder: elf.`)),
   OPS(`Een kat en een muis praten met elkaar. Schrijf wat ze tegen elkaar zeggen.`,
    `De kat zegt: "Kom eens uit je holletje, kleine muis."<br>De muis zegt: "Nee hoor, dan eet je me op!"<br>De kat zegt: "Ik heb net gegeten. Ik wil alleen spelen."<br>De muis zegt: "Dat zeg je elke keer!"`,
    [`Ik schrijf wie er praat.`,`Wat iemand zegt, zet ik tussen aanhalingstekens.`,`Na "zegt" zet ik een dubbele punt.`,`De kat en de muis zeggen allebei minstens twee keer iets.`],25,
    `Wat zet je om de woorden die iemand zegt?|aanhalingstekens|haakjes§Haakjes gebruik je voor iets extra's, niet voor wat iemand zegt.|komma's§Een komma zet je in een zin, niet om iemands woorden heen.|sterretjes§Sterretjes horen niet in een verhaal.`),
   OPS(`Bedenk een ander einde voor het sprookje van Roodkapje. Begin bij het moment dat de wolf in het bed van oma ligt.`,
    `Roodkapje kwam binnen en keek naar het bed. "Oma, wat hebt u grote oren!" zei ze. Toen zag ze de staart van de wolf onder de deken. Snel rende ze naar buiten en riep de jager. De jager joeg de wolf het bos uit. Oma zat veilig in de kast. Samen aten ze de koek uit het mandje op.`,
    [`Mijn einde begint waar de wolf in het bed van oma ligt.`,`Er gebeurt iets anders dan in het echte sprookje.`,`Het probleem wordt op een nieuwe manier opgelost.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],35,
    `Wat doe je als je een ander einde schrijft?|je laat het verhaal anders aflopen|je schrijft het hele verhaal over§Het begin blijft hetzelfde. Alleen het einde verandert.|je verandert alleen de titel§Dan is het einde nog steeds hetzelfde.|je haalt de hoofdpersoon weg§Roodkapje blijft gewoon in het verhaal.`),
   OPS(`Beschrijf een dier met vergelijkingen. Gebruik "zo ... als" of "als een".`,
    `Mijn hamster is zo zacht als een wolkje. Hij is zo snel als de wind als hij door zijn tunnel rent. Zijn oogjes zijn zo zwart als drop. Als hij slaapt, ligt hij opgerold als een balletje.`,
    [`Ik beschrijf één dier.`,`Ik gebruik minstens drie vergelijkingen met "zo ... als" of "als een".`,`Mijn vergelijkingen passen bij het dier.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],25,
    `Welke zin is een vergelijking?|Mijn kat is zo zacht als een kussen.|Mijn kat heet Minoes.§Dat is een naam, geen vergelijking.|Mijn kat ligt op de bank.§Hier vergelijk je niets met iets anders.|Mijn kat eet twee keer per dag.§Dat is een feit, geen vergelijking.`)
  ]);

  CR(4,'Creatief schrijven: naamgedicht, ik-verhaal en spanning',
   'Bij creatief schrijven kies je zelf hoe je iets vertelt. Als gedicht, als verhaal of door de ogen van een ander. Lees eerst het voorbeeld. Kijk hoe de schrijver de lezer nieuwsgierig maakt.',[
   G(OPS(`Schrijf een acrostichon met het woord ZOMER of WINTER. De eerste letters van je regels vormen samen het woord.`,
    `<b>Z</b>on op mijn gezicht<br><b>O</b>p het strand met een emmer<br><b>M</b>et mijn voeten in de zee<br><b>E</b>en ijsje dat smelt<br><b>R</b>ennen tot de avond valt`,
    [`De eerste letters van mijn regels vormen samen het woord.`,`Ik gebruik voor elke letter één regel.`,`Elke regel past bij het woord.`,`Ik lees mijn gedicht hardop en kijk of het lekker loopt.`],12,
    `Wat is een acrostichon?|een gedicht waarin de eerste letters samen een woord vormen|een gedicht waarin elke regel rijmt§Rijmen mag, maar bij een acrostichon gaat het om de eerste letters.|een gedicht van precies elf woorden§Dat is een elfje.|een gedicht dat je achterstevoren leest§Je leest het gewoon van boven naar beneden.`)),
   OPS(`Je bent een oude fiets. Vertel in de ik-vorm wat je allemaal meemaakt.`,
    `Ik ben een oude blauwe fiets. Elke ochtend brengt Noor mij naar school. Mijn bel doet het niet meer, maar mijn trappers wel. Als het regent, sta ik nat in het fietsenrek. Ik droom van een nieuwe ketting.`,
    [`Ik schrijf in de ik-vorm, alsof ik de fiets ben.`,`Ik vertel wat de fiets ziet, voelt of meemaakt.`,`Ik gebruik minstens één gevoel of wens van de fiets.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],30,
    `Je schrijft een verhaal in de ik-vorm. Jij bent de fiets. Wie is dan de ik?|de fiets|de schrijver van het boek§In dit verhaal doe je alsof je de fiets bent.|de juf of de meester§Die komt niet in het verhaal voor.|het meisje op de fiets§Zij rijdt op de fiets, maar de fiets vertelt.`),
   OPS(`Schrijf het begin van een spannend verhaal. Zorg dat de lezer verder wil lezen.`,
    `Het was donker op zolder. Tim hoorde iets kraken achter de oude kast. Hij hield zijn adem in. Langzaam ging de kastdeur open, heel langzaam. En toen zag hij twee gele ogen.`,
    [`Ik begin meteen met iets spannends.`,`Ik vertel wat de hoofdpersoon hoort, ziet of voelt.`,`Ik gebruik korte zinnen om het spannend te maken.`,`Ik stop op een moment dat de lezer verder wil lezen.`],30,
    `Hoe maak je een begin spannend?|je laat iets geheimzinnigs gebeuren|je vertelt meteen hoe het afloopt§Dan hoeft de lezer niet meer verder te lezen.|je begint met het weerbericht§Dat is meestal niet spannend.|je schrijft alleen heel lange zinnen§Korte zinnen maken een tekst juist spannender.`),
   G(OPS(`Schrijf een gedicht van vier regels over de winter. Laat regel 2 en regel 4 rijmen.`,
    `De sneeuw valt zacht op straat,<br>de lucht is grijs en wit.<br>Ik bouw een sneeuwpop met een hoed<br>die op een stoepje zit.`,
    [`Mijn gedicht heeft vier regels.`,`Regel 2 en regel 4 rijmen.`,`Alle regels gaan over de winter.`,`Ik lees het hardop en luister of het lekker klinkt.`],16,
    `Welk woord rijmt op <b>wit</b>?|zit|wat§Wat en wit beginnen hetzelfde, maar ze rijmen niet.|wind§Wind begint met een w, maar rijmt niet op wit.|wol§Wol rijmt niet: de klank aan het eind is anders.`))
  ]);

  CR(5,'Creatief schrijven: beeldspraak, gesprek en een ander einde',
   'Bij creatief schrijven kies je een vorm die past. In een gedicht kun je beeldspraak gebruiken: de zon lacht. In een gesprek laat je mensen om de beurt praten, met aanhalingstekens. Bekijk eerst het voorbeeld. Wat maakt het goed?',[
   G(OPS(`Schrijf een kort gedicht waarin de wind dingen doet die een mens doet.`,
    `De wind fluit door de straten.<br>Hij rukt aan mijn jas<br>en gooit de bladeren omhoog.<br>Dan gaat hij liggen in het gras.`,
    [`De wind doet in mijn gedicht dingen die een mens doet.`,`Ik gebruik minstens drie werkwoorden die bij een mens passen.`,`Mijn gedicht heeft minstens vier regels.`,`Ik lees het hardop en kijk of elk woord nodig is.`],16,
    `Welke zin is beeldspraak?|De zon lacht naar ons.|De zon schijnt fel.§Dat is gewoon wat de zon doet. Er is geen beeldspraak.|De zon is een ster.§Dat is een feit uit de natuur.|De zon gaat om acht uur onder.§Dat is een feit, geen beeldspraak.`)),
   OPS(`Twee vrienden willen allebei iets anders doen op woensdagmiddag. Schrijf hun gesprek. Laat zien hoe ze het samen oplossen.`,
    `"Ik wil voetballen," zei Sem.<br>"Maar het regent," zei Yara. "Laten we een film kijken."<br>Sem keek naar buiten. "Het is maar een beetje regen."<br>"Goed," zei Yara. "Eerst een uur voetballen en daarna een film?"<br>"Afgesproken!" riep Sem.`,
    [`Ik laat twee personen om de beurt praten.`,`Ik gebruik aanhalingstekens en woorden als zei, vroeg en riep.`,`Je merkt wat elke persoon wil.`,`Aan het eind hebben ze samen een oplossing.`],40,
    `Waarom gebruik je woorden als <i>vroeg</i> en <i>riep</i> in plaats van steeds <i>zei</i>?|de lezer hoort dan beter hoe iets gezegd wordt|zei mag je maar één keer gebruiken§Zei mag vaker, maar afwisselen maakt je tekst levendiger.|vroeg en riep zijn kortere woorden§Ze zijn niet korter. Het gaat om hoe iets gezegd wordt.|dan hoef je geen aanhalingstekens te gebruiken§Aanhalingstekens blijven gewoon nodig.`),
   OPS(`Bedenk een ander einde voor de fabel van de haas en de schildpad. Begin op het moment dat de haas wakker wordt.`,
    `De haas lag te slapen onder een boom. Toen hij wakker werd, zag hij de schildpad bijna bij de finish. De haas schaamde zich dat hij had geslapen. Hij rende zo hard als hij kon. Vlak voor de streep stopte hij. "Samen over de finish?" vroeg hij. De schildpad knikte. Zij aan zij liepen ze over de streep. Vanaf die dag waren ze vrienden.`,
    [`Mijn einde begint als de haas wakker wordt.`,`Er gebeurt iets anders dan in de bekende fabel.`,`Ik laat zien wat de dieren denken of voelen.`,`Mijn verhaal heeft een duidelijk slot.`],40,
    `Wat is de les van de echte fabel van de haas en de schildpad?|wie volhoudt, kan winnen, ook als hij langzaam is|wie het snelst is, wint altijd§Juist niet: de snelle haas verliest in de echte fabel.|je moet nooit tegen een schildpad een wedstrijd doen§Dat is geen les. Het gaat om volhouden.|hazen slapen graag onder een boom§Dat gebeurt in het verhaal, maar het is niet de les.`),
   OPS(`Beschrijf een onweersbui. Gebruik minstens twee keer beeldspraak.`,
    `De lucht werd een zwarte deken. Toen knalde de donder als een kanon. Bliksemschichten waren gouden draden aan de hemel. De regen trommelde op het dak. Na tien minuten was het stil, alsof er niets was gebeurd.`,
    [`Ik beschrijf wat je ziet en hoort bij een onweersbui.`,`Ik gebruik minstens twee keer beeldspraak of een vergelijking.`,`Mijn beeldspraak past bij onweer.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],35,
    `Wat betekent <i>de lucht werd een zwarte deken</i>?|de lucht werd heel donker|er lag een deken in de lucht§Dat kan niet echt. Het is beeldspraak voor een donkere lucht.|het ging sneeuwen§Een deken van sneeuw is wit, en hier staat zwart.|de lucht werd warm en zacht§Een deken is warm, maar hier gaat het om de kleur zwart.`)
  ]);

  CR(6,'Creatief schrijven: haiku, dagboek en een ander perspectief',
   'Een schrijver kiest wie het verhaal vertelt. Vertelt de hoofdpersoon het zelf (ik-vorm), dan kruip je in het hoofd van die persoon. Lees eerst het voorbeeld en let op wat de ik denkt en voelt.',[
   G(OPS(`Schrijf een haiku over de natuur. Een haiku heeft drie regels met 5, 7 en 5 lettergrepen.`,
    `Ochtend in het bos<br>een specht klopt op de boomstam<br>de mist trekt omhoog`,
    [`Mijn haiku heeft drie regels.`,`De regels hebben 5, 7 en 5 lettergrepen.`,`Mijn haiku gaat over de natuur of een seizoen.`,`Ik beschrijf één moment, alsof ik een foto maak.`],8,
    `Hoeveel lettergrepen hebben de drie regels van een haiku?|5, 7 en 5|7, 5 en 7§Andersom: de middelste regel is de langste.|5, 5 en 5§De middelste regel heeft er meer: zeven.|3, 5 en 3§Dan is de haiku te kort: het is 5, 7 en 5.`)),
   OPS(`Nina moet morgen een spreekbeurt houden voor de hele klas. Schrijf haar dagboekbladzijde van vanavond: wat denkt en voelt ze?`,
    `Lief dagboek,<br>Morgen is mijn spreekbeurt over haaien. Mijn buik voelt nu al raar. Wat als ik alles vergeet? Ik heb mijn kaartjes wel vijf keer geoefend. Mama zegt dat ik het goed kan. Misschien heeft ze gelijk. Ik ga nu slapen en morgen doe ik gewoon mijn best.<br>Liefs, Nina`,
    [`Ik schrijf in de ik-vorm, als Nina.`,`Ik laat zien wat ze denkt én wat ze voelt.`,`Ik gebruik minstens één vraag die ze zichzelf stelt.`,`Aan het eind zie je hoe ze zich voelt.`],50,
    `Waarom past de ik-vorm goed bij een dagboek?|je laat de gedachten van de schrijver zien|een dagboek mag nooit in de hij-vorm§Het mag wel, maar de ik-vorm laat gedachten beter zien.|de ik-vorm heeft minder woorden nodig§Het gaat niet om het aantal woorden.|dan hoeft de tekst geen hoofdletters§Hoofdletters horen er altijd bij.`),
   OPS(`Vertel het sprookje van de drie biggetjes door de ogen van de wolf. Leg uit waarom het volgens hem anders ging.`,
    `Iedereen noemt mij de grote boze wolf. Maar die avond was ik alleen maar verdwaald. Het stormde en ik zocht een droge plek. Ik klopte beleefd op de deur van het strohuisje. Niemand deed open. Toen blies de storm het huisje om, niet ik! Waarom gelooft niemand mij?`,
    [`Ik vertel het verhaal als de wolf, in de ik-vorm.`,`De wolf legt uit waarom het anders ging dan iedereen denkt.`,`Ik gebruik minstens één gebeurtenis uit het echte sprookje.`,`Elke zin begint met een hoofdletter en eindigt met een leesteken.`],50,
    `Wat verandert er als de wolf het sprookje vertelt?|je ziet het verhaal door de ogen van de wolf|de biggetjes worden de hoofdpersonen§Juist niet: nu is de wolf de hoofdpersoon.|het verhaal krijgt een andere titel§Een titel kan veranderen, maar het belangrijkste is wie vertelt.|het wordt een gedicht in plaats van een verhaal§Het blijft een verhaal, alleen verteld door de wolf.`),
   OPS(`Schrijf een verhaal met een open einde: de lezer moet zelf bedenken hoe het afloopt.`,
    `Op de zolder van opa vond Daan een oude kist. Er zat een kaart in met een rood kruis. Het kruis stond precies op het veldje achter zijn huis. Die nacht pakte Daan een schep en een zaklamp. Hij groef en groef. Opeens raakte de schep iets hards. Daan knielde en veegde de aarde weg.`,
    [`Mijn verhaal heeft een begin en een midden.`,`Ik bouw spanning op naar het einde.`,`Ik vertel niet hoe het afloopt: de lezer bedenkt dat zelf.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],50,
    `Wat is een open einde?|de lezer bedenkt zelf hoe het afloopt|het verhaal stopt midden in een zin§Je maakt je zinnen wel af. Alleen de afloop vertel je niet.|het verhaal heeft geen begin§Een open einde gaat over het einde, niet over het begin.|alle problemen worden opgelost§Dan is het einde juist gesloten.`)
  ]);

  CR(7,'Creatief schrijven: metaforen, laten zien en twee kanten',
   'Een goede schrijver vertelt niet alles, maar laat het zien. Niet: Lotte was zenuwachtig. Wel: Lotte tikte met haar pen op tafel en keek steeds op de klok. Met metaforen en details maak je een tekst sterker.',[
   G(OPS(`Schrijf een gedicht over een voorwerp dat je elke dag gebruikt. Gebruik minstens twee metaforen.`,
    `Mijn telefoon is een raam<br>naar de hele wereld.<br>Hij is een kletskous in mijn zak<br>die nooit zijn mond houdt.<br>Maar 's avonds, op het nachtkastje,<br>is hij een stille steen.`,
    [`Ik gebruik minstens twee metaforen: iets ís iets anders.`,`Mijn metaforen zeggen iets over hoe het voorwerp is.`,`Ik kies bewust waar een regel eindigt.`,`Ik lees mijn gedicht hardop en schrap overbodige woorden.`],25,
    `Wat is het verschil tussen een metafoor en een vergelijking?|bij een metafoor ontbreekt het woordje als|een metafoor rijmt altijd§Rijm heeft niets met metaforen te maken.|een vergelijking is altijd langer§Het gaat niet om de lengte, maar om het woordje als.|een metafoor gaat altijd over dieren§Een metafoor kan over alles gaan.`)),
   OPS(`Laat zien dat iemand zenuwachtig is, zonder het woord zenuwachtig te gebruiken.`,
    `Lotte tikte met haar pen op de tafel. Ze keek voor de derde keer op de klok. Haar handen waren klam. Toen de leraar haar naam noemde, schoof ze haar stoel zo hard naar achteren dat die bijna omviel.`,
    [`Ik gebruik het woord zenuwachtig niet.`,`Ik laat zien wat de persoon doet.`,`Ik beschrijf minstens één ding dat je aan haar lichaam merkt.`,`De lezer snapt zelf hoe de persoon zich voelt.`],40,
    `Waarom schrijf je <i>Haar handen trilden</i> in plaats van <i>Ze was bang</i>?|de lezer merkt zelf hoe ze zich voelt|het woord bang is fout gespeld§Bang is goed gespeld. Het gaat om laten zien.|een zin moet altijd over handen gaan§Dat hoeft niet. Het gaat om wat je laat zien.|zo wordt de tekst korter§De tekst wordt juist iets langer, maar wel sterker.`),
   OPS(`Er is ruzie op het schoolplein. Schrijf hetzelfde moment twee keer: eerst door de ogen van de één, dan door de ogen van de ander.`,
    `<b>Daan:</b> Ik stond gewoon te praten toen Mo mijn bal afpakte. Waarom doet hij dat nou altijd?<br><b>Mo:</b> De bal rolde naar mij toe. Ik schopte hem netjes terug, maar Daan begon meteen te schreeuwen. Wat had ik dan fout gedaan?`,
    [`Ik beschrijf één moment.`,`Ik vertel het twee keer, door twee verschillende personen.`,`Je merkt dat de twee personen het anders zien.`,`Ik schrijf allebei de stukjes in de ik-vorm.`],50,
    `Waarom schrijf je hetzelfde moment vanuit twee personen?|mensen beleven iets verschillend|dan is je tekst twee keer zo lang§Lang is geen doel. Het gaat om twee manieren van kijken.|dan hoef je geen einde te schrijven§Een einde mag er nog steeds in.|omdat de ik-vorm anders niet mag§De ik-vorm mag altijd. Het gaat om twee kanten.`),
   OPS(`Schrijf een korte scène met een flashback: iets brengt de hoofdpersoon terug naar vroeger.`,
    `Sara hield de oude foto vast. Ineens was ze weer zes. Ze stond op het strand en haar opa liet haar zien hoe je een krab vangt. "Rustig," had hij gefluisterd, "niet te snel." Sara glimlachte. Ze legde de foto terug in de doos.`,
    [`Mijn scène begint in het nu.`,`Iets brengt de hoofdpersoon terug naar vroeger.`,`De lezer merkt duidelijk wanneer het verleden begint en eindigt.`,`Ik gebruik de verleden tijd en de voltooide tijd op de goede plek.`],50,
    `Wat is een flashback in een verhaal?|een herinnering aan vroeger in het verhaal|een plotselinge flits van een bliksemschicht§Flash betekent flits, maar hier gaat het om een herinnering.|het slot van het verhaal, na het einde§Een flashback kan overal staan, niet alleen aan het eind.|een samenvatting van het verhaal§Een flashback vat niets samen. Je springt terug in de tijd.`)
  ]);

  CR(8,'Creatief schrijven: column, gedicht en een verrassende wending',
   'In creatieve teksten speel je met de verwachting van de lezer. Dat doe je met humor, herhaling of een wending die niemand zag aankomen. Lees eerst het voorbeeld en kijk hoe de schrijver de lezer verrast.',[
   OPS(`Schrijf een korte column over iets kleins dat je ergert. Schrijf met een knipoog.`,
    `Ze bestaan echt: mensen die in de trein hun muziek laten horen zonder oortjes. Gisteren zat er zo iemand naast me. Ik kreeg een gratis concert, of ik wilde of niet. Na drie haltes kende ik het hele album. Misschien moet ik hem bedanken. Of misschien koop ik voor hem een setje oortjes.`,
    [`Ik schrijf over één klein, herkenbaar onderwerp.`,`Ik geef mijn eigen mening.`,`Ik gebruik humor of overdrijving.`,`Mijn slotzin is sterk: grappig, verrassend of om over na te denken.`],60,
    `Wat past het best bij een column?|een persoonlijke mening, vaak met humor|alleen feiten, zonder eigen mening§Dat past bij een nieuwsbericht, niet bij een column.|een lijst met stappen die je volgt§Dat is een instructie.|een gesprek tussen twee personen§Dat is een dialoog, geen column.`),
   G(OPS(`Schrijf een gedicht waarin één regel steeds terugkomt.`,
    `Als het stil is in huis<br>hoor ik de klok tikken.<br>Als het stil is in huis<br>ruik ik het brood van gisteren.<br>Als het stil is in huis<br>denk ik aan jou.`,
    [`Eén regel komt minstens drie keer terug.`,`Na elke herhaling komt er iets nieuws bij.`,`De herhaling geeft mijn gedicht een ritme.`,`Mijn laatste regel is anders of verrast de lezer.`],25,
    `Wat doet herhaling in een gedicht?|het geeft ritme en legt nadruk|het maakt het gedicht vanzelf grappig§Herhaling kan grappig zijn, maar dat is niet het doel.|het laat zien dat de dichter niets meer weet§Herhaling is een bewuste keuze van de dichter.|het zorgt dat elke regel rijmt§Herhalen is iets anders dan rijmen.`)),
   OPS(`Schrijf een kort verhaal met een verrassende wending aan het eind.`,
    `Elke nacht hoorde Ilse gekras op het raam. Haar ouders zeiden dat het een tak was. Maar er stond geen boom bij haar raam. Op de vierde nacht pakte ze haar zaklamp en schoof het gordijn open. Twee ogen keken haar aan. Het was Pluis, de kat van de buren, die al vier dagen naar binnen wilde.`,
    [`Ik bouw spanning op.`,`Ik geef de lezer een verkeerd idee over wat er aan de hand is.`,`Mijn wending aan het eind is verrassend, maar wel logisch.`,`Mijn verhaal is kort: elk woord moet nodig zijn.`],60,
    `Wanneer werkt een wending in een verhaal goed?|als hij verrast, maar achteraf wel klopt|als hij niets met het verhaal te maken heeft§Dan voelt de lezer zich bedrogen. Een goede wending klopt achteraf.|als de lezer hem al bij de eerste zin snapt§Dan is het geen verrassing meer.|als het verhaal daarna nog lang doorgaat§Een wending staat juist vaak aan het eind.`),
   OPS(`Maak van dit saaie bericht een levendige scène: <i>Een jongen miste de bus en kwam te laat.</i>`,
    `De deuren sloten met een zucht. Joris sprintte, zijn tas bonkte tegen zijn rug. "Wacht!" riep hij. Maar de bus trok op en verdween om de hoek. Hijgend keek hij op zijn telefoon: 8.27 uur. Het eerste uur had hij een toets.`,
    [`Ik gebruik hetzelfde gebeuren als in het saaie bericht.`,`Ik laat zien wat de hoofdpersoon doet, hoort en voelt.`,`Ik wissel korte en lange zinnen af.`,`Ik vertel niet alles: de lezer begrijpt zelf dat het misgaat.`],50,
    `Wat maakt een scène levendiger dan een kort bericht?|details die je kunt zien, horen en voelen|meer moeilijke woorden in elke zin§Moeilijke woorden maken een tekst niet levendiger.|alleen maar heel lange zinnen§Afwisseling tussen kort en lang werkt beter.|een samenvatting aan het begin§Een samenvatting verklapt alles meteen.`)
  ]);
})();
