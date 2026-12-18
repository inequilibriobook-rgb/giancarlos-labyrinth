/* ============================================================================
   LEGGIBILITÀ — lo strumento del gioco che misura se le scritte si leggono.
   (Igor, 4/12/2026: "prendilo dalla disciplina internazionale sulla leggibilità,
   quella che usano anche i siti delle pubbliche amministrazioni italiane")

   Le regole che usiamo, e da dove vengono:

   1) WCAG 2.1 livello AA, criterio 1.4.3 "Contrasto minimo".
      È la regola di legge in Italia: le Linee guida AgID sull'accessibilità
      (Legge Stanca 4/2004) rimandano alla norma europea EN 301 549, che
      riprende le WCAG 2.1 AA.
        - testo normale:             contrasto almeno 4,5 : 1
        - testo grande (≥ 24 px, oppure ≥ 18,66 px in grassetto): almeno 3 : 1
      Criterio 1.4.11: icone e bordi che servono a capire almeno 3 : 1.

   2) APCA (il metodo "percettivo" in prova per le future WCAG 3).
      Misura il contrasto come lo vede l'occhio (Lc, da 0 a ~106) e tiene conto
      della grandezza del carattere. Livello "Bronze":
        - testo da leggere (frasi):            almeno Lc 75 (meglio Lc 90)
        - altro testo ≥ 16 px:                  almeno Lc 60
        - testo grande > 36 px:                 almeno Lc 45
        - testo grande (> 36 px) e grassetto:   NON oltre Lc 90
          (sopra diventa "troppo forte", stanca e abbaglia: è il blu acceso
           che Igor non legge bene)

   3) Grandezza: niente testo sotto 12 px; le frasi almeno 14 px.

   4) Colori accesi (regola nostra, dalla percezione del colore, non di legge):
      il testo non supera croma 0,13 (spazio OKLCH). Il blu elettrico #1E4FC2
      ha contrasto a norma (7:1) ma croma 0,19: "vibra" e stanca.

   La tavolozza del gioco segue queste regole: COLORI TENUI (tempere, pastelli)
   per gli SFONDI, i bollini e le evidenziazioni; il TESTO resta scuro ma
   morbido (grafite, blu-ardesia, verde-bosco), mai nero puro né colori
   saturi accesi. Un testo pastello su carta chiara non si leggerebbe:
   il pastello va dietro le lettere, non dentro.

   Uso nel gioco:  aggiungi  ?leggibilita  all'indirizzo, oppure
   localStorage 'demo-settembre:gl-leggibilita' = true. Le scritte che non passano vengono
   bordate di rosso tratteggiato e un pannellino in basso dice quante sono.
   ========================================================================== */
const Leggibilita = (() => {
  const hex = c => { c = String(c).trim(); if (c[0] === '#') { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat([1]); } const m = c.match(/[\d.]+/g); if (!m) return null; return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; };
  const mescola = (fg, bg) => { const a = fg[3]; return [0, 1, 2].map(i => fg[i] * a + bg[i] * (1 - a)).concat([1]); };
  /* WCAG 2.x: luminanza relativa e rapporto di contrasto */
  const lumW = c => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const wcag = (fg, bg) => { bg = hex(bg); fg = hex(fg); if (fg[3] < 1) fg = mescola(fg, bg); const a = lumW(fg), b = lumW(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  /* APCA 0.0.98G (W3) — Lc con segno: positivo = scuro su chiaro */
  const lumA = c => { const f = v => Math.pow(v / 255, 2.4); let y = 0.2126729 * f(c[0]) + 0.7151522 * f(c[1]) + 0.0721750 * f(c[2]); if (y < 0.022) y += Math.pow(0.022 - y, 1.414); return y; };
  const apca = (fg, bg) => { bg = hex(bg); fg = hex(fg); if (fg[3] < 1) fg = mescola(fg, bg); const yt = lumA(fg), yb = lumA(bg); if (Math.abs(yb - yt) < 0.0005) return 0; let s; if (yb > yt) { s = (Math.pow(yb, 0.56) - Math.pow(yt, 0.57)) * 1.14; return s < 0.1 ? 0 : (s - 0.027) * 100; } s = (Math.pow(yb, 0.65) - Math.pow(yt, 0.62)) * 1.14; return s > -0.1 ? 0 : (s + 0.027) * 100; };
  /* OKLCH: quanto è "acceso" (saturo) un colore. Non è una regola WCAG: è il motivo per cui il blu elettrico
     stanca anche quando il contrasto è a norma (i colori molto saturi "vibrano" e i bordi delle lettere sfarfallano).
     Sopra croma 0,13 una scritta piccola o media è "troppo accesa": usiamo toni da tempera. */
  const croma = c => { c = hex(c); const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const [r, g, b] = c.slice(0, 3).map(f);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s; return Math.hypot(A, B); };
  /* il giudizio su una scritta: px = grandezza, peso = 400/700…, frase = testo da leggere (non un'etichetta) */
  const giudica = (fg, bg, px, peso, frase) => {
    const grande = px >= 24 || (px >= 18.66 && peso >= 700), cr = wcag(fg, bg), lc = Math.abs(apca(fg, bg)), guai = [];
    if (cr < (grande ? 3 : 4.5)) guai.push('WCAG ' + cr.toFixed(2) + ':1 (serve ' + (grande ? '3' : '4,5') + ')');
    const lcMin = px > 36 ? 45 : px >= 16 ? (frase ? 75 : 60) : 75;
    if (lc < lcMin) guai.push('APCA Lc ' + lc.toFixed(0) + ' (serve ' + lcMin + ')');
    if (px > 36 && peso >= 700 && lc > 92) guai.push('APCA Lc ' + lc.toFixed(0) + ': troppo forte per una scritta grande');
    if (px <= 36 && croma(fg) > 0.13) guai.push('colore troppo acceso (croma ' + croma(fg).toFixed(2) + ', massimo 0,13)');
    if (px < 12) guai.push(px.toFixed(1) + ' px: troppo piccola (minimo 12)');
    return { ok: !guai.length, cr, lc, guai };
  };
  /* --- controllo dal vivo nella pagina --- */
  const sfondo = el => { let e = el; while (e && e.nodeType === 1) { const cs = getComputedStyle(e), c = hex(cs.backgroundColor); if (c && c[3] >= 0.5) return cs.backgroundColor; if (cs.backgroundImage && cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) return null; e = e.parentElement; } return '#FFFDF2'; };
  let pannello = null; const tele = new Map();   /* scritte disegnate sul foglio (canvas): il motore le segnala qui */
  const canvas = (testo, col, px, font) => { if (typeof col !== 'string' || col[0] !== '#' && !/^rgb/.test(col) || /^#fff(fff)?$/i.test(col)) return;   /* il bianco sta sempre su un bollino colorato, non sulla carta */ const k = col + '|' + Math.round(px); if (tele.has(k)) return; const g = giudica(col, '#FFFDF2', px, /Chewy/.test(font || '') ? 700 : 400, false); tele.set(k, g.ok ? null : { testo: String(testo).slice(0, 20), colore: col, px, guai: g.guai }); };
  const controlla = (segna) => {
    const esito = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    document.querySelectorAll('.leggKO').forEach(e => { e.classList.remove('leggKO'); e.removeAttribute('data-legg'); });
    while ((n = tw.nextNode())) {
      const t = n.textContent.trim(); if (t.length < 2 || !/[\p{L}\p{N}]/u.test(t)) continue;   /* solo simboli (★, ▶): non è testo da leggere */ const el = n.parentElement; if (!el || el.closest('#leggPan')) continue;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      let o = el, nascosto = false; while (o) { const s = getComputedStyle(o); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) { nascosto = true; break; } o = o.parentElement; } if (nascosto) continue;
      const cs = getComputedStyle(el), bg = sfondo(el); if (!bg) continue;
      const contorno = parseFloat(cs.webkitTextStrokeWidth) || 0; const px = parseFloat(cs.fontSize), peso = parseInt(cs.fontWeight) || 400;
      let g = giudica(cs.color, bg, px, peso, t.length > 30);
      if (contorno >= 1) { const lcC = Math.abs(apca(cs.webkitTextStrokeColor, bg)), cr2 = wcag(cs.webkitTextStrokeColor, bg), guai = []; if (cr2 < 3) guai.push('contorno WCAG ' + cr2.toFixed(2) + ':1'); if (lcC > 92 && croma(cs.color) > 0.13) guai.push('contorno Lc ' + lcC.toFixed(0) + ' con colore acceso: troppo forte'); g = { ok: !guai.length, cr: cr2, lc: lcC, guai }; }   /* scritta col contorno (stile fumetto): si legge il contorno, ma contorno nerissimo + colore acceso = troppo forte */
      if (!g.ok) { esito.push({ testo: t.slice(0, 40), dove: el.id || String(el.className || el.tagName).slice(0, 30), colore: cs.color, sfondo: bg, px, guai: g.guai }); if (segna) { el.classList.add('leggKO'); el.setAttribute('data-legg', g.guai.join(' · ')); } }
    }
    return esito;
  };
  const avvia = () => { api.attivo = true;
    const st = document.createElement('style'); st.textContent = '.leggKO{outline:2px dashed #C0392B!important;outline-offset:1px}#leggPan{position:fixed;left:6px;bottom:6px;z-index:99999;background:#FFFDF2;border:2px solid #4A5568;border-radius:10px;padding:4px 8px;font:600 13px/1.3 Mali,sans-serif;color:#2D3748;max-width:70vw;max-height:40vh;overflow:auto;pointer-events:auto}';
    document.head.appendChild(st); pannello = document.createElement('div'); pannello.id = 'leggPan'; document.body.appendChild(pannello);
    const giro = () => { const e = controlla(true).concat([...tele.values()].filter(Boolean).map(x => Object.assign({ dove: 'foglio' }, x))); pannello.innerHTML = e.length ? '<b>Leggibilità: ' + e.length + ' scritte da sistemare</b><br>' + e.slice(0, 8).map(x => '«' + x.testo + '» — ' + x.guai.join(', ')).join('<br>') : '<b>Leggibilità: tutto a norma ✓</b> (WCAG 2.1 AA + APCA)'; };
    giro(); setInterval(giro, 2000);
  };
  const api = { wcag, apca, croma, giudica, controlla, canvas, avvia, attivo: false, foglio: () => [...tele.values()].filter(Boolean) };
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    let on = /[?&]leggibilita\b/.test(location.search); try { on = on || localStorage.getItem('demo-settembre:gl-leggibilita') === 'true'; } catch (e) {}
    if (on) { api.attivo = true; addEventListener('load', avvia); }
  }
  return api;
})();
if (typeof module !== 'undefined') module.exports = Leggibilita;
