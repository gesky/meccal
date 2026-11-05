document.addEventListener('DOMContentLoaded', function () {
  var grid = document.getElementById('prod-grid');
  var filtersWrap = document.getElementById('prod-filters');
  var searchInput = document.getElementById('prod-search');
  if (!grid) return;

  var WHATSAPP_NUMBER = '5514997758382';
  var all = [];
  var currentCat = '';

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function whatsappLink(p) {
    var text = 'Olá, vi a peça ' + p.title +
      (p.codigo ? ' (cód. ' + p.codigo + ')' : '') +
      (p.compat ? ', compatível com ' + p.compat + ',' : '') +
      ' no site da Meccal e gostaria de um orçamento.';
    return 'https://api.whatsapp.com/send?phone=' + WHATSAPP_NUMBER + '&text=' + encodeURIComponent(text);
  }

  function cardHTML(p) {
    var img = p.imageUrl
      ? '<img src="' + escHtml(p.imageUrl) + '" alt="' + escHtml(p.title) + '" loading="lazy">'
      : '<div class="ph" style="height:100%;"><span class="ph-icon">▢</span><span class="ph-label">Sem foto ainda</span></div>';
    return (
      '<button type="button" class="destaque-card maq-card prod-card" data-id="' + escHtml(p.id) + '">' +
        '<div class="destaque-media">' + img + '</div>' +
        '<div class="destaque-body">' +
          (p.codigo ? '<div class="prod-code">Cód. ' + escHtml(p.codigo) + '</div>' : '') +
          '<h3>' + escHtml(p.title) + '</h3>' +
          (p.categoria ? '<div class="fam">' + escHtml(p.categoria) + '</div>' : '') +
          '<span class="destaque-cta">Ver peça →</span>' +
        '</div>' +
      '</button>'
    );
  }

  /* ---------- Card de detalhe (modal) ---------- */
  var overlay = null, lastFocus = null;

  function buildOverlay() {
    overlay = document.createElement('div');
    overlay.className = 'pm-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Detalhes da peça');
    overlay.innerHTML = '<div class="pm-box"></div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal(); });
  }

  function openModal(p) {
    if (!overlay) buildOverlay();
    lastFocus = document.activeElement;
    var img = p.imageUrl
      ? '<img src="' + escHtml(p.imageUrl) + '" alt="' + escHtml(p.title) + '">'
      : '<div class="ph" style="height:100%;"><span class="ph-icon">▢</span><span class="ph-label">Sem foto ainda</span></div>';
    var compat = (p.compat || '').split('/').map(function (c) { return c.trim(); }).filter(Boolean);
    overlay.querySelector('.pm-box').innerHTML =
      '<button type="button" class="pm-close" aria-label="Fechar">×</button>' +
      '<div class="pm-media">' + img + '</div>' +
      '<div class="pm-info">' +
        (p.categoria ? '<div class="pm-cat">' + escHtml(p.categoria) + '</div>' : '') +
        '<h2>' + escHtml(p.title) + '</h2>' +
        (p.codigo ? '<div class="pm-code">Código <b>' + escHtml(p.codigo) + '</b></div>' : '') +
        (compat.length ? '<div class="pm-label">Compatível com</div><div class="pm-chips">' +
          compat.map(function (c) { return '<span>' + escHtml(c) + '</span>'; }).join('') + '</div>' : '') +
        (p.description ? '<p class="pm-desc">' + escHtml(p.description) + '</p>' : '') +
        '<a class="btn btn-primary btn-sm" href="' + whatsappLink(p) + '" target="_blank" rel="noopener">Pedir orçamento no WhatsApp<svg class="wa-ico wa-ico--white" viewBox="0 0 682 682" aria-hidden="true"><path d="M567.2,113.9c-59.8-59.9-139.4-92.9-224.1-92.9C168.4,21,26.3,163.1,26.2,337.8c0,55.8,14.6,110.3,42.3,158.4l-44.9,164.2,168-44.1c46.3,25.2,98.4,38.5,151.4,38.6h.1c174.6,0,316.8-142.1,316.8-316.8,0-84.7-32.9-164.3-92.7-224.1ZM343,601.4h-.1c-47.3,0-93.6-12.7-134-36.7l-9.6-5.7-99.7,26.1,26.6-97.2-6.3-10c-26.4-41.9-40.3-90.4-40.3-140.1,0-145.2,118.2-263.3,263.4-263.3,70.3,0,136.5,27.4,186.2,77.2s77.1,115.9,77.1,186.3c0,145.2-118.2,263.3-263.3,263.3ZM487.5,404.1c-7.9-4-46.8-23.1-54.1-25.8-7.3-2.6-12.5-4-17.8,4-5.3,7.9-20.4,25.8-25.1,31-4.6,5.3-9.2,5.9-17.2,2-7.9-4-33.4-12.3-63.7-39.3-23.5-21-39.4-46.9-44-54.8-4.6-7.9,0-11.8,3.5-16.2,8.6-10.6,17.2-21.8,19.8-27.1,2.6-5.3,1.3-9.9-.7-13.9-2-4-17.8-42.9-24.4-58.8-6.4-15.4-13-13.3-17.8-13.6-4.6-.2-9.9-.3-15.2-.3s-13.9,2-21.1,9.9c-7.3,7.9-27.7,27.1-27.7,66s28.4,76.6,32.3,81.9,55.8,85.2,135.2,119.5c18.9,8.2,33.6,13,45.1,16.7,19,6,36.2,5.2,49.9,3.1,15.2-2.3,46.8-19.2,53.4-37.6,6.6-18.5,6.6-34.3,4.6-37.6-2-3.3-7.3-5.3-15.2-9.2Z"/></svg></a>' +
        '<div class="pm-note">Atendimento direto com a equipe da Meccal.</div>' +
      '</div>';
    overlay.querySelector('.pm-close').addEventListener('click', closeModal);
    overlay.classList.add('open');
    document.body.classList.add('nav-locked');
    overlay.querySelector('.pm-close').focus();
    try { history.replaceState(null, '', '#' + encodeURIComponent(p.id)); } catch (e) {}
  }

  function closeModal() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.classList.remove('nav-locked');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.prod-card');
    if (!card) return;
    var p = all.filter(function (x) { return x.id === card.dataset.id; })[0];
    if (p) openModal(p);
  });

  function renderFilters() {
    if (!filtersWrap) return;
    var cats = [];
    all.forEach(function (p) { if (p.categoria && cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    cats.sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
    if (cats.length < 2) { filtersWrap.style.display = 'none'; return; }
    filtersWrap.style.display = '';
    filtersWrap.innerHTML = ['<button class="maq-filter' + (currentCat === '' ? ' active' : '') + '" data-cat="">Todas</button>']
      .concat(cats.map(function (c) {
        return '<button class="maq-filter' + (currentCat === c ? ' active' : '') + '" data-cat="' + escHtml(c) + '">' + escHtml(c) + '</button>';
      })).join('');
    filtersWrap.querySelectorAll('.maq-filter').forEach(function (btn) {
      btn.addEventListener('click', function () { currentCat = btn.dataset.cat; renderFilters(); renderGrid(); });
    });
  }

  function renderGrid() {
    var q = norm(searchInput && searchInput.value);
    var list = all.filter(function (p) {
      if (currentCat && p.categoria !== currentCat) return false;
      if (!q) return true;
      return norm([p.title, p.codigo, p.compat, p.categoria, p.description].join(' ')).indexOf(q) !== -1;
    });
    if (!list.length) {
      grid.innerHTML = '<p class="maq-empty">' + (all.length
        ? 'Nenhuma peça encontrada para essa busca. Fale com a gente pelo WhatsApp que a equipe indica a peça certa.'
        : 'Em breve a lista de peças estará aqui. Enquanto isso, fale com a gente pelo WhatsApp que a equipe indica a peça certa.') + '</p>';
      return;
    }
    grid.innerHTML = list.map(cardHTML).join('');
  }

  if (searchInput) searchInput.addEventListener('input', renderGrid);

  if (!window.MC || !MC.configured || !MC.db) {
    grid.innerHTML = '<p class="maq-empty">O catálogo de peças ainda está sendo montado. Fale com a gente pelo WhatsApp que a equipe indica a peça certa.</p>';
    return;
  }

  MC.db.collection('produtos')
    .where('status', '==', 'publicado')
    .get()
    .then(function (snap) {
      all = [];
      snap.forEach(function (doc) { all.push(Object.assign({ id: doc.id }, doc.data())); });
      all.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'pt-BR', { numeric: true }); });
      renderFilters();
      renderGrid();
      var h = decodeURIComponent((location.hash || '').slice(1));
      var hp = h && all.filter(function (x) { return x.id === h; })[0];
      if (hp) openModal(hp);
    })
    .catch(function (err) {
      grid.innerHTML = '<p class="maq-empty">Não foi possível carregar as peças agora. Tenta de novo em instantes, ou fala com a gente pelo WhatsApp.</p>';
      console.error(err);
    });
});
