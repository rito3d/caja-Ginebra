/* Caja MMM · v3.0 «Tablero»: banner «Plato del día», «Caja de hoy», categorías con iconos,
   barra lateral fija y panel de pedido en tableta/PC. Usa lo que ya tiene la app; no cambia las ventas. */
(function () {
  var R = document.documentElement, ancho = matchMedia('(min-width: 980px)');
  var e2 = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sinTrato = function (n) { return String(n || '').replace(/^Hn[oa]\.?\s*/i, '').trim(); };

  /* ---------- cabecera: buscador, ⚙️ y avatar ---------- */
  var hdr = document.querySelector('header');
  var busca = document.createElement('label'); busca.className = 'tbBusca';
  busca.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Buscar quién debe…" aria-label="Buscar quién debe">';
  var aj = document.createElement('button'); aj.type = 'button'; aj.className = 'tbIco'; aj.setAttribute('aria-label', 'Ajustes'); aj.textContent = '⚙️';
  var av = document.createElement('div'); av.className = 'tbAv'; av.setAttribute('aria-hidden', 'true');
  hdr.insertBefore(busca, $('btnTema')); hdr.append(aj, av);
  busca.querySelector('input').onkeydown = function (e) {
    if (e.key !== 'Enter') return;
    verVista('fiados'); $('buscarFiado').value = this.value; pintarFiados(); this.value = '';
  };
  aj.onclick = function () { verVista('ajustes'); };

  /* ---------- arriba de «Vender» ---------- */
  var top = document.createElement('div'); top.className = 'tbTop'; top.id = 'tbTop';
  var cats = document.createElement('div'); cats.className = 'tbCats'; cats.id = 'tbCats';
  var catTit = document.createElement('div'); catTit.className = 'tbCatTit'; catTit.innerHTML = '<b>Categorías</b>';
  var sv = $('v-vender'), primerBloque = $('listaMenus').parentElement;
  sv.insertBefore(top, sv.firstChild);
  sv.insertBefore(catTit, primerBloque); sv.insertBefore(cats, primerBloque);
  $('nMenus').previousElementSibling.textContent = 'Platos de hoy';

  function fotoHTML(m, grande) { return m.foto ? '<img src="' + m.foto + '" alt="">' : emojiDe(m.nombre); }
  window.fotoHTML = fotoHTML;

  function pintarTop() {
    var m = db.menus[0], d = datosCierre(hoy()), n = pendientes().length, listo = turnoListo();
    var html = '';
    if (m) html += '<div class="tbBanner" role="button" tabindex="0" aria-label="Añadir ' + e2(m.nombre) + '"><div style="position:relative;z-index:1">' +
      '<span class="tag">' + e2(db.cfg.nombre || 'MMM Ginebra') + '</span><h2>Plato<span>del día</span></h2>' +
      '<div class="nom">' + e2(m.nombre) + '</div><div class="pz"><b>' + dinero(m.precio) + '</b><button type="button">＋ Añadir</button></div></div>' +
      '<div class="ft">' + fotoHTML(m) + '</div></div>';
    html += '<div class="tbLado"><div class="tbSaldo"><div class="s"><small>Caja de hoy</small><b>' + dinero(d.cobrado) + '</b></div>' +
      '<button type="button" data-ir="fiados"><i>📝</i>Fiados' + (n ? ' (' + n + ')' : '') + '</button><button type="button" data-ir="cierre"><i>🧾</i>Cierre</button></div>' +
      (listo ? '<div class="tbTurno"><small>Turno de hoy</small><b>👥 ' + e2(db.cfg.grupo || 'Sin grupo') + '</b><p>' + d.ventasDia.length + ' venta' + (d.ventasDia.length === 1 ? '' : 's') + '</p><div class="bt"><button type="button" class="p" data-ir="cierre">Ver cierre</button><button type="button" class="o" data-ir="ajustes">Cambiar turno</button></div></div>' : '') +
      '</div>';
    top.innerHTML = html;
    var b = top.querySelector('.tbBanner');
    if (b) b.onclick = function () { carrito[m.id] = (carrito[m.id] || 0) + 1; tocado = m.id + 'm'; pintarVender(); aviso('＋ ' + m.nombre); };
    top.querySelectorAll('[data-ir]').forEach(function (x) { x.onclick = function (e) { e.stopPropagation(); verVista(x.dataset.ir); }; });

    var ac = acompHoy().length;
    cats.innerHTML = [['menus', '🍛', 'Platos'], ['acomp', '🍟', 'Acomp.' + (ac ? ' ' + ac : '')], ['otro', '🏷️', 'Otro precio'], ['ventas', '🧾', 'Ventas hoy'], ['fiados', '📝', 'Fiados']]
      .map(function (c, i) { return '<button type="button" data-c="' + c[0] + '" class="' + (i === 0 ? 'on' : '') + '"><i>' + c[1] + '</i>' + c[2] + '</button>'; }).join('');

    // cabecera: «Hola, …» y avatar
    var nom = sinTrato(db.cfg.cajero);
    $('hNombre').textContent = nom ? 'Hola, ' + nom.split(' ')[0] : (db.cfg.nombre || 'MMM Ginebra');
    $('hFecha').textContent = (nom ? (db.cfg.nombre || 'MMM Ginebra') + ' · ' : '') + new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
    av.textContent = (nom[0] || '⛪').toUpperCase();
    var at = $('hAtiende');
    if (!at) { at = document.createElement('small'); at.id = 'hAtiende'; at.className = 'hAtiende'; $('hFecha').after(at); }
    at.textContent = db.cfg.cajero ? '👤 Atiende: ' + db.cfg.cajero : '';
    at.style.display = db.cfg.cajero ? '' : 'none';
    pintarPromo();
  }
  cats.onclick = function (e) {
    var b = e.target.closest('[data-c]'); if (!b) return;
    cats.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    var c = b.dataset.c, ir = function (el) { if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    if (c === 'menus') ir($('listaMenus').previousElementSibling);
    if (c === 'acomp') { if (db.cfg.acompOculto) $('btnAcompAj').click(); else ir($('secAcomp')); }
    if (c === 'otro') $('btnOtro').click();
    if (c === 'ventas') ir($('ventasHoy').parentElement);
    if (c === 'fiados') verVista('fiados');
  };

  /* ---------- tarjeta morada al pie de la barra lateral ---------- */
  var promo = document.createElement('div'); promo.className = 'tbPromo';
  $('lat').insertBefore(promo, $('lat').querySelector('.noche'));
  function pintarPromo() {
    promo.innerHTML = '<div class="b">' + e2(db.cfg.nombre || 'MMM Ginebra') + '</div><small>Caja de la iglesia · funciona sin internet</small>' +
      (db.cfg.grupo ? '<span class="gr">👥 ' + e2(db.cfg.grupo) + '</span>' : '');
  }

  /* ---------- panel de pedido: vacío ---------- */
  var hoja = $('mCarrito').querySelector('.hoja'), vacio = document.createElement('div'); vacio.id = 'tbVacio';
  vacio.innerHTML = '<i>🍽️</i>Toca un plato para empezar el pedido';
  hoja.querySelector('h3').textContent = '🧾 Pedido';
  hoja.insertBefore(vacio, hoja.querySelector('h3').nextSibling);

  /* ---------- engancharse a las funciones de la app ---------- */
  var _pv = pintarVender;
  pintarVender = function () { _pv.apply(this, arguments); pintarTop(); $('mCarrito').classList.toggle('tb-vacio', !totalCarrito()); };
  var _vv = verVista;
  verVista = function (v) { _vv.apply(this, arguments); document.body.classList.toggle('tb-vender', v === 'vender'); if (window.pintarLat && ancho.matches) pintarLat(); };
  var _ac = abrirCarrito;
  abrirCarrito = function () { if (ancho.matches) return totalCarrito() ? null : aviso('Toca un menú para añadirlo'); _ac.apply(this, arguments); };
  $('fab').onclick = function () { abrirCarrito(); };

  function modo() {
    R.classList.toggle('tb-ancho', ancho.matches);
    $('lat').setAttribute('aria-hidden', ancho.matches ? 'false' : 'true');
    if (ancho.matches && window.pintarLat) pintarLat();
  }
  (ancho.addEventListener ? ancho.addEventListener('change', modo) : ancho.addListener(modo));

  /* ---------- teclado en tableta: el pedido se encoge al espacio libre ---------- */
  var vv = window.visualViewport, car = $('mCarrito');
  function teclado() {
    var alto = vv ? vv.height : innerHeight, arriba = vv ? vv.offsetTop : 0;
    if (window.__altoPrueba) { alto = window.__altoPrueba; arriba = 0; }
    var tapa = innerHeight - alto, abierto = ancho.matches && tapa > 120;
    R.classList.toggle('tb-teclado', abierto);
    if (abierto) { car.style.top = (arriba + 10) + 'px'; car.style.bottom = 'auto'; car.style.height = (alto - 20) + 'px'; }
    else { car.style.top = car.style.bottom = car.style.height = ''; }
  }
  window.ajustarTeclado = teclado;
  if (vv) { vv.addEventListener('resize', teclado); vv.addEventListener('scroll', teclado); }
  addEventListener('resize', teclado);
  car.addEventListener('focusin', function (e) {
    if (!ancho.matches || !e.target.matches('input')) return;
    setTimeout(function () { teclado(); e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 350);
  });
  car.addEventListener('focusout', function () { setTimeout(teclado, 300); });
  document.body.classList.add('tb-vender');
  modo(); pintarVender();
})();
