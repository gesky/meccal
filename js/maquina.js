document.addEventListener('DOMContentLoaded', function () {
  var root = document.getElementById('md-root');
  if (!root) return;
  var wrap = root.querySelector('.wrap');

  var WHATSAPP_NUMBER = '5514997758195';
  var FAMILIA_LABEL = { 'metalurgia': 'Metalurgia', 'construcao-civil': 'Construção Civil', 'ambas': 'Metalurgia e Construção Civil' };
  var SELO_LABEL = { 'seminovo': 'Seminovo', 'promocao': 'Promoção' };
  var BACK = '<a class="md-back" href="maquinas.html">&larr; Todas as máquinas</a>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function whatsappLink(title) {
    var text = 'Olá, vi a ' + title + ' no site da Meccal e gostaria de mais informações.';
    return 'https://api.whatsapp.com/send?phone=' + WHATSAPP_NUMBER + '&text=' + encodeURIComponent(text);
  }

  function parseSpecs(raw) {
    if (!raw) return [];
    return raw.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (line) {
      var idx = line.indexOf(':');
      return idx === -1 ? { campo: '', valor: line } : { campo: line.slice(0, idx).trim(), valor: line.slice(idx + 1).trim() };
    });
  }

  // Uma linha de "mídias" vira um item da galeria: imagem, GIF, vídeo (arquivo) ou vídeo incorporado (YouTube/Vimeo)
  function parseMediaLine(url) {
    var u = url.trim();
    var yt = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/i);
    if (yt) return { type: 'embed', src: 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?rel=0', thumb: 'https://img.youtube.com/vi/' + yt[1] + '/mqdefault.jpg' };
    var vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    if (vm) return { type: 'embed', src: 'https://player.vimeo.com/video/' + vm[1], thumb: '' };
    if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(u)) return { type: 'video', src: u, thumb: '' };
    return { type: 'image', src: u, thumb: u };
  }

  function buildItems(m) {
    var items = [];
    if (m.imageUrl) items.push({ type: 'image', src: m.imageUrl, thumb: m.imageUrl });
    (Array.isArray(m.gallery) ? m.gallery : []).forEach(function (g) { if (g) items.push({ type: 'image', src: g, thumb: g }); });
    String(m.media || '').split('\n').forEach(function (l) { if (l.trim()) items.push(parseMediaLine(l)); });
    return items;
  }

  function stageHTML(it) {
    if (!it) return '<div class="ph" style="height:100%;"><span class="ph-icon">▢</span><span class="ph-label">Sem foto ainda</span></div>';
    if (it.type === 'embed') return '<iframe src="' + esc(it.src) + '" title="Vídeo da máquina" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
    if (it.type === 'video') return '<video src="' + esc(it.src) + '" controls playsinline preload="metadata"></video>';
    return '<img src="' + esc(it.src) + '" alt="">';
  }

  function thumbHTML(it, i) {
    var inner = it.thumb
      ? '<img src="' + esc(it.thumb) + '" alt="" loading="lazy">'
      : '<span class="md-thumb-fill"></span>';
    var play = (it.type === 'video' || it.type === 'embed') ? '<span class="md-play">&#9654;</span>' : '';
    return '<button type="button" class="md-thumb' + (i === 0 ? ' active' : '') + '" data-i="' + i + '" aria-label="Mídia ' + (i + 1) + '">' + inner + play + '</button>';
  }

  function relatedHTML(r) {
    var img = r.imageUrl ? '<img src="' + esc(r.imageUrl) + '" alt="' + esc(r.title) + '" loading="lazy">' : '<div class="ph" style="height:100%;"></div>';
    return '<a class="destaque-card maq-card" href="maquina.html?id=' + encodeURIComponent(r.id) + '">' +
      '<div class="destaque-media">' + img + '</div>' +
      '<div class="destaque-body"><h3>' + esc(r.title) + '</h3>' +
      '<div class="fam">' + esc(FAMILIA_LABEL[r.familia] || '') + (r.tipo ? ' · ' + esc(r.tipo) : '') + '</div>' +
      '<span class="destaque-cta">Ver máquina →</span></div></a>';
  }

  function notFound(msg) {
    wrap.innerHTML = BACK + '<p class="maq-empty">' + msg + '</p>';
  }

  function render(m, preview) {
    document.title = m.title + ' | Meccal';
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', m.excerpt || ('Detalhes e ficha técnica da ' + m.title + ', fabricada pela Meccal em Bauru/SP.'));

    var items = buildItems(m);
    var specs = parseSpecs(m.specs);
    var desc = String(m.description || '').split('\n').filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    var selo = m.selo ? '<span class="md-selo md-selo-' + (m.selo === 'promocao' ? 'promocao' : 'seminovo') + '">' + SELO_LABEL[m.selo] + '</span>' : '';

    wrap.innerHTML =
      BACK +
      (preview ? '<div class="md-preview">Pré-visualização: esta máquina está como "' + esc(m.status || 'rascunho') + '" e não aparece para os visitantes.</div>' : '') +
      '<div class="md-top">' +
        '<div class="md-gallery">' +
          '<div class="md-stage" id="md-stage">' + stageHTML(items[0]) + '</div>' +
          (items.length > 1 ? '<div class="md-thumbs" id="md-thumbs">' + items.map(thumbHTML).join('') + '</div>' : '') +
        '</div>' +
        '<div class="md-info">' +
          '<div class="md-fam">' + esc(FAMILIA_LABEL[m.familia] || '') + (m.tipo ? ' · ' + esc(m.tipo) : '') + selo + '</div>' +
          '<h1>' + esc(m.title) + '</h1>' +
          (m.excerpt ? '<p class="lead">' + esc(m.excerpt) + '</p>' : '') +
          '<a href="' + whatsappLink(m.title) + '" target="_blank" rel="noopener" class="btn btn-primary">Falar sobre esta máquina<svg class="wa-ico wa-ico--white" viewBox="0 0 682 682" aria-hidden="true"><path d="M567.2,113.9c-59.8-59.9-139.4-92.9-224.1-92.9C168.4,21,26.3,163.1,26.2,337.8c0,55.8,14.6,110.3,42.3,158.4l-44.9,164.2,168-44.1c46.3,25.2,98.4,38.5,151.4,38.6h.1c174.6,0,316.8-142.1,316.8-316.8,0-84.7-32.9-164.3-92.7-224.1ZM343,601.4h-.1c-47.3,0-93.6-12.7-134-36.7l-9.6-5.7-99.7,26.1,26.6-97.2-6.3-10c-26.4-41.9-40.3-90.4-40.3-140.1,0-145.2,118.2-263.3,263.4-263.3,70.3,0,136.5,27.4,186.2,77.2s77.1,115.9,77.1,186.3c0,145.2-118.2,263.3-263.3,263.3ZM487.5,404.1c-7.9-4-46.8-23.1-54.1-25.8-7.3-2.6-12.5-4-17.8,4-5.3,7.9-20.4,25.8-25.1,31-4.6,5.3-9.2,5.9-17.2,2-7.9-4-33.4-12.3-63.7-39.3-23.5-21-39.4-46.9-44-54.8-4.6-7.9,0-11.8,3.5-16.2,8.6-10.6,17.2-21.8,19.8-27.1,2.6-5.3,1.3-9.9-.7-13.9-2-4-17.8-42.9-24.4-58.8-6.4-15.4-13-13.3-17.8-13.6-4.6-.2-9.9-.3-15.2-.3s-13.9,2-21.1,9.9c-7.3,7.9-27.7,27.1-27.7,66s28.4,76.6,32.3,81.9,55.8,85.2,135.2,119.5c18.9,8.2,33.6,13,45.1,16.7,19,6,36.2,5.2,49.9,3.1,15.2-2.3,46.8-19.2,53.4-37.6,6.6-18.5,6.6-34.3,4.6-37.6-2-3.3-7.3-5.3-15.2-9.2Z"/></svg></a>' +
          (specs.length ? '<a href="#md-specs" class="md-anchor">Ver ficha técnica ↓</a>' : '') +
          '<p class="md-note">Fabricada em Bauru/SP, com atendimento direto da equipe Meccal.</p>' +
        '</div>' +
      '</div>' +
      ((desc || specs.length) ?
        '<div class="md-body">' +
          (desc ? '<div class="md-desc"><h2>Sobre a máquina</h2>' + desc + '</div>' : '') +
          (specs.length ? '<div class="md-specs-wrap" id="md-specs"><h2>Ficha técnica</h2><table class="maq-specs">' +
            specs.map(function (s) { return '<tr><td>' + esc(s.campo) + '</td><td>' + esc(s.valor) + '</td></tr>'; }).join('') +
          '</table></div>' : '') +
        '</div>' : '') +
      '<div class="md-related" id="md-related" style="display:none;"><h2>Outras máquinas</h2><div class="maq-grid" id="md-related-grid"></div></div>';

    // Galeria: troca da mídia principal
    var stage = document.getElementById('md-stage');
    var thumbs = document.getElementById('md-thumbs');
    if (thumbs) {
      thumbs.addEventListener('click', function (e) {
        var btn = e.target.closest('.md-thumb');
        if (!btn) return;
        thumbs.querySelectorAll('.md-thumb').forEach(function (t) { t.classList.remove('active'); });
        btn.classList.add('active');
        stage.innerHTML = stageHTML(items[+btn.dataset.i]);
      });
    }
    return m;
  }

  function loadRelated(m) {
    MC.db.collection('maquinas').where('status', '==', 'publicado').get().then(function (snap) {
      var list = [];
      snap.forEach(function (d) { if (d.id !== m.id) list.push(Object.assign({ id: d.id }, d.data())); });
      list.sort(function (a, b) {
        function score(x) { return (x.tipo && x.tipo === m.tipo ? 2 : 0) + (x.familia === m.familia || x.familia === 'ambas' || m.familia === 'ambas' ? 1 : 0); }
        return score(b) - score(a);
      });
      list = list.slice(0, 4);
      if (!list.length) return;
      document.getElementById('md-related-grid').innerHTML = list.map(relatedHTML).join('');
      document.getElementById('md-related').style.display = '';
    }).catch(function () {});
  }

  var id = new URLSearchParams(location.search).get('id');
  if (!id) { notFound('Máquina não encontrada. Veja o catálogo completo e escolha o modelo.'); return; }
  if (!window.MC || !MC.configured || !MC.db) { notFound('O catálogo online ainda está sendo montado. Fale com a gente pelo WhatsApp.'); return; }

  MC.db.collection('maquinas').doc(id).get().then(function (doc) {
    if (!doc.exists) { notFound('Máquina não encontrada. Veja o catálogo completo e escolha o modelo.'); return; }
    var m = Object.assign({ id: doc.id }, doc.data());
    if (m.status === 'publicado') { render(m, false); loadRelated(m); return; }
    // Rascunho/arquivada: só quem está logado no admin consegue pré-visualizar
    var shown = false;
    var done = function (user) {
      if (shown) return; shown = true;
      if (user) { render(m, true); } else { notFound('Máquina não encontrada. Veja o catálogo completo e escolha o modelo.'); }
    };
    if (MC.auth && MC.auth.onAuthStateChanged) { var off = MC.auth.onAuthStateChanged(function (u) { if (off) off(); done(u); }); }
    else done(null);
  }).catch(function (err) {
    notFound('Não foi possível carregar a máquina agora. Tenta de novo em instantes, ou fala com a gente pelo WhatsApp.');
    console.error(err);
  });
});
