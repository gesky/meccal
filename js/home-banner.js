// Banner de promoção da Home: lê o documento banners/home (editado no admin, menu Banner).
// Até dois banners só de imagem (mesma imagem no computador e no celular), com link opcional.
// Fica escondido se não existir, estiver desligado, vencido ou sem imagem.
document.addEventListener('DOMContentLoaded', function () {
  var sec = document.getElementById('promo-banner');
  var slot = document.getElementById('promo-slot');
  if (!sec || !slot) return;
  if (!window.MC || !MC.configured || !MC.db) return;

  // Só aceita http(s), mailto, tel, âncoras e caminhos do próprio site
  function safeLink(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^(#|\/|\.\/|\.\.\/)/.test(u) || /^[\w\-./]+\.html?(\?.*)?(#.*)?$/i.test(u)) return u;
    if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(u)) return 'https://' + u;
    return '';
  }
  function safeImg(u) {
    u = String(u || '').trim();
    return /^(data:image\/|https?:|img\/|\.\/|\/)/i.test(u) ? u : '';
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  // Dois banners, um embaixo do outro: documentos banners/home e banners/home2
  function render(d) {
    if (!d || d.ativo !== true) return;
    if (d.until && today() > d.until) return;
    var src = safeImg(d.imageUrl);
    if (!src) return;

    // Só imagem. Se houver link, a imagem inteira vira clicável.
    var link = safeLink(d.buttonUrl);
    var bar;
    if (link) {
      bar = el('a', 'promo-bar promo-link');
      bar.href = link;
      if (/^https?:/i.test(link) && link.indexOf(location.host) === -1) { bar.target = '_blank'; bar.rel = 'noopener'; }
    } else {
      bar = el('div', 'promo-bar');
    }
    var im = el('img', 'promo-img');
    im.src = src; im.alt = String(d.alt || 'Destaque Meccal'); im.decoding = 'async';
    bar.appendChild(im);
    slot.appendChild(bar);
    sec.style.display = '';
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add('in'); }); });
  }

  var col = MC.db.collection('banners');
  Promise.all(['home', 'home2'].map(function (id) {
    return col.doc(id).get().then(function (snap) { return snap.exists ? (snap.data() || {}) : null; })
      .catch(function (err) { console.error(err); return null; });
  })).then(function (docs) {
    docs.forEach(render);   // mantém a ordem: Banner 1 e depois Banner 2
  });
});
