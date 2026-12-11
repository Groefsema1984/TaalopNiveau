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
  vraag:v=>`Lees het woord: <b class="zelflezen" style="font-size:1.4em">${v.w}</b><br>Welk plaatje hoort erbij?`,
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
