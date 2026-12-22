// ===== Creatief schrijven, tweede set (kerndoel 3B en 5A) — ronde 11, 14-12-2026 =====
// Vult Z3-Z8.creatief aan van 4 naar 8 opdrachten per niveau (dubbelcheck na ronde 10: toetsen herhaalden steeds
// dezelfde 4 aanpakvragen). Zelfde opbouw als l11c-creatief.js: voorbeeld, checklist, minimaal aantal woorden en een
// meerkeuzevraag over de aanpak. Voorbeelden zijn zelf geschreven. Niets wordt bewaard (anoniem door ontwerp).
(function(){
  const G=o=>Object.assign(o,{gedicht:true});
  const ERBIJ=(niv,taken)=>{ const l=OPDR_TAKEN[`Z${niv}.creatief`]; if(l) l.push(...taken) };

  ERBIJ(3,[
   OPS(`Schrijf een raadsel over een ding in huis. Noem het ding niet: de lezer moet het raden.`,
    `Ik sta in de keuken en ben altijd koud vanbinnen. Als je mijn deur opendoet, gaat er een lampje aan. In mij liggen melk, kaas en groente. Wat ben ik?<br><i>(Een koelkast)</i>`,
    [`Ik noem het ding niet bij zijn naam.`,`Ik geef minstens drie hints.`,`Mijn hints kloppen bij het ding.`,`Ik eindig met de vraag: Wat ben ik?`],25,
    `Wat mag je in een raadsel niet opschrijven?|de naam van het ding|hoe het ding eruitziet§Dat mag juist: het is een goede hint.|waar het ding staat§Dat is een goede hint voor de lezer.|wat je met het ding doet§Dat helpt de lezer bij het raden.`),
   OPS(`Verzin een nieuw dier door twee dieren samen te voegen, bijvoorbeeld een olifantvis. Beschrijf hoe het eruitziet en wat het doet.`,
    `De olifantvis woont in de zee. Hij heeft vinnen en een lange slurf. Met zijn slurf spuit hij water uit de zee omhoog. Zo maakt hij fonteinen voor de meeuwen. Hij eet zeewier en kleine schelpjes.`,
    [`Mijn dier bestaat uit twee echte dieren.`,`Ik vertel hoe het dier eruitziet.`,`Ik vertel wat het dier doet of eet.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],25,
    `Wat schrijf je op over je verzonnen dier?|hoe het eruitziet en wat het doet|alleen de naam van het dier§Met alleen een naam ziet de lezer het dier niet voor zich.|hoe oud jij zelf bent§Dat gaat over jou, niet over het dier.|wat jij gisteren hebt gegeten§Dat heeft niets met het dier te maken.`),
   G(OPS(`Schrijf een lijstgedicht. Begin elke regel met: <i>Ik word blij van ...</i>`,
    `Ik word blij van warme pannenkoeken.<br>Ik word blij van mijn hond die kwispelt.<br>Ik word blij van sneeuw op het dak.<br>Ik word blij van een dag zonder huiswerk.`,
    [`Elke regel begint met dezelfde woorden.`,`Mijn gedicht heeft minstens vier regels.`,`Elke regel noemt iets anders.`,`Ik lees mijn gedicht hardop voor.`],20,
    `Hoe begint elke regel van een lijstgedicht?|met dezelfde woorden|met een woord dat rijmt§Rijmen hoeft niet in een lijstgedicht.|met je eigen naam§Je naam hoeft er niet in.|met een vraag§Een lijstgedicht begint met dezelfde woorden, niet met een vraag.`)),
   OPS(`Je knuffel is op vakantie. Schrijf de kaart die je knuffel naar jou stuurt.`,
    `Hoi!<br>Ik ben in Spanje. Het is hier heel warm. Ik lig de hele dag op een handdoek op het strand. Gisteren viel ik bijna in de zee! Ik mis jou en je bed. Tot snel,<br>Beer`,
    [`Ik schrijf alsof mijn knuffel de kaart schrijft.`,`Ik vertel waar de knuffel is en wat hij doet.`,`Mijn kaart begint met een groet en eindigt met een naam.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],25,
    `Je knuffel stuurt een kaart naar jou. Wie zet er zijn naam onder?|je knuffel|jij§De kaart is naar jou. De knuffel zet zijn naam eronder.|de juf§De juf komt niet in deze kaart voor.|de postbode§De postbode brengt de kaart alleen.`)
  ]);

  ERBIJ(4,[
   G(OPS(`Schrijf een gedicht vol geluiden. Gebruik minstens drie klankwoorden, zoals <i>boem</i>, <i>plons</i> of <i>zoem</i>.`,
    `Plons! zegt de steen in de sloot.<br>Zoem, zoem, zingt de bij.<br>Boem! valt de bal op het dak.<br>En tik, tik, tik doet de regen.`,
    [`Ik gebruik minstens drie klankwoorden.`,`Elk klankwoord past bij het ding dat het geluid maakt.`,`Mijn gedicht heeft minstens vier regels.`,`Ik lees het hardop en maak de geluiden na.`],16,
    `Welk woord laat een geluid horen?|boem|boom§Een boom maakt geen geluid zoals boem. Boem is een klankwoord.|bal§Een bal is een ding, geen geluid.|groen§Groen is een kleur.`)),
   OPS(`Schrijf een verhaal dat begint met deze zin: <i>Toen ik de deur opendeed, stond er een olifant in de gang.</i>`,
    `Toen ik de deur opendeed, stond er een olifant in de gang. Hij had mijn jas op zijn slurf. "Ga je mee naar buiten?" vroeg hij. Ik pakte mijn sjaal en klom op zijn rug. Samen liepen we naar het park. Iedereen keek ons na.`,
    [`Mijn verhaal begint met de gegeven zin.`,`Er gebeurt daarna iets wat de lezer niet verwacht.`,`Mijn verhaal heeft een duidelijk slot.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],35,
    `Waarmee begint je verhaal in deze opdracht?|met de zin die al gegeven is|met Er was eens§Dat mag niet: je begint met de gegeven zin.|met de titel van een boek§Je begint met de zin uit de opdracht.|met het einde van het verhaal§Het einde komt juist als laatste.`),
   OPS(`Schrijf een recept voor een goed humeur. Gebruik de vorm van een echt recept.`,
    `<b>Recept voor een goed humeur</b><br>Je hebt nodig: één zonnige ochtend, twee vrienden en een grote zak snoep.<br>1. Doe de gordijnen open.<br>2. Bel je vrienden.<br>3. Ga samen naar buiten.<br>4. Deel de snoep eerlijk.<br>Klaar! Smakelijk lachen.`,
    [`Ik schrijf eerst wat je nodig hebt.`,`Daarna schrijf ik de stappen met nummers.`,`Elke stap begint met een werkwoord, zoals doe of pak.`,`Mijn recept is grappig, maar je snapt wat je moet doen.`],30,
    `Wat staat er in een recept?|wat je nodig hebt en de stappen|alleen een plaatje van het eten§Een plaatje mag, maar de stappen moeten er ook in.|een rijmpje over eten§Een recept hoeft niet te rijmen.|een vraag aan de lezer§Een recept vertelt wat je moet doen.`),
   OPS(`Je bent op de kermis. Beschrijf wat je ziet, hoort, ruikt, proeft en voelt.`,
    `Overal knipperen gekleurde lampjes. De draaimolen speelt een vrolijk liedje. Ik ruik suikerspin en patat. De suikerspin smelt op mijn tong. In de botsauto's voel ik elke botsing in mijn buik.`,
    [`Ik beschrijf wat ik zie.`,`Ik beschrijf wat ik hoor en ruik.`,`Ik beschrijf wat ik proef en voel.`,`Elke zin begint met een hoofdletter en eindigt met een punt.`],30,
    `Je ziet de suikerspin nog niet. Met welk zintuig merk je hem?|je neus|je ogen§Die gebruik je pas als je de suikerspin ziet.|je oren§Een suikerspin maakt geen geluid.|je handen§Die gebruik je pas als je hem vasthoudt.`)
  ]);

  ERBIJ(5,[
   G(OPS(`Schrijf een gedicht van twee strofen. Begin elke strofe met <i>Als ik ... was</i>.`,
    `Als ik een vogel was,<br>vloog ik over de zee<br>en nam ik de wolken mee.<br><br>Als ik de maan was,<br>scheen ik op jouw raam<br>en fluisterde ik je naam.`,
    [`Mijn gedicht heeft twee strofen.`,`Elke strofe begint met Als ik ... was.`,`Tussen de strofen staat een witregel.`,`Ik lees het hardop en luister naar het ritme.`],20,
    `Wat is een strofe?|een groepje regels in een gedicht|één woord in een gedicht§Een strofe bestaat uit meer regels.|de titel van een gedicht§De titel staat boven het gedicht.|het rijmwoord aan het eind§Dat is een rijmwoord, geen strofe.`)),
   OPS(`Schrijf een brief aan jezelf over tien jaar. Wat wil je jezelf vertellen of vragen?`,
    `Hallo ik van later,<br>Nu ben ik tien jaar. Ik zit in groep 7 en ik zit op voetbal. Woon je nog in hetzelfde huis? Heb je nog steeds een hekel aan spruitjes? Ik hoop dat je dierenarts bent geworden. Vergeet niet hoe leuk het is om buiten te spelen.<br>Groetjes van jezelf`,
    [`Ik schrijf aan mezelf in de toekomst.`,`Ik vertel iets over hoe het nu is.`,`Ik stel minstens twee vragen aan mezelf.`,`Mijn brief heeft een aanhef en een groet.`],45,
    `Hoe spreek je de lezer aan in een brief aan jezelf?|met je, zoals in een gewone brief|met zij of hij§Je schrijft aan iemand, dus je spreekt hem aan met je.|met u, want het is later§Je schrijft aan jezelf, dus je hoeft geen u te zeggen.|je spreekt de lezer nergens aan§Een brief richt zich juist tot de lezer.`),
   OPS(`Maak van een sprookje een nieuwsbericht voor de krant. Bijvoorbeeld: <i>Wolf opgepakt in bos.</i>`,
    `<b>Wolf opgepakt in bos</b><br>Gisteravond heeft een jager in het bos een wolf gevangen. De wolf had zich verkleed als oma. Roodkapje (7) zag dat er iets niet klopte en waarschuwde de jager. Oma maakt het goed. De wolf zit nu in de dierentuin.`,
    [`Mijn bericht heeft een korte, duidelijke kop.`,`Ik vertel wie, wat, waar en wanneer.`,`Ik schrijf zakelijk, zoals in een krant.`,`De belangrijkste informatie staat in de eerste zin.`],40,
    `Welke vragen beantwoordt een nieuwsbericht?|wie, wat, waar en wanneer|welke kleur en welke vorm§Dat zijn geen vragen voor een nieuwsbericht.|alleen: wat vind jij ervan§Je mening hoort niet in een nieuwsbericht.|hoe heet de schrijver§De schrijver is niet het nieuws.`),
   OPS(`Schrijf een verhaal waarin de hoofdpersoon een moeilijke keuze moet maken.`,
    `Mila vond een portemonnee op straat. Er zat twintig euro in. Daar kon ze de nieuwe stripboeken van kopen. Maar in de portemonnee zat ook een foto van een oude man met zijn kleinkind. "Zou die man zijn foto missen?" dacht Mila. Toen liep ze naar het politiebureau.`,
    [`Mijn hoofdpersoon moet kiezen tussen twee dingen.`,`Ik laat zien waarom de keuze moeilijk is.`,`Ik vertel wat de hoofdpersoon denkt.`,`Aan het eind kiest de hoofdpersoon.`],45,
    `Wanneer is een keuze spannend voor de lezer?|als beide kanten iets goeds hebben|als de keuze heel makkelijk is§Dan hoeft de hoofdpersoon niet na te denken.|als er maar één mogelijkheid is§Dan valt er niets te kiezen.|als de lezer het einde al weet§Dan is het niet meer spannend.`)
  ]);

  ERBIJ(6,[
   G(OPS(`Schrijf een gedicht van vijf regels dat begint met <i>Thuis is ...</i>. Gebruik in elke regel een ander zintuig.`,
    `Thuis is de geur van soep op zondag.<br>Thuis is het geluid van mijn zus die zingt.<br>Thuis is het licht van de lamp op de trap.<br>Thuis is de zachte deken op de bank.<br>Thuis is de smaak van mama's appeltaart.`,
    [`Mijn gedicht heeft vijf regels.`,`Elke regel begint met Thuis is.`,`Ik gebruik in elke regel een ander zintuig.`,`Mijn regels zijn persoonlijk: ze gaan over mijn eigen thuis.`],30,
    `Hoeveel zintuigen gebruik je in dit gedicht?|vijf|drie§Je hebt er meer: zien, horen, ruiken, proeven en voelen.|zeven§Er zijn vijf bekende zintuigen.|tien§Dat zijn er veel te veel.`)),
   OPS(`Schrijf een interview met een draak die na vierhonderd jaar met pensioen gaat.`,
    `<b>Vraag:</b> Hoe voelt het om met pensioen te gaan?<br><b>Draak:</b> Vreemd. Vierhonderd jaar heb ik een schat bewaakt.<br><b>Vraag:</b> Wat gaat u nu doen?<br><b>Draak:</b> Ik ga barbecueën. Daar heb ik geen aansteker voor nodig.<br><b>Vraag:</b> Mist u de ridders?<br><b>Draak:</b> Nee. Ze maakten altijd zoveel lawaai met hun harnas.`,
    [`Ik wissel vragen en antwoorden af.`,`Je ziet steeds wie er aan het woord is.`,`Mijn vragen zijn open vragen.`,`De antwoorden laten zien wat voor karakter de draak heeft.`],50,
    `Hoe schrijf je een interview op?|vraag en antwoord om de beurt|alles in één lange alinea§Dan ziet de lezer niet wie er praat.|alleen de antwoorden§Zonder vragen snapt de lezer de antwoorden niet.|alleen de vragen§Dan weet de lezer niet wat de draak zegt.`),
   OPS(`Schrijf een reisverslag van een reis naar een verzonnen planeet.`,
    `Na drie dagen in de raket landden we op planeet Zorg. Alles was paars: de bomen, het gras en zelfs de lucht. De bewoners waren klein en hadden zes armen. Ze gaven ons soep die naar aardbeien smaakte. 's Nachts zagen we twee manen. Toen we vertrokken, zwaaiden ze met alle zes hun armen.`,
    [`Ik vertel in de volgorde waarin het gebeurde.`,`Ik beschrijf de planeet zo dat de lezer hem voor zich ziet.`,`Ik schrijf in de verleden tijd.`,`Mijn verslag heeft een begin en een slot.`],50,
    `Welke tijd gebruik je meestal in een reisverslag als de reis voorbij is?|de verleden tijd|de toekomende tijd§De reis is al geweest, dus je kijkt terug.|de gebiedende wijs§Die gebruik je voor opdrachten, zoals Pak je koffer.|geen enkele tijd§Een verslag heeft wel werkwoorden en dus een tijd.`),
   OPS(`Schrijf een scène die alleen uit een gesprek bestaat. Toch moet de lezer merken waar de personen zijn.`,
    `"Doe je riem om, we gaan zo opstijgen."<br>"Kijk, de mensen beneden worden al klein!"<br>"Wil je een raamplaatsje of het gangpad?"<br>"Het raam. Dan zie ik de wolken."<br>"Mevrouw, mogen wij straks nog wat drinken?"`,
    [`Mijn scène bestaat alleen uit wat de personen zeggen.`,`Ik noem de plek nergens letterlijk.`,`De lezer kan toch raden waar ze zijn.`,`Ik gebruik aanhalingstekens.`],35,
    `Hoe merkt de lezer in een gesprek waar de personen zijn?|ze noemen dingen die ze zien of horen|de plek staat in de titel§Dan hoeft de lezer niets meer te raden.|dat kan niet zonder verteller§Het kan wel: via wat de personen zeggen.|de plek staat tussen haakjes achter elke zin§Dan noem je de plek toch letterlijk.`)
  ]);

  ERBIJ(7,[
   G(OPS(`Schrijf een gedicht over een herinnering. Laat minstens één zin doorlopen op de volgende regel (enjambement).`,
    `Op het strand van toen<br>bouwden we een kasteel dat<br>de zee kwam halen.<br>Jij huilde, ik lachte,<br>en samen begonnen we<br>gewoon opnieuw.`,
    [`Mijn gedicht gaat over één herinnering.`,`Minstens één zin loopt door op de volgende regel.`,`Ik kies bewust waar een regel eindigt.`,`Ik lees mijn gedicht hardop en schrap overbodige woorden.`],25,
    `Wat is een enjambement?|een zin die doorloopt op de volgende regel|twee regels die rijmen§Dat heet rijm.|een regel die steeds terugkomt§Dat is herhaling of een refrein.|een gedicht zonder titel§De titel heeft niets met een enjambement te maken.`)),
   OPS(`Schrijf een spannende scène in de tegenwoordige tijd, alsof het nu gebeurt.`,
    `Ik sta op de duikplank. Het water is ver onder me. Mijn tenen krullen om de rand. Achter me roept iemand: "Spring dan!" Ik adem diep in. Ik buig mijn knieën. En dan zet ik af.`,
    [`Ik schrijf de hele scène in de tegenwoordige tijd.`,`Ik gebruik korte zinnen op het spannendste moment.`,`Ik beschrijf wat de hoofdpersoon voelt in zijn lichaam.`,`Ik stop op een spannend moment.`],40,
    `Waarom schrijf je een spannende scène soms in de tegenwoordige tijd?|het voelt alsof het nu gebeurt|zo wordt de tekst vanzelf korter§De lengte verandert niet door de tijd.|het is verplicht bij spannende scènes§Het mag ook in de verleden tijd.|dan hoef je werkwoorden niet te vervoegen§Ook in de tegenwoordige tijd vervoeg je werkwoorden.`),
   OPS(`Kies een bijfiguur uit een boek of film die je kent. Schrijf een scène waarin juist die persoon de hoofdrol heeft.`,
    `Niemand kijkt ooit naar de buschauffeur. Toch zie ik alles. Elke ochtend stapt dat meisje met de rode tas in. Vandaag huilt ze. Ik rijd iets langzamer dan anders, zodat ze tijd heeft om haar tranen te drogen voor ze uitstapt. Ze ziet het niet, maar dat geeft niet.`,
    [`Ik kies iemand die in het verhaal niet de hoofdrol heeft.`,`Ik vertel wat die persoon denkt en voelt.`,`Ik laat een gebeurtenis zien vanuit zijn of haar kant.`,`De lezer leert de bijfiguur beter kennen.`],50,
    `Wat is een bijfiguur?|een personage dat niet de hoofdrol speelt|de schrijver van het boek§De schrijver is geen personage in het verhaal.|de lezer van het boek§De lezer zit buiten het verhaal.|de titel van het verhaal§De titel is geen persoon.`),
   OPS(`Schrijf een verhaal van precies vijftig woorden.`,
    `De lift stopte tussen twee verdiepingen. Het licht ging uit. Naast me ademde iemand. "Ben je bang?" vroeg een zachte stem. "Een beetje," zei ik. Een warme hand pakte de mijne. Toen het licht weer aanging, was de lift leeg. Alleen ik. En op de vloer lag een zwarte handschoen.`,
    [`Mijn verhaal heeft precies vijftig woorden.`,`Er gebeurt iets en het verhaal heeft een slot.`,`Elk woord is nodig: ik heb overbodige woorden geschrapt.`,`Mijn laatste zin blijft de lezer bij.`],50,
    `Wat is lastig aan een verhaal van precies vijftig woorden?|elk woord moet echt nodig zijn|je mag geen namen gebruiken§Namen mogen gewoon.|het moet rijmen§Een verhaal hoeft niet te rijmen.|er mag geen gesprek in§Een gesprek mag, als het binnen de vijftig woorden past.`)
  ]);

  ERBIJ(8,[
   G(OPS(`Schrijf een gedicht met een wending: halverwege gaat het gedicht een andere kant op.`,
    `De ochtend is grijs,<br>de bus is te laat,<br>mijn sokken zijn nat<br>en mijn brood is op.<br>Dan zie ik jou<br>aan de overkant<br>en is de dag<br>ineens van goud.`,
    [`Mijn gedicht begint met één stemming of onderwerp.`,`Halverwege komt er een duidelijke wending.`,`Na de wending kijkt de lezer anders naar het begin.`,`Ik kies elk woord met zorg.`],30,
    `Wat is de wending in een gedicht?|het moment waarop het gedicht een andere kant op gaat|het rijmschema van het gedicht§Het rijmschema gaat over welke regels rijmen.|de titel boven het gedicht§De titel staat los van de wending.|het aantal regels§Het aantal regels zegt niets over een wending.`)),
   OPS(`Schrijf een overdreven reclametekst voor iets heel gewoons, zoals een paperclip.`,
    `Bent u het zat? Losse papieren die over de hele wereld vliegen? Dan is er nu de Paperclip 3000! Gemaakt van het sterkste metaal ter wereld. Houdt tot wel tien vellen bij elkaar. Wetenschappers staan versteld. Uw leven wordt nooit meer hetzelfde. De Paperclip 3000: omdat u het verdient.`,
    [`Ik maak reclame voor iets heel gewoons.`,`Ik overdrijf zo dat het grappig wordt.`,`Ik gebruik typische reclametrucs, zoals een vraag aan de lezer of een slogan.`,`Ik eindig met een pakkende slogan.`],50,
    `Wat is overdrijving als stijlmiddel?|iets groter of erger maken dan het is|iets juist kleiner maken dan het is§Dat heet een understatement.|iets drie keer herhalen§Dat is herhaling.|iets vergelijken met een dier§Dat is een vergelijking.`),
   OPS(`Schrijf een verhaal waarin een voorwerp steeds terugkomt en een diepere betekenis krijgt.`,
    `Op de eerste schooldag van Jesse gaf haar opa haar een oude sleutel. "Die past op geen enkele deur," zei hij, "maar bewaar hem goed." Jesse droeg hem bij elke toets en elke ruzie. Jaren later, op de begrafenis van opa, hield ze de sleutel stevig vast. Pas toen snapte ze het: hij had haar nooit een deur gegeven, maar moed.`,
    [`Eén voorwerp komt minstens drie keer terug.`,`Het voorwerp krijgt in de loop van het verhaal een diepere betekenis.`,`Ik leg die betekenis niet te veel uit: de lezer mag zelf nadenken.`,`Mijn slot laat zien wat het voorwerp betekent.`],60,
    `Een sleutel komt steeds terug in een verhaal en staat voor moed. Hoe heet zo'n voorwerp?|een symbool|een open einde§Bij een open einde bedenkt de lezer zelf hoe het afloopt.|een flashback§Een flashback is een herinnering aan vroeger.|een personage§Een personage is een persoon of dier in het verhaal.`),
   OPS(`Schrijf een gesprek waarin de personen iets anders bedoelen dan ze zeggen.`,
    `"Leuk dat je er ook bent," zei Femke, zonder op te kijken.<br>"Ja, ik had toevallig tijd," zei Sanne.<br>"Wat fijn voor je."<br>"Ik zag dat jullie gisteren met z'n allen naar de film gingen."<br>"O, was jij daar niet bij?"<br>Sanne pakte haar tas. "Ik moet zo weer gaan."`,
    [`Wat de personen zeggen, klinkt gewoon.`,`Toch merkt de lezer dat er iets anders speelt.`,`Ik gebruik kleine gebaren die laten zien wat ze echt voelen.`,`Ik leg het niet uit: de lezer begrijpt het zelf.`],50,
    `Wat is subtekst in een gesprek?|wat iemand bedoelt maar niet zegt|de tekst onder een foto§Dat is een onderschrift.|de ondertiteling bij een film§Dat is ondertiteling, geen subtekst.|de kleine letters in een contract§Dat zijn voorwaarden, geen subtekst.`)
  ]);
})();
