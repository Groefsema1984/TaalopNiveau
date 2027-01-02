// ===== Kijken: een filmpje beoordelen (vmbo NE/K/4 kijkvaardigheid, digitaal CE bb/kb; vmbo nieuw ET 1 en 11) =====
// Dekkingsrapport Nederlands VO (2-1-2027), kijkvaardigheid. Het filmpje maakt Uitlegfilmpjes (thread 17), zelf gemaakt:
// het merk Vonko is verzonnen (nagezocht: geen drank met die naam), geen echte personen, scholen of logo's.
// Script en vragen: /mnt/project-files/taal/kijken/fragment-1-script.md. Vragen 2 en 3 kun je alleen met het beeld beantwoorden.
// Het filmpje staat op media.op-niveau.nl (media-src in de CSP), met ondertitels (.vtt) en een posterbeeld.
// Vorm: vraag|goed|fout§waarom|fout§waarom. Elke vraag toont het filmpje; het kind mag terugkijken.
(function(){
const FILM_URL='https://media.op-niveau.nl/uitleg/films/taal/';
const FILM={'fris':'kf-t10-fris-op-school'};
const KV='Bekijk het filmpje. Je mag terugkijken. ';
const ld=P({id:'L8.kijken',niv:8,dom:'L',sub:'kritisch',naam:'Kijken: wat wil dit filmpje?',kdExtra:['2A','2B','6D'],tag:'mening',
  eindterm:'vmbo NE/K/4 (luister- en kijkvaardigheid, digitaal CE bb/kb); vmbo nieuw ET 1 en 11 (beeld, geloofwaardigheid)',
  uitleg:'Bij een filmpje let je op wat je hoort én op wat je ziet. Vraag je af wat de maker wil: informeren, amuseren of overtuigen. Kijk of het beeld klopt met wat de stem zegt. Een grafiek kan een verschil groter laten lijken. Lees ook de kleine letters: daar staat vaak wie iets onderzocht heeft.'},[
 '#fris#'+KV+'Wat wil de maker van dit filmpje vooral bereiken?|Dat je Vonko gaat kopen.|Dat je weet hoe je fit blijft op school.§Het filmpje geeft geen tips om fit te blijven. Het gaat alleen over één drankje.|Dat je leert hoeveel cafeïne gezond is.§Het filmpje noemt cafeïne, maar zegt niet hoeveel gezond is.|uitleg:Dit is reclame. De maker wil dat je het drankje koopt. Daarom is alles vrolijk en fel zodra het blikje in beeld komt.',
 '#fris#'+KV+'De stem zegt: <i>met Vonko voel je je veel fitter</i>. Wat klopt er niet aan de grafiek?|De grafiek begint bij 7,0. Daardoor lijkt een klein verschil heel groot.|De grafiek laat zien dat je je zonder Vonko juist fitter voelt dan met Vonko.§Kijk naar de getallen: 7,1 zonder en 7,4 met Vonko.|Er staan geen getallen bij de staven.§De getallen staan er wel: 7,1 en 7,4.|uitleg:Het verschil is maar 0,3 op een schaal van 10. Omdat de grafiek niet bij 0 begint, lijkt de staaf vier keer zo hoog.',
 '#fris#'+KV+'Waarom is het onderzoek in dit filmpje niet betrouwbaar?|Er deden maar 20 mensen mee, en die werken allemaal bij Vonko.|Het onderzoek is te oud.§Het filmpje noemt geen jaartal.|Het onderzoek is gedaan bij kinderen jonger dan 16, en die mogen het niet drinken.§Kijk naar de kleine letters onder de grafiek. Wie deden er mee?|uitleg:De onderzoekers werken zelf bij het merk. Zij hebben belang bij een goede uitkomst. En 20 mensen is heel weinig.'
]);
const video=id=>`<video class="kijkfilm" controls playsinline preload="metadata" crossorigin="anonymous" poster="${FILM_URL}${id}-poster.jpg" src="${FILM_URL}${id}.mp4"><track kind="captions" srclang="nl" label="Nederlands" src="${FILM_URL}${id}.vtt" default></video>`;
for(const q of ld.pool){ const m=String(q.vraag).match(/^#(\w+)#/); if(m){ q.fig=m[1]; q.vraag=q.vraag.slice(m[0].length) } }
ld.fig=v=>v.fig&&FILM[v.fig]?video(FILM[v.fig]):'';
})();
