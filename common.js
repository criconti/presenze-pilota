/* Schermata di avvio con l'icona (una volta per sessione, breve) */
(function () {
  if (document.body && document.body.classList.contains('schermo')) return;
  if (/schermo\.html/.test(location.pathname)) return;
  var prima = true;
  try { prima = !sessionStorage.getItem('p3_avvio'); sessionStorage.setItem('p3_avvio', '1'); } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '#avvio{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#F4F8F6;transition:opacity .45s ease}'
    + '#avvio.via{opacity:0;pointer-events:none}'
    + '#avvio img{width:84px;height:84px;border-radius:20px;box-shadow:0 10px 30px rgba(14,90,69,.28);animation:avvioResp 1.5s ease-in-out infinite}'
    + '#avvio b{font:700 1.15rem system-ui,sans-serif;color:#0E5A45;letter-spacing:.01em}'
    + '#avvio i{display:block;width:120px;height:3px;border-radius:3px;background:#D5E8DF;overflow:hidden;position:relative}'
    + '#avvio i::after{content:"";position:absolute;inset:0;width:40%;background:#1FA97A;border-radius:3px;animation:avvioBarra 1.1s ease-in-out infinite}'
    + '@keyframes avvioResp{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}'
    + '@keyframes avvioBarra{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}'
    + '@media (prefers-reduced-motion:reduce){#avvio img,#avvio i::after{animation:none}}';
  document.head.appendChild(st);
  var d = document.createElement('div');
  d.id = 'avvio'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<img src="favicon.svg" alt=""><b>Present3</b><i></i>';
  document.documentElement.appendChild(d);
  var t0 = Date.now(), minimo = prima ? 900 : 250, chiuso = false;
  function chiudi() {
    if (chiuso) return; chiuso = true;
    var resta = Math.max(0, minimo - (Date.now() - t0));
    setTimeout(function () { d.classList.add('via'); setTimeout(function () { d.remove(); }, 500); }, resta);
  }
  if (document.readyState === 'complete') chiudi(); else window.addEventListener('load', chiudi);
  setTimeout(chiudi, 4000);
})();
// Funzioni condivise dalle tre pagine
const sb = supabase.createClient(CONFIG.URL, CONFIG.KEY);
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = d => new Date(d).toLocaleString('it-IT', {day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});

// Intestazione con logo o segno + nome servizio + ente
function brand() {
  const h = $('#brand');
  if (!h) return;
  if (BRAND.colore) document.documentElement.style.setProperty('--verde', BRAND.colore);
  h.innerHTML = `<div class="brand-in">${BRAND.logo
      ? `<img class="brand-logo" src="${esc(BRAND.logo)}" alt="${esc(BRAND.ente || BRAND.nome)}">`
      : '<span class="brand-segno" aria-hidden="true"></span>'}
    <span class="brand-testo"><b>${esc(BRAND.nome).replace(/(\d)$/, '<span class="tre">$1</span>')}</b>${BRAND.ente ? `<small>${esc(BRAND.ente)}</small>` : ''}</span></div>`;
}
document.addEventListener('DOMContentLoaded', brand);

// Legge TUTTE le righe (Supabase ne restituisce al massimo 1000 per richiesta)
async function all(mk) {
  let out = [], from = 0;
  for (;;) {
    const { data, error } = await mk().range(from, from + 999);
    if (error) throw error;
    out = out.concat(data);
    if (data.length < 1000) break;
    from += 1000;
  }
  return out;
}

// Accesso con link via email; quando c'e' una sessione chiama onReady(session)
function avvia(el, onReady, nota = '') {
  let fatto = false;
  const go = s => { if (!fatto) { fatto = true; onReady(s); } };
  sb.auth.onAuthStateChange((ev, s) => { if (s && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) go(s); });
  sb.auth.getSession().then(({ data }) => { if (data.session) go(data.session); else mostraLogin(el, nota); });
}

function mostraLogin(el, nota) {
  el.innerHTML = `<div class="accesso"><h1>Entra con la tua email</h1>
    <p class="muted">${esc(nota || 'Ti mandiamo un link: aprilo e sei dentro, senza password.')}</p>
    <form id="lf" class="card"><div class="riga">
      <input type="email" id="le" placeholder="nome@email.it" autocomplete="email" required style="flex:1;min-width:220px">
      <button>Invia il link</button></div><div id="lm"></div></form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    const email = $('#le').value.trim();
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
    $('#lm').innerHTML = error
      ? `<div class="err"><b>Non riusciamo a inviare il link.</b> Riprova tra qualche minuto. <small>(${esc(error.message)})</small></div>`
      : `<div class="ok"><b>Link inviato.</b> Controlla la posta di ${esc(email)} e aprilo da questo dispositivo. Se non lo trovi, guarda nello spam.</div>`;
  };
}

function esci() { sb.auth.signOut().then(() => { location.href = location.pathname; }); }

// Piede di pagina con i dati del fornitore
function piede() {
  if (document.body.classList.contains('schermo') || typeof AZIENDA === 'undefined') return;
  const f = document.createElement('footer');
  f.className = 'piede-az';
  f.innerHTML = `<b>${esc(BRAND.nome)}</b> è un servizio di <b>${esc(AZIENDA.nome)}</b> · P.IVA ${esc(AZIENDA.piva)}<br>
    <a href="mailto:${esc(AZIENDA.email)}">${esc(AZIENDA.email)}</a> · <a href="tel:${esc(AZIENDA.tel.replace(/\s/g, ''))}">${esc(AZIENDA.tel)}</a>`;
  document.body.appendChild(f);
}
document.addEventListener('DOMContentLoaded', piede);
