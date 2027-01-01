// ---------- werkwoordspelling: de tijd staat erbij (kwaliteitscontrole 1-1-2027) ----------
// Zonder tijdwoord in de zin is "speelde" net zo goed als "speelt". Daarom staat de tijd bij het werkwoord,
// als de zin zelf de tijd niet laat zien. Niet bij een gebiedende zin (Raad eens!) en niet bij een deelwoord.
(function(){
  const CUE=/gisteren|vorige|vroeger|\btoen\b|morgen|straks|elke|altijd|vandaag|afgelopen|verleden|tegenwoordige tijd|volgende|vorig|\bnu\b|jaar|maandelijks|wekelijks|dagelijks/i;
  const GEEN_TIJD=/^(verbaasd|geüpdatete|geoutsourcete)$/;
  const metTijd=v=>{
    if(!v||typeof v.vraag!=='string') return v;
    const t=v.vraag.replace(/<[^>]*>/g,'');
    if(!/___ ?\([a-zë ]+\)/.test(t)||CUE.test(t)) return v;
    if(GEEN_TIJD.test(v.goed||'')) return v;
    if(/^___/.test(t.trim())&&/!\s*$/.test(t)) return v;
    return Object.assign({},v,{vraag:v.vraag.replace(/___ ?\(([a-zë ]+)\)/,'___ ($1, tegenwoordige tijd)')});
  };
  ['S8.ww-zin','S9.ww-lastig','S10.ww-lastig','S11.ww','S12.ww'].forEach(id=>{
    const ld=LDS.find(l=>l.id===id); if(!ld||!ld.gen) return;
    const gen=ld.gen; ld.gen=r=>metTijd(gen(r));
    ld.wwTijd=metTijd;
  });
})();
