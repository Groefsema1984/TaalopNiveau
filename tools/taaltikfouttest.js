// Taal: een tikfout telt goed bij Woordenschat en Lezen, maar nooit bij ld.spelStreng (spelling, dictee, woordlezen, verwarwoorden,
// woordvorming) en niet bij Spelling of Grammatica (leerroute 28-12, keuring 16, Taal PR 184). Gebruik: POORT=8793 node tools/taaltikfouttest.js
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8793;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 800 } });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(`http://127.0.0.1:${POORT}/index.html`, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  let fout = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fout++ };
  const r = await p.evaluate(() => { if (!S) { S = nieuweStaat(); S.id = 'TEST-TF'; S.naam = 'Test'; S.demo = true } if (!S.niv) S.niv = 4;
    const uit = { mag: 0, magGoed: 0, streng: 0, strengGoed: 0, voorbeeld: '' };
    for (const k of Object.keys(LD)) { const ld = LD[k]; if (!ld.antw || !ld.gen) continue; let it; try { it = maakItem(k, { vorm: 'open', trede: 3, seed: 7919 }) } catch (e) { continue }
      const w = String(it.antw || ''); if (!/^[a-zë]{6,}$/.test(w)) continue; const tik = w.slice(0, 2) + w.slice(3);
      Q = { it, keuze: null, klaar: false, start: Date.now() }; document.body.insertAdjacentHTML('beforeend', '<input id="antw">'); document.querySelector('#antw').value = tik;
      let res; try { res = nakijk() } catch (e) { document.querySelector('#antw').remove(); continue } document.querySelector('#antw').remove();
      if (ld.spelStreng || !TAAL_TIKFOUT_DOM.includes(ld.dom)) { uit.streng++; if (res.goed) { uit.strengGoed++; uit.voorbeeld = k + ': ' + tik } } else { uit.mag++; if (res.goed && res.spelling) uit.magGoed++ } }
    return uit });
  ok(r.mag >= 10 && r.magGoed / r.mag >= .9, `Woordenschat en Lezen: tikfout telt goed (${r.magGoed} van ${r.mag})`);
  ok(r.streng >= 10 && r.strengGoed === 0, `spelStreng, Spelling en Grammatica: tikfout telt fout (${r.streng} gecontroleerd${r.voorbeeld ? ', toch goed: ' + r.voorbeeld : ''})`);
  await b.close(); console.log(fout ? fout + ' fout(en)' : 'Tikfout per domein klopt'); process.exit(fout ? 1 : 0);
})();
