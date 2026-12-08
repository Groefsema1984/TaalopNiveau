// Zoekpagina's voor ouders van Taal op Niveau. Bouwen: node tools/zoekpaginas/bouw.mjs
// Elke pagina beantwoordt één zoekvraag van ouders. Feiten volgen DEKKING.md en src/voorpagina.js.
// Geen prijzen (vaste regel), ouder = "u", schrijf "onthouden" (vaste regel 7-12).
const B = 'https://op-niveau.nl/';
export const SITE = {
  vak: 'taal', app: 'Taal op Niveau', kort: 'Taal',
  url: 'https://taal-op-niveau.nl/', datum: '2026-12-07',
  kleur: '#127F76', licht: '#7FE0D3',
  woordmerk: 'woordmerk-taal-licht.svg',
  ogAfbeelding: 'https://taal-op-niveau.nl/og-afbeelding.jpg',
  demo: B + 'demo/?vak=taal',
  knoppen: (p, onder) => `<a class="knop oranje" href="${B}account.html?aanmelden=1">Probeer 7 dagen gratis</a><a class="knop demo" href="${B}demo/?vak=taal">Probeer een paar vragen</a>${onder ? '' : '<a class="knop rand" href="../#filmpje">Bekijk het filmpje</a>'}`,
  helptKop: 'Zo helpt Taal op Niveau',
  helpt: [
    ['Op het eigen niveau', 'Een korte instaptoets laat zien waar uw kind staat. Daarna oefent het precies wat nog lastig is: uitdagend, maar nooit te moeilijk.'],
    ['Leren van fouten', 'Na een fout krijgt uw kind eerst een hint en nog een kans. Daarna ziet het waarom het fout was en welke regel erbij hoort.'],
    ['Blijvend onthouden', 'Wat uw kind beheerst, komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Fouten komen later opnieuw.'],
    ['Teksten worden voorgelezen', 'Elke leestekst kan worden voorgelezen. Zo oefent uw kind begrijpend lezen, ook als het technisch lezen nog moeite kost.']
  ],
  ctaKop: 'Laat uw kind het zelf proberen',
  ctaTekst: 'Probeer eerst zonder account een paar vragen. Bevalt het? Dan oefent uw kind 7 dagen gratis met de hele app, van groep 3 tot en met 6 vwo. U regelt alles op op-niveau.nl.'
};

export const PAGINAS = [
  {
    slug: 'spelling-oefenen', kruimel: 'Spelling oefenen', kort: 'Groep 3 tot en met 8: van klanken tot lastige woorden',
    titel: 'Spelling oefenen met uw kind, groep 3 tot en met 8',
    omschrijving: 'Spelling oefenen op het eigen niveau: van klanken en -je, -tje en -pje tot de tussen-n. Met dictee om naar te luisteren en de regel bij elke fout. Probeer het gratis.',
    eyebrow: 'Spelling oefenen · groep 3 tot en met 8',
    kop: 'Spelling oefenen: regel voor regel sterker',
    intro: 'Spelling is geen kwestie van aanleg. Het is een reeks regels die uw kind één voor één leert, en daarna vaak genoeg toepast tot het vanzelf gaat. Taal op Niveau oefent precies de regel die nog niet zeker is, met de uitleg erbij.',
    blokken: [
      {
        kop: 'Welke spellingregels leert uw kind wanneer?',
        tekst: ['Een richtlijn. Elke school en elke methode heeft een eigen volgorde.'],
        kaarten: [
          ['Groep 3 en 4', 'Klanken en letters, korte en lange klanken, en woorden met -je, -tje en -pje.'],
          ['Groep 5', 'Eén of twee medeklinkers, d of t aan het eind (verlengen) en de zwakke e, zoals in -el, -er en be-.'],
          ['Groep 6', 'Woorden met -ig, -lijk en -isch, woorden met -tie, -sie en -cie, en de eerste werkwoordspelling.'],
          ['Groep 7 en 8', 'Meervouden, de tussen-n in samenstellingen, getallen in woorden en werkwoordspelling in zinnen.']
        ]
      },
      {
        kop: 'Waarom vergeet mijn kind de regel weer?',
        tekst: [
          'Een regel die uw kind in de les begrijpt, is nog niet automatisch. Daarvoor moet hij vaak terugkomen, verspreid over weken. Zonder herhaling zakt hij weg, en dan lijkt het alsof uw kind het nooit heeft geleerd.',
          'Daarom komt in Taal op Niveau elke regel die uw kind beheerst terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Gaat het dan mis, dan oefent uw kind die regel opnieuw.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Zo ziet een spellingopgave eruit',
      tekst: 'Bij een dictee hoort uw kind het woord en typt het zelf. Bij andere opgaven kiest het of verbetert het.',
      lijst: [
        ['Groep 4', 'Eén boom, twee … Hoe schrijf je het verkleinwoord van boom?', '**boompje.** Na een m komt vaak -pje: boompje, bloempje.'],
        ['Groep 5', 'Schrijf je hon**d** of hon**t**?', '**hond.** Maak het woord langer: honden. Hoor je een d, dan schrijf je een d.'],
        ['Groep 7', 'Schrijf je pannenkoek of pannekoek?', '**pannenkoek.** Het eerste deel heeft een meervoud op -en (pannen), dus schrijf je een tussen-n.']
      ]
    },
    vragen: [
      ['Hoe kan ik thuis spelling oefenen?', 'Kort en vaak werkt het best. Laat uw kind bij een fout altijd zelf de regel noemen: waarom schrijf je hier een d? In Taal op Niveau staat bij elke fout welke regel erbij hoort.'],
      ['Mijn kind heeft dyslexie. Kan het de app gebruiken?', 'Ja. Elke tekst kan worden voorgelezen, en bij een dictee hoort uw kind het woord. Uw kind oefent op het eigen niveau en in het eigen tempo.'],
      ['Oefent de app ook werkwoordspelling?', 'Ja. Werkwoordspelling begint al in groep 5 en loopt door tot het eindexamen. Daar is een aparte pagina over: werkwoordspelling oefenen.']
    ]
  },
  {
    slug: 'werkwoordspelling-oefenen', kruimel: 'Werkwoordspelling oefenen', kort: 'd, t of dt: van groep 5 tot het eindexamen',
    titel: 'Werkwoordspelling oefenen: d, t of dt',
    omschrijving: 'Werkwoordspelling oefenen op het eigen niveau: d, t of dt, \'t kofschip en het voltooid deelwoord. De regel staat bij elke fout. Van groep 5 tot het eindexamen. Probeer het gratis.',
    eyebrow: 'Werkwoordspelling · groep 5 tot eindexamen',
    kop: 'Werkwoordspelling: nooit meer twijfelen over d, t of dt',
    intro: 'Word of wordt? Gebeurd of gebeurt? Werkwoordspelling is voor veel kinderen, en ook voor volwassenen, het lastigste stuk van de spelling. Het goede nieuws: het zijn maar een paar regels. Wie die stap voor stap toepast, heeft het bijna altijd goed.',
    blokken: [
      {
        kop: 'De regels op een rij',
        kaarten: [
          ['Tegenwoordige tijd', 'Zoek de stam: het werkwoord zonder -en (word). Bij hij, zij en het komt er een t bij: hij wordt. Bij ik niet: ik word.'],
          ['Jij en je', 'Staat het woord jij vóór het werkwoord, dan komt er een t bij: jij wordt. Staat het erachter, dan niet: word jij?'],
          ['Verleden tijd', 'Eindigt de stam op een letter uit \'t kofschip (t, k, f, s, ch, p), dan schrijf je -te of -ten: ik fietste. Anders -de of -den: ik speelde.'],
          ['Voltooid deelwoord', 'Maak de verleden tijd. Hoor je -te, dan eindigt het deelwoord op een t: gefietst. Hoor je -de, dan op een d: gespeeld.']
        ],
        na: 'In Taal op Niveau staat bij elke fout welke regel erbij hoort. Uw kind leert zo niet alleen het goede antwoord, maar ook hoe het daar zelf komt.'
      },
      {
        kop: 'Welke stappen komen wanneer?',
        lijst: [
          '**Groep 5:** de stam en de t erachter: ik loop, hij loopt, wij lopen.',
          '**Groep 6:** alle personen in de tegenwoordige tijd, en werkwoorden met een d in de stam: ik word, hij wordt.',
          '**Groep 7 en 8:** verleden tijd met \'t kofschip, het voltooid deelwoord en jij en je.',
          '**Middelbare school:** gelijkklinkende vormen (gebeurt of gebeurd), het bijvoeglijk gebruikte deelwoord en werkwoorden in lange zinnen.'
        ]
      }
    ],
    voorbeeldNa: 1,
    voorbeelden: {
      kop: 'Zo ziet een opgave eruit',
      lijst: [
        ['Groep 6', 'Hij (worden) volgend jaar tien.', '**wordt.** De stam is word. Bij hij komt er een t bij: wordt.'],
        ['Groep 7', 'Gisteren (fietsen) wij naar school.', '**fietsten.** De stam fiets eindigt op een s. Die zit in \'t kofschip, dus -ten.'],
        ['Brugklas', 'Wat is er (gebeuren)?', '**gebeurd.** Het is een voltooid deelwoord. Verleden tijd: gebeurde, met een d. Dus gebeurd.']
      ]
    },
    vragen: [
      ['Wat is \'t kofschip?', 'Een ezelsbruggetje voor de verleden tijd. Eindigt de stam van een werkwoord op een t, k, f, s, ch of p, dan krijgt de verleden tijd -te of -ten. Anders -de of -den.'],
      ['Waarom maakt mijn kind steeds dezelfde fout?', 'Vaak slaat het één stap over, bijvoorbeeld de stam zoeken. In Taal op Niveau krijgt uw kind na een fout eerst een hint en nog een kans. Daarna ziet het welke regel erbij hoort, en komt dezelfde soort zin later terug.'],
      ['Tot welke klas loopt werkwoordspelling in de app?', 'Tot en met 6 vwo. Op de middelbare school komen de lastigste gevallen, zoals het bijvoeglijk gebruikte deelwoord, en het zoeken van fouten in een tekst.']
    ]
  },
  {
    slug: 'begrijpend-lezen-oefenen', kruimel: 'Begrijpend lezen oefenen', kort: 'Teksten op het eigen niveau, met voorleesknop',
    titel: 'Begrijpend lezen oefenen thuis, groep 3 tot vwo',
    omschrijving: 'Begrijpend lezen oefenen met teksten op het eigen niveau, van korte verhaaltjes tot betogen. Elke tekst kan worden voorgelezen. Met uitleg bij elke vraag. Probeer het gratis.',
    eyebrow: 'Begrijpend lezen · groep 3 tot en met 6 vwo',
    kop: 'Begrijpend lezen oefenen met teksten die passen',
    intro: 'Begrijpend lezen is de basis voor alle vakken. Een kind dat een tekst goed begrijpt, kan ook een rekenverhaaltje, een vraag bij geschiedenis of een toets beter maken. Oefenen werkt het best met teksten die niet te makkelijk en niet te moeilijk zijn.',
    blokken: [
      {
        kop: 'Wat oefent uw kind bij begrijpend lezen?',
        kaarten: [
          ['Letterlijk begrijpen', 'Wat staat er in de tekst? Informatie terugvinden en goed lezen wat er gevraagd wordt.'],
          ['Tussen de regels lezen', 'Wat bedoelt de schrijver, ook als het er niet letterlijk staat?'],
          ['Hoofdzaak en opbouw', 'Wat is het belangrijkste? Hoe is de tekst opgebouwd, en wat doen woorden als maar, want en daarom?'],
          ['Mening en argumenten', 'Wat vindt de schrijver, en waarom? Vanaf de bovenbouw ook betogen kritisch lezen.']
        ],
        na: 'Daarnaast oefent uw kind met roosters, tabellen en grafieken, en met verhalen en gedichten.'
      },
      {
        kop: 'Tips voor begrijpend lezen thuis',
        lijst: [
          '**Lees samen en praat erover.** Vraag na een stukje: wat denk je dat er nu gebeurt? Waarom deed hij dat?',
          '**Laat uw kind de vraag eerst goed lezen.** Veel fouten komen doordat de vraag te snel wordt gelezen.',
          '**Zoek het antwoord in de tekst terug.** Laat uw kind aanwijzen waar het staat.',
          '**Lees ook iets anders dan boeken.** Een recept, een folder of een nieuwsbericht voor kinderen is ook lezen.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Zo ziet een leesvraag eruit',
      tekst: 'Bij elke tekst horen een paar vragen. Elke tekst kan worden voorgelezen.',
      lijst: [
        ['Groep 4', 'Tekst: "Sam pakt zijn jas en zijn paraplu. Hij kijkt naar de grijze lucht." Wat voor weer is het?', '**Het gaat waarschijnlijk regenen.** Dat staat er niet letterlijk, maar de paraplu en de grijze lucht verraden het.'],
        ['Groep 6', 'In een zin staat "Het was koud. **Toch** ging Mila zwemmen." Wat betekent toch hier?', '**Ondanks dat het koud was.** Toch is een signaalwoord: er komt iets wat je niet verwacht.'],
        ['Groep 8', 'Een tekst eindigt met: "Daarom moet elke school een moestuin krijgen." Wat voor zin is dit?', '**Een conclusie, en de mening van de schrijver.** Het woord daarom laat zien dat er een conclusie volgt.']
      ]
    },
    vragen: [
      ['Mijn kind leest technisch nog langzaam. Kan het toch begrijpend lezen oefenen?', 'Ja. Elke tekst in Taal op Niveau kan worden voorgelezen. Zo oefent uw kind het begrijpen, ook als het technisch lezen nog moeite kost.'],
      ['Hoe lang zijn de teksten?', 'Dat hangt af van het niveau. In groep 3 zijn het korte verhaaltjes, op de middelbare school langere zakelijke teksten en betogen.'],
      ['Helpt dit ook voor de doorstroomtoets?', 'Ja. Lezen is een van de drie onderdelen van de doorstroomtoets. Voor groep 8 zijn er in de app ook oefentoetsen.']
    ]
  },
  {
    slug: 'woordenschat-oefenen', kruimel: 'Woordenschat oefenen', kort: 'Woorden, spreekwoorden en schooltaal',
    titel: 'Woordenschat oefenen en uitbreiden, groep 3 tot vwo',
    omschrijving: 'Woordenschat oefenen op het eigen niveau: woordbetekenis, synoniemen, spreekwoorden en woorden uit schoolvakken. Met uitleg bij elke fout en slim herhalen. Probeer het gratis.',
    eyebrow: 'Woordenschat · groep 3 tot en met 6 vwo',
    kop: 'Woordenschat oefenen: meer woorden, beter begrijpen',
    intro: 'Een kind dat veel woorden kent, begrijpt teksten beter, ook bij rekenen en wereldoriëntatie. Woordenschat groeit door veel te lezen en te praten, maar ook door gericht te oefenen met woorden die op school steeds terugkomen.',
    blokken: [
      {
        kop: 'Wat oefent uw kind?',
        kaarten: [
          ['Woordbetekenis', 'Wat betekent een woord, en welk woord past in deze zin?'],
          ['Synoniemen en tegenstellingen', 'Woorden die hetzelfde of juist het tegenovergestelde betekenen.'],
          ['Woordvorming', 'Hoe maak je van een werkwoord een zelfstandig naamwoord? Wat doen voor- en achtervoegsels?'],
          ['Uitdrukkingen en spreekwoorden', 'Figuurlijk taalgebruik, zoals "de kat uit de boom kijken".'],
          ['Schooltaal en vaktaal', 'Woorden die in de les en in toetsen steeds terugkomen, zoals "vergelijk", "verklaar" en "gevolg".']
        ]
      },
      {
        kop: 'Tips om de woordenschat thuis te vergroten',
        lijst: [
          '**Gebruik zelf rijke taal.** Zeg niet alleen "mooi", maar ook "prachtig", "sierlijk" of "kleurrijk".',
          '**Leg een nieuw woord uit met een voorbeeld.** Laat uw kind het daarna zelf in een zin gebruiken.',
          '**Lees voor, ook aan oudere kinderen.** Boeken bevatten veel woorden die in gesprekken weinig voorkomen.',
          '**Herhaal nieuwe woorden.** Een woord moet vaak terugkomen voordat het echt blijft.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      lijst: [
        ['Groep 4', 'Wat is het tegenovergestelde van "smal"?', '**breed.**'],
        ['Groep 6', 'Wat betekent "de kat uit de boom kijken"?', '**Eerst afwachten hoe iets loopt, voordat je iets doet.**'],
        ['Groep 8', 'In een toetsvraag staat: "Verklaar waarom de rivier overstroomde." Wat moet je doen?', '**Uitleggen hoe het komt, met een oorzaak.** Verklaren is meer dan alleen noemen.']
      ]
    },
    vragen: [
      ['Waarom is woordenschat zo belangrijk?', 'Wie een woord in een tekst niet kent, mist een stukje van de betekenis. Bij te veel onbekende woorden begrijpt een kind de tekst niet meer. Woordenschat is dus de basis van begrijpend lezen.'],
      ['Mijn kind is meertalig. Is dat een probleem?', 'Nee. Meertalige kinderen hebben vaak wel extra baat bij het oefenen van schooltaal en Nederlandse uitdrukkingen. In Taal op Niveau oefent uw kind op het eigen niveau.'],
      ['Komen geoefende woorden terug?', 'Ja. Wat uw kind beheerst, komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Zo onthoudt het de woorden blijvend.']
    ]
  },
  {
    slug: 'doorstroomtoets-taal-oefenen', kruimel: 'Doorstroomtoets taal oefenen', kort: 'Groep 7 en 8: lezen en taalverzorging',
    titel: 'Doorstroomtoets taal oefenen: lezen en taalverzorging',
    omschrijving: 'Taal oefenen voor de doorstroomtoets in groep 8: begrijpend lezen, spelling en werkwoordspelling op 1F en 2F, met oefentoetsen en uitleg bij elke fout. Probeer het gratis.',
    eyebrow: 'Doorstroomtoets · groep 7 en 8',
    kop: 'De doorstroomtoets taal: goed voorbereid op lezen en taalverzorging',
    intro: 'In groep 8 maakt uw kind de doorstroomtoets. Twee van de drie onderdelen gaan over taal: lezen en taalverzorging. Met gericht oefenen op de basis weet uw kind wat het kan verwachten, en gaat het rustiger de toets in.',
    blokken: [
      {
        kop: 'Wat is de doorstroomtoets?',
        tekst: [
          'De doorstroomtoets is de verplichte toets aan het eind van de basisschool. Sinds het schooljaar 2023-2024 vervangt hij de eindtoets. In 2027 maken alle leerlingen van groep 8 hem tussen 25 januari en 12 februari. De school kiest de dag.',
          'De toets meet lezen, taalverzorging en rekenen. Voor lezen en taalverzorging ziet u in de uitslag of uw kind het niveau **1F** heeft gehaald, en of het al het streefniveau **2F** haalt.',
          'De uitslag kan het schooladvies nog omhoog bijstellen, nooit omlaag.'
        ]
      },
      {
        kop: 'Wat kun je thuis het best oefenen?',
        lijst: [
          '**Begrijpend lezen:** de hoofdgedachte vinden, signaalwoorden herkennen en tussen de regels lezen.',
          '**Werkwoordspelling:** d, t of dt, \'t kofschip en het voltooid deelwoord.',
          '**Spelling en leestekens:** lastige woorden, hoofdletters, komma\'s en aanhalingstekens.',
          '**Zinsbouw:** zinnen goed opbouwen en de goede verbindingswoorden kiezen.',
          '**Een oefentoets maken:** zo weet uw kind wat het kan verwachten.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Zo ziet een toetsopgave eruit',
      lijst: [
        ['1F', 'Welke zin is goed? A. Hij vind het leuk. B. Hij vindt het leuk.', '**B.** De stam is vind, en bij hij komt er een t bij: vindt.'],
        ['1F', 'Kies daarom, toch of want: "Het regende hard. … gingen we naar buiten."', '**Toch.** Er volgt iets wat je niet verwacht: ondanks de regen gingen ze naar buiten.'],
        ['2F', 'Welke zin is goed geschreven? A. Mila zegt: "ik ga mee." B. Mila zegt: "Ik ga mee."', '**B.** Wat iemand letterlijk zegt, begint met een hoofdletter, ook na een dubbele punt.']
      ]
    },
    vragen: [
      ['Wanneer is de doorstroomtoets in 2027?', 'Alle leerlingen van groep 8 maken de toets tussen 25 januari en 12 februari 2027. De school kiest binnen die periode de dag. De papieren toets is op 26 en 27 januari 2027.'],
      ['Wat betekenen 1F en 2F bij taal?', '1F is het fundamentele niveau: wat elk kind aan het eind van de basisschool zou moeten kunnen. 2F is het streefniveau voor groep 8. In de app ziet uw kind bij elk niveau welke groep of klas erbij hoort.'],
      ['Kan mijn kind in de app een oefentoets maken?', 'Ja. Taal op Niveau heeft oefentoetsen voor de doorstroomtoets in groep 8. Na afloop ziet uw kind per onderdeel wat goed ging, en de fouten komen later terug.']
    ]
  }
];
