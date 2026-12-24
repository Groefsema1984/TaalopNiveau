// ===== Ronde 9 stap 3: werkwoordspelling in de zin (12-12-2026) =====
// Waarom: de meeste fouten met d/t/dt ontstaan niet doordat een leerling de regel niet kent, maar doordat het onderwerp
// ver van de persoonsvorm staat ("De moeder van de tweeling woont …") of achter de persoonsvorm ("Word jij …?").
// Onderzoek naar homofone werkwoordsvormen (Sandra 2017) laat zien dat juist de vorm die je minder vaak ziet,
// het vaakst fout gaat. Daarom oefenen deze vragen vooral die situaties:
//   A. onderwerp met een bepaling ertussen (enkelvoud), B. meervoud met een enkelvoud dichtbij,
//   C. jij achter de persoonsvorm (geen t), D. verleden tijd met een bijzin ertussen.
// Geen tijdsdruk: dit zijn gewone oefenvragen. De vragen worden hier vast gemaakt (geen toeval), zodat elke
// vraag in de controle wordt nagekeken.
(function(){
  // [infinitief, stam, hij-vorm, vt enkelvoud, vt meervoud, aanvulling, voltooid deelwoord (alleen sterke werkwoorden)]
  const WW=[
    ['wonen','woon','woont','woonde','woonden','in een groot huis'],
    ['vinden','vind','vindt','vond','vonden','het boek spannend','gevonden'],
    ['worden','word','wordt','werd','werden','snel boos','geworden'],
    ['houden','houd','houdt','hield','hielden','van spruitjes','gehouden'],
    ['antwoorden','antwoord','antwoordt','antwoordde','antwoordden','altijd beleefd'],
    ['rijden','rijd','rijdt','reed','reden','elke dag met de bus','gereden'],
    ['lijken','lijk','lijkt','leek','leken','op een filmster','geleken'],
    ['verbranden','verbrand','verbrandt','verbrandde','verbrandden','het oude papier'],
    ['praten','praat','praat','praatte','praatten','veel te hard'],
    ['wachten','wacht','wacht','wachtte','wachtten','al een uur op de trein'],
    ['branden','brand','brandt','brandde','brandden','een kaarsje'],
    ['werken','werk','werkt','werkte','werkten','in het ziekenhuis']
  ];
  // [onderwerp met bepaling, kern van het onderwerp, betrekkelijk voornaamwoord]
  const EV=[['De moeder van de tweeling','de moeder','die'],['Het meisje met de lange vlechten','het meisje','dat'],['De trainer van onze voetbalclub','de trainer','die'],
    ['Een van mijn vrienden','een (van mijn vrienden)','die'],['Iedereen in onze straat','iedereen',''],['De buurman met de twee honden','de buurman','die']];
  const MV=['De kinderen van de buurvrouw','De leraren van onze school','Mijn neven uit Friesland','De spelers van het eerste team'];
  const tEind=w=>/t$/.test(w[1]);           // stam eindigt op t: hij-vorm = stam
  const dEind=w=>/d$/.test(w[1]);
  const regels={'S8.ww-zin':[],'S9.ww-lastig':[]};

  WW.forEach((w,i)=>{
    const [inf,stam,hij,vte,vtm,aanv]=w;
    // A. enkelvoud met bepaling ertussen
    const [ev,k,bvnw]=EV[i%EV.length], kort=k.replace(/ \(.*\)/,'');
    const fA=[`${inf}§Het onderwerp is ${k}: enkelvoud. Lees zonder de rest: ${kort} ${hij}.`];
    if(tEind(w)) fA.push(`${stam}t§De stam ${stam} eindigt al op een t. Er komt geen tweede t bij: ${hij}.`,`${stam.replace(/t$/,'d')}§De stam van ${inf} is ${stam}, met een t: ${hij}.`);
    else if(dEind(w)) fA.push(`${stam}§Enkelvoud (hij of zij): stam + t. De stam is ${stam}, dus ${hij}.`,`${stam.replace(/d$/,'t')}§De stam van ${inf} is ${stam}, met een d. Stam + t = ${hij}.`);
    else fA.push(`${stam}§Enkelvoud (hij of zij): stam + t. Dus ${hij}.`,`${stam}d§De stam is ${stam}. Er komt een t achter, geen d: ${hij}.`);
    regels['S8.ww-zin'].push(`${ev} ___ (${inf}) ${aanv}.|${hij}|${fA.join('|')}`);
    // B. meervoud, met een enkelvoud vlak voor de persoonsvorm
    const mv=MV[i%MV.length];
    regels['S8.ww-zin'].push(`${mv} ___ (${inf}) ${aanv}.|${inf}|${hij}§Het onderwerp is ${mv.split(' ').slice(0,2).join(' ').toLowerCase()}: meervoud. Bij meervoud gebruik je het hele werkwoord: ${inf}.|${tEind(w)?stam.replace(/t$/,'d'):stam}§Het onderwerp is meervoud: ${inf}.`);   // geen verleden tijd als foute keuze: zonder tijdwoord is die ook goed (nachtcontrole 14-12)
    // D. verleden tijd met een bijzin ertussen
    const sterk=!vte.startsWith(stam);
    const fD=[`${vtm}§Het onderwerp is ${k}: enkelvoud. Dus ${vte}.`,`${hij}§De zin gaat over vroeger (toen): verleden tijd, ${vte}.`];
    if(!sterk) fD.push(/de$/.test(vte)?`${vte.replace(/de$/,'te')}§Kijk naar de stam ${stam}. De laatste letter zit niet in 't kofschip: -de. Dus ${vte}.`:`${vte.replace(/te$/,'de')}§Kijk naar de stam ${stam}. De laatste letter zit in 't kofschip: -te. Dus ${vte}.`);
    else fD.push(`${w[6]}§${w[6][0].toUpperCase()+w[6].slice(1)} is een voltooid deelwoord. Zonder hulpwerkwoord (heeft, is) hoort hier de verleden tijd: ${vte}.`);
    if(bvnw) regels['S8.ww-zin'].push(`${ev}, ${bvnw} ik vroeger vaak zag, ___ (${inf}) toen ${aanv}.|${vte}|${fD.join('|')}`);
    // C. jij achter de persoonsvorm: alleen de stam (niet bij stam op t: daar is er geen verschil)
    if(!tEind(w)) regels['S9.ww-lastig'].push(`___ (${inf}) jij ${aanv}?|${stam[0].toUpperCase()+stam.slice(1)}|${hij[0].toUpperCase()+hij.slice(1)}§Jij staat achter de persoonsvorm: dan komt er geen t. Dus ${stam} jij.|${inf[0].toUpperCase()+inf.slice(1)}§Jij is één persoon: alleen de stam, ${stam}.|${dEind(w)?stam.replace(/d$/,'t').replace(/^./,c=>c.toUpperCase()):stam[0].toUpperCase()+stam.slice(1)+'d'}§De stam van ${inf} is ${stam}.`);
  });
  for(const [id,lijst] of Object.entries(regels)){ const ld=LD[id]; if(!ld||!ld.pool) throw new Error('Ww in de zin: onbekend leerdoel '+id);
    const gezien=new Set(ld.pool.map(q=>q.vraag));
    for(const x of lijst){ const q=parseMC(x); if(q.uitleg) q.eigen=true; if(gezien.has(q.vraag)) continue; if(ld.pool[0].uitleg&&!ld.pool[0].eigen&&!q.uitleg) q.uitleg=ld.pool[0].uitleg; ld.pool.push(q); gezien.add(q.vraag) } }
})();
