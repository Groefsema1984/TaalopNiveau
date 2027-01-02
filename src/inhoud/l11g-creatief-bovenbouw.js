// ===== Creatief schrijven in de bovenbouw (nieuw ET 7, ervaringsdoel) — dekkingsrapport Nederlands VO (2-1-2027), ronde 8 =====
// Z3-Z8.creatief (l11c-creatief.js) stoppen bij klas 2. Hier niveau 10 en 11: stijloefening, herschrijven naar een ander genre,
// ironische column, doorlopende metafoor, parodie en open einde. Zelfde opzet: voorbeeld, checklist, minimaal aantal woorden,
// en één meerkeuzevraag over de aanpak. Niets wordt bewaard (anoniem door ontwerp). Alle voorbeelden zijn zelf geschreven.
// Nagekeken met de nakijklijst uit KWALITEIT.md.
(function(){
  const G=o=>Object.assign(o,{gedicht:true});
  const CRB=(niv,naam,uitleg,taken)=>OPDRACHT({id:`Z${niv}.creatief`,niv,sub:'schrijven',naam,uitleg,kdExtra:['3B','5A'],
    eindterm:'vmbo, havo en vwo nieuw ET 7 (creatief taalgebruik, ervaringsdoel)'},taken);

  CRB(10,'Creatief schrijven: stijloefening, ander genre en ironie',
   'Bij creatief schrijven speel je met vorm en stijl. Hetzelfde voorval kun je zakelijk of plechtig vertellen. Een nieuwsbericht kun je omzetten in een dagboek. En met ironie zeg je het tegenovergestelde van wat je bedoelt. Lees eerst het voorbeeld en kijk wat de schrijver verandert.',[
   OPS(`Vertel een klein voorval twee keer: eerst zakelijk en kort, daarna in een heel andere stijl, bijvoorbeeld plechtig of overdreven.`,
    `<b>Zakelijk:</b> Om 8.10 uur viel mijn fiets om. Mijn tas lag op straat. Ik raapte hem op en fietste door.<br><b>Plechtig:</b> Het was kwart over acht, of bijna, toen het noodlot toesloeg. Mijn trouwe fiets boog het hoofd en zeeg ter aarde. Mijn tas, mijn hele leven, lag verspreid over de koude stoep. Met de moed der wanhoop raapte ik alles bijeen.`,
    [`Ik vertel twee keer hetzelfde voorval.`,`De eerste versie is zakelijk en kort.`,`De tweede versie heeft een heel andere stijl.`,`Je merkt het verschil vooral aan de woordkeus.`],70,
    `Wat verandert er bij een stijloefening?|de manier van vertellen, niet wat er gebeurt|wat er gebeurt, maar niet hoe je het vertelt§Bij een stijloefening blijft het voorval juist hetzelfde.|alleen de lengte van de tekst§Een andere stijl gaat over woordkeus en toon, niet alleen over lengte.|de tijd waarin het voorval speelt§Die blijft meestal gelijk. De stijl verandert.`),
   OPS(`Lees het nieuwsbericht. Maak er een dagboekfragment van, geschreven door iemand die erbij was.`,
    `<b>Nieuwsbericht:</b> <i>In een dorp bij de kust is vannacht een boom op een huis gevallen. Niemand raakte gewond.</i><br><b>Dagboek, 14 maart:</b> Om drie uur werd ik wakker van een knal. Het hele huis trilde. Mama rende de gang op en riep mijn naam. Pas toen ik haar stem hoorde, durfde ik weer te ademen. Morgen zie ik pas hoe erg het is.`,
    [`Ik gebruik de feiten uit het nieuwsbericht.`,`Ik schrijf in de ik-vorm, als iemand die erbij was.`,`Je leest wat die persoon voelt en denkt.`,`Mijn tekst past bij een dagboek: persoonlijk en met een datum.`],70,
    `Wat verandert er als je een nieuwsbericht omzet in een dagboekfragment?|het perspectief en de toon|de feiten moeten allemaal anders§De feiten blijven. Het perspectief en de toon veranderen.|er mag geen tijd of plaats meer in§Een dagboek noemt vaak juist een datum en een plek.|de tekst wordt altijd korter§Een dagboekfragment kan ook langer zijn dan het bericht.`),
   OPS(`Schrijf een korte column over een actueel onderwerp. Gebruik ironie: zeg het tegenovergestelde van wat je bedoelt.`,
    `Wat een geweldige uitvinding, de smartphone aan tafel. Vroeger moesten we met elkaar praten tijdens het eten. Saai! Nu weet ik precies wat een onbekende in Australië heeft ontbeten, terwijl mijn zus naast me zit. Ik heb haar al weken niet gesproken. Maar haar laatste foto heb ik wel geliket.`,
    [`Ik kies een actueel onderwerp.`,`Ik gebruik ironie: ik zeg het tegenovergestelde van wat ik bedoel.`,`De lezer snapt toch wat ik echt vind.`,`Mijn slot zet de lezer aan het denken.`],90,
    `Wanneer werkt ironie in een column?|als de lezer snapt wat je echt bedoelt|als de lezer alles letterlijk neemt§Dan mist de lezer de ironie en begrijpt hij je verkeerd.|als je aan het eind uitlegt wat je echt bedoelt§Uitleggen maakt de ironie juist kapot.|als je veel moeilijke woorden gebruikt§Moeilijke woorden maken een tekst niet ironisch.`)
  ]);

  CRB(11,'Creatief schrijven: doorlopende metafoor, parodie en open einde',
   'Op dit niveau schrijf je teksten die de lezer zelf laten nadenken. Een doorlopende metafoor houdt één beeld vol. Een parodie doet een bekende tekstsoort na, maar met een inhoud die er niet bij past. En een open einde geeft geen antwoord, maar wel aanwijzingen.',[
   G(OPS(`Schrijf een gedicht met één doorlopende metafoor: kies één beeld en houd dat het hele gedicht vol.`,
    `Mijn hoofd is een station.<br>Gedachten komen aan op spoor drie,<br>vertrekken zonder te zwaaien.<br>Sommige missen hun overstap.<br><br>'s Nachts rijdt de laatste trein.<br>Ik sta op het perron<br>en wacht op jou.`,
    [`Ik kies één beeld en houd dat het hele gedicht vol.`,`Elke strofe voegt iets toe aan het beeld.`,`Ik gebruik een metafoor, geen vergelijking met als.`,`Mijn laatste regel geeft het beeld een draai.`],30,
    `Wat is een doorlopende metafoor?|één beeld dat door de hele tekst gaat|een vergelijking met het woord als§Dat is een vergelijking, geen metafoor.|een metafoor die in elke regel anders is§Bij een doorlopende metafoor blijft het beeld juist hetzelfde.|een beeld dat alleen in de titel staat§Een doorlopende metafoor gaat verder dan de titel.`)),
   OPS(`Schrijf een parodie: gebruik de vorm van een handleiding, maar voor iets wat je normaal nooit uitlegt.`,
    `<b>Handleiding: een verjaardag overleven</b><br>Stap 1. Kom binnen en geef iedereen een hand. Ook de tante die je niet kent.<br>Stap 2. Kies een stoel in de kring. Nooit naast de taart: dan moet jij snijden.<br>Stap 3. Beantwoord de vraag "Wat wil je later worden?" binnen drie seconden.<br>Let op: herhaal stap 3 ongeveer veertien keer.`,
    [`Ik kies een bekende tekstsoort en houd de vorm aan.`,`De inhoud past expres niet bij de vorm.`,`Ik overdrijf de kenmerken van de tekstsoort.`,`De lezer herkent de tekstsoort meteen.`],80,
    `Waardoor werkt een parodie?|de lezer herkent de vorm, maar de inhoud past er niet bij|de schrijver vertelt aan het begin welke tekstsoort hij nadoet§Uitleggen is niet nodig: de lezer moet het zelf herkennen.|de tekst gebruikt alleen echte feiten§Een parodie mag juist verzinnen en overdrijven.|de tekst is zo kort mogelijk§De lengte maakt een parodie niet grappig.`),
   OPS(`Schrijf een kort verhaal met een open einde.`,
    `Elke ochtend lag er een briefje onder de deur van Noor. Steeds hetzelfde handschrift, steeds één woord: <i>kijk</i>, <i>luister</i>, <i>wacht</i>. Haar moeder zei dat het de buurjongen was. Maar de buurjongen was al een maand op vakantie. Op vrijdag lag er geen briefje. Er lag een sleutel. Noor draaide hem om in haar hand en keek naar de zolderdeur.`,
    [`Ik bouw een duidelijk probleem of raadsel op.`,`Mijn einde geeft geen antwoord, maar wel aanwijzingen.`,`De lezer kan zelf bedenken hoe het verdergaat.`,`Ik vertel niet alles: ik laat bewust dingen weg.`],100,
    `Wat is het doel van een open einde?|de lezer zelf laten nadenken over de afloop|de schrijver hoeft dan geen slot te bedenken§Een goed open einde is juist zorgvuldig bedacht.|het verhaal mag dan ongeloofwaardig zijn§Ook een open einde moet passen bij het verhaal.|het verhaal stopt midden in een zin§Een open einde is een bewuste keuze, geen afgebroken zin.`)
  ]);
})();
