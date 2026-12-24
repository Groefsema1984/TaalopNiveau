// ===== Ronde 7 V2: groep 3 ruimer (11-12-2026) =====
// Z1.zin had 12 zinnen en W0.groep vier groepen plaatjes. Bij gespreid herhalen leert een kind dan de antwoorden,
// niet de vaardigheid. Nu 24 zinnen en zes groepen. Moet vóór l9b/l9e laden (die gebruiken de pool).
(function(){
  const Z=LD['Z1.zin']; if(Z&&Z.pool) [
    'Welke zin is helemaal af?|De bus stopt.|De bus.§Wat doet de bus? Er ontbreekt iets.|stopt hier§Wie stopt er?|De bus stopt en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|Oma bakt een taart.|Oma een taart.§Hier mist het werkwoord bakt.|bakt een taart§Wie bakt er?|Oma bakt een taart en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|Wij gaan naar huis.|Wij naar huis.§Hier mist het werkwoord gaan.|gaan naar huis§Wie gaan er naar huis?|Wij gaan naar huis en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|De vis zwemt.|De vis.§Wat doet de vis? Er ontbreekt iets.|zwemt snel§Wie zwemt er?|De vis zwemt en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|Ik pak mijn tas.|Ik mijn tas.§Hier mist het werkwoord pak.|pak mijn tas§Wie pakt de tas?|Ik pak mijn tas en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|Het regent hard.|Het hard.§Hier mist het werkwoord regent.|regent hard§Een zin begint met een hoofdletter. Hij zegt wie iets doet.|Het regent hard, want§Deze zin is niet af. Na want moet nog iets komen.',
    'Welke zin is helemaal af?|De juf leest voor.|De juf voor.§Hier mist het werkwoord leest.|leest voor§Wie leest er voor?|De juf leest voor en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|Opa drinkt koffie.|Opa koffie.§Hier mist het werkwoord drinkt.|drinkt koffie§Wie drinkt er koffie?|Opa drinkt koffie en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|De baby huilt.|De baby.§Wat doet de baby? Er ontbreekt iets.|huilt hard§Wie huilt er?|De baby huilt, want§Deze zin is niet af. Na want moet nog iets komen.',
    'Welke zin is helemaal af?|Wij spelen een spel.|Wij een spel.§Hier mist het werkwoord spelen.|spelen een spel§Wie spelen er?|Wij spelen een spel en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|De bloem is geel.|De bloem geel.§Hier mist het werkwoord is.|is geel§Wat is geel?|De bloem is geel en§Deze zin is niet af. Na en moet nog iets komen.',
    'Welke zin is helemaal af?|Ik zie de maan.|Ik de maan.§Hier mist het werkwoord zie.|zie de maan§Wie ziet de maan?|Ik zie de maan en§Deze zin is niet af. Na en moet nog iets komen.'
  ].forEach(x=>{ const q=parseMC(x); if(q.uitleg) q.eigen=true; if(Z.pool[0]&&Z.pool[0].uitleg&&!Z.pool[0].eigen&&!q.uitleg) q.uitleg=Z.pool[0].uitleg; Z.pool.push(q) });
  if(typeof GROEPEN_PLAATJE!=='undefined') GROEPEN_PLAATJE.push(
    ['groente','groente',[['🥕','wortel'],['🥦','broccoli'],['🥒','komkommer'],['🌽','maïs']]],
    ['speelgoed','speelgoed',[['⚽','bal'],['🧸','knuffel'],['🎈','ballon'],['🧩','puzzel']]]
  );
})();
