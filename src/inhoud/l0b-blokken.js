// ===== Leren lezen groep 3: letters per blok, klankhokjes en zelf een woord maken =====
// Een kind oefent alleen met letters die het al kent. Elk blok voegt een paar letters toe (in de volgorde waarin veel scholen de letters
// aanbieden: i k m s p, aa r e v n, t ee b oo d, oe z ij h w, o a u j eu, ie l ou uu g, au ui f ei; daarna ch, sch, ng, nk). De hokjes laten zien dat elke klank een eigen plek heeft: r | aa | m. Twee letters die samen
// één klank zijn (aa, oo, oe) staan in één hokje. Bij woord maken tikt het kind de klanken in de goede volgorde.
const NIEUW_BLOK_LDS=LDS.length;
// [woord, klanken, plaatje]: woorden van minstens drie klanken, zonder dubbele klank (dan is de tikvolgorde eenduidig) en met een plaatje dat maar één ding kan zijn
// Sleutelplaatjes bij de klankvragen hebben één naam (🌹 roos/bloem is vervangen): daar telt het woord dat het kind zelf bedenkt.
// Bij de leesblokken staan nog plaatjes met een tweede naam (🐈 kat/poes, 🕸️ web/spinnenweb ...). Bij zelf typen telt die tweede naam
// ook goed (ANDERE_NAAM, ronde 27-12); bij meerkeuze en hokjes kiest het kind uit geschreven woorden, dus daar is er maar één goed.
const LEESBLOKKEN=[
  {nr:1,nieuw:['i','k','m','s','p'],letters:'i, k, m, s, p',woorden:[]},
  {nr:2,nieuw:['aa','r','e','v','n'],letters:'aa, r, e, v, n',woorden:[['vis',['v','i','s'],'🐟'],['vaas',['v','aa','s'],'🏺'],['mes',['m','e','s'],'🔪'],['kip',['k','i','p'],'🐔'],['pen',['p','e','n'],'🖊️'],['kaas',['k','aa','s'],'🧀'],['maan',['m','aa','n'],'🌙']]},
  {nr:3,nieuw:['t','ee','b','oo','d'],letters:'t, ee, b, oo, d',woorden:[['pet',['p','e','t'],'🧢'],['boom',['b','oo','m'],'🌳'],['boot',['b','oo','t'],'⛵'],['bed',['b','e','d'],'🛏️'],['been',['b','ee','n'],'🦵'],['peer',['p','ee','r'],'🍐'],['beer',['b','ee','r'],'🐻']]},
  {nr:4,nieuw:['oe','z','ij','h','w'],letters:'oe, z, ij, h, w',woorden:[['boek',['b','oe','k'],'📖'],['voet',['v','oe','t'],'🦶'],['hoed',['h','oe','d'],'🎩'],['zeep',['z','ee','p'],'🧼'],['web',['w','e','b'],'🕸️']]},
  {nr:5,nieuw:['o','a','u','j','eu'],letters:'o, a, u, j, eu',woorden:[['kat',['k','a','t'],'🐈'],['bad',['b','a','d'],'🛁'],['jas',['j','a','s'],'🧥'],['bus',['b','u','s'],'🚌'],['sok',['s','o','k'],'🧦'],['vos',['v','o','s'],'🦊'],['zon',['z','o','n'],'☀️'],['neus',['n','eu','s'],'👃'],['deur',['d','eu','r'],'🚪']]},
  {nr:6,nieuw:['ie','l','ou','uu','g'],letters:'ie, l, ou, uu, g',woorden:[['mier',['m','ie','r'],'🐜'],['bal',['b','a','l'],'⚽'],['muur',['m','uu','r'],'🧱'],['vuur',['v','uu','r'],'🔥'],['zout',['z','ou','t'],'🧂']]},
  {nr:7,nieuw:['au','ui','f','ei'],letters:'au, ui, f, ei',woorden:[['huis',['h','ui','s'],'🏠'],['muis',['m','ui','s'],'🐭'],['duim',['d','ui','m'],'👍'],['geit',['g','ei','t'],'🐐'],['pauw',['p','au','w'],'🦚']]},
  {nr:8,nieuw:['ch','sch','ng','nk'],letters:'ch, sch, ng, nk',woorden:[['ring',['r','i','ng'],'💍'],['bank',['b','a','nk'],'🛋️'],['schaap',['sch','aa','p'],'🐑'],['schoen',['sch','oe','n'],'👟']]},
  {nr:9,letters:'twee medeklinkers vooraan: st, sl, sp, br, kr, dr, zw',woorden:[['ster',['s','t','e','r'],'⭐'],['brief',['b','r','ie','f'],'✉️'],['slak',['s','l','a','k'],'🐌'],['kroon',['k','r','oo','n'],'👑'],['draak',['d','r','aa','k'],'🐉'],['spin',['s','p','i','n'],'🕷️'],['zwaan',['z','w','aa','n'],'🦢']]},
  {nr:10,letters:'twee medeklinkers achteraan: nd, lk, rd, rt, rk',woorden:[['hond',['h','o','n','d'],'🐕'],['melk',['m','e','l','k'],'🥛'],['wolk',['w','o','l','k'],'☁️'],['paard',['p','aa','r','d'],'🐴'],['hart',['h','a','r','t'],'❤️'],['vork',['v','o','r','k'],'🍴']]}
];
const HOKJES=k=>`<span style="display:inline-flex;gap:4px;vertical-align:middle">${k.map(x=>`<span style="display:inline-block;min-width:1.7em;padding:2px 6px;border:2px solid currentColor;border-radius:6px;text-align:center;font-weight:700">${x}</span>`).join('')}</span>`;
// klanken die op elkaar lijken: daarmee maken we een woord dat bijna goed is (één hokje klopt niet)
const LIJKT={m:'n',n:'m',r:'v',v:'r',s:'z',z:'s',p:'b',b:'p',d:'b',t:'p',k:'t',i:'e',e:'i',aa:'a',a:'aa',oo:'oe',oe:'oo',ee:'e',h:'g',w:'v',ie:'i',ui:'eu',j:'g',l:'r',ei:'ui',ij:'ui',uu:'u',u:'uu',g:'h',f:'v',o:'oo',ou:'oe',au:'oe',eu:'ui',ch:'k',sch:'s',ng:'nk',nk:'ng'};
const en=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
// alleen klanken die het kind al kent (checkronde 17-12: in blok 3 stond "b oe t", terwijl oe pas in blok 4 komt)
function bijnaWoord(k,r,bek){ const i=r.int(0,k.length-1); const n=k.slice(); const x=k[i];
  const opties=bek?[...bek].filter(y=>y!==x&&KLINKER.has(y)===KLINKER.has(x)&&y.length<=2):[];
  n[i]=(!bek||bek.has(LIJKT[x]))&&LIJKT[x]?LIJKT[x]:(opties.length?r.pick(opties):'m'); return n }

const ANDERE_NAAM={kat:['poes'],web:['spinnenweb'],brief:['envelop','enveloppe'],muur:['steen','stenen','baksteen','bakstenen'],vork:['bestek'],
  boot:['zeilboot'],vaas:['kruik'],melk:['glas'],schoen:['gymschoen','gympen','sportschoen'],geit:['bok'],
  sok:['sokken'],pen:['balpen'],bal:['voetbal'],bank:['bankstel'],kip:['hen']};   // scan 28-12
LEESBLOKKEN.filter(b=>b.woorden.length>=2).forEach(b=>{
  const alle=LEESBLOKKEN.filter(x=>x.nr<=b.nr).flatMap(x=>x.woorden);
  const dub=[...new Set(alle.flatMap(x=>x[1]).filter(k=>k.length>1))];   // klanken met twee letters die het kind al kent
  const bek=b.nieuw?new Set(LEESBLOKKEN.filter(x=>x.nr<=b.nr&&x.nieuw).flatMap(x=>x.nieuw)):null;   // letters die het kind al kent (blok 9-10: alle)
  L({id:'L0.blok'+b.nr,niv:1,begin:b.nr<=3,dom:'L',sub:'woordlezen',naam:`Leesblok ${b.nr}: lees en maak het woord`,
    uitleg:`${/^twee/.test(b.letters)?`Nieuw in blok ${b.nr}: ${b.letters.replace(/: /,'. Zoals ')}`:`Nieuwe letters: ${b.letters}`}.${b.nr>1?' Je leest ook de letters van eerdere blokken.':''} Elke klank heeft een eigen hokje. ${b.nr>=9?`Twee medeklinkers zijn twee klanken. Dus twee hokjes: ${b.nr===9?"s | t | oe | l":"h | o | n | d"}.`:`Samen in één hokje: ${dub.slice(-3).join(', ')}.`}`,
    gen:r=>{ const [w,k,e]=r.pick(b.woorden); const fout=bijnaWoord(k,r,bek); const anders=alle.filter(x=>x[0]!==w&&x[1].join('')!==fout.join('')); const ander=r.pick(anders.filter(x=>x[1].length===k.length))||r.pick(anders); return {w,k,e,fout,ander} },
    vraag:v=>`Kijk naar het plaatje: <span style="font-size:2.2em;line-height:1">${v.e}</span><br>Welk woord is het?`,
    opties:v=>[[HOKJES(v.k),true],[HOKJES(v.fout),false,`Eén hokje klopt niet. Zeg het woord langzaam: ${v.k.join(' - ')}. Kijk dan naar elk hokje.`,'klank'],[HOKJES(v.ander[1]),false,`Hier staat ${v.ander[0]}. Lees de hokjes één voor één. Plak de klanken aan elkaar.`,'woord']],
    antw:v=>v.w, alt:v=>ANDERE_NAAM[v.w]||[],
    fouten:v=>[[v.fout.join(''),`Eén klank klopt niet. Zeg het woord langzaam: ${v.k.join(' - ')}.`,'klank'],[v.k.slice(0,-1).join(''),'Je bent de laatste klank vergeten. Zeg het woord tot het eind.','klank']],
    volg:v=>({vraag:`Maak het woord bij het plaatje <span style="font-size:1.8em;line-height:1">${v.e}</span>. Tik de klanken aan in de goede volgorde.`,delen:v.k}),
    goedUitleg:v=>`Goed: ${v.k.join(' - ')} is ${v.w} ${v.e}`
  });
});
LDS.slice(NIEUW_BLOK_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,12) });

// ---------- Letters en klanken per blok (zoals op school: eerst de klank, dan de letter) ----------
// Bij elke letter hoort een woord met een plaatje waarin je die klank duidelijk hoort. Het kind luistert (🔊) en tikt de letter.
// Blok 1 t/m 7 = de letters tot het letterfeest; blok 8 (ch, sch, ng, nk) komt daarna.
const SLEUTEL={i:['vis','🐟',['v','i','s'],'midden'],k:['kip','🐔',['k','i','p'],'begin'],m:['maan','🌙',['m','aa','n'],'begin'],s:['sok','🧦',['s','o','k'],'begin'],p:['pen','🖊️',['p','e','n'],'begin'],
  aa:['kaas','🧀',['k','aa','s'],'midden'],r:['rijst','🍚',['r','ij','s','t'],'begin'],e:['bed','🛏️',['b','e','d'],'midden'],v:['vos','🦊',['v','o','s'],'begin'],n:['neus','👃',['n','eu','s'],'begin'],
  t:['tent','⛺',['t','e','n','t'],'begin'],ee:['been','🦵',['b','ee','n'],'midden'],b:['bal','⚽',['b','a','l'],'begin'],oo:['boom','🌳',['b','oo','m'],'midden'],d:['deur','🚪',['d','eu','r'],'begin'],
  oe:['koe','🐄',['k','oe'],'eind'],z:['zon','☀️',['z','o','n'],'begin'],ij:['bij','🐝',['b','ij'],'eind'],h:['hoed','🎩',['h','oe','d'],'begin'],w:['wolk','☁️',['w','o','l','k'],'begin'],
  o:['sok','🧦',['s','o','k'],'midden'],a:['bal','⚽',['b','a','l'],'midden'],u:['bus','🚌',['b','u','s'],'midden'],j:['jas','🧥',['j','a','s'],'begin'],eu:['neus','👃',['n','eu','s'],'midden'],
  ie:['mier','🐜',['m','ie','r'],'midden'],l:['lamp','💡',['l','a','m','p'],'begin'],ou:['zout','🧂',['z','ou','t'],'midden'],uu:['vuur','🔥',['v','uu','r'],'midden'],g:['geit','🐐',['g','ei','t'],'begin'],
  au:['pauw','🦚',['p','au','w'],'midden'],ui:['huis','🏠',['h','ui','s'],'midden'],f:['fiets','🚲',['f','ie','t','s'],'begin'],ei:['geit','🐐',['g','ei','t'],'midden']};
Object.assign(SLEUTEL,{ch:['acht','8️⃣',['a','ch','t'],'midden'],sch:['schaap','🐑',['sch','aa','p'],'begin'],ng:['ring','💍',['r','i','ng'],'eind'],nk:['bank','🛋️',['b','a','nk'],'eind']});
const KLINKER=new Set(['i','e','a','o','u','aa','ee','oo','uu','oe','ie','ij','ei','ui','eu','ou','au']);
const PLEK={begin:'aan het begin',midden:'in het midden',eind:'aan het eind'};
const LETTERBLOKKEN=LEESBLOKKEN.filter(b=>b.nieuw);          // blok 1 t/m 8
const FEESTBLOKKEN=LETTERBLOKKEN.filter(b=>b.nr<=7);         // de letters van het letterfeest
// stil voor het oog, wel voor de voorleesstem: zo leest "Lees voor" ook het woord bij het plaatje
const ZEG=t=>`<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${t}</span>`;
const NIEUW_LETTER_LDS=LDS.length;
LETTERBLOKKEN.forEach(b=>{
  const bekend=LETTERBLOKKEN.filter(x=>x.nr<=b.nr).flatMap(x=>x.nieuw);
  const eerder=bekend.filter(l=>!b.nieuw.includes(l));
  const dub=b.nieuw.filter(l=>l.length>1);
  L({id:'L0.letters'+b.nr,niv:1,begin:b.nr<=3,dom:'L',sub:'woordlezen',naam:`Letters ${b.nr}: ${b.nieuw.join(' ')}`,letters:true,
    uitleg:`Nieuwe letters: ${en(b.nieuw)}. Kijk naar het plaatje. Zeg het woord langzaam. Welke klank hoor je? Tik op de letter van die klank.${dub.length?` Samen in één hokje: ${dub.slice(-4).join(', ')}.`:''}`,
    gen:r=>{ // letters die nog niet geleerd zijn, komen vaker; bij koppelen eerst de nieuwe letters van dit blok
      const open=b.nieuw.filter(l=>!letterGeleerd(l)); const l=(eerder.length&&r.int(1,10)>9)?r.pick(eerder):r.pick(open.length&&r.int(1,10)>3?open:b.nieuw); const [w,e,k,plek]=SLEUTEL[l];
      const anders=r.shuffle(bekend.filter(x=>x!==l&&!k.includes(x))); const zelfde=anders.filter(x=>KLINKER.has(x)===KLINKER.has(l));
      const f=[...new Set([LIJKT[l]].filter(x=>x&&anders.includes(x)).concat(zelfde,anders))].slice(0,2);
      const beg=r.shuffle(b.nieuw.filter(x=>SLEUTEL[x][3]==='begin')).concat(r.shuffle(eerder.filter(x=>SLEUTEL[x][3]==='begin'))); const paren=[]; const gezien=new Set();
      // niet twee klanken die op elkaar lijken in één koppelvraag: schaap (sch) en sok (s) beginnen allebei met een s (kwaliteitscontrole 1-1-2027)
      const botst=x=>paren.some(y=>x!==y&&(x.startsWith(y)||y.startsWith(x)));
      for(const x of beg){ if(paren.length<3&&!gezien.has(SLEUTEL[x][0])&&!botst(x)){ gezien.add(SLEUTEL[x][0]); paren.push(x) } }
      return {l,w,e,k,plek,f,paren} },
    vraag:v=>`Kijk naar het plaatje: <span style="font-size:2.2em;line-height:1">${v.e}</span>${ZEG(v.w+'.')} <button type="button" class="knop zacht klein luisterknop" onclick="spreek('${v.w}')">🔊 Luister</button><br>Welke klank hoor je ${PLEK[v.plek]}?`,
    opties:v=>[[HOKJES([v.l]),true]].concat(v.f.map(x=>[HOKJES([x]),false,`Zeg het woord langzaam: ${v.k.join(' - ')}. ${PLEK[v.plek][0].toUpperCase()+PLEK[v.plek].slice(1)} hoor je ${v.l}, niet ${x}.`,'klank'])),
    koppel:v=>({vraag:'Zeg elk woord langzaam. Koppel het plaatje aan de eerste klank.',paren:v.paren.map(x=>[`<span style="font-size:1.8em;line-height:1">${SLEUTEL[x][1]}</span>${ZEG(SLEUTEL[x][0]+'.')}`,HOKJES([x])])}),
    goedUitleg:v=>`Goed! De ${v.l} hoor je ${PLEK[v.plek]}: ${v.w}.`   // korte zinnen voor groep 3 (leesnorm 8 woorden, scan 28-12)
  });
});
LDS.slice(NIEUW_LETTER_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,20) });

// ---------- Per letter bijhouden ----------
// S.lt[letter] = {g: aantal goed, f: aantal fout, r: laatste keer goed (1) of fout (0)}. Alleen op het apparaat, geen naam.
// Een letter is geleerd na 3 keer goed, als de laatste keer ook goed was.
const letterGeleerd=l=>{ const x=S&&S.lt&&S.lt[l]; return !!(x&&x.g>=3&&x.r===1) };
function letterBij(l,goed){ if(!S||!SLEUTEL[l]) return; const x=Object.assign({g:0,f:0,r:0},(S.lt||{})[l]); if(goed){ x.g++; x.r=1 } else { x.f++; x.r=0 } S.lt=Object.assign({},S.lt,{[l]:x}) }
const _verwerkLt=verwerk;
verwerk=function(it,res){ const r=_verwerkLt(it,res); try{ const ld=LD[it.ld]; if(ld&&ld.letters&&it.v){ if(it.vorm==='koppel') it.v.paren.forEach(l=>letterBij(l,!!res.goed)); else letterBij(it.v.l,!!res.goed) } }catch(e){} return r };

// ---------- Letterkaart, letterfeest en certificaat ----------
const letterFeest=()=>FEESTBLOKKEN.every(b=>b.nieuw.every(letterGeleerd));
function letterKaartHtml(){
  if(!(S&&(S.niv<=1||(S.lt&&Object.keys(S.lt).length)))) return '';
  const feest=letterFeest(), aantal=FEESTBLOKKEN.flatMap(b=>b.nieuw).filter(letterGeleerd).length, totaal=FEESTBLOKKEN.flatMap(b=>b.nieuw).length;
  const rij=b=>`<div class="letterrij">${b.nieuw.map(l=>`<span class="${letterGeleerd(l)?'af':''}">${l}</span>`).join('')}</div>`;
  return `<div class="kaart lettercert"><h3 class="kaartkop">${feest?'🎉 Lettercertificaat':'Mijn letters'}</h3><p class="klein" style="margin:0 0 8px">${feest?'Je kent alle letters. Feest!':`Deze letters heb ik geleerd: ${aantal} van de ${totaal}.`}</p>${FEESTBLOKKEN.map(rij).join('')}
    ${feest?`<p class="klein" style="margin:10px 0 4px">Na het letterfeest:</p>${rij(LETTERBLOKKEN[7])}<button class="knop vol" style="margin-top:12px" onclick="printCertificaat()">🖨️ Print je lettercertificaat</button>`:''}</div>`;
}
// Printbaar certificaat zonder naam: het kind schrijft de eigen naam er zelf op. Er wordt niets bewaard of verstuurd.
function printCertificaat(){
  let el=document.getElementById('printcert'); if(el) el.remove();
  el=document.createElement('div'); el.id='printcert';
  el.innerHTML=`<div class="pc-rand"><h1>Lettercertificaat</h1><p class="pc-kop">Deze letters heb ik geleerd:</p>${FEESTBLOKKEN.map(b=>`<p class="pc-rij">${b.nieuw.join('&nbsp;&nbsp;&nbsp;')}</p>`).join('')}
    <p class="pc-feest">🎉</p><p class="pc-lijn">Naam: ..............................................</p><p class="pc-lijn">Datum: ............................................</p><p class="pc-voet">Taal op Niveau</p></div>
    <div class="pc-knoppen"><button class="knop" onclick="window.print()">Printen</button> <button class="knop zacht" onclick="sluitCertificaat()">Sluiten</button></div>`;
  document.body.appendChild(el); document.body.classList.add('printcert-open');
}
function sluitCertificaat(){ const el=document.getElementById('printcert'); if(el) el.remove(); document.body.classList.remove('printcert-open') }
BADGES.push({id:'letterfeest',e:'🎉',naam:'Letterfeest',uit:'Alle letters van groep 3 geleerd',test:letterFeest});
