// Taal op Niveau © 2026 Op Niveau. Controle van begrippen/begrippen.json (gedeelde vorm voor alle vakken, zie
// onderwijskwaliteit/register-kop.md): {versie, vak, begrippen:{term:{uitleg (max 20 woorden), niv, ook:[vakken]}}}.
const fs=require('fs'),path=require('path');
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'..','begrippen','begrippen.json'),'utf8')); let f=0;
const fout=m=>{ console.log('✗ '+m); f++ };
if(!d.versie||d.vak!=='taal'||!d.begrippen) fout('kop klopt niet: versie, vak "taal" en begrippen zijn nodig');
for(const [t,b] of Object.entries(d.begrippen||{})){
  if(t!==t.toLowerCase()&&!/^'t /.test(t)) fout(t+': begrip in kleine letters');
  const n=String(b.uitleg||'').split(/\s+/).filter(Boolean).length;
  if(!n||n>20) fout(t+': uitleg moet 1 tot 20 woorden zijn (nu '+n+')');
  if(!/[.!?]$/.test(b.uitleg||'')) fout(t+': uitleg eindigt met een punt');
  if(!Number.isInteger(b.niv)||b.niv<1||b.niv>12) fout(t+': niv moet 1 tot 12 zijn');
  if(!Array.isArray(b.ook)) fout(t+': ook moet een lijst zijn');
  if(/hang/i.test(b.uitleg)) fout(t+': gebruik het woord "hangen" niet');
}
console.log(`begrippencheck: ${Object.keys(d.begrippen||{}).length} begrippen, ${f} fouten`); process.exit(f?1:0);
