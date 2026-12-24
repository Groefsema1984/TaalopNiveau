// Taal op Niveau © 2026 Op Niveau. Browsertest: zegt de stem niets geks? (kwaliteitsronde 14-12)
// Per leerdoel een paar vragen: geen "=" of "~" in de voorleestekst, keuzes die alleen een leesteken zijn worden bij naam
// voorgelezen, en keuzes die hetzelfde klinken (kg / kg.) worden niet voorgelezen.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/voorleesraartest.js
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/unsplash|script\.google|elevenlabs|supabase|texttospeech|op-niveau/,r=>r.abort());
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{ const fout=[]; let n=0; const vormen=[null,'mc','open','koppel','volgorde','schema','tik'];
    for(const ld of LDS) for(let i=0;i<6;i++){ let it; try{ it=maakItem(ld.id,{seed:31+i*7919,trede:3,vorm:vormen[i%vormen.length]}) }catch(e){ continue } if(!it) continue;
      let t; try{ document.getElementById('qbody')?.remove(); document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+itemHtml(it)+'</div>'); Q={it,keuze:null,klaar:false};   // Q is een let in vraag.js: window.Q zou voorleesTekst niets doen (keuring 23-12)
        const opt=[...document.querySelectorAll('#qbody .optie')].map(o=>o.textContent.trim()); t=voorleesTekst(); document.getElementById('qbody').remove(); n++;
        if(/=\s*weg|(?:^|\s)~(?:\s|$)/.test(t)) fout.push(ld.id+' teken: '+t.slice(0,90));
        if(it.antw&&zegGatWoord(ld,it)&&/_{2,}|…/.test(document.createElement('x').textContent=String(it.vraag||''))){ const w=String(it.antw).replace(/<[^>]+>/g,'').toLowerCase(); const lt=t.toLowerCase(); const k=lt.indexOf(w); if(k<0) fout.push(ld.id+' woord op de open plek niet gezegd: '+t.slice(0,90)); else if(/\p{L}/u.test(lt.charAt(k+w.length))&&!new RegExp('\\p{L}*'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\p{L}+','u').test(String(it.vraag||'').replace(/<[^>]+>/g,'').replace(/_{2,}|…+/,w).toLowerCase())) fout.push(ld.id+' woord vastgeplakt: '+t.slice(0,90)) }
        if(opt.some(o=>/^[^\p{L}\p{N}\s]{1,3}$/u.test(o))&&/Kies een antwoord\.\s*[^\p{L}\s]/u.test(t)) fout.push(ld.id+' leesteken zonder naam: '+t.slice(-80));
        const k=opt.map(o=>o.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')); if(k.length>1&&k.every(Boolean)&&new Set(k).size<k.length&&/Kies een antwoord/.test(t)) fout.push(ld.id+' keuzes klinken gelijk: '+t.slice(-80)); if(k.length>1&&new Set(k).size<k.length&&k.every(Boolean)&&!/Kijk goed hoe elke keuze/.test(t)) fout.push(ld.id+' geen kijkzin bij gelijke keuzes: '+t.slice(-80));
      }catch(e){} }
    // losse gevallen (thread 20 en 16, 14-12): tabel per rij, telefoonnummer, schuine streep in een gedicht
    const los=(html)=>{ document.getElementById('qbody')?.remove(); document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+html+'</div>'); Q={it:{dom:'L',niv:5,ld:'L5.letterlijk'},keuze:null,klaar:false}; const t=voorleesTekst(); document.getElementById('qbody').remove(); return t };
    let t=los('<h4>Films</h4><table><tr><th>Film</th><th>Duurt</th></tr><tr><td>De Kat</td><td>2 uur</td></tr><tr><td>Het Slot</td><td>1 uur</td></tr></table>');
    if(!/Films\. Film Duurt\. De Kat 2 uur\. Het Slot 1 uur\./.test(t)) fout.push('tabel niet per rij: '+t);
    t=los('<p>Bel 06-12345678.</p>'); if(/12345678/.test(t)) fout.push('telefoonnummer als getal: '+t);
    t=los('<p>Ik zag een kat / zo zwart als roet</p>'); if(/\//.test(t)) fout.push('schuine streep: '+t);
    // kloktijd alleen waar het zeker een tijd is; afkortingen alleen in de tabel (keuring 23-12)
    t=los('<p>Zoek jij ook 2.14? Kom om 2.14 uur. Lokaal 2.14 en € 12.50 en 3.45 km. Het kind. Gezinskaart (2 volw. + 2 kind.)</p>');
    for(const [goed,uitleg] of [['Zoek jij ook 2.14?','lokaal als kloktijd'],['om 2 uur 14','om 2.14 uur'],['Lokaal 2.14','lokaal 2.14'],['€ 12.50','€ 12.50'],['3.45 km','3.45 km'],['Het kind.','het kind.'],['2 kinderen)','kind. in tabel']]) if(!t.includes(goed)) fout.push('voorlezen '+uitleg+': '+t);
    // woord op de open plek: nieuw___e blijft vast, de ___ schijnt krijgt spaties
    for(const [antw,vraag,moet] of [['zon','De ___ schijnt.','De zon schijnt'],['nieuw','Ik heb een ___e fiets.','een nieuwe fiets'],['nieuw','<i>Ik heb een <span class="gat"></span>e fiets.</i>','een nieuwe fiets'],['ijs','Ik eet een <span class="gat">i</span>je.','een ijsje'],['zon','De <span class="gat"></span> schijnt.','De zon schijnt']]){ document.getElementById('qbody')?.remove(); document.body.insertAdjacentHTML('beforeend','<div id="qbody"><p>'+vraag+'</p></div>'); Q={it:{ld:'S3.verdubbelen',dom:'S',niv:3,dictee:1,antw},keuze:null,klaar:false}; const tv=voorleesTekst(); document.getElementById('qbody').remove(); if(!tv.includes(moet)) fout.push('open plek: '+tv) }
    // keuzes die alleen een tijd zijn, bij een busvraag; los achtervoegsel bij meerkeuze zonder ingevuld woord (keuring 23-12 r4)
    t=los('<p>Wat is de laatste bus die je kunt nemen?</p><div class="opties"><button class="optie">15.05</button><button class="optie">14.35</button></div>'); if(!/15 uur 5/.test(t)) fout.push('bustijd niet als tijd: '+t);
    t=los('<p>Ik heb een …e fiets.</p>'); if(/…\s*e\b|puntje e\b/.test(t)||/\be fiets/.test(t)) fout.push('losse e na open plek: '+t);
    return {n,fout} });
  console.log(r.fout.slice(0,15).join('\n'));
  const ok=!r.fout.length&&!errs.length&&r.n>1500;
  console.log(ok?`Voorlezen zegt niets geks (${r.n} vragen)`:`✗ ${r.fout.length} meldingen, ${errs.length} fouten, ${r.n} vragen`);
  await b.close(); process.exit(ok?0:1);
})();
