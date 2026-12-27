// ===== Meer verschillende vragen bij regelgestuurde leerdoelen (verbeterronde 5, voorstel 1) =====
// Waarom: veel leerdoelen hadden maar 8 vragen. Bij gespreid herhalen kreeg een kind dan dezelfde vraag terug
// en onthield het het antwoord in plaats van de regel (Pan & Rickard 2018: transfer naar nieuwe vragen is kleiner).
// Hier maakt een sjabloon met een woordenlijst de vragen. De lijsten zijn met de hand gekozen, zodat er steeds
// precies één goed antwoord is en foute keuzes geen goed antwoord kunnen zijn.
// Laadt na l9-slot en vóór l9b-vormen (die op basis van de pools de vormen kiest).
(function(){
  const erbij=(id,regels,soort)=>{ const ld=LD[id]; if(!ld||!ld.pool) throw new Error('Generator: onbekend leerdoel '+id);
    const bestaand=new Set(ld.pool.map(q=>String(q.vraag)+'|'+String(q.goed||(q.zin||''))));
    for(const x of regels){ let q;
      if(soort==='tik'){ const [opdracht,zin,uitleg]=x.split('|').map(y=>(y||'').trim()); const t=tikParse(zin); q={opdracht,zin:t.woorden.join(' '),woorden:t.woorden,goed:t.goed,uitleg,tag:''}; if(bestaand.has(opdracht+'|'+q.zin)) continue }
      else { q=parseMC(x); if(q.uitleg) q.eigen=true; if(ld.pool[0]&&ld.pool[0].uitleg&&!ld.pool[0].eigen&&!q.uitleg) q.uitleg=ld.pool[0].uitleg; if(bestaand.has(String(q.vraag)+'|'+String(q.goed))) continue }
      ld.pool.push(q) } };

  // ---------- W1.vorming: twee woorden worden één woord ----------
  const SAMEN=[['regen','jas'],['boom','hut'],['bloem','pot'],['ijs','beer'],['school','tas'],['brood','trommel'],['vuur','toren'],['kerst','boom'],['sneeuw','pop'],['hand','doek'],['bad','kamer'],['fiets','bel'],['tuin','hek'],['vis','kom'],['melk','fles'],['deur','bel'],['appel','taart'],['speel','tuin'],['boek','winkel'],['zand','kasteel'],['hoofd','pijn'],['dak','goot'],['kaas','plank'],['vlinder','net']];
  erbij('W1.vorming',SAMEN.map(([a,b])=>`Welk woord maak je van <b>${a}</b> + <b>${b}</b>?|${a}${b}|${b}${a}§Het eerste stukje komt vooraan: ${a} + ${b}.|${a} ${b}§Van twee woorden maak je één woord. Je schrijft het aan elkaar.|${a}§Er hoort nog ${b} bij: ${a} + ${b}.`));

  // ---------- W4.vorming: -baar, -loos, -heid ----------
  const BAAR=[['drinkbaar','drinken'],['leesbaar','lezen'],['draagbaar','dragen'],['wasbaar','wassen'],['breekbaar','breken'],['buigbaar','buigen'],['hoorbaar','horen'],['betaalbaar','betalen'],['opvouwbaar','opvouwen'],['afsluitbaar','afsluiten'],['verplaatsbaar','verplaatsen'],['herkenbaar','herkennen'],['voorspelbaar','voorspellen'],['oplaadbaar','opladen']];
  const LOOS=[['pijnloos','pijn'],['kleurloos','kleur'],['werkloos','werk'],['kansloos','kans'],['geluidloos','geluid'],['doelloos','doel'],['eindeloos','einde'],['zinloos','zin'],['dakloos','dak'],['smakeloos','smaak'],['moeiteloos','moeite'],['tandeloos','tanden']];
  const HEID=[['vrij','vrijheid'],['eerlijk','eerlijkheid'],['gezond','gezondheid'],['waar','waarheid'],['snel','snelheid'],['schoon','schoonheid'],['traag','traagheid'],['dom','domheid'],['wijs','wijsheid'],['veilig','veiligheid'],['vriendelijk','vriendelijkheid'],['gelijk','gelijkheid'],['duidelijk','duidelijkheid'],['eenzaam','eenzaamheid'],['tevreden','tevredenheid'],['nieuwsgierig','nieuwsgierigheid']];
  erbij('W4.vorming',[
    ...BAAR.map(([w,v])=>`Wat betekent <b>${w}</b>?|je kunt het ${v}|je moet het ${v}§-baar betekent "het kan", niet "het moet".|je kunt het niet ${v}§-baar betekent juist dat het wél kan.`),
    ...LOOS.map(([w,n])=>`Wat betekent <b>${w}</b>?|zonder ${n}|met veel ${n}§-loos betekent "zonder".|met een beetje ${n}§-loos betekent "zonder", dus ook niet een beetje.`),
    ...HEID.map(([b,z])=>`Welk zelfstandig naamwoord maak je van <b>${b}</b>?|de ${z}|de ${b}te§Bij ${b} hoort -heid: de ${z}.|de ${b}baar§-baar maakt geen zelfstandig naamwoord. Bij ${b} hoort -heid: de ${z}.`)
  ]);

  // ---------- W6.vorming: van werkwoord naar zelfstandig naamwoord ----------
  // [werkwoord, zelfstandig naamwoord, fout 1, fout 2] — foute vormen bestaan niet als zelfstandig naamwoord bij dit werkwoord
  const WWZN=[['verwarmen','verwarming','verwarmheid','verwarmd'],['regeren','regering','regeerheid','geregeerd'],['oefenen','oefening','oefenheid','geoefend'],['bestellen','bestelling','bestelheid','besteld'],['uitnodigen','uitnodiging','uitnodigheid','uitgenodigd'],['verbeteren','verbetering','verbeterheid','verbeterd'],['ontdekken','ontdekking','ontdekheid','ontdekt'],['verhuizen','verhuizing','verhuisheid','verhuisd'],['oplossen','oplossing','oplosheid','opgelost'],['voorspellen','voorspelling','voorspelheid','voorspeld'],['vergaderen','vergadering','vergaderheid','vergaderd'],['waarschuwen','waarschuwing','waarschuwheid','gewaarschuwd'],
    ['reizen','reis','reizing','gereisd'],['vertrekken','vertrek','vertrekheid','vertrokken'],['ontvangen','ontvangst','ontvanging','ontvangen'],['verliezen','verlies','verliezing','verloren'],['kiezen','keuze','kiezing','gekozen'],['geloven','geloof','geloving','geloofd'],['helpen','hulp','helping','geholpen'],['vliegen','vlucht','vlieging','gevlogen'],['dromen','droom','dromering','gedroomd']];
  erbij('W6.vorming',WWZN.map(([w,z,f1,f2])=>`Welk zelfstandig naamwoord hoort bij <b>${w}</b>? Het is geen persoon.|${z}|${f1}§Dat woord bestaat niet. Bij ${w} hoort: de ${z}.|${f2}§${f2.charAt(0).toUpperCase()+f2.slice(1)} is een vorm van het werkwoord, geen zelfstandig naamwoord.`));

  // ---------- S1.leestekens: hoofdletter en punt ----------
  // [zin, naam in de zin die niet vooraan staat (of leeg)]
  const S1=[['Ik zie een vis.',''],['De bal is rood.',''],['Tim heeft een kat.',''],['Wij gaan naar het bos.',''],['Papa kookt soep.',''],['De zon is warm.',''],['Ik ben zes jaar.',''],['Oma woont in Utrecht.','Utrecht'],['Mijn hond heet Max.','Max'],['De boom is hoog.',''],['Ik eet een peer.',''],['Lies speelt met Bas.','Bas'],['De maan is wit.',''],['Wij zingen een lied.',''],['Ik heb een rode jas.',''],['De koe geeft melk.',''],['Noor gaat naar school.',''],['De vis zwemt in de sloot.',''],['Ik woon in Heiloo.','Heiloo'],['De muis is klein.',''],['Kim leest een boek.',''],['Ik drink thee.',''],['Het paard rent hard.',''],['Opa heeft een boot.','']];
  erbij('S1.leestekens',S1.map(([z,n])=>{ const klein=z.charAt(0).toLowerCase()+z.slice(1), geenPunt=z.slice(0,-1);
    const derde=n?`|${z.replace(n,n.toLowerCase())}§${n} is een naam. Een naam krijgt altijd een hoofdletter.`:'';
    return `Welke zin is goed geschreven?|${z}|${klein}§Een zin begint met een hoofdletter.|${geenPunt}§Achter een zin staat een punt.${derde}` }));

  // ---------- S3.leestekens: punt, vraagteken, uitroepteken ----------
  const VRAAG=['Waar woon jij','Hoe laat is het','Ga je mee naar buiten','Heb jij mijn pen gezien','Wanneer ben je jarig','Wat eet jij het liefst','Kun je me helpen','Waarom huil je'];
  const UITROEP=['Wat een mooie tekening','Wat ben jij snel','Wat is het hier koud','Wat een grote hond','Wat een lekkere taart','Wat een mooie dag','Wat ben jij groot geworden','Wat een spannende film'];
  const MEDE=[['Mijn zus heet Eva',''],['Op zaterdag ga ik voetballen','zaterdag'],['In de zomer gaan we naar Spanje','Spanje'],['Ik lees graag strips',''],['De les begint om half negen',''],['Onze juf woont in Alkmaar','Alkmaar'],['Het is vandaag dinsdag','dinsdag'],['Wij hebben een konijn','']];
  const kl=z=>z.charAt(0).toLowerCase()+z.slice(1);
  erbij('S3.leestekens',[
    ...VRAAG.map(z=>`Welke zin is goed geschreven?|${z}?|${z}!§Dit is een vraag, geen uitroep. Achter een vraag staat een vraagteken.|${kl(z)}?§Een zin begint altijd met een hoofdletter.`),
    ...UITROEP.map(z=>`Welke zin is goed geschreven?|${z}!|${z}?§Dit is geen vraag maar een uitroep (Wat een …!). Daar hoort een uitroepteken achter.|${kl(z)}!§Een zin begint altijd met een hoofdletter.`),
    ...MEDE.map(([z,n])=>{ const dag=/dag$/.test(n); const fout2=n?(dag?`${z.replace(n,n.charAt(0).toUpperCase()+n.slice(1))}.§Dagen van de week krijgen geen hoofdletter.`:`${z.replace(n,n.toLowerCase())}.§${n} is een naam. Namen van plaatsen en landen krijgen een hoofdletter.`):`${kl(z)}.§Een zin begint altijd met een hoofdletter.`;
      return `Welke zin is goed geschreven?|${z}.|${z}?§Dit is geen vraag: er wordt iets verteld. Dan zet je een punt.|${fout2}` })
  ]);

  // ---------- S4.leestekens: komma bij een opsomming ----------
  // [begin, a, b, c, slot]
  const OPS=[['In mijn tas zitten','boeken','een etui','een appel',''],['Op de boerderij wonen','koeien','geiten','kippen',''],['Wij spelen','voetbal','tikkertje','verstoppertje',''],['Mijn lievelingskleuren zijn','blauw','groen','geel',''],['Op het strand vind je','schelpen','zand','kwallen',''],['In de klas staan','tafels','stoelen','kasten',''],['Voor de taart heb je','meel','suiker','eieren','nodig'],['Oma breit','sjaals','mutsen','wanten',''],['In de zomer eten we','ijs','aardbeien','meloen',''],['Ik ga met','Sam','Lisa','Mo','naar de film'],['We zagen','leeuwen','olifanten','apen','in de dierentuin'],['In het bos groeien','eiken','beuken','dennen',''],['Bij het ontbijt eet ik','brood','yoghurt','fruit',''],['Noor speelt','piano','gitaar','drums',''],['Ik neem','een handdoek','zonnebrand','een boek','mee'],['In de zee zwemmen','vissen','krabben','zeehonden',''],['We gaan naar','Parijs','Rome','Berlijn','']];
  erbij('S4.leestekens',OPS.map(([v,a,b,c,s])=>{ const st=s?' '+s:''; const w=v.split(' ').pop();
    return `Welke zin is goed?|${v} ${a}, ${b} en ${c}${st}.|${v} ${a} ${b} en ${c}${st}.§Bij een opsomming komt een komma tussen de dingen.|${v}, ${a} ${b} en ${c}${st}.§Na ${w} komt geen komma. De komma staat tussen de dingen die je opsomt.` }));

  // ---------- Z1.woordsoort: tik het ding of dier aan ----------
  erbij('Z1.woordsoort',[
    'Tik het dier aan.|De *hond* blaft.|Een hond is een dier.','Tik het dier aan.|Ik zie een *eend*.|Een eend is een dier.','Tik het ding aan.|De *beker* is vol.|Een beker is een ding.',
    'Tik het ding aan.|Papa pakt de *pan*.|Een pan is een ding.','Tik het dier aan.|Een *muis* rent weg.|Een muis is een dier.','Tik het ding aan.|Ik zit op een *stoel*.|Een stoel is een ding.',
    'Tik het dier aan.|De *uil* zit in de boom.|Een uil is een dier.','Tik het ding aan.|Mijn *jas* is nat.|Een jas is een ding.','Tik het dier aan.|Daar loopt een *kip*.|Een kip is een dier.',
    'Tik het ding aan.|De *lamp* is aan.|Een lamp is een ding.','Tik het dier aan.|Het *schaap* is wit.|Een schaap is een dier.','Tik het ding aan.|Ik heb een *pen*.|Een pen is een ding.',
    'Tik het dier aan.|De *slak* is traag.|Een slak is een dier.','Tik het ding aan.|De *deur* is dicht.|Een deur is een ding.','Tik het dier aan.|Een *bij* vliegt rond.|Een bij is een dier.','Tik het ding aan.|Waar is mijn *muts*?|Een muts is een ding.'],'tik');

  // ---------- Z3.bijvnw: tik het bijvoeglijk naamwoord aan ----------
  erbij('Z3.bijvnw',[
    'Tik het woord aan dat zegt hoe iets is.|Wij hebben een *zwarte* kat.|Zwart zegt hoe de kat is.','Tik het woord aan dat zegt hoe iets is.|De thee is *warm*.|Warm zegt hoe de thee is.',
    'Tik het woord aan dat zegt hoe iets is.|Ik draag een *gele* trui.|Geel zegt hoe de trui is.','Tik het woord aan dat zegt hoe iets is.|Die film was *spannend*.|Spannend zegt hoe de film was.',
    'Tik het woord aan dat zegt hoe iets is.|Het *natte* gras glinstert.|Nat zegt hoe het gras is.','Tik het woord aan dat zegt hoe iets is.|Mijn broer is *lang*.|Lang zegt hoe mijn broer is.',
    'Tik het woord aan dat zegt hoe iets is.|We aten een *zoete* appel.|Zoet zegt hoe de appel is.','Tik het woord aan dat zegt hoe iets is.|De weg is *smal*.|Smal zegt hoe de weg is.',
    'Tik het woord aan dat zegt hoe iets is.|Er staat een *hoge* toren.|Hoog zegt hoe de toren is.','Tik het woord aan dat zegt hoe iets is.|Het water is *koud*.|Koud zegt hoe het water is.',
    'Tik het woord aan dat zegt hoe iets is.|Ik zag een *vrolijke* clown.|Vrolijk zegt hoe de clown is.','Tik het woord aan dat zegt hoe iets is.|Deze stoel is *zacht*.|Zacht zegt hoe de stoel is.',
    'Tik het woord aan dat zegt hoe iets is.|De *dikke* kat slaapt.|Dik zegt hoe de kat is.','Tik het woord aan dat zegt hoe iets is.|Het brood is *vers*.|Vers zegt hoe het brood is.',
    'Tik het woord aan dat zegt hoe iets is.|Wat een *mooie* bloem!|Mooi zegt hoe de bloem is.','Tik het woord aan dat zegt hoe iets is.|De klas is *stil*.|Stil zegt hoe de klas is.'],'tik');
})();
