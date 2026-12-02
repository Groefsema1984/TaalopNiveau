// ===== Uitbreiding: luisteren, schematische teksten en spreken/gesprekken =====
// Het referentiekader taal (1F–4F) heeft naast lezen, schrijven en taalverzorging ook mondelinge taalvaardigheid
// (luisteren, gesprekken voeren, spreken) en bij lezen ook "schematische teksten" (tabellen, roosters, grafieken, formulieren).
// - Luisteren: de app leest een fragment voor (stem Roos of de stem van het apparaat); de tekst staat níet in beeld.
//   Deze leerdoelen zijn alleen voor oefenen (oefen:true): ze komen niet in de instaptoets of niveautoets, omdat niet
//   elke klas koptelefoons heeft.
// - Schema's: tabel, rooster of grafiek staat in beeld, de vragen gaan over opzoeken, vergelijken en conclusies trekken.
// - Spreken en gesprekken: meerkeuze over gespreksregels, presenteren, vragen stellen en reageren (de kennis achter het spreken).

// ---------------- Luisteren ----------------
const LUISTERUITLEG={
  laag:'Luister goed naar het hele stukje. Denk tijdens het luisteren: wie, wat, waar en wanneer? Weet je het niet zeker, druk dan op "Luister nog een keer".',
  midden:'Lees eerst de vraag, luister daarna gericht. Let op signaalwoorden die je hoort (maar, want, daarom, ten eerste). Die vertellen hoe de spreker zijn verhaal opbouwt.',
  hoog:'Luister naar de opbouw: wat is het standpunt, welke argumenten noemt de spreker en waar zit een tegenargument? Let ook op toon en woordkeus: wil de spreker informeren, overtuigen of amuseren?'
};
function LUISTER(niv,naam,fragmenten){
  const pool=[]; fragmenten.forEach(f=>f.vragen.forEach(q=>pool.push({f,q:parseMC(q)})));
  return L({id:`L${niv}.luisteren`,niv,dom:'L',sub:'luisteren',naam,oefen:true,
    uitleg:niv<=4?LUISTERUITLEG.laag:niv<=8?LUISTERUITLEG.midden:LUISTERUITLEG.hoog,
    gen:r=>{ const p=r.pick(pool); return {fi:fragmenten.indexOf(p.f),q:p.q} },
    dictee:v=>fragmenten[v.fi].tekst,
    vraag:v=>`🎧 <b>${esc(fragmenten[v.fi].titel)}</b> <span class="zacht klein">(${esc(fragmenten[v.fi].soort)})</span><br>${v.q.vraag}`,
    opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||'Luister nog een keer naar dat stukje.',f[2]||'luisteren'])),
    goedUitleg:v=>(v.q.uitleg?v.q.uitleg+' ':'')+`<details><summary>Lees wat je hoorde</summary><p>${esc(fragmenten[v.fi].tekst)}</p></details>`,
    pool});
}
LUISTER(1,'Luisteren naar een kort verhaal',[
 {titel:'De zoekgeraakte knuffel',soort:'verhaal',tekst:'Mila heeft een knuffel. Het is een konijn met lange oren. Op een dag is het konijn weg. Mila zoekt onder haar bed en in de kast. Dan blaft de hond. Het konijn ligt in de mand van de hond!',vragen:[
  'Wat voor knuffel heeft Mila?|een konijn|een hond§De hond blaft, maar de knuffel is iets anders.|een beer|een kat',
  'Waar zoekt Mila eerst?|onder haar bed|in de tuin|in de keuken|in de mand',
  'Waar ligt de knuffel?|in de mand van de hond|in de kast§Daar zocht Mila, maar daar lag hij niet.|onder het bed|op de bank',
  'Hoe weet Mila waar de knuffel is?|De hond blaft.|Mama zegt het.|Ze ziet de oren.|De kat miauwt.']},
 {titel:'Naar de markt',soort:'verhaal',tekst:'Op zaterdag gaat Bram met opa naar de markt. Ze kopen appels, kaas en bloemen. De bloemen zijn voor oma. Oma is jarig. Bram mag de bloemen geven.',vragen:[
  'Met wie gaat Bram naar de markt?|met opa|met oma§Oma is jarig; zij gaat niet mee.|met mama|alleen',
  'Op welke dag gaan ze?|zaterdag|zondag|maandag|vrijdag',
  'Voor wie zijn de bloemen?|voor oma|voor opa|voor Bram|voor de juf',
  'Waarom krijgt oma bloemen?|Ze is jarig.|Ze is ziek.|Ze is verhuisd.|Ze heeft gewonnen.']}
]);
LUISTER(2,'Luisteren naar uitleg en een verhaal',[
 {titel:'Hoe een kikker groeit',soort:'uitleg',tekst:'Een kikker begint als een eitje in het water. Uit het eitje komt een kikkervisje. Het kikkervisje heeft een staart en zwemt als een vis. Langzaam krijgt het pootjes. Eerst achterpootjes, daarna voorpootjes. De staart wordt steeds korter. Na een paar maanden is het een echte kikker.',vragen:[
  'Waar begint een kikker?|als eitje in het water|als kikkervisje op het land|in een nest|onder de grond',
  'Wat krijgt het kikkervisje eerst?|achterpootjes|voorpootjes§De voorpootjes komen daarna.|een staart|vleugels',
  'Wat gebeurt er met de staart?|Hij wordt steeds korter.|Hij wordt langer.|Hij valt in één keer af.|Hij blijft even lang.',
  'Hoe lang duurt het tot het een echte kikker is?|een paar maanden|een paar dagen|een jaar|een week']},
 {titel:'De nieuwe fiets',soort:'verhaal',tekst:'Noor krijgt een nieuwe fiets. Hij is groen met een bel. Ze wil meteen naar school fietsen. Maar het regent hard. Papa zegt: we gaan vandaag lopen, dan blijft je fiets mooi. Noor is een beetje teleurgesteld. Morgen is het droog, zegt papa.',vragen:[
  'Welke kleur heeft de fiets?|groen|rood|blauw|geel',
  'Waarom fietst Noor vandaag niet?|Het regent hard.|De band is lek.§Dat hoor je niet in het verhaal.|Ze is ziek.|De school is dicht.',
  'Hoe voelt Noor zich?|een beetje teleurgesteld|heel blij|bang|boos op papa',
  'Wat denkt papa over morgen?|Dan is het droog.|Dan regent het weer.|Dan gaan ze met de auto.|Dan is het vakantie.']}
]);
LUISTER(3,'Luisteren naar een mededeling en een verhaal',[
 {titel:'Mededeling van de juf',soort:'mededeling',tekst:'Luister even allemaal. Morgen gaan we naar de dierentuin. We vertrekken om half negen bij school, dus wees op tijd. Neem een lunchpakket en een flesje water mee. Snoep laten we thuis. Het wordt koud, dus trek een warme jas aan. We zijn om drie uur terug.',vragen:[
  'Hoe laat vertrekken ze?|om half negen|om negen uur|om drie uur§Dan zijn ze terug.|om acht uur',
  'Wat moet je níet meenemen?|snoep|een lunchpakket|water|een warme jas',
  'Waarom moet je een warme jas aan?|Het wordt koud.|Het gaat regenen.|De bus is koud.|Dat moet altijd.',
  'Wat is het doel van deze mededeling?|De kinderen vertellen wat ze moeten weten.|Een grap vertellen.|De kinderen overhalen om mee te gaan.|Uitleggen hoe een dierentuin werkt.']},
 {titel:'Het geheim van Daan',soort:'verhaal',tekst:'Daan fluistert iets in het oor van zijn zus. Zij begint te lachen. Mama vraagt wat er zo grappig is. Niks, zegt Daan snel. Maar zijn zus kijkt steeds naar de kast. Mama doet de kast open. Daar staat een taart met kaarsjes. Het is mama haar verjaardag!',vragen:[
  'Wat staat er in de kast?|een taart met kaarsjes|een cadeau in papier|de jas van mama|een nieuwe pop',
  'Waarom zegt Daan "niks"?|Hij wil de verrassing geheim houden.|Hij is boos op zijn zus.|Hij heeft niks gezegd.|Hij weet het niet.',
  'Hoe verraadt de zus het geheim?|Ze kijkt steeds naar de kast.|Ze zegt het hardop.|Ze haalt de taart.|Ze zingt een liedje.',
  'Waarom is er een taart?|Mama is jarig.|Daan is jarig.|Zus is jarig.|Het is feest op school.']}
]);
LUISTER(4,'Luisteren naar een uitleg en een interview',[
 {titel:'Waarom bomen hun bladeren verliezen',soort:'uitleg',tekst:'In de herfst kleuren de bladeren geel, oranje en rood. Daarna vallen ze. Waarom gebeurt dat? In de winter is er weinig licht en het water in de grond kan bevriezen. Een boom met bladeren verliest dan te veel water. Daarom laat hij zijn bladeren vallen. Zo spaart hij water en energie tot de lente. Naaldbomen houden hun naalden wel, want die hebben een dikke waslaag.',vragen:[
  'Waarom laat een boom zijn bladeren vallen?|om water en energie te sparen|omdat de bladeren te zwaar worden|omdat de wind ze eraf blaast§Dat gebeurt ook, maar het is niet de reden die de spreker noemt.|omdat dieren ze opeten',
  'Welk signaalwoord hoorde je voor het gevolg?|daarom|maar|bijvoorbeeld|eerst',
  'Waarom houden naaldbomen hun naalden?|Ze hebben een dikke waslaag.|Ze staan in de schaduw.|Ze zijn kleiner.|Ze hebben geen water nodig.',
  'Wat is het onderwerp van deze uitleg?|waarom bomen in de herfst hun bladeren verliezen|de kleuren van de herfst§Die worden genoemd, maar daar gaat het niet vooral over.|naaldbomen|het weer in de winter']},
 {titel:'Interview met een brandweervrouw',soort:'interview',tekst:'Vraag: Hoe lang bent u al brandweervrouw? Antwoord: Al twaalf jaar. Vraag: Wat vindt u het mooiste aan uw werk? Antwoord: Mensen helpen. Soms redden we een kat uit een boom, soms iemand uit een auto. Vraag: Is het niet eng? Antwoord: Soms wel. Maar we oefenen elke week, dus we weten precies wat we moeten doen.',vragen:[
  'Hoe lang is ze al brandweervrouw?|twaalf jaar|twee jaar|twintig jaar|een week§Elke week oefenen ze; dat is iets anders.',
  'Wat vindt ze het mooiste aan haar werk?|mensen helpen|brand blussen|in de grote auto rijden|katten redden§Dat is een voorbeeld, niet het antwoord op de vraag.',
  'Waarom is het werk minder eng?|Ze oefenen elke week.|Ze werkt nooit alleen.|Er gebeurt bijna nooit iets.|Ze is nergens bang voor.',
  'Wat voor tekst hoorde je?|een interview|een verhaal|een reclame|een gedicht']}
]);
LUISTER(5,'Luisteren naar nieuws en een spreekbeurt',[
 {titel:'Jeugdjournaal',soort:'nieuwsbericht',tekst:'In Zwolle hebben leerlingen van groep zeven een petitie aangeboden aan de gemeente. Ze willen een veilig fietspad naar school. Nu fietsen ze over een drukke weg zonder fietspad. Volgens de kinderen gaat het bijna elke week mis. De wethouder heeft beloofd dat de gemeente het onderzoekt. Volgend voorjaar valt er een besluit.',vragen:[
  'Wat willen de leerlingen?|een veilig fietspad naar school|een nieuwe school|een schoolbus|een zebrapad bij het park',
  'Wat heeft de wethouder beloofd?|dat de gemeente het onderzoekt|dat het fietspad er volgend jaar ligt§Er is alleen onderzoek beloofd; het besluit komt later.|dat de weg dichtgaat|niets',
  'Wanneer valt er een besluit?|volgend voorjaar|volgende week|deze zomer|dat is niet gezegd',
  'Welke uitspraak is een mening van de kinderen en geen vast feit?|Het gaat bijna elke week mis.|Ze hebben een petitie aangeboden.|Ze zitten in groep zeven.|Ze wonen in Zwolle.']},
 {titel:'Spreekbeurt over bijen',soort:'spreekbeurt',tekst:'Mijn spreekbeurt gaat over bijen. Ik vertel eerst hoe een bijenvolk leeft, daarna waarom bijen belangrijk zijn en tot slot wat jij kunt doen. In een bijenvolk wonen soms wel vijftigduizend bijen. Er is één koningin die eitjes legt. De werksters halen nectar en stuifmeel. Bijen zijn belangrijk, want ze bestuiven bloemen. Zonder bijen zouden er veel minder appels en aardbeien zijn. Jij kunt helpen door bloemen in je tuin te zetten in plaats van tegels.',vragen:[
  'Hoeveel delen heeft de spreekbeurt volgens de inleiding?|drie|twee|vier|vijf',
  'Wat doet de koningin?|eitjes leggen|nectar halen§Dat doen de werksters.|het nest bewaken|honing maken',
  'Waarom zijn bijen belangrijk volgens de spreker?|Ze bestuiven bloemen.|Ze maken honing.§Dat klopt, maar die reden noemt de spreker niet.|Ze eten muggen.|Ze zijn mooi.',
  'Wat is de tip aan het eind?|bloemen in je tuin zetten|honing kopen|bijen vangen|een bijenkast bouwen']}
]);
LUISTER(6,'Luisteren naar een podcast en instructie',[
 {titel:'Podcast: is gamen slecht?',soort:'podcast',tekst:'Veel ouders denken dat gamen slecht is voor kinderen. Onderzoek laat iets anders zien. Kinderen die een uur per dag gamen, scoren niet slechter op school. Sommige games trainen zelfs je ruimtelijk inzicht en samenwerken. Maar let op: wie meer dan drie uur per dag gamet, slaapt vaak slechter. En slecht slapen is wél slecht voor je schoolprestaties. Het gaat dus niet om óf je gamet, maar om hoeveel.',vragen:[
  'Wat is de hoofdgedachte?|Niet gamen zelf, maar te veel gamen is het probleem.|Gamen is slecht voor kinderen.§Dat denken veel ouders; de spreker laat iets anders horen.|Gamen maakt je slimmer.|Kinderen slapen te weinig.',
  'Wat gebeurt er bij meer dan drie uur per dag?|Je slaapt vaak slechter.|Je scoort hoger.|Je wordt beter in samenwerken.|Er gebeurt niets.',
  'Welke functie heeft het woord "maar" in de podcast?|Er komt een tegenstelling.|Er komt een voorbeeld.|Er komt een opsomming.|Er komt een conclusie.',
  'Hoe begint de spreker?|met een veelgehoorde mening die hij daarna nuanceert|met een persoonlijk verhaal|met een vraag aan de luisteraar|met een grap']},
 {titel:'Instructie: een noodtas inpakken',soort:'instructie',tekst:'Zo pak je een noodtas in. Stap één: pak een stevige rugzak. Stap twee: doe er water in, minstens twee liter per persoon. Stap drie: voeg eten toe dat lang goed blijft, zoals crackers en noten. Stap vier: stop er een zaklamp, een radio op batterijen en extra batterijen in. Stap vijf: vergeet een kopie van je paspoort niet. Zet de tas op een plek waar je hem snel kunt pakken.',vragen:[
  'Wat doe je bij stap twee?|water erin doen|eten toevoegen|een zaklamp erin doen|een rugzak pakken',
  'Hoeveel water per persoon?|minstens twee liter|één liter|vijf liter|dat wordt niet gezegd',
  'Waarom crackers en noten?|Ze blijven lang goed.|Ze zijn gezond.|Ze zijn licht.§Misschien waar, maar de spreker noemt een andere reden.|Iedereen vindt ze lekker.',
  'Wat voor tekst is dit?|een instructie|een betoog|een verhaal|een nieuwsbericht']}
]);
LUISTER(7,'Luisteren naar een betoog en een discussie',[
 {titel:'Toespraak in de leerlingenraad',soort:'toespraak',tekst:'Ik vind dat onze school een stilteruimte moet krijgen. Ten eerste is het in de aula in de pauze zo druk dat je je eigen woorden niet verstaat. Ten tweede hebben veel leerlingen behoefte aan een plek om even tot rust te komen of te leren. Sommigen zeggen dat de bibliotheek daarvoor al is. Maar de bibliotheek is in de pauze dicht. Daarom stel ik voor om het lege lokaal naast de mediatheek in te richten als stilteruimte.',vragen:[
  'Wat is het standpunt van de spreker?|De school moet een stilteruimte krijgen.|De aula is te druk.§Dat is een argument.|De bibliotheek moet open.|Leerlingen moeten meer leren.',
  'Welk tegenargument noemt de spreker?|De bibliotheek is daar al voor.|De aula is te klein.|Een stilteruimte is te duur.|Leerlingen willen geen rust.',
  'Hoe weerlegt de spreker het tegenargument?|De bibliotheek is in de pauze dicht.|Er zijn te weinig boeken.|Niemand gaat naar de bibliotheek.|Hij weerlegt het niet.',
  'Welke signaalwoorden laten de argumenten horen?|ten eerste, ten tweede|maar, toch|bijvoorbeeld, zoals|kortom, dus']},
 {titel:'Discussie: kortere zomervakantie?',soort:'discussie',tekst:'Spreker A: Zes weken zomervakantie is te lang. Leerlingen vergeten in die tijd veel van wat ze geleerd hebben. Spreker B: Dat klopt deels, maar rust is ook belangrijk. Na een zwaar jaar hebben leerlingen en docenten die tijd echt nodig. Spreker A: Dan kun je de vakantie toch verdelen over het jaar? Spreker B: Dat is lastig voor ouders die vrij moeten nemen.',vragen:[
  'Wat vindt spreker A?|De zomervakantie is te lang.|Leerlingen hebben meer rust nodig.§Dat zegt spreker B.|Docenten werken te hard.|Ouders moeten meer vrij krijgen.',
  'Welk argument gebruikt spreker B?|Na een zwaar jaar is rust nodig.|Leerlingen vergeten veel.|Vakanties zijn duur.|De school is in de zomer te warm.',
  'Hoe reageert B eerst op A?|B geeft A deels gelijk en noemt dan een tegenargument.|B is het helemaal met A eens.|B negeert het argument van A.|B stelt een vraag.',
  'Welk nieuw voorstel doet spreker A?|de vakantie verdelen over het jaar|geen vakantie meer|langere schooldagen|meer huiswerk in de zomer']}
]);
LUISTER(8,'Luisteren naar een radioreportage en een college',[
 {titel:'Radioreportage: de voedselbank',soort:'reportage',tekst:'Het is vrijdagochtend en in een oude gymzaal staan vrijwilligers kratten te vullen. Ruim tweehonderd gezinnen halen hier wekelijks een pakket. Dat aantal is in een jaar met een kwart gestegen, vertelt coördinator Petra. Het zijn niet alleen mensen zonder werk, zegt ze. Steeds vaker komen er mensen die wél werken, maar door de hoge huur en energieprijzen niet rondkomen. De voedselbank zoekt dringend vrijwilligers met een rijbewijs.',vragen:[
  'Hoeveel gezinnen halen er wekelijks een pakket?|ruim tweehonderd|een kwart§Een kwart is de stijging, niet het aantal.|vijftig|duizend',
  'Wat is nieuw volgens Petra?|Ook mensen met werk komen niet rond.|Er zijn minder vrijwilligers.|De gymzaal wordt gesloopt.|De pakketten zijn kleiner.',
  'Welke oorzaak noemt Petra?|hoge huur en energieprijzen|te weinig banen|slechte oogsten|hogere belasting',
  'Wat is het doel van het slot van de reportage?|een oproep doen|een conclusie trekken|de luisteraar amuseren|een mening weerleggen']},
 {titel:'Mini-college: het geheugen',soort:'uitleg',tekst:'Ons geheugen werkt in drie stappen: opslaan, bewaren en ophalen. Veel leerlingen denken dat herhalen vooral helpt bij het opslaan. In werkelijkheid helpt het vooral om jezelf te overhoren: daardoor oefen je het ophalen. Dat noemen we het testeffect. Bovendien werkt het beter om je leerstof te spreiden over meerdere dagen dan alles op één avond te doen. Wie de avond voor de toets alles in één keer leert, weet het een week later grotendeels niet meer.',vragen:[
  'Wat is het testeffect?|Jezelf overhoren helpt je informatie beter op te halen.|Toetsen maken je zenuwachtig.|Herhalen helpt bij het opslaan.§Dat denken veel leerlingen, zegt de spreker.|Je scoort hoger als je de avond ervoor leert.',
  'Welke drie stappen noemt de spreker?|opslaan, bewaren, ophalen|lezen, herhalen, toetsen|luisteren, schrijven, leren|plannen, leren, overhoren',
  'Wat is het advies over plannen?|Spreid de leerstof over meerdere dagen.|Leer alles op één avond.|Leer pas na de toets.|Plan geen pauzes.',
  'Wat voor verband geeft "bovendien" aan?|een aanvulling|een tegenstelling|een oorzaak|een conclusie']}
]);
LUISTER(9,'Luisteren naar een debat en een column',[
 {titel:'Debat: cameratoezicht in de stad',soort:'debat',tekst:'Voorstander: Camera’s maken de binnenstad veiliger. Na de plaatsing in het uitgaansgebied daalde het aantal vechtpartijen met twintig procent. Tegenstander: Dat cijfer zegt weinig. In dezelfde periode kwam er ook meer politie op straat. Bovendien verplaatst criminaliteit zich gewoon naar straten zonder camera. En we moeten ons afvragen of we het normaal willen vinden dat we overal gefilmd worden.',vragen:[
  'Welk argument gebruikt de voorstander?|Het aantal vechtpartijen daalde met twintig procent.|Iedereen voelt zich veiliger.|Camera’s zijn goedkoop.|De politie wil het.',
  'Wat is de kritiek van de tegenstander op het cijfer?|Er kwam in dezelfde tijd ook meer politie, dus de oorzaak is onzeker.|Het cijfer is verzonnen.|Twintig procent is te weinig.|Het cijfer gaat over een andere stad.',
  'Welk principieel argument noemt de tegenstander?|de vraag of we overal gefilmd willen worden|de kosten van camera’s|het verplaatsen van criminaliteit§Dat is een praktisch argument.|de privacy van de politie',
  'Welke redeneerfout legt de tegenstander bloot?|Een samenhang wordt als oorzaak gezien.|Er wordt een autoriteit misbruikt.|Er wordt gegeneraliseerd vanuit één persoon.|Er wordt een stroman bestreden.']},
 {titel:'Radiocolumn: de wachtkamer',soort:'column',tekst:'Wachtkamers zijn de laatste plekken waar we nog samen niets doen. Vroeger keek je er naar elkaar, las je een verfrommeld tijdschrift uit 2009 of telde je de tegels. Nu zitten er tien mensen, tien schermen, nul blikken. Ik ben geen haar beter, hoor. Maar gisteren viel mijn batterij leeg. Ik keek op en zag een jongetje dat een tekening maakte van alle mensen met hun hoofd naar beneden. Hij had gelijk. Het leek op een schilderij met de titel: Wachten op iets anders.',vragen:[
  'Wat is de toon van de column?|licht ironisch en zelfkritisch|boos en beschuldigend|zakelijk en neutraal|verdrietig',
  'Wat bedoelt de columnist met "Ik ben geen haar beter"?|Hij doet zelf hetzelfde.|Hij is beter dan anderen.|Hij heeft geen telefoon.|Hij gaat nooit naar de dokter.',
  'Welke rol heeft de tekening van het jongetje?|Ze maakt het punt van de column zichtbaar.|Ze laat zien dat kinderen goed tekenen.|Ze is een grappige bijzaak zonder functie.|Ze bewijst dat telefoons gevaarlijk zijn.',
  'Wat is de kernboodschap?|Door schermen missen we het contact om ons heen.|Wachtkamers moeten nieuwe tijdschriften.|Telefoons moeten verboden worden.|Kinderen tekenen beter dan volwassenen.']}
]);
LUISTER(10,'Luisteren naar een lezing en een interview',[
 {titel:'Lezing: de deeleconomie',soort:'lezing',tekst:'De deeleconomie werd ooit gepresenteerd als een sociale beweging: we zouden spullen delen in plaats van bezitten, en dat zou beter zijn voor het milieu. Inmiddels zien we een ander beeld. Grote platforms verdienen miljarden aan het verhuren van woningen en het aanbieden van taxiritten, terwijl de mensen die het werk doen vaak geen vast contract hebben. Ik wil daarmee niet zeggen dat delen slecht is. Ik wil zeggen dat we scherper moeten kijken naar wíe er eigenlijk deelt, en wie er verdient.',vragen:[
  'Wat is de hoofdgedachte van de spreker?|We moeten kritischer kijken naar wie er aan de deeleconomie verdient.|Delen is slecht voor het milieu.|De deeleconomie moet verboden worden.§De spreker zegt nadrukkelijk dat delen niet slecht is.|Taxichauffeurs verdienen te veel.',
  'Hoe is de lezing opgebouwd?|oorspronkelijk beeld, tegenwoordige werkelijkheid, nuancering|probleem, oorzaken, oplossingen|stelling, argumenten, tegenargumenten, conclusie|verschijnsel, voorbeelden, samenvatting',
  'Welke functie heeft de zin "Ik wil daarmee niet zeggen dat delen slecht is"?|een mogelijk misverstand voorkomen|een nieuw argument geven|een conclusie trekken|een voorbeeld geven',
  'Welk woord past het best bij de houding van de spreker?|kritisch maar genuanceerd|enthousiast|onverschillig|vijandig']},
 {titel:'Interview met een onderzoeker',soort:'interview',tekst:'Interviewer: U zegt dat jongeren niet minder lezen dan vroeger. Dat zal veel mensen verbazen. Onderzoeker: Ze lezen anders. Ze lezen minder boeken, maar ze lezen de hele dag korte teksten: berichten, posts, ondertitels. Interviewer: Is dat erg? Onderzoeker: Voor diep lezen wel. Het vermogen om je lang op een complexe tekst te concentreren, moet je trainen. Wie dat niet doet, verliest het, net als een spier.',vragen:[
  'Wat is het verrassende standpunt van de onderzoeker?|Jongeren lezen niet minder, maar anders.|Jongeren lezen veel meer boeken.|Jongeren lezen helemaal niet meer.|Lezen is niet belangrijk.',
  'Waarom is het anders lezen een probleem volgens de onderzoeker?|Diep lezen moet je trainen, anders verlies je het.|Korte teksten zijn vaak niet waar.|Ondertitels zijn te snel.|Jongeren worden er moe van.',
  'Welk stijlmiddel gebruikt de onderzoeker aan het eind?|een vergelijking (net als een spier)|een overdrijving|een retorische vraag|ironie',
  'Wat doet de interviewer met "Dat zal veel mensen verbazen"?|Hij geeft aan dat de bewering tegen een algemeen beeld ingaat.|Hij is het oneens met de onderzoeker.|Hij vat het interview samen.|Hij stelt een nieuwe vraag.']}
]);
LUISTER(11,'Luisteren naar een betoog op 3F-niveau',[
 {titel:'Opiniestuk op de radio: de vierdaagse werkweek',soort:'betoog',tekst:'Steeds meer bedrijven experimenteren met een vierdaagse werkweek, met behoud van salaris. De eerste resultaten zijn opvallend: werknemers zijn minder vaak ziek en de productiviteit daalt niet. Critici werpen tegen dat dit alleen werkt in kantoorbanen. Een ziekenhuis of een school kan niet zomaar een dag dichtgaan. Dat is waar, maar het is geen argument tegen het idee zelf, alleen tegen een eenvormige invoering. Juist in de zorg en het onderwijs, waar het ziekteverzuim hoog is, verdient het een serieuze proef met roosters die passen bij het werk.',vragen:[
  'Wat is het standpunt van de spreker?|De vierdaagse werkweek verdient serieuze proeven, ook in zorg en onderwijs.|De vierdaagse werkweek moet overal meteen worden ingevoerd.§De spreker wijst een eenvormige invoering juist af.|De vierdaagse werkweek werkt alleen op kantoor.|Het ziekteverzuim in de zorg is te hoog.',
  'Hoe gaat de spreker om met het tegenargument?|Hij geeft het deels toe, maar beperkt de reikwijdte ervan.|Hij negeert het.|Hij noemt het onzin zonder uitleg.|Hij neemt het over en verandert zijn standpunt.',
  'Wat bedoelt de spreker met "eenvormige invoering"?|overal op precies dezelfde manier invoeren|stap voor stap invoeren|alleen bij kleine bedrijven invoeren|zonder salaris invoeren',
  'Welk soort argument zijn de "eerste resultaten"?|een argument op basis van gegevens|een argument op basis van autoriteit|een argument op basis van gevoel|een argument op basis van een vergelijking']},
 {titel:'Boekbespreking op de radio',soort:'recensie',tekst:'De nieuwe roman van deze schrijfster begint veelbelovend: een moeder die na twintig jaar terugkeert naar het dorp waar haar dochter verdween. De eerste honderd bladzijden zijn beklemmend, met korte zinnen die als ademstoten lezen. Daarna verliest het boek helaas vaart. Er komen te veel zijlijnen bij en de ontknoping is voorspelbaar. Toch blijft het boek hangen, vooral door de rauwe, eerlijke stem van de moeder. Drie sterren uit vijf.',vragen:[
  'Wat is het eindoordeel van de recensent?|gemengd: sterk begin en sterke stem, zwak middendeel en voorspelbaar einde|zeer positief|zeer negatief|neutraal, zonder oordeel',
  'Wat bedoelt de recensent met "korte zinnen die als ademstoten lezen"?|De stijl roept spanning en benauwdheid op.|De zinnen zijn slordig.|Het boek is moeilijk te lezen.|De personages hebben astma.',
  'Welk kritiekpunt noemt de recensent?|Er zijn te veel zijlijnen.|De stijl is te ingewikkeld.|De moeder is ongeloofwaardig.|Het boek is te kort.',
  'Welke functie heeft "Toch" in de bespreking?|Het leidt een positief punt in na kritiek.|Het geeft een oorzaak aan.|Het leidt een voorbeeld in.|Het herhaalt het vorige punt.']}
]);
LUISTER(12,'Luisteren naar een beschouwing op 4F-niveau',[
 {titel:'Essay op de radio: de waarde van verveling',soort:'beschouwing',tekst:'We leven in een tijd waarin verveling als een storing wordt beschouwd, iets wat onmiddellijk verholpen moet worden met een scherm. Filosofen als Kierkegaard en Heidegger dachten daar anders over: voor hen was verveling een toegangspoort tot reflectie, een moment waarop de vanzelfsprekendheid van het dagelijks leven wegvalt. Psychologisch onderzoek lijkt hen gelijk te geven: proefpersonen die zich eerst verveelden, waren daarna creatiever. Toch moeten we oppassen voor romantisering. Verveling bij iemand die geen keuze heeft, zoals in eentonig werk of eenzaamheid, is geen bron van inspiratie maar van lijden.',vragen:[
  'Wat is de functie van de verwijzing naar Kierkegaard en Heidegger?|Ze laten zien dat verveling ook positief kan worden opgevat.|Ze bewijzen dat schermen schadelijk zijn.|Ze leggen uit wat eenzaamheid is.|Ze vormen het tegenargument.',
  'Wat bedoelt de spreker met "romantisering"?|verveling mooier voorstellen dan ze voor iedereen is|verveling als een liefdesverhaal vertellen|verveling bestrijden|verveling wetenschappelijk onderzoeken',
  'Hoe is de beschouwing opgebouwd?|heersend beeld, ander perspectief, onderbouwing, nuancering|probleem, oorzaak, oplossing|stelling, drie argumenten, conclusie|chronologisch verhaal',
  'Welke conclusie past het best bij de spreker?|Verveling kan waardevol zijn, maar alleen als je er niet in vastzit.|Verveling moet altijd worden vermeden.|Iedereen zou zich meer moeten vervelen.|Schermen maken creatief.']},
 {titel:'Toespraak bij een diploma-uitreiking',soort:'toespraak',tekst:'Lieve geslaagden. Jullie hebben de afgelopen jaren vooral geleerd antwoorden te geven. Op een toets was er één goed antwoord en dat moest je vinden. Vanaf vandaag wordt dat anders. De belangrijkste vragen die jullie gaan tegenkomen, hebben geen antwoordmodel. Met wie wil je leven? Waar wil je je voor inzetten? Mijn wens voor jullie is daarom niet dat jullie altijd het goede antwoord vinden, maar dat jullie de moed hebben om goede vragen te blijven stellen.',vragen:[
  'Welk contrast staat centraal in de toespraak?|antwoorden geven op school tegenover vragen stellen in het leven|slagen tegenover zakken|docenten tegenover leerlingen|vroeger tegenover de toekomst van de school',
  'Waarom gebruikt de spreker de vragen "Met wie wil je leven?" en "Waar wil je je voor inzetten?"?|als voorbeelden van vragen zonder antwoordmodel|om de geslaagden te overhoren|als retorische vragen waarop het antwoord nee is|om een discussie te starten',
  'Wat is de kernwens van de spreker?|dat de geslaagden de moed hebben goede vragen te blijven stellen|dat ze altijd het goede antwoord vinden§Dat wijst de spreker juist af.|dat ze verder gaan studeren|dat ze de school niet vergeten',
  'Welk stijlmiddel draagt de opbouw van de laatste zin?|een tegenstelling (niet … maar …)|een opsomming|een vergelijking met "als"|een overdrijving']}
]);

// ---------------- Schematische teksten: tabellen, roosters, grafieken, formulieren ----------------
const SCHEMAUITLEG='Lees eerst de titel en de kopjes van de kolommen en rijen. Zoek dan gericht: in welke rij en welke kolom staat wat je zoekt? Bij een grafiek: kijk wat er op de assen staat en wat de eenheid is. Trek alleen een conclusie die je met de cijfers kunt bewijzen.';
const tabel=(kop,rijen,bijschrift)=>`<table><thead><tr>${kop.map(k=>`<th>${k}</th>`).join('')}</tr></thead><tbody>${rijen.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>${bijschrift?`<p class="bijschrift">${bijschrift}</p>`:''}`;
const staven=(titel,data,eenheid,max)=>`<p><b>${titel}</b></p>${data.map(([n,w])=>`<div class="staaf"><span>${n}</span><i style="width:${Math.round(w/max*60)}%"></i><b>${w}${eenheid}</b></div>`).join('')}`;
function SCHEMA(niv,naam,schemas){
  const pool=[]; schemas.forEach(s=>s.vragen.forEach(q=>pool.push({s,q:parseMC(q)})));
  return L({id:`L${niv}.schema`,niv,dom:'L',sub:'schema',naam,uitleg:SCHEMAUITLEG,ctx:true,
    gen:r=>{ const p=r.pick(pool); return {si:schemas.indexOf(p.s),q:p.q} },
    tekst:v=>`<h4>${esc(schemas[v.si].titel)}</h4>${schemas[v.si].html}`,
    vraag:v=>v.q.vraag,
    opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||'Zoek de goede rij en kolom nog eens op.',f[2]||'schema'])),
    goedUitleg:v=>v.q.uitleg,pool});
}
SCHEMA(2,'Een lijstje en een rooster lezen',[
 {titel:'Wie neemt wat mee naar het feest?',html:tabel(['Naam','Neemt mee'],[['Sara','chips'],['Tim','limonade'],['Ayoub','bekertjes'],['Lotte','slingers']]),vragen:[
  'Wat neemt Tim mee?|limonade|chips|bekertjes|slingers','Wie neemt de slingers mee?|Lotte|Sara|Tim|Ayoub','Wie neemt de bekertjes mee?|Ayoub|Tim§Tim neemt limonade mee.|Lotte|Sara','Hoeveel kinderen staan in het lijstje?|vier|drie|vijf|twee']},
 {titel:'Gym deze week',html:tabel(['Dag','Wat doen we?'],[['maandag','touwtje springen'],['woensdag','voetbal'],['vrijdag','klimmen']]),vragen:[
  'Wat doen ze op woensdag?|voetbal|klimmen|touwtje springen|zwemmen','Op welke dag gaan ze klimmen?|vrijdag|maandag|woensdag|dinsdag','Hoe vaak is er gym deze week?|drie keer|twee keer|vier keer|één keer','Is er gym op dinsdag?|nee|ja|alleen ’s middags|dat staat er niet§Kijk welke dagen er wel staan.']}
]);
SCHEMA(3,'Roosters en tabellen lezen',[
 {titel:'Rooster van groep 5 (dinsdag)',html:tabel(['Tijd','Vak'],[['8.30–9.30','rekenen'],['9.30–10.15','taal'],['10.15–10.30','pauze'],['10.30–11.30','gym'],['11.30–12.00','lezen']]),vragen:[
  'Wat doen ze om 9.30?|taal|rekenen§Rekenen stopt om 9.30.|pauze|gym','Hoe lang duurt de pauze?|een kwartier|een half uur|een uur|tien minuten','Welk vak duurt het langst?|rekenen en gym (allebei een uur)|taal|lezen|pauze','Wat is het laatste vak voor 12.00?|lezen|gym|taal|rekenen']},
 {titel:'Lievelingsdieren in groep 5',html:tabel(['Dier','Aantal kinderen'],[['hond','9'],['kat','7'],['paard','5'],['konijn','3']],'In groep 5 zitten 24 kinderen.'),vragen:[
  'Welk dier is het populairst?|hond|kat|paard|konijn','Hoeveel kinderen kozen een paard?|5|7|3|9','Hoeveel meer kinderen kozen een hond dan een kat?|2|7|16§Dat zijn ze samen.|9','Welk dier kozen de minste kinderen?|konijn|paard|kat|hond']}
]);
SCHEMA(4,'Dienstregelingen en tabellen',[
 {titel:'Buslijn 12: Station → Zwembad',html:tabel(['Halte','Rit 1','Rit 2','Rit 3'],[['Station','14.05','14.35','15.05'],['Markt','14.11','14.41','15.11'],['School','14.18','14.48','15.18'],['Zwembad','14.25','14.55','15.25']]),vragen:[
  'Hoe laat is rit 2 bij de halte School?|14.48|14.18§Dat is rit 1.|14.41|15.18','Hoe lang duurt de rit van Station naar Zwembad?|20 minuten|25 minuten|30 minuten|15 minuten','Je moet om 15.00 bij het zwembad zijn. Wat is de laatste bus die je op het station kunt nemen?|14.35|15.05§Dan ben je pas om 15.25 bij het zwembad.|14.05§Die is ook op tijd, maar is niet de laatste.|14.55§Dat is de aankomsttijd van rit 2, niet de vertrektijd.','Om de hoeveel minuten rijdt de bus?|30|15|20|60']},
 {titel:'Leesweek: gelezen bladzijden',html:tabel(['Naam','ma','di','wo','do'],[['Femke','12','15','10','20'],['Joris','8','8','8','8'],['Noah','0','25','5','30']]),vragen:[
  'Hoeveel bladzijden las Femke op woensdag?|10|15|12|20','Wie las elke dag evenveel?|Joris|Femke|Noah|niemand','Hoeveel bladzijden las Joris in totaal?|32|8|40|24','Op welke dag las Noah niets?|maandag|dinsdag|woensdag|donderdag']}
]);
SCHEMA(5,'Grafieken en tabellen vergelijken',[
 {titel:'Hoe komen leerlingen naar school?',html:staven('Leerlingen van groep 7 en 8 (totaal 60)',[['fiets',33],['lopend',15],['auto',9],['bus',3]],'',33),vragen:[
  'Hoeveel leerlingen komen lopend?|15|33|9|3','Hoeveel procent komt met de fiets?|55%|33%§33 is het aantal, niet het percentage.|50%|60%','Welke conclusie klopt?|Meer dan de helft komt met de fiets.|De meeste kinderen komen met de auto.|Niemand komt met de bus.|Evenveel kinderen lopen als fietsen.','Hoeveel leerlingen komen niet met de fiets?|27|33|15|60']},
 {titel:'Prijslijst zwembad De Golf',html:tabel(['Kaartje','Kind (4–12)','Volwassene'],[['los kaartje','€ 4,00','€ 6,00'],['10-badenkaart','€ 32,00','€ 50,00'],['gezinskaart (2 volw. + 2 kind.)','€ 17,50','']],'Kinderen onder 4 jaar zwemmen gratis.'),vragen:[
  'Wat kost een los kaartje voor een kind van 8?|€ 4,00|€ 6,00|€ 3,20|gratis','Hoeveel kost één bad met een 10-badenkaart voor een kind?|€ 3,20|€ 4,00|€ 32,00|€ 0,80','Een gezin met 2 ouders en 2 kinderen (7 en 10). Wat is het goedkoopst?|de gezinskaart|losse kaartjes§Losse kaartjes kosten € 20,00.|twee 10-badenkaarten|dat kun je niet uitrekenen','Wat betaal je voor een kind van 3?|niets|€ 4,00|€ 2,00|€ 17,50']}
]);
SCHEMA(6,'Informatie halen uit tabellen en grafieken',[
 {titel:'Schermtijd per dag (gemiddeld, in minuten)',html:tabel(['Leeftijd','Doordeweeks','Weekend'],[['8–9 jaar','95','150'],['10–11 jaar','130','200'],['12–13 jaar','190','260']],'Bron: onderzoek onder 2.000 kinderen, 2025.'),vragen:[
  'Hoeveel minuten schermtijd heeft een kind van 10 in het weekend?|200|130|150|260','In welke groep is het verschil tussen doordeweeks en weekend het grootst?|10–11 jaar|8–9 jaar|12–13 jaar|overal even groot','Welke conclusie kun je trekken?|Schermtijd neemt toe met de leeftijd.|Kinderen van 12 kijken te veel.§Dat is een mening; de tabel geeft geen oordeel.|In het weekend sporten kinderen minder.|Alle kinderen hebben een telefoon.','Hoeveel kinderen deden mee aan het onderzoek?|2.000|2025|190|dat staat er niet']},
 {titel:'Aanmeldformulier sportdag',html:tabel(['Veld','Ingevuld'],[['Naam','Fenna de Vries'],['Groep','8B'],['Onderdeel 1','hoogspringen'],['Onderdeel 2','(leeg)'],['Allergieën','pinda’s'],['Handtekening ouder','(leeg)']],'Inleveren vóór vrijdag bij meester Kees. Formulieren zonder handtekening worden niet verwerkt.'),vragen:[
  'Wat is er nog niet ingevuld?|onderdeel 2 en de handtekening van een ouder|alleen de naam|de allergieën|het groepsnummer','Wat gebeurt er als de handtekening ontbreekt?|Het formulier wordt niet verwerkt.|Fenna mag alleen hoogspringen.|Meester Kees tekent zelf.|Er gebeurt niets.','Waarom staat allergieën op het formulier?|zodat de school rekening kan houden met eten|om te kiezen welk onderdeel je doet|om je groep te weten|voor de uitslag','Bij wie lever je het formulier in?|bij meester Kees|bij de directeur|bij een ouder|online']}
]);
SCHEMA(7,'Schema’s, grafieken en infographics',[
 {titel:'Afval per inwoner (kg per jaar)',html:staven('Restafval per inwoner',[['2015',230],['2018',190],['2021',160],['2024',130]],' kg',230),vragen:[
  'Hoeveel kilo restafval had een inwoner in 2021?|160 kg|190 kg|130 kg|230 kg','Met hoeveel kilo daalde het restafval tussen 2015 en 2024?|100 kg|130 kg|230 kg|70 kg','Welke conclusie past bij de grafiek?|Het restafval per inwoner daalt steeds.|Mensen kopen minder spullen.§Dat kan een oorzaak zijn, maar de grafiek laat het niet zien.|Recyclen is verplicht.|Het afval daalt elk jaar met 40 kg.','Wat kun je níet uit de grafiek halen?|waarom het restafval daalt|het restafval in 2018|de trend over de jaren|het verschil tussen 2015 en 2024']},
 {titel:'Voedingswaarde per 100 gram',html:tabel(['Product','Energie (kcal)','Suiker (g)','Vezels (g)'],[['muesli','370','12','8'],['cornflakes','380','8','3'],['chocoladeontbijtvlokken','400','30','2'],['havermout','370','1','10']]),vragen:[
  'Welk product bevat de meeste suiker?|chocoladeontbijtvlokken|muesli|cornflakes|havermout','Welk product heeft de meeste vezels en de minste suiker?|havermout|muesli|cornflakes|chocoladeontbijtvlokken','Hoeveel suiker zit er in 50 gram muesli?|6 gram|12 gram|24 gram|3 gram','Welke uitspraak klopt?|Muesli en havermout leveren evenveel energie.|Cornflakes bevatten het minst suiker.|Havermout levert de meeste energie.|Alle producten bevatten evenveel vezels.']}
]);
SCHEMA(8,'Gegevens interpreteren en kritisch lezen',[
 {titel:'Enquête: ‘Wil jij een vierdaagse schoolweek?’',html:tabel(['Antwoord','Klas 1–2','Klas 3–4','Klas 5–6'],[['ja','82%','74%','51%'],['nee','10%','18%','41%'],['weet niet','8%','8%','8%']],'Afgenomen onder 300 leerlingen van één school; 100 per bouw. Respons: vrijwillig via Instagram.'),vragen:[
  'In welke groep is de steun voor een vierdaagse schoolweek het laagst?|klas 5–6|klas 1–2|klas 3–4|overal gelijk','Welke trend zie je?|Hoe hoger de klas, hoe kleiner de steun.|Hoe hoger de klas, hoe groter de steun.|De steun is overal gelijk.|Steeds meer leerlingen weten het niet.','Waarom is voorzichtigheid nodig bij deze uitkomst?|De respons was vrijwillig via Instagram, dus de groep is mogelijk niet representatief.|300 leerlingen is te veel.|De percentages tellen niet op tot 100.§Controleer: ze tellen wel op tot 100.|Er zijn drie groepen.','Hoeveel leerlingen uit klas 3–4 antwoordden ‘nee’?|18|74|10|54']},
 {titel:'Reistijd en kosten naar Parijs (vanaf Amsterdam)',html:tabel(['Vervoer','Reistijd deur tot deur','Prijs (enkele reis)','CO₂ (kg)'],[['trein','3 u 50 min','€ 45–120','5'],['vliegtuig','3 u 30 min','€ 60–200','110'],['bus','7 u 30 min','€ 25–40','20'],['auto (alleen)','5 u 30 min','€ 95 (brandstof + tol)','120']],'Reistijd vliegtuig inclusief reis naar het vliegveld en inchecken.'),vragen:[
  'Welk vervoermiddel stoot het minst CO₂ uit?|trein|bus|vliegtuig|auto','Waarom is het vliegtuig nauwelijks sneller dan de trein?|De reis naar het vliegveld en het inchecken tellen mee.|Het vliegtuig vliegt langzaam.|De trein rijdt 300 km/u.§Dat staat niet in de tabel.|De tabel klopt niet.','Je hebt weinig geld en veel tijd. Wat is de logische keuze?|bus|trein|vliegtuig|auto','Hoeveel keer zoveel CO₂ stoot het vliegtuig uit als de trein?|22 keer|11 keer|105 keer|2 keer']}
]);
SCHEMA(9,'Complexe tabellen en grafieken analyseren',[
 {titel:'Werkloosheid jongeren (15–24 jaar), in procenten',html:tabel(['Jaar','Nederland','België','Spanje','EU-gemiddelde'],[['2013','13,2','23,7','55,5','23,9'],['2018','7,2','15,8','34,3','15,2'],['2023','8,2','16,0','28,7','14,5']]),vragen:[
  'In welk land daalde de jeugdwerkloosheid tussen 2013 en 2023 het sterkst (in procentpunten)?|Spanje|Nederland|België|EU-gemiddelde','Welke uitspraak over Nederland klopt?|De werkloosheid lag steeds ver onder het EU-gemiddelde.|De werkloosheid daalde elk jaar.§Tussen 2018 en 2023 steeg ze juist iets.|De werkloosheid was in 2023 het laagst.|Nederland zat boven België.','Wat is het verschil tussen procent en procentpunt?|Procentpunt is het verschil tussen twee percentages; procent is een relatieve verandering.|Er is geen verschil.|Procentpunt is altijd groter.|Procent gebruik je alleen bij geld.','Welke conclusie kun je níet trekken uit de tabel?|De daling in Spanje komt door nieuw beleid.|Spanje had in alle jaren de hoogste jeugdwerkloosheid.|België zat in 2023 boven het EU-gemiddelde.|In 2013 was de werkloosheid overal het hoogst.']},
 {titel:'Stroomschema: een klacht indienen bij de gemeente',html:'<p>1. Klacht binnen 6 weken melden → 2. Gemeente stuurt binnen 1 week een ontvangstbevestiging → 3. Gesprek met een klachtenbehandelaar → 4. Schriftelijk besluit binnen 6 weken na ontvangst → 5. Niet tevreden? Binnen 1 jaar naar de Nationale ombudsman.</p>',vragen:[
  'Wanneer moet je een klacht uiterlijk melden?|binnen 6 weken|binnen 1 week|binnen 1 jaar§Dat is de termijn voor de ombudsman.|wanneer je wilt','Wat volgt direct na de ontvangstbevestiging?|een gesprek met een klachtenbehandelaar|het schriftelijk besluit|de Nationale ombudsman|niets','Hoe lang heeft de gemeente voor het besluit?|6 weken na ontvangst van de klacht|1 week|1 jaar|onbeperkt','Wat is de laatste stap als je niet tevreden bent?|naar de Nationale ombudsman gaan|een nieuwe klacht bij de gemeente indienen|naar de rechter§Dat noemt het schema niet.|stoppen']}
]);
SCHEMA(10,'Statistiek en bronnen kritisch lezen',[
 {titel:'Grafiek bij een krantenartikel: ‘Explosieve groei e-bikes’',html:staven('Verkochte e-bikes (× 1.000), y-as begint bij 400',[['2021',420],['2022',435],['2023',450],['2024',465]],'',465)+'<p class="bijschrift">Kop van het artikel: “Explosieve groei e-bikes”. De balken zijn getekend vanaf 400.</p>',vragen:[
  'Hoeveel procent groeide de verkoop ongeveer tussen 2021 en 2024?|ruim 10%|ruim 100%§Dat lijkt zo doordat de as niet bij nul begint.|ruim 50%|ruim 1%','Waarom is de kop misleidend?|De groei is bescheiden; de grafiek overdrijft door de as niet bij nul te laten beginnen.|De cijfers zijn verzonnen.|E-bikes worden juist minder verkocht.|Er staan te weinig jaren in.','Welke grafiektruc zie je hier?|een afgekapte y-as|een 3D-effect|een ontbrekende legenda|een logaritmische schaal','Wat moet je als kritische lezer altijd controleren bij een grafiek?|waar de assen beginnen en welke eenheid er staat|alleen de kop|alleen de kleur|of de grafiek mooi is']},
 {titel:'Onderzoek: ontbijten en cijfers',html:tabel(['Groep','Gemiddeld cijfer','Aantal leerlingen'],[['ontbijt elke dag','7,1','640'],['ontbijt soms','6,7','280'],['ontbijt nooit','6,4','80']],'Correlatieonderzoek op 12 scholen. Leerlingen die elke dag ontbijten, slapen ook vaker meer dan 8 uur.'),vragen:[
  'Welke conclusie is te sterk?|Ontbijten zorgt voor hogere cijfers.|Leerlingen die elke dag ontbijten, hebben gemiddeld hogere cijfers.§Dat klopt met de tabel.|De meeste leerlingen ontbijten elke dag.§Dat klopt: 640 van de 1000 leerlingen.|Er is een samenhang tussen ontbijten en cijfers.§Dat klopt: een samenhang laat de tabel wel zien.','Welke andere verklaring maakt het bijschrift mogelijk?|Meer slaap kan het verschil (mede) verklaren.|Ontbijt maakt je slaperig.|Scholen geven ontbijt.|Cijfers bepalen of je ontbijt.','Waarom is de groep ‘ontbijt nooit’ een zwak punt?|Het zijn maar 80 leerlingen, dus de uitkomst is minder betrouwbaar.|Die leerlingen hebben geen cijfers.|Het zijn er te veel.|Die groep is niet gemeten.','Wat is een correlatieonderzoek?|onderzoek naar samenhang, niet naar oorzaak en gevolg|een experiment met een controlegroep|een interview|een literatuuronderzoek']}
]);
SCHEMA(11,'Data in betogen en rapporten beoordelen',[
 {titel:'Uit een beleidsrapport: fietsongevallen per 100 miljoen km',html:tabel(['Leeftijd','2014','2024'],[['12–17','9','8'],['18–64','6','6'],['65–74','14','19'],['75+','32','45']],'Het aantal gefietste kilometers door 65-plussers verdubbelde in dezelfde periode, vooral door de e-bike.'),vragen:[
  'Waarom geeft het rapport cijfers per 100 miljoen km en niet het totaal aantal ongevallen?|Zo corrigeer je voor het feit dat groepen verschillend veel fietsen.|Omdat het totaal geheim is.|Omdat dat grotere getallen oplevert.|Omdat ouderen minder fietsen.','Welke conclusie kun je trekken?|Ook per gefietste kilometer is het risico voor 75-plussers gestegen.|Het aantal ongevallen bij ouderen steeg alleen doordat ze meer fietsen.§Nee: ook per km steeg het risico.|Jongeren fietsen het onveiligst.|E-bikes zijn veilig.','Welke uitspraak zou een kritische lezer vragen om extra onderbouwing?|De stijging komt door de e-bike.|75-plussers hebben het hoogste risico per km.|Het risico voor 18–64 jaar bleef gelijk.|De tabel gaat over twee jaren.','Wat is een geschikte titel voor een alinea over deze tabel?|Ouderen fietsen meer én riskanter|Jongeren steeds veiliger op de fiets|De fiets is gevaarlijk|E-bikes moeten verboden worden']},
 {titel:'Bronnenlijst bij een werkstuk',html:tabel(['Bron','Soort','Jaar','Auteur/uitgever'],[['A','wetenschappelijk artikel (peer reviewed)','2022','Universiteit Utrecht'],['B','blog van een producent van zonnepanelen','2024','SunPower NL'],['C','rapport','2023','Planbureau voor de Leefomgeving'],['D','forumbericht','2019','anoniem']]),vragen:[
  'Welke bron is het minst betrouwbaar?|D|A|C|B§Die heeft een belang, maar is niet anoniem.','Waarom moet je bron B kritisch lezen?|De maker heeft er een commercieel belang bij.|Hij is te nieuw.|Hij is te kort.|Blogs zijn altijd fout.','Wat betekent ‘peer reviewed’?|Andere deskundigen hebben het artikel beoordeeld voor publicatie.|Het artikel is door leerlingen geschreven.|Het artikel is gratis.|Het artikel is vertaald.','Welke twee bronnen zijn het geschiktst voor een profielwerkstuk?|A en C|B en D|A en D|B en C']}
]);
SCHEMA(12,'Tabellen en grafieken in wetenschappelijke teksten',[
 {titel:'Resultaten van een experiment: leesbegrip na lezen op papier of scherm',html:tabel(['Conditie','n','Gem. score (0–20)','Standaardafwijking'],[['papier','118','14,2','2,9'],['scherm','121','13,1','3,4']],'Gerandomiseerd experiment; verschil significant (p < 0,05). Effectgrootte d = 0,35. Teksten van ca. 1.500 woorden.'),vragen:[
  'Wat betekent ‘gerandomiseerd’ hier?|De deelnemers zijn door het lot verdeeld over papier en scherm.|De teksten waren willekeurig.|De scores zijn afgerond.|Iedereen deed beide condities.','Hoe moet je een effectgrootte van 0,35 interpreteren?|als een klein tot middelgroot effect|als een enorm effect|als geen effect|als bewijs dat schermen schadelijk zijn','Welke generalisatie gaat te ver?|Lezen op een scherm is altijd slechter voor het begrip.|Bij teksten van zo’n 1.500 woorden scoorden papierlezers gemiddeld hoger.|Het verschil is statistisch significant.|De groepen waren ongeveer even groot.','Wat zegt de grotere standaardafwijking bij ‘scherm’?|De scores liepen bij schermlezers verder uiteen.|Schermlezers scoorden hoger.|Er deden meer schermlezers mee.§Dat zegt n, niet de standaardafwijking.|De meting was onbetrouwbaar.']},
 {titel:'Grafiekbeschrijving in een artikel',html:'<p>“Figuur 2 toont de gemiddelde temperatuur in De Bilt (1900–2020). Tot 1980 schommelt de lijn rond 9,3 °C; daarna stijgt zij vrijwel onafgebroken tot 11,1 °C in 2020. De trendlijn over 1980–2020 heeft een helling van 0,4 °C per decennium.”</p>',vragen:[
  'Hoeveel graden steeg de temperatuur ongeveer tussen 1980 en 2020?|ongeveer 1,8 °C|ongeveer 0,4 °C§Dat is de stijging per tien jaar.|ongeveer 11 °C|ongeveer 9 °C','Wat betekent ‘een helling van 0,4 °C per decennium’?|De temperatuur stijgt gemiddeld 0,4 graad per tien jaar.|Elk jaar wordt het 0,4 graad warmer.|De grafiek loopt onder een hoek van 0,4 graden.|De meting is 0,4 graad onnauwkeurig.','Wat is de functie van het woord ‘schommelt’?|Het geeft aan dat er tot 1980 geen duidelijke trend is.|Het wijst op een meetfout.|Het geeft een sterke stijging aan.|Het is een beeldspraak zonder betekenis.','Welke vervolgvraag is wetenschappelijk het meest relevant?|Wat verklaart de omslag rond 1980?|Waarom is De Bilt gekozen als woonplaats?|Is 11,1 °C een prettige temperatuur?|Wie heeft de grafiek getekend?']}
]);

// ---------------- Spreken en gesprekken (domein Grammatica, schrijven en spreken) ----------------
const MONDUITLEG={
  spreek:'Een spreekbeurt heeft een begin (waar gaat het over?), een middenstuk en een slot (kort samenvatten en vragen beantwoorden). Gebruik een spiekbriefje met steekwoorden, kijk naar je publiek en praat rustig en duidelijk.',
  laag:'Bij een gesprek luister je naar elkaar en wacht je op je beurt. Kijk de ander aan, vraag door als je iets niet snapt en reageer op wat de ander zegt.',
  midden:'Een goede presentatie heeft een inleiding (onderwerp en opbouw), een kern en een slot (samenvatting of conclusie). In een gesprek of discussie reageer je op de ander: geef gelijk waar het kan, en noem dan je eigen argument.',
  hoog:'In een debat of formeel gesprek gebruik je het juiste register, onderbouw je je standpunt, vat je de ander correct samen voordat je reageert en houd je rekening met doel en publiek.'
};
const MOND=(id,niv,naam,regels)=>P(Z_(id,niv,'mondeling',naam,id==='Z4.spreekbeurt'?MONDUITLEG.spreek:niv<=4?MONDUITLEG.laag:niv<=8?MONDUITLEG.midden:MONDUITLEG.hoog,{tag:'mondeling'}),regels);
MOND('Z2.gesprek',2,'Samen praten: luisteren en je beurt',[
 'Jouw vriend vertelt over zijn weekend. Wat doe je?|Je luistert en vraagt: wat was het leukste?|Je begint meteen over jouw weekend.§Dan luister je niet naar hem.|Je kijkt de andere kant op.|Je loopt weg.',
 'In de kring wil je iets zeggen, maar Sara praat nog. Wat doe je?|Je wacht tot Sara klaar is en steekt je vinger op.|Je praat er dwars doorheen.|Je roept heel hard.|Je zegt niets meer.',
 'Je snapt niet wat de juf bedoelt. Wat zeg je?|Juf, wilt u het nog een keer uitleggen?|Ik snap er niks van, stom!§Dat is onbeleefd.|Niets, je wacht af.|Wat?',
 'Hoe laat je zien dat je luistert?|Je kijkt de ander aan en knikt.|Je speelt met je pen.|Je praat met je buurman.|Je kijkt naar buiten.',
 'Je vriendin is verdrietig omdat haar hamster dood is. Wat zeg je?|Wat naar voor je. Wil je erover praten?|Koop toch een nieuwe.§Dat helpt haar niet echt.|Mijn hamster leeft nog.|Doe niet zo raar.',
 'Je vertelt iets aan de groep. Hoe praat je?|Rustig en duidelijk, zodat iedereen het hoort.|Heel zacht, naar de grond kijkend.|Heel snel, dan ben je klaar.|Met je hand voor je mond.',
 'Je wilt meespelen met kinderen op het plein. Wat vraag je?|Mag ik ook meedoen?|Ik doe mee!§Vragen is vriendelijker.|Jullie spelen stom.|Niets, je gaat er gewoon tussen staan.',
 'Je bent het niet eens met je klasgenoot. Wat zeg je?|Ik denk er anders over, want …|Jij hebt het fout, sukkel.|Ik zeg niks.|Jij bent stom.'
]);
MOND('Z4.spreekbeurt',4,'Een spreekbeurt of boekbespreking houden',[
 'Hoe begin je een spreekbeurt goed?|Je vertelt waar je spreekbeurt over gaat.|Je begint meteen met het moeilijkste stuk.|Je zegt: ik heb geen zin.|Je leest het hele blad voor.',
 'Wat doe je aan het eind van je spreekbeurt?|Je vat kort samen en vraagt of er vragen zijn.|Je loopt meteen naar je plek.|Je begint aan een nieuw onderwerp.|Je zegt: dat was het, saai hè.',
 'Hoe gebruik je een spiekbriefje?|Je zet er steekwoorden op.|Je schrijft de hele tekst erop en leest voor.§Dan kijk je niet naar je publiek.|Je gebruikt het niet.|Je zet er tekeningen op.',
 'Waarom laat je een plaatje of voorwerp zien?|Dan begrijpt en onthoudt het publiek het beter.|Dan hoef je minder te praten.|Omdat het moet.|Dan kijkt niemand naar jou.',
 'Iemand stelt een vraag die je niet weet. Wat zeg je?|Dat weet ik niet, ik zoek het voor je op.|Ik verzin snel iets.§Dan geef je misschien foute informatie.|Dat is een domme vraag.|Ik zeg niets.',
 'Je vertelt over een boek. Wat vertel je níet?|het hele einde, zodat niemand het meer hoeft te lezen|de titel en de schrijver|waar het over gaat|wat je ervan vond en waarom',
 'Waar kijk je tijdens je spreekbeurt?|naar het publiek|naar de grond|alleen naar de juf|naar je spiekbriefje',
 'Je bent zenuwachtig. Wat helpt?|Van tevoren een paar keer oefenen.|Heel snel praten.|Niet oefenen, dan ben je minder gespannen.|Je spreekbeurt afzeggen.'
]);
MOND('Z6.presenteren',6,'Presenteren en reageren in een gesprek',[
 'Wat hoort in de inleiding van een presentatie?|het onderwerp en hoe je presentatie is opgebouwd|alle details|je conclusie en verder niets|een lijst met bronnen',
 'Hoeveel tekst zet je op een dia?|een paar steekwoorden of een afbeelding|de hele tekst die je uitspreekt|niets, alleen een kleur|zoveel mogelijk, zodat niemand iets mist',
 'In een groepsgesprek zegt Daan iets wat je al eerder zei. Wat doe je?|Je zegt: ik ben het met Daan eens, en vult iets nieuws aan.|Je zegt: dat zei ik al!§Dat werkt niet mee aan het gesprek.|Je herhaalt het nog een keer.|Je zegt niets meer.',
 'Hoe reageer je op een tegenargument?|Je geeft aan wat je ervan vindt en waarom.|Je doet alsof je het niet hoorde.|Je wordt boos.|Je herhaalt je eigen punt harder.',
 'Je vraagt een volwassene die je niet kent om informatie. Hoe begin je?|Goedemiddag, mag ik u iets vragen?|Hé, ik wil iets weten.§Dat is te informeel.|Yo!|Jij, kom eens.',
 'Waarom vat je in een gesprek af en toe samen wat de ander zei?|Om te controleren of je het goed begrepen hebt.|Om tijd te rekken.|Om de ander te onderbreken.|Om te laten zien dat jij het beter weet.',
 'Wat is een goede open vraag in een interview?|Hoe bent u op het idee gekomen?|Vindt u het leuk?§Daarop kun je met ja of nee antwoorden.|Bent u blij?|Was het moeilijk?',
 'Wat doe je met je stem bij een belangrijk punt?|Je spreekt het rustig en met nadruk uit.|Je fluistert.|Je praat juist sneller.|Je zegt het niet.'
]);
MOND('Z8.discussie',8,'Discussiëren en overleggen',[
 'Wat is het verschil tussen een discussie en een debat?|Bij een debat zijn de standpunten en spreektijd vastgelegd; een discussie is vrijer.|Er is geen verschil.|In een discussie mag je niet reageren.|Een debat is altijd schriftelijk.',
 'Wat doet een goede gespreksleider?|Hij verdeelt de beurten en vat tussendoor samen.|Hij geeft zijn eigen mening zo vaak mogelijk.|Hij laat de luidste spreker het meest aan het woord.|Hij beslist wie gelijk heeft.',
 'Hoe reageer je beleefd als iemand je onderbreekt?|Mag ik even mijn zin afmaken?|Hou je mond, ik ben aan het praten.|Je praat harder door.|Je stopt en zegt niets meer.',
 'Je wilt een tegenargument geven. Welke formulering is het sterkst?|Ik begrijp je punt, maar uit het onderzoek blijkt juist dat …|Dat is onzin.|Iedereen weet dat dat niet klopt.§Dit is een bewering zonder onderbouwing.|Jij snapt het gewoon niet.',
 'Wat is een compromis?|een oplossing waarbij beide partijen iets toegeven|een standpunt dat je nooit opgeeft|een stemming|een samenvatting',
 'Wat is het doel van een overleg in een projectgroep?|samen afspraken maken over wie wat wanneer doet|zo lang mogelijk praten|bepalen wie de beste is|alleen gezellig kletsen',
 'Je moet notulen of een verslag van een overleg maken. Wat schrijf je zeker op?|de besluiten en de actiepunten met namen en data|alles wat iedereen letterlijk zei|alleen wat jij zei|de grapjes',
 'Hoe houd je rekening met je publiek bij een presentatie voor groep 5?|eenvoudige woorden, voorbeelden uit hun leven en korte zinnen|zoveel mogelijk vaktaal|een lange tekst voorlezen|precies hetzelfde als voor je eigen klas'
]);
MOND('Z10.debat',10,'Debatteren en betogend spreken',[
 'Wat doe je in de openingsspeech van een debat?|Je presenteert je standpunt en je belangrijkste argumenten.|Je weerlegt alle argumenten van de tegenpartij.§Dat komt later in het debat.|Je vertelt een grap en gaat zitten.|Je stelt vragen aan de jury.',
 'Wat is een interruptie in een debat?|een korte vraag of opmerking aan de spreker tijdens zijn betoog|een pauze|het slot van het debat|een stemming',
 'Wat is een ‘stroman’ in een debat?|Je weerlegt een verzwakte of vertekende versie van het standpunt van de ander.|Je noemt een deskundige.|Je geeft een persoonlijk voorbeeld.|Je herhaalt je argument.',
 'Hoe overtuig je met ethos?|Door te laten zien dat je deskundig en betrouwbaar bent.|Door in te spelen op gevoelens.§Dat is pathos.|Door logische argumenten.§Dat is logos.|Door harder te praten.',
 'Welke afsluiting is het sterkst in een betoog?|een korte samenvatting van je argumenten en een krachtige slotzin|een nieuw argument|een verontschuldiging|“Nou, dat was het wel zo’n beetje.”',
 'De tegenpartij noemt een sterk argument. Wat is een goede strategie?|Het argument erkennen en laten zien waarom jouw argumenten zwaarder wegen.|Het argument negeren.|Zeggen dat het niet klopt zonder uitleg.|Over iets anders beginnen.',
 'Waarom gebruik je in een betogende presentatie een retorische vraag?|Om het publiek te laten nadenken en betrekken.|Omdat je het antwoord niet weet.|Om tijd te winnen.|Om de jury te testen.',
 'Wat zegt de jury vaak over ‘non-verbale communicatie’?|Houding, oogcontact en gebaren ondersteunen je boodschap.|Je mag niet bewegen.|Alleen je stem telt.|Kijk vooral naar je papier.'
]);
MOND('Z12.mondeling',12,'Formeel spreken op 4F-niveau',[
 'Je presenteert je profielwerkstuk voor een commissie. Welk register past?|formeel en vakkundig, met uitleg van begrippen|informeel, zoals tegen vrienden|zo moeilijk mogelijk, zonder uitleg|spreektaal met veel stopwoorden',
 'Een commissielid stelt een kritische vraag over je methode. Wat is de beste reactie?|De beperking erkennen en uitleggen hoe die de conclusie beïnvloedt.|Zeggen dat de methode perfect was.|De vraag omdraaien naar het commissielid.|Antwoorden over een ander onderdeel.',
 'Wat is ‘parafraseren’ in een gesprek?|De woorden van de ander in eigen woorden samenvatten om begrip te checken.|Letterlijk herhalen wat iemand zei.|Een citaat voorlezen.|Een tegenargument geven.',
 'Wat is het verschil tussen een betoog en een beschouwing als je spreekt?|Een betoog wil overtuigen van één standpunt; een beschouwing belicht een kwestie van meerdere kanten.|Er is geen verschil.|Een beschouwing is altijd korter.|Een betoog bevat geen argumenten.',
 'Je leidt een sollicitatiegesprek voor de leerlingenraad. Welke vraag levert de meeste informatie op?|Kun je een situatie beschrijven waarin je een conflict hebt opgelost?|Ben je goed in samenwerken?§Een gesloten vraag lokt een sociaal wenselijk ja uit.|Vind je de leerlingenraad belangrijk?|Heb je zin in deze functie?',
 'Welke uitspraak is een voorbeeld van ‘hedging’ (voorzichtig formuleren) in wetenschappelijk spreken?|De resultaten wijzen erop dat …|Het is bewezen dat …|Iedereen weet dat …|Het is overduidelijk dat …',
 'Je merkt dat je publiek de draad kwijt is. Wat doe je?|Even samenvatten en een concreet voorbeeld geven.|Sneller doorpraten om binnen de tijd te blijven.|Het publiek de schuld geven.|Meer vaktaal gebruiken.',
 'In een formele vergadering wil je een voorstel doen. Welke formulering past?|Voorzitter, ik stel voor om …|Ik vind dat we gewoon … moeten doen.|Zullen we dan maar …?|Luister eens allemaal!'
]);
