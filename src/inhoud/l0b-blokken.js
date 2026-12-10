// ===== Leren lezen groep 3: letters per blok, klankhokjes en zelf een woord maken =====
// Een kind oefent alleen met letters die het al kent. Elk blok voegt een paar letters toe (in de volgorde waarin veel scholen de letters
// aanbieden: i k m s p, aa r e v n, t ee b oo d, oe z ij h w, o a u j eu, ie l ou uu g, au ui f ei; daarna ch, sch, ng, nk). De hokjes laten zien dat elke klank een eigen plek heeft: r | aa | m. Twee letters die samen
// één klank zijn (aa, oo, oe) staan in één hokje. Bij woord maken tikt het kind de klanken in de goede volgorde.
const NIEUW_BLOK_LDS=LDS.length;
// [woord, klanken, plaatje]: woorden van minstens drie klanken, zonder dubbele klank (dan is de tikvolgorde eenduidig) en met een plaatje dat maar één ding kan zijn
const LEESBLOKKEN=[
  {nr:1,nieuw:['i','k','m','s','p'],letters:'i, k, m, s, p',woorden:[]},
  {nr:2,nieuw:['aa','r','e','v','n'],letters:'aa, r, e, v, n',woorden:[['raam',['r','aa','m'],'🪟'],['vis',['v','i','s'],'🐟'],['vaas',['v','aa','s'],'🏺'],['mes',['m','e','s'],'🔪'],['kip',['k','i','p'],'🐔'],['pen',['p','e','n'],'🖊️'],['kaas',['k','aa','s'],'🧀'],['maan',['m','aa','n'],'🌙'],['spin',['s','p','i','n'],'🕷️']]},
  {nr:3,nieuw:['t','ee','b','oo','d'],letters:'t, ee, b, oo, d',woorden:[['pet',['p','e','t'],'🧢'],['boom',['b','oo','m'],'🌳'],['boot',['b','oo','t'],'⛵'],['bed',['b','e','d'],'🛏️'],['been',['b','ee','n'],'🦵'],['peer',['p','ee','r'],'🍐'],['beer',['b','ee','r'],'🐻'],['kroon',['k','r','oo','n'],'👑']]},
  {nr:4,nieuw:['oe','z','ij','h','w'],letters:'oe, z, ij, h, w',woorden:[['boek',['b','oe','k'],'📖'],['voet',['v','oe','t'],'🦶'],['hoed',['h','oe','d'],'🎩'],['zeep',['z','ee','p'],'🧼'],['web',['w','e','b'],'🕸️'],['zwaan',['z','w','aa','n'],'🦢']]},
  {nr:5,nieuw:['o','a','u','j','eu'],letters:'o, a, u, j, eu',woorden:[['kat',['k','a','t'],'🐈'],['bad',['b','a','d'],'🛁'],['jas',['j','a','s'],'🧥'],['bus',['b','u','s'],'🚌'],['sok',['s','o','k'],'🧦'],['vos',['v','o','s'],'🦊'],['zon',['z','o','n'],'☀️'],['neus',['n','eu','s'],'👃'],['deur',['d','eu','r'],'🚪'],['hond',['h','o','n','d'],'🐕']]},
  {nr:6,nieuw:['ie','l','ou','uu','g'],letters:'ie, l, ou, uu, g',woorden:[['mier',['m','ie','r'],'🐜'],['bal',['b','a','l'],'⚽'],['lamp',['l','a','m','p'],'💡'],['muur',['m','uu','r'],'🧱'],['vuur',['v','uu','r'],'🔥'],['wiel',['w','ie','l'],'🛞'],['hout',['h','ou','t'],'🪵']]},
  {nr:7,nieuw:['au','ui','f','ei'],letters:'au, ui, f, ei',woorden:[['huis',['h','ui','s'],'🏠'],['muis',['m','ui','s'],'🐭'],['duim',['d','ui','m'],'👍'],['geit',['g','ei','t'],'🐐'],['trein',['t','r','ei','n'],'🚆'],['fiets',['f','ie','t','s'],'🚲'],['auto',['au','t','o'],'🚗'],['fles',['f','l','e','s'],'🍾']]},
  {nr:8,nieuw:['ch','sch','ng','nk'],letters:'ch, sch, ng, nk',woorden:[['ring',['r','i','ng'],'💍'],['bank',['b','a','nk'],'🛋️'],['slang',['s','l','a','ng'],'🐍'],['schaap',['sch','aa','p'],'🐑'],['schoen',['sch','oe','n'],'👟'],['licht',['l','i','ch','t'],'🚦']]},
  {nr:9,letters:'twee medeklinkers vooraan: st, sl, sp, br, kr, dr, zw',woorden:[['stoel',['s','t','oe','l'],'🪑'],['brief',['b','r','ie','f'],'✉️'],['slak',['s','l','a','k'],'🐌'],['kroon',['k','r','oo','n'],'👑'],['draak',['d','r','aa','k'],'🐉'],['spin',['s','p','i','n'],'🕷️'],['zwaan',['z','w','aa','n'],'🦢']]},
  {nr:10,letters:'twee medeklinkers achteraan: nd, lk, rd, rt, rk',woorden:[['hond',['h','o','n','d'],'🐕'],['melk',['m','e','l','k'],'🥛'],['wolk',['w','o','l','k'],'☁️'],['paard',['p','aa','r','d'],'🐴'],['hart',['h','a','r','t'],'❤️'],['vork',['v','o','r','k'],'🍴']]}
];
const HOKJES=k=>`<span style="display:inline-flex;gap:4px;vertical-align:middle">${k.map(x=>`<span style="display:inline-block;min-width:1.7em;padding:2px 6px;border:2px solid currentColor;border-radius:6px;text-align:center;font-weight:700">${x}</span>`).join('')}</span>`;
// klanken die op elkaar lijken: daarmee maken we een woord dat bijna goed is (één hokje klopt niet)
const LIJKT={m:'n',n:'m',r:'v',v:'r',s:'z',z:'s',p:'b',b:'p',d:'b',t:'p',k:'t',i:'e',e:'i',aa:'a',a:'aa',oo:'oe',oe:'oo',ee:'e',h:'g',w:'v',ie:'i',ui:'eu',j:'g',l:'r',ei:'ui',ij:'ui',uu:'u',u:'uu',g:'h',f:'v',o:'oo',ou:'oe',au:'oe',eu:'ui',ch:'k',sch:'s',ng:'nk',nk:'ng'};
const en=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
function bijnaWoord(k,r){ const i=r.int(0,k.length-1); const n=k.slice(); n[i]=LIJKT[k[i]]||'m'; return n }

LEESBLOKKEN.filter(b=>b.woorden.length>=2).forEach(b=>{
  const alle=LEESBLOKKEN.filter(x=>x.nr<=b.nr).flatMap(x=>x.woorden);
  const dub=[...new Set(alle.flatMap(x=>x[1]).filter(k=>k.length>1))];   // klanken met twee letters die het kind al kent
  L({id:'L0.blok'+b.nr,niv:1,begin:b.nr<=3,dom:'L',sub:'woordlezen',naam:`Leesblok ${b.nr}: lees en maak het woord`,
    uitleg:`In blok ${b.nr} lees je woorden met ${/^twee/.test(b.letters)?b.letters:'de letters '+b.letters}${b.nr>1?' en de letters van de blokken ervoor':''}. Elke klank heeft een eigen hokje. ${b.nr>=9?`Twee medeklinkers naast elkaar zijn twee klanken, dus twee hokjes: ${b.nr===9?"s | t | oe | l":"h | o | n | d"}.`:`Een klank met meer letters, zoals ${en(dub.slice(-3))}, staat samen in één hokje.`}`,
    gen:r=>{ const [w,k,e]=r.pick(b.woorden); const fout=bijnaWoord(k,r); const anders=alle.filter(x=>x[0]!==w&&x[1].join('')!==fout.join('')); const ander=r.pick(anders.filter(x=>x[1].length===k.length))||r.pick(anders); return {w,k,e,fout,ander} },
    vraag:v=>`Kijk naar het plaatje: <span style="font-size:2.2em;line-height:1">${v.e}</span><br>Welk woord is het?`,
    opties:v=>[[HOKJES(v.k),true],[HOKJES(v.fout),false,`Eén hokje klopt niet. Zeg het woord langzaam: ${v.k.join(' - ')}. Kijk dan naar elk hokje.`,'klank'],[HOKJES(v.ander[1]),false,`Hier staat ${v.ander[0]}. Lees de hokjes één voor één en plak de klanken aan elkaar.`,'woord']],
    antw:v=>v.w,
    fouten:v=>[[v.fout.join(''),`Eén klank klopt niet. Zeg het woord langzaam: ${v.k.join(' - ')}.`,'klank'],[v.k.slice(0,-1).join(''),'Je bent de laatste klank vergeten. Zeg het woord tot het eind.','klank']],
    volg:v=>({vraag:`Maak het woord bij het plaatje <span style="font-size:1.8em;line-height:1">${v.e}</span>. Tik de klanken aan in de goede volgorde.`,delen:v.k}),
    goedUitleg:v=>`Goed: ${v.k.join(' - ')} is ${v.w} ${v.e}`
  });
});
LDS.slice(NIEUW_BLOK_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,12) });
// ---------- Letters en klanken per blok (zoals op school: eerst de klank, dan de letter) ----------
// Bij elke letter hoort een woord met een plaatje waarin je die klank duidelijk hoort. Het kind luistert (🔊) en tikt de letter.
const SLEUTEL={i:['vis','🐟',['v','i','s'],'midden'],k:['kip','🐔',['k','i','p'],'begin'],m:['maan','🌙',['m','aa','n'],'begin'],s:['sok','🧦',['s','o','k'],'begin'],p:['pen','🖊️',['p','e','n'],'begin'],
  aa:['kaas','🧀',['k','aa','s'],'midden'],r:['roos','🌹',['r','oo','s'],'begin'],e:['bed','🛏️',['b','e','d'],'midden'],v:['vos','🦊',['v','o','s'],'begin'],n:['neus','👃',['n','eu','s'],'begin'],
  t:['tent','⛺',['t','e','n','t'],'begin'],ee:['been','🦵',['b','ee','n'],'midden'],b:['bal','⚽',['b','a','l'],'begin'],oo:['boom','🌳',['b','oo','m'],'midden'],d:['deur','🚪',['d','eu','r'],'begin'],
  oe:['koe','🐄',['k','oe'],'eind'],z:['zon','☀️',['z','o','n'],'begin'],ij:['bij','🐝',['b','ij'],'eind'],h:['hoed','🎩',['h','oe','d'],'begin'],w:['web','🕸️',['w','e','b'],'begin'],
  o:['sok','🧦',['s','o','k'],'midden'],a:['kat','🐈',['k','a','t'],'midden'],u:['bus','🚌',['b','u','s'],'midden'],j:['jas','🧥',['j','a','s'],'begin'],eu:['neus','👃',['n','eu','s'],'midden'],
  ie:['mier','🐜',['m','ie','r'],'midden'],l:['lamp','💡',['l','a','m','p'],'begin'],ou:['hout','🪵',['h','ou','t'],'midden'],uu:['vuur','🔥',['v','uu','r'],'midden'],g:['geit','🐐',['g','ei','t'],'begin'],
  au:['auto','🚗',['au','t','o'],'begin'],ui:['huis','🏠',['h','ui','s'],'midden'],f:['fiets','🚲',['f','ie','t','s'],'begin'],ei:['geit','🐐',['g','ei','t'],'midden']};
const KLINKER=new Set(['i','e','a','o','u','aa','ee','oo','uu','oe','ie','ij','ei','ui','eu','ou','au']);
const PLEK={begin:'aan het begin',midden:'in het midden',eind:'aan het eind'};
const LETTERBLOKKEN=LEESBLOKKEN.filter(b=>b.nr<=7);
const NIEUW_LETTER_LDS=LDS.length;
LETTERBLOKKEN.forEach(b=>{
  const bekend=LETTERBLOKKEN.filter(x=>x.nr<=b.nr).flatMap(x=>x.nieuw);
  const eerder=bekend.filter(l=>!b.nieuw.includes(l));
  const dub=b.nieuw.filter(l=>l.length>1);
  L({id:'L0.letters'+b.nr,niv:1,begin:b.nr<=3,dom:'L',sub:'woordlezen',naam:`Letters ${b.nr}: ${b.nieuw.join(' ')}`,
    uitleg:`Nieuwe letters: ${en(b.nieuw)}. Kijk naar het plaatje en zeg het woord langzaam, klank voor klank. Welke klank hoor je? Tik op de letter die bij die klank hoort.${dub.length?` Twee letters die samen één klank maken, zoals ${en(dub)}, staan samen in één hokje.`:''}`,
    gen:r=>{ const l=(eerder.length&&r.int(1,10)>7)?r.pick(eerder):r.pick(b.nieuw); const [w,e,k,plek]=SLEUTEL[l];
      const anders=r.shuffle(bekend.filter(x=>x!==l&&!k.includes(x))); const zelfde=anders.filter(x=>KLINKER.has(x)===KLINKER.has(l));
      const f=[...new Set([LIJKT[l]].filter(x=>x&&anders.includes(x)).concat(zelfde,anders))].slice(0,2);
      const beg=r.shuffle(bekend.filter(x=>SLEUTEL[x][3]==='begin')); const paren=[]; const gezien=new Set();
      for(const x of beg){ if(paren.length<3&&!gezien.has(SLEUTEL[x][0])){ gezien.add(SLEUTEL[x][0]); paren.push(x) } }
      return {l,w,e,k,plek,f,paren} },
    vraag:v=>`Kijk naar het plaatje: <span style="font-size:2.2em;line-height:1">${v.e}</span> <button type="button" class="knop zacht klein" onclick="spreek('${v.w}')">🔊 Luister</button><br>Welke klank hoor je ${PLEK[v.plek]}?`,
    opties:v=>[[HOKJES([v.l]),true]].concat(v.f.map(x=>[HOKJES([x]),false,`Zeg het woord langzaam: ${v.k.join(' - ')}. ${PLEK[v.plek][0].toUpperCase()+PLEK[v.plek].slice(1)} hoor je ${v.l}, niet ${x}.`,'klank'])),
    koppel:v=>({vraag:'Zeg elk woord langzaam. Koppel het plaatje aan de klank waarmee het begint.',paren:v.paren.map(x=>[`<span style="font-size:1.8em;line-height:1">${SLEUTEL[x][1]}</span>`,HOKJES([x])])}),
    goedUitleg:v=>`Goed: in ${v.w} ${v.e} hoor je ${PLEK[v.plek]} de ${v.l}.`
  });
});
LDS.slice(NIEUW_LETTER_LDS).forEach(l=>{ l.sinds=Date.UTC(2026,11,10,20) });

// ---------- Letterkaart en letterfeest ----------
// "Deze letters heb ik geleerd": een blok telt als geleerd zodra de letteroefening van dat blok beheerst is.
const letterBlokAf=b=>ldS('L0.letters'+b.nr).b>=DREMPEL;
function letterKaartHtml(){
  if(!(S&&(S.niv<=1||LETTERBLOKKEN.some(b=>ldS('L0.letters'+b.nr).n>0)))) return '';
  const feest=LETTERBLOKKEN.every(letterBlokAf);
  return `<div class="kaart lettercert"><h3 class="kaartkop">${feest?'🎉 Lettercertificaat':'Mijn letters'}</h3><p class="klein" style="margin:0 0 8px">${feest?'Je kent alle letters. Feest!':'Deze letters heb ik geleerd:'}</p>${LETTERBLOKKEN.map(b=>`<div class="letterrij">${b.nieuw.map(l=>`<span class="${letterBlokAf(b)?'af':''}">${l}</span>`).join('')}</div>`).join('')}</div>`;
}
BADGES.push({id:'letterfeest',e:'🎉',naam:'Letterfeest',uit:'Alle letters van groep 3 geleerd',test:()=>LETTERBLOKKEN.every(letterBlokAf)});

