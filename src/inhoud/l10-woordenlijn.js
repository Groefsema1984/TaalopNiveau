// ===== Woordenlijn: schooltaalwoorden en vaktaal per niveau, met gespreid herhalen per woord =====
// Waarom: woordenschat is volgens de inspectie (Staat van het Onderwijs 2026) de grootste daler in de onderbouw.
// Per niveau (groep 5 = niveau 3 t/m vwo 6 = niveau 12) twee leerdoelen: schooltaal (woorden die in elk vak terugkomen)
// en vaktaal (woorden uit aardrijkskunde, geschiedenis, natuur, economie en rekenen/wiskunde).
// Elk woord heeft een eigen herhaalplanning in S.wl: goed → het woord komt later terug (1, 3, 7, 14, 30 en 60 dagen),
// fout → het woord komt dezelfde dag nog terug. Nieuwe en 'verlopen' woorden krijgen voorrang.
// regel: 'woord|betekenis|zin met ~ op de plek van het woord|vak'
const WL_DAGEN = [1,3,7,14,30,60];
const NIEUW_WL_LDS = LDS.length;
const WL_VAK = {aardrijkskunde:'aardrijkskunde',geschiedenis:'geschiedenis',natuur:'natuur en techniek',biologie:'biologie',scheikunde:'scheikunde',natuurkunde:'natuurkunde',economie:'economie',maatschappij:'maatschappijleer',rekenen:'rekenen',wiskunde:'wiskunde'};
const zonderAccent = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g,'');
function wlStaat(){ return (typeof S!=='undefined'&&S)?(S.wl||(S.wl={})):null }
// kies een woord: eerst woorden die aan de beurt zijn, dan nieuwe woorden, anders willekeurig
function wlKies(lijst,r){
  const wl=wlStaat(); const nu=Date.now();
  if(wl){
    const beurt=lijst.filter(e=>wl[e.w]&&wl[e.w].d<=nu).sort((a,b)=>wl[a.w].d-wl[b.w].d);
    if(beurt.length&&r.f()<.7) return beurt[0];
    const nieuw=lijst.filter(e=>!wl[e.w]);
    if(nieuw.length&&r.f()<.8) return r.pick(nieuw);
  }
  return r.pick(lijst);
}
function wlBij(w,goed){
  const wl=wlStaat(); if(!wl) return; const nu=Date.now(); const x=Object.assign({s:-1,n:0},wl[w]);
  x.n++; if(goed){ x.s=Math.min(x.s+1,WL_DAGEN.length-1); x.d=nu+WL_DAGEN[x.s]*864e5 } else { x.s=-1; x.d=nu+20*60e3 }
  wl[w]=x;
}
function wlWanneer(w){
  const wl=wlStaat(); const x=wl&&wl[w]; if(!x||x.s<0) return '';
  const d=WL_DAGEN[x.s]; return d===1?'Dit woord komt morgen terug.':`Dit woord komt over ${d} dagen terug.`;
}
// werkwoord (uitleggen: "vertellen hoe …") of zelfstandig naamwoord: de keuzes komen uit dezelfde soort
const wlSoort=x=>/en$/.test(x.w)&&/^[a-zë]+en\b/.test(x.bet)?'ww':'zn';
// [ander goed woord, stukje van de zin waarin het past] ('' = in alle zinnen van dat woord; controle 2-1-2027, tegen-3-goede-antwoorden)
const WL_OOK={opsomming:[['overzicht','wat je meeneemt op kamp']],aardplaat:[['aardschol','']],molecuul:[['molecule','is te klein'],['molecule','water bestaat']],
  marginaal:[['minuscuul','']],benadrukken:[['beklemtonen','']]};   // andere goede woorden in de zinnen van de woordenlijn. Revolte niet: Franse en industriële revolutie zijn vaste namen, en een revolte is alleen een opstand (keuring 16, 1-1-2027)
const WL_WOORDEN=new Set();   // alle woorden uit de woordenlijnen: een rest na de beginletter die zelf een woord is (r + evolutie), telt niet als goed
function WOORDENLIJN(niv,soort,regels){
  const lijst=regels.map(x=>{ const [w,bet,zin,vak]=x.split('|').map(y=>(y||'').trim()); return {w,bet,zin,vak} });
  lijst.forEach(x=>WL_WOORDEN.add(x.w.toLowerCase()));
  const gat=(e,z)=>esc(z||e.zin).replace('~',`<span class="gat">${esc(e.w[0])}…</span>`);
  // drie zinnen per woord (l10b-woorden-context.js): de vraag kiest er één, zodat het woord in steeds een andere zin terugkomt
  const ctx=e=>(typeof WL_CONTEXT!=='undefined'&&WL_CONTEXT[e.w])||null;
  const zinnen=e=>[e.zin].concat(ctx(e)?ctx(e).zinnen:[]);
  const vol=(z,w)=>z.replace('~',w);
  const vakTekst=e=>e.vak&&WL_VAK[e.vak]?` <span class="zacht klein">(${WL_VAK[e.vak]})</span>`:'';
  return L({id:`W${niv}.woordenlijn-${soort}`,niv,dom:'W',sub:'schooltaal',woordenlijn:true,lijst,
    naam:soort==='schooltaal'?'Woordenschat die blijft: schooltaalwoorden':'Woordenschat die blijft: vaktaal uit de zaakvakken',
    uitleg:soort==='schooltaal'
      ?'Schooltaalwoorden kom je in elk vak tegen, in opdrachten en in teksten. Lees de zin en zoek het woord dat precies past. Elk woord komt later nog een paar keer terug. Zo onthoud je het.'
      :'Vaktaal zijn de woorden van een vak, zoals aardrijkskunde, geschiedenis of natuur. Lees de zin en de betekenis goed. Elk woord komt later nog een paar keer terug. Zo onthoud je het.',
    gen:r=>{ const e=wlKies(lijst,r); const zs=zinnen(e); const z=r.pick(zs);
      // "gebruik het woord": kies de zin waarin het woord goed past (Beck, McKeown & Kucan); alleen als er foute zinnen zijn
      const modus=ctx(e)&&r.f()<1/3?'gebruik':(r.ja()?'zin':'bet');
      if(modus==='gebruik') return {e,modus,z,goedZin:vol(r.pick(zs),e.w),f:ctx(e).fout.slice()};
      const n=modus==='zin'?'w':'bet';
      const ook=(WL_OOK[e.w]||[]).filter(o=>String(z).includes(o[1])).map(o=>o[0]); const f=[...new Set(r.shuffle(lijst.filter(x=>x!==e&&!ook.includes(x.w)&&!/Holocaust/.test(x.w))).sort((a,b)=>(b.vak===e.vak)-(a.vak===e.vak)).sort((a,b)=>(wlSoort(b)===wlSoort(e))-(wlSoort(a)===wlSoort(e))).map(x=>x[n]))].slice(0,3); return {e,modus,z,f} },   // afleiders uit dezelfde woordsoort (keuring 28-12), daarna uit hetzelfde vak
    vraag:v=>v.modus==='gebruik'?`In welke zin is <b>${esc(v.e.w)}</b> goed gebruikt?${vakTekst(v.e)}`
      :v.modus==='zin'?`Welk woord past op de open plek?${vakTekst(v.e)}<br><i>${gat(v.e,v.z)}</i>${/\s/.test(v.e.w)?'':`<br><i>Het woord heeft ${v.e.w.length} letters.</i>`}`:`Wat betekent <b>${esc(v.e.w)}</b>?${vakTekst(v.e)}<br><i>${esc(vol(v.z||v.e.zin,v.e.w))}</i>`,
    opties:v=>v.modus==='gebruik'
      ?[[esc(v.goedZin),true]].concat(v.f.map(z=>[esc(z),false,`In deze zin klopt "${esc(v.e.w)}" niet. Het woord betekent: ${esc(HB(v.e.bet))}.`,'woord']))
      :v.modus==='zin'
      ?[[esc(v.e.w),true]].concat(v.f.map(w=>[esc(w),false,`"${esc(w)}" past hier niet. Zoek het woord met deze betekenis. ${esc(v.e.bet.charAt(0).toUpperCase()+v.e.bet.slice(1))}.`,'woord']))
      :[[esc(v.e.bet),true]].concat(v.f.map(b=>{ const x=lijst.find(y=>y.bet===b);   // elke foute keuze een eigen uitleg: welk woord betekent dit wel (keuring 28-12)
        return [esc(b),false,x?`Dat is de betekenis van "${esc(x.w)}". "${esc(v.e.w)}" betekent: ${esc(HB(v.e.bet))}.`:`Dat is de betekenis van een ander woord. "${esc(v.e.w)}" betekent: ${esc(HB(v.e.bet))}.`,'woord'] })),
    antw:v=>v.e.w,
    // de beginletter staat er al: alleen de rest typen telt ook goed (scan 28-12, net als bij W*.context)
    alt:v=>{ const w=v.e.w, z=zonderAccent(w), a=(WL_OOK[w]||[]).filter(o=>String(v.z||v.e.zin).includes(o[1])).map(o=>o[0]); if(z!==w) a.push(z); if(!/\s/.test(w)&&w.length>=3){ const rest=w.slice(1).toLowerCase(); const woord=WL_WOORDEN.has(rest)||(typeof WS_ALLE!=='undefined'&&WS_ALLE.some(y=>y&&String(y.w).toLowerCase()===rest)); if(!woord){ a.push(w.slice(1)); if(z!==w) a.push(z.slice(1)) } } return a },
    fouten:v=>lijst.filter(x=>x!==v.e).map(x=>[x.w,`"${x.w}" betekent: ${HB(x.bet)}. Hier past een woord met deze betekenis: ${HB(v.e.bet)}.`,'woord']),
    koppel:(v,r)=>({vraag:'Koppel elk woord aan de betekenis.',paren:[v.e].concat(r.shuffle(lijst.filter(x=>x!==v.e&&(v.e.vak==='geschiedenis'||!/Holocaust/.test(x.w)))).slice(0,3)).map(x=>[esc(x.w),esc(x.bet)])}),
    goedUitleg:v=>`<b>${esc(v.e.w)}</b> betekent:<br>${esc(v.e.bet)}. ${wlWanneer(v.e.w)}`});
}
// open vraag: altijd de zin met de open plek (bij 'wat betekent' kun je niet typen)
const _maakItemWl=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemWl(id,opt); const ld=LD[id];
  if(ld&&ld.woordenlijn&&it.vorm==='open'&&it.v.modus!=='zin'){ it.v=Object.assign({},it.v,{modus:'zin'}); if(!it.v.z) it.v.z=it.v.e.zin; it.vraag=ld.vraag(it.v) }
  // meerkeuze met een open plek: de beginletter verklapt het antwoord (keuring 28-12). Dan de betekenis in de zin.
  if(ld&&ld.woordenlijn&&it.vorm==='mc'&&it.v.modus==='zin'){ const bet=it.v.f.map(w=>(ld.lijst.find(x=>x.w===w)||{}).bet).filter(Boolean);
    it.v=Object.assign({},it.v,{modus:'bet',f:bet}); it.vraag=ld.vraag(it.v);
    it.opties=it.r.shuffle(ld.opties(it.v).map((o,n)=>({n,t:o[0],goed:!!o[1],fb:o[2]||'',tag:o[3]||''}))) }
  return it };
// na elk antwoord: de planning van dit woord bijwerken (niet bij koppelen: daar zitten vier woorden in)
const _verwerkWl=verwerk;
verwerk=function(it,res){ const r=_verwerkWl(it,res); try{ const ld=LD[it.ld]; if(ld&&ld.woordenlijn&&it.vorm!=='koppel'&&it.v&&it.v.e) wlBij(it.v.e.w,!!res.goed) }catch(e){} return r };

// ---------- niveau 3 (groep 5) ----------
WOORDENLIJN(3,'schooltaal',[
 'oorzaak|waardoor iets gebeurt|De ~ van de overstroming was de harde regen.',
 'gevolg|wat er gebeurt doordat iets anders gebeurde|Het ~ van de storm was dat er bomen omvielen.',
 'overeenkomst|iets wat twee dingen allebei hebben|Een ~: een kat en een leeuw hebben allebei snorharen.',
 'verschil|waarin twee dingen niet hetzelfde zijn|Het ~ is: een fiets heeft trappers, een step niet.',
 'onderwerp|waar een tekst over gaat|Het ~ van deze tekst is de walvis.',
 'voorbeeld|iets wat laat zien wat er bedoeld wordt|Een appel is een ~ van fruit.',
 'kenmerk|iets waaraan je iets herkent|Een ~ van een vogel is dat hij veren heeft.',
 'volgorde|wat eerst komt en wat daarna|Zet de plaatjes in de goede ~.',
 'samenvatting|een kort stukje met alleen het belangrijkste|In een ~ schrijf je alleen het belangrijkste op.',
 'mening|wat iemand ergens van vindt|Mijn ~ is dat honden leuker zijn dan katten.',
 'feit|iets wat echt waar is en wat je kunt nagaan|Dat Amsterdam de hoofdstad van Nederland is, is een ~.',
 'uitleggen|vertellen hoe iets werkt of waarom iets zo is|Kun jij ~ hoe een regenboog ontstaat?'
]);
WOORDENLIJN(3,'vaktaal',[
 'provincie|een deel van Nederland met een eigen bestuur|Utrecht is een ~ in het midden van Nederland.|aardrijkskunde',
 'dijk|een lange, hoge wal die het land beschermt tegen water|Achter de ~ ligt het land lager dan de zee.|aardrijkskunde',
 'rivier|stromend water dat naar zee gaat|De Rijn is een ~ die door Nederland stroomt.|aardrijkskunde',
 'kaart|een tekening van een gebied, van bovenaf gezien|Op de ~ zie je waar de stad ligt.|aardrijkskunde',
 'ridder|een soldaat te paard uit de middeleeuwen|De ~ droeg een harnas en een zwaard.|geschiedenis',
 'kasteel|een groot, stevig gebouw met muren en torens waar vroeger edelen woonden|De graaf woonde in een ~ met een gracht eromheen.|geschiedenis',
 'eeuw|een periode van honderd jaar|Mijn overgrootvader werd bijna een ~ oud.|geschiedenis',
 'museum|een gebouw waar je oude of bijzondere dingen kunt bekijken|In het ~ zagen we het skelet van een mammoet.|geschiedenis',
 'zoogdier|een dier waarvan de jongen melk drinken bij de moeder|Een walvis lijkt op een vis, maar is een ~.|natuur',
 'seizoen|een van de vier delen van het jaar|Welk ~ vind jij het mooist: lente, zomer, herfst of winter?|natuur',
 'wortel|het deel van een plant dat onder de grond water opneemt|Een plant neemt water op met zijn ~.|natuur',
 'omtrek|de lengte van de rand rondom een figuur|De ~ meet je door om het plein heen te lopen.|rekenen'
]);
// ---------- niveau 4 (groep 6) ----------
WOORDENLIJN(4,'schooltaal',[
 'toelichten|iets extra uitleggen, zodat het duidelijker wordt|Kun je je antwoord ~ met een voorbeeld?',
 'bewering|iets wat iemand zegt en wat waar of niet waar is|De ~ "alle vogels kunnen vliegen" klopt niet.',
 'conclusie|wat je aan het eind besluit, na nadenken of onderzoeken|Na het proefje trokken we de ~ dat warm water sneller verdampt.',
 'informatie|gegevens of kennis over iets|Op internet zocht ik ~ over haaien.',
 'bron|de plek waar je informatie vandaan haalt|Schrijf onder je werkstuk welke ~ je hebt gebruikt.',
 'tabel|gegevens in rijen en kolommen|In de ~ zie je hoeveel regen er per maand viel.',
 'alinea|een stukje tekst over één deel van het onderwerp|Elke ~ begint op een nieuwe regel.',
 'kopje|een korte titel boven een stukje tekst|Het ~ "Voedsel" staat boven het stukje over wat de vos eet.',
 'eigenschap|iets wat bij iemand of iets hoort|Geduld is een goede ~ van een juf.',
 'ontstaan|beginnen te bestaan|Weet jij hoe de aarde is ~?',
 'ontwikkeling|hoe iets verandert en groeit|De ~ van rups tot vlinder duurt een paar weken.',
 'schatten|ongeveer bepalen, zonder precies te tellen of te meten|Kun je ~ hoeveel snoepjes er in de pot zitten?'
]);
WOORDENLIJN(4,'vaktaal',[
 'polder|een stuk land dat vroeger water was en nu droog wordt gehouden|De Beemster is een ~ die in 1612 is drooggelegd.|aardrijkskunde',
 'gemaal|een gebouw met pompen dat water uit een polder pompt|Het ~ pompt het water uit de polder naar de vaart.|aardrijkskunde',
 'grens|de lijn waar het ene land ophoudt en het andere begint|Bij Venlo kun je over de ~ naar Duitsland fietsen.|aardrijkskunde',
 'legenda|de uitleg bij de tekens op een kaart|In de ~ staat dat een blauwe lijn een rivier is.|aardrijkskunde',
 'hunebed|een graf van grote stenen uit de prehistorie|In Drenthe staat een ~ van meer dan 5000 jaar oud.|geschiedenis',
 'monnik|een man die in een klooster leeft voor zijn geloof|De ~ schreef het boek met de hand over.|geschiedenis',
 'tijdlijn|een lijn waarop je gebeurtenissen in de goede volgorde zet|Op de ~ zie je: de Romeinen kwamen vóór de ridders.|geschiedenis',
 'archeoloog|iemand die oude spullen uit de grond opgraaft en onderzoekt|De ~ vond een Romeinse munt in de grond.|geschiedenis',
 'skelet|alle botten van een mens of dier samen|Je ~ zorgt ervoor dat je lichaam stevig is.|natuur',
 'verdampen|van vloeibaar water in waterdamp veranderen|In de zon gaat het water uit de plas langzaam ~.|natuur',
 'voedselketen|een rij die laat zien wie door wie wordt opgegeten|Gras, konijn, vos: dat is een ~.|natuur',
 'oppervlakte|hoe groot een vlak is|De ~ van het klaslokaal is 60 vierkante meter.|rekenen'
]);
// ---------- niveau 5 (groep 7) ----------
WOORDENLIJN(5,'schooltaal',[
 'argument|een reden waarmee je je mening ondersteunt|Een goed ~ voor bomen op het schoolplein is dat het er dan koeler is.',
 'standpunt|de mening die je in een discussie verdedigt|Wat is jouw ~: moeten mobieltjes uit de klas?',
 'hoofdgedachte|het belangrijkste wat de schrijver over het onderwerp zegt|De ~ van een tekst staat vaak in de eerste of de laatste alinea.',
 'verband|hoe twee dingen met elkaar te maken hebben|Er is een ~ tussen veel suiker eten en gaatjes in je tanden.',
 'invloed|het effect dat iets of iemand op iets anders heeft|Het weer heeft ~ op mijn humeur.',
 'onderzoek|zoeken naar antwoorden door goed te kijken, te meten of te vragen|Voor ons ~ vroegen we twintig kinderen naar hun lievelingseten.',
 'vergelijking|het naast elkaar zetten van dingen om overeenkomsten en verschillen te zien|Maak een ~ tussen de zomer en de winter.',
 'gegevens|feiten en getallen die je verzamelt|We zetten alle ~ van de verkeerstelling in een tabel.',
 'opsomming|een rij dingen achter elkaar|"Appels, peren en bananen" is een ~.',
 'veronderstelling|iets waarvan je denkt dat het zo is, maar wat je nog niet zeker weet|Het is nog maar een ~: niemand weet zeker of het klopt.',
 'beschrijving|een tekst waarin je vertelt hoe iets of iemand is|In de ~ van het huis staat dat het een rode deur heeft.',
 'uitzondering|iets wat niet volgens de regel gaat|De meeste vogels kunnen vliegen, maar de pinguïn is een ~.'
]);
WOORDENLIJN(5,'vaktaal',[
 'klimaat|het weer zoals het gemiddeld is over veel jaren in een gebied|In Spanje is het ~ warmer en droger dan in Nederland.|aardrijkskunde',
 'bevolking|alle mensen die in een gebied wonen|De ~ van Nederland is ongeveer 18 miljoen mensen.|aardrijkskunde',
 'haven|een plek waar schepen aanleggen om te laden en te lossen|Rotterdam heeft de grootste ~ van Europa.|aardrijkskunde',
 'delta|een gebied waar een rivier zich in takken splitst voordat hij in zee stroomt|Zeeland ligt in de ~ van de Rijn, de Maas en de Schelde.|aardrijkskunde',
 'handel|het kopen en verkopen van spullen|In de Gouden Eeuw verdiende Amsterdam veel geld met ~.|geschiedenis',
 'kolonie|een gebied dat door een ander land wordt bestuurd|Suriname was tot 1954 een ~ van Nederland.|geschiedenis',
 'opstand|verzet van een groep mensen tegen de machthebber|Willem van Oranje leidde de ~ tegen de Spaanse koning.|geschiedenis',
 'republiek|een land zonder koning of koningin, waar de leider de macht niet erft|Na de opstand tegen Spanje werd Nederland een ~.|geschiedenis',
 'fotosynthese|het proces waarbij een plant met zonlicht suiker maakt uit water en koolstofdioxide|Door ~ maakt een blad voedsel voor de plant.|natuur',
 'kringloop|een proces dat steeds opnieuw rondgaat|Verdampen, regenen en naar zee stromen: dat is de ~ van het water.|natuur',
 'geleider|een stof waar stroom of warmte goed doorheen gaat|Koper is een goede ~, daarom zitten er koperdraden in kabels.|natuur',
 'breuk|een deel van een geheel, zoals een half of een kwart|Driekwart is een ~.|rekenen'
]);
// ---------- niveau 6 (groep 8) ----------
WOORDENLIJN(6,'schooltaal',[
 'analyseren|iets in delen uit elkaar halen om het goed te begrijpen|Om de zin te ~, haal je hem eerst in stukjes uit elkaar.',
 'interpreteren|uitleggen wat iets betekent|Hoe moet je deze uitslag ~? Is een 6 nu goed of slecht?',
 'motiveren|redenen geven voor je keuze|Je moet je antwoord ~: waarom kies je dit?',
 'samenhang|hoe de delen van een tekst bij elkaar horen|Signaalwoorden zorgen voor ~ in een tekst.',
 'doelgroep|de mensen voor wie een tekst of product bedoeld is|De ~ van dit tijdschrift is kinderen van tien tot twaalf jaar.',
 'tekstdoel|de reden waarom een schrijver een tekst schrijft|Het ~ van een reclame is meestal overtuigen.',
 'objectief|zonder eigen mening, alleen met de feiten|Een journalist probeert ~ te schrijven.',
 'relevant|belangrijk voor het onderwerp|Gebruik alleen informatie die ~ is.',
 'gebeurtenis|iets wat op een bepaald moment plaatsvindt|De opening van de nieuwe brug was een grote ~ in het dorp.',
 'hoofdzaak|het belangrijkste|Zet bij het samenvatten de ~ voorop en laat details weg.',
 'definitie|een precieze uitleg van wat een woord betekent|In de woordenlijst staat de ~ van elk moeilijk woord.',
 'criterium|een eis waaraan iets moet voldoen|Het belangrijkste ~ voor een goed verslag is dat alles klopt.'
]);
WOORDENLIJN(6,'vaktaal',[
 'continent|een werelddeel: een heel groot stuk land|Afrika is na Azië het grootste ~.|aardrijkskunde',
 'evenaar|de denkbeeldige lijn precies halverwege de Noordpool en de Zuidpool|Bij de ~ is het het hele jaar warm.|aardrijkskunde',
 'export|het verkopen van producten aan het buitenland|Nederland verdient veel geld met de ~ van bloemen.|aardrijkskunde',
 'vluchteling|iemand die zijn land moet verlaten omdat het er gevaarlijk is|Een ~ moest zijn land uit omdat er oorlog was.|aardrijkskunde',
 'bezetting|de tijd dat een land wordt bestuurd door het leger van een ander land|Tijdens de Duitse ~ van 1940 tot 1945 was er in Nederland weinig eten.|geschiedenis',
 'verzet|mensen die in het geheim tegen de bezetter vochten|Het ~ hielp onderduikers aan een schuilplaats.|geschiedenis',
 'grondwet|de belangrijkste wet van een land, met de grondrechten|Thorbecke schreef in 1848 een nieuwe ~.|geschiedenis',
 'industrialisatie|de tijd waarin fabrieken en machines veel werk overnamen|Door de ~ gingen veel mensen in de stad in een fabriek werken.|geschiedenis',
 'organisme|een levend wezen, zoals een plant, een dier of een bacterie|Een bacterie is een heel klein ~.|natuur',
 'energie|wat nodig is om iets te laten bewegen, warm te maken of te laten werken|Zonnepanelen maken ~ uit zonlicht.|natuur',
 'zwaartekracht|de kracht die dingen naar de aarde toe trekt|Door de ~ valt een appel naar beneden.|natuur',
 'percentage|hoeveel delen van de honderd iets is|Een ~ van 50 betekent de helft.|rekenen'
]);
// ---------- niveau 7 (klas 1) ----------
WOORDENLIJN(7,'schooltaal',[
 'aspect|een kant of onderdeel van een zaak|Het belangrijkste ~ van het plan is de veiligheid.',
 'consequentie|een gevolg dat ergens uit voortkomt|Te laat komen heeft als ~ dat je moet nablijven.',
 'relatie|een verband tussen twee dingen of mensen|Er is een ~ tussen slaap en concentratie.',
 'functie|waarvoor iets dient|De ~ van het hart is bloed rondpompen.',
 'structuur|de manier waarop iets is opgebouwd|De ~ van een betoog is: inleiding, kern en slot.',
 'variëren|steeds anders zijn|De temperatuur kan in april sterk ~.',
 'betrouwbaar|wat je kunt vertrouwen, omdat het klopt|Is deze bron ~? Kijk wie de tekst heeft geschreven.',
 'concreet|duidelijk en precies, met voorbeelden|Maak je plan ~: wat ga je wanneer doen?',
 'benadrukken|extra duidelijk maken dat iets belangrijk is|De schrijver wil ~ dat plastic schadelijk is voor de zee.',
 'context|de situatie of de tekst eromheen|Uit de ~ kun je raden wat een moeilijk woord betekent.',
 'deelvraag|een kleinere vraag die helpt om de hoofdvraag te beantwoorden|Een ~ helpt je om de hoofdvraag stap voor stap te beantwoorden.',
 'tegenargument|een reden die tegen een standpunt ingaat|Een ~ tegen een verbod op mobieltjes is dat je ze soms nodig hebt voor school.'
]);
WOORDENLIJN(7,'vaktaal',[
 'landschap|hoe een gebied eruitziet, met de natuur en wat mensen er hebben gebouwd|Het ~ van Zuid-Limburg is heuvelachtiger dan dat van Groningen.|aardrijkskunde',
 'verstedelijking|het groeien van steden doordat er steeds meer mensen gaan wonen|Door ~ worden de dorpen rond Amsterdam steeds groter.|aardrijkskunde',
 'erosie|het afslijten van grond of rots door water, wind of ijs|Door ~ is de Grand Canyon heel diep geworden.|aardrijkskunde',
 'breedtegraad|de afstand van een plaats tot de evenaar, in graden|De ~ van Amsterdam is ongeveer 52 graden noorderbreedte.|aardrijkskunde',
 'leenstelsel|het middeleeuwse stelsel waarin een heer land uitleende in ruil voor trouw en hulp|Volgens het ~ kreeg een ridder land van de graaf als hij voor hem vocht.|geschiedenis',
 'farao|de koning van het oude Egypte|De ~ liet een piramide bouwen als graf.|geschiedenis',
 'democratie|een bestuursvorm waarin het volk de baas is|In het oude Athene ontstond een vroege vorm van ~.|geschiedenis',
 'Reformatie|de beweging in de zestiende eeuw die de katholieke kerk wilde hervormen|Maarten Luther speelde een grote rol in de ~.|geschiedenis',
 'cel|de kleinste levende bouwsteen van een organisme|Een bacterie bestaat uit maar één ~.|biologie',
 'ecosysteem|alle planten, dieren en hun omgeving in een gebied samen|Een vijver is een klein ~.|biologie',
 'massa|hoeveel stof er in een voorwerp zit, gemeten in kilogram|Op de maan weegt een astronaut minder, maar zijn ~ blijft gelijk.|natuurkunde',
 'verhouding|hoe twee hoeveelheden zich tot elkaar verhouden|Bij deze limonade is de ~ één deel siroop op vijf delen water.|rekenen'
]);
// ---------- niveau 8 (klas 2) ----------
WOORDENLIJN(8,'schooltaal',[
 'hypothese|een voorspelling die je met onderzoek gaat testen|Mijn ~ is dat planten sneller groeien als je muziek draait.',
 'methode|de manier waarop je iets aanpakt|Welke ~ gebruik je voor je onderzoek: een enquête of een experiment?',
 'resultaat|wat er uit een onderzoek of een actie komt|Het ~ van de enquête was dat de meeste leerlingen fietsen.',
 'evalueren|beoordelen hoe iets is gegaan|Na het project gaan we ~: wat ging goed en wat kan beter?',
 'formuleren|iets onder woorden brengen|Probeer je vraag zo precies mogelijk te ~.',
 'illustreren|duidelijk maken met een voorbeeld of een afbeelding|De schrijver vertelt een kort verhaal om zijn punt te ~.',
 'impliciet|niet letterlijk gezegd, maar wel bedoeld|De kritiek staat er niet letterlijk; die is ~.',
 'expliciet|duidelijk en letterlijk gezegd|De regel staat ~ in het reglement: geen mobiel tijdens de toets.',
 'nuanceren|laten zien dat iets niet zo zwart-wit is|Hij wilde zijn uitspraak ~: niet álle games zijn slecht.',
 'subjectief|gekleurd door een persoonlijke mening|Een recensie is altijd een beetje ~.',
 'toepassen|iets wat je geleerd hebt gebruiken in een nieuwe situatie|In de toets moet je de regel ~ op nieuwe zinnen.',
 'prioriteit|iets wat het eerst of de meeste aandacht krijgt|Je huiswerk heeft vanavond ~ boven gamen.'
]);
WOORDENLIJN(8,'vaktaal',[
 'migratie|het verhuizen van mensen naar een ander gebied of land|Door ~ wonen er in Rotterdam mensen uit meer dan 170 landen.|aardrijkskunde',
 'globalisering|het proces waardoor landen en mensen wereldwijd steeds meer met elkaar verbonden raken|Door ~ draag jij kleren die in Azië zijn gemaakt.|aardrijkskunde',
 'infrastructuur|alle wegen, spoorlijnen, leidingen en kabels in een gebied|Een goede ~ is belangrijk voor de economie.|aardrijkskunde',
 'aardplaat|een groot stuk van de aardkorst dat langzaam beweegt|Een aardbeving ontstaat vaak waar de ene ~ langs de andere schuift.|aardrijkskunde',
 'Verlichting|de stroming uit de achttiende eeuw die het verstand en de rechten van de mens centraal zette|Denkers uit de ~ vonden dat alle mensen gelijke rechten hebben.|geschiedenis',
 'revolutie|een snelle, grote verandering, vaak met geweld tegen de machthebbers|In 1789 begon de Franse ~.|geschiedenis',
 'imperialisme|het streven van landen om andere gebieden te veroveren en te besturen|Door het ~ verdeelden Europese landen rond 1900 bijna heel Afrika.|geschiedenis',
 'propaganda|eenzijdige informatie om mensen te beïnvloeden|De nazi\'s gebruikten ~ in kranten, films en op affiches.|geschiedenis',
 'erfelijkheid|het doorgeven van eigenschappen van ouders aan kinderen|Door ~ heb je misschien dezelfde ogen als je moeder.|biologie',
 'molecuul|het kleinste deeltje van een stof dat nog de eigenschappen van die stof heeft|Een ~ water bestaat uit twee waterstofatomen en één zuurstofatoom.|scheikunde',
 'dichtheid|hoeveel massa er in een bepaald volume zit|IJs drijft op water omdat de ~ van ijs kleiner is.|natuurkunde',
 'variabele|een letter die voor een getal staat dat kan veranderen|In de formule prijs = 3 × aantal is aantal een ~.|wiskunde'
]);
// ---------- niveau 9 (klas 3) ----------
WOORDENLIJN(9,'schooltaal',[
 'relativeren|iets in verhouding zien, zodat het minder groot of erg lijkt|Probeer die ene slechte toets te ~: het is maar één cijfer.',
 'legitiem|terecht, of volgens de wet|Is dit een ~ argument, of is het een drogreden?',
 'empirisch|gebaseerd op waarneming en meting|Het onderzoek is ~: de onderzoekers hebben echt gemeten.',
 'representatief|een goede afspiegeling van een grotere groep|Twintig leerlingen uit één klas zijn niet ~ voor de hele school.',
 'causaal|met een oorzaak-gevolgrelatie|Er is een ~ verband: roken veroorzaakt longkanker.',
 'correlatie|een samenhang tussen twee dingen, zonder dat het een het ander hoeft te veroorzaken|Er is een ~ tussen ijsverkoop en zonnebrand, maar ijs veroorzaakt geen zonnebrand.',
 'premisse|een uitgangspunt waarop een redenering is gebouwd|Zijn hele betoog gaat uit van de ~ dat iedereen recht heeft op onderwijs.',
 'weerleggen|aantonen dat een bewering of argument niet klopt|Met harde cijfers toonde zij aan dat het argument van haar tegenstander niet klopte. Zo wist ze het te ~.',
 'paradox|een uitspraak die tegenstrijdig lijkt, maar toch kan kloppen|"Hoe meer je leert, hoe minder je weet" is een ~.',
 'perspectief|de manier waarop iemand naar iets kijkt|Bekijk het conflict eens vanuit het ~ van de buren.',
 'implicatie|een gevolg dat niet direct wordt genoemd, maar er wel uit volgt|De ~ van het nieuwe plan is dat de bus minder vaak rijdt.',
 'generaliseren|een algemene uitspraak doen op basis van een paar gevallen|Je kunt niet ~ op basis van één slechte ervaring.'
]);
WOORDENLIJN(9,'vaktaal',[
 'duurzaamheid|zo leven en produceren dat de aarde niet uitgeput raakt|Bij ~ denk je ook aan de mensen die na ons komen.|aardrijkskunde',
 'demografie|de studie van de opbouw en de groei van een bevolking|In de ~ kijk je naar geboorte, sterfte en migratie.|aardrijkskunde',
 'vergrijzing|het groeien van het aandeel ouderen in de bevolking|Door de ~ zijn er meer zorgmedewerkers nodig.|aardrijkskunde',
 'broeikaseffect|het vasthouden van warmte in de dampkring door gassen zoals koolstofdioxide|Door het versterkte ~ wordt het op aarde warmer.|aardrijkskunde',
 'dekolonisatie|het proces waarin koloniën onafhankelijk werden|Na de Tweede Wereldoorlog begon de ~ van Indonesië.|geschiedenis',
 'ideologie|een samenhangend geheel van ideeën over hoe de samenleving moet zijn|Het communisme is een ~.|geschiedenis',
 'totalitair|waarbij de staat alles in het leven van burgers wil bepalen|Een ~ regime duldt geen kritiek.|geschiedenis',
 'emancipatie|het krijgen van gelijke rechten door een groep die achtergesteld was|Door de ~ kregen vrouwen in Nederland in 1919 kiesrecht.|geschiedenis',
 'homeostase|het constant houden van de omstandigheden binnen in het lichaam|Zweten helpt bij de ~: je lichaam blijft rond de 37 graden.|biologie',
 'enzym|een eiwit dat een reactie in het lichaam versnelt|Een ~ in je speeksel breekt zetmeel af.|biologie',
 'atoom|het kleinste deeltje van een element|Een ~ bestaat uit een kern met elektronen eromheen.|scheikunde',
 'evenredig|als de ene hoeveelheid twee keer zo groot wordt, wordt de andere ook twee keer zo groot|De prijs is ~ met het aantal kilo\'s.|wiskunde'
]);
// ---------- niveau 10 (klas 4, 3F) ----------
WOORDENLIJN(10,'schooltaal',[
 'coherent|logisch samenhangend|Het betoog is ~: elke alinea sluit aan op de vorige.',
 'ambigu|voor meer dan één uitleg vatbaar|De zin "Ik zag de man met de verrekijker" is ~.',
 'marginaal|heel klein of onbelangrijk|Het verschil tussen de twee merken is ~: je proeft het nauwelijks.',
 'substantieel|aanzienlijk, van wezenlijk belang|Het verschil is ~: bijna de helft minder.',
 'consensus|overeenstemming binnen een groep|Over de oorzaak van de opwarming bestaat brede wetenschappelijke ~.',
 'pragmatisch|praktisch, gericht op wat werkt|Laten we ~ zijn: we hebben maar één middag.',
 'retorisch|gericht op overtuigen door de manier van spreken|Die vraag is ~: de spreker verwacht geen antwoord.',
 'reflecteren|terugkijken op wat je gedaan hebt en daarover nadenken|Na de stage moet je ~ op wat je hebt geleerd.',
 'legitimeren|rechtvaardigen, als terecht laten zien|Met dat onderzoek probeert de minister het besluit te ~.',
 'selectief|met alleen een deel, kieskeurig|Hij citeert ~: alleen de zinnen die hem goed uitkomen.',
 'abstract|niet tastbaar, alleen als idee|Vrijheid is een ~ begrip.',
 'anekdote|een kort, persoonlijk verhaal als voorbeeld|De spreker begon met een grappige ~ over zijn eerste werkdag.'
]);
WOORDENLIJN(10,'vaktaal',[
 'conjunctuur|de schommelingen in de economie, van groei naar krimp en terug|Bij een slechte ~ verliezen meer mensen hun baan.|economie',
 'inflatie|het stijgen van de prijzen, waardoor je met hetzelfde geld minder kunt kopen|Door de hoge ~ werden de boodschappen duurder.|economie',
 'subsidie|geld dat de overheid geeft om iets te stimuleren|Met ~ van de gemeente kon de club nieuwe doelen kopen.|economie',
 'soevereiniteit|het hoogste gezag van een staat over zijn eigen gebied|Een land met ~ beslist zelf over zijn wetten.|maatschappij',
 'trias politica|de verdeling van de macht over een wetgevende, een uitvoerende en een rechterlijke macht|Door de ~ heeft niemand alle macht in handen.|maatschappij',
 'annexatie|het inlijven van een gebied door een staat|De ~ van de Krim door Rusland in 2014 werd door veel landen veroordeeld.|geschiedenis',
 'Holocaust|de moord op zes miljoen Joden door nazi-Duitsland|In de Tweede Wereldoorlog vermoordden de nazi\'s miljoenen Joden. Die genocide heet de ~.|geschiedenis',
 'mitose|de celdeling waarbij twee cellen met dezelfde chromosomen ontstaan|Als je huid een wondje heeft, groeit het dicht door ~.|biologie',
 'evolutie|de geleidelijke verandering van soorten over heel veel generaties|Darwin schreef over ~ door natuurlijke selectie.|biologie',
 'oxidatie|een reactie van een stof met zuurstof|Roest ontstaat door ~ van ijzer.|scheikunde',
 'vermogen|de hoeveelheid energie per seconde, gemeten in watt|Een waterkoker met een groot ~ kookt het water snel.|natuurkunde',
 'exponentieel|steeds sneller groeiend, met telkens hetzelfde groeipercentage|Het aantal bacteriën groeit ~: elk uur verdubbelt het.|wiskunde'
]);
// ---------- niveau 11 (klas 5) ----------
WOORDENLIJN(11,'schooltaal',[
 'paradigma|een algemeen aanvaard denkkader in een vakgebied|Darwin zorgde voor een nieuw ~ in de biologie.',
 'impliceren|als gevolg hebben, zonder het letterlijk te zeggen|Zijn stilte leek te ~ dat hij het er niet mee eens was.',
 'inherent|onlosmakelijk ermee verbonden|Risico is ~ aan ondernemen.',
 'arbitrair|willekeurig, zonder duidelijke reden|De grens van achttien jaar is enigszins ~.',
 'evident|duidelijk, zonneklaar|Het is ~ dat roken schadelijk is.',
 'fenomeen|een verschijnsel|Het noorderlicht is een prachtig ~.',
 'discrepantie|een verschil tussen dingen die gelijk zouden moeten zijn|Er is een ~ tussen wat de politicus zegt en wat hij doet.',
 'eloquent|welsprekend|Ze hield een ~ pleidooi voor meer groen in de stad.',
 'polariseren|tegenstellingen tussen groepen groter maken|Sociale media kunnen een discussie ~.',
 'preventie|het voorkomen van iets ongewensts|Sporten helpt bij de ~ van hart- en vaatziekten.',
 'verifiëren|controleren of iets klopt|Journalisten moeten hun bronnen ~.',
 'pluriform|veelvormig, met veel verschillende soorten|Nederland heeft een ~ medialandschap.'
]);
WOORDENLIJN(11,'vaktaal',[
 'begrotingstekort|het bedrag dat de overheid meer uitgeeft dan ze ontvangt|Door de crisis liep het ~ op.|economie',
 'protectionisme|het beschermen van de eigen economie, bijvoorbeeld met invoerheffingen|Door ~ worden buitenlandse producten duurder.|economie',
 'coalitie|een samenwerking van partijen die samen de regering vormen|Na de verkiezingen vormden drie partijen een ~.|maatschappij',
 'referendum|een volksstemming over één onderwerp|In 2005 stemden de Nederlanders in een ~ tegen de Europese grondwet.|geschiedenis',
 'nationalisme|het sterk benadrukken van de eigen natie|In de negentiende eeuw groeide het ~ in Europa.|geschiedenis',
 'verzuiling|de indeling van de samenleving in groepen met eigen scholen, kranten en partijen|Door de ~ las een katholiek gezin een katholieke krant.|geschiedenis',
 'genotype|de erfelijke aanleg van een organisme|Het ~ bepaalt samen met het milieu het fenotype.|biologie',
 'isotoop|een atoom van hetzelfde element met een ander aantal neutronen|Koolstof-14 is een ~ waarmee je de ouderdom van oude botten of hout bepaalt.|scheikunde',
 'elektrolyse|het ontleden van een stof met elektrische stroom|Met ~ kun je water splitsen in waterstof en zuurstof.|scheikunde',
 'frequentie|het aantal trillingen per seconde, gemeten in hertz|Een hoge toon heeft een hoge ~.|natuurkunde',
 'afgeleide|een functie die op elk punt de helling van een andere functie geeft|Met de ~ bereken je hoe steil de grafiek in een punt is.|wiskunde',
 'logaritme|de exponent waarmee je het grondtal moet verheffen om een getal te krijgen|De ~ met grondtal 10 van 1000 is 3.|wiskunde'
]);
// ---------- niveau 12 (klas 6, 4F) ----------
WOORDENLIJN(12,'schooltaal',[
 'dichotomie|een scherpe tweedeling|Het betoog rust op een valse ~ tussen economie en milieu.',
 'tautologie|het zeggen van hetzelfde met andere woorden|"Hij is oud en bejaard" is een ~.',
 'connotatie|de gevoelswaarde of bijbetekenis van een woord|"Dictator" heeft een negatieve ~.',
 'nuance|een klein verschil in betekenis of in kleur|In het debat ging elke ~ verloren: alles werd zwart-wit.',
 'antithese|een tegenstelling, vaak als stijlfiguur|"Klein van stuk, groot van geest" is een ~.',
 'empirie|kennis die gebaseerd is op waarneming en ervaring|Zijn theorie wordt niet gesteund door de ~.',
 'normatief|zeggend hoe iets zou moeten zijn|Die uitspraak is ~: ze zegt wat er zou moeten gebeuren.',
 'deductie|een redenering van het algemene naar het bijzondere|"Alle mensen zijn sterfelijk, Socrates is een mens, dus Socrates is sterfelijk" is een ~.',
 'inductie|een redenering van losse waarnemingen naar een algemene regel|Uit honderd witte zwanen afleiden dat alle zwanen wit zijn, is een ~.',
 'pejoratief|met een negatieve, kleinerende bijklank|"Kliek" is een ~ woord voor een groep.',
 'ambivalent|met tegenstrijdige gevoelens|Ze stond ~ tegenover de verhuizing: blij en verdrietig tegelijk.',
 'autonomie|zelfstandigheid, het recht om zelf te beslissen|Scholen hebben veel ~ bij het kiezen van hun lesmethode.'
]);
WOORDENLIJN(12,'vaktaal',[
 'deflatie|een daling van het algemene prijsniveau|Bij ~ stellen mensen aankopen uit, omdat het later goedkoper is.|economie',
 'marktfalen|een situatie waarin de vrije markt niet tot de beste uitkomst leidt|Luchtvervuiling door fabrieken is een voorbeeld van ~.|economie',
 'rechtsstaat|een staat waarin ook de overheid zich aan de wet moet houden|In een ~ kan een burger de overheid voor de rechter dagen.|maatschappij',
 'geopolitiek|de invloed van ligging en grondstoffen op de macht van staten|De strijd om de grondstoffen onder de Noordpool is een kwestie van ~.|aardrijkskunde',
 'historiografie|de geschiedschrijving en hoe die door de tijd verandert|In de ~ wordt de Gouden Eeuw tegenwoordig kritischer bekeken.|geschiedenis',
 'anachronisme|iets wat niet past in de tijd waarin het wordt geplaatst|Een ridder met een polshorloge in een film is een ~.|geschiedenis',
 'wapenwedloop|het steeds meer en betere wapens maken om de tegenstander voor te blijven|Tijdens de Koude Oorlog was er een ~ met kernwapens.|geschiedenis',
 'mutatie|een verandering in het DNA|Door een ~ kan een bacterie ongevoelig worden voor een antibioticum.|biologie',
 'entropie|een maat voor de wanorde in een systeem|In een geïsoleerd systeem neemt de ~ nooit af.|natuurkunde',
 'evenwichtsreactie|een reactie die beide kanten op verloopt|Bij een ~ ontstaan de beginstoffen ook weer uit de reactieproducten.|scheikunde',
 'integraal|een berekening van de oppervlakte onder een grafiek|Met een ~ bereken je de oppervlakte onder de grafiek.|wiskunde',
 'asymptoot|een lijn die een grafiek steeds dichter nadert zonder hem te raken|De grafiek van y = 1/x heeft de x-as als ~.|wiskunde'
]);
// uitbreiding: bij bestaande accounts tellen deze leerdoelen pas mee als ze geoefend zijn (voortgang zakt niet)
LDS.slice(NIEUW_WL_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,19) });
