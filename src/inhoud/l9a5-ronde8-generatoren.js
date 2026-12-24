// ===== Meer verschillende vragen bij regelgestuurde leerdoelen (verbeterronde 8, voorstel V1) =====
// Waarom: deze leerdoelen hadden 7 tot 10 verschillende vragen. Bij gespreid herhalen kwam dezelfde vraag dan snel terug.
// Hier maakt een sjabloon met een met de hand gekozen lijst de vragen, zodat er steeds precies één goed antwoord is.
// Twijfelgevallen volgens Taaladvies.net: na alles, iets, niets, het enige en een overtreffende trap mag zowel wat
// als dat. Daarom staat "dat" daar nooit als foute keuze.
// Laadt na l9-slot en vóór l9b-vormen (die op basis van de pools de vormen kiest).
(function(){
  const erbij=(id,regels)=>{ const ld=LD[id]; if(!ld||!ld.pool) throw new Error('Ronde 8: onbekend leerdoel '+id);
    const bestaand=new Set(ld.pool.map(q=>String(q.vraag)+'|'+String(q.goed)));
    for(const x of regels){ const q=parseMC(x); if(q.uitleg) q.eigen=true; if(ld.pool[0]&&ld.pool[0].uitleg&&!ld.pool[0].eigen&&!q.uitleg) q.uitleg=ld.pool[0].uitleg;
      const k=String(q.vraag)+'|'+String(q.goed); if(bestaand.has(k)) continue; bestaand.add(k); ld.pool.push(q) } };
  const HOOFD=s=>s.charAt(0).toUpperCase()+s.slice(1);

  // ---------- S0.rijm: meer rijmparen, en beide woorden kunnen de vraag zijn ----------
  RIJM.push(['kat','rat','🐱','🐀'],['schaap','aap','🐑','🐒'],['jas','tas','🧥','👜'],['vos','bos','🦊','🌲'],['hand','tand','✋','🦷'],
    ['kip','schip','🐔','🚢'],['kaas','vaas','🧀','🏺'],['taart','paard','🎂','🐴'],['vuur','muur','🔥','🧱'],['hond','mond','🐕','👄'],
    ['broek','boek','👖','📖'],['sneeuw','leeuw','❄️','🦁'],['slee','zee','🛷','🌊'],['ei','bij','🥚','🐝']);
  { const ld=LD['S0.rijm'], oud=ld.gen;
    ld.gen=r=>{ const v=oud(r); return r.ja()?Object.assign({},v,{a:v.b,b:v.a,ea:v.eb,eb:v.ea}):v }; }

  // ---------- S2.auou: meer woorden met au en ou ----------
  { const c=HOKJES4.find(x=>x.id==='S2.auou');
    c.woorden.push(['zout',['z','ou','t'],'🧂',1],['blauw',['b','l','au','w'],'🔵',2],['vrouw',['v','r','ou','w'],'👩',2],['bout',['b','ou','t'],'🔩',1],
      ['koud',['k','ou','d'],'🥶',1],['augurk',['au','g','u','r','k'],'🥒',0],['fout',['f','ou','t'],'❌',1],['oud',['ou','d'],'👵',0],['stout',['s','t','ou','t'],'😈',2]);
    // foute keuzes mogen geen bestaand woord zijn
    ECHT4.push('zoet','stoet','stuit','boet','buit','zuit','foet','oed','uit','stoot','zoot','koed','vroew','faut','blouw'); }

  // ---------- S8.komma: komma na een bijzin vooraan, na een aanspreking en na ja/nee ----------
  // [bijzin, hoofdzin die met de persoonsvorm begint, persoonsvorm]
  const BIJZIN=[['Als het morgen regent','blijven we binnen','blijven'],['Omdat de trein vertraging had','kwam ik te laat','kwam'],
    ['Toen de bel ging','renden de kinderen naar buiten','renden'],['Zodra het licht groen wordt','mag je oversteken','mag'],
    ['Hoewel hij moe was','maakte hij zijn huiswerk af','maakte'],['Voordat je gaat eten','moet je je handen wassen','moet'],
    ['Terwijl mama kookte','dekte ik de tafel','dekte'],['Als je goed oefent','word je steeds beter','word'],
    ['Omdat het zo warm was','gingen we zwemmen','gingen'],['Toen we bij de dierentuin aankwamen','was het al druk','was'],
    ['Zodra de zon opkomt','beginnen de vogels te fluiten','beginnen'],['Hoewel het hard waaide','ging de wedstrijd door','ging'],
    ['Voordat we vertrokken','controleerde papa de banden','controleerde'],['Wie het eerst klaar is','mag een spelletje kiezen','mag'],
    ['Als de wekker gaat','sta ik meteen op','sta'],['Omdat ik mijn sleutel kwijt was','belde ik aan bij de buren','belde']];
  const AANSPREEK=[['Lisa','kun je de deur dichtdoen?'],['Daan','wil je de ramen openzetten?'],['Mees','heb je je gymtas bij je?'],
    ['Fleur','zullen we samen fietsen?'],['Juf','mag ik naar de wc?'],['Opa','komt u vanavond eten?'],['Noah','pas op voor die fiets!'],['Mama','waar is mijn sjaal?']];
  const JANEE=[['Ja','ik heb mijn huiswerk af.'],['Nee','dat is niet de bedoeling.'],['Ja','we gaan morgen naar de bioscoop.'],
    ['Nee','ik heb geen honger.'],['Ja','dat boek heb ik al gelezen.'],['Nee','de winkel is vandaag dicht.']];
  erbij('S8.komma',[
    ...BIJZIN.map(([b,h,pv])=>{ const w=b.split(' '), hw=h.split(' ');
      return `Welke zin is goed?|${b}, ${h}.|${b} ${h}.§Na de bijzin vooraan ("${b}") komt een komma, vlak vóór de persoonsvorm "${pv}".|${w[0]}, ${w.slice(1).join(' ')} ${h}.§Na ${w[0].toLowerCase()} komt geen komma. De komma staat na de hele bijzin.|${b} ${hw[0]}, ${hw.slice(1).join(' ')}.§De komma staat vóór de persoonsvorm "${pv}", niet erna.` }),
    ...AANSPREEK.map(([n,r])=>{ const w=r.split(' ');
      return `Welke zin is goed?|${n}, ${r}|${n} ${r}§Je spreekt ${n} aan. Na de naam komt een komma.|${n} ${w.slice(0,2).join(' ')}, ${w.slice(2).join(' ')}§De komma staat na de naam, want je spreekt ${n} aan.` }),
    ...JANEE.map(([j,r])=>{ const w=r.split(' ');
      return `Welke zin is goed?|${j}, ${r}|${j} ${r}§Na ja of nee aan het begin van de zin komt een komma.|${j} ${w[0]}, ${w.slice(1).join(' ')}§De komma staat direct na ${j.toLowerCase()}.` })
  ]);

  // ---------- S10.leestekens: dubbele punt en puntkomma ----------
  const OPSOM=[['Voor pannenkoeken heb je drie dingen nodig','bloem, melk en eieren'],['Dit zit er in de tas','een handdoek, een zwembroek en een flesje water'],
    ['We bezoeken deze zomer drie steden','Parijs, Rome en Berlijn'],['Op het rooster staan vandaag','Nederlands, wiskunde en biologie'],
    ['Je hebt twee keuzes','meedoen of thuisblijven'],['Dit zijn de regels in het lokaal','niet rennen, niet schreeuwen en niet eten'],
    ['Neem voor de excursie mee','een lunchpakket, regenkleding en stevige schoenen'],['De winnaars van de quiz zijn bekend','Sanne, Omar en Lotte']];
  const UITLEG=[['Hij had maar één wens','een eigen hond'],['De oorzaak van de storing bleek simpel','een lege batterij'],
    ['Er is één ding dat ik nooit vergeet','mijn eerste optreden'],['Het advies van de dokter was duidelijk','veel rusten en veel drinken'],
    ['Er ontbrak nog één ding op het feest','de taart'],['Het geheim van zijn succes is eenvoudig','elke dag oefenen']];
  const CITAAT=[['De trainer riep','"Nog vijf minuten!"'],['Op het bord bij het hek stond','"Verboden toegang"'],
    ['De directeur zei','"Morgen is de school dicht."'],['Mijn opa zegt altijd','"Wie niet waagt, die niet wint."']];
  const PUNTKOMMA=[['Sommige leerlingen fietsen naar school','anderen komen met de bus'],['Het eerste deel van de film was saai','het tweede deel was spannend'],
    ['Papa kookt vanavond','mama doet de afwas'],['In de zomer is het strand vol','in de winter is het er stil'],
    ['Mijn broer houdt van voetbal','mijn zus houdt van hockey'],['De ene groep bouwde een brug','de andere groep maakte een toren'],
    ['Het regende de hele ochtend','\'s middags scheen de zon']];
  const V='Welk leesteken past het best?';
  erbij('S10.leestekens',[
    ...OPSOM.map(([a,b])=>`${V} <i>${a} ___ ${b}.</i>|:|;§Een puntkomma zet je tussen twee volledige zinnen. Hier volgt een opsomming: dubbele punt.|?§Er wordt geen vraag gesteld. Een opsomming kondig je aan met een dubbele punt.`),
    ...UITLEG.map(([a,b])=>`${V} <i>${a} ___ ${b}.</i>|:|;§Na de puntkomma volgt geen volledige zin. Hier kondig je een uitleg aan: dubbele punt.|?§Er wordt geen vraag gesteld. Een uitleg kondig je aan met een dubbele punt.`),
    ...CITAAT.map(([a,b])=>`${V} <i>${a} ___ ${b}</i>|:|;§Voor een citaat zet je een dubbele punt, geen puntkomma.|,§Voor een citaat zet je een dubbele punt.`),
    ...PUNTKOMMA.map(([a,b])=>`${V} <i>${a} ___ ${b}.</i>|;|:§Het tweede deel is geen uitleg of aankondiging van het eerste. Twee nauw verwante zinnen scheid je met een puntkomma.|?§Er wordt geen vraag gesteld.`)
  ]);

  // ---------- S12.leestekens: beperkende of uitbreidende bijzin ----------
  // [onderwerp, bijzin met die, rest van de hoofdzin]
  const BEPERK=[['De leerlingen','die hun huiswerk vergeten waren','moesten nablijven'],['De appels','die rot waren','werden weggegooid'],
    ['De treinen','die vertraging hadden','reden later door'],['De spelers','die geblesseerd waren','bleven op de bank'],
    ['De huizen','die aan de dijk stonden','liepen onder water'],['De klanten','die in de rij stonden','kregen een gratis kop koffie'],
    ['De deelnemers','die de finish haalden','kregen een medaille'],['De boeken','die te laat werden ingeleverd','kostten een boete'],
    ['De studenten','die het examen haalden','vierden feest'],['De fietsen','die verkeerd geparkeerd stonden','werden weggesleept'],
    ['De auto\'s','die te hard reden','kregen een bekeuring'],['De planten','die geen water kregen','gingen dood'],['De kinderen','die ziek waren','bleven thuis']];
  erbij('S12.leestekens',BEPERK.flatMap(([o,b,r])=>{ const kern=b.replace(/^die /,''), klein=o.replace(/^De /,'');
    const met=`${o}, ${b}, ${r}.`, zonder=`${o} ${b}, ${r}.`, fout=`${o} die, ${kern}, ${r}.`;
    return [
      `Welke zin zegt dat <b>alle</b> ${klein} ${kern}?|${met}|${zonder}§Zonder komma's is de bijzin beperkend: het gaat dan alleen om de ${klein} die ${kern}.|${fout}§Na die komt geen komma. Een uitbreidende bijzin staat in zijn geheel tussen komma's.`,
      `Welke zin gaat <b>alleen</b> over de ${klein} ${b}?|${zonder}|${met}§Met komma's is de bijzin uitbreidend: dan geldt hij voor alle ${klein}.|${fout}§Na die komt geen komma. Een beperkende bijzin krijgt alleen een komma aan het eind.`] }));

  // ---------- S11.hoofdletters: eigennaam of gewoon woord (spelling volgens Woordenlijst.org) ----------
  // [goed, fout§uitleg, fout§uitleg]
  const HL=[
    ['De burgemeester opende de nieuwe brug.','De Burgemeester opende de nieuwe brug.§Burgemeester is een functie, geen naam: kleine letter.','De burgemeester opende de Nieuwe Brug.§Nieuwe brug is hier geen naam, maar een gewone beschrijving.'],
    ['Het rapport gaat naar de Tweede Kamer.','Het rapport gaat naar de tweede kamer.§De Tweede Kamer is een instelling met een eigen naam: hoofdletters.','Het Rapport gaat naar de Tweede Kamer.§Rapport is een gewoon woord.'],
    ['Mijn tante werkt bij de Belastingdienst.','Mijn tante werkt bij de belastingdienst.§De Belastingdienst is de naam van een organisatie: hoofdletter.','Mijn Tante werkt bij de Belastingdienst.§Tante is een gewoon woord.'],
    ['De rechter deed vandaag uitspraak.','De Rechter deed vandaag uitspraak.§Rechter is een functie: kleine letter.','De rechter deed vandaag Uitspraak.§Uitspraak is een gewoon woord.'],
    ['In de middeleeuwen werden veel kastelen gebouwd.','In de Middeleeuwen werden veel kastelen gebouwd.§Een tijdperk zoals de middeleeuwen schrijf je met een kleine letter.','In de middeleeuwen werden veel Kastelen gebouwd.§Kastelen is een gewoon woord.'],
    ['Ze studeert rechten aan de Universiteit Utrecht.','Ze studeert rechten aan de universiteit Utrecht.§Universiteit Utrecht is de officiële naam: beide woorden met een hoofdletter.','Ze studeert Rechten aan de Universiteit Utrecht.§De naam van een studie schrijf je met een kleine letter.'],
    ['Hij werkt als docent op een havo.','Hij werkt als docent op een HAVO.§Schoolsoorten schrijf je met kleine letters.','Hij werkt als Docent op een havo.§Docent is een beroep: kleine letter.'],
    ['We vieren Koningsdag in Den Haag.','We vieren koningsdag in Den Haag.§Feestdagen krijgen een hoofdletter.','We vieren Koningsdag in den Haag.§In Den Haag krijgt ook den een hoofdletter.'],
    ['Het boek gaat over de Tweede Wereldoorlog.','Het boek gaat over de tweede wereldoorlog.§De Tweede Wereldoorlog is een naam: hoofdletters.','Het boek gaat over de Tweede wereldoorlog.§Beide woorden krijgen een hoofdletter.'],
    ['Deze Franse kaas is erg lekker.','Deze franse kaas is erg lekker.§Een bijvoeglijk naamwoord van een land krijgt een hoofdletter: Frans, Franse.','Deze Franse Kaas is erg lekker.§Kaas is een gewoon woord.'],
    ['Het Nederlands elftal won de wedstrijd.','Het nederlands elftal won de wedstrijd.§Nederlands is afgeleid van een land: hoofdletter.','Het Nederlands Elftal won de wedstrijd.§Elftal is een gewoon woord.'],
    ['De premier hield een toespraak.','De Premier hield een toespraak.§Premier is een functie: kleine letter.','De premier hield een Toespraak.§Toespraak is een gewoon woord.'],
    ['De ministerraad vergadert op vrijdag.','De Ministerraad vergadert op vrijdag.§Ministerraad schrijf je met een kleine letter.','De ministerraad vergadert op Vrijdag.§Dagen van de week krijgen een kleine letter.'],
    ['We wonen vlak bij de Noordzee.','We wonen vlak bij de noordzee.§De Noordzee is een aardrijkskundige naam: hoofdletter.','We wonen vlak bij de Noord-Zee.§Noordzee is één woord, zonder streepje.'],
    ['Het museum ligt in Zuid-Holland.','Het museum ligt in Zuid-holland.§Beide delen van Zuid-Holland krijgen een hoofdletter.','Het Museum ligt in Zuid-Holland.§Museum is een gewoon woord.'],
    ['Ze woont in Zuid-Frankrijk.','Ze woont in zuid-Frankrijk.§Zuid-Frankrijk schrijf je met twee hoofdletters.','Ze woont in Zuid Frankrijk.§Tussen Zuid en Frankrijk staat een streepje.'],
    ['Het Rode Kruis hielp de slachtoffers.','Het rode kruis hielp de slachtoffers.§Het Rode Kruis is de naam van een organisatie: hoofdletters.','Het Rode Kruis hielp de Slachtoffers.§Slachtoffers is een gewoon woord.'],
    ['Hij is lid van de gemeenteraad.','Hij is lid van de Gemeenteraad.§Gemeenteraad is geen eigennaam: kleine letter.','Hij is Lid van de gemeenteraad.§Lid is een gewoon woord.'],
    ['Pasen valt dit jaar in april.','pasen valt dit jaar in april.§Feestdagen krijgen een hoofdletter, en een zin begint met een hoofdletter.','Pasen valt dit jaar in April.§Maanden schrijf je met een kleine letter.'],
    ['Ze begon vorig jaar een eigen bv.','Ze begon vorig jaar een eigen BV.§Volgens de Woordenlijst schrijf je bv met kleine letters.','Ze begon vorig jaar een eigen b.v.§Volgens de Woordenlijst schrijf je bv zonder punten.'],
    ['Het btw-tarief gaat omhoog.','Het BTW-tarief gaat omhoog.§Volgens de Woordenlijst schrijf je btw met kleine letters.','Het btw tarief gaat omhoog.§Btw-tarief schrijf je met een streepje.'],
    ['De Verenigde Naties vergaderen in New York.','De Verenigde naties vergaderen in New York.§Verenigde Naties is een naam: beide woorden met een hoofdletter.','De Verenigde Naties vergaderen in new York.§New York is een naam: beide woorden met een hoofdletter.'],
    ['In de vakantie gaan we naar de Veluwe.','In de vakantie gaan we naar de veluwe.§De Veluwe is een aardrijkskundige naam: hoofdletter.','In de Vakantie gaan we naar de Veluwe.§Vakantie is een gewoon woord.'],
    ['Mijn zus leert Spaans op de universiteit.','Mijn zus leert spaans op de universiteit.§Talen krijgen een hoofdletter.','Mijn zus leert Spaans op de Universiteit.§Universiteit is hier geen naam.']];
  erbij('S11.hoofdletters',HL.map(([g,a,b])=>`Welke zin is goed?|${g}|${a}|${b}`));

  // ---------- Z5.dubbelop: twee woorden die hetzelfde zeggen ----------
  const DUBBEL=[['We werken samen aan het project.','We werken samen met elkaar aan het project.','Samen en met elkaar betekenen hetzelfde.','met elkaar','aan het project','we werken'],
    ['Kun je de vraag herhalen?','Kun je de vraag nog een keer herhalen?','Herhalen betekent al: nog een keer zeggen.','nog een keer','de vraag','kun je'],
    ['De bal rolde naar beneden.','De bal rolde omlaag naar beneden.','Omlaag en naar beneden betekenen hetzelfde.','omlaag','de bal','rolde'],
    ['De ballon steeg op.','De ballon steeg omhoog naar boven.','Stijgen is al omhoog gaan. Omhoog en naar boven zeggen dat nog twee keer.','omhoog naar boven','de ballon','steeg'],
    ['Ik neem fruit mee, zoals appels en peren.','Ik neem fruit mee, zoals bijvoorbeeld appels en peren.','Zoals en bijvoorbeeld betekenen hier hetzelfde.','bijvoorbeeld','fruit','appels en peren'],
    ['Ik wilde komen, maar ik was ziek.','Ik wilde komen, maar ik was echter ziek.','Maar en echter betekenen hetzelfde.','echter','ziek','ik wilde komen'],
    ['Misschien regent het morgen.','Misschien regent het morgen mogelijk.','Misschien en mogelijk zeggen hetzelfde.','mogelijk','morgen','regent het'],
    ['De dieren hielpen elkaar.','De dieren hielpen elkaar wederzijds.','Elkaar helpen is al wederzijds.','wederzijds','elkaar','de dieren'],
    ['Ze tekende een cirkel.','Ze tekende een ronde cirkel.','Een cirkel is altijd rond.','ronde','cirkel','tekende'],
    ['In het sprookje woonde een reus.','In het sprookje woonde een grote reus.','Een reus is altijd groot.','grote','in het sprookje','woonde'],
    ['In het bos woonde een dwerg.','In het bos woonde een kleine dwerg.','Een dwerg is altijd klein.','kleine','in het bos','woonde'],
    ['Hij is al thuis.','Hij is al reeds thuis.','Al en reeds betekenen hetzelfde.','reeds','thuis','hij is'],
    ['Beide broers kwamen naar het feest.','Beide twee broers kwamen naar het feest.','Beide betekent al: alle twee.','twee','broers','naar het feest'],
    ['Hij liep achteruit.','Hij liep achteruit naar achteren.','Achteruit is al naar achteren.','naar achteren','hij','liep'],
    ['Het was een verrassing.','Het was een onverwachte verrassing.','Een verrassing is altijd onverwacht.','onverwachte','verrassing','het was'],
    ['Na de vakantie ga ik weer naar school.','Na de vakantie ga ik weer opnieuw naar school.','Weer en opnieuw betekenen hier hetzelfde.','opnieuw','na de vakantie','naar school'],
    ['Mijn overgrootvader is bejaard.','Mijn overgrootvader is oud en bejaard.','Bejaard betekent al: oud.','oud en','mijn overgrootvader','bejaard'],
    ['Daarom ging hij naar huis.','Daarom ging hij dus naar huis.','Daarom en dus zeggen hier hetzelfde.','dus','naar huis','ging hij'],
    ['Ik heb dit kastje zelf gemaakt.','Ik heb dit kastje zelf eigenhandig gemaakt.','Zelf en eigenhandig betekenen hetzelfde.','eigenhandig','dit kastje','gemaakt'],
    ['In de wei staat een veulen.','In de wei staat een jong veulen.','Een veulen is altijd een jong paard.','jong','in de wei','veulen'],
    ['Buiten ligt sneeuw.','Buiten ligt koude sneeuw.','Sneeuw is altijd koud.','koude','buiten','sneeuw'],
    ['Teken een vierkant.','Teken een vierkant met vier hoeken.','Een vierkant heeft altijd vier hoeken.','met vier hoeken','teken','een vierkant'],
    ['Je moet het kaartje vooraf betalen.','Je moet het kaartje vooraf vooruitbetalen.','Vooraf en vooruit betekenen hier hetzelfde.','vooraf','het kaartje','je moet'],
    ['Hij keek omhoog.','Hij keek omhoog naar boven.','Omhoog en naar boven betekenen hetzelfde.','naar boven','hij','keek']];
  erbij('Z5.dubbelop',DUBBEL.map(([g,f,u,w,a,b])=>`Welke woorden kun je weglaten zonder dat de betekenis verandert? <i>${f}</i>|${w}|${a}§Zonder "${a}" mist de zin iets. ${u} Laat daarom "${w}" weg.|${b}§Zonder "${b}" mist de zin iets. ${u} Laat daarom "${w}" weg.`));

  // ---------- Z9.betrekkelijk: die, dat, wat, wie, waar- ----------
  const DE=[['De fiets','ik gisteren kocht','is al kapot'],['De film','we zagen','duurde drie uur'],['De trui','oma breide','is te klein'],
    ['De bus','naar Utrecht rijdt','vertrekt om tien uur'],['De vrouw','daar staat','is mijn tante'],['De taart','jij bakte','smaakte heerlijk'],
    ['De sleutel','ik zocht','lag onder de mat'],['De trainer','ons elke week traint','is ziek']];
  const HET=[['Het huis','we gaan kopen','heeft een grote tuin'],['Het boek','ik nu lees','is erg spannend'],['Het kind','de prijs won','mag naar voren komen'],
    ['Het spel','we speelden','was erg leuk'],['Het paard','in de wei staat','is van de buurman'],['Het museum','we bezochten','was gratis'],
    ['Het antwoord','je gaf','was helemaal goed'],['Het fietspad','langs de rivier loopt','is afgesloten']];
  const WAT=[['Alles','hij vertelde','bleek waar te zijn'],['Niets','je zegt','kan mij nog overtuigen'],['Het leukste','ik deze week deed','was de schoolreis'],
    ['Het beste','je kunt doen','is eerlijk zijn']];
  const WIE=[['De jongen met','ik voetbal','woont in Leiden'],['Het meisje naast','ik zit','heet Lina'],['De man aan','ik de weg vroeg','was erg vriendelijk'],
    ['De vriend bij','ik logeer','heeft een hond'],['De buurvrouw voor','we de kat voeren','is op vakantie']];
  // [begin, goed, rest van de bijzin, rest van de zin, fout met los voorzetsel, voorzetsel]
  const WAAR=[['De pen','waarmee','ik schrijf','is bijna leeg','met die','met'],['Het huis','waarin','ik ben geboren','wordt verbouwd','in dat','in'],
    ['De doos','waarin','de cadeaus zaten','staat bij het oud papier','in die','in'],['De stoel','waarop','je zit','is van mijn opa','op die','op'],
    ['Het onderwerp','waarover','ik mijn spreekbeurt hield','was vulkanen','over dat','over']];
  const W='Welk woord past?';
  erbij('Z9.betrekkelijk',[
    ...DE.map(([a,b,c])=>`${W} <i>${a} ___ ${b}, ${c}.</i>|die|dat§${HOOFD(a.slice(3))} is een de-woord: die.|wat§Na een de-woord gebruik je die. Wat gebruik je na alles, iets of niets.`),
    ...HET.map(([a,b,c])=>`${W} <i>${a} ___ ${b}, ${c}.</i>|dat|die§${HOOFD(a.slice(4))} is een het-woord: dat.|wat§Na een het-woord gebruik je dat. Wat gebruik je na alles, iets of niets.`),
    ...WAT.map(([a,b,c])=>`${W} <i>${a} ___ ${b}, ${c}.</i>|wat|die§Na ${a.toLowerCase()} gebruik je wat (dat mag hier ook), maar niet die.|wie§Wie gebruik je bij een persoon, na een voorzetsel.`),
    ...WIE.map(([a,b,c])=>`${W} <i>${a} ___ ${b}, ${c}.</i>|wie|die§Na een voorzetsel bij een persoon gebruik je wie.|wat§Wat gebruik je niet na een voorzetsel bij een persoon.`),
    ...WAAR.map(([a,g,b,c,f,vz])=>`${W} <i>${a} ___ ${b}, ${c}.</i>|${g}|${f}§Bij een ding schrijf je niet "${vz}" + die of dat, maar waar + voorzetsel: ${g}.|${a.startsWith('Het')?'dat':'die'}§Er hoort een voorzetsel bij (${vz}). Dan gebruik je waar + voorzetsel: ${g}.`)
  ]);
})();
