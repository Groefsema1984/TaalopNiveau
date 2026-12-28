// Taal op Niveau © 2026 Op Niveau. Tikfoutregel (keuze Sander, ronde 28-12): bij woordenschat en lezen telt één letter
// verschil goed, met "let op de spelling". Waar de spelling zelf de opdracht is, blijft het nakijken streng:
// spelling (S), dictee en luisteren-en-schrijven, leren lezen (L0: kip/kop is precies wat het kind leert),
// woorden lezen, verwarwoorden (leren/lenen), woordvorming (tussen-s, tussen-n) en zinnen verbeteren (Z: één letter kan de fout zijn die verbeterd moet worden).
// De motor (thread Platform) leest ld.spelStreng; dit bestand staat als laatste in src/inhoud, na alle leerdoelen.
for(const id of Object.keys(LD)){ const ld=LD[id];
  if(ld.dom==='S'||ld.dom==='Z'||ld.dictee||/^L0\./.test(id)||/^W\d+\.vorming/.test(id)||/\.(verwar|woordlezen)$/.test(id)) ld.spelStreng=true }
