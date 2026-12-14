// Taal op Niveau © 2026 Op Niveau. Twijfelcheck: staat er een vorm als FOUT die volgens Taaladvies.net ook goed is?
// De taalcheck (LanguageTool) ziet alleen spelfouten. Deze check kijkt naar bekende twijfelgevallen waarin twee vormen
// allebei goed zijn. Dan mag de andere vorm nooit een foute keuze zijn, anders rekent de app een goed antwoord fout.
//   1. wat/dat na alles, iets, niets, het enige, veel, weinig en het + overtreffende trap (taaladvies: dat / wat)
//   2. een groep/aantal/paar/stel/team/reeks/meerderheid + meervoud: heeft/hebben, is/zijn enz. mogen allebei
//   3. komma vóór een bijzin of 'maar'/'want' achteraan: vaak niet verplicht; alleen een komma verschil is geen fout
//   4. hun/hen na 'vragen', 'laten', 'horen' en 'zien': taaladvies keurt beide goed in de spreektaal; liever vermijden
// Meldingen die nagekeken zijn en toch kloppen: tools/twijfelcheck-akkoord.txt ("<leerdoel> | <goed> | <fout> # reden").
// Gebruik: node tools/twijfelcheck.js [--alles]
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{}};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f)));
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.LDS=LDS;',ctx,{filename:'alles.js'});
const kaal=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const akkoordPad=path.join(__dirname,'twijfelcheck-akkoord.txt');
const akkoord=new Set(fs.existsSync(akkoordPad)?fs.readFileSync(akkoordPad,'utf8').split('\n').map(l=>l.replace(/#.*/,'').trim()).filter(Boolean):[]);

const WAT_NA=/\b(alles|iets|niets|veel|weinig|het enige|het (?:\w+st|\w+ste))\s*(___|…|\.\.\.)?\s*$/i;
const GROEP=/\b(een|de|het)\s+(groep|aantal|paar|stel|team|reeks|rij|meerderheid|minderheid|deel|kwart|helft|derde|meerderheid|boel|hoop|tiental|twintigtal|dozijn)\s+\w+(en|s|'s)\b/i;
const PAREN=[['heeft','hebben'],['is','zijn'],['was','waren'],['wordt','worden'],['werd','werden'],['had','hadden'],['kan','kunnen'],['moet','moeten'],['wil','willen'],['zal','zullen']];
const VOEG=/^(als|omdat|want|maar|hoewel|terwijl|toen|zodat|nadat|voordat|doordat|dat|of|zodra|totdat|tenzij)\b/i;
const HUN_WW=/\b(vroeg|vraag|vragen|gevraagd|laat|liet|laten|hoor|hoorde|horen|zie|zag|zien)\b/i;

// alle twee teksten (goed, fout) met context
function paren(ld){ const uit=[];
  for(const q of (ld.pool||[])){
    if(q.zinnen&&q.juist&&q.fw) uit.push({ctx:kaal(q.zinnen.join(' ')),goed:kaal(q.juist),fout:kaal(q.fw)});
    if(q.goed!=null&&Array.isArray(q.fout)) for(const f of q.fout){ const ft=Array.isArray(f)?f[0]:f; uit.push({ctx:kaal(q.vraag),goed:kaal(q.goed),fout:kaal(ft)}) } }
  return uit }
// zin met het gat ingevuld, zodat de context voor en na het antwoord te zien is
const vul=(c,w)=>/___/.test(c)?c.replace('___',w):c+' '+w;
const woorden=s=>s.toLowerCase().replace(/[.,!?;:"“”]/g,' ').split(/\s+/).filter(Boolean);

function meldingen(){ const m=[];
  for(const ld of ctx.LDS){ for(const p of paren(ld)){ const g=p.goed,f=p.fout; if(!g||!f||g===f) continue;
    const gl=g.toLowerCase(), fl=f.toLowerCase();
    // 1. wat/dat
    if(((gl==='wat'&&fl==='dat')||(gl==='dat'&&fl==='wat'))){ const voor=p.ctx.split('___')[0]; if(WAT_NA.test(voor)) m.push([ld.id,g,f,'wat/dat: na dit woord mag allebei',p.ctx]) }
    else { const gw=woorden(g), fw=woorden(f);
      if(gw.length===fw.length&&gw.length>1){ const vers=gw.map((w,i)=>w!==fw[i]?i:-1).filter(i=>i>=0);
        if(vers.length===1){ const i=vers[0], a=gw[i], b=fw[i];
          if(((a==='wat'&&b==='dat')||(a==='dat'&&b==='wat'))&&WAT_NA.test(gw.slice(0,i).join(' '))) m.push([ld.id,g,f,'wat/dat: na dit woord mag allebei',p.ctx]);
          // 2. groep + enkelvoud/meervoud
          if(PAREN.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x))&&GROEP.test(g)) m.push([ld.id,g,f,'groep + meervoud: enkelvoud en meervoud mogen allebei',p.ctx]);
          // 4. hun/hen
          if(((a==='hun'&&b==='hen')||(a==='hen'&&b==='hun'))&&HUN_WW.test(g)) m.push([ld.id,g,f,'hun/hen na vragen/laten/horen/zien: liever vermijden',p.ctx]) } }
      // 3. alleen een komma verschil vóór een bijzin of maar/want achteraan
      const zonderKomma=s=>s.replace(/,\s*/g,' ').replace(/\s+/g,' ').trim();
      if(zonderKomma(g)===zonderKomma(f)&&g.length>12){
        const verschil=[g,f].map(s=>{ const r=[]; s.replace(/,\s*(\S+)/g,(x,w)=>{ r.push(w.toLowerCase()) }); return r });
        const alleenEen=verschil[0].length!==verschil[1].length;
        const extra=(verschil[0].length>verschil[1].length?verschil[0]:verschil[1]).filter(w=>!(verschil[0].length>verschil[1].length?verschil[1]:verschil[0]).includes(w));
        // een komma tussen twee persoonsvormen (bijzin vooraan) is wel verplicht: alleen melden als de komma vóór het voegwoord staat
        if(alleenEen&&extra.length&&extra.every(w=>VOEG.test(w))&&!/^(ja|nee),/i.test(g)&&!/^(als|omdat|toen|hoewel|terwijl|nadat|voordat|doordat|zodra|zodat|totdat|tenzij|wie|wat)\b/i.test(g)) m.push([ld.id,g,f,'alleen een komma vóór een bijzin achteraan: vaak niet verplicht',p.ctx]) } } } }
  return m }

const alle=meldingen(), sleutel=x=>`${x[0]} | ${x[1]} | ${x[2]}`;
const uniek=[...new Map(alle.map(x=>[sleutel(x),x])).values()];
const nieuw=uniek.filter(x=>!akkoord.has(sleutel(x)));
const toon=process.argv.includes('--alles')?uniek:nieuw;
for(const x of toon) console.log(`✗ ${x[0]}: "${x[2]}" staat als fout naast "${x[1]}". ${x[3]}.\n   ${x[4].slice(0,160)}`);
console.log(`twijfelcheck: ${uniek.length} meldingen, ${uniek.length-nieuw.length} nagekeken, ${nieuw.length} nieuw`);
if(nieuw.length){ console.log('Pas de vraag aan, of zet de regel na nakijken in tools/twijfelcheck-akkoord.txt'); process.exit(1) }
