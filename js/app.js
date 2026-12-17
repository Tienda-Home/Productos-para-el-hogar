function money(n) { return '$' + Number(n).toLocaleString('es-AR'); }
function leer() { try { return JSON.parse(localStorage.getItem('carrito')) || []; } catch (e) { return []; } }
function guardar(c) { localStorage.setItem('carrito', JSON.stringify(c)); pintarBadge(); }
function prod(id) { return PRODUCTOS.find(p => p.id === id); }
function precioUnit(p, c) { if (c >= 3) return Math.round(p.precio * 0.9); if (c === 2) return Math.round(p.precio * 0.95); return p.precio; }
function agregar(id, c) {
  c = c || 1;
  const car = leer();
  const l = car.find(i => i.id === id);
  if (l) l.cant = Math.min(6, l.cant + c); else car.push({ id: id, cant: Math.min(6, c) });
  guardar(car);
  toast('Agregado al carrito');
}
function quitar(id) { guardar(leer().filter(i => i.id !== id)); if (document.getElementById('lineas')) initCarrito(); }
function cant(id, v) { const car = leer(); const l = car.find(i => i.id === id); if (!l) return; l.cant = Math.max(1, Math.min(6, v)); guardar(car); initCarrito(); }
function pintarBadge() {
  const n = leer().reduce((a, i) => a + i.cant, 0);
  document.querySelectorAll('#badge').forEach(b => b.textContent = n);
}
function toast(t) {
  const d = document.createElement('div');
  d.className = 'toast'; d.textContent = t;
  document.body.appendChild(d);
  requestAnimationFrame(() => d.classList.add('on'));
  setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 300); }, 1900);
}
const FOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#e9eff6"/><text x="200" y="205" font-family="sans-serif" font-size="18" fill="#8fa4ba" text-anchor="middle">Foto</text></svg>');

function abrirModalProducto(id) {
  const p = prod(id);
  const modal = document.getElementById('bsModal');
  if (!p || !modal) return;
  document.getElementById('bsModalImg').src = p.img || FOTO;
  document.getElementById('bsModalImg').alt = p.nombre;
  document.getElementById('bsModalTitulo').textContent = p.nombre;
  document.getElementById('bsModalDesc').textContent = p.desc || 'Producto disponible en Brisa Sur.';
  modal.classList.add('abierto');
}

function cerrarModalProducto() {
  const modal = document.getElementById('bsModal');
  if (modal) modal.classList.remove('abierto');
}

function configurarModal() {
  const modal = document.getElementById('bsModal');
  const btnCerrar = document.getElementById('bsModalCerrar');
  if (!modal) return;
  if (btnCerrar) btnCerrar.addEventListener('click', cerrarModalProducto);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) cerrarModalProducto();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('abierto')) cerrarModalProducto();
  });
}

function ficha(p) {
  const bajo = p.stock <= 5;
  return '<article class="card">'
    + '<img src="' + p.img + '" alt="' + p.nombre + '" loading="lazy" style="cursor:pointer" onclick="abrirModalProducto(' + p.id + ')" onerror="this.src=FOTO">'
    + '<span class="stock' + (bajo ? ' bajo' : '') + '">' + (bajo ? 'Últimas ' + p.stock + ' unidades' : 'Stock disponible') + '</span>'
    + '<a class="nom" href="producto.html?id=' + p.id + '">' + p.nombre + '</a>'
    + '<div class="pre">' + money(p.precio) + '<small>3 cuotas sin interés</small></div>'
    + '<div style="padding:0 10px 10px;margin-top:auto"><button class="btn" onclick="agregar(' + p.id + ')">Agregar</button></div>'
    + '</article>';
}

function initHome() {
  document.getElementById('cats').innerHTML = CATEGORIAS.map(c =>
    '<a class="card" style="padding:16px;text-align:center;font-weight:700" href="' + c.id + '.html">' + c.nombre + '</a>').join('');
  document.getElementById('destacados').innerHTML = PRODUCTOS.slice(0, 8).map(ficha).join('');
}

function initTienda() {
  const cats = [{ id: '', nombre: 'Todo' }].concat(CATEGORIAS);
  document.getElementById('filtro').innerHTML = cats.map(c =>
    '<a class="' + (c.id === '' ? 'on' : '') + '" href="' + (c.id ? c.id + '.html' : 'tienda.html') + '">' + c.nombre + '</a>').join('');
  document.getElementById('grid').innerHTML = PRODUCTOS.map(ficha).join('');
}

function initCategoria(cat) {
  const c = CATEGORIAS.find(x => x.id === cat);
  if (c) document.getElementById('titulo').textContent = c.nombre;
  document.getElementById('grid').innerHTML = PRODUCTOS.filter(p => p.cat === cat).map(ficha).join('');
}

function initProducto() {
  const id = parseInt(new URLSearchParams(location.search).get('id'), 10);
  const p = prod(id);
  const box = document.getElementById('detalle');
  if (!p) { box.innerHTML = '<p class="vacio">Producto no encontrado.</p>'; return; }
  document.title = p.nombre + ' · ' + CFG.tienda;
  const bajo = p.stock <= 5;
  box.innerHTML = '<img src="' + p.img + '" alt="' + p.nombre + '" onerror="this.src=FOTO" style="width:100%;border-radius:14px;aspect-ratio:1;object-fit:cover;background:#e9eff6">'
    + '<h1>' + p.nombre + '</h1>'
    + '<p style="margin:8px 0 12px;line-height:1.45">' + (p.desc || '') + '</p>'
    + '<span class="stock' + (bajo ? ' bajo' : '') + '" style="margin:0">' + (bajo ? 'Últimas ' + p.stock + ' unidades' : 'Stock disponible') + '</span>'
    + '<div class="pre" style="font-size:26px;margin:10px 0">' + money(p.precio) + '</div>'
    + '<div class="aviso">3 cuotas sin interés. Envío a Buenos Aires ' + money(PRECIO.ba) + ' en 24 a 48 h. Sur ' + money(PRECIO.sur) + ' y Norte ' + money(PRECIO.norte) + ' en 3 a 6 días. Los pedidos los entrega Andreani.</div>'
    + '<div style="margin-top:14px"><button class="btn" onclick="agregar(' + p.id + ');location.href=\'carrito.html\'">Agregar y ver carrito</button></div>';
}

function datosEnvio() {
  const cpEl = document.getElementById('cp');
  const cp = cpEl ? cpEl.value : '';
  return { cp: cp, zona: zonaDeCp(cp) };
}

function initCarrito() {
  const car = leer();
  const box = document.getElementById('lineas');
  if (!car.length) {
    box.innerHTML = '<div class="vacio">Tu carrito está vacío.<br><br><a class="btn mini" href="tienda.html">Ver productos</a></div>';
  } else {
    box.innerHTML = car.map(i => {
      const p = prod(i.id);
      if (!p) return '';
      return '<div class="lin"><img src="' + p.img + '" onerror="this.src=FOTO">'
        + '<div class="info"><b>' + p.nombre + '</b>'
        + (p.desc ? '<div style="font-size:12px;color:#4a5d73;margin:3px 0;line-height:1.35">' + p.desc + '</div>' : '')
        + '<span style="font-size:12.5px;color:#61748a">' + money(precioUnit(p, i.cant)) + ' c/u · <b style="color:#008a45">3 cuotas sin interés</b></span></div>'
        + '<div class="cant"><button onclick="cant(' + p.id + ',' + (i.cant - 1) + ')">-</button><span>' + i.cant + '</span><button onclick="cant(' + p.id + ',' + (i.cant + 1) + ')">+</button></div>'
        + '<button class="x" onclick="quitar(' + p.id + ')">Quitar</button></div>';
    }).join('');
  }
  pintarTotales();
}

function pintarTotales() {
  const car = leer();
  let sub = 0, aho = 0;
  car.forEach(i => {
    const p = prod(i.id);
    if (!p) return;
    sub += precioUnit(p, i.cant) * i.cant;
    aho += (p.precio - precioUnit(p, i.cant)) * i.cant;
  });
  const d = datosEnvio();
  const envio = d.zona ? (d.zona === 'ba' && sub >= CFG.desde ? 0 : PRECIO[d.zona]) : 0;
  const selCuo = document.getElementById('cuotas');
  const cuotas = selCuo ? parseInt(selCuo.value, 10) : 1;
  const pago = (document.querySelector('input[name="pago"]:checked') || {}).value || 'contra';
  const rec = pago === 'tarjeta' ? Math.min(Math.max(cuotas - 3, 0) * 2, 30) : 0;
  const recargo = Math.round(sub * rec / 100);
  const total = sub + envio + recargo;

  const info = document.getElementById('zonaInfo');
  if (info) {
    if (!d.zona && d.cp.length >= 4) { info.className = 'aviso'; info.textContent = 'CP fuera de rango. Revisalo.'; }
    else if (d.zona) {
      info.className = 'aviso';
      info.innerHTML = 'Zona <b>' + ETIQUETA[d.zona] + '</b> · Envío ' + (envio === 0 ? '<b>gratis</b>' : money(envio)) + ' · Demora <b>' + DEMORA[d.zona] + '</b>.<br>Los pedidos los entrega Andreani.';
    } else { info.className = 'aviso oculto'; info.textContent = ''; }
  }

  const r = document.getElementById('resumen');
  if (!r) return;
  if (!car.length) { r.innerHTML = '<span class="sub">Sin productos.</span>'; return; }
  let h = '<div class="tot"><span>Subtotal</span><span>' + money(sub) + '</span></div>';
  if (aho > 0) h += '<div class="tot des"><span>Ahorro por cantidad</span><span>-' + money(aho) + '</span></div>';
  h += '<div class="tot"><span>Envío</span><span>' + (d.zona ? (envio === 0 ? 'Gratis' : money(envio)) : 'Poné tu CP') + '</span></div>';
  if (d.zona) h += '<div class="tot"><span>Demora</span><span>' + DEMORA[d.zona] + '</span></div>';
  if (recargo > 0) h += '<div class="tot"><span>Recargo ' + cuotas + ' cuotas (' + rec + '%)</span><span>' + money(recargo) + '</span></div>';
  h += '<div class="tot big"><span>Total</span><span>' + money(total) + '</span></div>';
  if (pago === 'tarjeta' && cuotas > 1) h += '<div class="tot"><span>' + cuotas + ' cuotas de</span><span>' + money(Math.round(total / cuotas)) + '</span></div>';
  if (pago === 'contra') h += '<div class="tot"><span>Seña del 50%</span><span>' + money(Math.round(total / 2)) + '</span></div>';
  r.innerHTML = h;
}

function initPedido() {
  const q = new URLSearchParams(location.search);
  const seg = q.get('seg');
  const d = q.get('d');
  const box = document.getElementById('seg');
  if (!seg) { box.innerHTML = '<p class="vacio">Falta el código de seguimiento.</p>'; return; }
  let datos = {};
  try { datos = JSON.parse(decodeURIComponent(atob(d))); } catch (e) { datos = {}; }
  document.getElementById('codigo').textContent = seg;
  const pasos = ['Recibido', 'En preparación', 'En camino', 'Entregado'];
  const actual = datos.estado || 0;
  box.innerHTML = pasos.map((t, i) =>
    '<div class="paso' + (i <= actual ? ' on' : '') + '"><b>' + (i + 1) + '</b><span>' + t + '</span></div>').join('');
  if (datos.items) {
    document.getElementById('det').innerHTML = datos.items.map(i =>
      '<div class="tot"><span>' + i.nombre + ' x' + i.cant + '</span><span>' + money(i.precio * i.cant) + '</span></div>').join('')
      + '<div class="tot big"><span>Total</span><span>' + money(datos.total) + '</span></div>';
  }
  if (CFG.script.indexOf('PEGAR') === -1) {
    fetch(CFG.script + '?accion=uno&clave=' + encodeURIComponent(CFG.clave) + '&codigo=' + encodeURIComponent(seg))
      .then(r => r.json()).then(j => {
        if (j && j.pedido && typeof j.pedido.estado === 'number') {
          const a = j.pedido.estado;
          box.innerHTML = pasos.map((t, i) => '<div class="paso' + (i <= a ? ' on' : '') + '"><b>' + (i + 1) + '</b><span>' + t + '</span></div>').join('');
        }
      }).catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', function () {
  pintarBadge();
  configurarModal();
  const pg = document.body.dataset.page;
  if (pg === 'home') initHome();
  if (pg === 'tienda') initTienda();
  if (pg === 'cat') initCategoria(document.body.dataset.cat);
  if (pg === 'producto') initProducto();
  if (pg === 'carrito') initCarrito();
  if (pg === 'pedido') initPedido();
});
