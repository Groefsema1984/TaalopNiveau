// ===== Taalsteun: voorlezen, dictee en een woordenlijst met taalbegrippen =====
// Voorlezen (stem Roos via de server, of de Nederlandse stem van het apparaat) helpt leerlingen met dyslexie en NT2-leerlingen.
// Bij leesopgaven op niveau 1-2 leest de app de leestekst niet voor: daar is het zelf lezen de oefening.
// Taalbegrippen (persoonsvorm, signaalwoord, ...) zijn aan te tikken voor een korte uitleg (begrippenlijst referentiekader).
const WOORDEN = {
  'persoonsvorm':'Het werkwoord dat verandert als je de zin in een andere tijd zet. In een vraagzin staat hij vooraan.',
  'onderwerp':'Wie of wat iets doet (of is) in de zin. Vraag: wie of wat + persoonsvorm?',
  'lijdend voorwerp':'Wie of wat ondergaat de handeling. Vraag: wie of wat + gezegde + onderwerp?',
  'meewerkend voorwerp':'Aan wie of voor wie iets gedaan wordt. Vaak kun je er "aan" of "voor" voor zetten.',
  'gezegde':'Alle werkwoorden in de zin samen (werkwoordelijk gezegde). Bij een koppelwerkwoord (zijn, worden, blijven, lijken) het naamwoordelijk gezegde.',
  'bijwoordelijke bepaling':'Een zinsdeel dat zegt waar, wanneer, hoe of waarom iets gebeurt.',
  'zelfstandig naamwoord':'Een woord voor een mens, dier, ding of begrip. Je kunt er de, het of een voor zetten.',
  'bijvoeglijk naamwoord':'Een woord dat iets zegt over een zelfstandig naamwoord: de grote hond.',
  'stam':'De ik-vorm van het werkwoord: ik loop, ik fiets, ik verhuis.',
  'voltooid deelwoord':'De vorm van het werkwoord na hebben of zijn: ik heb gefietst, het is gebeurd.',
  'hoofdzin':'Een zin die alleen kan staan.',
  'bijzin':'Een zin die niet alleen kan staan. Begint vaak met een voegwoord (omdat, als, dat) en de persoonsvorm staat achteraan.',
  'voegwoord':'Een woord dat zinnen of zinsdelen verbindt: en, maar, want, omdat, als, dat.',
  'verwijswoord':'Een woord dat verwijst naar iets wat al eerder genoemd is: hij, die, dat, dit, daar, deze.',
  'signaalwoord':'Een woord dat het verband tussen zinnen aangeeft: maar (tegenstelling), want (reden), daardoor (gevolg), dus (conclusie).',
  'hoofdgedachte':'Het belangrijkste dat de schrijver in de tekst wil zeggen, in één zin.',
  'kernzin':'De zin in een alinea met de belangrijkste informatie. Vaak de eerste zin.',
  'alinea':'Een stukje tekst over één deelonderwerp. Tussen alinea\'s staat een witregel of een inspringing.',
  'standpunt':'De mening die de schrijver verdedigt.',
  'tegenargument':'Een argument tegen het standpunt van de schrijver.',
  'drogreden':'Een argument dat overtuigend lijkt, maar niet deugt.',
  'synoniem':'Een woord met (bijna) dezelfde betekenis: blij en vrolijk.',
  'figuurlijk':'Niet echt bedoeld, maar als beeld: "Hij heeft een hart van goud."',
  'tekstdoel':'Waarom iemand de tekst schreef: informeren, overtuigen, amuseren of instrueren.',
  'tekstsoort':'Het soort tekst: verhaal, nieuwsbericht, betoog, uitleg, instructie, brief.',
  'verkleinwoord':'Een woord voor iets kleins: huisje, boompje, bloemetje.',
  'samenstelling':'Een woord dat uit twee (of meer) woorden bestaat: voetbal + veld = voetbalveld.',
  'voorvoegsel':'Een stukje voor een woord dat de betekenis verandert: on- (oneerlijk), ver- (verkopen).',
  'achtervoegsel':'Een stukje achter een woord: -heid (vrijheid), -baar (leesbaar), -lijk (eerlijk).',
  'klankgroep':'Een stukje van een woord dat je in één keer zegt: ba-naan, bak-ker.',
};
const WOORD_RE = new RegExp('\\b('+Object.keys(WOORDEN).sort((a,b)=>b.length-a.length).map(w=>w.replace(/ /g,'\\s')).join('|')+')\\b','i');
function woordenMarkeren(root){
  if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest('button,abbr,.term,svg,input,select,textarea,script')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
  const gehad=new Set();
  nodes.forEach(n=>{ const m=n.nodeValue.match(WOORD_RE); if(!m) return; const k=m[1].toLowerCase().replace(/\s+/g,' '); if(gehad.has(k)||!WOORDEN[k]) return; gehad.add(k);
    const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[1].length);
    const s=document.createElement('button'); s.type='button'; s.className='term'; s.textContent=m[1]; s.title=WOORDEN[k]; s.onclick=e=>{ e.preventDefault(); toonWoord(k) }; r.deleteContents(); r.insertNode(s) });
}
function toonWoord(k){ melding(`<b>${esc(k)}</b>: ${esc(WOORDEN[k])}`) }
// voorlezen: met de stem Aoede (Google, via de server van Op Niveau, zie aoede.js), anders met de Nederlandse stem van het apparaat.
// Alleen de opgavetekst gaat naar de server, nooit gegevens van de leerling. Elke zin wordt op het apparaat bewaard, zodat hij maar één keer tekens kost.
let STEM={uit:false,audio:null,bezig:false,actief:(()=>{ try{ return localStorage.getItem('ton-stem-actief')==='1' }catch(e){ return false } })()};
// spellingvragen waarbij de stem het woord op de open plek mag zeggen: horen verklapt de schrijfwijze niet (wel bij werkwoorden en -e/-en, die niet)
const zegGatWoord=(ld,it)=>ld.dom==='S'&&(ld.id==='S2.v-f-z-s'||it.dictee||(ld.niv>=3&&['klanken','regels','leenwoorden'].includes(ld.sub)&&ld.id!=='S7.bijvnw'));
function voorleesTekst(){
  const el=document.querySelector('#qbody'); if(!el) return '';
  const kloon=el.cloneNode(true);
  kloon.querySelectorAll('.vrij').forEach(x=>x.remove());   // wat het kind zelf typte nooit naar de voorleesstem (openbare opname; thread 19, 1-1-2027)
  kloon.querySelectorAll('svg,input,select,.dicteeknop,#padTerug,.l,.flitswoord,.flitsopnieuw,.kopkop,button[onclick^="wisVolg"]').forEach(x=>x.remove());
  const hint=[]; kloon.querySelectorAll('.gat').forEach(g=>{ const l=g.textContent.replace(/[….\s]/g,''); if(l) hint.push(l); g.textContent=' …'+(/^\p{L}/u.test((g.nextSibling&&g.nextSibling.textContent)||'')?'':' ') });   // geen spatie als er direct een letter volgt (nieuw…e): anders zegt de stem een losse e (keuring 23-12)   // open plek als plek; de beginletter apart aan het eind
  if(hint.length===1) kloon.append(` Het woord begint met de letter ${hint[0]}. `);   // open plek in een zin: zeg de plek, niet de beginletter als losse letter
  kloon.querySelectorAll('[hidden],[aria-hidden="true"],[style*="display:none"],[style*="display: none"]').forEach(x=>x.remove());   // verborgen stappen (schema, nakijklijst) niet voorlezen: dat verklapt het antwoord
  if(el.querySelector('.flitswoord')) kloon.querySelectorAll('.opties').forEach(x=>x.remove());   // vloeiend lezen: zelf lezen is de oefening
  if(Q&&Q.it&&Q.it.dom==='L'&&Q.it.niv<=2) kloon.querySelectorAll('.leestekst').forEach(x=>x.remove());   // zelf lezen is hier de oefening
  // zelf lezen is de oefening (woorden lezen tot en met niveau 3): de stem leest de opdracht, niet de woorden die het kind moet lezen.
  // Van de keuzes blijft alleen het verborgen woord bij een plaatje over (bv. "kip" bij de letterkoppeling); letters en woorden niet.
  if(Q&&Q.it&&Q.it.sub==='woordlezen'&&Q.it.niv<=3){
    kloon.querySelectorAll('.zelflezen').forEach(x=>x.remove());
    kloon.querySelectorAll('.optie,.kp,.vstap').forEach(o=>{ const z=[...o.querySelectorAll('span[style*="clip"]')].map(s=>s.textContent.trim()).join(' '); if(z) o.textContent=z; else o.remove() });
  }
  // keuzes die alleen een leesteken zijn: de stem zegt anders niets ("; . :"). Lees de naam van het leesteken voor.
  const LTNAAM={'.':'punt',',':'komma',':':'dubbele punt',';':'puntkomma','?':'vraagteken','!':'uitroepteken','"':'aanhalingstekens','\'':'apostrof','-':'streepje','(':'haakje','…':'puntje puntje puntje'};
  kloon.querySelectorAll('.optie').forEach(o=>{ const t=o.textContent.trim(); if(/^[^\p{L}\p{N}\s]{1,3}$/u.test(t)) o.textContent=[...t].map(c=>LTNAAM[c]||'').join(' ').trim()||t });
  // keuzes die hetzelfde klinken (kg / kg. / KG, enz / enz.): voorlezen helpt dan niet en verwart. Lees alleen de vraag.
  kloon.querySelectorAll('.opties').forEach(x=>{ const k=[...x.querySelectorAll('.optie')].map(o=>o.textContent.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')); if(k.length>1&&k.every(Boolean)&&new Set(k).size<k.length) x.replaceWith(document.createTextNode(' Kijk goed hoe elke keuze geschreven is. Tik het goede antwoord aan. ')) });
  // spelkeuzes (beeker / beker / bekker) niet voorlezen: de stem verklapt dan welke kort of lang klinkt. Het kind kijkt naar de schrijfwijze (checkronde 17-12)
  const ldNu=Q&&Q.it&&typeof LD!=='undefined'?LD[Q.it.ld]:null;
  if(ldNu&&(ldNu.dom==='S'||/^W\d+\.verwar/.test(ldNu.id||''))) kloon.querySelectorAll('.opties').forEach(x=>{ const k=[...x.querySelectorAll('.optie')].map(o=>o.textContent.trim()); if(k.length>1&&(zegGatWoord(ldNu,Q.it)&&Q.it.antw||k.every(w=>/^[\p{L}'’ -]+$/u.test(w)&&w.split(/\s+/).length<=3))) x.replaceWith(document.createTextNode(' Kijk goed hoe elke keuze geschreven is. Tik het goede woord aan. ')) });
  // vóór de keuzes "Kies een antwoord.": anders klinkt de eerste keuze als het antwoord op de vraag (zelfde als Rekenen, 14-12)
  kloon.querySelectorAll('.opties').forEach(x=>{ if(x.querySelector('.optie')) x.prepend(document.createTextNode(' Kies een antwoord. ')) });
  // eerst spaties tussen blokken en knoppen (anders "voorbeeldDe" of "1Lisa"), daarna elke keuze als eigen zin
  // tabel per rij in een zin: "Judo: dag dinsdag, tijd 18 tot 19 uur." Kopjes alleen bij drie of meer kolommen; de kopregel zelf niet los voorlezen (checkronde 17-12)
  kloon.querySelectorAll('table').forEach(t=>{ const kop=[...t.querySelectorAll('thead th')].map(x=>x.textContent.trim()); const rijen=[...t.querySelectorAll('tbody tr')];
    if(!kop.length||!rijen.length) return;
    const tijdKol=i=>/tijd|vertrek|aankomst|rit|uur|begin|eind|start/i.test(kop[i]||'');   // een cel als 1.45 is alleen een tijd in een tijdkolom
    const zin=rijen.map(r=>{ const c=[...r.children].map((x,i)=>{ const w=x.textContent.trim(); return tijdKol(i)?w.replace(/^([01]?\d|2[0-3])\.([0-5]\d)$/,'$1.$2 uur'):w }); if(c.length<3||c.some(w=>!w)) return c[0]+': '+c.slice(1).filter(Boolean).join(', ')+'. ';
      return c[0]+': '+c.slice(1).map((w,i)=>{ const k=kop[i+1]||''; return (k&&k!==k.toUpperCase()?k.charAt(0).toLowerCase()+k.slice(1):k)+' '+w }).join(', ')+'. ' }).join('');
    t.replaceWith(document.createTextNode(' '+zin)) });
  kloon.querySelectorAll('.staaf').forEach(e=>{ const v=e.previousElementSibling; if(v&&!v.classList.contains('staaf')) v.append('. ') });
  // staafgrafiek per balk: "2021: 420."
  kloon.querySelectorAll('.staaf').forEach(e=>{ const d=[...e.children].map(x=>x.textContent.trim()).filter(Boolean); e.replaceWith(document.createTextNode(' '+d[0]+': '+d.slice(1).join(' ')+'. ')) });
  kloon.querySelectorAll('tr,h2,h3,h4,caption').forEach(e=>e.append('. '));   // tabel per rij en titel als eigen zin voorlezen, niet als één lange zin (zoals BL)
  kloon.querySelectorAll('br').forEach(e=>e.replaceWith(' ')); kloon.querySelectorAll('p,div,h2,h3,h4,button,label,summary,td,th,.nr,.zinnr,.staaf>*').forEach(e=>e.append(' '));
  const tijdVraag=/hoe laat|welke tijd|vertrek|aankom|begint|eindigt|start|\bbus\b|\btrein\b|\brit\b|\buur\b/i.test(kloon.textContent);   // een keuze die alleen een tijd is: alleen bij een tijdvraag
  kloon.querySelectorAll('.optie,.sabstap,li,.kp').forEach(o=>{ o.textContent=' '+o.textContent.replace(/\s+/g,' ').trim().replace(/^([01]?\d|2[0-3])\.([0-5]\d)$/,(m,u,mi)=>tijdVraag?u+'.'+mi+' uur':m).replace(/([?!])?\.?$/,(m,a)=>(a||'.')+' ') });
  // plaatjes (emoji) niet voorlezen: de stem zegt anders de naam van het plaatje én het woord erbij ("kip, kip")
  // bij een leestekenvraag is "puntje puntje puntje" zelf een leesteken (beletselteken): zeg daar "open plek"
  const gat=/leesteken/i.test(kloon.textContent)?' open plek ':' puntje puntje puntje ';
  // telefoonnummer cijfer voor cijfer (anders "zes miljoen ..."); schuine streep in een gedicht of rijtje = pauze
  const telefoon=t=>t.replace(/\b(0\d{1,3})-(\d{6,8})\b/g,(m,a,b)=>[...a].join(' ')+', '+[...b].join(' '));
  // tekens en notaties die een stem verkeerd uitspreekt (checkronde 17-12): kloktijd 8.30 = 8 uur 30, 8–9 = 8 tot 9, pijl, kleiner dan, ca., Gem., ×, CO₂
  const KT='([01]?\\d|2[0-3])\\.([0-5]\\d)';
  const EENH='\\s?(?:km|kg|cm|mm|m|g|l|punten|seconden|procent|euro|%)(?![\\p{L}])';
  const kt=(u,mi)=>u+' uur'+(mi==='00'?'':' '+mi.replace(/^0/,''));
  // kloktijd alleen op een plek waar het zeker een tijd is (witte lijst, keuring 23-12): van-tot, na om/van/tot/vanaf/tussen/rond, of met "uur" erna.
  // Niet bij lokaal 2.14, € 12.50, 3.45 km of 7.45 punten.
  const tekens=t=>t.replace(/\(×\s?([\d.]+)\)/g,'(keer $1)')
    .replace(new RegExp('(^|[^\\d.,])'+KT+'\\s?[–-]\\s?'+KT+'(?!\\d|[.,]\\d|'+EENH+')','g'),(m,v,a,b,c,d)=>v+kt(a,b)+' tot '+kt(c,d))
    .replace(new RegExp('(\\b(?:om|van|vanaf|tot|tussen|rond|voor|na|uiterlijk|sinds)\\s+|\\btijd:\\s*)'+KT+'(?!\\d|[.,]\\d|'+EENH+'|\\s+(?:tot|en)\\s+[\\d.,]+'+EENH+')','gi'),(m,v,a,b)=>v+kt(a,b))
    .replace(new RegExp('(\\d uur(?: \\d+)? (?:en|tot) )'+KT+'(?!\\d|[.,]\\d|'+EENH+')','g'),(m,v,a,b)=>v+kt(a,b))   // tweede tijd na een omgezette tijd (tussen 3.15 en 4.30)
    .replace(new RegExp('(^|[^\\d.,])'+KT+'(?=\\s+tot\\s+\\d{1,2}(?:\\.\\d\\d)?\\s?uur\\b)','g'),(m,v,a,b)=>v+kt(a,b))   // 14.00 tot 15 uur
    .replace(new RegExp('(^|[^\\d.,])'+KT+'\\s?uur\\b','g'),(m,v,a,b)=>v+kt(a,b))
    .replace(/(\d+ uur(?: \d+)?) uur\b/g,'$1')
    .replace(/(\d)( uur(?: \d+)?)?\s?–\s?(?=\d)/g,(m,a,b)=>a+(b||'')+' tot ').replace(/(\d+ uur) tot (\d+) uur\b/g,'$1 tot $2 uur')
    .replace(/\s*→\s*(?=\d+\.\s)/g,'. ').replace(/\s*→\s*/g,' naar ').replace(/\s<\s/g,' kleiner dan ').replace(/\s>\s/g,' groter dan ')
    .replace(/\bca\.\s/gi,'ongeveer ').replace(/\bgem\.\s/gi,'gemiddelde ').replace(/\bvolw\.(?=\s*\+)/g,'volwassenen').replace(/\bkind\.\)/g,'kinderen)').replace(/\s×\s/g,' keer ').replace(/co₂/gi,'CO2').replace(/(\d)\+(?=[\s.:,)])/g,'$1 plus').replace(/\s=\s/g,' is ');
  // spellingdictee in een zin: de stem zegt het woord op de open plek, de hulp tussen haakjes (lep_l) leest ze niet voor
  let tekst=kloon.textContent;
  if(ldNu&&Q.it.antw&&zegGatWoord(ldNu,Q.it)) tekst=tekst.replace(/(?:_{2,}|…+)\s*(?:\([^)]*\))?/,(m,i,s)=>{ const w=String(Q.it.antw).replace(/<[^>]+>/g,''); return ' '+(/(?:^|[.?!:]\s*["“„]?)\s*$/.test(s.slice(0,i))?w.charAt(0).toUpperCase()+w.slice(1):w)+(!/\s$/.test(m)&&/\p{L}/u.test(s.charAt(i+m.length))?'':' ') });   // alleen plakken als er direct na de streepjes een letter staat (nieuw___e); anders een spatie (keuring 23-12)
  tekst=tekst.replace(/(…+|_{2,})(\p{L}{1,2})(?=[^\p{L}]|$)/gu,'$1');   // niet ingevuld: een los achtervoegsel (…e) niet voorlezen, anders hoor je een losse letter (keuring 23-12 r4)
  if(ldNu&&Q.it.antw&&/^S2\.(ngnk|eiij|auou|dteind|gcheind)$/.test(ldNu.id||'')) tekst=tekst.replace(/Kijk naar het plaatje:/,'Kijk naar het plaatje: '+String(Q.it.antw)+'.');   // het woord bij het plaatje zeggen (een plaatje kan meer woorden zijn)
  return tekens(telefoon(tekst)).replace(/bij\s*(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+\s*\?/gu,'bij het plaatje?').replace(/\b(\d+) min\b/g,'$1 minuten').replace(/\b(\d+) u\b(?= \d)/g,'$1 uur').replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,' ').replace(/…+|_{2,}|~(?=\s|$|["”.,:])/g,(m,i,s)=>m!=='~'||/(?:^|[\s"“„])$/.test(s.slice(Math.max(0,i-1),i))?gat:m).replace(/\s\/\s/g,', ').replace(/\s+([.?!,:])/g,'$1').replace(/([.?!:])(?:\s*\.)+/g,'$1').replace(/\s+/g,' ').trim();
}
function stopVoorlezen(){ try{ aoedeStop() }catch(e){} try{ if(STEM.audio){ STEM.audio.pause(); STEM.audio=null } }catch(e){} try{ speechSynthesis.cancel() }catch(e){} STEM.bezig=false }
const bezigMetVoorlezen=()=>STEM.bezig||AOEDE.bezig||!!(window.speechSynthesis&&speechSynthesis.speaking);
// dictee: één woord of zin uitspreken (rustig tempo)
// dictee: rustiger dan gewoon voorlezen. Stem Aoede (aoede.js), anders de stem van het apparaat.
function spreek(t){ stopVoorlezen(); const r=Math.min(t.length>120?.9:.8,leesTempo()); aoedeLees([{taal:'nl',t}],{tempo:r,aoedeTempo:Math.max(.75,Math.min(1,r+.05)),stem:()=>_stem||besteStem()}) }
function voorlezen(){
  if(bezigMetVoorlezen()){ stopVoorlezen(); return }
  const t0=voorleesTekst(); if(!t0) return; const t=t0+twijfelVoorlees();   // Zeker/Twijfel uitleggen (Sander 28-12)
  // stem Aoede (aoede.js); zinnen die niet lukken leest het apparaat voor
  aoedeLees([{taal:'nl',t}],{tempo:leesTempo(),aoedeTempo:roosTempo(),stem:()=>_stem||besteStem()});
}
const STEM_SLEUTEL='ton-stem';
// ----- stem van het apparaat: altijd een Nederlandse (nl-NL) stem, rustig tempo -----
// Veel apparaten hebben ook een Vlaamse stem (nl-BE, bv. "Ellen" op iPad/Mac, "Arnaud"/"Dena" in Edge). Die kwam vaak als eerste
// uit de lijst. We geven daarom elke stem punten en kiezen de beste uit Nederland. Chrome laadt de stemmen pas na een moment in.
const STEM_VL=/belg|vlaams|flemish|ellen|arnaud|dena\b/i;
const STEM_GEK=/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
function stemScore(v){
  const lang=String(v.lang||'').replace('_','-').toLowerCase(), naam=String(v.name||'');
  if(!/^nl/.test(lang)&&!/dutch|nederlands/i.test(naam)) return -1;
  if(STEM_GEK.test(naam)) return -1;   // zing- en grapstemmen van de Mac (Bells, Organ, Cellos...): klinken als muziek, nooit kiezen
  let p=10;
  if(lang==='nl-nl') p+=100; else if(lang!=='nl-be') p+=40;
  if(lang==='nl-be'||STEM_VL.test(naam)) p-=8;     // Vlaams: alleen als er niets anders is
  if(/natural|online|neural|premium|enhanced|verbeterd/i.test(naam)) p+=25;     // Edge/Safari: de mooiere stemmen
  if(/google/i.test(naam)) p+=20;                                               // Chrome en Chromebook: "Google Nederlands"
  if(/xander|claire|fenna|colette|maarten|laura|frank|hanna|ruben/i.test(naam)) p+=8;
  return p;
}
let _stem=null, _stemGezocht=false;
function besteStem(){
  if(!('speechSynthesis' in window)) return null;
  const lijst=speechSynthesis.getVoices()||[]; if(!lijst.length) return null;
  let beste=null, top=-1; lijst.forEach(v=>{ const p=stemScore(v); if(p>top){ top=p; beste=v } });
  _stemGezocht=true; _stem=top>=0?beste:null; return _stem;
}
function stemmenKlaar(){
  return new Promise(ok=>{
    if(!('speechSynthesis' in window)) return ok(null);
    if(speechSynthesis.getVoices().length) return ok(besteStem());
    let klaar=false; const af=()=>{ if(klaar) return; klaar=true; ok(besteStem()) };
    try{ speechSynthesis.addEventListener('voiceschanged',af,{once:true}) }catch(e){}
    setTimeout(af,1200);
  });
}
try{ if('speechSynthesis' in window){ speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged',()=>{ _stem=null; besteStem() }) } }catch(e){}
// tempo: groep 3–4 (niveau 1–2) het rustigst, daarna iets sneller. Met de knop 🐢 kan het nog langzamer.
const leesLangzaam=()=>{ try{ if(typeof S!=='undefined'&&S&&S.leesLangzaam!==undefined) return !!S.leesLangzaam; return localStorage.getItem(STEM_SLEUTEL+'-langzaam')==='1' }catch(e){ return false } };
function zetLeesLangzaam(aan){
  try{ if(typeof S!=='undefined'&&S){ S.leesLangzaam=aan; bewaar(false) } }catch(e){}
  try{ localStorage.setItem(STEM_SLEUTEL+'-langzaam',aan?'1':'0') }catch(e){}
  const b=document.getElementById('tempoKnop'); if(b){ b.textContent=aan?'🐢 Langzaam':'🐇 Gewoon tempo'; b.classList.toggle('aan',aan) }
  if(bezigMetVoorlezen()){ stopVoorlezen(); setTimeout(()=>{ try{ voorlezen() }catch(e){} },150) }
}
function leesNiveau(){ try{ if(typeof Q!=='undefined'&&Q&&Q.it&&Q.it.niv) return Q.it.niv; if(typeof S!=='undefined'&&S&&S.niv) return S.niv }catch(e){} return 6 }
function leesTempo(){ const n=leesNiveau(); const t=n<=2?.75:n<=4?.85:.95; return leesLangzaam()?Math.round(t*.8*100)/100:t }
// serverstem (Google Aoede): dezelfde verhouding, maar die stem praat van zichzelf al rustiger
const roosTempo=()=>Math.max(.7,Math.min(1,leesTempo()+.1));
function zinnen(t){ return String(t).replace(/([.!?])\s+/g,'$1\n').split('\n').map(z=>z.trim()).filter(Boolean) }   // alleen bij punt + spatie: 1.000 blijft heel
function apparaatStem(t,tempo){
  if(!('speechSynthesis' in window)){ melding('Voorlezen werkt niet in deze browser.'); return }
  const s=window.speechSynthesis; s.cancel();
  const r=tempo||leesTempo();
  STEM.bezig=true;
  stemmenKlaar().then(stem=>{
    if(!STEM.bezig) return;   // intussen gestopt
    STEM.bezig=false;
    // zin voor zin: geeft een korte rustpauze en voorkomt dat Chrome lange teksten halverwege afbreekt
    zinnen(t).forEach(z=>{ const u=new SpeechSynthesisUtterance(z); u.lang=stem?stem.lang:'nl-NL'; if(stem) try{ u.voice=stem }catch(e){} u.rate=r; u.pitch=1; s.speak(u) });
  });
}
async function stemSleutel(t){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('roos|'+t)); return [...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('') }
async function stemRoos(t){
  if(STEM.uit||!DATA_ENDPOINT_URL||t.length>400||!window.crypto||!crypto.subtle) return false;
  try{
    const k=await stemSleutel(t), url='https://stem.taal-op-niveau.local/'+k; let blob=null, cache=null;
    try{ cache=await caches.open('ton-stem'); const hit=await cache.match(url); if(hit) blob=await hit.blob() }catch(e){}
    if(!blob){
      const j=await fetch(DATA_ENDPOINT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({actie:'tts',tekst:t})}).then(r=>r.json());
      if(!j.ok||!j.audio){ if(j.uit||j.op||/Onbekende actie/i.test(j.fout||'')){ STEM.uit=true; if(j.uit){ STEM.actief=false; try{ localStorage.removeItem('ton-stem-actief') }catch(e){} } } return false }
      const bin=atob(j.audio), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
      blob=new Blob([u8],{type:j.mime||'audio/mpeg'});
      try{ if(cache) await cache.put(url,new Response(blob.slice(0),{headers:{'Content-Type':blob.type}})) }catch(e){}
    }
    if(!STEM.bezig) return true;   // intussen gestopt
    const a=new Audio(URL.createObjectURL(blob)); STEM.audio=a; try{ a.preservesPitch=true; a.playbackRate=roosTempo() }catch(e){} a.onended=()=>{ STEM.bezig=false; STEM.audio=null };
    await a.play(); if(!STEM.actief){ STEM.actief=true; try{ localStorage.setItem('ton-stem-actief','1') }catch(e){} } return true;
  }catch(e){ return false }
}
// ----- docent: voorleesstem aan/uit en verbruik -----
async function docStem(aan){
  if(DOC.data&&DOC.data.lokaal){ melding('Dit werkt alleen met de server.'); return }
  try{ DOC.stem=await api('steminstelling',Object.assign({docentcode:DOC.code},aan===undefined?{}:{aan})); if(aan!==undefined){ STEM.uit=!aan } go('docentStem') }
  catch(e){ melding(/Onbekende actie/i.test(e.message)?'De server kent dit nog niet. Meld het via info@op-niveau.nl.':esc(e.message)) }
}
SCHERMEN.docentStem=function(){
  const s=DOC.stem||{}; const pct=s.max?Math.round(100*s.gebruikt/s.max):0;
  return `<div class="wrap smal"><div class="top"><h1>Voorleesstem</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button></div><div class="kaart">
   <p style="margin-top:0">Status: <b>${!s.ingesteld?'nog niet ingesteld':s.aan?'aan (stem van Google, Aoede)':'uit (stem van het apparaat)'}</b></p>
   ${s.ingesteld?`<p>Verbruik deze maand: <b>${s.gebruikt} van ${s.max}</b> tekens (${pct}%).</p>${balk(pct,'var(--knop)')}<p class="zacht klein">Is het maximum bereikt, dan leest de app voor met de stem van het apparaat. Een zin die al eens is voorgelezen, kost op hetzelfde apparaat geen tekens meer.</p>`:
   `<p class="zacht">De stem van de server is nog niet ingesteld. Tot die tijd leest de app voor met de stem van het apparaat. Meld het via info@op-niveau.nl.</p>`}
   ${s.fout?`<p class="zacht klein">Laatste melding van de stem van de server: ${esc(s.fout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start">${s.ingesteld?(s.aan?`<button class="knop zacht" onclick="docStem(false)">Stem uitzetten</button>`:`<button class="knop" onclick="docStem(true)">Stem aanzetten</button>`):''}<button class="knop zacht" onclick="docStem()">Vernieuwen</button></div></div></div>`;
};
