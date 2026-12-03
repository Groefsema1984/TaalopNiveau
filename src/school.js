// ===== Op school via het platform van Op Niveau (Supabase, EU): geen namen, geen e-mailadressen =====
// Leerling: logt in met de code van het kaartje (10 tekens). Op de server staat alleen een nummer in de groep.
// De voornaam die de leerling intypt, blijft op dit apparaat. Leerkracht: logt in met de docentcode van de groep.
// Hetzelfde kaartje werkt in Rekenen op Niveau en Taal op Niveau; de voortgang staat per app apart.
const schoolSrv = ()=>GEZIN.url.replace(/\/$/,'')+'/functions/v1/school?app='+GEZIN_APP;
// schoolpagina: ?school=KU opent meteen het inlogscherm met het kaartje (onthouden op dit apparaat); ?school=geen zet het terug
const SCHOOL = (()=>{ try{ const p=new URLSearchParams(location.search).get('school');
  if(p!==null){ const s=p.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4); if(!s||s==='GEEN'){ localStorage.removeItem('ton-school'); return '' } localStorage.setItem('ton-school',s); return s }
  return localStorage.getItem('ton-school')||'' }catch(e){ return '' } })();
const schoolNaam = ()=>(S&&S.school&&S.school.naam)||'je school';

// ---------- leerling ----------
async function schoolStart(){
  const code=$('#pCode').value.trim(), naam=$('#pNaam').value.trim().replace(/[<>"&'`\\]/g,'').replace(/\s+/g,' ').slice(0,30);
  const demo=/^demo$/i.test(code.replace(/\s+/g,''));
  if(!demo&&code.replace(/[^A-Za-z0-9]/g,'').length!==10){ melding('Deze code klopt niet. Kijk goed naar je kaartje.'); return }
  if(naam.length<2){ melding('Vul je voornaam in.'); return }
  if(!$('#pToe').checked){ melding('Zet eerst het vinkje. Je ouder of verzorger moet weten dat je meedoet.'); return }
  if(demo){ demoStart(); S.naam=naam; bewaar(false); return }
  if(S&&S.id&&!S.school&&!S.demo&&!confirm('Op dit apparaat staat al een account. Dat wordt vervangen door je schoolaccount. Doorgaan?')) return;
  const btn=$('#pStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const srv=schoolSrv(), j=await api('aanmelden',{code},srv);
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,klas:j.klas,naam,srv,toestemming:Date.now(),klasinst:j.klasinst,
      school:{naam:String(j.school||''),klas:String(j.klasnaam||''),nr:String(j.naam||'')}});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){} bewaar(false);
    melding((j.staat?'Welkom terug, ':'Welkom, ')+esc(naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Start'; melding(esc(e.message)) }
}
function schoolNieuweNaam(){
  const n=($('#sNaam')?$('#sNaam').value:'').trim().replace(/[<>"&'`\\]/g,'').replace(/\s+/g,' ').slice(0,30);
  if(n.length<2){ melding('Vul je voornaam in.'); return }
  S.naam=n; bewaar(false); melding('Opgeslagen op dit apparaat.'); go('account');
}
function schoolAccountHtml(){
  if(!S||!S.school) return '';
  return `<p><b>${esc(S.naam)}</b> · ${esc(S.school.naam)} · ${esc(S.school.klas)} · ${esc(S.school.nr)}</p>
   <label class="label" for="sNaam">Je voornaam (blijft alleen op dit apparaat)</label><input type="text" id="sNaam" maxlength="30" value="${esc(S.naam||'')}">
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="schoolNieuweNaam()">Opslaan</button></div>
   <p class="klein zacht">Op een andere computer log je in met de code van je kaartje. Kaartje kwijt? Vraag je juf of meester om een nieuwe code. <a href="#" onclick="go('pilotInfo');return false">Over je gegevens</a></p>`;
}

SCHERMEN.pilotWelkom=function(){
  return `<section class="foto held pilotheld"><div class="in"><div>
    <span class="eyebrow">Taal op Niveau · op school</span>
    <h1>Welkom bij Taal op Niveau</h1>
    <p>Je oefent met lezen, woordenschat, spelling en grammatica, precies op jouw niveau. Je begint met een korte instaptoets. Bij elke fout krijg je uitleg.</p></div></div></section>
   <div class="wrap" style="max-width:680px"><div class="kaart pilotkaart">
    <span class="eyebrow" style="color:var(--knop)">Inloggen</span><h3 style="margin:6px 0 0">Log in met je kaartje</h3>
    <label class="label" for="pCode">Inlogcode (staat op je kaartje)</label><input type="text" id="pCode" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXXX-XXXXX" maxlength="13" style="font-size:22px;letter-spacing:.06em">
    <label class="label" for="pNaam">Je voornaam <span class="zacht">(blijft alleen op deze computer)</span></label><input type="text" id="pNaam" autocomplete="off" maxlength="30">
    <div class="pilotuitleg"><b>Zo werkt het</b><ul>
     <li>Je oefent met taal op jouw niveau.</li>
     <li>Je juf of meester ziet hoe het gaat, aan je nummer. Je naam staat er niet bij.</li>
     <li>Je naam gaat niet over internet. Alleen je code en wat je oefent.</li>
     <li>Wil je stoppen? Dat mag altijd. Zeg het tegen je juf of meester.</li></ul>
     <a href="#" onclick="go('pilotInfo');return false">Meer lezen (voor ouders)</a></div>
    <label class="toevink"><input type="checkbox" id="pToe"> Mijn ouder of verzorger weet dat ik op school met Taal op Niveau oefen.</label>
    <div class="voet"><button class="knop vol groot" id="pStart" onclick="schoolStart()">Start</button></div></div>
    <p class="zacht mid klein" style="margin-top:18px">Kaartje kwijt? Vraag je juf of meester om een nieuwe code.${SCHOOL?' · <a href="#" onclick="go(\'docentLogin\');return false">Ik ben leerkracht</a>':' · <a href="#" onclick="go(\'inloggen\');return false">Terug</a>'}</p>${installLink()}</div>${VOET()}`;
};
SCHERMEN.pilotInfo=function(){
  return `<div class="wrap smal"><h1>Over je gegevens</h1><div class="kaart pilotinfo">
   <p>De school van uw kind gebruikt Taal op Niveau, een taalprogramma dat zich aanpast aan het niveau van uw kind. De school blijft verantwoordelijk voor de gegevens. De maker van het programma (Op Niveau) verwerkt ze in opdracht van de school, volgens een verwerkersovereenkomst.</p>
   <h3>Wat wordt er opgeslagen?</h3><ul>
    <li>De code van het kaartje, de groep en het nummer op de klassenlijst.</li>
    <li>Wat uw kind oefent: antwoorden, fouten, toetsuitslagen, niveau en oefentijd.</li>
    <li><b>Niet</b>: de naam, het e-mailadres of een foto van uw kind. De voornaam die uw kind invult, blijft alleen op het eigen apparaat. Welke naam bij welk nummer hoort, staat alleen op de papieren lijst van de leerkracht.</li></ul>
   <h3>Waar en wie kan erbij?</h3><ul>
    <li>De gegevens staan versleuteld op het platform van Op Niveau, op servers in de Europese Unie (Ierland). Inlogcodes staan er alleen als onleesbare code (hash) op.</li>
    <li>De leerkracht ziet met de docentcode van de groep alleen de eigen groep. Ook de leerkracht staat niet met naam of e-mailadres op de server.</li>
    <li>Er is geen reclame, er worden geen gegevens verkocht of gedeeld, en er wordt niet gevolgd met cookies.</li>
    <li>De voorleesknop gebruikt de stem van het apparaat zelf. Er gaat niets naar een andere dienst.</li></ul>
   <h3>Uw rechten</h3><p>Meedoen is vrijwillig en stoppen kan altijd. U kunt vragen welke gegevens er zijn of ze laten wissen. Dat regelt de leerkracht direct vanuit het programma. Vragen over privacy kunt u stellen aan de school.</p>
   <div class="voet" style="justify-content:flex-start"><button class="terug" onclick="go(S&&S.naam?'account':'pilotWelkom')">← Terug</button></div></div></div>${VOET()}`;
};

// ---------- leerkracht: docentcode van de groep (16 tekens), sessie alleen in dit tabblad ----------
const DOC_SESSIE='ton-docent-sessie';
function zetDocentSessie(x){ try{ x?sessionStorage.setItem(DOC_SESSIE,JSON.stringify(x)):sessionStorage.removeItem(DOC_SESSIE) }catch(e){} }
(()=>{ try{ const x=JSON.parse(sessionStorage.getItem(DOC_SESSIE)||'null'); if(x&&x.t&&x.tot>Date.now()){ DOC.token=x.t; DOC.code='school' } }catch(e){} })();
const isDocentcode=c=>/^[A-Za-z0-9]{4}[- ]?[A-Za-z0-9]{4}[- ]?[A-Za-z0-9]{4}[- ]?[A-Za-z0-9]{4}$/.test(c);
async function docentSchoolIn(code){
  try{ const j=await api('docent_code',{code},schoolSrv()); DOC.token=j.token; DOC.code='school'; DOC.klas='';
    zetDocentSessie({t:j.token,tot:Date.now()+(j.uur||12)*36e5-6e4}); await docentSchoolStart() }
  catch(e){ melding(esc(e.message)) }
}
async function docentSchoolStart(){ try{ DOC.data=await api('overzicht',{docentcode:'school'}); go('docent') }catch(e){ melding(esc(e.message),7000); go('docentLogin') } }
function docentSchoolUit(){ zetDocentSessie(null); DOC.token=''; DOC.data=null; DOC.code=''; DOC.nieuw=null }
function docentUitloggen(){ docentSchoolUit(); go('docentLogin') }
// school op het platform: dezelfde knoppen, andere namen voor de acties
const SCHOOL_ACTIE={codes:'klas_leerlingen',vervangcode:'leerling_nieuwe_code',extracode:'leerling_erbij',wis:'leerling_verwijderen'};
function schoolAntwoord(actie,j){
  if(actie==='extracode'){ const l=(j.leerlingen||[])[0]||{}; return Object.assign(j,{code:l.code,nr:l.nummer,id:l.id}) }
  return j;
}
// kleine samenvatting van één leerling voor het klassenoverzicht: alleen getallen, geen naam
function samenvattingRij(){
  return {'Huidig niveau':S.niv,'Hoogst ontgrendeld':S.max,'Oefentijd totaal (min)':Math.round((S.tijd||0)/60),'Oefentijd deze week (min)':Math.round(((S.week||{})[weekId()]||0)/60),'Opgaven gemaakt':S.aantal||0,
    'Lezen %':domB(S.niv,'L'),'Woordenschat %':domB(S.niv,'W'),'Spelling %':domB(S.niv,'S'),'Grammatica en schrijven %':domB(S.niv,'Z'),'Open fouten':fbOpen().length,'Zeker én fout (open)':fbOpen().filter(([k,f])=>f.zf).length,'Toetsen geslaagd':Object.keys(S.diplomas||{}).length};
}
// codekaartjes van de groep: nieuwe code, extra kaartje, gegevens wissen
async function docKaartjesSchool(){ try{ DOC.kaartjes=await api('codes',{docentcode:DOC.code}); go('kaartjesSchool') }catch(e){ melding(esc(e.message)) } }
async function docSchoolCode(id){ if(!confirm('Een nieuwe code maken voor dit nummer? De oude code werkt dan niet meer. De voortgang blijft bewaard.')) return;
  try{ const j=await api('vervangcode',{docentcode:DOC.code,id}); const l=DOC.kaartjes.leerlingen.find(x=>x.id===id)||{}; DOC.nieuw=[{nr:j.nummer||l.nummer,code:j.code}]; docKaartjesSchool() }catch(e){ melding(esc(e.message)) } }
async function docSchoolExtra(){ if(!confirm('Een extra kaartje maken voor een nieuwe leerling?')) return;
  try{ const j=await api('extracode',{docentcode:DOC.code}); DOC.nieuw=[{nr:j.nr,code:j.code}]; docKaartjesSchool() }catch(e){ melding(esc(e.message)) } }
async function docSchoolWis(id,nr){ if(!confirm('Alle gegevens van nummer '+nr+' definitief wissen? Dit kan niet ongedaan worden gemaakt. De code werkt daarna niet meer.')) return;
  try{ await api('wis',{docentcode:DOC.code,id}); melding('De gegevens zijn gewist.'); DOC.data=await api('overzicht',{docentcode:DOC.code}); docKaartjesSchool() }catch(e){ melding(esc(e.message)) } }
SCHERMEN.kaartjesSchool=function(){
  const k=DOC.kaartjes||{leerlingen:[]}, kl=k.klas||{}, sch=(DOC.data&&DOC.data.school)||{}, nieuw=DOC.nieuw||[];
  const link=location.origin+location.pathname.replace(/index\.html$/,'')+(SCHOOL?'?school='+SCHOOL:'#inloggen');
  return `<div class="wrap geenprint"><div class="top"><button class="terug" onclick="DOC.nieuw=null;go('docent')">← Klassenoverzicht</button><h1>Kaartjes ${esc(kl.naam||'')}</h1></div>
   <div class="kaart" style="margin:14px 0"><p style="margin-top:0">De codes staan versleuteld op de server: niemand kan ze teruglezen, ook Op Niveau niet. Kaartje kwijt? Maak een nieuwe code voor dat nummer. Welk nummer bij welke leerling hoort, staat alleen op jouw papieren lijst. Hetzelfde kaartje werkt ook in Rekenen op Niveau.</p>
   <div class="voet" style="justify-content:flex-start;margin-top:0">${nieuw.length?'<button class="knop" onclick="window.print()">Nieuw kaartje afdrukken</button>':''}<button class="knop zacht" onclick="docSchoolExtra()">Extra kaartje (nieuwe leerling)</button></div></div>
   <div class="kaart tabelwrap"><table><thead><tr><th>Nummer</th><th>Laatst gezien</th><th>Apparaten</th><th></th></tr></thead><tbody>
   ${k.leerlingen.map(l=>`<tr><td><b>${+l.nummer}</b></td><td>${l.gezien?datumKort(+new Date(l.gezien)):'nog niet'}</td><td>${+l.apparaten||0}</td><td><button class="knop zacht klein" onclick="docSchoolCode('${esc(l.id)}')">Nieuwe code</button> <button class="knop zacht klein" onclick="docSchoolWis('${esc(l.id)}',${+l.nummer})">Wissen</button></td></tr>`).join('')||'<tr><td colspan="4" class="zacht">Nog geen kaartjes.</td></tr>'}
   </tbody></table></div></div>
   <div class="kaartjes">${nieuw.map(x=>`<div class="codekaartje"><div class="ck-kop"><b>Taal op <span>Niveau</span></b><small>${esc(sch.naam||'')}</small></div>
    <div class="ck-nr">${esc(kl.naam||'')} · nummer ${+x.nr}</div><div class="ck-code">${esc(x.code)}</div>
    <div class="ck-naam">Naam: </div>
    <div class="ck-uitleg">Ga naar <b>${esc(link.replace(/^https?:\/\//,''))}</b> en vul deze code in. Tip: zet de app op je beginscherm. Bewaar dit kaartje goed en laat niemand anders je code gebruiken.</div></div>`).join('')}</div>`;
};
