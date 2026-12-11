// ===== Groep 4: spellen met plaatjes en klankhokjes =====
// Het kind ziet een plaatje en het woord in klankhokjes. Eén hokje is leeg: daar zit de lastige klank.
// Per categorie een eigen leerdoel, zodat de app kan zien waar het misgaat: ng/nk (luisteren), ei/ij en au/ou
// (onthouden), d/t en g/ch aan het eind (het woord langer maken). Eerst kiezen (tikken), later het hele woord typen.
const NIEUW_HOKJES4_LDS=LDS.length;
const HOOFD4=w=>w.startsWith('ij')?'IJ'+w.slice(2):w[0].toUpperCase()+w.slice(1);
// foute keuzes die toevallig een echt woord zijn, laten we weg (vlak, zaak, ook, vin ...)
const ECHT4=['vlak','zaak','berk','ook','ban','vin','tan','slank','bang','drang','ving','tank','hard','voed','ligt','reist','zijl','peil','sous','guit','huit','bik','rink','ruist','eis','puil','brijn','bruin','zuil','goed','koes','soes','suis','voedt','hoedt','paart','hardt','bet','likt','wek','kuis'];
const HOKJE4=(k,leeg)=>`<span style="display:inline-flex;gap:4px;vertical-align:middle">${k.map((x,i)=>`<span style="display:inline-block;min-width:1.7em;padding:2px 6px;border:2px solid currentColor;border-radius:6px;text-align:center;font-weight:700">${i===leeg?'?':x}</span>`).join('')}</span>`;
// [woord, klanken, plaatje, index van de lastige klank, langer woord (bij verlengen)]
const HOKJES4=[
  {id:'S2.ngnk',naam:'ng of nk? Luister naar het eind',keuze:['ng','nk','ngk','n','nkg'],
    uitleg:'Luister goed naar het eind van het woord. Bij ng hoor je geen k: ring. Bij nk hoor je aan het eind een k: bank.',
    fb:(w,k,goed)=>goed==='nk'?`Zeg ${w} langzaam. Aan het eind hoor je een k. Dan schrijf je nk.`:`Zeg ${w} langzaam. Aan het eind hoor je geen k. Dan schrijf je ng.`,
    woorden:[['ring',['r','i','ng'],'💍',2],['slang',['s','l','a','ng'],'🐍',3],['bank',['b','a','nk'],'🛋️',2],['tang',['t','a','ng'],'🔧',2],['vink',['v','i','nk'],'🐦',2],['koning',['k','o','n','i','ng'],'🤴',4],['tong',['t','o','ng'],'👅',2],['drank',['d','r','a','nk'],'🥤',3]]},
  {id:'S2.eiij',naam:'ei of ij? Dat moet je onthouden',keuze:['ei','ij','ui','y','eij','ey'],
    uitleg:'Ei en ij klinken hetzelfde. Welke je schrijft, moet je onthouden. Kijk goed naar het woord en prent het in: ei in geit, ij in pijl.',
    fb:(w,k,goed)=>`${HOOFD4(w)} schrijf je met ${goed}. Ei en ij klinken hetzelfde, dus dit woord moet je onthouden.`,
    woorden:[['geit',['g','ei','t'],'🐐',1],['trein',['t','r','ei','n'],'🚆',2],['pijl',['p','ij','l'],'🏹',1],['rijst',['r','ij','s','t'],'🍚',1],['prijs',['p','r','ij','s'],'🏆',2],['zeil',['z','ei','l'],'⛵',1],['ijs',['ij','s'],'🍦',0],['brein',['b','r','ei','n'],'🧠',2]]},
  {id:'S2.auou',naam:'au of ou? Dat moet je onthouden',keuze:['au','ou','oe','ui','aou','ow'],
    uitleg:'Au en ou klinken hetzelfde. Welke je schrijft, moet je onthouden: au in auto, ou in hout.',
    fb:(w,k,goed)=>`${HOOFD4(w)} schrijf je met ${goed}. Au en ou klinken hetzelfde, dus dit woord moet je onthouden.`,
    woorden:[['auto',['au','t','o'],'🚗',0],['hout',['h','ou','t'],'🪵',1],['pauw',['p','au','w'],'🦚',1],['touw',['t','ou','w'],'🪢',1],['saus',['s','au','s'],'🥫',1],['goud',['g','ou','d'],'🥇',1],['kous',['k','ou','s'],'🧦',1]]},
  {id:'S2.dteind',naam:'d of t aan het eind? Maak het woord langer',keuze:['d','t','dt','tt','dd'],verleng:true,
    uitleg:'Aan het eind hoor je altijd een t. Maak het woord langer: hond wordt honden. Hoor je dan een d? Dan schrijf je d. Hoor je een t, zoals in voeten? Dan schrijf je t.',
    fb:(w,k,goed,lang)=>`Maak het woord langer: ${lang}. Daarin hoor je een ${goed}. Dus schrijf je ${w}.`,
    woorden:[['hond',['h','o','n','d'],'🐕',3,'honden'],['paard',['p','aa','r','d'],'🐴',3,'paarden'],['brood',['b','r','oo','d'],'🍞',3,'broden'],['hoed',['h','oe','d'],'🎩',2,'hoeden'],['bed',['b','e','d'],'🛏️',2,'bedden'],['voet',['v','oe','t'],'🦶',2,'voeten'],['hart',['h','a','r','t'],'❤️',3,'harten'],['kat',['k','a','t'],'🐈',2,'katten'],['bord',['b','o','r','d'],'🍽️',3,'borden']]},
  {id:'S2.gcheind',naam:'g of ch aan het eind? Maak het woord langer',keuze:['g','ch','k','gg','sch','kh'],verleng:true,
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
