// ===== Kleine leerdoelen van niveau 1 tot en met 6 naar minstens 12 vragen (verbeterronde 8, voorstel V3) =====
// Waarom: bij 8 tot 10 vragen kwam dezelfde vraag bij gespreid herhalen snel terug.
// Dit deel gaat over woordenschat, zinnen, spreken en klanken. De lees- en luisterleerdoelen hebben nieuwe teksten
// nodig en komen in een volgende ronde.
// Nieuwe woorden bij de beginwoorden staan ook in RIJM, zodat ze bij rijmen nooit een tweede goed antwoord worden.
// Laadt na l9-slot en vóór l9b-vormen.
(function(){
  const erbij=(id,regels)=>{ const ld=LD[id]; if(!ld||!ld.pool) throw new Error('Ronde 8 V3: onbekend leerdoel '+id);
    const bestaand=new Set(ld.pool.map(q=>String(q.vraag)+'|'+String(q.goed)));
    for(const x of regels){ const q=parseMC(x); if(ld.pool[0]&&ld.pool[0].uitleg&&!q.uitleg) q.uitleg=ld.pool[0].uitleg;
      const k=String(q.vraag)+'|'+String(q.goed); if(bestaand.has(k)) continue; bestaand.add(k); ld.pool.push(q) } };
  const HOOFD=s=>s.charAt(0).toUpperCase()+s.slice(1);

  // ---------- S0.plakken en Z0.woorden (groep 3, begin) ----------
  const NIEUW=[['kat','k-a-t',3,'🐱'],['jas','j-a-s',3,'🧥'],['vos','v-o-s',3,'🦊'],['kip','k-i-p',3,'🐔'],['tas','t-a-s',3,'👜'],['aap','aa-p',2,'🐒']];
  NIEUW.forEach(([w,h,n,e])=>{ if(!BEGIN_WOORDEN.some(x=>x[0]===w)) BEGIN_WOORDEN.push([w,e]); if(!KLANKEN.some(x=>x[0]===w)) KLANKEN.push([w,h,n]);
    if(!RIJM.some(x=>x.includes(w))) throw new Error('Ronde 8 V3: '+w+' moet ook in RIJM staan') });
  BEGIN_ZINNEN.push(['Bram fietst snel.',3],['De vis zwemt.',3],['Ik zie de maan.',4],['Oma bakt een taart.',4],['Wij spelen buiten.',3],
    ['De bal is weg.',4],['Tim heeft een hond.',4],['Mijn kat is wit.',4]);

  // ---------- W1.groep: welk woord hoort er niet bij? ----------
  // [groep, hoe je zegt dat een woord erbij hoort, woorden]
  const GROEP=[['fruit','is fruit',['appel','peer','banaan','druif','kers','aardbei']],
    ['kleur','is een kleur',['rood','blauw','geel','groen','paars','wit']],
    ['boerderij','is een dier van de boerderij',['koe','varken','schaap','kip','geit','paard']],
    ['kleren','is iets om aan te trekken',['broek','jas','trui','sok','rok','muts']],
    ['vervoer','is iets om mee te reizen',['auto','bus','trein','fiets','boot','tram']],
    ['lichaam','is een deel van je lichaam',['oog','neus','mond','oor','hand','voet']],
    ['speelgoed','is speelgoed',['bal','pop','knuffel','vlieger','puzzel','tol']],
    ['meubel','is een meubel',['stoel','tafel','bed','kast','kruk']]];
  { const r=RNG(8081), regels=[];
    for(let i=0;i<16;i++){ const [,zin,ws]=GROEP[i%GROEP.length], ander=GROEP[(i+3)%GROEP.length];
      const drie=r.shuffle(ws).slice(0,3), odd=r.pick(ander[2]), rij=r.shuffle(drie.concat([odd]));
      regels.push(`Welk woord hoort er niet bij: ${rij.join(', ')}?|${odd}|`+drie.map(w=>`${w}§${HOOFD(w)} ${zin}, net als de andere twee. ${HOOFD(odd)} hoort er niet bij.`).join('|')) }
    erbij('W1.groep',regels); }

  // ---------- Z1.vraagzin: punt of vraagteken ----------
  const VRAAG=['Mag ik een glas water','Wanneer begint de film','Kun jij goed zwemmen','Waarom huilt de baby','Speel jij ook mee'];
  const PUNT=['Mijn zus is zeven jaar','We gaan morgen naar opa','De kat zit op het dak','Ik lust geen spruitjes'];
  erbij('Z1.vraagzin',[
    ...VRAAG.map(z=>`Wat moet er aan het eind: "${z}"|?|.§Je vraagt iets: vraagteken.|!§Een uitroepteken zet je bij een uitroep. Hier stel je een vraag.`),
    ...PUNT.map(z=>`Wat moet er aan het eind: "${z}"|.|?§Je vertelt iets en je vraagt niets: punt.|!§Een uitroepteken zet je bij een uitroep, zoals "Pas op!". Hier vertel je gewoon iets.`)]);

  // ---------- Z2.gesprek ----------
  erbij('Z2.gesprek',[
    'Je wilt iets lenen van een klasgenoot. Wat zeg je?|Mag ik je gum even lenen?|Geef me je gum.§Dat is niet beleefd. Je vraagt het netjes.|Ik pak je gum, hoor.§Je pakt niet zomaar iets van een ander. Je vraagt het eerst.|Gum!§Met één woord weet de ander niet wat je wilt. Stel een hele vraag.',
    'Je botst per ongeluk tegen een klasgenoot aan. Wat zeg je?|Sorry, dat was per ongeluk. Gaat het?|Kijk dan ook uit!§Jij botste tegen de ander aan. Dan zeg je sorry.|Niets, je loopt gewoon door.§Laat merken dat het je spijt: zeg sorry.|Haha, je viel bijna!§Uitlachen is onaardig. Zeg sorry en vraag of het gaat.',
    'De juf vraagt hoe je weekend was. Wat is een goed antwoord?|Leuk! Ik ben met mijn opa gaan vissen.|Gewoon.§Met één woord vertel je bijna niets. Vertel wat je deed.|Weet ik niet meer.§Denk even na en vertel één ding dat je deed.|Waarom wilt u dat weten?§De juf is benieuwd. Vertel kort wat je deed.',
    'Een klasgenoot vertelt een grap die jij al kent. Wat doe je?|Je luistert en lacht mee, of je zegt vriendelijk dat je hem al kent.|Je roept: "Saai, die ken ik al!"§Dat is niet aardig. Je kunt het vriendelijk zeggen.|Je vertelt snel zelf het einde van de grap.§Dan bederf je de grap voor de anderen.|Je gaat iets anders doen.§Dan luister je niet naar je klasgenoot.'
  ]);

  // ---------- Z3.tijd ----------
  erbij('Z3.tijd',[
    '"Volgende week gaan we op kamp." Wanneer gebeurt dit?|later (toekomst)|vroeger (verleden)§"Volgende week" is nog niet geweest.|nu (heden)§Het gebeurt pas volgende week.',
    '"Ik heb mijn tanden gepoetst." Wanneer gebeurde dit?|vroeger (verleden)|later (toekomst)§"Heb gepoetst" betekent dat het al gebeurd is.|nu (heden)§Het poetsen is al klaar: het is al gebeurd.',
    '"De baby slaapt." Wanneer gebeurt dit?|nu (heden)|vroeger (verleden)§"Slaapt" is tegenwoordige tijd: het gebeurt nu.|later (toekomst)§"Slaapt" vertelt over nu.',
    'Maak de zin verleden tijd: "Ik drink melk."|Ik dronk melk.|Ik drinkte melk.§Drinken verandert in de verleden tijd: ik dronk.|Ik drink melk.§Dat is nog tegenwoordige tijd.',
    'Maak de zin verleden tijd: "Wij zingen een lied."|Wij zongen een lied.|Wij zingden een lied.§Zingen verandert in de verleden tijd: wij zongen.|Wij zingen een lied.§Dat is nog tegenwoordige tijd.',
    'Maak de zin verleden tijd: "Ik woon in een flat."|Ik woonde in een flat.|Ik woonden in een flat.§Bij ik hoort woonde, zonder n.|Ik woon in een flat.§Dat is nog tegenwoordige tijd.',
    'Welke zin gaat over nu?|Ik lees een boek.|Ik las een boek.§"Las" is verleden tijd.|Ik ga een boek lezen.§"Ga lezen" gaat over later.'
  ]);

  // ---------- Z4.spreekbeurt ----------
  erbij('Z4.spreekbeurt',[
    'Hoe hard praat je tijdens je spreekbeurt?|zo dat ook de kinderen achterin je goed horen|zo zacht mogelijk, dan valt een foutje niet op§Dan hoort de klas je niet.|zo hard als je kunt schreeuwen§Schreeuwen is niet prettig om naar te luisteren.',
    'Je hebt een plaatje van je onderwerp. Wanneer laat je het zien?|op het moment dat je erover vertelt|aan het eind, als je klaar bent met vertellen§Dan helpt het plaatje niet meer bij je uitleg.|de hele tijd, ook als je over iets anders praat§Dan kijkt de klas naar het plaatje en niet naar jou.',
    'Hoe kies je een onderwerp voor je spreekbeurt?|iets wat je leuk vindt en waar je genoeg over kunt vinden|iets waar je nog nooit van gehoord hebt§Dan moet je alles nog uitzoeken en is vertellen lastig.|iets wat de klas al helemaal kent§Dan leert de klas niets nieuws.',
    'Hoe vaak oefen je je spreekbeurt?|tot je hem bijna zonder spiekbriefje kunt houden|één keer, de avond ervoor§Dan ben je nog onzeker.|helemaal niet, je leest gewoon alles voor§Voorlezen is saai om naar te luisteren. Oefen, zodat je kunt vertellen.'
  ]);

  // ---------- Z4.zinsbouw: soort zin ----------
  const SOORT={
    'mededelende zin':['vraagzin§Er staat geen vraagteken: je vraagt niets.','gebiedende zin§Je geeft geen opdracht, je vertelt iets.','uitroep§Een uitroep laat een gevoel horen en eindigt met een uitroepteken.'],
    'vraagzin':['gebiedende zin§Er staat een vraagteken: je stelt een vraag.','mededelende zin§Een mededelende zin eindigt met een punt. Hier staat een vraagteken.','uitroep§Een uitroep eindigt met een uitroepteken.'],
    'gebiedende zin':['vraagzin§Er staat geen vraagteken en geen vraag in.','mededelende zin§Je vertelt niets: je geeft een opdracht.','uitroep§Een uitroep laat een gevoel horen. Hier geef je een opdracht.']};
  const ZINNEN=[['Mijn oma woont in Zwolle.','mededelende zin'],['De trein vertrekt om acht uur.','mededelende zin'],['Wij hebben een nieuwe juf.','mededelende zin'],
    ['Hoe laat begint de les?','vraagzin'],['Heb jij een huisdier?','vraagzin'],['Waarom is de lucht blauw?','vraagzin'],
    ['Pak je boek erbij.','gebiedende zin'],['Kom even hier.','gebiedende zin'],['Schrijf je naam op het blad.','gebiedende zin']];
  erbij('Z4.zinsbouw',ZINNEN.map(([z,s])=>`Wat voor zin is dit? <i>${z}</i>|${s}|${SOORT[s].join('|')}`));

  // ---------- W5.vorming: woordfamilies ----------
  erbij('W5.vorming',[
    'Welk woord hoort <b>niet</b> bij de familie van "werken"?|wereld|werker§Een werker is iemand die werkt. Dat hoort wel bij de familie.|werkplaats§In een werkplaats werk je. Dat hoort wel bij de familie.|huiswerk§Huiswerk is werk dat je thuis doet. Dat hoort wel bij de familie.',
    'Welk woord hoort <b>niet</b> bij de familie van "zwemmen"?|zwerven|zwembad§In een zwembad zwem je. Dat hoort wel bij de familie.|zwemmer§Een zwemmer is iemand die zwemt.|zwemles§Op zwemles leer je zwemmen.',
    'Wat is een bakkerij?|een plek waar brood wordt gebakken|een bakker die heel veel bakt§Een bakkerij is een plek of bedrijf, geen persoon.|een groot bakblik§Een bakblik is iets anders. Een bakkerij is een plek of bedrijf.',
    'Welk woord is de persoon die iets uitvindt?|uitvinder|uitvinding§Een uitvinding is het ding dat iemand bedenkt.|uitvinden§Uitvinden is het werkwoord, niet de persoon.',
    'Welk woord hoort bij de familie van "koken"?|kookboek|koek§Koek lijkt erop, maar heeft niets met koken te maken.|kikker§Kikker heeft niets met koken te maken.'
  ]);

  // ---------- Z6.presenteren ----------
  erbij('Z6.presenteren',[
    'Je publiek kijkt verveeld. Wat doe je?|Je stelt een vraag aan het publiek of je laat een voorbeeld zien.|Je gaat sneller praten, dan ben je eerder klaar.§Dan begrijpt het publiek nog minder.|Je zegt dat ze beter moeten opletten.§Dat maakt het niet boeiender. Betrek je publiek erbij.',
    'Hoe sluit je een presentatie goed af?|Je vat de belangrijkste punten samen en bedankt het publiek.|Je zegt "Dat was het" en gaat zitten.§Zo mist je publiek een duidelijk slot.|Je begint aan een nieuw onderwerp.§Een nieuw onderwerp aan het eind verwart je publiek.',
    'In een discussie ben je het niet eens met Lotte. Wat zeg je?|Ik begrijp je punt, maar ik denk er anders over, omdat …|Wat jij zegt, slaat nergens op.§Dat is onbeleefd en het is geen argument.|Ik heb gewoon gelijk.§Je geeft geen reden. Leg uit waarom je het anders ziet.',
    'Waarom kijk je je publiek aan tijdens een presentatie?|Zo voelt je publiek zich aangesproken en houd je de aandacht vast.|Zo zie je wie er niet oplet en kun je die persoon aanspreken.§Je kijkt je publiek aan om het erbij te houden, niet om mensen aan te spreken.|Dat hoeft niet; je kunt beter naar je dia kijken.§Als je naar je dia kijkt, verlies je het contact met je publiek.'
  ]);

  // ---------- Z6.zinsbouw ----------
  erbij('Z6.zinsbouw',[
    'Welke combinatie is het best? <i>Het regende. We gingen toch fietsen.</i>|Hoewel het regende, gingen we fietsen.|Omdat het regende, gingen we fietsen.§Omdat geeft een reden. Regen is geen reden om te gaan fietsen.|Het regende, dus gingen we fietsen.§Dus geeft een gevolg. Fietsen is geen gevolg van regen.',
    'Welke combinatie is het best? <i>Ik had honger. Ik pakte een boterham.</i>|Omdat ik honger had, pakte ik een boterham.|Hoewel ik honger had, pakte ik een boterham.§Hoewel geeft een tegenstelling. Honger is juist de reden.|Ik had honger, maar ik pakte een boterham.§Maar geeft een tegenstelling. Honger is juist de reden.',
    'Welk woord past het best? <i>Eerst deden we de afwas. ___ keken we een film.</i>|Daarna|Want§Want geeft een reden, geen volgorde.|Maar§Maar geeft een tegenstelling, geen volgorde.|Omdat§Omdat begint een bijzin met een reden.',
    'Welke zin heeft de goede volgorde?|Gisteren speelde ik met mijn broer.|Gisteren ik speelde met mijn broer.§Na "gisteren" komt eerst de persoonsvorm: speelde.|Gisteren met mijn broer ik speelde.§Na "gisteren" komt eerst de persoonsvorm: speelde.'
  ]);
})();
