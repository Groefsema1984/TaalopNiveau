// eerste letter hoofdletter (betekenis als losse zin achter een dubbele punt: kortere zinnen, leesnorm)
const HB = t => String(t||'').charAt(0).toUpperCase()+String(t||'').slice(1);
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
  const pool=regels.filter(x=>!/^uitleg:/.test(x)).map(parseMC); pool.forEach(q=>{ if(q.uitleg) q.eigen=true }); if(alg) pool.forEach(q=>{ if(!q.uitleg) q.uitleg=alg });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    vraag:v=>v.vraag,
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>[f[0],false,f[1]||'',f[2]||def.tag||''])),   // de uitleg bij een foute keuze staat in de rij zelf (§); de uitleg van de vraag komt daarna als goedUitleg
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
      const kies=RNG(v.woorden.length*7+v.goed[0]).shuffle(rest).map((w,i)=>[w,i]).sort((x,y)=>(g.length-x[0].length>=4)-(g.length-y[0].length>=4)||x[1]-y[1]).map(x=>x[0]).slice(0,3); return [[g,true]].concat(kies.map(w=>[w,false,v.uitleg,v.tag||def.tag||''])) },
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
      let fout=[...new Set(rest)].slice(0,3).map(x=>[x,false,def.uitleg,'zinsdeel']);
      // lengte-cue: is het goede antwoord duidelijk het langst, voeg dan een keuze toe met één zinsdeel te veel
      const langst=Math.max(0,...fout.map(x=>x[0].length));
      if(g.length>=1.25*langst){ const idx=v.t.map((x,i)=>doel.includes(x.rol)?i:-1).filter(i=>i>=0);
        if(idx.length){ const laatst=idx[idx.length-1], na=laatst+1; let voor=laatst-1; while(voor>=0&&doel.includes(v.t[voor].rol)) voor--;
          const kant=na<v.t.length&&!doel.includes(v.t[na].rol)?na:voor; if(kant>=0){ const gr=v.t[kant].g;
            const ext=v.t.map((x,i)=>i).filter(i=>idx.includes(i)||v.t[i].g===gr).map(i=>v.t[i].w.replace(/[.,!?:;"]+$/,'')).join(' ');
            if(ext.toLowerCase()!==g.toLowerCase()){ if(fout.length>=3) fout.pop(); fout.push([ext,false,'Je neemt te veel woorden mee. '+def.uitleg,'zinsdeel']) } } } }
      return [[g,true]].concat(fout) },
    goedUitleg:()=>def.uitleg,
    // andere uitleg: de zoekvraag toegepast op deze zin (speelronde 28-12: daar stond twee keer dezelfde regel)
    anders:v=>{ const g=v.t.filter(x=>doel.includes(x.rol)).map(x=>x.w.replace(/[.,!?:;"]+$/,'')).join(' ');
      return g&&ZD_VRAAG[rol]?`Zo vind je het in deze zin. Vraag: ${ZD_VRAAG[rol]} Het antwoord is: <b>${esc(g)}</b>.`:null }
  },def));
}
const ZD_VRAAG={pv:'welk werkwoord komt vooraan als je er een vraag van maakt?',o:'wie of wat doet het?',wg:'welke woorden zijn werkwoorden?',
  lv:'wie of wat + gezegde + onderwerp?',mv:'aan wie of voor wie?',bb:'wanneer, waar, hoe of waarom?',ng:'wat zegt het koppelwerkwoord over het onderwerp?',vv:'welk deel begint met het vaste voorzetsel?'};
// ---------- saboteur: een korte tekst met één fout ----------
function parseSab(regel){
  const [intro,zinnen,uitleg,tag,ook]=regel.split('|').map(x=>(x||'').trim());   // ook: andere goede verbeteringen, gescheiden door §
  const z=zinnen.split('#').map(x=>x.trim()); let fout=-1, juist='', fw='';
  const toon=z.map((s,i)=>s.replace(/\{([^}→]*)→([^}]*)\}/,(m,a,b)=>{ fout=i; fw=a; juist=b; return a }));
  const goed=z.map(s=>s.replace(/\{([^}→]*)→([^}]*)\}/,(m,a,b)=>`<b>${b}</b>`));
  return {intro,zinnen:toon,goed,fout,juist,fw,uitleg,tag,ook:ook?ook.split('§').map(x=>x.trim()).filter(Boolean):[]};
}
// ook goed: de hele verbeterde zin, of alleen de woorden die veranderen (gemeenschappelijk begin en eind weggelaten)
function sabAlt(v){
  const zin=v.goed[v.fout].replace(/<[^>]+>/g,'').replace(/[.!?]+$/,''), alt=[zin];
  const a=v.fw.split(/\s+/), b=v.juist.split(/\s+/); let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++;
  let j=0; while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j]) j++;
  const kern=b.slice(i,b.length-j).join(' ').replace(/[,.;:]+$/,''); const inFout=kern&&v.fw.replace(/[,.;:]/g,'').split(/\s+/).join(' ').includes(kern);   // alleen weghalen: het stuk dat blijft is geen verbetering
  if(kern&&kern!==v.juist&&!inFout) alt.push(kern);
  (v.ook||[]).forEach(x=>{ const k=x.replace(/[.!?]+$/,''); if(alt.indexOf(k)<0) alt.push(k) });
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
// het lijstje boven de vraag gehusseld, en nooit met het goede (eerste) deel bovenaan: dat verklapt het antwoord (checkronde 17-12)
function vgHussel(delen){ const r=RNG([...delen.join('')].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)); let h=r.shuffle(delen); if(h.every((d,i)=>d===delen[i])) h.push(h.shift()); return h }   // echt husselen; alleen de goede volgorde zelf niet tonen
// uitleg bij een deel dat niet eerst komt: per soort tekst (keuring 23-12)
const VG_RANG=['eerste','tweede','derde','vierde','vijfde','zesde','zevende','achtste'];
const vgLater=(v,i)=>{ const q=String(v.vraag||''); const basis=/\bstappen\b/i.test(q)?'Wat moet je als eerste doen?':/brief|e-mail/i.test(q)?'Een brief begint met de aanhef.':/alinea/i.test(q)?'Een alinea begint met de kernzin. Die noemt het onderwerp.':/verhaal/i.test(q)?'Een verhaal begint met wie, waar en wanneer.':'Wat moet er eerst gebeuren of staan?';
  return `${basis} Dit deel komt pas als ${VG_RANG[i]||'later'}.` };   // per keuze anders: de plek van dit deel (keuring 23-12)
function VG(def,regels){
  const pool=regels.map(x=>{ const [vraag,delen,ook]=x.split('|').map(y=>(y||'').trim()); return {vraag,delen:delen.split('#').map(y=>y.trim()),ook:ook?ook.replace(/^ook=/,'').split(';').map(o=>o.split(',').map(Number)):[]} });
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    // losse woorden: kies uit hele zinnen (duidelijk voor groep 3-4); grotere delen: welk deel komt eerst?
    vraag:v=>vgWoorden(v)?`Welke zin is goed?<br><i>${RNG(v.delen.join('').length).shuffle(v.delen).map(esc).join(' &nbsp;·&nbsp; ')}</i>`:`${vgHussel(v.delen).map(d=>`• ${esc(d)}`).join('<br>')}<br><b>${vgEerst(v.vraag)}</b>`,
    opties:v=>vgWoorden(v)?vgZinnen(v):[[esc(v.delen[0]),true]].concat(v.delen.map((d,i)=>i).filter(i=>i>0&&!v.ook.some(o=>o[0]===i)).slice(0,3).map(i=>[esc(v.delen[i]),false,vgLater(v,i),'verband'])),   // een deel dat in een andere goede volgorde vooraan mag staan, is geen afleider
    volg:v=>({vraag:vgWoorden(v)?'Maak een zin van deze woorden. Tik de woorden aan in de goede volgorde.':v.vraag,delen:v.delen.map(esc),ook:v.ook}),
  },def,{pool}));
}
// ---------- drie antwoorden vergelijken (schrijven) ----------
function V3(def,regels){
  const pool=regels.map(x=>{ const [vraag,goed,bijnaR,foutR,kijk,tekst]=x.split('|').map(y=>(y||'').trim()); const [bijna,bfb]=splitOpt(bijnaR), [fout,ffb]=splitOpt(foutR); return {vraag,goed,bijna,fout,bfb,ffb,kijk:kijk.split(';').map(k=>k.trim()),tekst} });   // achter § mag eigen feedback staan
  return L(Object.assign({
    gen:r=>Object.assign({},r.pick(pool)),
    tekst:v=>v.tekst?`<p>${v.tekst}</p>`:'',
    vraag:v=>/\?\s*$/.test(v.vraag)?v.vraag:`${v.vraag} Welk antwoord is het best?`,   // geen dubbele vraag (checkronde 17-12)
    opties:v=>[[esc(v.goed),true],[esc(v.bijna),false,'Dit antwoord is bijna goed. '+(v.bfb||v.kijk[0]),'stijl'],[esc(v.fout),false,'Dit antwoord voldoet niet. '+(v.ffb||v.kijk.join(' ')),'stijl']],
    v3:v=>({vraag:v.vraag,goed:esc(v.goed),bijna:esc(v.bijna),fout:esc(v.fout),kijkwijzer:v.kijk}),
    goedUitleg:v=>v.kijk.join(' ')
  },def,{pool}));
}
// ---------- woordenschat: één lijst per niveau, drie leerdoelen ----------
// regel: 'woord|betekenis|voorbeeldzin met ~ op de plek van het woord|synoniem|tegenstelling'
// optioneel zesde veld: woorden (met komma's) die hier ook goed zouden zijn en dus nooit afleider mogen zijn (snel: hard)
function parseWoord(x){ const [w,bet,zin,syn,teg,niet]=x.split('|').map(y=>(y||'').trim()); return {w,bet,zin,syn,teg,niet:niet?niet.split(',').map(y=>y.trim()):[]} }
// woordsoort van elk woord uit de lijsten (keuring 28-12): de keuzes bij "wat betekent het woord in deze zin?" komen uit
// dezelfde woordsoort, zodat je ze niet al aan de vorm van de betekenis kunt wegstrepen
const WS_SOORT=(()=>{ const m={}, z={
  zn:'stoep kraan nest schelp jas buurman wolk pad rij stal beloning herinnering uitvinding voordeel omgeving afspraak grens vaart oorzaak gevolg bewijs mening gebied uitleg overzicht gewoonte bewoner aanleiding doel toekomst gebeurtenis onderzoek bron verschil overeenkomst vermoeden inwoner samenwerking verandering conclusie argument bewering oorsprong voorwaarde tekort invloed ervaring tijdperk kritiek hypothese aspect consequentie prioriteit motief context discussie suggestie prestatie doelgroep mentaliteit maatregel beperking inspraak concurrentie klacht verplichting nadeel gemeenschap argumentatie nuance tendens premisse paradox fenomeen stelling motivatie connotatie interpretatie dilemma consensus subsidie criterium polarisatie implicatie autonomie retoriek compromis prognose legitimiteit causaliteit correlatie generalisatie ethiek vooringenomenheid discrepantie nuancering paradigma sanctie ideologie cohesie dichotomie deductie inductie eufemisme ironie hegemonie falsificatie ambiguïteit relativisme anachronisme hiërarchie kwintessens',
  ww:'fluisteren springen lachen schuilen klimmen bouwen verstoppen overleggen waarschuwen verzamelen ontsnappen beweren ontdekken vergelijken stijgen afnemen beschermen beïnvloeden overtuigen verspreiden analyseren vermijden reageren evalueren aanvaarden tegenvallen stimuleren onderbouwen relativeren anticiperen stagneren legitimeren verifiëren impliceren',
  bn:'blij boos bang snel zacht nat vol moe dun vies hoog koud verdrietig eerlijk nieuwsgierig verlegen stil smal zwaar vriendelijk dapper oud verbaasd onrustig opvallend tevreden behulpzaam kwetsbaar eenzaam gierig zorgvuldig voorzichtig belangrijk eigenwijs schaars gevaarlijk betrouwbaar voldoende nauwkeurig tijdelijk zelfstandig opmerkelijk objectief subjectief ingewikkeld verantwoordelijk tegenstrijdig waarschijnlijk bezorgd noodzakelijk gevarieerd relevant essentieel globaal overbodig ambitieus aanzienlijk beperkt informatief legaal duurzaam aantrekkelijk specifiek toegankelijk controversieel impliciet expliciet ambigu efficiënt marginaal legitiem consistent cruciaal kwalitatief kwantitatief pragmatisch fundamenteel selectief coherent evident tolerant empirisch ambivalent substantieel inherent opportunistisch repressief suggestief dogmatisch pejoratief cynisch eloquent paradoxaal',
  bw:'frequent'};   // bijwoord in de zin ("Hij komt ~ te laat"): eigen soort, geen afleider bij bijvoeglijke naamwoorden (keuring 28-12)
  for(const k in z) z[k].split(' ').forEach(w=>m[w]=k); return m })();
const WS_BW_ANDERS=[{w:'expres',bet:'met opzet'},{w:'meteen',bet:'zonder te wachten'},{w:'samen',bet:'met z’n allen tegelijk'}];   // bijwoorden als foute keuze bij een bijwoord (frequent)
const WS_ALLE=[];   // alle woorden van alle niveaus, met hun niveau (aanvulling als een niveau te weinig woorden van een soort heeft)
function woordenschat(niv,regels){
  const lijst=regels.map(parseWoord);
  lijst.forEach(e=>WS_ALLE.push(Object.assign({niv},e)));
  const anderen=(r,e,veld,n=3)=>[...new Set(r.shuffle(lijst.filter(x=>x!==e&&x[veld]&&x[veld]!==e[veld]&&x.w!==e[veld]&&x[veld]!==e.syn&&x[veld]!==e.teg&&!e.niet.includes(x[veld]))).map(x=>x[veld]))].slice(0,n);
  const gat=e=>e.zin.replace('~',`<span class="gat">${esc(e.w[0])}…</span>`);
  L({id:`W${niv}.betekenis`,niv,dom:'W',sub:'betekenis',naam:'Wat betekent het woord?',flits:true,
    uitleg:'Lees het woord. Bedenk er een zin bij. Kies de betekenis die in die zin past. Twijfel je? Streep eerst weg wat zeker niet kan.',
    gen:r=>{ const e=r.pick(lijst); return {e,f:anderen(r,e,'bet')} },
    vraag:v=>`Wat betekent <b>${esc(v.e.w)}</b>?`,
    opties:v=>[[esc(v.e.bet),true]].concat(v.f.map(b=>[esc(b),false,`Dat is de betekenis van een ander woord. "${v.e.w}" betekent: ${HB(v.e.bet)}.`,'woord'])),
    koppel:(v,r)=>({vraag:'Koppel elk woord aan de betekenis.',paren:r.shuffle(lijst).slice(0,4).map(x=>[esc(x.w),esc(x.bet)])}),
    goedUitleg:v=>`Bijvoorbeeld: ${esc(v.e.zin.replace('~',v.e.w))}`});
  L({id:`W${niv}.context`,niv,dom:'W',sub:'context',naam:'Het goede woord in de zin',
    uitleg:'Lees de hele zin. Waar gaat de zin over? Zet het woord in de zin. Klopt de zin dan? Bij typen krijg je de eerste letter.',
    gen:r=>{ const e=r.pick(lijst.filter(x=>x.zin.includes('~'))); return {e,f:anderen(r,e,'w',99).filter(w=>w[0].toLowerCase()!==e.w[0].toLowerCase()).slice(0,3)} },   // geen afleider met dezelfde beginletter: die kan ook passen (vol/vies)
    vraag:v=>`Welk woord past op de open plek?<br>${gat(v.e)}${/\s/.test(v.e.w)?'':`<br><i>Het woord heeft ${v.e.w.length} letters.</i>`}`,   // beginletter alleen stuurt niet genoeg (kwaliteitscontrole 1-1-2027)
    opties:v=>[[esc(v.e.w),true]].concat(v.f.map(w=>[esc(w),false,`"${w}" past hier niet. Kijk naar de betekenis van de hele zin.`,'woord'])),
    // meerkeuze (ook in de toetsen): de beginletter zou het antwoord verklappen (keuring 28-12). Dan de vraag wat het woord in
    // deze zin betekent, met betekenissen van woorden van dezelfde woordsoort, en bij elke foute keuze de goede betekenis.
    betInZin:v=>{ const e=v.e, soort=WS_SOORT[e.w], r=RNG([...e.w].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,niv));
      const mag=x=>x.w!==e.w&&x.bet!==e.bet&&x.w!==e.syn&&x.w!==e.teg&&x.syn!==e.w&&!e.niet.includes(x.w)&&WS_SOORT[x.w]===soort;
      const kand=r.shuffle(WS_ALLE.filter(mag)).sort((a,b)=>Math.abs(a.niv-niv)-Math.abs(b.niv-niv));
      const f=[]; for(const x of kand){ if(f.length>=3) break; if(!f.some(y=>y.bet===x.bet)) f.push(x) }
      if(soort==='bw') for(const x of WS_BW_ANDERS){ if(f.length>=3) break; if(x.w!==e.teg&&!f.some(y=>y.bet===x.bet)) f.push(x) }   // te weinig bijwoorden in de lijst
      // de goede betekenis staat er na een fout al ("Het goede antwoord is …"); als zin erbij alleen als die binnen de leesnorm blijft
      const uitlegZin=`${e.w} betekent: ${e.bet}.`, maxW=niv<=2?8:niv<=4?12:niv<=6?15:20;
      return {vraag:`Wat betekent <b>${esc(e.w)}</b> in deze zin?<br><i>${esc(e.zin.replace('~',e.w))}</i>`,
        opties:[[esc(e.bet),true]].concat(f.map(x=>[esc(x.bet),false,`Dat betekent ${esc(x.w)}.`+(uitlegZin.split(' ').length<=maxW?` ${esc(uitlegZin)}`:''),'woord']))} },
    antw:v=>v.e.w, alt:v=>{ const w=[v.e.w].concat([v.e.syn].concat(v.e.niet).filter(x=>x&&x[0]===v.e.w[0]&&!/\s/.test(x)));   // ander goed woord met dezelfde beginletter (tijdperk/tijdvak) telt ook goed
      // ronde 27-12: de beginletter staat er al, dus alleen de rest typen telt ook goed; woordenschat is geen spelling, dus zonder trema/accent ook goed
      const zonderTeken=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      return w.slice(1).concat(w.map(x=>x.slice(1)).filter(x=>x.length>=2)).concat(w.map(zonderTeken).filter(x=>!w.includes(x))) },
    fouten:v=>v.f.map(w=>[w,`"${w}" past hier niet. Het goede woord betekent: ${HB(v.e.bet)}.`,'woord']),
    goedUitleg:v=>`<b>${esc(v.e.w)}</b> betekent:<br>${esc(v.e.bet)}.`});
  const rel=lijst.filter(x=>x.syn||x.teg);
  if(rel.length>=4) L({id:`W${niv}.relaties`,niv,dom:'W',sub:'relaties',naam:'Hetzelfde of juist het tegenovergestelde',flits:true,
    uitleg:'Een synoniem betekent (bijna) hetzelfde. Een tegenstelling betekent het omgekeerde. Zet het woord in een zin. Klopt de zin nog? Dan is het een synoniem. Zegt hij het omgekeerde? Dan is het een tegenstelling.',
    gen:r=>{ const e=r.pick(rel); const soort=e.syn&&(!e.teg||r.ja())?'syn':'teg'; return {e,soort,f:anderen(r,e,soort).concat(anderen(r,e,soort==='syn'?'teg':'syn')).filter((x,i,a)=>x!==e[soort]&&a.indexOf(x)===i).slice(0,3)} },
    vraag:v=>v.soort==='syn'?`Welk woord betekent ongeveer hetzelfde als <b>${esc(v.e.w)}</b>?`:`Wat is het tegenovergestelde van <b>${esc(v.e.w)}</b>?`,
    opties:v=>[[esc(v.e[v.soort]),true]].concat(v.f.map(w=>[esc(w),false,v.soort==='syn'?`"${w}" betekent iets anders. "${v.e.w}" betekent: ${HB(v.e.bet)}.`:`"${w}" is niet het omgekeerde van "${v.e.w}". "${v.e.w}" betekent: ${HB(v.e.bet)}.`,'woord'])),
    goedUitleg:v=>`<b>${esc(v.e.w)}</b> betekent:<br>${esc(v.e.bet)}.`});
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
    vraag:v=>`Luister en schrijf ${/\s/.test(v.w)?'de woorden':'het woord'} op.<br><i>${esc(v.zin).replace('~','<span class="gat"></span>')}</i>`,
    dictee:v=>`${v.w}. ${v.zin.replace('~',v.w)}`,
    antw:v=>v.w,
    fouten:v=>v.f.map(x=>{ const [t,fb]=splitOpt(x); return [t,fb||cat.fb(v,t),cat.tag] }),
    opties:v=>[[esc(v.w),true]].concat(v.f.slice(0,3).map(x=>{ const [t,fb]=splitOpt(x); return [esc(t),false,fb||cat.fb(v,t),cat.tag] })),
    stappen:cat.stappen?v=>cat.stappen(v):undefined, leegEerst:!!cat.leegEerst,
    waarom:cat.waarom,
    goedUitleg:v=>cat.goed?cat.goed(v):''
  },def,{lijst}));
}
// in de flits en bij meerkeuze is de vraag: welk woord past in de zin en is goed geschreven? (dictee alleen bij open)
// Afleiders zijn bij voorkeur geen bestaande woorden; is een afleider wel een woord (bomen/bommen), dan mag het niet in de zin passen.
// woordenschat-meerkeuze: betekenis in de zin in plaats van een open plek met beginletter (keuring 28-12)
const _maakItemBz=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemBz(id,opt); const ld=LD[id];
  if(ld&&ld.betInZin&&it.vorm==='mc'){ const b=ld.betInZin(it.v); it.vraag=b.vraag; it.opties=it.r.shuffle(b.opties.map((o,n)=>({n,t:o[0],goed:!!o[1],fb:o[2]||'',tag:o[3]||''}))) }
  return it };
const _maakItemSp=maakItem;
maakItem=function(id,opt={}){ const it=_maakItemSp(id,opt); const ld=LD[id]; if(ld&&ld.lijst&&ld.dictee&&it.vorm!=='open'&&it.vorm!=='faded2'){ it.dictee=''; it.vraag=`Welk woord past en is goed geschreven?<br><i>${esc(it.v.zin).replace('~','<span class="gat"></span>')}</i>` } return it };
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
  return {vraag:`Wat is de stam van <b>${esc(w.inf)}</b>?`,opties:[[esc(w.stam),true]].concat(f.map(x=>[esc(x),false,`De stam is de ik-vorm: ik <b>${esc(w.stam)}</b>.`]))};
}
function wwKofStap(w,n){ const l=kofLetter(w), k=inKofschip(l);
  return {vraag:`Kijk naar de laatste letter van <b>${esc(w.inf)}</b> zonder -en: <b>${esc(l)}</b>. Zit die in \'t kofschip?`,vast:true,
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
function wwTTFouten(v){ const f=ttFouten(v.w,v.ps,v.z.inv,v.goed.toLowerCase()); return v.z.tekst.startsWith('___')?f.map(x=>[Cap(x[0])].concat(x.slice(1))).filter(x=>x[0]!==v.goed):f }
function WWT(def,regels,personen=PERS){
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',schema:wwSchemaTT,flits:true,
    uitleg:'Tegenwoordige tijd: zoek het onderwerp. Bij <b>ik</b> schrijf je de stam. Bij <b>hij, zij, het, u</b> en een naam: stam + t. Ook bij <b>jij/je</b> vóór de persoonsvorm. Staat <b>jij/je</b> áchter de persoonsvorm: alleen de stam. Meervoud: het hele werkwoord.',
    gen:r=>{ const w=r.pick(lijst), ps=r.pick(personen), z=zinTT(w,ps,r), g=vormTT(w,ps.p,z.inv); return {w,ps,z,goed:z.tekst.startsWith('___')?Cap(g):g} }, // aan het begin van de zin met een hoofdletter (nakijken is niet hoofdlettergevoelig)
    vraag:v=>`Schrijf het werkwoord in de tegenwoordige tijd.<br><i>${esc(v.z.tekst)}</i>`,
    antw:v=>v.goed, fouten:v=>wwTTFouten(v),
    opties:v=>[[v.goed,true]].concat(wwTTFouten(v).slice(0,3).map(f=>[f[0],false,f[1],f[2]])),
    leegEerst:true,
    stappen:v=>[st(`Het werkwoord is <b>${esc(v.w.inf)}</b>. De zin staat in de tegenwoordige tijd.`),st(`Het onderwerp is <b>${esc(v.ps.s)}</b>${v.z.inv&&v.ps.p==='jij'?', en dat staat áchter de persoonsvorm':''}.`),st(`De stam is de ik-vorm: ik {?}`,v.w.stam),
      st(v.ps.p==='ik'?'Bij ik: alleen de stam.':v.ps.p==='mv'?'Meervoud: het hele werkwoord.':v.ps.p==='jij'&&v.z.inv?'jij of je áchter de persoonsvorm: geen t.':`Bij ${esc(v.ps.s)}: stam + t${/t$/.test(v.w.stam)?' (de stam eindigt al op t, dus geen extra t)':''}.`),st('Dus: {?}',v.goed)],
    waarom:{vraag:'Hoe vind je de stam van een werkwoord?',opties:['De ik-vorm: ik loop, ik word, ik zwem.','Je schrijft op wat je hoort.','Je zet altijd een t achter het werkwoord.']},
    goedUitleg:v=>`${esc(v.z.tekst.replace('___',v.goed).replace(/ \([^)]*\)/,''))}`
  },def,{lijst}));
}
function WWV(def,regels){ // verleden tijd van zwakke werkwoorden: 't kofschip
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',schema:wwSchemaVT,flits:true,
    uitleg:'Verleden tijd van een zwak werkwoord: neem de stam. De medeklinkers van <b>\'t kofschip</b> zijn t, k, f, s, ch, p. Zit de laatste letter van de stam daarin? Dan stam + <b>te</b>. Anders stam + <b>de</b>. Meervoud: -ten of -den. Let op v en z: kijk naar het hele werkwoord (leven → leefde, verhuizen → verhuisde).',
    gen:r=>{ const w=r.pick(lijst), ps=r.pick(PERS.filter(x=>x.p!=='u')), mv=ps.p==='mv', inv=r.ja(); return {w,ps,mv,inv,goed:mv?w.vt+'n':w.vt,tw:r.pick(VERLEDEN)} },
    vraag:v=>`Schrijf de verleden tijd.<br><i>${v.inv?`${v.tw} ___ (${esc(v.w.inf)}) ${esc(v.ps.s)} ${esc(v.w.aanv)}.`:`${esc(Cap(v.ps.s))} ___ (${esc(v.w.inf)}) ${esc(v.w.aanv)}.`}</i>`,
    antw:v=>v.goed,
    fouten:v=>{ const l=kofLetter(v.w), k=inKofschip(l), s=v.w.stam, n=v.mv?'n':''; const fb=`De laatste letter van de stam is ${l}${['v','z'].includes(l)?'. Kijk bij v en z naar het hele werkwoord':''}. Die zit ${k?'wél':'niet'} in 't kofschip, dus -${k?'te':'de'}${n}.`;
      return [s+'te'+n,s+'de'+n,s+'e'+n,s+(k?'tte':'dde')+n,metT(s)].filter((x,i,a)=>x!==v.goed&&a.indexOf(x)===i).slice(0,3).map(x=>[x,x===metT(s)?'Dit is de tegenwoordige tijd. De zin gaat over vroeger: verleden tijd.':fb,'kofschip']) },
    opties:v=>[[v.goed,true]].concat(LD[def.id].fouten(v).map(f=>[f[0],false,f[1],f[2]])),
    stappen:v=>{ const l=kofLetter(v.w), k=inKofschip(l); return [st(`Het werkwoord is <b>${esc(v.w.inf)}</b>, de zin gaat over vroeger: verleden tijd.`),st('De stam is {?}',v.w.stam),st(`Laatste letter: ${l}. Zit die in 't kofschip? ${k?'Ja':'Nee'}.`),st(`Dus stam + ${k?'te':'de'}${v.mv?'n (meervoud)':''}: {?}`,v.goed)] },
    waarom:{vraag:"Wanneer schrijf je -te in de verleden tijd?",opties:["Als de laatste letter van de stam in 't kofschip zit (t, k, f, s, ch, p).",'Als je een t hoort aan het eind van het woord.','Altijd bij hij, zij en het.']},
  },def,{lijst}));
}
function WWD(def,regels){ // voltooid deelwoord
  const lijst=regels.map(parseWW);
  return L(Object.assign({sub:'werkwoorden',schema:wwSchemaVD,flits:true,
    uitleg:'Voltooid deelwoord: meestal ge + stam + t of d. Gebruik \'t kofschip: t, k, f, s, ch, p → t, anders d. Of verleng het woord: de gefietste route (t), de verhuisde kast (d). Begint het werkwoord met be-, ge-, ver-, her-, ont- of er-? Dan komt er geen ge- voor.',
    gen:r=>{ const w=r.pick(lijst); const ps=r.pick(PERS.filter(x=>['ik','hij','mv'].includes(x.p))); return {w,ps,goed:w.vd} },
    vraag:v=>{ const h=v.w.hulp==='z'?{ik:'ben',hij:'is',mv:'zijn'}[v.ps.p]:{ik:'heb',hij:'heeft',mv:'hebben'}[v.ps.p]; return `Schrijf het voltooid deelwoord.<br><i>${esc(Cap(v.ps.s))} ${h} ${esc(v.w.aanv)} ___ (${esc(v.w.inf)}).</i>` },
    antw:v=>v.goed,
    fouten:v=>{ const g=v.goed, f=[]; const t=g.replace(/[dt]$/,m=>m==='d'?'t':'d'); f.push([t,`Verleng het woord: ${/d$/.test(g)?'de '+g+'e … (je hoort een d)':'de '+g+'e … (je hoort een t)'}. Of gebruik 't kofschip: ${kofLetter(v.w)} zit ${inKofschip(kofLetter(v.w))?'wél':'niet'} in 't kofschip.`,'kofschip']);
      if(/d$/.test(g)) f.push([g+'t','Achter een voltooid deelwoord komt nooit -dt. Verleng het woord om te horen of het een d of t is.','kofschip']);
      if(!/^ge/.test(g)) f.push(['ge'+g,'Begint het werkwoord met be-, ge-, ver-, her-, ont- of er-? Dan komt er geen ge- voor.','kofschip']); else f.push([g.replace(/^ge/,''),'Het voltooid deelwoord begint hier met ge-.','kofschip']);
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
  woordlezen:'Lees het woord rustig, klank voor klank. Lees daarna nog een keer vlot.',
  letterlijk:'Lees eerst de vraag. Zoek het stukje waar het over gaat. Lees dat stukje nog eens. Kies wat er echt staat.',
  afleiden:'Het antwoord staat er niet letterlijk. Zoek aanwijzingen in de tekst. Denk ook aan wat je weet. Kies wat je met de tekst kunt bewijzen.',
  hoofdzaak:'Het onderwerp is waar de tekst over gaat. De hoofdgedachte is het belangrijkste in de tekst. Kijk naar de titel en de eerste alinea. Kijk ook naar de laatste. Past het bij één alinea? Dan is het een detail.',
  verbanden:'Een verwijswoord wijst terug, zoals hij of die. Zoek terug in de tekst. Een signaalwoord verbindt zinnen. Maar is een tegenstelling. Want en omdat geven een reden. Daardoor geeft een gevolg. Dus is een conclusie. Ook is een opsomming.',
  kritisch:'Vraag je af: waarom schreef iemand dit (informeren, overtuigen, amuseren, instrueren)? Een feit kun je controleren, een mening is wat iemand vindt. Een standpunt is een mening van de schrijver. Een argument is de reden.'
};
// maakt per niveau per soort een leerdoel van alle vragen van die soort
// woorden lezen zonder eigen uitleg bij een foute keuze: zeg hoe je het goede woord vindt
// uitleg bij een foute keuze bij woorden lezen: per keuze anders, met de letter of het woord dat verschilt (keuring 23-12)
function leesHulp(s,q,f){ if(s!=='woordlezen') return '';
  const kaal=t=>String(t==null?'':t).replace(/<[^>]+>/g,'').trim(), vr=kaal(q.vraag), g=kaal(q.goed), fo=kaal(f);
  const verschil=(a,b)=>{ let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++; return i };
  const st=vr.match(/staat er\?\s*([\p{L}-]+-[\p{L}-]+)\s*$/u); if(st) return `Plak de stukjes aan elkaar: ${st[1].split('-').join(' + ')} = ${g}.`+(fo?` Het woord is niet ${fo}.`:'');
  if(/^Welk woord hoort bij/.test(vr)){ if(!fo) return `Lees elk woord klank voor klank. Bij het plaatje hoort ${g}.`;
    // per klank vergelijken (aa, ei, ui ... als één klank) en noemen wat te veel is of mist (keuring 23-12)
    const kl=w=>w.toLowerCase().match(/sch|eeuw|ieuw|aai|ooi|oei|ch|ng|nk|aa|ee|oo|uu|ie|oe|eu|ui|ou|au|ei|ij|./g)||[];
    const F=kl(fo), G=kl(g); const min=(x,y)=>{ const r=y.slice(); return x.filter(k=>{ const j=r.indexOf(k); if(j<0) return true; r.splice(j,1); return false }) };
    const teVeel=min(F,G), mist=min(G,F); const Fo=fo.charAt(0).toUpperCase()+fo.slice(1);
    let t;
    if(fo.toLowerCase().startsWith(g.toLowerCase())) t=`${Fo} is te lang.`;
    else if(g.toLowerCase().startsWith(fo.toLowerCase())) t=`${Fo} is te kort.`;
    else if(!teVeel.length&&!mist.length) t=`In ${fo} staan de klanken anders.`;
    else if(teVeel.length===1&&mist.length===1) t=`In ${fo} staat ${teVeel[0]}. In ${g} staat ${mist[0]}.`;
    else if(mist.length) t=`In ${fo} hoor je geen ${mist[0]}.`;
    else t=`In ${fo} hoor je een ${teVeel[0]} te veel.`;
    return `${t} Bij het plaatje hoort ${g}.` }
  if(/^Welke zin hoort bij/.test(vr)){ if(!fo) return `Lees de zin rustig. Klopt elk woord met het plaatje? Bij het plaatje hoort: ${g}`;
    const woorden=x=>x.replace(/[^\p{L}\s'-]/gu,' ').split(/\s+/).filter(Boolean); const fw=woorden(fo), gw=woorden(g).map(x=>x.toLowerCase());
    const LIDW=new Set(['de','het','een','en','in','op','aan','met','is','ik','je','we','ze','hij','zij']);
    const w=fw.find(x=>!gw.includes(x.toLowerCase())&&!LIDW.has(x.toLowerCase()))||fw.find(x=>!gw.includes(x.toLowerCase()));
    if(!w) return 'Dezelfde woorden, maar op een andere plek. Kijk wie wat doet.';
    return `Kijk naar het woord ${w}. Past dat bij het plaatje?` }
  return '' }
function leesLeerdoelen(){
  const soorten=['woordlezen','letterlijk','afleiden','hoofdzaak','verbanden','kritisch'];
  for(let niv=1;niv<=12;niv++){
   const pools={}; soorten.forEach(s=>pools[s]=[]);
   TEKSTEN.filter(t=>t.niv===niv).forEach(t=>t.vragen.forEach(q=>pools[q[0]].push({t,q:parseMC(q.slice(1).join('|')),soort:q[0]})));
   // een soort met minder dan 3 vragen is te eentonig als eigen leerdoel: die vragen gaan naar de grootste leesvaardigheid van dit niveau
   const klein=soorten.filter(s=>pools[s].length&&pools[s].length<3), groot=soorten.filter(s=>s!=='woordlezen'&&pools[s].length>=3).sort((a,b)=>pools[b].length-pools[a].length)[0];
   if(groot) klein.filter(s=>s!=='woordlezen').forEach(s=>{ pools[groot].push(...pools[s]); pools[s]=[] });
   soorten.forEach(s=>{
    const pool=pools[s];
    if(!pool.length) return;
    // de standaarduitleg mag niet "staat niet in de tekst" zeggen als een woord uit de keuze er wel in staat (keuring 23-12 r4)
    const LEESKLEIN=new Set('een het de van in op met voor naar aan bij uit dat die dit als maar ook niet geen zijn haar hij zij ze we wij je jij ik er is was heeft hebben gaan gaat door over tot nog wel heel veel meer'.split(' '));
    const GETALW=new Set('één twee drie vier vijf zes zeven acht negen tien elf twaalf twintig dertig veertig vijftig honderd duizend miljoen helft kwart'.split(' '));
    const woordInTekst=(v,k)=>{ const t=TEKSTEN.find(x=>x.id===v.tid); const tw=String(t?[].concat(t.tekst).join(' '):'').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
      const ws=String(k).toLowerCase().replace(/<[^>]+>/g,'').split(/[^\p{L}\p{N}]+/u).filter(w=>/\d/.test(w)||GETALW.has(w)||w.length>=4&&!LEESKLEIN.has(w));   // getallen tellen altijd mee; woorden als heel woord of als eind van een samenstelling
      return ws.length>0&&ws.every(w=>tw.some(x=>x===w||w.length>=5&&!/\d/.test(w)&&!GETALW.has(w)&&x.endsWith(w))) };
    L({id:`L${niv}.${s}`,niv,dom:'L',sub:s,naam:LEESNAAM[s],uitleg:LEESUITLEG[s],ctx:true,
      gen:r=>{ const p=r.pick(pool); return {tid:p.t.id,q:p.q,soort:p.soort} },   // soort: een verhuisde vraag houdt de uitleg van zijn eigen soort
      tekst:v=>{ const t=TEKSTEN.find(x=>x.id===v.tid); return t.tekst.length?tekstHtml(t,niv>=5):'' },
      vraag:v=>v.q.vraag,
      opties:v=>[[v.q.goed,true]].concat(v.q.fout.map(f=>[f[0],false,f[1]||leesHulp(v.soort||s,v.q,f[0])||((v.soort||s)==='letterlijk'?(woordInTekst(v,f[0])?'Dat komt wel in de tekst voor. Maar het is niet het antwoord. Lees de vraag nog eens. Zoek dan de zin met het antwoord.':'Dat staat niet in de tekst. Zoek terug.'):(v.soort||s)==='afleiden'?'Daar is in de tekst geen aanwijzing voor.':''),f[2]||({letterlijk:'letterlijk',afleiden:'afleiden',hoofdzaak:'hoofdzaak',verbanden:'verband',kritisch:'mening',woordlezen:'letterlijk'})[s]])),
      goedUitleg:v=>v.q.uitleg});
   });
  }
}
