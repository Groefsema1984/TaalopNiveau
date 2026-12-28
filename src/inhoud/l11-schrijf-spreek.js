// ===== Korte schrijf- en spreekopdrachten: eerst een voorbeeld, dan zelf doen, dan zelf nakijken met een checklist =====
// Waarom: schrijven en spreken staan in de nieuwe kerndoelen, en de app had vooral herkennen en kiezen (inspectiepunt 9).
// Een opdracht heeft: taak, voorbeeld (een goed uitgewerkt antwoord), checklist (waar let je op) en een meerkeuzevraag
// over de aanpak (die komt in toetsen, want een eigen tekst kan de app niet nakijken).
// Bij spreken neemt de app niets op (anoniem door ontwerp): het kind zegt het hardop en mag steekwoorden typen.
// Alleen voor oefenen (oefen:true): niet in de instaptoets of de niveautoets.
const NIEUW_OPDR_LDS = LDS.length;
// OPDR_TAKEN[id] = lijst opdrachten; l11b-opdrachten-extra.js vult die later aan
const OPDR_TAKEN={};
function OPDRACHT(def,taken){
  OPDR_TAKEN[def.id]=taken;
  return L(Object.assign({dom:'Z',oefen:true,opdrachtLd:true,kdExtra:['5A'],   // 5A: terugkijken op je eigen tekst (stap 4)
    gen:r=>{ const t=r.pick(OPDR_TAKEN[def.id]); return {t,q:parseMC(t.mc)} },
    vraag:v=>v.q.vraag,
    opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||'',def.tag||'formuleren'])),
    goedUitleg:v=>v.q.uitleg||''
  },def));
}
const _vormenOpdr=vormen;
vormen=function(ld){ const v=_vormenOpdr(ld); if(ld.opdrachtLd) v.push('opdracht','opdracht','opdracht'); return v };
const _maakItemOpdr=maakItem;
maakItem=function(id,opt={}){
  const ld=LD[id]; const oefenen=['oefen','nieuw','onderhoud'].includes(opt.bron||'oefen');
  if(ld&&ld.opdrachtLd&&!oefenen&&opt.vorm==='opdracht') opt=Object.assign({},opt,{vorm:'mc'});
  let it=_maakItemOpdr(id,opt);
  // eerste keer en bij gewoon oefenen: de echte opdracht; in toetsen alleen de meerkeuzevraag
  if(ld&&ld.opdrachtLd&&oefenen&&!opt.vorm&&it.vorm==='mc'&&opt.bron==='nieuw') it=_maakItemOpdr(id,Object.assign({},opt,{vorm:'opdracht'}));
  if(it.vorm==='opdracht'){ if(!oefenen) it=_maakItemOpdr(id,Object.assign({},opt,{vorm:'mc'})); else it.opdr=it.v.t }
  return it };
TREDE_LABEL.opdracht='Zelf schrijven of spreken';
const _itemHtmlOpdr=itemHtml;
itemHtml=function(it){
  if(it.vorm!=='opdracht') return _itemHtmlOpdr(it);
  const o=it.opdr, spreek=o.soort==='spreek', {kaart:delen,plan:planDelen}=opdrKaartPlan(o,it.ld);
  // duidelijke opdracht (Sander 28-12): bovenaan wat je maakt en welke onderdelen erin moeten; het voorbeeld mag je als hulp
  // gebruiken; het plan heeft een vakje per onderdeel, zodat het plan meteen de opbouw van je tekst is
  return `<div class="vraag">${o.taak}</div>
    <div class="kaart opdrkaart"><b>${spreek?'Dit vertel je:':'Dit moet in je tekst:'}</b><ol>${delen.map(d=>`<li>${esc(d)}</li>`).join('')}</ol></div>
    <details class="voorbeeld" open><summary>Bekijk eerst het voorbeeld. Je mag het gebruiken als hulp.</summary><div class="leestekst">${o.voorbeeld}</div></details>
    <div class="opdrstap"><b>Stap 1 · Plan.</b> Schrijf bij elk onderdeel een paar steekwoorden. Dan heb je de opbouw al. Mag ook leeg.
      ${planDelen.map((d,i)=>`<label class="planrij"><span>${i+1}. ${esc(d)}</span><input type="text" class="planveld"${i?'':' id="plan"'} maxlength="200" autocomplete="off" placeholder="Steekwoorden…"></label>`).join('')}</div>
    <label class="label"><b>Stap 2 · ${spreek?'Oefen':'Schrijf'}.</b> ${spreek?'Zeg het hardop: tegen iemand of tegen jezelf. Vertel de onderdelen in de volgorde van je plan. Typ hier je steekwoorden (mag ook leeg).':'Typ nu je eigen tekst'+(o.min?` (minstens ${o.min} woorden)`:'')+'. Schrijf de onderdelen in de volgorde van je plan.'}</label>
    <textarea id="eigen" rows="${spreek?3:6}" placeholder="${spreek?'Mijn steekwoorden…':'Mijn tekst…'}" autocapitalize="sentences" oninput="opdrTel()"></textarea>
    ${spreek?'':'<p class="klein zacht" id="opdrTel" aria-hidden="true">0 woorden</p>'}
    <p class="klein zacht">Je plan en je tekst blijven op dit scherm. We bewaren ze niet en sturen ze nergens heen.</p>
    <div id="opdrCheck" hidden><div id="opdrApp"></div><label class="label"><b>Stap 3 · Kijk na.</b> Kijk je eigen ${spreek?'verhaal':'tekst'} na. Vink aan wat je goed hebt gedaan.</label>${o.check.map((c,i)=>`<label class="checkrij"><input type="checkbox" data-i="${i}"> ${c}</label>`).join('')}</div>`;
};
// stap 1: zelf schrijven of hardop oefenen; stap 2: nakijken met de checklist
function opdrachtStap(){
  const it=Q.it, o=it.opdr; Q.ofase=(Q.ofase||0)+1;
  if(Q.ofase===1){
    const tekst=($('#eigen').value||'').trim(), n=tekst?tekst.split(/\s+/).length:0;
    if(o.soort!=='spreek'&&n<(o.min||10)){ Q.ofase=0; melding(`Schrijf eerst je tekst: minstens ${o.min||10} woorden (nu ${n}).`); return }
    $('#eigen').disabled=true; $$('.planveld').forEach(x=>x.disabled=true); $('#opdrCheck').hidden=false; $('#kCheck').textContent='Klaar met nakijken';
    if(o.soort!=='spreek') $('#opdrApp').innerHTML=opdrAppCheck(tekst,o); return;
  }
  const vink=$$('#opdrCheck input'); const aantal=vink.filter(x=>x.checked).length, alles=aantal===vink.length;
  // tweede ronde: wie nog niet alles heeft, verbetert eerst één punt en kijkt dan opnieuw na
  if(Q.ofase===2&&!alles){
    Q.eerste=aantal; vink.forEach(x=>{ x.disabled=x.checked });
    const mist=o.check.filter((c,i)=>!vink[i].checked);
    $('#eigen').disabled=false; $('#eigen').focus();
    $('#qfb').innerHTML=`<div class="fb hint"><b>Verbeter nu één punt.</b> Kies één van deze punten en pas je ${o.soort==='spreek'?'steekwoorden':'tekst'} aan. Vink het daarna aan.<ul>${mist.map(c=>`<li>${c}</li>`).join('')}</ul><button type="button" class="knop zacht klein" onclick="opdrachtAf()">Ik wil niets verbeteren</button></div>`;
    $('#kCheck').textContent='Klaar met verbeteren'; return;
  }
  opdrachtAf();
}
// Woorden tellen tijdens het schrijven
function opdrTel(){ const t=$('#eigen'), n=$('#opdrTel'); if(t&&n){ const k=zcWoorden(t.value).length; n.textContent=k+(k===1?' woord':' woorden') }
  // de check van de app volgt de tekst: verbeter je na de check, dan kijkt de app opnieuw (melding Sander 28-12: oude check bleef staan)
  const app=$('#opdrApp'); if(t&&app&&app.innerHTML&&Q&&Q.it&&Q.it.opdr&&Q.it.opdr.soort!=='spreek') app.innerHTML=opdrAppCheck((t.value||'').trim(),Q.it.opdr) }
// de onderdelen van een opdracht = de punten van de checklist, zonder opmaak en slotpunt
// punten over de vorm (hoofdletters, punten, spelling, nalezen) horen niet in het plan, wel in de checklist
const OPDR_VORM=/hoofdletter|leesteken|eindigt met een punt|dubbele punt|spelling|spelfout|komma|nalezen|lees .*\bna\b|hardop|overbodige|schrap/i;
// kaart en plan: groep 3-4 en spreken krijgen korte labels (PLAN_LABEL, l11f); anders de hele zin, vormpunten niet in het plan
function opdrKaartPlan(o,ldId){
  const delen=opdrDelen(o), kort=o.soort==='spreek'||/^Z[34]\./.test(String(ldId||''));
  if(kort&&delen.every(d=>typeof PLAN_LABEL!=='undefined'&&d in PLAN_LABEL)){
    const lab=delen.flatMap(d=>String(PLAN_LABEL[d]).split('|')).filter(Boolean), kaart=[...new Set(lab.map(l=>l.replace(/^~/,'')))];
    const plan=[...new Set(lab.filter(l=>l[0]!=='~'))];
    return {kaart,plan:plan.length?plan:kaart};
  }
  const plan=delen.filter(d=>!OPDR_VORM.test(d));
  return {kaart:delen,plan:plan.length?plan:delen};
}
function opdrDelen(o){ return (o.check||[]).map(c=>String(c).replace(/<[^>]+>/g,'').replace(/[.!?]$/,'')) }
// Gratis check door de app (gedeelde zelfcheck van Op Niveau): lengte, signaalwoorden en hoofdletters/punten.
// Telt nooit mee voor het niveau; de tekst wordt niet bewaard of verstuurd (alleen hier op het scherm gelezen).
const OPDR_KERN=[[/volgordewoorden|eerst, dan|eerst, daarna|tot slot/i,'eerst|daarna|dan|vervolgens|tot slot|ten slotte'],[/aanhef/i,'beste|lieve|geachte|hoi|hallo'],
  [/groet/i,'groet|groeten|groetjes|liefs'],[/want|omdat|reden/i,'want|omdat|doordat|daarom|dus'],[/maar|tegenargument|andere kant/i,'maar|echter|toch|hoewel'],[/conclusie|kortom|samenvat/i,'kortom|daarom|dus|concluderend|samenvattend'],[/met "u"/i,'u|uw']];
function opdrAppCheck(tekst,o){
  const kern=[]; OPDR_KERN.forEach(([re,k])=>{ const c=o.check.find(c=>re.test(c)); if(!c) return;
    // noemt de checklist zelf een woord ("bijvoorbeeld met \"daarom\""), dan noemt de app dat woord als eerste
    const lijst=k.split('|'), genoemd=(String(c).match(/"([^"]+)"/g)||[]).map(x=>x.slice(1,-1).toLowerCase()).filter(x=>lijst.includes(x));
    const k2=genoemd.concat(lijst.filter(x=>!genoemd.includes(x))).join('|'); if(!kern.includes(k2)) kern.push(k2) });
  const r=zcBeoordeel(tekst,{kern,min:o.min||0,max:o.max||0}); const zin=zcAdvies(r,{min:o.min,max:o.max},[]).filter(z=>!/^Sterk!/.test(z));
  const zinnen=knipNa(tekst,/[.!?]$/,/\s+/g).map(z=>z.trim()).filter(Boolean);
  const zonderHoofdletter=zinnen.filter(z=>/^[a-zà-ÿ]/.test(z)&&!/^'s /.test(z)).length, zonderPunt=/[.!?"”)]$/.test(String(tekst).trim())?0:1;
  if(zonderHoofdletter&&!o.gedicht) zin.push(zonderHoofdletter===1?'Eén zin begint niet met een hoofdletter.':`${zonderHoofdletter} zinnen beginnen niet met een hoofdletter.`);
  if(zonderPunt&&!o.gedicht) zin.push('Je laatste zin eindigt nog niet met een punt, vraagteken of uitroepteken.');
  const tekstje=zin.length?zin.slice(0,3).map(z=>`<li>${zcEsc(z.replace(/^Je noemde (.*) nog niet\.$/,'Je gebruikte nog geen woord als $1.').replace(/"([^"|]+)"/g,'"$1"'))}</li>`).join(''):'<li>De app ziet geen punten om te verbeteren. Kijk nu zelf na met de lijst.</li>';
  return `<div class="fb hint opdrapp"><b>Check van de app</b> <span class="klein zacht">(telt niet mee)</span><ul>${tekstje}</ul></div>`;
}
function opdrachtAf(){
  const it=Q.it, o=it.opdr; if(Q.klaar) return;
  const vink=$$('#opdrCheck input'); const aantal=vink.filter(x=>x.checked).length, alles=aantal===vink.length;
  const beter=Q.eerste!=null&&aantal>Q.eerste;
  Q.klaar=true; vink.forEach(x=>x.disabled=true); if($('#eigen')) $('#eigen').disabled=true;
  const res={goed:alles,zeker:null,gegeven:`checklist ${Q.eerste!=null?Q.eerste+'/'+vink.length+' → ':''}${aantal}/${vink.length}`,juist:'',mis:''};
  try{ itemEvent(it,res) }catch(e){}
  onthoudBegin(it); verwerk(it,res); SES.res.push(res.goed); SES.recent.push(it.ld);
  const mist=o.check.filter((c,i)=>!vink[i].checked);
  $('#qfb').innerHTML=`<div class="fb ${alles?'goed':'hint'}"><b>${alles?(beter?'Goed verbeterd! Je tekst voldoet nu aan de hele checklist.':'Goed gedaan! Je tekst voldoet aan de hele checklist.'):(beter?'Goed dat je een punt hebt verbeterd. Dit kun je de volgende keer nog oefenen:':'Dit kun je de volgende keer nog oefenen:')}</b>${mist.length?`<ul>${mist.map(c=>`<li>${c}</li>`).join('')}</ul>`:''}<p class="klein">Tip: lees het voorbeeld nog een keer en vergelijk het met jouw ${o.soort==='spreek'?'verhaal':'tekst'}.</p></div>`;
  $('#qfb').insertAdjacentHTML('beforeend',opdrTerugblikHtml(o,vink));
  $('#qknoppen').innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
}

// Stap 4 (kerndoel 5A): terugkijken. Eén ding dat goed ging en één ding voor de volgende keer.
// Blijft alleen op dit scherm: niets wordt bewaard of verstuurd.
function opdrTerugblikHtml(o,vink){
  const goed=o.check.filter((c,i)=>vink[i]&&vink[i].checked), mist=o.check.filter((c,i)=>!vink[i]||!vink[i].checked);
  const tips=(mist.length?mist:['een sterk begin','een duidelijk slot','precieze woorden']).slice(0,3);
  const kort=c=>String(c).replace(/<[^>]+>/g,'').replace(/[.!?]$/,'');
  return `<div class="kaart terugblik" id="terugblik"><b>Stap 4 · Kijk terug.</b>
   ${goed.length?`<p class="klein">Dit ging goed: <b>${kort(goed[0])}</b>${goed.length>1?` en nog ${goed.length-1} punt${goed.length>2?'en':''}`:''}.</p>`:''}
   <label class="label" for="tbVolgende">Volgende keer let ik op …</label>
   <input type="text" id="tbVolgende" maxlength="120" autocomplete="off" placeholder="Kies hieronder of typ zelf">
   <div class="tbkeuze">${tips.map(c=>`<button type="button" class="knop zacht klein" onclick="opdrTerugblik(this)">${esc(kort(c))}</button>`).join(' ')}</div>
   <p class="klein zacht">Dit blijft op dit scherm. We bewaren het niet en sturen het nergens heen.</p></div>`;
}
function opdrTerugblik(btn){ const i=$('#tbVolgende'); if(i){ i.value=btn.textContent; i.focus() } }

// ---------- schrijfopdrachten ----------
const OPS=(taak,voorbeeld,check,min,mc)=>({soort:'schrijf',taak,voorbeeld,check,min,mc});
const OPP=(taak,voorbeeld,check,mc)=>({soort:'spreek',taak,voorbeeld,check,min:0,mc});
OPDRACHT({id:'Z3.schrijfopdracht',niv:3,sub:'schrijven',naam:'Zelf schrijven: een kort verslag of bericht',
  uitleg:'Bedenk eerst wat je wilt vertellen. Schrijf dan in een paar zinnen: wie, wat, waar en wanneer. Begin elke zin met een hoofdletter en eindig met een punt.'},[
 OPS('Schrijf aan je oma wat je vorige week op school hebt gedaan. Vertel over één ding.',
  'Lieve oma,<br>Vorige week hebben we in de klas een vogelhuisje gemaakt. Ik heb het hout geschuurd. Mijn vriend Ali heeft de spijkers erin getikt. Nu zit het huisje aan een boom in de tuin van school. Er woont al een koolmees in!<br>Groetjes, Sam',
  ['Ik begin met een aanhef, zoals "Lieve oma,".','Ik vertel over één ding: wat, wie en waar.','Elke zin begint met een hoofdletter en eindigt met een punt.','Ik sluit af met een groet en mijn naam.'],20,
  'Waarmee begin je een bericht aan je oma?|met een aanhef, zoals "Lieve oma,"|met je naam§Je naam zet je aan het eind, onder de groet.|met "Doei!"§Doei zeg je aan het eind. Het is ook wat kort.|met een vraag over het weer bij jullie§Dat kan in het bericht, maar je begint met een aanhef.'),
 OPS('Schrijf hoe je een boterham met kaas maakt. Gebruik woorden als eerst, dan en daarna.',
  'Eerst pak je een boterham. Dan smeer je er een beetje boter op. Daarna leg je een plak kaas op de boterham. Tot slot doe je er nog een boterham bovenop. Klaar!',
  ['Ik zet de stappen in de goede volgorde.','Ik gebruik woorden als eerst, dan, daarna en tot slot.','Iemand anders kan het nadoen met mijn uitleg.','Elke zin begint met een hoofdletter en eindigt met een punt.'],20,
  'Welk woord gebruik je voor de laatste stap?|tot slot|eerst§Eerst gebruik je voor de eerste stap.|dan§Dan gebruik je voor een stap in het midden.|bovendien§Bovendien voegt iets toe. Het is niet de laatste stap.'),
 OPS('Schrijf over je lievelingsdier. Vertel hoe het eruitziet en waarom je het leuk vindt.',
  'Mijn lievelingsdier is de otter. Een otter heeft een bruine vacht en een lange staart. Hij kan heel goed zwemmen en vangt vissen. Ik vind de otter leuk, omdat hij altijd lijkt te spelen. Soms drijft hij op zijn rug in het water.',
  ['Ik noem mijn lievelingsdier in de eerste zin.','Ik vertel hoe het dier eruitziet.','Ik geef een reden met "omdat".','Elke zin begint met een hoofdletter en eindigt met een punt.'],25,
  'Hoe vertel je waarom je het dier leuk vindt?|met een zin met "omdat"|met een zin met "en"§Met "en" zet je dingen achter elkaar, maar je geeft geen reden.|met alleen de naam van het dier§Dan weet de lezer nog niet waarom.|met een vraag aan de lezer§Een vraag geeft geen reden.')
]);
OPDRACHT({id:'Z4.schrijfopdracht',niv:4,sub:'schrijven',naam:'Zelf schrijven: uitnodiging en uitleg',
  uitleg:'Denk aan je lezer: wat moet die weten? Zet de belangrijkste informatie bovenaan. Lees je tekst daarna nog één keer na.'},[
 OPS('Schrijf een uitnodiging voor je verjaardagsfeestje.',
  'Hoi Noor,<br>Ik word negen jaar en dat wil ik vieren! Kom je ook naar mijn feestje?<br>Wanneer: zaterdag 14 maart, van 14.00 tot 17.00 uur<br>Waar: Lindelaan 12 in Heiloo<br>We gaan naar de klimhal, dus trek makkelijke kleren aan.<br>Laat je het voor woensdag weten?<br>Groetjes, Daan',
  ['Ik schrijf wie ik uitnodig en waarvoor.','Ik schrijf wanneer het is: de datum en de tijd.','Ik schrijf waar het is.','Ik vraag of de ander laat weten of die komt.'],30,
  'Wat moet zeker in een uitnodiging staan?|wanneer en waar het feest is|hoe oud alle andere gasten zijn§Dat weet je zelf al; de gast moet weten wanneer en waar.|wat je cadeau wilt§Dat mag, maar het belangrijkste is wanneer en waar.|wie er níét komt§Dat hoeft de lezer niet te weten.'),
 OPS('Je klasgenoot was ziek. Schrijf een kort berichtje over wat jullie vandaag in de klas hebben gedaan.',
  'Hoi Lotte,<br>Beterschap! Vandaag hebben we bij rekenen breuken geoefend, blz. 34 en 35. Bij taal hebben we een gedicht over de herfst geschreven. Morgen moet je je leesboek meenemen, want dan is er een boekenkring. Tot snel!<br>Groetjes, Mila',
  ['Ik begin vriendelijk, bijvoorbeeld met "Beterschap!".','Ik noem per vak kort wat we gedaan hebben.','Ik schrijf wat de ander morgen moet meenemen of doen.','Ik lees mijn bericht na op hoofdletters en punten.'],30,
  'Je klasgenoot is ziek. Je stuurt een bericht. Wat is daarin het belangrijkste?|wat de ander moet weten voor morgen|hoe leuk jouw eigen dag op school was§Wat heeft je zieke klasgenoot gemist?|wie er naast je zat§Dat is niet belangrijk voor de lezer.|een grap over de juf§Dat mag, maar het belangrijkste is de informatie.'),
 OPS('Schrijf in een paar zinnen waarom je school een moestuin zou moeten hebben.',
  'Onze school moet een moestuin krijgen. Kinderen leren dan hoe groente groeit. Ook zijn we dan meer buiten, en dat is gezond. Bovendien kunnen we de groente opeten bij de kookles. Daarom vind ik dat er een moestuin moet komen.',
  ['Ik zeg in de eerste zin wat ik vind.','Ik geef minstens twee redenen.','Ik gebruik woorden als ook, bovendien of daarom.','Ik eindig met een zin die mijn mening herhaalt.'],30,
  'Hoe overtuig je de lezer het best?|door je mening met redenen te ondersteunen|door je mening heel vaak te herhalen§Herhalen is geen reden. Een lezer wil weten waarom.|door alleen te zeggen dat iedereen het wil§Dat is geen echte reden, en het is misschien niet waar.|door het niet te zeggen§Dan weet de lezer niet wat je vindt.')
]);
OPDRACHT({id:'Z5.schrijfopdracht',niv:5,sub:'schrijven',naam:'Zelf schrijven: e-mail, uitleg en mening',
  uitleg:'Schrijf voor een echte lezer. Begin met waar het om gaat. Zet elk nieuw punt in een nieuwe alinea. Controleer daarna je spelling.'},[
 OPS('Schrijf een e-mail aan de directeur met een idee voor het schoolplein.',
  'Beste meneer De Vries,<br><br>Ik ben Yara uit groep 7. Ik heb een idee voor het schoolplein: een bankje in de schaduw van de grote boom.<br><br>In de pauze willen veel kinderen even rustig zitten, maar er is nu geen plek voor. Met een bankje kunnen ze daar praten of lezen.<br><br>Zou u erover willen nadenken? Ik help graag mee om geld in te zamelen.<br><br>Met vriendelijke groet,<br>Yara',
  ['Ik gebruik een nette aanhef, zoals "Beste meneer De Vries,".','Ik zeg in het begin wie ik ben en wat mijn idee is.','Ik leg uit waarom het een goed idee is.','Ik sluit netjes af met "Met vriendelijke groet" en mijn naam.'],40,
  'Welke afsluiting past bij een e-mail aan de directeur?|Met vriendelijke groet,|Doei!§Dat is te los voor een e-mail aan de directeur.|Xoxo§Dat schrijf je aan een vriend, niet aan de directeur.|Groetjes en een dikke knuffel,§Dat past bij een berichtje aan een vriend.'),
 OPS('Leg in een korte tekst uit hoe een fietsband plakken werkt, voor iemand die het nog nooit heeft gedaan.',
  'Zo plak je een fietsband. Eerst haal je de binnenband uit de buitenband. Daarna pomp je hem op en houd je hem in een bak water. Waar luchtbelletjes komen, zit het gat. Maak die plek droog en schuur hem een beetje ruw. Doe er lijm op en wacht even. Dan druk je de pleister stevig op het gat. Tot slot stop je de band terug en pomp je hem op.',
  ['Ik noem in de eerste zin wat ik ga uitleggen.','Ik zet de stappen in de goede volgorde.','Ik gebruik volgordewoorden, zoals eerst, daarna en tot slot.','Iemand die het niet kan, snapt het met mijn tekst.'],40,
  'Waarom gebruik je in een uitleg woorden als eerst, daarna en tot slot?|zodat de lezer de volgorde van de stappen ziet|zodat de tekst langer wordt§Langer is niet het doel; de lezer moet de volgorde snappen.|omdat dat verplicht is in elke soort tekst§Niet in elke tekst. Bij een uitleg in stappen helpen ze wel.|zodat je geen punten hoeft te zetten§Je zet nog steeds punten aan het eind van elke zin.'),
 OPS('Moeten kinderen elke dag huiswerk krijgen? Schrijf je mening in een korte alinea.',
  'Ik vind dat kinderen niet elke dag huiswerk moeten krijgen. Na school hebben kinderen ook tijd nodig om te spelen en te sporten. Bovendien leer je in de klas al veel. Toch kan een beetje huiswerk soms helpen, bijvoorbeeld voor een toets. Daarom vind ik: af en toe huiswerk is goed, maar niet elke dag.',
  ['Ik geef in de eerste zin mijn mening.','Ik geef minstens twee argumenten.','Ik noem ook een tegenargument, met "toch" of "maar".','Ik eindig met een conclusie, bijvoorbeeld met "daarom".'],40,
  'Waarom noem je in je tekst ook een tegenargument?|zodat je laat zien dat je ook de andere kant ziet|zodat je mening verandert§Je mening blijft hetzelfde; je laat alleen zien dat je goed hebt nagedacht.|omdat een tekst anders te kort is§Het gaat niet om de lengte, maar om een eerlijke afweging.|zodat de lezer niet meer weet wat je zelf vindt§Je mening moet juist duidelijk blijven.')
]);
OPDRACHT({id:'Z6.schrijfopdracht',niv:6,sub:'schrijven',naam:'Zelf schrijven: samenvatten en een brief',
  uitleg:'Bepaal eerst je doel en je lezer. Maak een korte planning in steekwoorden. Schrijf daarna in alinea\'s. Lees je tekst na op spelling en volgorde.'},[
 OPS('Vat deze tekst samen in twee of drie zinnen:<br><i>Bijen zijn erg belangrijk voor de natuur. Ze vliegen van bloem naar bloem en nemen daarbij stuifmeel mee. Zo zorgen ze ervoor dat planten vruchten en zaden kunnen maken. Zonder bijen zouden er veel minder appels, peren en aardbeien zijn. Helaas gaat het slecht met de bijen. Er zijn minder bloemen en er worden veel bestrijdingsmiddelen gebruikt. Daarom zaaien steeds meer mensen bloemen in hun tuin.</i>',
  'Bijen zijn belangrijk, omdat ze stuifmeel van bloem naar bloem brengen. Daardoor kunnen planten vruchten maken. Het gaat slecht met de bijen door minder bloemen en door bestrijdingsmiddelen, daarom zaaien mensen meer bloemen.',
  ['Mijn samenvatting is veel korter dan de tekst.','Ik heb alleen de belangrijkste informatie opgeschreven.','Ik heb het in mijn eigen woorden gezegd.','Ik heb geen eigen mening toegevoegd.'],20,
  'Wat hoort níét in een samenvatting?|je eigen mening over het onderwerp|de hoofdgedachte van de tekst§Die hoort er juist in: het is het belangrijkste.|het onderwerp van de tekst§Het onderwerp hoort er juist in.|de belangrijkste oorzaak§Belangrijke informatie hoort er wel in.'),
 OPS('Schrijf een brief aan de gemeente over een gevaarlijk kruispunt bij jouw school.',
  'Geachte heer, mevrouw,<br><br>Ik ben leerling van groep 8 van basisschool De Regenboog. Ik schrijf u over het kruispunt van de Dorpsstraat en de Kerkweg.<br><br>Elke ochtend fietsen daar veel kinderen naar school. Auto\'s rijden er vaak te hard, en er is geen zebrapad. Vorige week werd een klasgenoot bijna aangereden.<br><br>Wilt u daar een zebrapad of een drempel aanleggen? Dan wordt het kruispunt veel veiliger.<br><br>Met vriendelijke groet,<br>Jesse van Dam',
  ['Ik gebruik een formele aanhef, zoals "Geachte heer, mevrouw,".','In de inleiding staat wie ik ben en waarover ik schrijf.','In het middenstuk leg ik het probleem uit met een voorbeeld.','In het slot vraag ik duidelijk wat de gemeente moet doen.'],50,
  'Waarom schrijf je in een formele brief "u" en niet "je"?|omdat je beleefd bent tegen iemand die je niet kent|omdat "je" fout gespeld is§"Je" is goed gespeld, maar in een formele brief is het te los.|omdat de brief dan korter en duidelijker wordt§Het gaat om beleefdheid, niet om de lengte.|omdat de gemeente een kind is§De gemeente is een organisatie met volwassenen.'),
 OPS('Schrijf een recensie van een boek dat je gelezen hebt.',
  'Het boek "Dummie de mummie" van Tosca Menten gaat over Goos, die een mummie in huis krijgt. Dummie is vierduizend jaar oud en moet wennen aan het moderne leven. Dat zorgt voor grappige momenten. Ik vond het boek spannend, omdat Dummie steeds gevaar loopt. Het is wel jammer dat het einde een beetje snel gaat. Ik geef het boek vier sterren en raad het aan aan kinderen van negen tot twaalf jaar.',
  ['Ik noem de titel en de schrijver.','Ik vertel kort waar het boek over gaat, zonder het einde te verklappen.','Ik geef mijn mening met redenen: wat was goed en wat minder?','Ik zeg voor wie het boek geschikt is.'],50,
  'Wat doe je níét in een recensie?|het hele einde verklappen|de titel noemen§De titel hoort er juist in.|je mening geven§Je mening is juist het belangrijkste deel van een recensie.|zeggen voor wie het boek is§Dat helpt de lezer juist.')
]);
OPDRACHT({id:'Z7.schrijfopdracht',niv:7,sub:'schrijven',naam:'Zelf schrijven: zakelijke e-mail en betogende alinea',
  uitleg:'Kies het goede register: formeel voor een onbekende of een organisatie, informeel voor vrienden. Bouw elke alinea op met een kernzin en uitleg.'},[
 OPS('Je hebt online schoenen besteld, maar je hebt de verkeerde maat gekregen. Schrijf een e-mail aan de webwinkel.',
  'Geachte heer, mevrouw,<br><br>Op 2 maart heb ik bij u een paar sportschoenen besteld (bestelnummer 48213). Ik heb maat 39 besteld, maar ik heb maat 37 ontvangen.<br><br>Ik wil de schoenen graag ruilen voor maat 39. Kunt u mij laten weten hoe ik ze kan terugsturen?<br><br>Bij voorbaat dank.<br><br>Met vriendelijke groet,<br>Sara de Wit',
  ['Ik gebruik een formele aanhef en afsluiting.','Ik noem de gegevens die de winkel nodig heeft (datum, bestelnummer).','Ik zeg precies wat het probleem is.','Ik vraag duidelijk wat ik wil (ruilen of geld terug).'],50,
  'Waarom noem je het bestelnummer?|zodat de winkel je bestelling snel vindt|omdat het een geheim nummer is van jou§Het is geen geheim; het helpt de winkel juist om je bestelling te vinden.|zodat de e-mail langer wordt§Het gaat om nuttige informatie, niet om de lengte.|omdat de winkel anders boos wordt§Het is gewoon handig voor de winkel, niet om boosheid te voorkomen.'),
 OPS('Schrijf een betogende alinea: moet de schoolkantine alleen gezond eten verkopen?',
  'De schoolkantine moet alleen gezond eten verkopen. Jongeren eten nu vaak te veel suiker en vet, en op school brengen ze een groot deel van de dag door. Als de kantine alleen gezonde producten heeft, kiezen leerlingen vanzelf beter. Tegenstanders zeggen dat leerlingen dan buiten school ongezond eten gaan halen. Dat kan, maar de school geeft dan wel het goede voorbeeld.',
  ['Mijn eerste zin is een duidelijk standpunt (kernzin).','Ik geef minstens één argument met uitleg.','Ik weerleg een tegenargument.','Ik gebruik signaalwoorden, zoals want, als, maar en dus.'],50,
  'Wat is de kernzin van een betogende alinea?|de zin met je standpunt|de langste zin van de alinea§Lengte zegt niets; de kernzin bevat het standpunt.|de zin met een tegenargument§Het tegenargument komt later, de kernzin is je standpunt.|de zin met een vraag§Een kernzin is een duidelijke bewering, geen vraag.'),
 OPS('Schrijf een kort verslag van een excursie of schoolreis (wie, wat, waar, wanneer en wat je hebt geleerd).',
  'Op dinsdag 8 oktober ging klas 1B naar het Zuiderzeemuseum in Enkhuizen. In het buitenmuseum zagen we hoe vissers vroeger leefden. We mochten zelf touw slaan en vis roken. Het meest leerde ik over de afsluiting van de Zuiderzee in 1932: daardoor verdween het werk van veel vissers. Het was een leerzame dag.',
  ['Ik noem wie, wat, waar en wanneer in de eerste zinnen.','Ik beschrijf de activiteiten in de goede volgorde.','Ik vertel wat ik heb geleerd.','Ik schrijf in de verleden tijd.'],50,
  'In welke tijd schrijf je meestal een verslag van iets wat al gebeurd is?|in de verleden tijd|in de toekomende tijd§Het is al gebeurd, dus je gebruikt de verleden tijd.|alleen in de tegenwoordige tijd§Dat kan soms, maar meestal gebruik je de verleden tijd.|in de gebiedende wijs§De gebiedende wijs gebruik je voor opdrachten, niet voor een verslag.')
]);
OPDRACHT({id:'Z8.schrijfopdracht',niv:8,sub:'schrijven',naam:'Zelf schrijven: samenvatting, klacht en betoog',
  uitleg:'Maak een bouwplan: inleiding, middenstuk en slot. Gebruik per alinea één hoofdgedachte en verbind de alinea\'s met signaalwoorden.'},[
 OPS('Vat in maximaal 50 woorden samen waarom slapen belangrijk is voor tieners. Gebruik eigen woorden.<br><i>Tieners hebben acht tot tien uur slaap per nacht nodig. Tijdens de slaap verwerkt het brein wat je overdag hebt geleerd. Wie te weinig slaapt, kan zich slechter concentreren en wordt sneller prikkelbaar. Toch slapen veel jongeren te kort, onder andere doordat ze \'s avonds lang op hun telefoon zitten. Het blauwe licht van een scherm maakt het moeilijker om in slaap te vallen.</i>',
  'Tieners hebben acht tot tien uur slaap nodig, omdat de hersenen dan verwerken wat ze geleerd hebben. Met te weinig slaap concentreer je je slechter en ben je sneller geïrriteerd. Veel jongeren slapen te kort, onder meer door schermgebruik in de avond.',
  ['Mijn samenvatting heeft niet meer dan 50 woorden.','De belangrijkste oorzaak en gevolgen staan erin.','Ik gebruik mijn eigen woorden en geen hele zinnen uit de tekst.','Mijn samenvatting is ook te begrijpen zonder de tekst.'],25,
  'Wat doe je als je in eigen woorden samenvat (parafraseren)?|je zegt hetzelfde, maar met andere woorden en korter|je kopieert de belangrijkste zinnen precies§Dat is citeren, geen samenvatten in eigen woorden.|je voegt je eigen mening toe§Een samenvatting is neutraal.|je verandert wat de schrijver bedoelt§De betekenis moet juist hetzelfde blijven.'),
 OPS('Schrijf een klachtbrief aan een busmaatschappij: de bus naar school is al weken vaak te laat.',
  'Geachte heer, mevrouw,<br><br>Ik reis elke ochtend met buslijn 5 naar school. Sinds begin februari komt de bus van 7.42 uur bijna elke dag tien tot vijftien minuten te laat. Daardoor kom ik regelmatig te laat op school en moet ik me melden bij de conciërge.<br><br>Ik begrijp dat er soms files zijn, maar dit gebeurt structureel. Ik verzoek u daarom de dienstregeling aan te passen of een extra bus in te zetten.<br><br>Ik zie uw reactie graag tegemoet.<br><br>Met vriendelijke groet,<br>Thomas Bakker',
  ['Ik beschrijf het probleem precies (lijn, tijd, hoe lang al).','Ik leg uit welke gevolgen het heeft.','Ik blijf beleefd en zakelijk, ook al ben ik boos.','Ik vraag om een concrete oplossing.'],60,
  'Waarom blijf je beleefd in een klachtbrief?|omdat je dan serieuzer genomen wordt|omdat je eigenlijk niet boos mag zijn§Je mag best boos zijn, maar zakelijk blijven werkt beter.|omdat beleefde brieven korter zijn§Beleefdheid heeft niets met de lengte te maken.|omdat het bedrijf anders je brief niet mag lezen§Het bedrijf leest hem wel, maar een onbeleefde brief helpt je minder.'),
 OPS('Schrijf een kort betoog (drie alinea\'s): moeten scholen een telefoonverbod hebben?',
  'Steeds meer scholen verbieden mobiele telefoons in de klas. Ik vind dat een goede ontwikkeling.<br><br>Ten eerste kunnen leerlingen zich beter concentreren zonder meldingen. Uit onderzoek blijkt dat alleen al een telefoon op tafel de aandacht afleidt. Ten tweede praten leerlingen in de pauze meer met elkaar als de telefoon in het kluisje ligt. Tegenstanders zeggen dat je een telefoon soms nodig hebt voor school. Dat klopt, maar de docent kan dan toestemming geven.<br><br>Kortom: een telefoonverbod zorgt voor meer rust en aandacht. Scholen moeten het daarom invoeren.',
  ['In de inleiding staat het onderwerp en mijn standpunt.','In het middenstuk staan minstens twee argumenten, met signaalwoorden.','Ik weerleg een tegenargument.','In het slot herhaal ik mijn standpunt, bijvoorbeeld met "kortom".'],70,
  'Welk signaalwoord past bij het slot van een betoog?|kortom|ten eerste§Daarmee begin je juist met je eerste argument.|bijvoorbeeld§Daarmee geef je een voorbeeld, geen slot.|maar§Daarmee geef je een tegenstelling, geen conclusie.')
]);
OPDRACHT({id:'Z9.schrijfopdracht',niv:9,sub:'schrijven',naam:'Zelf schrijven: betoog, beschouwing en sollicitatie',
  uitleg:'Formuleer een duidelijke hoofdgedachte. Ondersteun beweringen met argumenten en voorbeelden, en controleer of elke alinea bij je hoofdgedachte past.'},[
 OPS('Schrijf een sollicitatiebrief voor een bijbaan bij een supermarkt.',
  'Geachte heer Jansen,<br><br>Op de website van uw supermarkt las ik dat u een vakkenvuller zoekt voor de zaterdag. Graag solliciteer ik naar deze functie.<br><br>Ik ben vijftien jaar en zit in havo 3. Ik ben betrouwbaar en werk graag hard: thuis help ik vaak in de tuin van de buren, en bij de voetbalclub help ik mee met het opruimen na wedstrijden. Ik ben altijd op tijd en werk graag samen.<br><br>Graag vertel ik u in een gesprek meer over mezelf.<br><br>Met vriendelijke groet,<br>Emma Smit',
  ['Ik noem de vacature en waar ik die heb gezien.','Ik vertel wie ik ben en waarom ik geschikt ben, met voorbeelden.','Mijn toon is formeel en positief.','Ik sluit af met de vraag om een gesprek.'],70,
  'Waarom geef je voorbeelden van eigen ervaring in een sollicitatiebrief?|zodat de werkgever ziet dat het klopt|zodat de brief over je hobby\'s gaat§Het gaat om eigenschappen die passen bij de baan.|omdat dat verplicht is§Het is niet verplicht, maar het maakt je brief overtuigender.|zodat je geen salaris hoeft te noemen§Voorbeelden hebben daar niets mee te maken.'),
 OPS('Schrijf een beschouwing (twee alinea\'s): wat zijn de voor- en nadelen van online lessen?',
  'Online lessen hebben een paar duidelijke voordelen. Leerlingen kunnen de les in hun eigen tempo terugkijken, en wie ziek is, mist minder. Ook hoeven leerlingen die ver weg wonen niet te reizen.<br><br>Daar staan nadelen tegenover. Veel leerlingen vinden het lastig om zich thuis te concentreren, en het contact met docenten en klasgenoten is minder. Uiteindelijk lijkt een mix het best: les op school, met online lessen als aanvulling.',
  ['Ik noem zowel voordelen als nadelen.','Ik gebruik signaalwoorden voor tegenstelling, zoals daar staat tegenover of echter.','Ik blijf afgewogen en geef niet alleen mijn mening.','Ik sluit af met een afweging.'],70,
  'Wat is het verschil tussen een betoog en een beschouwing?|een betoog wil overtuigen, een beschouwing weegt af|een betoog is altijd korter§De lengte maakt het verschil niet.|een beschouwing heeft nooit alinea\'s of een slot§Ook een beschouwing heeft alinea\'s.|een betoog heeft geen argumenten§Een betoog draait juist om argumenten.'),
 OPS('Schrijf een opiniestuk van één alinea voor de schoolkrant: moet de school om 9.00 uur beginnen in plaats van om 8.30 uur?',
  'Laat de school om 9.00 uur beginnen. Tieners krijgen in de puberteit een later slaapritme; ze worden later moe en hebben \'s ochtends meer moeite met wakker worden. Een halfuur later beginnen betekent dus meer slaap en een betere concentratie in het eerste uur. Natuurlijk eindigt de schooldag dan ook later, maar dat weegt niet op tegen uitgeruste leerlingen.',
  ['Mijn standpunt staat in de eerste zin.','Ik onderbouw het met een argument en een uitleg.','Ik ga in op een tegenargument (natuurlijk …, maar …).','Mijn tekst past bij de lezers van de schoolkrant.'],50,
  'Welke zin is een tegenargument dat je meteen weerlegt?|"Natuurlijk eindigt de dag later, maar uitgeruste leerlingen wegen zwaarder."|"Laat de school om 9.00 uur beginnen."§Dat is het standpunt zelf.|"Tieners krijgen in de puberteit een later slaapritme, ze worden later moe."§Dat is een argument vóór, geen tegenargument.|"Een halfuur later betekent meer slaap."§Dat is een argument vóór het standpunt.')
]);
OPDRACHT({id:'Z10.schrijfopdracht',niv:10,sub:'schrijven',naam:'Zelf schrijven: betoog en zakelijk verslag (3F)',
  uitleg:'Werk met een bouwplan en een heldere hoofdgedachte. Onderbouw met bronnen of voorbeelden, varieer in zinsbouw en controleer register en samenhang.'},[
 OPS('Schrijf de inleiding van een betoog over de stelling: "Vliegen moet duurder worden."',
  'Nog nooit vlogen er zoveel Nederlanders op vakantie als vorig jaar. Een retourtje Barcelona kost soms minder dan een treinkaartje naar Groningen. Dat is opvallend, want vliegen is een van de meest vervuilende manieren van reizen. Moet vliegen daarom duurder worden? In dit betoog laat ik zien dat dat inderdaad nodig is.',
  ['Ik begin met een pakkende opening (feit, vraag of voorbeeld).','Ik leid het onderwerp in voor de lezer.','Mijn standpunt staat duidelijk aan het eind van de inleiding.','Ik schrijf zakelijk en zonder spreektaal.'],50,
  'Wat is een goede opening van een inleiding?|een opvallend feit of voorbeeld|"In deze tekst ga ik het hebben over vliegen."§Dat is een saaie opening die de lezer niet pakt.|alle argumenten tegelijk§De argumenten horen in het middenstuk.|een samenvatting van het slot§Het slot komt aan het eind.'),
 OPS('Schrijf een zakelijk verslag (één alinea) van een enquête in je klas over schermtijd. Verzin de resultaten zelf.',
  'In maart is in klas 4H een enquête gehouden over schermtijd (n = 28). Gemiddeld besteden de leerlingen 4,5 uur per dag aan hun telefoon. Jongens en meisjes verschillen daarin nauwelijks. Opvallend is dat 61 procent zegt \'s avonds na 23.00 uur nog op de telefoon te zitten. Een kanttekening is dat de groep klein is; de resultaten gelden dus niet voor alle leerlingen van de school.',
  ['Ik noem wanneer, bij wie en hoeveel mensen het onderzoek is gedaan.','Ik geef de belangrijkste resultaten met getallen.','Ik schrijf neutraal, zonder eigen mening.','Ik noem een beperking van het onderzoek.'],50,
  'Waarom noem je in een verslag hoeveel mensen hebben meegedaan?|zodat de lezer de uitkomsten kan beoordelen|zodat het verslag langer wordt§Het gaat om betrouwbaarheid, niet om lengte.|omdat de namen van de deelnemers erin moeten§Je noemt het aantal, juist geen namen.|omdat het anders geen enquête is§Ook zonder dat getal is het een enquête, maar de lezer weet dan minder.'),
 OPS('Schrijf een reactie (ingezonden brief) op een krantenartikel waarin staat dat jongeren steeds minder lezen.',
  'Geachte redactie,<br><br>In uw artikel van 12 november schrijft u dat jongeren steeds minder lezen. Als scholier herken ik dat, maar het beeld is te eenzijdig. Jongeren lezen wel, alleen vaker korte teksten op een scherm. Het probleem is dat lange teksten lezen dan minder geoefend wordt. Scholen zouden daarom vaker leestijd met echte boeken moeten inroosteren.<br><br>Met vriendelijke groet,<br>Lisa Verhoef, 16 jaar, Heiloo',
  ['Ik noem het artikel waarop ik reageer.','Ik geef duidelijk mijn standpunt.','Ik onderbouw het met een argument of voorbeeld.','Ik doe een concreet voorstel.'],60,
  'Waarom noem je in een ingezonden brief het artikel waarop je reageert?|zodat de lezer weet waar jouw reactie over gaat|omdat je anders plagiaat pleegt§Het gaat er niet om plagiaat te voorkomen, maar om duidelijkheid.|omdat de krant dat altijd betaalt§Daar heeft het niets mee te maken.|zodat je geen standpunt hoeft te geven§Je standpunt blijft het belangrijkste.')
]);
OPDRACHT({id:'Z11.schrijfopdracht',niv:11,sub:'schrijven',naam:'Zelf schrijven: beschouwing en betoog (3F/4F)',
  uitleg:'Formuleer precies en afgewogen. Gebruik bronnen correct, maak verbanden expliciet en let op een consistente toon.'},[
 OPS('Schrijf een slotalinea voor een betoog over de stelling: "De stemleeftijd moet naar zestien jaar."',
  'Kortom: jongeren van zestien zijn oud genoeg om mee te beslissen over hun toekomst. Ze worden al geraakt door keuzes over klimaat, onderwijs en wonen, en de ervaring in Oostenrijk laat zien dat ze serieus stemmen. Het bezwaar dat zij makkelijk te beïnvloeden zijn, geldt evengoed voor volwassenen. Het is tijd om zestienjarigen een stem te geven.',
  ['Ik begin met een signaalwoord voor een conclusie.','Ik vat de belangrijkste argumenten kort samen.','Ik herhaal mijn standpunt krachtig.','Ik voeg geen nieuwe argumenten toe.'],45,
  'Wat hoort níét in een slotalinea?|een helemaal nieuw argument|een korte samenvatting van de argumenten§Die hoort juist in het slot.|het standpunt nog een keer§Dat herhaal je juist in het slot.|een signaalwoord zoals "kortom"§Dat past juist bij een slot.'),
 OPS('Herschrijf deze informele tekst tot een zakelijke e-mail aan een docent:<br><i>hoi meneer, ik was gister ziek en heb de toets gemist. kan ik die nog inhalen?? en wanneer dan? thx</i>',
  'Beste meneer Van Leeuwen,<br><br>Gisteren was ik ziek, waardoor ik de toets geschiedenis heb gemist. Zou ik deze toets nog kunnen inhalen? Ik hoor graag wanneer dat mogelijk is.<br><br>Met vriendelijke groet,<br>Nadia Amrani, 5V2',
  ['Ik gebruik een correcte aanhef en afsluiting.','Ik schrijf in volledige zinnen met hoofdletters en leestekens.','Ik gebruik geen spreektaal of afkortingen zoals "thx".','Ik zeg duidelijk om welke toets het gaat en wat ik vraag.'],30,
  'Waarom vervang je "thx" in een zakelijke e-mail?|omdat spreektaal niet past in een formele tekst|omdat "thx" fout gespeld is§Het gaat niet om de spelling, maar om het register.|omdat een docent geen Engelse woorden kent§Het gaat om de toon, niet om de taal.|omdat bedanken niet mag§Bedanken mag juist wel, maar netjes.'),
 OPS('Schrijf een beschouwende alinea over de vraag of kunstmatige intelligentie op school verboden moet worden.',
  'Of kunstmatige intelligentie op school verboden moet worden, is minder eenvoudig dan het lijkt. Enerzijds kunnen leerlingen hun werk laten schrijven door een taalmodel, waardoor ze zelf minder leren. Anderzijds is AI in veel beroepen al gewoon, en moeten leerlingen er juist kritisch mee leren werken. Een totaalverbod lijkt daarom niet de oplossing; duidelijke afspraken over wanneer het wel en niet mag, waarschijnlijk wel.',
  ['Ik zet meerdere kanten van de kwestie naast elkaar.','Ik gebruik signaalwoorden zoals enerzijds en anderzijds.','Ik formuleer voorzichtig waar dat nodig is (lijkt, waarschijnlijk).','Ik eindig met een afgewogen conclusie.'],55,
  'Waarom formuleer je in een beschouwing soms voorzichtig ("waarschijnlijk", "lijkt")?|omdat je eerlijk laat zien wat niet zeker is|omdat je in een tekst geen mening mag hebben§Je mag een conclusie trekken, maar wel afgewogen.|omdat de tekst dan langer wordt§Lengte is niet het doel.|omdat stellige zinnen fout zijn§Stellige zinnen zijn niet fout, maar passen minder bij een afweging.')
]);
OPDRACHT({id:'Z12.schrijfopdracht',niv:12,sub:'schrijven',naam:'Zelf schrijven: essay en betoog (4F)',
  uitleg:'Bouw een samenhangende redenering op met een heldere these. Gebruik precieze formuleringen, weerleg de sterkste tegenargumenten en vermeld bronnen correct.'},[
 OPS('Schrijf de inleiding van een essay met de these: "Sociale media maken de democratie zwakker."',
  'Nooit eerder kon iedereen zo makkelijk meepraten over politiek als nu. Toch maken veel onderzoekers zich zorgen: algoritmes tonen gebruikers vooral wat ze al vinden, en nepnieuws verspreidt zich sneller dan correcties. In dit essay betoog ik dat sociale media de democratie zwakker maken, omdat ze het gesprek tussen mensen met verschillende meningen eerder moeilijker dan makkelijker maken.',
  ['Ik leid het onderwerp in met een tegenstelling of een opvallende observatie.','Mijn these is één heldere, betwistbare bewering.','Ik geef al kort aan langs welke lijn ik redeneer.','Mijn formulering is precies en zakelijk.'],55,
  'Wat maakt een these geschikt voor een essay?|het is een bewering waarover je kunt discussiëren|het is een vaststaand feit§Over een feit valt niets te betogen.|het is een vraag zonder standpunt§Een these is juist een standpunt.|het is zo vaag dat iedereen het ermee eens is§Dan valt er niets te bewijzen of te weerleggen.'),
 OPS('Weerleg in één alinea het sterkste tegenargument tegen de stelling: "Studiefinanciering moet volledig een gift zijn."',
  'Het sterkste bezwaar is dat een volledige gift de belastingbetaler veel geld kost, terwijl hoger opgeleiden later gemiddeld meer verdienen. Dat klopt, maar zij betalen via een progressief belastingstelsel ook meer belasting terug. Bovendien schrikt een studieschuld juist studenten uit gezinnen met weinig geld af. Een gift verkleint die drempel en is daarmee eerder een investering dan een kostenpost.',
  ['Ik geef het tegenargument eerlijk en in zijn sterkste vorm weer.','Ik erken wat er klopt aan het tegenargument.','Ik weerleg het met een argument dat zwaarder weegt.','Ik maak de redenering expliciet met signaalwoorden.'],50,
  'Waarom geef je een tegenargument in zijn sterkste vorm weer?|omdat je weerlegging dan overtuigender is|omdat je dan van standpunt wisselt§Je standpunt blijft hetzelfde.|zodat de lezer het tegenargument gelooft§Je wilt het juist weerleggen.|omdat zwakke tegenargumenten verboden zijn§Ze zijn niet verboden, maar een zwakke weerlegging overtuigt minder (stroman).'),
 OPS('Schrijf een alinea waarin je een bron correct gebruikt: citeer of parafraseer een uitspraak en vermeld de bron.',
  'Het leesplezier onder Nederlandse jongeren daalt al jaren. Volgens het PIRLS-onderzoek uit 2021 heeft 37 procent van de leerlingen in groep 6 weinig of geen plezier in lezen, tegen 27 procent in 2011 (Gubbels e.a., 2023). Dat is zorgelijk, want wie weinig leest, oefent ook minder met lange en complexe teksten.',
  ['Ik maak duidelijk welke informatie uit de bron komt.','Ik vermeld de bron (auteur en jaar of titel).','Ik geef de informatie juist weer, zonder de betekenis te veranderen.','Ik koppel de bron aan mijn eigen redenering.'],45,
  'Wat is het verschil tussen citeren en parafraseren?|citeren is letterlijk overnemen, parafraseren is in eigen woorden|er is geen verschil§Er is wel een verschil: letterlijk of in eigen woorden.|bij parafraseren hoef je geen bron te noemen§Ook bij parafraseren noem je de bron.|citeren mag alleen bij boeken, niet bij websites of kranten§Je kunt uit elke bron citeren.')
]);

// ---------- spreekopdrachten ----------
OPDRACHT({id:'Z3.spreekopdracht',niv:3,sub:'mondeling',naam:'Zelf spreken: iets vertellen of uitleggen',
  uitleg:'Bedenk eerst wat je wilt vertellen. Vertel het in de goede volgorde. Praat rustig en kijk naar je luisteraar.'},[
 OPP('Vertel aan iemand thuis wat je vandaag op school het leukst vond. Neem één minuut.',
  'Vandaag vond ik de gymles het leukst. We deden trefbal in twee teams. Eerst was ons team aan het verliezen, maar op het eind hebben we toch gewonnen, omdat ik de laatste speler raakte. Dat was echt spannend!',
  ['Ik vertelde wat ik het leukst vond.','Ik vertelde het in de goede volgorde: eerst, toen, op het eind.','Ik zei waarom ik het leuk vond.','Ik praatte rustig en keek naar de ander.'],
  'Wat doe je als je iets vertelt aan iemand?|je praat rustig en kijkt de ander aan|je praat zo snel mogelijk§Dan kan de ander je niet goed volgen.|je kijkt naar de grond§Kijk de ander aan, dan luistert die beter.|je vertelt alles door elkaar heen§Vertel het in de goede volgorde.'),
 OPP('Leg aan iemand uit hoe je een spelletje speelt dat jij kent.',
  'Ik leg uit hoe je memory speelt. Eerst leg je alle kaartjes omgekeerd op tafel. Dan draai je om de beurt twee kaartjes om. Zijn ze hetzelfde, dan mag je ze houden en nog een keer. Zijn ze niet hetzelfde, dan leg je ze terug. Wie aan het eind de meeste paren heeft, wint.',
  ['Ik zei eerst welk spel ik ging uitleggen.','Ik legde de stappen in de goede volgorde uit.','Ik vertelde hoe je wint.','De ander snapte mijn uitleg (ik vroeg: is het duidelijk?).'],
  'Wat zeg je het eerst als je een spel uitlegt?|welk spel het is|wie er gewonnen heeft§Dat weet je pas als je hebt gespeeld.|hoe je het opruimt§Dat komt pas op het eind.|dat het een saai spel is§Begin met welk spel het is.'),
 OPP('Vertel over een dier dat je goed kent, alsof je een korte spreekbeurt houdt.',
  'Ik vertel over de egel. Een egel heeft stekels op zijn rug, wel zesduizend! Hij eet slakken, wormen en kevers. In de winter houdt hij een winterslaap onder een hoop bladeren. Als hij bang is, rolt hij zich op tot een bal. Wie heeft er weleens een egel gezien?',
  ['Ik begon met het dier waarover ik vertelde.','Ik vertelde minstens drie dingen over het dier.','Ik sloot af, bijvoorbeeld met een vraag aan de luisteraars.','Ik sprak hard genoeg en duidelijk.'],
  'Hoe kun je een korte spreekbeurt goed afsluiten?|met een vraag of een korte samenvatting|door gewoon te stoppen midden in een zin§Dan weten de luisteraars niet dat je klaar bent.|met een heel nieuw onderwerp§Dan raken de luisteraars in de war.|door weg te lopen§Sluit eerst netjes af.')
]);
OPDRACHT({id:'Z5.spreekopdracht',niv:5,sub:'mondeling',naam:'Zelf spreken: presenteren en je mening geven',
  uitleg:'Maak een korte planning met steekwoorden. Begin met een opening die de aandacht trekt. Geef je informatie of mening met redenen. Sluit duidelijk af.'},[
 OPP('Bereid een presentatie van één minuut voor over je hobby. Oefen hem hardop.',
  'Wie van jullie heeft weleens een vlieger gebouwd? Mijn hobby is vliegers bouwen. Ik maak ze van bamboestokjes, papier en touw. Het moeilijkste is dat de vlieger in balans moet zijn, anders draait hij rondjes. Op het strand van Castricum laat ik ze op als het waait. Als je wilt, mag je in de pauze mijn nieuwste vlieger bekijken.',
  ['Ik begon met een opening die de aandacht trekt.','Ik vertelde wat mijn hobby is en wat ik ervoor doe.','Ik gaf een interessant detail of voorbeeld.','Ik sloot duidelijk af.'],
  'Wat is een goede opening van een presentatie?|een vraag of een opvallend feit|"Ik ga het over mijn hobby hebben, dat is het."§Dat is een saaie opening.|meteen het slot vertellen§Het slot komt aan het eind.|je steekwoordenkaart voorlezen§Je vertelt het, je leest niet voor.'),
 OPP('Geef in een klassengesprek je mening: moet er een dag per week zonder huiswerk komen? Oefen wat je zou zeggen.',
  'Ik vind dat er één dag per week zonder huiswerk moet komen. Dan heb je tijd voor sport of muziek. Bovendien ben je dan uitgerust voor de volgende dag. Ik snap wel dat sommige kinderen huiswerk fijn vinden, maar die kunnen dan zelf oefenen.',
  ['Ik zei duidelijk wat mijn mening is.','Ik gaf minstens één reden.','Ik reageerde op een andere mening (ik snap wel dat …, maar …).','Ik bleef vriendelijk en liet anderen ook praten.'],
  'Hoe reageer je netjes op iemand met een andere mening?|"Ik snap wat je bedoelt, maar ik denk dat …"|"Dat is onzin."§Dat is onbeleefd; je reageert beter op de inhoud.|je zegt niets en kijkt boos§Dan weet de ander niet wat je vindt.|"Jij hebt het altijd fout, net als vorige keer."§Dat gaat over de persoon, niet over de mening.'),
 OPP('Leg aan een jonger kind uit hoe je veilig de straat oversteekt.',
  'Als je wilt oversteken, zoek je eerst een veilige plek, zoals een zebrapad. Je stopt op de stoep. Dan kijk je naar links, naar rechts en weer naar links. Komt er niets aan, of stopt de auto? Dan steek je recht over. Je blijft lopen en gaat niet rennen.',
  ['Ik gebruikte makkelijke woorden voor een jonger kind.','Ik zei de stappen in de goede volgorde.','Ik praatte rustig en niet te snel.','Ik vroeg of het kind het begreep.'],
  'Waar let je op als je iets uitlegt aan een jonger kind?|je gebruikt makkelijke woorden en korte zinnen|je praat heel snel, dan is het sneller klaar§Dan kan het kind je niet volgen.|je gebruikt moeilijke woorden, dan leert het meer§Dan begrijpt het kind de uitleg niet.|je legt alles tegelijk uit§Leg het stap voor stap uit.')
]);
OPDRACHT({id:'Z7.spreekopdracht',niv:7,sub:'mondeling',naam:'Zelf spreken: presentatie en overleg',
  uitleg:'Stem je verhaal af op je publiek. Gebruik een duidelijke opbouw (inleiding, kern, slot), spreek vrij met steekwoorden en houd oogcontact.'},[
 OPP('Bereid een presentatie van twee minuten voor over een land dat je wilt bezoeken. Oefen hem hardop met alleen steekwoorden.',
  'Steekwoorden:<br>1. Opening: foto van Japan, vraag "Wie eet weleens sushi?"<br>2. Ligging: eilanden in Azië, hoofdstad Tokio<br>3. Bijzonder: shinkansen (snelle trein), tempels, kersenbloesem<br>4. Waarom ik wil: cultuur, eten, manga<br>5. Slot: samenvatting + "Zijn er vragen?"',
  ['Mijn presentatie had een inleiding, een kern en een slot.','Ik sprak vrij met steekwoorden en las geen hele zinnen voor.','Ik hield oogcontact met mijn publiek (of keek in de spiegel).','Ik bleef ongeveer binnen de tijd.'],
  'Waarom gebruik je steekwoorden in plaats van een uitgeschreven tekst?|zodat je vrij spreekt en contact houdt|zodat je minder hoeft voor te bereiden§Een goede voorbereiding blijft nodig.|omdat een tekst voorlezen verboden is§Het mag wel, maar vrij spreken is levendiger.|zodat je presentatie korter wordt§Het gaat om vrij spreken, niet om de lengte.'),
 OPP('Je overlegt in een groepje over het thema van het klassenfeest. Oefen hoe je een voorstel doet en reageert.',
  'Ik stel voor dat we een quizavond houden, want dan kan iedereen meedoen, ook wie niet van dansen houdt. Wat vinden jullie? … Ik hoor dat Bram liever een film wil. Misschien kunnen we het combineren: eerst een quiz en daarna een film?',
  ['Ik deed een duidelijk voorstel met een reden.','Ik vroeg naar de mening van anderen.','Ik vatte samen wat een ander zei.','Ik zocht naar een oplossing waar iedereen mee kan leven.'],
  'Waarom vat je in een overleg samen wat een ander zei?|zodat de ander merkt dat je luistert|zodat je zelf meer spreektijd krijgt§Het gaat om luisteren, niet om spreektijd.|om de ander te verbeteren§Samenvatten is om te controleren of je het goed begrijpt.|omdat je zelf geen idee hebt§Ook met een eigen idee is samenvatten nuttig.'),
 OPP('Bel (in gedachten) de sportschool om te vragen naar een proefles. Oefen het gesprek hardop.',
  'Goedemiddag, u spreekt met Mila de Boer. Ik bel omdat ik graag een proefles kickboksen wil doen. Kunt u mij vertellen wanneer de les voor jongeren van twaalf tot vijftien is? … Dinsdag om half zeven, dank u wel. Moet ik iets meenemen? … Prima, dan kom ik dinsdag. Fijne middag nog!',
  ['Ik noemde mijn naam en de reden van mijn telefoontje.','Ik stelde duidelijke vragen.','Ik herhaalde de afspraak ter controle.','Ik sloot beleefd af.'],
  'Waarom herhaal je aan het eind van een telefoongesprek de afspraak?|zodat je zeker weet dat je het snapt|omdat de ander het anders vergeet§Het gaat er vooral om dat jíj het goed hebt begrepen.|om het gesprek langer te maken§Het is een controle, niet om tijd te rekken.|omdat dat bij de wet verplicht is§Het is niet verplicht, wel handig.')
]);
OPDRACHT({id:'Z9.spreekopdracht',niv:9,sub:'mondeling',naam:'Zelf spreken: betogen en discussiëren',
  uitleg:'Bereid je standpunt voor met argumenten én tegenargumenten. Spreek overtuigend, luister actief en reageer inhoudelijk op wat anderen zeggen.'},[
 OPP('Houd een betogende pitch van één minuut: waarom zou je school meer moeten doen aan duurzaamheid?',
  'Wist u hoeveel energie onze school elke dag gebruikt voor licht, verwarming en computers? Dat kan veel zuiniger. Met zonnepanelen op het dak besparen we geld en CO2. Ook kunnen we afval scheiden in de aula. Natuurlijk kost dat in het begin geld, maar zonnepanelen verdienen zichzelf na een aantal jaren terug. Daarom: laten we nu beginnen.',
  ['Ik begon met een opening die de aandacht pakt.','Ik noemde concrete argumenten.','Ik weerlegde een tegenargument.','Ik eindigde met een duidelijke oproep.'],
  'Waarmee eindig je een betogende pitch het best?|met een duidelijke oproep aan je publiek|met een nieuw argument dat je nog niet had genoemd§Een slot vat samen en roept op; nieuwe argumenten horen in de kern.|met een excuus voor de lengte§Dat verzwakt je pitch.|zonder afsluiting§Dan weet je publiek niet wat je van ze vraagt.'),
 OPP('Bereid voor wat je zegt in een discussie over de stelling: "Jongeren onder de zestien horen niet op sociale media."',
  'Ik ben het niet eens met de stelling. Sociale media zijn voor veel jongeren de manier om contact te houden met vrienden. Een verbod is bovendien makkelijk te omzeilen. Je hebt wel een punt dat jongeren er veel tijd aan kwijt zijn, maar dan is leren omgaan met sociale media beter dan een verbod.',
  ['Ik gaf direct mijn standpunt.','Ik onderbouwde het met argumenten.','Ik erkende een punt van de tegenpartij ("je hebt een punt dat …").','Ik bleef zakelijk, ook als ik het oneens was.'],
  'Waarom erken je in een discussie soms een punt van de ander?|omdat je dan redelijk overkomt en sterker staat|omdat je dan eigenlijk van mening wisselt§Erkennen is niet hetzelfde als je mening veranderen.|omdat je zelf geen argumenten hebt§Je hebt eigen argumenten, maar je laat zien dat je luistert.|om de discussie snel te stoppen§Het doel is een goed gesprek, niet stoppen.'),
 OPP('Oefen een kort sollicitatiegesprek voor een bijbaan. Beantwoord hardop de vraag: "Waarom wil je hier werken?"',
  'Ik wil hier graag werken, omdat ik het leuk vind om met mensen in contact te zijn. Ik kom zelf vaak in deze winkel en ik vind de sfeer prettig. Ik ben betrouwbaar: bij mijn vorige klusje, krantenbezorging, was ik twee jaar lang nooit te laat. En ik leer snel, dus ik denk dat ik me hier snel thuis voel.',
  ['Ik gaf een eerlijk en concreet antwoord.','Ik noemde eigenschappen die bij de baan passen.','Ik gaf een voorbeeld als bewijs.','Ik sprak rustig en in volledige zinnen.'],
  'Waarom geef je in een sollicitatiegesprek een voorbeeld bij een eigenschap?|omdat een voorbeeld bewijst dat het klopt|omdat je anders te kort praat§Het gaat om bewijs, niet om lengte.|omdat voorbeelden verplicht zijn§Ze zijn niet verplicht, maar ze maken je antwoord overtuigend.|om over iets anders te kunnen praten§Het voorbeeld moet juist bij de vraag passen.')
]);
OPDRACHT({id:'Z11.spreekopdracht',niv:11,sub:'mondeling',naam:'Zelf spreken: debat en presentatie op niveau',
  uitleg:'Spreek doelgericht en afgestemd op je publiek. Bouw een sluitende redenering op, gebruik bronnen en reageer snel en inhoudelijk op tegenargumenten.'},[
 OPP('Bereid een openingsspeech (één minuut) voor in een debat over de stelling: "Nederland moet kernenergie uitbreiden."',
  'Voorzitter, Nederland moet kernenergie uitbreiden. Wind en zon zijn onmisbaar, maar ze leveren niet altijd stroom: op een windstille winteravond hebben we een betrouwbare bron nodig die geen CO2 uitstoot. Kernenergie is zo\'n bron. Tegenstanders wijzen op het kernafval. Dat is een serieus punt, maar de hoeveelheid is klein en wordt al tientallen jaren veilig opgeslagen. Daarom: kies voor een mix met kernenergie.',
  ['Ik noemde mijn standpunt in de eerste zin.','Ik gaf mijn sterkste argument met uitleg.','Ik nam een tegenargument alvast weg.','Ik sloot af met een krachtige conclusie.'],
  'Waarom neem je in een openingsspeech al een tegenargument weg?|zodat de tegenpartij minder sterk staat|omdat je anders te weinig tijd vult§Het gaat om strategie, niet om tijd.|omdat je dan van standpunt verandert§Je blijft bij je standpunt.|omdat de jury dat verplicht stelt§Het is een strategie, geen regel.'),
 OPP('Oefen een korte presentatie (twee minuten) over een onderzoek dat je gedaan hebt of zou willen doen: onderzoeksvraag, methode, resultaat.',
  'Steekwoorden:<br>1. Vraag: heeft muziek tijdens het leren invloed op het onthouden van woordjes?<br>2. Methode: 40 leerlingen, twee groepen, 20 woordjes, toets na 30 minuten<br>3. Resultaat: zonder muziek gemiddeld 14 goed, met muziek 11<br>4. Conclusie: muziek lijkt het onthouden te verminderen<br>5. Beperking: kleine groep, één soort muziek',
  ['Ik noemde de onderzoeksvraag duidelijk.','Ik legde de methode kort uit.','Ik gaf de resultaten met getallen.','Ik noemde een beperking van het onderzoek.'],
  'Waarom noem je de beperkingen van je onderzoek?|zodat je publiek weet hoe zeker je bent|omdat je onderzoek dan mislukt is§Elk onderzoek heeft beperkingen; dat betekent niet dat het mislukt is.|om je presentatie te verlengen§Het gaat om eerlijkheid, niet om lengte.|zodat niemand vragen stelt§Er komen misschien juist goede vragen door.'),
 OPP('Bereid een korte toespraak voor (één minuut) bij het afscheid van een docent.',
  'Beste meneer De Graaf, beste aanwezigen. Vijfendertig jaar lang stond u voor de klas. U leerde ons niet alleen wiskunde, maar ook dat fouten maken mag, zolang je er iets van leert. Veel oud-leerlingen noemen u nog steeds hun favoriete docent, en dat is niet zonder reden. Namens alle leerlingen: dank u wel, en geniet van uw pensioen!',
  ['Ik sprak de juiste personen aan in de opening.','Ik noemde iets persoonlijks en concreets.','Mijn toon paste bij de gelegenheid.','Ik sloot af met een duidelijke wens of dank.'],
  'Wat maakt een afscheidstoespraak persoonlijk?|een concreet voorbeeld van wat de docent deed|een lijst met alle lessen die hij gaf§Dat is saai en niet persoonlijk.|grappen over zijn leeftijd§Dat kan kwetsend zijn en past niet altijd.|zo algemeen mogelijk blijven§Dan wordt het juist onpersoonlijk.')
]);
// nieuwe leerdoelen tellen bij bestaande accounts pas mee als ze geoefend zijn
LDS.slice(NIEUW_OPDR_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,19) });
