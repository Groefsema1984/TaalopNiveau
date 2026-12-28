// ===== Lees mee: vloeiend lezen in groep 3-5 (niveau 1-3) — grote ronde 22-12-2026, advies Taal 4.5 / Top 5 punt 5 =====
// Herhaald lezen helpt bij vloeiend lezen (Therrien 2004, meta-analyse). Werkwijze bij oefenen:
//   1. Luister en lees mee: de stem leest de tekst zin voor zin voor, de zin die je hoort licht op.
//   2. Lees zelf hardop. De app neemt NIETS op en bewaart niets (anoniem door ontwerp).
//   3. Daarna één vraag over de tekst. Alleen die vraag telt mee, want "het lukte" kan de app niet controleren.
// In een toets of instaptoets is het een gewone leesvraag: tekst en vraag, zonder de stappen.
// Teksten en vragen komen uit de bestaande leesteksten van niveau 1-3 (soort letterlijk): al nagekeken en gekeurd.
const LEESMEE_POOL={};
(function(){
  for(let niv=1;niv<=3;niv++){
    const pool=[];
    TEKSTEN.filter(t=>t.niv===niv&&t.tekst.length&&!(niv===1&&t.titel==='Jarig')).forEach(t=>t.vragen.filter(q=>q[0]==='letterlijk').forEach(q=>pool.push({t,q:parseMC(q.slice(1).join('|'))})));
    if(pool.length<6) throw new Error('Lees mee: te weinig teksten op niveau '+niv);
    LEESMEE_POOL[niv]=pool;
    L({id:`L${niv}.leesmee`,niv,dom:'L',sub:'vloeiend',naam:'Lees mee: eerst luisteren, dan zelf hardop lezen',ctx:true,
      uitleg:'Luister eerst naar de tekst. Lees in je hoofd mee. Lees de tekst daarna zelf hardop. Lees rustig, zin voor zin. De tweede keer gaat het al vlotter.',
      gen:r=>{ const p=r.pick(pool); return {tid:p.t.id,q:p.q} },
      tekst:v=>leesMeeTekst(TEKSTEN.find(x=>x.id===v.tid)),
      vraag:v=>v.q.vraag,
      opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||'Lees het stukje nog eens. Zoek de zin met het antwoord.',f[2]||'letterlijk'])),
      goedUitleg:v=>v.q.uitleg});
  }
})();
// de tekst in losse zinnen, zodat de zin die je hoort kan oplichten
function leesMeeZinnen(t){ return t.tekst.map(a=>String(a).replace(/([.!?])\s+(?=[A-Z"'“])/g,'$1\u0001').split('\u0001')) }
function leesMeeTekst(t){
  return `<h4>${esc(t.titel)}</h4>`+leesMeeZinnen(t).map(a=>`<p>${a.map(z=>`<span class="lmzin">${z}</span>`).join(' ')}</p>`).join('');
}
const LEESMEE={beurt:0,mislukt:false};
// Lukt de stem niet (geen internet, dagrem), dan meldt aoede.js "Voorlezen lukt nu even niet". Dan stopt ook het oplichten.
if(typeof melding==='function'){ const _meldingLm=melding; melding=function(t){ if(/Voorlezen lukt nu even niet/.test(String(t))) LEESMEE.mislukt=true; return _meldingLm.apply(this,arguments) } }
const leesMeeStappen=it=>!!(it&&/^L[1-3]\.leesmee$/.test(it.ld)&&it.vorm==='mc'&&typeof SES!=='undefined'&&SES&&SES.soort==='oefen');
if(typeof itemHtml==='function'){
  const _itemHtmlLm=itemHtml;
  itemHtml=function(it){
    const h=_itemHtmlLm(it);
    if(!leesMeeStappen(it)) return h;
    const i=h.indexOf('<div class="vraag">'); if(i<0) return h;
    const blok=`<div class="kaart lmstap" id="lmStap"><p><b>Lees mee:</b> eerst luisteren, dan zelf hardop lezen. Daarna komt de vraag.</p>
      <p><b>1 · Luister en lees mee.</b> De zin die je hoort, licht op.</p>
      <div class="lmknoppen"><button type="button" class="knop zacht" id="lmLuister" onclick="leesMeeLuister()">▶ Luister en lees mee</button></div>
      <p><b>2 · Lees nu zelf hardop.</b> Niemand neemt iets op. Ben je klaar? Tik dan op de knop.</p>
      <div class="lmknoppen"><button type="button" class="knop" id="lmKlaar" onclick="leesMeeKlaar()">Ik heb het hardop gelezen</button></div></div>`;
    return h.slice(0,i)+blok+'<div id="lmRest" hidden>'+h.slice(i)+'</div>';
  };
}
async function leesMeeLuister(){
  const t=TEKSTEN.find(x=>x.id===Q.it.v.tid); if(!t) return;
  const beurt=++LEESMEE.beurt, spans=$$('#qbody .lmzin'), zinnen=leesMeeZinnen(t).flat();
  const knop=$('#lmLuister'); if(knop){ knop.disabled=true; knop.textContent='Luisteren…' }
  LEESMEE.mislukt=false;
  for(let k=0;k<zinnen.length;k++){
    if(beurt!==LEESMEE.beurt||!document.body.contains(spans[k]||document.body)) break;
    spans.forEach((s,j)=>s.classList.toggle('aan',j===k));
    await aoedeLees([{taal:'nl',t:zonderHtml(zinnen[k])}],{tempo:leesTempo(),aoedeTempo:roosTempo(),stem:()=>_stem||besteStem()});
    if(LEESMEE.mislukt||beurt!==LEESMEE.beurt) break;
  }
  if(beurt!==LEESMEE.beurt) return;
  spans.forEach(s=>s.classList.remove('aan'));
  if(knop&&document.body.contains(knop)){ knop.disabled=false; knop.textContent='▶ Nog een keer luisteren' }
}
function leesMeeKlaar(){
  LEESMEE.beurt++; try{ stopVoorlezen() }catch(e){}
  $$('#qbody .lmzin').forEach(s=>s.classList.remove('aan'));
  const rest=$('#lmRest'); if(rest) rest.hidden=false;
  $$('.zekerknop,.gokknop').forEach(b=>b.style.display='');
  const k=$('#lmKlaar'); if(k){ const p=document.createElement('p'); p.className='lmgoed'; p.textContent='Goed gedaan! Beantwoord nu de vraag.'; k.replaceWith(p) }
  const v=$('#lmRest .vraag'); if(v){ v.setAttribute('tabindex','-1'); try{ v.focus() }catch(e){} }
}
// Zeker en Twijfel verschijnen pas na het hardop lezen. naRender staat in ui.js (verderop in de bundel; ontbreekt in de controletools).
const _naRenderLm=typeof naRender==='function'?naRender:null;
if(_naRenderLm) naRender=function(){ const r=_naRenderLm.apply(this,arguments); const rest=$('#lmRest'); if(rest&&rest.hidden) $$('.zekerknop,.gokknop').forEach(b=>b.style.display='none'); return r };
// Het vangnet in ui.js (rendertGoed) kijkt of de keuzes zichtbaar zijn. Bij Lees mee staan ze nog verborgen tot na het hardop lezen:
// dan is de opgave goed in beeld als de stappen en de tekst te zien zijn.
const _rendertGoedLm=typeof rendertGoed==='function'?rendertGoed:null;
if(_rendertGoedLm) rendertGoed=function(){ const rest=$('#lmRest'), stap=$('#lmStap');
  if(rest&&rest.hidden&&stap){ const z=e=>!!e&&e.getClientRects().length>0; return z(stap)&&z($('#lmKlaar'))&&$$('#qbody .lmzin').length>0&&$$('#lmRest .optie').length>=2 }
  return _rendertGoedLm.apply(this,arguments) };
