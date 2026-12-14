// Taal op Niveau © 2026 Op Niveau. Woordcontrole voor spelling-meerkeuze.
// Vaste regel: bij een spellingvraag is een foute keuze nooit een bestaand woord. Een kind dat een bestaand
// woord kiest, heeft dan eigenlijk geen spelfout gemaakt (bruin bij brein, goed bij goud).
// Dit script maakt per spellingleerdoel 300 meerkeuzevragen en zoekt elke foute keuze op in de woordenlijst van
// OpenTaal (dezelfde spelling als de Woordenlijst). De lijst wordt één keer gedownload naar tools/.cache/.
// Niet gecontroleerd: werkwoordspelling en leestekens (daar zijn bestaande vormen juist de bedoeling), letters
// los (beginklank), en leerdoelen met vormkeuze:true (kies tussen twee echte woorden, zoals criteria/criterium).
// Nagekeken uitzonderingen (zeldzame woorden die een kind niet kent) staan in tools/woordcheck-akkoord.txt.
// Gebruik: node tools/woordcheck.js   (stopt met exitcode 1 bij een bestaand woord dat niet is goedgekeurd)
const fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process');
const LIJST_VERSIE='b250510dda431785f962019167d1415198ff3905';
const LIJST_URL=`https://raw.githubusercontent.com/OpenTaal/opentaal-wordlist/${LIJST_VERSIE}/wordlist.txt`;
const cache=path.join(__dirname,'.cache'), lijst=path.join(cache,'opentaal-'+LIJST_VERSIE.slice(0,8)+'.txt');
if(!fs.existsSync(lijst)){ fs.mkdirSync(cache,{recursive:true}); execFileSync('curl',['-sSfL','-o',lijst,LIJST_URL],{stdio:'inherit'}) }
const W=new Set(fs.readFileSync(lijst,'utf8').split('\n'));
if(W.size<300000){ console.log('✗ woordenlijst lijkt niet compleet ('+W.size+' woorden)'); process.exit(1) }
const akkoord=new Set(fs.readFileSync(path.join(__dirname,'woordcheck-akkoord.txt'),'utf8').split('\n').map(r=>r.replace(/#.*/,'').trim()).filter(Boolean));

const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx);
const {LDS,maakItem}=ctx;
const kaal=s=>String(s).replace(/<[^>]+>/g,'').replace(/[’]/g,"'").trim();
const bestaat=w=>W.has(w)||W.has(w.toLowerCase());
let fout=0, n=0; const gemeld=new Set();
for(const ld of LDS){
  if(ld.dom!=='S'||['werkwoorden','leestekens'].includes(ld.sub)||ld.vormkeuze||!ld.opties) continue;
  n++;
  for(let s=1;s<=300;s++){
    let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm:'mc',trede:3}) }catch(e){ continue }
    if(it.vorm!=='mc') continue;
    const goed=it.opties.find(o=>o.goed); if(!goed) continue;
    const g=kaal(goed.t); if(/\s/.test(g)||g.length<3) continue;
    // ook andersom: het goede antwoord moet een bestaand woord zijn (14-12: "koei" stond als goed antwoord)
    if(!/[^\p{L}'-]/u.test(g)&&!bestaat(g)&&!akkoord.has('goed '+g)&&!gemeld.has('goed '+g)){ gemeld.add('goed '+g); fout++; console.log(`✗ ${ld.id}: goed antwoord "${g}" staat niet in de woordenlijst`) }
    for(const o of it.opties){ if(o.goed) continue; const w=kaal(o.t);
      if(/\s/.test(w)||!bestaat(w)) continue;
      const sleutel=ld.id+' '+w; if(akkoord.has(sleutel)||gemeld.has(sleutel)) continue;
      gemeld.add(sleutel); fout++; console.log(`✗ ${ld.id}: foute keuze "${w}" is een bestaand woord (goed: ${g})`) }
  }
}
console.log(`${n} spellingleerdoelen gecontroleerd tegen ${W.size} woorden: ${fout} bestaande woorden als foute keuze`);
if(fout){ console.log('Vervang de foute keuze, of zet "<leerdoel> <woord> # reden" in tools/woordcheck-akkoord.txt als het echt geen bekend woord is.'); process.exit(1) }
