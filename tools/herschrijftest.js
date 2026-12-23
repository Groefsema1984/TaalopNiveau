// Taal op Niveau © 2026 Op Niveau. Herschrijftest (keuring 23-12 r4): vrij herschreven zinnen bij de saboteur-vragen.
// Goede herschrijvingen (andere volgorde, ze voor hen, wie voor iedereen die, om erbij) tellen goed; een andere betekenis telt fout.
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;globalThis.maakItem=maakItem;',ctx,{filename:'alles.js'});
const f=ctx.vrijHerschreven; let fout=0;
const t=(fz,juist,inv,moet,alt=[])=>{ const r=!!f(inv,{fw:'',stappen:[fz],fout:0,juist,alt}); if(r!==moet){ fout++; console.log('✗',moet?'moet goed':'moet fout','|',inv) } };
const A='Meestal gaan we met de auto, die is snel.', Aj='Meestal gaan we met de auto.';
for(const x of ['Meestal gaan we niet met de auto.','Meestal gaan we met de.','Meestal gaan we met de auto banaan.','Meestal gaan we met de fiets.','Altijd gaan we met de auto.']) t(A,Aj,x,false);
t(A,Aj,'We gaan meestal met de auto.',true);
const B='Haar opa die heeft hem voor haar gekocht.', Bj='Haar opa heeft hem voor haar gekocht';
for(const x of ['Haar oma heeft hem voor haar gekocht.','Haar opa heeft hem niet voor haar gekocht.','Opa die heeft hem voor haar gekocht.','Haar opa die heeft hem gekocht.']) t(B,Bj,x,false);
for(const x of ['Hem heeft haar opa voor haar gekocht.','Opa heeft hem voor haar gekocht.']) t(B,Bj,x,true);
const C='Ik reed met hun mee naar Groningen.', Cj='Ik reed met hen mee naar Groningen';
for(const x of ['Ik reed niet met hen mee naar Groningen.','Ik reed met hen mee naar Utrecht.','Ik reed met hun mee naar Groningen.','Met hun reed ik mee naar Groningen.']) t(C,Cj,x,false);
for(const x of ['Naar Groningen reed ik met hen mee.','Ik reed met ze mee naar Groningen.']) t(C,Cj,x,true);
const D='Iedereen die wil zwemmen die betaalt vier euro.', Dj='Iedereen die wil zwemmen, betaalt vier euro';
for(const x of ['Iedereen die wil zwemmen betaalt vijf euro.','Iedereen die wil zwemmen die betaalt vier euro.','Niemand die wil zwemmen betaalt vier euro.']) t(D,Dj,x,false);
for(const x of ['Wie wil zwemmen, betaalt vier euro.','Iedereen die wil zwemmen, betaalt vier euro.']) t(D,Dj,x,true);
const E='Omdat het nieuw is, daarom wil iedereen erop klimmen.', Ej='Omdat het nieuw is, wil iedereen erop klimmen';
for(const x of ['Omdat het nieuw is, wil daarom iedereen erop klimmen.','Omdat het nieuw is, wil niemand erop klimmen.']) t(E,Ej,x,false);
for(const x of ['Het is nieuw, daarom wil iedereen erop klimmen.','Iedereen wil erop klimmen, omdat het nieuw is.']) t(E,Ej,x,true);
const F='Desondanks heeft de gemeente daarom besloten extra fietsenstallingen te bouwen.', Fj='Daarom heeft de gemeente besloten extra fietsenstallingen te bouwen';
for(const x of ['Desondanks heeft de gemeente besloten extra fietsenstallingen te bouwen.','Daarom heeft de gemeente besloten tienduizend fietsenstallingen te bouwen.']) t(F,Fj,x,false);
t(F,Fj,'Daarom heeft de gemeente besloten om extra fietsenstallingen te bouwen.',true);
const G='Hierdoor ontstaat een sfeer die zowel beklemmend alsook poëtisch is.', Gj='Hierdoor ontstaat een sfeer die zowel beklemmend als poëtisch is';
t(G,Gj,'Hierdoor ontstaat een sfeer die beklemmend en poëtisch is.',true); t(G,Gj,'Hierdoor ontstaat een sfeer die zowel beklemmend alsook poëtisch is.',false); t(G,Gj,'Hierdoor ontstaat een sfeer die zowel vrolijk als poëtisch is.',false);
const H='De openingstijden van de bibliotheek is aangepast.', Hj='De openingstijden van de bibliotheek zijn aangepast';
t(H,Hj,'De openingstijden van de bibliotheek zijn niet aangepast.',false); t(H,Hj,'De openingstijden van de bibliotheek waren aangepast.',false); t(H,Hj,'De bibliotheek heeft de openingstijden aangepast.',false);
console.log(fout?'✗ '+fout:'✓ alle M23-gevallen');
process.exit(fout?1:0);
