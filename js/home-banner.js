// Banner de promoção da Home: lê o documento banners/home (editado no admin, menu Banner).
// Fica escondido se não existir, estiver desligado, vencido ou sem conteúdo.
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

  MC.db.collection('banners').doc('home').get().then(function (snap) {
    if (!snap.exists) return;
    var d = snap.data() || {};
    if (d.ativo !== true) return;
    if (d.until && today() > d.until) return;

    var img = safeImg(d.imageUrl), imgM = safeImg(d.imageMobileUrl);
    var title = String(d.title || '').trim(), sub = String(d.subtitle || '').trim();
    if (!img && !title && !sub) return;

    var tone = (img && d.textTone === 'escuro') ? 'escuro' : 'claro';
    var bar = el('div', 'promo-bar promo-' + tone + (img ? '' : ' promo-noimg') + (imgM ? ' has-mimg' : ''));

    if (img) { var i1 = el('img', 'promo-img promo-img-d'); i1.src = img; i1.alt = ''; i1.decoding = 'async'; bar.appendChild(i1); }
    if (imgM) { var i2 = el('img', 'promo-img promo-img-m'); i2.src = imgM; i2.alt = ''; i2.decoding = 'async'; bar.appendChild(i2); }
    bar.appendChild(el('div', 'promo-ov'));

    var txt = el('div', 'promo-txt');
    if (title) txt.appendChild(el('div', 'promo-title', title));
    if (sub) txt.appendChild(el('p', 'promo-sub', sub));
    bar.appendChild(txt);

    var link = safeLink(d.buttonUrl), label = String(d.buttonText || '').trim();
    if (link && label) {
      var a = el('a', 'btn btn-primary btn-sm promo-btn', label);
      a.href = link;
      if (/^https?:/i.test(link) && link.indexOf(location.host) === -1) { a.target = '_blank'; a.rel = 'noopener'; }
      bar.appendChild(a);
    }

    slot.appendChild(bar);
    sec.style.display = '';
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add('in'); }); });
  }).catch(function (err) { console.error(err); });
});
