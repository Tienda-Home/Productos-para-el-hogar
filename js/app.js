const CUOTAS_BASE = 3;
const money = function (n) { return "$" + Number(n).toLocaleString("es-AR"); };
const $ = function (id) { return document.getElementById(id); };
const esc = function (s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
};

let catActual = "todos";
let cpActual = localStorage.getItem("bs_cp") || "1870";
let carrito = leer();
let slideIdx = 0;

function leer() {
  try {
    const raw = JSON.parse(localStorage.getItem("carrito") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch (e) { return []; }
}

function guardar() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
  pintarBadge();
}

function prod(id) {
  return PRODUCTOS.find(function (p) { return p.id === Number(id); });
}

function precioUnit(p) {
  return p.precio;
}

function totalCarrito() {
  return carrito.reduce(function (a, i) {
    const p = prod(i.id);
    return a + (p ? precioUnit(p) * i.cant : 0);
  }, 0);
}

function toast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.remove("on"); }, 1800);
}

function pintarBadge() {
  const n = carrito.reduce(function (a, b) { return a + b.cant; }, 0);
  if ($("badge")) $("badge").textContent = n;
  if ($("cartCount")) $("cartCount").textContent = n;
}

function agregar(id) {
  const p = prod(id);
  if (!p || p.stock <= 0) return;
  const ya = carrito.find(function (x) { return Number(x.id) === Number(id); });
  if (ya) ya.cant = Math.min(p.stock, ya.cant + 1);
  else carrito.push({ id: p.id, cant: 1 });
  guardar();
  renderCart();
  toast("Agregado: " + p.nombre);
}

function cambiarCant(id, delta) {
  const item = carrito.find(function (x) { return Number(x.id) === Number(id); });
  if (!item) return;
  item.cant += delta;
  if (item.cant <= 0) carrito = carrito.filter(function (x) { return Number(x.id) !== Number(id); });
  guardar();
  renderCart();
  pintarTotales();
}

function renderCart() {
  const box = $("cartItems");
  if (!box) return;
  if (!carrito.length) {
    box.innerHTML = '<p class="stock-txt" style="text-align:center;padding:30px 0">Tu carrito está vacío.</p>';
    if ($("cartTotal")) $("cartTotal").textContent = "$0";
    return;
  }
  box.innerHTML = carrito.map(function (i) {
    const p = prod(i.id);
    if (!p) return "";
    return '<div class="cart-item"><img src="' + esc(p.img) + '" alt="' + esc(p.nombre) + '">'
      + '<div style="flex:1"><b style="font-size:13.5px">' + esc(p.nombre) + "</b>"
      + '<div style="font-size:13px;color:#555">' + money(precioUnit(p)) + " c/u</div>"
      + '<div class="qty"><button type="button" data-menos="' + p.id + '">-</button>'
      + "<span>" + i.cant + '</span><button type="button" data-mas="' + p.id + '">+</button></div></div></div>';
  }).join("");
  box.querySelectorAll("[data-menos]").forEach(function (b) {
    b.addEventListener("click", function () { cambiarCant(b.dataset.menos, -1); });
  });
  box.querySelectorAll("[data-mas]").forEach(function (b) {
    b.addEventListener("click", function () { cambiarCant(b.dataset.mas, 1); });
  });
  if ($("cartTotal")) $("cartTotal").textContent = money(totalCarrito());
}

function pintarLineas() {
  const box = $("lineas");
  if (!box) return;
  if (!carrito.length) {
    box.innerHTML = '<p class="sub" style="text-align:center;padding:20px 0">Todavía no agregaste productos.</p>';
    if ($("confirmar")) $("confirmar").disabled = true;
    return;
  }
  if ($("confirmar")) $("confirmar").disabled = false;
  box.innerHTML = carrito.map(function (i) {
    const p = prod(i.id);
    if (!p) return "";
    return '<div class="lin"><img src="' + esc(p.img) + '" alt="' + esc(p.nombre) + '">'
      + '<div class="info"><b>' + esc(p.nombre) + "</b>"
      + '<div style="font-size:13px;color:#61748a">' + money(precioUnit(p)) + " c/u</div>"
      + '<div class="cant"><button type="button" data-menos="' + p.id + '">-</button>'
      + "<span>" + i.cant + '</span><button type="button" data-mas="' + p.id + '">+</button>'
      + '<button class="x" type="button" data-borrar="' + p.id + '">Quitar</button></div></div>'
      + '<b style="white-space:nowrap">' + money(precioUnit(p) * i.cant) + "</b></div>";
  }).join("");
  box.querySelectorAll("[data-menos]").forEach(function (b) {
    b.addEventListener("click", function () { cambiarCant(b.dataset.menos, -1); pintarLineas(); });
  });
  box.querySelectorAll("[data-mas]").forEach(function (b) {
    b.addEventListener("click", function () { cambiarCant(b.dataset.mas, 1); pintarLineas(); });
  });
  box.querySelectorAll("[data-borrar]").forEach(function (b) {
    b.addEventListener("click", function () { cambiarCant(b.dataset.borrar, -999); pintarLineas(); });
  });
}

function datosPago() {
  const r = document.querySelector('input[name="pago"]:checked');
  const pago = r ? r.value : "contra";
  const cuotas = parseInt(($("cuotas") || {}).value || "1", 10) || 1;
  return { pago: pago, cuotas: cuotas };
}

function calcular() {
  const sub = totalCarrito();
  const cp = ($("cp") || {}).value || "";
  const zona = typeof zonaDeCp === "function" ? zonaDeCp(cp) : null;
  const p = datosPago();
  const envio = zona ? (zona === "ba" && sub >= CFG.desde ? 0 : PRECIO[zona]) : 0;
  const rec = p.pago === "tarjeta" ? Math.min(Math.max(p.cuotas - 3, 0) * 2, 30) : 0;
  const total = sub + envio + Math.round(sub * rec / 100);
  return { sub: sub, zona: zona, envio: envio, rec: rec, total: total, pago: p.pago, cuotas: p.cuotas };
}

function pintarTotales() {
  const box = $("resumen");
  if (!box) return;
  const c = calcular();
  box.innerHTML = '<div class="tot"><span>Subtotal</span><span>' + money(c.sub) + "</span></div>"
    + '<div class="tot"><span>Envío' + (c.zona ? " a " + ETIQUETA[c.zona] : "") + "</span><span>"
    + (!c.zona ? "Ingresá tu CP" : (c.envio === 0 ? "Gratis" : money(c.envio))) + "</span></div>"
    + (c.rec ? '<div class="tot"><span>Recargo por ' + c.cuotas + " cuotas (+" + c.rec + '%)</span><span>' + money(Math.round(c.sub * c.rec / 100)) + "</span></div>" : "")
    + (c.pago === "contra" ? '<div class="tot des"><span>Seña del 50% a abonar</span><span>' + money(Math.round(c.total / 2)) + "</span></div>" : "")
    + '<div class="tot big"><span>Total</span><span>' + money(c.total) + "</span></div>"
    + (c.zona ? '<div class="sub" style="margin:8px 0 0;font-size:12px">Entrega en ' + ETIQUETA[c.zona] + " · " + DEMORA[c.zona] + "</div>" : "");

  const info = $("zonaInfo");
  if (info) {
    if (!c.zona) { info.classList.add("oculto"); info.innerHTML = ""; }
    else {
      info.classList.remove("oculto");
      info.innerHTML = "Zona <b>" + ETIQUETA[c.zona] + "</b> · Demora " + DEMORA[c.zona]
        + (c.envio === 0 ? " · <b>Envío gratis</b>" : " · Envío " + money(c.envio));
    }
  }
}

function imagenCat(id) {
  const p = PRODUCTOS.find(function (x) { return x.cat === id; });
  return p ? p.img : "";
}

function irSlide(i) {
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".hero-dots button");
  if (!slides.length) return;
  slideIdx = ((i % slides.length) + slides.length) % slides.length;
  slides.forEach(function (s, k) { s.classList.toggle("on", k === slideIdx); });
  dots.forEach(function (d, k) { d.classList.toggle("on", k === slideIdx); });
}

function renderTabs() {
  const bar = $("tabsBar");
  if (!bar) return;
  bar.innerHTML = CATEGORIAS.map(function (c) {
    return '<button class="nav-tab' + (catActual === c.id ? " on" : "") + '" type="button" data-cat="' + c.id + '">' + esc(c.nombre) + "</button>";
  }).join("");
  bar.querySelectorAll(".nav-tab").forEach(function (b) {
    b.addEventListener("click", function () { setCat(b.dataset.cat); });
  });
}

function renderCats() {
  const box = $("catsGrid");
  if (!box) return;
  box.innerHTML = [{ id: "todos", nombre: "Todo" }].concat(CATEGORIAS).map(function (c) {
    return '<button class="cat-card' + (catActual === c.id ? " on" : "") + '" type="button" data-cat="' + c.id + '">'
      + '<img src="' + esc(imagenCat(c.id)) + '" alt="' + esc(c.nombre) + '"><b>' + esc(c.nombre) + "</b></button>";
  }).join("");
  box.querySelectorAll(".cat-card").forEach(function (b) {
    b.addEventListener("click", function () { setCat(b.dataset.cat); });
  });
}

function setCat(cat) {
  catActual = cat;
  renderCats();
  renderTabs();
  filtrar();
}

function ordenar(lista, criterio) {
  const copia = lista.slice();
  if (criterio === "precio-asc") return copia.sort(function (a, b) { return a.precio - b.precio; });
  if (criterio === "precio-desc") return copia.sort(function (a, b) { return b.precio - a.precio; });
  if (criterio === "stock-desc") return copia.filter(function (p) { return p.stock > 0; }).sort(function (a, b) { return b.stock - a.stock; });
  return copia;
}

function filtrar() {
  const grid = $("prodGrid");
  if (!grid) return;
  const q = (($("q") || {}).value || "").trim().toLowerCase();
  const criterio = ($("orden") || {}).value || "destacados";

  const base = PRODUCTOS.filter(function (p) {
    const enCat = catActual === "todos" || p.cat === catActual;
    const enTexto = !q || p.nombre.toLowerCase().indexOf(q) > -1 || p.desc.toLowerCase().indexOf(q) > -1;
    return enCat && enTexto;
  });

  const items = ordenar(base, criterio);
  const nombreCat = (CATEGORIAS.find(function (c) { return c.id === catActual; }) || {}).nombre || "";

  if ($("listTitle")) $("listTitle").textContent = q ? 'Resultados para "' + q + '"' : (catActual === "todos" ? "Productos destacados" : nombreCat);
  if ($("listCount")) $("listCount").textContent = items.length + " producto" + (items.length === 1 ? "" : "s");

  if (!items.length) {
    grid.innerHTML = '<p class="stock-txt" style="grid-column:1/-1;text-align:center;padding:30px 0">No encontramos productos con ese filtro.</p>';
    return;
  }

  grid.innerHTML = items.map(function (p) {
    return '<article class="card">'
      + '<div class="card-img" data-ver="' + p.id + '">'
      + '<img src="' + esc(p.img) + '" alt="' + esc(p.nombre) + '" loading="lazy">'
      + '<span class="tag-envio">' + (p.stock > 0 ? "Envío disponible" : "Sin stock") + "</span></div>"
      + '<div class="card-body">'
      + '<div class="card-title" data-ver="' + p.id + '">' + esc(p.nombre) + "</div>"
      + '<div class="price-now">' + money(p.precio) + "</div>"
      + '<div class="price-cuotas">Hasta ' + CUOTAS_BASE + " cuotas de " + money(Math.round(p.precio / CUOTAS_BASE)) + "</div>"
      + '<div class="stock-txt' + (p.stock <= 5 ? " low" : "") + '">'
      + (p.stock <= 0 ? "Agotado" : (p.stock <= 5 ? "¡Últimas " + p.stock + " unidades!" : "Stock: " + p.stock + " disponibles"))
      + "</div>"
      + '<div class="card-actions">'
      + '<button class="btn-add" type="button" data-add="' + p.id + '"' + (p.stock <= 0 ? " disabled" : "") + ">"
      + (p.stock <= 0 ? "Sin stock" : "Agregar") + "</button>"
      + '<button class="btn-det" type="button" data-ver="' + p.id + '">Ver</button>'
      + "</div></article>";
  }).join("");

  grid.querySelectorAll("[data-add]").forEach(function (b) {
    b.addEventListener("click", function () { agregar(b.dataset.add); });
  });
  grid.querySelectorAll("[data-ver]").forEach(function (b) {
    b.addEventListener("click", function () { verDetalle(b.dataset.ver); });
  });
}

function abrirModal(html) {
  const m = $("modalBox");
  if (!m) return;
  m.innerHTML = html;
  m.classList.add("on");
  if ($("backdrop")) $("backdrop").classList.add("on");
}

function cerrarTodo() {
  if ($("modalBox")) $("modalBox").classList.remove("on");
  if ($("cartDrawer")) $("cartDrawer").classList.remove("on");
  if ($("backdrop")) $("backdrop").classList.remove("on");
}

function verDetalle(id) {
  const p = prod(id);
  if (!p) return;
  abrirModal(
    '<div style="display:flex;justify-content:space-between;gap:10px;align-items:start">'
    + '<h3 style="margin:0;font-size:18px">' + esc(p.nombre) + "</h3>"
    + '<button class="btn-det" type="button" id="cerrarDet">✕</button></div>'
    + '<img src="' + esc(p.img) + '" alt="' + esc(p.nombre) + '" style="width:100%;max-height:260px;object-fit:cover;border-radius:10px;margin:12px 0">'
    + '<p style="margin:0 0 10px;color:#444;font-size:14px">' + esc(p.desc) + "</p>"
    + '<div style="font-size:22px;font-weight:900">' + money(p.precio) + "</div>"
    + '<div style="color:#0f7a4a;font-weight:700;font-size:13px;margin-bottom:14px">Hasta ' + CUOTAS_BASE
    + " cuotas de " + money(Math.round(p.precio / CUOTAS_BASE)) + " · CP " + esc(cpActual) + "</div>"
    + '<button class="btn-add" type="button" id="agregarDet" style="width:100%"' + (p.stock <= 0 ? " disabled" : "") + ">"
    + (p.stock <= 0 ? "Sin stock" : "Agregar al carrito") + "</button>"
  );
  $("cerrarDet").addEventListener("click", cerrarTodo);
  $("agregarDet").addEventListener("click", function () { agregar(p.id); cerrarTodo(); });
}

function abrirModalCP() {
  abrirModal(
    '<h3 style="margin:0 0 8px">Calcular envío — Brisa Sur</h3>'
    + '<p style="margin:0 0 12px;font-size:13.5px;color:#555">Ingresá tu código postal para guardar la zona de entrega.</p>'
    + '<input id="cpInput" value="' + esc(cpActual) + '" inputmode="numeric" maxlength="4" style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px">'
    + '<button class="btn-add" type="button" id="guardarCP" style="width:100%">Guardar CP</button>'
  );
  $("guardarCP").addEventListener("click", function () {
    const val = ($("cpInput").value || "").replace(/\D/g, "");
    if (val.length < 4) { toast("Poné un código postal válido"); return; }
    cpActual = val;
    localStorage.setItem("bs_cp", cpActual);
    actualizarCP();
    cerrarTodo();
    toast("Código postal: " + cpActual);
  });
}

function actualizarCP() {
  if ($("cpLbl")) $("cpLbl").textContent = "CP " + cpActual;
  if ($("cpTxt")) $("cpTxt").textContent = "CP " + cpActual;
}

function iniciarHome() {
  actualizarCP();
  renderTabs();
  renderCats();
  filtrar();
  renderCart();
  pintarBadge();

  if ($("btnCart")) $("btnCart").addEventListener("click", function () { $("cartDrawer").classList.add("on"); $("backdrop").classList.add("on"); });
  if ($("btnCerrarCarrito")) $("btnCerrarCarrito").addEventListener("click", cerrarTodo);
  if ($("btnIrCarrito")) $("btnIrCarrito").addEventListener("click", function () { location.href = "carrito.html"; });
  if ($("btnCP")) $("btnCP").addEventListener("click", abrirModalCP);
  if ($("btnCP2")) $("btnCP2").addEventListener("click", abrirModalCP);
  if ($("backdrop")) $("backdrop").addEventListener("click", cerrarTodo);
  if ($("searchForm")) $("searchForm").addEventListener("submit", function (e) { e.preventDefault(); filtrar(); });
  if ($("q")) $("q").addEventListener("input", filtrar);
  if ($("orden")) $("orden").addEventListener("change", filtrar);
  document.querySelectorAll(".hero-dots button").forEach(function (b, i) {
    b.addEventListener("click", function () { irSlide(i); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarTodo(); });
  setInterval(function () { irSlide(slideIdx + 1); }, 4500);
}

function iniciarCarrito() {
  pintarLineas();
  pintarTotales();
  pintarBadge();
  if ($("cp")) $("cp").addEventListener("input", pintarTotales);
  if ($("cuotas")) $("cuotas").addEventListener("change", pintarTotales);
  document.querySelectorAll('input[name="pago"]').forEach(function (r) {
    r.addEventListener("change", pintarTotales);
  });
}

if (document.body.dataset.page === "carrito") iniciarCarrito();
else iniciarHome();
