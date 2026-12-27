/* Giancarlo's Labyrinth — scelta della lingua (22/12/2026). File a parte: il gioco non cambia. Vale per il sito e per l'app senza rete.
   - «Automatico» (di partenza): la lingua del telefono; se non è fra le sei, RIPIEGO.
   - Scelta a mano: resta in memoria (chiave labirinto-lingua, fuori dalle chiavi gl- dei progressi). Tornando ad Automatico la chiave si toglie.
   - I progressi sono gli stessi in tutte le lingue: cambia solo la pagina.
   - Solo la pagina principale manda altrove; chi apre l'indirizzo di una lingua resta lì.
   - Il comando sta nella prima schermata della storia e nelle Impostazioni. */
(function () {
  var RIPIEGO = 'en';
  var L = [['it', '', 'Italiano', 'Lingua', 'Automatico'], ['en', 'en/', 'English', 'Language', 'Automatic'], ['fr', 'fr/', 'Français', 'Langue', 'Automatique'], ['es', 'es/', 'Español', 'Idioma', 'Automático'], ['de', 'de/', 'Deutsch', 'Sprache', 'Automatisch'], ['zh', 'zh/', '中文', '语言', '自动']];
  var CHIAVE = 'labirinto-lingua', APP = location.hostname === 'appassets.androidplatform.net';
  var m = location.pathname.match(/^(.*\/)(en|fr|es|de|zh)\/(?:index\.html)?$/), qui = m ? m[2] : 'it', base = m ? m[1] : location.pathname.replace(/[^/]*$/, '');
  var trova = function (c) { return L.filter(function (l) { return l[0] === c; })[0]; };
  /* nel link «da capo» la scelta vale solo per la scheda aperta: alla prossima apertura si riparte dalla lingua del telefono */
  var MEM = null; try { MEM = /\/da-capo\//.test(location.pathname) ? window.sessionStorage : window.localStorage; } catch (e) { /* */ }
  var scelta = function () { try { return trova(MEM.getItem(CHIAVE)); } catch (e) { return undefined; } };
  var telefono = function () {
    var p = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || RIPIEGO];
    return Array.prototype.map.call(p, function (x) { return trova(String(x).toLowerCase().split(/[-_]/)[0]); }).filter(Boolean)[0] || trova(RIPIEGO);
  };
  var veloce = !APP && /^https:|^http:\/\/localhost/.test(location.href);
  /* le altre lingue si preparano appena si apre la riga «Lingua» (22/12): quando si tocca, la pagina è già qui */
  var pronte = {}, prepara = function (l, subito) { if (!veloce || pronte[l[0]] || l[0] === qui || !window.fetch) return pronte[l[0]]; return (pronte[l[0]] = fetch(base + l[1], { credentials: 'same-origin', priority: subito ? 'high' : 'low' }).then(function (r) { return r.text(); }).catch(function () { delete pronte[l[0]]; })); };
  var preparaTutte = function () { var c = navigator.connection; if (!veloce || (c && c.saveData)) return; var coda = L.filter(function (l) { return l[0] !== qui; }), n = Array.prototype.map.call(navigator.languages || [], function (x) { return x.slice(0, 2); });
    coda.sort(function (a, b) { var i = n.indexOf(a[0]), j = n.indexOf(b[0]); return (i < 0 ? 9 : i) - (j < 0 ? 9 : j); }); var via = function () { var l = coda.shift(); if (l) Promise.resolve(prepara(l)).then(via); }; via(); via(); };
  var vai = function (l) { location.replace(base + l[1] + (APP ? 'index.html' : '') + location.search + location.hash); };   /* nell'app serve il nome del file */
  if (qui === 'it' && !/bot|crawl|spider|slurp|facebookexternalhit|preview|embedly|whatsapp|telegram/i.test(navigator.userAgent)) {
    var dove = scelta() || telefono();
    if (dove[0] !== 'it') { window.stop(); vai(dove); return; }   /* la pagina italiana si ferma qui: il gioco non parte due volte */
  }
  var ora = trova(qui);
  /* Igor 23/12, 15:13: appena cambiata la lingua, l'ingranaggio funziona anche con il cartoncino del giorno aperto (chi ha scelto per sbaglio una lingua che non legge torna subito indietro). Vale finché quel cartoncino resta aperto. */
  var CAMBIATA = 'labirinto-lingua-cambiata';
  var appenaCambiata = function () {
    var t = 0; try { t = Number(sessionStorage.getItem(CAMBIATA)) || 0; sessionStorage.removeItem(CAMBIATA); } catch (e) { /* */ }
    if (!t || Math.abs(Date.now() - t) > 30000) return;
    var card = document.getElementById('card'), ing = document.getElementById('ing'); if (!card || !ing) return;
    /* mentre un cartoncino è aperto il gioco spegne tutto il resto: perciò il tasto è una copia dell'ingranaggio messa dentro il cartoncino, esattamente sopra quello vero */
    var R = document.documentElement, visto = false, copia = document.createElement('button');
    copia.type = 'button'; copia.id = 'ingSubito'; copia.className = 'tond'; copia.innerHTML = ing.innerHTML; copia.setAttribute('aria-label', ing.getAttribute('aria-label') || '');
    var posa = function () { var a = ing.getBoundingClientRect(), c = card.getBoundingClientRect(); copia.style.left = (a.left - c.left) + 'px'; copia.style.top = (a.top - c.top) + 'px'; copia.style.width = a.width + 'px'; copia.style.height = a.height + 'px';
      var x = document.getElementById('cardX'); if (x && x.offsetWidth) { var r = copia.getBoundingClientRect(), q = x.getBoundingClientRect(); if (r.left < q.right + 6 && r.right > q.left - 6 && r.top < q.bottom + 6 && r.bottom > q.top - 6) copia.style.left = Math.max(4, q.left - c.left - a.width - 10) + 'px'; } };   /* con le scritte molto grandi il cartoncino sale fino in cima: il tasto acceso si sposta accanto alla X, non sotto */
    copia.addEventListener('click', function () { ing.click(); });
    var via = function () { R.classList.remove('lingua-nuova'); copia.remove(); oss.disconnect(); window.removeEventListener('resize', posa); };
    var guarda = function () { if (card.classList.contains('show')) { if (!visto) { visto = true; card.appendChild(copia); posa(); setTimeout(posa, 400); setTimeout(posa, 1100); } } else if (visto) via(); };
    R.classList.add('lingua-nuova'); window.addEventListener('resize', posa);
    var oss = new MutationObserver(guarda); oss.observe(card, { attributes: true, attributeFilter: ['class'] }); guarda();
    setTimeout(function () { if (!visto) via(); }, 8000);
  };
  var metti = function (id, prima, dopo) {
    var mano = scelta(), auto = !mano && telefono()[0] === qui, d = document.createElement('div'), r = document.createElement('button'), s = document.createElement('div');
    d.id = id; d.className = 'lingue'; s.className = 'scelte'; s.id = id + 'Scelte';
    r.type = 'button'; r.className = 'riga multi'; r.setAttribute('aria-expanded', 'false'); r.setAttribute('aria-controls', s.id);
    r.innerHTML = '<span class="ic" aria-hidden="true">' + (qui === 'zh' ? '中' : qui.toUpperCase()) + '</span><span>' + ora[3] + '</span><b>' + ora[2] + '</b>';
    var apri = function (si) { d.classList.toggle('aperto', si); r.setAttribute('aria-expanded', String(si)); };
    var voce = function (testo, attiva, fai, lingua, verso) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = testo; if (lingua && qui !== 'zh') b.lang = lingua === 'zh' ? 'zh-Hans' : lingua; b.setAttribute('aria-pressed', String(attiva));
      if (verso) b.addEventListener('pointerdown', function () { prepara(verso, true); });
      b.addEventListener('click', function () { if (verso && verso[0] !== qui) { b.classList.add('arriva'); b.setAttribute('aria-busy', 'true'); try { sessionStorage.setItem(CAMBIATA, String(Date.now())); } catch (e) { /* senza memoria resta la X */ } } fai(); }); s.appendChild(b);
    };
    voce(ora[4] + ' (' + telefono()[2] + ')', auto, function () { try { MEM.removeItem(CHIAVE); } catch (e) { /* */ } if (telefono()[0] === qui) rifai(); else vai(telefono()); }, '', telefono());
    L.forEach(function (l) { voce(l[2], !auto && l[0] === qui, function () { try { MEM.setItem(CHIAVE, l[0]); } catch (e) { /* senza memoria vale solo adesso */ } if (l[0] === qui) rifai(); else vai(l); }, l[0], l); });
    r.addEventListener('pointerdown', preparaTutte, { once: true }); r.addEventListener('click', function () { apri(!d.classList.contains('aperto')); if (d.classList.contains('aperto')) preparaTutte(); });
    d.appendChild(r); d.appendChild(s); prima.insertBefore(d, dopo);
  };
  var tutto = function () {
    var lista = document.getElementById('impList'), conta = document.getElementById('introConta');
    if (conta) metti('lingueInizio', conta.parentNode, conta.nextSibling);
    if (lista) metti('lingueImp', lista.parentNode, lista);
  };
  var rifai = function () { document.querySelectorAll('.lingue').forEach(function (d) { d.remove(); }); tutto(); };
  document.addEventListener('DOMContentLoaded', function () {
    var st = document.createElement('style');
    st.textContent = '.lingue button { animation:none !important; } .lingue .riga { width:100%; box-sizing:border-box; font-size:16px; gap:8px; margin:4px 0 6px; padding:5px 10px; min-height:44px; }' +
      ' .lingue .riga .ic { width:32px; height:32px; box-sizing:border-box; font-size:14px; font-weight:700; letter-spacing:0; } .lingue .riga span:nth-child(2) { flex:1 1 0; min-width:0; } .lingue .riga b { flex:0 0 auto; font-size:16px; padding:1px 10px; white-space:nowrap; border-radius:14px; }' +
      ' .lingue .scelte { display:none; grid-template-columns:1fr 1fr; gap:6px 8px; margin:2px 0 8px; } .lingue.aperto .scelte { display:grid; } .lingue .scelte button { width:auto; margin:0; padding:4px 8px; min-height:44px; font-family:inherit; font-weight:600; font-size:17px; line-height:1.15; }' +
      ' #ingSubito { position:absolute; margin:0; padding:0; min-height:0; z-index:2; animation:none !important; box-shadow:0 0 0 3px #FFE36B, 0 0 0 5px #16161D; }' +
      ' .lingue .scelte button:first-child { grid-column:1 / -1; } .lingue .scelte button[aria-pressed="true"] { background:#2E6A4E; color:#fff; } #lingueInizio { margin-top:10px; } .lingue .scelte button.arriva { background:#FFE36B !important; color:#1B2A4E !important; } .lingue .scelte button.arriva::after { content:" …"; }';
    document.head.appendChild(st); tutto(); appenaCambiata();
    /* i disegni già scaricati restano sul telefono: vedi sw.js */
    if (veloce && navigator.serviceWorker) window.addEventListener('load', function () { setTimeout(function () { var prima = !navigator.serviceWorker.controller; navigator.serviceWorker.register(base.replace(/da-capo\/$/, '') + 'sw.js').then(function () { return prima && navigator.serviceWorker.ready; }).then(function (r) { if (r && r.active) setTimeout(function () { r.active.postMessage({ tipo: 'prima', risorse: performance.getEntriesByType('resource').map(function (e) { return e.name; }) }); }, 2500); }).catch(function () { /* senza, si va come prima */ }); }, 1500); });
  });
})();
