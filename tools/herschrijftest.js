// Taal op Niveau © 2026 Op Niveau. Herschrijftest (keuring 23-12 r4 en PR 153): vrij herschreven zinnen bij de saboteur-vragen,
// op de echte items uit de app. Goede herschrijvingen tellen goed; een andere betekenis of een zin zonder lidwoord telt fout.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
const items=new Map();
for(const ld of ctx.LDS){ if(!/^Z\d+\./.test(ld.id)) continue; for(let s=1;s<=1500;s++){ let it; try{ it=ctx.maakItem(ld.id,{seed:s*31,vorm:'sab'}) }catch(e){continue} if(it&&it.sab&&it.sab.vrij){ const k=it.sab.stappen[it.sab.fout]; if(!items.has(k)) items.set(k,it.sab) } } }
const goedGerekend=(sb,x)=>ctx.tekstGelijk(x,[sb.juist].concat(sb.alt||[]),{hoofd:false})||!!ctx.vrijHerschreven(x,sb);
let fout=0, n=0;
// Z11.formuleren en Z12.redactie zijn sinds de controle van 2-1-2027 alleen meerkeuze: hun zinnen komen niet meer als typvraag
const alleenMc=new Set(['Z11.formuleren','Z12.redactie'].flatMap(id=>((ctx.LDS.find(l=>l.id===id)||{}).pool||[]).map(q=>(q.zinnen||[])[q.fout]).filter(Boolean)));
let mc=0;
const zaak=(fz,goed,foutLijst)=>{ const sb=items.get(fz); if(!sb&&alleenMc.has(fz)){ mc++; return } if(!sb){ fout++; console.log('✗ item niet gevonden:',fz); return }
  for(const x of goed){ n++; if(!goedGerekend(sb,x)){ fout++; console.log('✗ moet goed |',x) } }
  for(const x of foutLijst){ n++; if(goedGerekend(sb,x)){ fout++; console.log('✗ moet fout |',x) } } };
zaak('Meestal gaan we altijd met de auto.',['We gaan meestal met de auto.','Meestal gaan we met de auto.'],
  ['Meestal gaan we niet met de auto.','Meestal gaan we met de.','Meestal gaan we met de auto banaan.','Meestal gaan we met de fiets.','Meestal gaan we met auto.','Meestal gaan we altijd met de auto.']);
zaak('Omdat het nieuw is, daarom wil iedereen erop klimmen.',['Het is nieuw, daarom wil iedereen erop klimmen.','Iedereen wil erop klimmen, omdat het nieuw is.','Iedereen wil erop klimmen, want het is nieuw.'],
  ['Het is nieuw, want iedereen wil erop klimmen.','Daarom is het nieuw, iedereen wil erop klimmen.','Omdat iedereen erop wil klimmen, is het nieuw.','Omdat het nieuw is, wil daarom iedereen erop klimmen.','Omdat het nieuw is, wil niemand erop klimmen.','Want het is nieuw, iedereen wil erop klimmen.']);
zaak('Haar opa die heeft hem voor haar gekocht.',['Opa heeft hem voor haar gekocht.','Hem heeft haar opa voor haar gekocht.'],
  ['Haar oma heeft hem voor haar gekocht.','Haar opa heeft hem niet voor haar gekocht.','Haar opa heeft hem voor hem gekocht.','Haar opa heeft hem voor gekocht.','Haar opa heeft haar voor hem gekocht.','Opa die heeft hem voor haar gekocht.','Haar opa die heeft hem gekocht.']);
zaak('Ik reed met hun mee naar Groningen.',['Naar Groningen reed ik met hen mee.','Ik reed met ze mee naar Groningen.'],
  ['Ik reed niet met hen mee naar Groningen.','Ik reed met hen mee naar Utrecht.','Met hun reed ik mee naar Groningen.']);
zaak('Iedereen die wil zwemmen die betaalt vier euro.',['Wie wil zwemmen, betaalt vier euro.'],['Iedereen die wil zwemmen betaalt vijf euro.','Niemand die wil zwemmen betaalt vier euro.']);
zaak('Desondanks heeft de gemeente daarom besloten extra fietsenstallingen te bouwen.',['Daarom heeft de gemeente besloten om extra fietsenstallingen te bouwen.'],
  ['Desondanks heeft de gemeente besloten extra fietsenstallingen te bouwen.','Daarom heeft de gemeente besloten tienduizend fietsenstallingen te bouwen.']);
zaak('Hierdoor ontstaat een sfeer die zowel beklemmend alsook poëtisch is.',['Hierdoor ontstaat een sfeer die beklemmend en poëtisch is.'],
  ['Hierdoor ontstaat een sfeer die zowel vrolijk als poëtisch is.','Hierdoor ontstaat een sfeer die zowel beklemmend en poëtisch is.']);
zaak('Online lessen waren volgens hen minder effectief als lessen in de klas.',[],['Lessen in de klas waren volgens hen minder effectief dan online lessen.']);
zaak('De voorzitter opende de vergadering en werd daarna de begroting besproken.',['De voorzitter opende de vergadering en daarna werd de begroting besproken.'],['De begroting opende de vergadering en daarna werd de voorzitter besproken.']);
zaak('Beide argumenten zijn daarom even sterk.',['Beide argumenten verdienen serieuze aandacht.'],['Beide aandacht verdienen serieuze argumenten.']);
zaak('Hierdoor ontstaat een sfeer die zowel beklemmend alsook poëtisch is.',['Hierdoor ontstaat een sfeer die zowel poëtisch als beklemmend is.'],[]);
zaak('Online lessen waren volgens hen minder effectief als lessen in de klas.',['Online lessen waren minder effectief dan lessen in de klas, volgens hen.'],[]);
// zelfgemaakte zinnen (keuring PR 155): inversie, opsomming en "dan" zonder vergelijking blijven goed
const kunst=(juist,goed,foutLijst)=>{ const sb={juist,stappen:['Xx yy zz qq.'],fout:0,fw:'xx'}; for(const x of goed){ n++; if(!ctx.vrijHerschreven(x,sb)){ fout++; console.log('✗ moet goed |',x) } } for(const x of foutLijst){ n++; if(ctx.vrijHerschreven(x,sb)){ fout++; console.log('✗ moet fout |',x) } } };
kunst('Gisteren speelden kinderen buiten.',['Kinderen speelden gisteren buiten.'],[]);
kunst('Morgen vertrekken toeristen naar Spanje.',['Toeristen vertrekken morgen naar Spanje.'],[]);
kunst('Maarten en Jasmijn gingen samen naar school.',['Jasmijn en Maarten gingen samen naar school.'],[]);
kunst('Wij hebben een grote, mooie tuin.',['Wij hebben een mooie, grote tuin.'],[]);
kunst('Het was dan ook een lange dag voor iedereen.',['Voor iedereen was het dan ook een lange dag.','Het was voor iedereen dan ook een lange dag.'],[]);
kunst('Eerst lezen we en dan schrijven we een verhaal.',['We lezen eerst en we schrijven dan een verhaal.'],[]);
// herkeuring PR 155 r2: opsommingen en een bepaling bij een vergelijking blijven goed (H1, H2)
kunst('Zowel de leerlingen als de docenten waren tevreden.',['Zowel de docenten als de leerlingen waren tevreden.'],[]);
kunst('De bal ligt tussen de stoel en de tafel.',['De bal ligt tussen de tafel en de stoel.'],[]);
kunst('De kat en de hond spelen samen in de tuin.',['De hond en de kat spelen samen in de tuin.'],[]);
kunst('Mijn vader of mijn moeder haalt je op.',['Mijn moeder of mijn vader haalt je op.'],[]);
kunst('Het verschil tussen de jongens en de meisjes is klein.',['Het verschil tussen de meisjes en de jongens is klein.'],[]);
kunst('We gaan met de fiets of met de bus naar school.',['We gaan met de bus of met de fiets naar school.'],[]);
kunst('De appel is even zwaar als de peer.',['De peer is even zwaar als de appel.'],[]);
kunst('Er waren meer jongens dan meisjes in de klas.',['In de klas waren meer jongens dan meisjes.'],['Er waren meer meisjes dan jongens in de klas.']);
kunst('Ik vond de film spannender dan het boek, eerlijk gezegd.',['Eerlijk gezegd vond ik de film spannender dan het boek.'],['Ik vond het boek spannender dan de film, eerlijk gezegd.']);
kunst('Ik lees liever boeken dan strips in de vakantie.',['In de vakantie lees ik liever boeken dan strips.'],['Ik lees liever strips dan boeken in de vakantie.']);
// "als …, dan" is geen vergelijking (keuring PR 155 r3, J1)
kunst('Als het donker wordt, dan gaan we naar huis.',['Als het donker wordt, gaan we dan naar huis.'],[]);
kunst('Als de bakker komt, dan kopen we brood.',['We kopen dan brood als de bakker komt.'],[]);
kunst('Als de dokter belt, dan gaan we meteen.',['We gaan dan meteen als de dokter belt.'],[]);
kunst('Is het ijs dikker, dan mogen we schaatsen.',['We mogen dan schaatsen, is het ijs dikker.'],[]);
// rolwissels op de echte opdrachten (R13-R33)
kunst('De voorzitter opende de vergadering en daarna werd de begroting besproken.',[],['De begroting opende de vergadering en daarna werd de voorzitter besproken.','De voorzitter opende de begroting en daarna werd de vergadering besproken.']);
kunst('Docenten moeten zich ervan bewust zijn dat motivatie nauw samengaat met de autonomie die leerlingen ervaren.',[],['Leerlingen moeten zich ervan bewust zijn dat motivatie nauw samengaat met de autonomie die docenten ervaren.','Docenten moeten zich ervan bewust zijn dat autonomie nauw samengaat met de motivatie die leerlingen ervaren.']);
kunst('Of ontbijten zelf voor betere cijfers zorgt, blijkt hier niet uit.',[],['Of cijfers zelf voor betere ontbijten zorgt, blijkt hier niet uit.']);
kunst('Er worden dit jaar honderdduizend woningen gebouwd.',['Dit jaar worden er honderdduizend woningen gebouwd.'],['Er worden dit jaar honderdduizend gebouwd woningen.']);
kunst('Het leukste cadeau dat ik kreeg was een boek.',[],['Het leukste boek dat ik kreeg was een cadeau.']);
kunst('Mijn tante kocht een nieuwe jas.',[],['Mijn jas kocht een nieuwe tante.']);
kunst('Daan scoort het eerste doelpunt.',[],['Doelpunt scoort het eerste Daan.']);
kunst('Beide argumenten verdienen serieuze aandacht.',[],['Beide aandacht verdienen serieuze argumenten.']);
kunst('Online lessen waren volgens hen minder effectief dan lessen in de klas.',['Online lessen waren minder effectief dan lessen in de klas, volgens hen.'],['Lessen in de klas waren volgens hen minder effectief dan online lessen.']);
kunst('Mijn broer is groter dan mijn zus.',[],['Mijn zus is groter dan mijn broer.']);
zaak('De openingstijden van de bibliotheek is aangepast.',[],['De openingstijden van de bibliotheek zijn niet aangepast.','De openingstijden van de bibliotheek waren aangepast.','De openingstijden van bibliotheek zijn aangepast.']);
zaak('Echter worden de conclusies niet onderbouwd.',[],['De conclusies worden echter wel niet onderbouwd.','De conclusies worden echter onderbouwd.']);
zaak('Zij hebben daarom een plan gemaakt.',['Ze heeft daarom een plan gemaakt.'],['Zij heeft gemaakt.','Zij heeft daarom geen plan gemaakt.']);
zaak('Hen vinden dat ze te weinig inspraak hadden.',['Ze vinden dat ze te weinig inspraak hadden.'],['Hun vinden dat ze te weinig inspraak hadden.']);
zaak('Hierin pleiten zij voor strengere regels.',['Hierin pleit ze voor strengere regels.'],['Hierin pleit zij regels.','Hierin pleit zij niet voor strengere regels.']);
zaak('Zij is namelijk vroeger tekenlerares gewoon geweest.',['Ze was vroeger tekenlerares.','Vroeger was zij tekenlerares.'],['Zij was vroeger niet tekenlerares.','Vroeger was tekenlerares zij.']);
zaak('Het belangrijkste hoofdpunt is een lagere belasting op arbeid.',['Het belangrijkste punt is een lagere belasting op arbeid.'],['Belangrijkste punt is een lagere belasting op arbeid.']);
zaak('Ze kocht een nieuwe jas.',[],['Mijn tante kocht nieuwe jas.','Mijn oom kocht een nieuwe jas.']);
zaak('Hij scoort het eerste doelpunt.',[],['Daan scoort eerste doelpunt.']);
zaak('Het leukste cadeau wat ik kreeg was een boek.',[],['Het leukste cadeau dat ik kreeg was boek.','Leukste cadeau dat ik kreeg was een boek.']);
zaak('De kosten zijn best wel hoog, maar dat is op zich geen probleem.',[],['De kosten zijn hoog, maar passen binnen begroting.','De kosten zijn wel hoog, maar passen binnen de begroting.']);
zaak('Online lessen waren volgens hen minder effectief als lessen in de klas.',['Volgens hen waren online lessen minder effectief dan lessen in de klas.'],['Online lessen waren volgens hen minder effectief dan lessen in klas.','Online lessen waren volgens hen effectiever dan lessen in de klas.']);
console.log(fout?`✗ herschrijftest: ${fout} van ${n} fout`:`✓ herschrijftest: alle ${n} gevallen goed`);
process.exit(fout?1:0);
