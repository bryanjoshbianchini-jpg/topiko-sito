// Analisi gratuita: manda azienda, sito ed email al motore (valuta-worker).
// Il report lo prepara il team: dopo l'invio la pagina conferma soltanto che la richiesta è arrivata (04/12).
(() => {
  const box = document.querySelector('#valuta .vbox');
  const form = box && box.querySelector('form');
  if (!form) return;
  const stile = document.createElement('link');
  stile.rel = 'stylesheet'; stile.href = 'css/valuta.css?v=' + Date.now().toString().slice(0, 8);
  document.head.appendChild(stile);
  const MOTORE = /localhost|127\.0\.0\.1/.test(location.hostname) ? 'http://127.0.0.1:8788' : (window.TOPIKO_VALUTA || '');

  const [azienda, sito, email] = form.querySelectorAll('input[type=text], input[type=email]');
  const [privacy, marketing] = form.querySelectorAll('input[type=checkbox]');
  const esc = t => String(t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  // campo nascosto: lo compilano solo i bot
  const trappola = document.createElement('input');
  Object.assign(trappola, {type: 'text', name: 'sito_web', tabIndex: -1, autocomplete: 'off'});
  trappola.setAttribute('aria-hidden', 'true');
  trappola.style.cssText = 'position:absolute;left:-9999px';
  form.appendChild(trappola);
  const errore = document.createElement('p');
  errore.className = 'valuta-errore';
  form.appendChild(errore);
  const bottone = form.querySelector('button[type=submit], button:not([type])');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    errore.textContent = '';
    if (!privacy.checked) { errore.textContent = "Per ricevere l'analisi serve accettare l'informativa privacy."; return; }
    const prova = !MOTORE && !/(^|\.)topikolab\.it$/.test(location.hostname); // bozza: mostra il percorso senza inviare nulla
    if (!MOTORE && !prova) { errore.textContent = "L'analisi non è ancora attiva su questa pagina."; return; }

    // il dominio, per la conferma: "www.rossi.it/chi-siamo" diventa "rossi.it"
    const n = String(sito.value || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#\s]/)[0].toLowerCase();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(n)) { errore.textContent = "L'indirizzo non sembra giusto. Scrivi l'indirizzo del sito così: www.tuaazienda.it."; return; }
    const dati = {azienda: azienda.value, sito: sito.value, email: email.value, privacy: privacy.checked, marketing: marketing.checked, sito_web: trappola.value};

    const scritta = bottone.innerHTML;
    bottone.disabled = true; bottone.textContent = 'Invio in corso…';
    let d;
    try {
      if (prova) d = {sito: n};
      else {
        const r = await fetch(MOTORE, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(dati)});
        d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.errore || '');
      }
    } catch (x) {
      bottone.disabled = false; bottone.innerHTML = scritta;
      // se manca la rete il browser dà un messaggio in inglese: si mostra il nostro
      errore.textContent = (!(x instanceof TypeError) && x.message) || 'Qualcosa non ha funzionato, riprova tra poco.';
      return;
    }

    // il voto non si mostra: arriva per mail entro 24 ore
    form.innerHTML = `<div class="esito conferma">
      <h3>Il report di ${esc(d.sito || n)} è in cottura</h3>
      <p>Entro 24 ore te lo gusti nella tua mail: <b>${esc(dati.email)}</b>. Dentro trovi il voto e le prime cose da sistemare.</p>
      <p>Faremo gli straordinari per risponderti in fretta.</p>
      <p class="nota-conferma">Se non la trovi, guarda anche nella posta indesiderata.</p>
      <a class="btn btn-g" href="casi-studio.html">Intanto guarda i casi studio</a>
    </div>`;
  });
})();
