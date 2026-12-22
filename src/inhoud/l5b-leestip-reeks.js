// Literaire reeks samen met Begrijpend Lezen (grote ronde 22-12, Top 5 punt 2).
// Begrijpend Lezen heeft de lange verhalen en gedichten (thema "verhalen" en "literatuur").
// Taal oefent de begrippen en noemt bij elk fictie-leerdoel één passend verhaal uit die reeks.
// Alleen tekst, geen link: in de app staan geen links naar buiten.
(function(){
  const TIP={
    'L1.fictie':'Lees ook "Waar is Knuf?" bij Begrijpend Lezen.',
    'L2.fictie':'Bij Begrijpend Lezen staat "De kist op zolder".',
    'L3.fictie':'Lees ook "Een broertje" bij Begrijpend Lezen. Hoe voelt de ik zich?',
    'L4.fictie':'Lees ook "De schelp" bij Begrijpend Lezen. Dat verhaal heeft een les. Lees ook het gedicht "De stad gaat slapen".',
    'L5.fictie':'Lees ook "De brug" bij Begrijpend Lezen. Zoek het begin, het probleem en de oplossing.',
    'L6.fictie':'Lees ook "Omgekeerde dag" bij Begrijpend Lezen. Wie vertelt dat verhaal?',
    'L7.fictie':'Lees ook "Invaller" bij Begrijpend Lezen. Bij welk genre past het, denk je?',
    'L8.fictie':'Lees ook "Het kraslot" bij Begrijpend Lezen. Waarom doen de personages wat ze doen?',
    'L9.fictie':'Lees ook "Twee stemmen" bij Begrijpend Lezen. Let op wie er vertelt en wanneer.',
    'L10.fictie':'Lees ook het gedicht "November" bij Begrijpend Lezen. Wat is het thema?',
    'L11.fictie':'Lees ook het gedicht "Moedertaal" bij Begrijpend Lezen. Let op de beeldspraak.',
    'L12.fictie':'Lees ook het gedicht "Morgen ben ik achttien" bij Begrijpend Lezen. Let op de vorm.'
  };
  for(const [id,t] of Object.entries(TIP)) if(LD[id]) LD[id].leestip=t;
})();
