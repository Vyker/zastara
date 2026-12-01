/* ZASTARA Stack Studio.
 * Product config: RINGS / EARRINGS / NECKLACES / BRACELETS arrays below — each piece:
 *   { id, name, sub, price, thumb, cut, worn, ar }  (price in AED, images in assets/img)
 * Stage geometry: GEO[cat] maps piece id -> { x, y, w, rot, zi } in the 1254px stage space;
 *   ear zones are slot -> {x, y} piercing positions. To add a product: append the piece
 *   object + a GEO placement entry (ear: assign it a compatible zone). */
/* ZASTARA Stack Studio engine — rings, necklaces, ears. Reuses site.js helpers ($, $all, norm, toast). */
(function () {
  'use strict';
  if (!document.getElementById('za-stage')) return;
  var CART = ['zastara', 'cart', 'v1'].join('_');
  var SAVED = ['zastara', 'saved', 'stacks', 'v1'].join('_');
  var AED = function (n) { return 'AED ' + n.toLocaleString('en-US'); };
  function toast(m) {
    var t = document.createElement('div');
    t.textContent = m;
    t.style.cssText = 'position:fixed;left:50%;bottom:92px;transform:translateX(-50%);background:#380622;color:#fff;padding:10px 18px;border-radius:2px;font:12px Inter,sans-serif;letter-spacing:.06em;z-index:9999;box-shadow:0 6px 24px rgba(0,0,0,.28);opacity:0;transition:opacity .3s;max-width:88vw;text-align:center;';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = '1'; });
    setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 400); }, 2200);
  }

  var RINGS = [
    { id: 'flat',worn: 'ring-worn-flat.png',     name: 'The Flat Edge Band',       sub: '2.4mm · Comfort-Fit',        price: 88,  cut: 'ring-5a2779b762f2d5c6.png', thumb: '5a2779b762f2d5c6.webp', ar: 0.604 },
    { id: 'marquise',worn: 'ring-worn-marquise.png', name: 'The Marquise Eternity',    sub: 'Marquise Moissanite',        price: 242, cut: 'ring-6dd96a90f0605e5a.png', thumb: '6dd96a90f0605e5a.webp', ar: 0.987 },
    { id: 'bloom',worn: 'ring-worn-bloom.png',    name: 'Marquise Bloom Eternity',  sub: 'Open Marquise Set',          price: 280, cut: 'ring-60fdf730eee34d01.png', thumb: '60fdf730eee34d01.webp', ar: 0.812 },
    { id: 'baguette',worn: 'ring-worn-baguette.png', name: 'Emerald Baguette Eternity',sub: 'Baguette Moissanite',        price: 280, cut: 'ring-ff34151e96c86cbd.png', thumb: 'ff34151e96c86cbd.webp', ar: 0.899 },
    { id: 'pear',worn: 'ring-worn-pear.png',     name: 'The Eternity Stack',       sub: 'Pear & Round Cluster',       price: 680, cut: 'ring-ca30676073a93fec.png', thumb: 'ca30676073a93fec.webp', ar: 0.878 }
  ];
  var NECKLACES = [ /* awaiting product photography — transparent PNGs, see ASSETS NEEDED */ ];
  var BRACELETS = [ /* awaiting product photography — transparent PNGs, see ASSETS NEEDED */ ];
  var NECK_PLACE = ['The Petit Tennis 40cm', 'The Station Necklace 45cm', 'The Ravenna Pendant 50cm', 'The Rivière 40cm'];
  var EARRINGS = [
    { id: 'stud',    name: 'Solstice Ball Stud',       price: 120, cut: 'cut-ballstud.png',    w: 0.045, slot: 'lobe1', rot: 0,  dy: 0 },
    { id: 'trio',    name: 'Stellar Trio Huggie',      price: 240, cut: 'cut-triohuggie.png',  w: 0.062, slot: 'lobe1', rot: 0,  dy: 0.012 },
    { id: 'star',    name: 'Star Cascade Drop Huggie', price: 260, cut: 'cut-starhuggie.png',  w: 0.05,  slot: 'lobe1', rot: 0,  dy: 0.055 },
    { id: 'crawler', name: 'Marquise Illusion Crawler',price: 380, cut: 'cut-crawler.png',     w: 0.105, slot: 'helix', rot: 12, dy: 0.01 }
  ];
  var GEO = {
    ring:      { base: 'assets/img/studio-hand-clean.webp', alt: 'Hand preview', cx: 0.502, cy: 0.44,  kx: 0.0094, ky: 0.044, rot: 11, rw: 0.127, max: 5, ratio: '6 / 7', squash: 0.42 },
    necklace:  { base: 'assets/img/studio-neck-clean.webp',   alt: 'Neck preview',         cx: 0.475, cy: 0.715, kx: 0.004, ky: 0.075, rot: 0,   rw: 0.52,  max: 4, ratio: '4 / 5' },
    bracelet:  { base: 'assets/img/bracelet-stack.webp',   alt: 'Wrist preview',          cx: 0.50,  cy: 0.55,  kx: 0.006, ky: 0.06,  rot: 0,   rw: 0.42,  max: 4, ratio: '4 / 5' },
    ear:       { base: 'assets/img/studio-ear-clean.webp',    alt: 'Ear preview',          slots: {
        lobe1:   { x: 0.632, y: 0.78,  rot: 0,   w: 0.05,  label: 'First Lobe' },
        lobe2:   { x: 0.617, y: 0.665, rot: -6,  w: 0.05,  label: 'Second Lobe' },
        lobe3:   { x: 0.601, y: 0.555, rot: -12, w: 0.05,  label: 'Third Lobe' },
        helix:   { x: 0.548, y: 0.44,  rot: 10,  w: 0.105, label: 'Helix / Crawler' }
      }, max: 4, ratio: '16 / 9' }
  };
  var SIZES = [5, 6, 7, 8, 9];
  var PRESETS = [
    { name: 'Minimal Duo',      ids: ['flat', 'marquise'] },
    { name: 'The Infinite Stack', ids: ['flat', 'marquise', 'bloom'] },
    { name: 'Statement Stack',  ids: ['bloom', 'baguette', 'pear'] }
  ];

  var state = {
    cat: 'ring',
    ring: { items: [{ id: 'marquise' }, { id: 'bloom' }, { id: 'flat' }], size: 7, view: 'model', mirrored: false },
    necklace: { items: [], size: null, view: 'model', mirrored: false },
    bracelet: { items: [], size: null, view: 'model', mirrored: false },
    ear: { items: {}, view: 'model', mirrored: false } /* slot -> id */
  };

  var stage = document.getElementById('za-stage');
  /* My Stack drawer (A&M-style summary panel) */
  var drawer = document.createElement('div');
  drawer.id = 'za-drawer';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.style.cssText = 'position:fixed;top:0;right:0;bottom:0;width:min(380px,92vw);background:#fff;z-index:9990;box-shadow:-12px 0 40px rgba(42,22,32,.18);transform:translateX(102%);transition:transform .35s cubic-bezier(.2,.7,.3,1);display:flex;flex-direction:column;font-family:Inter,sans-serif;';
  drawer.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #efe9e5">' +
    '<p style="font-family:&quot;EB Garamond&quot;,serif;font-size:20px;color:#380622;letter-spacing:.04em">My Stack</p>' +
    '<button id="za-drawer-x" aria-label="Close stack panel" style="width:32px;height:32px;border:none;background:#f4efec;color:#380622;border-radius:2px;cursor:pointer"><span class="material-symbols-outlined" style="font-size:18px">close</span></button></div>' +
    '<div id="za-drawer-body" style="flex:1;overflow:auto;padding:8px 20px"></div>' +
    '<div style="border-top:1px solid #efe9e5;padding:16px 20px">' +
    '<div style="display:flex;justify-content:space-between;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#7c6a72;margin-bottom:2px"><span>Total</span><span id="za-drawer-total">AED 0</span></div>' +
    '<p style="font-size:10px;color:#a09a97;margin-bottom:10px">Incl. 5% VAT · updates live as you edit</p>' +
    '<button id="za-drawer-bag" style="width:100%;padding:13px 0;background:#380622;color:#fff;border:none;font-size:11px;letter-spacing:.2em;text-transform:uppercase;cursor:pointer;border-radius:2px">Add to bag</button>' +
    '<button id="za-drawer-save" style="width:100%;margin-top:8px;padding:11px 0;background:transparent;color:#380622;border:1px solid rgba(56,6,34,.4);font-size:11px;letter-spacing:.2em;text-transform:uppercase;cursor:pointer;border-radius:2px">Save for later</button></div>';
  document.body.appendChild(drawer);
  var scrim = document.createElement('div');
  scrim.style.cssText = 'position:fixed;inset:0;background:rgba(26,28,26,.35);z-index:9989;opacity:0;pointer-events:none;transition:opacity .3s';
  document.body.appendChild(scrim);
  function drawerOpen(on) {
    drawer.style.transform = on ? 'translateX(0)' : 'translateX(102%)';
    drawer.setAttribute('aria-hidden', on ? 'false' : 'true');
    scrim.style.opacity = on ? '1' : '0';
    scrim.style.pointerEvents = on ? 'auto' : 'none';
    if (on) renderDrawer();
  }
  scrim.addEventListener('click', function () { drawerOpen(false); });
  document.getElementById('za-drawer-x').addEventListener('click', function () { drawerOpen(false); });
  function renderDrawer() {
    var list = currentList().filter(Boolean), html = '';
    if (!list.length) html = '<p style="font-size:12px;color:#a09a97;font-style:italic;padding:18px 0">Nothing yet — tap a position on the photo to curate your stack.</p>';
    list.forEach(function (l, i) {
      html += '<div style="display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #f4efec">' +
        '<img src="assets/img/' + (l.p.thumb || l.p.cut) + '" style="width:52px;height:52px;object-fit:contain;background:#eef3f9;border-radius:2px" alt="">' +
        '<div style="flex:1;min-width:0"><p style="font-size:13px;color:#211d1f;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + l.p.name + '</p>' +
        '<p style="font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#7c6a72;margin:2px 0">' + (l.variant || '') + '</p>' +
        '<p style="font-size:12px;color:#380622;margin:0;font-weight:600">' + AED(l.p.price) + '</p></div>' +
        '<button class="za-drawermv" data-i="' + i + '" data-dir="-1" title="Move up" style="width:28px;height:28px;border:none;background:#f4efec;color:#380622;cursor:pointer;border-radius:2px' + ((state.cat === 'ear' || i === 0) ? ';visibility:hidden' : '') + '"><span class="material-symbols-outlined" style="font-size:15px">keyboard_arrow_up</span></button>' +
        '<button class="za-drawermv" data-i="' + i + '" data-dir="1" title="Move down" style="width:28px;height:28px;border:none;background:#f4efec;color:#380622;cursor:pointer;border-radius:2px' + ((state.cat === 'ear' || i === list.length - 1) ? ';visibility:hidden' : '') + '"><span class="material-symbols-outlined" style="font-size:15px">keyboard_arrow_down</span></button>' +
        '<button class="za-drawerx" data-i="' + i + '" title="Remove" style="width:28px;height:28px;border:none;background:#fff;color:#b0453d;cursor:pointer;border-radius:2px"><span class="material-symbols-outlined" style="font-size:15px">delete</span></button></div>';
    });
    document.getElementById('za-drawer-body').innerHTML = html;
    var tot = list.reduce(function (a, l) { return a + l.p.price; }, 0);
    if (state.cat === 'ring' && list.length >= 3) tot = Math.round(tot * 0.9);
    document.getElementById('za-drawer-total').textContent = AED(tot);
    document.getElementById('za-drawer-bag').textContent = list.length ? 'Add to bag — ' + AED(tot) : 'Add to bag';
  }
  drawer.addEventListener('click', function (e) {
    var mv = e.target.closest && e.target.closest('.za-drawermv');
    var rm = e.target.closest && e.target.closest('.za-drawerx');
    if (mv) {
      var i = +mv.getAttribute('data-i'), d = +mv.getAttribute('data-dir');
      var a = cat().items, j = i + d;
      if (j < 0 || j >= a.length) return;
      var t = a[i]; a[i] = a[j]; a[j] = t;
      render(); renderDrawer();
      toast(d === -1 ? 'Moved up in stack' : 'Moved down in stack');
    } else if (rm) {
      var k = +rm.getAttribute('data-i');
      if (state.cat === 'ear') { var slots = Object.keys(cat().items); delete cat().items[slots[k]]; }
      else cat().items.splice(k, 1);
      toast('Removed from stack');
      render(); renderDrawer();
    } else if (e.target.closest && e.target.closest('#za-drawer-bag')) { addToBag(); renderDrawer(); }
    else if (e.target.closest && e.target.closest('#za-drawer-save')) { saveStack(); }
  });
  var baseImg = document.getElementById('za-base');
  var itemsLayer = document.getElementById('za-items');
  (function () {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.innerHTML = '<defs><filter id="za-band" x="-20%" y="-20%" width="140%" height="140%">' +
      '<feMorphology operator="dilate" radius="2" in="SourceGraphic" result="th"/>' +
      '<feGaussianBlur in="th" stdDeviation="0.35"/></filter></defs>';
    document.body.appendChild(svg);
  })();
  var slotsLayer = document.getElementById('za-slots-ui');

  function cfg() { return GEO[state.cat]; }
  function cat() { return state[state.cat]; }
  function find(id) {
    var src = state.cat === 'ring' ? RINGS : state.cat === 'ear' ? EARRINGS : state.cat === 'bracelet' ? BRACELETS : NECKLACES;
    for (var i = 0; i < src.length; i++) if (src[i].id === id) return src[i];
    return null;
  }
  function geom() {
    var rw = baseImg.clientWidth, rh = baseImg.clientHeight;
    var nw = baseImg.naturalWidth || 100, nh = baseImg.naturalHeight || 100;
    var s = Math.max(rw / nw, rh / nh);
    return { x: (rw - nw * s) / 2, y: (rh - nh * s) / 2, w: nw * s, h: nh * s };
  }
  function mirrorX(x) { return cat().mirrored ? 1 - x : x; }

  /* ---------- renderers ---------- */
  function itemHtml(p, px, py, wpx, rot, zi, extra, clip, img, filt) {
    return '<img src="assets/img/' + (img || p.cut) + '" alt="' + p.name + '" style="position:absolute;left:' +
      px.toFixed(1) + 'px;top:' + py.toFixed(1) + 'px;width:' + wpx.toFixed(1) +
      'px;transform:translate(-50%,-50%) rotate(' + rot.toFixed(1) + 'deg)' + (extra || '') + ';filter:' + (filt || 'url(#za-band) drop-shadow(0 6px 9px rgba(30,4,20,.45))') + ';z-index:' +
      zi + ';' + (clip || '') + 'transition:left .35s ease,top .35s ease;cursor:pointer" title="' + p.name + '" draggable="false">';
  }
  function renderStacked() {
    var g = geom(), c = cfg(), n = cat().items.length, html = '', half = (n - 1) / 2;
    cat().items.forEach(function (it, i) {
      var p = find(it.id); if (!p) return;
      var k = half - i; /* i=0 (top of list) sits highest: knuckle / shortest chain */
      var cx = mirrorX(c.cx + k * c.kx);
      var cy = c.cy - k * c.ky;
      var wFrac = c.rw;
      if (state.cat === 'necklace') wFrac = c.rw * (1 + (half - i) * 0.14);
      var rot = 0, extra = '', clip = '', py = g.y + cy * g.h, img = '', filt = '';
      if (state.cat === 'ring') {
        /* Horseshoe sprite: the product ring flattened to a worn ellipse with the
           top window cut out — the finger passes through the opening and the band
           wraps around in front and at the sides (occlusion baked into the sprite). */
        var sc = 1 + 0.04 * k;              /* knuckle side slightly larger */
        wFrac = c.rw;                       /* band spans ~1.2 finger widths */
        extra = ' scale(' + sc.toFixed(3) + ')';
        img = p.worn || '';
        filt = 'drop-shadow(0 5px 5px rgba(50,25,15,.4))';
        rot = c.rot + k * 1.2;              /* bands tilt with the finger, slight fan */
      }
      html += itemHtml(p, g.x + cx * g.w, py, wFrac * g.w, rot, 10 + i, extra, clip, img, filt);
    });
    itemsLayer.innerHTML = html;
  }
  function renderEars() {
    var g = geom(), s = GEO.ear.slots, html = '';
    Object.keys(s).forEach(function (slot) {
      var d = s[slot], it = cat().items[slot];
      var hx = g.x + mirrorX(d.x) * g.w, hy = g.y + d.y * g.h;
      if (it) {
        var p = find(it);
        if (p) {
          var irot = (p.rot || 0) * (cat().mirrored ? -1 : 1);
          html += itemHtml(p, hx, hy + (p.dy || 0) * g.h, p.w * g.w, irot, 10);
        }
      }
      html += '<button class="za-hot" data-slot="' + slot + '" aria-label="Piercing: ' + d.label + '" title="' + d.label + '" style="position:absolute;left:' +
        hx.toFixed(1) + 'px;top:' + hy.toFixed(1) +
        'px;width:30px;height:30px;transform:translate(-50%,-50%);border-radius:9999px;border:1.5px dashed ' +
        (it ? 'transparent' : 'rgba(56,6,34,.35)') + ';background:rgba(255,255,255,.12);backdrop-filter:blur(1px);' +
        ';cursor:pointer;z-index:20;"></button>';
    });
    itemsLayer.innerHTML = html;
  }
  function renderProductView() {
    var list = state.cat === 'ear'
      ? Object.keys(cat().items).map(function (k) { return { p: find(cat().items[k]), tag: GEO.ear.slots[k].label }; })
      : cat().items.map(function (it) { return { p: find(it.id), tag: '' }; });
    var html = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:4%;background:linear-gradient(160deg,#ffffff 0%,#eef3f9 55%,#d7e3ef 100%);">';
    var shown = list.filter(function (l) { return l.p; });
    if (!shown.length) html += '<div style="font-family:Inter,sans-serif;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#7c6a72;">No pieces yet — select to the right</div>';
    shown.forEach(function (l) {
      html += '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;max-width:26%;">' +
        '<img src="assets/img/' + l.p.cut + '" alt="' + l.p.name + '" style="max-height:52%;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 10px 16px rgba(30,4,20,.18));">' +
        '<span style="font-family:Inter,sans-serif;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#380622;text-align:center;">' + l.p.name + (l.tag ? ' · ' + l.tag : '') + '</span></div>';
    });
    itemsLayer.innerHTML = html + '</div>';
  }
  function syncPanels() {
    var ep = document.getElementById('ear-panel'), rp = document.getElementById('ring-panel');
    if (!ep || !rp) return;
    var ear = state.cat === 'ear';
    ep.style.display = ear ? '' : 'none';
    rp.style.display = ear ? 'none' : '';
    document.querySelectorAll('.za-cat').forEach(function (o) {
      var on = o.getAttribute('data-cat') === state.cat;
      o.classList.toggle('bg-primary', on); o.classList.toggle('text-on-primary', on);
      o.classList.toggle('bg-surface-container', !on); o.classList.toggle('text-secondary', !on);
      o.classList.toggle('hover:text-primary', !on);
      o.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function render() {
    syncPanels();
    if (state.cat === 'ear') return;
    var c = cfg();
    stage.style.aspectRatio = c.ratio;
    if (cat().view === 'product') {
      baseImg.style.visibility = 'hidden';
      renderProductView();
    } else {
      baseImg.style.visibility = 'visible';
      if (baseImg.getAttribute('data-src') !== c.base) {
        baseImg.setAttribute('data-src', c.base);
        baseImg.src = c.base;
      }
      baseImg.style.transform = cat().mirrored ? 'scaleX(-1)' : '';
      if (state.cat === 'ear') renderEars(); else renderStacked();
    }
    renderSlots(); renderShelf(); renderSummary();
    var hint = document.getElementById('za-hint');
    if (hint) hint.style.display = (currentList().filter(Boolean).length ? 'none' : 'flex');
    document.querySelectorAll('#za-sizes [data-size]').forEach(function (o) {
      var on = +o.getAttribute('data-size') === cat().size;
      o.classList.toggle('bg-primary', on); o.classList.toggle('text-on-primary', on);
    });
  }

  /* ---------- slots list (arrows, remove, replace, size) ---------- */
  function renderSlots() {
    var el = document.getElementById('za-slots');
    if (!el) return;
    if (state.cat === 'ear') {
      var rows = [];
      Object.keys(GEO.ear.slots).forEach(function (slot) {
        var d = GEO.ear.slots[slot], it = cat().items[slot], p = it ? find(it) : null;
        rows.push('<div class="flex items-center justify-between gap-2 py-2 border-b border-[#efe9e5]"><div class="flex items-center gap-3 min-w-0">' +
          '<span class="font-label-specs text-label-specs text-secondary w-24 shrink-0 uppercase">' + d.label + '</span>' +
          (p ? '<img src="assets/img/' + p.cut + '" class="w-8 h-8 object-contain shrink-0" alt=""><div class="min-w-0"><p class="font-body-md text-[13px] truncate">' + p.name + '</p><p class="font-label-specs text-label-specs text-primary">' + AED(p.price) + '</p></div>'
             : '<span class="font-body-sm text-[12px] text-outline italic">Empty — tap the ear or choose below</span>') +
          '</div><div class="flex gap-1 shrink-0">' +
          '<button class="za-slot-edit za-ic" data-slot="' + slot + '" data-mode="choose" aria-label="Choose earring" title="Choose / replace"><span class="material-symbols-outlined text-[16px]">' + (p ? 'swap_horiz' : 'add') + '</span></button>' +
          (p ? '<button class="za-slot-edit za-ic" data-slot="' + slot + '" data-mode="clear" aria-label="Remove earring" title="Remove"><span class="material-symbols-outlined text-[16px]">close</span></button>' : '') +
          '</div></div>');
      });
      el.innerHTML = rows.join('');
      return;
    }
    var n = cat().items.length;
    if (!n) { el.innerHTML = '<p class="font-body-sm text-[13px] text-outline italic py-4">Your ' + (state.cat === 'ring' ? 'ring ' : state.cat === 'bracelet' ? 'bracelet ' : 'necklace ') + 'stack is empty — add pieces below.</p>'; return; }
    el.innerHTML = cat().items.map(function (it, i) {
      var p = find(it.id); if (!p) return '';
      return '<div class="flex items-center justify-between gap-2 py-2 border-b border-[#efe9e5]"><div class="flex items-center gap-3 min-w-0">' +
        '<span class="font-label-specs text-label-specs text-secondary w-7 shrink-0">L' + (n - i) + '</span>' +
        '<img src="assets/img/' + p.thumb + '" class="w-9 h-9 object-cover rounded-full shrink-0" alt="">' +
        '<div class="min-w-0"><p class="font-body-md text-[13px] truncate">' + p.name + '</p><p class="font-label-specs text-label-specs text-primary">' + AED(p.price) + (state.cat === 'ring' ? ' · Size ' + cat().size : '') + '</p></div></div>' +
        '<div class="flex gap-1 shrink-0">' +
        '<button class="za-move za-ic" data-i="' + i + '" data-dir="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '><span class="material-symbols-outlined text-[16px]">keyboard_arrow_up</span></button>' +
        '<button class="za-move za-ic" data-i="' + i + '" data-dir="1" aria-label="Move down"' + (i === n - 1 ? ' disabled' : '') + '><span class="material-symbols-outlined text-[16px]">keyboard_arrow_down</span></button>' +
        '<button class="za-remove za-ic" data-i="' + i + '" aria-label="Remove"><span class="material-symbols-outlined text-[16px]">close</span></button>' +
        '</div></div>';
    }).join('');
  }
  if (!EARRINGS[0].thumb2) EARRINGS.forEach(function (e) { e.thumb2 = function () { return e.cut; }; });

  /* ---------- shelf ---------- */
  function soonCard(what) {
    return '<article class="border border-dashed border-[#d8d0cc] bg-white p-4 flex gap-4 items-center">' +
      '<div class="w-20 h-20 shrink-0 flex items-center justify-center bg-[#faf9f6]"><span class="material-symbols-outlined text-[26px] text-outline">link</span></div>' +
      '<div class="flex-1 min-w-0"><h3 class="font-title-editorial text-[15px] text-primary uppercase tracking-wider">' + what + ' Pieces</h3>' +
      '<p class="font-body-sm text-[12px] text-secondary mt-1">Being curated in 925 sterling silver — arriving soon.</p></div>' +
      '<div class="shrink-0"><button class="za-soon za-wired border border-primary/30 text-secondary px-4 py-2 font-label-caps text-[10px] uppercase tracking-[0.2em]" aria-disabled="true">Coming soon</button></div></article>';
  }
  function renderShelf() {
    var el = document.getElementById('za-shelf');
    var ttl = document.getElementById('za-shelf-title');
    if (state.cat === 'necklace' && !NECKLACES.length) {
      if (ttl) ttl.textContent = 'Choose Pieces';
      el.innerHTML = soonCard('Necklace');
      return;
    }
    if (state.cat === 'bracelet' && !BRACELETS.length) {
      if (ttl) ttl.textContent = 'Choose Pieces';
      el.innerHTML = soonCard('Bracelet');
      return;
    }
    var src = state.cat === 'ring' ? RINGS : state.cat === 'bracelet' ? BRACELETS : NECKLACES;
    if (ttl) ttl.textContent = 'Choose Pieces · ' + cat().items.length + '/' + cfg().max;
    el.innerHTML = src.map(function (p) {
      var inStack = cat().items.some(function (it) { return it.id === p.id; });
      return '<article class="border bg-white p-4 flex gap-4 items-center" style="border-color:' + (inStack ? '#380622' : '#e8e2df') + '">' +
        '<img src="assets/img/' + (p.thumb || p.cut) + '" alt="' + p.name + '" class="w-20 h-20 shrink-0" style="object-fit:contain">' +
        '<div class="flex-1 min-w-0"><h3 class="font-title-editorial text-[15px] text-primary uppercase tracking-wider">' + p.name + '</h3>' +
        '<p class="font-label-specs text-label-specs text-secondary uppercase mt-1">925 Sterling Silver</p>' +
        '<p class="font-body-md text-[14px] text-primary font-medium mt-1">' + AED(p.price) + '</p></div>' +
        '<div class="shrink-0"><button class="za-tog-piece za-wired border px-4 py-2 font-label-caps text-[10px] uppercase tracking-[0.2em] transition-colors ' +
        (inStack ? 'bg-primary text-on-primary border-primary' : 'border-primary/50 text-primary hover:bg-primary hover:text-on-primary') +
        '" data-id="' + p.id + '">' + (inStack ? 'On' : 'Try on') + '</button></div></article>';
    }).join('');
  }

  /* ---------- summary + commerce ---------- */
  function currentList() {
    if (state.cat === 'ring') return cat().items.map(function (it) { var p = find(it.id); return p ? { p: p, variant: 'Ring size ' + cat().size } : null; });
    if (state.cat === 'necklace') return cat().items.map(function (it) { var p = find(it.id); return p ? { p: p, variant: p.length || '45cm' } : null; });
    return Object.keys(cat().items).map(function (slot) { var p = find(cat().items[slot]); return p ? { p: p, variant: GEO.ear.slots[slot].label } : null; });
  }
  function renderSummary() {
    var list = currentList().filter(Boolean);
    var total = list.reduce(function (s, l) { return s + l.p.price; }, 0);
    var label = list.length + ' on · ' + AED(total);
    var cnt = document.getElementById('za-count'); if (cnt) cnt.textContent = label;
    var ons = document.getElementById('za-onsel'); if (ons) ons.textContent = label;
    var btn = document.getElementById('add-stack-to-bag');
    if (btn) btn.classList.toggle('opacity-40', !list.length);
  }
  function addToBag() {
    var list = currentList().filter(Boolean);
    if (!list.length) { toast('Add at least one piece to your stack'); return; }
    var cart = [];
    try { cart = JSON.parse(localStorage.getItem(CART) || '[]') || []; } catch (e) { cart = []; }
    list.forEach(function (l) {
      cart.push({ id: l.p.id + '-' + (l.variant || 'std'), name: l.p.name, price: l.p.price, qty: 1, variant: l.variant, stack: state.cat, img: 'assets/img/' + (l.p.thumb || l.p.cut) });
    });
    localStorage.setItem(CART, JSON.stringify(cart));
    var badges = document.querySelectorAll('header button[aria-label*="Cart" i] span.absolute, nav .absolute.rounded-full, [data-cart-count]');
    badges.forEach(function (b) { b.textContent = cart.length > 9 ? '9+' : cart.length; });
    toast('Stack added to your bag — ' + list.length + ' pieces');
  }
  function saveStack() {
    if (state.cat === 'necklace' || state.cat === 'bracelet') { toast(state.cat === 'bracelet' ? 'Bracelet pieces are coming soon' : 'Necklace pieces are coming soon'); return; }
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(SAVED) || '[]') || []; } catch (e) { saved = []; }
    saved.push({ cat: state.cat, items: state.cat === 'ear' ? cat().items : cat().items.map(function (i) { return i.id; }), size: cat().size, ts: Date.now() });
    localStorage.setItem(SAVED, JSON.stringify(saved));
    toast('Stack saved to your account device');
  }
  function shareStack() {
    var payload = state.cat === 'ear' ? { c: state.cat, i: cat().items } : { c: state.cat, i: cat().items.map(function (i) { return i.id; }), s: cat().size };
    var url = location.origin + location.pathname + '?stack=' + btoa(encodeURIComponent(JSON.stringify(payload)));
    var done = function () { toast('Shareable stack link copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { prompt('Copy your stack link', url); });
    else prompt('Copy your stack link', url);
  }
  function loadFromUrl() {
    var m = location.search.match(/[?&]stack=([^&]+)/); if (!m) return;
    try {
      var d = JSON.parse(decodeURIComponent(atob(m[1])));
      if (!d || !GEO[d.c]) return;
      state.cat = d.c === 'ear' ? 'ear' : d.c;
      if (d.c === 'ear') cat().items = d.i || {};
      else { cat().items = (d.i || []).map(function (id) { return { id: id }; }); if (d.s) cat().size = d.s; }
      toast('Loading shared stack');
    } catch (e) { /* ignore malformed */ }
  }

  /* ---------- events ---------- */
  function bind() {
    var od = document.getElementById('za-open-drawer');
    if (od) od.addEventListener('click', function () { drawerOpen(true); });
    var clr = document.getElementById('za-clear');
    if (clr) clr.addEventListener('click', function () { if (!cat().items.length) { toast('Stack is already empty'); return; } cat().items = []; toast('Stack cleared'); render(); });
    ['za-mirror', 'za-view-model', 'za-view-product', 'za-save', 'za-share', 'add-stack-to-bag'].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.classList.add('za-wired');
    });
    document.querySelectorAll('.za-cat').forEach(function (b) { b.classList.add('za-wired'); });
    document.querySelectorAll('.za-preset').forEach(function (b) { b.classList.add('za-wired'); });
    document.querySelectorAll('.za-cat').forEach(function (b) {
      b.addEventListener('click', function () {
        state.cat = b.getAttribute('data-cat');
        document.querySelectorAll('.za-cat').forEach(function (o) {
          var on = o === b;
          o.className = o.className.replace(/bg-primary text-on-primary|bg-\[#d7e3ef\]\/\[0\.35\] text-primary/g, '').trim();
          if (on) o.classList.add('bg-primary', 'text-on-primary'); else o.classList.add('bg-surface-container', 'text-secondary');
        });
        var mir0 = document.getElementById('za-mirror'); if (mir0) mir0.style.display = 'none';
        var sz0 = document.getElementById('za-sizes'); if (sz0) sz0.style.display = state.cat === 'ring' ? '' : 'none';
        render();
      });
    });
    var vmb = document.getElementById('za-view-model'), vpb = document.getElementById('za-view-product');
    if (vmb) vmb.addEventListener('click', function () { setView('model'); });
    if (vpb) vpb.addEventListener('click', function () { setView('product'); });
    function setView(v) {
      if (cat().view === v) { toast(v === 'model' ? 'Already on model preview' : 'Already in product view'); return; }
      cat().view = v;
      if (vmb) vmb.classList.toggle('bg-primary', v === 'model');
      if (vmb) vmb.classList.toggle('text-on-primary', v === 'model');
      if (vpb) vpb.classList.toggle('bg-primary', v === 'product');
      if (vpb) vpb.classList.toggle('text-on-primary', v === 'product');
      render();
    }
    var slotsEl = document.getElementById('za-slots');
    if (slotsEl) slotsEl.addEventListener('click', function (e) {
      var mv = e.target.closest && e.target.closest('.za-move');
      var rm = e.target.closest && e.target.closest('.za-remove');
      var ed = e.target.closest && e.target.closest('.za-slot-edit');
      if (mv && !mv.disabled) {
        var i = +mv.getAttribute('data-i'), d = +mv.getAttribute('data-dir');
        var a = cat().items, j = i + d;
        if (j < 0 || j >= a.length) return;
        var t = a[i]; a[i] = a[j]; a[j] = t;
        toast(d === -1 ? 'Moved up in stack' : 'Moved down in stack');
        render();
      } else if (rm) {
        cat().items.splice(+rm.getAttribute('data-i'), 1);
        toast('Removed from stack'); render();
      } else if (ed) {
        var slot = ed.getAttribute('data-slot'), mode = ed.getAttribute('data-mode');
        if (mode === 'clear') { delete cat().items[slot]; toast('Earring removed'); render(); }
        else openPicker(slot);
      }
    });
  var picker = null;
  function openPicker(slot) {
    closePicker();
    picker = document.createElement('div');
    picker.style.cssText = 'position:fixed;left:0;right:0;bottom:90px;z-index:9999;padding:0 16px;';
    picker.innerHTML = '<div class="mx-auto max-w-md bg-white rounded-sm shadow-2xl border border-[#e8e2df] p-4">' +
      '<div class="flex items-center justify-between mb-3"><p class="font-label-caps text-label-caps tracking-widest uppercase text-primary">' + (GEO.ear.slots[slot] || {}).label + '</p>' +
      '<button class="za-ic" id="za-picker-x" aria-label="Close"><span class="material-symbols-outlined text-[18px]">close</span></button></div>' +
      '<div class="grid grid-cols-2 gap-2">' + EARRINGS.map(function (p) {
        return '<button class="za-pick border border-[#e8e2df] hover:border-primary rounded-sm p-2 flex items-center gap-2 text-left" data-id="' + p.id + '"><img src="assets/img/' + p.cut + '" class="w-10 h-10 object-contain shrink-0" alt=""><span class="min-w-0"><span class="block font-body-md text-[12px] truncate">' + p.name + '</span><span class="block font-label-specs text-label-specs text-primary">' + AED(p.price) + '</span></span></button>';
      }).join('') + '</div></div>';
    document.body.appendChild(picker);
    picker.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('#za-picker-x')) { closePicker(); return; }
      var b = e.target.closest && e.target.closest('.za-pick');
      if (b) { cat().items[slot] = b.getAttribute('data-id'); toast('Placed on ' + (GEO.ear.slots[slot] || {}).label.toLowerCase()); closePicker(); render(); }
    });
  }
  function closePicker() { if (picker) { picker.remove(); picker = null; } }
  document.getElementById('za-items').addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('.za-hot');
    if (h) { openPicker(h.getAttribute('data-slot')); return; }
    var im = e.target.closest && e.target.closest('img');
    if (im) { drawerOpen(true); toast('Editing: ' + (im.alt || 'piece')); }
  });
  document.getElementById('za-shelf').addEventListener('click', function (e) {
    var soon = e.target.closest && e.target.closest('.za-soon');
    if (soon) { toast('Coming soon — launching at 25% off'); return; }
    var tg = e.target.closest && e.target.closest('.za-tog-piece');
    if (tg) {
      var tid = tg.getAttribute('data-id');
      var ti = -1;
      cat().items.forEach(function (it, k) { if (it.id === tid) ti = k; });
      if (ti >= 0) { cat().items.splice(ti, 1); toast('Removed from stack'); render(); return; }
      if (cat().items.length >= cfg().max) { toast(cfg().max + ' pieces maximum'); return; }
      cat().items.unshift({ id: tid, size: cat().size });
      toast('Added to your stack');
      render(); return;
    }
    var b = e.target.closest && e.target.closest('.za-add');
    if (!b) return;
    var id = b.getAttribute('data-id');
    if (state.cat === 'necklace') { toast('Necklace photography is on its way'); return; }
    if (state.cat === 'ear') {
      var free = null; Object.keys(GEO.ear.slots).forEach(function (s) { if (!cat().items[s] && !free) free = s; });
      var p = find(id);
      if (p && GEO.ear.slots[p.slot] && !cat().items[p.slot]) free = p.slot;
      if (!free) { toast('All piercing positions are taken'); return; }
      cat().items[free] = id;
      toast('Added to ' + GEO.ear.slots[free].label.toLowerCase()); render(); return;
    }
    var c = cfg();
    if (cat().items.length >= c.max) { toast(c.max + (state.cat === 'ring' ? ' rings' : state.cat === 'bracelet' ? ' bracelets' : ' necklaces') + ' maximum'); return; }
    if (cat().items.some(function (it) { return it.id === id; })) { toast('Already in your stack — tap it in the list to rearrange'); return; }
    cat().items.unshift({ id: id });
    toast(find(id).name + ' added to stack'); render();
  });
  document.getElementById('za-sizes').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-size]');
    if (!b) return;
    cat().size = +b.getAttribute('data-size');
    document.querySelectorAll('#za-sizes [data-size]').forEach(function (o) {
      o.classList.toggle('bg-primary', o === b); o.classList.toggle('text-on-primary', o === b);
    });
    render();
  });
  document.querySelectorAll('.za-preset').forEach(function (b) {
    b.addEventListener('click', function () {
      var pr = PRESETS[+b.getAttribute('data-i')];
      state.cat = 'ring';
      document.querySelectorAll('.za-cat').forEach(function (o) {
        var on = o.getAttribute('data-cat') === 'ring';
        o.classList.toggle('bg-primary', on); o.classList.toggle('text-on-primary', on);
        o.classList.toggle('bg-surface-container', !on); o.classList.toggle('text-secondary', !on);
      o.classList.toggle('hover:text-primary', !on);
      });
      var mir2 = document.getElementById('za-mirror'); if (mir2) mir2.style.display = 'none';
      var sz2 = document.getElementById('za-sizes'); if (sz2) sz2.style.display = '';
      cat().items = pr.ids.map(function (id) { return { id: id }; });
      cat().view = 'model';
      toast(pr.name + ' loaded — make it yours');
      render();
    });
  });
  document.getElementById('add-stack-to-bag').addEventListener('click', addToBag);
  var sv = document.getElementById('za-save'); if (sv) sv.addEventListener('click', saveStack);
  var sh = document.getElementById('za-share'); if (sh) sh.addEventListener('click', shareStack);
  window.addEventListener('resize', render);
  baseImg.addEventListener('load', render);
  }

  /* ---- Stage 3: undo / save / share ---- */
  var ZA_HIST = {};
  (function () {
    var _r = render;
    render = function () {
      try {
        if (!window.__zaNoHist) {
          var c = state.cat, h = ZA_HIST[c] || (ZA_HIST[c] = {});
          var s = JSON.stringify(cat().items);
          if (h.last !== s) { h.prev = h.last; h.last = s; }
        }
      } catch (e) {}
      _r();
    };
  })();
  function zaUndo() {
    var h = ZA_HIST[state.cat];
    if (!h || !h.prev) { toast('Nothing to undo'); return; }
    window.__zaNoHist = true;
    cat().items = JSON.parse(h.prev);
    var t = h.last; h.last = h.prev; h.prev = t;
    window.__zaNoHist = false;
    render();
    toast('Undone');
  }
  function zaSave() {
    try {
      var l = JSON.parse(localStorage.getItem('zastara_saved_v1') || '[]');
      l.push({ c: state.cat, i: cat().items, s: cat().size || null, ts: Date.now() });
      localStorage.setItem('zastara_saved_v1', JSON.stringify(l));
      toast('Stack saved on this device');
    } catch (e) { toast('Could not save stack'); }
  }
  function zaShare() {
    var url = location.origin + location.pathname + '?stack=' + btoa(JSON.stringify({ c: state.cat, i: (state.cat === 'ear' ? cat().items : cat().items.map(function (x) { return x.id; })) }));
    if (navigator.share) { navigator.share({ title: 'My ZASTARA stack', url: url }).catch(function () {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(url).then(function () { toast('Stack link copied'); }, function () { toast(url); }); }
    else toast('Sharing not available');
  }
  (function () {
    var anchor = document.getElementById('za-clear') || document.getElementById('add-stack-to-bag');
    if (anchor) {
      anchor.insertAdjacentHTML('afterend', '<div class="flex items-center justify-center gap-6 mt-3 pb-1 font-label-specs text-[10px] uppercase tracking-[0.14em] text-secondary"><button class="za-util-undo flex items-center gap-1 hover:text-primary min-h-[28px] py-1 active:scale-95 transition-all"><span class="material-symbols-outlined text-[14px]">undo</span>Undo</button><button class="za-util-save flex items-center gap-1 hover:text-primary min-h-[28px] py-1 active:scale-95 transition-all"><span class="material-symbols-outlined text-[14px]">bookmark</span>Save</button><button class="za-util-share flex items-center gap-1 hover:text-primary min-h-[28px] py-1 active:scale-95 transition-all"><span class="material-symbols-outlined text-[14px]">share</span>Share</button></div>');
      anchor.parentNode.querySelector('.za-util-undo').addEventListener('click', zaUndo);
      anchor.parentNode.querySelector('.za-util-save').addEventListener('click', zaSave);
      anchor.parentNode.querySelector('.za-util-share').addEventListener('click', zaShare);
    }
  })();

  loadFromUrl();
  var HASH2CAT = { '#ears': 'ear', '#rings': 'ring', '#necklaces': 'necklace', '#bracelets': 'bracelet' };
  if (HASH2CAT[location.hash]) state.cat = HASH2CAT[location.hash];
  bind();
  render();
})();
