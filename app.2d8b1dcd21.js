// ===== Op Niveau-app (App Store en Google Play) · © 2026 Op Niveau =====
// De winkel-app zet "OpNiveauApp" in de user-agent. Dan: geen uitleg over het beginscherm, geen betaalknoppen (inStoreApp),
// een knop terug naar alle vakken, en na het koppelen terug naar op-niveau.nl (zo koppelt één link alle vakken achter elkaar).
// Ook vanaf het startscherm op op-niveau.nl/app in de browser (?schil=1): knop terug, voortgang mee terug, Slimme Start.
// Zelfde bestand in Rekenen, Taal, Topo en Typen. Wat per vak anders is, staat in OPN_VAK (src/opnvak.js).
const OPN_APP = /OpNiveauApp/.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');
const OPN_START = 'https://op-niveau.nl/app/?winkel=1';
const OPN_SCHIL = OPN_APP || (() => { try {
  if (/[?&]schil=1/.test(location.search)) sessionStorage.setItem('opn-schil', '1');
  return sessionStorage.getItem('opn-schil') === '1';
} catch (e) { return false; } })();
const OPN_TERUG = (() => { try {
  const t = new URLSearchParams(location.search).get('terug') || '';
  if (/^https:\/\/op-niveau\.nl\/[^\s<>"']*$/.test(t)) sessionStorage.setItem('opn-terug', t);
  return sessionStorage.getItem('opn-terug') || '';
} catch (e) { return ''; } })();
// ?koppelen=1: de app opent dit vak om een koppelcode in te typen (knop op het startscherm van de app)
let OPN_KOPPELEN = OPN_APP && (() => { try { return /[?&]koppelen=1/.test(location.search); } catch (e) { return false; } })();
// Slimme Start (?slim=15): meteen oefenen, een kwartier lang. Daarna terug naar alle vakken.
// Slimme Start voor alle vakken bestaat uit twee delen van 10 minuten: ?slim=10&deel=herhaal&volgend=Taal (eerst herhalen in dit vak),
// daarna via het startscherm ?slim=10&deel=nieuw in een ander vak (nieuwe stof).
(() => { try {
  const q = new URLSearchParams(location.search), m = /^\d+$/.exec(q.get('slim') || '');
  if (m) {
    sessionStorage.setItem('opn-slim-tot', String(Date.now() + Math.min(30, Math.max(5, +m[0])) * 60000)); sessionStorage.setItem('opn-slim-start', '1');
    const deel = q.get('deel'), volgend = q.get('volgend') || '';
    if (deel === 'herhaal' || deel === 'nieuw') sessionStorage.setItem('opn-slim-deel', deel); else sessionStorage.removeItem('opn-slim-deel');
    if (deel === 'herhaal' && /^[A-Za-z &]{2,30}$/.test(volgend)) sessionStorage.setItem('opn-slim-volgend', volgend); else sessionStorage.removeItem('opn-slim-volgend');
  }
} catch (e) { } })();
const opnSlimDeel = () => { try { return sessionStorage.getItem('opn-slim-deel') || ''; } catch (e) { return ''; } };
const opnSlimVolgend = () => { try { return sessionStorage.getItem('opn-slim-volgend') || ''; } catch (e) { return ''; } };
const opnSlimTot = () => { try { return +sessionStorage.getItem('opn-slim-tot') || 0; } catch (e) { return 0; } };
// Gratis instaptoets (?test=1, vanaf het startscherm bij een vak dat nog niet open is): zonder account één keer per vak
// per apparaat de instaptoets (Typen: de proefles). Daarna gaat het vak dicht: uitslag en "vraag je ouder om te koppelen".
// Er gaat niets naar de server; de uitslag (alleen getallen) staat in localStorage 'opn-test-<vak>'. Zie OPN_VAK.test.
let OPN_TEST = OPN_SCHIL && (() => { try {
  if (/[?&]test=1/.test(location.search)) sessionStorage.setItem('opn-test', '1');
  return sessionStorage.getItem('opn-test') === '1';
} catch (e) { return false; } })();
const opnTestSleutel = () => 'opn-test-' + (typeof OPN_VAK !== 'undefined' ? OPN_VAK.id : '');
function opnTestUitslag() { try { return JSON.parse(localStorage.getItem(opnTestSleutel()) || 'null'); } catch (e) { return null; } }
// true: dit scherm is overgenomen door de instaptoets (beginnen of het dichte vak)
function opnTestStap(scherm) {
  const T = typeof OPN_VAK !== 'undefined' && OPN_VAK.test;
  if (!T || typeof document === 'undefined' || !document.body) return false;
  if (T.heeftAccount()) { if (OPN_TEST) { OPN_TEST = false; try { sessionStorage.removeItem('opn-test'); } catch (e) { } } return false; }
  if (scherm === 'gezinKoppel') return false;   // koppelen mag altijd: dan vervangt het account de test
  // gewone browser zonder startscherm: de voorpagina en inloggen blijven gewoon bereikbaar (bijvoorbeeld voor de ouder)
  if (!OPN_SCHIL && ['voorpagina', 'welkom', 'inloggen', 'installeren', 'kopen'].includes(scherm)) return false;
  if (!T.isTest()) {
    if (!OPN_TEST) return false;
    if (!opnTestUitslag()) { setTimeout(() => T.start(), 0); return true; }
    opnTestDicht(); return true;                  // de test is op dit apparaat al gedaan
  }
  if (T.klaar() && !opnTestUitslag()) {
    const u = T.uitslag(); u.t = Date.now();
    try { localStorage.setItem(opnTestSleutel(), JSON.stringify(u)); } catch (e) { }
    if (scherm === T.uitslagScherm) return false;   // eerst de gewone uitslag van de toets laten zien
  }
  if (opnTestUitslag()) { opnTestDicht(); return true; }
  if (!T.mag(scherm)) { setTimeout(() => T.start(), 0); return true; }
  return false;
}
function opnTestDicht() {
  const u = opnTestUitslag() || {}, naam = OPN_VAK.naam || '', wat = OPN_VAK.test.wat || 'instaptoets', el = document.getElementById('app') || document.body;
  const esc2 = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const delen = (u.delen || []).map(([d, n]) => '<li style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;border-bottom:1px solid rgba(12,29,72,.1)"><span>' + esc2(d) + '</span><b>' + (typeof n === 'number' ? 'niveau ' + n : esc2(n || '–')) + '</b></li>').join('');
  el.innerHTML = '<div style="max-width:560px;margin:28px auto 90px;padding:0 16px"><div style="background:#fff;border:1px solid rgba(12,29,72,.12);border-radius:18px;padding:24px 20px;text-align:center;box-shadow:0 6px 24px rgba(12,29,72,.08);color:#0C1D48">' +
    '<div style="font:700 12px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C8651A">Gratis ' + wat + '</div>' +
    '<h2 style="margin:10px 0 14px">' + (u.t ? 'Je ' + wat + ' voor ' + esc2(naam) + ' is klaar!' : 'Je hebt de ' + wat + ' voor ' + esc2(naam) + ' al gedaan') + '</h2>' +
    (u.n ? '<div style="display:inline-grid;place-items:center;width:110px;height:110px;border-radius:50%;border:10px solid #F28C28;font:800 40px/1 system-ui,sans-serif">' + u.n + '</div><p style="margin:8px 0 0"><b>Jij zit op niveau ' + u.n + '</b> van de 12 niveaus.</p>' : '') +
    (delen ? '<ul style="list-style:none;padding:0;margin:16px auto;max-width:340px;text-align:left">' + delen + '</ul>' : '') +
    '<p style="margin:16px 0 6px">Wil je verder oefenen op jouw niveau? Vraag je ouder of verzorger om ' + esc2(naam) + ' te koppelen.</p>' +
    (OPN_APP ? '' : '<p style="margin:0 0 6px;font-size:15px;color:#4A5578">Voor ouders: op <a href="https://op-niveau.nl/" style="color:#0C1D48;font-weight:700">op-niveau.nl</a> kunt u alle vakken 7 dagen gratis proberen.</p>') +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button type="button" id="opnTestKoppel" style="font:700 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:0;background:#F28C28;color:#0C1D48;cursor:pointer">Ik heb een koppelcode</button>' +
    '<a id="opnTestTerug" href="' + esc2(opnStartUrl()) + '" style="font:700 16px/48px system-ui,sans-serif;min-height:48px;border-radius:12px;border:2px solid #0C1D48;color:#0C1D48;text-decoration:none">← Alle vakken</a></div>' +
    '<p style="margin:14px 0 0;font-size:14px;color:#4A5578">De gratis ' + wat + ' kun je één keer per vak doen.</p></div></div>';
  const k = document.getElementById('opnTestKoppel'); if (k) k.onclick = () => { if (typeof go === 'function') go('gezinKoppel'); };
  const a = document.getElementById('opnAlle'); if (a) a.hidden = true;
  window.scrollTo(0, 0);
}
// Het adres van het startscherm, met de voortgang van dit vak erbij (alleen getallen: niveau, procent, per onderdeel).
function opnStartUrl() {
  let u = OPN_APP ? OPN_START : 'https://op-niveau.nl/app/';
  if (location.hostname === 'raw.githack.com') u = 'https://raw.githack.com/Groefsema1984/doorsturen-op-niveau/claude/project-thread-jfgxyj/app/index.html';   // alleen de testlink
  try {
    const v = typeof OPN_VAK !== 'undefined' && OPN_VAK.voortgang && OPN_VAK.voortgang();
    if (v && v.d) u += (u.indexOf('?') > -1 ? '&' : '?') + 'vg=' + [OPN_VAK.id, v.n || 0, Math.round(v.p || 0), v.d.map(x => Math.max(0, Math.min(100, Math.round(x || 0)))).join('.'), Math.max(0, Math.min(999, Math.round(v.h || 0)))].join('~');
  } catch (e) { }
  return u;
}
// na het koppelen (of als dit apparaat al gekoppeld was): terug naar de koppelpagina op op-niveau.nl voor het volgende vak
function opnNaKoppelen() { if (!OPN_TERUG) return false; try { sessionStorage.removeItem('opn-terug'); } catch (e) { } location.href = OPN_TERUG; return true; }
// knop "Alle vakken" (in de winkel-app en vanaf het startscherm, alleen op het beginscherm van het vak).
// reclame: dit scherm is de voorpagina of het koopscherm van het vak (standaard: schermnaam 'voorpagina' of 'kopen').
function opnKnop(scherm, reclame) {
  if (opnTestStap(scherm)) return;
  if (!OPN_SCHIL || typeof document === 'undefined' || !document.body) return;
  if (OPN_KOPPELEN && scherm !== 'gezinKoppel') {
    OPN_KOPPELEN = false;
    const al = typeof S !== 'undefined' && S && S.gezin;
    if (al && opnNaKoppelen()) return;   // al gekoppeld: meteen terug
    if (!al && typeof go === 'function') { setTimeout(() => go('gezinKoppel'), 0); return; }
  }
  if (OPN_APP) {
    // de voorpagina en het koopscherm van een vak (met prijzen en aanmelden) horen niet in de winkel-app: terug naar alle vakken
    if (reclame === undefined ? (scherm === 'voorpagina' || scherm === 'kopen') : reclame) { location.replace(OPN_START); return; }
    // winkelregels: geen links naar prijzen, het ouderportaal of aanmelden, ook niet in het menu of de voettekst
    document.querySelectorAll('a[href]').forEach(l => { if (/prijzen|account\.html|aanmelden|kopen/.test(l.getAttribute('href') || '')) l.style.display = 'none'; });
  }
  // Slimme Start: zodra het kind op het beginscherm van het vak is (ingelogd), meteen beginnen (herhalen of slim oefenen)
  try {
    if (scherm === 'home' && sessionStorage.getItem('opn-slim-start') && typeof OPN_VAK !== 'undefined' && OPN_VAK.slim) {
      sessionStorage.removeItem('opn-slim-start');
      const herhaal = opnSlimDeel() === 'herhaal' && OPN_VAK.herhaal;
      setTimeout(() => herhaal ? OPN_VAK.herhaal() : OPN_VAK.slim(), 0);
    }
  } catch (e) { }
  let a = document.getElementById('opnAlle');
  if (!a) {
    a = document.createElement('a'); a.id = 'opnAlle'; a.textContent = '← Alle vakken';
    a.style.cssText = 'position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;background:#0C1D48;color:#fff;font:700 15px/1 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    a.onclick = () => { a.href = opnStartUrl(); };
    document.body.appendChild(a);
  }
  a.href = opnStartUrl();
  a.hidden = !['home', 'welkom', 'voorpagina', 'instapIntro'].includes(scherm);
  opnSlimBalk();
}
// Knopje rechtsboven tijdens Slimme Start: hoeveel minuten nog, daarna terug naar alle vakken (of door naar deel 2).
function opnSlimBalk() {
  const tot = opnSlimTot(); let b = document.getElementById('opnSlim');
  if (!tot) { if (b) b.hidden = true; return; }
  const deel = opnSlimDeel(), volgend = opnSlimVolgend();
  const klaarUrl = () => { const u = opnStartUrl(); return volgend ? u + (u.indexOf('?') > -1 ? '&' : '?') + 'verder=1' : u; };
  if (!b) {
    b = document.createElement('a'); b.id = 'opnSlim'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:61;background:#F28C28;color:#0C1D48;font:700 15px/1.2 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25);max-width:70vw';
    b.onclick = e => { if (Date.now() < opnSlimTot()) { e.preventDefault(); return; } b.href = klaarUrl(); try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); } catch (x) { } };
    document.body.appendChild(b);
    setInterval(opnSlimBalk, 20000);
  }
  b.hidden = false;
  const rest = Math.ceil((tot - Date.now()) / 60000);
  const wat = deel === 'herhaal' ? 'Deel 1 · herhalen' : deel === 'nieuw' ? 'Deel 2 · nieuwe stof' : 'Slimme Start';
  if (rest > 0) { b.textContent = '⏱ ' + wat + ' · nog ' + rest + ' min'; b.removeAttribute('href'); b.style.pointerEvents = 'none'; b.style.opacity = '.92'; }
  else {
    b.textContent = volgend ? '✓ Deel 1 klaar! Door naar deel 2: ' + volgend : deel === 'nieuw' ? '✓ Klaar voor vandaag! Terug naar alle vakken' : '✓ Kwartier geoefend! Terug naar alle vakken';
    b.href = klaarUrl(); b.style.pointerEvents = 'auto'; b.style.opacity = '1';
  }
}

// ===== Master-ontwikkelaarsinlog van Op Niveau (in alle apps precies hetzelfde bestand) =====
// Eén persoonlijke code die in elke app alles opent: alle niveaus en levels, alles bekijken, het docentscherm.
// - In de app staat alleen een PBKDF2-hash van de code (SHA-256, 310.000 rondes, eigen zout). De code zelf staat nergens.
// - Intypen kan in elk docent-inlogveld. Daarna blijft dit apparaat ontgrendeld (localStorage 'gs-master').
//   Alle apps op groefsema1984.github.io delen die opslag: één keer inloggen opent ze allemaal.
// - Leerlinggegevens blijven op de server beveiligd: daar staat dezelfde code als scripteigenschap MASTER_CODE.
// - Nieuwe code? node tools/masterhash.js "nieuwe code" en vervang GS_MASTER hieronder in elke app.
const GS_MASTER = { zout:'cd0ea45b5a7fc373660cf7e7f7a0a674', rondes:310000, hash:'7edf4482ebf8427da9021ae98b87919051721583c9256b03bd2612738a856c68' };
const GS_MASTER_KEY = 'gs-master';
const gsMasterNorm = c => String(c||'').trim().toLowerCase();
async function gsMasterCheck(code){
  try{
    const c=gsMasterNorm(code); if(!c||!(window.crypto&&crypto.subtle)) return false;
    const zout=new Uint8Array(GS_MASTER.zout.match(/../g).map(h=>parseInt(h,16)));
    const sleutel=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:zout,iterations:GS_MASTER.rondes},sleutel,256);
    return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')===GS_MASTER.hash;
  }catch(e){ return false }
}
// code op dit apparaat (alleen gezet na een geslaagde controle)
const gsMasterCode = () => { try{ return localStorage.getItem(GS_MASTER_KEY)||'' }catch(e){ return '' } };
const gsMaster = () => !!gsMasterCode();
// controleert de code; klopt hij, dan wordt dit apparaat ontgrendeld en geeft hij true
async function gsMasterIn(code){
  if(!await gsMasterCheck(code)) return false;
  try{ localStorage.setItem(GS_MASTER_KEY,gsMasterNorm(code)) }catch(e){}
  return true;
}
// vergrendelt dit apparaat weer (in alle apps tegelijk)
function gsMasterUit(){ try{ localStorage.removeItem(GS_MASTER_KEY) }catch(e){} }

// Taal op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Taal op Niveau · kern: instellingen, hulpfuncties, staat, opslag en synchronisatie =====
// Zusje van Rekenen op Niveau: dezelfde opbouw (12 niveaus, 4 domeinen, instaptoets, adaptief oefenen, taaltoets),
// maar met eigen opslag-sleutels, zodat beide apps naast elkaar op hetzelfde apparaat (en dezelfde website) werken.
const TON_SERVER = "https://script.google.com/macros/s/AKfycbxNjvWWFi4xko4jLYir5TwT_I_bhh-DnLx7gWdl4HPxm6nqgyAD6_ZykpgL1HOnL67o/exec";   // de Google Apps Script web-app van Taal op Niveau (Sheet "Taal op Niveau – resultaten")
const DATA_ENDPOINT_URL = (typeof window!=="undefined"&&"TON_ENDPOINT" in window)?String(window.TON_ENDPOINT||""):TON_SERVER;   // window.TON_ENDPOINT='' geeft testmodus (alleen op dit apparaat)
const BOUW = '2d8b1dcd21';
const APP_NAAM = 'Taal op Niveau';
// Groepen en klassen. Vanaf klas 1 met schooltype: dat bepaalt start van de instaptoets en het doelniveau.
const GROEPEN = ['groep 3','groep 4','groep 5','groep 6','groep 7','groep 8'];
const SCHOOLTYPEN = [{id:'vmbo',jaren:4,start:4,doel:8},{id:'havo',jaren:5,start:5,doel:11},{id:'vwo',jaren:6,start:6,doel:12}];
const KLASSEN = GROEPEN.concat(...SCHOOLTYPEN.map(t=>Array.from({length:t.jaren},(_,i)=>`klas ${i+1} ${t.id}`)));
const VER = 2;                            // versie van de opgeslagen staat (zelfde nummering als de rekenapp)
// Ontwikkelaarsmodus (ontgrendeld met de docentcode): eigen opslag, niets naar de server, telt niet mee in statistieken.
// Testlink voor Sander: alleen op raw.githack.com of lokaal, nooit op de echte site. ?proef=3 (of 4, 5 ...): de ontwikkelaarsmodus
// gaat aan met een nieuw profiel in die groep, en het ontwikkelaarsscherm opent (instaptoets starten, alle vragen per niveau).
// In de ontwikkelaarsmodus gaat er niets naar de server.
(()=>{ try{ const m=location.search.match(/[?&]proef=(\d+)/); if(!m||!/^(raw\.githack\.com|127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
  localStorage.setItem('taalniveau-dev','1'); sessionStorage.setItem('proef-groep',m[1]) }catch(e){} })();
const DEV_VLAG='taalniveau-dev', DEV = (()=>{ try{ const v=localStorage.getItem(DEV_VLAG); return v==='1'||(v===null&&gsMaster()) }catch(e){ return false } })();   // master-inlog (master.js): standaard aan
const KEY = DEV ? 'taalniveau-dev-staat' : 'taalniveau-v1';
const OUTBOX = 'taalniveau-outbox';
const IDLE_MS = 90*1000;

// ref = het referentieniveau taal waar het niveau op aansluit (Referentiekader taal: 1F, 2F, 3F, 4F).
// Voor groep 3–6 bestaan geen referentieniveaus; daar staat de groep. 1F = fundamenteel niveau eind groep 8,
// 2F = streefniveau eind groep 8 en fundamenteel eind vmbo, 3F = eind havo, 4F = eind vwo.
// De niveaus zijn nog niet statistisch geijkt: de app zegt "oefent op 2F-niveau", niet "heeft 2F".
const NIVEAUS = [
  {n:1,ref:'Groep 3',titel:'Leren lezen en schrijven',     sub:'Letters en klanken, korte woorden, eerste zinnen, hoofdletter en punt'},
  {n:2,ref:'Groep 4',titel:'Vlot lezen, goed spellen',     sub:'ei en ij, au en ou, lange en korte klanken, vragen bij een tekst'},
  {n:3,ref:'Groep 5',titel:'Lezen om te leren',           sub:'Verdubbelen en verenkelen, woordsoorten, hoofdzaak van een tekst'},
  {n:4,ref:'Groep 6',titel:'Op weg naar 1F',              sub:'Werkwoorden spellen, persoonsvorm en onderwerp, verwijswoorden'},
  {n:5,ref:'1F',titel:'Basis op orde',                    sub:'Fundamenteel taalniveau: lezen, woordenschat, spelling en zinsbouw'},
  {n:6,ref:'2F',titel:'Streefniveau groep 8',             sub:'Tekstverbanden, zinsdelen, werkwoordspelling in alle tijden'},
  {n:7,ref:'2F',titel:'Stevig 2F',                        sub:'Tekstsoorten, feit en mening, voorzetsels en verwijzingen'},
  {n:8,ref:'2F',titel:'Niveau 2F',                        sub:'Alle onderdelen van 2F door elkaar: eindniveau vmbo'},
  {n:9,ref:'2F → 3F',titel:'Op weg naar 3F',              sub:'Argumentatie, tekststructuren, formuleren en stijl'},
  {n:10,ref:'3F',titel:'3F in aanloop',                   sub:'Betogen analyseren, verwarwoorden, zinsontleding'},
  {n:11,ref:'3F',titel:'3F-eindniveau havo',              sub:'Samenvatten, drogredenen, publieksgericht schrijven'},
  {n:12,ref:'4F',titel:'4F-eindniveau vwo',               sub:'Complexe betogen, precisie, academisch taalgebruik'}
];
// subdomeinen (onderdelen): het wiel op de domeinpagina heeft per onderdeel een ring per niveau
const SUBDOMEINEN = {
  L:[{id:'woordlezen',naam:'Woorden en zinnen lezen'},{id:'letterlijk',naam:'Letterlijk begrijpen'},{id:'afleiden',naam:'Tussen de regels'},{id:'hoofdzaak',naam:'Hoofdzaak en structuur'},{id:'verbanden',naam:'Verwijs- en signaalwoorden'},{id:'kritisch',naam:'Doel, mening en argumenten'},{id:'schema',naam:'Schema\'s, tabellen en grafieken'},{id:'luisteren',naam:'Luisteren'},{id:'fictie',naam:'Fictie en literatuur'}],
  W:[{id:'betekenis',naam:'Woordbetekenis'},{id:'context',naam:'Woord in de zin'},{id:'relaties',naam:'Synoniemen en tegenstellingen'},{id:'vorming',naam:'Woordvorming'},{id:'figuurlijk',naam:'Uitdrukkingen'},{id:'schooltaal',naam:'Schooltaal en vaktaal'}],
  S:[{id:'klanken',naam:'Klanken en letters'},{id:'regels',naam:'Spellingregels'},{id:'werkwoorden',naam:'Werkwoordspelling'},{id:'leestekens',naam:'Hoofdletters en leestekens'},{id:'leenwoorden',naam:'Leenwoorden en lastige woorden'}],
  Z:[{id:'zinsbouw',naam:'Zinsbouw'},{id:'woordsoorten',naam:'Woordsoorten'},{id:'zinsdelen',naam:'Zinsdelen'},{id:'formuleren',naam:'Formuleren en stijl'},{id:'schrijven',naam:'Tekst schrijven'},{id:'mondeling',naam:'Spreken en gesprekken'}]
};
// Startniveau van de instaptoets: groep 3 = Niveau 1 … groep 8 = Niveau 6; vwo klas 1 = Niveau 7 … klas 6 = Niveau 12.
// havo start één niveau lager, vmbo twee. Het doelniveau (eindniveau) hangt af van het schooltype.
function startNiveau(klas){ const k=String(klas||''); const g=k.match(/^groep (\d)/); if(g) return +g[1]-2;
  const m=k.match(/^klas (\d) (\w+)/); if(m){ const t=SCHOOLTYPEN.find(x=>x.id===m[2])||SCHOOLTYPEN[2]; return Math.min(t.doel,t.start+ +m[1]) } return 5 }
function doelNiveau(klas){ const m=String(klas||'').match(/^klas \d (\w+)/); return m?(SCHOOLTYPEN.find(x=>x.id===m[1])||{doel:12}).doel:12 }
const STARTNIVEAU_KLAS = Object.fromEntries(KLASSEN.map(k=>[k,startNiveau(k)]));
function migreer(st){ if(st&&typeof st==='object'&&!st.ver) st.ver=VER; return st }
const DOMEINEN = [
  {id:'L',naam:'Lezen',kort:'Lezen',k:'#127F76',ic:'📖'},
  {id:'W',naam:'Woordenschat',kort:'Woorden',k:'#1F6FA8',ic:'💬'},
  {id:'S',naam:'Spelling',kort:'Spelling',k:'#C8651A',ic:'✏️'},
  {id:'Z',naam:'Grammatica en schrijven',kort:'Zinnen',k:'#6544B8',ic:'🧩'}
];
const DOM = Object.fromEntries(DOMEINEN.map(d=>[d.id,d]));
const DREMPEL = 80;                       // beheersing waarbij een domein "Klaar voor de check" is
const MEDAILLES = [{n:'brons',e:'🥉',min:50},{n:'zilver',e:'🥈',min:80},{n:'goud',e:'🥇',min:95}];

// ---------- hulpfuncties ----------
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
// Maakt alle teksten in een serverantwoord onschadelijk: tekens waarmee HTML of script te maken is, worden gelijkende leestekens.
// Zo kan een leerling via zijn naam, antwoord of opgeslagen voortgang nooit code laten draaien in het docentenscherm.
const ONTSMET={'<':'‹','>':'›','"':'”',"'":'’','`':'ˋ','&':'＆','\\':'∖'};
const ontsmet = x => typeof x==='string'?x.replace(/[<>"'`&\\]/g,c=>ONTSMET[c]):Array.isArray(x)?x.map(ontsmet)
  :x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[ontsmet(k),ontsmet(v)])):x;
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rondaf = (x,d=2)=>{ const f=Math.pow(10,d); return Math.round((x+Number.EPSILON*Math.sign(x||1))*f)/f };
const duiz = s => s.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
// getal in Nederlandse notatie: max d decimalen, geen overbodige nullen; duizendtallen met punt (vanaf 10.000)
function nl(x,d=4){
  if(typeof x!=='number'||!isFinite(x)) return String(x);
  const neg=x<0; let s=String(rondaf(Math.abs(x),d));
  if(/e/.test(s)) s=Math.abs(x).toFixed(d).replace(/0+$/,'').replace(/\.$/,'');
  let [h,dd]=s.split('.'); if(h.length>4) h=duiz(h);
  return (neg?'−':'')+h+(dd?','+dd:'');
}
const eur = (x,altijdCent=false) => { const c=Math.abs(rondaf(x,2)%1)>1e-9||altijdCent; const [h,d]=Math.abs(x).toFixed(2).split('.'); return '€ '+(x<0?'−':'')+(h.length>3?duiz(h):h)+(c?','+d:',-') };
const pct = x => nl(x,2)+'%';
function parseGetal(s){
  if(s==null) return NaN;
  s=String(s).trim().replace(/[−–]/g,'-');
  const gem=s.replace(/[€%]/g,'').trim().match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)\s*[a-zA-Z]*$/); // gemengd getal: 1 1/6
  if(gem) return (gem[1]?-1:1)*(Number(gem[2])+Number(gem[3])/Number(gem[4]));
  s=s.replace(/[€%\s]/g,'').replace(/[a-zA-Z²³\/]+$/,'');
  if(/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s=s.replace(/\./g,'');
  s=s.replace(',','.');
  if(/^-?\d+\/\d+$/.test(s)){ const [a,b]=s.split('/'); return Number(a)/Number(b) }
  return s===''||!/^-?(\d+\.?\d*|\.\d+)$/.test(s)?NaN:Number(s);
}
const vandaag = ()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function weekId(d=new Date()){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,'0')}
const datumKort = t => t?new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'}):'–';
const eid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function shuffle(a,r=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

// ---------- seeded random (spiegelvragen = zelfde generator, andere seed) ----------
function RNG(seed){
  let a=seed>>>0||1;
  const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const r={ f,
    int:(lo,hi)=>lo+Math.floor(f()*(hi-lo+1)),
    pick:arr=>arr[Math.floor(f()*arr.length)],
    stap:(lo,hi,s)=>lo+s*Math.floor(f()*(Math.floor((hi-lo)/s)+1)),
    shuffle:arr=>shuffle(arr,f),
    naam:()=>r.pick(NAMEN), naam2:()=>{const a=r.pick(NAMEN);let b;do{b=r.pick(NAMEN)}while(b===a);return [a,b]},
    ja:(p=.5)=>f()<p
  };
  return r;
}
const NAMEN=['Sem','Noor','Daan','Aya','Milan','Sara','Mohammed','Lotte','Finn','Yara','Luuk','Emma','Bram','Fenna','Jayden','Zoë','Ravi','Lina','Thijs','Iris','Ilias','Julia','Mees','Nora','Jesse','Hanna','Ayoub','Sophie','Tim','Elif'];
const nieuweSeed = () => (Math.random()*2**31)>>>0;

// ---------- staat ----------
function nieuweStaat(){
  return { id:'', code:'', naam:'', klas:'', upd:0, aangemaakt:Date.now(),
    niv:0, max:0, plaatsing:null,            // niv 0 = nog geen instaptoets gemaakt
    ld:{}, dom:{}, fb:{}, toetsen:[], diplomas:{}, rec:[], recNiv:0,
    tijd:0, week:{}, dag:{}, aantal:0, goed:0, badges:[], th:'', ver:VER };
}
let S = null;

function laad(){
  const lees=k=>{ const r=localStorage.getItem(k); if(!r) return null; const o=JSON.parse(r); if(!o.ver) o.ver=1; return Object.assign(nieuweStaat(),o) };
  // een demo-profiel geldt maar een uur; daarna (en oude demo's zonder einddatum) is het weg
  const verlopen=o=>o&&o.demo&&!(o.demoTot>Date.now());
  try{ S=lees(KEY) }catch(e){ S=null }
  if(verlopen(S)){ S=null; try{ localStorage.removeItem(KEY) }catch(e){} }
  if(!S){ try{ S=lees(KEY+'-reserve') }catch(e){} }
  if(verlopen(S)){ S=null; try{ localStorage.removeItem(KEY+'-reserve') }catch(e){} }
  if(S&&(S.ver||1)<VER){ try{ localStorage.setItem(KEY+'-v1-kopie',JSON.stringify(S)) }catch(e){} S=migreer(S); bewaar(false) }
}
function bewaar(sync=true){
  if(!S) return; S.upd=Date.now();
  try{ const oud=localStorage.getItem(KEY); if(oud) localStorage.setItem(KEY+'-reserve',oud); localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){}
  if(sync) planSync();
}

// ---------- samenvoegen (zelfde regels als server/Code.gs) ----------
const MAX_VELDEN = new Set(['tijd','aantal','goed','max']);
function merge(a,b,pad=''){
  if(a===undefined||a===null) return b; if(b===undefined||b===null) return a;
  if(Array.isArray(a)&&Array.isArray(b)){
    const ab=a.concat(b);
    if(ab.length&&ab.every(x=>x&&typeof x==='object'&&x.eid)){ const s=new Set(),u=[]; ab.forEach(x=>{if(!s.has(x.eid)){s.add(x.eid);u.push(x)}}); return u.sort((x,y)=>(x.tijd||0)-(y.tijd||0)) }
    if(ab.length&&ab.every(x=>typeof x==='string')){ const u=a.slice(); b.forEach(x=>{if(!u.includes(x))u.push(x)}); return u }
    return b;
  }
  if(typeof a==='object'&&typeof b==='object'){
    if('u' in a||'u' in b) return (a.u||0)>(b.u||0)?a:b;
    const o={}; for(const k of Object.keys(a).concat(Object.keys(b))) if(!(k in o)) o[k]=merge(a[k],b[k],pad+'.'+k); return o;
  }
  if(typeof a==='number'&&typeof b==='number'){ const v=pad.split('.').pop(); if(MAX_VELDEN.has(v)||pad.startsWith('.week.')||pad.startsWith('.dag.')) return Math.max(a,b) }
  return b;
}
function mergeStaat(p,q){ const [o,n]=(p.upd||0)<=(q.upd||0)?[p,q]:[q,p]; const m=merge(o,n); m.upd=Math.max(o.upd||0,n.upd||0); return m }

// ---------- events (fouten, toetsen) voor de Sheet ----------
function outbox(){ try{ return JSON.parse(localStorage.getItem(OUTBOX)||'[]') }catch(e){ return [] } }
function zetOutbox(l){ try{ localStorage.setItem(OUTBOX,JSON.stringify(l.slice(-800))) }catch(e){} }
function event(ev){ if(!S||demoModus||S.demo) return; ev.eid=ev.eid||eid(); ev.tijd=ev.tijd||Date.now(); const l=outbox(); l.push(ev); zetOutbox(l); planSync(4000,ev.t==='toets') }

// ---------- server ----------
const serverModus = ()=>!!DATA_ENDPOINT_URL||!!(S&&S.srv);   // S.srv: thuis met ouderaccount (gezin.js)
let syncStatus='lokaal', syncTimer=null, bezig=false, syncTijd=0, syncFout='', demoModus=DEV, syncPoging=0, syncMislukt=0, serverVersie=0;
// De app vraagt om deze versie van server/Code.gs. Is de server ouder, dan ziet de docent een melding in het docentenscherm.
const SERVER_MIN = 3;
// welke server: docentacties altijd naar de eigen server, leerlingacties naar die van het ouderaccount als dat gekoppeld is
function serverUrl(data){ if(data&&data.docentcode!==undefined) return DATA_ENDPOINT_URL; return (S&&S.srv)||DATA_ENDPOINT_URL }
async function api(actie,data,url){
  let r; try{ r=await fetch(url||serverUrl(data),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({actie},data))}) }
  catch(e){ throw new Error('Geen verbinding met de server ('+(e.message||e)+')') }
  const t=await r.text(); let j;
  try{ j=JSON.parse(t) }catch(e){ throw new Error('De server gaf geen geldig antwoord (HTTP '+r.status+'). Controleer de implementatie van Code.gs: '+t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,140)) }
  serverVersie=j.sv||1; if(!j.ok){ const f=new Error(j.fout||'Serverfout'); f.status=r.status; throw f }
  // docentenscherm: gegevens die (deels) door leerlingen zijn ingevuld, kunnen nooit HTML of script worden
  return data&&data.docentcode!==undefined?ontsmet(j):j;
}
// Opslaan naar de server: hooguit eens per 45 seconden tijdens het oefenen (een hele klas tegelijk blijft zo binnen wat de
// server aankan), direct bij een toets, aan het eind van een ronde, als de app naar de achtergrond gaat of weer online komt.
// Een kleine willekeurige wachttijd voorkomt dat 30 iPads op exact hetzelfde moment versturen.
const SYNC_MIN_MS = 45000;
const SYNC_KEY = KEY+'-sync';
let syncGepland=0, syncNietVoor=0;
function planSync(ms=4000,dringend=false){
  if(!serverModus()||!S||!S.id||demoModus||S.demo) return;
  const nu=Date.now(); let wacht=ms; if(!dringend) wacht=Math.max(ms,SYNC_MIN_MS-(nu-syncPoging));
  wacht=Math.max(wacht,syncNietVoor-nu)+Math.floor(Math.random()*(dringend?800:3000));   // na een fout: eerst even wachten
  if(syncTimer&&syncGepland>nu&&syncGepland<=nu+wacht) return;                           // er staat al een eerdere opslag gepland
  clearTimeout(syncTimer); syncGepland=nu+wacht; syncTimer=setTimeout(()=>{ syncTimer=null; sync() },wacht);
}
function laatstVerstuurd(){ try{ return +localStorage.getItem(SYNC_KEY)||0 }catch(e){ return 0 } }
async function sync(){
  if(!serverModus()||!S||!S.id||bezig||demoModus||S.demo) return;
  if(typeof navigator!=='undefined'&&navigator.onLine===false){ syncStatus='offline'; toonSync(); return }
  bezig=true; syncStatus='bezig'; syncPoging=Date.now(); toonSync();
  const alle=outbox(), evs=alle.slice(0,300); evs.forEach(e=>{ e.n=(e.n||0)+1 }); zetOutbox(alle);   // n > 1: al eens verstuurd
  const upd=S.upd, metStaat=upd!==laatstVerstuurd();
  try{
    // gezin: naam en groep beheert de ouder in het portaal; de stand van het abonnement hoort niet in de staat
    const uit=()=>S.gezin?Object.assign({},S,{naam:'',toegang:undefined}):S;
    let j=await api('sync2',Object.assign({id:S.id,code:S.code,events:evs},metStaat?{staat:uit()}:{},typeof opnDossierVak==='function'&&opnDossierVak()?{vak:opnDossierVak()}:{}));
    if(j.vraagStaat) j=await api('sync2',{id:S.id,code:S.code,staat:uit(),events:[]});
    if(j.staat){ const bew={code:S.code,naam:S.naam,srv:S.srv,gezin:S.gezin,toegang:S.toegang}; S=mergeStaat(S,migreer(j.staat)); S.code=bew.code; if(bew.gezin) Object.assign(S,bew) }
    if(j.toegang&&typeof gezinStand==='function') gezinStand(j.toegang);
    if(j.steun&&S&&S.gezin&&typeof steunVanServer==='function') steunVanServer(j.steun);
    const nietBewaard=j.toegang&&j.toegang.ok===false;   // gezin zonder lopend abonnement: de server bewaarde niets
    if(j.klasinst) S.klasinst=j.klasinst;
    const klaar=new Set(j.verwerkt||[]); zetOutbox(outbox().filter(e=>!klaar.has(e.eid)));
    // onthouden welke versie van de staat de server heeft; dan hoeft die de volgende keer niet opnieuw mee
    try{ localStorage.setItem(KEY,JSON.stringify(S)); if(!j.staat&&!nietBewaard&&S.upd===upd) localStorage.setItem(SYNC_KEY,String(upd)) }catch(e){}
    syncStatus='ok'; syncTijd=Date.now(); syncFout=''; syncMislukt=0; syncNietVoor=0;
    if(evs.length>=300&&outbox().length) setTimeout(()=>planSync(2000,true),0);   // er staat nog meer klaar
  }catch(e){
    // gezin: de server kent dit apparaat niet meer (ouder ontkoppelde het of verwijderde het account): dan stopt het oefenen hier
    if(e.status===401&&S&&S.gezin&&typeof gezinOntkoppeld==='function'){ bezig=false; gezinOntkoppeld(); toonSync(); return }
    syncStatus=navigator.onLine===false?'offline':'fout'; syncFout=String(e.message||e); syncMislukt++;
    const terug=Math.min(300000,30000*Math.pow(2,Math.min(4,syncMislukt-1)));   // 30 s, 1, 2, 4, 5 minuten
    syncNietVoor=Date.now()+terug; setTimeout(()=>planSync(terug,true),0);
  }
  bezig=false; toonSync();
}
function toonSync(){ const el=$('#syncStatus'); if(el) el.innerHTML=syncLabel() }
// oudste antwoord dat nog niet verstuurd is (voor de waarschuwing na een dag)
function oudsteNietVerstuurd(){ const l=outbox(); return l.length?Math.min(...l.map(e=>e.tijd||Date.now())):0 }
function syncLabel(){
  if(!serverModus()) return '<span class="sync">Testmodus: alleen op dit apparaat</span>';
  const n=outbox().length, oud=oudsteNietVerstuurd(), dag=oud&&Date.now()-oud>864e5;
  if(dag) return `<span class="sync fout" title="Maak verbinding met internet zodat je docent je werk ziet.">⚠ Werk sinds ${datumKort(oud)} nog niet verstuurd</span>`;
  if(syncStatus==='offline'||(typeof navigator!=='undefined'&&navigator.onLine===false)) return `<span class="sync offline" title="Alles wordt op deze iPad bewaard en verstuurd zodra er weer internet is.">Offline · je werk is veilig${n?` (${n} wacht)`:''}</span>`;
  if(syncStatus==='ok') return `<span class="sync ok">✓ Opgeslagen ${new Date(syncTijd).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'})}</span>`;
  if(syncStatus==='fout') return `<span class="sync fout" title="${esc(syncFout)}">Niet verstuurd, probeert het straks opnieuw</span>`;
  if(syncStatus==='bezig') return '<span class="sync">Opslaan…</span>';
  return '<span class="sync">Op dit apparaat opgeslagen</span>';
}
window.addEventListener('offline',()=>{ syncStatus='offline'; toonSync(); try{ melding('Je bent offline. Je kunt gewoon doorwerken: alles wordt bewaard en later verstuurd.',5000) }catch(e){} });
window.addEventListener('online',()=>{ syncStatus='lokaal'; syncNietVoor=0; toonSync(); planSync(500,true) });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&S&&S.id){ bewaar(false); clearTimeout(syncTimer); sync() } });

// ---------- oefentijd ----------
let laatsteTik=Date.now(), oefenActief=false;
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{laatsteTik=Date.now()},{passive:true}));
setInterval(()=>{
  if(!S||!S.id||!oefenActief||document.visibilityState!=='visible'||Date.now()-laatsteTik>IDLE_MS) return;
  S.tijd=(S.tijd||0)+15; const w=weekId(); S.week[w]=(S.week[w]||0)+15; const d=vandaag(); S.dag[d]=(S.dag[d]||0)+15;
  // groeilijn voor 'Voor ouders': eens per minuut het niveau met de beheersing erbij, per week
  if(S.niv&&S.tijd%60===0&&typeof ogGroeiNu==='function'){ S.gr=S.gr||{}; S.gr[w]={y:ogGroeiNu(),u:Date.now()} }
  if(S.tijd%120===0) bewaar(); else { try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){} }
},15000);

/* Socialemediaknoppen Op Niveau: in de voettekst van elke site en app, in deze vaste volgorde.
   DIT IS DE ENIGE PLEK MET DE PROFIELLINKS. Dit bestand is in elke Op Niveau-repo precies hetzelfde:
   pas je een link aan, kopieer het bestand dan naar alle repo's (zie de README van op-niveau.nl).
   - TikTok: de gebruikersnaam kan pas na 31-12-2026 worden gewijzigd; pas daarna de link hieronder aan.
   - LinkedIn: bedrijfspagina Op Niveau.
   Iconen: Simple Icons (CC0). Ze nemen de tekstkleur over (currentColor), dus de rustige kleur van de voettekst.
   - Winkels: adressen van de Op Niveau-app in de App Store en Google Play (OP_NIVEAU_WINKELS hieronder).
     LEEG = GEEN KNOPPEN. Vul een adres pas in als de app in Nederland echt te downloaden is. */
var OP_NIVEAU_SOCIAAL = [
  { naam: 'Instagram', url: 'https://www.instagram.com/op_niveau.nl/',
    pad: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
  { naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597145458784',
    pad: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { naam: 'TikTok', url: 'https://www.tiktok.com/@taalenrekenenopniveau',
    pad: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
  { naam: 'LinkedIn', url: 'https://www.linkedin.com/company/op-niveau/',
    pad: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' }
];

var OP_NIVEAU_WINKELS = {
  ios: '',       // https://apps.apple.com/nl/app/id6844096679 (in de EU zichtbaar na de controle van de handelaarsgegevens door Apple)
  android: ''    // https://play.google.com/store/apps/details?id=nl.opniveau.app (na goedkeuring door Google)
};

/* De knoppen als HTML, met de winkelknoppen erachter (als die er zijn). Elke link opent in een nieuw tabblad; de naam staat in aria-label en title. */
function sociaalKnoppen() {
  var a = OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
  return (a ? '<nav class="on-sociaal" aria-label="Op Niveau op sociale media">' + a + '</nav>' : '') + winkelKnoppen();
}

/* Winkelknoppen (App Store, Google Play). Leeg als er nog geen adres is, of als we al in de app zitten
   (de winkels staan in de app geen verwijzing naar een winkel of de site toe). Op een Apple-apparaat de App Store eerst. */
function winkelKnoppen() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/OpNiveauApp/.test(ua)) return '';
  var w = typeof OP_NIVEAU_WINKELS === 'object' ? OP_NIVEAU_WINKELS : {};
  var k = [];
  if (w.ios) k.push('<a class="on-winkel" href="' + w.ios + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in de App Store (opent in een nieuw tabblad)"><small>Download in de</small><b>App Store</b></a>');
  if (w.android) k.push('<a class="on-winkel" href="' + w.android + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in Google Play (opent in een nieuw tabblad)"><small>Ontdek het op</small><b>Google Play</b></a>');
  if (k.length > 1 && /Android/.test(ua)) k.reverse();
  return k.length ? '<span class="on-winkels">' + k.join('') + '</span>' : '';
}

/* Statische pagina's: zet de knoppen in elk leeg element met data-sociaal (socials, met de winkelknoppen erbij)
   en data-winkels (alleen winkelknoppen). Een blok met data-winkels-blok staat verborgen (hidden) en
   verschijnt pas als er een winkeladres is; een blok met data-zonder-winkels verdwijnt dan. */
(function () {
  if (typeof document === 'undefined') return;
  function vul() {
    var winkels = winkelKnoppen(), el = document.querySelectorAll('[data-sociaal]'), i;
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].outerHTML = sociaalKnoppen();
    el = document.querySelectorAll('[data-winkels]');
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].innerHTML = winkels;
    if (!winkels) return;
    el = document.querySelectorAll('[data-winkels-blok]');
    for (i = 0; i < el.length; i++) el[i].hidden = false;
    el = document.querySelectorAll('[data-zonder-winkels]');
    for (i = 0; i < el.length; i++) el[i].hidden = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vul); else vul();
})();

// ===== Leerdoelen, opgaven maken, tonen en nakijken (taal) =====
// Een leerdoel heeft een generator gen(r) die met een seed een opgave kiest uit een vragenbank (woordenlijst,
// zinnen, teksten) of hem opbouwt met een regel (werkwoordspelling). Elke opgave, spiegelvraag en toetsvraag
// wordt daaruit gemaakt; tools/controleer.js maakt elk leerdoel honderden keren en controleert het resultaat.
//
// Velden van een leerdoel (alle optioneel behalve id, niv, dom, sub, naam, uitleg, gen, vraag):
//   opties(v)  → [[tekst, goed, feedback, denkfout]]       meerkeuze
//   antw(v)    → 'tekst'  (+ alt(v) → andere goede antwoorden, hoofd:true = hoofdletters tellen mee,
//                leesteken:true = leestekens tellen mee) open vraag; fouten(v) → [[fout antwoord, feedback, denkfout]]
//   stappen(v) → [[tekst met {?}, invulwaarde of null]]  uitgewerkt voorbeeld (fase 1) en invulstap (fase 2)
//   waarom     → {vraag, opties:[goed, fout, fout]}       checkvraag bij het uitgewerkte voorbeeld
//   sab(v)     → {intro, stappen:[zinnen], fout, juist, vraag, uitleg}   De Saboteur: zoek de foute zin en verbeter
//   volg(v)    → {vraag, delen:[in goede volgorde], ook:[[andere goede volgorde als indexen]]}
//   tik(v)     → {vraag, woorden:[...], goed:[indexen]}   tik de goede woorden in een zin
//   koppel(v,r)→ {vraag, paren:[[links, rechts]]}
//   v3(v)      → {vraag, goed, bijna, fout, kijkwijzer:[...]}   drie antwoorden vergelijken (schrijven)
//   tekst(v)   → leestekst (html) die boven de vraag staat
//   dictee(v)  → woord of zin die de app voorleest (dictee); de leerling schrijft het op
//   schema(v)  → [{vraag, opties:[[tekst, goed, uitleg bij fout]], vast}]  (vast: opties niet husselen)   beslisschema: eerst de stappen aantikken, dan zelf het
//                antwoord schrijven (werkwoordspelling: tijd, onderwerp, stam, regel). Alleen bij oefenen, niet in toetsen.
const LD = {}; const LDS = [];
function L(def){
  def.rm = false;
  def.verwar = def.verwar||[];
  if(LD[def.id]) throw new Error('Dubbel leerdoel '+def.id);
  LD[def.id]=def; LDS.push(def); return def;
}
const ldsVan = (niv,dom,sub) => LDS.filter(l=>l.niv===niv&&(!dom||l.dom===dom)&&(!sub||l.sub===sub));
// in de instaptoets en de niveautoets: geen leerdoelen die alleen voor oefenen zijn (luisteren: niet elke klas heeft koptelefoons)
const toetsLds = (niv,dom) => { const l=ldsVan(niv,dom).filter(x=>!x.oefen); return l.length?l:ldsVan(niv,dom) };
const subVan = (dom,id) => (SUBDOMEINEN[dom]||[]).find(s=>s.id===id)||{id,naam:id};
const eenheidVan = () => '';
const antwTekst = (ld,v,x=ld.antw?ld.antw(v):'') => String(x);
// stap in een uitwerking: [tekst, invulwaarde]
const st = (t,x=null) => [t,x];

// welke vraagvormen kan dit leerdoel op trede 3 (zelf doen)?
function vormen(ld){
  const v=[];
  if(ld.opties){ v.push('mc'); if(!ld.antw) v.push('mc') }
  if(ld.antw) v.push('open','open');
  if(ld.sab) v.push('sab'); if(ld.volg) v.push('volgorde'); if(ld.tik) v.push('tik','tik');
  if(ld.koppel) v.push('koppel'); if(ld.v3) v.push('v3');
  if(ld.schema&&ld.antw) v.push('schema','schema');
  return v;
}

// ---------- tekst vergelijken ----------
const NORM_QUOTES = s => String(s==null?'':s).replace(/[’‘`´]/g,"'").replace(/[“”„]/g,'"');
function normTekst(s,ld={}){
  let t=NORM_QUOTES(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  if(!ld.hoofd) t=t.toLowerCase();
  if(!ld.leesteken) t=t.replace(/[.!?;:,]+$/,'').trim();
  return t;
}
function tekstGelijk(x,goed,ld){ const a=normTekst(x,ld); return [].concat(goed).some(g=>a===normTekst(g,ld)) }
const zonderHtml = s => String(s==null?'':s).replace(/<[^>]+>/g,'');

// ---------- opgave maken ----------
// opt: {vorm, trede, seed, bron:'oefen'|'spiegel'|'herhaal'|'toets'|'instap'}
function maakItem(ldId,opt={}){
  const ld=LD[ldId]; const seed=opt.seed||nieuweSeed(); const r=RNG(seed); const v=ld.gen(r);
  const trede=opt.trede||3;
  let vorm=opt.vorm;
  if(!vorm){
    const blok=k=>typeof sjGeblokkeerd==='function'&&sjGeblokkeerd(ldId+'|'+k);
    if(trede===1&&ld.stappen&&!blok('faded1')) vorm='faded1';
    else if(trede<=2&&ld.stappen&&heeftInvulstap(ld,v)&&!blok('faded2')) vorm='faded2';
    else if(ld.schema&&ld.antw&&opt.bron==='nieuw'&&!blok('schema')) vorm='schema';   // nieuw leerdoel: eerst met het beslisschema
    else if(typeof invoerStap==='function'&&invoerStap(ld)==='tik'&&ld.opties&&!blok('mc')) vorm='mc';   // jonge leerlingen: eerst tikken, later typen
    else { let vs=vormen(ld); if(typeof sjabloonFilter==='function') vs=sjabloonFilter(ld,vs); vorm=vs[Math.floor(RNG(seed+7).f()*vs.length)] }
  }
  if(vorm==='faded2'&&!heeftInvulstap(ld,v)) vorm=ld.antw?'open':'mc';
  // het beslisschema hoort bij oefenen; in een toets of instaptoets wordt het een open vraag
  if(vorm==='schema'&&(!ld.schema||!ld.antw||!['oefen','nieuw','onderhoud','herhaal'].includes(opt.bron||'oefen'))) vorm=ld.antw?'open':'mc';
  const it={ key:ldId+'#'+seed, ld:ldId, niv:ld.niv, dom:ld.dom, sub:ld.sub, seed, v, vorm, trede, bron:opt.bron||'oefen', rm:false, r:RNG(seed+99) };
  it.vraag = ld.vraag?ld.vraag(v):'';
  it.tekst = ld.tekst?ld.tekst(v):'';
  it.fig = ld.fig?ld.fig(v):'';
  it.dictee = ld.dictee?ld.dictee(v):'';
  if(ld.antw) it.antw = ld.antw(v);
  it.eenheid = '';
  if(vorm==='mc'){
    if(ld.opties) it.opties=it.r.shuffle(ld.opties(v).map(o=>({t:o[0],goed:!!o[1],fb:o[2]||'',tag:o[3]||''})));
    else { // meerkeuze uit het goede antwoord en de bekende fouten
      const f=(ld.fouten?ld.fouten(v):[]).filter(x=>!tekstGelijk(x[0],it.antw,ld));
      const uniek=[]; f.forEach(x=>{ if(!uniek.some(u=>normTekst(u[0],ld)===normTekst(x[0],ld))) uniek.push(x) });
      it.opties=it.r.shuffle([{t:esc(it.antw),goed:true}].concat(uniek.slice(0,3).map(x=>({t:esc(x[0]),goed:false,fb:x[1]||'',tag:x[2]||''}))));
    }
  }
  if(vorm==='faded1'||vorm==='faded2'){ it.stappen=ld.stappen(v) }
  if(vorm==='faded1'){ const w=ld.waarom?(typeof ld.waarom==='function'?ld.waarom(v):ld.waarom):foutAnalyseVraag(ld,v,it.r);
    it.check={vraag:w.vraag,opties:it.r.shuffle(w.opties.map((t,i)=>({t,goed:i===0})))} }
  if(vorm==='faded2'){ const kand=it.stappen.map((s,i)=>i).filter(i=>typeof it.stappen[i][1]==='string'&&it.stappen[i][1]!=='');
    const midden=kand.filter(i=>i<it.stappen.length-1);
    it.leeg=(midden.length&&it.r.f()<.6)?it.r.pick(midden):kand[kand.length-1] }
  if(vorm==='volgorde'){ const g=ld.volg(v); it.vvraag=g.vraag; it.stappen=g.delen.map(d=>[d]); it.ook=g.ook||[];
    it.volg=it.r.shuffle(it.stappen.map((s,i)=>i)); if(it.volg.every((x,i)=>x===i)) it.volg.reverse() }
  if(vorm==='sab') it.sab=ld.sab(v);
  if(vorm==='tik') it.tik=ld.tik(v);
  if(vorm==='koppel'){ const k=ld.koppel(v,it.r); it.kvraag=k.vraag; it.paren=k.paren; it.rechts=it.r.shuffle(k.paren.map((p,i)=>i)) }
  if(vorm==='v3'){ const k=ld.v3(v); it.v3=k; it.v3volg=it.r.shuffle([0,1,2]) }
  if(vorm==='schema') it.schema=ld.schema(v).map(x=>{ const o=x.opties.map(o=>({t:o[0],goed:!!o[1],fb:o[2]||''})); return {vraag:x.vraag,opties:x.vast?o:it.r.shuffle(o)} });
  return it;
}
function heeftInvulstap(ld,v){ try{ return !!ld.stappen&&ld.stappen(v).some(s=>typeof s[1]==='string'&&s[1]!=='') }catch(e){ return false } }
const spiegelVan = (it,bron='spiegel') => maakItem(it.ld,{trede:3,vorm:LD[it.ld].antw?'open':(LD[it.ld].opties?'mc':null),bron});

// ---------- tonen ----------
// Korte leeropdracht (alle niveaus): bij een nieuw leerdoel eerst de uitleg met een uitgewerkt voorbeeld, daarna zelf proberen.
// Bij lezen geen voorbeeld (dan zou er een tweede tekst boven de vraag staan): alleen de uitleg.
function leeropdrachtHtml(it){
  if(!it.leeropdracht) return ''; const ld=LD[it.ld]; let vb='';
  if(ld.dom!=='L') try{
    let ex=null; for(let k=0;k<6;k++){ const n=maakItem(it.ld,{seed:it.seed+101+k*37,trede:3,vorm:(ld.dictee||!ld.antw)?'mc':'open',bron:'voorbeeld'}); if(!zonderHtml(n.vraag).trim()&&!n.fig) continue; if(zonderHtml(n.vraag)!==zonderHtml(it.vraag)){ ex=n; break } }
    if(ex){ const goed=ld.antw?ex.antw:((ex.opties||[]).find(o=>o.goed)||{}).t||'';
      const stp=ld.stappen&&ld.antw?`<ol class="stappen">${ld.stappen(ex.v).map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`:'';
      vb=`<p class="zacht klein">Kijk naar dit voorbeeld:</p><div class="vraag">${ex.vraag}</div>${ex.fig?`<div class="figuur">${ex.fig}</div>`:''}${stp}${goed?`<p><b>Het antwoord is: ${ld.antw?esc(goed):goed}</b></p>`:''}` }
  }catch(e){ vb='' }
  return `<div class="uitlegblok leeropdracht"><span class="eyebrow">Nieuw! Zo werkt het</span><p>${ld.uitleg}</p>${vb}</div><p class="eyebrow">Nu jij!</p>`;
}
const TREDE_LABEL={faded1:'Voorbeeld',faded2:'Invuloefening',open:'Zelf doen',mc:'Kies het goede antwoord',sab:'De Saboteur',volgorde:'Zet in de goede volgorde',koppel:'Koppel',v3:'Drie antwoorden vergelijken',tik:'Tik de goede woorden aan',schema:'Stap voor stap met het schema'};
// Contrast bij het uitgewerkte voorbeeld: naast de goede vorm ook de meest gemaakte fout laten zien.
function contrastHtml(it){
  try{ const ld=LD[it.ld]; if(!ld.fouten||it.antw==null) return ''; const f=ld.fouten(it.v).find(x=>x&&x[1]&&!tekstGelijk(x[0],it.antw,ld)); if(!f) return '';
    return `<div class="contrast"><span class="eyebrow">Zo gaat het vaak mis</span><p>Iemand anders schrijft <b>${esc(f[0])}</b>. ${f[1]}</p></div>` }catch(e){ return '' }
}
function invoerVak(id,extra=''){
  return `<div class="reken taalin"><input type="text" id="${id}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Jouw antwoord" ${extra}></div>`;
}
const tekstBlok = it => it.tekst?`<div class="leestekst" tabindex="0">${it.tekst}</div>`:'';
const dicteeKnop = it => it.dictee?`<button type="button" class="knop zacht dicteeknop" onclick="spreekDictee()">🔊 ${it.dom==='L'?'Luister (nog een keer)':'Luister nog een keer'}</button>`:'';
function itemHtml(it){
  const ld=LD[it.ld]; let h='';
  const vraag=`${tekstBlok(it)}<div class="vraag">${it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}${dicteeKnop(it)}`;
  switch(it.vorm){
    case 'open': h=vraag+invoerVak('antw'); break;
    case 'mc':
      h=vraag+`<div class="opties">${it.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABCDEF'[i]}</span><span>${o.t}</span></button>`).join('')}</div>`;
      break;
    case 'faded1':
      h=`<div class="uitlegblok"><span class="eyebrow">Zo werkt het</span><p>${ld.uitleg}</p></div>`+vraag+
        `<ol class="stappen">${it.stappen.map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`+contrastHtml(it)+
        `<div class="checkvraag"><b>Checkvraag:</b> ${esc(it.check.vraag)}</div><div class="opties">${it.check.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABC'[i]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
      break;
    case 'faded2':
      h=vraag+`<ol class="stappen">${it.stappen.map((s,i)=>i===it.leeg?`<li class="leegstap">${s[0].replace(/\{\?\}/,'<b>…</b>')}<div style="margin-top:8px">${invoerVak('antw')}</div></li>`:`<li>${vulIn(s)}</li>`).join('')}</ol><p class="zacht klein">Vul de lege stap in.</p>`;
      break;
    case 'sab':
      h=`${tekstBlok(it)}<div class="vraag">${it.sab.intro||it.vraag}</div><p class="zacht">In één zin zit een fout. Tik op die zin en schrijf het goede woord of de goede woordgroep op.</p>`+
        `<div class="sabstappen">${it.sab.stappen.map((s,i)=>`<button class="sabstap" data-i="${i}" onclick="kiesSab(${i})"><span class="nr">${i+1}</span><span>${s}</span></button>`).join('')}</div>`+
        `<div id="sabverb" hidden><label class="label">${esc(it.sab.vraag||'Hoe moet het wel?')}</label>${invoerVak('antw')}</div>`;
      break;
    case 'volgorde':
      h=`${tekstBlok(it)}<div class="vraag">${it.vvraag||it.vraag}</div>${/^Maak (een zin|het woord)/.test(it.vvraag||'')?'':'<p class="zacht">Tik de delen aan in de goede volgorde.</p>'}<div class="volgorde" id="volgBron">${it.volg.map(i=>`<button class="vstap" data-i="${i}" onclick="tikVolg(${i})">${it.stappen[i][0]}</button>`).join('')}</div><ol class="stappen" id="volgDoel"></ol><button class="knop zacht klein" onclick="wisVolg()">Opnieuw</button>`;
      break;
    case 'tik':
      h=`${tekstBlok(it)}<div class="vraag">${it.tik.vraag}</div><div class="tikzin">${it.tik.woorden.map((w,i)=>`<button type="button" class="tikwoord" data-i="${i}" onclick="tikWoord(${i})">${esc(w)}</button>`).join(' ')}</div><p class="zacht klein">${it.tik.goed.length>1?'Tik alle woorden aan die erbij horen. Nog een keer tikken = weghalen.':'Tik het woord aan. Nog een keer tikken = weghalen.'}</p>`;
      break;
    case 'koppel':
      h=`${tekstBlok(it)}<div class="vraag">${it.kvraag}</div><p class="zacht">Tik links, dan rechts om een paar te maken.</p><div class="koppelgrid"><div>${it.paren.map((p,i)=>`<button class="kp links" data-i="${i}" onclick="tikKop('l',${i})">${p[0]}</button>`).join('')}</div><div>${it.rechts.map(i=>`<button class="kp rechts" data-i="${i}" onclick="tikKop('r',${i})">${it.paren[i][1]}</button>`).join('')}</div></div>`;
      break;
    case 'schema':
      h=vraag+`<div class="wwschema"><p class="zacht klein">Werk het schema stap voor stap af. Tik bij elke stap het goede antwoord aan.</p>${it.schema.map((x,s)=>`<div class="wwstap" data-s="${s}" ${s?'hidden':''}><p class="label"><span class="nr">${s+1}</span> ${x.vraag}</p><div class="opties">${x.opties.map((o,i)=>`<button type="button" class="optie sopt" data-i="${i}" onclick="tikSchema(${s},${i})"><span class="l">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('')}</div><p class="wwfb klein" hidden></p></div>`).join('')}<div class="wwstap" id="wwslot" hidden><p class="label"><span class="nr">${it.schema.length+1}</span> Schrijf nu het woord op.</p>${invoerVak('antw')}</div></div>`;
      break;
    case 'v3':
      h=`${tekstBlok(it)}<div class="vraag">${it.v3.vraag}</div><label class="label">Stap 1 · Schrijf eerst zelf je antwoord</label><textarea id="eigen" rows="3" placeholder="Mijn antwoord…" autocapitalize="sentences"></textarea><div id="v3deel2" hidden></div>`;
      break;
  }
  return h;
}
const vulIn = s => String(s[0]).replace(/\{\?\}/,s[1]!=null?`<b>${esc(s[1])}</b>`:'');

// ---------- interactie per vorm (houdt de keuze bij in Q) ----------
let Q=null;
function kiesOptie(i){ if(Q.klaar) return; Q.keuze=i; $$('.optie').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)) }
function kiesSab(i){ if(Q.klaar) return; Q.sabStap=i; $$('.sabstap').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); const v=$('#sabverb'); v.hidden=false; setTimeout(()=>$('#antw').focus(),50) }
function tikVolg(i){ if(Q.klaar) return; Q.volg=Q.volg||[]; if(Q.volg.includes(i)) return; Q.volg.push(i); $(`.vstap[data-i="${i}"]`).disabled=true; $('#volgDoel').insertAdjacentHTML('beforeend',`<li>${Q.it.stappen[i][0]}</li>`) }
function wisVolg(){ if(Q.klaar) return; Q.volg=[]; $$('.vstap').forEach(b=>b.disabled=false); $('#volgDoel').innerHTML='' }
// beslisschema: per stap één keer tikken. Fout? Dan zie je meteen wat goed is en ga je verder.
function tikSchema(s,i){ if(Q.klaar) return; Q.sch=Q.sch||[]; if(Q.sch[s]!=null||Q.sch.length!==s) return; Q.sch[s]=i;
  const x=Q.it.schema[s], stap=$(`.wwstap[data-s="${s}"]`), o=x.opties[i];
  stap.querySelectorAll('.sopt').forEach(b=>{ const k=+b.dataset.i; if(x.opties[k].goed) b.classList.add('goed'); else if(k===i) b.classList.add('fout'); b.disabled=true });
  const fb=stap.querySelector('.wwfb'); if(!o.goed){ fb.innerHTML=`<b>Kijk goed:</b> ${o.fb||'het goede antwoord is groen.'}`; fb.hidden=false }
  const volgende=s+1<Q.it.schema.length?$(`.wwstap[data-s="${s+1}"]`):$('#wwslot'); if(volgende){ volgende.hidden=false; if(volgende.id==='wwslot'){ const a=$('#antw'); if(a) setTimeout(()=>a.focus(),50) } }
}
function tikWoord(i){ if(Q.klaar) return; Q.tik=Q.tik||[]; const j=Q.tik.indexOf(i);
  if(j>=0) Q.tik.splice(j,1); else { if(Q.it.tik.goed.length===1) Q.tik=[]; Q.tik.push(i) }
  $$('.tikwoord').forEach(b=>b.classList.toggle('kies',Q.tik.includes(+b.dataset.i))) }
function tikKop(kant,i){
  if(Q.klaar) return; Q.paar=Q.paar||{};
  if(kant==='l'){ Q.links=i; $$('.kp.links').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); return }
  if(Q.links==null) return;
  for(const k in Q.paar) if(Q.paar[k]===i) delete Q.paar[k];
  Q.paar[Q.links]=i; Q.links=null; tekenKoppel();
}
function tekenKoppel(){
  const kl=['#f08a09','#1b8fb0','#3f8f3a','#7a5bd6','#d6453d','#c49a00'];
  $$('.kp').forEach(b=>{b.style.borderColor='';b.classList.remove('kies');b.querySelector('.kb')?.remove()});
  Object.entries(Q.paar).forEach(([l,r])=>{ const c=kl[+l%kl.length]; const bl=$(`.kp.links[data-i="${l}"]`), br=$(`.kp.rechts[data-i="${r}"]`); [bl,br].forEach(b=>{b.style.borderColor=c;b.insertAdjacentHTML('afterbegin',`<i class="kb" style="background:${c}"></i>`)}) });
}

// is er iets ingevuld? (voordat Zeker/Gok werkt)
function heeftAntwoord(){
  const it=Q.it;
  switch(it.vorm){
    case 'mc': case 'faded1': return Q.keuze!=null;
    case 'open': case 'faded2': return $('#antw').value.trim()!=='';
    case 'sab': return Q.sabStap!=null && $('#antw').value.trim()!=='';
    case 'volgorde': return (Q.volg||[]).length===it.stappen.length;
    case 'tik': return (Q.tik||[]).length>0;
    case 'koppel': return Object.keys(Q.paar||{}).length===it.paren.length;
    case 'v3': return true;
    case 'schema': return (Q.sch||[]).length===it.schema.length&&$('#antw').value.trim()!=='';
  }
  return true;
}
const zelfde = (a,b) => a===b;

// nakijken → {goed, gegeven, juist, fb (html), mis (denkfout)}
function nakijk(){
  const it=Q.it, ld=LD[it.ld]; let goed=false, gegeven='', fb='', mis='', juist='';
  switch(it.vorm){
    case 'open': case 'schema': {
      gegeven=$('#antw').value.trim(); const alle=[it.antw].concat(ld.alt?ld.alt(it.v):[]);
      goed=tekstGelijk(gegeven,alle,ld); juist=it.antw;
      if(!goed&&ld.fouten){ const m=ld.fouten(it.v).find(f=>tekstGelijk(gegeven,f[0],ld)); if(m){ fb=m[1]; mis=m[2]||'misconceptie' } }
      if(!goed&&!fb&&normTekst(gegeven,Object.assign({},ld,{hoofd:false}))===normTekst(it.antw,Object.assign({},ld,{hoofd:false}))) fb='Bijna: let op de hoofdletter.';
      if(!goed&&!fb&&bijnaGoed(gegeven,it.antw)) fb='Je zit er dichtbij. Kijk letter voor letter.';
      // dyslexiemodus: bij Lezen en Woordenschat telt een kleine spelfout (één letter) niet mee; bij Spelling en Grammatica wel
      if(!goed&&!mis&&leesSteun()&&['L','W'].includes(it.dom)&&normTekst(it.antw).length>=5&&bijnaGoed(gegeven,it.antw)){ goed=true; fb=''; Q.spelHint=`Goed! Let op de spelling: <b>${esc(it.antw)}</b>.` }
      break; }
    case 'mc': case 'faded1': {
      const l=it.vorm==='mc'?it.opties:it.check.opties; const o=l[Q.keuze]; goed=o.goed; gegeven=zonderHtml(o.t);
      if(!goed){ fb=o.fb||''; mis=o.tag||(o.fb?'misconceptie':'') }
      $$('.optie').forEach((b,i)=>{ if(l[i].goed) b.classList.add('goed'); else if(i===Q.keuze) b.classList.add('fout') });
      juist=zonderHtml(l.find(o=>o.goed).t);
      break; }
    case 'faded2': {
      const s=it.stappen[it.leeg]; gegeven=$('#antw').value.trim(); goed=tekstGelijk(gegeven,s[1],ld); juist=s[1];
      if(!goed) fb=`In deze stap hoort <b>${esc(s[1])}</b>.`;
      break; }
    case 'sab': {
      const sb=it.sab; gegeven='zin '+(Q.sabStap+1)+': '+$('#antw').value.trim(); const stapGoed=Q.sabStap===sb.fout;
      const getypt=$('#antw').value, valGoed=tekstGelijk(getypt,[sb.juist].concat(sb.alt||[]),Object.assign({},ld,{hoofd:false}))||(sb.vrij&&getypt.trim().length>2&&normTekst(getypt,{})!==normTekst(sb.fw,{})&&!normTekst(sb.fw,{}).includes(normTekst(getypt,{})));
      goed=stapGoed&&valGoed; juist=sb.juist;
      $$('.sabstap').forEach((b,i)=>{ if(i===sb.fout) b.classList.add('goed'); else if(i===Q.sabStap) b.classList.add('fout') });
      if(!stapGoed) fb=`De fout zit in zin ${sb.fout+1}. ${sb.uitleg}`;
      else if(!valGoed) fb=`Goed gezien: zin ${sb.fout+1} is fout. ${sb.uitleg} Maar je verbetering klopt nog niet.`;
      else fb=sb.uitleg+(sb.vrij?` Een mogelijke verbetering: <b>${esc(sb.juist)}</b>.`:'');
      if(!goed) mis=sb.tag||'';
      break; }
    case 'volgorde': {
      const ok=[it.stappen.map((s,i)=>i)].concat(it.ook||[]); goed=ok.some(o=>o.length===Q.volg.length&&o.every((x,i)=>x===Q.volg[i]));
      gegeven=Q.volg.map(x=>zonderHtml(it.stappen[x][0])).join(' / '); juist=it.stappen.map(s=>zonderHtml(s[0])).join(' / ');
      if(!goed) fb='De goede volgorde staat hieronder.';
      break; }
    case 'tik': {
      const g=it.tik.goed.slice().sort((a,b)=>a-b), k=(Q.tik||[]).slice().sort((a,b)=>a-b);
      goed=g.length===k.length&&g.every((x,i)=>x===k[i]);
      gegeven=k.map(i=>it.tik.woorden[i]).join(' '); juist=g.map(i=>it.tik.woorden[i]).join(' ');
      $$('.tikwoord').forEach(b=>{ const i=+b.dataset.i; if(g.includes(i)) b.classList.add('goed'); else if(k.includes(i)) b.classList.add('fout') });
      if(!goed) fb=it.tik.uitleg||'';
      if(!goed) mis=it.tik.tag||'';
      break; }
    case 'koppel': {
      goed=it.paren.every((p,i)=>Q.paar[i]===i); gegeven=Object.entries(Q.paar).map(([l,r])=>zonderHtml(it.paren[l][0])+' = '+zonderHtml(it.paren[r][1])).join('; ');
      $$('.kp.links').forEach(b=>{ const i=+b.dataset.i; b.classList.add(Q.paar[i]===i?'goed':'fout') });
      juist=it.paren.map(p=>zonderHtml(p[0])+' = '+zonderHtml(p[1])).join('; ');
      if(!goed) fb='Goede paren: '+it.paren.map(p=>`${p[0]} ↔ ${p[1]}`).join(' · ');
      break; }
  }
  return {goed,gegeven,juist:zonderHtml(juist),fb,mis};
}
// één letter anders, erbij of eraf (tikfout of klein spellingprobleem)
function bijnaGoed(a,b){ a=normTekst(a); b=normTekst(b); if(!a||!b||Math.abs(a.length-b.length)>1||a===b) return false;
  let i=0; while(i<a.length&&a[i]===b[i]) i++; return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i) }

// uitwerking van een opgave en andere uitleg
function uitwerkingHtml(it){
  const ld=LD[it.ld];
  if(it.vorm==='sab') return it.sab.goed?`<ol class="stappen klein">${it.sab.goed.map(s=>`<li>${s}</li>`).join('')}</ol>`:'';
  if(it.vorm==='volgorde') return `<ol class="stappen klein">${it.stappen.map(s=>`<li>${s[0]}</li>`).join('')}</ol>`;
  if(!ld.stappen) return '';
  return `<ol class="stappen klein">${ld.stappen(it.v).map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`;
}
function vormModel(){ return '' }
function modelHtml(){ return '' }
function andersHtml(it){
  const ld=LD[it.ld]; if(!ld.anders) return `<p>${ld.uitleg}</p>`;
  const a=ld.anders(it.v); return `<p>${typeof a==='string'?a:a.tekst}</p>`;
}
// Zelfuitleg bij het uitgewerkte voorbeeld: "Iemand schrijft X. Welke fout is dat?" (uit fouten(v) van het leerdoel)
function foutAnalyseVraag(ld,v,r){
  let f=[]; try{ f=(ld.fouten?ld.fouten(v):[]).filter(x=>x&&zonderHtml(x[1]).trim()) }catch(e){}
  const juist=ld.antw?ld.antw(v):null;
  f=f.filter((x,i)=>!tekstGelijk(x[0],juist,ld)&&f.findIndex(y=>zonderHtml(y[1])===zonderHtml(x[1]))===i);
  if(!f.length) return {vraag:'Wat is het belangrijkste om te onthouden?',opties:[zonderHtml(ld.uitleg).split('. ')[0].slice(0,140)+'.','Je kiest het woord dat het mooist klinkt.','Je schrijft het op zoals je het hoort.']};
  const k=r.pick(f); const andere=f.filter(x=>x!==k).map(x=>zonderHtml(x[1]));
  const vul=['Er gaat niets mis: zo mag het ook.','Het is alleen een tikfout, de regel klopt wel.','Het woord is te lang, daarom is het fout.'];
  return {vraag:`Stel: iemand schrijft "${zonderHtml(k[0])}". Wat gaat er dan mis?`,opties:[zonderHtml(k[1])].concat(andere.slice(0,2)).concat(vul).slice(0,3)};
}
// dictee: het woord of de zin laten horen (zonder het in beeld te zetten)
function spreekDictee(){ try{ if(Q&&Q.it&&Q.it.dictee) spreek(Q.it.dictee) }catch(e){} }

// ===== Adaptieve engine: beheersing, treden, foutenbank (spaced repetition), vraagkeuze en niveau omhoog/omlaag =====
// Gewichten van de beheersing (lopend gemiddelde). Een fout weegt iets minder zwaar dan vroeger (.40/.30), zodat één
// misser een beheerst leerdoel niet meteen van 80% naar 48% gooit (nu 56%). Een goed antwoord bij meerkeuze telt
// voor 60%: daar zit 25% gokkans in. Een goed antwoord na een hint telt als een invulsom.
const GEWICHT = { t3zg:.30, t3zf:.30, t3gg:.20, t3gf:.25, t2g:.15, t2f:.15, t1g:.05, t1f:.08, spg:.15, spf:.25, hint:.10 };
const MC_FACTOR = .6;
// Taal: een goed antwoord bij meerkeuze telt voor 60% als het leerdoel ook een open vorm heeft (zelf schrijven is het doel).
// Leesvragen zijn altijd meerkeuze (zoals in de doorstroomtoets): die tellen volledig.
const AUTO_SEC = 5;                      // binnen 5 seconden goed (incl. tikken of typen op de iPad) = geautomatiseerd
// Leerdoelen met een open vorm gelden pas als beheerst (80%) na minstens één goed open antwoord. Alleen voor
// leerdoelen die na deze versie voor het eerst geoefend worden (og===0), zodat bestaande voortgang niet zakt.
const heeftOpen = ld => !!(ld&&ld.antw&&!ld.opties);
const ldS = id => S.ld[id] || {b:0,n:0,tr:0,rij:0,frij:0,l:0,u:0};
const domKey = (n,d) => n+'.'+d;

// beheersing van een domein op een niveau = gemiddelde van de leerdoelen (niet geoefend = 0)
const telMee = x => !x.sinds || (S&&S.aangemaakt&&S.aangemaakt>=x.sinds) || ldS(x.id).n>0;   // uitbreiding: ongeoefende nieuwe leerdoelen tellen bij oudere accounts nog niet mee
function domB(n,d){ const l=ldsVan(n,d).filter(telMee); if(!l.length) return 0; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function subB(n,d,sub){ const l=ldsVan(n,d,sub).filter(telMee); if(!l.length) return null; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function nivB(n){ return Math.round(DOMEINEN.reduce((s,d)=>s+domB(n,d.id),0)/4) }
const medaille = b => [...MEDAILLES].reverse().find(m=>b>=m.min)||null;
function domStatus(n,d){
  if(S.diplomas[n]) return 'beheerst';
  const b=domB(n,d); const x=S.dom[domKey(n,d)]||{};
  if(x.herk&&b<DREMPEL) return 'herkansing';
  return b>=DREMPEL?'check':'oefenen';
}
const toetsOpen = n => DOMEINEN.every(d=>domB(n,d.id)>=DREMPEL) && !S.diplomas[n] && (!S.klasinst||S.klasinst.toetsVrij!==false);
// aandachtspunten: zwakste onderdelen van een domein op het huidige niveau
function aandachtspunten(n,d,max=3){
  return (SUBDOMEINEN[d]||[]).map(s=>({s,b:subB(n,d,s.id)})).filter(x=>x.b!==null&&x.b<DREMPEL).sort((a,b)=>a.b-b.b).slice(0,max);
}

// ---------- verwerken van een antwoord ----------
// res: {goed, zeker(bool|null), gegeven, juist, mis, fouttype}
function verwerk(it,res){
  const ld=LD[it.ld]; const x=Object.assign({},ldS(it.ld)); const nu=Date.now();
  const zelfstandig = it.trede===3 && it.bron!=='instap-oefen';
  // 1. beheersing
  let w;
  if(it.bron==='spiegel') w=res.goed?GEWICHT.spg:GEWICHT.spf;
  else if(it.trede===1) w=res.goed?GEWICHT.t1g:GEWICHT.t1f;
  else if(it.trede===2) w=res.goed?GEWICHT.t2g:GEWICHT.t2f;
  else if(res.metHint) w=res.goed?GEWICHT.hint:GEWICHT.t3gf;
  else if(res.zeker===false) w=res.goed?GEWICHT.t3gg:GEWICHT.t3gf;
  else w=res.goed?GEWICHT.t3zg:GEWICHT.t3zf;
  if(it.trede===1&&!res.goed) w=0;                 // checkvraag fout: geen straf, wel extra uitleg
  if(res.goed&&it.vorm==='mc'&&it.trede===3&&ld.antw) w*=MC_FACTOR;   // er bestaat ook een open vorm: meerkeuze telt minder   // gokkans
  if(x.n===0&&x.og===undefined) x.og=0;
  if(res.goed&&!res.metHint&&it.trede===3&&['open','sab','tik','volgorde'].includes(it.vorm)) x.og=(x.og||0)+1;
  x.b = rondaf(x.b + w*((res.goed?100:0)-x.b),1);
  if(x.og===0&&heeftOpen(ld)&&x.b>=DREMPEL) x.b=DREMPEL-1;
  // tempo bij automatiseren (tafels, sommen tot 20): lopend gemiddelde van de tijd bij goede antwoorden, los van de beheersing
  if(ld.auto&&res.goed&&!res.metHint&&it.trede===3&&Q&&Q.t0){ const sec=Math.min(60,(Date.now()-Q.t0)/1000); x.tempo=x.tempo?rondaf(.7*x.tempo+.3*sec,1):rondaf(sec,1); x.snel=(x.snel||0)+(sec<=AUTO_SEC?1:0) }
  if(zelfstandig||it.bron==='spiegel') x.n++;
  // itemanalyse: eerste zelfstandige pogingen (geen herhaling/spiegel) → p-waarde per leerdoel voor de docent
  if(it.trede===3&&!['spiegel','herhaal','instap','onderhoud'].includes(it.bron)){ x.p3=(x.p3||0)+1; if(res.goed) x.g3=(x.g3||0)+1; else if(res.zeker===true) x.zf3=(x.zf3||0)+1 }
  // 2. treden (faded examples)
  if(it.bron==='spiegel'){ if(!res.goed) x.tr=Math.min(x.tr||3,2) }
  else if(x.tr===0){ x.tr = res.goed ? (res.zeker!==false?3:2) : 1 }      // instapvraag van een nieuw leerdoel
  else if(it.trede===1){ x.tr=2 }
  else if(it.trede===2){ if(res.goed){ x.tr=3; x.frij=0 } else { x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=1; x.frij=0 } } }
  else if(res.metHint){ x.rij=0; if(!res.goed){ x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  else { if(res.goed){ x.rij=(x.rij||0)+1; x.frij=0 } else { x.rij=0; x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  // signaal 'snel klikken': 5 van de laatste 10 zelfstandige antwoorden binnen 3 seconden én fout = waarschijnlijk niet gelezen
  if(it.trede===3&&Q&&Q.t0&&!res.metHint){ const sec=(Date.now()-Q.t0)/1000; S.klik=(S.klik||[]).concat([sec<3&&!res.goed?1:0]).slice(-10);
    if(S.klik.length>=10&&S.klik.reduce((a,b)=>a+b,0)>=5&&S.klikSignaal!==vandaag()){ S.klikSignaal=vandaag(); S.klik=[]; event({t:'signaal',soort:'snel klikken',niveau:S.niv}) } }
  onderhoudBij(it,res,x);
  x.l=nu; x.u=nu; S.ld[it.ld]=x;
  // 3. foutenbank
  if(it.trede===3||it.bron==='spiegel') foutenbank(it,res.metHint&&res.goed?Object.assign({},res,{goed:false,zeker:res.zeker1}):res);
  // 4. tellers, recente resultaten (voor niveau omlaag), domeinstatus
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
  if(it.niv===S.niv&&it.trede===3&&it.bron!=='spiegel'){ if(S.recNiv!==S.niv){S.rec=[];S.recNiv=S.niv} S.rec=S.rec.concat([res.goed?1:0]).slice(-24) }
  werkDomBij(it.niv,it.dom);
  // 5. log voor de Sheet
  if(!res.goed&&it.trede!==1) event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:TREDE_LABEL[it.vorm]||it.vorm,trede:it.trede,
    gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,fouttype:res.fouttype||(res.mis?'Misconceptie: '+res.mis:''),misc:misTag(res.fb,res.mis),regelkaart:!!it.rkGebruikt});
  if(it.bron==='spiegel'&&Q&&Q.vorigeFout) event({t:'fout',eid:Q.vorigeFout+'-sp',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Spiegelvraag',trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,spiegelGoed:res.goed});
  badgesBijwerken();
  bewaar();
}
function werkDomBij(n,d){
  const k=domKey(n,d); const oud=S.dom[k]||{}; const b=domB(n,d);
  const nieuw=Object.assign({},oud,{b,n:(oud.n||0)+1,l:Date.now(),u:Date.now()});
  if(oud.herk&&b>=DREMPEL) nieuw.herk=false;
  nieuw.st=domStatus(n,d); S.dom[k]=nieuw;
}

// ---------- foutenbank ----------
// één item per leerdoel; komt terug in dezelfde sessie (na 6-10 vragen) en daarna na 1 en 3 dagen.
// opgelost na 2 keer achter elkaar zelfstandig goed (3 keer bij "Zeker én fout").
function foutenbank(it,res){
  const k=it.ld; const f=S.fb[k]; const nu=Date.now();
  if(it.bron==='herhaal'&&f&&!f.opgelost){
    const g=Object.assign({},f,{u:nu});
    if(res.goed){ g.rij=(g.rij||0)+1; if(g.rij>=g.nodig){ g.opgelost=true; g.opgelostOp=nu } else { g.dueN=1e12; g.dueT=nu+[1,1,3][g.rij]*864e5 } }
    else { g.rij=0; g.dueN=S.aantal+6; g.dueT=0; if(res.zeker!==false){ g.zf=true; g.nodig=3 } g.gegeven=res.gegeven; g.juist=res.juist; g.keer=(g.keer||1)+1 }
    S.fb[k]=g; return;
  }
  if(res.goed||it.bron==='spiegel') return;
  const zf=res.zeker!==false;
  const basis=f&&!f.opgelost?f:{keer:0,t0:nu};
  S.fb[k]=Object.assign({},basis,{ld:it.ld,niv:it.niv,dom:it.dom,sub:it.sub,vorm:it.vorm,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,
    zf:!!(basis.zf||zf), nodig:(basis.zf||zf)?3:2, rij:0, keer:(basis.keer||0)+1, dueN:S.aantal+6+Math.floor(Math.random()*5), dueT:0, opgelost:false, t:nu, u:nu});
}
const fbOpen = () => Object.entries(S.fb).filter(([k,f])=>!f.opgelost&&LD[k]);
const fbDue = () => fbOpen().filter(([k,f])=>(f.dueN<=S.aantal)||(f.dueT&&f.dueT<=Date.now()));

// ---------- welke vraag komt nu? ----------
// ctx: {modus:'slim'|'domein'|'sub'|'ld'|'fouten', niv, dom, sub, ld, recent:[ldIds]}
function volgende(ctx){
  const niv=ctx.niv||S.niv; const recent=ctx.recent||[];
  const inScope = id => { const l=LD[id]; if(!l) return false;
    if(ctx.modus==='fouten'||ctx.modus==='herhaal') return true;
    if(ctx.modus==='ld') return id===ctx.ld;
    if(l.niv!==niv && !(ctx.modus==='slim'&&l.niv<niv)) return false;
    if(ctx.dom&&l.dom!==ctx.dom) return false; if(ctx.sub&&l.sub!==ctx.sub) return false; return true };
  // 1. foutenbank (Zeker én fout eerst)
  const due=fbDue().filter(([k])=>inScope(k)).sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t));
  const kans = ctx.modus==='fouten'||ctx.modus==='herhaal'?1 : due.length&&due[0][1].zf?.6:.35;
  if(due.length&&Math.random()<kans) return maakItem(due[0][0],{trede:3,vorm:LD[due[0][0]].antw?'open':'mc',bron:'herhaal'});
  if(ctx.modus==='fouten'){ const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t)); if(open.length) return maakItem(open[0][0],{trede:3,vorm:LD[open[0][0]].antw?'open':'mc',bron:'herhaal'}); return null }
  // 1b. herhaalmomenten (gespreide herhaling van beheerste leerdoelen)
  if(['slim','domein','herhaal'].includes(ctx.modus)){ const od=onderhoudDue().filter(([k])=>ctx.modus==='herhaal'||(LD[k].niv<=niv&&(!ctx.dom||LD[k].dom===ctx.dom)&&!recent.includes(k)));
    if(od.length&&(ctx.modus==='herhaal'||Math.random()<.3)) return maakItem(od[0][0],{trede:3,bron:'onderhoud'}); }
  if(ctx.modus==='herhaal') return null;
  if(ctx.modus==='ld') return itemVoor(ctx.ld);
  // 2. interleaving: na 3 keer hetzelfde leerdoel een verwarbaar leerdoel
  const laatste=recent.slice(-3);
  if(laatste.length===3&&laatste.every(x=>x===laatste[0])){
    const opties=(LD[laatste[0]].verwar||[]).filter(id=>LD[id]&&LD[id].niv<=niv);
    if(opties.length) return itemVoor(opties[Math.floor(Math.random()*opties.length)]);
  }
  // 3. domein kiezen (slim: zwakste domein krijgt voorrang) en daarbinnen het zwakste leerdoel
  let doms=ctx.dom?[ctx.dom]:DOMEINEN.map(d=>d.id);
  if(doms.length>1){
    const g=doms.map(d=>Math.max(5,105-domB(niv,d))+(recent.length&&LD[recent[recent.length-1]]?.dom===d?-20:0));
    let t=Math.random()*g.reduce((a,b)=>a+Math.max(1,b),0); let i=0; for(;i<g.length;i++){ t-=Math.max(1,g[i]); if(t<=0) break } doms=[doms[Math.min(i,doms.length-1)]];
  }
  let kand=LDS.filter(l=>l.niv===niv&&l.dom===doms[0]&&(!ctx.sub||l.sub===ctx.sub));
  // af en toe onderhoud van lagere niveaus; vaker (35%) in een domein waar de instaptoets een lager niveau aangaf, tot dat lagere niveau op 80% staat
  const prof=S.plaatsing&&S.plaatsing.profiel&&S.plaatsing.profiel[doms[0]]; const zwakDom=ctx.modus==='slim'&&prof&&prof<niv&&domB(prof,doms[0])<DREMPEL;
  if(ctx.modus==='slim'&&Math.random()<(zwakDom?.35:.12)){ const lager=LDS.filter(l=>l.niv<niv&&l.niv>=(zwakDom?prof:niv-2)&&l.dom===doms[0]); if(lager.length) kand=lager }
  if(!kand.length) kand=LDS.filter(l=>l.niv===niv);
  // beginstof groep 3 eerst: zolang die nog niet goed gaat, krijgt hij voorrang
  const score=l=>{ const x=ldS(l.id); return (100-x.b) + (l.begin&&x.b<80?35:0) + (x.tr===0?12:0) + Math.random()*25 - (recent.slice(-2).includes(l.id)?40:0) - (x.b>=95?30:0) };
  kand.sort((a,b)=>score(b)-score(a));
  return itemVoor(kand[0].id);
}
// Afwisselregel (standaardroutine vraagvormen): nooit meer dan twee keer achter elkaar meerkeuze als het leerdoel ook een andere vorm heeft.
function itemVoor(id){ const x=ldS(id), opt={trede:x.tr===0?3:x.tr,bron:x.tr===0?'nieuw':'oefen'};
  let it=maakItem(id,opt);
  // alle niveaus: bij een nieuw leerdoel eerst een korte leeropdracht (uitleg met een voorbeeld), één keer per leerdoel
  if(x.tr===0&&!(S.lo&&S.lo[id])){ it.leeropdracht=true; S.lo=Object.assign({},S.lo,{[id]:1}) }
  const h=(typeof SES!=='undefined'&&SES&&SES.soort==='oefen')?(SES.vormen=SES.vormen||[]):null;
  if(h&&it.vorm==='mc'&&h.length>=2&&h.slice(-2).every(v=>v==='mc')){
    const ld=LD[id]; let vs=[...new Set(vormen(ld))].filter(v=>v!=='mc');
    if(typeof sjabloonFilter==='function'&&vs.length) vs=[...new Set(sjabloonFilter(ld,vs))];
    if(typeof invoerStap==='function'&&invoerStap(ld)==='tik') vs=vs.filter(v=>['koppel','volgorde','tik','twee','schema'].includes(v));
    zoek: for(const vorm of shuffle(vs)) for(let k=0;k<30;k++){   // sommige opgaven kunnen een vorm niet (dan wordt het meerkeuze): andere seed proberen (5 was soms te weinig: W1.vorming, Z5)
      try{ const n=maakItem(id,Object.assign({},opt,{vorm})); if(n.vorm!=='mc'){ it=n; break zoek } }catch(e){} } }
  if(h){ h.push(it.vorm); if(h.length>10) h.shift() }
  return it }

// ---------- niveau omlaag ----------
// als op het huidige niveau 24 zelfstandige vragen gemaakt zijn en minder dan 40% goed is, gaat de leerling een niveau terug
// Eerder ingrijpen: na 10 zelfstandige vragen onder 40% komen bij de zwakste leerdoelen de uitgewerkte voorbeelden
// terug en krijgt de docent een signaal "vastgelopen" (één keer per niveau).
function checkVastgelopen(){
  if(!S.niv||S.recNiv!==S.niv||S.rec.length<10) return false;
  const laatste=S.rec.slice(-10); if(laatste.reduce((a,b)=>a+b,0)/10>=.4) return false;
  S.vast=S.vast||{}; if(S.vast[S.niv]) return false; S.vast=Object.assign({},S.vast,{[S.niv]:Date.now()});
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&l.stappen).sort((a,b)=>ldS(a.id).b-ldS(b.id).b).slice(0,4);
  zwak.forEach(l=>{ const x=ldS(l.id); if(x.tr===3) S.ld[l.id]=Object.assign({},x,{tr:2,frij:0,u:Date.now()}) });
  event({t:'signaal',soort:'vastgelopen',niveau:S.niv,leerdoelen:zwak.map(l=>l.id).join(' '),pGoed:Math.round(100*laatste.reduce((a,b)=>a+b,0)/10)});
  bewaar(); return true;
}
function checkNiveauOmlaag(){
  if(!S.niv||S.niv<=nivMin()||S.recNiv!==S.niv||S.rec.length<24) return false;
  const p=S.rec.reduce((a,b)=>a+b,0)/S.rec.length;
  if(p>=.4) return false;
  const van=S.niv; S.niv=van-1; S.rec=[]; S.recNiv=S.niv;
  event({t:'niveau',van,naar:S.niv,reden:'beheersing te laag'});
  bewaar(); return true;
}

// ---------- badges ----------
const BADGES = [
  {id:'start',e:'🚀',naam:'Gestart',uit:'Instaptoets gemaakt',test:()=>!!S.plaatsing},
  {id:'o100',e:'💯',naam:'100 opgaven',uit:'100 opgaven gemaakt',test:()=>S.aantal>=100},
  {id:'o500',e:'🏋️',naam:'500 opgaven',uit:'500 opgaven gemaakt',test:()=>S.aantal>=500},
  {id:'sab',e:'🕵️',naam:'Saboteur-jager',uit:'10 Saboteurs ontmaskerd (fout in een tekst gevonden en verbeterd)',test:()=>(S.sabGoed||0)>=10},
  {id:'fb10',e:'🧹',naam:'Opruimer',uit:'10 fouten uit je foutenbank opgelost',test:()=>Object.values(S.fb).filter(f=>f.opgelost).length>=10},
  {id:'zilver4',e:'🎯',naam:'Klaar voor de check',uit:'Alle vier de domeinen op zilver',test:()=>S.niv&&DOMEINEN.every(d=>domB(S.niv,d.id)>=80)},
  {id:'dip1',e:'🎓',naam:'Eerste diploma',uit:'Een taaltoets gehaald',test:()=>Object.keys(S.diplomas).length>=1},
  {id:'2f',e:'🏅',naam:'Niveau 8 (2F-niveau)',uit:'Taaltoets van Niveau 8 gehaald',test:()=>!!S.diplomas[8]},
  {id:'3f',e:'🏅',naam:'Niveau 11 (3F-niveau)',uit:'Taaltoets van Niveau 11 gehaald',test:()=>!!S.diplomas[11]},
  {id:'4f',e:'🏆',naam:'Niveau 12 (4F-niveau)',uit:'Taaltoets van Niveau 12 gehaald',test:()=>!!S.diplomas[12]}
];
function badgesBijwerken(){ BADGES.forEach(b=>{ if(!S.badges.includes(b.id)&&b.test()){ S.badges=S.badges.concat([b.id]); setTimeout(()=>melding(`${b.e} Badge: ${b.naam}`),600) } }) }

// ===== Voortgangsgrafieken (huisstijlkleuren): ringen, donuts en het onderdelenwiel =====
function boog(cx,cy,r,a0,a1){ // a in graden, 0 = boven, met de klok mee
  const p=a=>[cx+r*Math.sin(a*Math.PI/180), cy-r*Math.cos(a*Math.PI/180)];
  const [x0,y0]=p(a0),[x1,y1]=p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
// concentrische ringen (totaaloverzicht): vals [{b,k,label}]
function ringenSvg(vals,midden){
  const S0=230,c=S0/2; let o='';
  vals.forEach((v,i)=>{ const r=c-14-i*19;
    o+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="13"/>`;
    if(v.b>0) o+=`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*v.b))}" fill="none" stroke="${v.k}" stroke-width="13" stroke-linecap="round"/>`;
  });
  o+=`<text x="${c}" y="${c+4}" text-anchor="middle" class="ringgetal">${esc(midden)}</text>`;
  return `<svg class="ringen" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="Totaaloverzicht">${o}</svg>`;
}
function donutSvg(b,k,klein=false){
  const S0=klein?90:130,c=S0/2,r=c-12,sw=klein?11:15;
  return `<svg class="donut" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="${b}%"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="${sw}"/>${b>0?`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*b))}" fill="none" stroke="${k}" stroke-width="${sw}" stroke-linecap="round"/>`:''}<text x="${c}" y="${c+(klein?6:8)}" text-anchor="middle" class="donutgetal" style="font-size:${klein?19:26}px">${b}%</text></svg>`;
}
// onderdelenwiel: taartpunten = onderdelen, ringen = niveau 1 (binnen) t/m 12 (buiten)
function wielSvg(dom,huidig){
  const subs=SUBDOMEINEN[dom]; const k=DOM[dom].k; const m=subs.length; const W=520,c=W/2, r0=48, dr=Math.floor(196/NIVEAUS.length), gap=3;
  let o='';
  subs.forEach((s,i)=>{
    const a0=i*360/m+gap/2, a1=(i+1)*360/m-gap/2;
    for(let n=1;n<=NIVEAUS.length;n++){
      const ri=r0+(n-1)*dr, ro=ri+dr-2; const b=subB(n,dom,s.id);
      const p=a=>[c+Math.sin(a*Math.PI/180),-Math.cos(a*Math.PI/180)];
      const [sx,sy]=p(a0),[ex,ey]=p(a1); const gr=a1-a0>180?1:0;
      const d=`M${(c+ (sx-c)*ri).toFixed(1)} ${(c+sy*ri).toFixed(1)} A${ri} ${ri} 0 ${gr} 1 ${(c+(ex-c)*ri).toFixed(1)} ${(c+ey*ri).toFixed(1)} L${(c+(ex-c)*ro).toFixed(1)} ${(c+ey*ro).toFixed(1)} A${ro} ${ro} 0 ${gr} 0 ${(c+(sx-c)*ro).toFixed(1)} ${(c+sy*ro).toFixed(1)} Z`;
      const op = b===null?0: b>=DREMPEL?1: b>=50?.62: b>0?.32:.1;
      const fill = b===null?'var(--ring-leeg)':k;
      o+=`<path d="${d}" fill="${fill}" fill-opacity="${b===null?1:Math.max(op,.1)}" stroke="${n===huidig?'var(--ink)':'none'}" stroke-width="${n===huidig?1.5:0}" class="wielcel" data-sub="${s.id}" data-n="${n}" onclick="go('domein',{dom:'${dom}',niv:${n},sub:'${s.id}'})"><title>${esc(s.naam)} · Niveau ${n}${b===null?' (geen opgaven)':': '+b+'%'}</title></path>`;
    }
    const am=(a0+a1)/2, rl=r0+NIVEAUS.length*dr+18, lx=c+rl*Math.sin(am*Math.PI/180), ly=c-rl*Math.cos(am*Math.PI/180);
    const anchor=Math.abs(lx-c)<20?'middle':lx>c?'start':'end';
    o+=`<text x="${lx.toFixed(1)}" y="${(ly+5).toFixed(1)}" text-anchor="${anchor}" class="wiellabel">${esc(s.naam)}</text>`;
  });
  o+=`<circle cx="${c}" cy="${c}" r="${r0-6}" fill="var(--kaart)" stroke="var(--lijn)"/><text x="${c}" y="${c-4}" text-anchor="middle" class="wielmidden">Niveau</text><text x="${c}" y="${c+22}" text-anchor="middle" class="wielmidden groot">${huidig||'–'}</text>`;
  return `<svg class="wiel" viewBox="-130 -10 ${W+260} ${W+20}" role="img" aria-label="Voortgang per onderdeel en niveau">${o}</svg>`;
}

// ===== Vragenbank: hulpfuncties om leerdoelen compact te beschrijven =====
// De vragenbank bestaat uit lijsten (woorden, zinnen, teksten) en een paar "fabrieken" die daar leerdoelen van maken.
// Notatie in de lijsten:
//   meerkeuze  'vraag|goed antwoord|fout§feedback§denkfout|fout§feedback|…|uitleg:waarom het goede antwoord goed is'
//   aantikken  'opdracht|zin met *doelwoorden* tussen sterretjes|uitleg'
//   saboteur   'inleiding|zin # zin met {fout→goed} # zin|uitleg|denkfout'
//   volgorde   'opdracht|deel # deel # deel (in de goede volgorde)|ook=1,0,2,3' (andere goede volgorde, optioneel)
//   vergelijk  'opdracht|goed antwoord|bijna goed|fout|kijkwijzer;kijkwijzer'
const Cap = s => s.charAt(0).toUpperCase()+s.slice(1);
function splitOpt(x){ const [t,fb,tag]=String(x).split('§'); return [t.trim(),(fb||'').trim(),(tag||'').trim()] }
function parseMC(regel){
  const d=regel.split('|').map(x=>x.trim()); let uitleg='';
  if(/^uitleg:/.test(d[d.length-1])) uitleg=d.pop().slice(7).trim();
  const [vraag,goed,...fout]=d; return {vraag,goed,fout:fout.map(splitOpt),uitleg};
}
// meerkeuze uit een lijst; def.vraag kan de vraag aankleden (v.vraag is het eerste veld)
function P(def,regels){
  const alg=regels.filter(x=>/^uitleg:/.test(x)).map(x=>x.slice(7).trim()).join(' ');
  const pool=regels.filter(x=>!/^uitleg:/.test(x)).map(parseMC); if(alg) pool.forEach(q=>{ if(!q.uitleg) q.uitleg=alg });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>v.vraag,
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>[f[0],false,f[1],f[2]||def.tag||''])),
    goedUitleg:v=>v.uitleg
  },def,{pool}));
}
// meerkeuze én zelf schrijven: het goede antwoord kan ook getypt worden (bv. het goede woord in een zin)
function PO(def,regels){ return P(Object.assign({antw:v=>v.goed.replace(/<[^>]+>/g,''),fouten:v=>v.fout.map(f=>[f[0].replace(/<[^>]+>/g,''),f[1],f[2]||def.tag||''])},def),regels) }

// ---------- aantikken ----------
function tikParse(zin){
  zin=zin.replace(/\*([^*]+)\*/g,(m,x)=>x.trim().split(/\s+/).map(w=>'*'+w+'*').join(' '));
  const woorden=[],goed=[];
  zin.trim().split(/\s+/).forEach(w=>{ const m=w.match(/^\*(.+?)\*([.,!?:;"]*)$/); if(m){ goed.push(woorden.length); woorden.push(m[1]+m[2]) } else woorden.push(w) });
  return {woorden,goed};
}
// in de meerkeuzevorm is er niets om aan te tikken: maak van de tikopdracht een gewone vraag
function tikVraag(o){
  o=String(o||'').trim(); let m;
  if((m=o.match(/^Tik het (dier|ding) aan\.$/))) return `Welk woord is een ${m[1]}?`;
  if((m=o.match(/^Tik het woord aan dat (.+)\.$/))) return `Welk woord ${m[1]}?`;
  if(o==='Tik alle werkwoorden van het gezegde aan.') return 'Welke woorden zijn samen de werkwoorden van het gezegde?';
  if((m=o.match(/^Tik (het|de) (.+?) aan\.$/))) return `Wat is ${m[1]} ${m[2]} in deze zin?`;
  return o;
}
function T(def,regels){
  const pool=regels.map(x=>{ const [opdracht,zin,uitleg,tag]=x.split('|').map(y=>(y||'').trim()); const t=tikParse(zin); return {opdracht,zin:t.woorden.join(' '),woorden:t.woorden,goed:t.goed,uitleg,tag} });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>`${tikVraag(v.opdracht)}<br><i>${esc(v.zin)}</i>`,
    tik:v=>({vraag:v.opdracht,woorden:v.woorden,goed:v.goed,uitleg:v.uitleg,tag:v.tag||def.tag||''}),
    opties:v=>{ const g=v.goed.map(i=>v.woorden[i]).join(' ').replace(/[.,!?:;"]+$/,''); const rest=[...new Set(v.woorden.filter((w,i)=>!v.goed.includes(i)).map(w=>w.replace(/[.,!?:;"]+$/,'')))].filter(w=>w&&w.toLowerCase()!==g.toLowerCase());
      const kies=RNG(v.woorden.length*7+v.goed[0]).shuffle(rest).slice(0,3); return [[g,true]].concat(kies.map(w=>[w,false,v.uitleg,v.tag||def.tag||''])) },
    goedUitleg:v=>v.uitleg
  },def,{pool}));
}
// ---------- zinsdelen: zinnen met haakjes, bv. '[o:Mijn broer] [pv:speelt] [bb:elke dag] [lv:voetbal].' ----------
const ROLNAAM={o:'het onderwerp',pv:'de persoonsvorm',lv:'het lijdend voorwerp',mv:'het meewerkend voorwerp',bb:'de bijwoordelijke bepaling',wg:'het werkwoordelijk gezegde',ng:'het naamwoordelijk gezegde',vv:'het voorzetselvoorwerp',bz:'de bijzin'};
function zinParse(z){
  const tok=[]; const re=/\[(\w+):([^\]]+)\]|([^\s\[\]]+)/g; let m, groep=0;
  while((m=re.exec(z))){
    if(m[1]){ groep++; m[2].trim().split(/\s+/).forEach(w=>tok.push({w,rol:m[1],g:groep})) }
    else if(/^[.,!?:;"]+$/.test(m[3])&&tok.length) tok[tok.length-1].w+=m[3];
    else { groep++; tok.push({w:m[3],rol:'',g:groep}) }
  }
  return tok;
}
// rollen: welke rol(len) aangetikt moeten worden; 'wg' = alle werkwoorden van het gezegde (pv + wg), 'ng' = pv + ng
function ZD(def,rol,zinnen){
  const doel=rol==='wg'?['pv','wg']:rol==='ng'?['pv','ng']:[rol];
  const pool=zinnen.map(zinParse).filter(t=>t.some(x=>x.rol===rol||(rol==='wg'&&x.rol==='pv')));
  const naam=def.rolnaam||ROLNAAM[rol];
  return L(Object.assign({
    gen:r=>({t:r.pick(pool)}),
    vraag:v=>`${tikVraag(`Tik ${naam} aan.`)}<br><i>${esc(v.t.map(x=>x.w).join(' '))}</i>`,
    tik:v=>({vraag:`Tik ${naam} aan.`,woorden:v.t.map(x=>x.w),goed:v.t.map((x,i)=>doel.includes(x.rol)?i:-1).filter(i=>i>=0),uitleg:def.uitleg,tag:'zinsdeel'}),
    opties:v=>{ const groepen={}; v.t.forEach(x=>{ (groepen[x.g]=groepen[x.g]||{rol:x.rol,w:[]}).w.push(x.w.replace(/[.,!?:;"]+$/,'')) });
      const g=v.t.filter(x=>doel.includes(x.rol)).map(x=>x.w.replace(/[.,!?:;"]+$/,'')).join(' ');
      const rest=Object.values(groepen).filter(x=>!doel.includes(x.rol)).map(x=>x.w.join(' ')).filter(x=>x&&x.toLowerCase()!==g.toLowerCase());
      return [[g,true]].concat([...new Set(rest)].slice(0,3).map(x=>[x,false,def.uitleg,'zinsdeel'])) },
    goedUitleg:()=>def.uitleg
  },def));
}
// ---------- saboteur: een korte tekst met één fout ----------
function parseSab(regel){
  const [intro,zinnen,uitleg,tag]=regel.split('|').map(x=>(x||'').trim());
  const z=zinnen.split('#').map(x=>x.trim()); let fout=-1, juist='', fw='';
  const toon=z.map((s,i)=>s.replace(/\{([^}→]*)→([^}]*)\}/,(m,a,b)=>{ fout=i; fw=a; juist=b; return a }));
  const goed=z.map(s=>s.replace(/\{([^}→]*)→([^}]*)\}/,(m,a,b)=>`<b>${b}</b>`));
  return {intro,zinnen:toon,goed,fout,juist,fw,uitleg,tag};
}
// ook goed: de hele verbeterde zin, of alleen de woorden die veranderen (gemeenschappelijk begin en eind weggelaten)
function sabAlt(v){
  const zin=v.goed[v.fout].replace(/<[^>]+>/g,'').replace(/[.!?]+$/,''), alt=[zin];
  const a=v.fw.split(/\s+/), b=v.juist.split(/\s+/); let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++;
  let j=0; while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j]) j++;
  const kern=b.slice(i,b.length-j).join(' ').replace(/[,.;:]+$/,''); if(kern&&kern!==v.juist) alt.push(kern);
  return alt;
}
function SB(def,regels){
  const pool=regels.map(parseSab);
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>`${v.intro}<br>${v.zinnen.map((z,i)=>`<span class="zinnr">${i+1}</span> ${esc(z)}`).join('<br>')}<br><b>In welke zin staat een fout?</b>`,
    opties:v=>v.zinnen.map((z,i)=>[`Zin ${i+1}`,i===v.fout,i===v.fout?'':'Deze zin is goed. Tip voor de foute zin: '+v.uitleg,v.tag||def.tag||'']),
    sab:v=>({intro:v.intro,stappen:v.zinnen.map(esc),fout:v.fout,juist:v.juist,alt:sabAlt(v),vrij:!!def.vrij,fw:v.fw,vraag:def.vrij?`Herschrijf "${v.fw}" zodat het goed is.`:`Hoe moet "${v.fw}" wel?`,uitleg:v.uitleg,goed:v.goed,tag:v.tag||def.tag||''}),
    goedUitleg:v=>`Het moet zijn: <b>${esc(v.juist)}</b>. ${v.uitleg}`
  },def,{pool}));
}
// ---------- volgorde ----------
const vgWoorden=v=>v.delen.length>=3&&v.delen.every(d=>!/\s/.test(d));
// drie foute zinnen: andere volgorde, met een ander eerste woord (dan staat de hoofdletter niet vooraan, dus zeker fout)
function vgZinnen(v){
  const punt=(v.delen[v.delen.length-1].match(/[.!?]+$/)||[''])[0], kaal=v.delen.map((d,i)=>i===v.delen.length-1?d.slice(0,d.length-punt.length):d);
  const zin=idx=>idx.map(i=>kaal[i]).join(' ')+punt, n=kaal.length, goed=zin([...Array(n).keys()]);
  const r=RNG(n*31+kaal.join('').length), fout=new Set(); let poging=0;
  while(fout.size<3&&poging++<200){ const idx=r.shuffle([...Array(n).keys()]); if(idx[0]===0) continue; const z=zin(idx); if(z!==goed) fout.add(z) }
  return [[esc(goed),true]].concat([...fout].map(z=>[esc(z),false,'Een zin begint met het woord met de hoofdletter en eindigt met de punt of het vraagteken. Lees de zin hardop: klinkt hij goed?','verband']));
}
// 'Zet de stappen van X in volgorde.' wordt in de meerkeuzevorm 'Welke stap van X komt eerst?'
function vgEerst(o){
  const m=String(o||'').match(/^Zet (?:de|het) (zinnen|stappen|delen|onderdelen|verhaal)(.*?) in (?:de goede )?volgorde\.$/);
  if(!m) return `${o} Wat komt eerst?`;
  const enk={zinnen:'Welke zin',stappen:'Welke stap',delen:'Welk deel',onderdelen:'Welk onderdeel',verhaal:'Welke zin van het verhaal'}[m[1]];
  if(m[1]==='stappen'&&m[2]) return `Welke stap komt eerst bij ${m[2].replace(/^ (van|voor) /,'')}?`;
  return `${enk}${m[2]} komt eerst?`;
}
function VG(def,regels){
  const pool=regels.map(x=>{ const [vraag,delen,ook]=x.split('|').map(y=>(y||'').trim()); return {vraag,delen:delen.split('#').map(y=>y.trim()),ook:ook?ook.replace(/^ook=/,'').split(';').map(o=>o.split(',').map(Number)):[]} });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    // losse woorden: kies uit hele zinnen (duidelijk voor groep 3-4); grotere delen: welk deel komt eerst?
    vraag:v=>vgWoorden(v)?`Welke zin is goed?<br><i>${RNG(v.delen.join('').length).shuffle(v.delen).map(esc).join(' &nbsp;·&nbsp; ')}</i>`:`${RNG(v.delen.join('').length).shuffle(v.delen).map(d=>`• ${esc(d)}`).join('<br>')}<br><b>${vgEerst(v.vraag)}</b>`,
    opties:v=>vgWoorden(v)?vgZinnen(v):[[esc(v.delen[0]),true]].concat(v.delen.map((d,i)=>i).filter(i=>i>0&&!v.ook.some(o=>o[0]===i)).slice(0,3).map(i=>[esc(v.delen[i]),false,'Dit deel komt later. Zoek het deel dat het begin vormt: het noemt het onderwerp of het eerste wat er gebeurt.','verband'])),   // een deel dat in een andere goede volgorde vooraan mag staan, is geen afleider
    volg:v=>({vraag:vgWoorden(v)?'Maak een zin van deze woorden. Tik de woorden aan in de goede volgorde.':v.vraag,delen:v.delen.map(esc),ook:v.ook}),
  },def,{pool}));
}
// ---------- drie antwoorden vergelijken (schrijven) ----------
function V3(def,regels){
  const pool=regels.map(x=>{ const [vraag,goed,bijnaR,foutR,kijk,tekst]=x.split('|').map(y=>(y||'').trim()); const [bijna,bfb]=splitOpt(bijnaR), [fout,ffb]=splitOpt(foutR); return {vraag,goed,bijna,fout,bfb,ffb,kijk:kijk.split(';').map(k=>k.trim()),tekst} });   // achter § mag eigen feedback staan
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    tekst:v=>v.tekst?`<p>${v.tekst}</p>`:'',
    vraag:v=>`${v.vraag} Welk antwoord is het best?`,
    opties:v=>[[esc(v.goed),true],[esc(v.bijna),false,'Dit antwoord is bijna goed. '+(v.bfb||v.kijk[0]),'stijl'],[esc(v.fout),false,'Dit antwoord voldoet niet. '+(v.ffb||v.kijk.join(' ')),'stijl']],
    v3:v=>({vraag:v.vraag,goed:esc(v.goed),bijna:esc(v.bijna),fout:esc(v.fout),kijkwijzer:v.kijk}),
    goedUitleg:v=>v.kijk.join(' ')
  },def,{pool}));
}
// ---------- woordenschat: één lijst per niveau, drie leerdoelen ----------
// regel: 'woord|betekenis|voorbeeldzin met ~ op de plek van het woord|synoniem|tegenstelling'
// optioneel zesde veld: woorden (met komma's) die hier ook goed zouden zijn en dus nooit afleider mogen zijn (snel: hard)
function parseWoord(x){ const [w,bet,zin,syn,teg,niet]=x.split('|').map(y=>(y||'').trim()); return {w,bet,zin,syn,teg,niet:niet?niet.split(',').map(y=>y.trim()):[]} }
function woordenschat(niv,regels){
  const lijst=regels.map(parseWoord);
  const anderen=(r,e,veld,n=3)=>[...new Set(r.shuffle(lijst.filter(x=>x!==e&&x[veld]&&x[veld]!==e[veld]&&x.w!==e[veld]&&x[veld]!==e.syn&&x[veld]!==e.teg&&!e.niet.includes(x[veld]))).map(x=>x[veld]))].slice(0,n);
  const gat=e=>e.zin.replace('~',`<span class="gat">${esc(e.w[0])}…</span>`);
  L({id:`W${niv}.betekenis`,niv,dom:'W',sub:'betekenis',naam:'Wat betekent het woord?',flits:true,
    uitleg:'Lees het woord en denk aan een zin waarin je het gebruikt. Kies dan de betekenis die in die zin past. Twijfel je? Streep eerst weg wat zeker niet kan.',
    gen:r=>{ const e=r.pick(lijst); return {e,f:anderen(r,e,'bet')} },
    vraag:v=>`Wat betekent <b>${esc(v.e.w)}</b>?`,
    opties:v=>[[esc(v.e.bet),true]].concat(v.f.map(b=>[esc(b),false,`Dat is de betekenis van een ander woord. "${v.e.w}" betekent: ${v.e.bet}.`,'woord'])),
    koppel:(v,r)=>({vraag:'Koppel elk woord aan de betekenis.',paren:r.shuffle(lijst).slice(0,4).map(x=>[esc(x.w),esc(x.bet)])}),
    goedUitleg:v=>`Bijvoorbeeld: ${esc(v.e.zin.replace('~',v.e.w))}`});
  L({id:`W${niv}.context`,niv,dom:'W',sub:'context',naam:'Het goede woord in de zin',
    uitleg:'Lees de hele zin. Welk woord past bij de betekenis van de zin? De eerste letter staat er al.',
    gen:r=>{ const e=r.pick(lijst.filter(x=>x.zin.includes('~'))); return {e,f:anderen(r,e,'w')} },
    vraag:v=>`Welk woord past op de open plek?<br>${gat(v.e)}`,
    opties:v=>[[esc(v.e.w),true]].concat(v.f.map(w=>[esc(w),false,`"${w}" past hier niet. Kijk naar de betekenis van de hele zin.`,'woord'])),
    antw:v=>v.e.w, fouten:v=>v.f.map(w=>[w,`"${w}" past hier niet. Het goede woord betekent: ${v.e.bet}.`,'woord']),
    goedUitleg:v=>`${esc(v.e.w)}: ${esc(v.e.bet)}.`});
  const rel=lijst.filter(x=>x.syn||x.teg);
  if(rel.length>=4) L({id:`W${niv}.relaties`,niv,dom:'W',sub:'relaties',naam:'Hetzelfde of juist het tegenovergestelde',flits:true,
    uitleg:'Een synoniem betekent (bijna) hetzelfde. Een tegenstelling betekent het omgekeerde. Vervang het woord in een zin: klopt de zin dan nog (synoniem) of zegt hij het omgekeerde (tegenstelling)?',
    gen:r=>{ const e=r.pick(rel); const soort=e.syn&&(!e.teg||r.ja())?'syn':'teg'; return {e,soort,f:anderen(r,e,soort).concat(anderen(r,e,soort==='syn'?'teg':'syn')).filter((x,i,a)=>x!==e[soort]&&a.indexOf(x)===i).slice(0,3)} },
    vraag:v=>v.soort==='syn'?`Welk woord betekent ongeveer hetzelfde als <b>${esc(v.e.w)}</b>?`:`Wat is het tegenovergestelde van <b>${esc(v.e.w)}</b>?`,
    opties:v=>[[esc(v.e[v.soort]),true]].concat(v.f.map(w=>[esc(w),false,v.soort==='syn'?`"${w}" betekent iets anders. "${v.e.w}" betekent: ${v.e.bet}.`:`"${w}" is niet het omgekeerde van "${v.e.w}".`,'woord'])),
    goedUitleg:v=>`${esc(v.e.w)}: ${esc(v.e.bet)}.`});
  return lijst;
}

// ---------- spelling: woorden per categorie (dictee + kiezen) ----------
// regel: 'woord|zin met ~|fout,fout,fout|extra (bv. klankgroepen of verlengde vorm)'
function parseSp(x){ const [w,zin,f,extra]=x.split('|').map(y=>(y||'').trim()); return {w,zin,f:f?f.split(',').map(y=>y.trim()).filter(Boolean):[],extra:extra||''} }
function SP(def,cat,regels){
  const lijst=regels.map(parseSp);
  return L(Object.assign({
    uitleg:cat.uitleg, flits:true,
    gen:r=>Object.assign({},r.pick(lijst)),
    vraag:v=>`Luister en schrijf het woord op.<br><i>${esc(v.zin).replace('~','<span class="gat"></span>')}</i>`,
    dictee:v=>`${v.w}. ${v.zin.replace('~',v.w)}`,
    antw:v=>v.w,
    fouten:v=>v.f.map(x=>{ const [t,fb]=splitOpt(x); return [t,fb||cat.fb(v,t),cat.tag] }),
    opties:v=>[[esc(v.w),true]].concat(v.f.slice(0,3).map(x=>{ const [t,fb]=splitOpt(x); return [esc(t),false,fb||cat.fb(v,t),cat.tag] })),
    stappen:cat.stappen?v=>cat.stappen(v):undefined,
    waarom:cat.waarom,
    goedUitleg:v=>cat.goed?cat.goed(v):''
  },def,{lijst}));
}
// in de flits en bij meerkeuze is de vraag: welk woord past in de zin en is goed geschreven? (dictee alleen bij open)
// Afleiders zijn bij voorkeur geen bestaande woorden; is een afleider wel een woord (bomen/bommen), dan mag het niet in de zin passen.
const _maakItemSp=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemSp(id,opt); const ld=LD[id]; if(ld&&ld.lijst&&ld.dictee&&it.vorm!=='open'&&it.vorm!=='faded2'){ it.dictee=''; it.vraag=`Welk woord past in de zin en is goed geschreven?<br><i>${esc(it.v.zin).replace('~','<span class="gat"></span>')}</i>` } return it };
// losse woorden in de goede volgorde: geen meerkeuze maar zelf de zin maken door de woorden aan te tikken (ook in de toetsen; niet in de flits)
const _maakItemVg=maakItem;
maakItem=function(id,opt={}){ let it=_maakItemVg(id,opt); const ld=LD[id];
  if(ld&&ld.volg&&it.vorm==='mc'&&opt.bron!=='flits'&&it.v&&it.v.delen&&vgWoorden(it.v)){ try{ const n=_maakItemVg(id,Object.assign({},opt,{vorm:'volgorde'})); if(n.vorm==='volgorde') it=n }catch(e){} }
  return it };

// ---------- werkwoordspelling: werkwoorden met hun vormen, zinnen worden gebouwd ----------
// regel: 'hele werkwoord|stam|verleden tijd (enkelvoud)|voltooid deelwoord|hulpwerkwoord h/z|aanvulling|bijvoeglijk: zelfst. naamwoord'
function parseWW(x){ const [inf,stam,vt,vd,hulp,aanv,bn]=x.split('|').map(y=>(y||'').trim()); return {inf,stam,vt,vd,hulp,aanv,bn} }
const metT = s => /t$/.test(s)?s:s+'t';
const PERS = [
  {s:'ik',p:'ik'},{s:'jij',p:'jij'},{s:'je',p:'jij'},{s:'hij',p:'hij'},{s:'Fatima',p:'hij'},{s:'Noor',p:'hij'},{s:'Daan',p:'hij'},{s:'mijn moeder',p:'hij'},{s:'het meisje',p:'hij'},{s:'u',p:'u'},
  {s:'wij',p:'mv'},{s:'jullie',p:'mv'},{s:'de kinderen',p:'mv'},{s:'Sem en Aya',p:'mv'}];
const TIJDWOORD = ['Morgen','Vandaag','Nu','Elke dag','Straks','Soms'];
const VERLEDEN = ['Gisteren','Vorige week','Toen','Vroeger'];
function vormTT(w,p,inv){ if(p==='ik') return w.stam; if(p==='jij') return inv?w.stam:metT(w.stam); if(p==='mv') return w.inf; return metT(w.stam) }
// de letter die bepaalt of het -te of -de wordt: de laatste klank van de stam, met v en z uit het hele werkwoord
function kofLetter(w){ const b=w.inf.replace(/en$/,''); if(/ch$/.test(b)) return 'ch'; return b.slice(-1) }
const inKofschip = l => ['t','k','f','s','ch','p'].includes(l);
// regels die over zinnen gaan
function zinTT(w,ps,r){
  const v=r.pick(['gewoon','inversie','vraag']); const inf=`(${w.inf})`;
  if(v==='gewoon') return {tekst:`${Cap(ps.s)} ___ ${inf} ${w.aanv}.`,inv:false};
  if(v==='inversie') return {tekst:`${r.pick(TIJDWOORD)} ___ ${inf} ${ps.s} ${w.aanv}.`,inv:true};
  return {tekst:`___ ${inf} ${ps.s} ${w.aanv}?`,inv:true};
}
function ttFouten(w,ps,inv,goed){
  const f=[]; const t=metT(w.stam);
  const regel = ps.p==='ik'?'Bij ik schrijf je alleen de stam, zonder t.' : ps.p==='mv'?'Het onderwerp is meervoud: dan schrijf je het hele werkwoord.' : ps.p==='jij'&&inv?'Staat jij of je achter de persoonsvorm? Dan geen t: alleen de stam.' : ps.p==='jij'?'Staat jij of je vóór de persoonsvorm? Dan stam + t.' : `Bij ${ps.s} is het stam + t.`;
  [w.stam,t,w.inf].forEach(x=>{ if(x!==goed) f.push([x,regel+(x===w.inf&&ps.p!=='mv'?' Het onderwerp is enkelvoud: dus niet het hele werkwoord.':''),'dt']) });
  if(/d$/.test(w.stam)){ const fout=w.stam.slice(0,-1)+'t'; if(fout!==goed) f.push([fout,`De stam van ${w.inf} is ${w.stam}, met een d. Die d blijft staan${goed===t?', en daar komt een t achter: '+goed:''}.`,'dt']) }
  return f;
}
// ---------- beslisschema werkwoordspelling (groep 5-8 en verder) ----------
// Het kind tikt eerst de stappen aan (welke vorm, onderwerp, stam, regel) en schrijft daarna zelf het woord.
// Elke stap heeft een vaste plek in het schema, zodat het kind steeds dezelfde route leert.
const WW_TIJD = ['Tegenwoordige tijd: nu of vaak','Verleden tijd: vroeger','Voltooid deelwoord: na hebben of zijn, of als bijvoeglijk naamwoord'];
function wwTijdStap(goed,fb){ return {vraag:'Welke vorm zoek je?',vast:true,opties:WW_TIJD.map((t,i)=>[t,i===goed,fb])} }
function wwStamStap(w){
  const f=[w.inf.replace(/n$/,''),w.inf.replace(/en$/,''),metT(w.stam),w.stam.replace(/d$/,'t'),w.stam+'e'].filter((x,i,a)=>x&&x!==w.stam&&x!==w.inf&&a.indexOf(x)===i).slice(0,2);
  return {vraag:`Wat is de stam van <b>${esc(w.inf)}</b>?`,opties:[[esc(w.stam),true]].concat(f.map(x=>[esc(x),false,`De stam is het hele werkwoord min -en: ${esc(w.inf)} → <b>${esc(w.stam)}</b>.`]))};
}
function wwKofStap(w,n){ const l=kofLetter(w), k=inKofschip(l);
  return {vraag:`Kijk naar de laatste letter van <b>${esc(w.inf)}</b> zonder -en: <b>${esc(l)}</b>. Zit die in 't kofschip (t, k, f, s, ch, p)?`,vast:true,
    opties:[[`Ja: stam + te${n}`,k,`${esc(l)} zit niet in 't kofschip, dus stam + de${n}.`],[`Nee: stam + de${n}`,!k,`${esc(l)} zit wél in 't kofschip, dus stam + te${n}.`]]} }
const WW_REGELS = ['ik: alleen de stam','jij of je áchter de persoonsvorm: alleen de stam','hij, zij, het, u, een naam, of jij/je vóór de persoonsvorm: stam + t','meervoud (wij, jullie, zij, twee mensen): het hele werkwoord'];
function wwSchemaTT(v){
  const regel=v.ps.p==='ik'?0:v.ps.p==='jij'&&v.z.inv?1:v.ps.p==='mv'?3:2;
  const zin=v.z.tekst.toLowerCase(), k=v.w.inf.length;
  const anders=PERS.filter(x=>x.s!==v.ps.s&&!zin.includes(x.s.toLowerCase())&&!x.s.toLowerCase().includes(v.ps.s.toLowerCase()));
  const af=[anders[k%anders.length],anders[(k*3+1)%anders.length]].filter((x,i,a)=>a.indexOf(x)===i).map(x=>[esc(x.s),false,`Kijk in de zin: wie of wat doet het? Dat is <b>${esc(v.ps.s)}</b>.`]);
  return [wwTijdStap(0,'Er staat geen hebben of zijn bij, en de zin gaat over nu (of later): tegenwoordige tijd.'),
    {vraag:'Wie of wat doet het? Dat is het onderwerp.',opties:[[esc(v.ps.s),true]].concat(af)},
    wwStamStap(v.w),
    {vraag:`Het onderwerp is <b>${esc(v.ps.s)}</b>${v.ps.p==='jij'?(v.z.inv?', en het staat áchter de persoonsvorm':', en het staat vóór de persoonsvorm'):''}. Welke regel hoort erbij?`,vast:true,
     opties:WW_REGELS.map((t,i)=>[t,i===regel,`Bij <b>${esc(v.ps.s)}</b> hoort: ${WW_REGELS[regel]}.`])}];
}
function wwSchemaVT(v){ return [wwTijdStap(1,'De zin gaat over vroeger: verleden tijd.'),wwStamStap(v.w),wwKofStap(v.w,v.mv?'n':'')] }
function wwSchemaVD(v){ const extra=/^ge/.test(v.goed)&&!/^ge/.test(v.w.inf), t=/t$/.test(v.goed), l=kofLetter(v.w);
  return [wwTijdStap(2,'Er staat een vorm van hebben of zijn bij: dan zoek je het voltooid deelwoord.'),wwStamStap(v.w),
    {vraag:'Komt er ge- voor?',vast:true,opties:[['Ja: er komt ge- voor',extra,'Het werkwoord begint al met be-, ge-, ver-, her-, ont- of er-: dan komt er geen ge- voor.'],['Nee: het werkwoord begint al met be-, ge-, ver-, her-, ont- of er-',!extra,'Het werkwoord begint niet met be-, ge-, ver-, her-, ont- of er-, dus er komt ge- voor.']]},
    {vraag:`Eindigt het op een t of een d? De laatste letter van <b>${esc(v.w.inf)}</b> zonder -en is <b>${esc(l)}</b>.`,vast:true,opties:[["t: de letter zit in 't kofschip",t,`${esc(l)} zit niet in 't kofschip: een d. Controleer door te verlengen: de ${esc(v.goed)}e …`],["d: de letter zit niet in 't kofschip",!t,`${esc(l)} zit wél in 't kofschip: een t. Controleer door te verlengen: de ${esc(v.goed)}e …`]]}];
}
function wwSchemaBN(v){
  if(!v.bn) return [wwTijdStap(1,'Er staat "gisteren" en het woord is de persoonsvorm: verleden tijd.'),wwStamStap(v.w),wwKofStap(v.w,'')];
  const f=[v.w.vt,metT(v.w.stam)].filter((x,i,a)=>x!==v.w.vd&&a.indexOf(x)===i);
  return [wwTijdStap(2,'Het woord staat vóór een zelfstandig naamwoord en is geen persoonsvorm: een voltooid deelwoord, gebruikt als bijvoeglijk naamwoord.'),
    {vraag:`Wat is het voltooid deelwoord van <b>${esc(v.w.inf)}</b>?`,opties:[[esc(v.w.vd),true]].concat(f.map(x=>[esc(x),false,`Het voltooid deelwoord is de vorm na hebben of zijn: ik heb ${esc(v.w.vd)}.`]))},
    {vraag:'Het woord staat vóór een zelfstandig naamwoord. Wat komt erachter?',vast:true,opties:[[v.goed===v.w.vd+'e'?'Er komt een -e achter':'Er komt een -e achter, en de laatste letter wordt dubbel (korte klank)',true],['Er komt niets achter',false,'Vóór een zelfstandig naamwoord komt er meestal een -e achter: de geverfde deur.']]}];
}
function WWT(def,regels,personen=PERS){
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',schema:wwSchemaTT,flits:true,
    uitleg:'Tegenwoordige tijd: zoek het onderwerp. Bij <b>ik</b> schrijf je de stam. Bij <b>jij/je</b> (vóór de persoonsvorm), <b>hij, zij, het, u</b> en een naam: stam + t. Staat <b>jij/je</b> áchter de persoonsvorm: alleen de stam. Meervoud: het hele werkwoord.',
    gen:r=>{ const w=r.pick(lijst), ps=r.pick(personen), z=zinTT(w,ps,r); return {w,ps,z,goed:vormTT(w,ps.p,z.inv)} },
    vraag:v=>`Schrijf de goede vorm van het werkwoord.<br><i>${esc(v.z.tekst)}</i>`,
    antw:v=>v.goed, fouten:v=>ttFouten(v.w,v.ps,v.z.inv,v.goed),
    opties:v=>[[v.goed,true]].concat(ttFouten(v.w,v.ps,v.z.inv,v.goed).slice(0,3).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>[st(`Het werkwoord is <b>${esc(v.w.inf)}</b>. De zin staat in de tegenwoordige tijd.`),st(`Het onderwerp is <b>${esc(v.ps.s)}</b>${v.z.inv&&v.ps.p==='jij'?', en dat staat áchter de persoonsvorm':''}.`),st(`De stam is het hele werkwoord min -en: {?}`,v.w.stam),
      st(v.ps.p==='ik'?'Bij ik: alleen de stam.':v.ps.p==='mv'?'Meervoud: het hele werkwoord.':v.ps.p==='jij'&&v.z.inv?'jij of je áchter de persoonsvorm: geen t.':`Bij ${esc(v.ps.s)}: stam + t${/t$/.test(v.w.stam)?' (de stam eindigt al op t, dus geen extra t)':''}.`),st('Dus: {?}',v.goed)],
    waarom:{vraag:'Hoe vind je de stam van een werkwoord?',opties:['Het hele werkwoord min -en (lopen → loop, worden → word).','Je schrijft op wat je hoort.','Je zet altijd een t achter het werkwoord.']},
    goedUitleg:v=>`${esc(v.z.tekst.replace('___',v.goed).replace(/ \([^)]*\)/,''))}`
  },def,{lijst}));
}
function WWV(def,regels){ // verleden tijd van zwakke werkwoorden: 't kofschip
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',schema:wwSchemaVT,flits:true,
    uitleg:'Verleden tijd van een zwak werkwoord: neem de stam. Zit de laatste letter van de stam in <b>\'t kofschip</b> (t, k, f, s, ch, p)? Dan stam + <b>te</b>. Anders stam + <b>de</b>. Meervoud: -ten of -den. Let op v en z: kijk naar het hele werkwoord (leven → leefde, verhuizen → verhuisde).',
    gen:r=>{ const w=r.pick(lijst), ps=r.pick(PERS.filter(x=>x.p!=='u')), mv=ps.p==='mv', inv=r.ja(); return {w,ps,mv,inv,goed:mv?w.vt+'n':w.vt,tw:r.pick(VERLEDEN)} },
    vraag:v=>`Schrijf de verleden tijd.<br><i>${v.inv?`${v.tw} ___ (${esc(v.w.inf)}) ${esc(v.ps.s)} ${esc(v.w.aanv)}.`:`${esc(Cap(v.ps.s))} ___ (${esc(v.w.inf)}) ${esc(v.w.aanv)}.`}</i>`,
    antw:v=>v.goed,
    fouten:v=>{ const l=kofLetter(v.w), k=inKofschip(l), s=v.w.stam, n=v.mv?'n':''; const fb=`De laatste letter van de stam is ${l}${['v','z'].includes(l)?' (kijk bij v en z naar het hele werkwoord)':''}. Die zit ${k?'wél':'niet'} in 't kofschip, dus -${k?'te':'de'}${n}.`;
      return [s+'te'+n,s+'de'+n,s+'e'+n,s+(k?'tte':'dde')+n,metT(s)].filter((x,i,a)=>x!==v.goed&&a.indexOf(x)===i).slice(0,3).map(x=>[x,x===metT(s)?'Dit is de tegenwoordige tijd. De zin gaat over vroeger: verleden tijd.':fb,'kofschip']) },
    opties:v=>[[v.goed,true]].concat(LD[def.id].fouten(v).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>{ const l=kofLetter(v.w), k=inKofschip(l); return [st(`Het werkwoord is <b>${esc(v.w.inf)}</b>, de zin gaat over vroeger: verleden tijd.`),st('De stam is {?}',v.w.stam),st(`Laatste letter: ${l}. Zit die in 't kofschip? ${k?'Ja':'Nee'}.`),st(`Dus stam + ${k?'te':'de'}${v.mv?'n (meervoud)':''}: {?}`,v.goed)] },
    waarom:{vraag:"Wanneer schrijf je -te in de verleden tijd?",opties:["Als de laatste letter van de stam in 't kofschip zit (t, k, f, s, ch, p).",'Als je een t hoort aan het eind van het woord.','Altijd bij hij, zij en het.']},
  },def,{lijst}));
}
function WWD(def,regels){ // voltooid deelwoord
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',schema:wwSchemaVD,flits:true,
    uitleg:'Voltooid deelwoord: meestal ge + stam + t of d. Gebruik \'t kofschip (t, k, f, s, ch, p → t, anders d) of verleng het woord: gefietst → de gefietste route (t), verhuisd → de verhuisde kast (d). Begint het werkwoord met be-, ge-, ver-, her-, ont- of er-? Dan komt er geen ge- voor.',
    gen:r=>{ const w=r.pick(lijst); const ps=r.pick(PERS.filter(x=>['ik','hij','mv'].includes(x.p))); return {w,ps,goed:w.vd} },
    vraag:v=>{ const h=v.w.hulp==='z'?{ik:'ben',hij:'is',mv:'zijn'}[v.ps.p]:{ik:'heb',hij:'heeft',mv:'hebben'}[v.ps.p]; return `Schrijf het voltooid deelwoord.<br><i>${esc(Cap(v.ps.s))} ${h} ${esc(v.w.aanv)} ___ (${esc(v.w.inf)}).</i>` },
    antw:v=>v.goed,
    fouten:v=>{ const g=v.goed, f=[]; const t=g.replace(/[dt]$/,m=>m==='d'?'t':'d'); f.push([t,`Verleng het woord: ${/d$/.test(g)?'de '+g+'e … (je hoort een d)':'de '+g+'e … (je hoort een t)'}. Of gebruik 't kofschip: ${kofLetter(v.w)} zit ${inKofschip(kofLetter(v.w))?'wél':'niet'} in 't kofschip.`,'kofschip']);
      if(/d$/.test(g)) f.push([g+'t','Achter een voltooid deelwoord komt nooit -dt. Verleng het woord om te horen of het een d of t is.','kofschip']);
      if(!/^ge/.test(g)) f.push(['ge'+g,'Begint het werkwoord met be-, ge-, ver-, her-, ont- of er-, dan komt er geen ge- voor.','kofschip']); else f.push([g.replace(/^ge/,''),'Het voltooid deelwoord begint hier met ge-.','kofschip']);
      return f.filter(x=>x[0]!==g) },
    opties:v=>[[v.goed,true]].concat(LD[def.id].fouten(v).slice(0,3).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>[st(`Na <b>${v.w.hulp==='z'?'zijn':'hebben'}</b> staat het voltooid deelwoord van <b>${esc(v.w.inf)}</b>.`),st('De stam is {?}',v.w.stam),st(/^ge/.test(v.goed)?'Er komt ge- voor.':'Het werkwoord begint met be-, ver-, her-, ont-, ge- of er-: géén extra ge-.'),st(`Verlengen: de ${esc(v.goed)}e … Je hoort een ${v.goed.slice(-1)}.`),st('Dus: {?}',v.goed)],
    waarom:{vraag:'Hoe controleer je of een voltooid deelwoord op d of t eindigt?',opties:['Verleng het woord: de verhuisde kast → d, de gefietste route → t.','Je kijkt of het onderwerp hij of zij is.','Achter een voltooid deelwoord staat altijd dt.']},
  },def,{lijst}));
}
function WWB(def,regels){ // voltooid deelwoord als bijvoeglijk naamwoord, of verleden tijd: beantwoorde of beantwoordde?
  const lijst=regels.map(parseWW).filter(w=>w.bn);
  return L(Object.assign({sub:'werkwoorden',schema:wwSchemaBN,
    uitleg:'Staat de vorm vóór een zelfstandig naamwoord (de <b>verhuisde</b> kast)? Dan is het een voltooid deelwoord als bijvoeglijk naamwoord: voltooid deelwoord + e. Is het de persoonsvorm in de verleden tijd (hij <b>verhuisde</b>)? Dan stam + te/de. Let op: het beantwoorde formulier (beantwoord + e), maar hij beantwoordde (beantwoord + de).',
    gen:r=>{ const w=r.pick(lijst); const bn=r.ja(.6); return {w,bn,goed:bn?w.vd.replace(/([^aeiou][aeiou])([bdfgklmnprstz])$/,'$1$2$2')+'e':w.vt,naam:r.naam()} },
    vraag:v=>v.bn?`Schrijf de goede vorm.<br><i>Dit is ${v.w.bn.replace(/^(de|het|een) /,'$1 ___ ('+v.w.inf+') ')}.</i>`:`Schrijf de goede vorm (verleden tijd).<br><i>Gisteren ___ (${esc(v.w.inf)}) ${v.naam} ${esc(v.w.aanv)}.</i>`,
    antw:v=>v.goed,
    fouten:v=>{ const f=[]; const vd=v.w.vd, vt=v.w.vt;
      if(v.bn){ if(vt!==v.goed) f.push([vt,'Dit is de verleden tijd. Hier staat het woord vóór een zelfstandig naamwoord: voltooid deelwoord + e.','kofschip']); f.push([vd,'Vóór een zelfstandig naamwoord komt er een -e achter het voltooid deelwoord.','kofschip']); f.push([vd+'de','Eén d of t te veel: het voltooid deelwoord ('+vd+') + e.','kofschip']) }
      else { if(vd+'e'!==v.goed) f.push([vd+'e','Dit is het voltooid deelwoord met -e. Hier is het de persoonsvorm in de verleden tijd: stam + te/de.','kofschip']); f.push([metT(v.w.stam),'Dit is de tegenwoordige tijd. De zin gaat over gisteren.','kofschip']); f.push([v.w.stam+(inKofschip(kofLetter(v.w))?'de':'te'),"Kijk naar 't kofschip: de laatste letter van de stam bepaalt -te of -de.",'kofschip']) }
      return f.filter((x,i,a)=>x[0]!==v.goed&&a.findIndex(y=>y[0]===x[0])===i) },
    opties:v=>[[v.goed,true]].concat(LD[def.id].fouten(v).slice(0,3).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>v.bn?[st('De vorm staat vóór een zelfstandig naamwoord: het is een bijvoeglijk naamwoord.'),st(`Voltooid deelwoord van ${esc(v.w.inf)}: {?}`,v.w.vd),st('Plus -e: {?}',v.goed)]:[st('De vorm is de persoonsvorm: verleden tijd.'),st('Stam: {?}',v.w.stam),st(`'t kofschip: ${kofLetter(v.w)} → ${inKofschip(kofLetter(v.w))?'-te':'-de'}.`),st('Dus: {?}',v.goed)],
    waarom:{vraag:'Waarom schrijf je "het beantwoorde formulier" met één d?',opties:['Het is het voltooid deelwoord (beantwoord) + e, geen verleden tijd.','Omdat het formulier een het-woord is.','Omdat je maar één d hoort.']},
  },def,{lijst}));
}

// ---------- lezen: teksten met vragen ----------
// TEKST(niv,{titel, tekst:[alinea's], vragen:[[soort, vraag, goed, fout§feedback, …, 'uitleg:…'], …]})
// soort: letterlijk, afleiden, hoofdzaak, verbanden, kritisch, woordlezen
const TEKSTEN=[];
function TEKST(niv,t){ t.niv=niv; t.id=niv+'.'+(TEKSTEN.filter(x=>x.niv===niv).length+1); TEKSTEN.push(t); return t }
function tekstHtml(t,nummer){ return `<h4>${esc(t.titel)}</h4>${t.tekst.map((a,i)=>`<p>${nummer&&t.tekst.length>2?`<span class="nr">${i+1}</span>`:''}${a}</p>`).join('')}` }
const LEESNAAM={woordlezen:'Woorden en zinnen lezen',letterlijk:'Letterlijk begrijpen: wat staat er?',afleiden:'Tussen de regels lezen',hoofdzaak:'Onderwerp, hoofdgedachte en opbouw',verbanden:'Verwijswoorden en signaalwoorden',kritisch:'Tekstdoel, feit en mening, argumenten'};
const LEESUITLEG={
  woordlezen:'Lees het woord of de zin rustig, klank voor klank of in stukjes. Lees daarna nog een keer vlot.',
  letterlijk:'Lees eerst de vraag. Zoek in de tekst het stukje waar het over gaat. Lees dat stukje nog eens precies en kies dan het antwoord dat er echt staat.',
  afleiden:'Het antwoord staat er niet letterlijk. Zoek aanwijzingen in de tekst en combineer ze met wat je al weet. Kies het antwoord dat je met de tekst kunt bewijzen.',
  hoofdzaak:'Het onderwerp is waar de hele tekst over gaat (een paar woorden). De hoofdgedachte is het belangrijkste wat de schrijver erover zegt (een zin). Kijk naar de titel, de eerste en de laatste alinea. Een antwoord dat maar bij één alinea past, is een detail.',
  verbanden:'Een verwijswoord (hij, die, dat, dit, daar) verwijst naar iets wat eerder staat: zoek terug. Een signaalwoord laat zien hoe zinnen met elkaar te maken hebben: maar (tegenstelling), want/omdat (reden), daardoor (gevolg), dus (conclusie), ook/bovendien (opsomming).',
  kritisch:'Vraag je af: waarom schreef iemand dit (informeren, overtuigen, amuseren, instrueren)? Een feit kun je controleren, een mening is wat iemand vindt. Een standpunt is een mening die de schrijver verdedigt; een argument is de reden.'
};
// maakt per niveau per soort een leerdoel van alle vragen van die soort
function leesLeerdoelen(){
  const soorten=['woordlezen','letterlijk','afleiden','hoofdzaak','verbanden','kritisch'];
  for(let niv=1;niv<=12;niv++){
   const pools={}; soorten.forEach(s=>pools[s]=[]);
   TEKSTEN.filter(t=>t.niv===niv).forEach(t=>t.vragen.forEach(q=>pools[q[0]].push({t,q:parseMC(q.slice(1).join('|'))})));
   // een soort met minder dan 3 vragen is te eentonig als eigen leerdoel: die vragen gaan naar de grootste leesvaardigheid van dit niveau
   const klein=soorten.filter(s=>pools[s].length&&pools[s].length<3), groot=soorten.filter(s=>s!=='woordlezen'&&pools[s].length>=3).sort((a,b)=>pools[b].length-pools[a].length)[0];
   if(groot) klein.filter(s=>s!=='woordlezen').forEach(s=>{ pools[groot].push(...pools[s]); pools[s]=[] });
   soorten.forEach(s=>{
    const pool=pools[s];
    if(!pool.length) return;
    L({id:`L${niv}.${s}`,niv,dom:'L',sub:s,naam:LEESNAAM[s],uitleg:LEESUITLEG[s],ctx:true,
      gen:r=>{ const p=r.pick(pool); return {tid:p.t.id,q:p.q} },
      tekst:v=>{ const t=TEKSTEN.find(x=>x.id===v.tid); return t.tekst.length?tekstHtml(t,niv>=5):'' },
      vraag:v=>v.q.vraag,
      opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||(s==='letterlijk'?'Dat staat niet in de tekst. Zoek terug.':s==='afleiden'?'Daar is in de tekst geen aanwijzing voor.':''),f[2]||({letterlijk:'letterlijk',afleiden:'afleiden',hoofdzaak:'hoofdzaak',verbanden:'verband',kritisch:'mening',woordlezen:'letterlijk'})[s]])),
      goedUitleg:v=>v.q.uitleg});
   });
  }
}

// ===== Begin groep 3: de eerste stap onder niveau 1 =====
// Wat een kind aan het begin van groep 3 leert (SLO-tussendoelen beginnende geletterdheid; Protocol Leesproblemen en Dyslexie):
// letters herkennen, klanken hakken en plakken (auditieve analyse en synthese), klanken tellen, een kort woord lezen
// en het plaatje kiezen, rijmen, woorden in een zin tellen, en woordenschat met plaatjes (welke hoort erbij, welke niet).
// Leerdoelen met `begin: true` horen bij niveau 1, maar komen eerst: de instaptoets van groep 3 begint hier,
// en bij het oefenen krijgen ze voorrang zolang ze nog niet goed gaan.
const NIEUW_BEGIN_LDS=LDS.length;
const EMO=e=>`<span style="font-size:1.9em;line-height:1">${e}</span>`;
// korte woorden die een kind aan het begin van groep 3 kan lezen, met een plaatje dat maar één ding kan zijn
const BEGIN_WOORDEN=[['maan','🌙'],['vis','🐟'],['zon','☀️'],['roos','🌹'],['boom','🌳'],['sok','🧦'],['bal','⚽'],['koe','🐄'],['bij','🐝'],['hoed','🎩'],['neus','👃'],['oor','👂'],['peer','🍐'],['beer','🐻'],['voet','🦶'],['huis','🏠'],['geit','🐐'],['muis','🐭'],['bus','🚌'],['boot','⛵'],['ei','🥚'],['bed','🛏️']];
const KLANKEN=[['koe','k-oe',2],['bij','b-ij',2],['zee','z-ee',2],['ei','ei',1],['vis','v-i-s',3],['maan','m-aa-n',3],['roos','r-oo-s',3],['sok','s-o-k',3],['boom','b-oo-m',3],['muis','m-ui-s',3],['kast','k-a-s-t',4],['slak','s-l-a-k',4],['tent','t-e-n-t',4],['fiets','f-ie-t-s',4]];
const plaatjeVan=w=>(BEGIN_WOORDEN.find(x=>x[0]===w)||[])[1];

L({id:'L0.woordplaatje',niv:1,begin:true,dom:'L',sub:'woordlezen',naam:'Lees het woord en kies het plaatje',
  uitleg:'Lees de letters één voor één en plak ze aan elkaar: m-aa-n, maan. Zoek dan het plaatje dat erbij hoort.',
  gen:r=>{ const [w,e]=r.pick(BEGIN_WOORDEN); const anders=r.shuffle(BEGIN_WOORDEN.filter(x=>x[0]!==w)); const zelfde=anders.filter(x=>x[0][0]===w[0]||x[0].slice(-1)===w.slice(-1)); const f=[...new Set(zelfde.concat(anders))].slice(0,2); return {w,e,f} },
  vraag:v=>`Lees het woord: <b style="font-size:1.4em">${v.w}</b><br>Welk plaatje hoort erbij?`,
  opties:v=>[[EMO(v.e),true]].concat(v.f.map(x=>[EMO(x[1]),false,`Dit plaatje hoort bij het woord ${x[0]}. Lees het woord nog eens langzaam, klank voor klank.`,'woord'])),
  koppel:(v,r)=>({vraag:'Lees de woorden. Koppel elk woord aan het goede plaatje.',paren:r.shuffle(BEGIN_WOORDEN).slice(0,3).map(x=>[`<b>${x[0]}</b>`,EMO(x[1])])}),
  goedUitleg:v=>`Goed gelezen: ${v.w} ${v.e}`
});
L({id:'L0.letter',niv:1,begin:true,dom:'L',sub:'woordlezen',naam:'Zie je de letter?',
  uitleg:'Kijk goed naar de vorm van de letter. Zoek hem dan in de woorden. Let op letters die op elkaar lijken, zoals b en d, of m en n.',
  gen:r=>{ for(let p=0;p<50;p++){ const l=r.pick(['m','r','s','p','v','b','k','d','n','t','z','h','e','i','o','a']); const met=BEGIN_WOORDEN.filter(x=>x[0].includes(l)), zonder=BEGIN_WOORDEN.filter(x=>!x[0].includes(l)); if(met.length&&zonder.length>=2){ return {l,w:r.pick(met)[0],f:r.shuffle(zonder).slice(0,2).map(x=>x[0])} } } return {l:'m',w:'maan',f:['vis','sok']} },
  vraag:v=>`In welk woord zie je de letter <b style="font-size:1.4em">${v.l}</b>?`,
  opties:v=>[[v.w,true]].concat(v.f.map(x=>[x,false,`In het woord ${x} staat geen ${v.l}. Kijk naar elke letter.`,'letter'])),
  goedUitleg:v=>`Goed: in ${v.w} zie je de ${v.l}.`
});
L({id:'S0.plakken',niv:1,begin:true,dom:'S',sub:'klanken',naam:'Klanken plakken: welk woord is het?',
  uitleg:'Zeg de klanken snel achter elkaar: m... aa... n wordt maan. Zo plak je klanken aan elkaar tot een woord.',
  gen:r=>{ const k=r.pick(KLANKEN.filter(x=>plaatjeVan(x[0]))); const f=r.shuffle(KLANKEN.filter(x=>x[0]!==k[0]&&plaatjeVan(x[0]))).slice(0,2); return {w:k[0],h:k[1],f:f.map(x=>x[0])} },
  vraag:v=>`Plak de klanken aan elkaar: <b>${v.h.replace(/-/g,' - ')}</b>. Welk woord is het?`,
  opties:v=>[[EMO(plaatjeVan(v.w))+' '+v.w,true]].concat(v.f.map(x=>[EMO(plaatjeVan(x))+' '+x,false,`Zeg de klanken snel achter elkaar: ${v.h}. Dan hoor je ${v.w}.`,'klank'])),
  goedUitleg:v=>`Goed: ${v.h} is ${v.w}.`
});
L({id:'S0.hakken',niv:1,begin:true,dom:'S',sub:'klanken',naam:'Woorden hakken: hoeveel klanken hoor je?',
  uitleg:'Zeg het woord heel langzaam en hak het in stukjes: v-i-s. Steek bij elke klank een vinger op. Let op: aa, oo, ee, oe, ie, ui en ei zijn één klank.',
  gen:r=>{ const k=r.pick(KLANKEN); return {w:k[0],h:k[1],n:k[2]} },
  vraag:v=>`Hak het woord in klanken: <b>${v.w}</b>${plaatjeVan(v.w)?' '+EMO(plaatjeVan(v.w)):''}<br>Hoeveel klanken hoor je?`,
  opties:v=>[[String(v.n),true]].concat([v.n-1,v.n+1,v.n+2].filter(x=>x>=1).slice(0,2).map(x=>[String(x),false,`Hak het woord: ${v.h}. ${/aa|oo|ee|oe|ie|ui|ei|ij/.test(v.w)?'Twee letters die samen één klank maken, tel je één keer.':'Tel elke klank één keer.'}`,'klank'])),
  goedUitleg:v=>`Goed: ${v.h}. Dat zijn ${v.n} klank${v.n===1?'':'en'}.`
});
const RIJM=[['muis','huis','🐭','🏠'],['beer','peer','🐻','🍐'],['roos','doos','🌹','📦'],['hoed','voet','🎩','🦶'],['sok','klok','🧦','⏰'],['maan','kraan','🌙','🚰'],['bal','sjaal','⚽','🧣']];
L({id:'S0.rijm',niv:1,begin:true,dom:'S',sub:'klanken',naam:'Rijmen: wat klinkt hetzelfde aan het eind?',
  uitleg:'Woorden rijmen als ze aan het eind hetzelfde klinken: muis en huis. Zeg de woorden hardop en luister naar het eind.',
  gen:r=>{ const p=r.pick(RIJM.filter(x=>x[0]!=='bal'&&x[0]!=='maan')); const f=r.shuffle(BEGIN_WOORDEN.filter(x=>!RIJM.some(y=>y.includes(x[0]))&&x[0]!==p[0])).slice(0,2); return {a:p[0],b:p[1],ea:p[2],eb:p[3],f} },
  vraag:v=>`Wat rijmt op <b>${v.a}</b> ${EMO(v.ea)}?`,
  opties:v=>[[EMO(v.eb)+' '+v.b,true]].concat(v.f.map(x=>[EMO(x[1])+' '+x[0],false,`${x[0][0].toUpperCase()+x[0].slice(1)} klinkt aan het eind anders dan ${v.a}. Zeg ze hardop na elkaar.`,'rijm'])),
  koppel:(v,r)=>({vraag:'Koppel de woorden die rijmen.',paren:r.shuffle(RIJM.filter(x=>x[0]!=='bal'&&x[0]!=='maan')).slice(0,3).map(x=>[EMO(x[2])+' '+x[0],EMO(x[3])+' '+x[1]])}),
  goedUitleg:v=>`Goed: ${v.a} en ${v.b} rijmen.`
});
const BEGIN_ZINNEN=[['Ik zie een kat.',4],['Mama leest.',2],['De zon schijnt.',3],['Sem heeft een rode bal.',5],['Kom je spelen?',3],['Ik eet een appel.',4],['Wij gaan naar school.',4],['Het regent.',2],['De hond rent hard weg.',5],['Noor pakt haar tas.',4]];
L({id:'Z0.woorden',niv:1,begin:true,dom:'Z',sub:'zinsbouw',naam:'Hoeveel woorden zijn het?',
  uitleg:'Een zin bestaat uit woorden. Zeg de zin langzaam en klap bij elk woord één keer in je handen.',
  gen:r=>{ const [z,n]=r.pick(BEGIN_ZINNEN); return {z,n} },
  vraag:v=>`Hoeveel woorden heeft deze zin?<br><b>${v.z}</b>`,
  opties:v=>[[String(v.n),true]].concat([v.n+1,v.n-1,v.n+2].filter(x=>x>=1).slice(0,2).map(x=>[String(x),false,`Klap bij elk woord: ${v.z.replace(/[.?!]/,'').split(' ').join(' · ')}.`,'zin'])),
  goedUitleg:v=>`Goed: ${v.z.replace(/[.?!]/,'').split(' ').join(' · ')}. Dat zijn ${v.n} woorden.`
});
const GROEPEN_PLAATJE=[['een dier','dieren',[['🐄','koe'],['🐑','schaap'],['🐐','geit'],['🐻','beer'],['🐟','vis']]],['fruit','fruit',[['🍎','appel'],['🍌','banaan'],['🍐','peer'],['🍓','aardbei'],['🍇','druiven']]],['iets om mee te rijden','dingen om mee te rijden',[['🚗','auto'],['🚲','fiets'],['🚌','bus'],['🚂','trein']]],['kleding','kleding',[['🧦','sok'],['🎩','hoed'],['👕','shirt'],['🧣','sjaal']]]];
L({id:'W0.groep',niv:1,begin:true,dom:'W',sub:'betekenis',naam:'Welk plaatje hoort erbij? En welk niet?',
  uitleg:'Kijk naar alle plaatjes. Wat hoort bij elkaar? Zijn het dieren, fruit, kleding of dingen om in te rijden?',
  gen:r=>{ const [g,mv,lijst]=r.pick(GROEPEN_PLAATJE); const [ander,ander2]=r.shuffle(GROEPEN_PLAATJE.filter(x=>x[0]!==g)); const t=r.ja()?'is':'niet';
    return t==='is'?{t,g,mv,goed:r.pick(lijst),f:[r.pick(ander[2]),r.pick(ander2[2])]}:{t,g,mv,goed:r.pick(ander[2]),f:r.shuffle(lijst).slice(0,3)} },
  vraag:v=>v.t==='is'?`Welk plaatje is ${v.g}?`:`Welk plaatje hoort er niet bij?`,
  opties:v=>[[EMO(v.goed[0])+' '+v.goed[1],true]].concat(v.f.map(x=>[EMO(x[0])+' '+x[1],false,v.t==='is'?`${x[1][0].toUpperCase()+x[1].slice(1)} hoort niet bij ${v.mv}.`:`De andere plaatjes zijn allemaal ${v.mv}, net als ${x[1]}.`,'betekenis'])),
  goedUitleg:v=>v.t==='is'?`Goed: ${v.goed[1]} hoort bij ${v.mv}.`:`Goed: de andere zijn ${v.mv}. ${v.goed[1][0].toUpperCase()+v.goed[1].slice(1)} hoort daar niet bij.`
});
// Welke klank hoor je vooraan? hoort ook bij het begin van groep 3
if(LD['S1.beginklank']) LD['S1.beginklank'].begin=true;
LDS.slice(NIEUW_BEGIN_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10) });

// ===== Leren lezen groep 3: letters per blok, klankhokjes en zelf een woord maken =====
// Een kind oefent alleen met letters die het al kent. Elk blok voegt een paar letters toe (eigen volgorde, niet die van
// een bepaalde leesmethode). De hokjes laten zien dat elke klank een eigen plek heeft: r | aa | m. Twee letters die samen
// één klank zijn (aa, oo, oe) staan in één hokje. Bij woord maken tikt het kind de klanken in de goede volgorde.
const NIEUW_BLOK_LDS=LDS.length;
// [woord, klanken, plaatje]: woorden van minstens drie klanken, zonder dubbele klank (dan is de tikvolgorde eenduidig) en met een plaatje dat maar één ding kan zijn
const LEESBLOKKEN=[
  {nr:1,letters:'m, aa, r, i, s, v, p, e',woorden:[['raam',['r','aa','m'],'🪟'],['vis',['v','i','s'],'🐟'],['vaas',['v','aa','s'],'🏺'],['mes',['m','e','s'],'🔪']]},
  {nr:2,letters:'k, n, t, oo',woorden:[['kip',['k','i','p'],'🐔'],['pen',['p','e','n'],'🖊️'],['pet',['p','e','t'],'🧢'],['roos',['r','oo','s'],'🌹'],['kaas',['k','aa','s'],'🧀']]},
  {nr:3,letters:'b, d, a, oe',woorden:[['boom',['b','oo','m'],'🌳'],['boot',['b','oo','t'],'⛵'],['bed',['b','e','d'],'🛏️'],['kat',['k','a','t'],'🐈'],['boek',['b','oe','k'],'📖'],['voet',['v','oe','t'],'🦶'],['bad',['b','a','d'],'🛁']]},
  {nr:4,letters:'h, w, ie, ui',woorden:[['huis',['h','ui','s'],'🏠'],['muis',['m','ui','s'],'🐭'],['hoed',['h','oe','d'],'🎩'],['duim',['d','ui','m'],'👍'],['web',['w','e','b'],'🕸️'],['mier',['m','ie','r'],'🐜']]},
  {nr:5,letters:'j, l, ei, uu',woorden:[['bal',['b','a','l'],'⚽'],['lamp',['l','a','m','p'],'💡'],['muur',['m','uu','r'],'🧱'],['vuur',['v','uu','r'],'🔥'],['jas',['j','a','s'],'🧥'],['wiel',['w','ie','l'],'🛞'],['trein',['t','r','ei','n'],'🚆']]},
  {nr:6,letters:'g, f, o, ou, eu',woorden:[['geit',['g','ei','t'],'🐐'],['hout',['h','ou','t'],'🪵'],['neus',['n','eu','s'],'👃'],['deur',['d','eu','r'],'🚪'],['fiets',['f','ie','t','s'],'🚲'],['vos',['v','o','s'],'🦊'],['sok',['s','o','k'],'🧦'],['fles',['f','l','e','s'],'🍾']]},
  {nr:7,letters:'z, u, ee, ij, au',woorden:[['zeep',['z','ee','p'],'🧼'],['been',['b','ee','n'],'🦵'],['pijl',['p','ij','l'],'🏹'],['auto',['au','t','o'],'🚗'],['bus',['b','u','s'],'🚌'],['zon',['z','o','n'],'☀️']]},
  {nr:8,letters:'ch, sch, ng, nk',woorden:[['ring',['r','i','ng'],'💍'],['bank',['b','a','nk'],'🛋️'],['slang',['s','l','a','ng'],'🐍'],['schaap',['sch','aa','p'],'🐑'],['schoen',['sch','oe','n'],'👟'],['licht',['l','i','ch','t'],'🚦']]},
  {nr:9,letters:'twee medeklinkers vooraan: st, sl, sp, br, kr, dr, zw',woorden:[['stoel',['s','t','oe','l'],'🪑'],['brief',['b','r','ie','f'],'✉️'],['slak',['s','l','a','k'],'🐌'],['kroon',['k','r','oo','n'],'👑'],['draak',['d','r','aa','k'],'🐉'],['spin',['s','p','i','n'],'🕷️'],['zwaan',['z','w','aa','n'],'🦢']]},
  {nr:10,letters:'twee medeklinkers achteraan: nd, lk, rd, rt, rk',woorden:[['hond',['h','o','n','d'],'🐕'],['melk',['m','e','l','k'],'🥛'],['wolk',['w','o','l','k'],'☁️'],['paard',['p','aa','r','d'],'🐴'],['hart',['h','a','r','t'],'❤️'],['vork',['v','o','r','k'],'🍴']]}
];
const HOKJES=k=>`<span style="display:inline-flex;gap:4px;vertical-align:middle">${k.map(x=>`<span style="display:inline-block;min-width:1.7em;padding:2px 6px;border:2px solid currentColor;border-radius:6px;text-align:center;font-weight:700">${x}</span>`).join('')}</span>`;
// klanken die op elkaar lijken: daarmee maken we een woord dat bijna goed is (één hokje klopt niet)
const LIJKT={m:'n',n:'m',r:'v',v:'r',s:'z',z:'s',p:'b',b:'p',d:'b',t:'p',k:'t',i:'e',e:'i',aa:'a',a:'aa',oo:'oe',oe:'oo',ee:'e',h:'g',w:'v',ie:'i',ui:'eu',j:'g',l:'r',ei:'ui',ij:'ui',uu:'u',u:'uu',g:'h',f:'v',o:'oo',ou:'oe',au:'oe',eu:'ui',ch:'k',sch:'s',ng:'nk',nk:'ng'};
const en=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
function bijnaWoord(k,r){ const i=r.int(0,k.length-1); const n=k.slice(); n[i]=LIJKT[k[i]]||'m'; return n }

LEESBLOKKEN.forEach(b=>{
  const alle=LEESBLOKKEN.filter(x=>x.nr<=b.nr).flatMap(x=>x.woorden);
  const dub=[...new Set(alle.flatMap(x=>x[1]).filter(k=>k.length>1))];   // klanken met twee letters die het kind al kent
  L({id:'L0.blok'+b.nr,niv:1,begin:b.nr<=3,dom:'L',sub:'woordlezen',naam:`Leesblok ${b.nr}: lees en maak het woord`,
    uitleg:`In blok ${b.nr} lees je woorden met ${/^twee/.test(b.letters)?b.letters:'de letters '+b.letters}${b.nr>1?' en de letters van de blokken ervoor':''}. Elke klank heeft een eigen hokje. ${b.nr>=9?`Twee medeklinkers naast elkaar zijn twee klanken, dus twee hokjes: ${b.nr===9?"s | t | oe | l":"h | o | n | d"}.`:`Een klank met meer letters, zoals ${en(dub.slice(-3))}, staat samen in één hokje.`}`,
    gen:r=>{ const [w,k,e]=r.pick(b.woorden); const fout=bijnaWoord(k,r); const ander=r.pick(alle.filter(x=>x[0]!==w&&x[1].length===k.length)||alle.filter(x=>x[0]!==w))||r.pick(alle.filter(x=>x[0]!==w)); return {w,k,e,fout,ander} },
    vraag:v=>`Kijk naar het plaatje: <span style="font-size:2.2em;line-height:1">${v.e}</span><br>Welk woord is het?`,
    opties:v=>[[HOKJES(v.k),true],[HOKJES(v.fout),false,`Eén hokje klopt niet. Zeg het woord langzaam: ${v.k.join(' - ')}. Kijk dan naar elk hokje.`,'klank'],[HOKJES(v.ander[1]),false,`Hier staat ${v.ander[0]}. Lees de hokjes één voor één en plak de klanken aan elkaar.`,'woord']],
    antw:v=>v.w,
    fouten:v=>[[v.fout.join(''),`Eén klank klopt niet. Zeg het woord langzaam: ${v.k.join(' - ')}.`,'klank'],[v.k.slice(0,-1).join(''),'Je bent de laatste klank vergeten. Zeg het woord tot het eind.','klank']],
    volg:v=>({vraag:`Maak het woord bij het plaatje <span style="font-size:1.8em;line-height:1">${v.e}</span>. Tik de klanken aan in de goede volgorde.`,delen:v.k}),
    goedUitleg:v=>`Goed: ${v.k.join(' - ')} is ${v.w} ${v.e}`
  });
});
LDS.slice(NIEUW_BLOK_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,12) });

// ===== Lezen: teksten met vragen per niveau (Niveau 1 t/m 12) =====
// Didactiek: begrijpend lezen wordt geoefend met echte, samenhangende teksten (verhalend, informatief, betogend) en vragen
// op zes leesprocessen: woorden lezen (technisch lezen), letterlijk begrijpen, afleiden (inferenties), hoofdzaak (onderwerp,
// hoofdgedachte, structuur), verbanden (verwijs- en signaalwoorden) en kritisch lezen (tekstdoel, feit/mening, argumentatie).
// Elke foute keuze heeft feedback die een strategie aanreikt (terugzoeken, aanwijzing zoeken, hoofd- of bijzaak).
// Woorden lezen (Niveau 1–3): korte woorden en zinnen bij een plaatje, voor het automatiseren van de klank-tekenkoppeling.
const WL=(niv,vragen)=>TEKST(niv,{titel:'Woorden lezen',tekst:[],vragen:vragen.map(v=>['woordlezen'].concat(v.split('|')))});
WL(1,['Welk woord hoort bij 🐱?|kat|kam§Lees letter voor letter: k-a-t.|tak|kar',
 'Welk woord hoort bij 🌙?|maan|man§Hoor je aa of a? De maan heeft een lange aa.|mam|naam','Welk woord hoort bij 🐟?|vis|vos§Lees de middelste letter goed: i.|mis|ves',
 'Welk woord hoort bij 🌳?|boom|bom§Hoor je oo of o?|boon|room','Welk woord hoort bij 🚌?|bus|bos§Lees de middelste letter goed.|bas|sub',
 'Welk woord hoort bij 🏠?|huis|hijs|hees|huid','Welk woord hoort bij 👟?|schoen|scheen|soep|schaal','Welk woord hoort bij 🍞?|brood|bord|boot|breed',
 'Welk woord hoort bij 🐄?|koe|kou|kei|kieuw','Welk woord hoort bij 🔥?|vuur|vuil|veer|vaar']);
WL(2,['Welke zin hoort bij 🐶⚽?|De hond speelt met een bal.|De hond eet een bal.§Lees elk woord goed: speelt.|De bal speelt met een hond.§Wie speelt er met wat?|De hond slaapt bij de bal.',
 'Welke zin hoort bij 🌧️☂️?|Het regent, dus ik pak een paraplu.|Het sneeuwt, dus ik pak een paraplu.|De zon schijnt, dus ik pak een paraplu.|Het regent, dus ik pak een pet.',
 'Welke zin hoort bij 🐦🌳?|De vogel zit in de boom.|De vogel zit onder de boom.§Lees het kleine woord goed: in.|De boom zit in de vogel.|De vis zit in de boom.',
 'Welk woord hoort bij 🍓?|aardbei|aardbij|aardig|arbeid','Welk woord hoort bij 🦁?|leeuw|leuw|lauw|leeuwerik','Welk woord hoort bij 🚂?|trein|tuin|trap|trui',
 'Welke zin hoort bij 🧒📖?|Het kind leest een boek.|Het kind leent een boek.§Lees: leest, met een s.|Het kind lijmt een boek.|Het boek leest een kind.',
 'Welk woord hoort bij 🐸?|kikker|kokker|kakker|kieken']);
WL(3,['Welk woord staat er? <b>on-be-leefd</b>|onbeleefd|onbekend|beleefd§Lees het hele woord, ook het eerste stukje on-.|onbelangrijk',
 'Welk woord staat er? <b>ver-jaar-dag</b>|verjaardag|verjaard|verdag|jaardag','Welk woord staat er? <b>sneeuw-pop-pen</b>|sneeuwpoppen|sneeuwpop§Er staat een meervoud.|sneeuwballen|poppenhuis',
 'Welke zin hoort bij 🧑‍🍳🥞?|De kok bakt pannenkoeken in de keuken.|De kok bakt koekjes in de oven.|De kok eet pannenkoeken in de tuin.§Lees het werkwoord goed: bakt.|De kok koopt pannenkoeken in de winkel.',
 'Welk woord staat er? <b>ge-heim-zin-nig</b>|geheimzinnig|geheim|zinnig|gezellig','Welk woord staat er? <b>re-gen-boog</b>|regenboog|regenjas|boogschutter|regenen']);

// ---------- Niveau 1 ----------
TEKST(1,{titel:'Mijn kat Tijger',tekst:['Ik heb een kat. Hij heet Tijger. Tijger is rood met witte poten. Hij slaapt graag op mijn bed. Als ik thuiskom, loopt hij naar de deur.'],vragen:[
 ['letterlijk','Hoe heet de kat?','Tijger','Rood§Rood is de kleur van de kat. Zoek terug: hoe heet hij?','Poes','Wit'],
 ['letterlijk','Waar slaapt Tijger graag?','op het bed','bij de deur§Lees nog eens: waar slaapt hij?','in de tuin','op de bank'],
 ['letterlijk','Welke kleur hebben de poten?','wit','rood§Rood is de rest van de kat.','zwart','grijs'],
 ['afleiden','Waarom loopt Tijger naar de deur?','Hij is blij dat het kind thuiskomt.','Hij wil naar buiten.§Er staat dat hij naar de deur loopt als het kind thuiskomt.','Hij is bang.','Hij wil slapen.']]});
TEKST(1,{titel:'Naar het strand',tekst:['Het is warm. Sam en papa gaan naar het strand. Sam bouwt een zandkasteel. Papa zwemt in de zee. Dan eten ze een ijsje.'],vragen:[
 ['letterlijk','Wie gaan er naar het strand?','Sam en papa','Sam en mama§Lees nog eens wie er gaan.','Sam alleen','papa alleen'],
 ['letterlijk','Wat bouwt Sam?','een zandkasteel','een hut','een boot§Zoek terug: wat bouwt Sam?','een toren'],
 ['letterlijk','Wat doen ze aan het eind?','Ze eten een ijsje.','Ze gaan zwemmen.','Ze gaan slapen.','Ze bouwen een kasteel.'],
 ['afleiden','Welk seizoen is het waarschijnlijk?','zomer','winter§Het is warm en ze gaan naar het strand.','herfst','het staat er niet']]});
TEKST(1,{titel:'De verjaardag',tekst:['Lisa is jarig. Ze wordt zeven. Oma geeft haar een pop. Opa geeft een boek. Lisa is heel blij.'],vragen:[
 ['letterlijk','Hoe oud wordt Lisa?','zeven','zes§Lees nog eens: ze wordt …','acht','vijf'],
 ['letterlijk','Wat geeft opa?','een boek','een pop§De pop is van oma.','een bal','een fiets'],
 ['afleiden','Hoe voelt Lisa zich?','blij','boos§Er staat: Lisa is heel blij.','moe','bang'],
 ['afleiden','Wat is er vandaag bij Lisa?','een feestje','een toets§Lisa is jarig: dan is er feest.','een zieke dag','de eerste schooldag']]});

// ---------- Niveau 2 ----------
TEKST(2,{titel:'Het nest',tekst:['In de lente bouwt een merel een nest in onze heg. Ze gebruikt takjes, gras en modder. Na een paar dagen liggen er vier blauwe eitjes in. De merel gaat erop zitten om ze warm te houden. Na twee weken komen de jonkies uit. Ze piepen de hele dag, want ze hebben honger.'],vragen:[
 ['letterlijk','Waar bouwt de merel haar nest?','in de heg','in een boom§Lees nog eens: waar?','op het dak','in het gras'],
 ['letterlijk','Hoeveel eitjes liggen er in het nest?','vier','twee§Lees nog eens goed.','drie','vijf'],
 ['letterlijk','Waarom gaat de merel op de eitjes zitten?','om ze warm te houden','om te slapen§Zoek het woord "om".','om ze te verstoppen','omdat ze moe is'],
 ['verbanden','Waarom piepen de jonkies?','Ze hebben honger.','Ze zijn bang.§Na "want" staat de reden.','Ze hebben het koud.','Ze willen vliegen.'],
 ['hoofdzaak','Waar gaat de tekst vooral over?','hoe jonge merels geboren worden','hoe je een heg snoeit§Kijk naar alle zinnen: waar gaan ze over?','wat merels eten','wanneer het lente is'],
 ['afleiden','In welk seizoen komen de jonkies uit?','in de lente','in de winter§De merel bouwt in de lente en twee weken later komen ze uit.','in de herfst','dat kun je niet weten']]});
TEKST(2,{titel:'Daan is ziek',tekst:['Daan heeft koorts. Hij moet in bed blijven. Mama brengt hem thee met honing. Daan vindt het saai, want zijn vrienden spelen buiten. Dan belt zijn vriend Ali. "Ik kom je straks een strip brengen", zegt Ali. Daan moet lachen.'],vragen:[
 ['letterlijk','Wat brengt mama?','thee met honing','soep§Lees nog eens: wat brengt mama?','een strip','een ijsje'],
 ['letterlijk','Wie belt Daan op?','Ali','mama','de dokter§Zoek de naam van de beller.','oma'],
 ['verbanden','Waarom vindt Daan het saai?','Zijn vrienden spelen buiten en hij niet.','Hij heeft geen thee.§Lees wat er na "want" staat.','Hij heeft geen strip.','Mama is weg.'],
 ['afleiden','Waarom moet Daan aan het eind lachen?','Hij is blij dat Ali iets komt brengen.','Ali vertelt een grap.§Daar staat niets over. Wat zegt Ali?','Hij is weer beter.','Mama doet gek.'],
 ['hoofdzaak','Wat is de beste titel voor dit verhaal?','Een vriend maakt Daan blij','Thee met honing§Dat is maar een klein stukje van het verhaal.','Buiten spelen','De dokter komt'],
 ['verbanden','"Ik kom je straks een strip brengen." Wie is "je"?','Daan','Ali§Ali praat tegen iemand. Tegen wie?','mama','de vrienden']]});
TEKST(2,{titel:'Hoe maak je limonade?',tekst:['Je hebt nodig: een citroen, water, suiker en een kan. Pers eerst de citroen uit. Doe het sap in de kan. Doe er twee lepels suiker bij. Vul de kan met koud water en roer goed. Klaar is je limonade!'],vragen:[
 ['letterlijk','Wat doe je eerst?','de citroen uitpersen','water in de kan doen§Zoek het woord "eerst".','roeren','suiker toevoegen'],
 ['letterlijk','Hoeveel lepels suiker gaan erin?','twee','een','drie§Lees nog eens goed.','vier'],
 ['kritisch','Wat voor tekst is dit?','Een tekst die uitlegt hoe je iets maakt.','Een verhaal over een kind.§Er is geen hoofdpersoon; er staan stappen.','Een gedicht.','Een brief.'],
 ['hoofdzaak','Wat leer je van deze tekst?','hoe je limonade maakt','waar citroenen groeien','waarom suiker zoet is','hoe je een kan schoonmaakt']]});

// ---------- Niveau 3 ----------
TEKST(3,{titel:'De egel',tekst:['Een egel is een klein dier met stekels op zijn rug. Hij heeft wel zesduizend stekels! Als een egel schrikt, rolt hij zich op tot een bal. Zo kunnen andere dieren hem niet makkelijk opeten.','Egels zoeken \'s nachts naar eten. Ze eten slakken, wormen en kevers. Overdag slapen ze onder bladeren of in een struik.','In de winter is er weinig eten. Daarom houdt de egel een winterslaap. Hij slaapt dan wel vier maanden achter elkaar.'],vragen:[
 ['letterlijk','Hoeveel stekels heeft een egel ongeveer?','zesduizend','zeshonderd§Lees het getal nog eens goed.','zestig','zestigduizend'],
 ['letterlijk','Wat eet een egel?','slakken, wormen en kevers','gras en bladeren§De bladeren gebruikt hij om onder te slapen.','appels en peren','muizen'],
 ['verbanden','Waarom houdt de egel een winterslaap?','In de winter is er weinig eten.','Hij is moe van de zomer.§Zoek het woord "daarom": wat staat ervoor?','Het is te koud om te lopen.','Hij heeft geen stekels meer.'],
 ['afleiden','Wanneer heb je de meeste kans om een egel te zien?','\'s avonds of \'s nachts in de zomer','overdag in de winter§Overdag slapen ze en in de winter houden ze een winterslaap.','\'s middags in de lente','\'s ochtends vroeg in de winter'],
 ['hoofdzaak','Waar gaat alinea 2 over?','wat en wanneer een egel eet','hoe een egel zich beschermt§Dat staat in alinea 1.','de winterslaap','hoeveel stekels een egel heeft'],
 ['verbanden','"Zo kunnen andere dieren hem niet makkelijk opeten." Wat betekent "zo" hier?','door zich op te rollen tot een bal','door hard weg te rennen§Zoek terug wat de egel doet als hij schrikt.','door te slapen','door slakken te eten']]});
TEKST(3,{titel:'De verloren knuffel',tekst:['Noor had haar knuffelkonijn Flap overal mee naartoe genomen. Maar na het bezoek aan de dierentuin was Flap weg. Noor huilde de hele weg naar huis.','Thuis pakte papa de telefoon. Hij belde de dierentuin. "Ja hoor", zei een mevrouw, "er ligt een grijs konijn bij de ingang." De volgende dag reden ze terug. Flap zat op de balie, met een strikje om zijn nek.'],vragen:[
 ['letterlijk','Wat voor knuffel is Flap?','een konijn','een beer§Lees de eerste zin nog eens.','een aap','een olifant'],
 ['letterlijk','Waar lag Flap?','bij de ingang van de dierentuin','in de auto§Wat zegt de mevrouw?','bij de apen','thuis onder het bed'],
 ['afleiden','Hoe voelde Noor zich op de terugweg naar huis?','verdrietig','boos§Ze huilde; dat past het best bij verdriet.','blij','opgelucht'],
 ['afleiden','Wie heeft het strikje waarschijnlijk om Flap gedaan?','iemand die in de dierentuin werkt','Noor§Noor was Flap juist kwijt.','papa','een dier uit de dierentuin'],
 ['verbanden','"Hij belde de dierentuin." Wie is "hij"?','papa','Flap','Noor§Noor is een meisje.','de mevrouw'],
 ['hoofdzaak','Wat is de beste samenvatting?','Noor verliest haar knuffel in de dierentuin, maar krijgt hem terug.','Noor gaat naar de dierentuin en ziet veel dieren.§Over de dieren gaat het verhaal niet.','Papa belt de dierentuin.','Flap krijgt een strikje.']]});
TEKST(3,{titel:'Spelregels: Stoelendans',tekst:['Zet de stoelen in een kring, met de zitting naar buiten. Er is altijd één stoel minder dan er kinderen zijn.','Zet muziek aan. De kinderen lopen om de stoelen heen. Als de muziek stopt, gaat iedereen snel zitten. Wie geen stoel heeft, is af. Haal dan één stoel weg.','Wie als laatste overblijft, heeft gewonnen.'],vragen:[
 ['letterlijk','Wat gebeurt er als de muziek stopt?','Iedereen gaat snel zitten.','Iedereen gaat dansen.§Lees alinea 2 nog eens.','Er komt een stoel bij.','Het spel is afgelopen.'],
 ['afleiden','Er doen acht kinderen mee. Hoeveel stoelen zet je neer?','zeven','acht§Er is altijd één stoel minder dan er kinderen zijn.','negen','vier'],
 ['kritisch','Wat is het doel van deze tekst?','uitleggen hoe je een spel speelt','een grappig verhaal vertellen§Er is geen verhaal; er staan regels.','je overtuigen om te dansen','vertellen wie er gewonnen heeft'],
 ['hoofdzaak','Waar gaat alinea 3 over?','wie de winnaar is','hoe je de stoelen neerzet','wanneer je af bent§Dat staat in alinea 2.','welke muziek je kiest']]});

// ---------- Niveau 4 ----------
TEKST(4,{titel:'Vulkanen',tekst:['Diep onder de grond is het zo heet dat steen smelt. Dat gesmolten gesteente heet magma. Soms komt magma door een opening in de aardkorst naar boven. Zo ontstaat een vulkaan.','Als magma boven de grond komt, noemen we het lava. Lava is wel duizend graden heet. Het stroomt langzaam van de berg af en wordt dan hard. Daardoor wordt een vulkaan na elke uitbarsting een beetje hoger.','Er zijn ook slapende vulkanen. Die zijn al heel lang niet uitgebarsten, maar dat kan nog wel gebeuren. Wetenschappers houden ze daarom goed in de gaten.'],vragen:[
 ['letterlijk','Hoe heet gesmolten gesteente onder de grond?','magma','lava§Lava is gesmolten gesteente bóven de grond.','vulkaan','aardkorst'],
 ['verbanden','Waarom wordt een vulkaan steeds hoger?','De lava wordt hard en stapelt zich op.','De aardkorst groeit.§Zoek het woord "daardoor": wat staat ervoor?','Wetenschappers bouwen hem op.','De vulkaan slaapt.'],
 ['afleiden','Waarom houden wetenschappers slapende vulkanen in de gaten?','Ze kunnen alsnog uitbarsten.','Ze zijn al uitgedoofd.§Dan zou in de gaten houden niet nodig zijn.','Ze worden steeds kleiner.','Er groeien bijzondere planten.'],
 ['hoofdzaak','Wat is het onderwerp van de tekst?','vulkanen','lava§Lava is maar een deel van de tekst.','wetenschappers','hitte'],
 ['hoofdzaak','Welke alinea gaat over vulkanen die lang niet zijn uitgebarsten?','alinea 3','alinea 1','alinea 2§Alinea 2 gaat over lava.','geen enkele alinea'],
 ['verbanden','"Die zijn al heel lang niet uitgebarsten." Waar verwijst "die" naar?','slapende vulkanen','wetenschappers§Wetenschappers barsten niet uit.','lavastromen','de aardkorst']]});
TEKST(4,{titel:'Het geheim van de zolder',tekst:['Al weken hoorde Mees \'s nachts gekras boven zijn kamer. "Dat is de wind", zei zijn moeder. Maar Mees geloofde het niet. Wind kraste niet in een ritme: tik-tik, kras, tik-tik.','Op zaterdag pakte hij een zaklamp en klom de trap naar de zolder op. Zijn hart bonsde. In de hoek, achter een oude koffer, zag hij twee glimmende oogjes. Het was een eekhoorn! Ze had een nest gebouwd van oude kranten, en er lagen drie piepkleine eekhoorntjes in.','Mees sloop weer naar beneden. Hij besloot het nog even niet te vertellen. Hij wilde eerst zelf een plan bedenken, zodat de eekhoorns niet weg zouden worden gejaagd.'],vragen:[
 ['letterlijk','Wat had de eekhoorn gebruikt voor het nest?','oude kranten','takjes en gras§Lees nog eens wat er in alinea 2 staat.','een oude koffer','kleren'],
 ['afleiden','Waarom geloofde Mees niet dat het de wind was?','Het geluid had een vast ritme.','Het waaide niet.§Daar staat niets over. Waarom twijfelde hij?','Zijn moeder lachte.','Hij had de eekhoorn al gezien.'],
 ['afleiden','Hoe voelde Mees zich toen hij de trap op klom?','gespannen','verveeld§Zijn hart bonsde: wat betekent dat?','boos','blij'],
 ['afleiden','Waarom vertelt Mees het nog niet aan zijn ouders?','Hij is bang dat de eekhoorns weggejaagd worden.','Hij wil de eekhoorns zelf houden als huisdier.§Dat staat er niet; lees de laatste zin.','Hij is het vergeten.','Hij denkt dat ze hem niet geloven.'],
 ['verbanden','"Ze had een nest gebouwd." Wie is "ze"?','de eekhoorn','de moeder§Zoek terug: wie zat er achter de koffer?','de zaklamp','de zolder'],
 ['hoofdzaak','Wat is de beste samenvatting?','Mees ontdekt dat er een eekhoornfamilie op zolder woont en wil ze beschermen.','Mees hoort \'s nachts de wind.§Dat is maar het begin van het verhaal.','Mees zoekt een oude koffer op zolder.','De moeder van Mees jaagt de eekhoorns weg.']]});
TEKST(4,{titel:'Moet het schoolplein groener?',tekst:['Op onze school is het plein helemaal van tegels. In de pauze is het er druk en warm. Ik vind dat er meer groen moet komen.','Ten eerste is groen gezond. Bomen geven schaduw en zorgen voor schone lucht. Ten tweede kun je in het groen veel meer spelen: verstoppertje, hutten bouwen of insecten zoeken. Ook loopt het plein minder snel onder, want water zakt weg in de grond.','Sommige ouders zeggen dat kinderen vies worden van modder. Dat klopt, maar kleren kun je wassen. Daarom vraag ik de directeur: maak van ons plein een groen plein!'],vragen:[
 ['kritisch','Wat wil de schrijver?','dat het schoolplein groener wordt','dat er meer tegels komen§Lees de laatste zin van alinea 1.','dat kinderen niet vies worden','dat de pauze langer wordt'],
 ['kritisch','Welke zin is een mening?','Ik vind dat er meer groen moet komen.','Het plein is helemaal van tegels.§Dat kun je controleren: het is een feit.','Water zakt weg in de grond.§Dat is een feit.','Bomen geven schaduw.'],
 ['verbanden','Welk signaalwoord laat een tweede argument zien?','Ten tweede','Daarom§Daarom leidt een conclusie in.','Maar','Sommige'],
 ['kritisch','Welk tegenargument noemt de schrijver?','Kinderen worden vies van modder.','Bomen geven schaduw.§Dat is een argument vóór groen.','Het plein is te klein.','Groen is te duur.'],
 ['hoofdzaak','Welke zin is de hoofdgedachte van de tekst?','Het schoolplein moet groener worden.','Groen is gezond.§Dat is één argument.','In de pauze is het druk.','Kleren kun je wassen.'],
 ['verbanden','"Dat klopt, maar kleren kun je wassen." Wat geeft "maar" aan?','een tegenstelling','een reden§Een reden zie je bij want of omdat.','een voorbeeld','een opsomming']]});

// ---------- Niveau 5 (1F) ----------
TEKST(5,{titel:'Waarom gapen we?',tekst:['Iedereen gaapt, gemiddeld zo\'n vijf tot tien keer per dag. Toch weten wetenschappers nog steeds niet precies waarom. Lang dachten ze dat we gapen omdat we te weinig zuurstof hebben. Proeven lieten echter zien dat mensen met extra zuurstof net zo vaak gapen.','Een nieuwere verklaring is dat gapen je hersenen afkoelt. Als je gaapt, adem je diep in en stroomt er koel bloed naar je hoofd. Daardoor kun je weer beter opletten. Dat zou verklaren waarom we vaak gapen als we moe zijn of ons vervelen.','Gapen is ook besmettelijk. Zie je iemand gapen, dan is de kans groot dat je zelf ook gaat gapen. Zelfs als je over gapen leest! Onderzoekers denken dat dit te maken heeft met inleven: hoe beter je iemand kent, hoe sneller je zijn gaap overneemt.'],vragen:[
 ['letterlijk','Hoe vaak gaapt een mens gemiddeld per dag?','vijf tot tien keer','twintig keer§Zoek het getal in alinea 1.','één keer','honderd keer'],
 ['letterlijk','Welke verklaring bleek niet te kloppen?','We gapen door te weinig zuurstof.','Gapen koelt de hersenen af.§Dat is de nieuwere verklaring.','Gapen is besmettelijk.','We gapen als we ons vervelen.'],
 ['verbanden','Wat geeft het woord "echter" in alinea 1 aan?','een tegenstelling met de oude verklaring','een voorbeeld§Echter betekent hetzelfde als maar.','een gevolg','een opsomming'],
 ['afleiden','Bij wie neem je volgens de tekst het snelst een gaap over?','bij je beste vriend','bij een onbekende§Lees de laatste zin: hoe beter je iemand kent …','bij een dier','bij iemand die niet moe is'],
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Waarom we gapen is niet helemaal duidelijk, maar er zijn verklaringen.','Gapen is besmettelijk.§Dat gaat alleen over alinea 3.','Mensen gapen vijf tot tien keer per dag.','Zuurstof is belangrijk voor je hersenen.'],
 ['kritisch','Wat is het doel van deze tekst?','informeren','overtuigen§De schrijver wil je niet ergens van overtuigen.','amuseren','instrueren'],
 ['verbanden','"Daardoor kun je weer beter opletten." Waardoor?','doordat er koel bloed naar je hoofd stroomt','doordat je moe bent§Zoek terug wat er in de zin daarvoor staat.','doordat je iemand anders ziet gapen','doordat je extra zuurstof krijgt']]});
TEKST(5,{titel:'De nieuwe',tekst:['Op de eerste schooldag na de zomer stond er een onbekende jongen bij het hek. Hij droeg een te grote jas en keek naar zijn schoenen. "Dat is de nieuwe", fluisterde Fenna. "Hij komt uit Syrië. Hij spreekt geen Nederlands."','In de klas zette juf Ineke hem naast Jesse. Jesse zuchtte. Hij had naast zijn vriend Ravi willen zitten. De nieuwe jongen, Karim, zei de hele ochtend niets. Bij rekenen schoof hij zijn schrift naar Jesse toe. Alle sommen waren goed, ook de moeilijke.','In de pauze stond Karim alleen. Jesse keek naar de voetballende jongens, en toen weer naar Karim. Hij pakte de bal en liep naar hem toe. "Voetbal?" vroeg hij. Voor het eerst die dag lachte Karim.'],vragen:[
 ['afleiden','Waarom keek Karim naar zijn schoenen bij het hek?','Hij voelde zich onzeker.','Zijn schoenen waren vies.§Er staat niets over vieze schoenen. Wat zegt zijn houding?','Hij zocht iets.','Hij was boos op Fenna.'],
 ['letterlijk','Naast wie had Jesse willen zitten?','naast Ravi','naast Karim§Karim werd naast hem gezet, maar dat wilde hij niet.','naast Fenna','naast juf Ineke'],
 ['afleiden','Wat laat het rekenschrift zien over Karim?','Hij is goed in rekenen, ook al spreekt hij geen Nederlands.','Hij spiekt bij Jesse.§Hij schoof zijn schrift juist naar Jesse.','Hij vindt rekenen saai.','Hij heeft hulp nodig bij rekenen.'],
 ['afleiden','Hoe verandert de houding van Jesse in het verhaal?','Eerst is hij teleurgesteld, later is hij vriendelijk.','Eerst is hij blij, later boos.','Hij blijft de hele tijd boos.§Lees het slot: wat doet Jesse?','Hij doet de hele tijd onverschillig.'],
 ['verbanden','"Hij pakte de bal en liep naar hem toe." Naar wie liep Jesse?','naar Karim','naar Ravi§Zoek terug: naar wie keek Jesse als laatste?','naar de juf','naar de voetballende jongens'],
 ['hoofdzaak','Wat is het thema van het verhaal?','vriendschap sluiten ondanks verschillen','voetballen in de pauze§Dat gebeurt, maar waar gaat het verhaal eigenlijk over?','rekenen','de zomervakantie']]});
TEKST(5,{titel:'Elke dag fruit op school?',tekst:['Op veel basisscholen eten kinderen drie keer per week gratis fruit. Dat komt door een Europees programma. Sommige mensen vinden dat het fruit elke dag gratis moet zijn.','Volgens de Gezondheidsraad moeten kinderen elke dag minstens twee stuks fruit eten. Toch doet maar een op de drie kinderen dat. Als fruit op school gratis is, eten kinderen er meer van, zo blijkt uit onderzoek.','Tegenstanders vinden dat ouders zelf verantwoordelijk zijn voor wat hun kind eet. Bovendien kost het programma veel geld. Toch denk ik dat gratis fruit elke dag een goed idee is: gezonde kinderen leren beter.'],vragen:[
 ['kritisch','Wat is het standpunt van de schrijver?','Gratis fruit elke dag op school is een goed idee.','Ouders moeten zelf zorgen voor fruit.§Dat is wat tegenstanders vinden.','Het programma is te duur.','Kinderen eten genoeg fruit.'],
 ['kritisch','Welke zin is een feit?','Maar een op de drie kinderen eet elke dag twee stuks fruit.','Gratis fruit elke dag is een goed idee.§Dat is een mening.','Gezonde kinderen leren beter.','Ouders zijn verantwoordelijk.'],
 ['letterlijk','Hoeveel keer per week krijgen kinderen nu gratis fruit?','drie keer','elke dag§Dat wil de schrijver, maar zo is het nu niet.','twee keer','één keer'],
 ['verbanden','Wat geeft "bovendien" aan in alinea 3?','dat er nog een argument van de tegenstanders volgt','een tegenstelling§Bovendien voegt iets toe.','een conclusie','een voorbeeld'],
 ['hoofdzaak','Welke alinea gaat over de nadelen?','alinea 3','alinea 1','alinea 2§Alinea 2 noemt juist redenen vóór fruit.','geen enkele'],
 ['kritisch','Met welk argument onderbouwt de schrijver zijn standpunt aan het eind?','Gezonde kinderen leren beter.','Het programma kost veel geld.§Dat is een argument van de tegenstanders.','Ouders zijn verantwoordelijk.','Het is een Europees programma.']]});

// ---------- Niveau 6 (2F) ----------
TEKST(6,{titel:'Lichtvervuiling',tekst:['Wie in een Nederlandse stad naar de nachtelijke hemel kijkt, ziet hooguit een paar sterren. Dat komt door lichtvervuiling: kunstlicht van straatlantaarns, kassen en reclameborden dat de hemel oplicht. Nederland is een van de meest verlichte landen ter wereld.','Lichtvervuiling is niet alleen jammer voor sterrenkijkers. Ook dieren hebben er last van. Trekvogels raken de weg kwijt, omdat ze zich in het donker oriënteren op de sterren. Vleermuizen durven niet te jagen in verlichte gebieden, en nachtvlinders vliegen zich dood rond lampen.','Ook mensen slapen slechter door te veel licht. Ons lichaam maakt het slaaphormoon melatonine pas aan als het donker wordt. Brandt er \'s nachts licht in de slaapkamer, dan wordt er minder van dit hormoon gemaakt.','Gelukkig is het probleem eenvoudig op te lossen. Gemeenten kunnen lampen gebruiken die alleen naar beneden schijnen, of verlichting op rustige wegen \'s nachts dimmen. Op de Waddeneilanden is dat al gebeurd; daar is de sterrenhemel nu weer goed te zien.'],vragen:[
 ['letterlijk','Waardoor raken trekvogels de weg kwijt?','Ze oriënteren zich op de sterren, die door kunstlicht slecht te zien zijn.','Ze vliegen zich dood rond lampen.§Dat gebeurt met nachtvlinders.','Ze durven niet te jagen.','Ze slapen slechter.'],
 ['verbanden','Welk verband is er tussen de zinnen "Trekvogels raken de weg kwijt" en "ze oriënteren zich op de sterren"?','oorzaak-gevolg','tegenstelling§Kijk naar het signaalwoord "omdat".','opsomming','vergelijking'],
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Lichtvervuiling is schadelijk voor mens en dier, maar het is op te lossen.','In Nederland zie je weinig sterren.§Dat is maar het begin van de tekst.','Vleermuizen jagen niet in verlichte gebieden.','Op de Waddeneilanden is de sterrenhemel mooi.'],
 ['hoofdzaak','Welke functie heeft alinea 4?','Ze geeft oplossingen voor het probleem.','Ze noemt gevolgen voor dieren.§Dat is alinea 2.','Ze legt uit wat lichtvervuiling is.','Ze geeft een tegenargument.'],
 ['afleiden','Wat kun je afleiden uit alinea 3?','Een donkere slaapkamer helpt om goed te slapen.','Melatonine maakt je wakker.§Melatonine is juist het slaaphormoon.','Kunstlicht is gezond.','Mensen hebben geen last van licht.'],
 ['verbanden','"Op de Waddeneilanden is dat al gebeurd." Waar verwijst "dat" naar?','lampen die naar beneden schijnen gebruiken en verlichting dimmen','sterren kijken§Zoek terug in dezelfde alinea.','vogels beschermen','lantaarns plaatsen'],
 ['kritisch','Wat is het belangrijkste doel van de schrijver?','informeren over een probleem en de oplossing','amuseren met een verhaal over sterren§Er is geen verhaal.','instrueren hoe je een lamp ophangt','overtuigen om naar de Waddeneilanden te gaan']]});
TEKST(6,{titel:'De wedstrijd',tekst:['Nog twee minuten. Het stond 1-1 en de bal lag bij Isa. Ze hoorde het geschreeuw langs de lijn, maar het klonk ver weg, alsof ze onder water zat. Ze zag alleen het doel, en de keeper die van links naar rechts danste.','Een week geleden had ze in precies zo\'n situatie gemist. Na afloop had niemand iets gezegd, maar in de kleedkamer was het stiller geweest dan anders. Die nacht had ze het schot wel twintig keer opnieuw gezien.','Isa haalde diep adem. Ze keek naar de linkerhoek, liet haar heup draaien en schoot de bal hard naar rechts. De keeper dook de verkeerde kant op. Even was het stil. Toen vloog haar team op haar af.'],vragen:[
 ['afleiden','Wat bedoelt de schrijver met "alsof ze onder water zat"?','Isa was zo geconcentreerd dat ze de omgeving nauwelijks hoorde.','Het regende hard.§Het is een vergelijking: hoe klonk het geschreeuw?','Isa was bang voor water.','Het veld was nat.'],
 ['afleiden','Waarom was het een week eerder stiller in de kleedkamer?','Isa had een belangrijke kans gemist.','Het team had gewonnen.§Lees de zin ervoor.','Iedereen was moe.','De trainer was boos.'],
 ['afleiden','Waarom keek Isa naar de linkerhoek?','om de keeper op het verkeerde been te zetten','omdat ze daar wilde schieten§Ze schoot juist naar rechts.','omdat haar team daar stond','omdat ze twijfelde'],
 ['letterlijk','Hoe vaak zag Isa het gemiste schot die nacht opnieuw?','wel twintig keer','twee keer','één keer§Zoek terug in alinea 2.','honderd keer'],
 ['hoofdzaak','Waar gaat het verhaal vooral over?','een meisje dat na een eerdere misser toch scoort','een keeper die goed duikt§De keeper is een bijfiguur.','een team dat een week eerder verloor','een trainer die streng is'],
 ['verbanden','Welke functie heeft alinea 2?','Ze vertelt iets uit het verleden dat de spanning verklaart.','Ze beschrijft het einde van de wedstrijd.','Ze introduceert een nieuwe hoofdpersoon.§Isa blijft de hoofdpersoon.','Ze geeft de mening van de schrijver.']]});
TEKST(6,{titel:'Brief aan de gemeente',tekst:['Geachte wethouder,','In de krant las ik dat de gemeente het zwembad in onze wijk wil sluiten. Ik schrijf u deze brief omdat ik het daar niet mee eens ben.','Ten eerste leren veel kinderen in dit zwembad zwemmen. Als het dichtgaat, moeten ze twintig minuten met de bus naar het zwembad in het centrum. Voor veel ouders is dat te ver. Ten tweede is het zwembad een ontmoetingsplek: ouderen zwemmen er \'s ochtends samen en drinken daarna koffie.','Ik begrijp dat het zwembad oud is en dat een verbouwing veel geld kost. Toch vraag ik u om nog eens goed na te denken. Misschien kunnen bewoners meehelpen met geld inzamelen.','Met vriendelijke groet,','Yara Bakker (12 jaar)'],vragen:[
 ['kritisch','Wat wil Yara bereiken met haar brief?','dat het zwembad niet gesloten wordt','dat er een nieuw zwembad in het centrum komt§Daar is ze juist niet blij mee.','dat ouderen koffie krijgen','dat ze een baan krijgt in het zwembad'],
 ['kritisch','Welk argument gebruikt Yara?','Het zwembad is een ontmoetingsplek.','Het zwembad is oud.§Dat is een argument van de gemeente.','Een verbouwing kost veel geld.','Het staat in de krant.'],
 ['verbanden','Wat geeft "Toch" aan het begin van een zin in alinea 4 aan?','een tegenstelling met wat ervoor staat','een reden','een voorbeeld','een opsomming§Toch laat zien: ondanks wat ervoor staat.'],
 ['kritisch','Welke uitspraak is een tegenargument dat Yara zelf noemt?','Een verbouwing kost veel geld.','Kinderen leren er zwemmen.§Dat is haar eigen argument.','Ouderen drinken er koffie.','Het centrum is twintig minuten met de bus.'],
 ['afleiden','Waarom noemt Yara haar leeftijd onder de brief?','om te laten zien dat ook kinderen het belangrijk vinden','omdat dat verplicht is§Dat is niet verplicht in een brief.','omdat ze jarig is','omdat de wethouder haar kent'],
 ['hoofdzaak','Welke zin geeft het standpunt van de brief het best weer?','Het zwembad in de wijk moet open blijven.','Het zwembad is oud.','Bewoners moeten geld inzamelen.§Dat is een oplossing die ze voorstelt.','Ouderen zwemmen graag.']]});

// ---------- Niveau 7 (2F) ----------
TEKST(7,{titel:'De slimste vogels',tekst:['Lang werd gedacht dat alleen mensapen echt slim zijn. Vogels hadden immers een klein brein: het scheldwoord "kippenbrein" zegt genoeg. Onderzoek van de laatste twintig jaar heeft dat beeld grondig veranderd.','Kraaien en raven blijken tot verrassende prestaties in staat. In een bekend experiment kreeg een kraai een smalle buis met water, waarin een stukje vlees dreef. Het water stond te laag om erbij te kunnen. De kraai gooide steentjes in de buis, totdat het waterniveau hoog genoeg was. Dat vereist inzicht in oorzaak en gevolg, iets wat kleine kinderen pas rond hun zevende beheersen.','Hoe kan een klein brein zo slim zijn? Het geheim zit in de dichtheid. In de hersenen van een kraai zitten de zenuwcellen veel dichter op elkaar dan bij zoogdieren. Daardoor heeft een raaf ongeveer evenveel zenuwcellen in zijn voorbrein als een aap, terwijl zijn brein veel kleiner is.','Het onderzoek laat zien dat intelligentie zich bij verschillende diersoorten op heel verschillende manieren heeft ontwikkeld. Wie het woord "kippenbrein" nog gebruikt, doet de vogels dus tekort.'],vragen:[
 ['letterlijk','Wat deed de kraai in het experiment?','Hij gooide steentjes in de buis om het water te laten stijgen.','Hij brak de buis.§Lees alinea 2 nog eens.','Hij gebruikte een stokje.','Hij wachtte tot iemand hem hielp.'],
 ['verbanden','Wat is de functie van alinea 2 ten opzichte van alinea 1?','Ze geeft een voorbeeld dat het oude beeld weerlegt.','Ze geeft een oorzaak van het oude beeld.','Ze vat alinea 1 samen.','Ze geeft een tegenargument tegen het onderzoek.§Alinea 2 ondersteunt juist het nieuwe beeld.'],
 ['verbanden','"Daardoor heeft een raaf ongeveer evenveel zenuwcellen …" Waardoor?','doordat de zenuwcellen dicht op elkaar zitten','doordat zijn brein groot is§Het brein is juist klein.','doordat hij steentjes gebruikt','doordat hij op een aap lijkt'],
 ['hoofdzaak','Wat is de hoofdgedachte?','Vogels als kraaien zijn veel slimmer dan lang werd gedacht.','Kraaien kunnen steentjes in water gooien.§Dat is een voorbeeld.','Kinderen begrijpen oorzaak en gevolg rond hun zevende.','Apen hebben veel zenuwcellen.'],
 ['afleiden','Wat bedoelt de schrijver met "doet de vogels dus tekort"?','Je geeft vogels minder waardering dan ze verdienen.','Je geeft vogels te weinig eten.§Het gaat om het woord kippenbrein.','Je maakt vogels bang.','Je vergelijkt vogels met kinderen.'],
 ['kritisch','Welk tekstdoel past het best?','informeren en een misverstand rechtzetten','amuseren met grappige vogelverhalen','instrueren hoe je een kraai traint§Er staan geen instructies.','overtuigen om een vogel als huisdier te nemen'],
 ['verbanden','Welk signaalwoord in alinea 3 geeft een tegenstelling aan?','terwijl','daardoor§Daardoor geeft een gevolg aan.','in','het']]});
TEKST(7,{titel:'Moeten huiswerkopdrachten verdwijnen?',tekst:['Steeds meer scholen experimenteren met minder of zelfs helemaal geen huiswerk. Leerlingen juichen, maar is het ook verstandig?','Voorstanders van huiswerkvrij onderwijs wijzen erop dat leerlingen al lange schooldagen maken. Wie daarna nog uren aan huiswerk zit, heeft weinig tijd voor sport, vrienden of een bijbaan. Bovendien zijn de verschillen tussen leerlingen groot: de een krijgt thuis hulp van ouders, de ander niet. Huiswerk vergroot zo de ongelijkheid.','Tegenstanders zien dat anders. Volgens hen is herhaling noodzakelijk om leerstof te onthouden, en daar is in de les te weinig tijd voor. Ook leren leerlingen door huiswerk plannen en zelfstandig werken, vaardigheden die ze in een vervolgopleiding hard nodig hebben.','Onderzoek geeft geen eenduidig antwoord. Bij jonge kinderen lijkt huiswerk weinig effect te hebben; bij oudere leerlingen helpt kort, gericht huiswerk wel. Misschien is de vraag dus niet óf er huiswerk moet zijn, maar wélk huiswerk zinvol is.'],vragen:[
 ['hoofdzaak','Wat is de functie van de laatste alinea?','Ze geeft een genuanceerde conclusie.','Ze geeft een nieuw argument van voorstanders.§Ze weegt juist beide kanten af.','Ze beschrijft een experiment.','Ze introduceert het onderwerp.'],
 ['kritisch','Welk argument gebruiken voorstanders van huiswerkvrij onderwijs?','Huiswerk vergroot de ongelijkheid tussen leerlingen.','Huiswerk leert je plannen.§Dat is een argument van tegenstanders.','Herhaling is nodig.','Kort huiswerk helpt oudere leerlingen.'],
 ['verbanden','Welk signaalwoord kondigt in alinea 2 een extra argument aan?','Bovendien','Maar','Volgens§Volgens noemt een bron.','Dus'],
 ['afleiden','Waarom zegt de schrijver "Leerlingen juichen"?','Leerlingen zijn blij met minder huiswerk.','Leerlingen hebben een wedstrijd gewonnen.§Het is beeldspraak voor blijdschap.','Leerlingen protesteren.','Leerlingen begrijpen het onderzoek.'],
 ['kritisch','Wat is de bedoeling van de schrijver?','beide kanten van een discussie laten zien','lezers overtuigen om geen huiswerk te maken§De schrijver kiest geen kant.','een verhaal vertellen','uitleggen hoe je huiswerk plant'],
 ['letterlijk','Bij welke leerlingen helpt huiswerk volgens onderzoek wel?','bij oudere leerlingen, als het kort en gericht is','bij jonge kinderen§Bij hen lijkt het weinig effect te hebben.','bij leerlingen met een bijbaan','bij alle leerlingen evenveel']]});
TEKST(7,{titel:'Het briefje',tekst:['Toen Merel haar kluisje opende, viel er een opgevouwen briefje uit. Op de buitenkant stond alleen: "Lees dit pas na school." Ze herkende het handschrift niet. De hele dag brandde het briefje in haar broekzak.','Bij geschiedenis probeerde ze zich te concentreren op de Gouden Eeuw, maar haar gedachten dwaalden steeds af. Van wie was het? Van Jonas, die de laatste tijd vaak naar haar keek? Of was het weer een grap van de meiden uit 3c, die vorig jaar haar fiets hadden verstopt?','Om kwart over drie scheurde ze het briefje open. "Je hebt je portemonnee laten liggen in de aula. Ik heb hem bij de conciërge afgegeven. Groet, mevrouw Prins." Merel moest lachen om zichzelf.'],vragen:[
 ['afleiden','Wat betekent "brandde het briefje in haar broekzak"?','Merel was heel nieuwsgierig naar het briefje.','Het briefje was heet.§Het is figuurlijk bedoeld.','Merel wilde het briefje weggooien.','Het briefje was nat geworden.'],
 ['afleiden','Waarom denkt Merel aan de meiden uit 3c?','Ze hebben haar eerder gepest.','Ze zitten bij haar in de klas.§Lees wat ze vorig jaar deden.','Ze schrijven mooie briefjes.','Ze zijn haar vriendinnen.'],
 ['afleiden','Waarom moest Merel om zichzelf lachen?','Ze had zich voor niets zo druk gemaakt.','Het briefje was grappig geschreven.§Wat stond er? Was dat grappig?','Ze had haar portemonnee terug.','Jonas had het briefje geschreven.'],
 ['letterlijk','Van wie was het briefje?','van mevrouw Prins','van Jonas§Merel dacht dat, maar klopt het?','van de conciërge','van de meiden uit 3c'],
 ['hoofdzaak','Welke titel past ook goed bij dit verhaal?','Veel ophef om niets','De Gouden Eeuw§Dat is een detail.','De verstopte fiets','Een liefdesbrief'],
 ['verbanden','Wat is de functie van alinea 2?','Ze laat de spanning en de twijfels van Merel zien.','Ze geeft de oplossing van het raadsel.§Die staat in alinea 3.','Ze beschrijft de les geschiedenis uitgebreid.','Ze introduceert mevrouw Prins.']]});

// ---------- Niveau 8 (2F) ----------
TEKST(8,{titel:'Fast fashion',tekst:['Een T-shirt voor vijf euro, een spijkerbroek voor vijftien: kleding is nog nooit zo goedkoop geweest. Grote ketens brengen elke week nieuwe collecties uit. Dit verschijnsel heet fast fashion. Voor consumenten lijkt het aantrekkelijk, maar de werkelijke prijs wordt elders betaald.','Om kleding zo goedkoop te maken, wordt die vaak geproduceerd in landen waar de lonen laag zijn, zoals Bangladesh. Naaisters werken daar soms twaalf uur per dag voor een loon waarvan ze nauwelijks kunnen leven. In 2013 stortte in Bangladesh het fabrieksgebouw Rana Plaza in; meer dan elfhonderd mensen kwamen om.','Ook het milieu betaalt een hoge prijs. Voor één katoenen T-shirt is ongeveer 2700 liter water nodig. Bij het verven komen giftige stoffen in rivieren terecht. En omdat kleding zo goedkoop is, gooien we het ook snel weg: een gemiddelde Nederlander koopt ongeveer veertig kledingstukken per jaar en draagt een groot deel daarvan maar een paar keer.','Er zijn alternatieven. Tweedehands kleding is populairder dan ooit, en steeds meer merken produceren eerlijk en duurzaam. De belangrijkste stap is echter de simpelste: minder kopen.'],vragen:[
 ['hoofdzaak','Welke zin geeft de hoofdgedachte van de tekst het best weer?','Goedkope kleding heeft hoge kosten voor mens en milieu.','Kleding is nog nooit zo goedkoop geweest.§Dat is de aanleiding, niet de hoofdgedachte.','Rana Plaza stortte in 2013 in.','Tweedehands kleding is populair.'],
 ['afleiden','Wat bedoelt de schrijver met "de werkelijke prijs wordt elders betaald"?','Anderen, zoals arbeiders en het milieu, dragen de kosten.','De kleding is in het buitenland duurder.§Het gaat niet om de prijs in de winkel.','Je betaalt later meer.','Winkels verdienen er niets aan.'],
 ['hoofdzaak','Wat is de functie van alinea 4?','Ze noemt oplossingen.','Ze noemt oorzaken van fast fashion.','Ze geeft een voorbeeld van milieuschade.§Dat is alinea 3.','Ze geeft de mening van tegenstanders.'],
 ['letterlijk','Hoeveel water is ongeveer nodig voor één katoenen T-shirt?','2700 liter','27 liter§Lees het getal nog eens goed.','270 liter','27.000 liter'],
 ['verbanden','Welk verband geeft "omdat" aan in: "omdat kleding zo goedkoop is, gooien we het ook snel weg"?','oorzaak en gevolg','tegenstelling','opsomming','vergelijking§Het gaat om een reden of oorzaak.'],
 ['kritisch','Welke uitspraak is een mening van de schrijver?','De belangrijkste stap is de simpelste: minder kopen.','Rana Plaza stortte in 2013 in.§Dat is een controleerbaar feit.','Naaisters werken soms twaalf uur per dag.','Een Nederlander koopt ongeveer veertig kledingstukken per jaar.'],
 ['kritisch','Welk tekstdoel past het best bij deze tekst?','informeren en aanzetten tot nadenken over je koopgedrag','amuseren','instrueren hoe je kleding maakt§Er staan geen instructies.','een gebeurtenis navertellen']]});
TEKST(8,{titel:'Opa\'s moestuin',tekst:['Elke zaterdag fietste ik met opa naar zijn volkstuin aan de rand van de stad. Ik vond het vreselijk. Terwijl mijn vrienden gameden, stond ik met mijn handen in de klei onkruid te trekken. Opa praatte weinig. Hij wees, ik deed.','Op een zaterdag in juni was opa er niet. Hij lag in het ziekenhuis, zei mama, met zijn hart. "Iemand moet de tomaten water geven", zei ze, en ze keek naar mij. Met tegenzin fietste ik alleen naar de tuin.','De tomaten hingen slap. Ik vulde de gieter, keer op keer, tot de aarde donker en zwaar was. Daarna trok ik onkruid, precies zoals opa me had geleerd: met de wortel erbij, anders komt het terug. Toen ik klaar was, ging ik op zijn bankje zitten. Pas toen zag ik hoe mooi het was: de rijen bonen, de bloeiende courgettes, een merel die een worm uit de grond trok.','Opa kwam twee weken later thuis. De eerste zaterdag dat hij weer mocht fietsen, stond ik om negen uur al met mijn jas aan bij de deur.'],vragen:[
 ['afleiden','Hoe veranderde de houding van de verteller tegenover de moestuin?','Van een hekel aan de tuin naar waardering ervoor.','Van waardering naar een hekel.§Lees het begin en het einde nog eens.','Hij bleef de tuin vreselijk vinden.','Hij was altijd al dol op de tuin.'],
 ['afleiden','Wat zegt de laatste zin over de verteller?','Hij heeft er nu zin in om met opa naar de tuin te gaan.','Hij wil met zijn vrienden gamen.§Hij staat al vroeg klaar: waarvoor?','Hij moet van mama mee.','Hij gaat naar het ziekenhuis.'],
 ['letterlijk','Waarom moest je volgens opa onkruid met de wortel eruit trekken?','Anders komt het terug.','Anders groeien de tomaten niet.§Zoek de zin met "anders".','Anders wordt de grond droog.','Anders komen er merels.'],
 ['afleiden','Wat bedoelt de verteller met "Hij wees, ik deed"?','Opa gaf zonder woorden aanwijzingen en de verteller voerde ze uit.','Opa was boos.§Er staat niets over boosheid.','De verteller deed alles fout.','Opa deed al het werk zelf.'],
 ['hoofdzaak','Wat is het thema van dit verhaal?','iets leren waarderen door verantwoordelijkheid te krijgen','gezonde voeding§Groenten spelen een rol, maar dat is niet het thema.','ziekte en ziekenhuizen','gamen'],
 ['verbanden','"Pas toen zag ik hoe mooi het was." Wanneer is "toen"?','nadat hij klaar was en op opa\'s bankje ging zitten','toen opa in het ziekenhuis lag§Zoek terug in dezelfde alinea.','op de eerste zaterdag','toen hij met zijn vrienden gamede']]});
TEKST(8,{titel:'Stemmen vanaf zestien?',tekst:['In Oostenrijk mogen jongeren al sinds 2007 vanaf hun zestiende stemmen. Ook in Nederland gaan steeds vaker stemmen op om de kiesgerechtigde leeftijd te verlagen. Is dat een goed idee?','Een belangrijk argument van voorstanders is dat beslissingen over bijvoorbeeld klimaat, onderwijs en woningbouw juist de toekomst van jongeren raken. Het is dan logisch dat zij meebeslissen. Daarnaast blijkt uit Oostenrijk dat zestienjarigen niet minder vaak stemmen dan oudere jongeren. Wie vroeg leert stemmen, blijft het bovendien vaak zijn hele leven doen.','Tegenstanders vinden dat zestienjarigen nog niet volwassen genoeg zijn om politieke keuzes te maken. Ze zouden makkelijker te beïnvloeden zijn, bijvoorbeeld via sociale media. Dit argument houdt echter weinig stand: ook volwassenen laten zich beïnvloeden, en niemand stelt voor om hun het stemrecht af te nemen.','Wat mij betreft is het tijd om jongeren een stem te geven. Wie oud genoeg is om belasting te betalen over een bijbaan, is ook oud genoeg om mee te praten over hoe dat geld wordt besteed.'],vragen:[
 ['kritisch','Wat is het standpunt van de schrijver?','Jongeren vanaf zestien moeten mogen stemmen.','Zestienjarigen zijn te jong om te stemmen.§Dat is het standpunt van tegenstanders.','Oostenrijk moet de leeftijd verhogen.','Sociale media zijn gevaarlijk.'],
 ['kritisch','Hoe gaat de schrijver om met het argument van tegenstanders?','Hij weerlegt het.','Hij is het ermee eens.§Lees "Dit argument houdt echter weinig stand".','Hij negeert het.','Hij herhaalt het als eigen argument.'],
 ['kritisch','Welk soort argument is "In Oostenrijk stemmen zestienjarigen niet minder vaak"?','een argument op basis van feiten (ervaring elders)','een persoonlijke mening§Het is gebaseerd op gegevens uit Oostenrijk.','een gevoelsargument','een autoriteitsargument'],
 ['verbanden','Welk woord geeft in alinea 2 aan dat er een nieuw argument volgt?','Daarnaast','Juist','Echter§Echter staat in alinea 3 en geeft een tegenstelling.','Logisch'],
 ['hoofdzaak','Wat is de functie van alinea 3?','Ze geeft een tegenargument en weerlegt dat.','Ze geeft argumenten van voorstanders.','Ze trekt de conclusie.§Dat doet alinea 4.','Ze leidt het onderwerp in.'],
 ['afleiden','Waarom noemt de schrijver belasting betalen over een bijbaan?','om te laten zien dat jongeren al bijdragen aan de samenleving','omdat jongeren te veel belasting betalen§Het is een argument voor stemrecht.','om uit te leggen hoe belasting werkt','omdat bijbanen verboden moeten worden']]});

// ---------- Niveau 9 (2F → 3F) ----------
TEKST(9,{titel:'Het geheugen is geen camera',tekst:['Veel mensen denken dat het geheugen werkt als een videocamera: wat we meemaken wordt opgenomen en kan later precies zo worden afgespeeld. Psychologisch onderzoek laat echter zien dat dit beeld niet klopt. Elke keer dat we een herinnering ophalen, bouwen we haar opnieuw op, en daarbij kan ze veranderen.','De Amerikaanse psycholoog Elizabeth Loftus toonde dat al in de jaren zeventig aan. Proefpersonen zagen een filmpje van een auto-ongeluk. Daarna werd hun gevraagd hoe hard de auto\'s reden toen ze elkaar "raakten" of toen ze "op elkaar knalden". Wie het woord "knalden" had gehoord, schatte de snelheid hoger in. Een week later zeiden sommigen van hen zelfs dat ze gebroken glas hadden gezien, terwijl dat er niet was.','Deze bevindingen hebben grote gevolgen, bijvoorbeeld voor de rechtspraak. Getuigenverklaringen werden lang gezien als sterk bewijs. Inmiddels weten we dat ook een eerlijke getuige zich kan vergissen, zeker als er suggestieve vragen worden gesteld. Daarom worden verhoren tegenwoordig vaak opgenomen en zijn rechercheurs getraind om open vragen te stellen.','Dat ons geheugen zo kneedbaar is, is overigens niet alleen een nadeel. Doordat herinneringen worden bijgewerkt, kunnen we nieuwe informatie koppelen aan wat we al weten. Een geheugen dat alles letterlijk zou bewaren, zou ons waarschijnlijk eerder hinderen dan helpen.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Herinneringen worden bij het ophalen opnieuw opgebouwd en kunnen daardoor veranderen.','Elizabeth Loftus deed onderzoek naar auto-ongelukken.§Dat is een voorbeeld ter ondersteuning.','Getuigenverklaringen zijn waardeloos.','Verhoren worden tegenwoordig opgenomen.'],
 ['hoofdzaak','Welke functie heeft alinea 2?','Ze geeft een onderzoek als bewijs voor de bewering in alinea 1.','Ze geeft een tegenargument.','Ze beschrijft de gevolgen voor de rechtspraak.§Dat staat in alinea 3.','Ze vat de tekst samen.'],
 ['afleiden','Wat laat het experiment met de woorden "raakten" en "knalden" zien?','De formulering van een vraag kan een herinnering beïnvloeden.','Mensen kunnen snelheid goed schatten.§Juist niet: hun schatting verschilde door één woord.','Auto-ongelukken zijn gevaarlijk.','Mensen liegen over wat ze zien.'],
 ['verbanden','Welke relatie bestaat er tussen alinea 3 en alinea 4?','Alinea 4 nuanceert: de kneedbaarheid heeft ook voordelen.','Alinea 4 geeft een voorbeeld bij alinea 3.§Alinea 4 begint juist een ander perspectief.','Alinea 4 is een gevolg van alinea 3.','Alinea 4 herhaalt alinea 3.'],
 ['afleiden','Waarom stellen rechercheurs tegenwoordig open vragen?','Om de herinnering van de getuige zo min mogelijk te beïnvloeden.','Omdat getuigen liegen.§De tekst zegt dat ook eerlijke getuigen zich vergissen.','Omdat dat sneller gaat.','Om het verhoor op te nemen.'],
 ['kritisch','Wat bedoelt de schrijver met de vergelijking met een videocamera?','Hij beschrijft een misvatting over het geheugen.','Hij legt uit hoe het geheugen werkelijk werkt.§Die vergelijking klopt volgens de tekst juist niet.','Hij geeft advies om herinneringen te filmen.','Hij vergelijkt rechtszaken met films.'],
 ['verbanden','"Dat ons geheugen zo kneedbaar is" (alinea 4). Wat betekent "kneedbaar" hier?','het kan van vorm veranderen','het is zwak§Kneedbaar verwijst naar veranderen, niet naar zwakte.','het is groot','het werkt langzaam']]});
TEKST(9,{titel:'Column: Even offline',tekst:['Vorige maand deed ik een experiment: een week lang geen smartphone. Mijn vrienden verklaarden me voor gek. "Hoe weet je dan waar we afspreken?" Nou, gewoon: door het te vragen en te onthouden. Zoals in de prehistorie, oftewel 2005.','De eerste dagen waren zwaar. Ik greep wel twintig keer per uur naar mijn lege broekzak. In de trein wist ik niet waar ik moest kijken. Uit het raam, bleek het antwoord. Daar zag ik koeien, een regenboog en een man die zijn hond uitliet in een badjas. Geen enkele story kan daar tegenop.','Na vier dagen gebeurde er iets vreemds: ik verveelde me. En uit die verveling kwamen ideeën. Ik begon weer te tekenen, iets wat ik sinds de basisschool niet meer had gedaan.','Ben ik nu bekeerd? Nee. Mijn telefoon ligt alweer naast mijn bord. Maar ik zet hem nu elke avond om negen uur in een la. Dat is geen revolutie, maar wel een begin.'],vragen:[
 ['afleiden','Wat bedoelt de schrijver met "Zoals in de prehistorie, oftewel 2005"?','Hij overdrijft met humor hoe lang geleden het leven zonder smartphone was.','Hij denkt dat de prehistorie in 2005 was.§Het is een grap: ironie.','Hij had in 2005 geen vrienden.','Hij wil terug naar 2005.'],
 ['kritisch','Wat is het belangrijkste doel van deze column?','de lezer op een luchtige manier laten nadenken over telefoongebruik','de lezer informeren over de geschiedenis van de smartphone§De column is persoonlijk en luchtig.','de lezer instrueren hoe je een week offline gaat','de lezer overtuigen de telefoon weg te gooien'],
 ['afleiden','Waarom noemt de schrijver de man in badjas?','om te laten zien dat de echte wereld verrassender is dan sociale media','omdat hij de man kende','omdat het slecht weer was§Waarom vertelt hij wat hij uit het raam zag?','om te laten zien dat de trein laat was'],
 ['verbanden','"En uit die verveling kwamen ideeën." Welk verband geeft deze zin aan?','oorzaak en gevolg','tegenstelling§Verveling leidt hier tot ideeën.','opsomming','voorwaarde'],
 ['hoofdzaak','Wat is de conclusie van de schrijver?','Hij gebruikt zijn telefoon weer, maar bewuster.','Hij is gestopt met zijn telefoon.§Lees de laatste alinea goed.','Een week offline is onmogelijk.','Tekenen is beter dan bellen.'],
 ['afleiden','Wat zegt "Ik greep wel twintig keer per uur naar mijn lege broekzak" over de schrijver?','Hij was gewend om heel vaak op zijn telefoon te kijken.','Hij was zijn portemonnee kwijt.§Waarom zou hij naar zijn broekzak grijpen?','Hij had het koud.','Hij zocht een pen om te tekenen.']]});
TEKST(9,{titel:'Waarom slapen tieners uit?',tekst:['Ouders klagen er al generaties over: tieners komen \'s ochtends hun bed niet uit en liggen \'s avonds tot laat wakker. Vaak wordt dat gezien als luiheid. Slaaponderzoek wijst echter uit dat er een biologische oorzaak is.','In de puberteit verschuift de biologische klok. Het slaaphormoon melatonine wordt bij tieners ongeveer twee uur later aangemaakt dan bij kinderen en volwassenen. Daardoor worden ze \'s avonds pas laat moe. Omdat school vroeg begint, krijgen veel tieners structureel te weinig slaap: gemiddeld hebben ze negen uur nodig, maar slapen ze er doordeweeks zeven.','Dat slaaptekort heeft gevolgen. Leerlingen die te weinig slapen, kunnen zich slechter concentreren, onthouden minder en hebben vaker last van somberheid. In de Verenigde Staten begonnen sommige scholen daarom een uur later. Het resultaat: leerlingen sliepen langer, kwamen minder vaak te laat en haalden betere cijfers.','Een later beginnende school is in Nederland echter niet eenvoudig te regelen, onder meer vanwege busroosters en sporttrainingen. Tieners kunnen zelf wel iets doen: \'s avonds schermen weg, want het blauwe licht remt de aanmaak van melatonine nog verder.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte?','Tieners slapen laat door een verschoven biologische klok, wat tot slaaptekort leidt.','Tieners zijn lui.§Dat is juist het vooroordeel dat de tekst weerlegt.','Scholen in Amerika beginnen later.','Blauw licht is schadelijk.'],
 ['letterlijk','Hoeveel uur slaap hebben tieners gemiddeld nodig?','negen','zeven§Zeven uur is wat ze doordeweeks slapen.','acht','tien'],
 ['verbanden','Welk verband is er tussen "melatonine wordt later aangemaakt" en "ze worden pas laat moe"?','oorzaak en gevolg','tegenstelling','voorbeeld','doel§Let op het woord "daardoor".'],
 ['hoofdzaak','Welke functie heeft het voorbeeld van de Amerikaanse scholen?','Het laat zien dat later beginnen positieve effecten heeft.','Het laat zien dat Amerikaanse leerlingen luier zijn.§Daar zegt de tekst niets over.','Het weerlegt de biologische verklaring.','Het geeft een tegenargument.'],
 ['afleiden','Waarom is een later beginnende school in Nederland niet eenvoudig?','Andere zaken, zoals busroosters, zijn afgestemd op de huidige tijden.','Nederlandse leerlingen slapen genoeg.§Dat staat er niet.','Leraren willen niet later beginnen.','Het is verboden.'],
 ['kritisch','Welk tekstdoel heeft deze tekst vooral?','informeren','overtuigen§De schrijver legt vooral uit; er is geen duidelijk standpunt.','amuseren','een verhaal vertellen'],
 ['verbanden','"want het blauwe licht remt de aanmaak van melatonine nog verder." Wat geeft "want" hier aan?','een reden voor het advies om schermen weg te leggen','een tegenstelling','een gevolg van slaaptekort§Want geeft een reden.','een voorbeeld']]});

// ---------- Niveau 10 (3F) ----------
TEKST(10,{titel:'De paradox van keuze',tekst:['In een gemiddelde supermarkt staan meer dan twintig soorten tandpasta. Op streamingdiensten kunnen we kiezen uit duizenden films. Meer keuze lijkt vanzelfsprekend beter: hoe meer opties, hoe groter de kans dat er iets tussen zit dat precies bij ons past. De Amerikaanse psycholoog Barry Schwartz betoogt echter dat te veel keuze ons ongelukkiger maakt.','Schwartz baseert zich onder meer op een bekend experiment met jam. In een supermarkt werd een proeftafel neergezet met eerst vierentwintig en later zes soorten jam. Bij de grote tafel bleven meer klanten staan, maar bij de kleine tafel kochten ze tien keer zo vaak een pot. Te veel opties leidden blijkbaar tot besluiteloosheid.','Daarnaast leidt veel keuze volgens Schwartz tot spijt. Wie uit tientallen mogelijkheden kiest, kan zich na afloop altijd afvragen of een ander alternatief niet beter was geweest. De verwachtingen stijgen mee met het aanbod, waardoor zelfs een goede keuze teleurstellend kan voelen.','Critici plaatsen kanttekeningen. Latere pogingen om het jamexperiment te herhalen, leverden wisselende resultaten op. Bovendien hangt het effect af van de situatie: wie precies weet wat hij zoekt, heeft weinig last van een groot aanbod. Toch blijft de kern van Schwartz\' betoog relevant in een samenleving die keuzevrijheid bijna als doel op zich beschouwt.'],vragen:[
 ['hoofdzaak','Welke zin geeft de hoofdgedachte het best weer?','Te veel keuze kan mensen besluiteloos en ontevreden maken, al is dat niet in elke situatie zo.','Supermarkten hebben te veel soorten tandpasta.§Dat is een inleidend voorbeeld.','Het jamexperiment is nooit herhaald.','Keuzevrijheid is altijd slecht.'],
 ['kritisch','Welke functie heeft het jamexperiment in de redenering van Schwartz?','Het is een argument op basis van onderzoek.','Het is een tegenargument.§Het ondersteunt juist zijn stelling.','Het is een persoonlijke ervaring.','Het is de conclusie.'],
 ['verbanden','Welke relatie bestaat er tussen alinea 3 en alinea 2?','Alinea 3 geeft een tweede argument.','Alinea 3 geeft een tegenargument.','Alinea 3 geeft een voorbeeld bij alinea 2.§Let op het signaalwoord "daarnaast".','Alinea 3 vat alinea 2 samen.'],
 ['hoofdzaak','Wat is de functie van alinea 4?','Ze nuanceert het betoog met kritiek en sluit af met een afweging.','Ze geeft een nieuw voorbeeld van het jamexperiment.','Ze ondersteunt Schwartz zonder voorbehoud.§Er staan juist kanttekeningen in.','Ze introduceert het onderwerp.'],
 ['afleiden','Waarom kan een goede keuze volgens Schwartz teleurstellend voelen?','Doordat de verwachtingen stijgen met het aanbod.','Doordat de producten slechter zijn geworden.§Daar zegt de tekst niets over.','Doordat mensen te weinig tijd hebben.','Doordat de prijzen te hoog zijn.'],
 ['kritisch','Wat bedoelt de schrijver met "keuzevrijheid bijna als doel op zich beschouwt"?','Men vindt veel keuze waardevol, los van de vraag of het mensen gelukkiger maakt.','Men vindt keuzevrijheid onbelangrijk.§Juist het tegenovergestelde.','Men wil dat de overheid kiest.','Men wil minder producten in de supermarkt.'],
 ['afleiden','Voor wie geldt het keuzeprobleem volgens de critici het minst?','voor iemand die precies weet wat hij zoekt','voor iemand die van jam houdt§Het gaat om weten wat je zoekt.','voor jongeren','voor iedereen evenveel']]});
TEKST(10,{titel:'Betoog: Verbied reclame voor ongezond eten gericht op kinderen',tekst:['Een kind ziet gemiddeld honderden reclames per week, op televisie, in games en via influencers. Een groot deel daarvan gaat over snoep, chips en frisdrank. Tegelijk heeft een op de zeven Nederlandse kinderen overgewicht. Het wordt tijd dat de overheid ingrijpt met een verbod op reclame voor ongezond eten die op kinderen is gericht.','Kinderen zijn beïnvloedbaarder dan volwassenen. Onderzoek laat zien dat kinderen tot ongeveer twaalf jaar het verschil tussen reclame en gewone inhoud vaak niet herkennen, zeker niet wanneer een populaire vlogger een product aanprijst. Wie niet doorheeft dat hij wordt overgehaald, kan zich er ook niet tegen wapenen.','Tegenstanders stellen dat ouders verantwoordelijk zijn voor wat hun kind eet, en dat een verbod een inbreuk is op de vrije markt. Maar ouders staan machteloos tegenover een industrie die miljoenen uitgeeft aan marketing. En de vrije markt is ook nu al aan regels gebonden: reclame voor tabak is al jaren verboden, zonder dat de economie daaronder lijdt.','In landen als het Verenigd Koninkrijk en Chili gelden al vergelijkbare regels. Chili zag na de invoering de verkoop van suikerhoudende dranken met bijna een kwart dalen. Nederland moet dit voorbeeld volgen. Gezond opgroeien is geen kwestie van marketing, maar van keuzes die we als samenleving maken.'],vragen:[
 ['kritisch','Wat is het standpunt van de schrijver?','Reclame voor ongezond eten gericht op kinderen moet worden verboden.','Ouders moeten beter opletten wat hun kind eet.§Dat is het argument van tegenstanders.','Influencers moeten worden verboden.','Chili heeft goede regels.'],
 ['kritisch','Welk type argument is "reclame voor tabak is al jaren verboden"?','een vergelijking met een bestaande situatie (analogie)','een autoriteitsargument§Er wordt geen deskundige aangehaald.','een argument op basis van gevolgen','een persoonlijke ervaring'],
 ['kritisch','Hoe reageert de schrijver op de tegenargumenten in alinea 3?','Hij weerlegt beide tegenargumenten.','Hij erkent ze en past zijn standpunt aan.§Hij houdt vast aan zijn standpunt.','Hij negeert het tweede tegenargument.','Hij geeft de tegenstanders gelijk.'],
 ['afleiden','Waarom noemt de schrijver de populaire vlogger?','Bij een vlogger is het voor kinderen extra moeilijk te herkennen dat het reclame is.','Vloggers verdienen te veel.§Het gaat om herkennen van reclame.','Vloggers eten ongezond.','Kinderen moeten geen vlogs kijken.'],
 ['verbanden','Welk verband geeft "Tegelijk" aan in alinea 1?','het naast elkaar zetten van twee feiten die samenhangen','een tegenstelling§De feiten ondersteunen elkaar juist.','een voorwaarde','een doel'],
 ['hoofdzaak','Welke functie heeft alinea 4?','Ze ondersteunt het standpunt met voorbeelden uit andere landen en sluit af met een oproep.','Ze geeft een tegenargument.','Ze leidt het onderwerp in.§Dat doet alinea 1.','Ze beschrijft hoe reclame werkt.'],
 ['kritisch','Welke zwakte kun je opmerken in het argument over Chili?','De daling in verkoop hoeft niet alleen door het reclameverbod te komen.','Chili ligt te ver weg.§De afstand doet niet ter zake voor de redenering.','Er wordt geen getal genoemd.','Chili heeft geen overgewicht.']]});
TEKST(10,{titel:'De gerepareerde viool',tekst:['Het was de viool van zijn grootvader geweest, en daarvóór van diens vader. Toen Elias hem als twaalfjarige kreeg, zat er een barst in het blad, van de kam tot aan het f-gat. "Die laat je maken", had zijn moeder gezegd, maar het geld was er nooit.','Nu, twintig jaar later, legde de vioolbouwer het instrument voorzichtig op zijn werkbank. Hij streek met zijn duim over de barst, alsof hij een litteken voelde. "Ik kan hem dichtmaken", zei hij. "Maar u zult hem horen. Hout vergeet niet."','Elias aarzelde. Hij had op deze viool zijn eerste toonladder gespeeld, zijn eerste examen, het afscheid van zijn grootvader in de koude kerk. Elke kras was een herinnering. Hij dacht aan de klank, iets dof in de hoge tonen, die hij zo goed kende dat hij hem niet meer hoorde.','"Laat maar", zei hij ten slotte, en hij legde zijn hand op de kast. "Ik denk dat ik hem zo moet houden."'],vragen:[
 ['afleiden','Wat bedoelt de vioolbouwer met "Hout vergeet niet"?','Ook na de reparatie blijft de barst invloed hebben op de klank.','Hout is een sterk materiaal.§Het gaat over de gevolgen van de barst.','De viool is heel oud.','Hout kan zich dingen herinneren zoals mensen.'],
 ['afleiden','Waarom besluit Elias de viool niet te laten repareren?','De barst en de krassen horen bij de herinneringen die hij aan de viool heeft.','Hij heeft geen geld.§Dat was twintig jaar eerder het probleem.','Hij vertrouwt de vioolbouwer niet.','Hij speelt niet meer.'],
 ['afleiden','Welke vergelijking gebruikt de schrijver om de barst te beschrijven?','een litteken','een rivier','een herinnering§Kijk naar het woord "alsof".','een snaar'],
 ['hoofdzaak','Wat is het thema van het verhaal?','de waarde van herinneringen en het verleden','vioolles§Dat is het decor, niet het thema.','geldgebrek','vakmanschap'],
 ['verbanden','"Die laat je maken." Waar verwijst "die" naar?','de barst in de viool','de grootvader§Wat moet er gemaakt worden?','het f-gat','de moeder'],
 ['afleiden','Wat zegt de zin "die hij zo goed kende dat hij hem niet meer hoorde" over Elias?','Hij is zo gewend aan de klank dat die voor hem normaal is.','Hij is doof.§Het is figuurlijk bedoeld.','Hij vindt de klank lelijk.','Hij luistert niet goed.']]});

// ---------- Niveau 11 (3F) ----------
TEKST(11,{titel:'Algoritmes als poortwachters',tekst:['Wat we op sociale media te zien krijgen, wordt niet bepaald door toeval of door een redacteur, maar door algoritmes. Deze rekenregels selecteren uit een overvloed aan berichten wat ons het langst aan het scherm kluistert. Dat lijkt onschuldig, maar het heeft verstrekkende gevolgen voor hoe we de wereld zien.','Algoritmes zijn geoptimaliseerd voor betrokkenheid: likes, reacties en kijktijd. Uit onderzoek blijkt dat berichten die woede of angst oproepen, meer betrokkenheid genereren dan neutrale berichten. Een algoritme dat op betrokkenheid stuurt, zal dus – zonder dat iemand dat bewust wil – emotionele en polariserende inhoud bevoordelen.','Daarbij komt het verschijnsel van de filterbubbel. Omdat het algoritme ons vooral toont wat aansluit bij eerder gedrag, krijgen we steeds meer van hetzelfde te zien. Andere perspectieven raken buiten beeld. Sommige onderzoekers nuanceren dit overigens: gebruikers zoeken ook zelf actief naar bevestiging, en ook vóór sociale media lazen mensen vooral kranten die bij hun opvattingen pasten.','Toch is er een wezenlijk verschil met vroeger. Een krant was een herkenbare keuze, met een zichtbare redactie die verantwoording aflegde. Een algoritme is onzichtbaar, verandert voortdurend en is eigendom van bedrijven die hun werking als bedrijfsgeheim beschouwen. De Europese Unie probeert daar met nieuwe wetgeving iets aan te doen, door platforms te verplichten inzicht te geven in hoe hun aanbevelingssystemen werken.'],vragen:[
 ['hoofdzaak','Wat is de centrale stelling van de tekst?','Algoritmes bepalen ongemerkt ons wereldbeeld en zijn daarbij weinig transparant.','Sociale media zijn verslavend.§Dat is niet het centrale punt.','Kranten zijn beter dan sociale media.','De EU verbiedt algoritmes.'],
 ['afleiden','Waarom bevoordelen algoritmes volgens de tekst polariserende inhoud?','Zulke inhoud levert meer betrokkenheid op, en daarop is het algoritme ingesteld.','Bedrijven willen bewust polarisatie.§De tekst zegt juist: zonder dat iemand dat bewust wil.','Gebruikers vragen erom.','Redacteuren kiezen het.'],
 ['verbanden','Welke functie heeft de zin "Sommige onderzoekers nuanceren dit overigens"?','Hij introduceert een nuancering van het filterbubbelargument.','Hij geeft een extra argument voor de filterbubbel.§Nuanceren betekent: minder stellig maken.','Hij vat de tekst samen.','Hij geeft een oorzaak van woede.'],
 ['kritisch','Welk verschil met kranten benadrukt de schrijver in alinea 4?','Een algoritme is onzichtbaar en legt geen verantwoording af.','Kranten zijn goedkoper.§Prijs komt niet aan bod.','Kranten bevatten geen emotie.','Algoritmes zijn ouder.'],
 ['hoofdzaak','Welke opbouw heeft de tekst?','probleemstelling – oorzaken – nuancering – maatregel','verhaal – moraal','stelling – argumenten – conclusie zonder nuance§Er is wel nuance in alinea 3.','vraag – antwoord – vraag'],
 ['afleiden','Wat betekent "poortwachters" in de titel?','Algoritmes bepalen welke informatie bij ons binnenkomt.','Algoritmes beveiligen onze gegevens.§Het gaat om selectie van informatie.','Algoritmes bewaken onze huizen.','Algoritmes houden kinderen van sociale media af.'],
 ['kritisch','Welke houding heeft de schrijver tegenover algoritmes?','kritisch maar genuanceerd','volledig positief§Lees alinea 1 en 4.','onverschillig','vijandig en eenzijdig']]});
TEKST(11,{titel:'Recensie: De stille stad',tekst:['Met De stille stad levert debutant Noor El Idrissi een roman af die je niet snel vergeet, al is het niet altijd om de goede redenen.','Het verhaal speelt zich af in een Nederlandse stad waar op een ochtend alle geluid verdwenen is. Geen verkeer, geen vogels, geen stemmen. De twintigjarige Sami gaat op zoek naar de oorzaak en ontmoet onderweg mensen die op heel verschillende manieren met de stilte omgaan. Het uitgangspunt is sterk en de beschrijvingen van de geluidloze stad zijn soms adembenemend mooi: El Idrissi heeft een groot talent voor beelden.','Helaas blijven de personages vlak. Sami is vooral een doorgeefluik voor de gedachten van de schrijver, en de figuren die hij ontmoet lijken eerder ideeën dan mensen. Ook het slot stelt teleur: na driehonderd pagina\'s spanning wordt het raadsel in een paar zinnen opgelost, alsof de schrijver haast had.','Toch is De stille stad het lezen waard. Wie houdt van taal en sfeer, komt ruimschoots aan zijn trekken. Van El Idrissi gaan we ongetwijfeld meer horen. Laten we hopen dat ze haar personages de volgende keer net zoveel aandacht geeft als haar zinnen.'],vragen:[
 ['kritisch','Wat is het eindoordeel van de recensent?','Het boek heeft duidelijke zwakke punten, maar is het lezen waard.','Het boek is een meesterwerk zonder gebreken.§Lees alinea 3.','Het boek is niet de moeite waard.§Lees de eerste zin van alinea 4.','Het boek is alleen geschikt voor kinderen.'],
 ['kritisch','Welk kritiekpunt noemt de recensent?','De personages blijven vlak.','De beschrijvingen zijn saai.§Die vindt hij juist mooi.','Het uitgangspunt is zwak.','Het boek is te kort.'],
 ['afleiden','Wat bedoelt de recensent met "al is het niet altijd om de goede redenen" in de eerste zin?','Je onthoudt het boek ook door de zwakke punten.','Het boek gaat over slechte mensen.§Het gaat om het oordeel over het boek.','Het boek is moeilijk te vinden.','Het boek heeft een slecht begin.'],
 ['afleiden','Wat bedoelt de recensent met "alsof de schrijver haast had"?','Het slot is te snel en te summier afgehandeld.','De schrijver schreef het boek in korte tijd.§Het gaat om het effect van het slot.','Het boek is te kort.','De schrijver is slordig met taal.'],
 ['hoofdzaak','Welke functie heeft alinea 2?','Ze vat het verhaal samen en noemt sterke punten.','Ze noemt de zwakke punten.§Dat is alinea 3.','Ze geeft het eindoordeel.','Ze beschrijft het leven van de schrijver.'],
 ['kritisch','Welke zin is een mening en geen feit?','De beschrijvingen zijn soms adembenemend mooi.','Het verhaal speelt zich af in een Nederlandse stad.§Dat is controleerbaar.','Sami is twintig jaar.','Het boek telt ongeveer driehonderd pagina\'s.']]});
TEKST(11,{titel:'Het Nederlands van morgen',tekst:['"De jeugd kan geen Nederlands meer." Die klacht is zo oud als de taal zelf. Al in de achttiende eeuw mopperden taalgeleerden over het verval van het Nederlands. Toch spreken we nog steeds Nederlands, alleen anders dan toen.','Taalverandering is geen verval, stellen taalkundigen, maar een normaal proces. Woorden krijgen nieuwe betekenissen: "geil" betekende ooit vruchtbaar of welig groeiend. Grammatica verandert: het gebruik van "hun" als onderwerp ("hun hebben dat gedaan") is een duidelijk voorbeeld van een verandering die nu gaande is. Of die vorm ooit standaardtaal wordt, valt niet te voorspellen.','Dat betekent niet dat alles goed is. In formele situaties, zoals een sollicitatiebrief of een examen, wordt van taalgebruikers verwacht dat ze de standaardnorm volgen. Wie dat niet doet, loopt het risico minder serieus te worden genomen. De norm is dus geen natuurwet, maar wel een sociale afspraak met echte gevolgen.','Het verstandigst lijkt daarom een dubbele houding: nieuwsgierig zijn naar hoe taal verandert, en tegelijk de standaardtaal beheersen waar die verwacht wordt. Zo kun je kiezen, in plaats van dat anderen voor jou bepalen hoe je overkomt.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Taal verandert voortdurend, maar het is verstandig de standaardnorm te beheersen waar die verwacht wordt.','De jeugd kan geen Nederlands meer.§Die klacht wordt in de tekst juist gerelativeerd.','"Hun hebben" wordt binnenkort standaardtaal.','Taalgeleerden mopperen al eeuwen.'],
 ['kritisch','Waarom noemt de schrijver de taalgeleerden uit de achttiende eeuw?','om te laten zien dat klagen over taalverval van alle tijden is','om te bewijzen dat het Nederlands achteruitgaat§Het effect is juist relativerend.','om hun regels aan te bevelen','omdat zij "hun hebben" bedachten'],
 ['verbanden','Welke relatie heeft alinea 3 met alinea 2?','Alinea 3 nuanceert: verandering is normaal, maar de norm heeft gevolgen.','Alinea 3 geeft nog een voorbeeld van taalverandering.§Let op: "Dat betekent niet dat alles goed is".','Alinea 3 herhaalt alinea 2.','Alinea 3 geeft een oorzaak van alinea 2.'],
 ['afleiden','Wat bedoelt de schrijver met "De norm is geen natuurwet, maar wel een sociale afspraak"?','De norm is door mensen bedacht, maar je wordt er wel op beoordeeld.','De norm verandert nooit.§Juist niet: het is een afspraak.','Taalregels gelden alleen op school.','Niemand houdt zich aan de norm.'],
 ['afleiden','Waarom geeft de schrijver het voorbeeld van "geil"?','om te laten zien dat de betekenis van een woord kan verschuiven','om te laten zien dat jongeren grof praten§Het gaat om betekenisverandering.','omdat het een fout woord is','omdat het Engels is'],
 ['kritisch','Welke conclusie trekt de schrijver?','Wees nieuwsgierig naar taalverandering en beheers tegelijk de standaardtaal.','Verbied nieuwe vormen.','Laat de standaardtaal los.§Daar pleit hij niet voor.','Volg alleen de spreektaal.']]});

// ---------- Niveau 12 (4F) ----------
TEKST(12,{titel:'Het nut van nutteloos weten',tekst:['In 1939 publiceerde de Amerikaanse onderwijsvernieuwer Abraham Flexner een essay met de paradoxale titel "The Usefulness of Useless Knowledge". Zijn stelling: de meest ingrijpende ontdekkingen komen zelden voort uit onderzoek dat op toepassing is gericht, maar uit nieuwsgierigheid zonder direct doel. Flexner wees op Maxwell en Hertz, wier theoretische werk over elektromagnetische golven decennia later de radio mogelijk maakte, iets wat geen van beiden had voorzien.','Bijna een eeuw later is zijn betoog actueler dan ooit. Onderzoeksfinanciering wordt steeds vaker verdeeld op basis van verwachte maatschappelijke impact. Onderzoekers moeten vooraf aangeven welke toepassingen hun werk zal opleveren. Dat klinkt verantwoord – het gaat immers om publiek geld – maar het berust op een denkfout: wie alleen zoekt naar wat hij al verwacht, vindt zelden iets wat werkelijk nieuw is.','Critici werpen tegen dat de samenleving zich niet kan veroorloven onbeperkt geld te steken in onderzoek zonder zichtbaar rendement. Dat bezwaar is niet zonder grond. Maar het verwart verantwoording met voorspelbaarheid. Een overheid kan prima verantwoorden dat zij een deel van het budget reserveert voor vrij onderzoek, juist omdat de geschiedenis leert dat daar op termijn de grootste opbrengsten liggen. Het mRNA-onderzoek dat de basis legde voor de coronavaccins, werd jarenlang als weinig veelbelovend beschouwd en kreeg moeizaam financiering.','Het pleidooi voor nutteloos weten is daarom geen pleidooi tegen nut, maar tegen kortzichtigheid. Wie de oogst van morgen wil binnenhalen, moet vandaag ook zaaien op akkers waarvan niemand weet wat er zal opkomen.'],vragen:[
 ['hoofdzaak','Welke stelling verdedigt de schrijver?','Vrij, nieuwsgierigheidsgedreven onderzoek moet een vaste plaats houden in de onderzoeksfinanciering.','Al het onderzoek moet een directe toepassing hebben.§Dat is juist de positie die hij bekritiseert.','Overheden moeten niet bezuinigen op onderwijs.','Flexner had ongelijk.'],
 ['kritisch','Welke denkfout signaleert de schrijver in alinea 2?','Dat je vooraf kunt bepalen welke kennis nuttig zal blijken.','Dat publiek geld verantwoord moet worden.§Dat erkent hij als legitiem.','Dat onderzoekers te weinig verdienen.','Dat radio geen nut heeft.'],
 ['kritisch','Hoe gaat de schrijver om met het bezwaar van de critici?','Hij erkent dat het enige grond heeft, maar stelt dat het verantwoording verwart met voorspelbaarheid.','Hij negeert het.§Alinea 3 gaat er expliciet op in.','Hij neemt het volledig over.','Hij noemt het een drogreden zonder uitleg.'],
 ['kritisch','Welke functie heeft het voorbeeld van het mRNA-onderzoek?','Het ondersteunt de stelling dat onvoorspelbaar onderzoek grote opbrengsten kan hebben.','Het laat zien dat vaccins gevaarlijk zijn.§Het gaat over de financieringsgeschiedenis.','Het weerlegt Flexner.','Het is een tegenvoorbeeld van de critici.'],
 ['afleiden','Wat bedoelt de schrijver met de beeldspraak in de laatste zin?','Investeren in onderzoek met onbekende uitkomst is nodig om later resultaten te boeken.','Er moet meer geld naar de landbouw.§Het is figuurlijk.','Onderzoekers moeten buiten werken.','Je moet alleen zaaien waar je zeker van bent.'],
 ['verbanden','Wat geeft "immers" aan in "het gaat immers om publiek geld"?','een bekende reden die de redelijkheid van het beleid verklaart','een tegenstelling§Immers geeft een reden.','een conclusie','een voorbeeld'],
 ['kritisch','Welk type argumentatie gebruikt de schrijver vooral?','argumentatie met historische voorbeelden','argumentatie op gezag van een enkele deskundige§Flexner wordt genoemd, maar de kracht zit in de voorbeelden.','argumentatie op grond van persoonlijke ervaring','argumentatie op grond van emotie']]});
TEKST(12,{titel:'De terugkeer',tekst:['Na zeventien jaar zag het dorp er kleiner uit dan Hanna zich herinnerde. Het plein waar ze als kind eindeloze rondjes had gefietst, bleek in twintig passen over te steken. De bakker was een makelaar geworden; in de etalage hingen foto\'s van huizen die ze kende als de huizen van mensen.','Ze had zich voorgenomen niet sentimenteel te worden. Ze was teruggekomen om het huis van haar moeder te verkopen, niets meer. Toch bleef ze staan bij de lindeboom tegenover de kerk. In de schors stonden nog altijd twee letters, scheef en half overgroeid. Ze had ze er zelf in gekerfd, op een middag die ze zich niet meer kon herinneren en nooit was vergeten.','In het huis rook het naar boenwas en iets anders, iets wat ze niet kon benoemen en dat er altijd was geweest. Ze liep van kamer naar kamer en schreef op wat weg moest. Bij de kast in de gang aarzelde ze. Bovenop lag, keurig opgevouwen, de sjaal die ze haar moeder ooit had gegeven en waarvan ze dacht dat die nooit was gedragen. De stof was dun gesleten aan één kant.','Ze schreef niets op. Ze legde de sjaal in haar tas en ging op de onderste traptree zitten, zoals vroeger, toen ze wachtte tot iemand haar riep voor het eten.'],vragen:[
 ['afleiden','Waarom ziet het dorp er voor Hanna kleiner uit?','Ze herinnert het zich door de ogen van een kind.','Het dorp is echt kleiner geworden.§De afmetingen zijn niet veranderd.','Er zijn huizen gesloopt.','Ze is slechtziend geworden.'],
 ['afleiden','Wat suggereert de gesleten sjaal?','Haar moeder heeft de sjaal juist vaak gedragen.','De sjaal was van slechte kwaliteit.§Waarom zou één kant gesleten zijn?','Iemand anders heeft de sjaal gebruikt.','De sjaal is nooit uit de kast geweest.'],
 ['afleiden','Hoe moet je de tegenstelling "die ze zich niet meer kon herinneren en nooit was vergeten" begrijpen?','De details zijn vervaagd, maar de betekenis van het moment is gebleven.','Hanna liegt over haar jeugd.§Het is een paradox, geen leugen.','Hanna heeft geheugenverlies.','Het gaat om twee verschillende middagen.'],
 ['afleiden','Wat zegt "Ze schreef niets op" over de ontwikkeling van Hanna?','Haar voornemen om zakelijk te blijven, laat ze varen.','Ze is vergeten wat ze moest doen.§Lees haar voornemen in alinea 2.','Ze heeft besloten het huis niet te verkopen.','Ze heeft geen pen meer.'],
 ['hoofdzaak','Wat is het thema van het verhaal?','de confrontatie met het verleden en een onuitgesproken band met de moeder','de verkoop van een huis§Dat is de aanleiding, niet het thema.','de veranderende economie van dorpen','jeugdliefde'],
 ['kritisch','Welke functie heeft het detail dat de bakker een makelaar is geworden?','Het laat zien dat het dorp veranderd is en dat herinneringen te koop staan.','Het geeft informatie over de huizenmarkt.§Het detail heeft een symbolische lading.','Het verklaart waarom Hanna het huis verkoopt.','Het introduceert een nieuw personage.'],
 ['afleiden','Wat drukt het slotbeeld (op de traptree zitten "zoals vroeger") uit?','Hanna voelt zich even weer het kind dat ze was, wachtend op haar moeder.','Hanna is moe van het opruimen.§Lees de vergelijking met vroeger.','Hanna wil gaan eten.','Hanna verveelt zich.']]});
TEKST(12,{titel:'Essay: Moeten we dieren rechten geven?',tekst:['In 2017 kende een rechtbank in India de rivieren Ganges en Yamuna rechtspersoonlijkheid toe. Nieuw-Zeeland deed hetzelfde met de rivier de Whanganui. Het idee dat niet alleen mensen, maar ook dieren of zelfs ecosystemen rechten kunnen hebben, wint terrein. Toch roept het fundamentele vragen op.','Voorstanders redeneren dat het hebben van rechten niet afhangt van het vermogen om plichten na te komen. Baby\'s en mensen met een ernstige verstandelijke beperking hebben immers ook rechten, terwijl zij niet ter verantwoording kunnen worden geroepen. Als het criterium het vermogen tot lijden is, zoals de filosoof Peter Singer stelt, dan valt niet in te zien waarom een varken minder bescherming zou verdienen dan een mens.','Tegenstanders wijzen op praktische en principiële bezwaren. Wie bepaalt wat een dier wil? En als een vos het recht op leven heeft, wat betekent dat dan voor de kip die hij doodt? Het rechtssysteem is ontworpen voor wezens die kunnen deelnemen aan een samenleving van wederzijdse afspraken. Volgens hen kunnen dieren beter worden beschermd via strenge dierenwelzijnswetten dan via rechten.','Beide posities hebben een punt, maar ze praten deels langs elkaar heen. De vraag is niet zozeer of dieren dezelfde rechten moeten krijgen als mensen, maar of hun belangen een zelfstandige juridische status verdienen, die niet afhangt van wat mensen er op een bepaald moment van vinden. Dat is een bescheidener, maar daardoor ook verdedigbaarder positie.'],vragen:[
 ['hoofdzaak','Welke positie neemt de schrijver uiteindelijk in?','Dieren hoeven geen mensenrechten te krijgen, maar hun belangen verdienen een eigen juridische status.','Dieren moeten precies dezelfde rechten krijgen als mensen.§Dat noemt de schrijver juist te ver gaan.','Dierenwelzijnswetten zijn voldoende.','Rivieren verdienen meer rechten dan dieren.'],
 ['kritisch','Welke redeneervorm gebruiken voorstanders met het voorbeeld van baby\'s?','een vergelijking die laat zien dat rechten niet afhangen van plichten','een beroep op emoties zonder argument§Er zit een redenering achter.','een argument op grond van gevolgen','een persoonlijke aanval'],
 ['kritisch','Welke functie heeft de vraag over de vos en de kip?','Ze laat een praktisch probleem zien van rechten voor dieren.','Ze weerlegt de tegenstanders.§Het is juist een argument van tegenstanders.','Ze is een retorische grap zonder functie.','Ze introduceert het onderwerp.'],
 ['afleiden','Wat bedoelt de schrijver met "ze praten deels langs elkaar heen"?','Beide partijen gaan uit van een verschillende opvatting van wat "rechten" betekent.','Ze zijn het in feite volledig eens.§Ze verschillen wel, maar op een ander punt dan ze denken.','Ze luisteren niet naar de schrijver.','Ze spreken verschillende talen.'],
 ['kritisch','Waarom noemt de schrijver zijn positie "verdedigbaarder"?','Omdat ze minder vergaand is en daardoor minder bezwaren oproept.','Omdat ze door de meeste filosofen wordt gedeeld.§Dat beweert de tekst niet.','Omdat ze al in de wet staat.','Omdat ze emotioneler is.'],
 ['verbanden','Welke functie heeft de verwijzing naar India en Nieuw-Zeeland in alinea 1?','Ze laat zien dat het idee in de praktijk al wordt toegepast en maakt het onderwerp actueel.','Ze bewijst dat dieren rechten hebben.§Het gaat om rivieren, en het is een aanleiding.','Ze geeft een tegenargument.','Ze vat de conclusie samen.'],
 ['kritisch','Welk tekstdoel past het best bij dit essay?','beschouwen: verschillende posities afwegen en tot een eigen standpunt komen','informeren over rivieren§Dat is alleen de aanleiding.','instrueren hoe je dieren beschermt','amuseren']]});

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
function WOORDENLIJN(niv,soort,regels){
  const lijst=regels.map(x=>{ const [w,bet,zin,vak]=x.split('|').map(y=>(y||'').trim()); return {w,bet,zin,vak} });
  const gat=e=>esc(e.zin).replace('~',`<span class="gat">${esc(e.w[0])}…</span>`);
  const vakTekst=e=>e.vak&&WL_VAK[e.vak]?` <span class="zacht klein">(${WL_VAK[e.vak]})</span>`:'';
  return L({id:`W${niv}.woordenlijn-${soort}`,niv,dom:'W',sub:'schooltaal',woordenlijn:true,lijst,
    naam:soort==='schooltaal'?'Woordenschat die blijft: schooltaalwoorden':'Woordenschat die blijft: vaktaal uit de zaakvakken',
    uitleg:soort==='schooltaal'
      ?'Schooltaalwoorden kom je in elk vak tegen, in opdrachten en in teksten. Lees de zin en zoek het woord dat precies past. Elk woord komt later nog een paar keer terug, zodat je het blijft onthouden.'
      :'Vaktaal zijn de woorden van een vak, zoals aardrijkskunde, geschiedenis of natuur. Lees de zin en de betekenis goed. Elk woord komt later nog een paar keer terug, zodat je het blijft onthouden.',
    gen:r=>{ const e=wlKies(lijst,r); const modus=r.ja()?'zin':'bet'; const n=modus==='zin'?'w':'bet';
      const f=[...new Set(r.shuffle(lijst.filter(x=>x!==e)).map(x=>x[n]))].slice(0,3); return {e,modus,f} },
    vraag:v=>v.modus==='zin'?`Welk woord past op de open plek?${vakTekst(v.e)}<br><i>${gat(v.e)}</i>`:`Wat betekent <b>${esc(v.e.w)}</b>?${vakTekst(v.e)}<br><i>${esc(v.e.zin.replace('~',v.e.w))}</i>`,
    opties:v=>v.modus==='zin'
      ?[[esc(v.e.w),true]].concat(v.f.map(w=>[esc(w),false,`"${esc(w)}" past hier niet. Het woord dat past, betekent: ${esc(v.e.bet)}.`,'woord']))
      :[[esc(v.e.bet),true]].concat(v.f.map(b=>[esc(b),false,`Dat is de betekenis van een ander woord. "${esc(v.e.w)}" betekent: ${esc(v.e.bet)}.`,'woord'])),
    antw:v=>v.e.w,
    alt:v=>zonderAccent(v.e.w)!==v.e.w?[zonderAccent(v.e.w)]:[],
    fouten:v=>lijst.filter(x=>x!==v.e).map(x=>[x.w,`"${x.w}" betekent: ${x.bet}. Hier past een woord dat betekent: ${v.e.bet}.`,'woord']),
    koppel:(v,r)=>({vraag:'Koppel elk woord aan de betekenis.',paren:[v.e].concat(r.shuffle(lijst.filter(x=>x!==v.e)).slice(0,3)).map(x=>[esc(x.w),esc(x.bet)])}),
    goedUitleg:v=>`<b>${esc(v.e.w)}</b>: ${esc(v.e.bet)}. ${wlWanneer(v.e.w)}`});
}
// open vraag: altijd de zin met de open plek (bij 'wat betekent' kun je niet typen)
const _maakItemWl=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemWl(id,opt); const ld=LD[id];
  if(ld&&ld.woordenlijn&&it.vorm==='open'&&it.v.modus!=='zin'){ it.v=Object.assign({},it.v,{modus:'zin'}); it.vraag=ld.vraag(it.v) }
  return it };
// na elk antwoord: de planning van dit woord bijwerken (niet bij koppelen: daar zitten vier woorden in)
const _verwerkWl=verwerk;
verwerk=function(it,res){ const r=_verwerkWl(it,res); try{ const ld=LD[it.ld]; if(ld&&ld.woordenlijn&&it.vorm!=='koppel'&&it.v&&it.v.e) wlBij(it.v.e.w,!!res.goed) }catch(e){} return r };

// ---------- niveau 3 (groep 5) ----------
WOORDENLIJN(3,'schooltaal',[
 'oorzaak|waardoor iets gebeurt|De ~ van de overstroming was de harde regen.',
 'gevolg|wat er gebeurt doordat iets anders gebeurde|Het ~ van de storm was dat er bomen omvielen.',
 'overeenkomst|iets wat twee dingen allebei hebben|Een ~ tussen een kat en een leeuw is dat ze allebei snorharen hebben.',
 'verschil|waarin twee dingen niet hetzelfde zijn|Het ~ tussen een fiets en een step is dat een fiets trappers heeft.',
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
 'seizoen|een van de vier delen van het jaar|Welk ~ vind jij het mooist: de lente, de zomer, de herfst of de winter?|natuur',
 'wortel|het deel van een plant dat onder de grond water opneemt|Een plant neemt water op met zijn ~.|natuur',
 'omtrek|de lengte van de rand rondom een figuur|Je meet de ~ van het plein door er helemaal omheen te lopen.|rekenen'
]);
// ---------- niveau 4 (groep 6) ----------
WOORDENLIJN(4,'schooltaal',[
 'toelichten|iets extra uitleggen, zodat het duidelijker wordt|Kun je je antwoord ~ met een voorbeeld?',
 'bewering|iets wat iemand zegt of schrijft en wat waar of niet waar kan zijn|De ~ "alle vogels kunnen vliegen" klopt niet.',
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
 'tijdlijn|een lijn waarop je gebeurtenissen in de goede volgorde zet|Op de ~ zie je dat de Romeinen hier eerder waren dan de ridders.|geschiedenis',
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
 'kolonie|een gebied dat door een ander land wordt bestuurd|Suriname was tot 1975 een ~ van Nederland.|geschiedenis',
 'opstand|verzet van een groep mensen tegen de machthebber|Willem van Oranje leidde de ~ tegen de Spaanse koning.|geschiedenis',
 'republiek|een land zonder koning, met een bestuur dat niet erft|Na de opstand tegen Spanje werd Nederland een ~.|geschiedenis',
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
 'relevant|belangrijk voor het onderwerp|Haal alleen ~ informatie uit de bron.',
 'gebeurtenis|iets wat op een bepaald moment plaatsvindt|De opening van de nieuwe brug was een grote ~ in het dorp.',
 'hoofdzaak|het belangrijkste|Zet bij het samenvatten de ~ voorop en laat details weg.',
 'definitie|een precieze uitleg van wat een woord betekent|In de woordenlijst staat de ~ van elk moeilijk woord.',
 'criterium|een eis waaraan iets moet voldoen|Het belangrijkste ~ voor een goed verslag is dat alles klopt.'
]);
WOORDENLIJN(6,'vaktaal',[
 'continent|een heel groot stuk land, zoals Europa of Afrika|Afrika is na Azië het grootste ~.|aardrijkskunde',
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
 'percentage|een deel van honderd|Een ~ van 50 betekent de helft.|rekenen'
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
 'reformatie|de beweging in de zestiende eeuw die de katholieke kerk wilde hervormen|Maarten Luther speelde een grote rol in de ~.|geschiedenis',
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
 'premisse|een uitgangspunt waarop een redenering is gebouwd|De ~ van zijn betoog is dat iedereen recht heeft op onderwijs.',
 'weerleggen|aantonen dat een bewering of argument niet klopt|In het debat probeerde zij het argument van haar tegenstander te ~.',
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
 'Holocaust|de moord op zes miljoen Joden door nazi-Duitsland|Het Nationaal Holocaustmuseum in Amsterdam vertelt over de ~.|geschiedenis',
 'mitose|de celdeling waarbij twee cellen met dezelfde chromosomen ontstaan|Bij ~ ontstaan uit één cel twee gelijke cellen.|biologie',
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
 'begrotingstekort|het tekort als de overheid meer uitgeeft dan ze ontvangt|Door de crisis liep het ~ op.|economie',
 'protectionisme|het beschermen van de eigen economie, bijvoorbeeld met invoerheffingen|Door ~ worden buitenlandse producten duurder.|economie',
 'coalitie|een samenwerking van partijen die samen de regering vormen|Na de verkiezingen vormden drie partijen een ~.|maatschappij',
 'referendum|een volksstemming over één onderwerp|In 2005 stemden de Nederlanders in een ~ tegen de Europese grondwet.|geschiedenis',
 'nationalisme|het sterk benadrukken van de eigen natie|In de negentiende eeuw groeide het ~ in Europa.|geschiedenis',
 'verzuiling|de indeling van de samenleving in groepen met eigen scholen, kranten en partijen|Door de ~ las een katholiek gezin een katholieke krant.|geschiedenis',
 'genotype|de erfelijke aanleg van een organisme|Het ~ bepaalt samen met het milieu het fenotype.|biologie',
 'isotoop|een atoom van hetzelfde element met een ander aantal neutronen|Koolstof-14 is een ~ waarmee je de ouderdom van fossielen bepaalt.|scheikunde',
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

// ===== Lezen: extra teksten (uitbreiding), vooral voor de hogere niveaus =====
// Zelfde opzet als l1-lezen.js. Extra aandacht voor leesprocessen die op een niveau nog weinig vragen hadden.

// ---------- Niveau 4 ----------
TEKST(4,{titel:'De bibliotheekbus',tekst:['In sommige dorpen is geen bibliotheek. Daar komt één keer per week de bibliotheekbus. In de bus staan wel drieduizend boeken, strips en tijdschriften.','De bus stopt op dinsdagmiddag van twee tot vier uur bij de school. Kinderen mogen dan vijf boeken lenen. Na drie weken moeten de boeken terug. Ben je te laat, dan betaal je tien cent per boek per week.','De chauffeur heet Joke. Ze rijdt al twintig jaar met de bus. "Het mooiste vind ik als een kind zegt dat het een boek helemaal uit heeft", zegt ze.'],vragen:[
 ['letterlijk','Op welke dag komt de bibliotheekbus bij de school?','dinsdag','donderdag§Zoek de dag terug in alinea 2.','maandag','woensdag'],
 ['letterlijk','Hoeveel boeken mag een kind lenen?','vijf','drie§Drie is het aantal weken.','tien','twintig'],
 ['letterlijk','Wat kost het als je een boek één week te laat terugbrengt?','tien cent','tien euro§Lees nog eens goed.','niets','een euro'],
 ['afleiden','Waarom rijdt de bibliotheekbus naar sommige dorpen?','Er is daar geen bibliotheek.','Daar wonen veel kinderen.§Lees de eerste zin.','Joke woont daar.','De bus is daar goedkoper.'],
 ['afleiden','Wat vindt Joke van haar werk?','Ze vindt het leuk.','Ze vindt het saai.§Ze noemt iets wat ze mooi vindt.','Ze wil stoppen.','Ze vindt het te druk.'],
 ['hoofdzaak','Waar gaat de tekst over?','een bus vol boeken die naar dorpen rijdt','hoe je een boek schrijft','Joke en haar familie§Joke wordt genoemd, maar de tekst gaat over de bus.','boetes in de bibliotheek']]});

// ---------- Niveau 6 ----------
TEKST(6,{titel:'Zo werkt een sluis',tekst:['Nederland heeft veel kanalen en rivieren met verschillende waterhoogtes. Om schepen toch van het ene water naar het andere te laten varen, zijn er sluizen. Een sluis is een soort lift voor schepen.','Een sluis heeft aan beide kanten deuren. Wil een schip omhoog, dan vaart het de sluis in en gaan de deuren achter het schip dicht. Daarna laat de sluiswachter water binnenstromen. Het schip stijgt langzaam mee. Als het water even hoog staat als aan de andere kant, gaan de voorste deuren open en vaart het schip verder.','Wil een schip omlaag, dan gebeurt het omgekeerde: het water loopt weg en het schip zakt. Een schutting, zoals dat heet, duurt meestal tien tot twintig minuten.','De grootste zeesluis ter wereld ligt bij IJmuiden. Hij is 500 meter lang en zo breed dat de grootste vrachtschepen erin passen.'],vragen:[
 ['letterlijk','Wat doet de sluiswachter als een schip omhoog moet?','Hij laat water binnenstromen.','Hij laat water weglopen.§Dat gebeurt als een schip omlaag moet.','Hij trekt het schip omhoog.','Hij opent de voorste deuren meteen.'],
 ['letterlijk','Hoe lang duurt een schutting meestal?','tien tot twintig minuten','een uur§Zoek het getal in alinea 3.','twee minuten','een halve dag'],
 ['letterlijk','Waar ligt de grootste zeesluis ter wereld?','bij IJmuiden','bij Rotterdam','in Amsterdam§Lees de laatste alinea.','bij Panama'],
 ['verbanden','Waarom vergelijkt de schrijver een sluis met een lift?','Een sluis brengt schepen omhoog of omlaag, net als een lift mensen.','Een sluis heeft knoppen.§Waar gaat het in de vergelijking om?','Een sluis is in een gebouw.','Een sluis is snel.'],
 ['verbanden','Wat is "een schutting" in deze tekst?','het omhoog of omlaag brengen van een schip in een sluis','een houten hek in de tuin§Hier heeft het woord een andere betekenis: kijk naar "zoals dat heet".','de deur van een sluis','de sluiswachter'],
 ['kritisch','Wat voor tekst is dit?','een uitleggende tekst','een verhaal§Er is geen hoofdpersoon of verhaallijn.','een betoog','een gedicht'],
 ['hoofdzaak','Welke alinea vertelt hoe een schip omhoog gaat?','alinea 2','alinea 1','alinea 3§Alinea 3 gaat over omlaag.','alinea 4']]});

// ---------- Niveau 7 ----------
TEKST(7,{titel:'Wie bedacht het internet?',tekst:['Op de vraag wie het internet heeft uitgevonden, bestaat geen kort antwoord. Het internet is niet het werk van één uitvinder, maar het resultaat van tientallen jaren samenwerking.','Eind jaren zestig liet het Amerikaanse ministerie van Defensie een netwerk bouwen dat computers op verschillende universiteiten met elkaar verbond: ARPANET. Het idee was dat het netwerk ook zou blijven werken als een deel ervan uitviel. Berichten werden daarom in kleine pakketjes opgeknipt die elk hun eigen weg zochten.','In de jaren zeventig ontwikkelden Vint Cerf en Bob Kahn een gemeenschappelijke "taal" waarmee verschillende netwerken met elkaar konden praten: TCP/IP. Die taal wordt nog steeds gebruikt.','Het internet zoals de meeste mensen het kennen, met websites en links, kwam pas in 1991. Toen maakte de Britse onderzoeker Tim Berners-Lee het World Wide Web openbaar. Hij vroeg er geen patent op aan, zodat iedereen het gratis kon gebruiken. Zonder die keuze had het internet er nu waarschijnlijk heel anders uitgezien.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Het internet is in fases ontstaan door het werk van veel mensen.','Tim Berners-Lee heeft het internet uitgevonden.§Hij maakte het web, maar de tekst zegt dat er niet één uitvinder is.','ARPANET was een geheim project.','TCP/IP is een computertaal.'],
 ['letterlijk','Waarom werden berichten in ARPANET in pakketjes opgeknipt?','Zodat het netwerk bleef werken als een deel uitviel.','Zodat berichten geheim bleven.§Lees alinea 2 nog eens.','Omdat computers toen klein waren.','Omdat het goedkoper was.'],
 ['letterlijk','Wanneer werd het World Wide Web openbaar?','in 1991','eind jaren zestig§Toen begon ARPANET.','in de jaren zeventig','in 2001'],
 ['verbanden','Wat is de functie van alinea 1?','Ze stelt de vraag en geeft alvast het antwoord in het kort.','Ze geeft een voorbeeld.','Ze vat de tekst samen aan het eind.§Alinea 1 staat aan het begin.','Ze geeft een tegenargument.'],
 ['afleiden','Wat bedoelt de schrijver met "Zonder die keuze had het internet er nu waarschijnlijk heel anders uitgezien"?','Als het web niet gratis was geweest, was het minder groot en open geworden.','Berners-Lee had beter een patent kunnen nemen.§De schrijver is juist positief over zijn keuze.','Het internet was dan sneller geweest.','Er waren dan geen computers.'],
 ['kritisch','Welke uitspraak is een mening en geen feit?','Zonder die keuze had het internet er waarschijnlijk heel anders uitgezien.','In 1991 werd het World Wide Web openbaar.§Dat kun je nazoeken.','Vint Cerf en Bob Kahn ontwikkelden TCP/IP.','ARPANET verbond universiteiten.'],
 ['verbanden','"Die taal wordt nog steeds gebruikt." Welke taal wordt bedoeld?','TCP/IP','Engels§Taal staat hier tussen aanhalingstekens: het is een computerprotocol.','ARPANET','het World Wide Web']]});

// ---------- Niveau 8 ----------
TEKST(8,{titel:'Vrijwilligerswerk verplicht?',tekst:['Op steeds meer middelbare scholen moeten leerlingen een maatschappelijke stage lopen: een aantal uren vrijwilligerswerk, bijvoorbeeld in een verzorgingshuis, bij een sportclub of bij de voedselbank. Tussen 2011 en 2015 was zo\'n stage verplicht voor alle scholen; daarna werd het een eigen keuze van de school.','Voorstanders vinden dat jongeren zo leren wat het betekent om bij een samenleving te horen. Ze komen in aanraking met mensen die ze anders niet zouden ontmoeten. Uit een evaluatie bleek dat een deel van de leerlingen na de stage vrijwilligerswerk bleef doen.','Critici noemen verplicht vrijwilligerswerk een tegenstrijdigheid: vrijwillig is per definitie niet verplicht. Bovendien kost het organisaties tijd om leerlingen te begeleiden, terwijl die vaak maar kort blijven.','Misschien ligt de oplossing in het midden. Een stage die goed wordt voorbereid en waarbij leerlingen zelf mogen kiezen waar ze heen gaan, heeft volgens onderzoekers het meeste effect.'],vragen:[
 ['letterlijk','In welke periode was de maatschappelijke stage verplicht voor alle scholen?','van 2011 tot 2015','vanaf 2015§Daarna was het juist een eigen keuze.','sinds 2020','altijd al'],
 ['letterlijk','Wat bleek uit de evaluatie?','Een deel van de leerlingen bleef vrijwilligerswerk doen.','Alle leerlingen vonden de stage leuk.§Dat staat er niet.','Organisaties wilden geen leerlingen meer.','De stage werkte niet.'],
 ['kritisch','Wat bedoelen critici met "een tegenstrijdigheid"?','Iets kan niet tegelijk vrijwillig en verplicht zijn.','Leerlingen spreken elkaar tegen.§Het gaat om het woord vrijwillig.','Scholen zijn het oneens met de regering.','Vrijwilligerswerk is te duur.'],
 ['verbanden','Wat geeft "Bovendien" aan in alinea 3?','dat er een tweede bezwaar volgt','een tegenstelling§Bovendien voegt iets toe.','een conclusie','een voorbeeld'],
 ['verbanden','Welke functie heeft alinea 4?','Ze geeft een afgewogen oplossing tussen de standpunten.','Ze geeft een nieuw argument van voorstanders.§Ze zoekt juist het midden.','Ze herhaalt alinea 1.','Ze beschrijft een evaluatie.'],
 ['hoofdzaak','Welke titel past ook bij de tekst?','Maatschappelijke stage: voor en tegen','Werken bij de voedselbank§Dat is maar een voorbeeld.','De wet van 2011','Hoe je een sportclub begint'],
 ['afleiden','Wat zou volgens de onderzoekers een stage beter maken?','dat leerlingen zelf hun stageplek kiezen','dat de stage langer duurt§Daar zeggen de onderzoekers niets over.','dat de stage weer verplicht wordt','dat leerlingen worden betaald']]});

// ---------- Niveau 9 ----------
TEKST(9,{titel:'De zesde massa-extinctie?',tekst:['In de geschiedenis van de aarde zijn vijf keer zo veel soorten in korte tijd uitgestorven dat wetenschappers spreken van een massa-extinctie. De bekendste is die van 66 miljoen jaar geleden, toen een meteorietinslag een einde maakte aan de dinosauriërs.','Volgens veel biologen zitten we nu midden in de zesde. Soorten sterven momenteel tientallen tot honderden keren sneller uit dan het natuurlijke achtergrondniveau. Deze keer is de oorzaak geen meteoriet, maar de mens: door het kappen van bossen, overbevissing, vervuiling en klimaatverandering verdwijnen leefgebieden in hoog tempo.','Niet alle wetenschappers gebruiken de term even graag. Bij eerdere massa-extincties verdween minstens driekwart van alle soorten; zover is het nog lang niet. Sommigen vinden het woord daarom overdreven en vrezen dat het mensen eerder machteloos maakt dan in actie brengt.','Over één ding zijn ze het wel eens: het verlies aan biodiversiteit is ernstig en grotendeels te voorkomen. Natuurgebieden beschermen, duurzamer vissen en minder vlees eten helpen aantoonbaar. Anders dan de dinosauriërs kunnen wij de inslag nog zien aankomen.'],vragen:[
 ['letterlijk','Wat was de oorzaak van de massa-extinctie van 66 miljoen jaar geleden?','een meteorietinslag','klimaatverandering door de mens§Dat is de oorzaak van nu.','een ijstijd','vulkaanuitbarstingen'],
 ['letterlijk','Hoeveel soorten verdwenen er minstens bij eerdere massa-extincties?','driekwart','de helft§Zoek terug in alinea 3.','een kwart','alle soorten'],
 ['verbanden','Welke functie heeft alinea 3?','Ze nuanceert het gebruik van de term "zesde massa-extinctie".','Ze geeft extra bewijs voor de zesde massa-extinctie.§Er staat juist kritiek op de term.','Ze beschrijft de dinosauriërs.','Ze geeft oplossingen.'],
 ['afleiden','Wat bedoelt de schrijver met "wij kunnen de inslag nog zien aankomen"?','Wij weten wat er gebeurt en kunnen nog ingrijpen.','Er komt een nieuwe meteoriet op de aarde af.§Het is beeldspraak.','Wij hebben betere telescopen.','Wij zullen ook uitsterven.'],
 ['kritisch','Waarom vinden sommige wetenschappers de term overdreven?','Het verlies is nog lang niet zo groot als bij eerdere massa-extincties.','Ze geloven niet dat soorten uitsterven.§Ze erkennen het probleem wel.','De term is te moeilijk.','De mens heeft er niets mee te maken.'],
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Soorten sterven door menselijk handelen veel sneller uit, maar dat is grotendeels te voorkomen.','Dinosauriërs stierven uit door een meteoriet.§Dat is de inleiding.','Wetenschappers zijn het nooit eens.','Minder vlees eten is gezond.'],
 ['kritisch','Welk tekstdoel past het best?','informeren en de lezer laten nadenken over handelen','amuseren','instrueren hoe je een natuurgebied beheert','een persoonlijk verhaal vertellen']]});
TEKST(9,{titel:'Het examen',tekst:['De klok in de gymzaal tikte luider dan Ilias zich herinnerde. Tweehonderd tafeltjes in rijen, en op elk tafeltje een envelop. Hij had zich maandenlang voorbereid, maar nu hij zat, leek alles wat hij wist in een la te zijn geschoven waarvan hij de sleutel kwijt was.','Hij keek naar het raam. Buiten fietste een man voorbij met een kind achterop dat een ballon vasthield. Ilias dacht aan zijn opa, die hem had leren fietsen op het pleintje achter de flat. "Niet naar je voeten kijken", had opa gezegd, "kijk waar je heen wilt."','Hij haalde adem, scheurde de envelop open en las de eerste vraag. Niet naar je voeten kijken. Langzaam, als een deur die klemt maar toch opengaat, kwam het antwoord terug.'],vragen:[
 ['afleiden','Wat bedoelt de schrijver met "in een la geschoven waarvan hij de sleutel kwijt was"?','Ilias weet het wel, maar kan door de spanning niet bij zijn kennis komen.','Ilias heeft zijn spullen thuis laten liggen.§Het is beeldspraak.','Ilias heeft niets geleerd.','Ilias is een sleutel kwijt.'],
 ['letterlijk','Waar vindt het examen plaats?','in de gymzaal','in een klaslokaal','in de aula§Lees de eerste zin.','buiten'],
 ['afleiden','Waarom denkt Ilias aan de woorden van zijn opa?','Ze helpen hem om zich op het doel te richten in plaats van op zijn angst.','Hij mist zijn opa en wil naar huis.§Kijk wat er daarna gebeurt.','Hij wil na het examen gaan fietsen.','Zijn opa zit ook in de zaal.'],
 ['verbanden','"Niet naar je voeten kijken." Waarom wordt deze zin in alinea 3 herhaald?','Ilias gebruikt het advies van opa nu voor het examen.','De schrijver heeft zich vergist.§Herhaling heeft hier een functie.','Ilias kijkt naar zijn schoenen.','Opa zit naast hem.'],
 ['hoofdzaak','Wat is het thema van het fragment?','spanning overwinnen met hulp van een herinnering','fietsen leren§Dat is een herinnering, niet het thema.','een ballon','klokken'],
 ['afleiden','Hoe eindigt het fragment?','hoopvol: het antwoord komt terug','dramatisch: Ilias zakt§Lees de laatste zin.','onduidelijk: Ilias loopt weg','grappig: de klok valt']]});

// ---------- Niveau 10 ----------
TEKST(10,{titel:'Opinie: Laat de auto uit de binnenstad',tekst:['Wie op een zaterdagmiddag door de binnenstad van een gemiddelde Nederlandse stad loopt, ziet het: smalle straten vol geparkeerde auto\'s, fietsers die zich tussen bestelbusjes door wurmen en voetgangers die op de stoeprand balanceren. Het wordt tijd om de binnenstad terug te geven aan mensen. Gemeenten moeten de auto er grotendeels uit weren.','Het eerste argument is veiligheid. In straten zonder doorgaand autoverkeer vallen aantoonbaar minder verkeersslachtoffers, vooral onder kinderen en ouderen. Daarnaast verbetert de luchtkwaliteit: verkeer is in steden een van de grootste bronnen van fijnstof.','Ondernemers vrezen dat klanten wegblijven als ze niet meer voor de deur kunnen parkeren. Die angst blijkt meestal ongegrond. In Gent, Pontevedra en Utrecht nam het aantal bezoekers na het autoluw maken juist toe; mensen blijven langer en besteden meer in een straat waar het prettig verblijven is.','Natuurlijk moeten er uitzonderingen blijven voor bewoners, hulpdiensten en mensen die slecht ter been zijn, en moeten bevoorrading en openbaar vervoer goed geregeld zijn. Maar wie dat als reden gebruikt om niets te doen, kiest voor het gemak van een minderheid boven de gezondheid en veiligheid van iedereen.'],vragen:[
 ['kritisch','Wat is het standpunt van de schrijver?','Gemeenten moeten de auto grotendeels uit de binnenstad weren.','Ondernemers moeten meer parkeerplekken krijgen.§Dat vinden de ondernemers, niet de schrijver.','Fietsers moeten beter opletten.','Openbaar vervoer moet goedkoper.'],
 ['verbanden','Welk signaalwoord leidt in alinea 2 het tweede argument in?','Daarnaast','Het eerste','Natuurlijk§Dat staat in alinea 4.','Maar'],
 ['kritisch','Hoe weerlegt de schrijver het bezwaar van ondernemers?','Met voorbeelden van steden waar het aantal bezoekers toenam.','Door te zeggen dat ondernemers egoïstisch zijn.§Hij gebruikt voorbeelden, geen persoonlijke aanval.','Door het bezwaar te negeren.','Met cijfers over fijnstof.'],
 ['verbanden','Welke functie heeft het woord "Natuurlijk" aan het begin van alinea 4?','Het kondigt een toegeving aan.','Het kondigt een conclusie aan.§Er volgt eerst iets wat de schrijver toegeeft.','Het geeft een voorbeeld.','Het geeft een oorzaak.'],
 ['kritisch','Welke redeneerfout zou een tegenstander de schrijver in de laatste zin kunnen verwijten?','Hij stelt tegenstanders voor alsof ze alleen niets willen doen (stroman).','Hij gebruikt te veel cijfers.§Er staan nauwelijks cijfers in.','Hij noemt geen enkele stad.','Hij spreekt zichzelf tegen over veiligheid.'],
 ['afleiden','Waarom begint de schrijver met een beschrijving van een zaterdagmiddag?','Om de lezer het probleem te laten zien en voelen.','Om te laten zien dat hij graag winkelt.§Het is een inleiding met een functie.','Omdat het op zaterdag het drukst is met fietsers.','Om een tegenargument te geven.'],
 ['verbanden','Wat bedoelt de schrijver met "het gemak van een minderheid"?','het gemak van de mensen die per se met de auto de binnenstad in willen','het gemak van mensen die slecht ter been zijn§Voor hen wil hij juist uitzonderingen.','het gemak van fietsers','het gemak van de gemeente']]});
TEKST(10,{titel:'De placebo die werkt',tekst:['Een placebo is een behandeling zonder werkzame stof, bijvoorbeeld een suikerpil. Dat zo\'n pil klachten kan verminderen, is al lang bekend: wie verwacht dat een middel helpt, voelt zich vaak ook echt beter. Dit placebo-effect is zo sterk dat nieuwe medicijnen altijd worden vergeleken met een placebo. Pas als een middel beter werkt dan de nep-pil, telt het.','Lange tijd werd aangenomen dat een placebo alleen werkt als de patiënt denkt dat hij een echt medicijn krijgt. Onderzoek van de laatste jaren zet dat op losse schroeven. In zogenoemde open-labelstudies kregen patiënten met darmklachten pillen waarvan ze wisten dat het placebo\'s waren. Toch meldde een groot deel van hen minder klachten dan een groep die niets kreeg.','Hoe dat kan, is nog niet helemaal duidelijk. Onderzoekers denken dat het ritueel van de behandeling, de aandacht van een arts en het idee dat er iets gebeurt, het lichaam aanzetten tot herstel. Ook het brein speelt een rol: bij pijn kan een placebo de aanmaak van lichaamseigen pijnstillers stimuleren.','Toch zijn er grenzen. Een placebo laat geen tumor krimpen en geneest geen infectie. Het effect is vooral te zien bij klachten die sterk worden beïnvloed door hoe we ze beleven, zoals pijn, misselijkheid en vermoeidheid.'],vragen:[
 ['letterlijk','Wat wisten de patiënten in de open-labelstudies?','dat ze een placebo kregen','dat ze een echt medicijn kregen§Juist niet: lees alinea 2.','dat ze niets kregen','dat ze geopereerd werden'],
 ['verbanden','Wat betekent "zet dat op losse schroeven" in alinea 2?','maakt die aanname onzeker','bevestigt die aanname§Het tegendeel: het onderzoek ondermijnt de aanname.','repareert het onderzoek','maakt het medicijn sterker'],
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Placebo\'s kunnen werken, zelfs als patiënten het weten, maar alleen bij bepaalde klachten.','Placebo\'s genezen alle ziektes.§Alinea 4 noemt duidelijke grenzen.','Nieuwe medicijnen zijn niet nodig.','Artsen geven te veel aandacht.'],
 ['afleiden','Waarom worden nieuwe medicijnen vergeleken met een placebo?','Om te weten of het middel meer doet dan alleen de verwachting van de patiënt.','Omdat placebo\'s goedkoper zijn.§Het gaat om de werking.','Omdat patiënten dat willen.','Om het medicijn sneller te verkopen.'],
 ['verbanden','Welke functie heeft alinea 4?','Ze beperkt de reikwijdte van het placebo-effect.','Ze geeft nog een voorbeeld van succes.§Er staan juist grenzen in.','Ze legt uit wat een placebo is.','Ze vat de onderzoeksmethode samen.'],
 ['kritisch','Welke conclusie kun je op basis van de tekst NIET trekken?','Een placebo kan een infectie genezen.','Aandacht van een arts kan bijdragen aan herstel.§Dat staat in alinea 3.','Pijn kan afnemen door een placebo.','Het mechanisme is nog niet helemaal bekend.']]});

// ---------- Niveau 11 ----------
TEKST(11,{titel:'Het nut van verveling',tekst:['Verveling heeft een slechte naam. We associëren haar met lange autoritten, saaie vergaderingen en regenachtige zondagen. In een tijd waarin een smartphone binnen een seconde afleiding biedt, hoeven we ons eigenlijk nooit meer te vervelen. Dat lijkt winst, maar psychologen zijn daar steeds minder zeker van.','Verveling fungeert namelijk als signaal: ze vertelt ons dat wat we doen ons niet voldoende uitdaagt of betekenis geeft. Wie dat signaal steeds onderdrukt met korte prikkels, komt niet toe aan de vraag wat hij eigenlijk wil. In experimenten bleken proefpersonen die zich eerst hadden verveeld met een saaie taak, daarna creatiever in het bedenken van toepassingen voor alledaagse voorwerpen.','Dat betekent niet dat verveling altijd goed is. Chronische verveling, bijvoorbeeld bij mensen in een uitzichtloze baan of in langdurige isolatie, hangt samen met somberheid en riskant gedrag. Het verschil zit in wat iemand met de verveling doet: wie haar gebruikt als aanleiding om iets nieuws te zoeken, heeft er baat bij; wie erin blijft zitten, niet.','Misschien moeten we verveling dus niet zo snel wegdrukken. Een kwartier zonder scherm in de trein is geen verspilde tijd, maar een kans om de gedachten te laten dwalen. Daar ontstaan, zo blijkt, vaak de beste ideeën.'],vragen:[
 ['hoofdzaak','Welke zin geeft de hoofdgedachte het best weer?','Verveling kan nuttig zijn als signaal en bron van creativiteit, mits je er iets mee doet.','Verveling is altijd schadelijk.§Alinea 2 en 4 zeggen iets anders.','Smartphones zijn slecht.','Treinreizen zijn saai.'],
 ['verbanden','Welke functie heeft het woord "namelijk" in alinea 2?','Het leidt een uitleg of reden in.','Het leidt een tegenstelling in.§Namelijk geeft een toelichting.','Het leidt een conclusie in.','Het leidt een voorbeeld uit een andere tekst in.'],
 ['letterlijk','Waarin waren proefpersonen creatiever na verveling?','in het bedenken van toepassingen voor alledaagse voorwerpen','in tekenen§Lees de laatste zin van alinea 2.','in rekenen','in het schrijven van gedichten'],
 ['verbanden','Wat is de relatie tussen alinea 3 en alinea 2?','Alinea 3 nuanceert de positieve kijk uit alinea 2.','Alinea 3 geeft nog een voordeel.§Het noemt juist nadelen van chronische verveling.','Alinea 3 is een voorbeeld bij alinea 2.','Alinea 3 herhaalt alinea 1.'],
 ['kritisch','Welke waarde heeft het experiment in alinea 2 voor het betoog?','Het ondersteunt de bewering dat verveling creativiteit kan bevorderen.','Het bewijst dat verveling altijd goed is.§Eén experiment bewijst niet alles; alinea 3 nuanceert.','Het weerlegt de hoofdgedachte.','Het is niet relevant.'],
 ['afleiden','Wat bedoelt de schrijver met "de gedachten laten dwalen"?','zonder doel nadenken en associëren','in slaap vallen§Het gaat om denken zonder afleiding.','iets vergeten','piekeren over problemen'],
 ['kritisch','Welk tekstdoel past het best?','beschouwen en de lezer aanzetten tot een andere kijk op verveling','informeren over smartphones§Dat is een bijzaak.','instrueren hoe je je verveelt','amuseren met anekdotes']]});
TEKST(11,{titel:'Fragment: De erfenis',tekst:['Het testament werd voorgelezen in een kamer die naar stof en oude koffie rook. De notaris, een magere man met een stem als schuurpapier, las zonder op te kijken. Marieke zat tussen haar twee broers in, die elkaar sinds de begrafenis niet hadden aangekeken.','"Het huis aan de Lindelaan", las de notaris, "laat ik na aan mijn dochter Marieke." Ruben ademde hoorbaar uit. Joost bleef roerloos zitten, zijn handen gevouwen alsof hij bad, maar Marieke zag zijn knokkels wit worden.','Buiten op de stoep stak Joost een sigaret op, het eerste in tien jaar. "Ze heeft altijd geweten wat ze deed", zei hij, zonder te zeggen wie hij bedoelde. Marieke wilde zeggen dat ze het huis niet wilde, dat ze het zouden verkopen en delen. Maar de woorden bleven steken, en Joost liep al weg.'],vragen:[
 ['afleiden','Wat zegt "zijn knokkels wit worden" over Joost?','Hij is boos of gespannen, al laat hij dat niet zien.','Hij heeft het koud.§Het is een teken van emotie.','Hij bidt echt.','Hij is blij voor Marieke.'],
 ['afleiden','Wie bedoelt Joost waarschijnlijk met "Ze heeft altijd geweten wat ze deed"?','hun moeder, die het testament maakte','Marieke§Mogelijk, maar het testament is van een ouder; lees "mijn dochter".','de notaris','een buurvrouw'],
 ['afleiden','Wat zegt de sigaret ("het eerste in tien jaar") over Joost?','De situatie raakt hem zo dat hij terugvalt in een oude gewoonte.','Hij rookt elke dag.§Lees: het eerste in tien jaar.','Hij viert iets.','Hij heeft het koud.'],
 ['hoofdzaak','Wat is het centrale conflict in het fragment?','spanning tussen broers en zus over de erfenis','een ruzie met de notaris§De notaris is een bijfiguur.','de verkoop van een sigarettenzaak','een begrafenis die misgaat'],
 ['verbanden','Welke vergelijking gebruikt de schrijver voor de stem van de notaris?','schuurpapier','oude koffie§Dat is de geur van de kamer.','stof','een gebed'],
 ['kritisch','Welk effect heeft het open einde?','De lezer blijft achter met de onopgeloste spanning tussen de personages.','Het maakt het fragment grappig.','Het legt alles uit.§Er blijft juist veel onuitgesproken.','Het introduceert een nieuw personage.']]});

// ---------- Niveau 12 ----------
TEKST(12,{titel:'Beschouwing: De mythe van de neutrale technologie',tekst:['"Technologie is neutraal; het gaat erom hoe je haar gebruikt." Het is een gemeenplaats die je vaak hoort in debatten over sociale media, gezichtsherkenning of kunstmatige intelligentie. Een mes kan een brood snijden of iemand verwonden; het mes zelf heeft geen moraal. Toch is deze redenering, hoe aannemelijk ook, misleidend.','Technologie is geen los voorwerp, maar een ontwerp. En elk ontwerp bevat keuzes die bepaald gedrag makkelijker maken en ander gedrag moeilijker. Een sociaal medium dat oneindig scrollen mogelijk maakt en meldingen in felrood toont, stuurt gebruikers in een richting – niet omdat het mes kwaadaardig is, maar omdat het is geslepen om in een bepaalde hoek te snijden. De filosoof Langdon Winner wees er al in 1980 op dat sommige artefacten politieke eigenschappen hebben: ze verdelen macht, ook als niemand dat expliciet bedoelt.','Dat betekent niet dat gebruikers geen verantwoordelijkheid dragen. Het betekent wel dat die verantwoordelijkheid gedeeld is. Wie alleen naar het individuele gebruik kijkt, ontslaat ontwerpers en bedrijven van de vraag welke waarden zij in hun producten inbouwen.','Juist daarom is het zinvol dat overheden niet alleen gebruik reguleren, maar ook ontwerp. Wetgeving die eisen stelt aan transparantie van algoritmes of verslavende ontwerppatronen aan banden legt, behandelt technologie niet als een neutraal mes, maar als wat het is: een vorm van macht.'],vragen:[
 ['hoofdzaak','Welke stelling verdedigt de schrijver?','Technologie is niet neutraal, omdat ontwerpkeuzes gedrag sturen en macht verdelen.','Technologie is neutraal; alleen het gebruik telt.§Dat is de gemeenplaats die de schrijver bestrijdt.','Sociale media moeten worden verboden.','Gebruikers dragen geen verantwoordelijkheid.'],
 ['kritisch','Hoe gaat de schrijver om met de mes-vergelijking?','Hij neemt haar over en buigt haar om: het mes is geslepen om in een bepaalde hoek te snijden.','Hij negeert haar.§Hij gebruikt het beeld juist verder.','Hij geeft toe dat de vergelijking klopt.','Hij vervangt haar door een andere vergelijking zonder uitleg.'],
 ['kritisch','Welke functie heeft de verwijzing naar Langdon Winner?','Het ondersteunt de redenering met een gezaghebbende bron.','Het is een tegenargument.§Winner ondersteunt het standpunt.','Het is een persoonlijk voorbeeld.','Het introduceert een nieuw onderwerp.'],
 ['verbanden','Welke relatie heeft alinea 3 met alinea 2?','Alinea 3 voorkomt een misverstand: gebruikers blijven verantwoordelijk, maar niet alleen.','Alinea 3 geeft een tegenargument dat het standpunt ondergraaft.§Het nuanceert, maar het standpunt blijft staan.','Alinea 3 geeft een oorzaak van alinea 2.','Alinea 3 herhaalt alinea 2.'],
 ['afleiden','Wat bedoelt de schrijver met "verslavende ontwerppatronen"?','ontwerpkeuzes die gebruikers bewust zo lang mogelijk vasthouden','computerspellen§Het gaat breder: ontwerp in het algemeen.','drugs','reclames op televisie'],
 ['verbanden','Wat drukt "Juist daarom" aan het begin van alinea 4 uit?','een conclusie die volgt uit de voorgaande redenering','een tegenstelling§Juist daarom leidt een gevolgtrekking in.','een opsomming','een voorwaarde'],
 ['kritisch','Welk tegenargument zou het sterkst zijn tegen de slotconclusie?','Regulering van ontwerp kan innovatie remmen en is moeilijk te handhaven.','Messen zijn gevaarlijk.§Dat gaat niet over de conclusie.','Langdon Winner leefde lang geleden.','Mensen houden van scrollen.']]});
TEKST(12,{titel:'Gedicht: Grens',tekst:['<i>Mijn vader sprak twee talen<br>en droomde in geen van beide.<br>Aan tafel woog hij woorden<br>als brood dat niet genoeg was.</i>','<i>Ik spreek zijn taal niet meer.<br>Ik ken alleen nog het zwijgen<br>dat hij erin achterliet,<br>zwaar als een jas in de zomer.</i>'],vragen:[
 ['afleiden','Wat bedoelt de dichter met "droomde in geen van beide"?','De vader voelde zich in geen van zijn talen echt thuis.','De vader sliep slecht.§Het is figuurlijk.','De vader droomde niet.','De vader sprak drie talen.'],
 ['afleiden','Wat zegt "woog hij woorden als brood dat niet genoeg was"?','Hij ging zuinig en voorzichtig om met woorden.','Hij at weinig brood.§Het is een vergelijking.','Hij was bakker.','Hij praatte heel veel.'],
 ['hoofdzaak','Wat is het thema van het gedicht?','het verlies van een taal en de afstand tussen generaties','brood bakken§Brood is een beeld, geen thema.','zomervakantie','leren dromen'],
 ['verbanden','Welke functie heeft de vergelijking "zwaar als een jas in de zomer"?','Ze maakt voelbaar dat het zwijgen een overbodige, drukkende last is.','Ze beschrijft het weer.§Het is een beeld voor het zwijgen.','Ze laat zien dat de dichter het koud heeft.','Ze verwijst naar de kleding van de vader.'],
 ['kritisch','Hoe is de tweede strofe opgebouwd ten opzichte van de eerste?','Het perspectief verschuift van de vader naar de ik-persoon.','De tweede strofe herhaalt de eerste letterlijk.','De tweede strofe gaat over een ander land.§Ze gaat over het kind van de vader.','De tweede strofe is vrolijker.']]});

// ===== Woordenschat: woordenlijsten per niveau (betekenis, woord in de zin, synoniem/tegenstelling), woordvorming,
// uitdrukkingen en schooltaal. Didactiek: viertakt (Verhallen & Verhallen): woorden komen terug in een betekenisvolle zin,
// de leerling moet het woord zelf ophalen en schrijven (productief, sterker dan alleen herkennen) en het herhaalt gespreid.
// Niveau 1–4: algemene woorden die in verhalen en de klas vaak voorkomen; niveau 5–8: schooltaal (tier 2);
// niveau 9–12: academische woorden die in zakelijke teksten, betogen en examens voorkomen.
woordenschat(1,[
 'blij|je voelt je fijn en vrolijk|Ik ben ~ met mijn nieuwe fiets.|vrolijk|verdrietig',
 'boos|kwaad|Mama is ~ omdat ik de vaas brak.|kwaad|',
 'bang|je vindt iets eng|Mijn zusje is ~ in het donker.||dapper',
 'snel|met grote vaart|De haas rent heel ~.|vlug|langzaam|hard',
 'zacht|fijn om aan te voelen, niet hard|De kat heeft een ~ vacht.||hard',
 'nat|vol water|Na de regen is het gras ~.||droog',
 'vol|er kan niets meer bij|Mijn glas is ~.||leeg',
 'moe|je wilt graag rusten of slapen|Na het zwemmen ben ik erg ~.||uitgerust',
 'stoep|het stuk naast de straat waar je loopt|Ik loop op de ~ naar school.||',
 'kraan|daar komt water uit|Ik draai de ~ open.||',
 'nest|het huisje van een vogel|De vogel bouwt een ~ in de boom.||',
 'schelp|het harde huisje van een zeedier|Op het strand vind ik een mooie ~.||',
 'jas|kleding die je buiten over je andere kleren draagt|Doe je ~ aan, het is koud.||',
 'fluisteren|heel zacht praten|In de bibliotheek moet je ~.||schreeuwen',
 'springen|met je voeten van de grond omhoog gaan|De kikker kan ver ~.||',
 'lachen|geluid maken omdat iets grappig is|Om die grap moet ik ~.||huilen',
 'dun|niet dik|Het papier is heel ~.||dik',
 'vies|niet schoon|Mijn handen zijn ~ van de modder.||schoon',
 'hoog|ver boven de grond|De toren is heel ~.||laag',
 'koud|niet warm|In de winter is het buiten ~.||warm',
]);
woordenschat(2,[
 'verdrietig|je bent niet blij en je wilt huilen|Lisa is ~ omdat haar konijn ziek is.|bedroefd|blij',
 'eerlijk|je liegt niet en je speelt niet vals|Bij een spel moet je ~ zijn.||oneerlijk',
 'nieuwsgierig|je wilt graag iets weten|Ik ben ~ wat er in het pakje zit.|benieuwd|',
 'verlegen|je durft niet goed iets te zeggen tegen anderen|Het nieuwe meisje is nog een beetje ~.||',
 'buurman|de man die naast je woont|Onze ~ heeft een grote hond.||',
 'wolk|een grijze of witte plek in de lucht, van waterdruppels|Er komt een donkere ~ aan.||',
 'pad|een smalle weg om op te lopen|We lopen over een ~ door het bos.||',
 'schuilen|ergens onder gaan staan zodat je niet nat wordt|Bij de bushalte gaan we ~ voor de regen.||',
 'klimmen|met handen en voeten omhoog gaan|De jongen gaat in de boom ~.||',
 'bouwen|iets maken, zoals een huis of een hut|We gaan een hut ~ van takken.|maken|slopen',
 'verstoppen|iets ergens neerleggen waar niemand het ziet|Ik ga de paaseieren ~ in de tuin.||',
 'rij|mensen of dingen achter elkaar|Bij de kassa staat een lange ~.||',
 'stil|zonder geluid|Het is ~ in de klas.|rustig|lawaaierig',
 'smal|niet breed|De brug is heel ~.||breed',
 'zwaar|met veel gewicht, moeilijk om op te tillen|De boodschappentas is ~.||licht',
 'vriendelijk|aardig en lief voor anderen|De juf is altijd ~.|aardig|onvriendelijk',
 'stal|een huis voor dieren op de boerderij|Het paard staat in de ~.||',
 'dapper|je durft iets wat eng is|Het ~ meisje redde de kat uit de sloot.|moedig|bang',
 'beloning|iets wat je krijgt omdat je iets goed hebt gedaan|Als ~ krijgt de hond een koekje.||straf',
 'oud|al heel lang bestaan of geleefd|Mijn opa is al heel ~.||jong',
]);
woordenschat(3,[
 'herinnering|iets van vroeger dat je nog weet|Ik heb een mooie ~ aan de vakantie.||',
 'verbaasd|je had het niet verwacht|Ik was ~ dat het al sneeuwde.|verrast|',
 'onrustig|gespannen en niet stil kunnen zitten|Voor de toets is de klas ~.||rustig',
 'uitvinding|iets nieuws dat iemand heeft bedacht|De fiets is een handige ~.||',
 'overleggen|samen praten om iets te beslissen|We moeten ~ wie de bal haalt.||',
 'waarschuwen|iemand vertellen dat er gevaar is|De juf wil ons ~ voor het gladde ijs.||',
 'voordeel|een goede kant van iets|Het ~ van fietsen is dat het gezond is.||nadeel',
 'omgeving|de plek om je heen|In de ~ van onze school ligt een park.|buurt|',
 'opvallend|zo dat je het meteen ziet|Ze draagt een ~ rode jas.||',
 'tevreden|blij met wat je hebt of hebt gedaan|Ik ben ~ met mijn tekening.||ontevreden',
 'afspraak|iets wat je samen hebt afgesproken|We hebben een ~ om drie uur.||',
 'behulpzaam|graag anderen helpen|Mijn broer is altijd ~.||',
 'verzamelen|dingen bij elkaar brengen en bewaren|Ik vind het leuk om voetbalplaatjes te ~.||',
 'grens|de lijn waar een land of gebied ophoudt|Bij de ~ met Duitsland stoppen we even.||',
 'kwetsbaar|snel kapot of gewond|Een pasgeboren vogeltje is erg ~.||sterk',
 'eenzaam|alleen zijn en je daar niet fijn bij voelen|Zonder vrienden voelt Tim zich ~.||',
 'ontsnappen|ergens uit weg weten te komen|De hamster probeert uit zijn kooi te ~.||',
 'gierig|niet graag geld of spullen weggeven|De ~ koning wilde niets delen.||vrijgevig',
 'vaart|snelheid|De trein rijdt met grote ~ voorbij.|snelheid|',
 'zorgvuldig|heel precies en netjes|Ze plakt de foto ~ in haar boek.|nauwkeurig|slordig',
]);
woordenschat(4,[
 'oorzaak|de reden waardoor iets gebeurt|De ~ van het ongeluk was het gladde wegdek.|reden|gevolg',
 'gevolg|wat er gebeurt door iets anders|Een ~ van te laat naar bed gaan is dat je moe bent.||oorzaak',
 'beweren|iets zeggen alsof het zeker waar is|Mijn broer blijft ~ dat hij sneller kan zwemmen.||',
 'bewijs|iets waaruit blijkt dat iets waar is|De politie zoekt ~ tegen de dief.||',
 'ontdekken|iets vinden wat je nog niet wist|Onderzoekers hopen een nieuwe diersoort te ~.||',
 'mening|wat iemand ergens van vindt|Iedereen mag zijn eigen ~ geven.|opvatting|',
 'vergelijken|kijken wat hetzelfde en wat anders is|We gaan twee tekeningen met elkaar ~.||',
 'voorzichtig|goed oppassen dat er niets misgaat|Wees ~ met het glas.||roekeloos',
 'gebied|een stuk land of een deel van de wereld|In dit ~ leven veel herten.||',
 'belangrijk|het doet er veel toe|Het is ~ om goed te slapen.||onbelangrijk',
 'uitleg|de woorden waarmee iemand laat begrijpen hoe iets zit|Na de ~ van de meester snapte ik het.||',
 'overzicht|alles op een rijtje, zodat je het geheel ziet|Maak een ~ van wat je nodig hebt.||',
 'stijgen|omhoog gaan|Het vliegtuig begint te ~.||dalen',
 'afnemen|minder worden|De pijn zal snel ~.|verminderen|toenemen',
 'eigenwijs|altijd denken dat je het zelf beter weet|Mijn ~ broertje luistert nooit naar goede raad.||',
 'gewoonte|iets wat je vaak op dezelfde manier doet|Tanden poetsen voor het slapen is een goede ~.||',
 'schaars|er is maar weinig van|In de woestijn is water ~.||overvloedig',
 'bewoner|iemand die ergens woont|Elke ~ van de flat kreeg een brief.||',
 'beschermen|ervoor zorgen dat iets of iemand niets overkomt|Een helm moet je hoofd ~.||',
 'gevaarlijk|er kan iets ergs gebeuren|Over het spoor lopen is ~.||veilig',
]);
woordenschat(5,[
 'aanleiding|de gebeurtenis waardoor iets begint|De ruzie was de ~ voor een goed gesprek.||',
 'betrouwbaar|je kunt erop rekenen dat het klopt of dat iemand doet wat hij zegt|Een goede vriend is ~.||onbetrouwbaar',
 'doel|wat je wilt bereiken|Mijn ~ is om in het eerste team te spelen.||',
 'toekomst|de tijd die nog moet komen|In de ~ wil ik dierenarts worden.||verleden',
 'gebeurtenis|iets wat er gebeurt|De opening van het zwembad was een grote ~ in het dorp.||',
 'voldoende|genoeg|Neem ~ water mee op de wandeltocht.|genoeg|onvoldoende',
 'onderzoek|zoeken naar antwoorden door goed te kijken, te meten of te vragen|Uit ~ blijkt dat lezen goed is voor je woordenschat.||',
 'bron|de plek waar informatie vandaan komt|Noem altijd de ~ van je informatie.||',
 'beïnvloeden|ervoor zorgen dat iets of iemand verandert|Reclame probeert ons te ~.||',
 'nauwkeurig|heel precies|Meet de lengte ~ op.|precies|slordig',
 'overtuigen|zo praten dat iemand gaat geloven wat jij zegt|Hij probeert zijn moeder te ~ dat hij een hond mag.||',
 'tijdelijk|maar voor een korte tijd|De weg is ~ afgesloten.||blijvend',
 'verschil|waarin twee dingen niet hetzelfde zijn|Zie jij het ~ tussen de twee tekeningen?||overeenkomst',
 'overeenkomst|waarin twee dingen hetzelfde zijn|Een ~ tussen een kat en een leeuw is dat ze allebei snorharen hebben.||verschil',
 'zelfstandig|zonder hulp van anderen|Mijn zusje kan al ~ fietsen.||',
 'vermoeden|een idee dat iets zo is, zonder dat je het zeker weet|De politie heeft een ~ wie de dader is.||',
 'inwoner|iemand die in een plaats of land woont|Elke ~ van het dorp kreeg een uitnodiging.||',
 'opmerkelijk|zo bijzonder dat het opvalt|Het is ~ dat hij nooit ziek is.|opvallend|gewoon',
 'samenwerking|het samen werken aan iets|Door goede ~ won ons team.||',
 'verandering|het anders worden|Na de zomer was er een grote ~ in de buurt.||',
]);
woordenschat(6,[
 'conclusie|wat je besluit na goed nadenken over de feiten|De ~ van het onderzoek is dat kinderen te weinig bewegen.||',
 'argument|een reden om iets te vinden of te doen|Een goed ~ voor bomen op het schoolplein is dat het koeler wordt.||',
 'bewering|iets wat iemand zegt en waar vindt|Die ~ klopt niet: walvissen zijn geen vissen.||',
 'objectief|zonder eigen mening, alleen de feiten|Een nieuwsbericht hoort ~ te zijn.||subjectief',
 'subjectief|gekleurd door je eigen mening of gevoel|Een recensie van een film is altijd een beetje ~.||objectief',
 'oorsprong|waar iets vandaan komt of begonnen is|De ~ van het woord "piano" ligt in Italië.|herkomst|',
 'ingewikkeld|moeilijk, met veel onderdelen|De handleiding van de printer is erg ~.|complex|eenvoudig',
 'voorwaarde|iets wat eerst moet, voordat iets anders mag of kan|Een ~ om mee te doen is dat je kunt zwemmen.||',
 'verantwoordelijk|jij moet ervoor zorgen en je kunt erop aangesproken worden|De klassendienst is ~ voor het opruimen.||',
 'tekort|minder dan nodig is|Er is een ~ aan leraren.||overschot',
 'invloed|de werking van iets of iemand op een ander|Het weer heeft ~ op mijn humeur.||',
 'tegenstrijdig|het ene zegt het omgekeerde van het andere|De berichten over de wedstrijd waren ~.||',
 'waarschijnlijk|goed mogelijk, maar niet zeker|Het wordt morgen ~ droog.|vermoedelijk|onwaarschijnlijk',
 'ervaring|wat je hebt meegemaakt en waarvan je hebt geleerd|Met veel ~ los je een probleem sneller op.||',
 'bezorgd|ongerust omdat er misschien iets mis is|Mijn moeder is ~ als ik laat thuiskom.|ongerust|gerust',
 'tijdperk|een lange periode in de geschiedenis|In het ~ van de ridders bestonden er nog geen auto\'s.||',
 'verspreiden|over een groot gebied of onder veel mensen laten komen|Het nieuws begon zich snel te ~.||',
 'noodzakelijk|het moet echt, je kunt niet zonder|Water is ~ om te leven.|nodig|overbodig',
 'kritiek|wat iemand niet goed vindt aan iets|De schrijver kreeg veel ~ op zijn nieuwe boek.||lof',
 'gevarieerd|met veel verschillende soorten|Een ~ menu is gezond.|afwisselend|eentonig',
]);
woordenschat(7,[
 'analyseren|iets in delen uit elkaar halen om het goed te begrijpen|We gaan het gedicht samen ~.||',
 'hypothese|een vermoeden dat je met onderzoek gaat testen|Onze ~ is dat planten sneller groeien in het licht.||',
 'relevant|van belang voor het onderwerp of de vraag|Deze informatie is niet ~ voor je werkstuk.||irrelevant',
 'aspect|een kant of onderdeel van iets|Geld is maar één ~ van een goede baan.|kant|',
 'consequentie|het gevolg van iets|Wie te laat komt, moet de ~ accepteren.|gevolg|',
 'essentieel|heel belangrijk, je kunt niet zonder|Slaap is ~ voor je gezondheid.|wezenlijk|bijkomstig',
 'frequent|vaak|Hij komt ~ te laat.|vaak|zelden',
 'prioriteit|wat het eerst of het meest aandacht krijgt|Mijn ~ is nu het leren voor de toets.||',
 'globaal|in grote lijnen, niet precies|Lees de tekst eerst ~ door.||nauwkeurig',
 'motief|de reden waarom iemand iets doet|Wat was het ~ van de dader?|beweegreden|',
 'context|de situatie of de tekst eromheen|Je begrijpt een woord vaak beter als je de ~ leest.|verband|',
 'overbodig|niet nodig|Die laatste zin in je tekst is ~.||noodzakelijk',
 'ambitieus|graag veel willen bereiken|Ze is erg ~: ze wil later chirurg worden.||',
 'discussie|een gesprek waarin mensen verschillende meningen uitwisselen|In de klas voerden we een ~ over het schooluniform.||',
 'vermijden|ervoor zorgen dat je iets niet doet of tegenkomt|Probeer drukke wegen te ~ als je fietst.|ontwijken|opzoeken',
 'suggestie|een voorstel of idee|Heeft iemand een ~ voor het schoolfeest?|voorstel|',
 'prestatie|wat je bereikt of gedaan hebt|Haar ~ op de 100 meter was geweldig.||',
 'aanzienlijk|flink, behoorlijk groot|De prijs is ~ gestegen.|flink|gering',
 'reageren|iets doen of zeggen als antwoord op iets|Hoe zal ze ~ op het nieuws?||',
 'beperkt|niet groot, met grenzen|De tijd voor de toets is ~.||onbeperkt',
]);
woordenschat(8,[
 'doelgroep|de mensen voor wie iets bedoeld is|De ~ van deze folder is jongeren.||',
 'informatief|bedoeld om informatie te geven|Deze tekst is vooral ~: hij legt uit hoe het werkt.||',
 'mentaliteit|de manier van denken en doen van iemand of een groep|Het team heeft een winnende ~.||',
 'legaal|volgens de wet toegestaan|Is het ~ om op de stoep te fietsen?||illegaal',
 'maatregel|iets wat besloten wordt om een probleem aan te pakken|De gemeente neemt een ~ tegen te hard rijden.||',
 'evalueren|achteraf bekijken hoe iets ging|Na het project gaan we samen ~.||',
 'duurzaam|goed voor het milieu en lang meegaand|Een ~ huis gebruikt weinig energie.||',
 'beperking|iets waardoor je minder kunt|Ondanks zijn ~ doet hij mee aan de marathon.||',
 'inspraak|het recht om mee te praten over een besluit|Leerlingen hebben ~ in de schoolregels.||',
 'concurrentie|strijd tussen mensen of bedrijven die hetzelfde willen|Er is veel ~ tussen de twee supermarkten.||samenwerking',
 'aanvaarden|accepteren, aannemen|Hij wil de uitnodiging graag ~.|accepteren|weigeren',
 'klacht|wat je zegt of schrijft als je ergens niet tevreden over bent|Ik stuur een ~ naar de webwinkel.||',
 'verplichting|iets wat je moet doen|Stemmen is in Nederland geen ~.||',
 'nadeel|een slechte kant van iets|Een ~ van een scooter is dat hij veel lawaai maakt.||voordeel',
 'aantrekkelijk|zo dat je het graag wilt hebben of doen|Het aanbod van de sportschool is erg ~.||onaantrekkelijk',
 'specifiek|precies voor één ding of geval|Kun je een ~ voorbeeld geven?|concreet|algemeen',
 'gemeenschap|een groep mensen die bij elkaar horen|De hele ~ hielp mee na de overstroming.||',
 'tegenvallen|minder goed zijn dan je had verwacht|De uitslag van de toets kan ~.||meevallen',
 'stimuleren|aanmoedigen, ervoor zorgen dat iets meer gebeurt|De school wil sporten ~.|aanmoedigen|ontmoedigen',
 'toegankelijk|makkelijk te bereiken of te begrijpen|Het gebouw is ~ voor rolstoelen.||ontoegankelijk',
]);
woordenschat(9,[
 'argumentatie|alle argumenten samen waarmee je een standpunt verdedigt|Zijn ~ was sterk onderbouwd.||',
 'onderbouwen|met argumenten of bewijzen laten zien dat iets klopt|Je moet je mening wel ~.|staven|',
 'nuance|een klein verschil of een kanttekening|Er zit een belangrijke ~ in zijn verhaal.||',
 'controversieel|zo dat mensen het er sterk over oneens zijn|Het is een ~ onderwerp.|omstreden|',
 'impliciet|niet letterlijk gezegd, maar wel bedoeld|De kritiek in de brief was ~.||expliciet',
 'expliciet|duidelijk en letterlijk gezegd|De regels staan ~ in het reglement.||impliciet',
 'tendens|een ontwikkeling of richting die je ziet|Er is een ~ dat jongeren minder boeken lezen.|trend|',
 'ambigu|op meer manieren uit te leggen|De zin is ~: wie had de verrekijker?|dubbelzinnig|eenduidig',
 'premisse|een uitgangspunt waarop een redenering is gebouwd|De ~ van zijn betoog is dat iedereen gelijke kansen heeft.|vooronderstelling|',
 'paradox|iets wat tegenstrijdig lijkt, maar toch waar kan zijn|Het is een ~: hoe meer keuze, hoe moeilijker het kiezen wordt.||',
 'efficiënt|zonder verspilling van tijd of moeite|Ze werkt heel ~.|doelmatig|inefficiënt',
 'marginaal|heel klein, bijna niet van belang|Het verschil is ~.|gering|aanzienlijk',
 'fenomeen|een verschijnsel|Het noorderlicht is een prachtig ~.|verschijnsel|',
 'stelling|een bewering waarover je kunt discussiëren|De ~ luidt: huiswerk moet worden afgeschaft.||',
 'legitiem|terecht, met een goede reden toegestaan|Zijn vraag is volkomen ~.|gerechtvaardigd|',
 'motivatie|de reden waarom je iets graag wilt doen|Haar ~ om te trainen is enorm.||',
 'consistent|steeds op dezelfde manier, zonder tegenspraak|Hij is ~ in zijn keuzes.|consequent|inconsistent',
 'cruciaal|van beslissend belang|Deze wedstrijd is ~ voor het kampioenschap.|beslissend|',
 'kwalitatief|wat de kwaliteit betreft|Het nieuwe product is ~ beter.||kwantitatief',
 'kwantitatief|wat de hoeveelheid betreft|Het onderzoek is ~: er is veel gemeten en geteld.||kwalitatief',
]);
woordenschat(10,[
 'connotatie|de bijbetekenis of het gevoel dat een woord oproept|Het woord "slank" heeft een positieve ~, "mager" een negatieve.||',
 'interpretatie|de manier waarop je iets uitlegt of opvat|Over de ~ van het gedicht verschillen we van mening.|uitleg|',
 'relativeren|iets minder zwaar maken door het in verhouding te zien|Je moet je slechte cijfer een beetje ~.||',
 'dilemma|een moeilijke keuze tussen twee dingen die allebei nadelen hebben|Ze stond voor een ~: oefenen of naar het feest.||',
 'pragmatisch|praktisch, gericht op wat werkt|Ze pakt problemen altijd ~ aan.|praktisch|',
 'consensus|overeenstemming, iedereen is het eens|Na lang overleg was er ~ over het plan.|overeenstemming|onenigheid',
 'anticiperen|alvast rekening houden met iets wat gaat gebeuren|Een goede verdediger kan ~ op de pass.||',
 'subsidie|geld van de overheid om iets te steunen|Het theater krijgt ~ van de gemeente.||',
 'criterium|een maatstaf waaraan je iets toetst|Prijs is niet het enige ~ bij het kiezen van een telefoon.|maatstaf|',
 'fundamenteel|heel diep en wezenlijk|Er is een ~ verschil tussen weten en begrijpen.|wezenlijk|oppervlakkig',
 'polarisatie|het groter worden van de tegenstelling tussen groepen|Sociale media kunnen ~ versterken.||',
 'selectief|waarbij je maar een deel uitkiest|Hij gebruikt de cijfers erg ~.||',
 'implicatie|een gevolg dat uit iets voortvloeit|Een belangrijke ~ van het besluit is dat de school langer opengaat.||',
 'coherent|samenhangend, logisch opgebouwd|Een goed betoog is ~.|samenhangend|onsamenhangend',
 'autonomie|zelfstandigheid, zelf mogen beslissen|Jongeren willen meer ~.|zelfstandigheid|afhankelijkheid',
 'retoriek|de kunst van overtuigend spreken of schrijven|De politicus gebruikte veel ~ in zijn toespraak.||',
 'evident|overduidelijk|Het is ~ dat de oplossing niet werkt.|duidelijk|twijfelachtig',
 'compromis|een oplossing waarbij beide partijen iets toegeven|Na lang praten sloten ze een ~.||',
 'tolerant|verdraagzaam, anderen in hun waarde laten|Een ~e samenleving accepteert verschillen.|verdraagzaam|intolerant',
 'prognose|een voorspelling op basis van gegevens|De ~ voor het weekend is zonnig.|voorspelling|',
]);
woordenschat(11,[
 'legitimiteit|het gerechtvaardigd of wettig zijn|De ~ van de verkiezing werd betwist.||',
 'causaliteit|het verband tussen oorzaak en gevolg|Correlatie is nog geen ~.|oorzakelijkheid|',
 'correlatie|samenhang tussen twee dingen, zonder dat het een het ander hoeft te veroorzaken|Er is een ~ tussen ijsverkoop en zonnebrand.|samenhang|',
 'generalisatie|een algemene uitspraak op basis van een paar gevallen|"Alle jongeren zitten de hele dag op hun telefoon" is een ~.|veralgemening|',
 'empirisch|gebaseerd op waarneming en onderzoek|Er is ~ bewijs voor deze theorie.||theoretisch',
 'ethiek|het nadenken over wat goed en slecht handelen is|De ~ van dierproeven is een lastig onderwerp.|moraal|',
 'ambivalent|met tegenstrijdige gevoelens|Ze stond ~ tegenover het plan.|tweeslachtig|',
 'vooringenomenheid|het al een mening hebben voordat je de feiten kent|Door ~ beoordeelde hij de sollicitant oneerlijk.||onpartijdigheid',
 'stagneren|tot stilstand komen|De economische groei begint te ~.||',
 'substantieel|aanzienlijk, van wezenlijk belang|Er is een ~ verschil tussen de twee plannen.|aanzienlijk|verwaarloosbaar',
 'discrepantie|een verschil tussen dingen die gelijk zouden moeten zijn|Er is een ~ tussen wat hij zegt en wat hij doet.|afwijking|',
 'nuancering|het aanbrengen van kanttekeningen|Zijn stelling verdient enige ~.||',
 'inherent|wezenlijk erbij horend|Risico is ~ aan ondernemen.|wezenlijk|',
 'paradigma|een denkkader of algemeen aanvaard model|De ontdekking leidde tot een nieuw ~ in de natuurkunde.|denkkader|',
 'sanctie|een straf of maatregel bij het overtreden van een regel|Op spijbelen staat een ~.|straf|beloning',
 'opportunistisch|alleen gericht op eigen voordeel van het moment|Zijn keuze was nogal ~.||principieel',
 'ideologie|een samenhangend geheel van ideeën over hoe de samenleving moet zijn|Het liberalisme is een ~.||',
 'cohesie|samenhang, het bij elkaar horen|De ~ in de klas is groot.|samenhang|verdeeldheid',
 'legitimeren|rechtvaardigen, als terecht laten zien|Hij probeerde zijn gedrag te ~.|rechtvaardigen|',
 'repressief|onderdrukkend, gericht op straffen|Het regime voerde een ~ beleid.||',
]);
woordenschat(12,[
 'dichotomie|een tweedeling in twee tegengestelde delen|De ~ tussen goed en kwaad is in deze roman te simpel.|tweedeling|',
 'deductie|het afleiden van een conclusie uit algemene regels|Via ~ kwam de detective tot de dader.||inductie',
 'inductie|het afleiden van een algemene regel uit losse waarnemingen|Na honderd witte zwanen concludeerde hij via ~ dat alle zwanen wit zijn.||deductie',
 'eufemisme|een verzachtende omschrijving voor iets onaangenaams|"Heengaan" is een ~ voor sterven.||',
 'ironie|iets zeggen terwijl je het tegenovergestelde bedoelt|"Lekker weertje", zei hij vol ~ in de stromende regen.||',
 'suggestief|iets doet vermoeden zonder het te zeggen|De vraag van de journalist was erg ~.||',
 'hegemonie|overheersing, een dominante positie|De ~ van het bedrijf op de markt is zorgwekkend.|overheersing|',
 'dogmatisch|vasthoudend aan een leer zonder kritiek toe te laten|Hij is erg ~ in zijn opvattingen.|star|ruimdenkend',
 'verifiëren|controleren of iets waar is|Journalisten moeten hun bronnen ~.|controleren|',
 'falsificatie|het weerleggen van een bewering met een tegenvoorbeeld|Eén zwarte zwaan is genoeg voor ~ van de bewering dat alle zwanen wit zijn.|weerlegging|',
 'ambiguïteit|meerduidigheid, op meer manieren op te vatten|De ~ van de wettekst leidde tot rechtszaken.|dubbelzinnigheid|eenduidigheid',
 'relativisme|de opvatting dat waarheid of moraal afhangt van situatie of cultuur|Volgens het ~ bestaat er geen absolute waarheid.||',
 'impliceren|als gevolg of betekenis met zich meebrengen|Wat wil je daarmee ~?|inhouden|',
 'anachronisme|iets wat niet past in de tijd waarin het geplaatst is|Een smartphone in een film over de middeleeuwen is een ~.||',
 'pejoratief|met een ongunstige, negatieve bijbetekenis|"Bemoeial" is een ~ woord.|ongunstig|',
 'hiërarchie|een rangorde van hoog naar laag|In het leger is een strenge ~.|rangorde|',
 'cynisch|wantrouwend over de goede bedoelingen van anderen|Na alle gebroken beloftes was hij ~ geworden.||',
 'kwintessens|de kern, het allerbelangrijkste|De ~ van zijn betoog is dat vrijheid verantwoordelijkheid vraagt.|kern|',
 'eloquent|welbespraakt, mooi en overtuigend formulerend|Ze verdedigde haar standpunt zeer ~.|welbespraakt|',
 'paradoxaal|schijnbaar tegenstrijdig|Het is ~ dat meer wegen tot meer files leiden.||',
]);

// ---------- woordvorming ----------
P({id:'W1.vorming',niv:1,dom:'W',sub:'vorming',naam:'Twee woorden worden één woord',flits:true,
  uitleg:'Je kunt twee woorden aan elkaar plakken tot één nieuw woord: voet + bal = voetbal. Het laatste stukje zegt wat het is (een bal), het eerste stukje zegt wat voor bal.'},[
 'Welk woord maak je van <b>voet</b> + <b>bal</b>?|voetbal|balvoet§Het eerste stukje komt vooraan: voet + bal.|voetbel|voeten',
 'Welk woord maak je van <b>zand</b> + <b>bak</b>?|zandbak|bakzand§Het eerste stukje komt vooraan: zand + bak.|zandbek|zanden',
 'Welk woord maak je van <b>boom</b> + <b>hut</b>?|boomhut|hutboom§Het eerste stukje komt vooraan.|bomen|boomhot',
 'Welk woord maak je van <b>regen</b> + <b>jas</b>?|regenjas|jasregen§Het eerste stukje komt vooraan.|regenjes|regen',
 'Welk woord maak je van <b>school</b> + <b>tas</b>?|schooltas|tasschool§Het eerste stukje komt vooraan.|schooltos|scholen',
 'Welk woord maak je van <b>bad</b> + <b>eend</b>?|badeend|eendbad§Het eerste stukje komt vooraan.|badeent§Eend schrijf je met een d: eenden.|baden',
 'Wat is een <b>vuilnisbak</b>?|een bak voor vuilnis|vuilnis in een tas§Het laatste stukje zegt wat het is: een bak.|een vieze tas|een kast',
 'Wat is een <b>fietsbel</b>?|een bel op een fiets|een fiets met een bel§Het laatste stukje zegt wat het is: een bel.|een bel van school|een fietspomp',
]);
P({id:'W2.vorming',niv:2,dom:'W',sub:'vorming',naam:'Verkleinwoorden en meervoud',flits:true,
  uitleg:'Een verkleinwoord maak je met -je, -tje, -pje of -etje: huis → huisje, boom → boompje, bal → balletje. Meervoud is meer dan één: boek → boeken, auto → auto\'s.'},[
 'Wat is het verkleinwoord van <b>huis</b>?|huisje|huistje§Na de s komt alleen -je.|huizen§Dat is het meervoud.|huisetje',
 'Wat is het verkleinwoord van <b>boom</b>?|boompje|boomje§Na de m komt -pje.|bomen§Dat is het meervoud.|boomtje',
 'Wat is het verkleinwoord van <b>bal</b>?|balletje|baltje§Na een korte klank en een l komt -etje: balletje.|ballen§Dat is het meervoud.|balje',
 'Wat is het verkleinwoord van <b>stoel</b>?|stoeltje|stoelje§Na de l met een lange klank komt -tje.|stoelen§Dat is het meervoud.|stoelpje',
 'Wat is het meervoud van <b>kat</b>?|katten|katen§Bij een korte klank verdubbel je de medeklinker: kat-ten.|kats|katje§Dat is een verkleinwoord.',
 'Wat is het meervoud van <b>auto</b>?|auto\'s|autos§Na een a, o, u of i aan het eind komt \'s.|autoen|autootjes',
 'Wat is het meervoud van <b>boek</b>?|boeken|boeks|boekken|boekjes§Dat is een verkleinwoord in het meervoud.',
 'Wat is het meervoud van <b>appel</b>?|appels|appelz§Een meervoud op -s schrijf je met een s, niet met een z.|appel\'s§Geen apostrof na een l.|appeltje',
 'Wat is het verkleinwoord van <b>raam</b>?|raampje|raamtje§Na de m komt -pje.|ramen§Dat is het meervoud.|raamje',
 'Wat is het verkleinwoord van <b>deur</b>?|deurtje|deurje§Na de r komt -tje.|deuren§Dat is het meervoud.|deurpje',
 'Wat is het verkleinwoord van <b>tas</b>?|tasje|tastje§Na de s komt alleen -je.|tassen§Dat is het meervoud.|tasetje',
 'Wat is het verkleinwoord van <b>muis</b>?|muisje|muistje§Na de s komt alleen -je.|muizen§Dat is het meervoud.|muizje',
 'Wat is het meervoud van <b>bus</b>?|bussen|busen§Na een korte klank verdubbel je de s: bus-sen.|buss|busjes§Dat is een verkleinwoord in het meervoud.',
 'Wat is het meervoud van <b>oma</b>?|oma\'s|omas§Na een a aan het eind komt \'s.|omaen|omaas',
 'Wat is het meervoud van <b>vogel</b>?|vogels|vogelz§Een meervoud op -s schrijf je met een s.|vogel\'s§Geen apostrof na een l.|vogeltjes§Dat is een verkleinwoord in het meervoud.',
 'Wat is het meervoud van <b>schoen</b>?|schoenen|schoens|schoennen§Schoen heeft een lange klank: je verdubbelt de n niet.|schoentjes§Dat is een verkleinwoord in het meervoud.',
]);
P({id:'W3.vorming',niv:3,dom:'W',sub:'vorming',naam:'Voorvoegsels: on-, ver-, be-, her-',
  uitleg:'Een voorvoegsel verandert de betekenis van een woord. on- betekent "niet": eerlijk → oneerlijk. her- betekent "opnieuw": herhalen, herschrijven. ver- en be- maken van een woord vaak een werkwoord: verkopen, bedanken.'},[
 'Wat betekent <b>onmogelijk</b>?|het kan niet|het kan heel goed§on- betekent "niet".|het is mooi|het mag niet',
 'Wat betekent <b>herschrijven</b>?|opnieuw schrijven|snel schrijven§her- betekent "opnieuw".|niet schrijven|mooi schrijven',
 'Welk woord betekent "niet gezond"?|ongezond|vergezond|begezond|herzond',
 'Wat betekent <b>onzichtbaar</b>?|je kunt het niet zien|je kunt het goed zien§on- betekent "niet".|het is heel groot|het is ver weg',
 'Welk woord betekent "opnieuw gebruiken"?|hergebruiken|ongebruiken|vergebruiken§Verbruiken bestaat wel, maar betekent: opmaken.|begebruiken',
 'Wat betekent <b>ontevreden</b>?|niet tevreden|heel tevreden§on- betekent "niet".|weer tevreden|altijd tevreden',
 'Welk woord past? "Ik wil je ~ voor het mooie cadeau."|bedanken|ondanken|herdanken|verdanken§Iets aan iemand verdanken betekent: dankzij hem iets hebben.',
 'Wat betekent <b>herkennen</b>?|weten wie of wat het is, omdat je het al eerder zag|voor het eerst zien§her- betekent hier "opnieuw": je kent het weer.|niet kennen|vergeten',
]);
P({id:'W4.vorming',niv:4,dom:'W',sub:'vorming',naam:'Achtervoegsels: -heid, -baar, -loos, -ig, -lijk',
  uitleg:'Een achtervoegsel maakt van een woord een ander soort woord. -heid maakt een zelfstandig naamwoord (vrij → vrijheid). -baar betekent "het kan" (eetbaar = je kunt het eten). -loos betekent "zonder" (draadloos).'},[
 'Wat betekent <b>eetbaar</b>?|je kunt het eten|je moet het eten§-baar betekent "het kan".|het is heel lekker|je hebt het al gegeten',
 'Wat betekent <b>draadloos</b>?|zonder draad|met veel draden§-loos betekent "zonder".|met een lange draad|kapotte draad',
 'Welk woord hoort bij <b>vrij</b> als zelfstandig naamwoord?|vrijheid|vrijbaar|vrijloos|vrijig',
 'Wat betekent <b>werkloos</b>?|zonder werk|heel hard werkend§-loos betekent "zonder".|op het werk|werk zoekend',
 'Welk woord betekent "je kunt het lezen"?|leesbaar|leesheid|leesloos|leeslijk',
 'Wat betekent <b>zinloos</b>?|het heeft geen zin|het heeft heel veel zin§-loos betekent "zonder".|het is een zin|het is grappig',
 'Welk woord past? "De ~ van de brug wordt elk jaar gecontroleerd."|veiligheid|veilig§Na "de" komt hier een zelfstandig naamwoord: veiligheid.|veiligbaar|veiligloos',
 'Wat betekent <b>betaalbaar</b>?|je kunt het betalen, het is niet te duur|het is gratis|je moet het nu betalen|het is te duur',
]);
P({id:'W5.vorming',niv:5,dom:'W',sub:'vorming',naam:'Woordfamilies',
  uitleg:'Woorden uit dezelfde familie hebben hetzelfde kernstuk: lezen, lezer, leesbaar, voorlezen. Ken je één woord, dan kun je de betekenis van de andere vaak raden.'},[
 'Welk woord hoort <b>niet</b> bij de familie van "lezen"?|lenen|lezer|voorlezen|leesbril',
 'Welk woord hoort <b>niet</b> bij de familie van "spelen"?|spellen|speler|speelgoed|speeltuin',
 'Een <b>bakker</b> bakt brood. Wat doet een <b>kapper</b>?|hij knipt haar|hij kapt bomen§Dat doet een houthakker.|hij bakt koekjes|hij verkoopt kapjes',
 'Welk woord hoort bij de familie van "vliegen"?|vliegtuig|vlecht§Vlecht lijkt op vliegen, maar heeft er niets mee te maken.|vlijt|vliering',
 'Wat is een <b>schrijver</b>?|iemand die schrijft|een ding om mee te schrijven|iets wat geschreven is|een schrijfboek',
 'Welk woord betekent "de handeling van het uitvinden"?|uitvinding|uitvinder§Dat is de persoon.|uitvindbaar|uitgevonden',
 'Welk woord hoort <b>niet</b> bij de familie van "rijden"?|rijk|rijbewijs|fietsrijder|rijles',
 'Welk woord is de persoon die iets onderzoekt?|onderzoeker|onderzoek§Dat is de handeling.|onderzocht|onderzoekbaar',
]);
P({id:'W6.vorming',niv:6,dom:'W',sub:'vorming',naam:'Van werkwoord naar zelfstandig naamwoord',
  uitleg:'Van een werkwoord maak je vaak een zelfstandig naamwoord: beslissen → de beslissing, ontdekken → de ontdekking, groeien → de groei. In zakelijke teksten komt dat veel voor.'},[
 'Welk zelfstandig naamwoord hoort bij <b>beslissen</b>?|beslissing|beslisser§Dat is de persoon die beslist.|beslist|beslissend',
 'Welk zelfstandig naamwoord hoort bij <b>groeien</b>?|groei|groeiing§Dat woord bestaat niet.|gegroeid|groeier',
 'Welk zelfstandig naamwoord hoort bij <b>verbeteren</b>?|verbetering|verbeterd|verbeter|verbeteraar',
 'Welk zelfstandig naamwoord hoort bij <b>kiezen</b>?|keuze|kiezing§Dat woord bestaat niet.|gekozen|kiezer§Dat is de persoon die kiest.',
 'Welk zelfstandig naamwoord hoort bij <b>vergelijken</b>?|vergelijking|vergelijker|vergeleken|vergelijkend',
 'Welk zelfstandig naamwoord hoort bij <b>vertrekken</b>?|vertrek|vertrekking§Dat woord bestaat niet.|vertrokken|vertrekker',
 'Welk zelfstandig naamwoord hoort bij <b>ontwikkelen</b>?|ontwikkeling|ontwikkeld|ontwikkelaar§Dat is de persoon of het bedrijf.|ontwikkelend',
 'Welk zelfstandig naamwoord hoort bij <b>bewijzen</b>?|bewijs|bewijzing§Dat woord bestaat niet.|bewezen|bewijzer',
]);
P({id:'W7.vorming',niv:7,dom:'W',sub:'vorming',naam:'Voorvoegsels uit het Latijn en Grieks (1)',
  uitleg:'Veel schoolwoorden hebben een voorvoegsel uit het Latijn of Grieks: anti- (tegen), inter- (tussen), pre- (voor), post- (na), tele- (ver), auto- (zelf), bio- (leven), micro- (klein).'},[
 'Wat betekent <b>anti</b> in "antivirus"?|tegen|voor|samen|klein',
 'Wat betekent <b>inter</b> in "internationaal"?|tussen|binnen§Dat is intra-.|zonder|na',
 'Wat betekent <b>tele</b> in "telescoop"?|ver|klein§Dat is micro-.|groot|zelf',
 'Wat betekent <b>auto</b> in "autobiografie"?|zelf|auto|leven§Dat is bio-.|schrijven§Dat is grafie.',
 'Wat betekent <b>bio</b> in "biologie"?|leven|aarde§Dat is geo-.|tijd|lichaam',
 'Wat betekent <b>micro</b> in "microscoop"?|klein|groot§Dat is macro-.|ver|licht',
 'Wat betekent <b>post</b> in "postnataal" (na de geboorte)?|na|voor§Dat is pre-.|tijdens|tegen',
 'Wat betekent <b>pre</b> in "prehistorie"?|voor|na§Dat is post-.|tegen|tijdens',
]);
P({id:'W8.vorming',niv:8,dom:'W',sub:'vorming',naam:'Voorvoegsels uit het Latijn en Grieks (2)',
  uitleg:'Meer voorvoegsels: de- (weg, ont-), re- (opnieuw, terug), co-/con- (samen), sub- (onder), super- (boven), trans- (over, door), multi- (veel), mono- (één), poly- (veel).'},[
 'Wat betekent <b>re</b> in "recycling"?|opnieuw|tegen|zonder|veel',
 'Wat betekent <b>co</b> in "coproductie"?|samen|tegen|één|onder',
 'Wat betekent <b>sub</b> in "subtitel"?|onder|boven§Dat is super-.|na|samen',
 'Wat betekent <b>trans</b> in "transport"?|over, naar de andere kant|terug|klein|binnen',
 'Wat betekent <b>multi</b> in "multicultureel"?|veel|één§Dat is mono-.|zonder|tussen',
 'Wat betekent <b>mono</b> in "monoloog"?|één, alleen|twee|veel|samen',
 'Wat betekent <b>de</b> in "demotiveren"?|weg, ontnemen|extra|opnieuw|samen',
 'Wat betekent <b>super</b> in "supermacht"?|boven, groter dan andere|onder|half|zonder',
]);
P({id:'W9.vorming',niv:9,dom:'W',sub:'vorming',naam:'Stammen in vakwoorden: -logie, -cratie, -fobie, -graaf',
  uitleg:'Achtervoegsels uit het Grieks: -logie (leer, wetenschap van), -cratie (bestuur, macht), -fobie (angst voor), -graaf/-grafie (schrijven, tekenen), -scoop (kijken), -meter (meten), -cide (doden).'},[
 'Wat betekent <b>democratie</b> letterlijk?|bestuur door het volk|angst voor het volk|leer van het volk|het volk schrijft',
 'Wat is <b>arachnofobie</b>?|angst voor spinnen|de leer van spinnen§Dat is arachnologie.|liefde voor spinnen|een spinnenweb',
 'Wat bestudeert een <b>psycholoog</b>?|de geest en het gedrag van mensen|het lichaam|de aarde|oude teksten',
 'Wat doet een <b>fotograaf</b>?|beelden vastleggen met licht|licht meten|licht bestuderen|licht maken',
 'Wat is een <b>pesticide</b>?|een middel dat ongedierte doodt|een plantenvoeding|een ziekte van planten|angst voor insecten',
 'Wat is <b>chronologisch</b>?|in de volgorde van de tijd|op alfabet|op belangrijkheid|op grootte',
 'Wat meet een <b>thermometer</b>?|temperatuur|afstand|tijd|druk',
 'Wat is <b>geografie</b>?|aardrijkskunde, de beschrijving van de aarde|de leer van gesteenten|geschiedenis|kaarten tekenen met de hand',
]);
P({id:'W10.vorming',niv:10,dom:'W',sub:'vorming',naam:'Betekenis afleiden uit woorddelen',
  uitleg:'Hak een onbekend woord in delen: voorvoegsel, stam, achtervoegsel. Ken je de delen, dan kun je de betekenis vaak afleiden. Controleer daarna of die betekenis past in de zin.'},[
 'Wat betekent <b>onomkeerbaar</b>?|het kan niet meer worden teruggedraaid|het kan makkelijk worden omgekeerd|het is ondersteboven|het is niet te begrijpen',
 'Wat betekent <b>ondoorgrondelijk</b>?|niet te doorgronden, niet te begrijpen|zonder grond|heel diep|onder de grond',
 'Wat betekent <b>contraproductief</b>?|het werkt juist tegen het doel in|het levert veel op|samen produceren|zonder productie',
 'Wat betekent <b>transatlantisch</b>?|over de Atlantische Oceaan heen|in de Atlantische Oceaan|onder de zee|van één land',
 'Wat betekent <b>onherroepelijk</b>?|niet meer terug te draaien, definitief|nog niet besloten|hardop geroepen|niet te horen',
 'Wat betekent <b>overgevoelig</b>?|te gevoelig|helemaal niet gevoelig|een beetje gevoelig|gevoelig voor kou',
 'Wat betekent <b>wanbeleid</b>?|slecht beleid|nieuw beleid|geen beleid|streng beleid',
 'Wat betekent <b>polyglot</b>?|iemand die veel talen spreekt|iemand die veel reist|een veelhoek|een politicus',
]);
P({id:'W11.vorming',niv:11,dom:'W',sub:'vorming',naam:'Latijnse en Griekse stammen in zakelijke teksten',
  uitleg:'Stammen die je vaak tegenkomt: bene (goed), male (slecht), homo (gelijk), hetero (anders), pseudo (onecht), neo (nieuw), retro (terug), quasi (schijnbaar), eu (goed), dys (slecht, moeilijk).'},[
 'Wat betekent <b>pseudowetenschap</b>?|onechte wetenschap die zich voordoet als echte|nieuwe wetenschap|oude wetenschap|goede wetenschap',
 'Wat betekent <b>homogeen</b>?|gelijksoortig, overal hetzelfde|verschillend|mannelijk|tijdelijk',
 'Wat betekent <b>heterogeen</b>?|ongelijksoortig, gemengd|gelijk§Dat is homogeen.|geheel|tegelijk',
 'Wat betekent <b>retrospectief</b>?|terugblikkend|vooruitkijkend|schuin bekeken|nieuw',
 'Wat betekent <b>quasi-intellectueel</b>?|schijnbaar intellectueel, maar niet echt|heel intellectueel|bijna klaar met studeren|een nieuwe intellectueel',
 'Wat betekent <b>dyslexie</b> letterlijk?|moeite met woorden en lezen|goed kunnen lezen|zonder woorden|snel lezen',
 'Wat betekent <b>benefiet</b>?|een voorstelling waarvan de opbrengst naar een goed doel gaat|een fout|een uitkering|een wedstrijd',
 'Wat betekent <b>neoliberaal</b>?|een nieuwe vorm van liberaal denken|anti-liberaal|oud-liberaal|niet politiek',
]);
P({id:'W12.vorming',niv:12,dom:'W',sub:'vorming',naam:'Precieze betekenisverschillen tussen verwante woorden',
  uitleg:'Verwante woorden lijken op elkaar, maar betekenen iets anders. Let op het achtervoegsel en de context: effectief (het werkt) is iets anders dan efficiënt (zonder verspilling). Let op de spelling: principieel schrijf je zonder trema.'},[
 'Welk woord past? "Het medicijn is ~: het doet wat het moet doen."|effectief|efficiënt§Efficiënt betekent zonder verspilling van tijd of middelen.|affectief|effectvol',
 'Welk woord past? "Hij weigerde ~ om mee te werken aan de dierproef."|principieel|principiëel§Die spelling bestaat niet.|primair|prinselijk',
 'Wat is het verschil? <b>Historisch</b> betekent…|uit of over de geschiedenis|grappig§Dat is humoristisch.|ziekelijk overdreven§Dat is hysterisch.|ouderwets',
 'Welk woord past? "De oorlog had ~ gevolgen voor de economie."|desastreuze|desastre|disastrous§Dat is Engels.|deserteerde',
 'Welk woord past? "Zijn reactie was ~: hij kon er niets aan doen."|onwillekeurig|onwillig§Onwillig betekent: niet bereid.|willekeurig|onvermijdelijk',
 'Welk woord past? "Ze gaf een ~ antwoord: kort en krachtig."|bondig|bondgenoot|gebonden|ingebonden',
 'Wat betekent <b>respectievelijk</b> in: "Anna en Tom zijn respectievelijk 14 en 16."?|in die volgorde: Anna 14, Tom 16|met respect|allebei 14 en 16|ongeveer',
 'Welk woord past? "De regering nam een ~ besluit: alleen voor deze ene keer."|incidenteel|structureel§Structureel betekent juist: blijvend, vast.|accidenteel§Dat betekent: per ongeluk.|individueel',
]);

// ---------- uitdrukkingen en spreekwoorden ----------
P({id:'W3.figuurlijk',niv:3,dom:'W',sub:'figuurlijk',naam:'Uitdrukkingen (1)',
  uitleg:'Een uitdrukking bedoel je niet letterlijk. "Hij heeft het hoog in zijn bol" gaat niet over een bol. Denk aan de situatie waarin je de uitdrukking hoort.'},[
 'Wat betekent: "Ik zit met de handen in het haar"?|ik weet niet wat ik moet doen|ik was mijn haar|ik heb een nieuw kapsel|ik heb het koud',
 'Wat betekent: "Hij is zo trots als een pauw"?|hij is heel trots|hij heeft mooie veren|hij is een vogel|hij is heel bang',
 'Wat betekent: "Ze heeft groene vingers"?|ze kan goed met planten omgaan|ze heeft vieze handen|ze heeft verf op haar handen|ze is jaloers',
 'Wat betekent: "Dat is een eitje"?|dat is heel makkelijk|dat is lekker|dat is breekbaar|dat is klein',
 'Wat betekent: "Hij praat je de oren van het hoofd"?|hij praat heel veel|hij is doof|hij luistert goed|hij doet pijn',
 'Wat betekent: "Hij loopt als een kip zonder kop"?|hij loopt zenuwachtig rond en weet niet wat hij doet|hij heeft geen hoed op|hij loopt heel langzaam|hij is een boer met kippen',
 'Wat betekent: "Ze gaan met de noorderzon vertrekken"?|ze vertrekken stiekem, zonder iets te zeggen|ze gaan naar het noorden|ze gaan op vakantie in de zon|ze vertrekken \'s ochtends vroeg',
 'Wat betekent: "Hij heeft boter op zijn hoofd"?|hij doet zelf wat hij anderen verwijt|hij heeft vet haar|hij heeft honger|hij heeft een ongeluk gehad',
]);
P({id:'W4.figuurlijk',niv:4,dom:'W',sub:'figuurlijk',naam:'Uitdrukkingen (2)',
  uitleg:'Een uitdrukking bedoel je niet letterlijk. Denk aan de situatie waarin je de uitdrukking hoort, en kies de betekenis die dan past.'},[
 'Wat betekent: "Iemand een hart onder de riem steken"?|iemand moed inspreken|iemand een riem geven|iemand opereren|iemand straffen',
 'Wat betekent: "Door de mand vallen"?|ontmaskerd worden|van een fiets vallen|boodschappen laten vallen|struikelen',
 'Wat betekent: "Twee vliegen in één klap slaan"?|met één actie twee dingen bereiken|insecten vangen|heel hard slaan|twee keer proberen',
 'Wat betekent: "De kat uit de boom kijken"?|eerst afwachten hoe iets loopt|een kat redden|naar boven kijken|bang zijn voor katten',
 'Wat betekent: "Iets onder de knie hebben"?|iets goed kunnen|een blessure hebben|iets verstoppen|knielen',
 'Wat betekent: "Op je tenen lopen"?|je uiterste best doen, het is net te zwaar|dansen|stil lopen|pijn aan je voeten hebben',
 'Wat betekent: "Er een punt achter zetten"?|ermee stoppen|een zin afmaken|iets beginnen|een goed cijfer geven',
 'Wat betekent: "Uit je slof schieten"?|ineens boos worden|je schoen verliezen|hard rennen|een doelpunt maken',
]);
P({id:'W5.figuurlijk',niv:5,dom:'W',sub:'figuurlijk',naam:'Spreekwoorden',
  uitleg:'Een spreekwoord is een vaste zin met een les erin. "Oefening baart kunst" betekent: als je veel oefent, word je er goed in.'},[
 'Wat betekent: "Oefening baart kunst"?|als je veel oefent, word je er goed in|kunst maken is moeilijk|kunstenaars oefenen nooit|wie oefent, wordt moe',
 'Wat betekent: "Wie het laatst lacht, lacht het best"?|wie aan het eind wint, heeft het meeste plezier|lachen is gezond|je moet niet lachen|de laatste in de rij wint',
 'Wat betekent: "Beter één vogel in de hand dan tien in de lucht"?|wees blij met wat je zeker hebt|vogels vangen is moeilijk|tien is meer dan één|vogels horen in de lucht',
 'Wat betekent: "Hoge bomen vangen veel wind"?|wie belangrijk is of opvalt, krijgt veel kritiek|het waait altijd bovenin|grote mensen hebben het koud|bomen moet je snoeien',
 'Wat betekent: "Al doende leert men"?|door het te doen, leer je het|je leert alleen uit boeken|wie niets doet, leert veel|doen is beter dan denken',
 'Wat betekent: "Haastige spoed is zelden goed"?|als je te snel werkt, gaat het vaak mis|snel is altijd beter|je moet nooit opschieten|spoed is een ziekte',
 'Wat betekent: "De appel valt niet ver van de boom"?|kinderen lijken vaak op hun ouders|appels vallen recht naar beneden|fruit is gezond|je moet niet ver weggaan',
 'Wat betekent: "Geen nieuws, goed nieuws"?|als je niets hoort, is er waarschijnlijk niets ergs gebeurd|het nieuws is altijd slecht|je moet het nieuws niet kijken|er gebeurt nooit iets',
]);
P({id:'W6.figuurlijk',niv:6,dom:'W',sub:'figuurlijk',naam:'Uitdrukkingen in de krant',
  uitleg:'In kranten en nieuws staan veel uitdrukkingen. Kijk naar het onderwerp van het bericht: welke betekenis past daarbij?'},[
 'Een minister "gooit de handdoek in de ring". Wat doet hij?|hij geeft het op|hij gaat boksen|hij wint|hij gaat douchen',
 'De club "zit in zwaar weer". Wat betekent dat?|het gaat slecht met de club|het regent bij de wedstrijd|ze spelen buiten|ze winnen alles',
 'De politie "tast in het duister". Wat betekent dat?|ze weten nog niet wat er gebeurd is|ze werken \'s nachts|de lampen zijn kapot|ze zoeken in een donkere kelder',
 'De partij "neemt het heft in handen". Wat betekent dat?|ze neemt de leiding|ze pakt een mes|ze stopt ermee|ze wacht af',
 'De voorzitter "legt de vinger op de zere plek". Wat betekent dat?|hij noemt precies het echte probleem|hij doet iemand pijn|hij wijst iemand aan|hij is gewond',
 'Het plan "valt in het water". Wat betekent dat?|het plan gaat niet door|het plan is over water|het plan wordt nat|het plan is een succes',
 'De trainer "staat op de tocht". Wat betekent dat?|hij kan binnenkort ontslagen worden|hij staat in de wind|hij is verkouden|hij is populair',
 'Iemand "heeft een kort lontje". Wat betekent dat?|hij wordt snel boos|hij is klein|hij werkt met vuurwerk|hij is snel klaar',
]);
P({id:'W7.figuurlijk',niv:7,dom:'W',sub:'figuurlijk',naam:'Uitdrukkingen en beeldspraak',
  uitleg:'Beeldspraak vergelijkt iets met iets anders: "Zijn hoofd was een vulkaan" betekent dat hij heel boos was. Zoek wat het beeld en de echte situatie gemeen hebben.'},[
 'Wat bedoelt de schrijver met: "De klas was een kippenhok"?|de klas was erg rumoerig|er zaten kippen in de klas|de klas was vies|de klas was klein',
 'Wat betekent: "Iemand de wind uit de zeilen nemen"?|iemand voor zijn met een argument of actie, zodat de ander geen kans meer heeft|iemand helpen zeilen|het weer voorspellen|iemand afkoelen',
 'Wat betekent: "Ergens geen kaas van gegeten hebben"?|er niets van weten|honger hebben|geen kaas lusten|op dieet zijn',
 'Wat betekent: "De boot afhouden"?|iets uitstellen of tegenhouden, bijvoorbeeld een beslissing|niet willen varen|een boot repareren|zeeziek zijn',
 'Wat bedoelt iemand met: "Mijn geduld is op"?|ik wil niet langer wachten|ik heb geen geld meer|ik ben moe|ik heb honger',
 'Wat betekent: "Iets door de vingers zien"?|iets toelaten, hoewel het niet mag|iets niet goed kunnen zien|iets aanraken|iets verstoppen',
 'Wat betekent: "Het ijs breken"?|een gespannen sfeer doorbreken, bijvoorbeeld bij een eerste kennismaking|schaatsen|iets kapotmaken|het koud hebben',
 'Wat betekent: "Met de mond vol tanden staan"?|niet weten wat je moet zeggen|naar de tandarts moeten|veel eten|lachen',
]);
P({id:'W8.figuurlijk',niv:8,dom:'W',sub:'figuurlijk',naam:'Vaste combinaties en uitdrukkingen',
  uitleg:'Sommige woorden horen vast bij elkaar: je "neemt" een besluit, je "levert" kritiek, je "stelt" een vraag. Een ander werkwoord klinkt fout, ook al is de betekenis duidelijk.'},[
 'Welk werkwoord hoort erbij? "Een besluit ~."|nemen|maken§In het Nederlands neem je een besluit.|doen|geven',
 'Welk werkwoord hoort erbij? "Kritiek ~."|leveren|maken|doen|zeggen',
 'Welk werkwoord hoort erbij? "Een vraag ~."|stellen|maken|doen§Je doet een voorstel, maar je stelt een vraag.|leggen',
 'Welk werkwoord hoort erbij? "Een beroep ~ op iemand."|doen|maken|stellen|leggen',
 'Welk werkwoord hoort erbij? "Rekening ~ met iets."|houden|nemen|maken|geven',
 'Welk werkwoord hoort erbij? "Aandacht ~ aan iets."|besteden|geven aan§Je geeft aandacht, maar je besteedt aandacht aan iets.|maken|nemen',
 'Welk werkwoord hoort erbij? "Een rol ~."|spelen|doen|maken|houden',
 'Wat betekent: "Ergens een stokje voor steken"?|ervoor zorgen dat iets niet (meer) gebeurt|iets stevig vastmaken|een wandeling maken|iemand helpen',
]);
P({id:'W9.figuurlijk',niv:9,dom:'W',sub:'figuurlijk',naam:'Beeldspraak en stijlfiguren',
  uitleg:'Stijlfiguren: een vergelijking (zo sterk als een beer), een metafoor (hij is een beer), een personificatie (de wind fluit), een overdrijving (ik heb het al duizend keer gezegd) en een understatement (dat was niet heel slim, voor iets heel doms).'},[
 'Welke stijlfiguur is: "De zon lachte ons toe"?|personificatie|vergelijking§Bij een vergelijking staat er "als" of "zoals".|overdrijving|understatement',
 'Welke stijlfiguur is: "Ik heb je al duizend keer gezegd…"?|overdrijving|metafoor|personificatie|understatement',
 'Welke stijlfiguur is: "Hij is zo sterk als een beer"?|vergelijking|metafoor§Bij een metafoor ontbreekt "als".|personificatie|eufemisme',
 'Welke stijlfiguur is: "Zij is een wandelende encyclopedie"?|metafoor|vergelijking§Er staat geen "als" of "zoals".|overdrijving|personificatie',
 'Welke stijlfiguur is: "Dat was niet geheel ongevaarlijk" (over een heel riskante stunt)?|understatement|overdrijving|vergelijking|metafoor',
 'Welke stijlfiguur is: "De stad slaapt nog"?|personificatie|understatement|vergelijking|eufemisme',
 'Wat is een <b>eufemisme</b>?|een verzachtende omschrijving, zoals "ontslapen" voor "doodgaan"|een overdrijving|een vergelijking met "als"|een herhaling',
 'Welke stijlfiguur is: "Het regende pijpenstelen"?|overdrijving (en vaste uitdrukking)|understatement|personificatie|vergelijking',
]);
P({id:'W10.figuurlijk',niv:10,dom:'W',sub:'figuurlijk',naam:'Ironie, sarcasme en toon',
  uitleg:'Bij ironie zeg je het omgekeerde van wat je bedoelt; de context laat zien wat je echt bedoelt. Sarcasme is scherpe, kwetsende ironie. Let op de situatie en de toon.'},[
 'Na een 3 voor de toets zegt Tim: "Nou, daar kan ik trots op zijn." Wat bedoelt hij?|hij is helemaal niet trots, het is ironie|hij is echt trots|hij is blij met zijn cijfer|hij vindt de toets makkelijk',
 'Wat is het verschil tussen ironie en sarcasme?|sarcasme is scherpe, kwetsende ironie|ironie is altijd gemeen|sarcasme is een vorm van overdrijving|er is geen verschil',
 'Een column over een file begint met: "Wat een heerlijke start van de dag." Welke toon is dit?|ironisch|zakelijk|enthousiast|neutraal',
 'In een recensie staat: "De film duurt drie uur, maar het voelt als zes." Wat vindt de recensent?|de film is te lang en saai|de film is spannend|de film duurt zes uur|de film is kort',
 'Wat betekent "met een korreltje zout nemen"?|iets niet helemaal letterlijk of serieus nemen|iets lekkerder maken|iets precies volgen|iets weggooien',
 'Een politicus noemt een bezuiniging "een herschikking van middelen". Wat doet hij?|hij gebruikt een verzachtende omschrijving (eufemisme)|hij overdrijft|hij is ironisch|hij geeft een definitie',
 'Wat is een <b>retorische vraag</b>?|een vraag waarop je geen antwoord verwacht, om iets te benadrukken|een moeilijke vraag|een vraag in een toets|een vraag aan een politicus',
 '"Gelukkig hebben we nog geen gebrek aan regels", schrijft de columnist over alle nieuwe regels. Welke toon?|ironisch, hij vindt het te veel regels|blij met de regels|neutraal|verdrietig',
]);
P({id:'W11.figuurlijk',niv:11,dom:'W',sub:'figuurlijk',naam:'Uitdrukkingen in betogen en columns',
  uitleg:'Schrijvers van betogen en columns gebruiken uitdrukkingen om hun mening kracht bij te zetten. Begrijp je de uitdrukking, dan begrijp je vaak het standpunt.'},[
 'Wat betekent: "Dat is water naar de zee dragen"?|iets doen wat geen zin heeft, omdat er al genoeg van is|de zee schoonmaken|een zware klus|heel nuttig werk',
 'Wat betekent: "Het kind met het badwater weggooien"?|met het slechte ook het goede weggooien|een kind in bad doen|opruimen|een fout herstellen',
 'Wat betekent: "Iets op de lange baan schuiven"?|iets uitstellen|iets snel doen|iets op een rij zetten|iets ver weg brengen',
 'Wat betekent: "Spijkers op laag water zoeken"?|kritiek hebben op kleinigheden|iets onmogelijks zoeken|vissen|zuinig zijn',
 'Wat betekent: "De bal ligt bij de regering"?|de regering moet nu actie ondernemen|de regering speelt voetbal|de regering heeft gewonnen|de regering heeft niets te doen',
 'Wat betekent: "Iets met de mantel der liefde bedekken"?|een fout vergeven en er niet meer over praten|iets warm houden|iets verstoppen voor een geliefde|iets mooi inpakken',
 'Wat betekent: "Een storm in een glas water"?|veel ophef over iets kleins|een groot probleem|slecht weer|een ongeluk',
 'Wat betekent: "Roomser dan de paus zijn"?|strenger in de leer zijn dan nodig|heel gelovig zijn|de baas spelen|naar Rome gaan',
]);
P({id:'W12.figuurlijk',niv:12,dom:'W',sub:'figuurlijk',naam:'Toespelingen en klassieke beelden',
  uitleg:'Schrijvers verwijzen vaak naar bekende verhalen uit de Bijbel, de oudheid of de geschiedenis. Ken je het verhaal, dan begrijp je de verwijzing: een "pyrrusoverwinning" is een overwinning die zoveel kost dat het bijna een nederlaag is.'},[
 'Wat is een <b>pyrrusoverwinning</b>?|een overwinning die zoveel kost dat het bijna een verlies is|een grote, makkelijke overwinning|een overwinning met vuur|een overwinning in de oudheid',
 'Wat betekent: "Een paard van Troje"?|iets wat onschuldig lijkt, maar schade aanricht van binnenuit|een groot cadeau|een oorlogspaard|een sterke verdediging',
 'Wat betekent: "Zijn Waterloo vinden"?|definitief verslagen worden|een stad ontdekken|een overwinning behalen|verhuizen',
 'Wat betekent: "Een sisyfusarbeid"?|zwaar werk dat nooit af komt|een heel snelle klus|werk voor de goden|vrijwilligerswerk',
 'Wat betekent: "Zijn handen in onschuld wassen"?|zeggen dat je nergens verantwoordelijk voor bent|je handen schoonmaken|een eed afleggen|iets bekennen',
 'Wat betekent: "Een achilleshiel"?|een zwakke plek|een blessure aan de voet|een sterke kant|een held',
 'Wat betekent: "Tussen Scylla en Charybdis"?|moeten kiezen tussen twee kwaden|op zee varen|tussen twee vrienden staan|een makkelijke keuze hebben',
 'Wat betekent: "De doos van Pandora openen"?|een reeks problemen veroorzaken die je niet meer kunt stoppen|een cadeau uitpakken|een geheim ontdekken|iets moois vinden',
]);

// ---------- schooltaal en vaktaal ----------
P({id:'W4.schooltaal',niv:4,dom:'W',sub:'schooltaal',naam:'Woorden in opdrachten (1)',
  uitleg:'In opdrachten staan woorden die precies zeggen wat je moet doen: noem (alleen opschrijven), beschrijf (vertellen hoe iets is), vergelijk (overeenkomsten en verschillen), leg uit (waarom of hoe).'},[
 'De opdracht is: "<b>Noem</b> drie dieren uit de tekst." Wat doe je?|je schrijft drie dieren op, zonder uitleg|je legt uit waarom het dieren zijn|je tekent drie dieren|je vergelijkt de dieren',
 'De opdracht is: "<b>Vergelijk</b> een kat en een hond." Wat doe je?|je zegt wat hetzelfde en wat anders is|je zegt welke het leukst is|je beschrijft alleen de kat|je telt de poten',
 'De opdracht is: "<b>Leg uit</b> waarom het ijs smelt." Wat doe je?|je vertelt de reden, met "omdat" of "doordat"|je schrijft alleen "het smelt"|je tekent ijs|je noemt drie soorten ijs',
 'De opdracht is: "<b>Beschrijf</b> de hoofdpersoon." Wat doe je?|je vertelt hoe de hoofdpersoon is en eruitziet|je noemt alleen de naam|je zegt of je hem aardig vindt|je vergelijkt hem met jezelf',
 'De opdracht is: "<b>Onderstreep</b> de werkwoorden." Wat doe je?|je zet een streep onder de werkwoorden|je schrijft de werkwoorden over|je streept de werkwoorden door|je omcirkelt de zelfstandige naamwoorden',
 'De opdracht is: "<b>Orden</b> de zinnen." Wat doe je?|je zet de zinnen in de goede volgorde|je schrijft de zinnen netjes over|je streept foute zinnen door|je telt de zinnen',
 'De opdracht is: "<b>Vat samen</b>." Wat doe je?|je schrijft kort het belangrijkste op|je schrijft alles over|je geeft je mening|je bedenkt een titel',
 'De opdracht is: "<b>Voorspel</b> wat er gebeurt." Wat doe je?|je bedenkt wat er waarschijnlijk hierna komt|je vertelt wat er al gebeurd is|je zoekt het op in de tekst|je schrijft een einde dat je leuk vindt',
]);
P({id:'W5.schooltaal',niv:5,dom:'W',sub:'schooltaal',naam:'Woorden in opdrachten (2)',
  uitleg:'Let op de opdrachtwoorden: verklaar (geef de oorzaak), toon aan (bewijs het), licht toe (geef extra uitleg of een voorbeeld), beargumenteer (geef redenen voor je mening).'},[
 'De opdracht is: "<b>Verklaar</b> waarom het water stijgt." Wat doe je?|je geeft de oorzaak|je beschrijft hoe hoog het water staat|je geeft je mening|je noemt een voorbeeld',
 'De opdracht is: "<b>Licht toe</b>." Wat doe je?|je geeft extra uitleg, bijvoorbeeld met een voorbeeld|je doet het licht aan|je vat kort samen|je antwoordt met ja of nee',
 'De opdracht is: "<b>Beargumenteer</b> je antwoord." Wat doe je?|je geeft redenen waarom je dat vindt|je schrijft alleen je antwoord op|je herhaalt de vraag|je zoekt de betekenis op',
 'De opdracht is: "<b>Toon aan</b> dat de schrijver overdrijft." Wat doe je?|je laat met een voorbeeld uit de tekst zien dat het zo is|je zegt dat je het eens bent|je schrijft een nieuwe tekst|je noemt de titel',
 'De opdracht is: "<b>Citeer</b> de zin waaruit dat blijkt." Wat doe je?|je schrijft de zin letterlijk over, tussen aanhalingstekens|je zegt het in je eigen woorden|je noemt het nummer van de alinea|je vat de tekst samen',
 'De opdracht is: "<b>Formuleer</b> een onderzoeksvraag." Wat doe je?|je schrijft een duidelijke vraag op die je wilt onderzoeken|je zoekt het antwoord op|je schrijft een conclusie|je maakt een tabel',
 'De opdracht is: "<b>Geef aan</b> in welke alinea dat staat." Wat doe je?|je noemt het nummer van de alinea|je schrijft de alinea over|je legt uit waarom|je geeft je mening',
 'De opdracht is: "<b>Concludeer</b>." Wat doe je?|je trekt een eindoordeel uit de gegevens|je stelt een nieuwe vraag|je herhaalt de inleiding|je somt alle gegevens op',
]);
P({id:'W6.schooltaal',niv:6,dom:'W',sub:'schooltaal',naam:'Vaktaal bij teksten',
  uitleg:'Bij lezen en schrijven horen vaste begrippen: alinea, kernzin, inleiding, kern, slot, tussenkopje, bron, tekstsoort.'},[
 'Wat is een <b>tussenkopje</b>?|een korte titel boven een deel van de tekst|de eerste zin van de tekst|de naam van de schrijver|de laatste zin',
 'Wat is een <b>kernzin</b>?|de zin met de belangrijkste informatie van een alinea|de eerste zin van de tekst|de langste zin|een zin met een vraag',
 'Wat is de <b>inleiding</b> van een tekst?|het begin, waarin staat waar de tekst over gaat|het belangrijkste deel|het einde|de titel',
 'Wat is een <b>bron</b>?|de plek waar informatie vandaan komt|een plaatje bij de tekst|een moeilijk woord|de conclusie',
 'Wat is een <b>alinea</b>?|een stukje tekst over één deelonderwerp|een hoofdstuk|een zin|de titel',
 'Wat is het <b>slot</b> van een tekst?|het einde, vaak met een conclusie of samenvatting|het middendeel|de inleiding|de bronnenlijst',
 'Wat is een <b>bijschrift</b>?|een korte tekst bij een foto of afbeelding|een tekst in de kantlijn|een voetnoot|een handtekening',
 'Wat is de <b>hoofdgedachte</b>?|het belangrijkste wat de schrijver wil zeggen|het onderwerp in één woord|de eerste zin|de titel',
]);
P({id:'W7.schooltaal',niv:7,dom:'W',sub:'schooltaal',naam:'Woorden uit zaakvakken',
  uitleg:'In aardrijkskunde, geschiedenis en biologie staan woorden die je ook in gewone teksten tegenkomt: bron, periode, kenmerk, ontwikkeling, factor.'},[
 'Wat is een <b>kenmerk</b>?|een eigenschap waaraan je iets herkent|een merk van kleding|een teken op een kaart|een cijfer',
 'Wat is een <b>periode</b>?|een tijdvak|een plek|een gebeurtenis|een persoon',
 'Wat betekent <b>factor</b> in: "Het weer is een belangrijke factor"?|iets wat meetelt of invloed heeft|een fabriek|een getal|een persoon',
 'Wat is een <b>legenda</b> bij een kaart?|de uitleg van de tekens en kleuren|een sage|de titel van de kaart|de schaal',
 'Wat betekent <b>gemiddeld</b>?|in het midden, als je alles samen deelt|het hoogste|het meest voorkomend|het laagste',
 'Wat is een <b>conclusie</b>?|wat je uit de gegevens afleidt|een vraag|een bron|een begin',
 'Wat is een <b>tijdlijn</b>?|een lijn waarop gebeurtenissen in volgorde van tijd staan|een klok|een rooster|een kaart',
 'Wat betekent <b>ontwikkeling</b>?|hoe iets in de loop van de tijd verandert|een foto afdrukken|een uitvinding|een probleem',
]);
P({id:'W8.schooltaal',niv:8,dom:'W',sub:'schooltaal',naam:'Woorden voor tekstanalyse',
  uitleg:'Bij tekstanalyse gebruik je vaste begrippen: tekstdoel, doelgroep, tekstsoort, standpunt, argument, tekstverband.'},[
 'Wat is de <b>doelgroep</b> van een tekst?|de lezers voor wie de tekst bedoeld is|de schrijver|het onderwerp|het doel',
 'Wat is het <b>tekstdoel</b>?|waarom de schrijver de tekst schreef|het onderwerp|de titel|de lengte',
 'Wat is een <b>standpunt</b>?|een mening die de schrijver verdedigt|een feit|een bron|een samenvatting',
 'Wat is een <b>betoog</b>?|een tekst waarin de schrijver de lezer wil overtuigen|een verhaal|een uitleg zonder mening|een gedicht',
 'Wat is een <b>uiteenzetting</b>?|een tekst die iets uitlegt|een tekst die wil overtuigen|een tekst die wil vermaken|een instructie',
 'Wat is een <b>tekstverband</b>?|de manier waarop zinnen of alinea\'s met elkaar samenhangen|een lijst bronnen|een titel|de lengte van een tekst',
 'Wat is <b>objectief</b> schrijven?|zonder je eigen mening, alleen feiten|met veel emotie|kort schrijven|voor kinderen schrijven',
 'Wat is een <b>recensie</b>?|een beoordeling van een boek, film of voorstelling|een samenvatting|een nieuwsbericht|een advertentie',
]);
P({id:'W9.schooltaal',niv:9,dom:'W',sub:'schooltaal',naam:'Begrippen bij argumentatie',
  uitleg:'Bij argumentatie: standpunt (wat vind je), argument (waarom), tegenargument (wat zeggen anderen), weerlegging (waarom klopt dat tegenargument niet), onderbouwing (bewijs of voorbeeld).'},[
 'Wat is een <b>weerlegging</b>?|een reactie die laat zien dat een tegenargument niet klopt|een herhaling van je standpunt|een tegenargument|een bron',
 'Wat is een <b>tegenargument</b>?|een argument tegen het standpunt|een argument vóór het standpunt|een voorbeeld|een conclusie',
 'Wat is <b>onderbouwing</b>?|bewijs, voorbeelden of cijfers die een argument steunen|de titel|een mening|een tegenargument',
 'Wat is een <b>stelling</b>?|een bewering waarover je kunt discussiëren|een feit|een vraag|een samenvatting',
 'Wat is een <b>drogreden</b>?|een argument dat overtuigend lijkt, maar niet deugt|een sterk argument|een tegenargument|een conclusie',
 'Wat is een <b>hoofdargument</b>?|een argument dat het standpunt direct ondersteunt|een argument voor een argument|een voorbeeld|een tegenargument',
 'Wat is een <b>subargument</b>?|een argument dat een ander argument ondersteunt|het belangrijkste argument|het standpunt|de conclusie',
 'Wat is een <b>betoog</b> volgens de vaste opbouw?|inleiding met standpunt, argumenten en weerlegging, slot met conclusie|alleen argumenten|een verhaal met een les|een rij feiten',
]);
P({id:'W10.schooltaal',niv:10,dom:'W',sub:'schooltaal',naam:'Abstracte begrippen in zakelijke teksten',
  uitleg:'Zakelijke en wetenschappelijke teksten gebruiken abstracte woorden: aspect, criterium, factor, implicatie, premisse, conclusie. Vervang het woord in gedachten door een eenvoudiger woord en kijk of de zin dan klopt.'},[
 'Welk woord past? "Een belangrijk ~ bij de beoordeling is de originaliteit."|criterium|crisis|criticus|critica',
 'Welk woord past? "Een ~ van het nieuwe beleid is dat scholen meer zelf beslissen."|implicatie|applicatie|complicatie§Een complicatie is een probleem dat erbij komt.|replicatie',
 'Welk woord past? "De onderzoekers stellen een ~ op die ze daarna testen."|hypothese|synthese|prothese|antithese',
 'Welk woord past? "Het onderzoek is ~: er zijn veel mensen ondervraagd en de cijfers zijn geteld."|kwantitatief|kwalitatief§Kwalitatief onderzoek gaat juist om meningen en ervaringen, niet om aantallen.|kwalijk|kwadratisch',
 'Welk woord past? "Een ~ is een samenvattende eindconclusie van verschillende standpunten."|synthese|analyse§Bij een analyse haal je iets juist uit elkaar.|hypothese|parafrase',
 'Wat is een <b>parafrase</b>?|een weergave van een tekst in je eigen woorden|een letterlijk citaat|een tegenargument|een samenvatting van één zin',
 'Welk woord past? "Hij nam een ~ standpunt in: hij koos voor geen van beide partijen."|neutraal|natuurlijk|nationaal|negatief',
 'Wat betekent <b>relevant</b>?|van belang voor de vraag of het onderwerp|nieuw|moeilijk|waar',
]);
P({id:'W11.schooltaal',niv:11,dom:'W',sub:'schooltaal',naam:'Begrippen bij onderzoek en bronnen',
  uitleg:'Bij bronnenonderzoek: betrouwbaar (klopt het?), representatief (geldt het voor de hele groep?), valide (meet je wat je wilt meten?), primair (eigen onderzoek) en secundair (bewerkt door een ander).'},[
 'Wat betekent <b>representatief</b> bij een onderzoek?|de groep die is onderzocht lijkt op de hele groep waarover je iets wilt zeggen|het onderzoek is mooi gepresenteerd|het onderzoek is duur|het onderzoek is nieuw',
 'Wat is een <b>primaire bron</b>?|een bron uit de tijd of van de persoon zelf, zoals een dagboek of eigen meting|een schoolboek|een samenvatting op internet|een krantenartikel over een onderzoek',
 'Wat is een <b>secundaire bron</b>?|een bron die informatie van anderen beschrijft of bewerkt|een ooggetuigenverslag|een foto|eigen metingen',
 'Wat betekent <b>valide</b>?|je meet echt wat je wilt meten|de meting is duur|de meting is snel|de meting is nieuw',
 'Wat betekent <b>steekproef</b>?|een deel van de groep dat je onderzoekt om iets over de hele groep te zeggen|een proef met een mes|de hele groep|een experiment in een lab',
 'Wat is <b>bronvermelding</b>?|aangeven waar je informatie vandaan hebt|een lijst moeilijke woorden|de inhoudsopgave|de samenvatting',
 'Wat is <b>plagiaat</b>?|tekst van een ander gebruiken zonder te zeggen van wie hij is|een citaat met bron|een samenvatting|een eigen tekst',
 'Wat betekent <b>significant</b> in een onderzoek?|het verschil is zo groot dat het waarschijnlijk geen toeval is|het verschil is klein|het onderzoek is belangrijk|het resultaat is fout',
]);
P({id:'W12.schooltaal',niv:12,dom:'W',sub:'schooltaal',naam:'Academisch taalgebruik',
  uitleg:'In wetenschappelijke teksten staan woorden die een precieze functie hebben: derhalve (daarom), evenwel (toch), daarentegen (juist tegenovergesteld), mitsdien (dus), ofschoon (hoewel), teneinde (om te).'},[
 'Wat betekent <b>derhalve</b>?|daarom|toch|hoewel|bovendien',
 'Wat betekent <b>evenwel</b>?|toch, echter|daarom|ook|bijvoorbeeld',
 'Wat betekent <b>daarentegen</b>?|juist tegenovergesteld|daarom|bovendien|daarna',
 'Wat betekent <b>ofschoon</b>?|hoewel|omdat|zodat|daarom',
 'Wat betekent <b>teneinde</b>?|om te, met als doel|uiteindelijk|tot het einde|bovendien',
 'Wat betekent <b>enerzijds… anderzijds</b>?|aan de ene kant… aan de andere kant|eerst… daarna|omdat… daarom|ook… ook',
 'Wat betekent <b>mitsdien</b>?|dus, daarom|mits, op voorwaarde dat|evenwel|daarentegen',
 'Wat betekent <b>niettemin</b>?|toch, ondanks dat|daarom|niet meer|evenmin',
]);

// ===== Spelling: klanken, spellingregels, werkwoordspelling, leestekens en leenwoorden, Niveau 1 t/m 12 =====
// Didactiek: spelling is grotendeels regelgestuurd. Elke categorie heeft een vaste denkstap (klanken luisteren, klappen in
// klankgroepen, verlengen, 't kofschip, het onderwerp zoeken). De leerling schrijft het woord zelf (dictee, productief),
// de meerkeuzevorm ("welk woord is goed geschreven?") dient voor de flits en het herkennen van woordbeelden.
// Werkwoordspelling volgt het stappenplan (onderwerp → persoonsvorm → tijd → regel) en wordt pas na de basis gemengd aangeboden.
const sp=(id,niv,sub,naam,cat,regels,extra={})=>SP(Object.assign({id,niv,dom:'S',sub,naam},extra),cat,regels);
const S_=(id,niv,sub,naam,uitleg,extra={})=>{ if(uitleg&&typeof uitleg==='object'){ extra=uitleg; uitleg='' } return Object.assign({id,niv,dom:'S',sub,naam},uitleg?{uitleg}:{},extra) };

// ---------- categorieën ----------
const KAT={
  KLANK:{uitleg:'Zeg het woord langzaam en luister naar elke klank. Voor elke klank schrijf je de letter(s). Een korte klank schrijf je met één letter (kat, vis), een lange klank in een kort woord met twee letters (kaas, boom, vuur).',
    fb:(v,x)=>`Luister nog eens goed: ${v.w}. Hoor je een korte of een lange klank?`,tag:'klank'},
  GROEP:{uitleg:'Sommige klanken schrijf je met twee letters samen: oe, ie, ui, eu, ei, ij, ou, au. Die letters horen bij elkaar. Zeg het woord en luister welke klank je hoort.',
    fb:(v,x)=>`In ${v.w} hoor je de klank ${v.extra}. Die schrijf je als ${v.extra}.`,tag:'klank'},
  CLUSTER:{uitleg:'Let op klanken die je met meer letters schrijft: sch (schoen), ng (zingen), nk (bank), cht (lucht), aai, ooi, oei, eeuw, ieuw.',
    fb:(v,x)=>`Luister naar de klank: in ${v.w} schrijf je ${v.extra}.`,tag:'klank'},
  VERDUBBEL:{uitleg:'Klap het woord in klankgroepen. Eindigt een klankgroep op een <b>korte</b> klank, dan verdubbel je de medeklinker: bom-men, kat-ten. Eindigt een klankgroep op een <b>lange</b> klank, dan schrijf je die met één letter: bo-men, ra-men.',
    fb:(v,x)=>`Klap het woord: ${v.extra}. ${/(.)\1/.test(v.w.replace(/aa|ee|oo|uu/g,''))?'De eerste klankgroep heeft een korte klank, dus een dubbele medeklinker.':'De eerste klankgroep eindigt op een lange klank, dus één letter.'}`,tag:'klankgroep',
    stappen:v=>[st(`Klap het woord in klankgroepen: ${v.extra}.`),st(/(.)\1/.test(v.w.replace(/aa|ee|oo|uu/g,''))?'De eerste klankgroep heeft een korte klank: dubbele medeklinker.':'De eerste klankgroep eindigt op een lange klank: één letter.'),st('Dus: {?}',v.w)],
    waarom:{vraag:'Waarom schrijf je bomen met één o?',opties:['De klankgroep bo- eindigt op een lange klank: dan schrijf je één letter.','Omdat het meervoud is.','Omdat je de o kort uitspreekt.']}},
  VERLENG:{uitleg:'Hoor je aan het eind een t, maar twijfel je tussen d en t (of b en p)? Maak het woord langer: hond → honden, dus hond met d. Kat → katten, dus kat met t.',
    fb:(v,x)=>`Maak het woord langer: ${v.extra}. Dan hoor je welke letter het is.`,tag:'klank',
    stappen:v=>[st('Je hoort een t aan het eind. Is het een d of een t?'),st('Maak het woord langer: {?}',v.extra),st('Dus: {?}',v.w)],
    waarom:{vraag:'Hoe weet je of hond met een d of een t eindigt?',opties:['Maak het woord langer: honden. Dan hoor je een d.','Je hoort aan het eind een t, dus een t.','Je zoekt het onderwerp van de zin.']}},
  WEET:{uitleg:'Bij ei/ij, au/ou en g/ch is er geen regel: je hoort hetzelfde. Dit zijn weetwoorden. Onthoud het woordbeeld: schrijf het woord, bedek het, schrijf het opnieuw en controleer. Een ezelsbruggetje helpt ook.',
    fb:(v,x)=>`${v.w} is een weetwoord: dat moet je onthouden.${v.extra?' Tip: '+v.extra.charAt(0).toLowerCase()+v.extra.slice(1):''}`,tag:'klank'},
  IG:{uitleg:'Je hoort -uh, maar schrijft het anders. Aan het eind klinkt -ig als -uhg (gezellig), -lijk als -luhk (vrolijk) en -isch als -ies (logisch). Een woord op -ig krijgt nooit een -ch aan het eind.',
    fb:(v,x)=>`Het einde klinkt anders dan je het schrijft. ${/^-/.test(v.extra)?'Je schrijft '+v.extra:v.extra}`,tag:'klank'},
  TUSSEN:{uitleg:'Tussen-n: schrijf -en- als het eerste deel een meervoud op alleen -en heeft (pannen → pannenkoek, boeken → boekenkast). Heeft het eerste deel ook of alleen een meervoud op -s, of is er geen meervoud? Dan -e- (rijstebrij) of niets. Uitzonderingen onthoud je: zonnebril, Koninginnedag.',
    fb:(v,x)=>`${v.extra}`,tag:'tussenn'},
  LEEN:{uitleg:'Leenwoorden komen uit een andere taal en houden vaak hun eigen spelling: cadeau (Frans), computer (Engels), taxi. Leer het woordbeeld en let op de letters die je anders hoort: c, x, y, eau, ou, ch.',
    fb:(v,x)=>`${v.w} is een leenwoord.${v.extra?' '+v.extra:''} Onthoud het woordbeeld.`,tag:'klank'},
  LASTIG:{uitleg:'Bij lastige woorden helpt het om het woord in stukjes te verdelen en te kijken waar het vandaan komt (onmiddellijk = on + middel + lijk). Let op dubbele letters, trema en woorden die vaak fout gaan.',
    fb:(v,x)=>`De goede spelling is ${v.w}.${v.extra?' '+v.extra:''}`,tag:'klank'},
};

// ---------- Niveau 1 (groep 3) ----------
sp('S1.klanken',1,'klanken','Korte en lange klanken',KAT.KLANK,[
 'kat|De ~ slaapt op de bank.|kaat,kad','vis|De ~ zwemt in de kom.|viis,fiss','boom|In de tuin staat een hoge ~.|bomm,boum','maan|De ~ schijnt in de nacht.|mann,maam',
 'roos|Mama krijgt een rode ~.|ross,roz','pen|Ik schrijf met een ~.|penn,pem','bus|We gaan met de ~ naar opa.|buus,buss','zon|De ~ schijnt.|zonn,zom',
 'vuur|Het ~ is heel heet.|vur,fuur','been|Ik heb pijn aan mijn ~.|benn,beem','bel|De ~ gaat: de school begint.|beel,beil','kaas|Ik eet een broodje ~.|kass,kaaz',
 'mes|Snijd het brood met een ~.|mehs,mez','peer|Ik eet een ~.|pehr,peir'],{flits:true});
sp('S1.klankgroepen',1,'klanken','oe, ie, ui, eu, ei en ou',KAT.GROEP,[
 'boek|Ik lees een ~.|buuk,boak|oe','vies|Mijn handen zijn ~.|viez,viess|ie','huis|Ons ~ is groot.|hois,huiz|ui','neus|Ik snuit mijn ~.|nus,nees|eu',
 'koe|De ~ staat in de wei.|koeh,koo|oe','muis|De kat vangt een ~.|mois,muus|ui','vier|Ik ben ~ jaar.|vir,viir|ie','deur|Doe de ~ dicht.|dur,duer|eu',
 'goud|De ring is van ~.|gaud,gowd|ou','geit|De ~ eet gras.|geid,geet|ei','tuin|We spelen in de ~.|tun,toin|ui','soep|Ik eet ~ met een lepel.|suep,soop|oe',
 'brief|Ik schrijf een ~ aan oma.|brif,breef|ie','fout|Dat is een ~.|fauwt,fowt|ou']);
P(S_('S1.leestekens',1,'leestekens','Hoofdletter en punt','Een zin begint met een hoofdletter en eindigt met een punt. Een naam begint ook altijd met een hoofdletter: Sam, Lisa, Utrecht.',{flits:true,tag:'hoofdletter'}),[
 'Welke zin is goed geschreven?|Ik ga naar school.|ik ga naar school.§Een zin begint met een hoofdletter.|Ik ga naar school§Aan het eind van een zin staat een punt.',
 'Welke zin is goed geschreven?|De kat is zwart.|de kat is zwart.§Een zin begint met een hoofdletter.|De kat is zwart§Vergeet de punt niet.',
 'Welke zin is goed geschreven?|Sam heeft een hond.|sam heeft een hond.§Sam is een naam en staat vooraan: hoofdletter.|Sam heeft een Hond.§Hond is geen naam.',
 'Welk woord krijgt een hoofdletter?|Lisa|fiets§Fiets is geen naam.|boom§Boom is geen naam.|blij',
 'Welke zin is goed geschreven?|Ik zie Noor.|Ik zie noor.§Noor is een naam: hoofdletter.|ik zie Noor.§Een zin begint met een hoofdletter.',
 'Welk woord krijgt een hoofdletter?|Amsterdam|stad§Stad is geen naam.|huis|straat',
 'Welke zin is goed geschreven?|We spelen buiten.|We spelen buiten§Vergeet de punt niet.|we spelen buiten.§Hoofdletter vooraan.',
 'Welk woord krijgt een hoofdletter?|Noor|meisje§Meisje is geen naam.|juf§Juf is geen naam.|school',
 'uitleg:Een zin: hoofdletter vooraan, punt achteraan. Namen van mensen, dieren en plaatsen krijgen een hoofdletter.']);

// ---------- Niveau 2 (groep 4) ----------
sp('S2.clusters',2,'klanken','sch, ng, nk en cht',KAT.CLUSTER,[
 'schoen|Ik strik mijn ~.|sgoen,shoen|sch','school|We gaan naar ~.|sgool,skool|sch','bank|Ik zit op de ~.|bangk,banq|nk','zingen|We ~ een lied.|zinggen,ziengen|ng',
 'lucht|De ~ is blauw.|lugt,luch|cht','ring|Ze draagt een ~.|ringg,rieng|ng','drinken|Ik wil iets ~.|drinkken,drienken|nk','licht|Doe het ~ aan.|ligd,lich|cht',
 'schaap|Het ~ zegt mèèh.|sgaap,schaab|sch','koning|De ~ woont in een paleis.|konink,konieng|ng','denken|Ik moet even ~.|dengen,dinken|nk','nacht|In de ~ slaap ik.|nagt,nach|cht',
 'slang|De ~ kruipt door het gras.|slangg,slangk|ng','schrijven|Ik kan al ~.|sgrijven,schreiven|sch']);
sp('S2.klankgroepen',2,'klanken','aai, ooi, oei, eeuw, ieuw en uw',KAT.CLUSTER,[
 'haai|Een ~ heeft scherpe tanden.|haay,haaj|aai','mooi|Wat een ~ tekening!|moi,mooj|ooi','groei|Die plant ~t snel.|groi,groej|oei','sneeuw|In de winter valt er ~.|sneuw,sneew|eeuw',
 'nieuw|Ik heb een ~e fiets.|niew,nuw|ieuw','duw|Geef me geen ~.|duuw,du|uw','draai|Ik maak een ~ op de wip.|drai,dray|aai','kooi|De vogel zit in een ~.|koy,kooj|ooi',
 'leeuw|De ~ is de koning van de dieren.|leuw,leew|eeuw','koei|Ik heb een ~ op mijn arm.|koeij,koej|oei','zaaien|We gaan zaadjes ~.|zaien,zajen|aai','ruw|Het hout is ~.|ruuw,ru|uw']);
P(S_('S2.hoofdletters',2,'leestekens','Vraagteken, uitroepteken en namen','Een vraag eindigt met een vraagteken: Kom je spelen? Een zin die je hard roept, bijvoorbeeld als je schrikt, eindigt met een uitroepteken: Pas op! Namen van mensen, dieren, plaatsen en straten krijgen een hoofdletter.',{flits:true,tag:'hoofdletter'}),[
 'Welk teken hoort aan het eind? <i>Kom je bij mij spelen</i>|?|.§Het is een vraag: vraagteken.|!|,',
 'Welk teken hoort aan het eind? <i>Pas op, de pan is heet</i>|!|?§Het is geen vraag.|,|:',
 'Welk teken hoort aan het eind? <i>Hoe oud ben jij</i>|?|.§Het is een vraag: vraagteken.|!|,',
 'Welk teken hoort aan het eind? <i>Ik eet een appel</i>|.|?§Het is geen vraag.|!§Je roept het niet.|,',
 'Welke zin is goed geschreven?|Onze hond heet Max.|Onze hond heet max.§Max is een naam: hoofdletter.|onze hond heet Max.§Een zin begint met een hoofdletter.|Onze Hond heet Max.§Hond is geen naam.',
 'Welke zin is goed geschreven?|Waar woon jij?|Waar woon jij.§Het is een vraag.|waar woon jij?§Hoofdletter vooraan.|Waar woon jij!',
 'Welke zin is goed geschreven?|Ik woon in de Dorpsstraat.|Ik woon in de dorpsstraat.§De naam van een straat krijgt een hoofdletter.|ik woon in de Dorpsstraat.§Hoofdletter vooraan.|Ik woon in De Dorpsstraat.',
 'Welke zin is goed geschreven?|Help, de kat zit in de boom!|Help, de kat zit in de boom?§Het is geen vraag.|help, de kat zit in de boom!§Hoofdletter vooraan.|Help, de Kat zit in de boom!',
 'Welk teken hoort aan het eind? <i>Heb jij een huisdier</i>|?|.§Het is een vraag: vraagteken.|!|,',
 'Welk teken hoort aan het eind? <i>Ik heb een rode fiets</i>|.|?§Het is geen vraag.|,|:',
 'Welke zin is goed geschreven?|Mijn juf heet Sanne.|Mijn juf heet sanne.§Sanne is een naam: hoofdletter.|mijn juf heet Sanne.§Een zin begint met een hoofdletter.|Mijn Juf heet Sanne.§Juf is hier geen naam.',
 'Welke zin is goed geschreven?|Wij gaan naar Utrecht.|Wij gaan naar utrecht.§Utrecht is de naam van een stad: hoofdletter.|wij gaan naar Utrecht.§Hoofdletter vooraan.|Wij Gaan naar Utrecht.§Gaan is geen naam.',
 'uitleg:Vraag → vraagteken. Roepen of schrikken → uitroepteken. Gewone zin → punt. Namen krijgen een hoofdletter.']);
P(S_('S2.woordbeeld',2,'regels','Woorden met -je, -tje en -pje','Een verkleinwoord maak je met -je (huisje), -tje (stoeltje), -pje (boompje) of -etje (balletje). Na een m komt -pje: boom → boompje, raam → raampje.',{flits:true,tag:'klank'}),[
 'Welk woord is goed geschreven?|boompje|boomje§Na een m komt -pje.|boomtje|bompje§Boom heeft een lange o.',
 'Welk woord is goed geschreven?|raampje|raamtje§Na een m komt -pje.|raamje|rampje',
 'Welk woord is goed geschreven?|stoeltje|stoelje§Na de l komt hier -tje.|stoelpje|stultje',
 'Welk woord is goed geschreven?|balletje|baltje§Na een korte klank komt -etje.|balje|baletje§Na een korte klank verdubbel je de l.',
 'Welk woord is goed geschreven?|visje|vistje§Na een s komt -je.|visetje|vissje',
 'Welk woord is goed geschreven?|deurtje|deurje§Na de r komt -tje.|deurpje|durtje',
 'Welk woord is goed geschreven?|bloempje|bloemje§Na een m komt -pje.|bloemtje|blumpje',
 'Welk woord is goed geschreven?|ringetje|ringje§Na -ng komt -etje.|ringtje|rinkje',
 'Welk woord is goed geschreven?|kopje|koptje§Na een p komt -je.|kopetje|kobje',
 'Welk woord is goed geschreven?|boekje|boektje§Na een k komt -je.|boekpje|bukje',
 'Welk woord is goed geschreven?|zonnetje|zonje§Na een korte klank komt -etje.|zontje|zonetje§Na een korte klank verdubbel je de n.',
 'Welk woord is goed geschreven?|kammetje|kamje§Na een korte klank komt -etje.|kamtje|kametje§Na een korte klank verdubbel je de m.',
 'uitleg:Na een m komt -pje, na een korte klank -etje, na een s, k, p of t meestal -je.']);

// ---------- Niveau 3 (groep 5) ----------
sp('S3.verdubbelen',3,'regels','Eén of twee medeklinkers (klankgroepen)',KAT.VERDUBBEL,[
 'zomer|Het is ~, dus we gaan zwemmen.|zommer,zoomer|zo-mer','jassen|Aan de kapstok hangen veel ~.|jasen,jaassen|jas-sen','water|Ik drink een glas ~.|watter,waater|wa-ter','katten|Wij hebben twee ~.|katen,kaaten|kat-ten',
 'koning|De ~ draagt een kroon.|konning,kooning|ko-ning','kussen|Ik slaap op een zacht ~.|kusen,kuussen|kus-sen','zeker|Weet je het ~?|zekker,zeeker|ze-ker','zitten|Wij ~ op de bank.|ziten,zieten|zit-ten',
 'lopen|We ~ naar het park.|loppen,loopen|lo-pen','pakken|Ik moet mijn tas ~.|paken,paaken|pak-ken','tafel|Het bord staat op ~.|taffel,taafel|ta-fel','sokken|Ik trek mijn ~ aan.|soken,sookken|sok-ken',
 'beker|Ik drink uit een ~.|bekker,beeker|be-ker','tassen|Wij dragen zware ~.|tasen,taassen|tas-sen','straten|In de stad zijn veel ~.|stratten,straaten|stra-ten','bussen|Er rijden twee ~ door de straat.|busen,buusen|bus-sen']);
sp('S3.verlengen',3,'regels','d of t aan het eind: verlengen',KAT.VERLENG,[
 'hond|De ~ blaft.|hont,hondt|honden','woord|Dat ~ is moeilijk.|woort,woordt|woorden','kind|Er speelt een ~ in de tuin.|kint,kindt|kinderen','bed|Ik lig in mijn ~.|bett,bedt|bedden',
 'hand|Geef me je ~.|hant,handd|handen','kast|Mijn kleren liggen in de ~.|kasd,kastt|kasten','land|Nederland is een klein ~.|lant,landd|landen','brood|Ik eet ~ met kaas.|broot,broodt|broden',
 'rond|Een bal is ~.|ront,rondd|ronde','koud|Het water is ~.|koutt,koudt|koude','web|De spin maakt een ~.|wepp,webb|webben','goed|Dat heb je ~ gedaan.|goet,goedt|goede',
 'wit|De sneeuw is ~.|wid,witt|witte','vriend|Sam is mijn beste ~.|vrient,vriendt|vrienden','tand|Mijn ~ is los.|tant,tandd|tanden','krab|Op het strand loopt een ~.|krapp,krabb|krabben']);
sp('S3.ei-ij',3,'klanken','ei of ij, au of ou',KAT.WEET,[
 'ijs|Ik eet een ~je.|eiss,eiz|','trein|We gaan met de ~.|trijn,treyn|','klein|De muis is ~.|klijn,klain|','tijd|Hoe laat is het? Ik heb geen ~.|teid,tijt|Verleng: tijden.',
 'pijn|Ik heb ~ in mijn buik.|pein,peijn|','geit|De ~ eet gras.|gijt,geid|','fijn|Wat ~ dat je er bent!|fein,fain|','dijk|Achter de ~ ligt de zee.|deik,dijg|',
 'blauw|De lucht is ~.|blouw,blau|','oud|Mijn opa is heel ~.|aud,oudt|Verleng: oude.','touw|We springen over het ~.|tauw,tou|','pauw|Een ~ heeft prachtige veren.|pouw,pau|',
 'zout|Er zit veel ~ in chips.|zaut,zoud|','saus|Ik wil ~ op mijn friet.|sous,saaus|','koud|Het ijs is ~.|kaud,kouwd|Verleng: koude.','vrouw|Die ~ is mijn tante.|vrauw,vrou|']);
WWT(S_('S3.ww-tt',3,'werkwoorden','Werkwoord: ik loop, hij loopt, wij lopen'),[
 'lopen|loop|liep|gelopen|h|naar huis|','werken|werk|werkte|gewerkt|h|in de tuin|','spelen|speel|speelde|gespeeld|h|op het plein|','fietsen|fiets|fietste|gefietst|z|naar school|',
 'maken|maak|maakte|gemaakt|h|een tekening|','lezen|lees|las|gelezen|h|een boek|','zwemmen|zwem|zwom|gezwommen|h|in het meer|','slapen|slaap|sliep|geslapen|h|in een tent|',
 'kijken|kijk|keek|gekeken|h|naar de film|','koken|kook|kookte|gekookt|h|het eten|','schrijven|schrijf|schreef|geschreven|h|een brief|','bakken|bak|bakte|gebakken|h|een taart|'],
 PERS.filter(x=>['ik','hij','mv'].includes(x.p)));
P(S_('S3.leestekens',3,'leestekens','Punt, vraagteken, uitroepteken en hoofdletters','Kijk wat voor zin het is: een mededeling (punt), een vraag (vraagteken) of een uitroep (uitroepteken). Namen van mensen, plaatsen en landen krijgen een hoofdletter. Let op: dagen en maanden krijgen géén hoofdletter (maandag, januari).',{tag:'hoofdletter'}),[
 'Welke zin is goed geschreven?|Op maandag ga ik zwemmen.|Op Maandag ga ik zwemmen.§Dagen van de week krijgen geen hoofdletter.|op maandag ga ik zwemmen.§Hoofdletter vooraan.|Op maandag ga ik zwemmen?§Het is geen vraag.',
 'Welke zin is goed geschreven?|Mijn verjaardag is in mei.|Mijn verjaardag is in Mei.§Maanden krijgen geen hoofdletter.|mijn verjaardag is in mei.§Hoofdletter vooraan.|Mijn Verjaardag is in mei.',
 'Welke zin is goed geschreven?|We gaan op vakantie naar Frankrijk.|We gaan op vakantie naar frankrijk.§Een land krijgt een hoofdletter.|We gaan op Vakantie naar Frankrijk.§Vakantie is geen naam.|we gaan op vakantie naar Frankrijk.',
 'Welke zin is goed geschreven?|Wil jij ook een koekje?|Wil jij ook een koekje.§Het is een vraag.|wil jij ook een koekje?§Hoofdletter vooraan.|Wil Jij ook een koekje?§Jij is geen naam.',
 'Welke zin is goed geschreven?|Wat een mooie tekening!|Wat een mooie tekening?§Dit is een uitroep, geen vraag.|wat een mooie tekening!§Hoofdletter vooraan.|Wat een Mooie tekening!',
 'Welk woord krijgt een hoofdletter?|Duitsland|woensdag§Dagen krijgen geen hoofdletter.|juli§Maanden krijgen geen hoofdletter.|winter§Seizoenen krijgen geen hoofdletter.',
 'Welk woord krijgt een hoofdletter?|Rotterdam|december§Maanden krijgen geen hoofdletter.|zondag§Dagen krijgen geen hoofdletter.|zomer',
 'Welke zin is goed geschreven?|Lisa en Tom spelen in het park.|Lisa en tom spelen in het park.§Tom is een naam.|lisa en Tom spelen in het park.§Lisa staat vooraan en is een naam.|Lisa en Tom spelen in het Park.',
 'uitleg:Namen, plaatsen en landen krijgen een hoofdletter; dagen, maanden en seizoenen niet.']);

// ---------- Niveau 4 (groep 6) ----------
sp('S4.ig-lijk',4,'regels','-ig, -lijk en -isch',KAT.IG,[
 'gezellig|Het is ~ op het feest.|gezelluk,gezellich|Je hoort -uhg, je schrijft -ig.','vrolijk|Ze heeft een ~ lied.|vroluk,vrolijg|Je hoort -luhk, je schrijft -lijk.','prettig|Ik vind het ~ hier.|prettuch,prettich|Je hoort -uhg, je schrijft -ig.','eerlijk|Wees altijd ~.|eerluk,eerlek|Je hoort -luhk, je schrijft -lijk.',
 'handig|Een zakmes is ~.|handuch,handich|-ig, nooit -ich.','duidelijk|Je uitleg is heel ~.|duideluk,duidelijkt|-lijk.','logisch|Dat is toch ~?|logiesch,logis|-isch klinkt als -ies.','gelukkig|Ik ben ~.|gelukkuch,gelukkich|-ig.',
 'moeilijk|De som is ~.|moeiluk,moeilek|-lijk.','zonnig|Het is ~ weer.|zonnuch,zonnich|-ig.','praktisch|Die tas is erg ~.|praktis,praktiesch|-isch.','vriendelijk|De buurman is ~.|vriendeluk,vriendelijck|-lijk.',
 'nieuwsgierig|Ik ben ~ naar het einde.|nieuwsgieruch,nieuwsgierich|-ig.','eigenlijk|Wat wil je ~?|eigenluk,eigelijk|-lijk.']);
sp('S4.g-ch',4,'klanken','g of ch, en woorden met -cht',KAT.WEET,[
 'lachen|We moeten erg ~.|lagchen,lacgen|','liegen|Je mag niet ~.|liechen,lieggen|','dag|Fijne ~!|dach,dagg|Verleng: dagen.','zacht|Het kussen is ~.|zagt,zach|',
 'lucht|In de ~ vliegt een vogel.|lugt,luchd|','vlag|De ~ wappert.|vlach,flag|Verleng: vlaggen.','kachel|De ~ brandt.|kagel,kaggel|','vliegtuig|Het ~ stijgt op.|vliechtuig,vliegtuich|tuig met een g.',
 'echt|Is dat ~ waar?|egt,ech|','zeggen|Wat wil je ~?|zechen,zegchen|','gracht|In Amsterdam vaar je door de ~.|gragt,grach|','berg|We klimmen op een ~.|berch,berrg|Verleng: bergen.']);
WWT(S_('S4.ww-tt',4,'werkwoorden','Werkwoord tegenwoordige tijd: alle personen'),[
 'werken|werk|werkte|gewerkt|h|in de tuin|','spelen|speel|speelde|gespeeld|h|op het plein|','fietsen|fiets|fietste|gefietst|z|naar school|','lopen|loop|liep|gelopen|h|naar huis|',
 'zwemmen|zwem|zwom|gezwommen|h|in het meer|','schrijven|schrijf|schreef|geschreven|h|een brief|','lezen|lees|las|gelezen|h|een boek|','kijken|kijk|keek|gekeken|h|naar de film|',
 'bellen|bel|belde|gebeld|h|naar opa|','dansen|dans|danste|gedanst|h|op het feest|','leren|leer|leerde|geleerd|h|voor de toets|','helpen|help|hielp|geholpen|h|de juf|']);
WWT(S_('S4.ww-d',4,'werkwoorden','Werkwoorden met een d in de stam: ik word, hij wordt',{verwar:['S4.ww-tt']}),[
 'worden|word|werd|geworden|z|later piloot|','vinden|vind|vond|gevonden|h|een euro|','houden|houd|hield|gehouden|h|van pannenkoeken|','rijden|rijd|reed|gereden|h|op een paard|',
 'antwoorden|antwoord|antwoordde|geantwoord|h|op de vraag|','branden|brand|brandde|gebrand|h|een kaarsje|','zenden|zend|zond|gezonden|h|een bericht|','snijden|snijd|sneed|gesneden|h|het brood|',
 'wenden|wend|wendde|gewend|h|de boot|','melden|meld|meldde|gemeld|h|zich bij de juf|']);
P(S_('S4.leestekens',4,'leestekens','Komma bij een opsomming en aanhalingstekens','Bij een opsomming zet je komma\'s tussen de dingen die je opsomt. Voor het laatste woord staat "en" of "of", zonder komma. Wat iemand letterlijk zegt, staat tussen aanhalingstekens: Juf zegt: "Pak je boek."',{tag:'hoofdletter'}),[
 'Welke zin is goed?|Ik koop appels, peren en bananen.|Ik koop appels peren en bananen.§Bij een opsomming komt er een komma tussen.|Ik koop appels, peren, en bananen.§Voor "en" komt geen komma.|Ik koop, appels, peren en bananen.',
 'Welke zin is goed?|Juf zegt: "Pak je boek."|Juf zegt "Pak je boek."§Voor de aanhalingstekens staat een dubbele punt.|Juf zegt: Pak je boek.§Wat juf zegt, staat tussen aanhalingstekens.|Juf zegt: "pak je boek."§Na de dubbele punt begint het gezegde met een hoofdletter.',
 'Welke zin is goed?|Op mijn brood wil ik kaas, ham of pindakaas.|Op mijn brood wil ik kaas ham of pindakaas.§Zet komma\'s tussen de dingen die je opsomt.|Op mijn brood wil ik kaas, ham, of pindakaas.§Voor "of" komt geen komma.|Op, mijn brood wil ik kaas, ham of pindakaas.',
 'Welke zin is goed?|Tim vraagt: "Mag ik meedoen?"|Tim vraagt: "Mag ik meedoen."§Tim stelt een vraag.|Tim vraagt "mag ik meedoen?"§Dubbele punt en hoofdletter.|Tim vraagt: Mag ik meedoen?§Wat Tim zegt, staat tussen aanhalingstekens.',
 'Welke zin is goed?|In de klas zitten Lisa, Daan, Aya en Sem.|In de klas zitten Lisa Daan Aya en Sem.§Komma\'s tussen de namen.|In de klas zitten Lisa, Daan, Aya, en Sem.§Voor "en" geen komma.|In de klas zitten, Lisa, Daan, Aya en Sem.',
 'Waar komen de aanhalingstekens? <i>Mama roept: Het eten is klaar!</i>|om: Het eten is klaar!|om: Mama roept§Mama roept is niet wat ze zegt.|om: klaar!|nergens§Wat iemand letterlijk zegt, staat tussen aanhalingstekens.',
 'Welke zin is goed?|"Kom je mee?" vraagt Noor.|"Kom je mee." vraagt Noor.§Het is een vraag.|Kom je mee? vraagt Noor.§Wat Noor zegt, staat tussen aanhalingstekens.|"kom je mee?" vraagt Noor.§Het gezegde begint met een hoofdletter.',
 'Welke zin is goed?|We hebben een hond, twee katten en een vis.|We hebben een hond twee katten en een vis.§Komma bij een opsomming.|We hebben, een hond, twee katten en een vis.|We hebben een hond, twee katten, en een vis.§Voor "en" geen komma.',
 'uitleg:Opsomming: komma\'s, maar niet voor "en" of "of". Letterlijk gezegd: dubbele punt, aanhalingstekens, hoofdletter.']);

// ---------- Niveau 5 (groep 7) ----------
const WW_ZWAK=[
 'werken|werk|werkte|gewerkt|h|in de tuin|','fietsen|fiets|fietste|gefietst|z|naar school|','maken|maak|maakte|gemaakt|h|een tekening|de tekening','spelen|speel|speelde|gespeeld|h|op het plein|',
 'bellen|bel|belde|gebeld|h|naar opa|','horen|hoor|hoorde|gehoord|h|een geluid|het geluid','wonen|woon|woonde|gewoond|h|in Utrecht|','leven|leef|leefde|geleefd|h|in de bossen|',
 'verhuizen|verhuis|verhuisde|verhuisd|z|naar Groningen|','stoppen|stop|stopte|gestopt|h|met voetbal|','dansen|dans|danste|gedanst|h|op het feest|','branden|brand|brandde|gebrand|h|een kaarsje|het kaarsje',
 'praten|praat|praatte|gepraat|h|met de juf|','beantwoorden|beantwoord|beantwoordde|beantwoord|h|de vraag|het formulier','bestellen|bestel|bestelde|besteld|h|een pizza|de pizza','vertellen|vertel|vertelde|verteld|h|een verhaal|het verhaal',
 'koken|kook|kookte|gekookt|h|soep|het ei','verven|verf|verfde|geverfd|h|de schutting|de schutting','reizen|reis|reisde|gereisd|h|door Spanje|','plakken|plak|plakte|geplakt|h|een sticker|de sticker',
 'zetten|zet|zette|gezet|h|thee|de thee','wachten|wacht|wachtte|gewacht|h|op de bus|','betalen|betaal|betaalde|betaald|h|de rekening|de rekening','herhalen|herhaal|herhaalde|herhaald|h|de les|de les',
 'ontdekken|ontdek|ontdekte|ontdekt|h|een geheim|het geheim','verbazen|verbaas|verbaasde|verbaasd|h|iedereen|','overtuigen|overtuig|overtuigde|overtuigd|h|de jury|','bouwen|bouw|bouwde|gebouwd|h|een hut|de hut',
 'pakken|pak|pakte|gepakt|h|de tas|de tas','fotograferen|fotografeer|fotografeerde|gefotografeerd|h|een vlinder|de vlinder','missen|mis|miste|gemist|h|de trein|de trein'];
const zwakZonder=(...uit)=>WW_ZWAK.filter(x=>!uit.includes(x.split('|')[0]));
WWV(S_('S5.ww-vt',5,'werkwoorden',"Verleden tijd: 't kofschip (-te of -de)"),zwakZonder('praten','wachten','zetten'));
WWD(S_('S5.ww-vd',5,'werkwoorden','Voltooid deelwoord: d of t?',{verwar:['S5.ww-vt']}),zwakZonder('praten','wachten','zetten','fietsen','verbazen'));
WWT(S_('S5.ww-jij',5,'werkwoorden','Jij en je: vóór of achter de persoonsvorm',{verwar:['S4.ww-tt']}),[
 'worden|word|werd|geworden|z|later piloot|','vinden|vind|vond|gevonden|h|het leuk|','lopen|loop|liep|gelopen|h|naar huis|','werken|werk|werkte|gewerkt|h|in de tuin|',
 'houden|houd|hield|gehouden|h|van spruitjes|','spelen|speel|speelde|gespeeld|h|op het plein|','rijden|rijd|reed|gereden|h|op een paard|','schrijven|schrijf|schreef|geschreven|h|een brief|',
 'antwoorden|antwoord|antwoordde|geantwoord|h|op de vraag|','zwemmen|zwem|zwom|gezwommen|h|in het meer|'],
 PERS.filter(x=>['jij','hij','ik'].includes(x.p)));
sp('S5.leenwoorden',5,'leenwoorden','Leenwoorden: c, x, y, eau en ou',KAT.LEEN,[
 'cadeau|Voor mijn verjaardag kreeg ik een ~.|kado,cado|Uit het Frans: eau klinkt als oo.','taxi|We nemen een ~ naar het station.|taksi,tacsi|Een x klinkt als ks.','baby|Mijn tante heeft een ~ gekregen.|beebie,babie|Uit het Engels: y klinkt als ie.','computer|Ik werk op de ~.|kompjoeter,computter|Uit het Engels.',
 'bureau|Mijn boeken liggen op mijn ~.|buro,bureo|eau klinkt als oo.','garage|De auto staat in de ~.|garaazje,garasje|g klinkt als zj.','centrum|We winkelen in het ~.|sentrum,centrumm|c klinkt hier als s.','menu|Wat staat er op het ~?|menuu,menoe|Uit het Frans.',
 'chauffeur|De ~ rijdt de bus.|sjoffeur,chauffeurr|ch klinkt als sj, au als oo.','camping|We kamperen op een ~.|kemping,camfing|Uit het Engels.','examen|Mijn zus heeft ~.|eksamen,egzamen|x klinkt als ks.','hobby|Tekenen is mijn ~.|hobbie,hoby|y klinkt als ie.',
 'citroen|Een ~ is zuur.|sitroen,citroun|c klinkt hier als s.','journalist|De ~ schrijft voor de krant.|zjoernalist,journalisd|j klinkt als zj, ou als oe.','restaurant|We eten in een ~.|restorant,restaurand|au klinkt als oo.']);
P(S_('S5.leestekens',5,'leestekens','Directe rede en hoofdletters bij namen','Directe rede: wat iemand letterlijk zegt staat tussen aanhalingstekens. Staat de spreker ervoor, dan komt er een dubbele punt. Staat de spreker erachter, dan komt er een komma ná het sluitteken ("Ik ben moe", zei Sem). Een vraagteken of uitroepteken blijft binnen de aanhalingstekens ("Kom je?" vroeg Sem). Namen van talen, volken en feestdagen krijgen een hoofdletter: Engels, Nederlanders, Kerstmis.',{tag:'hoofdletter'}),[
 'Welke zin is goed?|"Ik ben moe", zei Sem.|"Ik ben moe." zei Sem.§Staat de spreker erachter, dan een komma in plaats van een punt.|"Ik ben moe" zei Sem.§Er hoort een komma bij.|Ik ben moe, zei Sem.§Wat Sem zegt, staat tussen aanhalingstekens.',
 'Welke zin is goed?|Ik leer Engels en Frans.|Ik leer engels en frans.§Talen krijgen een hoofdletter.|Ik leer Engels en frans.§Ook Frans is een taal.|ik leer Engels en Frans.',
 'Welke zin is goed?|Met Kerstmis eten we bij oma.|Met kerstmis eten we bij oma.§Feestdagen krijgen een hoofdletter.|Met Kerstmis eten we bij Oma.§Oma is hier geen naam.|met Kerstmis eten we bij oma.',
 'Welke zin is goed?|Moeder vroeg: "Heb je je huiswerk af?"|Moeder vroeg: "heb je je huiswerk af?"§Na de dubbele punt begint het citaat met een hoofdletter.|Moeder vroeg "Heb je je huiswerk af?"§Er hoort een dubbele punt voor.|Moeder vroeg: "Heb je je huiswerk af"?§Het vraagteken hoort bij de vraag: binnen de aanhalingstekens.',
 'Welke zin is goed?|De Belgen spreken Nederlands, Frans of Duits.|De belgen spreken Nederlands, Frans of Duits.§Inwoners van een land krijgen een hoofdletter.|De Belgen spreken nederlands, frans of duits.§Talen krijgen een hoofdletter.|De Belgen spreken Nederlands, Frans, of Duits.§Voor "of" geen komma.',
 'Welke zin is goed?|"Wat een herrie!" riep de buurman.|"Wat een herrie!", riep de buurman.§Na een uitroepteken komt geen komma meer.|"Wat een herrie" riep de buurman!|"wat een herrie!" riep de buurman.',
 'Welk woord schrijf je met een hoofdletter?|Pasen|lente§Seizoenen krijgen geen hoofdletter.|zaterdag§Dagen krijgen geen hoofdletter.|vakantie',
 'Welk woord schrijf je met een hoofdletter?|Spaans|augustus§Maanden krijgen geen hoofdletter.|herfst|feest',
 'uitleg:Directe rede: aanhalingstekens; spreker vóór: dubbele punt, spreker erachter: komma. Talen, volken en feestdagen: hoofdletter.']);
SB(S_('S5.saboteur',5,'werkwoorden','Zoek de spelfout in de tekst','Lees elke zin en controleer de werkwoorden: zoek het onderwerp en de persoonsvorm. Bij de verleden tijd helpt \'t kofschip.',{tag:'dt'}),[
 'Lees het verhaaltje.|Sem gaat elke dag op de fiets naar school. # Hij {fietst→fietst} snel. # Onderweg {wordt→wordt} hij ingehaald door Aya. # Zij {fiets→fietst} nog sneller. # Samen komen ze op tijd aan.|Na Zij (één persoon) komt stam + t: fietst.|dt',
 'Lees het briefje.|Lieve oma, # ik {vindt→vind} het leuk dat je komt. # Mama bakt een taart. # Papa haalt je op van het station. # Tot zaterdag!|Bij ik schrijf je alleen de stam: vind, zonder t.|dt',
 'Lees het verhaaltje.|Daan woont in een groot huis. # Achter het huis ligt een tuin. # In de tuin {staad→staat} een hut. # Daan speelt daar elke middag. # Zijn hond ligt dan in de zon.|Staan: stam staa → staat. Je schrijft geen d.|dt',
 'Lees het verhaaltje.|Gisteren was het feest op school. # De kinderen {dansden→dansten} op muziek. # De juf deelde ijsjes uit. # Iedereen had veel plezier.|Dansen: stam dans, s zit in \'t kofschip, dus dansten.|kofschip',
 'Lees de tekst.|Noor heeft een nieuwe hamster. # Ze {noemd→noemt} hem Pluk. # Pluk rent de hele nacht in zijn rad. # Overdag slaapt hij in zijn huisje.|Ze (één persoon) + stam + t: noemt. De zin staat in de tegenwoordige tijd.|dt',
 'Lees het verhaaltje.|Vorige week {verhuisden→verhuisden} wij naar Zwolle. # Het nieuwe huis is groot. # Ik heb een eigen kamer. # Papa {schilderte→schilderde} mijn kamer blauw.|Schilderen: de stam is schilder. De r zit niet in \'t kofschip, dus schilderde.|kofschip',
 'Lees de tekst.|Wanneer {word→wordt} jouw broer twaalf? # Hij wordt in mei jarig. # Dan geeft hij een feest. # Ik ben ook uitgenodigd.|Hier is jouw broer het onderwerp, niet jij: stam + t, wordt.|dt',
 'Lees de tekst.|Mijn opa is heel oud. # Hij is negentig jaar. # Toch {rijd→rijdt} hij nog elke dag op zijn fiets. # Hij zegt: "Bewegen houdt je jong."|Hij (één persoon) + stam + t. De stam is rijd, dus rijdt.|dt'].map(x=>x.replace('{fietst→fietst}','fietst').replace('{wordt→wordt}','wordt').replace('{verhuisden→verhuisden}','verhuisden')));

// ---------- Niveau 6 (groep 8) ----------
WWB(S_('S6.ww-bn',6,'werkwoorden','Bijvoeglijk gebruikt voltooid deelwoord of verleden tijd',{verwar:['S5.ww-vd','S5.ww-vt']}),WW_ZWAK.filter(x=>x.split('|')[6]));
WWT(S_('S6.ww-mix',6,'werkwoorden','Werkwoordspelling gemengd: d, t of dt',{verwar:['S5.ww-jij','S4.ww-d']}),[
 'worden|word|werd|geworden|z|later piloot|','vinden|vind|vond|gevonden|h|het leuk|','houden|houd|hield|gehouden|h|van spruitjes|','rijden|rijd|reed|gereden|h|op een paard|',
 'antwoorden|antwoord|antwoordde|geantwoord|h|op de vraag|','branden|brand|brandde|gebrand|h|een kaarsje|','verbranden|verbrand|verbrandde|verbrand|h|het oude papier|','raden|raad|raadde|geraden|h|het antwoord|',
 'werken|werk|werkte|gewerkt|h|in de tuin|','beantwoorden|beantwoord|beantwoordde|beantwoord|h|de vraag|','verhuizen|verhuis|verhuisde|verhuisd|z|naar Groningen|','leven|leef|leefde|geleefd|h|gezond|']);
sp('S6.tussen-n',6,'regels','Samenstellingen: met of zonder tussen-n',KAT.TUSSEN,[
 'pannenkoek|We eten vanavond ~en.|pannekoek,pannen koek|Pan heeft als meervoud alleen pannen: pannenkoek.','boekenkast|De ~ staat vol.|boekekast,boekkast|Boek → boeken (alleen -en): boekenkast.','zonnebril|Ik zet mijn ~ op.|zonnenbril,zonbril|Uitzondering: zonnebril, zonder n.','paardenstaart|Mijn zus heeft een ~.|paardestaart,paardstaart|Paard → paarden: paardenstaart.',
 'kippensoep|Opa maakt ~.|kippesoep,kipsoep|Kip → kippen: kippensoep.','ruggengraat|De ~ houdt je rechtop.|ruggegraat,ruggen graat|Rug → ruggen: ruggengraat.','rijstebrij|Ik eet graag ~.|rijstenbrij,rijstbrij|Rijst heeft geen meervoud: rijstebrij, met -e-.','zonsondergang|De ~ is prachtig.|zonnenondergang,zonondergang|Met een tussen-s: zonsondergang.',
 'beddengoed|Het ~ ligt in de kast.|beddegoed,bedgoed|Bed → bedden: beddengoed.','apenstaartje|Een e-mailadres heeft een ~.|apestaartje,aapstaartje|Aap → apen: apenstaartje.','Koninginnedag|Vroeger was het ~ op 30 april.|Koninginnendag,Koningindag|Uitzondering: Koninginnedag.','slangenbeet|Een ~ kan gevaarlijk zijn.|slangebeet,slangbeet|Slang → slangen: slangenbeet.',
 'tandenborstel|Ik poets met mijn ~.|tandeborstel,tandborstel|Tand → tanden: tandenborstel.','hondenhok|De hond slaapt in het ~.|hondehok,hondhok|Hond → honden: hondenhok.']);
sp('S6.leenwoorden',6,'leenwoorden','Engelse en Franse leenwoorden',KAT.LEEN,[
 'chatten|Na school ga ik even ~.|tsjetten,chetten|Uit het Engels.','skateboard|Hij doet trucs op zijn ~.|sketbord,skatebord|Uit het Engels.','team|Ons ~ heeft gewonnen.|tiem,teem|ea klinkt als ie.','interview|De burgemeester gaf een ~.|interviu,intervjoe|Uit het Engels.',
 'paraplu|Neem een ~ mee, het regent.|paraplue,parapluu|Uit het Frans.','jury|De ~ kiest de winnaar.|zjurie,juri|j klinkt als zj, y als ie.','genre|Welk ~ boek lees jij graag?|zjanre,gendre|g klinkt als zj.','manager|De ~ leidt het bedrijf.|menedzjer,maneger|Uit het Engels.',
 'souvenir|Ik koop een ~ in Parijs.|soevenir,souvenier|ou klinkt als oe.','cursus|Mama volgt een ~ Spaans.|kursus,cursis|c klinkt als k.','website|Kijk op onze ~.|wepsite,websijt|Uit het Engels.','apparaat|Dit ~ maakt koffie.|aparaat,apparraat|Twee p\'s, één r.']);
P(S_('S6.apostrof',6,'leestekens',"Meervoud en bezit met 's",'Woorden die eindigen op a, o, u, i of y krijgen in het meervoud \'s: auto\'s, opa\'s, menu\'s, baby\'s. Zo blijft de klank lang. Bij -e is het gewoon -s: tantes. Bezit bij een naam op een lange klinker: Anna\'s fiets, maar Peters fiets.',{flits:true,tag:'hoofdletter'}),[
 "Wat is het meervoud van <b>opa</b>?|opa's|opas§Zonder apostrof lees je de a kort: o-pas.|opa'en|opaas",
 "Wat is het meervoud van <b>foto</b>?|foto's|fotos§Na een o aan het eind komt 's.|foto'en|fotoos",
 "Wat is het meervoud van <b>tante</b>?|tantes|tante's§Na een e komt gewoon -s, zonder apostrof.|tanten|tantees",
 "Wat is het meervoud van <b>menu</b>?|menu's|menus§Na een u aan het eind komt 's.|menuen|menuus",
 "Welke zin is goed?|Dat is Anna's fiets.|Dat is Annas fiets.§Bij een naam op een lange a komt 's.|Dat is Anna'fiets.|Dat is Anna fiets.",
 "Welke zin is goed?|Dat is Peters fiets.|Dat is Peter's fiets.§Na Peter (geen lange klinker aan het eind) komt geen apostrof.|Dat is Peter fiets.|Dat is Peterz fiets.",
 "Wat is het meervoud van <b>baby</b>?|baby's|babys§Na een y komt 's.|babies§Dat is Engels; in het Nederlands is het baby's.|baby'en",
 "Wat is het meervoud van <b>pizza</b>?|pizza's|pizzas§Na een a aan het eind komt 's.|pizzaas|pizze",
 "uitleg:Na a, o, u, i en y komt 's, zodat de klank lang blijft. Na een e of een medeklinker komt gewoon -s."]);
SB(S_('S6.saboteur',6,'werkwoorden','Zoek de fout: werkwoorden in een tekst','Controleer elk werkwoord: wat is het onderwerp, is het tegenwoordige of verleden tijd, is het een voltooid deelwoord? Gebruik verlengen en \'t kofschip.',{tag:'dt'}),[
 'Lees de tekst over een schoolreis.|Vorige week gingen we op schoolreis. # We {fietsde→fietsten} naar het bos. # Daar hadden de juffen een speurtocht uitgezet. # Ons groepje vond als eerste de schat. # Iedereen was moe maar blij.|Fietsen: stam fiets, s zit in \'t kofschip: fietste, meervoud fietsten.|kofschip',
 'Lees het bericht.|Hoi Mila, # {Wordt→Word} je ook zo moe van die hitte? # Ik lig de hele dag in het zwembad. # Morgen gaan we naar het strand. # Groetjes, Fenna|Je staat achter de persoonsvorm: dan geen t. Word je.|dt',
 'Lees de tekst over de bibliotheek.|In de bibliotheek leen je boeken. # Je {betaald→betaalt} een klein bedrag per jaar. # Kinderen mogen gratis lenen. # Je kunt er ook kranten lezen.|Je staat vóór de persoonsvorm en de zin is tegenwoordige tijd: stam + t, betaalt.|dt',
 'Lees het verhaaltje.|Het pakketje is gisteren {bezorgt→bezorgd}. # Het lag bij de buren. # Mijn vader heeft het opgehaald. # Er zat een nieuwe lamp in.|Voltooid deelwoord: verleng het woord, de bezorgde post. Je hoort een d.|kofschip',
 'Lees het nieuwsbericht.|De brandweer redde een kat uit een boom. # Het dier zat er al twee dagen. # De eigenaar {bedankten→bedankte} de brandweer met taart. # De kat heet Simba.|Het onderwerp (de eigenaar) is enkelvoud: bedankte, zonder n.|dt',
 'Lees de tekst over de toets.|Morgen hebben we een toets. # Ik {herhaal→herhaal} vanavond de woordjes. # Mijn moeder {overhoord→overhoort} mij. # Dan weet ik zeker dat ik ze ken.|Mijn moeder (één persoon) + stam + t: overhoort. Het is geen voltooid deelwoord.|dt',
 'Lees de tekst over het weer.|Het {regende→regende} de hele ochtend. # Na de middag {klaarden→klaarde} het op. # Toen gingen we naar buiten. # We speelden tot het donker werd.|Het onderwerp (het) is enkelvoud: klaarde.|dt'].map(x=>x.replace(/\{([^}→]*)→\1\}/g,'$1')));

// ---------- Niveau 7 (vwo 1 / 2F) ----------
P(S_('S7.engels',7,'werkwoorden','Engelse werkwoorden vervoegen','Engelse werkwoorden vervoeg je volgens de Nederlandse regels. Neem de Nederlandse stam (updaten → update) en gebruik \'t kofschip met de laatste <b>letter die je hoort</b>: updaten → updatete, geüpdatet; downloaden → downloadde, gedownload; chatten → chatte, gechat; skaten → skatete, geskatet.',{tag:'kofschip'}),[
 'Gisteren ___ (updaten) ik mijn telefoon.|updatete|updatede§Je hoort een t aan het eind van de stam: -te.|update§De zin gaat over gisteren: verleden tijd.|updaitte',
 'Ik heb het bestand ___ (downloaden).|gedownload|gedownloadt§Verleng: het gedownloade bestand. Je hoort een d.|gedownloaded§Dat is Engels.|downloadt',
 'Wij ___ (chatten) tot laat in de avond.|chatten|chatte§Wij is meervoud.|chatted§Dat is Engels.|chatden',
 'Mijn broer heeft het hele weekend ___ (gamen).|gegamed|gegamet§Je hoort aan het eind van de stam een m (game): niet in \'t kofschip, dus d.|gegaamd|gamede',
 'De app ___ (crashen) steeds.|crasht|crashed§Dat is Engels. Nederlands: stam crash + t.|crashd|crash§Het onderwerp is enkelvoud: stam + t.',
 'Hij heeft de foto ___ (liken).|geliket|geliked§Dat is Engels. De stam eindigt op de klank k: in \'t kofschip, dus t.|gelikt|gelaikt',
 'Vorige week ___ (skaten) wij in het park.|skateten|skateden§De laatste klank van de stam is t: -te(n).|skatten|skaten',
 'Zij heeft het bericht ___ (forwarden).|geforward|geforwardt§Achter een voltooid deelwoord nooit dt. Verleng: het geforwarde bericht.|geforwarded§Dat is Engels.|forwardt',
 'uitleg:Engelse werkwoorden volgen de Nederlandse regels: let op de klank waarop de stam eindigt.']);
P(S_('S7.homofonen',7,'werkwoorden','Gelijkklinkende vormen: gebeurt of gebeurd, wordt of word','Sommige vormen klinken hetzelfde. Bepaal eerst welke soort vorm het is. Is het de persoonsvorm in de tegenwoordige tijd? Dan stam (+ t). Staat er een hulpwerkwoord als is, heeft of wordt bij? Dan is het vaak een voltooid deelwoord: verleng het (het gebeurde ongeluk).',{flits:true,tag:'dt',verwar:['S6.ww-mix']}),[
 'Wat ___ er als je op deze knop drukt?|gebeurt|gebeurd§Het is de persoonsvorm in de tegenwoordige tijd: stam + t.|gebeurdt§Gebeuren heeft stam gebeur, zonder d.|gebeur',
 'Er is iets geks ___.|gebeurd|gebeurt§Na "is" volgt hier een voltooid deelwoord: het gebeurde ongeluk, met een d.|gebeurdt|gebeurde',
 'Hij ___ morgen dertien.|wordt|word§Hij + stam + t: wordt.|wort|worden',
 '___ je morgen dertien?|Word|Wordt§Je staat achter de persoonsvorm: geen t.|Wort|Worden',
 'Het boek ___ door veel kinderen gelezen.|wordt|word§Het boek is het onderwerp: stam + t.|wort|worden§Het onderwerp is enkelvoud.',
 'De taart is helemaal ___.|opgegeten|opgeeten|opgegeeten|opgegeetten',
 'Ik ___ het niet erg.|vind|vindt§Bij ik geen t.|vint|vinden',
 'Wie ___ de prijs?|wint|wind§Winnen: stam win + t.|wintt|winnen',
 'De wedstrijd is door ons team ___.|gewonnen|gewont|gewint|gewonen',
 'Het pakket ___ morgen ___ (bezorgen).|wordt … bezorgd|word … bezorgd§Het pakket + stam + t: wordt.|wordt … bezorgt§Na wordt volgt hier een voltooid deelwoord: het bezorgde pakket.|word … bezorgt',
 'uitleg:Zoek het onderwerp en kijk of het woord de persoonsvorm is of een voltooid deelwoord.']);
sp('S7.trema',7,'leestekens','Trema en koppelteken',{uitleg:'Een trema (¨) laat zien dat er een nieuwe klankgroep begint als je anders een andere klank zou lezen: ideeën, Israëliër, geïnteresseerd. Een koppelteken (-) zet je als twee klinkers in een samenstelling botsen: zee-egel, auto-ongeluk, of tussen gelijkwaardige delen: Noord-Holland.',
 fb:(v,x)=>`${v.extra}`,tag:'hoofdletter'},[
 'ideeën|Heb jij goede ~?|ideeen,ideeèn|Zonder trema lees je idee-en als een andere klank: ideeën.','zee-egel|Op het strand lag een ~.|zeeegel,zeeëgel|In een samenstelling botsen de klinkers: koppelteken.','geïnteresseerd|Ik ben erg ~ in sterren.|geinteresseerd,geïntresseerd|Trema op de i: ge-in.','auto-ongeluk|Er was een ~ op de snelweg.|autoongeluk,autoöngeluk|Samenstelling met botsende klinkers: koppelteken.',
 'beëindigen|We moeten de les ~.|beeindigen,beindigen|be-ein-di-gen: trema op de e.','reünie|De oud-leerlingen hebben een ~.|reunie,rëunie|re-u-nie: trema op de u.','na-apen|Je moet mij niet ~.|naapen,naäpen|Samenstelling: koppelteken.','Noord-Holland|Haarlem ligt in ~.|Noordholland,Noord Holland|Een windrichting voor een provincienaam: koppelteken.',
 'egoïstisch|Hij is erg ~.|egoistisch,egoisties|e-go-is-tisch: trema op de i.','zeeën|De oceanen en de ~ zijn zout.|zeeen,zeën|Meervoud van zee: zee-en, met trema.','oud-leerling|Zij is een ~ van onze school.|oudleerling,oud leerling|oud-: koppelteken.','privé-eigendom|Dit bos is ~.|privéeigendom,privé eigendom|Botsende klinkers: koppelteken.']);
P(S_('S7.hoofdletters',7,'leestekens','Hoofdletters: aardrijkskunde, instellingen, afkortingen','Aardrijkskundige namen, instellingen en merken krijgen een hoofdletter: de Noordzee, de Tweede Kamer, het Rijksmuseum. Afgeleide woorden ook: Nederlands, Fries, Amsterdammer. Maar: een algemene soortnaam niet: de zee, de minister, een museum.',{tag:'hoofdletter'}),[
 'Welke zin is goed?|We zwemmen in de Noordzee.|We zwemmen in de noordzee.§Noordzee is een naam: hoofdletter.|We zwemmen in de Noordzee|We Zwemmen in de Noordzee.',
 'Welke zin is goed?|Ze bezocht het Rijksmuseum in Amsterdam.|Ze bezocht het rijksmuseum in Amsterdam.§Het is de naam van een museum.|Ze bezocht het Rijksmuseum in amsterdam.|Ze bezocht het Rijks Museum in Amsterdam.',
 'Welke zin is goed?|Mijn oom is een echte Amsterdammer.|Mijn oom is een echte amsterdammer.§Inwoners van een plaats krijgen een hoofdletter.|Mijn Oom is een echte Amsterdammer.|Mijn oom is een echte AmsterDammer.',
 'Welke zin is goed?|De minister sprak in de Tweede Kamer.|De Minister sprak in de Tweede Kamer.§Minister is hier een functie, geen naam.|De minister sprak in de tweede kamer.§De Tweede Kamer is een naam.|De minister sprak in de Tweede kamer.',
 'Welke zin is goed?|We lezen een Engelstalig boek.|We lezen een engelstalig boek.§Afgeleid van een taal: hoofdletter.|We lezen een Engels Talig boek.|We lezen een EngelsTalig boek.',
 'Welke zin is goed?|In de Tweede Wereldoorlog werd Rotterdam gebombardeerd.|In de tweede wereldoorlog werd Rotterdam gebombardeerd.§Een bekende historische gebeurtenis is een naam.|In de Tweede wereldoorlog werd Rotterdam gebombardeerd.|In de tweede Wereldoorlog werd Rotterdam gebombardeerd.',
 'Welke zin is goed?|De Rijn stroomt door Duitsland.|De rijn stroomt door Duitsland.§Een rivier heeft een naam: hoofdletter.|De Rijn stroomt door duitsland.|de Rijn stroomt door Duitsland.',
 'Welke zin is goed?|Mijn vader werkt bij de gemeente Utrecht.|Mijn vader werkt bij de Gemeente Utrecht.§Gemeente is een soortnaam.|Mijn vader werkt bij de gemeente utrecht.|Mijn Vader werkt bij de gemeente Utrecht.',
 'uitleg:Namen en woorden die van namen zijn afgeleid krijgen een hoofdletter; soortnamen en functies niet.']);
SB(S_('S7.saboteur',7,'werkwoorden','Zoek de fout in een zakelijke tekst','Controleer de werkwoorden: onderwerp, tijd en voltooid deelwoord. Lees de zin zonder bijzinnen om het onderwerp te vinden.',{tag:'dt'}),[
 'Lees het bericht van de school.|Beste ouders, # Volgende week {word→wordt} het schoolplein opnieuw ingericht. # De kinderen spelen die week op het grasveld. # Wij danken u voor uw begrip.|Het schoolplein is het onderwerp: stam + t, wordt.|dt',
 'Lees de recensie.|De film duurt twee uur. # Toch {verveeld→verveelt} hij geen moment. # De muziek is spannend. # Ik raad hem iedereen aan.|Hij (de film) + stam + t: verveelt. Het is geen voltooid deelwoord.|dt',
 'Lees de tekst.|Het museum is vorig jaar {verbouwt→verbouwd}. # Er is een nieuwe zaal bij gekomen. # Daar hangen schilderijen van Rembrandt. # De toegang is gratis voor kinderen.|Na "is" volgt een voltooid deelwoord: het verbouwde museum, dus een d.|kofschip',
 'Lees de mail.|Geachte heer Jansen, # Hierbij {stuurt→stuur} ik u mijn verslag. # Ik hoop dat u het met plezier leest. # Met vriendelijke groet, # Lotte de Vries|Bij ik: alleen de stam, stuur.|dt',
 'Lees de tekst over sport.|Sporten is goed voor je gezondheid. # Wie veel {beweegd→beweegt}, slaapt beter. # Ook voel je je vaak vrolijker. # Begin dus vandaag nog!|Wie is het onderwerp (enkelvoud): stam + t, beweegt.|dt',
 'Lees het verslag.|Op dinsdag {bezochte→bezochten} wij de rechtbank. # Een rechter vertelde over haar werk. # Daarna mochten we een zitting bijwonen. # Het was een leerzame dag.|Bezoeken is een sterk werkwoord: bezocht, meervoud bezochten.|kofschip']);

// ---------- Niveau 8 (vwo 2 / 2F) ----------
WWB(S_('S8.ww-bn',8,'werkwoorden','Lastige vormen: -de/-te, -dde/-tte en de bijvoeglijke vorm',{verwar:['S6.ww-bn']}),[
 'beantwoorden|beantwoord|beantwoordde|beantwoord|h|de vraag|het formulier','verbranden|verbrand|verbrandde|verbrand|h|het afval|de taart','bestellen|bestel|bestelde|besteld|h|een boek|het boek','verwachten|verwacht|verwachtte|verwacht|h|veel gasten|de uitslag',
 'ontwerpen|ontwerp|ontwierp|ontworpen|h|een huis|','betalen|betaal|betaalde|betaald|h|de rekening|de rekening','verhuizen|verhuis|verhuisde|verhuisd|z|naar Groningen|de kast','vergelijken|vergelijk|vergeleek|vergeleken|h|de prijzen|',
 'overtuigen|overtuig|overtuigde|overtuigd|h|de jury|de jury','verrassen|verras|verraste|verrast|h|haar moeder|de jarige','reserveren|reserveer|reserveerde|gereserveerd|h|een tafel|de tafel','beloven|beloof|beloofde|beloofd|h|een beloning|de beloning',
 'verbeteren|verbeter|verbeterde|verbeterd|h|de fouten|de toets','scheiden|scheid|scheidde|gescheiden|h|het afval|','onthouden|onthoud|onthield|onthouden|h|het nummer|','vertalen|vertaal|vertaalde|vertaald|h|de tekst|de tekst'].filter(x=>!/\|\|$/.test(x)||x.split('|')[6]));
P(S_('S8.ww-zin',8,'werkwoorden','Werkwoordspelling in lange zinnen','In een lange zin met een bijzin heeft elke deelzin een eigen persoonsvorm met een eigen onderwerp. Zoek bij elk werkwoord het eigen onderwerp: "De jongen die ik gisteren zag, woont hier." Bij zag is ik het onderwerp, bij woont de jongen.',{tag:'dt',verwar:['S7.homofonen']}),[
 'De vrouw die naast ons ___ (wonen), werkt in het ziekenhuis.|woont|wonen§Die verwijst naar de vrouw: enkelvoud.|woond|woon',
 'De boeken die jij gisteren ___ (bestellen), zijn binnen.|bestelde|bestelden§Het onderwerp van de bijzin is jij: enkelvoud.|besteld§Dit is een voltooid deelwoord; hier hoort de verleden tijd.|bestelt',
 'Weet jij wat er gisteren ___ (gebeuren)?|gebeurde|gebeurden|gebeurd§Hier is het de persoonsvorm in de verleden tijd: gebeurde.|gebeurt§De zin gaat over gisteren.',
 'Als je dat ___ (vinden), moet je het zeggen.|vindt|vind§Je staat vóór de persoonsvorm: stam + t.|vint|vinden',
 'Het meisje met de rode jas ___ (lijken) op mijn zus.|lijkt|lijken§Het onderwerp is het meisje, niet de rode jas.|lijk|leek',
 'De leerlingen van klas 2b ___ (verdienen) een compliment.|verdienen|verdient§Het onderwerp is de leerlingen: meervoud.|verdiend|verdien',
 'Hoe ___ (heten) de jongen die gisteren ___ (winnen)?|heet … won|heten … won§De jongen is enkelvoud.|heet … wonnen§Bij won is de jongen het onderwerp.|heette … wint',
 'Iedereen die zich ___ (aanmelden), krijgt een bevestiging.|aanmeldt|aanmelden§Iedereen is enkelvoud.|aanmeld|aanmeldde',
 'uitleg:Zoek bij elke persoonsvorm het eigen onderwerp. Laat bijvoeglijke bepalingen (met de rode jas, van klas 2b) weg.']);
P(S_('S8.komma',8,'leestekens','Komma\'s in samengestelde zinnen','Je zet een komma tussen twee persoonsvormen die naast elkaar staan: "Als het regent, blijf ik thuis." Ook bij een uitbreiding of een uitroep: "Sara, kom je?", "Ja, dat klopt." Voor "en" komt meestal geen komma, voor "maar" vaak wel.',{tag:'hoofdletter'}),[
 'Welke zin is goed?|Als het mooi weer is, gaan we naar het strand.|Als het mooi weer is gaan we naar het strand.§Twee persoonsvormen naast elkaar (is, gaan): komma ertussen.|Als, het mooi weer is gaan we naar het strand.|Als het mooi weer, is gaan we naar het strand.',
 'Welke zin is goed?|Ik wilde komen, maar ik was ziek.|Ik wilde komen maar, ik was ziek.§De komma staat vóór maar.|Ik wilde, komen maar ik was ziek.|Ik wilde komen maar ik, was ziek.',
 'Welke zin is goed?|Sanne, wil je even helpen?|Sanne wil je even helpen?§Als je iemand aanspreekt, zet je een komma na de naam.|Sanne wil, je even helpen?|Sanne, wil je, even helpen?',
 'Welke zin is goed?|De man die daar loopt, is mijn oom.|De man, die daar loopt is mijn oom.|De man die daar loopt is mijn oom.§Loopt en is staan naast elkaar: komma ertussen.|De man die, daar loopt is mijn oom.',
 'Welke zin is goed?|Nadat we gegeten hadden, gingen we wandelen.|Nadat we gegeten hadden gingen we wandelen.§Twee persoonsvormen naast elkaar: komma.|Nadat, we gegeten hadden gingen we wandelen.|Nadat we, gegeten hadden, gingen we wandelen.',
 'Welke zin is goed?|Nee, dat heb ik niet gezegd.|Nee dat heb ik niet gezegd.§Na ja of nee aan het begin komt een komma.|Nee, dat heb ik, niet gezegd.|Nee dat, heb ik niet gezegd.',
 'Welke zin is goed?|Mijn broer, die in Delft studeert, komt dit weekend thuis.|Mijn broer die in Delft studeert komt dit weekend thuis.§Een uitleg tussendoor zet je tussen komma\'s.|Mijn broer, die in Delft studeert komt dit weekend thuis.§Ook na de uitleg komt een komma.|Mijn broer die in Delft studeert, komt, dit weekend thuis.',
 'uitleg:Komma tussen twee persoonsvormen, na een aanspreking, na ja/nee en rond een uitleg tussendoor.']);
sp('S8.tussen-n',8,'regels','Tussen-n en tussen-s: lastige gevallen',KAT.TUSSEN,[
 'pannenkoek|We bakken ~en.|pannekoek,pannen koek|Pan → pannen: met n.','zonnestraal|Een ~ valt door het raam.|zonnenstraal,zonstraal|Uitzondering: zon heeft hier een -e-, net als zonnebril en zonnebloem.','pijpenstelen|Het regent ~.|pijpestelen,pijpstelen|Pijp → pijpen: met n.','ganzenbord|We spelen ~.|ganzebord,gansbord|Gans → ganzen: met n.',
 'bessensap|Ik drink ~.|bessesap,bessap|Bes → bessen: met n.','hersenschudding|Na de val had ze een ~.|hersensschudding,herseschudding|Hersenen: hersen-, geen extra s.','gedachtegang|Ik volg zijn ~ niet.|gedachtengang,gedachtesgang|Gedachte heeft ook een meervoud op -s (gedachtes): dan geen tussen-n, alleen -e-. Dus gedachtegang.','vredesoverleg|Er is ~ tussen de landen.|vredeoverleg,vredenoverleg|Tussen-s: vredes-.',
 'schapenvlees|In Ierland eten ze veel ~.|schapevlees,schaapvlees|Schaap → schapen: met n.','bananenschil|Pas op voor de ~.|bananeschil,banaanschil|Banaan → bananen: met n.','paardenbloem|In het gras groeit een ~.|paardebloem,paardbloem|Paard → paarden: met n. Sinds 2005 geldt dat ook voor plantnamen.','koninginnenrit|De ~ is de zwaarste etappe.|koninginnerit,koninginrit|Koningin → koninginnen: met n. Alleen Koninginnedag is een uitzondering.']);
SB(S_('S8.saboteur',8,'werkwoorden','Zoek de fout: werkwoorden in langere zinnen','Lees elke zin kritisch. Zoek bij elke persoonsvorm het onderwerp. Verleng voltooide deelwoorden en gebruik \'t kofschip.',{tag:'dt'}),[
 'Lees de tekst over het klimaat.|De aarde {word→wordt} steeds warmer. # Dat komt door de uitstoot van broeikasgassen. # Wetenschappers verwachten dat de zeespiegel stijgt. # Daarom worden de dijken verhoogd.|De aarde (enkelvoud) + stam + t: wordt.|dt',
 'Lees de aankondiging.|Het concert dat gepland stond voor zaterdag, {is uitgestelt→is uitgesteld}. # De zanger is ziek. # Kaartjes blijven geldig. # Een nieuwe datum volgt.|Voltooid deelwoord: het uitgestelde concert, dus een d.|kofschip',
 'Lees de tekst.|Mijn zus {studeerd→studeert} geneeskunde in Leiden. # Ze woont op kamers. # Elk weekend komt ze naar huis. # Dan neemt ze haar was mee.|Mijn zus + stam + t: studeert.|dt',
 'Lees de recensie.|Het boek {verteld→vertelt} het verhaal van een vluchteling. # De hoofdpersoon is twaalf jaar. # Hij reist alleen naar Europa. # Het boek is ontroerend en spannend.|Het boek + stam + t: vertelt. Het is geen voltooid deelwoord.|dt',
 'Lees het verslag.|Tijdens de excursie {bezichtigde→bezichtigden} we een oude molen. # De molenaar vertelde hoe meel wordt gemaakt. # We mochten zelf aan de wieken draaien. # Het was erg interessant.|We is meervoud: bezichtigden.|dt',
 'Lees het artikel.|Steeds meer jongeren {kiest→kiezen} voor een tussenjaar. # Ze willen eerst reizen of werken. # Daarna beginnen ze aan een studie. # Volgens onderzoekers is dat vaak een goede keuze.|Het onderwerp is jongeren (meervoud): kiezen.|dt']);

// ---------- Niveau 9 (vwo 3 / 2F→3F) ----------
sp('S9.lastig',9,'leenwoorden','Woorden die vaak fout gaan',KAT.LASTIG,[
 'onmiddellijk|Kom ~ hier!|onmiddelijk,onmidellijk|on + middel + lijk: twee keer dubbel.','interessant|Wat een ~ boek!|intressant,interresant|in-te-res-sant.','definitief|De uitslag is ~.|difinitief,definitiev|de-fi-ni-tief.','enthousiast|De klas reageerde ~.|entousiast,enthoesiast|Met th, en -ou- klinkt als oe.',
 'trouwens|Ik ga ~ ook.|trouwes,trauwens|Met -ens.','eventueel|We kunnen ~ morgen afspreken.|eventuëel,evenueel|e-ven-tu-eel.','parallel|De lijnen lopen ~.|paralel,parralel|Eén r, twee keer l: pa-ral-lel.','bibliotheek|Ik leen een boek in de ~.|biebliotheek,bibliotheck|Met th: bi-bli-o-theek.',
 'accommodatie|De ~ was erg luxe.|accomodatie,acommodatie|Dubbel c en dubbel m.','commissie|De ~ neemt een besluit.|comissie,commisie|Dubbel m, dubbel s.','tegenwoordig|~ heeft iedereen een telefoon.|tegewoordig,tegenwoordich|tegen + woordig.','categorie|In welke ~ val jij?|catagorie,kategorie|ca-te-go-rie.',
 'vanzelfsprekend|Het is niet ~ dat je wint.|vanzelf sprekend,vanzelfsprekent|Aaneen, verleng: vanzelfsprekende.','sowieso|Ik kom ~.|zowiezo,sowiezo|Met s en w.']);
P(S_('S9.aaneen',9,'regels','Aaneen of los: samenstellingen en vaste combinaties','Een samenstelling schrijf je aan elkaar: voetbalveld, schoolreisje, zonnebrandcrème. Vaste woordgroepen schrijf je los: ten slotte, op dit moment, in plaats van. Let op het verschil in betekenis: tenminste (in elk geval) en ten minste (minimaal).',{tag:'tussenn'}),[
 'Welke zin is goed?|We spelen op het voetbalveld.|We spelen op het voetbal veld.§Een samenstelling schrijf je aan elkaar.|We spelen op het voet-bal-veld.|We spelen op het Voetbalveld.',
 'Welke zin is goed?|Ten slotte bedank ik iedereen.|Tenslotte bedank ik iedereen.§Ten slotte (tot slot) schrijf je los.|Ten-slotte bedank ik iedereen.|Tenslot bedank ik iedereen.',
 'Welke zin is goed?|Je moet ten minste vijf vragen beantwoorden.|Je moet tenminste vijf vragen beantwoorden.§Minimaal = ten minste, los.|Je moet ten-minste vijf vragen beantwoorden.|Je moet tenminsten vijf vragen beantwoorden.',
 'Welke zin is goed?|Hij komt niet, tenminste dat zei hij.|Hij komt niet, ten minste dat zei hij.§In de betekenis "in elk geval" schrijf je tenminste aan elkaar.|Hij komt niet, ten-minste dat zei hij.|Hij komt niet, tenminsten dat zei hij.',
 'Welke zin is goed?|In plaats van thee drink ik koffie.|Inplaats van thee drink ik koffie.§In plaats van schrijf je los.|In plaatsvan thee drink ik koffie.|Inplaatsvan thee drink ik koffie.',
 'Welke zin is goed?|Ik heb mijn zonnebrandcrème vergeten.|Ik heb mijn zonnebrand crème vergeten.§Een samenstelling schrijf je aan elkaar.|Ik heb mijn zonne brandcrème vergeten.|Ik heb mijn zonnenbrandcrème vergeten.',
 'Welke zin is goed?|Op dit moment is de winkel gesloten.|Opdit moment is de winkel gesloten.§Een vaste woordgroep schrijf je los.|Op ditmoment is de winkel gesloten.|Opditmoment is de winkel gesloten.',
 'Welke zin is goed?|Hij vertrok halverwege de film.|Hij vertrok halver wege de film.§Halverwege is één woord.|Hij vertrok halfweg de film.|Hij vertrok halverweg de film.',
 'Welke zin is goed?|Dat is de enige manier om erachter te komen.|Dat is de enige manier om er achter te komen.§Erachter komen: aan elkaar.|Dat is de enige manier om erachterte komen.|Dat is de enige manier om er-achter te komen.',
 'uitleg:Samenstellingen aan elkaar, vaste woordgroepen los. Let op tenminste (in elk geval) en ten minste (minimaal).']);
P(S_('S9.ww-lastig',9,'werkwoorden','Lastige werkwoordsvormen','Let op: bij een vraag met <b>je</b> achter de persoonsvorm valt de t weg, maar alleen als je het onderwerp is ("Word je moe?"). Bij "Wordt je broer moe?" is je broer het onderwerp: wél een t. Bij u kan "u hebt" en "u heeft". De gebiedende wijs is de stam: "Word wakker!", "Houd vol!"',{tag:'dt',verwar:['S7.homofonen','S8.ww-zin']}),[
 '___ (worden) je vader ook vijftig dit jaar?|Wordt|Word§Het onderwerp is je vader, niet je. Dus stam + t.|Worden|Wort',
 '___ (worden) je niet moe van al dat lopen?|Word|Wordt§Je is het onderwerp en staat achter de persoonsvorm: geen t.|Worden|Wort',
 '___ (houden) je jas aan, het is koud!|Houd|Houdt§De gebiedende wijs is de stam, zonder t.|Houden|Hout',
 '___ (vinden) je zus het ook leuk?|Vindt|Vind§Je zus is het onderwerp: stam + t.|Vinden|Vint',
 'Wanneer ___ (antwoorden) jij op mijn bericht?|antwoord|antwoordt§Jij staat achter de persoonsvorm: geen t.|antwoorde|antwoorden',
 '___ (raden) eens wie er jarig is!|Raad|Raadt§Gebiedende wijs: de stam.|Raden|Raat',
 'Wat ___ (vinden) jouw ouders van je cijfers?|vinden|vindt§Het onderwerp is jouw ouders: meervoud.|vind|vint',
 'Gisteren ___ (verbranden) ik me aan de pan.|verbrandde|verbrande§Verleden tijd: stam verbrand + de.|verbrand§Dit is de tegenwoordige tijd; de zin gaat over gisteren.|verbrandt§Bij ik nooit stam + t.',
 'uitleg:Is je het onderwerp en staat het achter de persoonsvorm? Dan geen t. Is "je + zelfstandig naamwoord" het onderwerp? Dan wel een t.']);
SB(S_('S9.saboteur',9,'werkwoorden','Zoek de fout in een betoog','Lees als een redacteur: controleer elke persoonsvorm en elk voltooid deelwoord. Een fout zit vaak in een lange zin met een bijzin.',{tag:'dt'}),[
 'Lees het fragment uit een betoog.|Veel scholen verbieden de telefoon in de klas. # Dat is volgens mij een goede zaak. # Een leerling die steeds op zijn telefoon {kijkt→kijkt} raakt afgeleid. # Onderzoek {toond→toont} aan dat de concentratie dan daalt. # Bovendien worden er minder ruzies gemaakt.|Onderzoek + stam + t: toont.|dt',
 'Lees het fragment.|De gemeente heeft besloten de bibliotheek te sluiten. # Volgens de wethouder {word→wordt} de bieb te weinig bezocht. # Bewoners zijn het daar niet mee eens. # Zij hebben een petitie aangeboden.|De bieb is het onderwerp: wordt.|dt',
 'Lees het fragment.|Sinds de invoering van de nieuwe regel {zijn→is} het aantal ongelukken gedaald. # Dat blijkt uit cijfers van de politie. # Toch willen sommige politici de regel afschaffen. # Dat lijkt mij onverstandig.|Het onderwerp is het aantal (enkelvoud): is gedaald.|stijl',
 'Lees het fragment.|Iedereen {heb→heeft} recht op goed onderwijs. # Dat staat in de grondwet. # Toch is niet elke school even goed. # Daarom moet de overheid meer investeren.|Iedereen is enkelvoud: heeft.|dt',
 'Lees het fragment.|De directeur {beantwoorde→beantwoordde} alle vragen van de ouders. # Hij legde uit waarom het rooster verandert. # De meeste ouders waren tevreden. # Een paar ouders willen nog een gesprek.|Verleden tijd: stam beantwoord + de: beantwoordde.|kofschip',
 'Lees het fragment.|De storm {veroorzaakde→veroorzaakte} een grote stroomstoring. # Duizenden huizen zaten zonder licht. # De netbeheerder werkte de hele nacht door. # Pas de volgende ochtend was alles hersteld.|Veroorzaken: de stam is veroorzaak. De k zit in \'t kofschip, dus veroorzaakte.|kofschip'].map(x=>x.replace('{kijkt→kijkt}','kijkt')));

// ---------- Niveau 10 (vwo 4 / 3F) ----------
sp('S10.lastig',10,'leenwoorden','Lastige woorden in zakelijke teksten',KAT.LASTIG,[
 'consequentie|Die keuze heeft een grote ~.|consekwentie,konsequentie|con-se-quen-tie.','hypothese|De onderzoeker toetst een ~.|hypotese,hipothese|Met y en th.','criterium|Aan welk ~ moet het voldoen?|kriterium,criteria§Criteria is het meervoud.|Enkelvoud criterium, meervoud criteria.','faillissement|Het bedrijf ging ~.|faillisement,failliesement|Dubbel l, dubbel s.',
 'millennium|We leven in het derde ~.|milennium,millenium|Dubbel l, dubbel n.','representatief|De steekproef is niet ~.|representatiev,represantatief|re-pre-sen-ta-tief.','geëmancipeerd|Zij is een ~e vrouw.|geemancipeerd,geëmancipeert|Trema op de e, verleng: d.','synchroon|De dansers bewegen ~.|sinchroon,synchroom|Met y en ch.',
 'pseudoniem|De schrijver gebruikt een ~.|seudoniem,pseudonym|Met ps.','asymmetrisch|De vorm is ~.|asymetrisch,assymmetrisch|a + symmetrisch: één s, dubbel m.','procedure|Volg de ~ stap voor stap.|procedurre,prosedure|pro-ce-du-re.','recensie|Ik lees een ~ van de film.|recentie,resensie|re-cen-sie.',
 'stakeholder|Elke ~ krijgt een stem.|stakehouder,steekholder|Engels leenwoord.','officieel|Het is nu ~.|officiëel,offiecieel|of-fi-ci-eel, zonder trema.']);
P(S_('S10.ww-lastig',10,'werkwoorden','Werkwoordspelling: de lastigste gevallen','Lastige gevallen: (1) het onderwerp staat ver weg of achter de persoonsvorm; (2) een vorm kan zowel persoonsvorm als voltooid deelwoord zijn (hij verbrandt / hij heeft verbrand); (3) Engelse werkwoorden; (4) stam op -d + t (hij beantwoordt). Werk altijd met het stappenplan.',{tag:'dt',verwar:['S9.ww-lastig']}),[
 'Het rapport dat gisteren door de commissie ___ (presenteren), bevat veel aanbevelingen.|werd gepresenteerd|werd gepresenteert§Voltooid deelwoord: het gepresenteerde rapport, met een d.|wordt gepresenteerd§De zin gaat over gisteren.|werd presenteerd',
 'Na lang overleg ___ (beslissen) de raad gisteren om de school te sluiten.|besliste|beslisde§De laatste letter van de stam is s: \'t kofschip, -te.|beslist|beslissen',
 'Het ___ (verbazen) mij dat niemand reageert.|verbaast|verbaasd§Het is de persoonsvorm in de tegenwoordige tijd: stam + t.|verbaas|verbaasdt',
 'Ik ben erg ___ (verbazen) over de uitslag.|verbaasd|verbaast§Hier is het een voltooid deelwoord (de verbaasde blik), met een d.|verbaas|verbaasdt',
 'De resultaten van het onderzoek ___ (worden) volgende week bekendgemaakt.|worden|wordt§Het onderwerp is de resultaten: meervoud.|word|werd',
 'Hij ___ (beantwoorden) elke mail binnen een dag.|beantwoordt|beantwoord§Hij + stam (beantwoord) + t.|beantwoorde|beantwoordde§De zin staat in de tegenwoordige tijd.',
 'Het ___ (updaten) systeem werkt sneller dan het oude.|geüpdatete|geüpdate§Voltooid deelwoord geüpdatet + e.|geupdatete§Trema op de u.|updatete',
 'Wat ___ (vinden) jij en je zus van het plan?|vinden|vind§Het onderwerp (jij en je zus) is meervoud.|vindt|vond',
 'uitleg:Gebruik het stappenplan: onderwerp → persoonsvorm → tijd → regel. Bij twijfel tussen d/t: verleng.']);
P(S_('S10.leestekens',10,'leestekens','Puntkomma, dubbele punt en gedachtestreepje','Een dubbele punt kondigt iets aan: een opsomming, uitleg of citaat. Een puntkomma scheidt twee zinnen die inhoudelijk sterk samenhangen (sterker dan een komma, zwakker dan een punt). Een gedachtestreepje markeert een uitweiding of een verrassende wending.',{tag:'hoofdletter'}),[
 'Welk leesteken past het best? <i>Neem mee ___ een pen, een rekenmachine en een geodriehoek.</i>|:|;§Een puntkomma kondigt niets aan.|,|–',
 'Welk leesteken past het best? <i>Het regende de hele dag ___ toch ging de wedstrijd door.</i>|;|:§Er volgt geen uitleg of opsomming.|?|"',
 'Welke zin is goed?|Er is één oplossing: harder werken.|Er is één oplossing; harder werken.§Er volgt een aankondiging: dubbele punt.|Er is één oplossing, harder werken.|Er is één oplossing. Harder werken;',
 'Welke zin is goed?|Hij won de prijs – tot ieders verbazing.|Hij won de prijs; tot ieders verbazing.§Tot ieders verbazing is geen zin; een puntkomma scheidt zinnen.|Hij won de prijs: tot ieders verbazing:|Hij won de prijs, – tot ieders verbazing.',
 'Welke zin is goed?|Sommige leerlingen kozen biologie; anderen kozen economie.|Sommige leerlingen kozen biologie: anderen kozen economie.§Het tweede deel is geen uitleg van het eerste.|Sommige leerlingen kozen biologie, anderen; kozen economie.|Sommige leerlingen kozen biologie anderen kozen economie.',
 'Welk leesteken past het best? <i>De minister zei het duidelijk ___ "Dit gaat niet door."</i>|:|;|,|–',
 'Welke zin is goed?|De oorzaak is bekend: een kortsluiting.|De oorzaak is bekend; een kortsluiting.§Er volgt een uitleg: dubbele punt.|De oorzaak is bekend, een kortsluiting;|De oorzaak: is bekend een kortsluiting.',
 'uitleg:Dubbele punt: er komt iets aan. Puntkomma: twee volledige, nauw verwante zinnen. Gedachtestreepje: uitweiding of wending.']);
SB(S_('S10.saboteur',10,'werkwoorden','Redigeren: zoek de fout in een zakelijke tekst','Redigeer de tekst: controleer elke persoonsvorm, elk voltooid deelwoord en de verleden tijd.',{tag:'dt'}),[
 'Lees de alinea uit een verslag.|Het onderzoek is uitgevoerd onder 400 leerlingen. # Uit de resultaten {blijkt→blijkt} dat de meeste leerlingen te weinig slapen. # Een kwart van de ondervraagden {geeft→geeft} aan na middernacht naar bed te gaan. # Dit {heeft→hebben} gevolgen voor de schoolprestaties.|Dit is het onderwerp (enkelvoud): heeft.|dt',
 'Lees de alinea.|De school {heeft→heeft} een nieuw beleid opgesteld. # Leerlingen die drie keer te laat {komt→komen}, moeten zich melden. # Ouders worden daarover ingelicht. # Het beleid wordt na een jaar geëvalueerd.|Die verwijst naar leerlingen: meervoud, komen.|dt',
 'Lees de alinea.|De commissie {heeft→heeft} het voorstel {beoordeelt→beoordeeld}. # Zij concludeert dat het plan haalbaar is. # Wel {wordt→wordt} aangeraden de kosten opnieuw te berekenen. # Een definitief besluit volgt in juni.|Voltooid deelwoord: het beoordeelde voorstel, dus een d.|kofschip',
 'Lees de alinea.|De resultaten zijn {representatief→representatief} voor alle scholen. # Toch {moet→moeten} we voorzichtig zijn met conclusies. # De steekproef was namelijk klein. # Vervolgonderzoek {is→is} daarom {noodzakelijk→noodzakelijk}.|We is meervoud: moeten.|dt',
 'Lees de alinea.|Het faillissement van het bedrijf kwam als een verrassing. # Honderden werknemers verloren hun baan. # De vakbond eist nu een sociaal plan. # De curator {onderzoek→onderzoekt} de boekhouding.|De curator (hij) is het onderwerp: stam + t, onderzoekt.|dt'].map(x=>x.replace(/\{([^}→]*)→\1\}/g,'$1')));

// ---------- Niveau 11 (vwo 5 / 3F) ----------
sp('S11.lastig',11,'leenwoorden','Lastige woorden en leenwoorden op 3F-niveau',KAT.LASTIG,[
 'ambitieus|Ze heeft een ~ plan.|ambitieuze§Zonder zelfstandig naamwoord erachter geen -e.,ambiesjeus|Uit het Frans: -tieus.','connotatie|Dat woord heeft een negatieve ~.|connontatie,konnotatie|con-no-ta-tie.','ressentiment|Er heerst veel ~ in de wijk.|resentiment,ressentiement|Dubbel s.','mediëren|Een bemiddelaar probeert te ~.|medieren,mediëeren|Trema op de e.',
 'nuance|Je mist de ~ in zijn betoog.|nuanse,nuancé|nu-an-ce.','argumentatie|De ~ is zwak.|argumentasie,argummentatie|ar-gu-men-ta-tie.','paradox|Dat is een echte ~.|paradocks,paredox|Met x.','pittoresk|Het dorp is ~.|pitoresk,pittoreks|Dubbel t.',
 'vice versa|Hij helpt haar en ~.|vise versa,visa versa|Latijn, los geschreven.','ad hoc|Het besluit werd ~ genomen.|adhoc,ad-hoc|Latijn, los.','pakweg|Het duurt ~ een uur.|pak weg,pakwech|Aaneen.','überhaupt|Heb je het ~ gelezen?|uberhaupt,überhoupt|Duits leenwoord met umlaut.']);
P(S_('S11.ww',11,'werkwoorden','Werkwoordspelling en congruentie in complexe zinnen','Congruentie: de persoonsvorm past bij het onderwerp. Let op: bij "het aantal leerlingen" is aantal het hoofdwoord, dus enkelvoud (bij "een groot aantal leerlingen" mag enkelvoud én meervoud). "Noch hij noch zij" volgt het dichtstbijzijnde deel. Je schrijft "u bent" en "u hebt/heeft". En in een vraag krijgt de persoonsvorm geen t als je erachter staat en het onderwerp is (Word je moe?), maar wel als je bij een ander onderwerp hoort (Wordt je broer moe?).',{tag:'dt',verwar:['S10.ww-lastig']}),[
 'Het aantal aanmeldingen ___ (zijn) dit jaar flink gestegen.|is|zijn§Het hoofdwoord van het onderwerp is aantal (het aantal): enkelvoud.|ben|waren',
 'Zowel de docent als de leerlingen ___ (vinden) het nieuwe rooster prettig.|vinden|vindt§Zowel … als … met twee delen: meervoud.|vind|vond',
 'Ieder van de deelnemers ___ (ontvangen) een certificaat.|ontvangt|ontvangen§Ieder is het onderwerp: enkelvoud.|ontvang|ontvangd',
 'De commissie, bestaande uit vijf leden, ___ (vergaderen) maandelijks.|vergadert|vergaderen§Het onderwerp is de commissie: enkelvoud.|vergaderd§Dit is een voltooid deelwoord.|vergader',
 'Wat ___ (betekenen) deze resultaten voor het beleid?|betekenen|betekent§Het onderwerp is deze resultaten (meervoud), dat staat achter de persoonsvorm.|betekend|beteken',
 'Er ___ (zijn) de afgelopen jaren veel onderzoek gedaan.|is|zijn§Onderzoek is enkelvoud.|ben|waren§Het onderwerp onderzoek is enkelvoud, en de zin staat in de voltooide tijd.',
 'Wat ___ (vinden) u van ons voorstel?|vindt|vind§Bij u altijd stam + t, ook na de persoonsvorm.|vinden|vint',
 'Het merendeel van de klachten ___ (gaan) over de wachttijd.|gaat|gaan§Het hoofdwoord is merendeel: enkelvoud.|gaad|ging',
 'uitleg:Zoek het hoofdwoord van het onderwerp: aantal, merendeel en ieder zijn enkelvoud. Bij u altijd stam + t.']);
P(S_('S11.hoofdletters',11,'leestekens','Hoofdletters en afkortingen in formele teksten','Instellingen, wetten en documenten met een eigen naam krijgen een hoofdletter (de Eerste Kamer, de Grondwet). Een algemene verwijzing niet (een kamerlid, de minister van Onderwijs). Afkortingen: zonder punten als je ze als letters uitspreekt (EU, NS, vwo), met punten bij verkorte woorden (bijv., d.w.z., o.a.).',{tag:'hoofdletter'}),[
 'Welke zin is goed?|Het wetsvoorstel ligt bij de Eerste Kamer.|Het wetsvoorstel ligt bij de eerste kamer.§De Eerste Kamer is een instelling met een eigen naam.|Het Wetsvoorstel ligt bij de Eerste Kamer.|Het wetsvoorstel ligt bij de Eerste kamer.',
 'Welke zin is goed?|Een kamerlid stelde vragen aan de minister.|Een Kamerlid stelde vragen aan de Minister.§Minister is een functie zonder naam: kleine letter.|Een kamerlid stelde vragen aan de Minister.|Een Kamerlid stelde vragen aan de minister van onderwijs.',
 'Welke afkorting is goed geschreven?|d.w.z.|dwz§Afkortingen van verkorte woorden krijgen punten.|d.w.z|D.W.Z.',
 'Welke afkorting is goed geschreven?|bijv.|bv|bijv|Bijv.',
 'Welke zin is goed?|Mijn zus zit op het vwo.|Mijn zus zit op het VWO.§Schoolsoorten schrijf je met kleine letters.|Mijn zus zit op het v.w.o.|Mijn zus zit op het Vwo.',
 'Welke zin is goed?|Dit staat in artikel 1 van de Grondwet.|Dit staat in artikel 1 van de grondwet.§De Nederlandse Grondwet is een eigennaam.|Dit staat in Artikel 1 van de Grondwet.|Dit staat in artikel 1 van de Grond Wet.',
 'Welke zin is goed?|De twintigste eeuw was een eeuw van grote veranderingen.|De Twintigste Eeuw was een eeuw van grote veranderingen.§Eeuwen krijgen geen hoofdletter.|De twintigste Eeuw was een eeuw van grote veranderingen.|de twintigste eeuw was een eeuw van grote veranderingen.',
 'uitleg:Eigennamen van instellingen en wetten: hoofdletter. Functies, schoolsoorten en eeuwen: kleine letter.']);
SB(S_('S11.saboteur',11,'werkwoorden','Redigeren op 3F-niveau','Redigeer de tekst als een eindredacteur: controleer de werkwoordspelling en kijk of onderwerp en persoonsvorm bij elkaar passen.',{tag:'dt'}),[
 'Lees het fragment uit een beschouwing.|Kunstmatige intelligentie verandert de arbeidsmarkt ingrijpend. # Het aantal banen voor eenvoudig kantoorwerk {nemen→neemt} sterk af. # Dat betekent niet dat al het werk verdwijnt. # Wel wordt van werknemers verwacht dat zij zich blijven ontwikkelen.|Het hoofdwoord is aantal (het aantal): enkelvoud, neemt.|stijl',
 'Lees het fragment.|De minister heeft het rapport ontvangen. # Hij {bestudeerd→bestudeert} het de komende weken. # Daarna stuurt hij een reactie naar de Tweede Kamer. # Die reactie wordt in het najaar besproken.|Hij + stam + t: bestudeert.|dt',
 'Lees het fragment.|Het debat over de klimaatwet werd {verdaagt→verdaagd}. # Verschillende partijen wilden eerst meer informatie. # De voorzitter stemde daarmee in. # Het debat wordt over twee weken voortgezet.|Voltooid deelwoord: het verdaagde debat, met een d.|kofschip',
 'Lees het fragment.|Zowel de leerlingen als de docent {was→waren} tevreden over de excursie. # Het programma was goed voorbereid. # De gids vertelde boeiend. # Volgend jaar gaat de excursie opnieuw door.|Zowel … als … : meervoud, waren.|stijl',
 'Lees het fragment.|De schrijver gebruikt een pseudoniem om zijn privacy te beschermen. # Zijn roman {word→wordt} alom geprezen. # Critici noemen het boek ambitieus en origineel. # Toch weet niemand wie hij is.|Zijn roman (hij) is het onderwerp: stam + t, wordt.|dt'].map(x=>x.replace(/\{([^}→]*)→\1\}/g,'$1')));

// ---------- Niveau 12 (vwo 6 / 4F) ----------
sp('S12.lastig',12,'leenwoorden','Moeilijke woorden op 4F-niveau',KAT.LASTIG,[
 'idiosyncrasie|Elke schrijver heeft zijn ~.|idiosyncracie,idiosynkrasie|Met s: idio-syn-cra-sie.','reminiscentie|Het boek is een ~ aan zijn jeugd.|reminissentie,reminiscensie|re-mi-nis-cen-tie.','onomatopee|"Koekoek" is een ~.|onomatopeë,onnomatopee|o-no-ma-to-pee.','cesuur|In de dichtregel valt een ~.|sesuur,cesuure|ce-suur.',
 'connaisseur|Hij is een echte ~ van wijn.|conaisseur,connaiseur|Dubbel n en dubbel s.','perceptie|De ~ van het publiek veranderde.|perseptie,perceptsie|per-cep-tie.','legitiem|Is dat een ~e vraag?|legitim,legietiem|le-gi-tiem.','eufemisme|"Heengaan" is een ~ voor sterven.|eufimisme,eufemism|eu-fe-mis-me.',
 'quasi|Hij deed ~ geïnteresseerd.|kwasi,quasie|Latijn.','sui generis|Dit kunstwerk is ~.|suigeneris,sui-generis|Latijn, los geschreven.','ressort|Dat valt niet onder mijn ~.|resort§Een resort is een vakantieoord.,ressoort|Dubbel s.','exquis|Het diner was ~.|exkies,exquies|Frans, met qu.']);
P(S_('S12.ww',12,'werkwoorden','Werkwoordspelling: de moeilijkste vormen','Op 4F-niveau gaat het om de randgevallen: vormen die zowel persoonsvorm als deelwoord kunnen zijn, het werkwoord in een lange bijzin, Engelse werkwoorden en congruentie bij lastige onderwerpen. Lees de hele zin en bepaal eerst de functie van de vorm.',{tag:'dt',verwar:['S11.ww','S10.ww-lastig']}),[
 'De door de directie ___ (bespreken) maatregelen worden morgen ingevoerd.|besproken|bespraken§Hier is de vorm een voltooid deelwoord dat als bijvoeglijk naamwoord wordt gebruikt.|bespreekte|besprokene',
 'Het aantal klachten dat de afgelopen maand ___ (binnenkomen), is opvallend hoog.|binnenkwam|binnenkwamen§Dat verwijst naar het aantal: enkelvoud.|binnengekomen|binnenkomt',
 'Hij ___ (verwachten) dat de beurs zich snel herstelt.|verwacht|verwachtt§Achter een stam op t komt geen extra t.|verwachtte§De zin staat in de tegenwoordige tijd (herstelt).|verwachten',
 'De gisteren ___ (verwachten) storm bleef uit.|verwachte|verwachtte§Bijvoeglijk gebruikt voltooid deelwoord: verwacht + e.|verwacht|verwachtten',
 'De docent ___ (verwachten) gisteren meer van de klas.|verwachtte|verwachte§Verleden tijd: stam verwacht + te.|verwacht|verwachtten',
 'Wie van jullie ___ (hebben) de opdracht al ingeleverd?|heeft|hebben§Wie is enkelvoud, ook al volgt "van jullie".|hebt|heb',
 'Het ___ (outsourcen) werk bleek duurder dan gedacht.|geoutsourcete|geoutsourcede§De stam eindigt op de klank s: \'t kofschip, -t, + e.|geoutsourcet|outsourcete',
 'Noch de leerlingen noch de docent ___ (weten) waar de sleutel is.|weet|weten§Bij noch … noch … volgt de persoonsvorm het dichtstbijzijnde deel: de docent.|wist|weten zij',
 'uitleg:Bepaal eerst de functie: persoonsvorm (tijd en onderwerp) of voltooid deelwoord (verlengen). Zoek bij een lange zin het echte onderwerp.']);
P(S_('S12.leestekens',12,'leestekens','Interpunctie in complexe zinnen','Op 4F-niveau gebruik je leestekens om betekenis te sturen. Een komma rond een beperkende bijzin verandert de betekenis: "De leerlingen die ziek waren, bleven thuis" (alleen de zieken) tegenover "De leerlingen, die ziek waren, bleven thuis" (alle leerlingen waren ziek).',{tag:'hoofdletter'}),[
 'Welke zin betekent dat <b>alle</b> deelnemers te laat waren?|De deelnemers, die te laat waren, misten de start.|De deelnemers die te laat waren, misten de start.§Zonder komma\'s gaat het alleen om de deelnemers die te laat waren.|De deelnemers die te laat waren misten de start.§Zonder komma\'s is de bijzin beperkend.|De deelnemers die, te laat waren, misten de start.',
 'Welke zin betekent dat <b>alleen sommige</b> boeken beschadigd zijn?|De boeken die beschadigd zijn, worden vervangen.|De boeken, die beschadigd zijn, worden vervangen.§Met komma\'s zijn alle boeken beschadigd.|De boeken die, beschadigd zijn, worden vervangen.|De boeken; die beschadigd zijn, worden vervangen.',
 'Welke zin is het best gepunctueerd?|De conclusie is helder: het beleid werkt niet.|De conclusie is helder; het beleid werkt niet.§Een uitleg of conclusie kondig je aan met een dubbele punt.|De conclusie is helder, het beleid werkt niet.§Twee hoofdzinnen met alleen een komma: dat is een komma-fout.|De conclusie is helder het beleid werkt niet.',
 'Welke zin is goed?|Hij schreef – en dat verbaasde iedereen – een positieve recensie.|Hij schreef, en dat verbaasde iedereen – een positieve recensie.§Gebruik twee dezelfde tekens rond een uitweiding.|Hij schreef – en dat verbaasde iedereen, een positieve recensie.|Hij schreef en dat verbaasde iedereen een positieve recensie.',
 'Welke zin bevat een kommafout?|De vergadering duurde lang, niemand had nog energie.|De vergadering duurde lang; niemand had nog energie.§Een puntkomma tussen twee hoofdzinnen is goed.|De vergadering duurde lang. Niemand had nog energie.|De vergadering duurde lang, zodat niemand nog energie had.',
 'Welke zin is goed?|"Wie wil", zei de voorzitter, "mag nu reageren."|"Wie wil" zei de voorzitter "mag nu reageren."§Een onderbroken citaat krijgt komma\'s rond de aanduiding van de spreker.|"Wie wil", zei de voorzitter, "Mag nu reageren."§Het citaat loopt door: geen hoofdletter.|"Wie wil", zei de voorzitter: "mag nu reageren."',
 'uitleg:Komma\'s rond een bijzin maken hem uitbreidend (geldt voor allen); zonder komma\'s is hij beperkend. Twee hoofdzinnen scheid je niet met alleen een komma.']);
SB(S_('S12.saboteur',12,'werkwoorden','Eindredactie op 4F-niveau','Lees als eindredacteur: controleer de werkwoordspelling en kijk of onderwerp en persoonsvorm bij elkaar passen. De fout is subtiel.',{tag:'dt'}),[
 'Lees het fragment uit een essay.|De vraag of literatuur ons beter maakt, is oud. # Al bij Aristoteles {word→wordt} zij gesteld. # Moderne onderzoekers zijn sceptischer. # Zij wijzen erop dat lezers vooral bevestiging zoeken.|Zij (de vraag) is het onderwerp, achter de persoonsvorm: wordt.|dt',
 'Lees het fragment.|De door de regering {voorgestelde→voorgestelde} hervorming stuit op verzet. # Critici menen dat zij de kloof tussen arm en rijk {vergroot→vergroot}. # Een meerderheid van de Kamer {staan→staat} echter achter het plan. # Het debat belooft spannend te worden.|Het hoofdwoord is meerderheid: enkelvoud, staat.|stijl',
 'Lees het fragment.|In zijn laatste roman {verkend→verkent} de auteur de grenzen van het geheugen. # De verteller weet niet meer wat echt gebeurd is. # Daardoor ontstaat een onbetrouwbaar perspectief. # Het effect is vervreemdend.|De auteur + stam + t: verkent.|dt',
 'Lees het fragment.|Het onderzoek, dat in 2019 {startte→startte}, is inmiddels afgerond. # De onderzoekers {concludeerden→concludeerden} dat het effect klein is. # Toch {word→wordt} het programma voortgezet. # Dat roept vragen op.|Het programma is het onderwerp: wordt.|dt',
 'Lees het fragment.|De connaisseur {proefte→proefde} de wijn met gesloten ogen. # Hij noemde het aroma complex maar evenwichtig. # Zijn oordeel was voor de wijnboer van groot belang. # Een positieve recensie kan de verkoop verdubbelen.|Proeven heeft in het hele werkwoord een v, en de v zit niet in \'t kofschip: proefde.|kofschip'].map(x=>x.replace(/\{([^}→]*)→\1\}/g,'$1')));

// ===== Groep 4: spellen met plaatjes en klankhokjes =====
// Het kind ziet een plaatje en het woord in klankhokjes. Eén hokje is leeg: daar zit de lastige klank.
// Per categorie een eigen leerdoel, zodat de app kan zien waar het misgaat: ng/nk (luisteren), ei/ij en au/ou
// (onthouden), d/t en g/ch aan het eind (het woord langer maken). Eerst kiezen (tikken), later het hele woord typen.
const NIEUW_HOKJES4_LDS=LDS.length;
const HOOFD4=w=>w.startsWith('ij')?'IJ'+w.slice(2):w[0].toUpperCase()+w.slice(1);
// foute keuzes die toevallig een echt woord zijn, laten we weg (vlak, zaak, ook, vin ...)
const ECHT4=['vlak','zaak','berk','ook','ban','vin','tan','slank','bang','drang','ving','tank','hard','voed','ligt','reist','zijl','peil','sous','guit','huit','bik'];
const HOKJE4=(k,leeg)=>`<span style="display:inline-flex;gap:4px;vertical-align:middle">${k.map((x,i)=>`<span style="display:inline-block;min-width:1.7em;padding:2px 6px;border:2px solid currentColor;border-radius:6px;text-align:center;font-weight:700">${i===leeg?'?':x}</span>`).join('')}</span>`;
// [woord, klanken, plaatje, index van de lastige klank, langer woord (bij verlengen)]
const HOKJES4=[
  {id:'S2.ngnk',naam:'ng of nk? Luister naar het eind',keuze:['ng','nk','ngk','n','nkg'],
    uitleg:'Luister goed naar het eind van het woord. Bij ng hoor je geen k: ring. Bij nk hoor je aan het eind een k: bank.',
    fb:(w,k,goed)=>goed==='nk'?`Zeg ${w} langzaam. Aan het eind hoor je een k. Dan schrijf je nk.`:`Zeg ${w} langzaam. Aan het eind hoor je geen k. Dan schrijf je ng.`,
    woorden:[['ring',['r','i','ng'],'💍',2],['slang',['s','l','a','ng'],'🐍',3],['bank',['b','a','nk'],'🛋️',2],['tang',['t','a','ng'],'🔧',2],['vink',['v','i','nk'],'🐦',2],['koning',['k','o','n','i','ng'],'🤴',4],['tong',['t','o','ng'],'👅',2],['drank',['d','r','a','nk'],'🥤',3]]},
  {id:'S2.eiij',naam:'ei of ij? Dat moet je onthouden',keuze:['ei','ij','ui','y'],
    uitleg:'Ei en ij klinken hetzelfde. Welke je schrijft, moet je onthouden. Kijk goed naar het woord en prent het in: ei in geit, ij in pijl.',
    fb:(w,k,goed)=>`${HOOFD4(w)} schrijf je met ${goed}. Ei en ij klinken hetzelfde, dus dit woord moet je onthouden.`,
    woorden:[['geit',['g','ei','t'],'🐐',1],['trein',['t','r','ei','n'],'🚆',2],['pijl',['p','ij','l'],'🏹',1],['rijst',['r','ij','s','t'],'🍚',1],['prijs',['p','r','ij','s'],'🏆',2],['zeil',['z','ei','l'],'⛵',1],['ijs',['ij','s'],'🍦',0],['brein',['b','r','ei','n'],'🧠',2]]},
  {id:'S2.auou',naam:'au of ou? Dat moet je onthouden',keuze:['au','ou','oe','ui'],
    uitleg:'Au en ou klinken hetzelfde. Welke je schrijft, moet je onthouden: au in auto, ou in hout.',
    fb:(w,k,goed)=>`${HOOFD4(w)} schrijf je met ${goed}. Au en ou klinken hetzelfde, dus dit woord moet je onthouden.`,
    woorden:[['auto',['au','t','o'],'🚗',0],['hout',['h','ou','t'],'🪵',1],['pauw',['p','au','w'],'🦚',1],['touw',['t','ou','w'],'🪢',1],['saus',['s','au','s'],'🥫',1],['goud',['g','ou','d'],'🥇',1],['kous',['k','ou','s'],'🧦',1]]},
  {id:'S2.dteind',naam:'d of t aan het eind? Maak het woord langer',keuze:['d','t','dt','tt'],verleng:true,
    uitleg:'Aan het eind hoor je altijd een t. Maak het woord langer: hond wordt honden. Hoor je dan een d? Dan schrijf je d. Hoor je een t, zoals in voeten? Dan schrijf je t.',
    fb:(w,k,goed,lang)=>`Maak het woord langer: ${lang}. Daarin hoor je een ${goed}. Dus schrijf je ${w}.`,
    woorden:[['hond',['h','o','n','d'],'🐕',3,'honden'],['paard',['p','aa','r','d'],'🐴',3,'paarden'],['brood',['b','r','oo','d'],'🍞',3,'broden'],['hoed',['h','oe','d'],'🎩',2,'hoeden'],['bed',['b','e','d'],'🛏️',2,'bedden'],['voet',['v','oe','t'],'🦶',2,'voeten'],['hart',['h','a','r','t'],'❤️',3,'harten'],['kat',['k','a','t'],'🐈',2,'katten'],['bord',['b','o','r','d'],'🍽️',3,'borden']]},
  {id:'S2.gcheind',naam:'g of ch aan het eind? Maak het woord langer',keuze:['g','ch','k','gg'],verleng:true,
    uitleg:'Aan het eind klinken g en ch hetzelfde. Maak het woord langer: vlag wordt vlaggen. Hoor je dan een g? Dan schrijf je g. Blijft het ch, zoals in lichten? Dan schrijf je ch.',
    fb:(w,k,goed,lang)=>`Maak het woord langer: ${lang}. Daarin hoor je ${goed==='g'?'een g':'ch'}. Dus schrijf je ${w}.`,
    woorden:[['vlag',['v','l','a','g'],'🚩',3,'vlaggen'],['zaag',['z','aa','g'],'🪚',2,'zagen'],['berg',['b','e','r','g'],'⛰️',3,'bergen'],['licht',['l','i','ch','t'],'💡',2,'lichten'],['nacht',['n','a','ch','t'],'🌃',2,'nachten'],['oog',['oo','g'],'👁️',1,'ogen'],['weg',['w','e','g'],'🛣️',2,'wegen'],['big',['b','i','g'],'🐖',2,'biggen']]}
];
HOKJES4.forEach(c=>{
  L({id:c.id,niv:2,dom:'S',sub:'klanken',naam:c.naam,
    uitleg:c.uitleg,
    gen:r=>{ const [w,k,e,i,lang]=r.pick(c.woorden); return {w,k,e,i,lang:lang||''} },
    vraag:v=>`Kijk naar het plaatje: <span style="font-size:2em;line-height:1">${v.e}</span> ${HOKJE4(v.k,v.i)}<br>Hoe schrijf je het woord?`,
    opties:v=>[[v.w,true]].concat(LD[c.id].fouten(v).map(f=>[f[0],false,f[1],f[2]])),
    antw:v=>v.w,
    fouten:v=>{ const goed=v.k[v.i]; return c.keuze.filter(x=>x!==goed).map(x=>{ const k=v.k.slice(); k[v.i]=x; return [k.join(''),c.fb(v.w,v.k,goed,v.lang),c.id.slice(3)] }).filter(f=>!ECHT4.includes(f[0])).slice(0,2) },
    goedUitleg:v=>c.verleng?`Goed: ${v.w}. Langer: ${v.lang}.`:`Goed: ${v.w} ${v.e}`
  });
});
LDS.slice(NIEUW_HOKJES4_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,17) });

// ===== Grammatica en schrijven: zinsbouw, woordsoorten, zinsdelen, formuleren en tekst schrijven, Niveau 1 t/m 12 =====
// Didactiek: grammatica is hier een hulpmiddel voor spelling (persoonsvorm en onderwerp voor de werkwoordspelling) en voor
// helder schrijven. Zinsdelen worden aangetikt in echte zinnen (vaste volgorde: persoonsvorm → onderwerp → gezegde → rest).
// Schrijven kan niet automatisch nagekeken worden; daarom werkt de leerling met deelvaardigheden die wel na te kijken zijn:
// zinnen ordenen, verbindingswoorden kiezen, stijlfouten opsporen en drie antwoorden vergelijken met een kijkwijzer.
const Z_=(id,niv,sub,naam,uitleg,extra={})=>{ if(uitleg&&typeof uitleg==='object'){ extra=uitleg; uitleg='' } return Object.assign({id,niv,dom:'Z',sub,naam},uitleg?{uitleg}:{},extra) };
const ZINSDEEL_UITLEG={
  pv:'De persoonsvorm vind je zo: maak de zin vragend (het werkwoord dat vooraan komt, is de persoonsvorm) of verander de tijd (het werkwoord dat verandert, is de persoonsvorm). Er is maar één persoonsvorm per (hoofd)zin.',
  o:'Het onderwerp vind je met de vraag: wie of wat + persoonsvorm? Het onderwerp verandert mee als je de persoonsvorm meervoud maakt.',
  wg:'Het werkwoordelijk gezegde bestaat uit alle werkwoorden in de zin (de persoonsvorm plus de andere werkwoorden). Te + werkwoord hoort er ook bij.',
  lv:'Het lijdend voorwerp vind je met de vraag: wie of wat + gezegde + onderwerp? (Wat eet Sem? Een appel.) In een lijdende zin is er geen lijdend voorwerp.',
  mv:'Het meewerkend voorwerp vind je met: aan of voor wie + gezegde + onderwerp + lijdend voorwerp? Je kunt er vaak "aan" of "voor" voor zetten.',
  bb:'Een bijwoordelijke bepaling vertelt meer over de handeling: wanneer, waar, hoe, waarom. Het is wat overblijft als je de andere zinsdelen hebt gevonden.',
  ng:'Een naamwoordelijk gezegde staat bij een koppelwerkwoord (zijn, worden, blijven, lijken, schijnen, blijken, heten). Het zegt iets over het onderwerp: Sem is ziek. Het gezegde is dan: is ziek.',
  vv:'Een voorzetselvoorwerp hoort vast bij het werkwoord en begint met een vast voorzetsel: wachten op, denken aan, houden van. Je kunt het voorzetsel niet vervangen.',
};

// ---------- Niveau 1 (groep 3) ----------
VG(Z_('Z1.zinsbouw',1,'zinsbouw','Woorden in de goede volgorde','Een zin begint met een hoofdletter. Zoek het woord met de hoofdletter: dat komt eerst. Het woord met de punt komt aan het eind.'),[
 'Zet de woorden in de goede volgorde.|Ik # eet # een # appel.','Zet de woorden in de goede volgorde.|De # kat # slaapt.','Zet de woorden in de goede volgorde.|Sam # heeft # een # bal.',
 'Zet de woorden in de goede volgorde.|Wij # gaan # naar # school.','Zet de woorden in de goede volgorde.|Mama # leest # een # boek.','Zet de woorden in de goede volgorde.|De # zon # is # heet.',
 'Zet de woorden in de goede volgorde.|Het # paard # rent # snel.','Zet de woorden in de goede volgorde.|Ik # zie # een # vis.','Zet de woorden in de goede volgorde.|Lisa # zit # op # de # bank.']);
P(Z_('Z1.zin',1,'zinsbouw','Is het een zin?','Een zin vertelt iets helemaal. Hij begint met een hoofdletter en eindigt met een punt, vraagteken of uitroepteken. "De hond" is geen zin: je weet niet wat de hond doet.',{flits:true,tag:'zinsdeel'}),[
 'Welke zin is helemaal af?|De hond blaft.|De hond.§Wat doet de hond? Er ontbreekt iets.|blaft hard§Wie blaft er?|De hond en',
 'Welke zin is helemaal af?|Ik speel buiten.|Ik buiten.§Wat doe je buiten?|speel buiten§Wie speelt er?|Ik speel en',
 'Welke zin is helemaal af?|Papa kookt soep.|Papa soep.§Wat doet papa?|kookt soep§Wie kookt er?|Papa en soep',
 'Welke zin is helemaal af?|Wij lezen een boek.|Wij een boek.§Wat doen wij?|lezen boek§Wie leest er?|een boek lezen',
 'Welke zin is helemaal af?|De vogel vliegt weg.|De vogel weg.|vliegt weg|De vogel en de',
 'Welke zin is helemaal af?|Ik heb dorst.|Ik dorst.|heb dorst|dorst heb',
 'uitleg:Een hele zin zegt wie iets doet en wat hij doet.']);
T(Z_('Z1.woordsoort',1,'woordsoorten','Tik het ding of dier aan','Een woord voor een mens, dier of ding kun je tellen en je kunt er "de" of "het" voor zetten: de kat, het huis.',{tag:'woordsoort'}),[
 'Tik het dier aan.|De *kat* is zwart.|Een kat is een dier.','Tik het dier aan.|Ik zie een *koe*.|Een koe is een dier.','Tik het ding aan.|De *bal* is rood.|Een bal is een ding.',
 'Tik het ding aan.|Mama pakt de *tas*.|Een tas is een ding.','Tik het dier aan.|Daar zwemt een *vis*.|Een vis is een dier.','Tik het ding aan.|Ik lees een *boek*.|Een boek is een ding.',
 'Tik het dier aan.|Het *paard* rent hard.|Een paard is een dier.','Tik het ding aan.|De *fiets* is nieuw.|Een fiets is een ding.']);

// ---------- Niveau 2 (groep 4) ----------
VG(Z_('Z2.zinsbouw',2,'zinsbouw','Zinnen in de goede volgorde','Lees alle zinnen eerst. Wat gebeurt er eerst? Woorden als eerst, toen, daarna en ten slotte helpen je.'),[
 'Zet de zinnen in de goede volgorde.|Eerst pak ik mijn tandenborstel. # Dan doe ik er tandpasta op. # Daarna poets ik mijn tanden. # Ten slotte spoel ik mijn mond.',
 'Zet de zinnen in de goede volgorde.|Lisa plant een zaadje. # Ze geeft het elke dag water. # Er komt een klein plantje. # Na een maand is er een bloem.',
 'Zet de zinnen in de goede volgorde.|Tom trekt zijn jas aan. # Hij loopt naar buiten. # Hij stapt op zijn fiets. # Hij fietst naar school.',
 'Zet de zinnen in de goede volgorde.|Opa koopt meel en eieren. # Hij maakt het beslag. # Hij bakt de pannenkoeken. # We eten ze lekker op.',
 'Zet de woorden in de goede volgorde.|Morgen # gaan # wij # naar # het # strand.','Zet de woorden in de goede volgorde.|Waar # woon # jij?',
 'Zet de woorden in de goede volgorde.|Na # school # speel # ik # buiten.',
 'Zet de zinnen in de goede volgorde.|Sam pakt zijn tas in. # Hij loopt naar de bus. # De bus rijdt naar de dierentuin. # Daar ziet Sam een olifant.',
 'Zet de zinnen in de goede volgorde.|Mila wordt wakker. # Ze kleedt zich aan. # Ze eet een boterham. # Ze fietst naar school.',
 'Zet de woorden in de goede volgorde.|De # kat # slaapt # op # mijn # bed.',
 'Zet de woorden in de goede volgorde.|Mag # ik # een # koekje?']);
P(Z_('Z2.lidwoord',2,'woordsoorten','De of het?','Voor een zelfstandig naamwoord staat de, het of een. Een verkleinwoord is altijd een het-woord: het huisje. Meervoud is altijd de: de huizen.',{flits:true,tag:'woordsoort'}),[
 'Welk woord past? ___ huis is groot.|Het|De§Huis is een het-woord.|Een§Een begint hier met een hoofdletter maar zegt niet welk huis.',
 'Welk woord past? ___ tafel is rond.|De|Het§Tafel is een de-woord.|Dat§Tafel is een de-woord: die tafel, niet dat tafel.',
 'Welk woord past? ___ boompje groeit.|Het|De§Een verkleinwoord is altijd een het-woord.|Des',
 'Welk woord past? ___ kinderen spelen.|De|Het§Meervoud is altijd de.|Een§Bij meervoud kan geen "een".',
 'Welk woord past? ___ paard eet hooi.|Het|De§Paard is een het-woord.|Die§Paard is een het-woord: dat paard, niet die paard.',
 'Welk woord past? ___ appel is rood.|De|Het§Appel is een de-woord.|Des',
 'Welk woord past? ___ meisje lacht.|Het|De§Meisje is een verkleinwoord: het.|Die§Meisje is een het-woord: dat meisje, niet die meisje.',
 'Welk woord past? ___ boeken liggen op tafel.|De|Het§Meervoud is altijd de.|Een',
 'Welk woord past? ___ fiets staat buiten.|De|Het§Fiets is een de-woord.|Dat§Fiets is een de-woord: die fiets, niet dat fiets.',
 'Welk woord past? ___ konijntje slaapt.|Het|De§Een verkleinwoord is altijd een het-woord.|Die§Konijntje is een het-woord: dat konijntje.',
 'Welk woord past? ___ boek ligt op tafel.|Het|De§Boek is een het-woord.|Die§Boek is een het-woord: dat boek, niet die boek.',
 'Welk woord past? ___ schoenen zijn nat.|De|Het§Meervoud is altijd de.|Een§Bij meervoud kan geen "een".',
 'Welk woord past? ___ water is koud.|Het|De§Water is een het-woord.|Die§Water is een het-woord: dat water.',
 'uitleg:Verkleinwoord: het. Meervoud: de. De rest moet je leren door het vaak te horen en te lezen.']);
T(Z_('Z2.werkwoord',2,'woordsoorten','Tik het werkwoord aan','Een werkwoord zegt wat iemand doet (lopen, eten) of is. Je kunt er "ik" voor zetten: ik loop, ik eet.',{tag:'woordsoort'}),[
 'Tik het werkwoord aan.|De hond *rent* in de tuin.|Rennen is iets wat je doet.','Tik het werkwoord aan.|Ik *drink* melk.|Drinken is iets wat je doet.',
 'Tik het werkwoord aan.|Mijn zus *zingt* een liedje.|Zingen is iets wat je doet.','Tik het werkwoord aan.|De vogel *vliegt* hoog.|Vliegen is iets wat je doet.',
 'Tik het werkwoord aan.|Wij *lezen* een boek.|Lezen is iets wat je doet.','Tik het werkwoord aan.|Opa *slaapt* op de bank.|Slapen is iets wat je doet.',
 'Tik het werkwoord aan.|De kinderen *springen* in het water.|Springen is iets wat je doet.','Tik het werkwoord aan.|Papa *bakt* een taart.|Bakken is iets wat je doet.',
 'Tik het werkwoord aan.|De juf *schrijft* op het bord.|Schrijven is iets wat je doet.',
 'Tik het werkwoord aan.|De baby *huilt* hard.|Huilen is iets wat je doet.',
 'Tik het werkwoord aan.|Wij *fietsen* naar school.|Fietsen is iets wat je doet.',
 'Tik het werkwoord aan.|De kikker *springt* in de sloot.|Springen is iets wat je doet.',
 'Tik het werkwoord aan.|Ik *eet* een appel.|Eten is iets wat je doet.']);
P(Z_('Z2.verbinden',2,'schrijven','Zinnen verbinden: en, maar, want','Met <b>en</b> plak je twee dingen aan elkaar. Met <b>maar</b> zeg je dat iets anders is dan je denkt. Met <b>want</b> geef je een reden.',{tag:'verband'}),[
 'Welk woord past? <i>Ik wil buiten spelen, ___ het regent.</i>|maar|want§Het regent is geen reden om buiten te spelen.|en',
 'Welk woord past? <i>Ik neem een jas mee, ___ het is koud.</i>|want|maar§Het koud zijn is de reden.|en',
 'Welk woord past? <i>Sam heeft een hond ___ een kat.</i>|en|want§Er wordt geen reden gegeven.|maar',
 'Welk woord past? <i>Ik ben moe, ___ ik ga nog niet slapen.</i>|maar|want|en§Er is een tegenstelling: moe, toch niet slapen.',
 'Welk woord past? <i>Lisa lacht, ___ de clown is grappig.</i>|want|maar|en§Het is de reden waarom Lisa lacht.',
 'Welk woord past? <i>We eten soep ___ brood.</i>|en|want|maar',
 'Welk woord past? <i>Ik ga vroeg naar bed, ___ ik ben moe.</i>|want|maar§Moe zijn is de reden.|of',
 'Welk woord past? <i>Ik trek mijn laarzen aan, ___ het regent.</i>|want|maar§De regen is de reden.|of',
 'Welk woord past? <i>Ik wil een ijsje, ___ ik heb geen geld.</i>|maar|want§Geen geld hebben is geen reden om een ijsje te willen.|of',
 'Welk woord past? <i>Op mijn brood wil ik kaas ___ tomaat.</i>|en|want§Er wordt geen reden gegeven.|maar',
 'Welk woord past? <i>Ik heb een broer ___ een zus.</i>|en|want|maar',
 'uitleg:en = erbij, maar = tegenstelling, want = reden.']);

// ---------- Niveau 3 (groep 5) ----------
VG(Z_('Z3.verhaal',3,'schrijven','Een verhaal in de goede volgorde','Een verhaal heeft een begin (wie, waar, wanneer), een middenstuk (wat gebeurt er, welk probleem) en een slot (hoe loopt het af).'),[
 'Zet het verhaal in de goede volgorde.|Op een zonnige dag ging Mila naar het park. # Ze speelde met haar bal bij de vijver. # Opeens rolde de bal in het water. # Een eend duwde de bal met zijn snavel naar de kant. # Mila bedankte de eend en ging blij naar huis.',
 'Zet het verhaal in de goede volgorde.|Daan kreeg voor zijn verjaardag een vlieger. # Hij ging meteen naar het strand. # De vlieger vloog hoger en hoger. # Toen brak het touw. # Gelukkig landde de vlieger in de duinen en vond Daan hem terug.',
 'Zet het verhaal in de goede volgorde.|Er was eens een kleine muis die in een oude schuur woonde. # Op een nacht rook hij heerlijke kaas. # Hij liep voorzichtig naar de keuken van de boer. # Daar zat de kat te wachten. # De muis rende snel terug en bleef voortaan in de schuur.',
 'Zet de zinnen in de goede volgorde.|Je hebt een glas, water en een rietje nodig. # Vul het glas met water. # Zet het rietje in het glas. # Blaas zachtjes: je ziet belletjes.']);
T(Z_('Z3.bijvnw',3,'woordsoorten','Tik het bijvoeglijk naamwoord aan','Een bijvoeglijk naamwoord zegt hoe iets of iemand is: een <b>rode</b> fiets, de hond is <b>lief</b>. Je vindt het met de vraag: hoe is het?',{tag:'woordsoort'}),[
 'Tik het woord aan dat zegt hoe iets is.|Ik heb een *rode* fiets.|Rood zegt hoe de fiets is.','Tik het woord aan dat zegt hoe iets is.|De soep is *heet*.|Heet zegt hoe de soep is.',
 'Tik het woord aan dat zegt hoe iets is.|Wat een *grote* hond!|Groot zegt hoe de hond is.','Tik het woord aan dat zegt hoe iets is.|Mijn oma is *lief*.|Lief zegt hoe oma is.',
 'Tik het woord aan dat zegt hoe iets is.|We wonen in een *oud* huis.|Oud zegt hoe het huis is.','Tik het woord aan dat zegt hoe iets is.|De *kleine* muis piept.|Klein zegt hoe de muis is.',
 'Tik het woord aan dat zegt hoe iets is.|Het water is *koud*.|Koud zegt hoe het water is.','Tik het woord aan dat zegt hoe iets is.|Ze draagt een *gele* jas.|Geel zegt hoe de jas is.']);
ZD(Z_('Z3.pv',3,'zinsdelen','De persoonsvorm vinden',ZINSDEEL_UITLEG.pv,{flits:true}),'pv',[
 '[o:Sem] [pv:speelt] [bb:in de tuin].','[o:Ik] [pv:lees] [lv:een boek].','[o:De kat] [pv:slaapt] [bb:op de bank].','[o:Wij] [pv:eten] [lv:pannenkoeken].',
 '[bb:Morgen] [pv:gaan] [o:wij] [bb:naar opa].','[o:Mijn zus] [pv:zingt] [lv:een lied].','[o:De bus] [pv:stopt] [bb:bij school].','[o:Papa] [pv:kookt] [bb:vanavond].']);
P(Z_('Z3.leesbaar',3,'formuleren','Een zin beter maken','Een goede zin is duidelijk en niet te lang. Gebruik niet steeds "en toen". Wissel af met woorden als daarna, later, ineens.',{tag:'stijl'}),[
 'Welke zin is het best?|Na het eten gingen we naar buiten.|En toen gingen we en toen naar buiten na het eten.§Gebruik niet steeds "en toen".|Na het eten we gingen naar buiten.§De woorden staan in een vreemde volgorde.|Wij gingen we naar buiten na het eten.§Wij en we betekenen hetzelfde: dubbelop.',
 'Welke zin is het best?|Ineens hoorden we een harde knal.|En toen ineens toen hoorden we een harde knal.|Ineens we hoorden een harde knal.|Ineens hoorden we een harde knal knal.',
 'Welke zin is het best?|De hond van de buren blaft de hele dag.|De hond van de buren die blaft de hele dag.§"die" is hier dubbelop.|Van de buren de hond blaft de hele dag.|De hond blaft van de buren de hele dag.',
 'Welke zin is het best?|Mijn broer, die twaalf is, zit in groep acht.|Mijn broer die twaalf is hij zit in groep acht.§"hij" is dubbelop.|Mijn broer zit twaalf in groep acht.|Twaalf is mijn broer in groep acht.',
 'Welke zin is het best?|Daarna aten we een ijsje.|En toen daarna aten we een ijsje.§Daarna en toen betekenen hetzelfde.|Daarna we aten een ijsje.|Daarna aten wij we een ijsje.',
 'uitleg:Een goede zin zegt alles één keer, in een logische volgorde.']);

// ---------- Niveau 4 (groep 6) ----------
ZD(Z_('Z4.pv',4,'zinsdelen','Persoonsvorm in langere zinnen',ZINSDEEL_UITLEG.pv,{flits:true,verwar:['Z4.onderwerp']}),'pv',[
 '[o:De kinderen] [pv:hebben] [lv:een hut] [wg:gebouwd].','[bb:Gisteren] [pv:fietste] [o:mijn moeder] [bb:naar de markt].','[pv:Kom] [o:jij] [bb:morgen] [bb:ook]?','[o:Ik] [pv:wil] [lv:een ijsje] [wg:kopen].',
 '[o:De juf] [pv:heeft] [lv:het verhaal] [wg:voorgelezen].','[bb:In de zomer] [pv:zwemmen] [o:wij] [bb:in het meer].','[o:Mijn opa] [pv:kan] [bb:heel goed] [wg:tekenen].','[bb:Waarom] [pv:huil] [o:je]?']);
ZD(Z_('Z4.onderwerp',4,'zinsdelen','Het onderwerp vinden',ZINSDEEL_UITLEG.o,{flits:true,verwar:['Z4.pv']}),'o',[
 '[o:De hond] [pv:blaft] [bb:naar de postbode].','[bb:Morgen] [pv:komt] [o:mijn tante] [bb:op bezoek].','[o:Mijn broer en ik] [pv:spelen] [lv:een spel].','[pv:Heb] [o:jij] [lv:mijn pen] [wg:gezien]?',
 '[bb:Op zaterdag] [pv:gaan] [o:wij] [bb:naar de markt].','[o:Het meisje met de rode jas] [pv:zwaait] [bb:naar ons].','[o:De kinderen van groep zes] [pv:maken] [lv:een musical].','[bb:Gisteren] [pv:won] [o:ons team] [lv:de wedstrijd].']);
T(Z_('Z4.woordsoorten',4,'woordsoorten','Lidwoord, zelfstandig naamwoord of bijvoeglijk naamwoord','Lidwoorden: de, het, een. Een zelfstandig naamwoord is een mens, dier, ding of begrip (je kunt er de/het voor zetten). Een bijvoeglijk naamwoord zegt hoe iets is.',{tag:'woordsoort'}),[
 'Tik het lidwoord aan.|*Het* konijn eet wortels.|Het is een lidwoord.','Tik het zelfstandig naamwoord aan.|Mijn *vriendin* is lief.|Je kunt zeggen: de vriendin.','Tik het bijvoeglijk naamwoord aan.|We hebben een *gezellig* feest.|Gezellig zegt hoe het feest is.',
 'Tik het zelfstandig naamwoord aan.|De *vrijheid* is belangrijk.|Ook een begrip is een zelfstandig naamwoord: de vrijheid.','Tik het lidwoord aan.|Ik zie *een* vogel.|Een is een lidwoord.','Tik het bijvoeglijk naamwoord aan.|De taart is *lekker*.|Lekker zegt hoe de taart is.',
 'Tik het zelfstandig naamwoord aan.|Ze heeft veel *verdriet*.|Ook een gevoel is een zelfstandig naamwoord: het verdriet.','Tik het bijvoeglijk naamwoord aan.|Dat is een *moeilijke* som.|Moeilijk zegt hoe de som is.']);
VG(Z_('Z4.brief',4,'schrijven','Een brief of e-mail opbouwen','Een brief heeft een vaste opbouw: aanhef (Beste …), inleiding (waarom schrijf je), kern (wat wil je vertellen of vragen), slot (bedanken of afsluiten) en een groet met je naam.'),[
 'Zet de delen van de e-mail in de goede volgorde.|Beste juf Sanne, # Ik schrijf u omdat ik ziek ben. # Ik heb koorts en moet in bed blijven. # Wilt u mijn huiswerk aan mijn broer geven? # Groetjes, Aya',
 'Zet de delen van de brief in de goede volgorde.|Lieve opa, # Bedankt voor het mooie cadeau! # Ik heb de puzzel meteen gemaakt. # Komt u snel weer langs? # Veel liefs, Sem',
 'Zet de delen van de e-mail in de goede volgorde.|Beste meneer De Boer, # Wij willen graag een rondleiding op uw boerderij. # We zijn met 25 kinderen uit groep 6. # Kan dat op vrijdag 12 juni? # Met vriendelijke groet, Groep 6 van De Regenboog',
 'Zet de delen van de e-mail in de goede volgorde.|Beste meester Ruud, # Ik mail u over mijn werkstuk over vulkanen. # Ik kan geen goede boeken vinden in de bibliotheek. # Mag ik ook informatie van een website gebruiken? # Groetjes, Luuk',
 'Zet de delen van de brief in de goede volgorde.|Beste mevrouw Jansen, # Ik wil graag uw hond uitlaten. # Ik ben elf jaar en ik ben dol op honden. # Kunt u mij laten weten of dat mag? # Met vriendelijke groet, Fleur',
 'Zet de delen van de e-mail in de goede volgorde.|Beste juf Mirjam, # Morgen ben ik er niet. # Ik ga namelijk naar de tandarts. # Wilt u mij zeggen welk huiswerk ik moet maken? # Groetjes, Bilal']);
P(Z_('Z4.verbinden',4,'formuleren','Signaalwoorden in je eigen tekst','Signaalwoorden laten de lezer zien hoe zinnen samenhangen: daarom (gevolg), omdat (reden), maar (tegenstelling), bijvoorbeeld (voorbeeld), ook (opsomming), eerst/daarna (tijd).',{tag:'verband'}),[
 'Welk woord past? <i>Het regende hard. ___ bleven we binnen.</i>|Daarom|Omdat§Omdat geeft een reden; hier volgt een gevolg.|Maar§Er is geen tegenstelling.|Bijvoorbeeld',
 'Welk woord past? <i>Ik eet veel fruit, ___ appels en bananen.</i>|bijvoorbeeld|daarom|maar|omdat',
 'Welk woord past? <i>We konden niet buiten spelen ___ het onweerde.</i>|omdat|daarom§Daarom geeft een gevolg; hier volgt de reden.|maar|ook',
 'Welk woord past? <i>Sam is goed in rekenen. Hij is ___ goed in taal.</i>|ook|daarom|maar|omdat',
 'Welk woord past? <i>De film was lang, ___ ik vond hem niet saai.</i>|maar|daarom|omdat|bijvoorbeeld',
 'Welk woord past? <i>___ deden we onze jassen uit. Daarna gingen we zitten.</i>|Eerst|Daarom|Maar|Omdat',
 'uitleg:daarom = gevolg, omdat = reden, maar = tegenstelling, bijvoorbeeld = voorbeeld, ook = opsomming.']);

// ---------- Niveau 5 (groep 7 / 1F) ----------
ZD(Z_('Z5.onderwerp',5,'zinsdelen','Onderwerp in lastige zinnen',ZINSDEEL_UITLEG.o,{verwar:['Z5.wg']}),'o',[
 '[bb:Volgende week] [pv:begint] [o:de vakantie].','[pv:Wordt] [o:jouw broer] [bb:morgen] [wg:dertien]?'.replace('[wg:dertien]','[ng:dertien]'),'[o:Iedereen in de klas] [pv:mocht] [lv:een ijsje] [wg:kiezen].','[bb:In het bos] [pv:woonden] [o:drie kabouters].',
 '[o:Het boek dat ik las] [pv:was] [ng:spannend].','[bb:Daar] [pv:liggen] [o:jouw schoenen].','[o:Lezen] [pv:is] [ng:mijn hobby].','[bb:Gisteren] [pv:werd] [o:het nieuwe zwembad] [wg:geopend].']);
ZD(Z_('Z5.wg',5,'zinsdelen','Het werkwoordelijk gezegde',ZINSDEEL_UITLEG.wg,{verwar:['Z4.pv'],rolnaam:'alle werkwoorden van het gezegde'}),'wg',[
 '[o:Wij] [pv:hebben] [lv:een taart] [wg:gebakken].','[o:Ik] [pv:ga] [bb:morgen] [wg:zwemmen].','[o:De film] [pv:wordt] [bb:vanavond] [wg:uitgezonden].','[o:Mijn moeder] [pv:moet] [bb:vandaag] [bb:lang] [wg:werken].',
 '[o:Sem] [pv:heeft] [lv:zijn fiets] [wg:laten] [wg:repareren].','[o:Jullie] [pv:zijn] [bb:te laat] [wg:gekomen].','[o:Zij] [pv:probeert] [lv:het raadsel] [wg:op te lossen].','[bb:Morgen] [pv:zal] [o:de juf] [lv:de toetsen] [wg:nakijken].']);
T(Z_('Z5.voornaamwoord',5,'woordsoorten','Persoonlijke en bezittelijke voornaamwoorden','Een persoonlijk voornaamwoord staat in plaats van een naam: ik, jij, hij, zij, wij, jullie, mij, hem, haar, ons. Een bezittelijk voornaamwoord zegt van wie iets is: mijn, jouw, zijn, haar, ons, hun.',{tag:'woordsoort'}),[
 'Tik het bezittelijk voornaamwoord aan.|Dit is *mijn* fiets.|Mijn zegt van wie de fiets is.','Tik het persoonlijk voornaamwoord aan.|Gisteren zag Lisa *hem* in de winkel.|Hem staat in plaats van een naam.',
 'Tik het bezittelijk voornaamwoord aan.|De kinderen pakken *hun* tassen.|Hun zegt van wie de tassen zijn.','Tik het persoonlijk voornaamwoord aan.|Lisa belt *ons* morgen.|Ons staat hier in plaats van namen.',
 'Tik het bezittelijk voornaamwoord aan.|Is dat *jouw* jas?|Jouw zegt van wie de jas is.','Tik het persoonlijk voornaamwoord aan.|Mag *ik* even?|Ik staat in plaats van je naam.',
 'Tik het bezittelijk voornaamwoord aan.|Mila zoekt *haar* sleutels.|Haar zegt hier van wie de sleutels zijn.','Tik het persoonlijk voornaamwoord aan.|Opa gaf *haar* een cadeau.|Haar staat hier in plaats van een naam.']);
P(Z_('Z5.dubbelop',5,'formuleren','Dubbelop en overbodige woorden','Zeg iets maar één keer. "Een witte schimmel" is dubbelop (een schimmel is altijd wit). "Naar beneden afdalen" is ook dubbelop (dalen is al naar beneden gaan).',{tag:'stijl'}),[
 'Welke zin is goed?|We gaan terug naar huis.|We gaan weer terug naar huis.§Weer en terug betekenen hier hetzelfde: dubbelop.|We keren terug weer naar huis.|We gaan terug weer naar huis.',
 'Welke zin is goed?|Mijn broer speelt voetbal.|Mijn broer die speelt voetbal.§"die" is dubbelop.|Mijn broer hij speelt voetbal.§"hij" is dubbelop.|Mijn broer speelt voetbal hij.',
 'Welke zin is goed?|Ik kom als ik tijd heb.|Ik kom als dat ik tijd heb.§"als dat" is dubbelop: alleen "als".|Ik kom als of ik tijd heb.|Ik kom indien als ik tijd heb.',
 'Welke zin is goed?|Ze liep naar beneden.|Ze liep naar beneden af.§Af en naar beneden: dubbelop.|Ze daalde naar beneden af.§Dalen is al naar beneden gaan.|Ze liep af naar beneden toe.',
 'Welke zin is goed?|Het is een gratis cadeau.|Het is een gratis cadeautje voor niks.§Gratis en voor niks: dubbelop.|Het is een gratis cadeau dat niks kost.|Het is een gratis gratis cadeau.',
 'Welke zin is goed?|Ik weet niet wie er komt.|Ik weet niet wie dat er komt.§"wie dat" is dubbelop.|Ik weet niet wie of dat er komt.|Ik weet niet wie wie er komt.',
 'uitleg:Zeg alles één keer: geen dubbelop.']);
V3(Z_('Z5.schrijven',5,'schrijven','Een goed antwoord formuleren','Een goed antwoord is volledig (het beantwoordt de vraag), duidelijk (een hele zin, logische volgorde) en correct (spelling en leestekens).'),[
 'Je schrijft een kaartje aan je juf, die ziek is.|Beste juf, wat jammer dat u ziek bent. We missen u in de klas. Word snel beter! Groetjes, Noor|Hoi juf, beterschap. Noor|juf ziek wat stom haha|Een kaartje heeft een aanhef, een wens en een groet.;Gebruik hele zinnen en spreek je juf netjes aan.;Let op hoofdletters en leestekens.',
 'Vraag: waarom moet je een helm dragen op de skatebaan?|Een helm beschermt je hoofd als je valt. Zo voorkom je hersenletsel.|Om je hoofd.|Omdat het moet van mijn moeder.|Het antwoord geeft de echte reden (bescherming).;Een volledig antwoord is een hele zin met uitleg.;Een mening of een half antwoord is niet genoeg.',
 'Je vraagt in een e-mail aan de bibliotheek of je een boek kunt verlengen.|Beste medewerker, ik heb het boek "De Gruffalo" geleend. Kan ik de uitleentermijn met twee weken verlengen? Met vriendelijke groet, Sem de Vries|Kan ik mijn boek verlengen? Sem|hey ik wil mn boek houden thx|Noem welk boek het is en wat je wilt.;Gebruik een nette aanhef en groet.;Schrijf correct, zonder afkortingen als mn of thx.',
 'Vat in één zin samen: de zandloper is een oude manier om tijd te meten. Het zand loopt in een vaste tijd van boven naar beneden. Daarna draai je hem om.|Een zandloper meet tijd doordat zand in een vaste tijd naar beneden loopt.|Een zandloper is oud.|Je kunt een zandloper omdraaien als je wilt en dat is leuk.|Een samenvatting noemt de hoofdzaak.;Kort, maar de kern moet erin staan.;Laat details en je eigen mening weg.']);

// ---------- Niveau 6 (groep 8 / 1F-2F) ----------
ZD(Z_('Z6.lv',6,'zinsdelen','Het lijdend voorwerp',ZINSDEEL_UITLEG.lv,{verwar:['Z5.onderwerp']}),'lv',[
 '[o:Sem] [pv:eet] [lv:een appel].','[o:Mijn moeder] [pv:koopt] [bb:morgen] [lv:een nieuwe auto].','[lv:Dat boek] [pv:heb] [o:ik] [bb:al] [wg:gelezen].','[o:De juf] [pv:legt] [lv:de som] [bb:nog een keer] [wg:uit].',
 '[bb:Gisteren] [pv:vonden] [o:wij] [lv:een portemonnee] [bb:op straat].','[o:Opa] [pv:repareert] [lv:mijn fiets].','[pv:Heb] [o:jij] [lv:mijn sleutels] [wg:gezien]?','[o:De kinderen] [pv:bouwen] [lv:een zandkasteel] [bb:op het strand].']);
T(Z_('Z6.woordsoorten',6,'woordsoorten','Voorzetsels, voegwoorden en telwoorden','Een voorzetsel zegt vaak waar iets is: op, in, onder, naast, achter. Een voegwoord verbindt zinnen: en, maar, want, omdat, als, dat. Een telwoord geeft een aantal of volgorde: drie, veel, eerste.',{tag:'woordsoort'}),[
 'Tik het voorzetsel aan.|De kat ligt *onder* de tafel.|Onder zegt waar de kat ligt.','Tik het voegwoord aan.|Ik blijf thuis *omdat* ik ziek ben.|Omdat verbindt twee zinnen.',
 'Tik het telwoord aan.|In de klas zitten *achtentwintig* kinderen.|Achtentwintig is een aantal.','Tik het voorzetsel aan.|We fietsen *langs* de rivier.|Langs is een voorzetsel.',
 'Tik het voegwoord aan.|Ze lacht *maar* ze is verdrietig.|Maar verbindt twee zinnen.','Tik het telwoord aan.|Mila werd *tweede* bij de wedstrijd.|Tweede geeft een volgorde.',
 'Tik het voorzetsel aan.|Het schilderij hangt *boven* de bank.|Boven zegt waar het schilderij hangt.','Tik het voegwoord aan.|Ik weet *dat* je gelijk hebt.|Dat verbindt hier twee zinnen.']);
SB(Z_('Z6.formuleren',6,'formuleren','Zoek de zin die niet goed loopt','Lees elke zin alsof je hem hardop voorleest. Loopt hij niet, staat er iets dubbel, of klopt de verwijzing niet? Dan is dat de fout.',{tag:'stijl',vrij:true}),[
 'Lees de tekst.|Onze klas gaat naar de dierentuin. # We gaan met de bus. # {De kinderen die mee willen die moeten→De kinderen die mee willen, moeten} een briefje inleveren. # Neem een lunchpakket mee.|"die" staat er twee keer: dubbelop.|stijl',
 'Lees de tekst.|Mijn hobby is tekenen. # Ik teken vooral dieren. # Mijn oma geeft me vaak tips. # {Zij is namelijk vroeger tekenlerares gewoon geweest→Zij was vroeger tekenlerares}.|De zin loopt niet: te veel woorden en een vreemde volgorde.|stijl',
 'Lees de tekst.|Op het schoolplein staat een nieuw klimrek. # {Het klimrek is een klimrek met touwen→Het klimrek heeft touwen}. # Je kunt er ook van glijden. # Iedereen wil erop.|Je herhaalt het woord klimrek onnodig.|stijl',
 'Lees de tekst.|Sem en Daan spelen voetbal. # {Hij scoort het eerste doelpunt→Daan scoort het eerste doelpunt}. # Daarna wordt het gelijk. # Uiteindelijk winnen ze met 3-2.|Hij kan Sem of Daan zijn: de verwijzing is onduidelijk.|stijl',
 'Lees de tekst.|Gisteren was ik jarig. # Ik kreeg veel cadeaus. # {Het leukste cadeau wat ik kreeg→Het leukste cadeau dat ik kreeg} was een boek. # Ik heb het al uit.|Na een het-woord (cadeau) gebruik je dat, niet wat.|stijl']);
VG(Z_('Z6.alinea',6,'schrijven','Een alinea opbouwen','Een goede alinea begint met een kernzin: die zegt waar de alinea over gaat. Daarna volgen uitleg en voorbeelden. Soms sluit een slotzin af.'),[
 'Zet de zinnen van de alinea in de goede volgorde.|Honden zijn handige hulpdieren. # Een blindengeleidehond helpt mensen die niet kunnen zien. # Speurhonden vinden drugs of vermiste mensen. # Zonder honden zou veel werk veel lastiger zijn.',
 'Zet de zinnen van de alinea in de goede volgorde.|Plastic in zee is een groot probleem. # Elk jaar komt er miljoenen kilo\'s plastic in de oceaan. # Vissen en vogels eten het op en worden ziek. # Daarom is het belangrijk om minder plastic te gebruiken.',
 'Zet de zinnen van de alinea in de goede volgorde.|Bewegen is goed voor je lichaam en je hoofd. # Je spieren en botten worden sterker. # Ook kun je je na het sporten beter concentreren. # Probeer daarom elke dag een uur te bewegen.',
 'Zet de zinnen van de alinea in de goede volgorde.|Een schooltuin heeft veel voordelen. # Leerlingen leren hoe groente groeit. # Ze werken samen en zijn buiten bezig. # Kortom: elke school zou een moestuin moeten hebben.',
 'Zet de zinnen van de alinea in de goede volgorde.|Telefoons in de klas zorgen voor veel afleiding. # Leerlingen kijken tijdens de les op hun scherm. # Daardoor missen ze de uitleg. # Veel scholen hebben telefoons daarom in de klas verboden.',
 'Zet de zinnen van de alinea in de goede volgorde.|Vroeger reisden mensen heel anders dan nu. # Ze liepen of gingen te paard. # Later kwamen de trein en de auto. # Tegenwoordig vliegen we in een paar uur naar de andere kant van de wereld.']);
V3(Z_('Z6.schrijven',6,'schrijven','Schrijven voor een lezer','Denk bij schrijven aan je lezer: weet die alles wat nodig is? Is de toon passend? Is het correct geschreven?'),[
 'Je schrijft een advertentie voor je oude fiets.|Te koop: blauwe kinderfiets (24 inch), 3 versnellingen, goede staat. Prijs: 60 euro. Bel 06-12345678.|Fiets te koop, goede staat.|Ik verkoop mijn fiets want ik heb een nieuwe en die is veel mooier.|Noem alles wat een koper wil weten: wat, hoe, prijs, contact.;Kort en zakelijk.;Je eigen verhaal is niet nodig.',
 'Je legt uit hoe je thee zet.|Kook water. Doe een theezakje in een kopje. Giet het hete water erop en laat het drie minuten trekken. Haal het zakje eruit.|Je doet thee in een kopje met water.|Thee is lekker en gezond, vooral met suiker.|Een instructie noemt alle stappen in de goede volgorde.;Gebruik korte zinnen die met een werkwoord beginnen.;Geen mening.',
 'Vat het verhaal samen: Roodkapje gaat naar oma. In het bos ontmoet ze de wolf. De wolf eet oma op en doet zich voor als oma. Een jager redt Roodkapje en oma.|Roodkapje en haar oma worden door een wolf bedrogen en opgegeten, maar een jager redt ze.|Roodkapje gaat naar haar oma in het bos.|Roodkapje heeft een rood kapje en een mandje met eten en wijn.|De samenvatting vertelt het hele verhaal in het kort.;Begin, probleem en afloop moeten erin.;Details zijn niet belangrijk.',
 'Je schrijft een berichtje voor de schoolkrant over de sportdag.|Op vrijdag 14 juni was de sportdag op het veld achter school. Groep 8 won het touwtrekken en iedereen kreeg een ijsje. Volgend jaar willen we er ook een estafette bij!|De sportdag was leuk en wij wonnen.|sportdag was vet!!! groep 8 de beste|Noem wat, waar en wanneer, zodat een lezer die er niet was het begrijpt.;Geef een paar concrete details.;Schrijf hele zinnen zonder spreektaal.',
 'Je legt een nieuwe klasgenoot uit hoe het overblijven werkt.|Om 12 uur eet je met je klas in het lokaal. Daarna mag je tot kwart over 12 buiten spelen op het grote plein. Als het regent, blijf je binnen.|Je eet en dan ga je buiten.|gewoon net als iedereen doen|Denk aan wat de nieuwe leerling nog niet weet.;Geef tijden en plaatsen.;Een antwoord als "gewoon doen" helpt de lezer niet.',
 'Je vraagt de directeur om een extra fietsenrek.|Beste meneer De Boer, bij school is te weinig plek voor fietsen: elke ochtend staan er fietsen op de stoep. Zou er een extra fietsenrek kunnen komen? Met vriendelijke groet, groep 8|Kan er een fietsenrek bij? Groep 8|we willen meer fietsenrekken want dat is handig|Geef het probleem en je vraag.;Spreek de lezer netjes aan.;Leg uit waarom het nodig is.',
]);

// ---------- Niveau 7 (vwo 1 / 2F) ----------
ZD(Z_('Z7.mv',7,'zinsdelen','Het meewerkend voorwerp',ZINSDEEL_UITLEG.mv,{verwar:['Z6.lv']}),'mv',[
 '[o:Ik] [pv:geef] [mv:mijn moeder] [lv:een bos bloemen].','[o:De juf] [pv:leest] [mv:de klas] [lv:een verhaal] [wg:voor].','[o:Opa] [pv:stuurde] [lv:een kaart] [mv:aan mijn zus].','[o:Wij] [pv:hebben] [mv:de buren] [lv:een taart] [wg:gebracht].',
 '[pv:Wil] [o:jij] [mv:mij] [lv:het zout] [wg:geven]?','[o:Sem] [pv:vertelde] [mv:zijn vrienden] [lv:een geheim].','[o:De burgemeester] [pv:overhandigde] [lv:de prijs] [mv:aan de winnaar].','[o:Ik] [pv:bied] [mv:de nieuwe leerling] [lv:een snoepje] [wg:aan].']);
ZD(Z_('Z7.bb',7,'zinsdelen','Bijwoordelijke bepalingen',ZINSDEEL_UITLEG.bb,{verwar:['Z7.mv']}),'bb',[
 '[o:Wij] [pv:gaan] [bb:morgen] [wg:zwemmen].','[bb:Na school] [pv:speelt] [o:Sem] [lv:voetbal].','[o:De trein] [pv:vertrok] [bb:te laat].','[bb:Vanwege de regen] [pv:werd] [o:de wedstrijd] [wg:afgelast].',
 '[o:Mijn zus] [pv:zingt] [bb:prachtig].','[bb:In Spanje] [pv:is] [o:het] [ng:warm].','[o:Ik] [pv:heb] [bb:hard] [wg:gewerkt].','[o:Opa] [pv:komt] [bb:vanavond].']);
P(Z_('Z7.hunhen',7,'formuleren','Hun, hen of zij; die of dat','Hun en hen gaan over personen. Onderwerp: zij (Zij lopen). Na een voorzetsel: hen (met hen, voor hen). Meewerkend voorwerp zonder voorzetsel: hun (Ik geef hun een boek). Bezit: hun (hun fiets). Die/dat: de-woord → die (de man die), het-woord → dat (het huis dat).',{tag:'stijl'}),[
 'Welk woord past? <i>___ hebben de wedstrijd gewonnen.</i>|Zij|Hun§Hun kan geen onderwerp zijn.|Hen§Hen kan geen onderwerp zijn.',
 'Welk woord past? <i>Ik ga met ___ naar de film.</i>|hen|hun§Na een voorzetsel (met) gebruik je hen.|zij',
 'Welk woord past? <i>Ik heb ___ een cadeau gegeven.</i>|hun|hen§Meewerkend voorwerp zonder voorzetsel: hun.|zij',
 'Welk woord past? <i>Het boek ___ ik lees, is spannend.</i>|dat|die§Boek is een het-woord: dat.|wat§Na een zelfstandig naamwoord gebruik je die of dat.',
 'Welk woord past? <i>De film ___ we zagen, was eng.</i>|die|dat§Film is een de-woord: die.|wat',
 'Welk woord past? <i>De kinderen pakken ___ jassen.</i>|hun|hen§Bezit: hun.|zij',
 'Welk woord past? <i>Dit cadeau is voor ___.</i>|hen|hun§Na een voorzetsel (voor): hen.|zij',
 'Welk woord past? <i>Alles ___ hij zei, was waar.</i>|wat|dat§Na alles, iets, niets en veel gebruik je wat.|die',
 'uitleg:Onderwerp: zij. Na een voorzetsel: hen. Meewerkend voorwerp en bezit: hun. De-woord: die, het-woord: dat, na alles/iets/niets: wat.']);
V3(Z_('Z7.schrijven',7,'schrijven','Formeel schrijven: e-mail en brief','In een formele e-mail gebruik je u, een nette aanhef (Geachte … of Beste …), een duidelijke vraag en een nette afsluiting (Met vriendelijke groet). Je schrijft volledige zinnen zonder spreektaal.'),[
 'Je mailt je mentor dat je morgen niet kunt komen vanwege de tandarts.|Beste meneer Bakker, morgen heb ik om 10.00 uur een afspraak bij de tandarts. Daardoor mis ik het tweede en derde uur. Ik haal het werk zelf in. Met vriendelijke groet, Lotte Visser (2b)|Hoi, ik ben morgen bij de tandarts. Lotte|Yo meneer, morgen tandarts dus ben er niet xx|Noem wanneer, waarom en wat je mist.;Gebruik een formele aanhef en afsluiting en spreek de mentor aan met u.;Geen spreektaal of afkortingen.',
 'Je klaagt bij een webwinkel over een kapotte koptelefoon.|Geachte heer/mevrouw, op 3 maart heb ik een koptelefoon (bestelnummer 48211) bij u gekocht. Het rechteroortje werkt niet. Ik wil de koptelefoon graag ruilen. Met vriendelijke groet, Sam de Jong|Mijn koptelefoon is kapot, wat nu?|Belachelijk dat jullie kapotte spullen verkopen!!! Ik wil mijn geld terug!!!|Noem de feiten: wat, wanneer, bestelnummer, probleem.;Zeg duidelijk wat je wilt.;Blijf beleefd, ook als je boos bent.',
 'Je vraagt een sportclub of je een proefles mag volgen.|Beste trainer, ik ben 13 jaar en wil graag gaan hockeyen. Mag ik binnenkort een proefles volgen? Ik kan op woensdag en zaterdag. Met vriendelijke groet, Fenna Smit|Mag ik een keer meedoen?|Hoi, ik wil hockey proberen, wanneer kan dat, laat maar weten, doei|Stel je kort voor en stel een duidelijke vraag.;Geef informatie waar de lezer iets mee kan (wanneer je kunt).;Nette aanhef en afsluiting, correcte zinnen.',
 'Je meldt je ziek bij je mentor via e-mail.|Beste meneer Visser, vandaag ben ik helaas ziek en kan ik niet naar school komen. Mijn ouders hebben het ook doorgegeven aan de administratie. Ik haal het huiswerk zelf in. Met vriendelijke groet, Lina Bakker, 1B|Hoi meneer, ik ben ziek. Lina|ziek vandaag dus kom niet|Noem wie je bent en wat er aan de hand is.;Gebruik een nette aanhef, u en een afsluitende groet.;Laat zien dat je zelf verantwoordelijkheid neemt.',
 'Je vraagt een bedrijf om informatie voor een werkstuk.|Geachte heer, mevrouw, voor een werkstuk over duurzame energie wil ik graag weten hoeveel huishoudens uw windpark van stroom voorziet. Kunt u mij die informatie sturen? Alvast hartelijk dank. Met vriendelijke groet, Daan Smit|Ik wil info over jullie windpark voor school.|Wat doen jullie allemaal? Stuur maar info.|Leg uit wie je bent en waarvoor je het nodig hebt.;Stel een concrete vraag.;Bedank en sluit formeel af.',
 'Je klaagt bij een webwinkel over een kapotte koptelefoon.|Geachte klantenservice, op 3 maart bestelde ik een koptelefoon (bestelnummer 48213). Bij aankomst bleek de linkerkant niet te werken. Graag ontvang ik een nieuw exemplaar of mijn geld terug. Met vriendelijke groet, Sara de Wit|Mijn koptelefoon doet het niet, wat nu?|jullie spullen zijn echt slecht, geld terug!!|Geef de feiten: wat, wanneer, bestelnummer.;Zeg duidelijk wat je wilt.;Blijf beleefd, ook als je boos bent.',
]);

// ---------- Niveau 8 (vwo 2 / 2F) ----------
ZD(Z_('Z8.ng',8,'zinsdelen','Naamwoordelijk gezegde',ZINSDEEL_UITLEG.ng,{rolnaam:'het naamwoordelijk gezegde (koppelwerkwoord + naamwoordelijk deel)'}),'ng',[
 '[o:Mijn broer] [pv:is] [bb:sinds gisteren] [ng:ziek].','[o:De soep] [pv:wordt] [bb:snel] [ng:koud].','[o:Zij] [pv:blijft] [bb:tijdens de toets] [ng:kalm].','[bb:Na de wedstrijd] [pv:lijkt] [o:hij] [ng:moe].',
 '[o:Die film] [pv:bleek] [bb:achteraf] [ng:erg spannend].','[o:Mijn moeder] [pv:is] [bb:al twintig jaar] [ng:verpleegkundige].','[bb:Later] [pv:wil] [o:ik] [ng:dierenarts] [ng:worden].','[o:Het weer] [pv:schijnt] [bb:morgen] [ng:mooi] [ng:te worden].']);
ZD(Z_('Z8.vv',8,'zinsdelen','Voorzetselvoorwerp',ZINSDEEL_UITLEG.vv,{verwar:['Z7.bb']}),'vv',[
 '[o:Ik] [pv:wacht] [vv:op de bus].','[o:Wij] [pv:denken] [bb:vaak] [vv:aan opa].','[o:Mila] [pv:houdt] [vv:van chocolade].','[o:De leerlingen] [pv:luisteren] [vv:naar de uitleg].',
 '[o:Hij] [pv:twijfelt] [vv:aan zijn antwoord].','[o:Zij] [pv:rekent] [vv:op jouw hulp].','[o:Ik] [pv:heb] [bb:lang] [vv:naar dit moment] [wg:uitgekeken].','[o:De burgemeester] [pv:sprak] [vv:over de plannen].']);
P(Z_('Z8.stijlfouten',8,'formuleren','Stijlfouten: contaminatie, pleonasme en verkeerde verwijzing','Contaminatie: twee uitdrukkingen door elkaar (volgens mij + naar mijn mening → "volgens mijn mening"). Pleonasme: dubbelop (een ronde cirkel). Verwijswoorden moeten kloppen: het team → het/zijn, de leerlingen → zij/hun.',{tag:'stijl'}),[
 'Welke zin is goed?|Dat zegt veel over hem.|Dat zegt veel van hem.§Iets zegt veel over iemand (contaminatie met: dat zegt veel van zijn karakter).|Dat zegt over hem veel van.|Dat zegt veel voor hem.',
 'Welke zin is goed?|Ik heb hem gisteren gebeld.|Ik heb hem gisteren opgebeld op.|Ik heb gisteren hem opgebeld gebeld.|Ik heb hem gisteren gebeld op.',
 'Welke zin is goed?|Het team heeft zijn eerste wedstrijd gewonnen.|Het team heeft hun eerste wedstrijd gewonnen.§Het team is enkelvoud en een het-woord: zijn.|Het team hebben hun eerste wedstrijd gewonnen.§Het team is enkelvoud: heeft.|Het team heeft haar eerste wedstrijd gewonnen.§Team is een het-woord: zijn.',
 'Welke zin is goed?|Dat heeft geen zin.|Dat heeft geen nut zin.|Dat heeft geen zin van nut.§Contaminatie van: dat heeft geen zin + dat is van geen nut.|Dat heeft geen zin niet.§Dubbele ontkenning: geen + niet.',
 'Welke zin is goed?|We moeten nu beslissen.|We moeten nu een beslissing beslissen.§Dubbelop.|We moeten een besluit nemen beslissen.|We moeten nu beslissen besluiten.',
 'Welke zin is goed?|De school heeft haar regels aangepast.|De school hebben hun regels aangepast.|De school heeft hun regels aangepast.§De school is enkelvoud en een de-woord: haar.|De school heeft zijn regels aangepast nu.',
 'Welke zin is goed?|Hij keerde terug naar huis.|Hij keerde terug naar huis terug.|Hij keerde weer terug naar huis.§Weer en terug: dubbelop.|Hij keerde naar huis weer.',
 'Welke zin is goed?|Ondanks de regen gingen we wandelen.|Ondanks de regen gingen we toch wandelen.§Ondanks en toch zeggen hetzelfde: dubbelop.|Ondanks dat de regen gingen we wandelen.|Ondanks het regen gingen we wandelen.',
 'uitleg:Voorkom dubbelop, haal geen uitdrukkingen door elkaar en laat verwijswoorden kloppen in getal en geslacht.']);
V3(Z_('Z8.samenvatten',8,'schrijven','Samenvatten en parafraseren','Een goede samenvatting is kort, bevat de hoofdgedachte en de belangrijkste punten in je eigen woorden, en laat details, voorbeelden en je mening weg.'),[
 'Vat samen: Steeds meer Nederlanders werken thuis. Dat scheelt reistijd en files. Werkgevers besparen op kantoorruimte. Wel voelen sommige werknemers zich eenzaam, en is het lastiger om werk en privé gescheiden te houden.|Thuiswerken neemt toe; het bespaart tijd en kosten, maar kan leiden tot eenzaamheid en vervaging van werk en privé.|Thuiswerken scheelt files.|Ik vind thuiswerken fijn omdat ik dan uit kan slapen en geen files heb.|Een samenvatting noemt voor- én nadelen.;De hoofdgedachte staat erin, in eigen woorden.;Geen eigen mening.',
 'Vat samen: Bijen zijn onmisbaar. Ze bestuiven een groot deel van onze voedselgewassen. Door bestrijdingsmiddelen en minder bloemen sterven er steeds meer bijen. Boeren en gemeenten zaaien nu bloemstroken aan.|Bijen zijn onmisbaar voor ons voedsel, maar sterven door gif en bloemgebrek; bloemstroken moeten helpen.|Bijen maken honing en zijn belangrijk.|Er zijn veel soorten bijen, zoals de honingbij en de hommel.|Noem het belang, het probleem en de oplossing.;Gebruik je eigen woorden.;Voeg geen nieuwe informatie toe.',
 'Parafraseer: "Het kabinet heeft besloten de maximumsnelheid overdag te verlagen naar 100 km per uur om de uitstoot van stikstof te beperken."|De regering verlaagt overdag de maximumsnelheid tot 100 km/u, zodat er minder stikstof wordt uitgestoten.|De snelheid gaat omlaag.|Het kabinet heeft besloten de maximumsnelheid overdag te verlagen naar 100.|Een parafrase zegt hetzelfde in andere woorden.;Alle belangrijke informatie blijft behouden (wat, waarom).;Letterlijk overschrijven is geen parafrase.',
 'Vat in één zin samen: Bijen zijn belangrijk voor ons voedsel. Ze bestuiven veel planten, zoals appelbomen en aardbeien. Zonder bijen zouden er veel minder vruchten groeien. Toch gaat het aantal bijen achteruit.|Bijen zijn nodig voor de bestuiving van veel voedselgewassen, maar hun aantal daalt.|Bijen bestuiven appelbomen en aardbeien.|Ik vind bijen eng, maar ze zijn wel nuttig.|De hoofdgedachte en het belangrijkste probleem moeten erin.;Een voorbeeld alleen is geen samenvatting.;Laat je eigen mening weg.',
 'Parafraseer: "Uit onderzoek blijkt dat leerlingen die voldoende slapen, beter presteren op toetsen."|Wie genoeg slaapt, haalt volgens onderzoek betere toetsresultaten.|Leerlingen die voldoende slapen, presteren beter op toetsen.|Slapen is fijn en je moet het vaak doen.|Parafraseren is in eigen woorden, maar met dezelfde betekenis.;Letterlijk overnemen is geen parafrase.;Verander de inhoud niet.',
 'Geef de kern van een nieuwsbericht over een nieuwe snelheidslimiet in de stad.|Vanaf 1 januari geldt in de hele binnenstad een maximumsnelheid van 30 kilometer per uur, om het aantal ongelukken te verminderen.|In de stad moet je langzamer rijden.|Auto\'s zijn gevaarlijk en fietsen is beter.|Noem wat er verandert, waar, wanneer en waarom.;Wees precies: getallen en data.;Geen mening in een samenvatting.',
]);

// ---------- Niveau 9 (vwo 3 / 2F→3F) ----------
P(Z_('Z9.zinsdelen',9,'zinsdelen','Zinsdelen benoemen','Ontleed in vaste volgorde: 1 persoonsvorm, 2 onderwerp, 3 gezegde (werkwoordelijk of naamwoordelijk), 4 lijdend voorwerp, 5 meewerkend voorwerp, 6 voorzetselvoorwerp, 7 bijwoordelijke bepalingen.',{tag:'zinsdeel',verwar:['Z8.ng','Z8.vv','Z7.mv']}),[
 'Welk zinsdeel is <b>aan de directeur</b>? <i>De leerlingen boden aan de directeur een petitie aan.</i>|meewerkend voorwerp|voorzetselvoorwerp§Aanbieden heeft geen vast voorzetsel; aan wie? → meewerkend voorwerp.|bijwoordelijke bepaling|lijdend voorwerp',
 'Welk zinsdeel is <b>op een antwoord</b>? <i>Wij wachten al weken op een antwoord.</i>|voorzetselvoorwerp|bijwoordelijke bepaling§Wachten op is een vaste combinatie.|meewerkend voorwerp|lijdend voorwerp',
 'Welk zinsdeel is <b>een goede leider</b>? <i>Zij bleek een goede leider.</i>|naamwoordelijk deel van het gezegde|lijdend voorwerp§Bleek is een koppelwerkwoord: er is geen lijdend voorwerp.|onderwerp|bijwoordelijke bepaling',
 'Welk zinsdeel is <b>door de wind</b>? <i>Het dak werd door de wind beschadigd.</i>|handelend voorwerp (een soort bijwoordelijke bepaling)|onderwerp§Het onderwerp is het dak.|lijdend voorwerp§In een lijdende zin is er geen lijdend voorwerp.|meewerkend voorwerp',
 'Welk zinsdeel is <b>het verslag</b>? <i>Het verslag heeft de docent gisteren nagekeken.</i>|lijdend voorwerp|onderwerp§Wie heeft nagekeken? De docent. Het verslag is wat er nagekeken is.|bijwoordelijke bepaling|meewerkend voorwerp',
 'Welk zinsdeel is <b>tijdens de pauze</b>? <i>Tijdens de pauze speelden de leerlingen een spel.</i>|bijwoordelijke bepaling|voorzetselvoorwerp§Spelen heeft geen vast voorzetsel; het zegt wanneer.|onderwerp|meewerkend voorwerp',
 'Welk zinsdeel is <b>dat het gaat regenen</b>? <i>Ik denk dat het gaat regenen.</i>|lijdend voorwerp (een bijzin)|onderwerp|bijwoordelijke bepaling|meewerkend voorwerp',
 'uitleg:Ontleed altijd in de vaste volgorde. Koppelwerkwoord → naamwoordelijk gezegde; vast voorzetsel → voorzetselvoorwerp.']);
SB(Z_('Z9.formuleren',9,'formuleren','Formuleringsfouten in een tekst','Controleer congruentie (persoonsvorm past bij onderwerp), verwijswoorden (die/dat, hun/hen, zijn/haar), dubbelop en zinnen die niet lopen.',{tag:'stijl',vrij:true}),[
 'Lees het fragment.|De gemeente wil meer groen in de stad. # {Zij hebben→Zij heeft} daarom een plan gemaakt. # Er komen bomen en geveltuinen. # Bewoners mogen meedenken.|De gemeente is enkelvoud: zij heeft.|stijl',
 'Lees het fragment.|Het onderzoek naar schermtijd leverde verrassende resultaten op. # Jongeren die veel gamen, slapen niet per se slechter. # {Het enige wat wel uitmaakte→Het enige wat wel uitmaakte} was het tijdstip. # {Gamen vlak voor het slapengaan, verstoorde hun nachtrust→Gamen vlak voor het slapengaan verstoorde hun nachtrust}.|Tussen onderwerp en persoonsvorm komt geen komma.|hoofdletter',
 'Lees het fragment.|Veel leerlingen vinden de nieuwe regel oneerlijk. # {Hen vinden→Zij vinden} dat ze te weinig inspraak hadden. # De schoolleiding wil nu met ze in gesprek. # Dat lijkt een goed idee.|Het onderwerp is zij, niet hen.|stijl',
 'Lees het fragment.|Het museum trekt elk jaar meer bezoekers. # {Het populairste schilderij, wat er hangt, is De Nachtwacht→Het populairste schilderij dat er hangt, is De Nachtwacht}. # Daarvoor staan soms lange rijen. # Toch vindt men het wachten de moeite waard.|Na een het-woord (schilderij) gebruik je dat.|stijl',
 'Lees het fragment.|Door de hittegolf {is het waterpeil gezakt en zijn er een verbod op sproeien→is het waterpeil gezakt en is er een verbod op sproeien}. # Boeren maken zich zorgen. # Ze vrezen voor hun oogst. # De overheid zoekt naar oplossingen.|Er is een verbod (enkelvoud), dus is.|stijl'].map(x=>x.replace(/\{([^}→]*)→\1\}/g,'$1')));
V3(Z_('Z9.betoog',9,'schrijven','Een betoog opbouwen: standpunt en argumenten','Een betoog heeft een inleiding met een duidelijk standpunt, een middenstuk met argumenten (elk in een eigen alinea, onderbouwd met voorbeelden of feiten) en een slot dat het standpunt herhaalt.'),[
 'Welke inleiding voor een betoog over een telefoonverbod op school is het best?|Op steeds meer scholen is de telefoon in de klas verboden. In dit betoog laat ik zien waarom dat een goede maatregel is.|Telefoons zijn verboden. Dat is goed.|Ik heb een telefoon van het merk X en die vind ik heel fijn, ik gebruik hem elke dag.|Een goede inleiding leidt het onderwerp in en noemt het standpunt.;Het standpunt is duidelijk en goed geformuleerd.;Persoonlijke details horen niet in de inleiding.',
 'Welk argument ondersteunt het standpunt "Scholen moeten later beginnen" het best?|Onderzoek laat zien dat tieners een ander slaapritme hebben en later in slaap vallen; ze presteren beter als ze uitslapen.|Uitslapen is fijn.|Mijn vriend is altijd moe.|Een sterk argument is onderbouwd met feiten of onderzoek.;Een mening als argument is zwak.;Eén voorbeeld uit je omgeving is geen bewijs.',
 'Welk slot past het best bij een betoog voor meer fietspaden?|Meer fietspaden maken het verkeer veiliger, de lucht schoner en de stad gezonder. De gemeente moet daarom nu investeren.|Dat was mijn betoog.|Fietsen is ook leuk in de vakantie, bijvoorbeeld in Frankrijk.|Een slot vat de argumenten samen en herhaalt het standpunt.;Eindig krachtig, met een oproep of conclusie.;Geen nieuwe of losse onderwerpen.',
 'Schrijf een inleiding voor een betoog over een telefoonverbod in de klas.|Bijna elke leerling heeft een smartphone op zak, en steeds meer scholen vragen zich af of die in de klas thuishoort. In dit betoog laat ik zien waarom een telefoonverbod tijdens de les verstandig is.|Ik vind dat telefoons verboden moeten worden.|Telefoons zijn leuk en iedereen heeft er een.|Een inleiding wekt interesse en noemt het onderwerp.;Maak je standpunt duidelijk.;Een losse mening zonder aanloop is te kaal.',
 'Onderbouw het argument: "Een schooluniform vermindert pesten."|Wanneer iedereen hetzelfde draagt, valt niemand op door goedkope of uit de mode geraakte kleding; op scholen met een uniform melden leerlingen ook minder pestincidenten over uiterlijk.|Want dan heeft iedereen hetzelfde aan.|Uniformen zijn gewoon beter, dat weet iedereen.|Leg uit hoe het argument werkt.;Gebruik een feit of voorbeeld als steun.;"Dat weet iedereen" is geen onderbouwing.',
 'Schrijf een slotzin voor een betoog voor meer groen op het schoolplein.|Kortom: een groener schoolplein zorgt voor koelte, meer beweging en een betere concentratie, en verdient daarom een plek in de begroting van volgend jaar.|Dus meer groen is goed.|En nu ga ik naar huis, doei.|Een slot vat de argumenten samen.;Herhaal het standpunt duidelijk.;Sluit krachtig en passend af.',
]);
P(Z_('Z9.betrekkelijk',9,'woordsoorten','Betrekkelijke voornaamwoorden: die, dat, wat, wie, waar-','Na een de-woord: die. Na een het-woord: dat. Na alles, iets, niets, het enige, het mooiste: wat. Na een voorzetsel bij personen: wie (de man met wie). Bij zaken: waar + voorzetsel (het mes waarmee).',{tag:'stijl',verwar:['Z7.hunhen']}),[
 'Welk woord past? <i>Het mooiste ___ ik ooit zag, was het noorderlicht.</i>|wat|dat§Na een overtreffende trap (het mooiste) gebruik je wat.|die|waar',
 'Welk woord past? <i>De vriendin met ___ ik op vakantie ging, woont in Gent.</i>|wie|die§Na een voorzetsel bij personen: wie.|wat|waar',
 'Welk woord past? <i>Het mes ___ ik het brood snijd, is bot.</i>|waarmee|met wat§Bij zaken gebruik je waar + voorzetsel.|met die|dat',
 'Welk woord past? <i>Iets ___ ik niet begrijp, is waarom hij vertrok.</i>|wat|dat§Na iets gebruik je wat.|die|wie',
 'Welk woord past? <i>Het meisje ___ naast mij zit, heet Fenna.</i>|dat|die§Meisje is een het-woord: dat.|wat|wie',
 'Welk woord past? <i>De stad ___ ik woon, is erg druk.</i>|waar|die§Bij een plaats gebruik je waar.|wat|dat',
 'Welk woord past? <i>Het enige ___ telt, is dat je je best doet.</i>|wat|dat§Na het enige gebruik je wat.|die|waar',
 'uitleg:de-woord → die, het-woord → dat, alles/iets/niets/het enige/overtreffende trap → wat, voorzetsel + persoon → wie, voorzetsel + zaak → waar-.']);

// ---------- Niveau 10 (vwo 4 / 3F) ----------
P(Z_('Z10.zinsbouw',10,'zinsbouw','Zinsconstructie: foute samentrekking en dangling modifier','Foute samentrekking: je laat een woord weg dat in de twee delen een andere functie heeft ("Ik kocht een nieuwe fiets en werd een week later gestolen": niet ik werd gestolen, maar de fiets). Dangling modifier: de beknopte bijzin hoort niet bij het onderwerp ("Fietsend door het park begon het te regenen": het regende niet fietsend).',{tag:'stijl'}),[
 'Welke zin is goed?|Toen ik door het park fietste, begon het te regenen.|Fietsend door het park begon het te regenen.§Het onderwerp (het) fietste niet: de beknopte bijzin hoort bij het onderwerp.|Door het park fietsend, begon het te regenen.|Fietsend begon het te regenen door het park.',
 'Welke zin is goed?|Hij heeft de brief geschreven en hij verstuurt hem morgen.|Hij heeft de brief geschreven en verstuurt morgen.§Foute samentrekking: het lijdend voorwerp (hem) ontbreekt in het tweede deel.|Hij heeft geschreven en verstuurt de brief morgen hem.|Hij heeft de brief en verstuurt hem morgen geschreven.',
 'Welke zin is goed?|Nadat ik mijn huiswerk had gemaakt, ging ik sporten.|Na het maken van mijn huiswerk ging ik sporten gemaakt.|Mijn huiswerk gemaakt hebbende, ging de sporttas mee.§De sporttas heeft geen huiswerk gemaakt.|Nadat mijn huiswerk gemaakt, ging ik sporten.',
 'Welke zin is goed?|De leraar vroeg ons stil te zijn en we gehoorzaamden.|De leraar vroeg ons stil te zijn en gehoorzaamden.§Foute samentrekking: het onderwerp van het tweede deel (we) is anders.|De leraar vroeg ons stil te zijn en gehoorzaamde.|De leraar en wij vroegen stil te zijn en gehoorzaamden.',
 'Welke zin is goed?|Bij binnenkomst kreeg iedere bezoeker een folder.|Bij binnenkomst van iedere bezoeker kreeg een folder.|Binnenkomend kreeg de folder iedere bezoeker.§De folder komt niet binnen.|Iedere bezoeker bij binnenkomst kreeg een folder.',
 'Welke zin is goed?|De docent heeft de toetsen nagekeken en de cijfers ingevoerd.|De docent heeft de toetsen nagekeken en de cijfers ingevoerd heeft.§Heeft staat er twee keer: de samentrekking is mislukt.|De docent heeft nagekeken de toetsen en ingevoerd de cijfers.|De docent heeft de toetsen en de cijfers nagekeken ingevoerd.',
 'uitleg:Een beknopte bijzin hoort bij het onderwerp van de hoofdzin. Trek alleen woorden samen die in beide delen dezelfde functie hebben.']);
P(Z_('Z10.verwijzen',10,'formuleren','Verwijzingen en verbanden in zakelijke tekst','In zakelijke teksten moet elke verwijzing eenduidig zijn: deze/die/dit/dat verwijst naar het dichtstbijzijnde passende woord. Kies verbindingswoorden die het juiste verband aangeven: echter (tegenstelling), immers (reden die bekend is), derhalve (conclusie), bovendien (aanvulling).',{tag:'verband'}),[
 'Welk woord past? <i>De resultaten zijn positief. ___ is het onderzoek klein, dus voorzichtigheid is geboden.</i>|Wel|Bovendien§Bovendien voegt iets toe in dezelfde richting; hier is het een beperking.|Derhalve§Derhalve geeft een conclusie.|Immers',
 'Welk woord past? <i>We moeten zuinig zijn met water; het is ___ geen onuitputtelijke bron.</i>|immers|echter§Er is geen tegenstelling.|bovendien|derhalve',
 'Welk woord past? <i>De kosten zijn gestegen. ___ verhoogt de club de contributie.</i>|Derhalve|Echter§Er is geen tegenstelling.|Immers|Bovendien',
 'Welk woord past? <i>Het plan is duur. Het is ___ moeilijk uit te voeren.</i>|bovendien|echter|immers|derhalve',
 'Welk woord past? <i>Veel mensen willen duurzaam leven. In de praktijk blijkt dat ___ lastig.</i>|echter|bovendien|immers|derhalve',
 'Welke zin is het duidelijkst? |De minister sprak met de burgemeester. De burgemeester beloofde extra agenten.|De minister sprak met de burgemeester. Hij beloofde extra agenten.§Hij kan naar beide personen verwijzen.|De minister sprak met de burgemeester, die hij beloofde extra agenten.|Met de burgemeester sprak de minister, hij beloofde extra agenten.',
 'uitleg:Echter = tegenstelling, immers = bekende reden, bovendien = aanvulling, derhalve = conclusie. Verwijs zo dat er maar één lezing mogelijk is.']);
V3(Z_('Z10.schrijven',10,'schrijven','Argumenteren en register','Op 3F-niveau pas je je taal aan het doel en de lezer aan. In een zakelijke tekst schrijf je objectief en precies, onderbouw je beweringen met bronnen en vermijd je spreektaal en overdrijving.'),[
 'Welke zin past het best in een zakelijk verslag over schermgebruik?|Uit het onderzoek van het Trimbos-instituut (2023) blijkt dat 40 procent van de jongeren meer dan vier uur per dag een scherm gebruikt.|Jongeren zitten echt de hele dag op hun telefoon.|Iedereen weet toch dat jongeren verslaafd zijn aan hun scherm, dat is gewoon zo.|Zakelijk schrijven: precies en met bron.;Vermijd vage woorden als echt en de hele dag.;Geen overdrijving of algemeenheden zonder bewijs.',
 'Welk tegenargument wordt het best weerlegd?|Sommigen stellen dat huiswerk overbodig is. Toch blijkt uit onderzoek dat herhaling thuis het onthouden versterkt, mits het huiswerk kort en gericht is.|Sommigen vinden huiswerk overbodig, maar dat is niet zo.|Huiswerk is nodig. Wie dat niet vindt, is gewoon lui.|Noem het tegenargument eerlijk.;Weerleg het met een onderbouwing.;Val geen personen aan (drogreden).',
 'Welke conclusie past bij een verslag over een enquête onder 30 leerlingen?|Onder de ondervraagde leerlingen is een meerderheid voor een langere pauze; omdat de groep klein is, is verder onderzoek nodig.|Alle leerlingen in Nederland willen een langere pauze.|De pauze moet langer, dat vind ik ook.|Een conclusie volgt uit de resultaten.;Ze houdt rekening met de beperkingen van het onderzoek.;Geen eigen mening of te ruime generalisatie.',
 'Formuleer een objectieve zin over de opkomst bij de verkiezingen (52%).|Bij de gemeenteraadsverkiezingen bracht 52 procent van de kiesgerechtigden een stem uit.|Maar de helft van de mensen ging stemmen.|Bizar dat bijna de helft gewoon thuisbleef!|Een zakelijke tekst noemt feiten precies.;Vermijd woorden die een oordeel geven (maar, slechts, bizar).;Geen uitroeptekens of spreektaal.',
 'Je weerlegt het tegenargument: "Thuiswerken is slecht voor de samenwerking."|Dat thuiswerken de samenwerking schaadt, geldt vooral als er geen afspraken zijn; teams die vaste overlegmomenten plannen, werken volgens onderzoek van TNO even goed samen.|Dat is niet waar, want je kunt ook bellen.|Mensen die dat zeggen, willen gewoon controle.|Erken het tegenargument eerst.;Weerleg het met een redenering of bron.;Val nooit de persoon aan.',
 'Herschrijf in neutraal register: "De gemeente heeft het weer eens verpest met die belachelijke parkeerregels."|De nieuwe parkeerregels van de gemeente roepen veel kritiek op.|De gemeente heeft slechte parkeerregels gemaakt.|De gemeente heeft het verpest met de regels.|Neutraal: beschrijf wat er is, zonder oordeel.;Laat versterkers als "belachelijk" en "weer eens" weg.;Een oordeel blijft een oordeel, ook in nette woorden.',
]);

// ---------- Niveau 11 (vwo 5 / 3F) ----------
SB(Z_('Z11.formuleren',11,'formuleren','Redigeren: stijl in een beschouwing','Zoek de zin met een stijlfout: contaminatie, pleonasme, foute verwijzing, congruentiefout, onjuiste samentrekking of een verkeerd verbindingswoord.',{tag:'stijl',vrij:true}),[
 'Lees het fragment uit een beschouwing.|De opkomst van sociale media heeft de politiek veranderd. # Politici kunnen kiezers direct bereiken. # {Dit heeft echter ook tot gevolg gehad dat onjuiste informatie zich snel verspreidt, wat een nadeel van is→Dit heeft echter ook tot gevolg dat onjuiste informatie zich snel verspreidt}. # Factcheckers proberen dat tegen te gaan.|De zin loopt niet: "wat een nadeel van is" is een kromme toevoeging.|stijl',
 'Lees het fragment.|Het aantal fietsers in de stad stijgt. # {Desondanks heeft de gemeente daarom besloten→Daarom heeft de gemeente besloten} extra fietsenstallingen te bouwen. # De eerste stalling opent in maart. # Er komen ruim tweeduizend plekken.|Desondanks (tegenstelling) en daarom (gevolg) spreken elkaar tegen.|verband',
 'Lees het fragment.|De regering wil de woningnood aanpakken. # {Er worden dit jaar honderdduizend nieuwe woningen bijgebouwd→Er worden dit jaar honderdduizend woningen gebouwd}. # Critici betwijfelen of dat haalbaar is. # Er is immers een tekort aan bouwvakkers.|Nieuwe en bijgebouwd zeggen hier hetzelfde: dubbelop.|stijl',
 'Lees het fragment.|Volgens de onderzoekers hangt succes op school vooral af van motivatie. # {Dit hangt nauw samen met de mate waarin leerlingen autonomie ervaren, en waarvan docenten zich bewust moeten zijn→Docenten moeten zich ervan bewust zijn dat motivatie nauw samenhangt met de autonomie die leerlingen ervaren}. # Keuzevrijheid in opdrachten kan daarbij helpen.|De zin is te lang en de verwijzing waarvan is onduidelijk.|stijl',
 'Lees het fragment.|De commissie presenteerde haar rapport. # {Hierin pleiten zij→Hierin pleit zij} voor strengere regels. # Ook stelt zij voor de controle te verscherpen. # De minister reageert volgende week.|De commissie is enkelvoud: pleit zij.|stijl']);
P(Z_('Z11.zinsbouw',11,'zinsbouw','Bedrijvend en lijdend, nominalisaties','Een lijdende zin (Het besluit werd genomen) verbergt wie iets doet. Gebruik bedrijvend (De raad nam het besluit) als de handelende persoon belangrijk is. Nominalisaties (het doen van een onderzoek naar) maken zinnen zwaar: schrijf liever een werkwoord (onderzoeken).',{tag:'stijl'}),[
 'Welke zin is het helderst?|De gemeente onderzoekt de overlast.|Er wordt door de gemeente een onderzoek gedaan naar de overlast.§Lijdende vorm en nominalisatie maken de zin zwaar.|Het doen van onderzoek naar de overlast vindt plaats door de gemeente.|Door de gemeente wordt de overlast onderzocht gedaan.',
 'Welke zin is het helderst?|De directie besloot de school te sluiten.|Er werd besloten tot het sluiten van de school.§Wie besloot? Dat blijft verborgen.|Het besluit tot sluiting van de school werd door de directie genomen tot.|Sluiting van de school werd besloten door de directie.',
 'Welke zin is het helderst?|We moeten de kosten verlagen.|Er moet worden overgegaan tot het verlagen van de kosten.§Nominalisatie: overgaan tot het verlagen.|Het verlagen van de kosten is iets wat moet gebeuren door ons.|Kostenverlaging dient plaats te vinden te worden.',
 'Welke zin is het helderst?|De leerlingen evalueerden het project.|Er vond een evaluatie plaats van het project door de leerlingen.§Nominalisatie: evaluatie plaatsvinden.|Het project werd door een evaluatie van de leerlingen geëvalueerd.|Evaluatie van het project geschiedde.',
 'In welke situatie is een lijdende zin het meest passend?|Als niet belangrijk is wie de handeling uitvoert: "De brug wordt in 2027 vernieuwd."|Als je wilt laten zien wie verantwoordelijk is.§Dan juist bedrijvend.|Als je de zin korter wilt maken.§Lijdend is meestal langer.|Als je persoonlijk schrijft.',
 'uitleg:Schrijf bedrijvend en met werkwoorden; gebruik lijdend alleen als de handelende persoon er niet toe doet.']);
V3(Z_('Z11.schrijven',11,'schrijven','Beschouwen en concluderen op 3F-niveau','In een beschouwing belicht je een onderwerp van meerdere kanten en kom je tot een afgewogen conclusie. Je gebruikt bronnen, nuanceert en laat de lezer zien hoe je tot je oordeel komt.'),[
 'Welke conclusie past bij een beschouwing over kunstmatige intelligentie in het onderwijs?|AI kan leerlingen gericht ondersteunen, maar vraagt om duidelijke afspraken over gebruik en controle. Scholen doen er goed aan om AI-vaardigheden expliciet te onderwijzen.|AI is de toekomst en daarom goed.|AI is gevaarlijk en moet verboden worden, want leerlingen gaan dan alleen nog maar spieken.|Een afgewogen conclusie noemt voor- en nadelen.;Ze geeft een onderbouwd oordeel of advies.;Geen ongenuanceerde of eenzijdige uitspraak.',
 'Welke alinea is het best opgebouwd?|Een eerste voordeel van deeltijdwerk is de betere balans tussen werk en privé. Uit cijfers van het CBS blijkt dat deeltijders minder vaak burn-outklachten hebben. Dit draagt bij aan een gezondere beroepsbevolking.|Deeltijdwerk heeft voordelen. Burn-out. Gezondheid.|Mijn moeder werkt in deeltijd en dat vindt ze fijn, maar mijn tante niet, en zij werkt bij een bank in Utrecht.|Kernzin, onderbouwing met bron, en een afronding.;De alinea gaat over één gedachte.;Persoonlijke anekdotes zijn geen bewijs.',
 'Welke bronvermelding is volgens de regels?|Volgens het Centraal Bureau voor de Statistiek (2024) woont een op de vijf jongeren nog thuis na hun 30e.|Ik heb ergens gelezen dat veel jongeren thuis blijven wonen.|Iedereen weet dat jongeren langer thuis wonen (internet).|Noem de bron en het jaar.;De informatie is concreet en controleerbaar.;"Internet" of "ergens" is geen bron.',
 'Schrijf een afgewogen conclusie bij een beschouwing over cameratoezicht.|Cameratoezicht kan de veiligheid op specifieke plekken vergroten, maar het effect is beperkt en de inbreuk op de privacy aanzienlijk; gericht en tijdelijk gebruik lijkt daarom het meest verantwoord.|Cameratoezicht heeft voor- en nadelen.|Camera\'s zijn eng en moeten weg.|Een beschouwing weegt beide kanten.;Kom tot een oordeel dat uit de afweging volgt.;"Er zijn voor- en nadelen" is geen conclusie.',
 'Verwerk een bron correct in je tekst.|Volgens het CBS (2024) heeft ruim een kwart van de jongeren last van slaapproblemen.|Ruim een kwart van de jongeren heeft slaapproblemen.§De bron ontbreekt.|Ik las ergens op internet dat veel jongeren slecht slapen.|Noem de bron en het jaar.;Geef het gegeven precies weer.;"Ergens op internet" is geen bron.',
 'Nuanceer de bewering: "Sociale media maken jongeren ongelukkig."|Intensief gebruik van sociale media hangt bij een deel van de jongeren samen met minder welbevinden, al is niet duidelijk wat oorzaak en gevolg is.|Sociale media maken sommige jongeren ongelukkig.|Sociale media zijn slecht voor iedereen.|Maak duidelijk voor wie en wanneer iets geldt.;Onderscheid samenhang van oorzaak.;Vermijd generalisaties.',
]);

// ---------- Niveau 12 (vwo 6 / 4F) ----------
P(Z_('Z12.formuleren',12,'formuleren','Precies formuleren op 4F-niveau','Op 4F-niveau let je op subtiele fouten: contaminaties (volgens mij + naar mijn mening → "volgens mijn mening"), verkeerde voorzetsels (bang voor, niet bang van in de schrijftaal), dubbele ontkenning, ambiguïteit en register.',{tag:'stijl'}),[
 'Welke zin is correct?|Dit voorstel verdient de voorkeur boven het vorige.|Dit voorstel verdient de voorkeur dan het vorige.§Voorkeur … boven, niet dan.|Dit voorstel heeft de voorkeur als het vorige.|Dit voorstel verdient de voorkeur over het vorige.',
 'Welke zin is correct?|Het kabinet is er niet in geslaagd de doelen te halen.|Het kabinet is er niet in gelukt de doelen te halen.§Contaminatie: erin slagen + lukken.|Het kabinet is niet geslaagd de doelen te halen.|Het kabinet is er niet in geslaagd om de doelen te halen te.',
 'Welke zin is correct?|Dit betekent een verbetering ten opzichte van vorig jaar.|Dit betekent een verbetering ten opzichte tot vorig jaar.§Ten opzichte van, niet tot.|Dit betekent een verbetering in vergelijking met vorig jaar mee.|Dit betekent een verbetering in opzichte van vorig jaar.',
 'Welke zin is dubbelzinnig?|De politie stuurde de demonstranten met spandoeken weg.|De politie stuurde de demonstranten, die spandoeken bij zich hadden, weg.§Hier is duidelijk dat de demonstranten de spandoeken hadden.|De demonstranten werden met hun spandoeken in de hand door de politie weggestuurd.§Hier is duidelijk dat de demonstranten de spandoeken hadden.|De politie, die geen spandoeken had, stuurde de demonstranten weg.§Hier is duidelijk dat de politie geen spandoeken had.',
 'Welke zin is correct?|Niemand twijfelt eraan dat het klimaat verandert.|Niemand twijfelt er niet aan dat het klimaat verandert.§Dubbele ontkenning: niemand + niet.|Niemand betwijfelt eraan dat het klimaat verandert.§Contaminatie: twijfelen aan + betwijfelen.|Niemand twijfelt erover dat het klimaat verandert.',
 'Welke zin is correct?|Het besluit is genomen naar aanleiding van de klachten.|Het besluit is genomen naar aanleiding door de klachten.|Het besluit is genomen naar aanleiding over de klachten.|Het besluit is genomen in aanleiding van de klachten.§Naar aanleiding van, niet in.',
 'Welke zin is correct?|Zowel de inhoud als de vorm schiet tekort.|Zowel de inhoud als ook de vorm schiet tekort.§Zowel … als, zonder ook.|Zowel de inhoud alsmede de vorm schiet tekort.|Zowel de inhoud en de vorm schiet tekort.§Zowel … als, niet en.',
 'uitleg:Controleer vaste combinaties (voorkeur boven, erin slagen, ten opzichte van, zowel … als), vermijd dubbele ontkenning en dubbelzinnigheid.']);
SB(Z_('Z12.redactie',12,'formuleren','Eindredactie: stijl en logica','Lees als eindredacteur: zoek de zin met een stijl- of redeneerfout. Let op logica (klopt het verband?), register en precisie.',{tag:'stijl',vrij:true}),[
 'Lees het fragment uit een essay.|Taal verandert voortdurend. # Woorden krijgen nieuwe betekenissen en verdwijnen weer. # {Dat de taal achteruitgaat, is dus een feit→Of de taal achteruitgaat, is dus een kwestie van perspectief}. # Taalkundigen spreken liever van verandering dan van verval.|Uit "taal verandert" volgt niet dat ze achteruitgaat: de conclusie klopt niet.|mening',
 'Lees het fragment.|Het rapport bevat een schat aan gegevens. # {Echter worden de conclusies niet onderbouwd→De conclusies worden echter niet onderbouwd}. # Daardoor is het moeilijk de aanbevelingen op waarde te schatten. # Een herziening lijkt nodig.|Echter staat in verzorgd Nederlands niet vooraan in de zin.|stijl',
 'Lees het fragment.|De auteur beschrijft de stad als een levend organisme. # Straten zijn aderen, pleinen zijn longen. # {Deze metafoor wordt consequent doorgetrokken, met als hoogtepunt de beschrijving van het station als het kloppende hart van het geheel en dat→Deze metafoor wordt consequent doorgetrokken, met als hoogtepunt het station als kloppend hart}. # Het effect is overtuigend.|De zin loopt vast: "en dat" leidt nergens heen.|stijl',
 'Lees het fragment.|Voorstanders van de maatregel wijzen op de lagere uitstoot. # Tegenstanders vrezen economische schade. # {Beide argumenten zijn daarom even sterk→Beide argumenten verdienen serieuze aandacht}. # Een afweging is noodzakelijk.|Daarom suggereert een gevolg dat niet uit het voorgaande volgt.|verband',
 'Lees het fragment.|De regisseur kiest voor lange, stille shots. # {Hierdoor ontstaat een sfeer die zowel beklemmend alsook poëtisch is→Hierdoor ontstaat een sfeer die zowel beklemmend als poëtisch is}. # Niet elke kijker zal het kunnen waarderen. # Wie geduld heeft, wordt beloond.|Zowel … als, niet zowel … alsook.|stijl']);
V3(Z_('Z12.schrijven',12,'schrijven','Essay en betoog op 4F-niveau','Op 4F-niveau schrijf je een tekst met een eigen, genuanceerde stellingname. Je weegt argumenten tegen elkaar af, weerlegt tegenargumenten, gebruikt bronnen kritisch en kiest een stijl die past bij publiek en doel.'),[
 'Welke stelling is het best geschikt als kern van een essay?|Hoewel digitale geletterdheid onmisbaar is, mag zij het lezen van lange teksten niet verdringen: diep lezen blijft de basis van kritisch denken.|Lezen is belangrijk.|Iedereen moet meer lezen, want lezen is leuk en ik lees zelf ook veel.|Een sterke stelling is specifiek, betwistbaar en genuanceerd.;Ze geeft richting aan het hele essay.;Een algemene of persoonlijke uitspraak is geen stelling.',
 'Welke weerlegging is het sterkst?|Critici stellen dat een suikertaks vooral armere huishoudens treft. Dat is terecht, maar de opbrengst kan juist in die groep worden geïnvesteerd, bijvoorbeeld in gratis schoolfruit; zo wordt het effect eerder verkleind dan vergroot.|Critici zeggen dat de taks armen treft, maar dat is onzin.|De taks is goed. Wie anders denkt, snapt het niet.|Erken de kern van het tegenargument.;Weerleg met een concreet, onderbouwd voorstel.;Vermijd drogredenen en persoonlijke aanvallen.',
 'Welke openingszin trekt de lezer het best het essay in, zonder af te doen aan de zakelijkheid?|Elke dag scrollen we gemiddeld de hoogte van de Eiffeltoren: hoe verandert dat ons denken?|In dit essay ga ik het hebben over sociale media.|Sociale media zijn vreselijk en iedereen die dat niet ziet, is naïef!!!|Een goede opening prikkelt met een concreet beeld of vraag.;Ze leidt naar het onderwerp.;Geen aankondiging zonder inhoud, geen schreeuwerige toon.',
 'Schrijf een openingszin voor een essay over kunstmatige intelligentie in het onderwijs.|Nooit eerder kon een leerling met één opdracht een volledig essay laten schrijven; de vraag is dus niet óf kunstmatige intelligentie het onderwijs verandert, maar hoe we dat willen.|Kunstmatige intelligentie is een belangrijk onderwerp tegenwoordig.|In dit essay ga ik het hebben over AI.|Een sterke opening prikkelt en kadert de vraag.;Vermijd clichés ("tegenwoordig", "in dit essay ga ik").;Laat zien welke spanning je onderzoekt.',
 'Formuleer een toegeving met behoud van je standpunt (voor een vleestaks).|Weliswaar treft een vleestaks huishoudens met een laag inkomen relatief zwaar, maar dat bezwaar is te ondervangen door de opbrengst terug te geven via de toeslagen.|Een vleestaks is duur voor arme mensen, maar toch moet hij er komen.|Een vleestaks is oneerlijk, dus ik ben er eigenlijk ook tegen.|Erken het bezwaar serieus.;Laat zien waarom je standpunt overeind blijft.;Wissel niet halverwege van standpunt.',
 'Herschrijf compacter: "Het is van belang om te constateren dat er op dit moment sprake is van een toename van het aantal gevallen."|Het aantal gevallen neemt toe.|Er is op dit moment een toename van het aantal gevallen.§Nog steeds naamwoordstijl en overbodig.|Het is belangrijk dat er meer gevallen zijn.§De betekenis verschuift.|Schrap overbodige woorden en loze aanlopen.;Gebruik een werkwoord in plaats van een naamwoord (toename → neemt toe).;Behoud de betekenis.',
]);

// ===== Fictie en literatuur (referentiekader: "Lezen van fictionele, narratieve en literaire teksten", 1F–4F) =====
// Opbouw volgens de literaire competentie (Witte): van belevend lezen (wie, waar, hoe voelt iemand?) via herkennend lezen
// (verhaalopbouw, verteller, genre) naar interpreterend en literair lezen (perspectief, tijd, thema, poëzie, stromingen).
// Elke vraag heeft een kort fragment, zodat de leerling het begrip in een echte tekst toepast in plaats van een definitie te stampen.
const FRAG = (t) => `<span class="fragment"><i>${t}</i></span><br>`;
P({id:'L1.fictie',niv:1,dom:'L',sub:'fictie',naam:'Wie is er in het verhaal?',flits:true,
  uitleg:'In een verhaal gaat het over iemand: de hoofdpersoon. Lees goed over wie het gaat en wat die doet.'},[
 FRAG('Sam zit in de zandbak. Hij bouwt een hoge toren.')+'Wie zit in de zandbak?|Sam|de juf§De juf staat er niet in.|een hond§Er staat geen hond in het verhaal.',
 FRAG('Mia heeft een rode bal. Ze gooit de bal naar Bo.')+'Wie heeft de bal?|Mia|Bo§Bo krijgt de bal, maar Mia heeft hem.|mama§Mama staat er niet in.',
 FRAG('De kat is op het dak. Opa haalt een ladder.')+'Wie haalt de ladder?|opa|de kat§De kat zit op het dak.|oma§Oma staat er niet in.',
 FRAG('Tim is jarig. Hij krijgt een fiets.')+'Wie is jarig?|Tim|de fiets§Een fiets kan niet jarig zijn.|papa§Papa staat er niet in.',
 FRAG('Een vos loopt in het bos. Hij zoekt eten.')+'Wie zoekt eten?|de vos|het bos§Een bos zoekt geen eten.|een uil§Er staat geen uil in.',
 FRAG('Lot is ziek. Ze ligt in bed. Papa leest voor.')+'Wie is ziek?|Lot|papa§Papa leest voor.|het bed§Een bed is niet ziek.',
 FRAG('Ik zie een eend in de sloot. De eend zwemt weg.')+'Wat zwemt weg?|de eend|de sloot§In de sloot zwemt iets.|ik§Ik kijk alleen.',
 FRAG('Nina en Jet spelen op het plein. Nina valt.')+'Wie valt er?|Nina|Jet§Jet speelt mee, maar valt niet.|het plein§Een plein kan niet vallen.',
]);
P({id:'L2.fictie',niv:2,dom:'L',sub:'fictie',naam:'Waar en wanneer speelt het verhaal?',flits:true,
  uitleg:'Een verhaal speelt ergens (de plaats) en op een bepaald moment (de tijd). Zoek woorden als: in, op, bij, \'s ochtends, in de winter.'},[
 FRAG('Het sneeuwt. Kim maakt een sneeuwpop in de tuin.')+'Waar is Kim?|in de tuin|op school§School staat er niet.|in bed§Kim is buiten.',
 FRAG('Het sneeuwt. Kim maakt een sneeuwpop in de tuin.')+'Wanneer speelt het verhaal?|in de winter|in de zomer§In de zomer sneeuwt het niet.|op een feest§Er is geen feest.',
 FRAG('\'s Avonds laat hoort Ruben een geluid op zolder.')+'Wanneer hoort Ruben het geluid?|\'s avonds|\'s ochtends§Er staat: \'s avonds laat.|tussen de middag',
 FRAG('Op het strand bouwt Fien een kasteel. De zon schijnt.')+'Waar is Fien?|op het strand|in het bos|in de klas',
 FRAG('In de klas is het stil. De juf deelt de toets uit.')+'Waar speelt dit verhaal?|in de klas|thuis|in de winkel',
 FRAG('Het is de eerste dag van de vakantie. Daan pakt zijn koffer.')+'Wanneer speelt dit?|aan het begin van de vakantie|op de laatste schooldag§Het is al vakantie.|op zijn verjaardag',
 FRAG('In de dierentuin kijkt Sara naar de apen. Het is zaterdag.')+'Waar is Sara?|in de dierentuin|in het bos§De apen zitten in de dierentuin.|op de boerderij',
 FRAG('Lang geleden woonde er een koning in een groot kasteel.')+'Wanneer speelt dit verhaal?|lang geleden|vandaag§"Lang geleden" betekent: vroeger.|morgen',
]);
P({id:'L3.fictie',niv:3,dom:'L',sub:'fictie',naam:'Hoe voelt de hoofdpersoon zich?',
  uitleg:'Hoe iemand zich voelt, staat er vaak niet letterlijk. Kijk naar wat de persoon doet en zegt: huilen, lachen, trillen, stampen.'},[
 FRAG('Joris stampt met zijn voeten en gooit de deur dicht.')+'Hoe voelt Joris zich?|boos|blij§Wie blij is, gooit geen deur dicht.|moe',
 FRAG('Esra krijgt haar rapport. Ze springt een gat in de lucht.')+'Hoe voelt Esra zich?|blij|bang|verdrietig§Een gat in de lucht springen doe je van blijdschap.',
 FRAG('Met trillende knieën stapt Bram het podium op.')+'Hoe voelt Bram zich?|zenuwachtig|boos|verveeld§Trillende knieën passen bij spanning, niet bij verveling.',
 FRAG('Toen de hamster dood was, wilde Lieke niet meer eten.')+'Hoe voelt Lieke zich?|verdrietig|vrolijk|nieuwsgierig',
 FRAG('Max kijkt steeds naar de klok. Hij gaapt en zucht.')+'Hoe voelt Max zich?|verveeld|bang§Gapen en zuchten passen bij verveling.|trots',
 FRAG('"Kijk, dat heb ik helemaal zelf gemaakt!" zegt Yara en ze houdt de taart omhoog.')+'Hoe voelt Yara zich?|trots|jaloers|boos',
 FRAG('Ties kijkt naar de nieuwe fiets van zijn buurjongen. "Die wil ik ook", moppert hij.')+'Hoe voelt Ties zich?|jaloers|trots§Hij is niet trots, hij wil iets wat een ander heeft.|blij',
 FRAG('In het donkere bos hoort Ilse takken kraken. Ze houdt haar adem in.')+'Hoe voelt Ilse zich?|bang|vrolijk|verveeld',
]);
P({id:'L4.fictie',niv:4,dom:'L',sub:'fictie',naam:'Soorten verhalen: sprookje, fabel, gedicht',
  uitleg:'Een sprookje begint vaak met "Er was eens" en heeft toverij. Een fabel heeft dieren die praten en een les. Een gedicht heeft korte regels, vaak met rijm. Een informatieve tekst vertelt feiten.'},[
 FRAG('Er was eens een arme molenaar die een slimme kat had. De kat kon praten en droeg laarzen.')+'Wat voor tekst is dit?|een sprookje|een fabel§In een fabel praten dieren ook, maar "Er was eens" en toverlaarzen horen bij een sprookje.|een nieuwsbericht',
 FRAG('De haas lachte de schildpad uit. Maar de schildpad won de wedstrijd. Wie langzaam en volhoudend werkt, komt ook aan.')+'Wat voor tekst is dit?|een fabel|een sprookje§Er is geen toverij, wel een les met dieren: een fabel.|een gedicht',
 FRAG('De regen tikt / op het dak / ik lig in bed / en lach')+'Wat voor tekst is dit?|een gedicht|een verhaal§De korte regels laten zien dat het een gedicht is.|een recept',
 FRAG('Een egel heeft ongeveer 6000 stekels. Hij houdt een winterslaap van november tot maart.')+'Wat voor tekst is dit?|een informatieve tekst|een fabel§De egel praat niet en er is geen les; het zijn feiten.|een sprookje',
 FRAG('De vos zei tegen de raaf: "Wat zing je mooi!" De raaf opende zijn snavel en liet de kaas vallen. Pas op voor vleiers.')+'Wat is de les van deze fabel?|pas op voor mensen die je alleen maar complimentjes geven|raven kunnen mooi zingen§Dat zegt de vos alleen om de kaas te krijgen.|vossen houden van kaas',
 FRAG('Het was een donkere nacht. Lisa hoorde voetstappen op de trap. Wie kon dat zijn?')+'Wat voor verhaal is dit waarschijnlijk?|een spannend verhaal|een grappig verhaal|een sprookje§Er is geen "Er was eens" of toverij.',
 FRAG('Hoe maak je een vlieger? Pak twee stokjes en leg ze in een kruis.')+'Wat voor tekst is dit?|een instructie|een gedicht|een fabel',
 FRAG('In een land hier ver vandaan woonde een prinses die alles in goud veranderde wat ze aanraakte.')+'Waaraan zie je dat dit een sprookje is?|er is toverij en het speelt in een verzonnen land|er staan feiten in§Goud maken door aanraken is geen feit.|er praten dieren',
]);
P({id:'L5.fictie',niv:5,dom:'L',sub:'fictie',naam:'Opbouw van een verhaal: begin, probleem, oplossing',
  uitleg:'Een verhaal heeft meestal een begin (wie, waar, wanneer), een probleem of conflict, een spannend hoogtepunt en een oplossing of afloop. Zoek eerst het probleem: daar draait het verhaal om.'},[
 FRAG('Noor wil heel graag meedoen aan de musical, maar ze is bang om te zingen waar anderen bij zijn.')+'Wat is het probleem in dit verhaal?|Noor durft niet te zingen voor publiek|Noor kan niet dansen§Daar staat niets over.|er is geen musical',
 FRAG('Tijdens het kamp raakt Jesse de groep kwijt in het bos. Het wordt donker.')+'Welk deel van het verhaal is dit?|het probleem|de oplossing§Er is nog niets opgelost.|het einde',
 FRAG('Uiteindelijk vindt de hond de weg naar huis, en het hele gezin rent naar buiten.')+'Welk deel van het verhaal is dit?|de afloop|het begin§Het probleem is al opgelost: dit is het einde.|het probleem',
 FRAG('In een klein dorp aan zee woonde de twaalfjarige Ilias met zijn moeder.')+'Welk deel van het verhaal is dit?|het begin|het hoogtepunt|de afloop§Er wordt pas iemand voorgesteld.',
 FRAG('De bal rolt naar de rand van het dak. Nog één centimeter en hij valt naar beneden...')+'Welk deel van het verhaal is dit waarschijnlijk?|het spannende hoogtepunt|het begin§We zitten midden in de spanning.|de afloop',
 FRAG('Femke krijgt ruzie met haar beste vriendin. Op het eind maken ze het weer goed.')+'Wat is de oplossing in dit verhaal?|ze maken het weer goed|ze krijgen ruzie§Dat is het probleem, niet de oplossing.|Femke zoekt een nieuwe vriendin',
 FRAG('Het verhaal stopt als Kai op het punt staat de deur te openen. Wat erachter zit, lees je niet.')+'Hoe noem je zo\'n einde?|een open einde|een gesloten einde§Bij een gesloten einde weet je hoe het afloopt.|een begin',
 FRAG('Aan het eind van het boek is de schat gevonden, zijn de vrienden verzoend en gaat iedereen tevreden naar huis.')+'Hoe noem je zo\'n einde?|een gesloten einde|een open einde§Alles is opgelost: dat is een gesloten einde.|een hoogtepunt',
]);
P({id:'L6.fictie',niv:6,dom:'L',sub:'fictie',naam:'Wie vertelt het verhaal?',
  uitleg:'In een ik-verhaal vertelt een personage zelf ("ik"); je weet alleen wat die persoon weet. In een hij/zij-verhaal vertelt iemand buiten het verhaal. Let op: de verteller is niet hetzelfde als de schrijver.'},[
 FRAG('Ik keek door het raam en zag mijn broer wegfietsen. Waar ging hij zo laat nog heen?')+'Wie vertelt dit verhaal?|een ik-verteller|een hij-verteller§De verteller zegt "ik".|de broer§De broer fietst weg; hij vertelt niet.',
 FRAG('Ayla liep langzaam naar huis. Ze wist nog niet dat haar moeder een verrassing had.')+'Wat voor verteller is dit?|een zij-verteller die meer weet dan Ayla|een ik-verteller§Er staat nergens "ik".|Ayla zelf§Ayla weet het nog niet, dus zij kan dit niet vertellen.',
 FRAG('Ik keek door het raam en zag mijn broer wegfietsen.')+'Wie is de "ik" in dit fragment?|een personage in het verhaal|de schrijver van het boek§De ik-verteller is een verzonnen personage, niet de schrijver.|de lezer',
 FRAG('Ik weet niet wat Mila dacht. Ze keek alleen maar naar haar schoenen.')+'Waarom weet de verteller niet wat Mila dacht?|een ik-verteller kan niet in het hoofd van anderen kijken|Mila liegt§Er staat niet dat Mila liegt.|de schrijver is het vergeten',
 FRAG('Hoofdstuk 1 wordt verteld door Sem, hoofdstuk 2 door zijn zus Lin.')+'Wat is het effect van deze opbouw?|je ziet het verhaal door de ogen van twee personen|het verhaal wordt korter|je weet niet meer wie de hoofdpersoon is§Beiden zijn belangrijk; je leest juist twee kanten.',
 FRAG('Bas dacht dat niemand het gezien had. Maar achter het gordijn stond Nora, en zij had alles gezien.')+'Wat weet de lezer dat Bas niet weet?|dat Nora alles heeft gezien|dat Bas iets verkeerd deed|dat het gordijn dicht is§Dat is niet wat Bas mist.',
 FRAG('Ik ben Max, ik ben dertien en ik haat verhuizen.')+'Waarom kiest een schrijver vaak voor een ik-verteller?|de lezer leeft dan dichter mee met de hoofdpersoon|zo kan de lezer alles weten§Bij een ik-verteller weet je juist minder.|het is makkelijker te lezen',
 FRAG('Het was een gewone dinsdag in het dorp. De bakker bakte brood, de juf fietste naar school en in huize Jansen werd geruzied.')+'Wat voor verteller is dit?|een alwetende verteller die overal kan kijken|een ik-verteller|de bakker§De bakker wordt genoemd, maar vertelt niet.',
]);
P({id:'L7.fictie',niv:7,dom:'L',sub:'fictie',naam:'Genres: thriller, fantasy, historische roman en meer',
  uitleg:'Een genre is een soort verhaal met vaste kenmerken. Thriller: spanning en gevaar. Fantasy: een magische wereld. Sciencefiction: de toekomst en techniek. Historische roman: speelt in het verleden met echte geschiedenis. Detective: een misdaad die wordt opgelost.'},[
 FRAG('In het jaar 2190 ontdekt een ruimteschip een planeet waar de lucht ademend lijkt te leven.')+'Bij welk genre past dit?|sciencefiction|fantasy§Fantasy heeft magie; hier gaat het om toekomst en ruimtevaart.|historische roman',
 FRAG('Amsterdam, 1943. Elf-jarige Hanna moet onderduiken op een zolder in de Jordaan.')+'Bij welk genre past dit?|historische roman|sciencefiction|detective',
 FRAG('Met een zwaai van zijn staf liet de elfenprins de rivier stilstaan.')+'Bij welk genre past dit?|fantasy|sciencefiction§Een toverstaf en elfen zijn magie, geen techniek.|thriller',
 FRAG('Inspecteur De Wit bekeek de voetafdrukken bij het raam. De dader moest linkshandig zijn.')+'Bij welk genre past dit?|detective|fantasy|historische roman',
 FRAG('Ze hoorde de sleutel in het slot draaien. Niemand anders had een sleutel. Ze greep haar telefoon: geen bereik.')+'Bij welk genre past dit?|thriller|sprookje|sciencefiction',
 FRAG('Lars schrijft in zijn dagboek over zijn eerste verliefdheid en de ruzies met zijn ouders.')+'Bij welk genre past dit?|realistische (jeugd)roman|fantasy§Er is geen magie.|detective',
 'Wat is een kenmerk van een <b>thriller</b>?|spanning: de hoofdpersoon is in gevaar|er komen altijd draken in voor§Dat past bij fantasy.|het speelt altijd in de toekomst',
 'Wat maakt een roman <b>historisch</b>?|het speelt in een echt bestaande periode uit het verleden|het is heel oud geschreven§Een historische roman kan pas vorig jaar geschreven zijn.|alles is echt gebeurd§De personages zijn vaak verzonnen.',
]);
P({id:'L8.fictie',niv:8,dom:'L',sub:'fictie',naam:'Personages: karakter en motieven',
  uitleg:'Een rond personage heeft meerdere kanten en verandert in het verhaal. Een vlak personage heeft één eigenschap en verandert niet. Het motief van een personage is de reden waarom het iets doet. Leid het karakter af uit wat iemand doet en zegt.'},[
 FRAG('Aan het begin is Jonas een egoïst die alleen aan zichzelf denkt. Na de brand helpt hij de buren hun huis op te bouwen.')+'Wat voor personage is Jonas?|een rond personage, want hij verandert|een vlak personage§Een vlak personage verandert niet; Jonas wel.|een bijfiguur',
 FRAG('De gemene stiefmoeder is in het hele sprookje alleen maar gemeen.')+'Wat voor personage is de stiefmoeder?|een vlak personage|een rond personage§Ze heeft maar één kant en verandert niet.|de verteller',
 FRAG('Hamid steelt een brood, omdat zijn kleine zusje al twee dagen niets heeft gegeten.')+'Wat is het motief van Hamid?|hij wil zijn zusje te eten geven|hij houdt van stelen§Er staat een reden bij: zijn zusje heeft honger.|hij heeft zelf honger',
 FRAG('"Natuurlijk help ik je", zei Vera met een glimlach. Toen hij weg was, gooide ze zijn huiswerk in de prullenbak.')+'Wat leer je over het karakter van Vera?|ze doet aardig, maar is onbetrouwbaar|ze is behulpzaam§Wat ze doet, spreekt haar woorden tegen.|ze is vergeetachtig',
 FRAG('De oude visser praat weinig. Maar elke ochtend legt hij een vis bij de deur van de weduwe.')+'Welke eigenschap past het best bij de visser?|zorgzaam, zonder het te laten merken|onvriendelijk§Hij praat weinig, maar zijn daad laat iets anders zien.|lui',
 'Wat is een <b>antagonist</b>?|de tegenstander van de hoofdpersoon|de hoofdpersoon zelf§Dat is de protagonist.|de verteller',
 FRAG('Liv liegt tegen haar ouders over het feest, omdat ze bang is dat ze anders haar vrienden kwijtraakt.')+'Wat is het motief van Liv?|ze wil haar vrienden niet kwijtraken|ze wil haar ouders pesten|ze vergeet de waarheid',
 'Hoe leer je het karakter van een personage in een goed verhaal meestal kennen?|door wat het doet en zegt|doordat de verteller het precies opsomt§Dat kan, maar sterker is laten zien ("show, don\'t tell").|door de titel van het boek',
]);
P({id:'L9.fictie',niv:9,dom:'L',sub:'fictie',naam:'Tijd en perspectief in een roman',
  uitleg:'Chronologisch vertellen: in de volgorde waarin het gebeurde. Flashback (terugblik): een sprong naar het verleden. Vooruitwijzing: een hint naar wat later komt. Personaal perspectief: hij/zij-vertelling, maar je kijkt mee door de ogen van één personage.'},[
 FRAG('Terwijl ze naar het graf keek, dacht ze terug aan die zomer van 1998, toen ze samen op de dijk zaten.')+'Welke tijdsprong zie je hier?|een flashback (terugblik)|een vooruitwijzing§Ze denkt terug, dus het gaat naar het verleden.|chronologisch vertellen',
 FRAG('Hij zette de koffer bij de deur. Hij wist toen nog niet dat hij hem nooit meer zou openen.')+'Hoe heet dit procedé?|een vooruitwijzing|een flashback§Er wordt vooruit gekeken naar later.|een open einde',
 FRAG('Het boek begint met de begrafenis van de hoofdpersoon en vertelt daarna hoe het zover kwam.')+'Hoe is dit verhaal opgebouwd?|niet-chronologisch: het einde staat aan het begin|chronologisch§Dan zou het met de geboorte of het begin beginnen.|met een open einde',
 FRAG('Emma keek naar de lege stoel. Zou hij nog komen? Ze had hem toch duidelijk gezegd dat het belangrijk was.')+'Welk perspectief is dit?|personaal: zij-vorm, maar je kijkt mee met Emma|ik-perspectief§Er staat geen "ik".|alwetend: de verteller weet alles§Je weet alleen wat Emma denkt.',
 'Wat is het verschil tussen <b>vertelde tijd</b> en <b>verteltijd</b>?|vertelde tijd is hoe lang het verhaal in de werkelijkheid duurt; verteltijd is hoe lang het lezen duurt|het is hetzelfde§Een roman van 300 bladzijden kan over 40 jaar gaan.|verteltijd is de tijd waarin de schrijver leefde',
 FRAG('Toen werd het winter. En lente. En weer winter. Pas drie jaar later zag hij haar terug.')+'Wat doet de schrijver hier met de tijd?|een tijdsversnelling: veel tijd in een paar zinnen|een tijdvertraging§Hier gaan juist jaren voorbij in één regel.|een flashback',
 FRAG('Het gesprek duurde maar één minuut, maar de schrijver besteedt er vier bladzijden aan, met elke gedachte en elk gebaar.')+'Wat doet de schrijver hier?|een tijdvertraging: kort moment, veel tekst|een tijdsprong|een tijdsversnelling§Er wordt juist uitgebreid verteld.',
 'Waarom gebruikt een schrijver een <b>onbetrouwbare ik-verteller</b>?|de lezer moet zelf ontdekken dat de verteller de werkelijkheid verdraait|om het verhaal korter te maken|omdat de schrijver liegt§De verteller is verzonnen; de schrijver kiest dit bewust.',
]);
P({id:'L10.fictie',niv:10,dom:'L',sub:'fictie',naam:'Thema, motief en titel interpreteren',
  uitleg:'Het thema is het abstracte onderwerp waar het verhaal over gaat (bijv. eenzaamheid, schuld, vriendschap). Een motief is een element dat steeds terugkomt en het thema ondersteunt (bijv. een kapotte klok voor stilstaande tijd). Een titel verwijst vaak naar het thema.'},[
 FRAG('Een jongen verliest zijn vader. In het boek komen steeds lege stoelen, stille kamers en ongelezen brieven voor.')+'Wat is het thema?|rouw en gemis|meubels§De lege stoelen zijn motieven, niet het thema.|brieven schrijven',
 FRAG('Een jongen verliest zijn vader. In het boek komen steeds lege stoelen, stille kamers en ongelezen brieven voor.')+'Wat zijn de lege stoelen?|een motief dat het gemis zichtbaar maakt|het thema§Het thema is abstract (gemis); de stoel is een concreet, terugkerend beeld.|de titel',
 'Wat is het verschil tussen <b>onderwerp</b> en <b>thema</b> van een roman?|het onderwerp is concreet (een meisje vlucht uit Syrië), het thema abstract (ontheemding)|er is geen verschil|het thema is de titel§De titel kan naar het thema verwijzen, maar is het niet.',
 FRAG('In de roman "Het Bittere Kruid" (Marga Minco) overleeft de ik-figuur als enige van haar familie de Jodenvervolging.')+'Welk thema past het best?|verlies en schuldgevoel van de overlevende|oorlogstechniek§Het gaat om de beleving, niet om techniek.|reizen',
 FRAG('In een verhaal over een oude vrouw die haar geheugen verliest, blijft de klok in haar kamer steeds op tien over drie staan.')+'Wat betekent die stilstaande klok waarschijnlijk?|haar tijd en herinneringen staan stil of raken zoek|de klok is kapot en moet gemaakt worden§Dat is de letterlijke lezing; in fictie heeft zo\'n detail vaak een diepere betekenis.|het verhaal speelt om tien over drie',
 'Wat is een <b>leidmotief</b>?|een motief dat steeds terugkomt en het hele verhaal verbindt|het belangrijkste personage|de reden waarom een personage iets doet§Dat is het motief van een personage, een andere betekenis van "motief".',
 FRAG('Een roman heet "De avonden" en gaat over een jonge man die zijn dagen doelloos doorbrengt.')+'Waar verwijst de titel waarschijnlijk naar?|de leegte en sleur van het bestaan|een tijdstip§Letterlijk wel, maar de titel zegt iets over het thema: verveling en zinloosheid.|de schrijver werkte \'s avonds',
 FRAG('Op de eerste en de laatste bladzijde van het boek staat de hoofdpersoon op hetzelfde perron.')+'Hoe noem je deze opbouw, en wat kan het betekenen?|cyclische opbouw: er is niets veranderd, of hij is wel veranderd en ziet hetzelfde anders|chronologische opbouw|een flashback§Er wordt niet teruggesprongen; begin en eind spiegelen elkaar.',
]);
P({id:'L11.fictie',niv:11,dom:'L',sub:'fictie',naam:'Poëzie lezen: klank, beeld en vorm',
  uitleg:'Rijm: gelijke klanken (eindrijm aan het eind van regels, beginrijm/alliteratie bij gelijke beginklanken). Enjambement: een zin loopt door over het einde van de regel. Metafoor: iets wordt met een ander woord benoemd zonder "als". Vergelijking: met "als" of "zoals". Personificatie: iets levenloos krijgt menselijke eigenschappen.'},[
 FRAG('De wind / fluistert mijn naam / door de kieren van het huis')+'Welk stijlmiddel zie je in "de wind fluistert"?|personificatie|vergelijking§Er staat geen "als" of "zoals".|alliteratie',
 FRAG('Haar ogen waren meren / waarin ik verdronk')+'Welk stijlmiddel is "haar ogen waren meren"?|metafoor|vergelijking§Bij een vergelijking staat "als": haar ogen waren als meren.|personificatie',
 FRAG('Ik ging / naar buiten en zag / hoe de zon / onderging')+'Hoe heet het dat de zin over de regels doorloopt?|enjambement|eindrijm|refrein§Een refrein is een regel die terugkomt.',
 FRAG('Wie wind zaait, zal storm oogsten')+'Welke klankherhaling zit in "wie wind"?|alliteratie (beginrijm)|eindrijm§Eindrijm is gelijke klank aan het eind van regels.|assonantie',
 FRAG('Zijn hart was zo koud als ijs')+'Welk stijlmiddel is dit?|vergelijking|metafoor§Er staat "als": dan is het een vergelijking.|ironie',
 'Wat is een <b>sonnet</b>?|een gedicht van veertien regels, meestal een octaaf en een sextet met een wending (volta)|een gedicht zonder rijm|een lang verhalend gedicht§Dat is een epos of ballade.',
 FRAG('Het is te laat. Het is te laat. / Het licht gaat uit. Het is te laat.')+'Wat is het effect van de herhaling?|het benadrukt het gevoel van onomkeerbaarheid en wanhoop|het maakt het gedicht vrolijker|de dichter wist niets anders te bedenken§Herhaling is in poëzie vrijwel altijd een bewuste keuze.',
 FRAG('Een gedicht beschrijft in de eerste strofe een bloeiende tuin en in de laatste dezelfde tuin, verwilderd en leeg.')+'Wat doet de dichter hier?|een contrast maken dat vergankelijkheid laat zien|een tuin beschrijven voor tuiniers§Het gaat niet om tuinieren maar om wat de tuin symboliseert.|een flashback maken',
]);
P({id:'L12.fictie',niv:12,dom:'L',sub:'fictie',naam:'Literatuurgeschiedenis: stromingen herkennen',
  uitleg:'Middeleeuwen: ridders, heiligen, moraal (Karel ende Elegast). Renaissance: klassieke oudheid, de mens centraal (Hooft, Vondel). Verlichting: rede en opvoeding. Romantiek: gevoel, natuur, verlangen. Realisme/naturalisme: het gewone of harde leven, mens bepaald door milieu (Couperus). Tachtigers: "de allerindividueelste expressie". Modernisme en na 1945: experiment, oorlog, twijfel (Mulisch, Hermans, Reve). Postmodernisme: spel met vorm en werkelijkheid.'},[
 FRAG('Een ridder krijgt van een engel opdracht om te gaan stelen bij nacht, met koning Karel.')+'Bij welke periode past deze tekst?|Middeleeuwen|Romantiek§Ridders, engelen en een religieuze opdracht passen bij de middeleeuwen.|Postmodernisme',
 FRAG('De dichter bezingt de goden van Olympus en de schoonheid van de mens in strenge, klassieke versvormen.')+'Bij welke stroming past dit?|Renaissance|Naturalisme§Het naturalisme beschrijft juist het harde, gewone leven.|Middeleeuwen',
 FRAG('Eenzaam dwaalt de dichter door het maanverlichte woud, vol verlangen naar een geliefde die hij nooit zal bereiken.')+'Bij welke stroming past dit?|Romantiek|Verlichting§De Verlichting stelt de rede centraal, niet het gevoel.|Realisme',
 FRAG('De roman laat zien hoe een familie langzaam ten onder gaat, bepaald door erfelijkheid en omgeving, beschreven tot in het kleinste detail.')+'Bij welke stroming past dit?|Naturalisme|Romantiek|Renaissance§Erfelijkheid en milieu als lot zijn typisch naturalistisch.',
 '"Kunst is de allerindividueelste expressie van de allerindividueelste emotie." Bij welke beweging hoort deze uitspraak?|de Tachtigers|de Verlichting§De Verlichting draait om de rede en het algemeen nut, niet om individuele emotie.|de middeleeuwen',
 FRAG('De schrijver onderbreekt zijn eigen roman om de lezer te vertellen dat het personage verzonnen is, en twijfelt of hij het boek wel moet afmaken.')+'Bij welke stroming past dit?|Postmodernisme|Realisme§Een realist probeert de illusie van werkelijkheid juist vast te houden.|Romantiek',
 FRAG('Na de oorlog schrijven auteurs over schuld, morele twijfel en de onmogelijkheid om te weten wie goed en fout was.')+'Bij welke periode past dit?|de naoorlogse literatuur (Hermans, Mulisch)|de Renaissance|de middeleeuwen§In de middeleeuwen was goed en kwaad juist heel duidelijk.',
 FRAG('Een toneelstuk wil het volk leren verstandig en deugdzaam te leven; gevoelens moeten wijken voor de rede.')+'Bij welke stroming past dit?|Verlichting|Romantiek§De Romantiek zet juist het gevoel boven de rede.|Postmodernisme',
]);

// ----- argumentatie: extra leerdoelen bij kritisch lezen -----
P({id:'L9.drogreden',niv:9,dom:'L',sub:'kritisch',naam:'Drogredenen herkennen (1)',tag:'mening',
  uitleg:'Een drogreden is een argument dat overtuigend lijkt, maar niet deugt. Persoonlijke aanval: je valt de persoon aan in plaats van het argument. Overhaaste generalisatie: één of twee voorbeelden gelden voor iedereen. Beroep op autoriteit: iemand zegt het, dus het is waar (terwijl die persoon geen deskundige is). Beroep op de massa: iedereen doet het, dus het is goed.'},[
 '"Je kunt niet serieus nemen wat hij over het klimaat zegt; hij rijdt zelf in een dikke auto." Welke drogreden is dit?|persoonlijke aanval|overhaaste generalisatie§Er wordt niet veralgemeniseerd; de persoon wordt aangevallen.|beroep op de massa',
 '"Mijn buurjongen haalde zonder huiswerk te maken een zes. Huiswerk is dus overbodig." Welke drogreden is dit?|overhaaste generalisatie|persoonlijke aanval|beroep op autoriteit§Er wordt geen deskundige genoemd.',
 '"Deze crème werkt echt, want een bekende voetballer gebruikt hem ook." Welke drogreden is dit?|beroep op een ondeskundige autoriteit|overhaaste generalisatie|persoonlijke aanval§Niemand wordt aangevallen.',
 '"Iedereen in mijn klas heeft die app, dus hij moet wel goed zijn." Welke drogreden is dit?|beroep op de massa|persoonlijke aanval|cirkelredenering§Er wordt niet in een kringetje geredeneerd, maar verwezen naar wat iedereen doet.',
 '"Alle Italianen zijn goede koks; ik heb er vorige zomer twee ontmoet die heerlijk kookten." Wat is er mis met deze redenering?|twee voorbeelden zijn te weinig om iets over alle Italianen te zeggen|niets, het is een sterk argument§Twee voorbeelden zeggen niets over miljoenen mensen.|er wordt een autoriteit genoemd',
 '"Volgens een hoogleraar voedingskunde is te veel suiker slecht voor je tanden." Is dit een drogreden?|nee: dit is een terecht beroep op een deskundige|ja: een beroep op autoriteit is altijd fout§Een beroep op een echte deskundige op zijn eigen vakgebied is een redelijk argument.|ja: persoonlijke aanval',
 '"Wat weet jij nou van politiek? Je bent pas zestien." Welke drogreden is dit?|persoonlijke aanval|beroep op de massa|overhaaste generalisatie',
 '"Miljoenen mensen kijken dat programma, dus het is van hoge kwaliteit." Welke drogreden is dit?|beroep op de massa|beroep op autoriteit§Er wordt geen deskundige genoemd, maar een grote groep.|persoonlijke aanval',
]);
P({id:'L10.argumentatie',niv:10,dom:'L',sub:'kritisch',naam:'Soorten argumenten en hun zwakke plek',tag:'mening',
  uitleg:'Argumentatie op basis van oorzaak en gevolg (A leidt tot B), voor- en nadelen, vergelijking (net als bij X), voorbeeld (bij Y ging het zo), gezag (een deskundige zegt het) of kenmerk/eigenschap. Elke soort heeft een kritische vraag: klopt het verband? Is de vergelijking terecht? Is het voorbeeld representatief? Is de deskundige echt deskundig?'},[
 '"In Denemarken werkt de suikertaks goed, dus zal hij ook in Nederland werken." Op welk type argument berust dit?|vergelijking|oorzaak en gevolg§Het argument vergelijkt twee landen.|gezag',
 '"In Denemarken werkt de suikertaks goed, dus zal hij ook in Nederland werken." Wat is de kritische vraag?|zijn de situaties in Denemarken en Nederland wel vergelijkbaar?|is Denemarken een groot land?§De grootte is niet het punt; het gaat om relevante overeenkomsten.|wie heeft dit gezegd?',
 '"Als we de snelheid verlagen naar 100 km per uur, daalt de uitstoot van stikstof." Op welk type argument berust dit?|oorzaak en gevolg|voorbeeld|gezag',
 '"Volgens het RIVM is luchtvervuiling een groot gezondheidsrisico." Op welk type argument berust dit?|gezag (deskundigheid)|vergelijking|voorbeeld§Er wordt geen voorbeeld gegeven, maar een instantie aangehaald.',
 '"Neem mijn opa: die rookte zijn hele leven en werd negentig. Roken is dus niet zo slecht." Wat is de zwakke plek?|één voorbeeld is niet representatief|de opa is geen deskundige§Dat speelt niet; het gaat om de bewijskracht van één geval.|het is een vergelijking',
 '"Als we tablets toestaan in de klas, gaan leerlingen gamen, dan halen ze lagere cijfers, en uiteindelijk vinden ze geen baan." Welke redeneerfout dreigt hier?|hellend vlak: een keten van steeds onwaarschijnlijkere gevolgen|beroep op autoriteit|persoonlijke aanval§Niemand wordt aangevallen.',
 '"Een goede docent is geduldig. Mevrouw Bakker is erg geduldig. Dus is zij een goede docent." Wat is er mis?|geduld is nodig, maar niet genoeg om een goede docent te zijn|er is niets mis§Uit één noodzakelijk kenmerk volgt niet dat het geheel klopt.|het is een persoonlijke aanval',
 '"Het is beter om voor de toets gespreid te leren: dan onthoud je meer en heb je minder stress." Welk type argumentatie is dit?|voordelen noemen (pragmatische argumentatie)|vergelijking|gezag',
]);
P({id:'L11.drogreden',niv:11,dom:'L',sub:'kritisch',naam:'Drogredenen herkennen (2)',tag:'mening',
  uitleg:'Stroman: het standpunt van de ander overdrijven of verdraaien en dat dan aanvallen. Vals dilemma: doen alsof er maar twee keuzes zijn. Cirkelredenering: de conclusie zit al in het argument. Hellend vlak: een kleine stap leidt volgens de spreker onvermijdelijk tot een ramp. Bewijslast verschuiven: de ander moet bewijzen dat jij ongelijk hebt.'},[
 '"Mijn tegenstander wil minder vlees eten. Hij wil dus dat alle boeren failliet gaan!" Welke drogreden is dit?|stroman|vals dilemma§Er worden geen twee opties gegeven; het standpunt wordt verdraaid.|cirkelredenering',
 '"Je bent voor ons of je bent tegen ons." Welke drogreden is dit?|vals dilemma|stroman|hellend vlak',
 '"Deze website is betrouwbaar, want op de website staat dat alle informatie klopt." Welke drogreden is dit?|cirkelredenering|beroep op de massa|stroman',
 '"Als we het blowen op schoolpleinen gedogen, gebruikt over vijf jaar de halve school harddrugs." Welke drogreden is dit?|hellend vlak|vals dilemma§Er wordt geen keuze tussen twee opties voorgesteld, maar een keten van gevolgen.|cirkelredenering',
 '"Bewijs maar eens dat spoken niet bestaan!" Welke drogreden is dit?|verschuiven van de bewijslast|persoonlijke aanval|stroman',
 '"Na de invoering van de nieuwe rector daalden de cijfers. Die rector is dus een slechte leider." Welke fout is dit?|onterecht oorzakelijk verband: na iets betekent niet door iets|stroman|vals dilemma§Er worden geen twee opties gesteld.',
 '"Of we bouwen meer snelwegen, of de economie stort in." Welke drogreden is dit?|vals dilemma|hellend vlak§Er wordt geen keten van stappen geschetst, maar slechts twee opties.|cirkelredenering',
 '"Hij is de beste kandidaat, omdat er niemand beter is dan hij." Welke drogreden is dit?|cirkelredenering|vals dilemma|beroep op de massa',
]);
P({id:'L12.argumentatie',niv:12,dom:'L',sub:'kritisch',naam:'Argumentatiestructuur en weerlegging analyseren',tag:'mening',
  uitleg:'Enkelvoudige argumentatie: één argument. Meervoudige (nevenschikkende) argumentatie: meerdere argumenten die elk los het standpunt steunen. Onderschikkende argumentatie: een argument wordt zelf weer onderbouwd (subargument). Een weerlegging bestrijdt een tegenargument. Een toegeving erkent een tegenargument maar houdt het standpunt overeind ("weliswaar…, maar").'},[
 '"Er moet een vleestaks komen, want vleesproductie belast het klimaat sterk. De veehouderij stoot namelijk veel methaan uit." Welke structuur heeft deze argumentatie?|onderschikkend: het tweede argument onderbouwt het eerste|nevenschikkend: twee losse argumenten§Het tweede argument steunt niet het standpunt direct, maar het eerste argument.|enkelvoudig',
 '"Thuiswerken is goed: je bespaart reistijd, je hebt minder afleiding en het is beter voor het milieu." Welke structuur is dit?|nevenschikkend (meervoudig)|onderschikkend§De drie argumenten steunen elk los het standpunt.|enkelvoudig',
 '"Weliswaar kost de nieuwe dijk veel geld, maar de schade van een overstroming is vele malen groter." Wat doet de schrijver?|een tegenargument toegeven en het daarna ontkrachten|een nieuw standpunt innemen§Het standpunt blijft hetzelfde.|een persoonlijke aanval',
 '"Critici zeggen dat de maatregel de vrijheid inperkt. Dat is onjuist: niemand wordt iets verboden; er wordt alleen een prijs aan gekoppeld." Wat doet de schrijver?|een tegenargument weerleggen|een argument geven voor het standpunt van de critici|een voorbeeld geven§Er staat geen voorbeeld; het tegenargument wordt bestreden.',
 '"Je kunt beter met het ov gaan, want het is goedkoper." Welk onuitgesproken argument (verzwegen premisse) zit hierachter?|je moet de goedkoopste manier kiezen|het OV is altijd op tijd§Daar zegt het argument niets over.|auto\'s zijn verboden',
 '"Hij heeft een rijbewijs, dus hij mag autorijden." Welke verzwegen premisse maakt dit argument geldig?|wie een rijbewijs heeft, mag autorijden|hij heeft een auto§Een auto hebben is iets anders dan mogen rijden.|hij is ouder dan achttien',
 'Een betoog noemt drie argumenten voor, en eindigt met: "Natuurlijk zijn er ook bezwaren, maar die wegen niet op tegen de voordelen." Wat ontbreekt er voor een sterke afweging?|de bezwaren worden niet genoemd en niet weerlegd|er zijn te veel argumenten§Drie argumenten is prima.|er staat geen standpunt',
 'Wat is het verschil tussen een <b>pragmatisch</b> en een <b>principieel</b> argument?|pragmatisch: wijst op gevolgen of nut; principieel: beroept zich op waarden of rechten|pragmatisch is altijd sterker§Geen van beide is altijd sterker.|principieel is een drogreden',
]);

// ===== Uitbreiding: extra leerdoelen woordenschat, spelling en grammatica/schrijven =====
// Gekozen op basis van de referentieniveaus (1F–4F) en de doorstroomtoets: onderdelen die in de kerndoelen en toetsen terugkomen
// maar nog geen eigen leerdoel hadden (categoriseren, verwarwoorden, gevoelswaarde en register, getallen en afkortingen,
// bijvoeglijke naamwoorden, tijden, hoofd- en bijzinnen, trappen van vergelijking, instructies, verslagen en bronvermelding).

// ---------------- Woordenschat ----------------
P({id:'W1.groep',niv:1,dom:'W',sub:'relaties',naam:'Welk woord hoort er niet bij?',flits:true,
  uitleg:'Kijk wat de woorden samen hebben. Zijn het dieren, kleuren, eten of dingen om te spelen? Het woord dat niet in die groep past, hoort er niet bij.'},[
 'Welk woord hoort er niet bij: appel, peer, banaan, stoel?|stoel|appel§Appel, peer en banaan zijn fruit.|peer|banaan',
 'Welk woord hoort er niet bij: rood, blauw, geel, hond?|hond|rood§Rood, blauw en geel zijn kleuren.|blauw|geel',
 'Welk woord hoort er niet bij: koe, varken, schaap, fiets?|fiets|koe§Koe, varken en schaap zijn dieren op de boerderij.|schaap|varken',
 'Welk woord hoort er niet bij: broek, jas, trui, lepel?|lepel|broek§Broek, jas en trui zijn kleren.|jas|trui',
 'Welk woord hoort er niet bij: auto, bus, trein, boom?|boom|auto§Auto, bus en trein zijn voertuigen.|bus|trein',
 'Welk woord hoort er niet bij: oog, neus, mond, tafel?|tafel|oog§Oog, neus en mond zitten in je gezicht.|neus|mond',
 'Welk woord hoort er niet bij: bal, pop, blokken, brood?|brood|bal§Bal, pop en blokken zijn speelgoed.|pop|blokken',
 'Welk woord hoort er niet bij: zon, maan, ster, schoen?|schoen|zon§Zon, maan en sterren zie je aan de hemel.|maan|ster',
]);
P({id:'W2.groep',niv:2,dom:'W',sub:'relaties',naam:'Het woord voor de hele groep',flits:true,
  uitleg:'Sommige woorden zijn een naam voor een hele groep. Appel, peer en kers zijn allemaal fruit. "Fruit" is het groepswoord.'},[
 'Hamer, zaag en schroevendraaier zijn allemaal …|gereedschap|speelgoed§Met speelgoed speel je; hiermee maak je iets.|keukenspullen|meubels',
 'Tulp, roos en zonnebloem zijn allemaal …|bloemen|bomen§Een boom is veel groter en heeft een stam.|groenten|dieren',
 'Mus, merel en duif zijn allemaal …|vogels|vissen§Vissen zwemmen; deze dieren vliegen.|insecten|huisdieren',
 'Stoel, kast en bank zijn allemaal …|meubels|gereedschap|kleren|speelgoed',
 'Viool, trommel en gitaar zijn allemaal …|muziekinstrumenten|speelgoed§Je kunt ermee spelen, maar ze maken muziek.|gereedschap|sporten',
 'Wortel, sla en spinazie zijn allemaal …|groenten|fruit§Fruit is zoet, zoals een appel; dit zijn groenten.|bloemen|snoep',
 'Voetbal, hockey en tennis zijn allemaal …|sporten|spelletjes op de computer|vakken op school|feesten',
 'Maandag, woensdag en zondag zijn allemaal …|dagen|maanden§Maanden zijn januari, februari enzovoort.|seizoenen|feestdagen',
 'Rood, blauw en geel zijn allemaal …|kleuren|vormen§Een vorm is bijvoorbeeld een cirkel of een vierkant.|dieren|letters',
 'Broek, trui en jas zijn allemaal …|kleren|meubels|eten|speelgoed',
 'Hond, kat en konijn zijn allemaal …|huisdieren|wilde dieren§Wilde dieren wonen niet bij mensen in huis.|vogels|vissen',
 'Januari, mei en oktober zijn allemaal …|maanden|dagen§Dagen zijn maandag, dinsdag enzovoort.|seizoenen|feestdagen',
]);
P({id:'W3.verwar',niv:3,dom:'W',sub:'context',naam:'Verwarwoorden: leren of lenen, liggen of leggen',
  uitleg:'Sommige woorden lijken op elkaar. Leren = kennis krijgen of geven, lenen = iets tijdelijk krijgen of geven. Liggen = je bent plat (de pen ligt). Leggen = je doet iets plat neer (ik leg de pen neer). Zitten/zetten en staan/stellen werken net zo.'},[
 'Kies het goede woord: "Mag ik jouw gum even ___?"|lenen|leren§Leren is kennis opdoen; een gum krijg je tijdelijk: lenen.|lennen',
 'Kies het goede woord: "De juf gaat ons vandaag breuken ___."|leren|lenen§Je krijgt geen breuk te leen; de juf geeft uitleg: leren.|lezen',
 'Kies het goede woord: "Ik ___ het boek op tafel."|leg|lig§Je doet het boek neer: leggen. Het boek ligt daarna.|lag',
 'Kies het goede woord: "De kat ___ in de zon."|ligt|legt§De kat doet niets neer; hij is plat: liggen.|ligd',
 'Kies het goede woord: "Wil jij de borden op tafel ___?"|zetten|zitten§Borden kunnen niet zitten; je plaatst ze: zetten.|zitte',
 'Kies het goede woord: "Ik ga op de bank ___."|zitten|zetten§Jij zelf gaat zitten. Iets anders neerplaatsen is zetten.|zet',
 'Kies het goede woord: "Kan ik je pen ___? Ik ben de mijne vergeten."|lenen|leren§Leren is kennis opdoen; een pen krijg je tijdelijk: lenen.|leenen',
 'Kies het goede woord: "Mijn sleutels ___ op het kastje."|liggen|leggen§Ze worden niet neergelegd; ze zijn daar al: liggen.|liggen gaan',
]);
P({id:'W4.verwar',niv:4,dom:'W',sub:'context',naam:'Verwarwoorden: kennen of kunnen, als of dan',
  uitleg:'Kennen = weten wie of wat iets is (ik ken dat liedje). Kunnen = in staat zijn iets te doen (ik kan zwemmen). Bij vergelijken: groter dan, net zo groot als. Na een vergrotende trap (groter, mooier, meer) gebruik je dan.'},[
 'Kies het goede woord: "Ik ___ goed fietsen."|kan|ken§Fietsen is iets doen: kunnen.|kunt',
 'Kies het goede woord: "___ jij mijn neef?"|Ken|Kan§Je weet wie iemand is: kennen.|Kun',
 'Kies het goede woord: "Mijn broer is groter ___ ik."|dan|als§Na "groter" komt "dan".|of',
 'Kies het goede woord: "Ze is net zo snel ___ haar zus."|als|dan§Na "net zo … " komt "als".|of',
 'Kies het goede woord: "Ik ___ die tafel van 7 uit mijn hoofd."|ken|kan§Een tafel uit je hoofd weten = kennen.|kun',
 'Kies het goede woord: "Dit boek is dikker ___ dat boek."|dan|als§Na een vergrotende trap (dikker) komt "dan".|of',
 'Kies het goede woord: "Hij heeft meer stickers ___ ik."|dan|als§Na "meer" komt "dan".|of',
 'Kies het goede woord: "Zo groot ___ een olifant!"|als|dan§Na "zo … " komt "als".|of',
]);
P({id:'W5.gevoel',niv:5,dom:'W',sub:'betekenis',naam:'Woorden voor gevoel en karakter',
  uitleg:'Hoe preciezer je een gevoel of karakter beschrijft, hoe beter je tekst. Niet alleen "boos", maar ook: geïrriteerd (een beetje), woedend (heel erg). Kijk naar wat iemand doet of zegt.'},[
 'Iemand die nooit opgeeft, ook als het moeilijk is, is …|volhardend|vergeetachtig§Vergeetachtig is: dingen snel vergeten. Volhardend is: doorzetten.|lui|verlegen',
 'Iemand die een beetje boos is omdat iets steeds misgaat, is …|geïrriteerd|woedend§Woedend is heel erg boos.|tevreden|opgelucht',
 'Na een spannende toets hoor je dat je geslaagd bent. Je bent …|opgelucht|teleurgesteld§Teleurgesteld ben je als iets tegenvalt.|jaloers|beschaamd',
 'Iemand die graag opschept over zichzelf, is …|opschepperig|bescheiden§Bescheiden is juist het tegenovergestelde.|behulpzaam|nieuwsgierig',
 'Je hebt iets doms gedaan en iedereen heeft het gezien. Je voelt je …|beschaamd|trots|opgelucht|verveeld',
 'Iemand die snel bang of gespannen is, is …|angstig|dapper|vrolijk|brutaal',
 'Iemand die goed kan aanvoelen hoe anderen zich voelen, is …|empathisch|egoïstisch§Een egoïst denkt vooral aan zichzelf.|onverschillig|eigenwijs',
 'Je verheugt je erg op een feest. Je bent …|enthousiast|onverschillig§Onverschillig: het kan je niets schelen.|teleurgesteld|bezorgd',
]);
P({id:'W6.verwar',niv:6,dom:'W',sub:'context',naam:'Verwarwoorden: dankzij of door, ondanks, enkel',
  uitleg:'Dankzij gebruik je bij iets positiefs (dankzij jouw hulp), door bij iets negatiefs of neutraals (door de regen). Ondanks = hoewel er iets in de weg zat. Enkel = alleen. Enige = er is er maar één. Sommige = een paar.'},[
 'Kies het goede woord: "___ de file kwam ik te laat."|Door|Dankzij§Een file is niet positief; gebruik "door".|Ondanks§De file hield je juist op.',
 'Kies het goede woord: "___ jouw hulp is het gelukt!"|Dankzij|Door§"Door" mag ook, maar bij iets positiefs past "dankzij" beter.|Ondanks§Ondanks betekent: hoewel er iets tegen was.',
 'Kies het goede woord: "___ de regen gingen we toch naar het strand."|Ondanks|Dankzij§We gingen hoewel het regende: ondanks.|Door',
 'Kies het goede woord: "Ik heb ___ een broodje gegeten, verder niets."|enkel|enig§Enkel = alleen.|enkele§Enkele = een paar.',
 'Kies het goede woord: "Hij is het ___ kind in zijn gezin."|enige|enkele§Er is er maar één: enige.|sommige',
 'Kies het goede woord: "___ leerlingen waren ziek, de rest was er wel."|Sommige|Enige§Enige = er is er maar één.|Ondanks',
 'Kies het goede woord: "___ de harde wind viel de boom om."|Door|Dankzij§Een omgevallen boom is niet positief.|Ondanks§De boom viel om juist vanwege de wind.',
 'Kies het goede woord: "___ zijn blessure won hij de wedstrijd."|Ondanks|Dankzij§De blessure hielp niet; hij won hoewel hij geblesseerd was.|Door',
]);
P({id:'W7.verwar',niv:7,dom:'W',sub:'context',naam:'Verwarwoorden: bijna of zowat, irriteren, nauwelijks',
  uitleg:'Let op woorden die vaak verkeerd gebruikt worden. Irriteren = ergeren: dat geluid irriteert me, ik irriteer me aan dat geluid, ik erger me aan dat geluid. Het vaste voorzetsel is aan. Nauwelijks = bijna niet. Nagenoeg = bijna helemaal. Sowieso = in elk geval. Overigens = trouwens.'},[
 'Wat betekent: "Ik had nauwelijks geslapen"?|ik had bijna niet geslapen|ik had heel goed geslapen§"Nauwelijks" is juist: bijna niet.|ik had te lang geslapen',
 'Welke zin is correct Nederlands?|Ik erger me aan dat geluid.|Ik erger me op dat geluid.§Het vaste voorzetsel is aan: je ergert je aan iets.|Ik erger me met dat geluid.§Het vaste voorzetsel is aan: je ergert je aan iets.',
 'Kies het goede woord: "Het werk is ___ af; alleen de laatste bladzijde nog."|nagenoeg|nauwelijks§Nauwelijks = bijna niet. Het werk is bijna helemaal af.|ternauwernood',
 'Wat betekent: "Hij ontsnapte ternauwernood"?|hij ontsnapte maar net|hij ontsnapte niet§Hij ontsnapte wel, maar het scheelde heel weinig.|hij ontsnapte makkelijk',
 'Kies het goede woord: "Ik kom ___, ook als het regent."|sowieso|overigens§Overigens = trouwens.|nauwelijks',
 'Kies het goede woord: "De film was goed. ___, de popcorn was te zout."|Overigens|Sowieso§Hier voeg je een bijkomende opmerking toe: overigens.|Ternauwernood',
 'Wat betekent "evenwel" in: "Het plan is duur; het is evenwel noodzakelijk."?|toch, echter|ook§Het geeft een tegenstelling aan.|daarom',
 'Wat betekent "enigszins" in: "Ik was enigszins verbaasd."?|een beetje|helemaal§Enigszins = in zekere mate, een beetje.|helemaal niet',
]);
P({id:'W8.register',niv:8,dom:'W',sub:'betekenis',naam:'Formeel of informeel: het goede register',
  uitleg:'In een formele tekst (brief aan een instantie, sollicitatie, verslag) kies je nette, neutrale woorden. In een appje aan een vriend mag het informeel. Formeel: ontvangen, verzoeken, vervolgens, echter. Informeel: krijgen, vragen, daarna, maar.'},[
 'Welk woord past het best in een formele brief? "Graag ___ ik u om een reactie."|verzoek|vraag even§"Even" is spreektaal.|wil ik vragen of je|smeek',
 'Welke zin past in een sollicitatiebrief?|Met veel belangstelling heb ik uw vacature gelezen.|Ik zag jullie vacature en dacht: dat is wat voor mij!§Te informeel voor een sollicitatie.|Yo, ik wil die baan wel.|Uw vacature is best oké.',
 'Wat is een formeler woord voor "krijgen"?|ontvangen|pakken|scoren§Scoren is spreektaal.|kopen',
 'Wat is een formeler woord voor "daarna"?|vervolgens|toen even§Even is spreektaal.|straks|daarnaast§Daarnaast betekent: ook nog.',
 'Welke afsluiting past bij een formele e-mail aan een onbekende?|Met vriendelijke groet,|Doei!|Groetjes en tot snel!§Te informeel voor iemand die je niet kent.|xxx',
 'Welke zin is informeel?|Ik vond het echt mega vet.|Ik vond het bijzonder interessant.|Het onderzoek was leerzaam.|Hierbij ontvangt u het verslag.',
 'Wat is een formeler woord voor "maar"?|echter|ofzo§Spreektaal.|nou ja|toch wel§Spreektaal; "echter" is formeler.',
 'In welke situatie gebruik je "u"?|in een brief aan de gemeente|in een appje aan je klasgenoot|tegen je broer|in je dagboek',
]);
P({id:'W9.gevoelswaarde',niv:9,dom:'W',sub:'relaties',naam:'Gevoelswaarde: positief, neutraal of negatief',
  uitleg:'Woorden met (bijna) dezelfde betekenis kunnen een andere gevoelswaarde hebben. Zuinig (positief) of gierig (negatief). Vastberaden (positief) of koppig (negatief). Een schrijver stuurt zo, vaak ongemerkt, de mening van de lezer.'},[
 'Welk woord is <b>positief</b>? Iemand die weinig geld uitgeeft, is …|zuinig|gierig§Gierig is negatief.|krenterig§Krenterig is negatief.|vrekkig',
 'Welk woord is <b>negatief</b>? Iemand die vasthoudt aan zijn mening, is …|koppig|vastberaden§Vastberaden is positief.|standvastig|principieel',
 'Een krant schrijft over een groep demonstranten: "relschoppers". Een andere krant schrijft: "actievoerders". Wat is het verschil?|"relschoppers" heeft een negatieve gevoelswaarde|er is geen verschil§De betekenis lijkt, maar de gevoelswaarde verschilt sterk.|"actievoerders" is negatief',
 'Welk woord voor een gebouw is het meest <b>negatief</b>?|krot|woning|pand|villa',
 'Welk woord is <b>neutraal</b>?|oudere|oudje§"Oudje" klinkt lief of juist neerbuigend: niet neutraal.|ouwe§Spreektaal en negatief.|ouwe knar',
 'Een makelaar noemt een klein huis "knus". Wat doet hij?|hij kiest een positief woord voor iets wat ook als nadeel gezien kan worden|hij beschrijft het huis neutraal|hij vindt het huis te klein§Hij suggereert juist iets positiefs.',
 'Welk woord heeft een <b>positieve</b> gevoelswaarde?|slank|mager§Mager is vaak negatief.|broodmager|schriel',
 'Welk woord voor een politicus die van mening verandert, is het meest <b>negatief</b>?|draaikont|flexibel§Flexibel is positief.|pragmatisch|voortschrijdend inzicht',
]);
P({id:'W10.verwar',niv:10,dom:'W',sub:'context',naam:'Verwarwoorden op 3F-niveau',
  uitleg:'Let op woorden die op elkaar lijken: impliceren (iets volgt eruit) en insinueren (iets negatiefs suggereren); adequaat (passend, voldoende) en accuraat (nauwkeurig); respectievelijk (in die volgorde) en respectief; eventueel (misschien) en uiteindelijk (ten slotte); evident (overduidelijk) en eminent (uitstekend).'},[
 'Kies het goede woord: "Je ___ dat ik heb gespiekt, maar dat is niet waar!"|insinueert|impliceert§Impliceren = iets volgt logisch uit. Hier wordt iets negatiefs gesuggereerd: insinueren.|illustreert',
 'Kies het goede woord: "Meer werk ___ minder vrije tijd."|impliceert|insinueert§Insinueren is iets negatiefs suggereren over iemand.|implementeert',
 'Kies het goede woord: "De metingen moeten heel ___ zijn: tot op de millimeter."|accuraat|adequaat§Adequaat = passend, voldoende.|actueel',
 'Kies het goede woord: "De gemeente reageerde ___ op de klacht: snel en passend."|adequaat|accuraat§Accuraat betekent nauwkeurig, niet passend.|abstract',
 'Wat betekent: "Anna en Bram werden respectievelijk eerste en tweede"?|Anna werd eerste en Bram tweede|ze werden allebei eerste en tweede|ze werden met respect eerste en tweede§Respectievelijk = in die volgorde.',
 'Kies het goede woord: "Na lang wachten kwam de trein ___ toch."|uiteindelijk|eventueel§Eventueel betekent misschien, als het nodig is (Engels: eventually = uiteindelijk).|evident',
 'Kies het goede woord: "Het is ___ dat roken schadelijk is: niemand twijfelt eraan."|evident|eminent§Eminent = uitstekend, voortreffelijk.|eventueel',
 'Kies het goede woord: "Je kunt ___ een extra opdracht maken als je tijd over hebt."|eventueel|uiteindelijk§Uiteindelijk = ten slotte.|evident',
]);
P({id:'W11.framing',niv:11,dom:'W',sub:'figuurlijk',naam:'Framing en eufemismen',
  uitleg:'Framing: een onderwerp in een bepaald kader plaatsen met woordkeus, zodat de lezer het op een bepaalde manier ziet ("belastingverlichting" suggereert dat belasting een last is). Eufemisme: een verzachtende omschrijving (heengaan voor sterven). Dysfemisme: juist een grover woord (de pijp uit gaan).'},[
 '"Belastingverlichting" in plaats van "belastingverlaging". Welk frame wordt gebruikt?|belasting is een last die verlicht moet worden|belasting is een investering§Het woord "verlichting" suggereert juist dat het een last is.|belasting is neutraal',
 'Welk woord is een <b>eufemisme</b> voor "ontslaan"?|laten afvloeien|eruit gooien§Dat is juist grover (dysfemisme).|ontslaan|op straat zetten',
 'Een bedrijf spreekt van "negatieve groei". Wat doet het?|het gebruikt een eufemisme voor krimp|het beschrijft groei|het geeft een feit zonder kleur§De woordkeus verzacht slecht nieuws.',
 'Een politicus noemt een groep migranten "een tsunami". Wat is het effect van dit frame?|migratie lijkt een natuurramp en een bedreiging|het is een neutrale beschrijving§Een tsunami is verwoestend; dit frame roept angst op.|het benadrukt de hulp die nodig is',
 'Welk woord is een <b>dysfemisme</b>?|de kraaien voeren (voor: dood zijn)|overlijden|inslapen§Inslapen is juist verzachtend.|heengaan',
 'Tegenstanders spreken van "doodgaan zonder waardigheid", voorstanders van "zelfbeschikking". Wat laat dit zien?|beide partijen framen hetzelfde onderwerp vanuit hun eigen waarden|beide spreken neutraal|het zijn synoniemen§De woorden roepen een heel ander beeld op.',
 'Een leger spreekt van "collateral damage". Wat bedoelt het?|burgerslachtoffers, verzacht verwoord|schade aan materieel§Het is een eufemisme voor onbedoelde slachtoffers.|een overwinning',
 'Wat is het risico van framing voor de lezer?|je neemt ongemerkt het standpunt van de schrijver over|je begrijpt de tekst niet|de tekst wordt te lang§Framing gaat om sturing, niet om lengte.',
]);
P({id:'W12.literair',niv:12,dom:'W',sub:'schooltaal',naam:'Literaire en retorische begrippen',
  uitleg:'Bij literatuur en betogen gebruik je vaste begrippen. Paradox: schijnbare tegenstrijdigheid. Oxymoron: twee tegengestelde woorden samen. Hyperbool: overdrijving. Litotes: bevestigen door het tegendeel te ontkennen. Retorische vraag: een vraag waarop geen antwoord verwacht wordt. Climax: opbouw naar een hoogtepunt. Anticlimax: plotseling afzwakken.'},[
 '"Een oorverdovende stilte." Welk stijlmiddel?|oxymoron|hyperbool§Er wordt niet overdreven; twee tegenstrijdige woorden staan samen.|litotes',
 '"Dat is niet onaardig." Welk stijlmiddel?|litotes|paradox|retorische vraag§Er wordt geen vraag gesteld.',
 '"Ik heb het je al een miljoen keer gezegd." Welk stijlmiddel?|hyperbool|litotes|oxymoron',
 '"Hoe lang moeten we dit nog accepteren?" in een betoog. Welk stijlmiddel?|retorische vraag|paradox|anticlimax',
 '"Wie zijn leven wil behouden, zal het verliezen." Welk stijlmiddel?|paradox|oxymoron§Een oxymoron zijn twee woorden; dit is een schijnbaar tegenstrijdige uitspraak.|hyperbool',
 '"Hij verloor zijn baan, zijn huis, zijn vrouw en zijn paraplu." Welk stijlmiddel?|anticlimax|climax§Het laatste is juist onbelangrijk: de spanning zakt.|litotes',
 '"Eerst was het een fluistering, toen een gerucht, toen een schreeuw." Welk stijlmiddel?|climax|anticlimax|paradox',
 '"Het Witte Huis heeft gereageerd." Welk stijlmiddel?|metonymia: het gebouw staat voor de Amerikaanse regering|personificatie§Het gebouw zelf reageert niet; het staat voor de mensen die er werken.|hyperbool',
]);

// ---------------- Spelling ----------------
PO({id:'S1.beginklank',niv:1,dom:'S',sub:'klanken',naam:'Welke klank hoor je vooraan?',flits:true,tag:'klank',
  uitleg:'Zeg het woord langzaam en luister naar de eerste klank: m-aan. De eerste klank is /m/.'},[
 'Met welke letter begint <b>maan</b>?|m|n§Luister goed: m-aan, je lippen gaan op elkaar.|w',
 'Met welke letter begint <b>vis</b>?|v|f§Bij vis gebruik je de v.|w',
 'Met welke letter begint <b>zon</b>?|z|s§Bij zon schrijf je een z.|n',
 'Met welke letter begint <b>boom</b>?|b|d§Bij de b gaan je lippen op elkaar.|p',
 'Met welke letter begint <b>kat</b>?|k|t|g',
 'Met welke letter begint <b>dak</b>?|d|b§De d maak je met je tong achter je tanden.|t',
 'Met welke letter begint <b>roos</b>?|r|l|w',
 'Met welke letter begint <b>huis</b>?|h|g|j',
]);
PO({id:'S2.v-f-z-s',niv:2,dom:'S',sub:'klanken',naam:'v of f, z of s',tag:'klank',
  uitleg:'Aan het begin van een woord hoor je v en f, z en s soms bijna hetzelfde. Aan het eind van een woord schrijf je altijd f of s (lief, huis). Wordt het woord langer, dan komt de v of z vaak terug: lieve, huizen.'},[
 'Hoe schrijf je het? "Ik heb een ___ (lie?) konijn."|lief|liev§Aan het eind van een woord schrijf je nooit een v.|lieff',
 'Hoe schrijf je het? "Mijn ___ (hui?) is groot."|huis|huiz§Aan het eind schrijf je s, ook al is het meervoud huizen.|huiss',
 'Hoe schrijf je het? "Twee grote ___ (hui-en)."|huizen|huisen§In het meervoud komt de z terug.|huizzen',
 'Hoe schrijf je het? "De ___ (?ogel) zingt."|vogel|fogel§Vogel begint met een v.|vogul',
 'Hoe schrijf je het? "Ik drink een glas ___ (?ap)."|sap|zapp§Sap begint met een s.|sapp',
 'Hoe schrijf je het? "Wat een ___ (?ware) tas!"|zware|sware§Zwaar begint met zw.|zwaare',
 'Hoe schrijf je het? "Onze hond is heel ___ (bra?)."|braaf|braav§Aan het eind schrijf je een f.|braf',
 'Hoe schrijf je het? "Twee ___ (bra-e) honden."|brave|brafe§Als het woord langer wordt, komt de v terug: brave.|braave',
 'Hoe schrijf je het? "De ___ (?ee) is groot."|zee|see§Zee begint met een z.|zeee',
 'Hoe schrijf je het? "Ik ga op de ___ (?iets)."|fiets|viets§Fiets begint met een f.|fietz§Aan het eind schrijf je een s.',
 'Hoe schrijf je het? "Mijn ___ (nee?) is verkouden."|neef|neev§Aan het eind van een woord schrijf je nooit een v.|neeff',
 'Hoe schrijf je het? "Ik heb twee ___ (nee-en)."|neven|nefen§Als het woord langer wordt, komt de v terug: ne-ven.|neeven',
 'Hoe schrijf je het? "Wij ___ (?ingen) een lied."|zingen|singen§Zingen begint met een z.|zinngen',
]);
PO({id:'S3.toonloos',niv:3,dom:'S',sub:'regels',naam:'De zwakke e: -el, -er, -en, be-, ge-, ver-',tag:'klankgroep',
  uitleg:'In veel woorden hoor je een zwakke /u/ die je met een e schrijft: lep-el, bak-ker, be-zoek, ge-zin, ver-haal. Op het eind: -el, -er of -en, niet -ul of -ur.'},[
 'Hoe schrijf je het? "Ik eet met een ___ (lepul?)."|lepel|lepul§De zwakke klank schrijf je met een e.|leppel',
 'Hoe schrijf je het? "De ___ (bakkur?) bakt brood."|bakker|bakkur|bakkar§Na een korte klank: kk. De zwakke klank: -er.',
 'Hoe schrijf je het? "We gaan op ___ (bu-zoek) bij oma."|bezoek|buzoek§Be- schrijf je met een e.|bizoek',
 'Hoe schrijf je het? "Ons ___ (gu-zin) heeft vier kinderen."|gezin|guzin|gizin',
 'Hoe schrijf je het? "De juf leest een ___ (vur-haal) voor."|verhaal|vurhaal|ferhaal',
 'Hoe schrijf je het? "Mijn ___ (zustur) heet Fleur."|zuster|zustur|zustir',
 'Hoe schrijf je het? "De ___ (sleutul) ligt op tafel."|sleutel|sleutul|sleutl',
 'Hoe schrijf je het? "Ik ga ___ (wandulen)."|wandelen|wandulen|wanndelen',
]);
PO({id:'S4.tie',niv:4,dom:'S',sub:'regels',naam:'Woorden met -tie, -sie en -cie',tag:'klank',
  uitleg:'Aan het eind van veel woorden hoor je /sie/, maar je schrijft -tie: vakantie, politie, informatie. Na een r of l schrijf je meestal -sie: versie, excursie, emulsie. Na een dubbele s: -ssie (discussie, commissie). Twijfel? Zoek het op.'},[
 'Hoe schrijf je het? "We gaan op ___ naar Frankrijk."|vakantie|vakansie§Je hoort /sie/, maar je schrijft -tie.|vakancie',
 'Hoe schrijf je het? "De ___ regelt het verkeer."|politie|polisie|policie',
 'Hoe schrijf je het? "Op de website staat veel ___."|informatie|informasie|informacie',
 'Hoe schrijf je het? "We maken een ___ naar het museum."|excursie|excurtie§Na een r schrijf je hier -sie.|exkursie',
 'Hoe schrijf je het? "Dat is de nieuwste ___ van de app."|versie|vertie|vercie',
 'Hoe schrijf je het? "Ik heb een goede ___ gegeven."|presentatie|presentasie|presentacie',
 'Hoe schrijf je het? "Er is een ___ op de gang."|discussie|discutie§Na een dubbele s: -ssie.|diskussie',
 'Hoe schrijf je het? "Mijn ___ is dat het lukt."|intuïtie|intuïsie|intuitie§Let op het trema: intu-ï-tie.',
]);
P({id:'S5.meervoud',niv:5,dom:'S',sub:'leenwoorden',naam:'Meervoud: -s, -\'s of -en',tag:'tussenn',
  uitleg:'Meervoud met -en (boeken, katten) of -s (tafels, jongens). Eindigt het woord op a, i, o, u of y, dan apostrof + s, zodat de klank lang blijft: auto\'s, menu\'s, baby\'s. Eindigt het op ee, dan -ën met trema: zeeën, ideeën.'},[
 'Wat is het meervoud van <b>auto</b>?|auto\'s|autos§Na een o aan het eind: \'s.|autoos',
 'Wat is het meervoud van <b>menu</b>?|menu\'s|menus|menuen',
 'Wat is het meervoud van <b>zee</b>?|zeeën|zees|zee\'s§Na ee: -ën met trema.',
 'Wat is het meervoud van <b>idee</b>?|ideeën|idees|idee\'s§Na ee: -ën met trema.',
 'Wat is het meervoud van <b>baby</b>?|baby\'s|babys|babies§Dat is Engels; in het Nederlands: baby\'s.',
 'Wat is het meervoud van <b>sla</b>?|sla\'s|slas|slaas',
 'Wat is het meervoud van <b>tafel</b>?|tafels|tafel\'s§Geen apostrof na een l.|tafelen',
 'Wat is het meervoud van <b>pyjama</b>?|pyjama\'s|pyjamas|pyjamaas',
]);
PO({id:'S6.getallen',niv:6,dom:'S',sub:'regels',naam:'Getallen in woorden schrijven',tag:'klankgroep',
  uitleg:'Getallen tot en met duizend schrijf je aan elkaar: honderdvijftig, tweehonderddrieëntwintig. Komen twee klinkers tegen elkaar die apart klinken, dan krijgt de tweede een trema: tweeëntwintig, drieëndertig. Na duizend volgt een spatie: tweeduizend vijfhonderd.'},[
 'Schrijf in letters: 22|tweeëntwintig|tweeentwintig§De e van "en" botst met "twee": trema op de e.|twee en twintig',
 'Schrijf in letters: 33|drieëndertig|drieendertig§Trema: drie-ën-dertig.|drie en dertig',
 'Schrijf in letters: 150|honderdvijftig|honderd vijftig§Tot duizend schrijf je aan elkaar.|honderd-vijftig',
 'Schrijf in letters: 41|eenenveertig|eenënveertig§Geen trema: "een" en "en" lopen gewoon in elkaar over.|een en veertig§Getallen tot duizend schrijf je aan elkaar.',
 'Schrijf in letters: 18|achttien|achtien§Acht + tien: twee t\'s.|agttien',
 'Schrijf in letters: 92|tweeënnegentig|tweeennegentig|twee en negentig',
 'Schrijf in letters: 13|dertien|drietien§Dertien is een uitzondering.|derdien',
 'Schrijf in letters: 1000|duizend|duizent§Duizend eindigt op een d (duizenden).|duisend',
]);
PO({id:'S7.bijvnw',niv:7,dom:'S',sub:'regels',naam:'Bijvoeglijk naamwoord: -e of niet, stoffelijk -en',tag:'klankgroep',
  uitleg:'Voor een de-woord krijgt het bijvoeglijk naamwoord een -e (de grote boom). Voor een het-woord met "een" of zonder lidwoord niet (een groot huis), met "het" wel (het grote huis). Stoffelijke bijvoeglijke naamwoorden eindigen op -en: een houten tafel, een gouden ring.'},[
 'Vul in: "een ___ huis" (groot)|groot|grote§Huis is een het-woord; met "een" geen -e.|groote',
 'Vul in: "het ___ huis" (groot)|grote|groot§Met "het" krijgt het bijvoeglijk naamwoord wel een -e.|grooten',
 'Vul in: "een ___ tafel" (hout)|houten|houtte|hout§Stoffelijk bijvoeglijk naamwoord: -en.',
 'Vul in: "een ___ ring" (goud)|gouden|goudene|gouwe',
 'Vul in: "een ___ meisje" (lief)|lief|lieve§Meisje is een het-woord; met "een" geen -e.|liefe',
 'Vul in: "de ___ jongen" (lief)|lieve|lief§Jongen is een de-woord: -e.|liev',
 'Vul in: "___ water" (koud)|koud|koude§Water is een het-woord zonder lidwoord: geen -e.|kouwe',
 'Vul in: "een ___ beker" (plastic)|plastic|plasticen§Bij woorden uit het Engels die al op -ic eindigen: geen -en.|plastieke',
]);
P({id:'S8.afkort',niv:8,dom:'S',sub:'leestekens',naam:'Afkortingen en symbolen',tag:'hoofdletter',
  uitleg:'Afkortingen van woorden krijgen een punt (bijv., enz., d.w.z.). Letterwoorden die je als letters uitspreekt (tv, pc, wc) krijgen geen punt. Initiaalwoorden die je als woord uitspreekt (havo, vwo, aids) ook niet. Eenheden en symbolen nooit een punt: km, kg, cm.'},[
 'Wat is de goede afkorting van "bijvoorbeeld"?|bijv.|bv|bijv|Bijv',
 'Wat is de goede afkorting van "dat wil zeggen"?|d.w.z.|dwz|d.w.z|D.W.Z.',
 'Hoe schrijf je de afkorting van "kilometer" in een zin?|km|km.§Bij eenheden geen punt.|Km|KM',
 'Hoe schrijf je de afkorting van "televisie"?|tv|t.v.§Letterwoorden krijgen geen punten meer.|TV.|T.v.',
 'Hoe schrijf je de schoolsoort?|havo|h.a.v.o.§Geen punten in letterwoorden.|Havo.|H.A.V.O',
 'Wat is de goede afkorting van "enzovoort"?|enz.|enz|e.z.v.|Enz',
 'Wat is de goede afkorting van "onder andere"?|o.a.|oa|o.a|O.A.',
 'Hoe schrijf je de afkorting van "kilogram"?|kg|kg.§Eenheden krijgen geen punt.|Kg|KG.',
]);
P({id:'S9.hoofdletters',niv:9,dom:'S',sub:'leestekens',naam:'Hoofdletters: talen, feestdagen, titels, aardrijkskunde',tag:'hoofdletter',
  uitleg:'Hoofdletter: namen van talen en volken (Nederlands, Fransen), feestdagen (Kerstmis, Pasen, Koningsdag), aardrijkskundige namen (de Noordzee, Zuid-Holland), unieke historische gebeurtenissen (de Tweede Wereldoorlog, de Slag bij Waterloo). Kleine letter: dagen en maanden (maandag, juni), windrichtingen (het noorden), historische periodes (de middeleeuwen, de renaissance), godsdiensten en hun aanhangers (de islam, christenen).'},[
 'Welke zin is goed?|We vieren Pasen in april.|We vieren pasen in april.§Feestdagen krijgen een hoofdletter.|We vieren Pasen in April.§Maanden krijgen geen hoofdletter.',
 'Welke zin is goed?|Ze spreekt vloeiend Frans.|Ze spreekt vloeiend frans.§Talen krijgen een hoofdletter.|Ze Spreekt vloeiend Frans.',
 'Welke zin is goed?|In het noorden van Nederland ligt de Waddenzee.|In het Noorden van Nederland ligt de Waddenzee.§Windrichtingen krijgen een kleine letter.|In het noorden van Nederland ligt de waddenzee.§Namen van zeeën krijgen een hoofdletter.',
 'Welke zin is goed?|De islam en het christendom zijn wereldgodsdiensten.|De Islam en het Christendom zijn wereldgodsdiensten.§Namen van godsdiensten krijgen een kleine letter.|De islam en het Christendom zijn wereldgodsdiensten.',
 'Welke zin is goed?|In de middeleeuwen bouwde men kastelen.|In de Middeleeuwen bouwde men kastelen.§Namen van historische periodes schrijf je met een kleine letter: de middeleeuwen, de renaissance, de oudheid.|In De Middeleeuwen bouwde men kastelen.',
 'Welke zin is goed?|Mijn opa werd geboren na de Tweede Wereldoorlog.|Mijn opa werd geboren na de tweede wereldoorlog.§Een unieke historische gebeurtenis krijgt hoofdletters, net als een eigennaam.|Mijn opa werd geboren na de Tweede wereldoorlog.',
 'Welke zin is goed?|Op Koningsdag is het feest.|Op koningsdag is het feest.§Feestdagen krijgen een hoofdletter.|Op Koningsdag Is het feest.',
 'Welke zin is goed?|Hij woont in Noord-Brabant.|Hij woont in Noord-brabant.§Bij aardrijkskundige namen met een koppelteken: beide delen een hoofdletter.|Hij woont in noord-Brabant.',
 'Welke zin is goed?|Mijn verjaardag is op dinsdag 4 mei.|Mijn verjaardag is op Dinsdag 4 Mei.§Dagen en maanden: kleine letter.|Mijn verjaardag is op dinsdag 4 Mei.',
]);
P({id:'S10.notatie',niv:10,dom:'S',sub:'leestekens',naam:'Getallen, data, bedragen en eenheden noteren',tag:'hoofdletter',
  uitleg:'Bedragen: € 12,50 (met spatie, komma voor de centen). Grote getallen: 12.500 of 12 500. Data: 3 maart 2025 of 03-03-2025. Tijd: 14.30 uur of 14:30 uur. Percentages: 12% of 12 procent. Rangtelwoorden: 1e of 1ste, in tekst liever eerste. In lopende tekst getallen tot twintig en ronde getallen meestal in letters.'},[
 'Welke notatie van een bedrag is correct?|€ 12,50|€12.50§In het Nederlands gebruik je een komma voor de centen.|12,50€|€ 12.50,-',
 'Welke notatie van een tijd is correct?|om 14.30 uur|om 14,30 uur§Bij tijden een punt of dubbele punt, geen komma.|om 14u30|om 14.30u.',
 'Welke datum is correct geschreven?|vrijdag 3 maart 2025|Vrijdag 3 Maart 2025§Dagen en maanden met een kleine letter.|vrijdag 3e maart 2025|vrijdag, 3 maart, 2025',
 'Welke zin is in een formele tekst het best?|Er deden twaalf scholen mee.|Er deden 12 scholen mee.§Getallen tot twintig schrijf je in lopende tekst liever in letters.|Er deden twaalf (12) scholen mee.',
 'Welke notatie voor een groot getal is correct?|35.000 inwoners|35,000 inwoners§Een komma gebruik je voor decimalen, niet voor duizendtallen.|35000,- inwoners|35.000,- inwoners',
 'Hoe schrijf je een rangtelwoord als getal?|de 3e plaats|de 3de. plaats|de 3ste plaats§Bij drie: derde, dus 3e of 3de.|de 3\'e plaats',
 'Welke schrijfwijze is correct?|De temperatuur steeg met 2,5 graden.|De temperatuur steeg met 2.5 graden.§Decimalen schrijf je met een komma.|De temperatuur steeg met 2½ graad.|De temperatuur steeg met twee-en-een-halve graden.',
 'Welke schrijfwijze is correct?|Het aandeel steeg met 12 procent.|Het aandeel steeg met twaalf %.§Een symbool zet je alleen achter cijfers: 12%.|Het aandeel steeg met %12.|Het aandeel steeg met 12-procent.',
]);
P({id:'S11.koppelteken',niv:11,dom:'S',sub:'leenwoorden',naam:'Koppelteken en samenstellingen met cijfers en afkortingen',tag:'tussenn',
  uitleg:'Koppelteken bij samenstellingen met een cijfer of afkorting (A4-formaat, 3D-printer, tv-programma, cd-speler), bij klinkerbotsing (zee-egel, auto-ongeluk), bij gelijkwaardige delen (Spaans-Portugees, rood-wit-blauw) en bij een samenstelling waarvan een deel uit meerdere woorden bestaat (de lange-afstandsloper). Samenstellingen schrijf je verder aan elkaar. Let op: een verkleinwoord van een cijfer of letter krijgt een apostrof (A4\'tje, sms\'je).'},[
 'Welke schrijfwijze is correct?|een tv-programma|een tvprogramma§Bij een afkorting in een samenstelling: koppelteken.|een tv programma|een TV programma',
 'Welke schrijfwijze is correct?|een 3D-printer|een 3D printer§Samenstelling met een cijfer: koppelteken.|een 3Dprinter|een 3-D printer',
 'Welke schrijfwijze is correct?|een auto-ongeluk|een autoongeluk§Klinkerbotsing (o-o): koppelteken.|een auto ongeluk|een autoöngeluk',
 'Welke schrijfwijze is correct?|een zee-egel|een zeeegel|een zeeëgel§Bij samenstellingen geen trema maar een koppelteken.|een zee egel',
 'Welke schrijfwijze is correct?|een A4\'tje|een A4-tje§Bij een verkleinwoord van een cijfer of letter: apostrof. A4\'tje.|een A4tje|een A4 tje',
 'Welke schrijfwijze is correct?|de Nederlands-Duitse grens|de Nederlandsduitse grens|de Nederlands Duitse grens§Gelijkwaardige delen: koppelteken.|de nederlands-duitse grens',
 'Welke schrijfwijze is correct?|een ziekenhuisopname|een ziekenhuis-opname§Gewone samenstellingen schrijf je aan elkaar.|een ziekenhuis opname|een ziekenhuisopnamen',
 'Welke schrijfwijze is correct?|een cd-speler|een cdspeler|een CD speler§Samenstelling met een afkorting: koppelteken.|een c.d.-speler',
]);
P({id:'S12.afleiding',niv:12,dom:'S',sub:'leestekens',naam:'Hoofdletters bij afleidingen en samenstellingen van namen',tag:'hoofdletter',
  uitleg:'Afleidingen van aardrijkskundige namen houden de hoofdletter: Amsterdams, Fries, Nederlandse. Bij een voorvoegsel voor een naam komt er een koppelteken en houdt de naam zijn hoofdletter: anti-Amerikaans, pro-Europees. Een samenstelling met een naam schrijf je aaneen, met hoofdletter: Afrikakenner, Spanjereis. In aardrijkskundige namen krijgen alle delen een hoofdletter: Oost-Europees, Zuid-Afrikaans. Titels als oud-minister krijgen midden in de zin een kleine letter.'},[
 'Welke schrijfwijze is correct?|een anti-Amerikaanse houding|een antiamerikaanse houding§De naam houdt zijn hoofdletter; dan een koppelteken.|een Anti-Amerikaanse houding|een anti Amerikaanse houding',
 'Welke schrijfwijze is correct?|Oost-Europese landen|Oosteuropese landen|oost-Europese landen§In een aardrijkskundige naam krijgen beide delen een hoofdletter.|Oost-europese landen',
 'Welke schrijfwijze is correct?|een Afrikakenner|een afrikakenner§De naam Afrika houdt zijn hoofdletter.|een afrika-kenner§De naam Afrika houdt zijn hoofdletter.',
 'Welke schrijfwijze is correct?|oud-minister Jansen|Oud-minister Jansen§Midden in een zin krijgt de titel geen hoofdletter.|oud minister Jansen|oudminister Jansen',
 'Welke schrijfwijze is correct?|een Fries paard|een fries paard§Afleiding van een aardrijkskundige naam: hoofdletter.|een Friesch paard|een FRIES paard',
 'Welke schrijfwijze is correct?|pro-Europese partijen|pro-europese partijen§Europese houdt de hoofdletter.|proeuropese partijen|Pro-Europese partijen',
 'Welke schrijfwijze is correct?|een Zuid-Afrikaanse schrijver|een Zuidafrikaanse schrijver|een zuid-Afrikaanse schrijver§In een aardrijkskundige naam krijgen alle delen een hoofdletter.|een Zuid-afrikaanse schrijver',
 'Welke schrijfwijze is correct?|een Marshallplan|een Marshall-plan§Een samenstelling met een persoonsnaam schrijf je aan elkaar.|een marshallplan|een Marshall plan',
]);

// ---------------- Grammatica en schrijven ----------------
P({id:'Z1.vraagzin',niv:1,dom:'Z',sub:'zinsbouw',naam:'Vraag of vertelzin?',flits:true,
  uitleg:'Een vraag eindigt met een vraagteken (?). Een vertelzin eindigt met een punt (.). Bij een vraag staat het werkwoord vaak vooraan: "Ga jij mee?"'},[
 'Wat moet er aan het eind: "Ga jij mee naar buiten"|?|.§Je vraagt iets: vraagteken.|!',
 'Wat moet er aan het eind: "Ik heb een rode fiets"|.|?§Je vertelt iets: punt.|,',
 'Wat moet er aan het eind: "Waar is mijn jas"|?|.§Het begint met "waar": een vraag.|!',
 'Wat moet er aan het eind: "De hond slaapt in zijn mand"|.|?|,',
 'Wat moet er aan het eind: "Heb jij mijn pen gezien"|?|.|,',
 'Wat moet er aan het eind: "Wie wil er een koekje"|?|.|,',
 'Wat moet er aan het eind: "Het regent buiten"|.|?§Je vertelt iets, je vraagt niets.|,',
 'Wat moet er aan het eind: "Hoe laat is het"|?|.|,',
]);
P({id:'Z2.meervoud',niv:2,dom:'Z',sub:'woordsoorten',naam:'Eén of meer: enkelvoud en meervoud',flits:true,
  uitleg:'Eén ding is enkelvoud: één boom. Meer dingen is meervoud: twee bomen. Het meervoud krijgt vaak -en of -s.'},[
 'Eén boom, twee …|bomen|boommen§Bij een lange klank verdubbel je de m niet: bo-men.|booms',
 'Eén kat, drie …|katten|kats|katen§Na een korte klank verdubbel je de t.',
 'Eén tafel, vier …|tafels|tafel\'s§Geen apostrof na een l.|tafelz',
 'Eén bal, twee …|ballen|balle|bal\'s§Geen apostrof na een l.',
 'Eén kind, veel …|kinderen|kinden|kindes',
 'Eén ei, zes …|eieren|eiers|eien',
 'Eén muis, drie …|muizen|muisen§In het meervoud komt de z terug.|muis',
 'Eén stad, twee …|steden|stadden|staden',
 'Eén vis, drie …|vissen|visen§Na een korte klank verdubbel je de s.|viss',
 'Eén schaap, drie …|schapen|schaapen§Aan het eind van een klankgroep schrijf je één a: scha-pen.|schaaps',
 'Eén brief, twee …|brieven|brieffen§In het meervoud komt de v terug: brie-ven.|briefs',
 'Eén auto, twee …|auto\'s|autos§Na een o aan het eind komt \'s.|autoen',
 'Eén lepel, vier …|lepels|lepel\'s§Geen apostrof na een l.|lepelz',
]);
P({id:'Z3.tijd',niv:3,dom:'Z',sub:'woordsoorten',naam:'Nu, vroeger of later?',
  uitleg:'Het werkwoord vertelt wanneer iets gebeurt. Nu: ik loop. Vroeger (verleden tijd): ik liep, ik heb gelopen. Later (toekomst): ik ga lopen, ik zal lopen. Let ook op woorden als gisteren, nu en morgen.'},[
 '"Ik fietste naar school." Wanneer gebeurde dit?|vroeger (verleden)|nu§"Fietste" is verleden tijd.|later',
 '"Morgen ga ik zwemmen." Wanneer gebeurt dit?|later (toekomst)|nu|vroeger',
 '"Ik eet een appel." Wanneer gebeurt dit?|nu|vroeger|later',
 '"We hebben gevoetbald." Wanneer gebeurde dit?|vroeger (verleden)|nu|later§"Hebben gevoetbald" is al gebeurd.',
 'Welke zin gaat over vroeger?|Gisteren las ik een boek.|Ik lees een boek.|Ik ga een boek lezen.',
 'Welke zin gaat over later?|Volgende week zal ik je helpen.|Ik help je.|Ik hielp je.§"Hielp" is verleden tijd.',
 'Maak de zin verleden tijd: "Ik speel buiten."|Ik speelde buiten.|Ik speelt buiten.§"Speelt" is nog steeds nu.|Ik ga buiten spelen.',
 'Maak de zin verleden tijd: "Wij lopen naar huis."|Wij liepen naar huis.|Wij loopten naar huis.§Lopen is een sterk werkwoord: liepen.|Wij gaan naar huis lopen.',
]);
P({id:'Z4.vergelijken',niv:4,dom:'Z',sub:'woordsoorten',naam:'Groot, groter, grootst: trappen van vergelijking',tag:'woordsoort',
  uitleg:'Stellende trap: groot. Vergrotende trap: groter (dan). Overtreffende trap: grootst. Sommige woorden zijn onregelmatig: goed, beter, best; veel, meer, meest; weinig, minder, minst. Bij lange woorden kan ook: meer bijzonder of het meest bijzonder.'},[
 'Vul in: "Mijn tas is ___ dan jouw tas." (zwaar)|zwaarder|zwaarst§Je vergelijkt twee dingen: vergrotende trap.|meer zwaar',
 'Vul in: "Dit is de ___ berg van Europa." (hoog)|hoogste|hoger§Je kiest de hoogste van allemaal: overtreffende trap.|meest hoge',
 'Vul in: "Ik zwem ___ dan vorig jaar." (goed)|beter|goeder§Goed is onregelmatig: goed, beter, best.|best',
 'Vul in: "Wie heeft de ___ punten?" (veel)|meeste|veelste|meer§Veel, meer, meest.',
 'Vul in: "Hij heeft ___ fouten dan ik." (weinig)|minder|weiniger|minst§Weinig, minder, minst.',
 'Wat is de overtreffende trap van <b>goed</b>?|best|goedst|beter§Beter is de vergrotende trap.',
 'Welke zin is correct?|Lisa is groter dan Tom.|Lisa is groter als Tom.§Na een vergrotende trap: dan.|Lisa is grootst dan Tom.',
 'Vul in: "Dat was het ___ moment van de dag." (mooi)|mooiste|mooiere§Mooier vergelijkt twee dingen; hier is het de top: mooiste.|mooister',
]);
P({id:'Z5.tijden',niv:5,dom:'Z',sub:'woordsoorten',naam:'Werkwoordstijden: ott, ovt, vtt, vvt',tag:'woordsoort',
  uitleg:'ott (onvoltooid tegenwoordig): ik werk. ovt (onvoltooid verleden): ik werkte. vtt (voltooid tegenwoordig): ik heb gewerkt. vvt (voltooid verleden): ik had gewerkt. Voltooid = met hebben/zijn + voltooid deelwoord. Verleden = de persoonsvorm staat in de verleden tijd.'},[
 '"Ik heb mijn huiswerk gemaakt." Welke tijd?|voltooid tegenwoordige tijd|onvoltooid verleden tijd§Er is een voltooid deelwoord (gemaakt) met "heb": voltooid.|voltooid verleden tijd§"Heb" is tegenwoordige tijd; bij vvt staat "had".',
 '"Zij fietste naar huis." Welke tijd?|onvoltooid verleden tijd|onvoltooid tegenwoordige tijd|voltooid verleden tijd§Er is geen voltooid deelwoord.',
 '"Wij waren al vertrokken." Welke tijd?|voltooid verleden tijd|voltooid tegenwoordige tijd§"Waren" is verleden tijd.|onvoltooid verleden tijd',
 '"Hij leest een boek." Welke tijd?|onvoltooid tegenwoordige tijd|onvoltooid verleden tijd|voltooid tegenwoordige tijd',
 'Zet in de vtt: "Ik bel mijn oma."|Ik heb mijn oma gebeld.|Ik belde mijn oma.§Dat is ovt.|Ik had mijn oma gebeld.§Dat is vvt.',
 'Zet in de ovt: "Wij spelen buiten."|Wij speelden buiten.|Wij hebben buiten gespeeld.§Dat is vtt.|Wij spelen buiten.',
 'Zet in de vvt: "De bus vertrekt."|De bus was vertrokken.|De bus is vertrokken.§Dat is vtt.|De bus vertrok.',
 '"Ze hadden de film al gezien." Welk woord is de persoonsvorm?|hadden|gezien§Gezien is het voltooid deelwoord.|film',
]);
VG({id:'Z6.instructie',niv:6,dom:'Z',sub:'schrijven',naam:'Een instructie schrijven: de stappen in volgorde',
  uitleg:'Een instructie (stappenplan, recept, handleiding) zet de stappen in de volgorde waarin je ze uitvoert. Elke stap begint met een werkwoord in de gebiedende wijs: Pak, Leg, Draai. Gebruik signaalwoorden: eerst, daarna, vervolgens, ten slotte.',
},[
 'Zet de stappen van het recept in de goede volgorde.|Breek de eieren in een kom. # Klop de eieren met een vork. # Doe boter in de koekenpan. # Giet het ei in de hete pan. # Schep de omelet op een bord.|ook=0,2,1,3,4;2,0,1,3,4',
 'Zet de stappen voor het plakken van een fietsband in volgorde.|Haal de band van de velg. # Zoek het lek in een bak water. # Maak het plekje droog en ruw. # Plak de pleister op het lek. # Leg de band terug en pomp hem op.',
 'Zet de stappen van een e-mail versturen in volgorde.|Open je mailprogramma. # Klik op "Nieuw bericht". # Vul het adres en het onderwerp in. # Schrijf je bericht. # Klik op "Verzenden".|ook=0,1,3,2,4',
 'Zet de stappen van tanden poetsen in volgorde.|Maak je tandenborstel nat. # Doe tandpasta op de borstel. # Poets twee minuten al je tanden. # Spuug de tandpasta uit. # Spoel je borstel af.|ook=1,0,2,3,4',
 'Zet de stappen van een plant verpotten in volgorde.|Leg potgrond onderin de nieuwe pot. # Haal de plant voorzichtig uit de oude pot. # Zet de plant in de nieuwe pot. # Vul aan met potgrond en druk aan. # Geef de plant water.|ook=1,0,2,3,4',
]);
P({id:'Z7.bijzin',niv:7,dom:'Z',sub:'zinsbouw',naam:'Hoofdzin en bijzin',tag:'zinsdeel',
  uitleg:'Een hoofdzin kan alleen staan. Een bijzin niet: die hoort bij een hoofdzin en begint met een onderschikkend voegwoord (omdat, als, dat, hoewel, terwijl, nadat) of een betrekkelijk voornaamwoord (die, dat). In de bijzin staat de persoonsvorm achteraan.'},[
 'Wat is de bijzin in: "Ik blijf binnen, omdat het regent."?|omdat het regent|Ik blijf binnen§Dit kan alleen staan: hoofdzin.|het regent§"Omdat" hoort bij de bijzin.',
 'Wat is de bijzin in: "Als je klaar bent, mag je naar buiten."?|Als je klaar bent|mag je naar buiten§Dit is de hoofdzin.|je klaar',
 'Wat is de bijzin in: "De jongen die naast mij zit, heet Ali."?|die naast mij zit|De jongen heet Ali§Dit is de hoofdzin.|heet Ali',
 'Welk woord leidt een bijzin in?|hoewel|maar§"Maar" verbindt twee hoofdzinnen (nevenschikkend).|en|want§"Want" is nevenschikkend: na "want" volgt een hoofdzin.',
 'Waar staat de persoonsvorm in een bijzin?|achteraan|vooraan§Vooraan staat hij bij een vraag; in een bijzin achteraan.|altijd op de tweede plek',
 'Welke zin heeft een bijzin?|Ze lacht, terwijl ze huilt.|Ze lacht en ze huilt.§Twee hoofdzinnen verbonden met "en".|Ze lacht, maar ze huilt.|Ze lacht. Ze huilt.',
 'Wat is de bijzin in: "Hij zei dat hij later kwam."?|dat hij later kwam|Hij zei§Dit is de hoofdzin.|hij later',
 'Welke zin is goed?|Ik weet niet of hij komt.|Ik weet niet of komt hij.§In een bijzin staat de persoonsvorm achteraan.|Ik weet niet of hij komt niet.',
]);
VG({id:'Z8.verslag',niv:8,dom:'Z',sub:'schrijven',naam:'Een verslag of werkstuk opbouwen',
  uitleg:'Een verslag of werkstuk heeft een vaste opbouw: titelpagina, inhoudsopgave, inleiding (onderwerp, deelvragen, aanpak), kern (hoofdstukken per deelvraag), conclusie (antwoord op de hoofdvraag), eventueel discussie, en een bronnenlijst. Een samenvatting staat vaak vooraan of achteraan.'},[
 'Zet de delen van een werkstuk in de goede volgorde.|Titelpagina # Inhoudsopgave # Inleiding # Hoofdstukken (kern) # Conclusie # Bronnenlijst',
 'Zet de onderdelen van een inleiding in de goede volgorde.|Het onderwerp introduceren # Waarom het onderwerp belangrijk is # De hoofdvraag # De deelvragen # Hoe het verslag is opgebouwd|ook=1,0,2,3,4',
 'Zet de stappen van een onderzoek doen in volgorde.|Een onderwerp kiezen # Een hoofdvraag en deelvragen formuleren # Bronnen zoeken en beoordelen # Informatie verwerken in hoofdstukken # Een conclusie schrijven',
 'Zet de onderdelen van een practicumverslag in volgorde.|Doel en hypothese # Materialen # Werkwijze # Resultaten # Conclusie en discussie',
 'Zet de onderdelen van een boekverslag in volgorde.|Gegevens van het boek (titel, schrijver, jaar) # Korte samenvatting # Personages, tijd en ruimte # Thema # Eigen mening met argumenten',
]);
P({id:'Z9.woordsoorten',niv:9,dom:'Z',sub:'woordsoorten',naam:'Lastige woordsoorten: bijwoord, voornaamwoorden',tag:'woordsoort',
  uitleg:'Bijwoord: zegt iets over een werkwoord, bijvoeglijk naamwoord of de hele zin (hard, heel, gisteren, niet). Aanwijzend voornaamwoord: deze, die, dit, dat. Wederkerend: zich, me, je (hij wast zich). Wederkerig: elkaar. Vragend: wie, wat, welk. Onbepaald: iemand, niets, alle, sommige.'},[
 'Welke woordsoort is <b>hard</b> in: "Hij rent hard."?|bijwoord|bijvoeglijk naamwoord§Het zegt iets over "rent" (werkwoord), niet over een zelfstandig naamwoord.|werkwoord',
 'Welke woordsoort is <b>hard</b> in: "een harde klap"?|bijvoeglijk naamwoord|bijwoord§Het zegt iets over "klap" (zelfstandig naamwoord).|zelfstandig naamwoord',
 'Welke woordsoort is <b>zich</b> in: "Hij vergist zich."?|wederkerend voornaamwoord|wederkerig voornaamwoord§Wederkerig is "elkaar".|persoonlijk voornaamwoord',
 'Welke woordsoort is <b>elkaar</b>?|wederkerig voornaamwoord|wederkerend voornaamwoord§Wederkerend is "zich".|bezittelijk voornaamwoord',
 'Welke woordsoort is <b>deze</b> in: "Deze fiets is van mij."?|aanwijzend voornaamwoord|betrekkelijk voornaamwoord§Een betrekkelijk voornaamwoord leidt een bijzin in.|lidwoord',
 'Welke woordsoort is <b>die</b> in: "De man die daar loopt, is mijn oom."?|betrekkelijk voornaamwoord|aanwijzend voornaamwoord§Hier begint "die" een bijzin die iets zegt over "de man".|lidwoord',
 'Welke woordsoort is <b>niemand</b>?|onbepaald voornaamwoord|persoonlijk voornaamwoord|bijwoord',
 'Welke woordsoort is <b>heel</b> in: "Het is heel koud."?|bijwoord|bijvoeglijk naamwoord§Het zegt iets over "koud" (bijvoeglijk naamwoord): dan is het een bijwoord.|telwoord',
]);
P({id:'Z10.samenhang',niv:10,dom:'Z',sub:'schrijven',naam:'Samenhang: kernzinnen en alineaverbanden',tag:'verband',
  uitleg:'Een samenhangende tekst heeft per alinea één kernzin, en de alinea\'s zijn met signaalwoorden en verwijzingen aan elkaar gekoppeld. Typische alineaverbanden: opsomming (daarnaast, ten tweede), tegenstelling (daartegenover, echter), oorzaak-gevolg (hierdoor, als gevolg daarvan), toelichting (zo, bijvoorbeeld), conclusie (kortom, al met al).'},[
 'Alinea 2 noemt een voordeel van thuiswerken. Alinea 3 begint met een nadeel. Welke openingszin past bij alinea 3?|Daar staat tegenover dat je collega\'s minder ziet.|Daarnaast bespaar je reistijd.§Dat is een opsomming, maar alinea 3 geeft een tegenstelling.|Kortom, thuiswerken is fijn.|Zo werk je in je pyjama.',
 'Welke zin is de beste kernzin voor een alinea over de gevolgen van te weinig slaap?|Te weinig slaap heeft grote gevolgen voor je concentratie en gezondheid.|Ik slaap meestal acht uur.§Dat is een persoonlijk detail, geen kernzin.|Slaap is belangrijk, net als eten.|Veel jongeren hebben een telefoon.',
 'Welk signaalwoord past aan het begin van de slotalinea van een betoog?|Al met al|Bovendien§"Bovendien" voegt nog iets toe; een slotalinea concludeert.|Bijvoorbeeld|Ten eerste',
 'Wat is het verband tussen: "Het aantal fietsers is sterk gestegen." en "Hierdoor zijn de fietspaden overvol."?|oorzaak en gevolg|tegenstelling|opsomming|voorbeeld',
 'Wat is er mis met de samenhang? "Elektrische auto\'s rijden schoon. Bovendien is de aanschafprijs hoog."|"bovendien" geeft een opsomming, maar het tweede is een tegenargument|niets§De tweede zin is een nadeel; dan past "echter" of "daar staat tegenover".|de zinnen zijn te kort',
 'Welke zin sluit het best aan op: "Steeds meer scholen verbieden mobieltjes in de klas."?|Deze maatregel moet de concentratie van leerlingen verbeteren.|Mobieltjes bestaan sinds de jaren negentig.§Dat zegt niets over het verbod.|Veel leerlingen hebben een tablet.|Ik vind dat een slecht idee, want ik heb er een.',
 'Waarvoor dient een verwijswoord als "deze ontwikkeling" aan het begin van een alinea?|het koppelt de nieuwe alinea aan iets uit de vorige alinea|het kondigt een opsomming aan|het geeft een mening§Een verwijswoord geeft samenhang, geen mening.',
 'Welke volgorde van alinea\'s is het logischst voor een uiteenzetting over plastic soep?|wat is het, hoe ontstaat het, wat zijn de gevolgen, wat kun je eraan doen|gevolgen, oplossingen, wat het is, oorzaken|oplossingen, wat het is, gevolgen, oorzaken|wat je eraan kunt doen, wat het is, hoe ontstaat het, gevolgen',
]);
P({id:'Z11.bronnen',niv:11,dom:'Z',sub:'schrijven',naam:'Citeren, parafraseren en bronnen vermelden',
  uitleg:'Citeren: letterlijk overnemen, tussen aanhalingstekens, met bron. Parafraseren: in eigen woorden weergeven, ook met bron. Zonder bronvermelding is het plagiaat. Een bronvermelding (bijv. APA) noemt auteur, jaar, titel en uitgever of url. Beoordeel een bron op: wie is de auteur, hoe actueel, welk doel, wordt er naar onderzoek verwezen?'},[
 'Je neemt een zin letterlijk over uit een artikel. Wat moet je doen?|aanhalingstekens gebruiken en de bron vermelden|alleen de bron vermelden§Bij een letterlijke zin horen ook aanhalingstekens.|niets, als de zin kort is§Ook een korte letterlijke zin is een citaat.',
 'Wat is <b>parafraseren</b>?|een tekst in eigen woorden weergeven, met bronvermelding|een tekst letterlijk overnemen§Dat is citeren.|een tekst zonder bron gebruiken§Dat is plagiaat.',
 'Welke bron is het meest betrouwbaar voor informatie over vaccinaties?|de website van het RIVM|een filmpje van een influencer|een anoniem forum|een reclamefolder van een supplementenmerk',
 'Welke bronvermelding is volledig?|Jansen, P. (2023). Klimaat in Nederland. Amsterdam: Atlas.|Jansen, Klimaat in Nederland.§Jaartal en uitgever ontbreken.|Klimaat in Nederland (internet).|Google, 2023.',
 'Je gebruikt een idee uit een boek, maar in eigen woorden. Moet je de bron vermelden?|ja, ook een idee in eigen woorden is van een ander|nee, alleen bij citaten§Ook bij parafraseren vermeld je de bron.|alleen als het meer dan een bladzijde is',
 'Wat is een <b>primaire bron</b>?|een oorspronkelijke bron, zoals het onderzoek zelf of een ooggetuigenverslag|een samenvatting van een onderzoek in de krant§Dat is een secundaire bron.|de eerste bron die Google geeft',
 'Waarom is Wikipedia geen goede eindbron voor een profielwerkstuk?|iedereen kan het aanpassen; je moet de bronnen eronder zelf controleren|het is altijd fout§Het is vaak juist goed, maar je moet doorverwijzen naar de oorspronkelijke bron.|het is te lang',
 'Een website over suiker wordt betaald door een frisdrankmerk. Wat zegt dat over de bron?|de informatie kan gekleurd zijn door belangen|de informatie is zeker juist|de informatie is zeker fout§Niet zeker fout, wel kritisch lezen.',
]);
P({id:'Z12.publiek',niv:12,dom:'Z',sub:'formuleren',naam:'Register en publiek: dezelfde inhoud, ander publiek',tag:'stijl',
  uitleg:'Een sterke schrijver past toon, woordkeus en zinslengte aan het publiek en het medium aan. Wetenschappelijk: precies, onpersoonlijk, met voorbehoud. Krant: helder, concreet, actief. Jongeren: korter, directer. Beleidstekst: neutraal en zakelijk. Vermijd onnodig jargon en vage taal ("in principe", "op zich").'},[
 'Welke zin past het best in een wetenschappelijk verslag?|De resultaten wijzen erop dat de interventie een klein positief effect heeft.|De interventie werkt super goed!§Te informeel en te stellig.|Wij denken dat het misschien wel een beetje helpt.|Iedereen weet dat dit werkt.',
 'Welke zin past het best in een krantenbericht voor een breed publiek?|De gemeente sluit de brug drie weken voor onderhoud.|Gedurende een periode van drie weken zal de brug ten behoeve van onderhoudswerkzaamheden niet toegankelijk zijn.§Te ambtelijk voor een breed publiek.|De brug is dicht, lol.|Er is een brug en die gaat een tijdje dicht ofzo.',
 'Welk woord vermijd je in een precieze, zakelijke tekst?|in principe|derhalve§Formeel, maar niet vaag.|bovendien|omdat',
 'Je schrijft voor leerlingen van groep 6 over de zwaartekracht. Welke zin is het best?|De aarde trekt alles naar zich toe. Daarom valt een bal naar beneden.|Zwaartekracht is de gravitationele interactie tussen massa\'s.§Te abstract voor groep 6.|Massa\'s trekken elkaar aan volgens de wet van Newton.|De aarde heeft een massa van 6 × 10²⁴ kg.',
 'Welke formulering is het meest neutraal?|De regering heeft de belasting verhoogd.|De regering heeft ons alweer extra geld afgepakt.§Gekleurd en negatief.|De regering heeft wijselijk de belasting verhoogd.§Gekleurd positief.|Gelukkig gaat de belasting omhoog.',
 'Welke zin is beter in een beleidsnotitie?|Het college stelt voor de subsidie met 10% te verlagen.|Er wordt door het college voorgesteld dat er een verlaging van de subsidie zal plaatsvinden van 10%.§Lijdende vorm en naamwoordstijl maken de zin onnodig zwaar.|De subsidie moet echt omlaag, vinden wij.|Misschien kan de subsidie wat lager?',
 'Wat is het effect van veel vaktermen in een tekst voor een algemeen publiek?|lezers haken af omdat ze de tekst niet begrijpen|de tekst wordt overtuigender voor iedereen§Alleen voor vakgenoten; anderen haken af.|de tekst wordt korter',
 'Je herschrijft een wetenschappelijk artikel voor een jongerenblad. Wat verander je?|kortere zinnen, voorbeelden uit hun leven, minder vaktermen|meer voetnoten|langere zinnen met meer nuances§Dat maakt het juist moeilijker.|de conclusie weglaten',
]);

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
 {titel:'Boekbespreking op de radio',soort:'recensie',tekst:'De nieuwe roman van deze schrijfster begint veelbelovend: een moeder die na twintig jaar terugkeert naar het dorp waar haar dochter verdween. De eerste honderd bladzijden zijn beklemmend, met korte zinnen die als ademstoten lezen. Daarna verliest het boek helaas vaart. Er komen te veel zijlijnen bij en de ontknoping is voorspelbaar. Toch blijft het boek je bij, vooral door de rauwe, eerlijke stem van de moeder. Drie sterren uit vijf.',vragen:[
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

// ===== Aanvulling: gaten in de leerlijn grammatica en spelling, en extra leesteksten =====
// Na een dekkingscontrole per niveau en subdomein (tools/dekking.js): zinsbouw, woordsoorten en zinsdelen hadden op
// een aantal niveaus geen leerdoel, spellingregels ontbraken op niveau 5 en 10, en lezen had op niveau 2–5 te weinig
// vragen over hoofdzaak, verbanden en kritisch lezen.

// ---------------- Zinsbouw ----------------
P(Z_('Z3.zinsbouw',3,'zinsbouw','Twee zinnen aan elkaar: en, maar, want, omdat','Met en, maar en want plak je twee zinnen aan elkaar zonder dat de volgorde verandert. Na omdat schuift het werkwoord naar achteren: "Ik blijf thuis, omdat ik ziek <b>ben</b>."',{tag:'zinsbouw'}),[
 'Welke zin is goed?|Ik blijf thuis, omdat ik ziek ben.|Ik blijf thuis, omdat ik ben ziek.§Na omdat komt het werkwoord achteraan.|Ik blijf thuis, omdat ben ik ziek.|Ik blijf thuis, omdat ziek ik ben.',
 'Welke zin is goed?|We gaan naar buiten, want de zon schijnt.|We gaan naar buiten, want de zon schijnen.|We gaan naar buiten, want schijnt de zon.§Na want blijft de volgorde gewoon.|We gaan naar buiten, want de zon schijnt het.',
 'Welke zin is goed?|Ik wil buiten spelen, maar het regent.|Ik wil buiten spelen, maar regent het.§Na maar blijft de volgorde gewoon.|Ik wil buiten spelen, maar het regenen.|Ik wil buiten spelen, maar het regent niet regent.',
 'Welk woord past? <i>Sam is moe, ___ hij heeft slecht geslapen.</i>|want|maar§Er is geen tegenstelling.|en|of',
 'Welk woord past? <i>Ik wil buiten spelen, ___ het regent.</i>|maar|want§Regen is geen reden om buiten te willen spelen.|omdat|dus',
 'Welke zin is goed?|Ze lacht, omdat de clown valt.|Ze lacht, omdat valt de clown.|Ze lacht, omdat de clown vallen.|Ze lacht, omdat de clown valt hij.',
 'Welk woord past? <i>Ik ga naar bed, ___ het is al laat.</i>|want|maar|of|en toch',
 'Welke zin is goed?|Tom komt niet, omdat hij op vakantie is.|Tom komt niet, omdat hij is op vakantie.§Na omdat: werkwoord achteraan.|Tom komt niet, omdat is hij op vakantie.|Tom komt niet, omdat op vakantie hij is.'
]);
P(Z_('Z5.zinsbouw',5,'zinsbouw','De persoonsvorm op de tweede plaats','In een gewone zin staat de persoonsvorm op de tweede plaats. Begin je met iets anders dan het onderwerp (bijvoorbeeld een tijd of plaats), dan komt het onderwerp ná de persoonsvorm: "Morgen <b>gaan</b> wij zwemmen." Dat heet inversie.',{tag:'zinsbouw'}),[
 'Welke zin is goed?|Morgen gaan wij naar het museum.|Morgen wij gaan naar het museum.§Begin je met morgen, dan komt de persoonsvorm direct daarna.|Wij morgen gaan naar het museum.|Morgen naar het museum wij gaan.',
 'Welke zin is goed?|In de zomer zwemmen we vaak in het meer.|In de zomer we zwemmen vaak in het meer.|In de zomer vaak we zwemmen in het meer.|We in de zomer zwemmen vaak in het meer.',
 'Welke zin is goed?|Gisteren heb ik een boek gelezen.|Gisteren ik heb een boek gelezen.|Gisteren heb gelezen ik een boek.|Ik gisteren heb een boek gelezen.',
 'Welke zin is goed?|Na school speel ik met Ali.|Na school ik speel met Ali.|Na school met Ali ik speel.|Na school speel met Ali ik.',
 'Hoe heet het als het onderwerp ná de persoonsvorm komt?|inversie|bijzin§Een bijzin begint met een voegwoord.|meervoud|vraagzin',
 'Welke zin is goed?|Dat boek heb ik al gelezen.|Dat boek ik heb al gelezen.|Dat boek al ik heb gelezen.|Dat boek heb al gelezen ik.',
 'Welke zin is goed?|Waarschijnlijk komt het pakket morgen.|Waarschijnlijk het pakket komt morgen.|Waarschijnlijk het pakket morgen komt.|Het pakket waarschijnlijk komt morgen.',
 'Welke zin is goed?|Op het plein staat een grote boom.|Op het plein een grote boom staat.|Op het plein een grote boom staan.|Op het plein staan een grote boom.§Het onderwerp is één boom: staat.'
]);
P(Z_('Z8.zinsbouw',8,'zinsbouw','Nevenschikken en onderschikken','Nevenschikkende voegwoorden (en, maar, of, want, dus) verbinden twee gelijkwaardige zinnen: de volgorde verandert niet. Onderschikkende voegwoorden (omdat, doordat, hoewel, als, terwijl, zodat, nadat) beginnen een bijzin: de persoonsvorm gaat naar achteren.',{tag:'zinsbouw'}),[
 'Welk voegwoord is onderschikkend?|hoewel|maar§Na maar volgt een hoofdzin.|want|dus',
 'Welk voegwoord is nevenschikkend?|want|omdat§Na omdat volgt een bijzin.|doordat|zodat',
 'Welke zin is goed?|Hij haalde een voldoende, hoewel hij weinig had geleerd.|Hij haalde een voldoende, hoewel hij had weinig geleerd.|Hij haalde een voldoende, hoewel had hij weinig geleerd.|Hij haalde een voldoende, hoewel weinig hij had geleerd.',
 'Welk verschil is er tussen "omdat" en "doordat"?|Omdat geeft een reden (bewuste keuze), doordat een oorzaak (vanzelf).|Er is geen verschil.|Doordat gebruik je alleen in spreektaal.|Omdat gebruik je alleen aan het begin van de zin.',
 'Welk woord past? <i>De trein had vertraging ___ er een storing was.</i>|doordat|omdat§Een storing is geen bewuste reden maar een oorzaak.|want het|maar',
 'Welk woord past? <i>Ik zet een wekker, ___ ik op tijd wakker word.</i>|zodat|doordat|hoewel|terwijl',
 'Welke zin heeft een nevenschikkend verband?|Het was koud, dus we bleven binnen.|Omdat het koud was, bleven we binnen.|Toen het koud werd, bleven we binnen.|Hoewel het koud was, gingen we naar buiten.',
 'Welke zin is goed?|Nadat we hadden gegeten, gingen we wandelen.|Nadat we hadden gegeten, we gingen wandelen.§Na de bijzin komt eerst de persoonsvorm van de hoofdzin.|Nadat hadden we gegeten, gingen we wandelen.|Nadat we gegeten hadden, wij gingen wandelen.'
]);
P(Z_('Z9.zinsbouw',9,'zinsbouw','Lange zinnen helder maken','Een zin is lastig te lezen als er te veel in staat, als het onderwerp en de persoonsvorm ver uit elkaar staan of als er veel bijzinnen in elkaar zitten. Knip zo’n zin op in twee of drie zinnen en zet wat bij elkaar hoort bij elkaar.',{tag:'stijl'}),[
 'Welke versie is het helderst?|De gemeente bouwt een nieuwe sporthal. Die moet in 2027 klaar zijn.|De gemeente, die al jaren, na veel overleg met de verenigingen die er gebruik van gaan maken, plannen had, bouwt een sporthal die in 2027 klaar moet zijn.§Te veel bijzinnen in elkaar.|De sporthal, die nieuw is, wordt gebouwd door de gemeente, en in 2027 moet die klaar zijn, de sporthal.|In 2027 moet klaar zijn de nieuwe sporthal die de gemeente bouwt.',
 'Wat maakt deze zin lastig? <i>De leerlingen die vorige week tijdens de excursie naar het museum in Amsterdam hun jas in de bus hadden laten liggen, kunnen die ophalen.</i>|Onderwerp en persoonsvorm staan te ver uit elkaar.|Er staat geen persoonsvorm in.|Er is geen onderwerp.|De zin is te kort.',
 'Welke zin heeft een tangconstructie (een lang stuk tussen lidwoord en zelfstandig naamwoord)?|De door de minister gisteren in de Kamer gepresenteerde plannen zijn omstreden.|De plannen van de minister zijn omstreden.|De minister presenteerde gisteren plannen.|De plannen die de minister presenteerde, zijn omstreden.',
 'Hoe herschrijf je: <i>De door veel leerlingen als zwaar ervaren toetsweek wordt ingekort.</i>|Veel leerlingen ervaren de toetsweek als zwaar. Daarom wordt hij ingekort.|De toetsweek wordt door veel leerlingen ingekort.§Nu klopt de betekenis niet meer.|Ingekort wordt de toetsweek die door veel leerlingen als zwaar ervaren wordt door de school.|De toetsweek, zwaar, wordt ingekort door leerlingen.',
 'Waarom is één gedachte per zin vaak beter?|De lezer kan de informatie stap voor stap verwerken.|Korte zinnen zijn altijd mooier.|Lange zinnen zijn grammaticaal fout.|Dan heb je minder woorden nodig.',
 'Welke zin is het helderst?|Omdat het hard regende, ging de wedstrijd niet door.|De wedstrijd ging, omdat het, wat al de hele ochtend zo was, hard regende, niet door.|Niet door ging de wedstrijd omdat het regende hard.|De wedstrijd, het regende hard, ging niet door want.',
 'Wat is de beste eerste stap bij het verbeteren van een te lange zin?|Zoek de kern: wie doet wat?|Haal alle komma’s weg.|Vervang alle woorden door synoniemen.|Zet de zin tussen haakjes.',
 'Welke zin is níet te lang of te ingewikkeld?|De school wil minder papier gebruiken. Daarom krijgen alle leerlingen een laptop.|De school, die minder papier wil gebruiken omdat dat beter is voor het milieu, wat veel ouders ook vinden, geeft alle leerlingen, ook die van de brugklas, een laptop.|Alle leerlingen krijgen een, omdat de school minder papier, laptop.|Minder papier wil de school gebruiken, die daarom alle leerlingen een laptop geeft, wat ook goed is.'
]);
P(Z_('Z12.zinsbouw',12,'zinsbouw','Dubbelzinnigheid en nadruk in zinsbouw','Een zin kan dubbelzinnig zijn door de plaats van een bepaling ("Hij zag de man met de verrekijker") of door een onduidelijke verwijzing. Met woordvolgorde leg je nadruk: wat vooraan of juist helemaal achteraan staat, valt op. Een lijdende vorm kan de handelende persoon verbergen.',{tag:'stijl'}),[
 'Waarom is deze zin dubbelzinnig? <i>De politie heeft de demonstranten met wapenstokken verwijderd.</i>|Het is onduidelijk wie de wapenstokken had.|Er staat geen persoonsvorm in.|Het is een lijdende zin.|De tijd klopt niet.',
 'Hoe maak je de zin ondubbelzinnig: <i>Ik heb de leraar met de gebroken arm geholpen.</i> (jij had een gebroken arm)?|Met mijn gebroken arm heb ik de leraar geholpen.|Ik heb met de gebroken arm de leraar geholpen.§Nog steeds onduidelijk van wie de arm is.|Ik heb de leraar geholpen, die een gebroken arm had.§Nu heeft de leraar de gebroken arm.|De leraar met de gebroken arm is door mij geholpen.',
 'Welke zin legt de meeste nadruk op "nooit"?|Nooit eerder was de opkomst zo laag.|De opkomst was nooit eerder zo laag.|De opkomst was zo laag als nooit eerder.|Zo laag was de opkomst nog nooit eerder.',
 'Wat is het effect van deze lijdende zin: <i>Er zijn fouten gemaakt.</i>|De verantwoordelijke blijft buiten beeld.|De zin wordt duidelijker.|De fouten worden groter gemaakt.|Er is geen effect.',
 'Welke zin is dubbelzinnig?|Ik sprak de buurman aan met een hoed op.|Ik sprak de buurman aan, die een hoed op had.|Met een hoed op sprak ik de buurman aan.|Ik zette een hoed op en sprak de buurman aan.',
 'Wat is een ‘contaminatie’ in zinsbouw?|Twee constructies lopen door elkaar, zoals "Dat hangt ervan af wat je bedoelt" + "Dat hangt af van wat je bedoelt".|Een herhaling van hetzelfde woord.|Een zin zonder werkwoord.|Een zin met inversie.',
 'Welke zin heeft een foute samentrekking?|Hij heeft een boek en zijn vriendin een cd gekregen.|Hij en zijn vriendin hebben een cadeau gekregen.|Hij kreeg een boek en zij een cd.|Zij heeft gelezen en geschreven.',
 'Welke formulering is het meest neutraal?|Bij de botsing raakten twee fietsers gewond.|Twee fietsers werden door een roekeloze automobilist geschept.§Roekeloos en geschept kleuren de zin.|Een automobilist ramde twee fietsers.|Twee fietsers lieten zich aanrijden.'
]);

// ---------------- Woordsoorten ----------------
P(Z_('Z7.woordsoorten',7,'woordsoorten','Zelfstandig werkwoord, hulpwerkwoord en koppelwerkwoord','Een zelfstandig werkwoord is het belangrijkste werkwoord (lopen, eten). Een hulpwerkwoord helpt een ander werkwoord (hebben, zijn, worden, zullen, kunnen, moeten, willen, mogen). Een koppelwerkwoord koppelt het onderwerp aan een eigenschap: zijn, worden, blijven, lijken, blijken, schijnen, heten, dunken.',{tag:'woordsoort',verwar:['Z8.ng']}),[
 'Wat voor werkwoord is <b>heeft</b>? <i>Zij heeft een taart gebakken.</i>|hulpwerkwoord|zelfstandig werkwoord§Het belangrijkste werkwoord is gebakken.|koppelwerkwoord|voltooid deelwoord',
 'Wat voor werkwoord is <b>lijkt</b>? <i>De opdracht lijkt makkelijk.</i>|koppelwerkwoord|hulpwerkwoord|zelfstandig werkwoord|bijvoeglijk naamwoord',
 'Wat voor werkwoord is <b>is</b>? <i>Mijn zus is verpleegkundige.</i>|koppelwerkwoord|hulpwerkwoord§Er staat geen ander werkwoord.|zelfstandig werkwoord|lidwoord',
 'Wat voor werkwoord is <b>is</b>? <i>Mijn zus is naar Spanje gevlogen.</i>|hulpwerkwoord|koppelwerkwoord§Hier helpt "is" het werkwoord gevlogen.|zelfstandig werkwoord|voorzetsel',
 'Wat voor werkwoord is <b>kan</b>? <i>Ik kan goed tekenen.</i>|hulpwerkwoord (van modaliteit)|koppelwerkwoord|zelfstandig werkwoord|bijwoord',
 'Wat voor werkwoord is <b>wordt</b>? <i>Het wordt donker.</i>|koppelwerkwoord|hulpwerkwoord§"Donker" is een eigenschap, geen werkwoord.|zelfstandig werkwoord|voegwoord',
 'Wat voor werkwoord is <b>wordt</b>? <i>Het huis wordt verbouwd.</i>|hulpwerkwoord (van de lijdende vorm)|koppelwerkwoord|zelfstandig werkwoord|bijvoeglijk naamwoord',
 'Welk werkwoord is een zelfstandig werkwoord in: <i>We hebben de hele middag gevoetbald.</i>?|gevoetbald|hebben§Dit is een hulpwerkwoord.|hele|middag'
]);
P(Z_('Z8.woordsoorten',8,'woordsoorten','Soorten voornaamwoorden','Persoonlijk (ik, hem), bezittelijk (mijn, hun), aanwijzend (deze, die, dit, dat, zo’n), vragend (wie, wat, welk), betrekkelijk (die, dat, wat aan het begin van een bijzin), wederkerend (zich, mezelf), wederkerig (elkaar) en onbepaald (iemand, niets, alle, sommige).',{tag:'woordsoort',verwar:['Z9.betrekkelijk']}),[
 'Welk soort voornaamwoord is <b>deze</b>? <i>Deze fiets is van mij.</i>|aanwijzend|bezittelijk§"Van mij" geeft het bezit aan, niet "deze".|vragend|persoonlijk',
 'Welk soort voornaamwoord is <b>zich</b>? <i>Hij vergist zich.</i>|wederkerend|wederkerig§Wederkerig is "elkaar".|persoonlijk|onbepaald',
 'Welk soort voornaamwoord is <b>elkaar</b>? <i>Ze helpen elkaar.</i>|wederkerig|wederkerend|aanwijzend|bezittelijk',
 'Welk soort voornaamwoord is <b>welke</b>? <i>Welke trui kies je?</i>|vragend|betrekkelijk|aanwijzend|onbepaald',
 'Welk soort voornaamwoord is <b>iemand</b>? <i>Er staat iemand voor de deur.</i>|onbepaald|persoonlijk|aanwijzend|vragend',
 'Welk soort voornaamwoord is <b>die</b>? <i>De jongen die daar loopt, is mijn neef.</i>|betrekkelijk|aanwijzend§Hier begint "die" een bijzin.|persoonlijk|vragend',
 'Welk soort voornaamwoord is <b>die</b>? <i>Die schoenen wil ik hebben.</i>|aanwijzend|betrekkelijk§Hier begint geen bijzin; "die" wijst iets aan.|bezittelijk|onbepaald',
 'Welk soort voornaamwoord is <b>hun</b>? <i>Hun huis staat aan het water.</i>|bezittelijk|persoonlijk§Hier gaat het om van wie het huis is.|aanwijzend|wederkerend'
]);
P(Z_('Z10.woordsoorten',10,'woordsoorten','Woorden met meer functies: er, het, dat, als','Sommige woorden hebben meerdere functies. "Er" kan plaats aangeven (ik woon er), een voornaamwoordelijk bijwoord vormen (ik denk erover), onbepaald onderwerp inleiden (er loopt een kat) of aantal aangeven (ik heb er drie). "Dat" kan een aanwijzend voornaamwoord (dat boek), een betrekkelijk voornaamwoord (het boek dat ik las) of een voegwoord (ik weet dat je komt) zijn. "Als" is vergelijkend of voorwaardelijk.',{tag:'woordsoort'}),[
 'Welke functie heeft <b>er</b>? <i>Er staat een man voor de deur.</i>|voorlopig onderwerp (plaatsonderwerp)|plaats (daar)|hoeveelheid|deel van een voornaamwoordelijk bijwoord',
 'Welke functie heeft <b>er</b>? <i>Ik heb er nog drie.</i>|hoeveelheid|plaats|voorlopig onderwerp|voegwoord',
 'Welke functie heeft <b>er</b>? <i>Ik heb er lang over nagedacht.</i>|deel van een voornaamwoordelijk bijwoord (erover)|plaats|hoeveelheid|voorlopig onderwerp',
 'Welke woordsoort is <b>dat</b>? <i>Ik weet dat je gelijk hebt.</i>|onderschikkend voegwoord|aanwijzend voornaamwoord|betrekkelijk voornaamwoord§Er gaat geen zelfstandig naamwoord aan vooraf.|lidwoord',
 'Welke woordsoort is <b>dat</b>? <i>Het boek dat ik las, was spannend.</i>|betrekkelijk voornaamwoord|voegwoord|aanwijzend voornaamwoord|bijwoord',
 'Welke betekenis heeft <b>als</b>? <i>Als het regent, blijven we thuis.</i>|voorwaarde|vergelijking|tijd in het verleden|tegenstelling',
 'Welke betekenis heeft <b>als</b>? <i>Hij werkt als kok.</i>|in de hoedanigheid van (rol)|voorwaarde|vergelijking na een vergrotende trap|reden',
 'Welke woordsoort is <b>het</b>? <i>Het regent al de hele dag.</i>|persoonlijk voornaamwoord (formeel onderwerp)|lidwoord§Er volgt geen zelfstandig naamwoord.|aanwijzend voornaamwoord|bijwoord'
]);

// ---------------- Zinsdelen ----------------
P(Z_('Z10.zinsdelen',10,'zinsdelen','Bijvoeglijke bepaling of bijwoordelijke bepaling?','Een bijvoeglijke bepaling hoort bij een zelfstandig naamwoord en is een deel van een zinsdeel (het huis <b>aan de gracht</b>). Een bijwoordelijke bepaling is een zelfstandig zinsdeel en zegt iets over de hele zin (waar, wanneer, hoe, waarom). Proef: kun je het los verplaatsen? Dan is het een zelfstandig zinsdeel.',{tag:'zinsdeel',verwar:['Z7.bb']}),[
 'Wat is <b>aan de gracht</b>? <i>Het huis aan de gracht is verkocht.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling§Je kunt het niet los verplaatsen: "Aan de gracht is het huis verkocht" betekent iets anders.|lijdend voorwerp|voorzetselvoorwerp',
 'Wat is <b>aan de gracht</b>? <i>Wij wonen aan de gracht.</i>|bijwoordelijke bepaling|bijvoeglijke bepaling§Hier zegt het waar wij wonen.|meewerkend voorwerp|naamwoordelijk deel',
 'Wat is <b>met rode haren</b>? <i>Het meisje met rode haren won de prijs.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling|onderwerp|lijdend voorwerp',
 'Wat is <b>met de fiets</b>? <i>Ik ga morgen met de fiets.</i>|bijwoordelijke bepaling|bijvoeglijke bepaling|voorzetselvoorwerp|meewerkend voorwerp',
 'Hoeveel zinsdelen heeft deze zin? <i>De man in het blauwe pak opende gisteren de vergadering.</i>|vier|vijf§"In het blauwe pak" hoort bij "de man" en is geen eigen zinsdeel.|zes|drie',
 'Wat is <b>van gisteren</b>? <i>De krant van gisteren ligt op tafel.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling van tijd|onderwerp|naamwoordelijk gezegde',
 'Wat is <b>snelle</b>? <i>Een snelle auto reed voorbij.</i>|bijvoeglijke bepaling|bijwoordelijke bepaling|persoonsvorm|bijvoeglijk naamwoord als zinsdeel',
 'Wat is <b>snel</b>? <i>De auto reed snel voorbij.</i>|bijwoordelijke bepaling|bijvoeglijke bepaling§Snel zegt hier hoe de auto reed.|naamwoordelijk deel|lijdend voorwerp'
]);
P(Z_('Z11.zinsdelen',11,'zinsdelen','Bijzinnen als zinsdeel','Een bijzin kan een heel zinsdeel zijn: onderwerp (<i>Wie dit leest, is gek.</i>), lijdend voorwerp (<i>Ik weet dat je komt.</i>), bijwoordelijke bepaling (<i>Toen ik thuiskwam, regende het.</i>) of bijvoeglijke bepaling (<i>De man die daar loopt …</i>). Vraag je af welke rol de bijzin in de hoofdzin speelt.',{tag:'zinsdeel',verwar:['Z9.zinsdelen']}),[
 'Welk zinsdeel is de bijzin? <i>Wie te laat komt, mist de uitleg.</i>|onderwerp|lijdend voorwerp|bijwoordelijke bepaling|bijvoeglijke bepaling',
 'Welk zinsdeel is de bijzin? <i>Ik hoop dat het morgen droog is.</i>|lijdend voorwerp|onderwerp|bijwoordelijke bepaling|meewerkend voorwerp',
 'Welk zinsdeel is de bijzin? <i>Nadat de bel was gegaan, liep iedereen naar buiten.</i>|bijwoordelijke bepaling|onderwerp|lijdend voorwerp|bijvoeglijke bepaling',
 'Welke functie heeft de bijzin? <i>De film die we gisteren zagen, was spannend.</i>|bijvoeglijke bepaling bij "de film"|onderwerp|lijdend voorwerp|bijwoordelijke bepaling',
 'Welk zinsdeel is de bijzin? <i>Het is duidelijk dat we moeten bezuinigen.</i>|onderwerp (het is voorlopig onderwerp)|lijdend voorwerp§"Is" is een koppelwerkwoord; er is geen lijdend voorwerp.|bijwoordelijke bepaling|naamwoordelijk deel',
 'Welk zinsdeel is de bijzin? <i>Hij vroeg of ik mee wilde.</i>|lijdend voorwerp|onderwerp|meewerkend voorwerp|bijwoordelijke bepaling',
 'Welk zinsdeel is de bijzin? <i>Omdat de trein uitviel, kwam ik te laat.</i>|bijwoordelijke bepaling van reden|onderwerp|lijdend voorwerp|voorzetselvoorwerp',
 'Welk zinsdeel is de bijzin? <i>Ik reken erop dat je komt.</i>|voorzetselvoorwerp (met "erop" als aankondiging)|lijdend voorwerp§Rekenen op is een vaste combinatie.|bijwoordelijke bepaling|onderwerp'
]);
P(Z_('Z12.zinsdelen',12,'zinsdelen','Volledige redekundige ontleding','Ontleed in vaste volgorde: persoonsvorm, onderwerp, gezegde (werkwoordelijk of naamwoordelijk), lijdend voorwerp, meewerkend voorwerp, voorzetselvoorwerp, bijwoordelijke bepalingen. Let op bijstellingen (Rutte, <b>de premier</b>, …): die horen bij het zinsdeel waar ze naast staan.',{tag:'zinsdeel',verwar:['Z11.zinsdelen','Z9.zinsdelen']}),[
 'Wat is <b>de oud-minister</b>? <i>Haar vader, de oud-minister, gaf de studenten een gastcollege.</i>|bijstelling bij het onderwerp|meewerkend voorwerp|lijdend voorwerp|bijwoordelijke bepaling',
 'Wat is het meewerkend voorwerp? <i>Haar vader, de oud-minister, gaf de studenten een gastcollege.</i>|de studenten|een gastcollege§Dat is het lijdend voorwerp.|Haar vader|de oud-minister',
 'Wat is het naamwoordelijk deel van het gezegde? <i>Die beslissing bleek achteraf een vergissing.</i>|een vergissing|achteraf§Dat is een bijwoordelijke bepaling.|Die beslissing|bleek',
 'Wat is het onderwerp? <i>Aan de oplossing van dit probleem wordt al jaren gewerkt door onderzoekers.</i>|Er is geen onderwerp; het is een onpersoonlijke lijdende zin.|onderzoekers§Dat is de handelende persoon (bijwoordelijke bepaling).|de oplossing|dit probleem',
 'Wat is <b>door onderzoekers</b>? <i>Aan de oplossing van dit probleem wordt al jaren gewerkt door onderzoekers.</i>|bijwoordelijke bepaling (handelende persoon)|onderwerp|meewerkend voorwerp|voorzetselvoorwerp',
 'Wat is het voorzetselvoorwerp? <i>De commissie twijfelt nog aan de haalbaarheid van het plan.</i>|aan de haalbaarheid van het plan|nog|van het plan§Dat is een bijvoeglijke bepaling binnen het voorzetselvoorwerp.|De commissie',
 'Wat is het werkwoordelijk gezegde? <i>Het rapport had eerder openbaar moeten worden gemaakt.</i>|had moeten worden gemaakt|had§Dat is alleen de persoonsvorm.|openbaar moeten worden gemaakt|gemaakt',
 'Wat is het lijdend voorwerp? <i>Wat de minister precies bedoelde, begreep niemand.</i>|Wat de minister precies bedoelde|niemand§Dat is het onderwerp.|de minister|precies'
]);

// ---------------- Spellingregels ----------------
PO({id:'S5.regels',niv:5,dom:'S',sub:'regels',naam:'Meervoud: één of twee medeklinkers?',tag:'regel',
  uitleg:'Hoor je in het meervoud een korte klank (bom → bommen), dan verdubbel je de medeklinker, zodat de klank kort blijft. Hoor je een lange klank (boom → bomen), dan schrijf je in het meervoud maar één klinker, want de klank staat aan het eind van een klankgroep: bo-men.'},[
 'Eén bom, twee …|bommen|bomen§Bomen is het meervoud van boom (lange oo).|bomme|bommmen',
 'Eén boom, twee …|bomen|boomen§Aan het eind van een klankgroep schrijf je één o: bo-men.|bommen|boomer',
 'Eén pet, twee …|petten|peten§Met één t lees je een lange ee: pe-ten.|pets|pettten',
 'Eén peer, twee …|peren|peeren|perren§Met rr wordt de klank kort: per-ren.|peers',
 'Eén vis, twee …|vissen|visen|viss|vise',
 'Eén maan, twee …|manen|maanen|mannen§Mannen is het meervoud van man.|maans',
 'Eén kat, twee …|katten|katen|kats|kaaten',
 'Eén muur, twee …|muren|muuren|murren|muurs',
 'Eén bus, twee …|bussen|busen|busses|bussen’s',
 'Eén boot, twee …|boten|booten|botten§Botten is het meervoud van bot.|boots'
]);
PO({id:'S10.regels',niv:10,dom:'S',sub:'regels',naam:'Bastaardwoorden: -isch, -ief, -iek en c of k',tag:'regel',
  uitleg:'Bijvoeglijke naamwoorden op -isch krijgen een sch (logisch, praktisch); met een -e erachter wordt het -ische (logische). Woorden op -ief krijgen met -e een v (actief → actieve). De c die als k klinkt, blijft in veel bastaardwoorden (medicijn, concreet), maar vernederlandste woorden hebben een k (kritiek, praktijk).'},[
 'Welke spelling is goed: <i>een ___ redenering</i>?|logische|logiese|logisse|loogische',
 'Welke spelling is goed: <i>een ___ houding</i>?|actieve|actiefe|aktieve|active',
 'Welke spelling is goed: <i>Het plan is erg ___.</i>|praktisch|praktiesch|prakties|praktisc',
 'Welke spelling is goed: <i>Hij heeft veel ___ op het plan.</i>|kritiek|critiek|kritiec|krietiek',
 'Welke spelling is goed: <i>Wees iets ___ in je antwoord.</i>|concreter|konkreter|concreeter|concretter',
 'Welke spelling is goed: <i>een ___ ontwikkeling</i>|positieve|positiefe|posietieve|positive',
 'Welke spelling is goed: <i>De ___ rekenmachine</i>|elektrische|electrische|elektriese|elektrisse',
 'Welke spelling is goed: <i>een ___ beslissing</i>|definitieve|definitiefe|deffinitieve|definitive'
]);

// ---------------- Extra leesteksten ----------------
TEKST(2,{titel:'Het vogelhuisje',tekst:['Opa en Jesse maken een vogelhuisje. Eerst zagen ze de planken. Daarna timmeren ze alles vast. Jesse verft het huisje groen.','Ze zetten het huisje vast in de boom. Na een week komt er een mees. Hij brengt takjes en veertjes mee naar binnen.'],vragen:[
 ['hoofdzaak','Waar gaat dit verhaal vooral over?','Opa en Jesse maken een vogelhuisje en er komt een mees.','Jesse verft iets groen.§Dat is maar een klein stukje.','Opa zaagt planken.','Een mees eet zaadjes.'],
 ['verbanden','Wat doen ze ná het zagen?','Ze timmeren alles vast.','Ze verven het huisje.§Dat komt nog later.','Ze zetten het in de boom.','Ze kopen planken.'],
 ['verbanden','"Hij brengt takjes en veertjes mee naar binnen." Wie is hij?','de mees','opa§Kijk naar de zin ervoor.','Jesse','de boom'],
 ['letterlijk','Welke kleur krijgt het huisje?','groen','rood','blauw','geel'],
 ['afleiden','Waarom brengt de mees takjes mee?','Hij gaat een nest bouwen.','Hij wil spelen.','Hij heeft honger.','Hij is bang.']]});
TEKST(2,{titel:'Een dag op de boerderij',tekst:['De klas van juf Ans gaat naar de boerderij. Daar wonen koeien, varkens en kippen. De boer laat zien hoe hij de koeien melkt. Dat doet hij met een machine.','Daarna mogen de kinderen de kalfjes eten geven. De kalfjes zijn nog klein. Ze drinken melk uit een grote fles. Aan het eind krijgt iedereen een beker verse melk.'],vragen:[
 ['hoofdzaak','Wat is een goede titel voor het tweede stukje?','De kalfjes eten geven','De koeien melken§Dat staat in het eerste stukje.','De bus naar huis','Juf Ans'],
 ['hoofdzaak','Waar gaat de tekst over?','een uitje van de klas naar de boerderij','hoe je melk maakt§Dat is een klein stukje.','kippen','juf Ans'],
 ['verbanden','"Dat doet hij met een machine." Wat doet hij met een machine?','de koeien melken','de kippen voeren','de kalfjes eten geven','de klas ophalen'],
 ['verbanden','Wat gebeurt er aan het eind?','Iedereen krijgt een beker verse melk.','De kalfjes drinken uit een fles.','De boer melkt de koeien.','De kinderen gaan zwemmen.'],
 ['afleiden','Waarom drinken de kalfjes uit een fles?','Ze zijn nog te klein om zelf te eten.','Ze hebben dorst van het spelen.§Daar staat niets over in de tekst.','De boer heeft geen emmer.','Ze houden niet van gras.']]});
TEKST(2,{titel:'De verloren knuffel',tekst:['Noor heeft een knuffel. Het is een bruine beer. Hij heet Bram. Noor neemt Bram overal mee naartoe.','Op een dag gaan ze naar het park. Noor speelt op de schommel. Bram zit op het bankje. Als Noor naar huis gaat, is ze hem vergeten.','Thuis zoekt Noor overal. Ze begint te huilen. Dan gaat de bel. De buurvrouw staat voor de deur. Ze heeft Bram in haar hand!'],vragen:[
 ['hoofdzaak','Waar gaat dit verhaal vooral over?','Noor is haar knuffel kwijt en krijgt hem terug.','Noor speelt op de schommel.§Dat is maar een klein stukje.','De buurvrouw gaat naar het park.','Noor krijgt een nieuwe beer.'],
 ['letterlijk','Hoe heet de knuffel?','Bram','Noor','Beer','Bruin'],
 ['verbanden','"Ze heeft Bram in haar hand!" Wie is ze?','de buurvrouw','Noor§Kijk naar de zin ervoor.','de juf','mama'],
 ['verbanden','Wat gebeurt er nadat Noor begint te huilen?','De bel gaat.','Noor gaat naar het park.§Dat gebeurde eerder.','Noor speelt op de schommel.','Bram zit op het bankje.'],
 ['afleiden','Waarom huilt Noor?','Ze is Bram kwijt.','Ze is gevallen.§Daar staat niets over in de tekst.','Ze wil naar het park.','Ze is moe.'],
 ['afleiden','Waar heeft de buurvrouw Bram waarschijnlijk gevonden?','in het park, op het bankje','in de tuin van Noor','in de winkel','op school']]});
TEKST(2,{titel:'Een taart voor papa',tekst:['Papa is vandaag jarig. Lotte en Sem willen een taart voor hem bakken. Mama helpt mee.','Eerst doen ze meel, suiker en eieren in een kom. Sem roert alles goed door elkaar. Daarna doet mama het beslag in een vorm. De vorm gaat in de oven. Na een half uur is de taart klaar.','Lotte versiert de taart met aardbeien. Als papa thuiskomt, zingen ze een liedje. Papa lacht en geeft iedereen een dikke knuffel.'],vragen:[
 ['hoofdzaak','Waar gaat de tekst vooral over?','Lotte en Sem bakken een taart voor papa.','Sem roert in een kom.§Dat is maar een klein stukje.','Papa koopt aardbeien.','Mama is jarig.'],
 ['letterlijk','Waarmee versiert Lotte de taart?','met aardbeien','met kaarsjes','met slagroom','met chocolade'],
 ['verbanden','Wat doen ze eerst?','Ze doen meel, suiker en eieren in een kom.','Ze zetten de vorm in de oven.§Dat gebeurt daarna.','Ze zingen een liedje.','Lotte versiert de taart.'],
 ['verbanden','Hoe lang staat de taart in de oven?','een half uur','een uur','een dag','vijf minuten'],
 ['afleiden','Hoe voelt papa zich als hij thuiskomt?','blij','boos§Papa lacht.','verdrietig','bang']]});
TEKST(2,{titel:'De huisjesslak',tekst:['Een huisjesslak heeft een huisje op zijn rug. Als hij bang is, kruipt hij erin. Zo is hij veilig.','Een slak heeft geen poten. Hij glijdt op zijn buik over de grond. Daarbij maakt hij slijm. Daardoor gaat het glijden makkelijker.','Slakken houden van nat weer. Na een regenbui zie je er vaak veel. Als het warm en droog is, blijven ze in hun huisje.'],vragen:[
 ['hoofdzaak','Waar gaat deze tekst over?','hoe een huisjesslak leeft','hoe je een slak vangt','wat een slak eet§Daar staat niets over in de tekst.','waarom het regent'],
 ['letterlijk','Waar zit het huisje van een slak?','op zijn rug','op zijn buik','onder de grond','in een boom'],
 ['verbanden','"Zo is hij veilig." Hoe is hij veilig?','Hij kruipt in zijn huisje.','Hij maakt slijm.§Dat staat in het tweede stukje.','Hij glijdt snel weg.','Hij verstopt zich in het gras.'],
 ['verbanden','Waarom maakt een slak slijm?','Dan gaat het glijden makkelijker.','Dan is hij niet meer bang.','Dan gaat het regenen.','Dan groeit zijn huisje.'],
 ['afleiden','Wanneer zie je de meeste slakken buiten?','op een natte dag','op een warme, droge dag§Dan blijven ze in hun huisje.','als het hard vriest','midden op een zonnige middag']]});
TEKST(3,{titel:'Waarom hebben zebra’s strepen?',tekst:['Zebra’s lijken op paarden, maar ze hebben strepen. Al heel lang vragen wetenschappers zich af waarom.','Eerst dachten ze dat de strepen zebra’s helpen om zich te verstoppen voor leeuwen. Maar leeuwen zien zebra’s ook gewoon met strepen.','Nu weten we meer. Vliegen landen bijna nooit op zebra’s. De strepen maken de vliegen in de war. Zo worden zebra’s minder vaak gestoken. Dat is belangrijk, want vliegen kunnen ziektes overbrengen.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','De strepen beschermen zebra’s waarschijnlijk tegen vliegen.','Zebra’s lijken op paarden.§Dat is een detail.','Leeuwen eten zebra’s.','Wetenschappers weten niets.'],
 ['verbanden','Welk woord laat een tegenstelling zien in de tweede alinea?','Maar','Eerst','Al','gewoon'],
 ['verbanden','"Dat is belangrijk." Wat is belangrijk?','dat zebra’s minder vaak gestoken worden','dat leeuwen zebra’s zien','dat zebra’s paarden zijn','dat wetenschappers vragen stellen'],
 ['hoofdzaak','Hoe is de tekst opgebouwd?','vraag, oud idee, nieuw antwoord','probleem, oplossing, nog een probleem','verhaal met een begin en een eind','alleen een opsomming van dieren'],
 ['kritisch','Wat wil de schrijver met deze tekst?','uitleggen waarom zebra’s strepen hebben','de lezer overhalen een zebra te kopen','een spannend verhaal vertellen','vertellen hoe je vliegen vangt'],
 ['letterlijk','Waarom zijn vliegen gevaarlijk?','Ze kunnen ziektes overbrengen.','Ze eten gras.','Ze lokken leeuwen.','Ze maken veel lawaai.']]});
TEKST(3,{titel:'Een brief aan de burgemeester',tekst:['Beste burgemeester,','Wij zijn de kinderen van groep 5 van De Linde. Wij willen graag een speeltuin in onze wijk. Nu spelen we op straat. Dat is gevaarlijk, want er rijden veel auto’s.','Ook is er geen plek om te voetballen. Daarom vragen wij u: wilt u een speeltuin met een voetbalveldje bouwen?','Met vriendelijke groet, groep 5'],vragen:[
 ['kritisch','Wat is het doel van deze brief?','De burgemeester overhalen om een speeltuin te bouwen.','De burgemeester iets leren over auto’s.','Een grappig verhaal vertellen.','De burgemeester bedanken.'],
 ['verbanden','Welk woord geeft een reden?','want','Ook','Daarom§Daarom geeft een gevolg of conclusie.','Nu'],
 ['hoofdzaak','Wat is de belangrijkste zin van de brief?','Wilt u een speeltuin met een voetbalveldje bouwen?','Wij zijn de kinderen van groep 5.','Beste burgemeester,','Met vriendelijke groet.'],
 ['kritisch','Welke twee argumenten geven de kinderen?','Op straat spelen is gevaarlijk en er is geen plek om te voetballen.','Ze vinden de burgemeester aardig en ze zitten in groep 5.','Er zijn veel auto’s en de school heet De Linde.','Ze willen een speeltuin en een voetbalveldje.'],
 ['verbanden','"Dat is gevaarlijk." Wat is gevaarlijk?','op straat spelen','een speeltuin bouwen','voetballen','een brief schrijven']]});
TEKST(4,{titel:'Moeten huisdieren in de klas?',tekst:['In sommige klassen woont een huisdier, zoals een cavia of een vis. Is dat een goed idee?','Voorstanders zeggen dat kinderen ervan leren. Ze leren voor een dier zorgen en worden er rustig van. Ook vinden veel kinderen het gezellig.','Tegenstanders zeggen dat het niet goed is voor het dier. In het weekend en in de vakantie is er niemand. Ook is het in een klas vaak druk en lawaaierig. Sommige kinderen zijn bovendien allergisch.','Ik vind dat een vis in de klas wel kan, maar een cavia niet. Een vis heeft minder last van drukte.'],vragen:[
 ['kritisch','Wat is de mening van de schrijver?','Een vis in de klas kan wel, een cavia niet.','Huisdieren horen nooit in de klas.§Kijk naar de laatste alinea.','Alle huisdieren mogen in de klas.','Kinderen moeten zelf kiezen.'],
 ['kritisch','Welke zin is een feit?','Sommige kinderen zijn allergisch.','Het is gezellig met een dier in de klas.§Dat is een mening.','Een vis in de klas kan wel.','Een huisdier in de klas is een goed idee.'],
 ['kritisch','Welk argument gebruiken de tegenstanders?','In de vakantie is er niemand voor het dier.','Kinderen leren voor een dier zorgen.','Kinderen worden er rustig van.','Het is gezellig.'],
 ['hoofdzaak','Hoe is de tekst opgebouwd?','vraag, voorstanders, tegenstanders, mening','verhaal met een probleem en een oplossing','alleen argumenten voor','uitleg over cavia’s'],
 ['verbanden','Wat laat het woord "bovendien" zien?','Er komt nog een argument bij.','Er komt een tegenstelling.','Er komt een voorbeeld.','Er komt een conclusie.']]});
TEKST(5,{titel:'De opmars van de wolf',tekst:['Meer dan honderd jaar was de wolf verdwenen uit Nederland. Sinds 2015 is hij terug. Inmiddels leven er meerdere roedels, vooral op de Veluwe.','Natuurbeschermers zijn blij. De wolf jaagt op herten en wilde zwijnen en houdt zo de natuur in evenwicht. Bovendien laten wolven zieke en zwakke dieren niet lang leven, waardoor ziektes zich minder verspreiden.','Schapenhouders zijn minder enthousiast. Wolven doden ook schapen. De overheid betaalt de schade terug en geeft subsidie voor hogere hekken. Toch vinden veel boeren dat niet genoeg.','De komende jaren zal blijken of mens en wolf samen kunnen leven in een dichtbevolkt land als het onze.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte?','De terugkeer van de wolf heeft voor- en nadelen; het is de vraag of mens en wolf samen kunnen leven.','De wolf is terug op de Veluwe.§Dat is een feit uit de eerste alinea, niet de hoofdgedachte.','Wolven doden schapen.','De overheid geeft subsidie voor hekken.'],
 ['hoofdzaak','Welke functie heeft de laatste alinea?','een afsluitende vooruitblik','een nieuw argument','een voorbeeld','een tegenargument'],
 ['hoofdzaak','Welke kopjes passen bij alinea 2 en 3?','Voordelen voor de natuur – Problemen voor boeren','Geschiedenis – Toekomst','Herten – Zwijnen','Subsidie – Hekken'],
 ['verbanden','Wat drukt "Toch" in de derde alinea uit?','een tegenstelling met de vorige zin','een oorzaak','een opsomming','een tijd'],
 ['afleiden','Waarom noemt de schrijver Nederland "dichtbevolkt"?','Omdat er weinig ruimte is voor mens en wolf naast elkaar.','Omdat er veel wolven zijn.','Omdat de Veluwe groot is.','Omdat boeren veel schapen hebben.']]});
TEKST(10,{titel:'De mythe van de multitasker',tekst:['Wie tegelijk appt, muziek luistert en een samenvatting maakt, noemt zichzelf graag een multitasker. Neurowetenschappers zijn daar sceptisch over. Het brein kan, op een paar geautomatiseerde handelingen na, niet twee taken die aandacht vragen tegelijk uitvoeren. Wat we multitasken noemen, is in werkelijkheid razendsnel schakelen.','Dat schakelen heeft een prijs. Bij elke wissel moet het brein de ene taak "parkeren" en de andere opnieuw "laden". Onderzoek laat zien dat dit tot veertig procent productiviteitsverlies kan leiden. Opvallend is bovendien dat juist mensen die veel multitasken, slechter scoren op tests die meten hoe goed je afleiding kunt negeren.','Toch zou het te kort door de bocht zijn om alle gelijktijdigheid af te wijzen. Wie strijkt en ondertussen een podcast luistert, combineert een automatische handeling met een aandachtstaak, en dat gaat prima. Het probleem ontstaat pas wanneer twee taken om dezelfde mentale bronnen concurreren.'],vragen:[
 ['hoofdzaak','Wat is de hoofdgedachte van de tekst?','Echt multitasken bestaat nauwelijks; schakelen tussen aandachtstaken kost veel, al kunnen automatische handelingen goed samengaan met één aandachtstaak.','Multitasken is altijd slecht.§De derde alinea nuanceert dat.','Podcasts luisteren tijdens het strijken is gezond.','Neurowetenschappers zijn sceptisch over appen.'],
 ['verbanden','Welke functie heeft de derde alinea ten opzichte van de tweede?','nuancering','oorzaak','voorbeeld','opsomming'],
 ['kritisch','Welke uitspraak is een conclusie van de schrijver en geen onderzoeksresultaat?','Het probleem ontstaat pas wanneer twee taken om dezelfde mentale bronnen concurreren.','Schakelen kan tot veertig procent productiviteitsverlies leiden.','Mensen die veel multitasken, scoren slechter op afleidingstests.','Het brein kan niet twee aandachtstaken tegelijk uitvoeren.'],
 ['afleiden','Waarom zet de schrijver "parkeren" en "laden" tussen aanhalingstekens?','Het zijn beeldspraak uit de computerwereld, niet letterlijk bedoeld.','Het zijn citaten van wetenschappers.','Het zijn vaktermen uit de neurologie.','De schrijver is het er niet mee eens.'],
 ['verbanden','Waar verwijst "Dat schakelen" naar?','het razendsnel wisselen tussen taken','het luisteren naar muziek','het maken van een samenvatting','de scepsis van wetenschappers']]});
TEKST(11,{titel:'Moet de stad de auto uitbannen?',tekst:['Steeds meer Europese steden weren de auto uit het centrum. Gent, Oslo en Utrecht gingen voor. De resultaten worden vaak als succes gepresenteerd: schonere lucht, minder ongelukken en meer ruimte voor groen en terrassen.','Critici wijzen erop dat de lasten ongelijk verdeeld zijn. Wie in het centrum woont en werkt, profiteert. Wie aan de rand van de stad woont, slecht ter been is of een beroep heeft waarvoor gereedschap nodig is, ondervindt vooral nadelen. Ondernemers vrezen bovendien dat klanten uitwijken naar winkelcentra buiten de stad, al wijzen de eerste cijfers daar niet op.','De vraag is daarom niet óf de stad autoluw moet worden, maar hoe. Een autoluw centrum zonder goed openbaar vervoer, betaalbare deelauto’s en uitzonderingen voor wie echt afhankelijk is van de auto, verschuift de problemen naar de groepen die al het minst te kiezen hebben.'],vragen:[
 ['kritisch','Wat is het standpunt van de schrijver?','Een autoluwe stad kan, mits er goede voorzieningen en uitzonderingen zijn.','De auto moet helemaal uit de stad.§De schrijver stelt voorwaarden.','Autoluwe steden zijn mislukt.','Ondernemers hebben gelijk.'],
 ['kritisch','Hoe gaat de schrijver om met de vrees van ondernemers?','Hij noemt die, maar zwakt haar af met de eerste cijfers.','Hij neemt die volledig over.','Hij noemt haar onzin.','Hij gaat er niet op in.'],
 ['hoofdzaak','Hoe is de tekst opgebouwd?','ontwikkeling en voordelen, kritiek, eigen conclusie','probleem, oorzaken, gevolgen','stelling, drie argumenten, slot','chronologische beschrijving'],
 ['verbanden','Welk verband geeft "daarom" aan het begin van de derde alinea?','conclusie uit het voorgaande','tegenstelling','opsomming','tijd'],
 ['afleiden','Wie bedoelt de schrijver met "de groepen die al het minst te kiezen hebben"?','mensen aan de rand van de stad, minder mobiele mensen en vakmensen die gereedschap vervoeren','inwoners van het centrum','toeristen','ondernemers in het centrum']]});
TEKST(12,{titel:'Over de waarde van twijfel',tekst:['In het publieke debat lijkt twijfel een zwakte. Politici die toegeven het niet zeker te weten, worden afgerekend op "draaien"; deskundigen die onzekerheidsmarges noemen, worden weggezet als vaag. Zekerheid verkoopt.','Toch is twijfel de motor van de wetenschap. Een hypothese is pas waardevol als zij kan worden weerlegd, en de geschiedenis van de kennis is grotendeels een geschiedenis van gecorrigeerde vergissingen. Wie nooit twijfelt, leert niets bij.','Dat betekent niet dat alle twijfel gelijkwaardig is. Er is een wezenlijk verschil tussen twijfel die zich laat leiden door argumenten en bewijs, en twijfel die als strategie wordt ingezet om onwelgevallige conclusies te ondermijnen, zoals de tabaksindustrie decennialang deed. De eerste vorm verrijkt het debat; de tweede vergiftigt het.','Een volwassen samenleving zou daarom niet de twijfel moeten wantrouwen, maar het vermogen moeten koesteren om de ene vorm van de andere te onderscheiden.'],vragen:[
 ['hoofdzaak','Wat is de centrale stelling van de tekst?','De samenleving moet leren oprechte twijfel te onderscheiden van strategische twijfel, in plaats van twijfel als zodanig te wantrouwen.','Twijfel is altijd goed.§De derde alinea maakt een onderscheid.','Politici moeten zekerder overkomen.','De tabaksindustrie heeft de wetenschap vergiftigd.'],
 ['kritisch','Welke functie heeft het voorbeeld van de tabaksindustrie?','Het illustreert twijfel die als strategie wordt gebruikt.','Het bewijst dat roken ongezond is.','Het weerlegt de stelling van de schrijver.','Het laat zien dat wetenschap altijd gelijk heeft.'],
 ['verbanden','Welk verband heeft de derde alinea met de tweede?','nuancering/beperking','oorzaak','gevolg','opsomming'],
 ['afleiden','Wat bedoelt de schrijver met "Zekerheid verkoopt"?','Wie stellig spreekt, krijgt meer steun en aandacht.','Zekere producten worden beter verkocht.','Verzekeringen zijn populair.','Deskundigen verdienen meer.'],
 ['kritisch','Welk stijlmiddel gebruikt de schrijver in "De eerste vorm verrijkt het debat; de tweede vergiftigt het"?','een antithese (tegenstelling) met beeldspraak','een retorische vraag','een opsomming','een understatement']]});

// ---------------- Laatste gaten uit de dekkingscontrole ----------------
P(Z_('Z4.zinsbouw',4,'zinsbouw','Een vraagzin, een gebiedende zin of een mededeling?','Een mededelende zin vertelt iets en eindigt met een punt. Een vraagzin begint vaak met de persoonsvorm of een vraagwoord (wie, wat, waar) en eindigt met een vraagteken. Een gebiedende zin geeft een opdracht en begint met het werkwoord: "Pak je jas."',{tag:'zinsbouw'}),[
 'Wat voor zin is dit? <i>Doe de deur dicht.</i>|gebiedende zin|vraagzin|mededelende zin|uitroep',
 'Wat voor zin is dit? <i>Ga je mee naar het park?</i>|vraagzin|gebiedende zin§Een vraagteken en de persoonsvorm vooraan: een vraag.|mededelende zin|uitroep',
 'Wat voor zin is dit? <i>Mijn broer speelt gitaar.</i>|mededelende zin|vraagzin|gebiedende zin|uitroep',
 'Maak er een vraagzin van: <i>Jij hebt je huiswerk gemaakt.</i>|Heb jij je huiswerk gemaakt?|Jij hebt je huiswerk gemaakt?§In een echte vraagzin komt de persoonsvorm vooraan.|Maak je huiswerk!|Hebt jij je huiswerk gemaakt?§Bij jij achter de persoonsvorm valt de t weg: heb jij.',
 'Maak er een gebiedende zin van: <i>Jij ruimt je kamer op.</i>|Ruim je kamer op.|Ruimt je kamer op.§Bij een gebiedende zin gebruik je de stam: ruim.|Ruim jij je kamer op?|Jij ruimt je kamer op!',
 'Welke zin is een vraagzin?|Waar woont jouw oma?|Mijn oma woont in Gouda.|Bel je oma.|Wat een mooie tuin heeft oma!§Dit is een uitroep.',
 'Welke zin is een gebiedende zin?|Lees de tekst twee keer.|Lees jij de tekst twee keer?|Ik lees de tekst twee keer.|Wie leest de tekst?',
 'Hoe begint een gebiedende zin meestal?|met het werkwoord|met het onderwerp|met een vraagwoord|met een lidwoord'
]);
P(Z_('Z6.zinsbouw',6,'zinsbouw','Zinnen combineren en variëren','Een tekst leest prettiger als niet elke zin hetzelfde begint. Je kunt zinnen combineren met een voegwoord (en, maar, omdat, toen) of een zin met iets anders beginnen dan het onderwerp (tijd, plaats). Let op: de persoonsvorm blijft dan op de tweede plaats.',{tag:'stijl'}),[
 'Welke combinatie is het best? <i>Ik ging naar huis. Ik had hoofdpijn.</i>|Ik ging naar huis, omdat ik hoofdpijn had.|Ik ging naar huis, omdat ik had hoofdpijn.§Na omdat komt de persoonsvorm achteraan.|Ik ging naar huis, maar ik had hoofdpijn.§Maar geeft een tegenstelling.|Ik had hoofdpijn, dus ging naar huis.',
 'Welke combinatie is het best? <i>De wekker ging. Ik stond meteen op.</i>|Toen de wekker ging, stond ik meteen op.|Toen de wekker ging, ik stond meteen op.|De wekker ging, want ik stond meteen op.§Want geeft een reden; hier is het een tijdsvolgorde.|De wekker ging, hoewel ik meteen opstond.',
 'Hoe maak je deze tekst gevarieerder? <i>Ik ging naar de stad. Ik kocht een broek. Ik dronk een milkshake.</i>|Ik ging naar de stad. Daar kocht ik een broek en daarna dronk ik een milkshake.|Ik ging naar de stad. Ik kocht een broek. Ik dronk ook een milkshake.|Ik, ik ging naar de stad, kocht broek, milkshake.|Naar de stad ik ging en kocht een broek.',
 'Welke zin begint met een tijdsbepaling en heeft de goede volgorde?|Na de wedstrijd dronken we samen thee.|Na de wedstrijd we dronken samen thee.|Na de wedstrijd samen thee we dronken.|We na de wedstrijd dronken samen thee.',
 'Welk woord past het best? <i>Het was koud. ___ gingen we naar het strand.</i>|Toch|Daarom§Er is geen gevolg, maar een tegenstelling.|Omdat§Na omdat volgt een bijzin; hier staat de persoonsvorm direct na het eerste woord.|Want',
 'Welke combinatie is het best? <i>Ze oefende elke dag. Ze won de wedstrijd.</i>|Doordat ze elke dag oefende, won ze de wedstrijd.|Ze oefende elke dag, maar ze won de wedstrijd.§Er is geen tegenstelling.|Hoewel ze elke dag oefende, won ze de wedstrijd.|Ze oefende elke dag, of ze won de wedstrijd.',
 'Wat is het probleem in deze tekst? <i>De hond rende weg. De hond sprong over het hek. De hond ging naar het bos.</i>|Elke zin begint hetzelfde; gebruik ook "hij" of combineer zinnen.|Er staan spelfouten in.|De zinnen zijn te lang.|Er staat geen persoonsvorm in.',
 'Welke zin is goed gecombineerd?|Ik bleef binnen, want het onweerde.|Ik bleef binnen, want onweerde het.|Ik bleef binnen, omdat onweerde het.|Ik bleef binnen, omdat het onweerde het.'
]);
P(Z_('Z11.woordsoorten',11,'woordsoorten','Woordsoorten in taalbeschouwing: naamwoorden en werkwoordsvormen','Een woord kan van woordsoort wisselen: "het lezen" (zelfstandig gebruikt werkwoord), "de lachende man" (bijvoeglijk gebruikt tegenwoordig deelwoord), "de gestolen fiets" (bijvoeglijk gebruikt voltooid deelwoord), "zij zingt mooi" (mooi als bijwoord). Kijk naar de functie in de zin.',{tag:'woordsoort'}),[
 'Welke woordsoort is <b>lezen</b>? <i>Het lezen van romans ontspant mij.</i>|zelfstandig gebruikt werkwoord|werkwoord (persoonsvorm)|bijvoeglijk naamwoord|bijwoord',
 'Welke woordsoort is <b>lachende</b>? <i>De lachende toeschouwers klapten.</i>|tegenwoordig deelwoord, bijvoeglijk gebruikt|persoonsvorm|zelfstandig naamwoord|bijwoord',
 'Welke woordsoort is <b>mooi</b>? <i>Zij zingt mooi.</i>|bijwoord|bijvoeglijk naamwoord§Het zegt iets over zingen, niet over een zelfstandig naamwoord.|werkwoord|lidwoord',
 'Welke woordsoort is <b>gestolen</b>? <i>De gestolen fiets is teruggevonden.</i>|voltooid deelwoord, bijvoeglijk gebruikt|persoonsvorm|bijwoord|zelfstandig naamwoord',
 'Welke woordsoort is <b>armen</b>? <i>De armen kregen voedsel.</i>|zelfstandig gebruikt bijvoeglijk naamwoord|bijvoeglijk naamwoord§Er volgt geen zelfstandig naamwoord; "armen" is zelf het onderwerp.|werkwoord|bijwoord',
 'Welke woordsoort is <b>zeer</b>? <i>Het was een zeer spannende film.</i>|bijwoord|bijvoeglijk naamwoord|voorzetsel|telwoord',
 'Welke woordsoort is <b>derde</b>? <i>Zij eindigde als derde.</i>|rangtelwoord|hoofdtelwoord|bijvoeglijk naamwoord|bijwoord',
 'Welke woordsoort is <b>ondanks</b>? <i>Ondanks de regen ging de wedstrijd door.</i>|voorzetsel|voegwoord§Er volgt geen zin, maar een woordgroep.|bijwoord|werkwoord'
]);
P(Z_('Z12.woordsoorten',12,'woordsoorten','Taalbeschouwing: modaliteit en woordkeus','Met modale woorden (misschien, waarschijnlijk, zeker, kunnen, moeten, zullen, blijken, schijnen) geeft een schrijver aan hoe zeker iets is of hoe verplichtend. Nominalisaties (de besluitvorming) en lijdende vormen maken een tekst abstracter en verbergen de handelende persoon. Herken deze middelen om een tekst kritisch te lezen.',{tag:'stijl'}),[
 'Welke formulering drukt de minste zekerheid uit?|Het zou kunnen dat de prijzen stijgen.|De prijzen stijgen.|De prijzen zullen stijgen.|Het staat vast dat de prijzen stijgen.',
 'Wat is de functie van "blijkt" in: <i>Het plan blijkt te duur.</i>?|Het geeft aan dat de conclusie op waarneming of onderzoek berust.|Het maakt de zin onzekerder dan "is".§"Blijkt" baseert zich juist op een vaststelling.|Het is een hulpwerkwoord van tijd.|Het verbergt het onderwerp.',
 'Wat is een nominalisatie?|een werkwoord of bijvoeglijk naamwoord dat als zelfstandig naamwoord wordt gebruikt (beslissen → de besluitvorming)|een zin zonder onderwerp|een lijdende vorm|een samengesteld woord',
 'Wat is het effect van deze zin? <i>Er wordt besloten tot sluiting van de afdeling.</i>|De verantwoordelijke blijft onzichtbaar en de tekst wordt afstandelijk.|De tekst wordt persoonlijker.|De zin wordt actiever.|De lezer weet precies wie besluit.',
 'Welke herschrijving is het meest direct?|Het bestuur sluit de afdeling.|Tot sluiting van de afdeling wordt overgegaan.|De sluiting van de afdeling is besloten.|Er is sprake van sluiting van de afdeling.',
 'Welk woord heeft hier een deontische (verplichtende) betekenis? <i>Leerlingen moeten hun telefoon inleveren.</i>|moeten|leerlingen|hun|inleveren',
 'Welk woord heeft hier een epistemische (zekerheids)betekenis? <i>Hij moet de trein gemist hebben.</i>|moet|hij|trein|gemist',
 'Welke formulering is ‘hedging’ (voorzichtig formuleren)?|De resultaten suggereren een verband.|De resultaten bewijzen een verband.|Er is zonder twijfel een verband.|Iedereen ziet het verband.'
]);
PO({id:'S7.leenwoorden',niv:7,dom:'S',sub:'leenwoorden',naam:'Woorden met c, k, s, ch, sj en x',tag:'leenwoord',
  uitleg:'Veel leenwoorden behouden hun oorspronkelijke spelling: centrum, cadeau (c), chauffeur, chef (ch als sj), extra (x), quiz (qu). Twijfel je, denk dan aan verwante woorden: centrum – centraal – concentreren.'},[
 'Welke spelling is goed?|chauffeur|sjauffeur|chauffuer|chaufeur',
 'Welke spelling is goed?|cadeau|kado|cadou|kadeau',
 'Welke spelling is goed?|centrum|sentrum|centrom|zentrum',
 'Welke spelling is goed?|machine|masjine|machiene|masjiene',
 'Welke spelling is goed?|excuus|exkuus|ekscuus|excuses§Excuses is het meervoud.',
 'Welke spelling is goed?|quiz|kwiz|quis|kwis',
 'Welke spelling is goed?|recept|resept|reccept|recepd',
 'Welke spelling is goed?|douche|doesje|douch|douce',
 'Welke spelling is goed?|bureau|buro|burau|bureaux',
 'Welke spelling is goed?|camping|kamping|campink|camppin'
]);
PO({id:'S8.leenwoorden',niv:8,dom:'S',sub:'leenwoorden',naam:'Engelse leenwoorden en hun meervoud',tag:'leenwoord',
  uitleg:'Engelse leenwoorden schrijf je meestal zoals in het Engels: computer, meeting, deadline. Het meervoud krijgt meestal -s (computers, meetings). Woorden op -y krijgen -’s (baby’s, hobby’s). Samenstellingen schrijf je aaneen: computerscherm, smartphonegebruik.'},[
 'Welk meervoud is goed?|baby’s|babies§In het Nederlands schrijf je baby’s.|babys|babyes',
 'Welk meervoud is goed?|hobby’s|hobbies|hobbys|hobbyes',
 'Welke spelling is goed?|smartphonegebruik|smartphone gebruik§Samenstellingen schrijf je aaneen.|smartphone-gebruik|smart phonegebruik',
 'Welk meervoud is goed?|deadlines|deadline’s|deadlinen|deadlins',
 'Welke spelling is goed?|ge-e-maild|geëmaild§In het Groene Boekje staat ge-e-maild, met koppeltekens.|geemaild|gee-maild',
 'Welke spelling is goed?|computerscherm|computer scherm|computer-scherm|komputerscherm',
 'Welk meervoud is goed?|party’s|parties|partys|partyen',
 'Welke spelling is goed?|online|on line|on-line|onlijn'
]);
PO({id:'S11.regels',niv:11,dom:'S',sub:'regels',naam:'Lastige spellingregels: trema, koppelteken en aaneenschrijven',tag:'regel',
  uitleg:'Trema bij klinkerbotsing die anders verkeerd gelezen wordt (geïnteresseerd, ideeën); koppelteken als klinkers botsen in een samenstelling (zee-egel, auto-ongeluk). Samenstellingen schrijf je aaneen (hogeschoolstudent), ook met een Engels deel (internetaankoop).'},[
 'Welke spelling is goed?|zee-egel|zeeëgel§In samenstellingen gebruik je een koppelteken, geen trema.|zeeegel|zee egel',
 'Welke spelling is goed?|geïnteresseerd|geinteresseerd|ge-interesseerd|geïnteresserd',
 'Welke spelling is goed?|auto-ongeluk|autoongeluk|autoöngeluk|auto ongeluk',
 'Welke spelling is goed?|ideeën|ideeen|idee-en|ideën',
 'Welke spelling is goed?|internetaankoop|internet aankoop|internet-aankoop|internetaan koop',
 'Welke spelling is goed?|na-apen|naäpen|naapen|na apen',
 'Welke spelling is goed?|coöperatie|cooperatie|co-operatie|coöpperatie',
 'Welke spelling is goed?|tweeënhalf|twee en half|twee-en-half|tweeenhalf'
]);
PO({id:'S12.regels',niv:12,dom:'S',sub:'regels',naam:'Spelling van bastaardwoorden en woorden uit het Latijn',tag:'regel',
  uitleg:'Bij woorden uit het Latijn en Grieks blijft de oorspronkelijke spelling vaak behouden: psychologie (ps), theorie (th), synthese (y), chaos (ch als k). Soms is een woord wel vernederlandst: rhythme werd ritme. Let op dubbele medeklinkers: accommodatie, commissie, millennium. Kijk bij twijfel naar verwante woorden of naar het Engels/Frans.'},[
 'Welke spelling is goed?|accommodatie|accomodatie|acommodatie|akkommodatie',
 'Welke spelling is goed?|millennium|millenium|milennium|millenniun',
 'Welke spelling is goed?|commissie|comissie|kommissie|commisie',
 'Welke spelling is goed?|psychologie|psygologie|psychlogie|sychologie',
 'Welke spelling is goed?|synthese|sinthese|synthesse|syntese',
 'Welke spelling is goed?|ritme|rhythme|ritm|rytme',
 'Welke spelling is goed?|hypothese|hypothesse|hipothese|hypotese',
 'Welke spelling is goed?|parallel|paralel|parrallel|parralel'
]);

// ===== Slot van de vragenbank: leesleerdoelen maken uit alle teksten (dit bestand wordt als laatste geladen) =====
leesLeerdoelen();

// ===== Meer vraagvormen (standaardroutine Op Niveau, 3-12-2026) =====
// Onderzoek naar toetsend leren: gemengde vormen werken het best, en wat een kind later zelf moet schrijven
// (werkwoordsvormen, meervoud, verkleinwoorden) oefent het ook door het zelf te typen.
// 1) Zelf typen: leerdoelen met een vraagbank waarin elk antwoord één kort woord(groepje) is en de vraag
//    duidelijk maakt wat er moet komen (een open plek met het hele werkwoord, "meervoud van", ...).
// 2) Zin verbeteren: bij "Welke zin is goed?" ziet het kind één foute zin (een van de afleiders die maar een paar
//    tekens verschilt) en typt de zin goed over. Hoofdletters en leestekens tellen dan mee.
// 3) Koppelen: leerdoelen waarin elke vraag één woord of uitdrukking uitlicht en het antwoord een korte betekenis is.
// Meerkeuze blijft bestaan; de app wisselt af. Spelling telt bij typen gewoon mee (geen tikfout-coulance in Taal).
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').trim();
  // vraag waarin duidelijk is wat er moet komen: het hele werkwoord of grondwoord staat erbij, of het is een vaste opdracht
  const OPEN_VRAAG=/___[^(]*\([a-zë .…]+\)|\(([a-zë ]+)\)\s*$|meervoud van|verkleinwoord van|maak je van|zelfstandig naamwoord hoort bij|^Eén [^,]+, (twee|drie|vier|zes|veel) …$/i;
  // gesloten keuze die elk kind kent (de/het, hun/hen/zij, die/dat/wat): daar mag een open plek zonder hint
  const GESLOTEN={'Z2.lidwoord':1,'Z7.hunhen':1,'Z9.betrekkelijk':1};
  const NIET_OPEN=/Kies het goede woord|Welke? (zin|notatie|schrijfwijze|teken|leesteken)|afkorting|overtreffende trap/i;
  const kortWoord=g=>{ const t=kaal(g); return t.length>0&&t.length<=30&&t.split(/\s+/).length<=3&&!/[.?!]$/.test(t)&&!/[<>]/.test(g) };
  const openOk=(ld,q)=>kortWoord(q.goed)&&!NIET_OPEN.test(kaal(q.vraag))&&(OPEN_VRAAG.test(kaal(q.vraag))||(GESLOTEN[ld.id]&&/___/.test(q.vraag)));
  const term=q=>{ const b=String(q.vraag).match(/<b>([^<]{2,60})<\/b>/); if(b) return b[1].trim();
    const a=String(q.vraag).match(/"([^"]{2,70})"/); return a?a[1].trim():'' };
  const lev=(a,b)=>{ if(Math.abs(a.length-b.length)>6) return 99; const d=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t } } return d[b.length] };
  const ZIN_VRAAG=/^Welke? (zin|schrijfwijze|notatie)[^?]*\?$|^Welke zin is (goed|correct)/i;
  // de foute zin die het dichtst bij de goede ligt (1 tot 4 tekens anders), anders geen
  const bijnaZin=v=>{ const g=kaal(v.goed); let best=null, bd=5; v.fout.forEach(f=>{ const t=kaal(f[0]); const d=lev(t,g); if(d>0&&d<bd){ bd=d; best=t } }); return best };
  const ALLEEN_MC=/^(Welke? (spelling|schrijfwijze|meervoud|notatie|vorm)\b|Hoe schrijf je (het|dit woord)\b)/i;
  const openGeschikt=q=>!(ALLEEN_MC.test(kaal(q.vraag))&&!/\([^)]+\)/.test(kaal(q.vraag)));
  let open=0, kp=0, verb=0;
  for(const ld of LDS){
    const pool=ld.pool; if(!pool||!pool.length||ld.dom==='L'||ld.antw) continue;
    // 1) zelf typen: alleen de vragen die er geschikt voor zijn (de rest blijft meerkeuze)
    const ok=pool.filter(q=>openOk(ld,q));
    if(ok.length>=4&&ok.length>=pool.length/2){
      ld.openOk=v=>openOk(ld,v);
      ld.antw=v=>kaal(v.goed);
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']);
      open++; continue;
    }
    // 1b) verwarwoorden: zelf typen, met de twee woorden die je door elkaar haalt als hint
    const vw=pool.filter(q=>/^Kies het goede woord/.test(kaal(q.vraag))&&kortWoord(q.goed)&&q.fout.length&&kortWoord(q.fout[0][0]));
    if(ld.niv>=3&&vw.length>=4&&vw.length>=pool.length/2){
      ld.typVerwar=true;
      ld.openOk=v=>/^Kies het goede woord/.test(kaal(v.vraag))&&kortWoord(v.goed)&&v.fout.length>0&&kortWoord(v.fout[0][0]);
      ld.antw=v=>kaal(v.goed);
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'',f[2]||ld.tag||'']);
      open++; continue;
    }
    // 2) zin verbeteren (vanaf groep 5)
    const zin=pool.filter(q=>ZIN_VRAAG.test(kaal(q.vraag))&&kaal(q.goed).length<=90&&bijnaZin(q));
    if(ld.niv>=3&&zin.length>=4&&zin.length>=pool.length/2){
      ld.verbeter=true; ld.hoofd=true; ld.leesteken=true;
      ld.openOk=v=>ZIN_VRAAG.test(kaal(v.vraag))&&!!bijnaZin(v);
      ld.antw=v=>kaal(v.goed);
      ld.fouten=v=>v.fout.map(f=>[kaal(f[0]),f[1]||'Deze zin is nog niet goed. Kijk naar hoofdletters, leestekens en spelling.',f[2]||ld.tag||'']);
      verb++; continue;
    }
    // 3) koppelen
    if(ld.koppel) continue;
    // alleen vragen met hetzelfde patroon (bv. 'Wat betekent: "#"?'), zodat het uitgelichte deel echt het onderwerp is
    const patroon=q=>{ const t=term(q); return t?kaal(String(q.vraag).split(t).join('#')):'' };
    const n={}; pool.forEach(q=>{ const p=patroon(q); if(p) n[p]=(n[p]||0)+1 });
    const BETEKENIS=/\bWat (betekent|bedoelt|bedoel je|doet|doe je|is een|is de|is het)\b/i;
    const vaak=Object.keys(n).filter(p=>n[p]>=5);
    const paren=[], links=new Set(), rechts=new Set();
    pool.forEach(q=>{ const t=term(q), g=kaal(q.goed); if(!t||!g||g.length>60||/___|~/.test(q.vraag)||!(vaak.includes(patroon(q))||BETEKENIS.test(kaal(q.vraag)))) return;
      const lk=t.toLowerCase(), rk=g.toLowerCase(); if(links.has(lk)||rechts.has(rk)) return; links.add(lk); rechts.add(rk); paren.push([esc(t),esc(g)]) });
    if(paren.length>=5){ ld.koppel=(v,r)=>({vraag:'Koppel wat bij elkaar hoort.',paren:r.shuffle(paren).slice(0,4)}); kp++ }
  }
  // 4) leerdoelen die al zelf schrijven hadden (meerkeuze én typen): een vraag die alleen met de keuzes te beantwoorden is
  //    ("Welke spelling is goed?", "Hoe schrijf je het?" zonder het woord of een hint erbij) blijft meerkeuze
  for(const ld of LDS){ if(!ld.antw||ld.openOk||!ld.opties||!ld.pool||!ld.pool.length||!ld.pool[0].vraag) continue;
    const n=ld.pool.filter(openGeschikt).length;
    if(!n){ delete ld.antw; delete ld.fouten }   // geen enkele vraag is zonder keuzes te beantwoorden: alleen meerkeuze
    else if(n<ld.pool.length) ld.openOk=openGeschikt }
  // een open vorm bij een vraag die er niet geschikt voor is → meerkeuze met hetzelfde zaadje
  const _maakItemVorm=maakItem;
  maakItem=function(id,opt={}){ let it=_maakItemVorm(id,opt); const ld=LD[id];
    if(ld&&ld.openOk&&(it.vorm==='open'||it.vorm==='faded2')&&!ld.openOk(it.v)) it=_maakItemVorm(id,Object.assign({},opt,{seed:it.seed,vorm:'mc'}));
    if(ld&&ld.typVerwar&&it.vorm==='open'){ const twee=[kaal(it.v.goed),kaal(it.v.fout[0][0])].sort((a,b)=>a.localeCompare(b,'nl'));
      it.vraag=String(it.vraag).replace('Kies het goede woord','Typ het goede woord')+`<br><i>Kies uit: ${esc(twee[0])} of ${esc(twee[1])}</i>` }
    if(ld&&ld.verbeter&&it.vorm==='open'){ it.vraag=`Deze zin bevat een fout. Typ de zin goed over.<span class="breedvak"></span><br><i>${esc(bijnaZin(it.v))}</i>` }
    return it };
  // synoniemen en tegenstellingen: koppelen met de woordenlijst van het niveau (verzameld uit de generator)
  for(const ld of LDS){ if(ld.sub!=='relaties'||ld.koppel||!/\.relaties$/.test(ld.id)) continue;
    const syn=new Map(), teg=new Map();
    for(let s=1;s<=400;s++){ let v; try{ v=ld.gen(RNG(s*31+7)) }catch(e){ break } if(!v||!v.e) break;
      if(v.e.syn&&!syn.has(v.e.w)) syn.set(v.e.w,v.e.syn); if(v.e.teg&&!teg.has(v.e.w)) teg.set(v.e.w,v.e.teg) }
    const uniek=m=>{ const r=new Set(), out=[]; m.forEach((b,w)=>{ const k=b.toLowerCase(); if(!r.has(k)&&!m.has(b)){ r.add(k); out.push([esc(w),esc(b)]) } }); return out };
    const ps=uniek(syn), pt=uniek(teg);
    if(ps.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel elk woord aan een woord dat (bijna) hetzelfde betekent.',paren:r.shuffle(ps).slice(0,4)});
    else if(pt.length>=5) ld.koppel=(v,r)=>({vraag:'Koppel elk woord aan het tegenovergestelde.',paren:r.shuffle(pt).slice(0,4)});
    if(ld.koppel) kp++ }
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__vormenExtra={open,verbeter:verb,koppel:kp};
})();

// ===== Koppelen bij leerdoelen die alleen meerkeuze hadden (standaardroutine vraagvormen, 3-12-2026) =====
// Alleen vaste patronen waarbij elk paar maar op één manier klopt:
//   "Wat is (een) X?" / "Wat betekent X?" → begrip koppelen aan de betekenis (niet "Wat doet een X?": dat is geen betekenis)
//   "A, B en C zijn allemaal …"           → rijtje koppelen aan het groepswoord
//   "Iemand die … is …" / "… Je bent …"   → beschrijving koppelen aan het gevoelswoord
//   "Welk soort voornaamwoord / Welke woordsoort / Welk zinsdeel is X? zin" → deel van de zin koppelen aan de soort
//   "Wat is het lijdend voorwerp? zin" (antwoord staat letterlijk in de zin) → de woorden aantikken
// Een antwoord met een toelichting tussen haakjes doet niet mee (dan lijken twee antwoorden op elkaar).
(function(){
  const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').trim();
  const PATRONEN=[
    { re:/^Wat (?:is|betekent) (?:een |de |het )?(.{2,40}?)(?: letterlijk| bij een onderzoek| in een onderzoek)?\?$/, vraag:'Koppel elk begrip aan wat het betekent.', links:m=>m[1] },
    { re:/^(.{5,70}) zijn allemaal …$/, vraag:'Koppel elk rijtje aan het woord voor de hele groep.', links:m=>m[1] },
    { re:/^((?:Iemand die .{5,90}|.{5,90}\. Je (?:bent|voelt je))) …$/, vraag:'Koppel elke beschrijving aan het goede woord.', links:m=>m[1].replace(/,? (?:is|Je bent|Je voelt je)$/,'').replace(/\.$/,'') + ' …' },
    { re:/^Welk soort voornaamwoord is (\S+)\? (.{5,80})$/, vraag:'Koppel elk vet gedrukt woord aan de soort voornaamwoord.', links:m=>`<b>${esc(m[1])}</b> in: ${esc(m[2])}`, html:true },
    { re:/^Welke woordsoort is (\S+)(?: in: "(.{5,80})"\?|\? (.{5,80}))$/, vraag:'Koppel elk vet gedrukt woord aan de woordsoort.', links:m=>`<b>${esc(m[1])}</b> in: ${esc(m[2]||m[3])}`, html:true },
    { re:/^Welk zinsdeel is ((?!de bijzin)[^?]{2,40})\? (.{5,90})$/, vraag:'Koppel elk vet gedrukt deel aan het zinsdeel.', links:m=>`<b>${esc(m[1])}</b> in: ${esc(m[2])}`, html:true },
  ];
  let n=0;
  for(const ld of LDS){
    if(ld.koppel||ld.dom==='L'||!ld.pool||!ld.pool.length) continue;
    if(typeof vormen==='function'&&vormen(ld).some(v=>v!=='mc')) continue;   // alleen leerdoelen die nog geen andere vorm hebben
    for(const P of PATRONEN){
      const paren=[], l=new Set(), r=new Set();
      for(const q of ld.pool){ const m=kaal(q.vraag).match(P.re); const g=kaal(q.goed); if(!m||!g||g.length>90||/[()]/.test(g)) continue;
        const links=P.links(m), lk=kaal(links).toLowerCase(), rk=g.toLowerCase(); if(l.has(lk)||r.has(rk)) continue; l.add(lk); r.add(rk);
        paren.push([P.html?links:esc(links),esc(g)]) }
      if(paren.length>=5){ ld.koppel=(v,rng)=>({vraag:P.vraag,paren:rng.shuffle(paren).slice(0,4)}); ld.koppelParen=paren; n++; break }
    }
  }
  if(typeof window==='undefined'||!window.document||!window.document.body) globalThis.__koppelExtra=n;
})();

// ===== Taaldidactiek: regel terug bij een fout, regelkaart als hulpmiddel, extra informatie voor de docent =====
// Bij rekenen zakt een leerling na een fout terug naar het model (strook, getallenlijn). Bij taal is dat de regel of de
// strategie: na een fout op trede 3 staat bij de volgende opgave van dat leerdoel de regel er meteen bij
// (expliciete instructie + direct toepassen). Alleen bij oefenen, niet in toetsen.
function modelSteun(it){
  try{
    if(!SES||SES.soort!=='oefen'||it.trede!==3||it.bron==='spiegel') return '';
    const x=ldS(it.ld); if(!(x.frij>=1)) return '';
    return `<div class="uitlegblok modelsteun"><span class="eyebrow">Vorige keer ging het mis · denk aan de regel</span><p>${LD[it.ld].uitleg}</p></div>`;
  }catch(e){ return '' }
}
// Leerdoelen waarbij snelheid ertoe doet (automatiseren): woorden vlot lezen en veelvoorkomende werkwoordvormen.
const AUTOMATISEREN = [];
function didactiekLabels(){ LDS.forEach(ld=>{ if(AUTOMATISEREN.includes(ld.id)||ld.auto) ld.auto=true }) }
// ----- regelkaart (Protocol Leesproblemen en Dyslexie: spellingregels als hulpmiddel). Aan te zetten bij Account. -----
// Alleen bij oefenen; in toetsen niet. Gebruik wordt bij de opgave bewaard.
const REGELKAART = {
  klanken:['Korte klank: a e i o u (kat, pen, vis, bos, bus). Lange klank: aa ee oo uu (maan, been, boom, muur).','Tweetekenklanken: ie, oe, eu, ui, ei/ij, au/ou. Eén klank, twee letters.','Aan het eind van een woord hoor je /t/ of /p/, maar soms schrijf je d of b: hond (honden), krab (krabben). Maak het woord langer.'],
  regels:['Klinkt de klank lang aan het eind van een klankgroep? Dan één letter: ma-nen, bo-men.','Korte klank in een gesloten klankgroep: medeklinker dubbel als er een klinker volgt: bak-ken, pet-ten.','ei of ij, au of ou: dat moet je onthouden (de ij is de "lange ij"). Twijfel? Zoek het op.','-ig klinkt als /ug/ (aardig), -lijk klinkt als /luk/ (eerlijk).'],
  werkwoorden:['Tegenwoordige tijd: ik → stam (ik loop, ik word). Jij/je, hij, zij, het, u → stam + t (jij loopt, hij wordt). Staat jij/je achter de persoonsvorm? Dan géén t (loop jij, word je).','Verleden tijd van zwakke werkwoorden: zit de laatste letter van de stam in \'t kofschip (t k f s ch p)? Dan -te(n), anders -de(n): fietste, woonde.','Voltooid deelwoord: ge + stam + t of d (zelfde kofschip-regel): gefietst, gewoond. Verleng het woord als bijvoeglijk naamwoord: de gefietste route, het verhuisde gezin.','Stam die al op t eindigt (zetten): geen extra t (hij zet). Stam op d: wel een t erachter (hij wordt, hij vindt).'],
  leestekens:['Hoofdletter: aan het begin van een zin, bij namen van mensen, plaatsen, landen, dagen? Nee: dagen en maanden met kleine letter.','Punt aan het eind van een mededeling, vraagteken bij een vraag, uitroepteken bij een uitroep of bevel.','Komma tussen twee hoofdzinnen of tussen een bijzin en een hoofdzin; bij een opsomming tussen de delen (niet voor "en").','Aanhalingstekens om wat iemand letterlijk zegt: Ze zei: "Ik kom morgen."'],
  leenwoorden:['Meervoud op -s na een lange klinker aan het eind: auto\'s, pyjama\'s (met apostrof). Na een stomme e geen apostrof: tafels.','Trema als twee klinkers apart klinken: ruïne, geïnteresseerd.','Tussen-n: schrijf -en- als het eerste deel alleen een meervoud op -en heeft: pannenkoek (pannen), boekenkast (boeken). Uitzonderingen: als er maar één van is (zonnebril, Koninginnedag) of als er geen meervoud is (rijstebrij). Twijfel? Kijk op woordenlijst.org.'],
  letterlijk:['Lees eerst de vraag. Zoek in de tekst het stuk waar het over gaat. Lees dat stuk nog eens precies.'],
  afleiden:['Het staat er niet letterlijk. Zoek aanwijzingen in de tekst en combineer ze met wat je al weet.'],
  hoofdzaak:['Onderwerp = waar gaat de tekst over (een paar woorden). Hoofdgedachte = wat is het belangrijkste dat de schrijver erover zegt (een hele zin).','Kijk naar titel, eerste en laatste alinea en de kernzinnen (vaak de eerste zin van een alinea).'],
  verbanden:['Verwijswoorden (hij, die, dat, dit, daar, deze) verwijzen naar iets wat eerder genoemd is. Zoek terug.','Signaalwoorden: opsomming (ook, bovendien), tegenstelling (maar, echter), oorzaak-gevolg (daardoor, doordat), reden (want, omdat), conclusie (dus, kortom), voorbeeld (bijvoorbeeld).'],
  kritisch:['Feit = te controleren. Mening = wat iemand vindt (vaak met: vind, denk, mooi, beter, moeten).','Standpunt = de mening die de schrijver verdedigt. Argument = de reden waarom.','Tekstdoel: informeren, overtuigen, amuseren of aanzetten tot handelen (instrueren).'],
  fictie:['Personage, plaats en tijd: wie, waar, wanneer? Verhaalopbouw: begin, probleem, hoogtepunt, afloop.','Verteller: ik-verteller (weet alleen wat de ik weet), hij/zij-verteller, alwetend. De verteller is niet de schrijver.','Thema = abstract (rouw, vriendschap). Motief = terugkerend element. Stijlmiddelen: vergelijking (als), metafoor (zonder als), personificatie.'],
  zinsbouw:['Een zin begint met een hoofdletter en eindigt met een punt, vraagteken of uitroepteken.','Hoofdzin: kan alleen staan. Bijzin: begint vaak met een voegwoord (omdat, als, dat, die) en de persoonsvorm staat achteraan.'],
  woordsoorten:['Zelfstandig naamwoord: de/het ervoor. Werkwoord: wat je doet of wat er gebeurt. Bijvoeglijk naamwoord: zegt iets over een zelfstandig naamwoord (het rode huis).','Lidwoorden: de, het, een. Voornaamwoorden: ik, jij, mijn, die, dat, deze.'],
  zinsdelen:['Persoonsvorm: verander de tijd (de pv verandert mee) of maak er een vraag van (de pv komt vooraan).','Onderwerp: wie of wat + persoonsvorm? Lijdend voorwerp: wie of wat + gezegde + onderwerp? Meewerkend voorwerp: aan/voor wie?'],
  formuleren:['Dubbelop: twee keer hetzelfde zeggen (oude grijsaard, samen met elkaar). Schrap het dubbele.','Verwijzing: "die" bij de-woorden en meervoud, "dat" bij het-woorden. "Hun" alleen als bezit of meewerkend voorwerp, nooit als onderwerp.'],
  schrijven:['Plan: voor wie schrijf je (publiek), waarom (doel), wat (inhoud), in welke volgorde (opbouw)?','Een alinea = één deelonderwerp. Vaak begint hij met een kernzin.'],
};
function regelkaartKnop(it){
  if(!S.regelkaart||!SES||SES.soort!=='oefen'||!REGELKAART[it.sub]) return '';
  return `<button class="rmknop" onclick="toonRegelkaart()" title="Regelkaart">📋 Regelkaart</button>`;
}
function toonRegelkaart(){
  const el=$('#rekenmachine'); if(!el) return; if(!el.hidden&&el.dataset.soort==='rk'){ el.hidden=true; return }
  const it=Q&&Q.it; if(!it) return; it.rkGebruikt=true;
  el.dataset.soort='rk'; el.hidden=false;
  el.innerHTML=`<div class="kaart tafelkaart regelkaart"><div class="mkop"><b>Regelkaart · ${esc(subVan(it.dom,it.sub).naam)}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div><ul>${REGELKAART[it.sub].map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`;
}
function zetRegelkaart(aan){ S.regelkaart=aan; bewaar(); melding(aan?'De regelkaart staat aan bij het oefenen.':'De regelkaart staat uit.'); if(scherm==='account') go('account') }
// ----- docent: vastgelopen, opdrachten, hulpmiddelen -----
function docentExtraHtml(){
  const op=Object.entries(S.opdr||{}); const opd=op.length?`<p class="klein"><b>Opdrachten:</b> ${op.map(([k,v])=>`${v.g} van ${v.n} goed (${datumKort(v.u)})`).join(' · ')}</p>`:'';
  const vast=S.vast&&Object.keys(S.vast).length?`<p class="klein"><b>Vastgelopen op:</b> ${Object.entries(S.vast).map(([n,t])=>`Niveau ${n} (${datumKort(t)})`).join(', ')}</p>`:'';
  const hulp=(S.regelkaart||S.rustig||S.leessteun)?`<p class="klein"><b>Hulpmiddelen aan:</b> ${[S.leessteun?'dyslexiemodus':'',S.regelkaart?'regelkaart':'',S.rustig?'rustige modus':'',extraTijd()?'50% extra tijd bij toetsen':''].filter(x=>x).join(', ')}</p>`:'';
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&ldS(l.id).b<50);
  const per={}; zwak.forEach(l=>{ per[l.dom]=(per[l.dom]||0)+1 });
  const tip=zwak.length?`<p class="klein"><b>Lastige leerdoelen op dit niveau:</b> ${Object.entries(per).map(([k,v])=>`${DOM[k].kort} ${v}`).join(' · ')}.${per.L>=2?' Tip: modelleer hardop hoe je een leesvraag aanpakt (vraag lezen, terugzoeken, aanwijzingen combineren).':''}${per.S>=2?' Tip: herhaal kort de regel of het stappenplan en laat 5 woorden direct toepassen.':''}</p>`:'';
  return tip+opd+vast+hulp;
}
didactiekLabels();

// ===== Dyslexiemodus en dyscalculiemodus =====
// Twee neutrale schakelaars per kind: S.leessteun (dyslexiemodus) en S.rekensteun (dyscalculiemodus).
// De ouder zet ze aan in het portaal op op-niveau.nl (dan komen ze mee bij koppelen en opslaan), of het kind zet ze
// aan bij Account. We bewaren alleen aan of uit: geen reden, geen verklaring. Ieder kind mag ze gebruiken.
// We gebruiken alleen hulpmiddelen uit de landelijke richtlijnen voor scholen (Rijksoverheid, Protocol ERWD):
// voorlezen, meer ruimte in de tekst, extra tijd zonder klok, spelling niet meetellen buiten spelling, minder typen;
// bij rekenen ook hulpkaarten (tafelkaart, honderdveld, plaatswaarde), stap voor stap en kortere rondes.
// Bewust NIET: een speciaal dyslexielettertype (onderzoek: helpt niet) en een leesliniaal (geen bewijs).
// Dit bestand is in Rekenen en Taal hetzelfde; alleen HULP_VAK verschilt per app.
const HULP_VAK = 'taal';
const leesSteun = () => !!(typeof S !== 'undefined' && S && S.leessteun);
const rekenSteun = () => !!(typeof S !== 'undefined' && S && S.rekensteun);
const extraTijd = () => !!(typeof S !== 'undefined' && S && (S.rustig || S.leessteun || S.rekensteun));
// Per vak alleen wat in dat vak echt gebeurt (zo staat het ook in het ouderportaal).
const HULP_LEES = {
  rekenen: ['De vraag en de antwoorden worden vanzelf voorgelezen.', 'Meer ruimte tussen letters, woorden en regels.', '50% extra tijd bij toetsen. De klok staat standaard uit.', 'Een rustig scherm zonder bewegende plaatjes.'],
  taal: ['De vraag en de antwoorden worden vanzelf voorgelezen.', 'Meer ruimte tussen letters, woorden en regels.', '50% extra tijd bij toetsen. De klok staat standaard uit.', 'Bij Lezen en Woordenschat telt een kleine spelfout niet mee. Bij Spelling wel.', 'Een rustig scherm zonder bewegende plaatjes.'],
};
const HULP_TEKST = {
  leessteun: { naam: 'Dyslexiemodus', sub: 'extra leessteun', punten: HULP_LEES[HULP_VAK] || HULP_LEES.taal },
  rekensteun: { naam: 'Dyscalculiemodus', sub: 'extra rekensteun', alleen: 'rekenen', punten: [
    '50% extra tijd bij toetsen. De klok staat standaard uit.',
    'Hulpkaarten die je altijd kunt openen: tafelkaart, honderdveld en plaatswaarde.',
    'Getallen krijgen een kleur per plaats: eenheden, tientallen, honderdtallen, duizendtallen.',
    'Vaker eerst een voorbeeld, daarna de som in stapjes.',
    'Kortere rondes en vaker herhalen.'] },
};
function hulpstandToepassen() {
  if (typeof document === 'undefined' || !document.body) return;
  document.body.classList.toggle('leessteun', leesSteun());
  document.body.classList.toggle('rekensteun', rekenSteun());
  document.body.classList.toggle('rustig', !!(S && S.rustig) || leesSteun() || rekenSteun());
}
function zetSteun(veld, aan) {
  if (!S || !HULP_TEKST[veld]) return;
  S[veld] = !!aan; bewaar(); hulpstandToepassen();
  melding(HULP_TEKST[veld].naam + (aan ? ' staat aan.' : ' staat uit.'));
  if (typeof scherm !== 'undefined' && scherm === 'account') go('account');
}
// Stand uit het ouderportaal. Alleen overnemen als de ouder iets veranderde: zet het kind zelf iets om,
// dan blijft dat staan tot de ouder het in het portaal weer wijzigt.
function steunVanServer(st) {
  if (!S || !st || typeof st !== 'object') return;
  const was = S.steunSrv || {}; let anders = false;
  for (const [k, veld] of [['lezen', 'leessteun'], ['rekenen', 'rekensteun']]) {
    if (typeof st[k] === 'boolean' && st[k] !== was[k]) { if (!!S[veld] !== st[k]) anders = true; S[veld] = st[k]; }
  }
  S.steunSrv = { lezen: !!st.lezen, rekenen: !!st.rekenen };
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (anders) hulpstandToepassen();
}
function steunKaart() {
  const blok = veld => { const t = HULP_TEKST[veld], aan = !!S[veld];
    return `<div class="steunblok"><label class="steunvink"><input type="checkbox" ${aan ? 'checked' : ''} onchange="zetSteun('${veld}',this.checked)"> <b>${t.naam}</b> <span class="zacht">(${t.sub})</span></label>
     <ul class="klein">${t.punten.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`; };
  return `<div class="kaart steunkaart"><h2 style="margin-top:0">Extra steun</h2>
   ${Object.keys(HULP_TEKST).filter(v => !HULP_TEKST[v].alleen || HULP_TEKST[v].alleen === HULP_VAK).map(blok).join('')}
   <p class="klein zacht">Deze hulpmiddelen komen uit de landelijke richtlijnen voor scholen. Je hebt geen verklaring nodig. We bewaren alleen of het aan is.${S.gezin ? ' Je ouder kan het ook aanzetten op op-niveau.nl.' : ''}</p></div>`;
}

// ---------- dyslexiemodus: vanzelf voorlezen ----------
// Na het tonen van een opgave lezen we die vanzelf voor (de knop Lees voor blijft om opnieuw te luisteren of te stoppen).
function steunNaRender() {
  if (leesSteun() && typeof voorlezen === 'function') setTimeout(() => { try { if (!bezigMetVoorlezen() && document.querySelector('#qbody')) voorlezen(); } catch (e) {} }, 350);
  if (rekenSteun() && HULP_VAK === 'rekenen') try { plaatswaardeKleuren(document.querySelector('#qbody')); } catch (e) {}
}

// ---------- dyscalculiemodus: kleur per plaatswaarde ----------
// Hele getallen van 10 tot en met 9.999 krijgen per cijfer een vaste kleur (E, T, H, D). Kommagetallen en
// getallen in invulvakken, figuren en formules blijven zoals ze zijn. De tekst zelf verandert niet (voorlezen klopt).
const PW_RE = /(^|[^\d.,])(\d\.\d{3}|\d{2,4})(?![\d]|[.,]\d)/g;
function plaatswaardeKleuren(root) {
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n =>
    n.parentElement && !n.parentElement.closest('svg,input,textarea,select,button,.pw,.formule,.katex,code') && /\d{2}/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const lijst = []; while (w.nextNode()) lijst.push(w.currentNode);
  for (const n of lijst) {
    const t = n.nodeValue; if (!PW_RE.test(t)) continue; PW_RE.lastIndex = 0;
    const f = document.createDocumentFragment(); let i = 0, m;
    while ((m = PW_RE.exec(t))) {
      const start = m.index + m[1].length, getal = m[2], cijfers = getal.replace('.', '');
      if (+cijfers > 9999) continue;
      f.append(t.slice(i, start));
      const s = document.createElement('span'); s.className = 'pw';
      let pos = cijfers.length;
      for (const c of getal) { if (c === '.') { s.append('.'); continue; } pos--; const d = document.createElement('span'); d.className = 'pw' + pos; d.textContent = c; s.append(d); }
      f.append(s); i = start + getal.length;
    }
    if (!i) continue;
    f.append(t.slice(i)); n.replaceWith(f);
  }
}

// ---------- dyscalculiemodus: hulpkaarten ----------
function toonHulpkaart(soort) {
  const el = $('#rekenmachine'); if (!el) return;
  if (!el.hidden && el.dataset.kaart === soort) { el.hidden = true; return; }
  el.hidden = false; el.dataset.kaart = soort; el.dataset.soort = 'hk';
  if (typeof Q !== 'undefined' && Q && Q.it) Q.it.tkGebruikt = true;
  const tabs = rekenSteun() ? `<div class="hktabs">${[['tafel', 'Tafels'], ['honderd', 'Honderdveld'], ['plaats', 'Plaatswaarde']].map(([k, t]) => `<button class="knop klein ${k === soort ? '' : 'zacht'}" onclick="toonHulpkaart('${k}')">${t}</button>`).join('')}</div>` : '';
  let inhoud = '';
  if (soort === 'honderd') inhoud = `<div class="tabelwrap"><table class="honderdveld"><tbody>${[...Array(10)].map((_, r) => `<tr>${[...Array(10)].map((_, k) => { const g = r * 10 + k + 1; return `<td class="${g % 10 === 0 ? 'tien' : ''}">${g}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  else if (soort === 'plaats') inhoud = `<table class="plaatskaart"><thead><tr><th class="pw3">D</th><th class="pw2">H</th><th class="pw1">T</th><th class="pw0">E</th></tr></thead><tbody>
     <tr><td class="pw3">duizendtallen</td><td class="pw2">honderdtallen</td><td class="pw1">tientallen</td><td class="pw0">eenheden</td></tr>
     <tr><td class="pw3">1000</td><td class="pw2">100</td><td class="pw1">10</td><td class="pw0">1</td></tr>
     <tr><td class="pw3">3</td><td class="pw2">4</td><td class="pw1">0</td><td class="pw0">7</td></tr></tbody></table>
     <p class="klein">Voorbeeld: <span class="pw"><span class="pw3">3</span>.<span class="pw2">4</span><span class="pw1">0</span><span class="pw0">7</span></span> = 3 duizendtallen, 4 honderdtallen, 0 tientallen en 7 eenheden.</p>`;
  else inhoud = `<div class="tabelwrap"><table><thead><tr><th>×</th>${[...Array(10)].map((_, j) => `<th>${j + 1}</th>`).join('')}</tr></thead><tbody>${[...Array(10)].map((_, i) => `<tr><th>${i + 1}</th>${[...Array(10)].map((_, j) => `<td>${(i + 1) * (j + 1)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  el.innerHTML = `<div class="kaart tafelkaart"><div class="mkop"><b>${rekenSteun() ? 'Hulpkaart' : 'Tafelkaart'}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div>${tabs}${inhoud}</div>`;
}

// ===== Opdracht van de docent: een leerdoel, domein of niveau klaarzetten voor de klas, met einddatum =====
// De opdracht komt via de klasinstelling van de server mee (S.klasinst.opdracht). De leerling ziet hem bovenaan
// het dashboard tot en met de einddatum; de voortgang staat in S.opdr (zichtbaar in het leerlingdetail van de docent).
function opdrachtNu(){
  const o=S&&S.klasinst&&S.klasinst.opdracht; if(!o||!o.niv) return null;
  if(o.tot&&vandaag()>o.tot) return null;
  if(o.ld&&!LD[o.ld]) return null;
  return o;
}
const opdrachtSleutel = o => String(o.gemaakt||o.titel);
function opdrachtVoortgang(o){ return (S.opdr||{})[opdrachtSleutel(o)]||{n:0,g:0} }
function opdrachtKaart(){
  const o=opdrachtNu(); if(!o) return '';
  const v=opdrachtVoortgang(o); const klaar=v.n>=o.n;
  return `<div class="kaart opdracht"><span class="eyebrow" style="color:var(--knop)">Opdracht van je docent${o.tot?' · tot en met '+new Date(o.tot+'T12:00').toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'}):''}</span>
    <h3 style="margin:6px 0">${esc(o.titel)}</h3><p class="zacht klein">${klaar?`Klaar: ${v.g} van de ${v.n} goed.`:`${Math.min(v.n,o.n)} van de ${o.n} opgaven gemaakt.`}</p>
    <button class="knop ${klaar?'zacht':''}" onclick="startOpdracht()">${klaar?'Nog een keer oefenen':v.n?'Verder met de opdracht':'Start de opdracht'}</button></div>`;
}
function startOpdracht(){
  const o=opdrachtNu(); if(!o) return go('home');
  const modus=o.ld?'ld':o.dom?'domein':'slim';
  startOefen({modus,niv:o.niv,dom:o.dom,ld:o.ld,opdracht:opdrachtSleutel(o),n:o.n});
}
// na elke oefensessie: telt de sessie mee voor de opdracht?
function opdrachtBijwerken(){
  if(!SES||!SES.ctx||!SES.ctx.opdracht) return;
  const k=SES.ctx.opdracht; const oud=(S.opdr||{})[k]||{n:0,g:0};
  S.opdr=Object.assign({},S.opdr||{},{[k]:{n:oud.n+SES.res.length,g:oud.g+SES.res.filter(x=>x).length,u:Date.now()}});
  bewaar();
}

// ===== Schermen voor de leerling =====
// Foto's: Unsplash (gratis te gebruiken onder de Unsplash-licentie)
const FOTO={start:'1481627834876-b7833e8f5570',L:'1512820790803-83ca734da794',W:'1457369804613-52c61a468e7d',S:'1455390582262-044cdead277a',Z:'1434030216411-0b793f4b4173',
  toets:'1606326608606-aa0b62935f2b',instap:'1522202176988-66273c2fd55f',fouten:'1456513080510-7bf3a84b82f8',niveaus:'1497633762265-9d179a990aa6'};
// Paginakoppen zijn laag (210–260 px): dan vragen we ook een lage foto op, dat scheelt ongeveer de helft aan downloaden.
// foto niet breder laden dan het scherm (een Chromebook van 1366 px hoeft geen foto van 1800 px)
const fotoMaat=w=>{ try{ return Math.max(600,Math.min(w,Math.ceil((innerWidth||w)*(devicePixelRatio||1)/200)*200)) }catch(e){ return w } };
const foto=(k,w=1400,h=w===1400?560:0)=>FOTO[k]?`background-image:url('https://images.unsplash.com/photo-${FOTO[k]}?w=${fotoMaat(w)}${h?'&h='+Math.round(h*fotoMaat(w)/w):''}&q=60&auto=format&fit=crop')`:'';
const VOET=()=>`<footer class="voettekst"><div class="in"><img class="voetmerk" src="huisstijl/logo/woordmerk-algemeen-licht.svg" alt="Op Niveau" width="150" height="44"><span>© 2026 Op Niveau${typeof STEM!=='undefined'&&STEM.actief?' · Voorleesstem: ElevenLabs':''}</span><nav class="voetlinks" aria-label="Voettekst"><a href="https://op-niveau.nl/prijzen.html">Prijzen</a><a href="https://op-niveau.nl/contact.html">Contact</a><a href="https://op-niveau.nl/privacy.html">Privacy</a><a href="https://op-niveau.nl/voorwaarden.html">Voorwaarden</a></nav>${voetSociaal()}</div></footer>`;
// socialemediaknoppen (src/sociaal.js), niet in de schoolomgeving: daar alleen de app zelf
const voetSociaal=()=>((typeof SCHOOL!=='undefined'&&SCHOOL)||(typeof S!=='undefined'&&S&&S.pilot)||(typeof schoolthema==='function'&&schoolthema()))?'':sociaalKnoppen();

let scherm='welkom', param={};
function go(naam,p={}){
  if(typeof gezinBlok==='function') naam=gezinBlok(naam);   // ouderabonnement verlopen: alleen het pauzescherm
  if(naam!=='quiz') oefenActief=false;
  try{ if(typeof stopVoorlezen==='function') stopVoorlezen() }catch(e){}
  scherm=naam; param=p; document.body.dataset.scherm=naam;
  { const n=(naam==='quiz'&&typeof Q!=='undefined'&&Q&&Q.it)?Q.it.niv:(S&&S.niv)||0; document.body.dataset.fase=!n?'':n<=2?'jong':n<=4?'midden':n<=6?'po':'vo' }   // vormgeving past zich aan het niveau aan
  const f=SCHERMEN[naam]||SCHERMEN.home; $('#app').innerHTML=f(p); menu(); profiel(); window.scrollTo(0,0);
  if(naam==='quiz') naRender();
  try{ toegankelijk($('#app')) }catch(e){}
  try{ geschiedenis(naam,p) }catch(e){}   // terugknop van de browser (terug.js)
  if(typeof opnKnop==='function') opnKnop(naam, naam==='welkom');   // winkel-app (opnapp.js)
}
// Toegankelijkheid na elke render: figuren krijgen een tekstalternatief (de teksten en getallen uit de figuur),
// feedback wordt voorgelezen door schermlezers (aria-live), invoervakken en icoonknoppen krijgen een naam.
function figuurLabel(svg){
  if(svg.getAttribute('aria-label')||svg.getAttribute('aria-hidden')==='true') return;
  const t=[...svg.querySelectorAll('text')].map(x=>x.textContent.trim()).filter(Boolean);
  svg.setAttribute('role','img'); svg.setAttribute('aria-label',t.length?'Figuur met de teksten: '+t.slice(0,30).join(', '):'Figuur bij de opgave');
}
function toegankelijk(root){
  if(!root) return;
  $$('.figuur svg, .model svg',root).forEach(figuurLabel);
  const fb=$('#qfb',root); if(fb){ fb.setAttribute('aria-live','polite'); fb.setAttribute('role','status') }
  $$('input:not([aria-label]):not([id^="r"]), select:not([aria-label]), textarea:not([aria-label])',root).forEach(x=>{ if(!x.labels||!x.labels.length) x.setAttribute('aria-label',x.id==='antw'?'Jouw antwoord':x.id==='eenh'?'Eenheid':x.placeholder||'Invulvak') });
  $$('button',root).forEach(b=>{ if(!b.getAttribute('aria-label')&&b.title&&!/[A-Za-z]{3}/.test(b.textContent)) b.setAttribute('aria-label',b.title) });
}
// menu voor bezoekers die niet ingelogd zijn: hetzelfde als op op-niveau.nl
const OPEN_MENU=()=>`<a href="https://op-niveau.nl/#apps">De apps</a><a href="#zo-werkt-het" onclick="vpNaar('zo-werkt-het');return false">Zo werkt het</a><a href="https://op-niveau.nl/prijzen.html">Prijzen</a><a href="https://op-niveau.nl/#scholen">Voor scholen</a>`;
function menu(){
  const m=$('#menu'); if(!m) return;
  const om=$('#opmenu'); if(om) om.innerHTML=(!S||!S.naam)&&!(typeof SCHOOL!=='undefined'&&SCHOOL)?OPEN_MENU():'';
  if(!S||!S.naam){ m.innerHTML=''; return }
  if(!S.niv){ m.innerHTML=''; return }
  const items=[['home','Dashboard'],['niveaus','Niveaus'],['planning','Planning'],['fouten','Foutenbank'],['oefentoets','Oefentoets'],['ouders','Ouders'],['account','Account']];
  if(DEV) items.push(['dev','🛠 Ontwikkelaar']);
  m.innerHTML=items.map(([k,t])=>`<button class="${scherm===k||(k==='home'&&scherm==='domein')?'aan':''}" onclick="go('${k}')">${t}</button>`).join('')+
    `<button onclick="go('docentLogin')" style="margin-left:auto">Docent</button>`;
}
function profiel(){
  const p=$('#profiel'); if(!p) return;
  if(!S||!S.naam){ p.innerHTML=(['docentLogin','gezinKoppel'].includes(scherm)?'':`<a class="vpnavlink" href="https://op-niveau.nl/account.html">Inloggen</a><a class="knop klein vpinlogknop" href="https://op-niveau.nl/account.html?aanmelden=1">Aanmelden</a>`); return }
  p.innerHTML=`<span id="syncStatus">${syncLabel()}</span><button class="profiel" onclick="go('account')"><span class="avatar">${esc(S.naam.trim()[0]||'?').toUpperCase()}</span><span>${esc(S.naam.split(' ')[0])}${S.niv?' · Niveau '+S.niv:''}</span></button>`;
}
function melding(t,ms=3500){ const d=document.createElement('div'); d.className='melding'; d.innerHTML=t; document.body.appendChild(d); setTimeout(()=>d.remove(),ms) }
const balk=(b,k)=>`<div class="balk"><i style="width:${Math.max(0,Math.min(100,b))}%;${k?`background:${k}`:''}"></i></div>`;

// ---------- account ----------
function klasSelect(id,gekozen=''){ const opt=k=>`<option ${k===gekozen?'selected':''}>${esc(k)}</option>`;
  return `<select id="${id}"><option value="" disabled ${gekozen?'':'selected'}>Kies…</option><optgroup label="Basisschool">${GROEPEN.map(opt).join('')}</optgroup>${SCHOOLTYPEN.map(t=>`<optgroup label="${t.id}">${KLASSEN.filter(k=>k.endsWith(' '+t.id)).map(opt).join('')}</optgroup>`).join('')}</select>` }
async function nieuwAccount(){
  const naam=$('#wNaam').value.trim().replace(/\s+/g,' '), klas=$('#wKlas').value;
  if(!KLASSEN.includes(klas)){ melding('Kies je groep of klas.'); return }
  if(naam.length<3||!naam.includes(' ')){ melding('Vul je voor- én achternaam in.'); return }
  const inschrijfcode=($('#wCode')&&$('#wCode').value||'').trim();
  if(serverModus()&&inschrijfcode.length<6){ melding('Vul de inschrijfcode in. Die krijg je van je leerkracht of via Contact onderaan de pagina.'); return }
  const btn=$('#wMaak'); btn.disabled=true; btn.textContent='Bezig…';
  S=nieuweStaat(); S.naam=naam; S.klas=klas;
  if(serverModus()){
    try{ const j=await api('nieuw2',{naam,klas,inschrijfcode}); S.id=j.id; S.code=j.code; S.klasinst=j.klasinst; bewaar(false); go('code'); return }
    catch(e){ btn.disabled=false; btn.textContent='Account maken'; melding('Account maken lukte niet: '+esc(e.message)+'. Controleer je internet.'); S=null; return }
  }
  S.id='LOKAAL-'+Math.random().toString(36).slice(2,6).toUpperCase(); bewaar(false); go('instapIntro');
}
// demo: proberen zonder account, er gaat niets naar de server
function demoStart(){ S=nieuweStaat(); Object.assign(S,{id:'DEMO-'+Math.random().toString(36).slice(2,6).toUpperCase(),code:'DEMO',naam:'Demo',klas:'groep 7',demo:true,demoTot:Date.now()+36e5}); bewaar(false); melding('Demo: er gaat niets naar de server. Log als docent in met de code DEMO voor een voorbeeld van het docentendashboard.',7000); go('instapIntro');
}
async function herstelAccount(){
  const id=$('#hId').value.trim().toUpperCase(), code=$('#hCode').value.trim();
  if(!id||code.length!==6){ melding('Vul je leerling-ID en je herstelcode van 6 cijfers in.'); return }
  try{ const j=await api('herstel2',{id,code}); S=Object.assign(nieuweStaat(),migreer(j.staat)); S.id=id; S.code=code; S.klasinst=j.klasinst; bewaar(false); melding('Welkom terug, '+esc(S.naam.split(' ')[0])+'!'); go(S.niv?'home':'instapIntro') }
  catch(e){ melding(esc(e.message)) }
}
function kiesKlas(){ const k=$('#kKlas').value; if(!KLASSEN.includes(k)){ melding('Kies je groep of klas.'); return } S.klas=k; S.klasU=Date.now(); bewaar(); go(S.niv?'home':'instapIntro') }
function uitloggen(){ if(!confirm(S&&S.gezin?'Weet je zeker dat je dit apparaat wilt ontkoppelen? Je voortgang blijft bewaard; met een nieuwe koppelcode van je ouder ga je verder.':'Weet je zeker dat je wilt uitloggen? Schrijf eerst je leerling-ID en herstelcode op.')) return; sync().finally(()=>{ try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-reserve');localStorage.removeItem(OUTBOX);localStorage.removeItem(SYNC_KEY)}catch(e){} S=null; go('welkom') }) }

const SCHERMEN = {
// welkom (voorpagina) en inloggen staan in voorpagina.js
code(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart mid"><div class="groot">🔐</div>
   <h2 style="margin-top:0">Bewaar deze gegevens goed</h2><p>Hiermee haal je je voortgang terug op een andere iPad of als de app gewist is. <b>Maak nu een screenshot.</b></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id)}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code)}</div>
   <p class="zacht" style="font-size:14px">Je vindt ze later ook onder Account. Je docent kan ze ook opzoeken.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S.niv?'home':'instapIntro')">Ik heb een screenshot gemaakt</button></div></div></div>`;
},
instapIntro(){
  const opnieuw=!!S.plaatsing;
  return `<section class="foto paginakop" style="${foto('instap')};border-radius:0;min-height:260px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Instaptoets</span><h1>${opnieuw?'Instaptoets opnieuw maken':'Eerst kijken wat je al kunt'}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Deze toets bepaalt op welk niveau je begint. Je krijgt ${INSTAP_N} opgaven uit de vier domeinen: <b>Lezen</b>, <b>Woordenschat</b>, <b>Spelling</b> en <b>Grammatica en schrijven</b>. Je begint op het niveau van je klas. Na elke fout krijg je een opgave van een niveau lager, na twee goede antwoorden achter elkaar een niveau hoger. Zo vinden we precies jouw niveau.</p>
   <ul class="lijst"><li>Het duurt ongeveer 20 minuten.</li><li>Je krijgt tijdens de toets nog geen uitleg. Dat komt daarna, bij het oefenen.</li><li>Kies bij elk antwoord <b>Zeker (!)</b> of <b>Gok (?)</b>. Wees eerlijk: een goed gegokt antwoord telt maar half, zo kom je niet te hoog uit.</li><li>Lees elke vraag en elke tekst rustig. Bij een dictee hoor je het woord met 🔊.</li></ul>
   ${opnieuw?'<p class="zacht">Je huidige niveau wordt vervangen door de uitslag van deze toets. Je oefenvoortgang blijft bewaard.</p>':''}
   <div class="voet"><button class="knop groot" onclick="startInstap()">Start de instaptoets</button></div></div></div>`;
},
home(){
  if(!S.niv) return SCHERMEN.instapIntro();
  const n=S.niv, N=NIVEAUS[n-1]; const totaal=nivB(n);
  const due=fbDue().length, open=fbOpen().length, zf=fbOpen().filter(([k,f])=>f.zf).length;
  const omlaagNu = S.omlaagMelding; if(omlaagNu){ S.omlaagMelding=false; bewaar(false) }
  const domKaart=d=>{ const b=domB(n,d.id), st=domStatus(n,d.id), med=medaille(b), ap=aandachtspunten(n,d.id);
    return `<div class="domkaart" style="--k:${d.k}"><div class="dkkop"><h3>${esc(d.naam)} <span>${b}%</span></h3>${med?`<span class="med" title="${med.n}">${med.e}</span>`:''}</div>
      <div class="dkbody">${donutSvg(b,d.k)}<div><small class="ap">Aandachtspunten</small>${ap.length?`<ul class="aplijst">${ap.map(x=>`<li><button onclick="startOefen({modus:'sub',dom:'${d.id}',sub:'${x.s.id}'})">${esc(x.s.naam)}</button></li>`).join('')}</ul>`:`<p class="zacht klein">${st==='beheerst'?'Dit domein is beheerst.':'Geen: alles staat op zilver.'}</p>`}
      ${st==='check'?'<span class="status check">Klaar voor de check</span>':st==='herkansing'?'<span class="status herk">Terug naar oefenen</span>':''}</div></div>
      <div class="dkvoet"><button class="knop klein" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="go('domein',{dom:'${d.id}'})">Bekijk je voortgang</button><button class="knop zacht klein" onclick="startOefen({modus:'domein',dom:'${d.id}'})">Oefen</button></div></div>` };
  const toets = S.diplomas[n] ? `<p>Je hebt de taaltoets van Niveau ${n} gehaald. 🎓</p>` :
    toetsOpen(n) ? `<p>Alle domeinen staan op 80% of hoger. Je mag de taaltoets van Niveau ${n} maken.</p><button class="knop vol" onclick="go('toetsIntro',{niv:${n}})">Start de taaltoets</button>` :
    `<p class="zacht klein">De taaltoets van Niveau ${n} gaat open als alle vier de domeinen op 80% staan.</p>${DOMEINEN.map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(n,d.id),d.k)}<b>${domB(n,d.id)}%</b></div>`).join('')}`;
  return `<section class="foto niveaukop" style="${foto('start',1800)}"><div class="in">
     <div><span class="eyebrow">Niveau ${n} · ${esc(N.ref)}</span><h1>Hallo ${esc(S.naam.trim().split(/\s+/)[0])}!</h1><p><b class="niveautitel">${esc(N.titel)}</b><br>${esc(N.sub)}</p>
     <div class="ladder">${NIVEAUS.map(x=>`<span class="${x.n<n||S.diplomas[x.n]?'af':x.n===n?'nu':''}" title="Niveau ${x.n}">${S.diplomas[x.n]?'✓':x.n}</span>`).join('')}</div></div>
     <button class="knop groot" onclick="startOefen({modus:'slim'})">Verder oefenen</button></div></section>
   <div class="wrap">
   ${omlaagNu?`<div class="kaart melden"><b>We zijn een niveau teruggegaan.</b> De laatste opgaven op Niveau ${n+1} gingen nog lastig. Op Niveau ${n} maak je de basis eerst sterker. Haal de taaltoets van Niveau ${n} en je gaat weer omhoog.</div>`:''}
   ${opdrachtKaart()}
   <div class="gotdash">
    <aside class="kaart totaal"><h3 class="kaartkop">Totaaloverzicht</h3>
      ${ringenSvg(DOMEINEN.map(d=>({b:domB(n,d.id),k:d.k})),totaal+'%')}
      <div class="legenda">${DOMEINEN.map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div>
      <div class="cijfers"><div><span class="getal">${S.aantal||0}</span><small>opgaven</small></div><div><span class="getal">${Object.keys(S.diplomas).length}</span><small>toetsen gehaald</small></div><div><span class="getal">${Math.round((S.tijd||0)/60)}</span><small>minuten</small></div></div>
    </aside>
    <div class="domgrid">${DOMEINEN.map(domKaart).join('')}</div>
    <aside class="rechterkol">
      ${weekKaart()}
      <div class="kaart"><h3 class="kaartkop">Verder werken</h3>
        <button class="verder" onclick="startOefen({modus:'slim'})"><b>Slim oefenen</b><small>10 opgaven, precies op wat je nodig hebt</small><span>›</span></button>
        <button class="verder" onclick="startFit()"><b>Taalflits · 2 minuten</b><small>Spelling en woorden, vlot en foutloos${S.fit?` · record ${S.fit.best}`:''}</small><span>›</span></button>
        ${due?`<button class="verder rood" onclick="startOefen({modus:'fouten'})"><b>Herhaal je fouten (${due})</b><small>${zf?zf+' keer "Zeker én fout": die eerst':'Ze komen terug tot je ze 2× goed hebt'}</small><span>›</span></button>`:''}
      </div>
      ${planningKaart()}
      <div class="kaart"><h3 class="kaartkop">Jouw taaltoets</h3>${toets}</div>
      <div class="kaart"><h3 class="kaartkop">Foutenbank</h3><p class="klein" style="margin:0 0 10px">${open?`${open} onderdelen staan nog open${zf?`, waarvan ${zf} "Zeker én fout"`:''}.`:'Je foutenbank is leeg. Netjes!'}</p><button class="knop zacht klein vol" onclick="go('fouten')">Bekijk foutenbank</button></div>
      <div class="kaart"><h3 class="kaartkop">Badges</h3><div class="badges">${BADGES.map(b=>`<span class="${S.badges.includes(b.id)?'':'nee'}" title="${esc(b.naam+': '+b.uit)}">${b.e}</span>`).join('')}</div></div>
    </aside></div></div>${VOET()}`;
},
domein(p){
  const d=DOM[p.dom]; const n=p.niv||S.niv; const subs=SUBDOMEINEN[p.dom]; const b=domB(n,p.dom);
  const todo=subs.map(s=>{ const lds=ldsVan(n,p.dom,s.id); if(!lds.length) return '';
    return `<div class="todo ${p.sub===s.id?'uit':''}"><h4>${esc(s.naam)} <span>${subB(n,p.dom,s.id)}%</span></h4>${lds.map(l=>{ const x=ldS(l.id); const fase=x.tr===0?'Nog niet gestart':x.b>=DREMPEL?'Beheerst':['','Fase 1 · voorbeeld','Fase 2 · invulsom','Fase 3 · zelf doen'][x.tr];
      return `<button class="todoitem" onclick="startOefen({modus:'ld',ld:'${l.id}',niv:${n}})"><span class="vink ${x.b>=DREMPEL?'ja':x.n?'half':''}">${x.b>=DREMPEL?'✓':''}</span><span><b>${esc(l.naam)}</b><small>${fase}${x.n?` · ${Math.round(x.b)}%`:''}${x.hd?` · 📅 herhalen ${wanneerTekst(x.hd)}`:''}</small></span>${S.fb[l.id]&&!S.fb[l.id].opgelost?'<em title="In je foutenbank">!</em>':''}</button>` }).join('')}</div>` }).join('');
  const nivKeuze=`<div class="nivkeuze">${NIVEAUS.map(x=>`<button class="${x.n===n?'aan':''}" ${x.n>S.niv?'disabled':''} onclick="go('domein',{dom:'${p.dom}',niv:${x.n}})">${x.n}</button>`).join('')}</div>`;
  return `<section class="foto paginakop" style="${foto(p.dom)};border-radius:0;min-height:230px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:${d.k};display:block;margin-top:10px">Niveau ${n} · ${b}%</span><h1>${esc(d.naam)}</h1></div></section>
   <div class="wrap"><div class="domlayout">
    <div class="kaart wielkaart"><div class="wielkop"><h3 class="kaartkop">Jouw voortgang per onderdeel</h3>${nivKeuze}</div>${wielSvg(p.dom,n)}
      <div class="wiellegenda"><span><i style="background:${d.k}"></i>beheerst (80%+)</span><span><i style="background:${d.k};opacity:.62"></i>op weg (50%+)</span><span><i style="background:${d.k};opacity:.32"></i>gestart</span><span><i style="background:var(--ring-leeg)"></i>nog niet gestart</span></div>
      <p class="zacht klein mid">Binnen is Niveau 1, buiten Niveau 12. Tik op een vakje om dat onderdeel en niveau te bekijken.</p>
      <div class="voet" style="justify-content:center"><button class="knop" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="startOefen({modus:'domein',dom:'${p.dom}',niv:${n}})">Oefen ${esc(d.naam.toLowerCase())}${n!==S.niv?' (Niveau '+n+')':''}</button></div></div>
    <aside class="kaart todokaart"><h3 class="kaartkop">To do · Niveau ${n}</h3>${todo||'<p class="zacht">Geen onderdelen op dit niveau.</p>'}</aside>
   </div></div>${VOET()}`;
},
niveaus(){
  return `<section class="foto paginakop" style="${foto('niveaus')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Jouw route</span><h1>Niveau 1 tot en met 12</h1></div></section>
   <div class="wrap"><div class="levels">${NIVEAUS.map(x=>{ const dicht=x.n>S.niv; const b=dicht?0:nivB(x.n); const dip=S.diplomas[x.n];
    return `<div class="levelkaart ${dicht?'dicht':''}"><div class="boven"><span>Niveau ${x.n} · ${esc(x.ref)}</span><span>${dip?'🎓':x.n===S.niv?'📍':dicht?'🔒':''}</span></div><h3>${esc(x.titel)}</h3><p>${esc(x.sub)}</p>
     ${dicht?'':`${DOMEINEN.map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(x.n,d.id),d.k)}<b>${domB(x.n,d.id)}%</b></div>`).join('')}`}
     <div class="onder">${dicht?'<span class="zacht">Haal eerst de toets van het niveau ervoor</span>':`<button class="knop zacht klein" onclick="startOefen({modus:'slim',niv:${x.n}})">Oefen dit niveau</button>`}${dip?`<span class="zacht">${dip.score}%</span>`:''}</div></div>` }).join('')}</div>
   <p class="zacht" style="margin-top:20px">Niveau 5 oefent op 1F-niveau, Niveau 6 op 2F-niveau (streefniveau eind basisschool), Niveau 8 op 2F (eindniveau vmbo), Niveau 11 op 3F (eindniveau havo) en Niveau 12 op 4F (eindniveau vwo). Jouw doel: Niveau ${doelNiveau(S.klas)}.</p></div>${VOET()}`;
},
fouten(){
  const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].t-a[1].t));
  const opgelost=Object.entries(S.fb).filter(([k,f])=>f.opgelost&&LD[k]).length;
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Foutenbank</span><h1>Fouten zijn er om van te leren</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Elke fout komt hier terug, met een andere opgave van dezelfde soort. Na <b>2 keer achter elkaar goed</b> is hij opgelost. Bij <b>Zeker én fout</b> (je dacht dat je het wist) moet het 3 keer goed. ${opgelost?`Je hebt al ${opgelost} fouten opgelost.`:''}</p>
   ${open.length?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'fouten'})">Herhaal nu (${Math.min(10,open.length)})</button></div>`:''}
   ${open.map(([k,f])=>{ const l=LD[k]; return `<div class="rij"><span class="fbicoon ${f.zf?'zf':''}">${f.zf?'!':'?'}</span><div style="flex:1"><b>${esc(l.naam)}</b><br><small class="zacht">Niveau ${l.niv} · ${DOM[l.dom].naam} · jouw antwoord: ${esc(f.gegeven||'–')} · goed: ${esc(f.juist||'–')} · ${f.rij||0}/${f.nodig} keer goed · terug ${wanneerTekst(f.dueT||Date.now())}</small></div><button class="knop zacht klein" onclick="startOefen({modus:'ld',ld:'${k}',niv:${l.niv}})">Oefen</button></div>` }).join('')||'<p class="zacht">Er staan geen open fouten in je foutenbank.</p>'}
   </div></div>${VOET()}`;
},
klasKiezen(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Nieuw in Taal op Niveau</span><h2 style="margin-top:6px">In welke groep of klas zit je?</h2>
   <p>Taal op Niveau loopt van groep 3 tot het eindniveau van het vwo. Kies je groep of klas. Je voortgang blijft gewoon bewaard.</p>${klasSelect('kKlas',S.klas)}
   <div class="voet"><button class="knop vol" onclick="kiesKlas()">Opslaan</button></div></div></div>`;
},
account(){
  return `<div class="wrap smal"><h1>Account</h1><div class="kaart">
   ${S.gezin?`<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · thuis met ouderaccount</p>
   <p class="klein zacht">Naam en groep past je ouder aan op <a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">op-niveau.nl</a>.${S.toegang&&S.toegang.tot?' Abonnement loopt tot '+datumKort(S.toegang.tot)+'.':''}</p>`:
   `<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · <a href="#" onclick="go('klasKiezen');return false">groep of klas wijzigen</a></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id||'–')}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code||'–')}</div>`}
   <p>${syncLabel()}</p>${syncStatus==='fout'&&syncFout?`<p class="klein zacht">Reden: ${esc(syncFout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="sync().then(()=>{ go('account'); if(syncStatus==='fout') melding('Opslaan lukte niet: '+esc(syncFout),9000) })">Nu opslaan</button><button class="knop zacht" onclick="zetRustig(!S.rustig)">${S.rustig?'Rustige modus uitzetten':'Rustige modus aanzetten'}</button><button class="knop zacht" onclick="zetRegelkaart(!S.regelkaart)">${S.regelkaart?'Regelkaart uitzetten':'Regelkaart als hulpmiddel'}</button><button class="knop zacht" onclick="go('instapIntro')">Instaptoets opnieuw</button><button class="knop zacht" onclick="document.body.classList.toggle('th-nacht');S.th=document.body.classList.contains('th-nacht')?'nacht':'';bewaar(false)">Donker thema</button><button class="knop rand" onclick="uitloggen()">Uitloggen</button></div></div>${steunKaart()}${installLink()}</div>`;
},
quiz(){ return quizHtml() },
uitslag(p){ return p.html },
};

// ===================================================================
// Oefensessies, instaptoets en taaltoets (één quizscherm)
// ===================================================================
let SES=null;
function startOefen(ctx){
  ctx=Object.assign({niv:ctx.niv||S.niv},ctx);
  const titel = ctx.opdracht?'Opdracht van je docent': ctx.modus==='fouten'?'Herhaal je fouten': ctx.modus==='herhaal'?'Herhaalmomenten': ctx.modus==='ld'?LD[ctx.ld].naam : ctx.modus==='sub'?subVan(ctx.dom,ctx.sub).naam : ctx.modus==='domein'?DOM[ctx.dom].naam : 'Slim oefenen';
  SES={soort:'oefen',ctx,titel,n:ctx.modus==='fouten'?Math.min(10,Math.max(1,fbOpen().length)):ctx.modus==='herhaal'?Math.min(10,Math.max(1,herhaalNu())):ctx.n||10,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ctx.niv,d.id)),ld:{}}};
  volgendeItem();
}
function volgendeItem(){
  if(SES.i>=SES.n) return eindeSessie();
  let it;
  if(SES.soort==='oefen'){ it=volgende(Object.assign({},SES.ctx,{recent:SES.recent})); if(!it) return eindeSessie() }
  else if(SES.soort==='instap') it=SES.blok[SES.bi];
  else it=SES.items[SES.i];
  toonItem(it);
}
function toonItem(it){ Q={it,keuze:null,klaar:false,start:Date.now()}; oefenActief=true; go('quiz') }
function quizHtml(){
  const it=Q.it, ld=LD[it.ld], d=DOM[it.dom];
  const dots = `<div class="voortgang">${Array.from({length:SES.n},(_,i)=>`<i class="${i<SES.res.length?(SES.res[i]?'g':'f'):i===SES.i?'nu':''}"></i>`).join('')}</div>`;
  const label = it.bron==='spiegel'?'Spiegelvraag · zelfde regel, andere opgave':it.bron==='herhaal'?'Uit je foutenbank':it.bron==='onderhoud'?'Herhaalmoment · haal op wat je al kon':TREDE_LABEL[it.vorm];
  const fase = SES.soort==='oefen'&&it.bron!=='spiegel'&&it.bron!=='herhaal'&&it.bron!=='onderhoud'?(it.trede===1?'Fase 1':it.trede===2?'Fase 2':'Fase 3'):'';
  const tk = regelkaartKnop(it);
  const knoppen = (it.vorm==='faded1'||it.vorm==='v3') ? `<button class="knop" id="kCheck" onclick="indienen(null)">Controleer</button>`
     : `<button class="knop zekerknop" onclick="indienen(true)" title="Ik weet het zeker"><b>!</b> Zeker</button><button class="knop gokknop" onclick="indienen(false)" title="Ik gok"><b>?</b> Gok</button>`;
  return `<div class="wrap" id="qz"><div class="top"><button class="terug" onclick="stopSessie()">← Stoppen</button><h1>${esc(SES.titel)}</h1>${SES.soort==='instap'?`<span class="chip">Niveau ${it.niv}</span>`:''}${SES.soort==='toets'?`<span class="chip">Vraag ${SES.i+1} van ${SES.n}</span>`:''}</div>${dots}
   <div class="kaart" style="--k:${d.k}"><div class="qkop"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(subVan(it.dom,it.sub).naam)}</span><span class="zacht klein">${esc(label)}${fase?' · '+fase:''}</span><button class="rmknop" onclick="voorlezen()" title="Lees de opgave voor">🔊 Lees voor</button>${tk}</div>
   <div id="qbody">${leeropdrachtHtml(it)}${modelSteun(it)}${itemHtml(it)}</div>
   <div id="modelpaneel" class="modelpaneel" hidden></div>
   <div id="qfb"></div>
   <div class="voet" id="qknoppen">${knoppen}</div></div></div><div id="rekenmachine" hidden></div>`;
}
function naRender(){
  if(Q&&!Q.t0) Q.t0=Date.now();
  try{ woordenMarkeren($('#qbody')) }catch(e){}
  if(Q.it.dictee&&!Q.dicteeGehad){ Q.dicteeGehad=true; setTimeout(spreekDictee,400) }
  const a=$('#antw'); if(a&&!('ontouchstart' in window)) a.focus();
  $$('#qbody input').forEach(x=>x.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); enterGedrukt() } }));
  if(Q.it.vorm==='v3') $('#kCheck').textContent='Verder';
  if(!rendertGoed()) return opgaveOverslaan(); _overslaan=0;
  steunNaRender();
}
// Vangnet: rendert een opgave niet goed (lege kolom, onzichtbare knoppen, NaN in de tekst),
// dan krijgt de leerling een vervangende opgave in plaats van vast te lopen.
let _overslaan=0;
function rendertGoed(){
  try{ const it=Q.it, b=$('#qbody'); if(!b) return false;
    const zicht=e=>!!e&&e.getClientRects().length>0&&e.offsetWidth>0&&e.offsetHeight>0;
    if(/undefined|NaN|\[object Object\]/.test(b.textContent)) return false;
    if(it.vorm==='tik'){ const k=$$('#qbody .tikwoord'); return k.length===it.tik.woorden.length&&k.every(zicht) }
    if(it.vorm==='koppel'){ const k=$$('#qbody .kp'); return k.length===2*it.paren.length&&k.every(zicht) }
    if(it.vorm==='mc'||it.vorm==='faded1'){ const o=$$('#qbody .optie'); return o.length>=2&&o.every(zicht) }
    if(it.vorm==='open'||it.vorm==='faded2'){ const i=$$('#qbody input'); return !i.length||i.some(zicht) }
    return true }catch(e){ return true }
}
function opgaveOverslaan(){
  const it=Q.it; _overslaan++;
  try{ if(typeof SJ!=='undefined'&&SJ.blok&&!SJ.blok.includes(it.ld+'|'+it.vorm)) SJ.blok.push(it.ld+'|'+it.vorm) }catch(e){}
  try{ event({t:'item',sj:it.ld+'|'+it.vorm,ld:it.ld,vorm:it.vorm,niv:it.niv,skip:true,render:false}) }catch(e){}
  if(_overslaan>5){ _overslaan=0; melding('Deze opgave kon niet worden getoond. Probeer het zo nog eens.'); return go('home') }
  if(SES.soort==='oefen') return setTimeout(volgendeItem,0);
  // instap of toets: vervang door een opgave van hetzelfde niveau (liefst hetzelfde domein), open of meerkeuze
  const zelfde=LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld&&l.dom===it.dom), kand=zelfde.length?zelfde:LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld);
  let nieuw=null; for(const l of shuffle(kand)){ try{ nieuw=maakItem(l.id,{trede:3,vorm:l.antw?'open':'mc',bron:it.bron}); break }catch(e){} }
  if(!nieuw){ melding('Deze opgave kon niet worden getoond.'); return go('home') }
  if(SES.soort==='instap') SES.blok[SES.bi]=nieuw; else if(SES.items) SES.items[SES.i]=nieuw;
  setTimeout(()=>toonItem(nieuw),0);
}
// Enter is geen keuze: de leerling kiest zelf Zeker of Gok (anders klopt "Zeker én fout" niet)
function enterGedrukt(){
  if(!Q||Q.klaar) return; if(Q.it.vorm==='faded1'||Q.it.vorm==='v3') return indienen(null);
  const k=$$('.zekerknop,.gokknop'); k.forEach(b=>{ b.classList.toggle('pols',false); void b.offsetWidth; b.classList.add('pols') }); if(k[0]) k[0].focus();
  melding('Kies <b>! Zeker</b> of <b>? Gok</b>.',2500);
}
function stopSessie(){
  if(SES&&SES.soort==='toets'&&!confirm('Wil je stoppen met de toets? Je antwoorden tellen dan niet.')) return;
  if(SES&&SES.soort==='instap'&&!confirm('Wil je stoppen met de instaptoets? Je kunt hem later opnieuw starten.')) return;
  try{ if(Q&&!Q.klaar&&Q.it&&Q.t0&&Date.now()-Q.t0>15000) itemEvent(Q.it,{},true) }catch(e){}   // gestopt midden in een opgave = overgeslagen
  bewaar(); go(S.niv?'home':'instapIntro');
}

function indienen(zeker){
  if(!Q||Q.klaar) return;
  const it=Q.it;
  if(it.vorm==='v3') return v3Stap();
  if(!heeftAntwoord()){ melding('Vul eerst je antwoord in.'); return }
  Q.klaar=true; const res=nakijk(); res.zeker=zeker; Q.res=res;
  if(Q.hint){ res.metHint=true; res.zeker1=Q.hint.zeker }
  // Hintladder (oefenen, open vraag): bij de eerste fout eerst een hint en nog één poging, pas daarna de uitwerking.
  if(!res.goed&&!Q.hint&&hintMogelijk(it)) return toonHint(it,res);
  $$('#qbody input,#qbody select,#qbody textarea').forEach(x=>x.disabled=true);
  if(it.vorm==='sab'&&res.goed) S.sabGoed=(S.sabGoed||0)+1;
  if(!Q.hint) try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='instap') return instapAntwoord(res);
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  // oefenen: verwerken + feedback
  onthoudBegin(it); verwerk(it,res);
  if(it.bron!=='spiegel'){ SES.res.push(res.goed); SES.recent.push(it.ld) }
  toonFeedback(it,res);
}
// ---------- hintladder ----------
// Stap 1: een hint (de denkfout die bij het antwoord past, of de eerste stap van de uitwerking zonder uitkomst) en nog één
// poging. Stap 2 (weer fout): de gewone feedback met model en uitwerking. Goed na een hint telt als invulsom en de
// opgave komt terug in de foutenbank. De itemanalyse gebruikt alleen de eerste poging.
function hintMogelijk(it){ const ld=LD[it.ld]; return SES&&SES.soort==='oefen'&&(it.vorm==='open'||it.vorm==='schema')&&it.trede===3&&it.bron!=='spiegel'&&!!ld.stappen }
function hintTekst(it,res){
  const ld=LD[it.ld];
  if(res.fb&&res.mis&&res.mis!=='eenheid') return `<p><b>Je antwoord past bij een bekende denkfout.</b> ${res.fb}</p>`;
  if(res.fb) return `<p>${res.fb}</p>`;
  let st=[]; try{ st=ld.stappen(it.v) }catch(e){}
  const eerste=st.find(x=>x&&x[0]); if(!eerste) return '';
  return `<p><b>Hint · begin zo:</b> ${String(eerste[0]).replace(/\{\?\}/,'…')}</p>`;
}
function toonHint(it,res){
  try{ itemEvent(it,res) }catch(e){}
  Q.hint={zeker:res.zeker,gegeven:res.gegeven}; Q.klaar=false;
  const h=hintTekst(it,res)||'<p>Lees de vraag nog eens rustig. Welke regel hoort hierbij?</p>';
  $('#qfb').innerHTML=`<div class="fb hint" role="status"><b>Nog niet goed. Probeer het nog één keer.</b>${h}</div>`;
  const a=$('#antw'); if(a){ a.value=''; a.focus() }
  try{ woordenMarkeren($('#qfb')) }catch(e){}
}
function toonFeedback(it,res){
  const fb=$('#qfb'), kn=$('#qknoppen');
  if(res.goed){
    const extra = res.metHint?'Goed! Met de hint lukte het. Deze opgave komt later nog eens terug, dan zonder hint.': it.bron==='spiegel'?'Het kwartje is gevallen. 👍': it.vorm==='faded1'?'Precies. Nu ga je het zelf proberen.': res.zeker===false?'Goed! Je gokte, maar het klopte. Volgende keer durf je vast "Zeker".':it.niv<=4?['Goed zo! ⭐','Knap gedaan! 🌟','Top, helemaal goed! ⭐'][Math.floor(Math.random()*3)]:'Goed!';
    fb.innerHTML=`<div class="fb goed"><b>${extra}</b>${Q.spelHint?`<p>${Q.spelHint}</p>`:''}${res.fb&&it.vorm==='sab'?`<p>${res.fb}</p>`:''}${LD[it.ld].goedUitleg&&it.vorm!=='sab'?`<p class="klein">${LD[it.ld].goedUitleg(it.v)}</p>`:''}${herhaalInfo(it,res)}${uitwerkingHtml(it)?`<details><summary>Bekijk de uitwerking</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    kn.innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
  } else {
    const zf=res.zeker===true?`<p class="zf">Je was zeker, maar het was fout. Juist deze vraag komt extra vaak terug.</p>`:'';
    fb.innerHTML=`<div class="fb fout"><b>Nog niet goed.</b>${res.fb?`<p>${res.fb}</p>`:''}${!['sab','faded1','koppel','volgorde'].includes(it.vorm)&&res.juist?`<p>Het goede antwoord is <b>${esc(res.juist)}</b>${/[.!?]$/.test(res.juist)?"":"."}</p>`:''}${LD[it.ld].goedUitleg&&it.vorm!=='sab'?`<p>${LD[it.ld].goedUitleg(it.v)}</p>`:''}${zf}${herhaalInfo(it,res)}</div>
      <div class="anders"><span class="eyebrow" style="color:var(--knop)">Andere uitleg</span>${andersHtml(it)}${uitwerkingHtml(it)?`<details ${it.vorm==='faded1'?'':'open'}><summary>Uitwerking stap voor stap</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    const spiegel = it.bron!=='spiegel' && it.vorm!=='faded1';
    kn.innerHTML = spiegel?`<button class="knop" onclick="naarSpiegel()">Probeer een spiegelvraag →</button>`:`<button class="knop" onclick="naVraag()">Volgende →</button>`;
    if(it.bron==='spiegel') fb.insertAdjacentHTML('beforeend','<p class="zacht klein">Geen zorgen: je oefent dit onderdeel straks nog eens met tussenstappen.</p>');
  }
  try{ meldKnop(it,res) }catch(e){}
  try{ woordenMarkeren(fb) }catch(e){}
  fb.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function naarSpiegel(){ const vorig=Q.it; const sp=spiegelVan(vorig); Q={it:sp,keuze:null,klaar:false,vorigeFout:vorig.key}; go('quiz') }
function naVraag(){
  SES.i=SES.res.length;
  if(checkVastgelopen()) melding('Dit gaat nog lastig. Bij een paar onderdelen krijg je weer eerst een uitgewerkt voorbeeld.',5000);
  if(checkNiveauOmlaag()){ S.omlaagMelding=true; bewaar(); melding('We gaan een niveau terug om de basis sterker te maken.',5000); return go('home') }
  volgendeItem();
}
function eindeSessie(){
  oefenActief=false; planSync(800,true); try{ opdrachtBijwerken() }catch(e){} const g=SES.res.filter(x=>x).length, n=SES.res.length; const niv=SES.ctx.niv;
  const nu=DOMEINEN.map(d=>domB(niv,d.id));
  const rijen=DOMEINEN.map((d,i)=>{ const v=SES.start.b[i], w=nu[i]; return w!==v?`<div class="minirij"><span>${d.kort}</span>${balk(w,d.k)}<b>${w}%</b><small class="${w>v?'plus':'min'}">${w>v?'+':''}${w-v}</small></div>`:'' }).join('');
  const open=toetsOpen(S.niv);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><div class="groot">${g/n>=.8?'🚀':g/n>=.5?'💪':'🧠'}</div><h2 style="margin-top:0">${g} van de ${n} goed</h2>
    <p class="zacht">${g/n>=.8?'Sterk gewerkt!':g/n>=.5?'Goed bezig. De fouten komen later terug in je foutenbank.':'Lastige ronde. Juist hiervan leer je het meest: je fouten komen terug met uitleg.'}</p>
    ${rijen?`<div style="text-align:left;margin:18px 0">${rijen}</div>`:''}
    ${ditKunJeNuHtml()}
    ${open?`<div class="kaart melden"><b>Alle domeinen staan op 80% of meer.</b> Je mag de taaltoets van Niveau ${S.niv} maken.</div>`:''}
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button>${open?`<button class="knop" onclick="go('toetsIntro',{niv:${S.niv}})">Naar de taaltoets</button>`:`<button class="knop" onclick="startOefen(SES.ctx)">Nog een ronde</button>`}</div></div></div>`});
}

// ---------- drie antwoorden vergelijken ----------
function v3Stap(){
  const it=Q.it; Q.v3fase=(Q.v3fase||0)+1;
  if(Q.v3fase===1){
    if(($('#eigen').value||'').trim().length<5){ Q.v3fase=0; melding('Schrijf eerst kort je eigen aanpak op.'); return }
    $('#eigen').disabled=true; const a=[it.v3.goed,it.v3.bijna,it.v3.fout];
    $('#v3deel2').hidden=false; $('#v3deel2').innerHTML=`<label class="label">Stap 2 · Beoordeel deze drie antwoorden</label>${it.v3volg.map((k,j)=>`<div class="v3ant"><p>${a[k]}</p><div class="segment" data-j="${j}">${['Goed','Bijna goed','Fout'].map((t,x)=>`<button onclick="kiesV3(${j},${x})" data-x="${x}">${t}</button>`).join('')}</div></div>`).join('')}`;
    $('#kCheck').textContent='Controleer'; return;
  }
  if(Q.v3fase===2){
    Q.v3k=Q.v3k||{}; if(Object.keys(Q.v3k).length<3){ Q.v3fase=1; melding('Beoordeel alle drie de antwoorden.'); return }
    const goed=it.v3volg.every((k,j)=>Q.v3k[j]===k);
    $$('.segment').forEach(s=>{ const j=+s.dataset.j; $$('button',s).forEach(b=>{ const x=+b.dataset.x; if(x===it.v3volg[j]) b.classList.add('goed'); else if(x===Q.v3k[j]) b.classList.add('fout'); b.disabled=true }) });
    Q.v3goed=goed;
    $('#qfb').innerHTML=`<div class="fb ${goed?'goed':'fout'}"><b>${goed?'Je hebt alle drie goed beoordeeld.':'Niet alle beoordelingen kloppen. Kijk naar de groene vakjes.'}</b><p><b>Kijkwijzer</b></p><ul>${it.v3.kijkwijzer.map(k=>`<li>${k}</li>`).join('')}</ul></div>
      <label class="label">Stap 3 · Vergelijk met jouw aanpak. Hoe was die?</label><div class="segment" id="zelf">${['Goed','Bijna goed','Nog niet goed'].map((t,x)=>`<button onclick="Q.zelf=${x};$$('#zelf button').forEach((b,i)=>b.classList.toggle('kies',i===${x}))">${t}</button>`).join('')}</div>`;
    $('#kCheck').textContent='Afronden'; return;
  }
  if(Q.zelf==null){ Q.v3fase=2; melding('Kies hoe jouw eigen aanpak was.'); return }
  Q.klaar=true; const res={goed:Q.v3goed,zeker:null,gegeven:'Eigen aanpak: '+['goed','bijna','nog niet'][Q.zelf]+' · '+($('#eigen').value||'').slice(0,120),juist:'',mis:''};
  try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  onthoudBegin(it); verwerk(it,res); SES.res.push(res.goed); SES.recent.push(it.ld);
  $('#qknoppen').innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
}
function kiesV3(j,x){ Q.v3k=Q.v3k||{}; Q.v3k[j]=x; $$(`.segment[data-j="${j}"] button`).forEach(b=>b.classList.toggle('kies',+b.dataset.x===x)) }

// ---------- opstart ----------
function start(){
  laad();
  try{ const g=sessionStorage.getItem('proef-groep'); if(DEV&&g&&!sessionStorage.getItem('proef-klaar')){ sessionStorage.setItem('proef-klaar','1'); S=devStaat(1); S.klas='groep '+g; bewaar(false); return go('dev') } }catch(e){}
  if(S&&S.th==='nacht') document.body.classList.add('th-nacht');
  hulpstandToepassen();
  if(location.hash==='#docent') return go('docentLogin');
  if(gezinOpstart()) return;
  if(location.hash==='#installeren') return go('installeren');
  if(location.hash==='#school') window.VP_SCHOOLINLOG=true;
  if(!S||!S.naam) return go(location.hash==='#inloggen'||location.hash==='#school'?'inloggen':'welkom');
  if(!KLASSEN.includes(S.klas)) return go('klasKiezen');
  if(!S.niv) return go('instapIntro');
  go('home'); planSync(1500); setTimeout(()=>{ try{ haalSjablonen() }catch(e){} },2500);
}

// Rustige modus (dyslexie, prikkelgevoelig): meer ruimte, rustiger beeld, geen bewegingen, 50% extra tijd bij oefentoetsen.
function zetRustig(aan){ S.rustig=aan; bewaar(false); hulpstandToepassen(); melding(aan?'Rustige modus staat aan.':'Rustige modus staat uit.'); if(scherm==='account') go('account') }

// ===== Thuis met ouderaccount (ouderabonnement) =====
// De ouder maakt op op-niveau.nl (account) een koppelcode. Op het apparaat van het kind vult het kind (of de ouder) die code in,
// of opent de link …/?koppel=ABCD-EFGH. Daarna slaat de app de voortgang op in de ouderomgeving (Supabase, EU) in plaats
// van in de Google Sheet. Het kind heeft geen e-mailadres of wachtwoord nodig.
// GEZIN.url = de ouderomgeving (Supabase-project Op Niveau, EU). Leeg maken = in de app niets meer van te zien.
const GEZIN = { url:(typeof window!=='undefined'&&window.GEZIN_URL)||'https://pgdnappzbdlukhtjpkhk.supabase.co', portaal:'https://op-niveau.nl/account.html' };
const GEZIN_APP = (typeof APP_NAAM!=='undefined'&&/taal/i.test(APP_NAAM))?'taal':'rekenen';
// Codevelden (data-code="aantal groepen van 4"): hoofdletters vanzelf, het streepje komt vanzelf, plakken van een hele code werkt ook.
if (typeof document !== "undefined") document.addEventListener('input', e => {
  const el = e.target, n = el && el.dataset ? +el.dataset.code : 0; if (!n) return;
  const max = n * 4, schoon = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  let ruw = el.value;
  // geplakt met tekst eromheen (bijvoorbeeld "Accountcode: ABCD-EFGH-…")? Pak dan alleen de code.
  if (schoon(ruw).length > max) { const m = ruw.toUpperCase().match(new RegExp('[A-Z0-9]{4}(?:[-\\s]?[A-Z0-9]{4}){' + (n - 1) + '}')); if (m) ruw = m[0]; }
  const pos = el.selectionStart == null ? ruw.length : el.selectionStart, aanEind = pos >= el.value.length;
  const s = schoon(ruw).slice(0, max), voor = Math.min(schoon(el.value.slice(0, pos)).length, s.length);
  let v = (s.match(/.{1,4}/g) || []).join('-');
  if (s.length && s.length % 4 === 0 && s.length < max && !String(e.inputType || '').startsWith('delete')) v += '-';
  if (v === el.value) return;
  el.value = v;
  const p = aanEind ? v.length : voor + Math.floor(Math.max(voor - 1, 0) / 4);
  try { el.setSelectionRange(p, p); } catch (_) {}
});
const gezinUrl = ()=>GEZIN.url?GEZIN.url.replace(/\/$/,'')+'/functions/v1/app?app='+GEZIN_APP:'';
const GEZIN_SCHOON = c=>String(c||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,12);
// iPad/iPhone in Safari (niet vanaf het beginscherm)
const GEZIN_IOS_SAFARI = (()=>{ try{ const ua=navigator.userAgent||'', ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  return ios&&!OPN_APP&&!(navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)) }catch(e){ return false } })();
const GEZIN_KOPPEL = (()=>{ try{
  const uitLink=GEZIN_SCHOON(new URLSearchParams(location.search).get('koppel'));
  if(uitLink&&GEZIN_IOS_SAFARI){
    // Koppellink geopend in Safari op de iPad: zonder manifest neemt iOS bij "Zet op beginscherm" dit adres (met de code) als startadres.
    // Zo koppelt de app op het beginscherm zichzelf bij de eerste keer openen. Als reserve bewaren we de code ook 7 dagen in een cookie.
    document.querySelectorAll('link[rel="manifest"]').forEach(l=>l.remove());
    document.cookie='opn-koppel='+uitLink+';max-age=604800;path=/;SameSite=Lax;Secure';
  }
  if(uitLink) return uitLink;
  const m=GEZIN_IOS_SAFARI?null:document.cookie.match(/(?:^|;\s*)opn-koppel=([A-Z0-9-]{8,12})/);
  return m?GEZIN_SCHOON(m[1]):'';
}catch(e){ return '' } })();
function gezinKoekjeWeg(){ try{ document.cookie='opn-koppel=;max-age=0;path=/;SameSite=Lax;Secure' }catch(e){} }
// opstart met een koppelcode (uit de link of het cookie): al gekoppeld → negeren; anders koppelen (op de iPad in Safari eerst naar het beginscherm)
function gezinOpstart(){
  if(!GEZIN_KOPPEL||!GEZIN.url) return false;
  if(S&&S.gezin&&S.id&&!gezinIsOntkoppeld()){ gezinKoekjeWeg(); if(opnNaKoppelen()) return true; try{ if(location.search) history.replaceState(null,'',location.pathname) }catch(e){} return false }
  go('gezinKoppel');
  if(!gezinEerstBeginscherm()) setTimeout(()=>{ if(scherm==='gezinKoppel'&&$('#gzCode')) gezinStart() },60);
  return true;
}
// Mag dit kind nu oefenen? De server stuurt bij elke opslag mee tot wanneer het abonnement loopt (inclusief coulance).
function gezinToegang(){ if(!S||!S.gezin) return true; const t=S.toegang; if(!t) return true; return t.ok!==false&&(!t.tot||Date.now()<t.tot) }
function gezinBlok(naam){ return S&&S.gezin&&!gezinToegang()&&!['gezinGesloten','account','welkom','inloggen','gezinKoppel','docentLogin'].includes(naam)?'gezinGesloten':naam }
// na elke opslag: de server meldt de stand van het abonnement
// de server kent dit apparaat niet meer: ontkoppeld door de ouder, of het account is verwijderd
function gezinIsOntkoppeld(){ return !!(S&&S.gezin&&S.toegang&&S.toegang.status==='ontkoppeld') }
function gezinOntkoppeld(){ if(!S||!S.gezin) return; S.toegang={ok:false,tot:0,status:'ontkoppeld'}; try{ localStorage.setItem(KEY,JSON.stringify(S)); localStorage.removeItem(OUTBOX) }catch(e){} syncStatus='ok'; syncFout=''; if(scherm!=='quiz') go('gezinGesloten') }
function gezinStand(t){ if(!S||!S.gezin||!t) return; const was=gezinToegang(); S.toegang={ok:!!t.ok,tot:t.tot||0,status:t.status||''}; try{ localStorage.setItem(KEY,JSON.stringify(S)) }catch(e){}
  if(was&&!gezinToegang()&&scherm!=='quiz') go('gezinGesloten'); else if(!was&&gezinToegang()&&scherm==='gezinGesloten') go(S.niv?'home':'instapIntro') }
// iPad/iPhone in de browser: de app op het beginscherm heeft een eigen geheugen, los van Safari.
// Daarom eerst op het beginscherm zetten en dan in die app koppelen, anders moet het twee keer.
function gezinEerstBeginscherm(){ try{ const a=apparaat(); return (a==='ios'||a==='ios-ander')&&!alsApp() }catch(e){ return false } }
function gezinBeginschermUitleg(){
  return `<div class="kaart" id="gzIos" style="border:2px solid var(--knop)"><h3 style="margin-top:0">📲 Zet ${esc(INST_APP)} op je beginscherm</h3>
   <ol class="inststappen"><li>Tik op het deel-icoon ${INST_DEEL} en kies <b>Zet op beginscherm</b> ${INST_PLUS}, daarna <b>Voeg toe</b>.</li>
   <li>Open ${esc(INST_APP)} vanaf het beginscherm. De app koppelt dan vanzelf. Je hoeft niets te typen.</li></ol>
   ${GEZIN_KOPPEL?`<p class="klein zacht">Vraagt de app toch om een code? Typ dan <b style="letter-spacing:1px">${esc(GEZIN_KOPPEL)}</b>. De code werkt 7 dagen, één keer.</p>`:''}</div>`;
}
async function gezinStart(){
  const code=$('#gzCode').value.trim();
  if(code.replace(/[^A-Za-z0-9]/g,'').length!==8){ melding('Een koppelcode heeft 8 tekens, bijvoorbeeld ABCD-EFGH.'); return }
  if(S&&S.id&&!S.gezin&&!S.demo&&!confirm('Op dit apparaat staat al een account van '+S.naam+'. Dat wordt vervangen door het account van je ouder. Doorgaan?')) return;
  const btn=$('#gzStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const url=gezinUrl(), j=await api('koppel',{code},url);
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,naam:j.naam,klas:j.klas,srv:url,gezin:true,toegang:j.toegang?{ok:!!j.toegang.ok,tot:j.toegang.tot||0}:null});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){}
    if(j.steun) steunVanServer(j.steun);
    bewaar(false); hulpstandToepassen(); gezinKoekjeWeg(); try{ history.replaceState(null,'',location.pathname) }catch(e){}
    if(opnNaKoppelen()) return;
    melding((j.staat?'Welkom terug, ':'Welkom, ')+esc(j.naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Koppelen'; if(navigator.onLine!==false) gezinKoekjeWeg(); melding(esc(e.message),6000) }
}
Object.assign(SCHERMEN,{
gezinKoppel(){
  return `<div class="wrap" style="max-width:600px"><div class="kaart">
   <span class="eyebrow" style="color:var(--knop)">Thuis met ouderaccount</span><h2 style="margin-top:6px">Koppel dit apparaat</h2>
   ${gezinEerstBeginscherm()?gezinBeginschermUitleg():''}
   <p>${gezinEerstBeginscherm()?'Liever gewoon hier in de browser oefenen? Dat kan ook: koppel dan hieronder.':GEZIN_KOPPEL?'Even geduld, we koppelen dit apparaat…':'Je ouder of verzorger maakt op op-niveau.nl een koppelcode voor jou. Vul die hier in.'}</p>
   <label class="label">Koppelcode</label><input type="text" id="gzCode" data-code="2" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCD-EFGH" maxlength="30" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase" onkeydown="if(event.key==='Enter')gezinStart()" value="${esc(GEZIN_KOPPEL)}">
   <div class="voet"><button class="knop vol${gezinEerstBeginscherm()?' zacht':''}" id="gzStart" onclick="gezinStart()">${gezinEerstBeginscherm()?'Toch hier in de browser koppelen':'Koppelen'}</button></div>
   <p class="klein zacht">Nog geen code? Je ouder maakt die op ${OPN_APP?'op-niveau.nl':`<a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">op-niveau.nl</a>`}. Een code werkt één keer en 7 dagen lang.</p></div>
   <p class="mid"><a href="#" onclick="go('inloggen');return false">Terug</a></p></div>${VOET()}`;
},
gezinGesloten(){
  const st=(S&&S.toegang&&S.toegang.status)||'';
  if(st==='ontkoppeld') return `<div class="wrap" style="max-width:600px"><div class="kaart mid"><div class="groot">🔌</div>
   <h2 style="margin-top:0">Dit apparaat is niet meer gekoppeld</h2>
   <p>Je ouder of verzorger heeft dit apparaat losgekoppeld of het account gestopt. Wil je weer oefenen? Vraag je ouder om een nieuwe koppellink van op-niveau.nl en open die op dit apparaat.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go('gezinKoppel')">Ik heb een nieuwe code</button></div></div></div>${VOET()}`;
  return `<div class="wrap" style="max-width:600px"><div class="kaart mid"><div class="groot">⏸️</div>
   <h2 style="margin-top:0">Even pauze</h2>
   <p>${st==='opgezegd'||st==='beeindigd'?'Het abonnement is gestopt.':'Het abonnement loopt op dit moment niet.'} Je voortgang is veilig bewaard. Vraag je ouder of verzorger om in te loggen op op-niveau.nl.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="sync().then(()=>{ if(gezinToegang()) go(S.niv?'home':'instapIntro'); else melding('Het abonnement loopt nog niet weer.') })">Opnieuw proberen</button>
   <a class="knop zacht" href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">Inloggen op op-niveau.nl</a></div></div></div>${VOET()}`;
},
});

// © 2026 Op Niveau · De app installeren: op de iPad (Safari: Zet op beginscherm), Chromebook, Android en computer.
// Zelfde bestand in Rekenen op Niveau en Taal op Niveau. Geen tracking: alleen een vlag op het apparaat.
const INST={prompt:null,klaar:false};
const INST_APP=(document.querySelector('meta[name="apple-mobile-web-app-title"]')||{}).content||document.title;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); INST.prompt=e; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
window.addEventListener('appinstalled',()=>{ INST.prompt=null; INST.klaar=true; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
// Geopend vanuit de Google Play-app (Trusted Web Activity start met ?bron=play): onthouden op dit apparaat,
// zodat de app daar geen betaalscherm toont (Google Play staat betalen buiten Play om niet toe).
(function(){ try{ const b=new URLSearchParams(location.search).get('bron'); if(b==='play') localStorage.setItem('opniveau-bron','play'); if(b==='web') localStorage.removeItem('opniveau-bron') }catch(e){} })();
function inStoreApp(){ try{ return OPN_APP||localStorage.getItem('opniveau-bron')==='play'||/^android-app:\/\//.test(document.referrer) }catch(e){ return false } }
function alsApp(){ return OPN_APP||INST.klaar||inStoreApp()||navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches) }
function apparaat(){
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);   // iPadOS doet zich voor als Mac
  if(ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)?'ios-ander':'ios';
  if(/CrOS/.test(ua)) return 'chromebook';
  if(/Android/.test(ua)) return 'android';
  return 'computer';
}
async function installeerNu(){
  if(!INST.prompt) return go('installeren');
  INST.prompt.prompt(); const k=await INST.prompt.userChoice.catch(()=>({})); INST.prompt=null;
  if(k&&k.outcome==='accepted'){ INST.klaar=true; melding(INST_APP+' staat nu bij je apps.') }
  go('installeren');
}
// korte link voor het welkomstscherm, het pilotscherm en Account (niet tonen als de app al geïnstalleerd is)
function installLink(){
  if(alsApp()) return '';
  const a=apparaat(), w=a==='ios'||a==='ios-ander'?'op je iPad of iPhone':a==='chromebook'?'op je Chromebook':a==='android'?'op je tablet of telefoon':'op je apparaat';
  return `<p class="zacht mid klein" style="margin-top:22px">📲 <a href="#" onclick="go('installeren');return false">Zet ${esc(INST_APP)} als app ${w}</a></p>`;
}
const INST_DEEL=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
const INST_PLUS=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="plus-icoon" style="vertical-align:-5px"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const INST_STAPPEN={
  ios:['iPad of iPhone (Safari)',[
    `Open deze pagina in <b>Safari</b>.`,
    `Tik op het deel-icoon ${INST_DEEL} (op de iPad rechtsboven, op de iPhone onderin). Zie je het niet? Tik dan eerst op de drie puntjes ⋯ naast het adres.`,
    `Scrol omlaag en kies <b>Zet op beginscherm</b> ${INST_PLUS}.`,
    `Laat de naam staan en tik op <b>Voeg toe</b>. Het icoon van ${'{APP}'} staat nu tussen je apps en opent zonder adresbalk.`,
    `Open de app via het nieuwe icoon en koppel of log <b>daar</b> in, niet in Safari.`]],
  'ios-ander':['iPad of iPhone (Chrome, Edge of Firefox)',[
    `Tik op het deel-icoon ${INST_DEEL} in de adresbalk of in het menu.`,
    `Kies <b>Zet op beginscherm</b> ${INST_PLUS}. Staat het er niet tussen? Open de pagina dan in <b>Safari</b> en volg de stappen voor Safari.`,
    `Tik op <b>Voeg toe</b>. Open de app via het nieuwe icoon en koppel of log daar in.`]],
  chromebook:['Chromebook',[
    `Klik rechts in de adresbalk op het installeer-icoon (een scherm met een pijltje), of open het menu ⋮ en kies <b>Casten, opslaan en delen › Pagina installeren</b> (soms heet het <b>App installeren</b>).`,
    `Klik op <b>Installeren</b>. ${'{APP}'} staat nu in je lijst met apps en kun je vastzetten op de plank.`,
    `Lukt het niet? Op een Chromebook van school kan de beheerder installeren hebben uitgezet. Je kunt de app gewoon in Chrome gebruiken.`]],
  android:['Android-tablet of telefoon',[
    `Open deze pagina in <b>Chrome</b>.`,
    `Tik op het menu ⋮ rechtsboven en kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>.`,
    `Tik op <b>Installeren</b>. ${'{APP}'} staat nu tussen je apps.`]],
  computer:['Computer (Chrome of Edge)',[
    `Klik rechts in de adresbalk op het installeer-icoon, of open het menu en kies <b>App installeren</b> (Edge: <b>Apps › Deze site als app installeren</b>).`,
    `Klik op <b>Installeren</b>. Op een Mac met Safari: kies <b>Archief › Voeg toe aan Dock</b>.`]],
};
// uitlegfilmpje (zonder geluid) voor ouders: staat op rekenenopniveau.nl en wordt ook vanuit Taal gebruikt
const INST_FILM='https://rekenenopniveau.nl/demo/installeren-v4.mp4', INST_POSTER='https://rekenenopniveau.nl/demo/installeren-poster.jpg';
function INST_FILMBLOK(){ return `<details class="kaart instfilm"><summary><b>Bekijk het filmpje: zo zet u de app op uw apparaat</b> <span class="zacht">(2 min., zonder geluid)</span></summary><video controls playsinline preload="none" poster="${INST_POSTER}" style="width:100%;border-radius:10px;margin-top:12px;background:#0C1D48"><source src="${INST_FILM}" type="video/mp4">Uw browser kan dit filmpje niet afspelen.</video></details>` }
function instKaart(k,open){
  const [titel,stappen]=INST_STAPPEN[k];
  const lijst=`<ol class="inststappen">${stappen.map(s=>`<li>${s.split('{APP}').join(esc(INST_APP))}</li>`).join('')}</ol>`;
  return open?`<div class="kaart"><h2 style="margin-top:0">${titel}</h2>${lijst}</div>`:`<details class="kaart"><summary><b>${titel}</b></summary>${lijst}</details>`;
}
// de gratis app Op Niveau uit de App Store en Google Play (adressen in OP_NIVEAU_WINKELS, src/sociaal.js; leeg = niet tonen)
function instWinkel(){
  const w=typeof winkelKnoppen==='function'&&!alsApp()?winkelKnoppen():'';
  return w?`<div class="kaart"><h2 style="margin-top:0">De gratis app Op Niveau</h2><p>Op iPhone, iPad en Android kan het ook met de gratis app Op Niveau uit de App Store of Google Play. Daarin staan al je vakken bij elkaar.</p>${w}</div><h3 style="margin:22px 0 8px">Liever zonder app? Zet de website op je beginscherm</h3>`:'';
}
SCHERMEN.installeren=function(){
  const a=apparaat();
  const kop=alsApp()?`<div class="kaart"><h2 style="margin-top:0">✓ ${esc(INST_APP)} staat als app op dit apparaat</h2><p style="margin:0">Je kunt hem openen via het icoon tussen je apps. Je voortgang blijft gewoon bewaard.</p></div>`
    :INST.prompt?`<div class="kaart mid"><h2 style="margin-top:0">Installeren met één klik</h2><p>Dit apparaat kan ${esc(INST_APP)} direct installeren.</p><div class="voet" style="justify-content:center"><button class="knop" onclick="installeerNu()">Installeer ${esc(INST_APP)}</button></div></div>`
    :instKaart(a,true);
  const rest=Object.keys(INST_STAPPEN).filter(k=>k!==a||alsApp()||INST.prompt);
  return `<div class="wrap smal"><div class="top"><h1>Als app gebruiken</h1></div>
   ${instWinkel()}
   <p class="zacht">${instWinkel()?'':'Je hebt geen App Store of Play Store nodig. '}Zet ${esc(INST_APP)} op je beginscherm: dan opent hij met één tik, zonder adresbalk, en werkt hij ook als het internet even weg is.</p>
   ${alsApp()?'':INST_FILMBLOK()}${kop}<h3 style="margin:22px 0 8px">Ander apparaat?</h3>${rest.map(k=>instKaart(k,false)).join('')}
   <p class="zacht klein" style="margin-top:18px"><b>Let op bij de iPad en iPhone: eerst op het beginscherm zetten, dan pas koppelen.</b> De app op je beginscherm heeft een eigen geheugen, los van Safari. Koppel of log daarom in <b>in de app op je beginscherm</b>: met de QR-code of koppellink van je ouder (op-niveau.nl), je inlogcode van school, of je leerling-ID en herstelcode. Al in Safari gekoppeld? Maak dan op op-niveau.nl een nieuwe koppelcode en typ die in de app op het beginscherm. Je voortgang staat op de server en komt dan gewoon terug.</p></div>${VOET()}`;
};

// ===== Groep 3 t/m 6 (niveau 1–4): eerst tikken, dan zelf schrijven; voorlezen op niveau 1–2 =====
// Opbouw per leerdoel:  'tik'   – de eerste opgaven zijn meerkeuze (grote tegels om op te tikken), als het leerdoel dat heeft
//                       'typen' – daarna zelf schrijven (open vraag)
// Op niveau 1–2 wordt de opdracht vanzelf voorgelezen (uit te zetten). Bij leesopgaven (domein Lezen) niet: daar is het lezen
// zelf de oefening. Bij een dictee hoort de leerling het woord, en ziet hij het niet.
function invoerStap(ld){
  if(!ld||ld.niv>4||typeof S==='undefined'||!S||!S.ld) return 'typen';
  const x=S.ld[ld.id]||{n:0,b:0};
  if(x.n<3) return 'tik';
  return 'typen';
}
const autoLezen = () => !!(S&&S.autoLees!==false);
function zetAutoLezen(aan){ S.autoLees=aan; bewaar(false); const b=$('#autoLeesKnop'); if(b){ b.textContent=aan?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'; b.classList.toggle('aan',aan) } if(!aan) try{ stopVoorlezen() }catch(e){} }

const _naRenderJong=naRender;
naRender=function(){
  _naRenderJong();
  try{
    const it=Q&&Q.it; if(!it||it.niv>4) return;
    { const k=$('.qkop'); if(k&&!$('#tempoKnop')) k.insertAdjacentHTML('beforeend',`<button class="rmknop ${leesLangzaam()?'aan':''}" id="tempoKnop" onclick="zetLeesLangzaam(!leesLangzaam())" title="Voorlezen nog langzamer of gewoon">${leesLangzaam()?'🐢 Langzaam':'🐇 Gewoon tempo'}</button>`); }
    const kop=$('.qkop'); if(kop&&!$('#autoLeesKnop')&&it.niv<=2) kop.insertAdjacentHTML('beforeend',`<button class="rmknop ${autoLezen()?'aan':''}" id="autoLeesKnop" onclick="zetAutoLezen(!autoLezen())">${autoLezen()?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'}</button>`);
    // niveau 1–2: de opdracht wordt vanzelf voorgelezen, behalve bij lezen (dan leest het kind zelf) en bij een dictee
    if(it.niv<=2&&autoLezen()&&it.dom!=='L'&&!it.dictee){ stopVoorlezen(); setTimeout(()=>{ try{ if(!bezigMetVoorlezen()) voorlezen() }catch(e){} },350) }
  }catch(e){ console.warn(e) }
};

// ===== Automatische kwaliteitscontrole van opgaven (itemanalyse per opgavesjabloon) =====
// Een opgavesjabloon = leerdoel + vraagvorm (bv. "V4.terugrekenen|mc"). Na elke opgave stuurt de app
// een klein event naar de Sheet: goed/fout, Zeker/Gok, tijd, overgeslagen, en of de leerling sterk is.
// Code.gs telt alles op en zet sjablonen die slecht werken op "Geblokkeerd" (bv. bijna iedereen fout,
// vaak overgeslagen, of sterke leerlingen maken hem vaker fout dan zwakke). De app haalt die lijst op
// en biedt geblokkeerde sjablonen niet meer aan; sjablonen die goed werken krijgen vaker een beurt.
const SJ_KEY='taalniveau-sjablonen';
let SJ=(()=>{ try{ const x=JSON.parse(localStorage.getItem(SJ_KEY)||'null'); if(x&&x.blok) return x }catch(e){} return {blok:[],sterk:[],t:0} })();
const sjKey = (ld,vorm) => ld+'|'+vorm;
const sjGeblokkeerd = k => (SJ.blok.includes(k)&&!VRIJGEGEVEN.includes(k))||UITGEZET.includes(k);
// welke vormen mag maakItem kiezen? geblokkeerde eruit (behalve als er dan niets overblijft), sterke dubbel
function sjabloonFilter(ld,vs){
  const ok=vs.filter(v=>!sjGeblokkeerd(sjKey(ld.id,v))); const l=ok.length?ok:vs;
  return l.concat(l.filter(v=>SJ.sterk.includes(sjKey(ld.id,v))));
}
async function haalSjablonen(){
  if(!serverModus()||demoModus) return;
  if(Date.now()-(SJ.t||0)<6*36e5) return;          // hooguit eens per 6 uur
  try{ const j=await api('sjablonen',S&&S.gezin?{id:S.id,code:S.code}:{}); SJ={blok:j.blok||[],sterk:j.sterk||[],t:Date.now()}; localStorage.setItem(SJ_KEY,JSON.stringify(SJ)) }catch(e){ /* offline: laatste lijst blijft gelden */ }
}
// is de leerling sterk op dit onderdeel? (voor de discriminatie: maken sterke leerlingen hem vaker goed?)
const leerlingSterk = it => !!S&&(it.niv<(S.niv||1)||domB(it.niv,it.dom)>=DREMPEL);
function itemEvent(it,res,skip=false){
  if(!it||!S||['spiegel','herhaal'].includes(it.bron)) return;   // die zijn gekozen op zwakte: geen eerlijke meting
  const sec=Math.round((Date.now()-(Q&&Q.t0||Date.now()))/1000);
  event({t:'item',sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,soort:SES?SES.soort:'',goed:skip?null:!!res.goed,zeker:skip?null:res.zeker,skip:!!skip,sec:Math.min(sec,1800),sterk:leerlingSterk(it)});
}

// ===== Twijfelvragen: melden, uitzetten en vervangen (zie KWALITEIT.md, punt 5) =====
// 1. Onder de feedback staat "Klopt deze vraag niet?". Een melding gaat als event mee met de gewone opslag.
// 2. De server zet een vraag automatisch uit als twee of meer kinderen hem melden, en een opgavesjabloon als de
//    cijfers slecht zijn (bijna iedereen fout, vaak overgeslagen, sterke leerlingen fout). De app haalt die lijst op.
// 3. Elke maand komt er een rapport (kwaliteit/rapporten/ in de repo rekentrainer). Claude kijkt elke twijfelvraag na,
//    vervangt hem door een betere en zet hem tot die tijd hieronder vast uit.
// Sleutels: 'leerdoel|vorm' (een hele opgavesjabloon) of 'vq:…' (één vraag, zie vraagCode).
const UITGEZET = [
];
// door de maandcontrole nagekeken en in orde bevonden: niet meer automatisch uitzetten
const VRIJGEGEVEN = [
];
// vaste code per vraag: vraagtekst + goed antwoord (de vraagtekst alleen is vaak gelijk, bv. "Welke zin is goed?")
function vraagCode(it){
  const goed=it&&it.opties?((it.opties.find(o=>o.goed)||{}).t||''):(it&&it.antw!=null?it.antw:'');
  const t=String((it&&it.vraag||'')+'|'+goed).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619) }
  return 'vq:'+(h>>>0).toString(36);
}
const GEMELD_KEY=SJ_KEY+'-gemeld';
let GEMELD=(()=>{ try{ return JSON.parse(localStorage.getItem(GEMELD_KEY)||'[]') }catch(e){ return [] } })();
function vraagUit(it){ const c=vraagCode(it); return !VRIJGEGEVEN.includes(c)&&(UITGEZET.includes(c)||SJ.blok.includes(c)||GEMELD.includes(c)) }
// maakItem: een uitgezette vraag niet tonen, maar een andere uit hetzelfde leerdoel
if(typeof maakItem==='function'){
  const maakItemOrigineel=maakItem;
  maakItem=function(ldId,opt={}){
    let it=maakItemOrigineel(ldId,opt);
    for(let i=1;i<=12&&vraagUit(it);i++) it=maakItemOrigineel(ldId,Object.assign({},opt,{seed:(opt.seed||it.seed||1)+i*7919}));
    return it;
  };
}
let MELD=null;
const MELD_REDENEN=[['antwoord','Het goede antwoord klopt niet'],['meer','Er zijn meer goede antwoorden'],['onduidelijk','De vraag is onduidelijk'],['taal','Er staat een taalfout in']];
function meldKnop(it,res){
  MELD=null; const fb=$('#qfb');
  if(!fb||!it||!S||!S.id||S.demo||demoModus||!serverModus()) return;
  MELD={it,res};
  fb.insertAdjacentHTML('beforeend',`<div id="meldVak" style="margin-top:10px"><button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button></div>`);
}
function meldOpen(){
  const vak=$('#meldVak'); if(!vak||!MELD) return;
  vak.innerHTML=`<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>
    ${MELD_REDENEN.map(([k,t],i)=>`<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="${k}"${i?'':' checked'}> ${t}</label>`).join('')}
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="knop klein" onclick="meldStuur()">Versturen</button><button type="button" class="knop zacht klein" onclick="meldDicht()">Annuleren</button></div></div>`;
}
function meldDicht(){ const vak=$('#meldVak'); if(vak) vak.innerHTML=`<button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button>` }
const meldTekst=(s,n)=>String(s==null?'':s).replace(/<svg[\s\S]*?<\/svg>/g,'[figuur]').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
function meldStuur(){
  if(!MELD) return; const {it,res}=MELD; const r=document.querySelector('input[name="meldReden"]:checked');
  const vc=vraagCode(it);
  event({t:'melding',vc,sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,reden:r?r.value:'antwoord',
    vraag:meldTekst(it.vraag,400),opties:it.opties?it.opties.map(o=>meldTekst(o.t,80)).join(' | ').slice(0,400):'',
    juist:meldTekst(res&&res.juist,120),gegeven:meldTekst(res&&res.gegeven,120),goed:!!(res&&res.goed)});
  if(!GEMELD.includes(vc)){ GEMELD.push(vc); try{ localStorage.setItem(GEMELD_KEY,JSON.stringify(GEMELD.slice(-200))) }catch(e){} }
  MELD=null; const vak=$('#meldVak'); if(vak) vak.innerHTML=`<p class="zacht klein">Dank je! We kijken deze vraag na. Jij krijgt hem niet meer.</p>`;
}

// ===== Gespreide herhaling, zichtbaar voor de leerling =====
// Een beheerst leerdoel komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden (uitbreidende intervallen).
// Goed bij een herhaalmoment: de volgende herhaling schuift verder op. Fout: terug naar 2 dagen (en de foutenbank in).
// De leerling ziet in een planning wat er vandaag, morgen en later terugkomt, en waarom.
const HERHAAL_DAGEN = [2,7,14,30,60];
const DAG = 864e5;
function onderhoudBij(it,res,x){
  if(it.trede!==3||it.bron==='spiegel'||it.bron==='instap') return;
  const nu=Date.now();
  if(it.bron==='onderhoud'){ x.h=res.goed?Math.min((x.h||0)+1,HERHAAL_DAGEN.length-1):0; x.hd=nu+HERHAAL_DAGEN[x.h]*DAG; x.hk=(x.hk||0)+1; return }
  if(x.b>=DREMPEL&&!x.hd){ x.h=0; x.hd=nu+HERHAAL_DAGEN[0]*DAG }
}
const onderhoudDue = () => Object.entries(S.ld).filter(([k,x])=>LD[k]&&x.hd&&x.hd<=Date.now()&&!(S.fb[k]&&!S.fb[k].opgelost)).sort((a,b)=>a[1].hd-b[1].hd);
const herhaalNu = () => fbDue().length+onderhoudDue().length;
// alle geplande herhalingen: foutenbank + onderhoud
function herhaalPlanning(){
  const nu=Date.now(), p=[];
  fbOpen().forEach(([k,f])=>p.push({k,soort:'fout',t:f.dueT||nu,f}));
  Object.entries(S.ld).forEach(([k,x])=>{ if(LD[k]&&x.hd&&!(S.fb[k]&&!S.fb[k].opgelost)) p.push({k,soort:'onderhoud',t:x.hd,x}) });
  return p.sort((a,b)=>a.t-b.t);
}
const dagStart = t => { const d=new Date(t); d.setHours(0,0,0,0); return d.getTime() };
const dagenTot = t => Math.round((dagStart(t)-dagStart(Date.now()))/DAG);
function wanneerTekst(t){
  const d=dagenTot(t);
  if(d<=0) return 'vandaag'; if(d===1) return 'morgen';
  if(d<7) return 'op '+new Date(t).toLocaleDateString('nl-NL',{weekday:'long'});
  return 'over '+d+' dagen ('+new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'})+')';
}
function intervalLadder(h){ return `<span class="hladder" title="Herhaalstap ${h+1} van ${HERHAAL_DAGEN.length}">${HERHAAL_DAGEN.map((d,i)=>`<i class="${i<h?'af':i===h?'nu':''}">${d<7?d+'d':d<30?(d/7)+'w':(d/30)+'m'}</i>`).join('')}</span>` }
// regel onder de feedback: wanneer komt dit terug?
function herhaalInfo(it,res){
  if(SES&&SES.soort!=='oefen') return '';
  if(it.bron==='onderhoud'){ const x=ldS(it.ld);
    return `<p class="hinfo">📅 ${res.goed?`Goed onthouden! Volgende herhaling ${wanneerTekst(x.hd)}.`:`Weggezakt. Dat is normaal. Hij staat in je foutenbank en komt ${wanneerTekst(x.hd)} weer als herhaalmoment.`} ${intervalLadder(x.h||0)}</p>` }
  const f=S.fb[it.ld]; if(!f) return '';
  if(it.bron==='herhaal'&&f.opgelost) return `<p class="hinfo">🎉 Opgelost uit je foutenbank. ${ldS(it.ld).hd?`Hij komt ${wanneerTekst(ldS(it.ld).hd)} nog terug als herhaalmoment.`:''}</p>`;
  if(!f.opgelost&&!res.goed) return `<p class="hinfo">📅 Deze komt terug in je foutenbank: nog in deze of de volgende ronde, daarna na 1 en 3 dagen.</p>`;
  if(it.bron==='herhaal'&&res.goed) return `<p class="hinfo">📅 ${f.rij}/${f.nodig} keer goed. Volgende keer: ${wanneerTekst(f.dueT)}.</p>`;
  return '';
}
function planningKaart(){
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length, m=p.filter(x=>dagenTot(x.t)===1).length, w=p.filter(x=>dagenTot(x.t)>1&&dagenTot(x.t)<7).length;
  return `<div class="kaart"><h3 class="kaartkop">Herhaalplanning</h3>
    <div class="hteller"><div><b>${v}</b><small>vandaag</small></div><div><b>${m}</b><small>morgen</small></div><div><b>${w}</b><small>deze week</small></div></div>
    ${p.length?'':'<p class="klein zacht">Nog niets gepland. Beheers je een onderdeel (80%), dan komt het na 2 dagen terug.</p>'}
    <div class="voet" style="margin-top:8px">${v?`<button class="knop klein" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button>`:''}<button class="knop zacht klein" onclick="go('planning')">Bekijk planning</button></div></div>`;
}
SCHERMEN.planning=()=>{
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length;
  const dagen=Array.from({length:14},(_,i)=>{ const t=dagStart(Date.now())+i*DAG; const n=p.filter(x=>Math.max(0,dagenTot(x.t))===i).length;
    return `<div class="hdag ${i===0?'nu':''}"><small>${i===0?'vandaag':new Date(t).toLocaleDateString('nl-NL',{weekday:'short'})}</small><b>${new Date(t).getDate()}</b><span style="height:${n?Math.min(48,10+n*7):0}px" title="${n} herhalingen">${n||''}</span></div>` }).join('');
  const groep=(titel,f)=>{ const l=p.filter(x=>f(dagenTot(x.t))); if(!l.length) return '';
    return `<h3 class="kaartkop" style="margin-top:18px">${titel} <span class="zacht">(${l.length})</span></h3>${l.map(x=>{ const ld=LD[x.k];
      const info=x.soort==='fout'?`<span class="hsoort fout">Foutenbank</span> nog ${x.f.nodig-(x.f.rij||0)}× goed nodig`:`<span class="hsoort">Onderhoud</span> ${intervalLadder(x.x.h||0)}`;
      return `<div class="rij"><span class="hbol" style="background:${DOM[ld.dom].k}"></span><div style="flex:1"><b>${esc(ld.naam)}</b><br><small class="zacht">Niveau ${ld.niv} · ${esc(DOM[ld.dom].naam)} · ${wanneerTekst(x.t)}</small><div class="klein">${info}</div></div></div>` }).join('')}` };
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Herhaalplanning</span><h1>Op tijd herhalen = langer onthouden</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Wat je net geleerd hebt, zakt na een paar dagen weer weg. Daarom komt elk onderdeel dat je beheerst <b>op vaste momenten terug</b>. Heb je het goed, dan duurt het steeds langer tot de volgende keer:</p>
   <p class="mid">${intervalLadder(-1).replace('hladder','hladder groot')}</p>
   <p class="klein zacht">2 dagen → 1 week → 2 weken → 1 maand → 2 maanden. Is het weggezakt, dan begin je weer bij 2 dagen. Fouten uit je foutenbank komen sneller terug: dezelfde of volgende ronde, dan na 1 en 3 dagen.</p>
   <div class="hstrip">${dagen}</div>
   ${v?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button></div>`:''}
   ${groep('Vandaag',d=>d<=0)}${groep('Morgen',d=>d===1)}${groep('Deze week',d=>d>1&&d<7)}${groep('Later',d=>d>=7)}
   ${p.length?'':'<p class="zacht">Er staat nog niets gepland. Oefen een onderdeel tot je het beheerst: dan verschijnt het hier.</p>'}
   </div></div>${VOET()}`;
};

// ===== Motivatie: progressiemeter "niveau omhoog", dagenteller en "dit kun je nu" na een ronde =====
// Geen weekdoel meer (keuze Sander): niets om te missen en niets dat terugvalt naar nul. Wel laten zien dat oefenen werkt.
// Rustig en volwassen: geen vlammetjes of puntenregen.
const OEFENDAG_SEC = 300;                  // een dag telt als oefendag vanaf 5 minuten oefenen
const dagSleutel = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const oefendag = d => ((S.dag||{})[dagSleutel(d)]||0)>=OEFENDAG_SEC;
// Dagenteller: alle dagen waarop je 5 minuten of meer oefende. Telt alleen op en gaat nooit terug naar nul.
const oefendagen = () => Object.values(S.dag||{}).filter(s=>s>=OEFENDAG_SEC).length;
// Progressiemeter: hoe ver je op weg bent in je niveau (gemiddelde van de domeinen, zelfde getal als op het startscherm).
function opWeg(n=S.niv){ if(!n) return 0; const l=DOMEINEN.map(d=>domB(n,d.id)); return Math.round(l.reduce((a,b)=>a+b,0)/l.length) }
const klaarVoorToets = (n=S.niv) => !!n && DOMEINEN.every(d=>domB(n,d.id)>=DREMPEL);
// Groei deze week: de stand bij het eerste bezoek van de week onthouden. Alleen vooruitgang wordt getoond, nooit een min.
function groeiWeek(){
  const w=weekId(), p=opWeg();
  if(!S.groei||S.groei.w!==w||S.groei.n!==S.niv) S.groei={w,n:S.niv,p};
  return Math.max(0,p-S.groei.p);
}
function groeiTekst(n,p,g){
  if(S.diplomas&&S.diplomas[n]&&n>=12) return 'Je hebt het hoogste niveau gehaald. Knap gedaan!';
  if(klaarVoorToets(n)) return `<b>Klaar voor de toets van Niveau ${n}.</b> Haal je hem, dan ga je naar Niveau ${n+1}.`;
  if(g>0) return `Deze week ben je <b>${g}% verder</b> gekomen.`;
  return 'Elke ronde brengt je een stukje verder.';
}
function weekKaart(){
  const n=S.niv, p=opWeg(n), g=groeiWeek(), od=oefendagen(), top=n>=12;
  const ma=new Date(); ma.setDate(ma.getDate()-((ma.getDay()+6)%7));
  const dagen=['ma','di','wo','do','vr','za','zo'].map((t,i)=>{ const d=new Date(ma); d.setDate(ma.getDate()+i); const vandaagIs=dagSleutel(d)===dagSleutel(new Date());
    return `<span class="wdag ${oefendag(d)?'ja':''} ${vandaagIs?'nu':''}" title="${oefendag(d)?'Geoefend':'Nog niet (of minder dan 5 minuten)'}">${t}</span>` }).join('');
  return `<div class="kaart weekkaart groeikaart"><h3 class="kaartkop">Jouw groei</h3>
    <p class="klein" style="margin:0 0 6px">${top?`Niveau ${n}`:`Op weg naar <b>Niveau ${n+1}</b>`}</p>
    <div class="groeimeter">${balk(p,klaarVoorToets(n)?'var(--goed)':'')}<b>${p}%</b></div>
    <p class="klein" style="margin:8px 0 0">${groeiTekst(n,p,g)}</p>
    <div class="wdagen">${dagen}</div>
    <p class="klein" style="margin:10px 0 0">${od?`Je hebt al <b>${od} oefendag${od===1?'':'en'}</b>.`:'Oefen 5 minuten en je eerste oefendag staat erop.'} Elke dag dat je 5 minuten oefent, telt erbij.</p></div>`;
}
// Na een ronde: welke leerdoelen kun je nu (net boven de 80%), en welke gingen flink vooruit.
function onthoudBegin(it){ if(SES&&SES.start&&SES.start.ld&&it&&it.ld&&!(it.ld in SES.start.ld)) SES.start.ld[it.ld]=Math.round(ldS(it.ld).b||0) }
function ditKunJeNuHtml(){
  if(!SES||!SES.start||!SES.start.ld) return '';
  const l=Object.entries(SES.start.ld).map(([k,v])=>({k,v,w:Math.round(ldS(k).b||0)})).filter(x=>LD[x.k]);
  const nu=l.filter(x=>x.v<DREMPEL&&x.w>=DREMPEL), beter=l.filter(x=>x.w<DREMPEL&&x.w-x.v>=10);
  const n=S.niv, p=opWeg(n), g=groeiWeek(), od=oefendagen();
  const regels=[];
  if(nu.length) regels.push(`<div class="ditkan"><span class="eyebrow">Dit kun je nu</span><ul>${nu.map(x=>`<li><b>${esc(LD[x.k].naam)}</b> <span class="zacht">${x.w}%</span></li>`).join('')}</ul></div>`);
  if(beter.length) regels.push(`<div class="ditkan"><span class="eyebrow">Flink vooruit</span><ul>${beter.slice(0,3).map(x=>`<li>${esc(LD[x.k].naam)} <span class="zacht">${x.v}% → ${x.w}%</span></li>`).join('')}</ul></div>`);
  regels.push(`<p class="klein zacht" style="margin:12px 0 0">${n<12?`Op weg naar Niveau ${n+1}: ${p}%`:`Niveau ${n}: ${p}%`}${g>0?` (deze week +${g}%)`:''} · ${od} oefendag${od===1?'':'en'}.</p>`);
  return `<div style="text-align:left;margin:16px 0">${regels.join('')}</div>`;
}

// ===== Instaptoets (plaatsing) en formatieve taaltoets per niveau =====
const VAST = it => { const l=LD[it.ld]; if(!l.antw) return 'mc'; return !l.opties||Math.random()<.65?'open':'mc' };
// Vaste regel: nooit meer dan twee meerkeuzevragen achter elkaar, ook niet in een toets.
const TOETS_VORMEN = ['open','mc','tik','volgorde','koppel','sab','tabel'];
function nietMcVormen(ld){ const v=[]; if(ld.tik) v.push('tik'); if(ld.volg) v.push('volgorde'); if(ld.koppel) v.push('koppel'); if(ld.antw) v.push('open'); return v }
function maakNietMc(ld,bron){ for(const vorm of shuffle(nietMcVormen(ld))){ try{ const it=maakItem(ld.id,{trede:3,vorm,bron}); if(it.vorm!=='mc') return it }catch(e){} } return null }
// in een lijst: na twee meerkeuzevragen wordt de derde een andere vorm (zelfde leerdoel, of een ander leerdoel uit hetzelfde domein)
function geenDrieMc(items,bron){
  for(let i=2;i<items.length;i++){ if(!(items[i].vorm==='mc'&&items[i-1].vorm==='mc'&&items[i-2].vorm==='mc')) continue;
    let n=maakNietMc(LD[items[i].ld],bron);
    if(!n){ for(const ld of shuffle(LDS.filter(l=>l.dom===items[i].dom&&l.niv===items[i].niv&&!l.oefen))){ n=maakNietMc(ld,bron); if(n) break } }
    if(!n&&!items.some((x,k)=>k>i&&x.vorm!=='mc')){ for(const ld of shuffle(LDS.filter(l=>l.niv===items[i].niv&&!l.oefen))){ n=maakNietMc(ld,bron); if(n) break } }
    if(n) items[i]=n; else { const j=items.findIndex((x,k)=>k>i&&x.vorm!=='mc'); if(j>0){ const t=items[i]; items[i]=items[j]; items[j]=t } } }
  return items;
}

const nivMax=()=>Math.max(...LDS.map(l=>l.niv));
const nivMin=()=>Math.min(...LDS.map(l=>l.niv));
// ---------- instaptoets: blokken van 4 (één per domein), trapsgewijs omhoog of omlaag ----------
function instapBlok(k){
  return DOMEINEN.map(d=>{ const l=toetsLds(k,d.id); const ld=l[Math.floor(Math.random()*l.length)]; const it=maakItem(ld.id,{trede:3,bron:'instap'}); if(!['open','mc'].includes(it.vorm)) return maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'}); return it });
}
// Per vraag adaptief (trap): start op het niveau van de klas. Fout → volgende vraag één niveau lager.
// Twee keer achter elkaar goed op hetzelfde niveau → één niveau hoger. Zo komt de leerling uit op het
// niveau waar hij ongeveer 70% goed heeft. Domeinen wisselen elke vraag (G, V, M, B), 20 vragen (5 per domein).
// Plaatsing is voorzichtig: een niveau telt pas met minstens 3 vragen op dat niveau en 60% goed; een goed
// antwoord met "Gok" telt half (de gokkans bij meerkeuze is 25%). Bij twijfel het lagere niveau: omhoog gaat vanzelf.
const INSTAP_N = 20;
// open vraag waar het kan (geen gokkans); jonge leerlingen (tikken) en leerdoelen zonder open vorm: meerkeuze
function instapVorm(ld){ if(!ld.antw) return 'mc'; if(ld.opties&&typeof invoerStap==='function'&&invoerStap(ld)==='tik') return 'mc'; return 'open' }
// Begin groep 3: trede 0 onder niveau 1 (leerdoelen met `begin`). De instaptoets van groep 3 begint daar; bij fouten blijft
// de leerling daar, met twee keer goed gaat hij door naar niveau 1. Op niveau 1 zelf komen de beginleerdoelen niet terug.
const heeftBegin = () => LDS.some(l=>l.begin);
const instapMin = () => heeftBegin() ? 0 : nivMin();
function instapLds(k,d){ if(k<1){ const b=LDS.filter(l=>l.begin&&!l.oefen&&l.dom===d); return b.length?b:LDS.filter(l=>l.begin&&!l.oefen) } const l=toetsLds(k,d); const z=l.filter(x=>!x.begin); return z.length?z:l }
function instapVraag(){
  const d=DOMEINEN[SES.log.length%4].id; let l=instapLds(SES.k,d).filter(x=>!SES.gebruikt.includes(x.id)); if(!l.length) l=instapLds(SES.k,d);
  const ld=l[Math.floor(Math.random()*l.length)]; SES.gebruikt.push(ld.id);
  const vorm=instapVorm(ld); let it=maakItem(ld.id,{trede:3,bron:'instap',vorm:vorm||undefined}); if(!TOETS_VORMEN.includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'});
  // twee meerkeuzevragen gehad? dan nu typen, tikken, een zin maken of koppelen
  const vormen=SES.vormen=SES.vormen||[];
  if(it.vorm==='mc'&&vormen.slice(-2).length===2&&vormen.slice(-2).every(v=>v==='mc')){
    let n=maakNietMc(ld,'instap'); if(!n) for(const x of shuffle(l)){ n=maakNietMc(x,'instap'); if(n){ SES.gebruikt.push(x.id); break } }
    // dit domein heeft op dit niveau alleen meerkeuze (bijvoorbeeld lezen): neem dan een vraag uit een ander domein
    if(!n){ const alle=shuffle([...new Set(DOMEINEN.flatMap(dd=>instapLds(SES.k,dd.id)))]); for(const x of alle.filter(x=>!SES.gebruikt.includes(x.id)).concat(alle)){ n=maakNietMc(x,'instap'); if(n){ SES.gebruikt.push(x.id); break } } }
    if(n) it=n }
  // nooit twee keer dezelfde vraag in één instaptoets
  const sleutel=x=>[vraagTekstVan(x),x.tekst,x.antw,(x.opties||[]).filter(o=>o.goed).map(o=>o.t).join(),JSON.stringify([x.paren||x.koppel||null,x.stappen||null,x.tik?x.tik.woorden:null])].map(y=>String(y||'').replace(/<[^>]+>/g,'').trim()).join('|'), gehad=SES.vragen=SES.vragen||[];
  for(let poging=0;gehad.includes(sleutel(it))&&poging<25;poging++){ const x=poging<15?LD[it.ld]:l[Math.floor(Math.random()*l.length)]; try{ const n=maakItem(x.id,{trede:3,vorm:it.vorm,bron:'instap'}); if(n.vorm===it.vorm) it=n }catch(e){} }
  gehad.push(sleutel(it)); vormen.push(it.vorm); it.instapK=SES.k;
  SES.blok=[it]; SES.bi=0;
}
function startInstap(){
  let k=Math.max(nivMin(),Math.min(STARTNIVEAU_KLAS[S.klas]||5,nivMax())); if(k===nivMin()&&heeftBegin()) k=0;   // groep 3: begin bij de beginstof
  SES={soort:'instap',titel:'Instaptoets',k,startK:k,reeks:0,gebruikt:[],log:[],res:[],i:0,n:INSTAP_N,start:Date.now()};
  instapVraag(); volgendeItem();
}
const instapPunt = x => x.goed ? (x.zeker===false?.5:1) : 0;
function instapNiveau(log){
  const st={}; log.forEach(x=>{ st[x.niv]=st[x.niv]||[0,0]; st[x.niv][1]++; st[x.niv][0]+=instapPunt(x) });
  const ok=Object.keys(st).map(Number).filter(n=>st[n][1]>=3&&st[n][0]/st[n][1]>=.6);
  if(ok.length) return Math.max(...ok);
  // geen niveau met genoeg bewijs: het laagste niveau van de laatste 6 vragen (daar kwam de trap op uit)
  return Math.max(instapMin(),Math.min(...log.slice(-6).map(x=>x.niv)));
}
// Profiel per domein: op welk niveau zit de leerling in dit domein ongeveer? Hoogste niveau waarop dit domein
// een (zeker) goed antwoord had, maar nooit hoger dan het plaatsingsniveau; een fout op of onder het plaatsingsniveau
// zonder goed antwoord daarboven = één niveau lager. Met 5 vragen per domein is dit een indicatie, geen oordeel.
function instapProfiel(log,niv){
  const p={}; DOMEINEN.forEach(d=>{ const l=log.filter(x=>x.dom===d.id); if(!l.length){ p[d.id]=niv; return }
    const goedOp=l.filter(x=>x.goed&&x.zeker!==false).map(x=>x.niv); const foutOnder=l.filter(x=>!x.goed&&x.niv<=niv).map(x=>x.niv);
    let e=goedOp.length?Math.min(niv,Math.max(...goedOp)):niv-1;
    if(foutOnder.length&&!goedOp.some(g=>g>=Math.min(...foutOnder))) e=Math.min(e,Math.min(...foutOnder)-1);
    p[d.id]=Math.max(nivMin(),Math.min(niv,e)) });
  return p;
}
function instapAntwoord(res){
  const it=Q.it; SES.log.push({niv:it.instapK!=null?it.instapK:it.niv,dom:it.dom,ld:it.ld,goed:res.goed,zeker:res.zeker,it,res}); SES.res.push(res.goed); SES.i++;
  if(res.goed){ SES.reeks++; if(SES.reeks>=2&&SES.k<nivMax()){ SES.k++; SES.reeks=0 } }
  else { SES.reeks=0; if(SES.k>instapMin()) SES.k--; }
  if(SES.log.length>=INSTAP_N) return instapKlaar(instapNiveau(SES.log));
  instapVraag(); volgendeItem();
}
// Leer van je fouten: na de instaptoets kun je elke foute vraag openklikken (zo werkt het in alle vakken van Op Niveau).
function vraagTekstVan(it){ return it.vorm==='sab'?it.sab.intro:it.vorm==='koppel'?it.kvraag:it.vorm==='tik'?it.tik.vraag:it.vorm==='volgorde'?it.vvraag:it.vraag }
function foutenLijstHtml(fout){
  if(!fout.length) return '';
  return `<div class="foutenlijst"><h3>Leer van je fouten</h3><p class="zacht klein">Tik op een vraag. Je ziet dan het goede antwoord en waarom het zo is.</p>${fout.map((a,n)=>{ const it=a.it, d=DOM[it.dom]; return `<details class="kaart fout-open" style="--k:${d.k}"><summary><span class="foutnr">${n+1}</span>${esc(d.naam)} · ${esc(LD[it.ld].naam)}</summary>
   ${it.tekst?`<details><summary>Bekijk de tekst</summary><div class="leestekst">${it.tekst}</div></details>`:''}<div class="vraag">${vraagTekstVan(it)}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
   <div class="fb fout"><p>Jouw antwoord: <b>${esc(a.res.gegeven||'')}</b></p>${a.res.juist?`<p>Goed antwoord: <b>${esc(a.res.juist)}</b></p>`:''}${a.res.fb?`<p>${a.res.fb}</p>`:''}</div>
   <div class="anders"><span class="eyebrow" style="color:var(--knop)">Zo zit het</span>${uitwerkingHtml(it)||andersHtml(it)}</div></details>` }).join('')}</div>`;
}
function instapKlaar(niv){
  const begin=niv<nivMin(); niv=Math.max(nivMin(),niv);
  oefenActief=false;
  // goed beantwoorde leerdoelen hoeven niet met het uitgewerkte voorbeeld te beginnen
  SES.log.forEach(x=>{ const s=ldS(x.ld); if(x.goed&&s.tr===0) S.ld[x.ld]=Object.assign({},s,{b:Math.max(s.b,x.zeker===false?20:35),n:1,tr:x.zeker===false?2:3,l:Date.now(),u:Date.now()}) });
  const vorige=S.niv;
  S.niv=niv; S.max=Math.max(S.max||0,niv); S.rec=[]; S.recNiv=niv;
  S.plaatsing={niv,begin,tijd:Date.now(),vragen:SES.log.length,goed:SES.log.filter(x=>x.goed).length,profiel:instapProfiel(SES.log,niv)};
  DOMEINEN.forEach(d=>werkDomBij(niv,d.id));
  const perNiv={}; SES.log.forEach(x=>{ perNiv[x.niv]=perNiv[x.niv]||[0,0]; perNiv[x.niv][1]++; if(x.goed) perNiv[x.niv][0]++ });
  const perDom={}; DOMEINEN.forEach(d=>{ const l=SES.log.filter(x=>x.dom===d.id); perDom[d.id]=l.length?Math.round(100*l.filter(x=>x.goed).length/l.length):'' });
  event({t:'toets',soort:'Instaptoets',niveau:niv,profiel:S.plaatsing.profiel,poging:1,totaal:Math.round(100*S.plaatsing.goed/S.plaatsing.vragen),perDomein:perDom,geslaagd:true,duurMin:Math.round((Date.now()-SES.start)/60000)});
  badgesBijwerken(); bewaar();
  const N=NIVEAUS[niv-1];
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Uitslag instaptoets</span><div class="nivbadge">${niv}</div>
   <h2 style="margin:6px 0">Je start op Niveau ${niv}</h2><p class="zacht">${esc(N.titel)} · ${esc(N.ref)}</p>
   ${begin?'<p>Je begint bij de eerste stappen van groep 3: letters, klanken en korte woorden lezen. Gaat dat goed, dan komt de rest van Niveau 1 vanzelf.</p>':''}<p>Je maakte ${S.plaatsing.vragen} opgaven en had er ${S.plaatsing.goed} goed. ${vorige&&vorige!==niv?`Je stond eerst op Niveau ${vorige}.`:''}</p>
   <div style="text-align:left;margin:16px auto;max-width:380px">${Object.keys(perNiv).sort().map(n=>`<div class="minirij"><span>${+n<1?'Beginstof groep 3':'Niveau '+n}</span>${balk(100*perNiv[n][0]/perNiv[n][1])}<b>${perNiv[n][0]}/${perNiv[n][1]}</b></div>`).join('')}</div>
   ${DOMEINEN.some(d=>S.plaatsing.profiel[d.id]<niv)?`<div class="kaart melden" style="text-align:left"><b>Extra aandacht:</b> in ${DOMEINEN.filter(d=>S.plaatsing.profiel[d.id]<niv).map(d=>`${d.naam} (rond Niveau ${S.plaatsing.profiel[d.id]})`).join(', ')} ging het nog wat lastiger. Daar krijg je in het begin vaker opgaven van een lager niveau om de basis stevig te maken.</div>`:''}
   ${foutenLijstHtml(SES.log.filter(x=>!x.goed&&x.it))}
   <p>Vanaf nu oefen je op jouw niveau. Elk onderdeel begint met een uitgelegd voorbeeld, daarna doe je het steeds meer zelf. Staan alle vier de domeinen op 80%, dan maak je de taaltoets en ga je naar het volgende niveau.</p>
   <div class="voet" style="justify-content:center"><button class="knop groot" onclick="go('home')">Naar mijn dashboard</button></div></div></div>`});
}

// ---------- taaltoets ----------
function toetsHerkDoms(n){ // domeinen die na een niet-gehaalde toets nog moeten
  const laatste=[...S.toetsen].reverse().find(t=>t.niveau===n&&t.soort==='Taaltoets'); if(!laatste||laatste.geslaagd) return null;
  return laatste.terug&&laatste.terug.length?laatste.terug:null;
}
SCHERMEN.toetsIntro=function(p){
  const n=p.niv, herk=toetsHerkDoms(n); const doms=herk||DOMEINEN.map(d=>d.id); const per=herk?8:6;
  return `<section class="foto paginakop" style="${foto('toets')};border-radius:0;min-height:240px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:var(--acc);display:block;margin-top:10px">Formatieve taaltoets</span><h1>${herk?'Herkansing ':''}Niveau ${n}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>${herk?`Je maakt alleen opgaven uit de domeinen die de vorige keer onder 80% bleven: <b>${doms.map(d=>DOM[d].naam).join(', ')}</b>.`:'Een gemengde toets over alle vier de domeinen: leesteksten, woorden, spelling en zinnen, met open en gesloten vragen en minstens één Saboteur.'}</p>
   <ul class="lijst"><li>${doms.length*per} opgaven. Je krijgt pas na de toets te zien wat goed en fout was.</li><li>Gehaald als je per domein minstens 80% goed hebt. Zit je in een domein net onder die grens, dan krijg je daar 4 extra vragen. Met 70% van alle vragen in dat domein goed haal je het dan alsnog.${n<nivMax()?` Dan ga je door naar Niveau ${n+1}.`:''}</li><li>Lees rustig. Bij leesvragen mag je de tekst zo vaak teruglezen als je wilt.</li></ul>
   <div class="voet"><button class="knop groot" onclick="startToets(${n})">Start de toets</button></div></div></div>`;
};
function startToets(n){
  const herk=toetsHerkDoms(n); const doms=herk||DOMEINEN.map(d=>d.id); const per=herk?8:6; const items=[];
  doms.forEach(d=>{ const lds=shuffle(toetsLds(n,d)); for(let i=0;i<per;i++){ const ld=lds[i%lds.length]; let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(it.vorm==='volgorde'||it.vorm==='v3') it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); items.push(it) } });
  // minstens 3 toetsopgaven in de stijl van de doorstroomtoets (als het niveau ze heeft)
  const ctxLds=shuffle(LDS.filter(l=>l.niv===n&&l.ctx&&doms.includes(l.dom)));
  for(const ld of ctxLds){ if(items.filter(x=>LD[x.ld].ctx).length>=3) break; if(items.some(x=>x.ld===ld.id)) continue; const j=items.findIndex(x=>x.dom===ld.dom&&!LD[x.ld].ctx); if(j>=0){ let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); items[j]=it } }
  if(!items.some(x=>x.vorm==='sab')){ const kan=items.map((x,i)=>i).filter(i=>LD[items[i].ld].sab); if(kan.length){ const i=kan[Math.floor(Math.random()*kan.length)]; items[i]=maakItem(items[i].ld,{trede:3,vorm:'sab',bron:'toets'}) } }
  SES={soort:'toets',titel:'Taaltoets Niveau '+n,niv:n,herk,items:geenDrieMc(shuffle(items),'toets'),antw:[],res:[],i:0,n:items.length,start:Date.now()};
  volgendeItem();
}
// Slaagregel met doortoetsen. Met 6 vragen per domein en 80% in álle domeinen zakte een leerling die 85% echt
// beheerst in ongeveer 2 van de 3 keer, puur door toeval. Nu: per domein 80% of meer = gehaald; tussen 60% en 80%
// (bij 6 vragen: 4 goed) = twijfel, dan 4 extra vragen in dat domein en gehaald bij 70% over alle vragen van dat domein.
// Kans om te slagen (alle 4 domeinen): echte beheersing 70% ≈ 16%, 85% ≈ 76%, 90% ≈ 92% (was 36% en 62%).
const TOETS_EXTRA = 4, TOETS_TWIJFEL = .6, TOETS_NA_EXTRA = .7;
function toetsDomeinUitslag(d){
  const l=SES.antw.filter(a=>a.it.dom===d); const g=l.filter(a=>a.res.goed).length; const p=g/Math.max(1,l.length);
  const verlengd=(SES.verlengd||[]).includes(d);
  return {n:l.length,g,p,verlengd,gehaald: verlengd ? p>=TOETS_NA_EXTRA-1e-9 : p>=DREMPEL/100-1e-9, twijfel:!verlengd&&p<DREMPEL/100-1e-9&&p>=TOETS_TWIJFEL-1e-9};
}
function toetsVerlengen(){
  const doms=SES.herk||DOMEINEN.map(d=>d.id); if(SES.verlengd) return false;
  const twijfel=doms.filter(d=>toetsDomeinUitslag(d).twijfel); SES.verlengd=twijfel; if(!twijfel.length) return false;
  const extra=[]; twijfel.forEach(d=>{ const gehad=SES.antw.filter(a=>a.it.dom===d).map(a=>a.it.ld); const lds=shuffle(toetsLds(SES.niv,d)).sort((a,b)=>gehad.filter(x=>x===a.id).length-gehad.filter(x=>x===b.id).length);
    for(let i=0;i<TOETS_EXTRA;i++){ const ld=lds[i%lds.length]; let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc','sab','tabel'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); extra.push(it) } });
  SES.items=SES.items.slice(0,SES.i).concat(geenDrieMc(SES.items.slice(SES.i).concat(shuffle(extra)),'toets')); SES.n=SES.items.length;
  melding(`Bijna! In ${twijfel.map(d=>DOM[d].naam).join(' en ')} zit je net onder de grens. Je krijgt nog ${extra.length} vragen om het zeker te weten.`,6000);
  return true;
}
function eindeToets(){
  if(toetsVerlengen()) return _volgendeItem();
  oefenActief=false; const n=SES.niv; const per={}; const doms=SES.herk||DOMEINEN.map(d=>d.id);
  const uit={}; doms.forEach(d=>{ uit[d]=toetsDomeinUitslag(d); per[d]=Math.round(100*uit[d].p) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/SES.antw.length);
  const terug=doms.filter(d=>!uit[d].gehaald); const geslaagd=!terug.length;
  const poging=S.toetsen.filter(t=>t.niveau===n&&t.soort==='Taaltoets').length+1;
  const t={eid:eid(),tijd:Date.now(),soort:'Taaltoets',niveau:n,poging,totaal,perDomein:per,verlengd:SES.verlengd||[],geslaagd,terug:geslaagd?[]:(terug.length?terug:doms),duurMin:Math.round((Date.now()-SES.start)/60000)};
  S.toetsen=S.toetsen.concat([t]);
  // foute toetsvragen gaan de foutenbank in; ook de leerdoelen worden bijgewerkt
  SES.antw.forEach(a=>verwerkStil(a.it,a.res));
  if(geslaagd){
    S.diplomas[n]={tijd:Date.now(),score:totaal,poging};
    doms.forEach(d=>{ const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:false,st:'beheerst',u:Date.now()}) });
    if(S.niv===n&&n<nivMax()){ S.niv=n+1; S.max=Math.max(S.max||0,n+1); S.rec=[]; S.recNiv=n+1 }
  } else {
    t.terug.forEach(d=>{ ldsVan(n,d).forEach(l=>{ const x=ldS(l.id); if(x.b>75) S.ld[l.id]=Object.assign({},x,{b:75,u:Date.now()}) }); const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:true,u:Date.now()}); werkDomBij(n,d) });
  }
  event(Object.assign({t:'toets'},t));
  badgesBijwerken(); bewaar();
  SES.uitslag=t; toonToetsUitslag();
}
function verwerkStil(it,res){ // toetsvraag: beheersing en foutenbank bijwerken zonder feedbackscherm
  const x=Object.assign({},ldS(it.ld)); x.b=rondaf(x.b+(res.goed?.15:.25)*((res.goed?100:0)-x.b),1); x.n++; x.u=Date.now(); if(x.tr===0) x.tr=res.goed?3:1; S.ld[it.ld]=x;
  if(!res.goed){ foutenbank(it,res); event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Toets: '+(TREDE_LABEL[it.vorm]||it.vorm),trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,misc:misTag(res.fb,res.mis)}) }
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
}
function toonToetsUitslag(){
  const t=SES.uitslag, n=t.niveau; const fout=SES.antw.filter(a=>!a.res.goed).length;
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Taaltoets Niveau ${n}</span>
   <div class="cijfer ${t.geslaagd?'vold':''}">${t.totaal}%</div>
   <h2>${t.geslaagd?(n<nivMax()?`Gehaald! Je gaat door naar Niveau ${n+1}.`:'Gehaald! Je hebt het hoogste niveau van de app gehaald (4F-niveau).'):'Nog niet gehaald'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(t.perDomein).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(t.perDomein[d],DOM[d].k)}<b>${t.perDomein[d]}%</b></div>`).join('')}</div>
   ${(t.verlengd||[]).length?`<p class="zacht klein">Extra vragen gehad in ${t.verlengd.map(d=>DOM[d].naam).join(', ')}. Daar telde 70% over alle vragen van dat domein.</p>`:''}
   ${t.geslaagd?'':`<p>Je gaat terug naar <b>${t.terug.map(d=>DOM[d].naam).join(', ')}</b>. Staat dat weer op 80%, dan maak je een herkansing met alleen die domeinen.</p>`}
   ${fout?`<p>Je had ${fout} vragen fout. Bekijk ze nu: per vraag zie je de uitwerking en kies je zelf wat er misging.</p>`:''}
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:`<button class="knop" onclick="go('home')">Naar dashboard</button>`}</div></div></div>`});
}
// na de toets: per foute vraag de uitwerking, zelf het fouttype kiezen, daarna 2 spiegelopgaven uit het zwakste onderdeel
function toonReview(){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; if(!a) return naReview();
  const it=a.it; const d=DOM[it.dom];
  go('uitslag',{html:`<div class="wrap" id="qz"><div class="top"><h1>Fout ${SES.ri+1} van ${fout.length}</h1></div><div class="kaart" style="--k:${d.k}">
   <span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(LD[it.ld].naam)}</span>
   ${it.tekst?`<details><summary>Bekijk de tekst</summary><div class="leestekst">${it.tekst}</div></details>`:''}<div class="vraag">${it.vorm==='sab'?it.sab.intro:it.vorm==='koppel'?it.kvraag:it.vorm==='tik'?it.tik.vraag:it.vorm==='volgorde'?it.vvraag:it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
   <div class="fb fout"><p>Jouw antwoord: <b>${esc(a.res.gegeven)}</b>${a.res.zeker===true?' (zeker)':a.res.zeker===false?' (gok)':''}</p>${a.res.juist?`<p>Goed antwoord: <b>${esc(a.res.juist)}</b></p>`:''}${a.res.fb?`<p>${a.res.fb}</p>`:''}</div>
   <div class="anders"><span class="eyebrow" style="color:var(--knop)">Uitwerking (kijkwijzer)</span>${uitwerkingHtml(it)||andersHtml(it)}</div>
   <label class="label">Wat ging er mis? Kies zelf.</label><div class="segment breed">${['Regel niet gekend','Woord niet gekend','Niet goed gelezen','Te snel gewerkt'].map(f=>`<button onclick="kiesFouttype('${f}')">${f}</button>`).join('')}</div></div></div>`});
}
function kiesFouttype(f){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; a.fouttype=f;
  event({t:'fout',eid:a.it.key+'-ft',niveau:a.it.niv,domein:a.it.dom,leerdoel:a.it.ld,opgave:a.it.key,type:'Fouttypering na toets',trede:3,gegeven:a.res.gegeven,juist:a.res.juist,zeker:a.res.zeker,fouttype:f});
  SES.ri++; toonReview();
}
function naReview(){
  // zwakste onderdeel: domein met laagste toetsscore, daarbinnen leerdoel met laagste beheersing
  const t=SES.uitslag; const d=Object.keys(t.perDomein).sort((a,b)=>t.perDomein[a]-t.perDomein[b])[0];
  const ld=ldsVan(t.niveau,d).sort((a,b)=>ldS(a.id).b-ldS(b.id).b)[0];
  const ctx={modus:'ld',ld:ld.id,niv:t.niveau};
  SES={soort:'oefen',ctx,titel:'Gericht oefenen: '+ld.naam,n:2,i:0,res:[],recent:[],start:{b:DOMEINEN.map(x=>domB(t.niveau,x.id))}};
  melding('Nu 2 gerichte opgaven uit je zwakste onderdeel.');
  toonItem(maakItem(ld.id,{trede:3,vorm:LD[ld.id].antw?'open':'mc',bron:'oefen'}));
}
// toets: na de laatste vraag naar de uitslag
const _volgendeItem=volgendeItem;
volgendeItem=function(){ if(SES&&SES.soort==='toets'&&SES.i>=SES.n) return eindeToets(); return _volgendeItem() };

// ===== Taalflits: automatiseringsronde van 2 minuten (spelling, werkwoorden, woorden: snel en foutloos) =====
// Snel en foutloos herkennen van woordbeelden en werkwoordvormen maakt het werkgeheugen vrij voor lezen en schrijven.
// De flits gebruikt korte leerdoelen (vlag flits:true) van het eigen niveau en de twee niveaus eronder.
const FIT_TIJD = 120;
let FIT=null;
function flitsLeerdoelen(niv){ const l=LDS.filter(x=>x.flits&&x.opties&&x.niv<=niv&&x.niv>=niv-2); return l.length?l:LDS.filter(x=>x.flits&&x.opties&&x.niv<=Math.max(niv,3)) }
function startFit(){
  const niv=Math.max(1,S.niv||1);
  FIT={lds:flitsLeerdoelen(niv),start:Date.now(),goed:0,fout:[],n:0,it:null}; oefenActief=true;
  go('fit'); fitVolgende(); FIT.tik=setInterval(fitTik,250);
}
function fitVolgende(){
  const ld=FIT.lds[Math.floor(Math.random()*FIT.lds.length)]; let it; try{ it=maakItem(ld.id,{trede:3,vorm:'mc',bron:'flits'}) }catch(e){ return fitVolgende() }
  FIT.it=it; $('#fitSom').innerHTML=it.vraag;
  $('#fitOpties').innerHTML=it.opties.map((o,i)=>`<button class="optie" onclick="fitAntw(${i})"><span class="l">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('');
}
function fitTik(){ const over=Math.max(0,FIT_TIJD-(Date.now()-FIT.start)/1000); const b=$('#fitBalk'); if(!b){ clearInterval(FIT.tik); return } b.style.width=(100*over/FIT_TIJD)+'%'; $('#fitTijd').textContent=Math.ceil(over)+' s'; if(over<=0) fitKlaar() }
function fitAntw(i){
  const it=FIT.it; if(!it) return; FIT.n++; laatsteTik=Date.now(); const o=it.opties[i]; const ok=o.goed; const juist=it.opties.find(x=>x.goed).t;
  if(ok) FIT.goed++; else FIT.fout.push({vraag:zonderHtml(it.vraag),juist:zonderHtml(juist),type:LD[it.ld].naam});
  const f=$('#fitFb'); f.className='fitfb '+(ok?'g':'f'); f.innerHTML=ok?'Goed!':`Net niet: <b>${juist}</b>`;
  $('#fitScore').textContent=FIT.goed; fitVolgende();
}
function fitKlaar(){
  clearInterval(FIT.tik); oefenActief=false;
  const f=S.fit||{best:0,keer:0,hist:[]}; const nieuwRecord=FIT.goed>f.best;
  S.fit={best:Math.max(f.best,FIT.goed),keer:(f.keer||0)+1,hist:(f.hist||[]).concat([{t:Date.now(),g:FIT.goed,n:FIT.n}]).slice(-30),u:Date.now()};
  bewaar();
  const pct=FIT.n?Math.round(100*FIT.goed/FIT.n):0; const types={}; FIT.fout.forEach(x=>types[x.type]=(types[x.type]||0)+1);
  $('#app').innerHTML=`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Taalflits</span>
    <div class="nivbadge">${FIT.goed}</div><h2 style="margin:6px 0">${nieuwRecord?'Nieuw record!':'goed in 2 minuten'}</h2>
    <p class="zacht">${FIT.n} geprobeerd · ${pct}% goed · jouw record: ${S.fit.best}</p>
    ${FIT.fout.length?`<div style="text-align:left;max-width:460px;margin:14px auto"><b>Kijk hier nog even naar:</b><ul class="lijst">${FIT.fout.slice(0,8).map(x=>`<li>${esc(x.vraag)} <b>${esc(x.juist)}</b></li>`).join('')}</ul>${Object.keys(types).length?`<p class="klein zacht">Meeste fouten bij: ${esc(Object.entries(types).sort((a,b)=>b[1]-a[1])[0][0])}</p>`:''}</div>`:'<p>Geen enkele fout. Knap!</p>'}
    <p class="klein">Tip: doe de Taalflits aan het begin van de les. Woorden die je in één keer goed ziet, kosten je hoofd geen moeite meer.</p>
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button><button class="knop" onclick="startFit()">Nog een ronde</button></div></div></div>`;
}
SCHERMEN.fit=()=>`<div class="wrap smal" id="fitScherm"><div class="top"><button class="terug" onclick="clearInterval(FIT&&FIT.tik);go('home')">← Stoppen</button><h1>Taalflits</h1><span class="chip">Goed: <b id="fitScore">0</b></span><span class="chip" id="fitTijd">120 s</span></div>
  <div class="fitbalk"><i id="fitBalk"></i></div>
  <div class="kaart mid fitkaart"><div class="fitsom fitvraag" id="fitSom"></div>
  <div class="opties" id="fitOpties"></div>
  <div id="fitFb" class="fitfb"></div></div>
  <p class="klein zacht mid">Kies zo snel mogelijk het goede antwoord. Een fout kost geen punten, maar je ziet hem wel terug aan het eind.</p></div>`;

// ===== Denkfouten: elke fout krijgt een categorie (over leerdoelen heen) =====
// Een leerdoel kan de categorie zelf meegeven (derde element van een fout of optie: 'dt', 'kofschip', ...).
// Anders wordt de feedbacktekst herkend. De docent ziet per klas welke denkfouten het vaakst voorkomen, met een tip
// voor een korte instructie aan de instructietafel.
const MISCONCEPTIES = [
  {id:'dt',naam:'Werkwoord tegenwoordige tijd: t vergeten of te veel',re:/stam \+ t|stam plus t|geen t|zonder t|achter de persoonsvorm|t erachter|-dt|dt-|word je|vind je|jij\/je achter/,
   tip:'Laat de leerling hardop de vaste stappen doorlopen: zoek de persoonsvorm, zoek het onderwerp, kies ik → stam, hij/zij/het → stam + t, jij achter de pv → stam. Oefen met een werkwoord waarbij je de t hoort (lopen) als controle.'},
  {id:'kofschip',naam:'Verleden tijd en voltooid deelwoord (\'t kofschip)',re:/kofschip|verleden tijd|voltooid deelwoord|-te\b|-de\b|gefietst|ge\+stam|verleng/,
   tip:'Laat de stam opschrijven en de laatste letter checken in \'t kofschip (t, k, f, s, ch, p). Let op v en z: kijk naar het hele werkwoord (verhuizen: z, dus verhuisde; leven: v, dus leefde). Verleng het voltooid deelwoord om d of t te horen (verhuisd → de verhuisde kast).'},
  {id:'klankgroep',naam:'Verdubbelen en verenkelen (klankgroepen)',re:/klankgroep|lettergreep|dubbel|één letter|een letter|verdubbel|verenkel|open|gesloten/,
   tip:'Klap het woord in klankgroepen. Eindigt de klankgroep op een korte klank, dan komt er een medeklinker bij (bak-ken). Eindigt hij op een lange klank, dan één klinker (ma-nen).'},
  {id:'klank',naam:'Klank-tekenkoppeling (ei/ij, au/ou, g/ch, d/t aan het eind)',re:/ei of ij|ei\/ij|au\/ou|au of ou|lange ij|korte ei|langer maken|verlengen|hond|honden|g of ch|klinkt als/,
   tip:'Bespreek de "weetwoorden": die moet je onthouden. Gebruik een woordkaart met de bekende ei- en au-woorden. Bij d/t of b/p aan het eind: maak het woord langer.'},
  {id:'hoofdletter',naam:'Hoofdletters en leestekens',re:/hoofdletter|leesteken|komma|punt|vraagteken|uitroepteken|aanhalingsteken|apostrof|trema|koppelteken/,
   tip:'Kies één afspraak per week (bijvoorbeeld hoofdletter bij namen) en laat leerlingen hun eigen tekst daar gericht op nakijken.'},
  {id:'tussenn',naam:'Tussen-n, samenstellingen en meervoud',re:/tussen-n|samenstelling|aan elkaar|los schrijven|meervoud|-en-|-e-/,
   tip:'Laat het eerste deel in het meervoud zetten: pannen → pannenkoek. Bespreek de uitzonderingen (zonnebril) apart.'},
  {id:'letterlijk',naam:'Leesvraag: antwoord niet in de tekst teruggezocht',re:/staat niet in de tekst|lees nog eens|zoek terug|staat er|letterlijk|niet gezegd/,
   tip:'Modelleer hardop: lees de vraag, onderstreep het kernwoord, zoek dat woord in de tekst en lees twee zinnen ervoor en erna.'},
  {id:'afleiden',naam:'Leesvraag: niet goed afgeleid of te ver doorgedacht',re:/afleid|aanwijzing|tussen de regels|eigen mening|te ver|niet zeker|kun je niet weten/,
   tip:'Laat leerlingen bij elk antwoord een bewijs uit de tekst aanwijzen ("Hoe weet je dat?"). Wat je niet kunt aanwijzen, is gegokt.'},
  {id:'hoofdzaak',naam:'Hoofdzaak en bijzaak verwarren',re:/bijzaak|detail|hoofdgedachte|onderwerp van|te breed|te smal|alleen over|één alinea|deel van de tekst/,
   tip:'Laat per alinea in een paar woorden opschrijven waar die over gaat. De hoofdgedachte omvat alle alinea\'s; een detail past maar bij één.'},
  {id:'verband',naam:'Verwijs- en signaalwoorden',re:/verwijs|signaalwoord|tegenstelling|oorzaak|gevolg|reden|conclusie|opsomming|verwijst/,
   tip:'Maak een kaart met signaalwoorden per soort verband. Laat bij elk signaalwoord de twee delen aanwijzen die het verbindt.'},
  {id:'mening',naam:'Feit, mening en argumentatie',re:/feit|mening|standpunt|argument|drogreden|overtuig|tekstdoel/,
   tip:'Feit: kun je controleren. Mening: iemand vindt iets. Laat leerlingen bij een argument altijd de vraag "waarom?" stellen bij het standpunt.'},
  {id:'woord',naam:'Woordbetekenis niet gekend of uit de context gemist',re:/betekent|betekenis|woord|synoniem|tegengesteld|uitdrukking|figuurlijk|context/,
   tip:'Viertakt (Verhallen): voorbewerken, betekenis uitleggen met voorbeeld, consolideren (het woord vaak laten gebruiken), controleren. Laat het woord in een eigen zin gebruiken.'},
  {id:'zinsdeel',naam:'Persoonsvorm, onderwerp en andere zinsdelen',re:/persoonsvorm|onderwerp|lijdend|meewerkend|gezegde|bepaling|zinsdeel|ontleed/,
   tip:'Gebruik steeds dezelfde proeven: tijdproef en vraagproef voor de persoonsvorm, "wie of wat + pv?" voor het onderwerp.'},
  {id:'woordsoort',naam:'Woordsoorten',re:/woordsoort|zelfstandig naamwoord|bijvoeglijk|lidwoord|voornaamwoord|bijwoord|voorzetsel|voegwoord|telwoord/,
   tip:'Laat leerlingen de proef doen (kun je er de/het voor zetten? kun je het vervoegen?) in plaats van te raden op gevoel.'},
  {id:'stijl',naam:'Formuleren: dubbelop, verkeerde verwijzing of zinsbouw',re:/dubbelop|pleonasme|tautologie|contaminatie|congruentie|enkelvoud|hun|hen|die of dat|samentrekking|zinsbouw|loopt niet|onduidelijk/,
   tip:'Laat de zin hardop lezen en vragen: kan het korter? Waar verwijst dit woord naar? Klopt enkelvoud of meervoud met het onderwerp?'},
];
function misTag(fb,tag){
  if(tag){ const m=MISCONCEPTIES.find(x=>x.id===tag); if(m) return m.naam }
  const t=String(fb||'').replace(/<[^>]+>/g,' ').toLowerCase(); if(!t.trim()) return '';
  const m=MISCONCEPTIES.find(x=>x.re.test(t)); return m?m.naam:'Overige denkfout';
}
const misTip = naam => (MISCONCEPTIES.find(m=>m.naam===naam||ontsmet(m.naam)===naam)||{}).tip||'';

// Op Niveau · voorleesstem Aoede (Google Chirp 3 HD). Zelfde bestand in alle vakken: bij een wijziging overal bijwerken.
// De app stuurt alleen de tekst van een zin en de taal naar de server van Op Niveau (functie "stem"), nooit iets over het kind.
// De server neemt elke zin één keer op en geeft een vast geluidsbestand terug. Lukt dat niet (geen internet, dagrem vol, oude browser),
// dan leest de app die zin voor met de stem van het apparaat, zoals vroeger.
const AOEDE = { url: 'https://pgdnappzbdlukhtjpkhk.supabase.co/functions/v1/stem', uit: false, vol: false, urls: new Map(), el: null, beurt: 0, klaar: null, bezig: false };
function aoedeOntgrendel() {   // iPhone/iPad: geluid mag pas na een tik; tijdens de tik het audio-element even stil laten spelen
  try { if (AOEDE.el || typeof Audio === 'undefined') return; const a = new Audio(); AOEDE.el = a;
    a.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { }
}
function aoedeUrl(t, taal) {
  t = String(t).replace(/\s+/g, ' ').trim(); const k = taal + '|' + t;
  if (AOEDE.urls.has(k)) return AOEDE.urls.get(k);
  if (AOEDE.uit || AOEDE.vol || !t || t.length > 300 || !/[A-Za-zÀ-ÿ0-9]/.test(t) || typeof fetch !== 'function') return Promise.resolve(null);
  const p = new Promise(ok => {
    const stop = typeof AbortController === 'function' ? new AbortController() : null; const tijd = setTimeout(() => { try { stop && stop.abort(); } catch (e) { } AOEDE.urls.delete(k); ok(null); }, 12000);
    fetch(AOEDE.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t, taal }), signal: stop ? stop.signal : undefined })
      .then(r => r.json()).then(j => { clearTimeout(tijd); if (j && j.ok && j.url) return ok(j.url); if (j && j.fout === 'vol') AOEDE.vol = true; AOEDE.urls.delete(k); ok(null); })
      .catch(() => { clearTimeout(tijd); AOEDE.urls.delete(k); ok(null); });
  });
  AOEDE.urls.set(k, p); return p;
}
function aoedeSpeel(url, tempo) {
  return new Promise(klaar => {
    let af = false; const k = x => { if (af) return; af = true; AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    try { const a = AOEDE.el || (AOEDE.el = new Audio()); a.onended = () => k(true); a.onerror = () => k(false); a.src = url;
      try { a.preservesPitch = true; a.defaultPlaybackRate = tempo; a.playbackRate = tempo; } catch (e) { }
      const p = a.play(); if (p && p.catch) p.catch(() => k(false)); } catch (e) { k(false); }
  });
}
function aoedeApparaat(z, taal, tempo, stem) {   // één zin met de stem van het apparaat, wacht tot hij klaar is
  return new Promise(klaar => {
    if (typeof speechSynthesis === 'undefined') return klaar(false);
    let af = false; const k = x => { if (af) return; af = true; clearTimeout(t); AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    const t = setTimeout(() => k(true), 4000 + z.length * 150);
    try { const u = new SpeechSynthesisUtterance(z); u.lang = stem ? stem.lang : (taal === 'en' ? 'en-GB' : 'nl-NL'); if (stem) u.voice = stem; u.rate = tempo; u.pitch = 1;
      u.onend = () => k(true); u.onerror = () => k(false); speechSynthesis.speak(u); } catch (e) { k(false); }
  });
}
// ----- meeloopbalk: loopt mee met de stem, zodat je ziet hoe ver het voorlezen is (Sander 10-12, zoals bij Engels) -----
// Staat er een .luisterbalk op het scherm, dan loopt die mee; anders verschijnt bovenaan het scherm een dun balkje.
// Voortgang = voorgelezen tekens / alle tekens; binnen een zin met de opname (currentTime/duration) of een schatting.
const ABALK = { aan: false, tot: 1, klaar: 0, zin: 0, frac: 0, start: 0, duur: 1, audio: false, raf: 0 };
function aoedeBalkEls() {
  if (typeof document === 'undefined' || !document.body) return [];
  let els = Array.from(document.querySelectorAll('.luisterbalk'));
  if (!els.length) { const b = document.createElement('div'); b.className = 'luisterbalk vast'; b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Voorlezen');
    b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', '100'); b.appendChild(document.createElement('span')); document.body.appendChild(b); els = [b]; }
  return els;
}
function aoedeBalkZet(p) { const w = Math.max(0, Math.min(1, p)); aoedeBalkEls().forEach(b => { b.classList.toggle('aan', ABALK.aan); const s = b.firstElementChild; if (s) s.style.width = (w * 100).toFixed(1) + '%'; b.setAttribute('aria-valuenow', String(Math.round(w * 100))); }); }
function aoedeBalkTik() {
  try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return;
  let f = ABALK.frac; const a = AOEDE.el;
  if (ABALK.audio && a && a.duration > 0 && isFinite(a.duration)) f = Math.min(1, a.currentTime / a.duration);
  else if (!ABALK.audio && ABALK.start) f = Math.min(.97, (Date.now() - ABALK.start) / ABALK.duur);
  ABALK.frac = f; aoedeBalkZet((ABALK.klaar + ABALK.zin * f) / ABALK.tot);
  try { ABALK.raf = requestAnimationFrame(aoedeBalkTik); } catch (e) { }
}
function aoedeBalkStart(tot) { Object.assign(ABALK, { aan: true, tot: Math.max(1, tot), klaar: 0, zin: 0, frac: 0, start: 0, audio: false }); aoedeBalkZet(0); aoedeBalkTik(); }
function aoedeBalkZin(len, audio, tempo) { Object.assign(ABALK, { zin: len, frac: 0, audio: !!audio, start: audio ? 0 : Date.now(), duur: Math.max(600, len * 75 / (tempo || 1)) }); }
function aoedeBalkZinKlaar() { ABALK.klaar += ABALK.zin; Object.assign(ABALK, { zin: 0, frac: 0, start: 0 }); }
function aoedeBalkStop(af) { try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return; if (af) aoedeBalkZet(1); ABALK.aan = false; setTimeout(() => { if (!ABALK.aan) aoedeBalkZet(af ? 1 : 0); }, af ? 600 : 0); }
const aoedeZinnen = t => String(t).replace(/([.!?])\s+/g, '$1\n').split('\n').map(z => z.trim()).filter(Boolean);
function aoedeStop() { AOEDE.beurt++; AOEDE.bezig = false; aoedeBalkStop(false); try { if (AOEDE.el) AOEDE.el.pause(); } catch (e) { } try { if (AOEDE.klaar) AOEDE.klaar(false); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
// stukken: [{taal:'nl'|'en', t:'tekst'}]. o.tempo: tempo voor de apparaatstem; o.aoedeTempo: afspeeltempo van de opname; o.stem(taal): stem van het apparaat
async function aoedeLees(stukken, o = {}) {
  aoedeStop(); aoedeOntgrendel(); const beurt = AOEDE.beurt; AOEDE.bezig = true;
  const rij = []; stukken.forEach(x => aoedeZinnen(x.t).forEach(z => rij.push({ z, taal: x.taal || 'nl' })));
  rij.slice(0, 3).forEach(x => aoedeUrl(x.z, x.taal));   // alvast ophalen
  aoedeBalkStart(rij.reduce((n, x) => n + x.z.length, 0));
  for (let i = 0; i < rij.length; i++) {
    if (beurt !== AOEDE.beurt) return;
    if (rij[i + 3]) aoedeUrl(rij[i + 3].z, rij[i + 3].taal);
    const { z, taal } = rij[i]; let url = await aoedeUrl(z, taal);
    if (!url && !AOEDE.vol && beurt === AOEDE.beurt) url = await aoedeUrl(z, taal);   // een nieuwe zin opnemen duurt soms even: nog één keer proberen
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, !!url);
    if (url && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }
    if (url && beurt === AOEDE.beurt && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }   // afspelen geweigerd (bijv. nog geen tik gehad): nog één keer
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, false, o.tempo || 1);
    await aoedeApparaat(z, taal, o.tempo || 1, o.stem ? o.stem(taal) : null);
    aoedeBalkZinKlaar();
  }
  if (beurt === AOEDE.beurt) { AOEDE.bezig = false; aoedeBalkStop(true); }
}
// iPhone/iPad: geluid mag pas na een tik. Ontgrendel het audio-element bij de eerste tik op de pagina,
// zodat ook het vanzelf voorlezen bij de volgende vraag met Aoede gaat (en niet met de stem van het apparaat).
try { if (typeof document !== 'undefined') ['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, aoedeOntgrendel, { capture: true, passive: true })); } catch (e) { }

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
  'stam':'Het hele werkwoord min -en: lopen → loop, fietsen → fiets, verhuizen → verhuis.',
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
function voorleesTekst(){
  const el=document.querySelector('#qbody'); if(!el) return '';
  const kloon=el.cloneNode(true); kloon.querySelectorAll('svg,input,select,.dicteeknop,#padTerug,.l').forEach(x=>x.remove());
  if(Q&&Q.it&&Q.it.dom==='L'&&Q.it.niv<=2) kloon.querySelectorAll('.leestekst').forEach(x=>x.remove());   // zelf lezen is hier de oefening
  kloon.querySelectorAll('.optie,.sabstap,li').forEach(o=>{ o.textContent=' '+o.textContent.trim().replace(/[.?!]?$/,'. ') }); kloon.querySelectorAll('p,div,h2,h3').forEach(e=>e.append(' '));
  return kloon.textContent.replace(/…+|_{2,}/g,' puntje puntje puntje ').replace(/\s+/g,' ').trim();
}
function stopVoorlezen(){ try{ aoedeStop() }catch(e){} try{ if(STEM.audio){ STEM.audio.pause(); STEM.audio=null } }catch(e){} try{ speechSynthesis.cancel() }catch(e){} STEM.bezig=false }
const bezigMetVoorlezen=()=>STEM.bezig||AOEDE.bezig||!!(window.speechSynthesis&&speechSynthesis.speaking);
// dictee: één woord of zin uitspreken (rustig tempo)
// dictee: rustiger dan gewoon voorlezen. Stem Aoede (aoede.js), anders de stem van het apparaat.
function spreek(t){ stopVoorlezen(); const r=Math.min(t.length>120?.9:.8,leesTempo()); aoedeLees([{taal:'nl',t}],{tempo:r,aoedeTempo:Math.max(.75,Math.min(1,r+.05)),stem:()=>_stem||besteStem()}) }
function voorlezen(){
  if(bezigMetVoorlezen()){ stopVoorlezen(); return }
  const t=voorleesTekst(); if(!t) return;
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
// ElevenLabs-stem: dezelfde verhouding, maar die stem praat van zichzelf al rustiger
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
  if(STEM.uit||!serverModus()||t.length>400||!window.crypto||!crypto.subtle) return false;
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
  catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentStem=function(){
  const s=DOC.stem||{}; const pct=s.max?Math.round(100*s.gebruikt/s.max):0;
  return `<div class="wrap smal"><div class="top"><h1>Voorleesstem</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button></div><div class="kaart">
   <p style="margin-top:0">Status: <b>${!s.ingesteld?'nog niet ingesteld':s.aan?'aan (stem van ElevenLabs)':'uit (stem van het apparaat)'}</b></p>
   ${s.ingesteld?`<p>Verbruik deze maand: <b>${s.gebruikt} van ${s.max}</b> tekens (${pct}%).</p>${balk(pct,'var(--knop)')}<p class="zacht klein">Is het maximum bereikt, dan leest de app voor met de stem van het apparaat. Een zin die al eens is voorgelezen, kost op hetzelfde apparaat geen tekens meer.</p>`:
   `<p class="zacht">Vul in Apps Script bij Projectinstellingen › Scripteigenschappen <b>ELEVENLABS_KEY</b> en <b>ELEVENLABS_VOICE</b> in en implementeer opnieuw.</p>`}
   ${s.fout?`<p class="zacht klein">Laatste melding van ElevenLabs: ${esc(s.fout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start">${s.ingesteld?(s.aan?`<button class="knop zacht" onclick="docStem(false)">Stem uitzetten</button>`:`<button class="knop" onclick="docStem(true)">Stem aanzetten</button>`):''}<button class="knop zacht" onclick="docStem()">Vernieuwen</button></div></div></div>`;
};

// ===== Docentendashboard: klassenoverzicht, leerlingdetail, hardnekkige fouten, klasinstellingen en export =====
let DOC={code:'',data:null,klas:''};
function metStaat(st,f){ const oud=S; S=Object.assign(nieuweStaat(),st); try{ return f() } finally { S=oud } }

SCHERMEN.docentLogin=function(){
  if(gsMaster()&&serverModus()&&!DOC.data&&!DOC.masterBezig){ DOC.masterBezig=true; setTimeout(()=>masterIn(gsMasterCode(),true),0) }
  return `<div class="wrap" style="max-width:520px"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Docent</span><h2 style="margin:6px 0 10px">Docentendashboard</h2>
   ${serverModus()?`<label class="label">Docentcode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop vol" onclick="docentIn()">Inloggen</button></div>`:
   `<p class="zacht">Testmodus: er is nog geen server ingesteld. Je ziet alleen de leerling op dit apparaat.</p><div class="voet"><button class="knop vol" onclick="docentLokaal()">Bekijk leerling op dit apparaat</button></div>
   <label class="label">Ontwikkelaarscode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop zacht" onclick="docentIn()">Ontgrendel</button></div>`}
   <div class="voet" style="justify-content:flex-start"><button class="terug" onclick="go(S&&S.naam?'home':'inloggen')">← Terug</button></div></div></div>`;
};
async function docentIn(){
  const code=$('#dCode')?$('#dCode').value.trim():''; if(!code) return;
  if(/^demo$/i.test(code)) return docentDemo();
  if(await gsMasterIn(code)) return masterIn(gsMasterCode(),false);
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }catch(e){ melding(esc(e.message)) }
}
// master-ontwikkelaarscode (master.js): ontwikkelaarsmodus aan en, als de server de code kent, het docentendashboard
// auto = vanzelf ingelogd met de opgeslagen code: dan de ontwikkelaarsmodus niet opnieuw aanzetten
async function masterIn(code,auto){
  if(!DEV&&!auto){ if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return } location.hash=serverModus()?'#docent':''; location.reload(); return }
  if(!serverModus()) return go(DEV?'dev':'docentLogin');
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }
  catch(e){ go(DEV?'dev':'docentLogin'); melding((DEV?'Ontwikkelaarsmodus staat aan. ':'')+'Docentendashboard: '+esc(e.message)+' (zet MASTER_CODE in de scripteigenschappen van de server).') }
}
// demo voor een presentatie: verzonnen leerlingen (alleen nummers), niets naar een server
function docentDemo(){
  let z=17; const rnd=()=>(z=(z*9301+49297)%233280)/233280; const kl=['groep 6','groep 7']; const L=[];
  kl.forEach(k=>{ const g=+k.split(' ')[1]; for(let i=1;i<=26;i++){ const nr=String(i).padStart(2,'0'), niv=Math.max(1,Math.min(8,g-2+Math.round((rnd()-.45)*3))), pc=()=>Math.round(25+rnd()*72);
    const r={'Leerling-ID':`G${g}-${nr}`,'Naam':`Groep ${g} nr ${nr}`,'Klas':k,'Herstelcode':'demo','Laatst gezien':Date.now()-Math.floor(rnd()*6)*864e5,'Huidig niveau':niv,'Hoogst ontgrendeld':niv,
      'Oefentijd totaal (min)':Math.round(60+rnd()*400),'Oefentijd deze week (min)':Math.round(rnd()*75),'Opgaven gemaakt':Math.round(40+rnd()*600),'Open fouten':Math.round(rnd()*12),'Zeker én fout (open)':Math.round(rnd()*4),'Toetsen geslaagd':Math.round(rnd()*2),Signalen:[]};
    KOLOM.forEach(c=>r[c]=pc()); L.push(r) } });
  DOC.code='DEMO'; DOC.klas=''; DOC.data={klassen:kl,leerlingen:L,topfouten:[],klasinst:{},lokaal:true,demo:true}; go('docent');
}
function docentLokaal(){
  if(!S||!S.naam){ melding('Er staat geen leerling op dit apparaat.'); return }
  const r={'Leerling-ID':S.id,'Naam':S.naam,'Klas':S.klas,'Herstelcode':S.code,'Laatst gezien':S.upd,'Huidig niveau':S.niv,'Hoogst ontgrendeld':S.max,'Oefentijd totaal (min)':Math.round(S.tijd/60),'Oefentijd deze week (min)':Math.round((S.week[weekId()]||0)/60),'Opgaven gemaakt':S.aantal,
    'Lezen %':domB(S.niv,'L'),'Woordenschat %':domB(S.niv,'W'),'Spelling %':domB(S.niv,'S'),'Grammatica en schrijven %':domB(S.niv,'Z'),'Open fouten':fbOpen().length,'Zeker én fout (open)':fbOpen().filter(([k,f])=>f.zf).length,'Toetsen geslaagd':Object.keys(S.diplomas).length};
  DOC.data={klassen:KLASSEN,leerlingen:[r],topfouten:[],klasinst:{},lokaal:true}; go('docent');
}
async function docentVernieuw(){ if(DOC.data&&DOC.data.lokaal) return docentLokaal(); try{ DOC.data=await api('overzicht',{docentcode:DOC.code}); go('docent') }catch(e){ melding(esc(e.message)) } }

const KOLOM=['Lezen %','Woordenschat %','Spelling %','Grammatica en schrijven %'];
SCHERMEN.docent=function(){
  if(!DOC.data) return SCHERMEN.docentLogin();
  const d=DOC.data; const ll=d.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas).sort((a,b)=>String(a.Klas).localeCompare(String(b.Klas))||String(a.Naam).localeCompare(String(b.Naam)));
  const pc=v=>v===''||v==null?'<td class="zacht">–</td>':`<td><span class="pctcel ${v>=80?'hoog':v<50?'laag':''}">${v}%</span></td>`;
  const perNiv={}; ll.forEach(l=>{ const n=l['Huidig niveau']||0; perNiv[n]=(perNiv[n]||0)+1 });
  const inst=DOC.klas&&d.klasinst?d.klasinst[DOC.klas]:null;
  return `<div class="wrap"><div class="top"><h1>Docentendashboard</h1><button class="knop zacht klein" onclick="docentVernieuw()">↻ Vernieuwen</button><button class="knop zacht klein" onclick="docAnalyse()">Analyse van de vragen</button><button class="knop zacht klein" onclick="docEffect()">Effectmeting</button><button class="knop zacht klein" onclick="docStem()">Voorleesstem</button><button class="knop zacht klein" onclick="exportCsv()">CSV</button><button class="knop zacht klein" onclick="exportJson()">JSON</button>${d.lokaal?'':(DEV?'<button class="knop zacht klein" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>':'<button class="knop zacht klein" onclick="devAan()">🛠 Ontwikkelaarsmodus</button>')}</div>
   <div class="nivkeuze klassen"><button class="${!DOC.klas?'aan':''}" onclick="DOC.klas='';go('docent')">Alle klassen</button>${d.klassen.map(k=>`<button class="${DOC.klas===k?'aan':''}" onclick="DOC.klas='${esc(k)}';go('docent')">${esc(k)}</button>`).join('')}</div>
   <div class="statstrook" style="margin:16px 0 22px"><div><small>Leerlingen</small><span class="getal">${ll.length}</span></div><div><small>Gemiddeld niveau</small><span class="getal">${ll.length?nl(ll.reduce((s,l)=>s+(+l['Huidig niveau']||0),0)/ll.length,1):'–'}</span></div><div><small>Opgaven deze selectie</small><span class="getal">${ll.reduce((s,l)=>s+(+l['Opgaven gemaakt']||0),0)}</span></div><div><small>Verdeling niveaus</small><span class="klein">${Object.keys(perNiv).sort().map(n=>`N${n}: ${perNiv[n]}`).join(' · ')||'–'}</span></div></div>
   ${inst?`<div class="kaart" style="margin-bottom:18px"><b>Instellingen ${esc(DOC.klas)}</b> <label style="margin-left:16px"><input type="checkbox" ${inst.toetsVrij?'checked':''} onchange="klasInst('${esc(DOC.klas)}',this.checked)"> Taaltoets mag automatisch open</label>${opdrachtDocentHtml(DOC.klas,inst)}</div>`:''}
   ${serverMeldingHtml()}
   ${terugblikHtml(d)}
   ${signaalSamenvatting(ll)}
   <div class="kaart tabelwrap"><table><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th>${KOLOM.map(k=>`<th>${k.replace(' %','').replace('Grammatica en schrijven','Zinnen')}</th>`).join('')}<th>Open fouten</th><th>Zeker&nbsp;én&nbsp;fout</th><th>Toetsen</th><th>Min. week</th><th>Laatst</th><th>Signalen</th><th>ID / code</th></tr></thead><tbody>
   ${ll.map(l=>`<tr class="klik" onclick="docentLeerling('${esc(l['Leerling-ID'])}')"><td><b>${esc(l.Naam)}</b></td><td>${esc(l.Klas)}</td><td><b>${l['Huidig niveau']||'–'}</b></td>${KOLOM.map(k=>pc(l[k])).join('')}<td>${l['Open fouten']||0}</td><td>${l['Zeker én fout (open)']?`<b style="color:var(--fout)">${l['Zeker én fout (open)']}</b>`:0}</td><td>${l['Toetsen geslaagd']||0}</td><td>${l['Oefentijd deze week (min)']||0}</td><td>${datumKort(l['Laatst gezien'])}</td><td class="klein">${signalenHtml(l)}</td><td class="zacht klein">${esc(l['Leerling-ID'])}<br>${esc(l.Herstelcode||'')}</td></tr>`).join('')||'<tr><td colspan="13" class="zacht">Nog geen leerlingen.</td></tr>'}
   </tbody></table></div>
   ${d.topmisc&&d.topmisc.length?`<h2 class="sectie">Denkfouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Fouten gegroepeerd per misconceptie, over alle leerdoelen heen. Begin bij de bovenste: die komt bij de meeste leerlingen voor.</p><div class="kaart tabelwrap"><table><thead><tr><th>Denkfout</th><th>Leerlingen</th><th>Keer</th><th>Waarvan zeker</th><th>Komt voor bij</th><th>Tip voor een mini-instructie</th></tr></thead><tbody>${d.topmisc.map(t=>`<tr><td><b>${esc(t.naam)}</b></td><td>${t.leerlingen}</td><td>${t.keer}</td><td>${t.zeker}</td><td class="klein">${t.leerdoelen.map(x=>esc(LD[x]?LD[x].naam:x)).join('<br>')}</td><td class="klein">${esc(misTip(t.naam))}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${instructieGroepjesHtml(d)}
   ${d.topfouten&&d.topfouten.length?`<h2 class="sectie">Hardnekkigste fouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Waarvan zeker</th><th>Leerlingen</th></tr></thead><tbody>${d.topfouten.map(t=>`<tr><td>${esc(LD[t.leerdoel]?LD[t.leerdoel].naam:t.leerdoel)}</td><td>${t.niveau}</td><td>${esc(t.domein)}</td><td>${t.keer}</td><td>${t.zeker}</td><td>${t.leerlingen}</td></tr>`).join('')}</tbody></table></div>`:''}
   </div>`;
};
// ---------- signalen: wie oefent niet, wie zit vast, wie klikt zonder te lezen ----------
function signalenVan(l){ const s=[]; const laatst=+l['Laatst gezien']||0;
  if(laatst&&Date.now()-laatst>7*DAG) s.push({k:'stil',t:`${Math.floor((Date.now()-laatst)/DAG)} dagen niet geoefend`});
  (l.Signalen||[]).forEach(x=>{ const t=String(x.tekst||''); s.push({k:/^vastgelopen/.test(t)?'vast':/^snel/.test(t)?'snel':'overig',t:(/^vastgelopen/.test(t)?'Vastgelopen':/^snel/.test(t)?'Klikt snel zonder te lezen':t.split(' · ')[0])+' ('+datumKort(x.tijd)+')'}) });
  return s }
function signalenHtml(l){ const s=signalenVan(l); return s.length?s.map(x=>`<span class="chip ${x.k==='stil'?'zacht':'rood'}" title="${esc(x.t)}">${esc(x.t)}</span>`).join(' '):'' }
function signaalSamenvatting(ll){ const tel=k=>ll.filter(l=>signalenVan(l).some(x=>x.k===k)).length; const a=tel('stil'),b=tel('vast'),c=tel('snel'); if(!a&&!b&&!c) return '';
  return `<div class="kaart melden" style="margin-bottom:18px"><b>Signalen:</b> ${[b?`${b} leerling(en) vastgelopen (minder dan 40% goed in de laatste 10 opgaven)`:'',c?`${c} leerling(en) klikken snel zonder te lezen`:'',a?`${a} leerling(en) al een week niet geoefend`:''].filter(x=>x).join(' · ')}. Zie de kolom Signalen.</div>` }

// ---------- opdracht klaarzetten voor een klas ----------
function opdrachtDocentHtml(klas,inst){ const o=inst.opdracht; const nivs=NIVEAUS.map(x=>`<option value="${x.n}">Niveau ${x.n} · ${esc(x.ref)}</option>`).join('');
  return `<div style="margin-top:12px"><b>Opdracht voor de klas</b> ${o?`<span class="chip">${esc(o.titel)}${o.tot?' · tot '+esc(o.tot):''}</span> <button class="knop zacht klein" onclick="opdrachtOpslaan('${esc(klas)}',null)">Opdracht weghalen</button>`:'<span class="zacht klein">geen</span>'}
   <div class="opdrachtform" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><select id="oNiv" onchange="opdrachtLeerdoelen()" aria-label="Niveau">${nivs}</select><select id="oDom" onchange="opdrachtLeerdoelen()" aria-label="Domein"><option value="">Alle domeinen</option>${DOMEINEN.map(d=>`<option value="${d.id}">${d.naam}</option>`).join('')}</select><select id="oLd" aria-label="Leerdoel"><option value="">Alle leerdoelen</option></select><input type="number" id="oN" value="10" min="5" max="40" style="width:80px" aria-label="Aantal opgaven"><input type="date" id="oTot" aria-label="Tot en met"><button class="knop klein" onclick="opdrachtOpslaan('${esc(klas)}')">Klaarzetten</button></div>
   <p class="zacht klein">Leerlingen zien de opdracht bovenaan hun dashboard tot en met de datum. Tip: zet een opdracht klaar bij het blok dat de klas nu in de methode heeft.</p></div>` }
function opdrachtLeerdoelen(){ const n=+$('#oNiv').value, d=$('#oDom').value; $('#oLd').innerHTML='<option value="">Alle leerdoelen</option>'+LDS.filter(l=>l.niv===n&&(!d||l.dom===d)).map(l=>`<option value="${l.id}">${esc(l.naam)}</option>`).join('') }
async function opdrachtOpslaan(klas,leeg){
  let opdracht=null;
  if(leeg!==null){ const niv=+$('#oNiv').value, dom=$('#oDom').value, ld=$('#oLd').value; const titel=ld?LD[ld].naam:dom?`${DOM[dom].naam} · Niveau ${niv}`:`Niveau ${niv} gemengd`;
    opdracht={titel,niv,dom:ld?LD[ld].dom:dom||undefined,ld:ld||undefined,n:+$('#oN').value||10,tot:$('#oTot').value||undefined} }
  try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,opdracht}); DOC.data.klasinst[klas]=j.klasinst; melding(opdracht?'Opdracht klaargezet.':'Opdracht weggehaald.'); go('docent') }catch(e){ melding(esc(e.message)) }
}
async function klasInst(klas,vrij){ try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,toetsVrij:vrij}); DOC.data.klasinst[klas]=j.klasinst; melding('Opgeslagen') }catch(e){ melding(esc(e.message)) } }
async function docentLeerling(id){
  let j;
  if(DOC.data.demo&&(!S||!S.naam)){ melding('In de demo zijn de leerlingen verzonnen.',7000); return }
  if(DOC.data.lokaal) j={leerling:{id:S.id,naam:S.naam,klas:S.klas,code:S.code},staat:S,fouten:[],toetsen:S.toetsen.map(t=>({'Datum/tijd':t.tijd,'Niveau':t.niveau,'Poging':t.poging,'Totaal %':t.totaal,'Geslaagd':t.geslaagd?'ja':'nee','Terug naar domeinen':(t.terug||[]).map(d=>DOM[d].naam).join(', ')}))};
  else try{ j=await api('leerling',{docentcode:DOC.code,id}) }catch(e){ melding(esc(e.message)); return }
  DOC.detail=j; go('docentLeerling');
}
SCHERMEN.docentLeerling=function(){
  const j=DOC.detail; const st=j.staat||{};
  return metStaat(st,()=>{
    const n=S.niv||1; const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].keer-a[1].keer));
    return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Klassenoverzicht</button><h1>${esc(j.leerling.naam)}</h1><span class="chip">${esc(j.leerling.klas)}</span><span class="chip">Niveau ${S.niv||'–'}</span><button class="knop zacht klein" onclick="exportLeerling()">JSON</button></div>
    <p class="zacht">ID ${esc(j.leerling.id)} · herstelcode ${esc(j.leerling.code)} · ${S.aantal||0} opgaven · ${Math.round((S.tijd||0)/60)} minuten · instaptoets: ${S.plaatsing?`Niveau ${S.plaatsing.niv} (${datumKort(S.plaatsing.tijd)})${S.plaatsing.profiel?' · per domein: '+DOMEINEN.map(d=>d.kort+' '+S.plaatsing.profiel[d.id]).join(', '):''}`:'nog niet gemaakt'}</p>
    ${docentExtraHtml()}
    <div class="gotdash docent"><aside class="kaart totaal"><h3 class="kaartkop">Niveau ${n}</h3>${ringenSvg(DOMEINEN.map(d=>({b:domB(n,d.id),k:d.k})),nivB(n)+'%')}
      <div class="legenda">${DOMEINEN.map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div></aside>
     <div class="kaart"><h3 class="kaartkop">Voortgang per niveau</h3><div class="tabelwrap"><table><thead><tr><th>Niveau</th>${DOMEINEN.map(d=>`<th>${d.kort}</th>`).join('')}<th>Toets</th></tr></thead><tbody>${NIVEAUS.filter(x=>x.n<=Math.max(n,S.max||0)).map(x=>`<tr><td><b>${x.n}</b> <small class="zacht">${x.ref}</small></td>${DOMEINEN.map(d=>`<td>${domB(x.n,d.id)}%</td>`).join('')}<td>${S.diplomas[x.n]?'🎓 '+S.diplomas[x.n].score+'%':''}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="kaartkop" style="margin-top:18px">Onderdelen op Niveau ${n}</h3>${DOMEINEN.map(d=>`<p class="klein" style="margin:4px 0"><b style="color:${d.k}">${d.kort}:</b> ${SUBDOMEINEN[d.id].map(s=>{const b=subB(n,d.id,s.id);return b===null?'':`${esc(s.naam)} ${b}%`}).filter(x=>x).join(' · ')}</p>`).join('')}</div></div>
    <h2 class="sectie">Foutenbank (open)</h2><div class="kaart tabelwrap"><table><thead><tr><th></th><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Laatste antwoord</th><th>Goed</th><th>Herhaald goed</th></tr></thead><tbody>${open.map(([k,f])=>`<tr><td>${f.zf?'<b style="color:var(--fout)" title="Zeker én fout">!</b>':''}</td><td>${esc(LD[k].naam)}</td><td>${LD[k].niv}</td><td>${DOM[LD[k].dom].kort}</td><td>${f.keer||1}</td><td>${esc(f.gegeven||'')}</td><td>${esc(f.juist||'')}</td><td>${f.rij||0}/${f.nodig}</td></tr>`).join('')||'<tr><td colspan="8" class="zacht">Geen open fouten.</td></tr>'}</tbody></table></div>
    <h2 class="sectie">Toetsen</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Soort</th><th>Niveau</th><th>Poging</th><th>Totaal</th><th>Geslaagd</th><th>Terug naar</th></tr></thead><tbody>${(j.toetsen||[]).slice().reverse().map(t=>`<tr><td>${datumKort(t['Datum/tijd'])}</td><td>${esc(t.Soort||'Taaltoets')}</td><td>${t.Niveau}</td><td>${t.Poging||''}</td><td>${t['Totaal %']}%</td><td>${t.Geslaagd}</td><td>${esc(t['Terug naar domeinen']||'')}</td></tr>`).join('')||'<tr><td colspan="7" class="zacht">Nog geen toetsen.</td></tr>'}</tbody></table></div>
    ${(j.fouten||[]).length?`<h2 class="sectie">Laatste fouten</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Niveau</th><th>Leerdoel</th><th>Vraagtype</th><th>Antwoord</th><th>Goed</th><th>Zeker/gok</th><th>Fouttype</th></tr></thead><tbody>${j.fouten.slice(-40).reverse().map(f=>`<tr><td>${datumKort(f['Datum/tijd'])}</td><td>${f.Niveau}</td><td>${esc(LD[f.Leerdoel]?LD[f.Leerdoel].naam:f.Leerdoel)}</td><td>${esc(f.Vraagtype)}</td><td>${esc(f['Gegeven antwoord'])}</td><td>${esc(f['Juiste antwoord'])}</td><td>${esc(f['Zeker/gok'])}</td><td>${esc(f.Fouttype)}</td></tr>`).join('')}</tbody></table></div>`:''}
    </div>`;
  });
};
function download(naam,tekst,type){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([tekst],{type})); a.download=naam; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),100) }
function exportCsv(){
  const ll=DOC.data.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas); if(!ll.length) return;
  const kop=Object.keys(ll[0]); const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  download('taalniveau-'+(DOC.klas||'alle')+'-'+vandaag()+'.csv','﻿'+[kop.map(q).join(';')].concat(ll.map(l=>kop.map(k=>q(l[k])).join(';'))).join('\n'),'text/csv');
}
function exportJson(){ download('taalniveau-'+vandaag()+'.json',JSON.stringify(DOC.data,null,1),'application/json') }
function exportLeerling(){ download('taalniveau-'+DOC.detail.leerling.id+'.json',JSON.stringify(DOC.detail,null,1),'application/json') }

// ---------- itemanalyse: welke leerdoelen zijn te makkelijk of te moeilijk? ----------
async function docAnalyse(){
  let items;
  if(DOC.data.lokaal){ items=Object.keys(S.ld).filter(k=>S.ld[k].p3).map(k=>({ld:k,pogingen:S.ld[k].p3,goed:S.ld[k].g3||0,zekerFout:S.ld[k].zf3||0,leerlingen:1})) }
  else try{ items=(await api('analyse',{docentcode:DOC.code,klas:DOC.klas})).items }catch(e){ melding(esc(e.message)); return }
  DOC.sj=null; if(!DOC.data.lokaal) try{ const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; DOC.sjMin=j.min||30 }catch(e){ DOC.sj=null }
  DOC.analyse=items.filter(x=>LD[x.ld]).map(x=>Object.assign(x,{p:Math.round(100*x.goed/x.pogingen),zf:Math.round(100*x.zekerFout/x.pogingen)})); go('docentAnalyse');
}
const signaal = x => x.pogingen<10?['te weinig data','zacht']:x.p>=90?['erg makkelijk: eerder overslaan of naar een lager niveau','groen']:x.p<40?['erg moeilijk: extra instructie of later aanbieden','rood']:x.zf>=25?['veel zeker-fout: hardnekkige misconceptie','rood']:['passend','groen'];
SCHERMEN.docentAnalyse=function(){
  const a=(DOC.analyse||[]).slice().sort((x,y)=>LD[x.ld].niv-LD[y.ld].niv||x.p-y.p);
  return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Dashboard</button><h1>Analyse van de vragen${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="analyseCsv()">CSV</button></div>
   <p class="zacht">Per leerdoel: het percentage goed bij de <b>eerste zelfstandige poging</b> (p-waarde). Tussen 40% en 90% is een opgave goed op niveau. Gebruik dit om instructie te plannen en om de indeling van leerdoelen over niveaus bij te stellen.</p>
   ${a.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Pogingen</th><th>Leerlingen</th><th>% goed</th><th>% zeker-fout</th><th>Signaal</th></tr></thead><tbody>${a.map(x=>{ const [t,k]=signaal(x); return `<tr><td>${esc(LD[x.ld].naam)}</td><td>${LD[x.ld].niv}</td><td>${x.pogingen}</td><td>${x.leerlingen}</td><td>${balk(x.p)} ${x.p}%</td><td>${x.zf}%</td><td><span class="chip ${k}">${t}</span></td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p>Nog geen gegevens. Zodra leerlingen oefenen, verschijnt hier per leerdoel hoe moeilijk het is.</p></div>'}${sjabloonHtml()}</div>${VOET()}`;
};
function analyseCsv(){ download('itemanalyse-'+vandaag()+'.csv',['leerdoel;niveau;domein;pogingen;leerlingen;% goed;% zeker-fout'].concat((DOC.analyse||[]).map(x=>[x.ld,LD[x.ld].niv,LD[x.ld].dom,x.pogingen,x.leerlingen,x.p,x.zf].join(';'))).join('\n'),'text/csv') }

// ---------- automatische kwaliteitscontrole per opgavesjabloon (leerdoel + vraagvorm) ----------
const VORMNAAM={open:'Zelf schrijven',mc:'Meerkeuze',sab:'Saboteur',tik:'Woorden aantikken',volgorde:'Volgorde',koppel:'Koppel',v3:'Drie antwoorden',faded1:'Voorbeeld (fase 1)',faded2:'Invuloefening (fase 2)'};
function sjabloonHtml(){
  if(DOC.data&&DOC.data.lokaal) return '<div class="kaart"><p class="zacht">De automatische kwaliteitscontrole werkt met de gegevens van alle leerlingen in de Sheet. In de lokale test is die niet beschikbaar.</p></div>';
  if(!DOC.sj) return '<div class="kaart"><p class="zacht">De kwaliteitscontrole kon niet worden geladen. Staat de nieuwste Code.gs in Apps Script (Implementeren › Nieuwe versie)?</p></div>';
  const rang={Verdacht:0,Geblokkeerd:1,'Werkt goed':3,Actief:2,'Te weinig gegevens':4};
  const l=DOC.sj.filter(x=>x.Sjabloon).sort((a,b)=>(rang[a.Status]??4)-(rang[b.Status]??4)||(b.Pogingen||0)-(a.Pogingen||0));
  const tel=st=>l.filter(x=>x.Status===st).length;
  const knop=x=>{ const sj=esc(x.Sjabloon); return x.Docent?`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','')">Automatisch</button>`:x.Status==='Geblokkeerd'?`<button class="knop klein" onclick="zetSjabloon('${sj}','vrijgegeven')">Herstel</button>`:`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','geblokkeerd')">Blokkeer</button>` };
  const chip={Verdacht:'rood',Geblokkeerd:'rood','Werkt goed':'groen',Actief:'groen','Te weinig gegevens':'zacht'};
  return `<h2 style="margin-top:28px">Automatische kwaliteitscontrole</h2>
   <p class="zacht">Per opgavesjabloon (leerdoel + vraagvorm) houdt het systeem bij hoe vaak hij goed gaat, hoe lang het duurt, hoe vaak leerlingen afhaken, en of <b>sterke leerlingen</b> hem vaker goed hebben dan zwakke (discriminatie). Vanaf ${DOC.sjMin} pogingen krijgt een sjabloon dat slecht lijkt te werken de status <b>verdacht</b>. Hij wordt dan nog wel aangeboden: bekijk hem zelf (of laat een vakgenoot kijken) en kies <b>Blokkeer</b> als hij echt niet deugt. Automatisch blokkeren staat uit, omdat de aantallen in een pilot klein zijn. Sjablonen die goed onderscheiden krijgen vaker een beurt. Met <b>Herstel</b> zet je een sjabloon terug.</p>
   <div class="hteller" style="max-width:520px"><div><b>${tel('Verdacht')}</b><small>verdacht</small></div><div><b>${tel('Geblokkeerd')}</b><small>geblokkeerd</small></div><div><b>${tel('Werkt goed')}</b><small>werkt goed</small></div><div><b>${tel('Te weinig gegevens')}</b><small>te weinig gegevens</small></div></div>
   ${l.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Vorm</th><th>Pogingen</th><th>% goed</th><th>Discr.</th><th>Afgehaakt</th><th>Tijd</th><th>Status</th><th></th></tr></thead><tbody>${l.map(x=>{ const ld=LD[x.Leerdoel]; const n=+x.Pogingen||0, sk=+x.Overgeslagen||0;
     return `<tr><td>${esc(ld?ld.naam:x.Leerdoel)}<br><small class="zacht">Niveau ${ld?ld.niv:x.Niveau} · ${esc(x.Leerdoel)}</small></td><td>${esc(VORMNAAM[x.Vorm]||x.Vorm)}</td><td>${n}</td><td>${n?Math.round(100*(+x.Goed||0)/n)+'%':'–'}</td><td>${x.Discriminatie===''||x.Discriminatie==null?'–':nl(+x.Discriminatie,2)}</td><td>${n+sk?Math.round(100*sk/(n+sk))+'%':'–'}</td><td>${x['Gem. tijd (s)']?x['Gem. tijd (s)']+' s':'–'}</td><td><span class="chip ${chip[x.Status]||'zacht'}">${esc(x.Status||'')}</span>${x.Reden?`<br><small class="zacht">${esc(x.Reden)}</small>`:''}</td><td>${knop(x)}</td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p class="zacht">Nog geen gegevens. Na elke gemaakte opgave komt er een regel bij in het tabblad Sjablonen van de Sheet.</p></div>'}`;
}
async function zetSjabloon(sj,status){
  try{ await api('sjabloonstatus',{docentcode:DOC.code,sj,status}); const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; SJ.t=0; melding(status==='vrijgegeven'?'Sjabloon hersteld: hij wordt weer aangeboden.':status==='geblokkeerd'?'Sjabloon geblokkeerd.':'Sjabloon staat weer op automatisch.'); go('docentAnalyse') }catch(e){ melding(esc(e.message)) }
}

// Instructiegroepjes: leerlingen met dezelfde denkfout samen, plus per leerling de eigen denkfouten.
function instructieGroepjesHtml(d){
  const m=(d.topmisc||[]).filter(t=>t.wie&&t.wie.length);
  if(!m.length) return d.topmisc&&d.topmisc.length?'<p class="zacht klein">Instructiegroepjes verschijnen zodra Code.gs is bijgewerkt (nieuwe versie implementeren).</p>':'';
  const groepen=m.filter(t=>t.wie.length>=2).slice(0,6);
  const perLl={}; m.forEach(t=>t.wie.forEach(w=>{ (perLl[w.id]=perLl[w.id]||{naam:w.naam,mis:[]}).mis.push({naam:t.naam,keer:w.keer}) }));
  const ll=Object.values(perLl).sort((a,b)=>String(a.naam).localeCompare(String(b.naam)));
  return `<h2 class="sectie">Voorstel instructiegroepjes${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Leerlingen met dezelfde denkfout bij elkaar. Een groepje van 3 tot 6 leerlingen, tien minuten aan de instructietafel, werkt het best. Leerlingen kunnen in meer groepjes staan: begin bij de bovenste.</p>
   <div class="groepjes">${groepen.length?groepen.map((t,i)=>`<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Groepje ${i+1} · ${t.wie.length} leerlingen</span><h3 style="margin:6px 0">${esc(t.naam)}</h3><p class="klein">${t.wie.slice(0,8).map(w=>esc(w.naam)+` <span class="zacht">(${w.keer}×)</span>`).join(', ')}${t.wie.length>8?` en nog ${t.wie.length-8}`:''}</p><p class="zacht klein">${esc(misTip(t.naam))}</p></div>`).join(''):'<p class="zacht">Nog geen denkfout die bij twee of meer leerlingen voorkomt.</p>'}</div>
   <details style="margin-top:10px"><summary><b>Denkfouten per leerling</b></summary><div class="kaart tabelwrap"><table><thead><tr><th>Leerling</th><th>Denkfouten (meest voorkomend eerst)</th></tr></thead><tbody>${ll.map(l=>`<tr><td>${esc(l.naam)}</td><td class="klein">${l.mis.sort((a,b)=>b.keer-a.keer).slice(0,4).map(x=>esc(x.naam)+` (${x.keer}×)`).join(' · ')}</td></tr>`).join('')}</tbody></table></div></details>`;
}

// ---------- terugblik van vandaag: de drie meest gemaakte denkfouten, met een uitlegopgave voor op het bord ----------
function serverMeldingHtml(){
  if(!serverModus()||!serverVersie||serverVersie>=SERVER_MIN) return '';
  return `<div class="kaart servermelding"><b>De server is ouder dan de app.</b> Plak de nieuwe <code>server/Code.gs</code> in Apps Script en kies Implementeren › Implementaties beheren › bewerken › Nieuwe versie. Zet daarna bij Projectinstellingen › Scripteigenschappen je docentcode als <code>DOCENT_CODE</code>, dan blijft die bij volgende updates staan. <span class="zacht">(server ${serverVersie}, app vraagt ${SERVER_MIN})</span></div>`;
}
function terugblikHtml(d){
  if(!d.topmiscVandaag) return '';   // oude server
  const t=d.topmiscVandaag.slice(0,3); const waar=DOC.klas?' in '+esc(DOC.klas):'';
  if(!t.length) return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag</h3><p class="klein zacht" style="margin:0">Vandaag nog geen denkfouten${waar}. Vernieuw aan het eind van de les.</p></div>`;
  DOC.terug=t;
  return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag${waar}</h3>
    <p class="klein zacht" style="margin:0 0 8px">De denkfouten die vandaag het vaakst voorkwamen. Bespreek de bovenste klassikaal: zet een uitlegopgave op het bord, laat leerlingen eerst zelf antwoorden en toon dan de uitleg met de denkfout ernaast.</p>
    ${t.map((x,i)=>{ const ld=(x.leerdoelen||[]).find(k=>LD[k]);
      return `<div class="rij" style="align-items:flex-start;gap:12px"><div style="flex:1"><b>${i+1}. ${esc(x.naam)}</b> <span class="zacht klein">· ${x.leerlingen} leerling${x.leerlingen===1?'':'en'}, ${x.keer} keer${x.zeker?`, ${x.zeker} keer zeker`:''}${ld?` · vooral bij ${esc(LD[ld].naam)}`:''}</span><div class="klein">${esc(misTip(x.naam))}</div></div>${ld?`<button class="knop klein" onclick="bordOpgave('${ld}',${i})">Op het bord</button>`:''}</div>` }).join('')}</div>`;
}
function bordOpgave(ldId,i){
  const ld=LD[ldId]; if(!ld) return;
  const it=maakItem(ldId,{trede:3,vorm:ld.opties?'mc':'open',bron:'bord'});
  const juist=it.vorm==='mc'?((it.opties||[]).find(o=>o.goed)||{}).t:(ld.antw?antwTekst(ld,it.v):'');
  const naam=DOC.terug&&DOC.terug[i]?DOC.terug[i].naam:'';
  const oud=$('#bord'); if(oud) oud.remove();
  const el=document.createElement('div'); el.id='bord'; el.className='bord';
  el.innerHTML=`<div class="wrap"><span class="eyebrow">${esc(naam||'Uitlegopgave')} · Niveau ${ld.niv} · ${esc(ld.naam)}</span>
    ${it.tekst?`<div class="leestekst">${it.tekst}</div>`:''}<div class="vraag" style="margin-top:12px">${it.vraag}${it.dictee?` <span class="zacht">(dictee: ${esc(it.dictee)})</span>`:''}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
    ${it.vorm==='mc'?`<ol type="A" class="vraag" style="font-size:clamp(18px,2vw,26px)">${it.opties.map(o=>`<li>${o.t}</li>`).join('')}</ol>`:''}
    <div id="bordUit" hidden style="margin-top:18px"><div class="fb goed"><b>Antwoord: ${juist||'zie de uitwerking'}</b></div>${uitwerkingHtml(it)||`<p>${ld.uitleg}</p>`}${contrastHtml(it)}</div>
    <div class="bordvoet"><button class="knop" onclick="const u=$('#bordUit');u.hidden=!u.hidden;this.textContent=u.hidden?'Toon de uitwerking':'Verberg de uitwerking'">Toon de uitwerking</button><button class="knop zacht" onclick="bordOpgave('${ldId}',${i})">Andere opgave</button><button class="knop zacht" onclick="$('#bord').remove()">Sluiten</button></div></div>`;
  document.body.appendChild(el); try{ toegankelijk(el) }catch(e){}
}

// ===== Ouderoverzicht: wekelijks rapportje (sterk, moeite, tip voor thuis), te printen of te delen =====
// Gebruikt alleen wat al op het apparaat staat; er worden geen nieuwe persoonsgegevens verzameld.
// Tips: samen lezen en praten over wat je leest is thuis het krachtigst (veel en gevarieerd lezen, woorden in context).
const THUISTIP = {
  woordlezen:['Lees elke dag tien minuten samen hardop: om de beurt een zin of een bladzijde. Wijs mee met je vinger.','Laat korte teksten in huis lezen: boodschappenlijst, verpakkingen, borden op straat.'],
  letterlijk:['Stel na het voorlezen een paar vragen: wie, wat, waar, wanneer? Zoek het antwoord samen terug in de tekst.','Lees samen een nieuwsbericht (bijvoorbeeld het Jeugdjournaal of NOS) en laat vertellen wat er precies gebeurde.'],
  afleiden:['Vraag tijdens het lezen: hoe voelt deze persoon zich? Hoe weet je dat? Het staat er niet letterlijk, maar je kunt het afleiden.','Laat voorspellen: wat gebeurt er hierna, en waarom denk je dat?'],
  hoofdzaak:['Laat na het lezen in één zin vertellen waar de tekst over ging. Kort samenvatten is lastig en heel leerzaam.','Kijk samen naar de titel en de tussenkopjes vóór het lezen: waar gaat dit over, wat weet je er al van?'],
  verbanden:['Let samen op woorden als omdat, daardoor, maar en toch. Vraag: wat is hier de oorzaak en wat het gevolg?','Vraag bij woorden als "hij", "dit" of "daar": naar wie of wat verwijst dat?'],
  kritisch:['Bespreek reclames of filmpjes: wat wil de maker dat je doet of denkt? Is dit een feit of een mening?','Voer samen een kleine discussie aan tafel: wat vind je, en welk argument heb je daarvoor?'],
  fictie:['Lees samen een boek en praat erover: wie vind je het leukste personage, en waarom? Wat had jij gedaan?','Laat je kind een boek kiezen dat het zelf leuk vindt; plezier in lezen is de beste voorspeller van leesvaardigheid.'],
  betekenis:['Leg onbekende woorden uit tijdens het voorlezen of het journaal, met een voorbeeld erbij. Gebruik het woord later die week nog eens.','Speel woordraden: één omschrijft een woord, de ander raadt het.'],
  context:['Vraag bij een onbekend woord in een boek: wat zou het kunnen betekenen, als je naar de rest van de zin kijkt?','Lees gevarieerd: informatieve boeken, strips, tijdschriften. Elke soort tekst heeft eigen woorden.'],
  relaties:['Zoek samen andere woorden voor "leuk", "zeggen" of "lopen". Wie bedenkt er de meeste?','Speel het tegenovergestelde-spel: jij zegt "zwaar", je kind zegt "licht".'],
  vorming:['Hak lange woorden samen in stukjes: voetbal + veld, on + eerlijk. Wat betekent elk stukje?','Maak samen woordfamilies: lezen, lezer, leesboek, voorlezen.'],
  figuurlijk:['Gebruik af en toe een uitdrukking ("de kogel is door de kerk") en vraag wat die betekent.','Zoek uitdrukkingen in strips of liedjes en praat over waar ze vandaan komen.'],
  schooltaal:['Vraag na het huiswerk: wat betekent "vergelijk", "verklaar" of "beschrijf" precies in deze opdracht?','Laat je kind uitleggen wat het leerde, met de woorden uit het schoolboek.'],
  klanken:['Speel "ik zie, ik zie wat jij niet ziet" met klanken: iets dat begint met de /b/.','Hak woorden in klanken: m-aa-n. Laat je kind de klanken weer aan elkaar plakken.'],
  regels:['Laat bij twijfel het woord langer maken: hond → honden (dus met d). Of klappen: bak-ken.','Schrijf samen een boodschappenlijstje en controleer samen de lastige woorden.'],
  werkwoorden:['Gebruik bij dt-twijfel een ander werkwoord dat je wel hoort, zoals "lopen": hij loopt, dus hij wordt.','Laat korte appjes of berichtjes eerst nalezen op werkwoorden.'],
  leestekens:['Lees samen een tekst met dialogen voor: hoe hoor je een vraag of een uitroep?','Laat een kaart of brief schrijven en controleer samen: hoofdletters en punten.'],
  leenwoorden:['Zoek samen woorden uit het Engels of Frans in een krant of op een verpakking en kijk hoe je ze spelt.','Laat lastige woorden opzoeken in het Groene Boekje of op woordenlijst.org.'],
  zinsbouw:['Maak van twee korte zinnen samen één lange met "omdat" of "maar".','Laat een zin hardop zeggen en daarna in een andere volgorde: blijft de betekenis hetzelfde?'],
  woordsoorten:['Speel een woordsoortenspel: noem drie dingen (zelfstandige naamwoorden), drie dingen die je doet (werkwoorden).','Zoek samen in een zin het werkwoord: wat doet iemand?'],
  zinsdelen:['Vraag in een zin: wie of wat doet iets? Dat is het onderwerp.','Maak een zin in de vraagvorm: welk woord springt dan naar voren? Dat is de persoonsvorm.'],
  formuleren:['Lees samen een eigen tekst hardop. Wat klinkt raar of dubbel? Hoe kan het korter?','Laat een appje herschrijven voor een opa of oma: welke woorden kies je dan?'],
  schrijven:['Laat een kort verslag van een uitje schrijven: begin, midden en eind.','Help een tekst plannen: voor wie schrijf je, wat wil je zeggen, in welke volgorde?'],
};
// Wat ouders beter niet doen: één zin per onderdeel, in de taal die scholen ook gebruiken.
const NIET_DOEN = {
  woordlezen:'Neem het lezen niet over als het traag gaat. Geef tijd, en lees de zin daarna samen nog eens.',
  letterlijk:'Overhoor niet alleen met moeilijke vragen; begin met wat er letterlijk staat.',
  afleiden:'Geef niet meteen het antwoord. Vraag: waar in de tekst zie je dat?',
  hoofdzaak:'Laat niet de hele tekst navertellen; vraag naar het belangrijkste.',
  verbanden:'Sla de kleine woorden (omdat, toch, dus) niet over; daar zit de betekenis.',
  kritisch:'Zeg niet wat de goede mening is; vraag naar argumenten.',
  fictie:'Overhoor niet na elk hoofdstuk; praat over het verhaal zoals je met een volwassene over een film praat.',
  betekenis:'Laat geen woordenlijstjes stampen zonder voorbeeldzinnen. Uw kind onthoudt woorden beter als ze vaak in een zin terugkomen.',
  context:'Pak niet meteen het woordenboek; eerst raden met de zin erbij, dan controleren.',
  relaties:'Verbeter niet elk woord; prijs het als je kind een nieuw woord probeert.',
  vorming:'Leer geen losse regels zonder voorbeelden; werk vanuit woorden die je kind kent.',
  figuurlijk:'Neem uitdrukkingen niet voor lief; vraag of je kind ze echt begrijpt.',
  schooltaal:'Vertaal opdrachten niet meteen naar gewone taal; laat eerst zelf proberen wat er gevraagd wordt.',
  klanken:'Noem letters niet bij hun naam ("bee") maar bij hun klank (/b/), zoals op school.',
  regels:'Zeg niet "schrijf het zoals je het hoort": juist bij d/t, ei/ij en au/ou werkt dat niet.',
  werkwoorden:'Laat niet op gevoel kiezen tussen d, t en dt; gebruik altijd de vaste stappen.',
  leestekens:'Corrigeer niet alles tegelijk; kies één ding, bijvoorbeeld hoofdletters.',
  leenwoorden:'Raad niet; zoek het samen op.',
  zinsbouw:'Maak zinnen niet langer dan nodig; korte, duidelijke zinnen zijn ook goed.',
  woordsoorten:'Leer geen definities uit het hoofd zonder voorbeelden.',
  zinsdelen:'Laat niet gokken; gebruik de vaste vragen (wie of wat?).',
  formuleren:'Herschrijf de tekst niet zelf; wijs één zin aan en vraag hoe het beter kan.',
  schrijven:'Begin niet met spelfouten verbeteren; eerst de inhoud en de opbouw.',
};
// In woorden in plaats van percentages: ouders zien inzet en groei, geen cijfer dat zorgen geeft.
const stand = b => b>=80?'stevig':b>=50?'op weg':b>0?'in opbouw':'nog niet geoefend';
function weekBegin(d=new Date()){ const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()); const dn=t.getDay()||7; t.setDate(t.getDate()-dn+1); return t.getTime() }
function ouderData(){
  const wb=weekBegin(); const n=S.niv;
  const geoefend=Object.entries(S.ld).filter(([id,x])=>LD[id]&&(x.u||x.l||0)>=wb).map(([id,x])=>({ld:LD[id],x}));
  const subs={}; geoefend.forEach(({ld,x})=>{ const k=ld.dom+'|'+ld.sub; (subs[k]=subs[k]||{dom:ld.dom,sub:ld.sub,b:[],n:0}).b.push(x.b); subs[k].n+=x.n||0 });
  const lijst=Object.values(subs).map(s=>Object.assign(s,{gem:Math.round(s.b.reduce((a,b)=>a+b,0)/s.b.length)}));
  const sterk=lijst.filter(s=>s.gem>=70).sort((a,b)=>b.gem-a.gem).slice(0,3);
  let moeite=lijst.filter(s=>s.gem<55).sort((a,b)=>a.gem-b.gem).slice(0,3);
  const fbNieuw=fbOpen().filter(([k,f])=>(f.t||0)>=wb);
  if(!moeite.length){ const m={}; fbOpen().forEach(([k])=>{ const l=LD[k]; const key=l.dom+'|'+l.sub; m[key]=m[key]||{dom:l.dom,sub:l.sub,gem:ldS(k).b,b:[],n:0} }); moeite=Object.values(m).slice(0,2) }
  const min=Math.round((S.week&&S.week[weekId()]||0)/60);
  return {n,min,geoefend:geoefend.length,sterk,moeite,fbNieuw:fbNieuw.length,dom:DOMEINEN.map(d=>({d,b:domB(n,d.id)}))};
}
function ouderTekst(o){
  const naam=S.naam.split(' ')[0];
  const r=[`Taal op Niveau · weekoverzicht van ${naam} (${S.klas}), week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}`,'',
    `Niveau ${o.n}${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' ('+NIVEAUS[o.n-1].ref+')':''}. Deze week ${o.min} minuten geoefend aan ${o.geoefend} onderwerpen.`,
    'Per domein: '+o.dom.map(x=>`${x.d.naam}: ${stand(x.b)}`).join(', ')+'.',''];
  r.push('Gaat goed: '+(o.sterk.length?o.sterk.map(s=>subVan(s.dom,s.sub).naam).join(', '):'nog niets duidelijk sterk deze week; meer oefenen helpt.'));
  r.push('Kost nog moeite: '+(o.moeite.length?o.moeite.map(s=>subVan(s.dom,s.sub).naam).join(', '):'niets opvallends.'));
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null; if(tip) r.push('','Tip voor thuis: '+tip[S.niv<=6?0:1]);
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null; if(niet) r.push('Doe liever niet: '+niet);
  return r.join('\n');
}
SCHERMEN.ouders=function(){
  const o=ouderData(), naam=esc(S.naam.split(' ')[0]);
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null;
  const chip=s=>`<li><b style="color:${DOM[s.dom].k}">${esc(subVan(s.dom,s.sub).naam)}</b> <span class="zacht">${esc(DOM[s.dom].naam)}</span></li>`;
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null;
  return `<div class="wrap smal ouders"><div class="top"><h1>Voor ouders</h1><span class="chip">Week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}</span></div>
   <div class="kaart"><p style="margin-top:0">Dit is het weekoverzicht van <b>${naam}</b> (${esc(S.klas)}), nu op <b>niveau ${o.n}</b>${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' · '+esc(NIVEAUS[o.n-1].ref):''}.</p>
    <div class="statstrook"><div><b>${o.min}</b><span>minuten deze week</span></div><div><b>${o.geoefend}</b><span>onderwerpen geoefend</span></div><div><b>${o.fbNieuw}</b><span>nieuwe fouten om te herhalen</span></div></div>
    <div style="margin-top:14px">${o.dom.map(x=>`<div class="minirij"><span>${esc(x.d.kort||x.d.naam)}</span>${balk(x.b,x.d.k)}<b>${stand(x.b)}</b></div>`).join('')}</div></div>
   ${ogKaart(naam)}
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--goed)">Gaat goed</span>${o.sterk.length?`<ul class="ouderlijst">${o.sterk.map(chip).join('')}</ul>`:`<p class="zacht">Deze week nog niets duidelijk sterk. Een paar korte oefenmomenten helpen al.</p>`}
    <span class="eyebrow" style="color:var(--fout);display:block;margin-top:14px">Kost nog moeite</span>${o.moeite.length?`<ul class="ouderlijst">${o.moeite.map(chip).join('')}</ul>`:`<p class="zacht">Niets opvallends.</p>`}</div>
   ${tip?`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Tip voor thuis</span><p>${esc(tip[S.niv<=6?0:1])}</p>${niet?`<p><b>Doe liever niet:</b> ${esc(niet)}</p>`:''}<p class="zacht klein">Kort en vaak werkt beter dan lang: tien minuten per dag is genoeg. Samen lezen en erover praten helpt het meest. Vraag vooral: "Hoe weet je dat?" Leert uw kind een regel anders dan u gewend bent? Laat het uitleggen; de school gebruikt vaste stappen.</p></div>`:''}
   <p class="zacht klein" style="margin-top:14px">Wat de woorden betekenen: <b>stevig</b> = gaat meestal goed, <b>op weg</b> = gaat steeds beter, <b>in opbouw</b> = net begonnen of nog lastig. Het niveau in de app is een indicatie, geen schooloordeel. Wie ziet wat: de docent ziet de voortgang en fouten van de klas; ouders zien alleen dit overzicht op het apparaat van hun kind.</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="ouderKopieer()">Tekst kopiëren</button><button class="knop zacht" onclick="go('home')">Terug</button></div></div>`;
};
function ouderKopieer(){ const t=ouderTekst(ouderData()); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>melding('Gekopieerd. Plak het in een mail of app.')).catch(()=>{ prompt('Kopieer deze tekst:',t) }) }

// ===== Voor ouders: oefentijd per dag (deze week of deze maand) en de groeilijn van het niveau =====
// Alles komt uit wat al op het apparaat staat (S.dag, S.plaatsing, S.diplomas, S.gr); er wordt niets nieuws verzameld.
let OG_MODUS = 'week';
const ogGroeiNu = () => typeof groeiNu === 'function' ? groeiNu() : (S && S.niv ? Math.round((S.niv - 1 + nivB(S.niv) / 100) * 100) / 100 : 0);
const ogSleutel = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function ogDagen(n) {
  const nu = new Date(), l = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() - i); l.push({ d, m: Math.round(((S.dag || {})[ogSleutel(d)] || 0) / 60) }); }
  return l;
}
function ogStaafjes(modus) {
  const n = modus === 'maand' ? 30 : 7, l = ogDagen(n), max = Math.max(15, ...l.map(x => x.m));
  const B = n > 7 ? 10 : 34, G = n > 7 ? 3 : 12, H = 90, W = n * (B + G) - G;
  const label = (x, i) => n === 7 ? x.d.toLocaleDateString('nl-NL', { weekday: 'short' }).replace('.', '') : (x.d.getDay() === 1 || i === n - 1 ? String(x.d.getDate()) : '');
  const o = l.map((x, i) => { const h = x.m ? Math.max(3, Math.round(H * x.m / max)) : 0, X = i * (B + G);
    return `<g><title>${x.d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}: ${x.m} min</title>`
      + `<rect x="${X}" y="${H - h + 14}" width="${B}" height="${Math.max(h, 1)}" rx="${n > 7 ? 2 : 4}" fill="${x.m ? (i === n - 1 ? 'var(--knop)' : 'var(--acc)') : 'var(--lijn)'}"></rect>`
      + (x.m && n === 7 ? `<text x="${X + B / 2}" y="${H - h + 10}" text-anchor="middle" class="og-as">${x.m}</text>` : '')
      + `<text x="${X + B / 2}" y="${H + 30}" text-anchor="middle" class="og-as">${label(x, i)}</text></g>`; }).join('');
  const tot = l.reduce((t, x) => t + x.m, 0), dagen = l.filter(x => x.m).length;
  return `<svg class="og-staaf" viewBox="0 0 ${W} ${H + 36}" role="img" aria-label="Minuten geoefend per dag">${o}</svg>
   <p class="klein" style="margin:4px 0 0"><b>${tot} minuten</b> geoefend, op ${dagen} van de ${n} dagen.${n === 30 ? ' Onder de staafjes staan de maandagen.' : ''}</p>`;
}
function ogGroeiPunten() {
  if (typeof groeiPunten === 'function') return groeiPunten();
  const p = [];
  if (S.plaatsing && S.plaatsing.tijd) p.push({ t: S.plaatsing.tijd, y: S.plaatsing.niv - 1, s: 'Instaptoets: start op Niveau ' + S.plaatsing.niv });
  Object.entries(S.diplomas || {}).forEach(([n, d]) => { if (d && d.tijd) p.push({ t: d.tijd, y: +n, s: 'Toets Niveau ' + n + ' gehaald' }); });
  Object.entries(S.gr || {}).forEach(([w, g]) => { if (g && g.u && typeof g.y === 'number') p.push({ t: g.u, y: g.y, s: 'Week ' + (w.split('-W')[1] || w) }); });
  if (S.niv) p.push({ t: Math.max(Date.now(), ...p.map(x => x.t)), y: ogGroeiNu(), s: 'Nu: Niveau ' + S.niv + ', ' + nivB(S.niv) + '% af' });
  return p.sort((a, b) => a.t - b.t);
}
function ogGroei(naam) {
  const p = ogGroeiPunten(), DAG_MS = 864e5;
  if (p.length < 2 || p[p.length - 1].t - p[0].t < 3 * DAG_MS) return `<p class="zacht">Na een paar dagen oefenen ziet u hier hoe ${esc(naam)} groeit.</p>`;
  const W = 360, H = 190, L = 58, R = 8, T = 8, Bm = 26;
  const t0 = p[0].t, t1 = Math.max(Date.now(), p[p.length - 1].t);
  const y0 = Math.max(0, Math.floor(Math.min(...p.map(q => q.y)))), y1 = Math.max(y0 + 1, Math.ceil(Math.max(...p.map(q => q.y)) + .001));
  const X = t => L + (W - L - R) * (t - t0) / (t1 - t0), Y = y => T + (H - T - Bm) * (1 - (y - y0) / (y1 - y0));
  let o = '';
  for (let k = y0; k < y1; k++) o += `<rect x="${L}" y="${Y(k + 1).toFixed(1)}" width="${W - L - R}" height="${(Y(k) - Y(k + 1)).toFixed(1)}" fill="${k % 2 ? 'var(--lijn)' : 'transparent'}" opacity=".45"></rect><text x="${L - 8}" y="${((Y(k) + Y(k + 1)) / 2 + 4).toFixed(1)}" text-anchor="end" class="og-as">Niveau ${k + 1}</text>`;
  const fmt = t => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  o += `<text x="${L}" y="${H - 8}" class="og-as">${fmt(t0)}</text><text x="${W - R}" y="${H - 8}" text-anchor="end" class="og-as">vandaag</text>`;
  o += `<polyline points="${p.map(q => X(q.t).toFixed(1) + ',' + Y(q.y).toFixed(1)).join(' ')}" fill="none" stroke="var(--knop)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>`;
  o += p.map(q => `<circle cx="${X(q.t).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="4" fill="var(--knop)"><title>${esc(fmt(q.t))}: ${esc(q.s)}</title></circle>`).join('');
  return `<svg class="og-groei" viewBox="0 0 ${W} ${H}" role="img" aria-label="Groeilijn: het niveau van ${esc(naam)} over de tijd">${o}</svg>
   <p class="klein zacht" style="margin:4px 0 0">Een stap omhoog is een niveau verder. Binnen een niveau stijgt de lijn naarmate ${esc(naam)} meer onderwerpen beheerst.</p>`;
}
function ogModus(m) {
  OG_MODUS = m; const el = document.getElementById('ogStaaf'); if (el) el.innerHTML = ogStaafjes(m);
  document.querySelectorAll('.og-knop').forEach(b => b.classList.toggle('aan', b.dataset.m === m));
}
function ogKaart(naam) {
  return `<div class="kaart" style="margin-top:14px"><div class="og-kop"><span class="eyebrow" style="color:var(--knop)">Zo oefende ${esc(naam)}</span>
    <span class="og-wissel"><button class="og-knop${OG_MODUS === 'week' ? ' aan' : ''}" data-m="week" onclick="ogModus('week')">Week</button><button class="og-knop${OG_MODUS === 'maand' ? ' aan' : ''}" data-m="maand" onclick="ogModus('maand')">Maand</button></span></div>
    <div id="ogStaaf">${ogStaafjes(OG_MODUS)}</div></div>
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Zo groeit ${esc(naam)}</span>${ogGroei(naam)}</div>`;
}

// ===== Oefentoetsen onder toetsomstandigheden: doorstroomtoets groep 8 (taal), oefentoets op 2F-, 3F- en 4F-niveau =====
// Vaste tijd met klok, geen uitleg of hulp tijdens de toets. De verdeling over de domeinen volgt de opbouw van de
// doorstroomtoets en de referentieniveaus: lezen weegt het zwaarst, daarna taalverzorging (spelling en grammatica).
// Een oefentoets verandert het niveau niet en levert geen diploma op; fouten gaan wel naar de foutenbank.
const EXAMENS=[
  {id:'doorstroom',naam:'Doorstroomtoets groep 8 · taal',ref:'1F/2F',niveaus:[5,6],n:30,min:50,voor:'Voor groep 7 en 8',info:'Opgebouwd zoals het taaldeel van de doorstroomtoets: ongeveer de helft leesvragen bij teksten, de rest taalverzorging (spelling, werkwoorden, leestekens, zinsbouw) en woordenschat. Je krijgt een uitslag voor 1F en voor 2F.',
    verdeling:{L:.5,W:.1,S:.25,Z:.15},refNiv:{5:'1F',6:'2F'}},
  {id:'2F',naam:'Oefentoets op 2F-niveau',ref:'2F',niveaus:[7,8],n:30,min:60,voor:'Voor vmbo en de onderbouw van havo en vwo',info:'Leesteksten, woordenschat, spelling en grammatica op 2F-niveau, het eindniveau van het vmbo.',verdeling:{L:.5,W:.1,S:.2,Z:.2}},
  {id:'3F',naam:'Oefentoets op 3F-niveau',ref:'3F',niveaus:[10,11],n:30,min:75,voor:'Voor havo bovenbouw',info:'Zakelijke teksten en betogen, verwarwoorden, werkwoordspelling en formuleren op 3F-niveau, het eindniveau van havo.',verdeling:{L:.5,W:.1,S:.2,Z:.2}},
  {id:'4F',naam:'Oefentoets op 4F-niveau',ref:'4F',niveaus:[12],n:30,min:90,voor:'Voor vwo bovenbouw',info:'Complexe betogen analyseren en beoordelen, precies formuleren en taalverzorging op 4F-niveau, het eindniveau van vwo.',verdeling:{L:.55,W:.1,S:.15,Z:.2}},
];
SCHERMEN.oefentoets=function(){
  const laatste=id=>(S.toetsen||[]).filter(t=>t.soort==='Oefentoets'&&t.examen===id).slice(-1)[0];
  return `<div class="wrap smal"><div class="top"><h1>Oefentoets</h1></div><p class="zacht">Oefen onder toetsomstandigheden: met een vaste tijd en zonder uitleg tussendoor. De klok is verborgen tot je hem zelf aanzet; in de laatste 5 minuten zie je hem altijd. Na afloop zie je je score per domein en bekijk je je fouten.</p>
   ${EXAMENS.map(e=>{ const l=laatste(e.id); return `<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">${esc(e.voor)} · ${e.ref}</span><h2 style="margin:6px 0">${esc(e.naam)}</h2><p>${esc(e.info)}</p><p class="zacht klein">${e.n} opgaven · ${Math.round(e.min*(extraTijd()?1.5:1))} minuten${extraTijd()?' (met extra tijd)':''}${l?` · vorige keer ${l.totaal}% (${datumKort(l.tijd)})`:''}</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefentoets('${e.id}')">Start oefentoets</button></div></div>` }).join('')}</div>`;
};
// toets volgens de verdeling over de domeinen, met de niveaus door elkaar; liefst toetsopgaven (ld.ctx) en elk leerdoel hooguit één keer
function maakToetsVolgensWijzer(e,bron){
  const per={}; let rest=e.n; DOMEINEN.forEach(d=>{ per[d.id]=Math.round(e.n*e.verdeling[d.id]); rest-=per[d.id] }); per.L+=rest;
  const slots=[]; DOMEINEN.forEach(d=>{ for(let i=0;i<per[d.id];i++) slots.push({dom:d.id,niv:e.niveaus[i%e.niveaus.length]}) });
  const items=[];
  const maak=id=>{ let it=maakItem(id,{trede:3,bron}); if(!['open','mc','tik','sab'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron}); return it };
  slots.forEach(x=>{ const lds=shuffle(LDS.filter(l=>l.niv===x.niv&&l.dom===x.dom&&!l.oefen)).sort((a,b)=>(b.ctx?1:0)-(a.ctx?1:0)); let gekozen=null;
    const vrij=lds.filter(l=>!items.some(y=>y.ld===l.id)); for(const ld of (vrij.length?vrij:lds)){ try{ gekozen=maak(ld.id); break }catch(err){} }
    if(gekozen) items.push(gekozen) });
  return geenDrieMc(shuffle(items),bron);
}
const maakToetsItems=(niveaus,n,bron)=>maakToetsVolgensWijzer({n,niveaus,verdeling:{L:.4,W:.2,S:.2,Z:.2}},bron);
function startOefentoets(id){
  const e=EXAMENS.find(x=>x.id===id); const items=maakToetsVolgensWijzer(e,'toets');
  SES={soort:'toets',oefentoets:e,titel:'Oefentoets '+e.naam,niv:Math.max(...e.niveaus),herk:null,items,antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+e.min*60000*(extraTijd()?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
const REF_GRENS=70;   // eigen indicatiegrens per referentieniveau (geen officiële cesuur)
let toetsKlokTimer=null;
function toetsKlokStart(){ clearInterval(toetsKlokTimer); toetsKlokTimer=setInterval(toetsKlokTik,1000) }
function toetsKlokTik(){
  if(!SES||!SES.eind){ clearInterval(toetsKlokTimer); return }
  const rest=Math.max(0,SES.eind-Date.now()); const el=$('#toetsKlok');
  // De klok staat standaard verborgen (tijdsdruk kan toetsangst versterken); de leerling kan hem zelf tonen.
  // In de laatste 5 minuten is hij altijd zichtbaar.
  if(el){ const m=Math.floor(rest/60000), s=Math.floor(rest/1000)%60; const zien=S.klokZien||rest<5*60000; el.textContent=zien?`⏱ ${m}:${String(s).padStart(2,'0')}`:'⏱ Toon tijd'; el.title=zien?'Tik om de klok te verbergen':'Tik om de resterende tijd te zien'; el.classList.toggle('bijna',rest<5*60000) }
  if(rest<=0&&SES.soort==='toets'){ clearInterval(toetsKlokTimer); melding('De tijd is om.');
    // niet-gemaakte opgaven tellen als fout
    for(let i=SES.antw.length;i<SES.items.length;i++){ SES.antw.push({it:SES.items[i],res:{goed:false,gegeven:'(niet gemaakt)',juist:'',zeker:null}}); SES.res.push(false) }
    SES.i=SES.n; eindeToets() }
}
const _naRenderToets=naRender;
naRender=function(){ _naRenderToets(); try{ if(SES&&SES.eind&&SES.soort==='toets'){ const top=$('#qz .top'); if(top&&!$('#toetsKlok')) top.insertAdjacentHTML('beforeend','<button type="button" class="chip toetsklok" id="toetsKlok" onclick="S.klokZien=!S.klokZien;bewaar(false);toetsKlokTik()"></button>'); toetsKlokTik() } }catch(e){} };
const _eindeToetsGewoon=eindeToets;
eindeToets=function(){
  if(!SES||!SES.oefentoets&&!SES.meting) return _eindeToetsGewoon();
  clearInterval(toetsKlokTimer); oefenActief=false;
  const e=SES.oefentoets||SES.meting, per={};
  DOMEINEN.forEach(d=>{ const l=SES.antw.filter(a=>a.it.dom===d.id); if(l.length) per[d.id]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/Math.max(1,SES.antw.length));
  const perRef={}; if(e.refNiv) Object.entries(e.refNiv).forEach(([n,ref])=>{ const l=SES.antw.filter(a=>a.it.niv===+n); if(l.length) perRef[ref]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const soort=SES.meting?SES.meting.soort:'Oefentoets';
  const t={eid:eid(),tijd:Date.now(),soort,examen:e.id,niveau:SES.niv,totaal,perDomein:per,geslaagd:totaal>=DREMPEL,duurMin:Math.round((Date.now()-SES.start)/60000),terug:[]}; if(Object.keys(perRef).length) t.perRef=perRef;
  S.toetsen=S.toetsen.concat([t]); SES.antw.forEach(a=>{ if(a.it&&a.res.gegeven!=='(niet gemaakt)') verwerkStil(a.it,a.res) });
  event(Object.assign({t:'toets'},t)); bewaar();
  SES.uitslag=Object.assign({},t,{perDomein:per});
  const fout=SES.antw.filter(a=>!a.res.goed).length;
  if(SES.meting) return metingKlaar(t);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Oefentoets ${esc(e.naam)}</span>
   <div class="cijfer ${totaal>=DREMPEL?'vold':''}">${totaal}%</div>
   <h2>${totaal>=80?'Sterk! Op dit niveau ben je klaar voor de echte toets.':totaal>=60?'Bijna. Oefen nog gericht op je zwakste domein.':'Hier valt nog veel te winnen. Begin bij je zwakste domein.'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(per).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(per[d],DOM[d].k)}<b>${per[d]}%</b></div>`).join('')}</div>
   ${Object.keys(perRef).length?`<div style="text-align:left;margin:16px auto;max-width:420px"><span class="eyebrow">Per referentieniveau</span>${Object.entries(perRef).map(([r,x])=>`<div class="minirij"><span>${r}</span>${balk(x,'var(--knop)')}<b>${x}%</b></div>`).join('')}<p class="zacht klein">${perRef['2F']>=REF_GRENS?'Je beheerst 1F en zit op 2F-niveau.':perRef['1F']>=REF_GRENS?'Je beheerst 1F. Voor 2F valt nog wat te winnen.':'Oefen eerst verder op 1F-niveau.'} Dit is een indicatie: de echte doorstroomtoets maakt geen grens bekend, wij rekenen met ${REF_GRENS}% goed.</p></div>`:''}
   <p class="zacht">${SES.antw.length} opgaven in ${t.duurMin} minuten.</p>
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:''}<button class="knop zacht" onclick="go('oefentoets')">Naar oefentoetsen</button></div></div></div>`});
};

// ===== Effectmeting: voormeting en nameting (zelfde opgavesoorten, andere opgaven) met rapportage =====
// De voormeting legt vast welke leerdoelen en welk niveau gemeten zijn; de nameting gebruikt precies dezelfde leerdoelen,
// met nieuwe opgaven. Zo zijn de twee metingen vergelijkbaar. Geen feedback tijdens de meting, wel een tijdslimiet.
const METING = {n:20, min:30, minDagen:28};
const metingStaat = () => S.meting||{};
function startMeting(soort){
  const m=metingStaat(); let niv, lds;
  if(soort==='Voormeting'){ niv=S.niv; lds=[]; DOMEINEN.forEach(d=>{ const l=shuffle(LDS.filter(x=>x.niv===niv&&x.dom===d.id&&!x.oefen&&(x.antw||x.opties))); for(let i=0;i<METING.n/4&&l.length;i++) lds.push(l[i%l.length].id) }) }
  else { if(!m.voor){ melding('Maak eerst de voormeting.'); return } niv=m.voor.niv; lds=m.voor.lds }
  const items=lds.map(id=>{ let it=maakItem(id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron:'toets'}); return it });
  SES={soort:'toets',meting:{id:soort.toLowerCase(),naam:soort,soort,lds},titel:soort+' · niveau '+niv,niv,herk:null,items:geenDrieMc(shuffle(items),'toets'),antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+METING.min*60000*(extraTijd()?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
function metingKlaar(t){
  const m=Object.assign({},metingStaat()); const reg={tijd:t.tijd,niv:t.niveau,totaal:t.totaal,per:t.perDomein,lds:SES.meting.lds};
  if(t.soort==='Voormeting') m.voor=reg; else m.na=reg; S.meting=m; bewaar();
  go('meting');
}
SCHERMEN.meting=function(){
  const m=metingStaat(), dagen=m.voor?Math.floor((Date.now()-m.voor.tijd)/864e5):0;
  const rij=(x,l)=>x?`<div class="minirij"><span>${l}</span>${balk(x.totaal,'var(--knop)')}<b>${x.totaal}%</b></div>`:'';
  return `<div class="wrap smal"><div class="top"><h1>Voor- en nameting</h1></div>
   <div class="kaart"><p style="margin-top:0">Met een voormeting en later een nameting zie je hoeveel je vooruit bent gegaan. Beide metingen hebben ${METING.n} opgaven van dezelfde soort (met andere opgaven) en duren maximaal ${Math.round(METING.min*(extraTijd()?1.5:1))} minuten. Tijdens de meting krijg je geen uitleg.</p>
    ${rij(m.voor,'Voormeting')}${rij(m.na,'Nameting')}
    ${m.voor&&m.na?`<p><b>${m.na.totaal-m.voor.totaal>=0?'+':''}${m.na.totaal-m.voor.totaal} procentpunt</b> ${m.na.totaal>m.voor.totaal?'vooruit. Goed gedaan!':m.na.totaal===m.voor.totaal?'gelijk gebleven.':'achteruit. Bespreek dit met je docent.'}</p>`:''}
    <div class="voet" style="justify-content:flex-start">
     ${!m.voor?`<button class="knop" onclick="startMeting('Voormeting')">Start voormeting (niveau ${S.niv})</button>`:
       `<button class="knop ${dagen<METING.minDagen?'zacht':''}" onclick="${dagen<METING.minDagen?`if(confirm('De voormeting is pas ${dagen} dagen geleden. Een nameting zegt meer na minstens ${METING.minDagen} dagen. Toch starten?'))`:''}startMeting('Nameting')">Start nameting (niveau ${m.voor.niv})</button>`}
     <button class="knop zacht" onclick="go('oefentoets')">Terug</button></div>
    ${m.voor?`<p class="zacht klein">Voormeting gemaakt op ${datumKort(m.voor.tijd)} (${dagen} dagen geleden).</p>`:''}</div></div>`;
};
// link vanaf het oefentoetsscherm
const _oefentoetsScherm=SCHERMEN.oefentoets;
SCHERMEN.oefentoets=function(){ return _oefentoetsScherm().replace(/<\/div>$/,`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Effectmeting</span><h2 style="margin:6px 0">Voor- en nameting</h2><p>Meet waar je nu staat, en kijk na een paar weken oefenen hoeveel je vooruit bent gegaan.</p><div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="go('meting')">Naar de voor- en nameting</button></div></div></div>`) };

// ----- docent: rapportage -----
async function docEffect(){
  if(DOC.data&&DOC.data.lokaal){ melding('De rapportage werkt alleen met de server.'); return }
  try{ DOC.effect=await api('effect',{docentcode:DOC.code,klas:DOC.klas}); go('docentEffect') }catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentEffect=function(){
  const e=DOC.effect||{leerlingen:[]}, s=e.stat; const f=x=>x==null?"–":nl(Math.round(x*10)/10);
  const oordeel=d=>d==null?'':d>=.8?'groot effect':d>=.5?'middelgroot effect':d>=.2?'klein effect':'geen aantoonbaar effect';
  return `<div class="wrap"><div class="top"><h1>Effectmeting${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button><button class="knop zacht klein" onclick="exportEffect()">CSV</button></div>
   <div class="kaart">${s?`<div class="statstrook"><div><span>Leerlingen met voor- én nameting</span><b>${s.n}</b></div><div><span>Gemiddeld bij voormeting</span><b>${f(s.voor)}%</b></div><div><span>Gemiddelde winst</span><b>${s.winst>=0?'+':''}${f(s.winst)} pp</b></div><div><span>Effectgrootte (d)</span><b>${s.d==null?'–':nl(Math.round(s.d*100)/100)}</b></div></div>
    <p>${s.beter} van de ${s.n} leerlingen gingen vooruit. ${s.d!=null?`Effectgrootte d = ${nl(Math.round(s.d*100)/100)}: <b>${oordeel(s.d)}</b> (gemiddelde winst gedeeld door de spreiding van de voormeting; vanaf 0,2 klein, 0,5 middelgroot, 0,8 groot). Ter vergelijking: een jaar gewoon taalonderwijs levert vaak al een effect van rond de 0,4 op, dus een groei is pas bijzonder als hij daar duidelijk boven ligt.`:''}</p>
    <p class="zacht klein">Let op: zonder vergelijkingsgroep laat dit de groei zien, niet alleen het effect van de app. Ook het opnieuw maken van dezelfde soort opgaven geeft al wat winst. Voor een pilot: laat een andere klas dezelfde metingen maken zonder de app, of vergelijk met de groei van vorig jaar.</p>`:'<p class="zacht">Nog geen leerlingen met zowel een voor- als een nameting.</p>'}</div>
   <div class="kaart tabelwrap" style="margin-top:14px"><table><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th><th>Voormeting</th><th>Nameting</th><th>Verschil</th></tr></thead><tbody>${e.leerlingen.map(l=>`<tr><td>${esc(l.naam)}</td><td>${esc(l.klas)}</td><td>${l.voor?l.voor.niveau:'–'}</td><td>${l.voor?l.voor.totaal+'% <span class="zacht klein">'+datumKort(l.voor.tijd)+'</span>':'–'}</td><td>${l.na?l.na.totaal+'% <span class="zacht klein">'+datumKort(l.na.tijd)+'</span>':'–'}</td><td>${l.voor&&l.na?`<b>${l.na.totaal-l.voor.totaal>=0?'+':''}${l.na.totaal-l.voor.totaal}</b>`:'–'}</td></tr>`).join('')||'<tr><td colspan="6" class="zacht">Nog geen metingen.</td></tr>'}</tbody></table></div></div>`;
};
function exportEffect(){
  const e=DOC.effect||{leerlingen:[]}; const r=[['Naam','Klas','Niveau','Voormeting %','Datum voor','Nameting %','Datum na','Verschil']].concat(e.leerlingen.map(l=>[l.naam,l.klas,l.voor?l.voor.niveau:'',l.voor?l.voor.totaal:'',l.voor?new Date(l.voor.tijd).toLocaleDateString('nl-NL'):'',l.na?l.na.totaal:'',l.na?new Date(l.na.tijd).toLocaleDateString('nl-NL'):'',l.voor&&l.na?l.na.totaal-l.voor.totaal:'']));
  const csv=r.map(x=>x.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'})); a.download='effectmeting.csv'; a.click();
}

// ===== Ontwikkelaarsmodus: alle niveaus open, elke opgave en elk vraagtype direct bekijken =====
// Ontgrendelen: Docent › inloggen met de docentcode (de server controleert die) › Ontwikkelaarsmodus,
// of met de master-ontwikkelaarscode (master.js): dan staat deze modus op dit apparaat meteen aan.
// Het ontwikkelaarsprofiel staat apart opgeslagen; het gewone leerlingaccount op dit apparaat blijft onaangeroerd.
// In deze modus gaat er niets naar de server: geen synchronisatie, geen foutenlog, niet in de vraagcontrole.
function devStaat(niv){ return Object.assign(nieuweStaat(),{naam:'Ontwikkelaar',klas:'klas 6 vwo',niv:niv||12,max:NIVEAUS.length,plaatsing:{niv:niv||12},ver:VER,dev:true}) }
function devAan(){
  if(!gsMaster()&&(!DOC.data||DOC.data.lokaal||!DOC.code)){ melding('Log eerst in met de docentcode.'); return }
  if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return }
  location.hash=''; location.reload();
}
function devZetAan(){ try{ localStorage.setItem(DEV_VLAG,'1'); if(!localStorage.getItem(DEV_VLAG+'-staat')) localStorage.setItem(DEV_VLAG+'-staat',JSON.stringify(devStaat(12))); return true }catch(e){ return false } }
// '0' = bewust uit; met de master-inlog gaat de modus dan niet vanzelf weer aan
function devUit(){ try{ localStorage.setItem(DEV_VLAG,'0') }catch(e){} location.hash=''; location.reload() }
function devVergrendel(){ if(!confirm('Master-inlog op dit apparaat uitzetten? Dat geldt voor al je apps op dit apparaat.')) return; gsMasterUit(); try{ localStorage.removeItem(DEV_VLAG) }catch(e){} location.hash=''; location.reload() }
// via de master-inlog aan, maar nog geen ontwikkelaarsprofiel: maak het aan
if(DEV){ try{ if(!localStorage.getItem(DEV_VLAG+'-staat')) devZetAan() }catch(e){} }
function devReset(){ if(!confirm('Voortgang van het ontwikkelaarsprofiel wissen?')) return; S=devStaat(S.niv||12); bewaar(false); melding('Voortgang gewist.'); go('dev') }
function devNiveau(n){ S.niv=n; S.max=NIVEAUS.length; bewaar(false); go('dev') }
function devKlas(k){ S.klas=k; bewaar(false); go('dev') }
const devVormen=ld=>[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
function devItem(id,vorm){
  const ld=LD[id];
  SES={soort:'oefen',ctx:{modus:'ld',ld:id,niv:ld.niv},titel:'Ontwikkelaar · '+ld.naam,n:1,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ld.niv,d.id))}};
  try{ toonItem(maakItem(id,{vorm,trede:vorm==='faded1'?1:vorm==='faded2'?2:3,bron:'oefen'})) }catch(e){ melding('Fout bij maken van '+id+'|'+vorm+': '+esc(e.message)) }
}
function devToets(){ startToets(S.niv) }
// de gekozen groep in het keuzemenu telt meteen, ook zonder eerst op Klas opslaan te tikken
function devInstap(){ const k=$('#devKlasSel'); if(k&&k.value&&k.value!==S.klas){ S.klas=k.value; bewaar(false) } go('instapIntro'); startInstap() }
SCHERMEN.dev=function(){
  if(!DEV) return SCHERMEN.home();
  const n=S.niv, N=NIVEAUS[n-1];
  const lds=d=>LDS.filter(l=>l.niv===n&&l.dom===d.id).sort((a,b)=>(b.begin?1:0)-(a.begin?1:0));
  return `<div class="wrap"><div class="top"><h1>🛠 Ontwikkelaar</h1><span class="chip">Niets gaat naar de server</span></div>
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Niveau kiezen</span>
    <div class="devniv">${NIVEAUS.map((x,i)=>`<button class="${i+1===n?'aan':''}" onclick="devNiveau(${i+1})">${i+1}</button>`).join('')}</div>
    <p class="zacht" style="margin:8px 0 0">Niveau ${n}${N&&N.ref?' · '+esc(N.ref):''}${N&&N.titel?' · '+esc(N.titel):''}</p>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap">
     <button class="knop" onclick="go('home')">Dashboard van niveau ${n}</button>
     <button class="knop zacht" onclick="devToets()">Taaltoets niveau ${n} starten</button>
     <button class="knop zacht" onclick="devInstap()">Instaptoets starten</button>
     <button class="knop zacht" onclick="startFit()">Taalflits</button>
    </div>
    <label class="label">Groep of klas (bepaalt waar de instaptoets begint)</label>${klasSelect('devKlasSel',S.klas)}
    <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="devKlas($('#devKlasSel').value)">Klas opslaan</button><button class="knop zacht klein" onclick="devReset()">Voortgang wissen</button><button class="knop zacht klein" onclick="devUit()">Ontwikkelaarsmodus verlaten</button>${gsMaster()?'<button class="knop zacht klein" onclick="devVergrendel()">Master-inlog uitzetten op dit apparaat</button>':''}</div></div>
   ${DOMEINEN.map(d=>`<div class="kaart" style="--k:${d.k};margin-top:14px"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · niveau ${n} · ${lds(d).length} leerdoelen</span>
    <table class="devtab">${lds(d).map(l=>`<tr><td><b>${esc(l.naam)}</b><br><small class="zacht">${esc(l.id)} · ${esc(subVan(l.dom,l.sub).naam)}${l.begin?' · <b>beginstof groep 3</b>':''}</small></td><td>${devVormen(l).map(v=>`<button class="knop zacht klein" onclick="devItem('${l.id}','${v}')">${esc(TREDE_LABEL[v]||v)}</button>`).join(' ')}</td></tr>`).join('')}</table></div>`).join('')}
  </div>`;
};
// zichtbaar label en waarschuwing bij het vangnet
if(DEV){
  document.body.classList.add('devmodus');
  const _profiel=profiel; profiel=function(){ _profiel(); const p=$('#profiel'); if(p&&!p.querySelector('.devlabel')) p.insertAdjacentHTML('afterbegin','<button class="devlabel" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>') };
  const _over=opgaveOverslaan; opgaveOverslaan=function(){ try{ melding('Vangnet: '+Q.it.ld+'|'+Q.it.vorm+' rendert niet goed en is overgeslagen.') }catch(e){} return _over() };
}

// Taal op Niveau © 2026 Op Niveau. Contactformulier en demofilmpje.
// Contact: het bericht gaat naar de eigen server (Code.gs, actie 'contact', tabblad Contact). Geen server of een oude
// server: dan opent het mailprogramma met het bericht al ingevuld (CONTACT_MAIL).
// Demofilm: een kort filmpje (demo/demo.mp4) in een venster boven de pagina, met ondertiteling (demo/ondertitels.vtt).
const CONTACT_APP = 'taal';
const CONTACT_MAIL = 'info@op-niveau.nl';
const DEMOFILM = null;   // nog geen demofilmpje voor Taal op Niveau: zet hier {src,poster,vtt,duur} zoals in Rekenen op Niveau
let contactStart = 0;

SCHERMEN.contact = function(){
  contactStart = Date.now();
  const rol = (S&&S.naam)?'leerling':'';
  const opt = (w,t)=>`<option value="${w}" ${w===rol?'selected':''}>${t}</option>`;
  return `<section class="foto held klein"><div class="in"><div><span class="eyebrow">Contact</span><h1>Stel je vraag</h1>
     <p>Een vraag over de app, een idee, of wilt u met uw school meedoen? Laat een bericht achter. U krijgt binnen een paar werkdagen antwoord per e-mail.</p></div></div></section>
   <div class="wrap" style="max-width:680px"><div class="kaart" id="contactKaart">
    <form id="contactForm" onsubmit="contactVerstuur(event)" novalidate>
     <label class="label" for="cRol">Ik ben</label>
     <select id="cRol">${opt('','Kies…')}${opt('ouder','Ouder of verzorger')}${opt('leerkracht','Leerkracht of docent')}${opt('schoolleiding','Schoolleiding of bestuur')}${opt('leerling','Leerling')}${opt('anders','Iets anders')}</select>
     <label class="label" for="cNaam">Naam</label><input type="text" id="cNaam" autocomplete="name" maxlength="60" value="${S&&S.naam?esc(S.naam):''}">
     <label class="label" for="cMail">E-mailadres <span class="zacht">(om u te antwoorden)</span></label><input type="email" id="cMail" autocomplete="email" maxlength="120" inputmode="email">
     <label class="label" for="cOnderwerp">Onderwerp</label><input type="text" id="cOnderwerp" maxlength="120">
     <label class="label" for="cBericht">Bericht</label><textarea id="cBericht" rows="6" maxlength="3000"></textarea>
     <div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Laat dit leeg <input type="text" id="cWebsite" tabindex="-1" autocomplete="off"></label></div>
     <p class="zacht klein" style="margin:12px 0 0">We gebruiken uw naam en e-mailadres alleen om dit bericht te beantwoorden. Na afhandeling worden ze binnen twaalf maanden gewist. Leerlingen: vraag het eerst aan je ouder of leerkracht.</p>
     <div class="voet"><button class="knop vol" id="cKnop" type="submit">Verstuur bericht</button></div>
    </form></div>
    <p class="mid zacht klein" style="margin-top:16px">Liever mailen? <a href="mailto:${CONTACT_MAIL}">${CONTACT_MAIL}</a></p>
    <p class="mid"><a href="#" onclick="go(S&&S.niv?'home':'welkom');return false">← Terug</a></p></div>${VOET()}`;
};

function contactMailto(v){
  const tekst = `${v.bericht}\n\n${v.naam}${v.rol?' ('+v.rol+')':''}`;
  return `mailto:${CONTACT_MAIL}?subject=${encodeURIComponent(v.onderwerp||'Vraag over '+(CONTACT_APP==='taal'?'Taal':'Rekenen')+' op Niveau')}&body=${encodeURIComponent(tekst)}`;
}
async function contactVerstuur(e){
  if(e) e.preventDefault();
  const v = { rol:$('#cRol').value, naam:$('#cNaam').value.trim(), email:$('#cMail').value.trim(), onderwerp:$('#cOnderwerp').value.trim(), bericht:$('#cBericht').value.trim() };
  if(!v.rol){ melding('Kies wie u bent.'); return }
  if(v.naam.length<2){ melding('Vul uw naam in.'); return }
  if(!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v.email)){ melding('Vul een geldig e-mailadres in, dan kunnen we u antwoorden.'); return }
  if(v.bericht.length<5){ melding('Vul uw bericht in.'); return }
  const knop=$('#cKnop'); knop.disabled=true; knop.textContent='Bezig met versturen…';
  try{
    if(!DATA_ENDPOINT_URL) throw new Error('geen server');
    await api('contact', Object.assign({app:CONTACT_APP, website:$('#cWebsite').value, ms:Date.now()-contactStart}, v), DATA_ENDPOINT_URL);
    $('#contactKaart').innerHTML=`<div class="mid"><div class="groot">✉️</div><h2 style="margin-top:0">Bedankt voor uw bericht</h2>
      <p>We hebben het goed ontvangen en antwoorden zo snel mogelijk op <b>${esc(v.email)}</b>.</p>
      <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S&&S.niv?'home':'welkom')">Terug naar de app</button></div></div>`;
  }catch(err){
    knop.disabled=false; knop.textContent='Verstuur bericht';
    if(/te veel/i.test(err.message||'')){ melding(esc(err.message),6000); return }
    if(/naam|e-mail|bericht/i.test(err.message||'')&&!/server|verbinding/i.test(err.message)){ melding(esc(err.message)); return }
    // geen verbinding of de server kent het contactformulier nog niet: via het mailprogramma
    $('#contactKaart').insertAdjacentHTML('beforeend',`<div class="fb hint" style="margin-top:16px"><b>Versturen lukte nu niet.</b><p>Stuur uw bericht dan per e-mail. Uw tekst staat er al in: <a href="${esc(contactMailto(v))}">open uw mailprogramma</a>, of mail naar ${CONTACT_MAIL}.</p></div>`);
  }
}

// ---------- demofilmpje ----------
function demoFilm(){
  if(!DEMOFILM||document.getElementById('filmVenster')) return;
  const d=document.createElement('div'); d.id='filmVenster'; d.className='filmvenster'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Demofilmpje: zo werkt het');
  d.innerHTML=`<div class="filmkader"><button class="filmsluit" onclick="demoFilmSluit()" aria-label="Sluiten">✕</button>
    <video id="demoVideo" controls playsinline preload="metadata" poster="${DEMOFILM.poster}"><source src="${DEMOFILM.src}" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="${DEMOFILM.vtt}" default></video>
    <p class="filmonder">Noor uit groep 6 laat zien hoe ze oefent. Ondertiteling staat aan; zet hem uit met de knop in de speler.</p></div>`;
  d.addEventListener('click',e=>{ if(e.target===d) demoFilmSluit() });
  document.body.appendChild(d); document.addEventListener('keydown',demoFilmToets);
  const v=$('#demoVideo'); try{ v.play().catch(()=>{}) }catch(e){} v.focus();
}
function demoFilmToets(e){ if(e.key==='Escape') demoFilmSluit() }
function demoFilmSluit(){ const d=document.getElementById('filmVenster'); if(!d) return; try{ $('#demoVideo').pause() }catch(e){} d.remove(); document.removeEventListener('keydown',demoFilmToets) }
const demoFilmKnop=(licht)=>!DEMOFILM?'':`<button class="knop groot ${licht?'':'filmknop'}" onclick="demoFilm()" type="button">▶ Bekijk hoe het werkt <span style="opacity:.75;font-weight:600">(${DEMOFILM.duur})</span></button>`;

// ===== Voorpagina en inlogpagina =====
// taal-op-niveau.nl opent met een gewone voorpagina: wat is het, voor wie, hoe ziet het eruit.
// Rechtsboven staat de knop Inloggen. Die opent de inlogpagina (#inloggen) met alle manieren om in te loggen.
// Leerlingen die al ingelogd zijn gaan meteen naar hun dashboard; een schoollink (/dekerkuil) opent meteen het inlogscherm van de school.
// Vaste opbouw van elke vakpagina (zelfde in Rekenen, Taal en Topo; keuze Sander 2-12, "format A"):
// kop zoals op-niveau.nl · hero · filmpje · wat oefent uw kind · zo werkt het (4 vaste kaarten) · zo ziet het eruit (6)
// · voor wie en welke niveaus · aan de slag (alles via op-niveau.nl) · ook Op Niveau (de andere vakken) · voettekst.
// Alleen het VP-blok hieronder verschilt per vak. Aanmelden, prijzen, inloggen, scholen, contact en privacy staan op op-niveau.nl.
const VP = {
  app: 'Taal op Niveau', vak: 'taal',
  basis: 'https://op-niveau.nl/',
  doelgroep: 'groep 3 tot en met 6 vwo',
  kop: 'Taal oefenen op precies het goede niveau',
  intro: 'Taal op Niveau groeit met uw kind mee, van groep 3 tot en met 6 vwo. Een korte instaptoets laat zien waar uw kind staat. Daarna oefent het begrijpend lezen, woordenschat, spelling en grammatica op het eigen niveau: uitdagend, maar nooit te moeilijk. Met uitleg bij elke fout en slim herhalen, zodat uw kind blijvend onthoudt wat het leert.',
  usp: ['Groeit mee', 'Leren van fouten', 'Blijvend onthouden', 'Teksten worden voorgelezen'],
  film: { src: 'demo/uitleg-taal.mp4', poster: 'demo/poster-taal-v2.jpg', tekst: 'Zo werkt Taal op Niveau, in drie minuten (zonder geluid, met uitleg in beeld).' },
  onderdelen: [
    ['Lezen', 'Begrijpend lezen met teksten op het eigen niveau, van korte verhaaltjes tot betogen. Elke tekst kan worden voorgelezen.'],
    ['Woordenschat', 'Woorden begrijpen en gebruiken: betekenis, synoniemen, spreekwoorden en woorden uit schoolvakken.'],
    ['Spelling', 'Woorden goed schrijven, met dictee om naar te luisteren. Werkwoordspelling met de regel erbij.'],
    ['Grammatica en schrijven', 'Zinsdelen, woordsoorten en leestekens, en zinnen en teksten goed opbouwen.']
  ],
  werkt: [
    'Een korte instaptoets bepaalt waar uw kind begint. Gaat het goed, dan worden de opgaven moeilijker; gaat het mis, dan makkelijker. Een niveau is pas gehaald na een niveautoets.',
    'Bij een open vraag krijgt uw kind na een fout eerst een hint en nog een kans. Daarna ziet het waarom het fout was en welke regel erbij hoort, bijvoorbeeld bij werkwoordspelling. Meteen daarna volgt een vergelijkbare opgave.',
    'Wat uw kind beheerst, komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Fouten gaan naar de foutenbank en komen later opnieuw.',
    'Per onderdeel ziet uw kind hoe ver het is. Er zijn oefentoetsen voor de doorstroomtoets in groep 8 en voor 2F, 3F en 4F.'
  ],
  schermen: [
    ['lezen', 'Begrijpend lezen', 'Teksten op het eigen niveau met vragen erbij, al vanaf de instaptoets. Elke tekst kan worden voorgelezen.'],
    ['dashboard', 'Het eigen dashboard', 'Per onderdeel ziet uw kind hoe ver het is en wat nog aandacht nodig heeft.'],
    ['uitleg', 'Uitleg bij een fout', 'Uw kind ziet waarom het fout was en welke regel erbij hoort. De fout komt later terug in de foutenbank.'],
    ['oefentoets', 'Oefentoetsen', 'Oefenen voor de doorstroomtoets in groep 8 en voor 2F, 3F en 4F.'],
    ['ouders', 'Meekijken als ouder', 'Hoeveel er is geoefend, wat goed gaat en wat nog moeite kost, met een tip voor thuis.'],
    ['niveaus', 'Twaalf niveaus', 'Van de eerste letters in groep 3 tot het eindniveau van het vwo. Elk kind gaat in zijn eigen tempo omhoog.']
  ],
  niveaus: 'Twaalf niveaus, van de eerste letters en woordjes in groep 3 tot het eindniveau van 6 vwo (4F). Uw kind begint op het niveau dat past, niet op het niveau van de klas.'
};
// De vier vakken, in dezelfde volgorde en met dezelfde tekst als op op-niveau.nl
const VP_VAKKEN = [
  ['rekenen', 'Rekenen op Niveau', 'Groep 3 tot en met 6 vwo', 'Getallen, verhoudingen, meten en meetkunde, verbanden.', 'https://rekenenopniveau.nl/'],
  ['taal', 'Taal op Niveau', 'Groep 3 tot en met 6 vwo', 'Lezen, woordenschat, spelling en grammatica, met voorleesknop.', 'https://taal-op-niveau.nl/'],
  ['topo', 'Topo op Niveau', 'Groep 4 tot en met de brugklas', 'Nederland, Europa en de wereld op een echte kaart.', 'https://topoopniveau.nl/'],
  ['typen', 'Typen op Niveau', 'Groep 5 tot volwassen', 'Blind typen met tien vingers, tot het typdiploma.', 'https://typenopniveau.nl/']
];
// Vier vaste kaarten "Zo werkt het" (koppen en iconen zijn in elk vak gelijk)
const VP_WERKT = [
  ['Groeit met uw kind mee', '<path d="M4 18h4v-4h4v-4h4V6h4"/><path d="M16 6h4v4"/>'],
  ['Leren van fouten', '<path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/><path d="M9.5 19h5M10.5 21.5h3"/>'],
  ['Blijvend onthouden', '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/>'],
  ['Zelf zien dat je groeit', '<path d="M4 20h16"/><path d="M7 16v-3M12 16V9M17 16V5"/>']
];
const vpIcoon = d => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const vpSchool = () => typeof SCHOOL !== 'undefined' && !!SCHOOL;
// de terugknop van de browser regelt terug.js
const vpNaarInloggen = () => go('inloggen');
const vpNaarVoorpagina = () => go('welkom');
// menu bovenaan (zoals op op-niveau.nl): springt naar een blok op de voorpagina
function vpNaar(id) {
  if (scherm !== 'welkom') go('welkom');
  const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Slimme Start: een kwartier oefenen dat de app zelf kiest, op het startscherm van Op Niveau (op-niveau.nl/app en de app)
function vpSlim() {
  const vak = VP.app.replace(' op Niveau', ''), typen = VP.vak === 'typen';
  return `<div class="kaart vpslim"><div class="vpslimkop"><span class="vpslimic" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M20 22V14M20 22l6 4M15 4h10" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></span>
     <div><span class="eyebrow vpslimey">Nieuw</span><h3>Slimme Start: de app kiest wat uw kind oefent</h3></div></div>
     <p>Met Slimme Start kiest de app zelf wat uw kind het beste kan oefenen. Uw kind oefent ${typen ? 'met de toetsen die nog lastig zijn' : 'met vragen die het bijna kan, en met vragen die het eerder fout had'}. Een klokje laat zien hoeveel minuten er nog over zijn.</p>
     <ul><li><b>Slimme Start bij ${esc(vak)}:</b> 15 minuten oefenen in dit vak.</li>
      <li><b>Slimme Start voor alle vakken:</b> 20 minuten. Eerst 10 minuten herhalen in het vak waar het meeste klaarstaat om te herhalen, daarna 10 minuten nieuwe stof in een ander vak.</li>
      <li><b>Niveau en voortgang:</b> op het startscherm ziet uw kind per vak het niveau (van 1 tot 12), hoeveel procent het al op weg is naar het volgende niveau, en per onderdeel een cirkel die zich vult.</li></ul>
     <p class="klein zacht">U vindt Slimme Start op het startscherm van Op Niveau: <a href="https://op-niveau.nl/app/">op-niveau.nl/app</a>.</p></div>`;
}

SCHERMEN.welkom = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  const ladder = NIVEAUS.map(x => `<li><b>${x.n}</b><span>${esc(x.ref)}</span></li>`).join('');
  const B = VP.basis;
  return `<section class="foto held vpheld" style="${foto('start', 1800)}"><div class="in"><div>
    <span class="eyebrow">${esc(VP.app)} · ${esc(VP.doelgroep)}</span>
    <h1>${esc(VP.kop)}</h1>
    <p>${esc(VP.intro)}</p>
    <div class="heldknoppen"><a class="knop groot vpactie" href="${B}account.html?aanmelden=1">Probeer 7 dagen gratis</a><a class="knop groot demoknop" href="https://op-niveau.nl/demo/?vak=${VP.vak}">Probeer een paar vragen</a>${VP.film ? `<button class="knop groot filmknop paarsknop" type="button" onclick="vpNaar('filmpje')">▶ Bekijk het filmpje</button>` : ''}</div>
    <ul class="usp">${VP.usp.map(u => `<li>${esc(u)}</li>`).join('')}</ul></div></div></section>
   <main class="vp">
   ${VP.film ? `<section class="vpblok" id="filmpje"><div class="vpin vpfilmblok">
    <span class="eyebrow vpey">Het filmpje</span>
    <h2>Zo werkt ${esc(VP.app)}</h2>
    <figure class="kaart vpvideo"><video controls playsinline preload="metadata" poster="${VP.film.poster}"><source src="${VP.film.src}" type="video/mp4"></video><figcaption>${esc(VP.film.tekst)}</figcaption></figure>
   </div></section>` : ''}
   <section class="vpblok vpgrijs"><div class="vpin">
    <span class="eyebrow vpey">Wat oefent uw kind?</span>
    <h2>${VP.onderdelen.length === 3 ? 'Drie' : 'Vier'} onderdelen</h2>
    <div class="vponderdelen">${VP.onderdelen.map(([t, x]) => `<div class="kaart vponderdeel"><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div>
   </div></section>
   <section class="vpblok" id="zo-werkt-het"><div class="vpin">
    <span class="eyebrow vpey">Zo werkt het</span>
    <h2>Elke app werkt op dezelfde slimme manier</h2>
    <div class="vpkenmerken">${VP_WERKT.map(([t, ic], i) => `<div class="kaart vpkenmerk"><span class="vpicoon">${vpIcoon(ic)}</span><h3>${esc(t)}</h3><p>${esc(VP.werkt[i])}</p></div>`).join('')}</div>
    ${vpSlim()}
   </div></section>
   <section class="vpblok vpgrijs" id="zo-ziet-het-eruit"><div class="vpin">
    <span class="eyebrow vpey">Zo ziet het eruit</span>
    <h2>Een kijkje in de app</h2>
    <div class="vpschermen">${VP.schermen.map(([f, t, x], i) => `<figure class="kaart"><img src="voorpagina/${f}.jpg" alt="${esc(t)}" loading="lazy" width="960" height="640"><figcaption><b>${i + 1}. ${esc(t)}</b>${esc(x)}</figcaption></figure>`).join('')}</div>
   </div></section>
   <section class="vpblok"><div class="vpin">
    <span class="eyebrow vpey">Voor wie en welke niveaus?</span>
    <h2>Van ${esc(VP.doelgroep)}</h2>
    <p class="vplead">${esc(VP.niveaus)}</p>
    <ol class="vpladder" aria-label="De twaalf niveaus">${ladder}</ol>
   </div></section>
   <section class="vpblok vpgrijs" id="aan-de-slag"><div class="vpin">
    <div class="kaart vpstartblok"><div><span class="eyebrow vpey">Aan de slag</span><h2>Probeer 7 dagen gratis</h2>
     <p>U regelt alles op op-niveau.nl: een ouderaccount maken, een of meer apps kiezen en uw kind toevoegen. De eerste 7 dagen zijn gratis. Alle prijzen vindt u op op-niveau.nl. Uw kind heeft geen e-mailadres of wachtwoord nodig: na het inloggen koppelt u het apparaat met een QR-code of link.</p></div>
     <div class="vprij"><a class="knop vpactie" href="${B}account.html?aanmelden=1">Aanmelden</a><a class="knop zacht" href="${B}prijzen.html">Prijzen</a><a class="knop zacht" href="${B}account.html">Inloggen</a></div>${typeof winkelKnoppen === 'function' && winkelKnoppen() ? `<p class="klein" style="margin:14px 0 6px">Of download de gratis app Op Niveau:</p>${winkelKnoppen()}` : ''}</div>
   </div></section>
   <section class="vpblok"><div class="vpin">
    <span class="eyebrow vpey">Ook Op Niveau</span>
    <h2>Combineer met een andere app</h2>
    <div class="vpzussen">${VP_VAKKEN.filter(v => v[0] !== VP.vak).map(([k, n, g, x, u]) => `<a class="kaart vpzuskaart" data-vak="${k}" href="${u}"><span class="eyebrow">${esc(g)}</span><h3>${esc(n)}</h3><p>${esc(x)}</p><b>Meer over ${esc(n.replace(' op Niveau', ''))} →</b></a>`).join('')}</div>
    <div class="kaart vpstart"><div><h3>Al een account?</h3><p class="zacht">Log in op op-niveau.nl. Daar koppelt u ook de iPad of laptop van uw kind, met een QR-code of link.</p></div><a class="knop" href="${VP.basis}account.html">Inloggen</a></div>
    ${installLink()}
   </div></section></main>${VOET()}`;
};

// Inlogpagina: alle manieren om binnen te komen op één plek.
SCHERMEN.inloggen = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  if (location.hash === '#school') window.VP_SCHOOLINLOG = true;
  if (!window.VP_SCHOOLINLOG && typeof GEZIN !== 'undefined' && GEZIN.url) return `<div class="wrap vpinlog" style="max-width:640px">
   <p class="vpterug"><a href="#" onclick="vpNaarVoorpagina();return false">← Terug naar de voorpagina</a></p>
   <h1>Inloggen</h1>
   <div class="kaart"><h3 style="margin-top:0">Met een ouderaccount</h3>
    <p>Uw ouderaccount regelt u op op-niveau.nl. Daar koppelt u ook dit apparaat: scan de QR-code of open de koppellink op dit apparaat. Dan gaat ${esc(typeof INST_APP !== 'undefined' ? INST_APP : 'de app')} vanzelf open.</p>
    <div class="vprij"><a class="knop" href="${VP.basis}account.html">Inloggen op op-niveau.nl</a><a class="knop zacht" href="${VP.basis}account.html?aanmelden=1">Aanmelden</a></div>
    <p class="klein zacht" style="margin-bottom:0">Heb je een koppelcode gekregen? <a href="#" onclick="go('gezinKoppel');return false">Typ hem hier in</a>.</p></div>
   ${installLink()}</div>${VOET()}`;
  const tegel = (ey, t, x, knop, actie) => `<div class="kaart vptegel"><span class="eyebrow vpey">${ey}</span><h3>${t}</h3><p class="zacht">${x}</p><button class="knop vol" onclick="${actie}">${knop}</button></div>`;
  const tegels = [
    typeof PILOTS !== 'undefined' ? tegel('School', 'Ik heb een kaartje van school', 'Log in met de code op je kaartje.', 'Inloggen met kaartje', "go('pilotWelkom')") : '',
    typeof GEZIN !== 'undefined' && GEZIN.url ? tegel('Thuis', 'Thuis met een ouderaccount', 'Je ouder stuurt je een koppellink van op-niveau.nl. Open die op dit apparaat, of typ hier de code.', 'Koppel dit apparaat', "go('gezinKoppel')") : ''
  ].filter(Boolean);
  return `<div class="wrap vpinlog" style="max-width:1000px">
   <p class="vpterug"><a href="#" onclick="vpNaarVoorpagina();return false">← Terug naar de voorpagina</a></p>
   <h1>Inloggen</h1><p class="zacht vplead">Kies hoe je wilt inloggen.</p>
   ${tegels.length ? `<div class="vptegels">${tegels.join('')}</div>` : ''}
   <div class="welkom-grid" id="aanmelden" style="margin-top:22px">
   ${serverModus() ? `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Terugkomen</span><h3 style="margin:6px 0 0">Ik heb al een account</h3>
    <p class="zacht" style="margin:6px 0 0;font-size:15px">Nieuw apparaat, of de app opnieuw geopend? Vul je leerling-ID en herstelcode in. Je voortgang komt terug.</p>
    <label class="label" for="hId">Leerling-ID</label><input type="text" id="hId" autocapitalize="characters" placeholder="bijv. K1-K7QM">
    <label class="label" for="hCode">Herstelcode (6 cijfers)</label><input type="text" id="hCode" inputmode="numeric" maxlength="6" onkeydown="if(event.key==='Enter')herstelAccount()">
    <div class="voet"><button class="knop vol" onclick="herstelAccount()">Herstel mijn voortgang</button></div></div>` :
    `<div class="kaart"><h3 style="margin-top:0">Testmodus</h3><p class="zacht" style="margin:0">Er is nog geen server ingesteld. De voortgang staat alleen op dit apparaat.</p></div>`}
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Eerste keer</span><h3 style="margin:6px 0 0">Ik ben nieuw</h3>
    <label class="label" for="wNaam">Je voor- en achternaam</label><input type="text" id="wNaam" autocomplete="name">
    <label class="label" for="wKlas">Je groep of klas</label>${klasSelect('wKlas')}
    ${serverModus() ? `<label class="label" for="wCode">Inschrijfcode</label><input type="text" id="wCode" autocomplete="off" autocapitalize="characters">
    <p class="zacht" style="margin:6px 0 0;font-size:14px">Een nieuw account maken kan alleen met een inschrijfcode. Die krijg je van je leerkracht. Thuis oefenen? Dan maakt je ouder een <a href="${VP.basis}">ouderaccount</a>.</p>` : ''}
    <div class="voet"><button class="knop zacht vol" id="wMaak" onclick="nieuwAccount()">Account maken</button></div></div></div>
   <p class="mid zacht" style="margin-top:22px">Ben je leerkracht? <a href="#" onclick="go('docentLogin');return false">Log hier in als docent</a>.</p>
   ${installLink()}</div>${VOET()}`;
};

// Kop en hero van de voorpagina als één vlak (zoals op op-niveau.nl): de hoogtes gaan naar CSS, zodat raster en kleurverloop doorlopen.
function vpNaad() {
  const k = document.querySelector('.topnav'), h = document.querySelector('.vpheld');
  if (!k || !h) { document.body.classList.remove('vpnaad'); return; }
  document.body.style.setProperty('--kopH', k.offsetHeight + 'px');
  document.body.style.setProperty('--heldH', h.offsetHeight + 'px');
  document.body.classList.add('vpnaad');
}
(function () {
  const app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(vpNaad).observe(app, { childList: true });
  window.addEventListener('resize', vpNaad);
  const k = document.querySelector('.topnav');
  if (window.ResizeObserver) { const ro = new ResizeObserver(vpNaad); if (k) ro.observe(k); if (app) ro.observe(app); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(vpNaad);
})();

// ===== Terugknop van de browser en de telefoon =====
// Elk scherm krijgt een eigen plek in de geschiedenis van de browser. Zo werkt de gewone terugknop (laptop, telefoon,
// swipe) overal, en hoeft niemand op "← Terug" te drukken. Het adres blijft gewoon (alleen de inlogpagina heeft #inloggen).
let _terugBezig = false;
const TIJDELIJK = ['quiz', 'code'];                                     // hier ga je met "terug" niet opnieuw naartoe
const VOOR_INLOG = ['welkom', 'inloggen', 'pilotWelkom', 'gezinKoppel']; // na inloggen niet meer terug naar het inlogscherm
const schermUrl = naam => location.pathname + location.search + (naam === 'inloggen' ? '#inloggen' : '');
function geschiedenis(naam, p) {
  if (_terugBezig) return;
  const st = history.state, eigen = st && st.opniveau, url = schermUrl(naam);
  let data; try { data = JSON.parse(JSON.stringify(p || {})) } catch (e) { data = {} }
  const nieuw = { opniveau: 1, s: naam, p: data };
  try {
    if (!eigen || st.s === naam) history.replaceState(nieuw, '', url);   // eerste scherm, of hetzelfde scherm opnieuw getekend
    else history.pushState(nieuw, '', url);
  } catch (e) {}
}
window.addEventListener('popstate', e => {
  const st = e.state, ingelogd = !!(S && S.naam);
  if (!(st && st.opniveau) && location.hash && location.hash !== '#inloggen') return;   // de app zet zelf een #adres (bijv. #docent vlak voor herladen)
  // midden in een toets of instaptoets: eerst vragen; bij "nee" blijft de leerling waar hij was
  if (scherm === 'quiz' && typeof oefenActief !== 'undefined' && oefenActief && typeof SES !== 'undefined' && SES && (SES.soort === 'toets' || SES.soort === 'instap')) {
    if (!confirm(SES.soort === 'toets' ? 'Wil je stoppen met de toets? Je antwoorden tellen dan niet.' : 'Wil je stoppen met de instaptoets? Je kunt hem later opnieuw starten.')) {
      try { history.pushState({ opniveau: 1, s: 'quiz', p: {} }, '', schermUrl('quiz')) } catch (x) {}
      return;
    }
  }
  if (scherm === 'quiz') { try { bewaar() } catch (x) {} }
  let doel = st && st.opniveau ? st.s : (location.hash === '#inloggen' ? 'inloggen' : (ingelogd ? 'home' : 'welkom'));
  if (TIJDELIJK.includes(doel)) { history.back(); return }                 // een afgelopen oefenronde sla je over
  if (ingelogd && VOOR_INLOG.includes(doel)) doel = 'home';
  if (!ingelogd && !VOOR_INLOG.concat(['contact', 'installeren', 'docentLogin', 'pilotInfo', 'docent', 'docentLeerling', 'docentAnalyse', 'docentEffect', 'docentStem', 'werkbladen', 'codekaarten', 'iepInvoer', 'dev']).includes(doel)) doel = 'welkom';
  if (doel === 'home' && ingelogd && typeof KLASSEN !== 'undefined' && !S.niv) doel = 'instapIntro';
  _terugBezig = true;
  try { go(doel, (st && st.opniveau && st.s === doel && st.p) || {}) } finally { _terugBezig = false }
  try { const nu = history.state; if (!nu || !nu.opniveau || nu.s !== scherm) history.replaceState({ opniveau: 1, s: scherm, p: param || {} }, '', schermUrl(scherm)) } catch (x) {}
});

// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// n = niveau (1 t/m 12), p = hoe ver op weg in dat niveau (gemiddelde van de domeinen), d = procent per domein.
const OPN_VAK = {
  id: 'taal', naam: 'Taal',
  voortgang() {
    if (typeof S === 'undefined' || !S || !S.niv) return null;
    const d = DOMEINEN.map(x => domB(S.niv, x.id));
    return { n: S.niv, p: d.reduce((a, b) => a + b, 0) / d.length, d, h: this.teHerhalen() };
  },
  // h = hoeveel er klaarstaat om te herhalen: herhalingen die op tijd terug moeten komen + fouten uit de foutenbank
  teHerhalen() { return onderhoudDue().length + fbDue().length; },
  slim() { if (S && S.niv) startOefen({ modus: 'slim' }); },
  // Slimme Start deel 1 (herhalen): eerst wat op tijd terug moet komen, dan de foutenbank; is er niets, dan gewoon slim oefenen
  herhaal() { if (!S || !S.niv) return; startOefen({ modus: onderhoudDue().length ? 'herhaal' : fbDue().length ? 'fouten' : 'slim' }); },
  // Gratis instaptoets in de app (zie opnapp.js): een anonieme toestand op dit apparaat ('Gast', demo: er gaat niets naar
  // de server), groep of klas kiezen, de instaptoets, daarna dicht. Uitslag: niveau en per domein het niveau van de plaatsing.
  test: {
    uitslagScherm: 'uitslag',
    heeftAccount() { return !!(S && !S.opnTest && (S.gezin || S.pilot || S.code || (S.id && S.naam))); },
    isTest() { return !!(S && S.opnTest); },
    start() { S = nieuweStaat(); Object.assign(S, { id: 'TEST-' + Math.random().toString(36).slice(2, 6).toUpperCase(), naam: 'Gast', demo: true, opnTest: true }); bewaar(false); go('klasKiezen'); },
    klaar() { return !!(S && S.opnTest && S.niv); },
    mag(scherm) { return ['klasKiezen', 'instapIntro', 'quiz', 'uitslag'].includes(scherm) || (scherm === 'home' && !S.niv && !!S.klas); },
    uitslag() { const pr = (S.plaatsing && S.plaatsing.profiel) || {}; return { n: S.niv, delen: DOMEINEN.map(d => [d.naam, pr[d.id] || S.niv]) }; }
  }
};

// Leerlingdossier: dezelfde getallen gaan bij het opslaan mee naar de server (alleen getallen, geen naam), zodat het
// startscherm, het ouderportaal en de leerkracht alle vakken samen kunnen laten zien. od = aantal oefendagen (5 min of meer).
function opnDossierVak() {
  try {
    const v = OPN_VAK.voortgang(); if (!v || !v.n) return null;
    const dag = (typeof S !== 'undefined' && S && S.dag) || {};
    return { n: v.n, p: Math.round(v.p || 0), d: (v.d || []).map(x => Math.round(x || 0)), h: v.h || 0, od: Object.values(dag).filter(s => s >= 300).length };
  } catch (e) { return null; }
}
