// Literaire reeks samen met Begrijpend Lezen (grote ronde 22-12, Top 5 punt 2).
// Begrijpend Lezen heeft de lange verhalen en gedichten (thema "verhalen" en "literatuur").
// Taal oefent de begrippen en noemt bij elk fictie-leerdoel één passend verhaal uit die reeks.
// Alleen tekst, geen link: in de app staan geen links naar buiten.
// L7 (genres) en L12 (stromingen) krijgen geen tip: de reeks heeft daar geen passende tekst (keuring 16, 22-12).
(function(){
  const TIP={
    'L1.fictie':'Lees ook "Waar is Knuf?" bij Begrijpend Lezen. Over wie gaat het?',
    'L2.fictie':'Lees "De kist op zolder" bij Begrijpend Lezen. Waar speelt het?',
    'L3.fictie':'Lees ook "Een broertje" bij Begrijpend Lezen. Hoe voelt Lotte zich?',
    'L4.fictie':'Lees ook "De pauw en de mus" bij Begrijpend Lezen. Dat is een fabel. Lees ook het gedicht "De stad gaat slapen".',
    'L5.fictie':'Lees ook "De brug" bij Begrijpend Lezen. Zoek het begin, het probleem en de oplossing.',
    'L6.fictie':'Lees ook "Omgekeerde dag" bij Begrijpend Lezen. Wie vertelt dat verhaal?',
    'L8.fictie':'Lees ook "Het kraslot" bij Begrijpend Lezen. Waarom doen de personages wat ze doen?',
    'L9.fictie':'Lees ook "Twee stemmen" bij Begrijpend Lezen. Let op wie er vertelt en wanneer.',
    'L10.fictie':'Lees ook "Moedertaal" bij Begrijpend Lezen. Wat zegt de titel over het thema?',
    'L11.fictie':'Lees ook de gedichten "November" en "Morgen ben ik achttien" bij Begrijpend Lezen. Zoek de personificaties in "November" en let op de vorm van "Morgen ben ik achttien".',
  };
  for(const [id,t] of Object.entries(TIP)) if(LD[id]) LD[id].leestip=t;
})();
