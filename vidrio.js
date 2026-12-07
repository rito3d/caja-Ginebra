/* Caja MMM · v2.9 «Vidrio lima»: barra lateral de vidrio, efectos de botones, «Deshacer» y filtro de fiados.
   Usa lo que ya tiene la app: $, db, verVista, pintarVender, pintarFiados, pendientes, aplicarTema, aviso,
   carrito, carritoA, extras, guardar, hoy, reiniciarCaja. No cambia cómo se guardan las ventas. */
(function () {
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc2 = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var COLORES = ['#d4f55c', '#f0a35c', '#8ec5ff', '#c9a7ff', '#ff8fa3', '#7fd6e6', '#f5c542'];

  /* ---------- barra lateral de vidrio ---------- */
  var lat = $('lat'), velo = $('veloLat'), gruposAbiertos = true;
  function vistaActual() { var b = document.querySelector('nav button.on'); return b ? b.dataset.v : 'vender'; }
  function pintarLat() {
    var v = vistaActual(), n = pendientes().length, grupos = db.grupos || [];
    var item = function (k, ico, txt, extra) { return '<button type="button" class="it' + (k === v ? ' on' : '') + '" data-v="' + k + '"><span class="ico">' + ico + '</span><span class="tx">' + txt + '</span>' + (extra || '') + '</button>'; };
    $('menuL').innerHTML =
      '<div class="grupoL">CAJA</div>' +
      item('vender', '💵', 'Vender', '<span class="pt"></span>') +
      item('fiados', '📝', 'Fiados', n ? '<span class="cn">' + n + '</span>' : '') +
      item('cierre', '🧾', 'Cierre') +
      '<div class="grupoL">IGLESIA</div>' +
      '<button type="button" class="it" data-abrir="1" aria-expanded="' + gruposAbiertos + '"><span class="ico">👥</span><span class="tx">Grupos de cocina</span>' +
      '<svg class="fl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 15 6-6 6 6"/></svg></button>' +
      '<div class="sub' + (gruposAbiertos ? '' : ' cerrado') + '"><div>' +
      (grupos.length ? grupos.map(function (g, i) { return '<button type="button" data-g="' + esc2(g) + '" class="' + (g === db.cfg.grupo ? 'on' : '') + '"><span class="p" style="background:' + COLORES[i % COLORES.length] + '"></span>' + esc2(g) + (g === db.cfg.grupo ? ' · hoy' : '') + '</button>'; }).join('')
        : '<div class="vacioL">Agrégalos en ⚙️ Ajustes</div>') + '</div></div>' +
      item('ajustes', '⚙️', 'Ajustes');
    $('latNombre').textContent = (db.cfg.nombre || 'MMM Ginebra') + ' · sin internet';
    $('latCajero').textContent = db.cfg.cajero || 'Sin responsable';
    $('latAv').textContent = (String(db.cfg.cajero || '?').replace(/^Hn[oa]\.?\s*/i, '')[0] || '?').toUpperCase();
    $('latDia').setAttribute('aria-pressed', document.documentElement.dataset.tema === 'blanco');
  }
  window.pintarLat = pintarLat;
  function abrirLat() { pintarLat(); lat.classList.add('ver'); velo.classList.add('ver'); lat.setAttribute('aria-hidden', 'false'); }
  function cerrarLat() { lat.classList.remove('ver'); velo.classList.remove('ver'); lat.setAttribute('aria-hidden', 'true'); }
  $('btnLat').onclick = abrirLat; $('cerrarLat').onclick = cerrarLat; velo.onclick = cerrarLat;
  $('menuL').onclick = function (e) {
    var g = e.target.closest('[data-g]');
    if (g) { // cambia el grupo de cocina del turno (lo mismo que elegirlo en el turno)
      $('tGrupo').value = g.dataset.g; $('tGrupo').onchange({ target: $('tGrupo') });
      pintarLat(); aviso('👥 Grupo de hoy: ' + g.dataset.g); return;
    }
    if (e.target.closest('[data-abrir]')) { gruposAbiertos = !gruposAbiertos; pintarLat(); return; }
    var b = e.target.closest('[data-v]'); if (b) { verVista(b.dataset.v); cerrarLat(); }
  };
  $('latBusca').onkeydown = function (e) {
    if (e.key !== 'Enter') return;
    verVista('fiados'); $('buscarFiado').value = $('latBusca').value; pintarFiados(); $('latBusca').value = ''; cerrarLat();
  };
  $('latDia').onclick = function () { $('btnTema').click(); setTimeout(pintarLat, 50); };
  lat.addEventListener('pointermove', function (e) {
    var r = lat.getBoundingClientRect(); lat.style.setProperty('--mx', (e.clientX - r.left) + 'px'); lat.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
  // cerrar deslizando hacia la izquierda
  (function () { var x0 = null;
    lat.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lat.addEventListener('touchmove', function (e) { if (x0 === null) return; var d = e.touches[0].clientX - x0; if (d < 0) { lat.style.transition = 'none'; lat.style.transform = 'translateX(' + d + 'px)'; } }, { passive: true });
    lat.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; lat.style.transition = ''; lat.style.transform = ''; x0 = null; if (d < -70) cerrarLat(); });
  })();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lat.classList.contains('ver')) cerrarLat(); });

  /* ---------- capa encima de un botón (para la onda y el brillo) ---------- */
  function capa(el, ms) {
    var r = el.getBoundingClientRect(), c = document.createElement('div');
    c.className = 'v-capa';
    c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;border-radius:' + getComputedStyle(el).borderRadius;
    document.body.appendChild(c); if (ms) setTimeout(function () { c.remove(); }, ms);
    return c;
  }
  // onda al tocar
  document.addEventListener('pointerdown', function (e) {
    if (quieto || e.button > 0) return;
    var el = e.target.closest('button, .prod, [role=button]');
    if (!el || el.disabled || el.classList.contains('btnReiniciar') || el.closest('.teclado')) return;
    var r = el.getBoundingClientRect(), s = Math.max(r.width, r.height), c = capa(el, 600), o = document.createElement('i');
    o.className = 'v-onda'; o.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    c.appendChild(o);
  }, true);
  // brillo en los botones de pago y en los principales
  document.addEventListener('click', function (e) {
    if (quieto) return;
    var el = e.target.closest('[data-pago], .efec, .tarj, .mixto, .fiado, .fab.activo, #fAplicar');
    if (!el || el.classList.contains('v-carga')) return;
    var c = capa(el, 650), b = document.createElement('i'); b.className = 'v-brillo'; c.appendChild(b);
  }, true);

  /* ---------- mantener apretado: 🔄 Reiniciar caja ---------- */
  document.querySelectorAll('.btnReiniciar').forEach(function (btn) {
    var dejar = false, tragar = false, raf = 0, t0 = 0, c = null, agua = null, DURA = 1000;
    btn.title = 'Mantén apretado para reiniciar la caja';
    function soltar() { cancelAnimationFrame(raf); raf = 0; if (c) { var cc = c; cc.style.transition = 'opacity .2s'; cc.style.opacity = '0'; setTimeout(function () { cc.remove(); }, 220); c = null; } }
    function paso(t) {
      var p = Math.min(1, (t - t0) / DURA); agua.style.height = (p * 115) + '%';
      if (p < 1) { raf = requestAnimationFrame(paso); return; }
      raf = 0; dejar = true; tragar = true; btn.click(); dejar = false; setTimeout(soltar, 150);
    }
    btn.addEventListener('pointerdown', function (e) {
      tragar = false; if (e.button > 0) return; e.preventDefault();
      soltar(); c = capa(btn); agua = document.createElement('i'); agua.className = 'v-agua'; c.appendChild(agua);
      var a = document.createElement('span'); a.className = 'v-aviso'; a.textContent = 'MANTÉN APRETADO'; c.appendChild(a);
      t0 = performance.now(); raf = requestAnimationFrame(paso);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { btn.addEventListener(ev, function () { if (raf) soltar(); }); });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    btn.addEventListener('click', function (e) {
      if (dejar) return;
      if (tragar && e.detail !== 0) { tragar = false; e.stopImmediatePropagation(); e.preventDefault(); return; }
      if (e.detail === 0) return; // con el teclado (Enter) sigue funcionando: igual pide confirmar
      e.stopImmediatePropagation(); e.preventDefault(); aviso('Mantén apretado el botón hasta que se llene');
    }, true);
  });

  /* ---------- botón → carga → ✔ ---------- */
  var OK = '<svg class="v-ok" viewBox="0 0 24 24" fill="none" stroke="#1b1f10" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>';
  function morph(btn, ms) {
    if (quieto || btn.classList.contains('v-morph')) return;
    var w = btn.style.width, h = btn.offsetHeight;
    btn.classList.add('v-morph'); btn.style.width = btn.offsetWidth + 'px'; void btn.offsetWidth;
    btn.classList.add('v-carga'); btn.style.width = h + 'px';
    var g = document.createElement('i'); g.className = 'v-gira'; btn.appendChild(g);
    setTimeout(function () {
      g.remove(); btn.classList.replace('v-carga', 'v-listo'); btn.insertAdjacentHTML('beforeend', OK);
      setTimeout(function () { var k = btn.querySelector('.v-ok'); if (k) k.remove(); btn.classList.remove('v-listo'); btn.style.width = w; setTimeout(function () { btn.classList.remove('v-morph'); }, 320); }, 900);
    }, ms || 650);
  }
  if ($('btnExport')) $('btnExport').addEventListener('click', function () { morph($('btnExport'), 700); });

  /* ---------- «Deshacer» ---------- */
  var fnD = null, tS = null;
  function conDeshacer(txt, fn) {
    clearTimeout(tS); var s = $('snack'); s.classList.remove('ver'); void s.offsetWidth;
    $('snackTxt').textContent = txt; fnD = fn; $('snackDeshacer').classList.toggle('oculto', !fn);
    s.classList.add('ver'); document.body.classList.add('consnack'); tS = setTimeout(ocultar, 6000);
  }
  function ocultar() { clearTimeout(tS); $('snack').classList.remove('ver'); document.body.classList.remove('consnack'); fnD = null; }
  $('snackDeshacer').onclick = function () { var f = fnD; ocultar(); if (f) f(); };
  window.conDeshacer = conDeshacer;
  // quitar un plato (− en la tarjeta o en el carrito) o vaciar el carrito: se puede deshacer
  var foto = function () { return JSON.stringify({ c: carrito, a: carritoA, x: extras }); };
  var cuenta = function () { return Object.values(carrito).reduce(function (s, n) { return s + n; }, 0) + Object.values(carritoA).reduce(function (s, n) { return s + n; }, 0) + extras.reduce(function (s, x) { return s + x.cant; }, 0); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.prod .menos, #carritoItems .qty button:first-child, #btnVaciar'); if (!b) return;
    var antes = foto(), nAntes = cuenta(), vaciar = b.id === 'btnVaciar';
    setTimeout(function () {
      if (foto() === antes) return;
      var quitados = nAntes - cuenta();
      conDeshacer(vaciar ? 'Carrito vacío' : 'Quitaste ' + quitados + ' plato' + (quitados === 1 ? '' : 's'), function () {
        var d = JSON.parse(antes); carrito = d.c; carritoA = d.a; extras = d.x; pintarVender(); aviso('↩ Volvió al carrito');
      });
    }, 0);
  }, true);

  /* ---------- filtrar fiados (hoja desde abajo) ---------- */
  var filtros = { grupo: [], cuando: [] }, borr = null;
  var CUANDO = ['Hoy', 'Esta semana', 'Más de 1 semana'];
  var dias = function (v) { return Math.floor((new Date(hoy() + 'T12:00') - new Date(v.fecha + 'T12:00')) / 864e5); };
  function pasa(v, F) {
    if (F.grupo.length && F.grupo.indexOf(v.grupo || 'Sin grupo') < 0) return false;
    if (F.cuando.length && !F.cuando.some(function (c) { var d = dias(v); return c === 'Hoy' ? d <= 0 : c === 'Esta semana' ? d <= 7 : d > 7; })) return false;
    return true;
  }
  window.pasaFiltroFiado = function (v) { return pasa(v, filtros); };
  var nF = function () { return filtros.grupo.length + filtros.cuando.length; };
  function pintarFiltrosAct() {
    var n = nF(); $('nFiltros').textContent = n; $('nFiltros').classList.toggle('oculto', !n); $('btnFiltrar').classList.toggle('on', n > 0);
    $('filtrosAct').innerHTML = ['grupo', 'cuando'].map(function (g) { return filtros[g].map(function (v) { return '<button type="button" data-g="' + g + '" data-v="' + esc2(v) + '">' + esc2(v) + ' ✕</button>'; }).join(''); }).join('');
  }
  function pintarHoja() {
    var grupos = (db.grupos || []).slice(); pendientes().forEach(function (v) { var g = v.grupo || 'Sin grupo'; if (grupos.indexOf(g) < 0) grupos.push(g); });
    var op = { grupo: grupos.length ? grupos : ['Sin grupo'], cuando: CUANDO };
    document.querySelectorAll('#mFiltro .chips').forEach(function (d) {
      var g = d.dataset.g; d.innerHTML = op[g].map(function (v) { return '<button type="button" data-v="' + esc2(v) + '" class="' + (borr[g].indexOf(v) >= 0 ? 'sel' : '') + '">' + esc2(v) + '</button>'; }).join('');
    });
    var gente = {}; pendientes().filter(function (v) { return pasa(v, borr); }).forEach(function (v) { gente[v.cliente] = 1; });
    var k = Object.keys(gente).length; $('fAplicar').textContent = k ? 'Ver ' + k + ' persona' + (k > 1 ? 's' : '') : 'Nadie coincide';
  }
  $('btnFiltrar').onclick = function () { borr = JSON.parse(JSON.stringify(filtros)); pintarHoja(); $('mFiltro').classList.add('ver'); };
  $('mFiltro').onclick = function (e) {
    if (e.target.id === 'mFiltro') return $('mFiltro').classList.remove('ver');
    var b = e.target.closest('.chips button'); if (!b) return;
    var g = b.parentElement.dataset.g, v = b.dataset.v, i = borr[g].indexOf(v);
    if (i >= 0) borr[g].splice(i, 1); else borr[g].push(v); pintarHoja();
  };
  $('fLimpiar').onclick = function () { borr = { grupo: [], cuando: [] }; pintarHoja(); };
  $('fAplicar').onclick = function () { filtros = borr; $('mFiltro').classList.remove('ver'); pintarFiltrosAct(); pintarFiados(); };
  $('filtrosAct').onclick = function (e) { var b = e.target.closest('[data-g]'); if (!b) return; var l = filtros[b.dataset.g]; l.splice(l.indexOf(b.dataset.v), 1); pintarFiltrosAct(); pintarFiados(); };
  pintarFiltrosAct();
})();
