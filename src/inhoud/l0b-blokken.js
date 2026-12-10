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
