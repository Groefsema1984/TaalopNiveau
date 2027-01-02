// Taal op Niveau © 2026 Op Niveau. Bewijszin: klik in de tekst op de zin waaruit het antwoord blijkt.
// Zelfde vorm als Begrijpend Lezen (vorm 'klik', doel 'zin'; daar veld bw = [alinea, zin]). Hier: tik-vraag met alineas.
// BEWIJS(niv, titel, [[vraag, stukje uit de goede zin, uitleg bij fout (mag leeg), (stukjes van zinnen die geen foute keuze mogen zijn)], …])
// Het stukje moet in precies één zin van die tekst staan (controleer.js en de opbouw hieronder bewaken dat).
const BEWIJSVRAGEN=[];
function bewijsVraag(q){
  let m=q.match(/^Klik op de zin waaruit blijkt (.*?)\.?$/); if(m) return 'Waaruit blijkt '+m[1]+'?';
  m=q.match(/^Klik op de zin die (uitlegt|zegt|verklaart|laat zien|onderbouwt|noemt) (.*?)\.?$/); if(m) return 'Welke zin '+(m[1]==='uitlegt'?'legt uit':m[1])+' '+m[2]+'?';
  return q.replace(/^Klik op de zin/,'Klik op de zin') }
const bewijsZin=q0=>{ const q=bewijsVraag(q0); return /^Klik/.test(q)?q:'Zoek het bewijs in de tekst. '+q };
function BEWIJS(niv,titel,vragen){ vragen.forEach(q=>BEWIJSVRAGEN.push({niv,titel,vraag:q[0],stuk:q[1],uitleg:q[2]||'',niet:q[3]||[]})) }
function bewijsZinnen(a){ return knipNa(String(a).replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' '),/[.!?…]["”’']?$/,/\s+(?=["“‘'(]?[A-Z0-9ÉÜ])/g).map(z=>z.trim()).filter(Boolean) }
function bewijsLeerdoelen(){
  for(let niv=1;niv<=12;niv++){
    const pool=[];
    BEWIJSVRAGEN.filter(b=>b.niv===niv).forEach(b=>{
      const t=TEKSTEN.find(x=>x.niv===niv&&x.titel===b.titel); if(!t) throw new Error('Bewijszin: tekst niet gevonden: '+niv+' '+b.titel);
      const woorden=[], alineas=[]; t.tekst.forEach(a=>{ const p=[]; bewijsZinnen(a).forEach(z=>{ p.push(woorden.length); woorden.push(z) }); alineas.push(p) });
      const goed=woorden.map((z,i)=>z.includes(b.stuk)?i:-1).filter(i=>i>=0);
      if(goed.length!==1) throw new Error('Bewijszin: stukje "'+b.stuk+'" staat in '+goed.length+' zinnen van '+b.titel);
      const niet=woorden.map((z,i)=>b.niet.some(n=>z.includes(n))?i:-1).filter(i=>i>=0);   // zwakker bewijs: geen foute keuze (controle 2-1-2027)
      if(niet.length!==b.niet.length) throw new Error('Bewijszin: niet-stukje niet precies één keer gevonden in '+b.titel);
      pool.push({titel:t.titel,vraag:b.vraag,woorden,alineas,goed,niet,uitleg:b.uitleg});
    });
    if(pool.length<3) continue;
    L({id:`L${niv}.bewijs`,niv,dom:'L',sub:'bewijs',naam:'Bewijs zoeken in de tekst',ctx:true,
      uitleg:'Lees eerst de vraag. Zoek dan de zin met het bewijs. Lees die zin nog eens. Staat het er echt? Klik dan op die zin.',
      gen:r=>Object.assign({},r.pick(pool)),
      // korte zinnen (leesnorm): "Zoek het bewijs in de tekst." + een directe vraag
      vraag:v=>bewijsZin(v.vraag),
      tekst:v=>{ const t=TEKSTEN.find(x=>x.niv===niv&&x.titel===v.titel); return tekstHtml(t,niv>=5) },
      // meerkeuze (voor toetsen): de goede zin en drie andere zinnen uit dezelfde tekst, het dichtst erbij
      opties:v=>{ const g=v.goed[0]; const ander=v.woorden.map((z,i)=>i).filter(i=>i!==g&&!(v.niet||[]).includes(i)&&v.woorden[i].length>=12).sort((a,b)=>Math.abs(a-g)-Math.abs(b-g)||a-b).slice(0,3);
        return [[esc(v.woorden[g]),true]].concat(ander.map(i=>[esc(v.woorden[i]),false,'Deze zin bewijst dat niet. Lees de vraag nog eens. Zoek het bewijs.','letterlijk'])) },
      tik:v=>({vraag:bewijsZin(v.vraag),titel:v.titel,woorden:v.woorden,alineas:v.alineas,goed:v.goed,tag:'letterlijk',
        uitleg:'Zoek het bewijs in de tekst. '+(v.uitleg||'De goede zin is nu groen: lees hem nog eens.')}),
      goedUitleg:v=>'Goed gezocht: in deze zin staat het bewijs.'});
  }
}

// ---------- niveau 2 (groep 4) ----------
BEWIJS(2,'Het nest',[['Klik op de zin waaruit blijkt hoeveel eitjes er zijn.','vier blauwe eitjes'],['Klik op de zin waaruit blijkt waarom de jonkies piepen.','want ze hebben honger']]);
BEWIJS(2,'Daan is ziek',[['Klik op de zin waaruit blijkt dat Daan zich verveelt.','Daan vindt het saai']]);
BEWIJS(2,'Hoe maak je limonade?',[['Klik op de zin die zegt wat je als eerste doet.','Pers eerst de citroen']]);
BEWIJS(2,'Het vogelhuisje',[['Klik op de zin waaruit blijkt welke kleur het huisje krijgt.','verft het huisje groen']]);
BEWIJS(2,'Een dag op de boerderij',[['Klik op de zin waaruit blijkt hoe de boer de koeien melkt.','met een machine']]);
BEWIJS(2,'De verloren knuffel',[['Klik op de zin waaruit blijkt dat Noor verdrietig is.','Ze begint te huilen'],['Klik op de zin waaruit blijkt wie de knuffel terugbrengt.','De buurvrouw staat']]);
BEWIJS(2,'Een taart voor papa',[['Klik op de zin waaruit blijkt hoelang de taart bakt.','Na een half uur']]);
BEWIJS(2,'De huisjesslak',[['Klik op de zin waaruit blijkt wat een bange slak doet.','Als hij bang is'],['Klik op de zin waaruit blijkt wanneer je veel slakken ziet.','Na een regenbui']]);
BEWIJS(2,'De egel slaapt',[['Klik op de zin waaruit blijkt waar de egel gaat slapen.','onder een berg bladeren']]);
BEWIJS(2,'De eekhoorn verstopt nootjes',[['Klik op de zin waaruit blijkt hoe een boom groeit.','vergeten nootje']]);
BEWIJS(2,'Vogels voeren',[['Klik op de zin waaruit blijkt welke vogel als eerste komt.','koolmees'],['Klik op de zin die zegt dat er weinig eten is.','weinig eten voor vogels']]);
BEWIJS(2,'De koe geeft melk',[['Klik op de zin waaruit blijkt wat de fabriek maakt.','kaas en yoghurt']]);
BEWIJS(2,'Eieren rapen',[['Klik op de zin waaruit blijkt hoeveel eieren Sara vindt.','negen eieren'],['Klik op de zin waaruit blijkt dat Sara alle nesten bekijkt.','in elk nest']]);
BEWIJS(2,'De trekker',[['Klik op de zin waaruit blijkt hoe groot de trekker is.','hoger dan Tim']]);

// ---------- niveau 3 (groep 5) ----------
BEWIJS(3,'De egel',[['Klik op de zin waaruit blijkt hoe een egel zich beschermt als hij schrikt.','rolt hij zich op'],['Klik op de zin die uitlegt waarom de egel een winterslaap houdt.','In de winter is er weinig eten']]);
BEWIJS(3,'De verloren knuffel',[['Klik op de zin waaruit blijkt hoe papa de knuffel terugvindt.','Hij belde de dierentuin'],['Klik op de zin waaruit blijkt dat Flap goed is verzorgd.','strikje']]);
BEWIJS(3,'Spelregels: Stoelendans',[['Klik op de zin waaruit blijkt wanneer je af bent.','Wie geen stoel heeft'],['Klik op de zin waaruit blijkt hoeveel stoelen je neerzet.','één stoel minder']]);
BEWIJS(3,'Waarom hebben zebra’s strepen?',[['Klik op de zin waaruit blijkt dat het eerste idee over de strepen niet klopte.','Maar leeuwen zien'],['Klik op de zin die zegt waarom minder steken belangrijk is.','ziektes overbrengen']]);
BEWIJS(3,'Een brief aan de burgemeester',[['Klik op de zin waaruit blijkt waarom spelen op straat gevaarlijk is.','veel auto’s'],['Klik op de zin waarin de kinderen hun vraag stellen.','wilt u een speeltuin']]);
BEWIJS(3,'Waar komt regen vandaan?',[['Klik op de zin waaruit blijkt wanneer het gaat regenen.','te zwaar'],['Klik op de zin waaruit blijkt waar een wolk van gemaakt is.','vormen een wolk']]);
BEWIJS(3,'De dijk',[['Klik op de zin die uitlegt waarom er gras op een dijk groeit.','zodat de dijk stevig blijft'],['Klik op de zin waaruit blijkt wat er kan gebeuren als een dijk kapotgaat.','onder water lopen']]);
BEWIJS(3,'Water uit de kraan',[['Klik op de zin waaruit blijkt waar het drinkwater vandaan komt.','uit de grond of uit een rivier'],['Klik op de zin waaruit blijkt hoe het water bij jouw huis komt.','lange buizen']]);
BEWIJS(3,'De eerste fiets',[['Klik op de zin waaruit blijkt hoe je op de eerste fiets vooruitkwam.','duwde jezelf vooruit'],['Klik op de zin waaruit blijkt dat er veel fietsen zijn in Nederland.','meer fietsen dan mensen']]);
BEWIJS(3,'Bellen zonder draad',[['Klik op de zin waaruit blijkt hoe groot de eerste mobiele telefoons waren.','baksteen'],['Klik op de zin waaruit blijkt waarom je vroeger thuis moest zijn om te bellen.','dan moest je thuis zijn']]);
BEWIJS(3,'De rits',[['Klik op de zin die uitlegt hoe je een rits dichtdoet.','haken de tandjes in elkaar'],['Klik op de zin waaruit blijkt dat een jas met knopen langzamer dichtgaat.','Dichtdoen duurde langer']]);

// ---------- niveau 4 (groep 6) ----------
BEWIJS(4,'Vulkanen',[['Klik op de zin die uitlegt waarom een vulkaan steeds hoger wordt.','een beetje hoger'],['Klik op de zin waaruit blijkt dat een slapende vulkaan toch gevaarlijk kan zijn.','dat kan nog wel gebeuren']]);
BEWIJS(4,'Het geheim van de zolder',[['Klik op de zin waaruit blijkt dat Mees bang is.','Zijn hart bonsde'],['Klik op de zin waaruit blijkt waarom Mees het nog niet vertelt.','niet weg zouden worden gejaagd']]);
BEWIJS(4,'Moet het schoolplein groener?',[['Klik op de zin waarin de schrijver zijn mening geeft.','Ik vind dat er meer groen'],['Sommige ouders zijn het niet eens met de schrijver. In welke zin geeft de schrijver daar antwoord op?','kleren kun je wassen','Wat de ouders zeggen, staat in de zin met: sommige ouders zeggen. Zoek de zin waarin de schrijver daarop reageert.']]);
BEWIJS(4,'De bibliotheekbus',[['Klik op de zin waaruit blijkt wat het kost als je te laat bent.','tien cent'],['Klik op de zin waaruit blijkt wat Joke het leukst vindt aan haar werk.','Het mooiste vind ik']]);
BEWIJS(4,'Moeten huisdieren in de klas?',[['Klik op de zin die zegt waarom een vis beter past.','minder last van drukte'],['Klik op de zin waaruit blijkt dat er in de vakantie niemand voor het dier zorgt.','niemand']]);
BEWIJS(4,'De maan',[['Klik op de zin die uitlegt waarom de voetstappen er nog staan.','geen wind'],['Klik op de zin waaruit blijkt dat de maan zelf geen licht maakt.','geeft zelf geen licht']]);
BEWIJS(4,'André Kuipers in de ruimte',[['Klik op de zin die uitlegt waarom de slaapzak vastzit.','Anders drijf je weg'],['Klik op de zin waaruit blijkt hoelang Kuipers de tweede keer in de ruimte was.','ruim een half jaar']]);
BEWIJS(4,'Planeten',[['Klik op de zin die uitlegt waarom je niet op Jupiter kunt staan.','vooral uit gas'],['Klik op de zin waaruit blijkt dat er op aarde water is.','vloeibaar water']]);
BEWIJS(4,'De Schijf van Vijf',[['Klik op de zin waaruit blijkt dat je snoep niet nodig hebt.','niet nodig om gezond'],['Klik op de zin waaruit blijkt wat er in het vijfde vak staat.','Het vijfde vak']]);
BEWIJS(4,'Verstopte suiker',[['Klik op de zin die uitlegt waarom je suiker niet meteen ziet.','andere naam'],['Klik op de zin waaruit blijkt dat ook hartig eten suiker kan bevatten.','ketchup']]);
BEWIJS(4,'Waarom ontbijten?',[['Klik op de zin waaruit blijkt dat ontbijten helpt bij het opletten in de klas.','beter concentreren'],['Klik op de zin met een tip voor als je haast hebt.','banaan']]);

// ---------- niveau 5 (groep 7) ----------
BEWIJS(5,'Waarom gapen we?',[['Klik op de zin waaruit blijkt dat het idee over te weinig zuurstof niet klopt.','extra zuurstof'],['Klik op de zin die uitlegt waarom je sneller gaapt bij iemand die je goed kent.','inleven']]);
BEWIJS(5,'De nieuwe',[['Klik op de zin waaruit blijkt dat Jesse eerst niet blij is met zijn nieuwe buurman.','Jesse zuchtte'],['Klik op de zin waaruit blijkt dat Karim goed kan rekenen.','ook de moeilijke'],['Klik op de zin waaruit blijkt dat Karim blij is met wat Jesse doet.','lachte Karim']]);
BEWIJS(5,'Elke dag fruit op school?',[['Klik op de zin waaruit blijkt dat kinderen meer fruit eten als het gratis is.','zo blijkt uit onderzoek'],['Klik op de zin waarin de schrijver zijn eigen mening geeft.','Toch denk ik']]);
BEWIJS(5,'De opmars van de wolf',[['Klik op de zin waaruit blijkt dat de wolf goed is voor de natuur in balans.','in evenwicht'],['Klik op de zin waaruit blijkt dat boeren nog niet tevreden zijn.','niet genoeg']]);
BEWIJS(5,'De watersnoodramp',[['Klik op de zin die uitlegt waarom het water extra hoog stond.','springtij'],['Klik op de zin waaruit blijkt wat er na de ramp werd besloten.','nooit meer mocht gebeuren']]);
BEWIJS(5,'De Deltawerken',[['Klik op de zin die uitlegt waarom de schuiven van de Oosterscheldekering meestal open staan.','blijft de natuur'],['Klik op de zin waaruit blijkt wanneer de Maeslantkering af was.','in 1997 klaar']]);
BEWIJS(5,'De Afsluitdijk',[['Klik op de zin waaruit blijkt waarom de zoutwatervissen verdwenen.','zoutwatervissen'],['Klik op de zin waaruit blijkt welke provincies de dijk verbindt.','van Noord-Holland naar Friesland']]);
BEWIJS(5,'Plasticsoep',[['Klik op de zin die uitlegt waarom plastic gevaarlijk is voor vissen en vogels.','geen voeding'],['Klik op de zin waaruit blijkt hoe plastic in zee komt.','spoelt mee met rivieren']]);
BEWIJS(5,'Statiegeld op blikjes',[['Klik op de zin waaruit blijkt dat statiegeld ook een nadeel heeft.','ruimte en werk'],['Klik op de zin waaruit blijkt dat er minder zwerfafval ligt.','ligt er sindsdien minder']]);
BEWIJS(5,'Afval scheiden',[['Klik op de zin die zegt wat er gebeurt met afval dat niet gescheiden is.','verbrandingsoven'],['Klik op de zin waaruit blijkt wat je van gft kunt maken.','compost']]);

// ---------- niveau 6 (groep 8) ----------
BEWIJS(6,'Lichtvervuiling',[['Klik op de zin die uitlegt waarom trekvogels de weg kwijtraken.','oriënteren op de sterren'],['Klik op de zin die zegt wat gemeenten kunnen doen.','alleen naar beneden schijnen'],['Klik op de zin die uitlegt waarom licht in de slaapkamer je slaap verstoort.','minder van dit hormoon']]);
BEWIJS(6,'De wedstrijd',[['Klik op de zin waaruit blijkt dat Isa zich helemaal concentreert.','alsof ze onder water zat'],['Klik op de zin waaruit blijkt dat de misser van vorige week Isa niet losliet.','twintig keer opnieuw'],['Klik op de zin waaruit blijkt hoe Isa de keeper misleidt.','Ze keek naar de linkerhoek']]);
BEWIJS(6,'Brief aan de gemeente',[['Klik op de zin waarin Yara laat zien dat ze de gemeente ook begrijpt.','Ik begrijp dat het zwembad oud is'],['Klik op de zin met Yara’s eigen oplossing.','geld inzamelen'],['Klik op de zin die uitlegt waarom het andere zwembad voor ouders een probleem is.','te ver']]);
BEWIJS(6,'Zo werkt een sluis',[['Klik op de zin waaruit blijkt wanneer de voorste deuren opengaan.','even hoog staat'],['Klik op de zin die zegt hoelang het schutten duurt.','tien tot twintig minuten']]);
BEWIJS(6,'Nepnieuws herkennen',[['Klik op de zin met het advies voor een twijfelachtig bericht.','Deel het bericht dan niet'],['Klik op de zin die zegt waarom mensen nepnieuws verzinnen.','boos of bang']]);
BEWIJS(6,'Reclame van influencers',[['Klik op de zin die uitlegt waarom je reclame van een influencer moeilijk herkent.','gewoon gesprek met een vriend'],['Klik op de zin waaruit blijkt dat influencers de regels niet altijd volgen.','Toch gebeurt dat niet altijd']]);
BEWIJS(6,'Schermen en slaap',[['Klik op de zin die uitlegt waarom je door een scherm later moe wordt.','nog dag is'],['Klik op de zin met het advies van slaapdeskundigen.','een uur voor het slapen']]);
BEWIJS(6,'Wilde bijen',[['Klik op de zin waaruit blijkt waar wilde bijen wonen.','holletje in de grond'],['Klik op de zin die uitlegt waarom het slecht gaat met wilde bijen.','minder plekken om te nestelen']]);
BEWIJS(6,'De wolf is terug',[['Klik op de zin waaruit blijkt wat schapenhouders willen.','betere bescherming'],['Klik op de zin waaruit blijkt wanneer de eerste wolf zich weer vestigde.','In 2018']]);
BEWIJS(6,'Zeehonden in de opvang',[['Klik op de zin die uitlegt waarom je een zeehond niet moet aanraken.','kan bijten'],['Klik op de zin waaruit blijkt wanneer een zeehond terug mag naar zee.','sterk genoeg']]);

// ---------- niveau 7 (klas 1-2) ----------
BEWIJS(7,'De slimste vogels',[['Klik op de zin waaruit blijkt dat de kraai oorzaak en gevolg begrijpt.','gooide steentjes'],['Klik op de zin die verklaart hoe een klein vogelbrein toch veel zenuwcellen kan hebben.','veel dichter op elkaar']]);
BEWIJS(7,'Moeten huiswerkopdrachten verdwijnen?',[['Klik op de zin waaruit blijkt dat huiswerk volgens voorstanders oneerlijk kan uitpakken.','vergroot zo de ongelijkheid'],['Klik op de zin waaruit blijkt dat huiswerk volgens onderzoek bij oudere leerlingen wel werkt.','kort, gericht huiswerk']]);
BEWIJS(7,'Het briefje',[['Klik op de zin waaruit blijkt dat Merel de hele dag aan het briefje denkt.','brandde het briefje'],['Klik op de zin waaruit blijkt dat Merel bang is voor een grap.','fiets hadden verstopt'],['Klik op de zin waaruit blijkt dat Merel zich zorgen voor niets heeft gemaakt.','lachen om zichzelf']]);
BEWIJS(7,'Wie bedacht het internet?',[['Klik op de zin die uitlegt waarom berichten in pakketjes werden opgeknipt.','eigen weg zochten'],['Klik op de zin waaruit blijkt dat Berners-Lee niets verdiende aan het web.','geen patent']]);
BEWIJS(7,'Waarom geeuwen we?',[['Klik op de zin met het bewijs dat past bij de afkoel-verklaring.','koud kompres'],['Klik op de zin waaruit blijkt dat geen enkele verklaring zeker is.','helemaal bewezen']]);
BEWIJS(7,'De fietsenstalling',[['Klik op de zin waaruit blijkt dat Daan zich schaamt.','werd rood'],['Klik op de zin waaruit blijkt hoe Jesse bewijst dat het zijn fiets is.','Er kwam geen geluid']]);
BEWIJS(7,'Mobiel uit de klas',[['Klik op de zin die uitlegt waarom een telefoon ook afleidt als je niet reageert.','Een melding leidt'],['Klik op de zin waaruit blijkt wanneer een leerling de telefoon toch mag gebruiken.','ziekte of een beperking']]);

// ---------- niveau 8 (klas 2-3) ----------
BEWIJS(8,'Fast fashion',[['Klik op de zin die laat zien dat goedkope kleding een milieuprobleem is.','2700 liter water'],['Klik op de zin met wat volgens de schrijver de belangrijkste oplossing is.','minder kopen']]);
BEWIJS(8,'Opa\'s moestuin',[['Klik op de zin waaruit blijkt dat de verteller eerst een hekel had aan de tuin.','Ik vond het vreselijk'],['Klik op de zin waaruit blijkt dat de verteller is veranderd.','met mijn jas aan bij de deur'],['Klik op de zin waaruit blijkt dat de verteller toch iets van opa heeft geleerd.','precies zoals opa me had geleerd']]);
BEWIJS(8,'Stemmen vanaf zestien?',[['Klik op de zin waarin de schrijver een tegenargument weerlegt.','houdt echter weinig stand'],['Klik op de zin waaruit blijkt dat jonge kiezers in Oostenrijk niet afhaken.','niet minder vaak stemmen']]);
BEWIJS(8,'Vrijwilligerswerk verplicht?',[['Klik op de zin waaruit blijkt dat de stage een blijvend effect kan hebben.','bleef doen'],['Klik op de zin waarin critici wijzen op een tegenstrijdigheid.','per definitie niet verplicht']]);
BEWIJS(8,'Hoe werkt een vaccin?',[['Klik op de zin die uitlegt waarom je van een vaccin niet ziek wordt.','je afweer leert het wel herkennen'],['Klik op de zin waaruit blijkt dat vaccineren ook anderen beschermt.','zelf geen vaccin kunnen krijgen']]);
BEWIJS(8,'De Elfstedentocht',[['Klik op de zin die zegt hoe dik het ijs moet zijn.','vijftien centimeter'],['Klik op de zin waaruit blijkt waarom een nieuwe tocht steeds onwaarschijnlijker wordt.','warmere klimaat']]);
BEWIJS(8,'Column: Later naar school',[['Klik op de zin waarin de schrijver een nadeel van zijn eigen voorstel toegeeft.','lastig voor sport'],['Klik op de zin met het standpunt van de schrijver.','pleit ik voor']]);

// ---------- niveau 9 (klas 3-4) ----------
BEWIJS(9,'Het geheugen is geen camera',[['Klik op de zin waaruit blijkt dat een woordkeuze in de vraag de herinnering verandert.','schatte de snelheid hoger in'],['Klik op de zin die laat zien dat een kneedbaar geheugen ook een voordeel heeft.','nieuwe informatie koppelen'],['Klik op de zin die een maatregel in de rechtspraak noemt.','open vragen te stellen']]);
BEWIJS(9,'Column: Even offline',[['Klik op de zin waaruit blijkt dat de schrijver zijn telefoon in het begin miste.','lege broekzak'],['Klik op de zin waaruit blijkt dat verveling iets goeds opleverde.','uit die verveling kwamen ideeën'],['Klik op de zin waaruit blijkt dat de schrijver een kleine blijvende verandering heeft doorgevoerd.','in een la']]);
BEWIJS(9,'Waarom slapen tieners uit?',[['Klik op de zin die zegt welk hormoon later wordt aangemaakt.','twee uur later aangemaakt'],['Klik op de zin met het resultaat van later beginnen in de Verenigde Staten.','haalden betere cijfers']]);
BEWIJS(9,'De zesde massa-extinctie?',[['Klik op de zin waarom sommige wetenschappers de term overdreven vinden.','driekwart van alle soorten'],['Klik op de zin die de oorzaak van het huidige uitsterven noemt.','maar de mens']]);
BEWIJS(9,'Het examen',[['Klik op de zin waaruit blijkt dat Ilias even niets meer weet.','sleutel kwijt was'],['Klik op de zin waaruit blijkt dat Ilias zijn kennis langzaam terugvindt.','als een deur die klemt']]);
BEWIJS(9,'Lichtvervuiling',[['Klik op de zin die uitlegt waarom licht slecht is voor trekvogels.','gebruiken de sterren'],['Klik op de zin met een oplossing speciaal voor vleermuizen.','rood licht']]);
BEWIJS(9,'Het sollicitatiegesprek',[['Klik op de zin waaruit blijkt dat Noor dichtklapt van de zenuwen.','er kwam niets uit'],['Klik op de zin waaruit blijkt dat Noor zich ontspant.','schouders zakken']]);
BEWIJS(9,'Vol stroomnet',[['Klik op de zin waaruit blijkt wat het gevolg is van een vol stroomnet voor bedrijven.','moeten nieuwe bedrijven'],['Klik op de zin die uitlegt waarom extra kabels geen snelle oplossing zijn.','kost jaren']]);

// ---------- niveau 10 (havo/vwo 4) ----------
BEWIJS(10,'De paradox van keuze',[['Klik op de zin met het belangrijkste bewijs voor de stelling van Schwartz.','tien keer zo vaak'],['Klik op de zin waaruit blijkt dat het bewijs voor het jameffect niet sterk is.','wisselende resultaten']]);
BEWIJS(10,'Betoog: Verbied reclame voor ongezond eten gericht op kinderen',[['Klik op de zin die het effect van zo\'n verbod in een ander land laat zien.','bijna een kwart dalen'],['Klik op de zin waarin de schrijver het vrije-markt-bezwaar weerlegt.','reclame voor tabak'],['Klik op de zin die onderbouwt waarom kinderen extra kwetsbaar zijn.','niet herkennen']]);
BEWIJS(10,'De gerepareerde viool',[['Klik op de zin waaruit blijkt dat een reparatie altijd sporen nalaat.','Hout vergeet niet'],['Klik op de zin waaruit blijkt waarom Elias de viool niet laat maken.','Elke kras was een herinnering']]);
BEWIJS(10,'Opinie: Laat de auto uit de binnenstad',[['Klik op de zin waarmee de schrijver de angst van ondernemers weerlegt.','nam het aantal bezoekers'],['Klik op de zin waarin de schrijver een toegeving doet.','uitzonderingen blijven']]);
BEWIJS(10,'De placebo die werkt',[['Klik op de zin die het oude idee over placebo\'s tegenspreekt.','wisten dat het placebo'],['Klik op de zin die de grenzen van het placebo-effect noemt.','geen tumor krimpen']]);
BEWIJS(10,'De mythe van de multitasker',[['Klik op de zin met een voorbeeld waarbij twee dingen tegelijk wel goed gaan.','podcast'],['Klik op de zin die een cijfer geeft voor de prijs van schakelen.','veertig procent']]);
BEWIJS(10,'Het Dunning-Krugereffect',[['Klik op de zin die verklaart waarom slechte presteerders zichzelf overschatten.','de kennis nodig die je mist'],['Klik op de zin waaruit blijkt dat het effect niet alleen voor anderen geldt.','het geldt voor iedereen']]);
BEWIJS(10,'Opinie: Geen vierdaagse schoolweek',[['Klik op de zin waaruit blijkt wie volgens de schrijver de rekening betaalt.','het al moeilijk hebben'],['Klik op de zin met de oplossing die de schrijver voorstelt.','aantrekkelijker maken']]);
BEWIJS(10,'"Hun hebben" en de taalnorm',[['Klik op de zin die verklaart waarom sprekers "hun" kiezen.','dat ze meervoud bedoelen'],['Klik op de zin met het advies voor formele teksten.','sollicitatiebrief']]);

// ---------- niveau 11 (havo 5 / vwo 5) ----------
BEWIJS(11,'Algoritmes als poortwachters',[['Klik op de zin die verklaart waarom algoritmes polariserende berichten bevoordelen.','woede of angst'],['Klik op de zin waarin de schrijver de filterbubbel nuanceert.','zoeken ook zelf actief'],['Klik op de zin die het wezenlijke verschil met een krant benoemt.','onzichtbaar']]);
BEWIJS(11,'Recensie: De stille stad',[['Klik op de zin met de sterkste lof van de recensent.','adembenemend mooi'],['Klik op de zin waarin de recensent het einde bekritiseert.','alsof de schrijver haast had']]);
BEWIJS(11,'Het Nederlands van morgen',[['Klik op de zin die laat zien dat de klacht over taalverval niet nieuw is.','achttiende eeuw'],['Klik op de zin die uitlegt waarom je de standaardnorm toch moet beheersen.','minder serieus te worden genomen']]);
BEWIJS(11,'Het nut van verveling',[['Klik op de zin met het experimentele bewijs dat verveling creatief kan maken.','creatiever'],['Klik op de zin die uitlegt wanneer verveling wel of niet nuttig is.','Het verschil zit in']]);
BEWIJS(11,'Fragment: De erfenis',[['Klik op de zin waaruit blijkt dat Joost zijn woede inhoudt.','knokkels wit'],['Klik op de zin waaruit blijkt dat de broers al ruzie hadden.','niet hadden aangekeken']]);
BEWIJS(11,'Moet de stad de auto uitbannen?',[['Klik op de zin waaruit blijkt dat de vrees van ondernemers (nog) niet uitkomt.','eerste cijfers'],['Klik op de zin met de voorwaarden die de schrijver stelt aan een autoluw centrum.','betaalbare deelauto’s']]);
BEWIJS(11,'Het ankereffect',[['Klik op de zin die het verschil in schattingen laat zien bij wie 65 draaide.','gemiddeld 45 procent'],['Klik op de zin met een voorbeeld uit de winkel.','doorgestreept']]);
BEWIJS(11,'Recensie: Laagwater',[['Klik op de zin die uitlegt wat er mis is met de dialogen.','uitleggen wat de lezer moet weten'],['Klik op de zin waaruit blijkt dat het landschap heel precies beschreven is.','zout bijna proeft']]);
BEWIJS(11,'Het burgerberaad',[['Klik op de zin waaruit blijkt hoe de deelnemers werden gekozen.','door loting'],['Klik op de zin met de conclusie over de rol van een burgerberaad.','als aanvulling op de politiek']]);

// ---------- niveau 12 (vwo 6) ----------
BEWIJS(12,'Het nut van nutteloos weten',[['Klik op de zin met het historische voorbeeld waarop Flexner zich beroept.','Maxwell en Hertz'],['Klik op de zin met een recent voorbeeld dat het betoog ondersteunt.','mRNA-onderzoek'],['Klik op de zin waarin de schrijver de denkfout van impactfinanciering benoemt.','wie alleen zoekt naar wat hij al verwacht']]);
BEWIJS(12,'De terugkeer',[['Klik op de zin waaruit blijkt dat Hanna haar voornemen loslaat.','Ze schreef niets op'],['Klik op de zin waaruit blijkt dat de moeder het cadeau wel heeft gebruikt.','dun gesleten']]);
BEWIJS(12,'Essay: Moeten we dieren rechten geven?',[['Klik op de zin met het argument dat rechten niet aan plichten gebonden zijn.','Baby\'s en mensen'],['Klik op de zin met de positie die de schrijver het verdedigbaarst vindt.','zelfstandige juridische status']]);
BEWIJS(12,'Beschouwing: De mythe van de neutrale technologie',[['Klik op de zin die de kern van het tegenargument tegen "neutrale technologie" geeft.','bevat keuzes'],['Klik op de zin met een autoriteit die de schrijver aanhaalt.','Langdon Winner']]);
BEWIJS(12,'Over de waarde van twijfel',[['Klik op de zin met een voorbeeld van twijfel als strategie.','tabaksindustrie'],['Klik op de zin waarin de schrijver uitlegt waarom twijfel nodig is voor de wetenschap.','kan worden weerlegd']]);
BEWIJS(12,'De tragedie van de meent',[['Klik op de zin met het bewijs dat gemeenschappen zelf goede afspraken kunnen maken.','eeuwenlang zelf goede afspraken'],['Klik op de zin die de oplossing van Hardin noemt.','door de overheid of door ze te verdelen']]);
BEWIJS(12,'Het recht om vergeten te worden',[['Klik op de zin waaruit blijkt dat het bericht niet verdwijnt.','blijft bestaan'],['Klik op de zin met het belang dat botst met het recht om vergeten te worden.','de vrijheid om informatie te vinden']]);
BEWIJS(12,'Beschouwing: Oorlogstaal',[['Klik op de zin die de schaduwkant van oorlogstaal concreet maakt.','niet hard genoeg vocht'],['Klik op de zin met de conclusie van de schrijver.','bewust mogen kiezen']]);

// Bewijsvragen bij de extra korte teksten van niveau 7-9 (l8c2, verbeterronde 5)
BEWIJS(7,'De eerste schooldag',[['Klik op de zin waaruit blijkt dat Sami zenuwachtig wordt.','wangen warm'],['Klik op de zin waaruit blijkt dat het meisje hetzelfde lokaal zoekt.','Zoek jij ook 2.14','',['hetzelfde rooster']]]);
BEWIJS(7,'Waarom is de zee zout?',[['Klik op de zin die uitlegt waarom het zout in zee achterblijft.','Het zout verdampt niet'],['Klik op de zin die uitlegt hoe het zout in het water komt.','lost er een heel klein beetje zout op']]);
BEWIJS(7,'De neus van een hond',[['Klik op de zin die zegt hoeveel reukcellen een hond heeft.','300 miljoen'],['Klik op de zin waaruit blijkt dat een hond geen arts is.','kan een arts niet vervangen']]);
BEWIJS(7,'Een schooluniform voor iedereen?',[['Klik op de zin met het standpunt van de schrijver.','zou moeten invoeren'],['Klik op de zin waarin de schrijver het tegenargument deels toegeeft.','Dat klopt']]);
BEWIJS(7,'De invaller',[['Klik op de zin waaruit blijkt dat Ruben graag wil spelen.','sprong zo snel op'],['Klik op de zin waaruit blijkt dat Ruben een vaste plek in het team krijgt.','Volgende week begin jij']]);
BEWIJS(8,'Waarom verliezen bomen hun bladeren?',[['Klik op de zin die uitlegt waarom de wortels in de winter moeilijk water opnemen.','koud of bevroren'],['Klik op de zin waaruit blijkt dat de gele kleuren er al waren.','die er al die tijd al waren']]);
BEWIJS(8,'De Afsluitdijk',[['Klik op de zin die zegt waarom de dijk steeds sterker moet worden.','stijgende zeespiegel'],['Klik op de zin waaruit blijkt wat er achter de dijk met het zoute water gebeurde.','zoetwatermeer']]);
BEWIJS(8,'Column: De groepsapp',[['Klik op de zin waaruit blijkt hoeveel tijd de schrijver aan berichten kwijt is.','twintig minuten'],['Klik op de zin met de verklaring die de schrijver geeft voor zijn gedrag.','bang zijn om ergens buiten te vallen']]);
BEWIJS(8,'Gamen: zonde van je tijd?',[['Klik op de zin met het standpunt van de schrijver.','als je het met mate doet'],['Klik op de zin die een nadeel van te veel gamen noemt.','slaapt te weinig']]);
BEWIJS(8,'De brief',[['Klik op de zin waaruit blijkt dat Yasmin bang is dat er iets naars in de brief staat.','niet wilde weten'],['Klik op de zin waaruit blijkt dat het kaartje veel voor Yasmin betekent.','las het tien keer']]);
BEWIJS(9,'Microplastics',[['Klik op de zin die noemt waar microplastics zijn gevonden.','menselijk bloed'],['Klik op de zin die uitlegt hoe microplastics in ons voedsel komen.','Vissen en schelpdieren']]);
BEWIJS(9,'Het placebo-effect',[['Klik op de zin die uitlegt waarom een nep-pil toch kan helpen.','let minder op de pijn'],['Klik op de zin waaruit blijkt wat een placebo niet kan.','geneest geen infectie']]);
BEWIJS(9,'Column: Het cijfer',[['Klik op de zin waaruit blijkt dat de schrijver de stof wel begreep.','snapte de stof echt'],['Klik op de zin waaruit blijkt dat de schrijver twijfelt aan zijn eigen voorstel.','Ik weet niet of']]);
BEWIJS(9,'De verhuizing van oma',[['Klik op de zin waaruit blijkt hoe lang oma in het huis woonde.','zestig jaar'],['Klik op de zin waaruit blijkt dat oma de theepot wil meenemen.','Die gaat mee']]);

bewijsLeerdoelen();
