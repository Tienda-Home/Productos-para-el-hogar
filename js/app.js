const WHATSAPP_NUM = "5491166798131";
const CP_DEFECTO = "1870";

const CATS = [
  { id: "todos", nom: "Todo" },
  { id: "ventiladores", nom: "Ventiladores" },
  { id: "aires", nom: "Aires" },
  { id: "freezers", nom: "Freezers" },
  { id: "gazebos", nom: "Gazebos" },
  { id: "aire-libre", nom: "Aire libre" },
  { id: "audio", nom: "Audio" },
  { id: "hogar", nom: "Hogar" }
];

const PRODUCTOS = [
  { id: 1, nom: "Conservadora 36L Brisa Sur", cat: "aire-libre", precio: 85000, cuotas: 6, stock: 7, img: "img/16.jpg", desc: "Aislación térmica reforzada, manija ergonómica y tapa encastrable. Conserva el frío por horas en el auto, el río o la playa." },
  { id: 2, nom: "Reposera 5 posiciones reforzada", cat: "aire-libre", precio: 64000, cuotas: 3, stock: 3, img: "img/47.jpg", desc: "Estructura liviana y tela respirable para playa, patio o camping. Respaldo regulable en cinco posiciones y plegado plano." },
  { id: 3, nom: "Ventilador de pie turbo", cat: "ventiladores", precio: 92000, cuotas: 6, stock: 5, img: "img/27.jpg", desc: "3 velocidades, oscilación silenciosa y base estable. Altura regulable para refrescar ambientes grandes sin ocupar la mesa." },
  { id: 4, nom: "Parlante portátil Bluetooth", cat: "audio", precio: 58000, cuotas: 3, stock: 9, img: "img/04b.jpg", desc: "Batería recargable, entrada USB y sonido claro para interiores. Cuerpo resistente con rejilla metálica y emparejamiento rápido." }
];

let catActual = "todos";
let cpActual = localStorage.getItem("bs_cp") || CP_DEFECTO;
let carrito = JSON.parse(localStorage.getItem("bs_cart") || "[]");
let slideIdx = 0;

const $ = function (id) { return document.getElementById(id); };
const money = function (n) { return "$" + Number(n).toLocaleString("es-AR"); };

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.remove("on"); }, 1800);
}

function imagenCat(id) {
  const p = PRODUCTOS.find(function (x) { return x.cat === id; });
  return p ? p.img : "https://via.placeholder.com/120?text=" + encodeURIComponent(id);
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
  $("tabsBar").innerHTML = CATS.filter(function (c) { return c.id !== "todos"; }).map(function (c) {
    return '<button class="nav-tab' + (catActual === c.id ? " on" : "") + '" type="button" data-cat="' + c.id + '">' + c.nom + "</button>";
  }).join("");
  document.querySelectorAll(".nav-tab").forEach(function (b) {
    b.addEventListener("click", function () { setCat(b.dataset.cat); });
  });
}

function renderCats() {
  $("catsGrid").innerHTML = CATS.map(function (c) {
    return '<button class="cat-card' + (catActual === c.id ? " on" : "") + '" type="button" data-cat="' + c.id + '">'
      + '<img src="' + imagenCat(c.id) + '" alt="' + c.nom + '"><b>' + c.nom + "</b></button>";
  }).join("");
  document.querySelectorAll(".cat-card").forEach(function (b) {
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
  const q = ($("q").value || "").trim().toLowerCase();
  const criterio = $("orden").value;

  const base = PRODUCTOS.filter(function (p) {
    const enCat = catActual === "todos" || p.cat === catActual;
    const enTexto = !q || p.nom.toLowerCase().indexOf(q) > -1 || p.desc.toLowerCase().indexOf(q) > -1;
    return enCat && enTexto;
  });

  const items = ordenar(base, criterio);
  const nombreCat = (CATS.find(function (c) { return c.id === catActual; }) || {}).nom || "";

  $("listTitle").textContent = q ? 'Resultados para "' + q + '"' : (catActual === "todos" ? "Productos destacados" : nombreCat);
  $("listCount").textContent = items.length + " producto" + (items.length === 1 ? "" : "s");

  if (!items.length) {
    $("prodGrid").innerHTML = '<p class="stock-txt" style="grid-column:1/-1;text-align:center;padding:30px 0">No encontramos productos con ese filtro.</p>';
    return;
  }

  $("prodGrid").innerHTML = items.map(function (p) {
    return '<article class="card">'
      + '<div class="card-img" data-ver="' + p.id + '">'
      + '<img src="' + p.img + '" alt="' + p.nom + '" loading="lazy">'
      + '<span class="tag-envio">' + (p.stock > 0 ? "Envío disponible" : "Sin stock") + "</span></div>"
      + '<div class="card-body">'
      + '<div class="card-title" data-ver="' + p.id + '">' + p.nom + "</div>"
      + '<div class="price-now">' + money(p.precio) + "</div>"
      + '<div class="price-cuotas">Hasta ' + p.cuotas + " cuotas de " + money(Math.round(p.precio / p.cuotas)) + "</div>"
      + '<div class="stock-txt' + (p.stock <= 3 ? " low" : "") + '">'
      + (p.stock <= 0 ? "Agotado" : (p.stock <= 3 ? "¡Últimas " + p.stock + " unidades!" : "Stock: " + p.stock + " disponibles"))
      + "</div>"
      + '<div class="card-actions">'
      + '<button class="btn-add" type="button" data-add="' + p.id + '"' + (p.stock <= 0 ? " disabled" : "") + ">"
      + (p.stock <= 0 ? "Sin stock" : "Agregar") + "</button>"
      + '<button class="btn-det" type="button" data-ver="' + p.id + '">Ver</button>'
      + "</div></article>";
  }).join("");

  document.querySelectorAll("[data-add]").forEach(function (b) {
    b.addEventListener("click", function () { agregar(Number(b.dataset.add)); });
  });
  document.querySelectorAll("[data-ver]").forEach(function (b) {
    b.addEventListener("click", function () { verDetalle(Number(b.dataset.ver)); });
  });
}

function guardarCart() {
  localStorage.setItem("bs_cart", JSON.stringify(carrito));
  $("cartCount").textContent = carrito.reduce(function (a, b) { return a + b.cant; }, 0);
}

function agregar(id) {
  const p = PRODUCTOS.find(function (x) { return x.id === id; });
  if (!p || p.stock <= 0) return;
  const ya = carrito.find(function (x) { return x.id === id; });
  if (ya) ya.cant = Math.min(p.stock, ya.cant + 1);
  else carrito.push({ id: p.id, nom: p.nom, precio: p.precio, img: p.img, cant: 1 });
  guardarCart();
  renderCart();
  toast("Agregado: " + p.nom);
}

function cambiarCant(id, delta) {
  const item = carrito.find(function (x) { return x.id === id; });
  if (!item) return;
  item.cant += delta;
  if (item.cant <= 0) carrito = carrito.filter(function (x) { return x.id !== id; });
  guardarCart();
  renderCart();
}

function renderCart() {
  const box = $("cartItems");
  if (!carrito.length) {
    box.innerHTML = '<p class="stock-txt" style="text-align:center;padding:30px 0">Tu carrito está vacío.</p>';
    $("cartTotal").textContent = "$0";
    return;
  }
  box.innerHTML = carrito.map(function (i) {
    return '<div class="cart-item"><img src="' + i.img + '" alt="' + i.nom + '">'
      + '<div style="flex:1"><b style="font-size:13.5px">' + i.nom + "</b>"
      + '<div style="font-size:13px;color:#555">' + money(i.precio) + " c/u</div>"
      + '<div class="qty"><button type="button" data-menos="' + i.id + '">-</button>'
      + "<span>" + i.cant + '</span><button type="button" data-mas="' + i.id + '">+</button></div></div></div>';
  }).join("");
  document.querySelectorAll("[data-menos]").forEach(function (b) {
    b.addEventListener("click", function () { cambiarCant(Number(b.dataset.menos), -1); });
  });
  document.querySelectorAll("[data-mas]").forEach(function (b) {
    b.addEventListener("click", function () { cambiarCant(Number(b.dataset.mas), 1); });
  });
  $("cartTotal").textContent = money(carrito.reduce(function (a, b) { return a + b.precio * b.cant; }, 0));
}

function toggleCart(abrir) {
  $("cartDrawer").classList.toggle("on", abrir);
  $("backdrop").classList.toggle("on", abrir);
}

function abrirModal(html) {
  $("modalBox").innerHTML = html;
  $("modalBox").classList.add("on");
  $("backdrop").classList.add("on");
}

function cerrarTodo() {
  $("modalBox").classList.remove("on");
  $("cartDrawer").classList.remove("on");
  $("backdrop").classList.remove("on");
}

function verDetalle(id) {
  const p = PRODUCTOS.find(function (x) { return x.id === id; });
  if (!p) return;
  abrirModal(
    '<div style="display:flex;justify-content:space-between;gap:10px;align-items:start">'
    + '<h3 style="margin:0;font-size:18px">' + p.nom + "</h3>"
    + '<button class="btn-det" type="button" id="cerrarDet">✕</button></div>'
    + '<img src="' + p.img + '" alt="' + p.nom + '" style="width:100%;max-height:260px;object-fit:cover;border-radius:10px;margin:12px 0">'
    + '<p style="margin:0 0 10px;color:#444;font-size:14px">' + p.desc + "</p>"
    + '<div style="font-size:22px;font-weight:900">' + money(p.precio) + "</div>"
    + '<div style="color:#0f7a4a;font-weight:700;font-size:13px;margin-bottom:14px">Hasta ' + p.cuotas
    + " cuotas de " + money(Math.round(p.precio / p.cuotas)) + " · CP " + cpActual + "</div>"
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
    + '<input id="cpInput" value="' + cpActual + '" style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px">'
    + '<button class="btn-add" type="button" id="guardarCP" style="width:100%">Guardar CP</button>'
  );
  $("guardarCP").addEventListener("click", function () {
    const val = ($("cpInput").value || "").replace(/\D/g, "");
    if (val.length < 4) { toast("Poné un código postal válido"); return; }
    cpActual = val;
    localStorage.setItem("bs_cp", cpActual);
    actualizarCP();
    cerrarTodo();
    toast("Código postal actualizado: " + cpActual);
  });
}

function actualizarCP() {
  $("cpLbl").textContent = "CP " + cpActual;
  $("cpTxt").textContent = "CP " + cpActual;
}

function enviarWhatsApp() {
  if (!carrito.length) { toast("Agregá un producto primero"); return; }
  const lineas = carrito.map(function (i) { return "• " + i.cant + "x " + i.nom + " (" + money(i.precio * i.cant) + ")"; }).join("\n");
  const total = money(carrito.reduce(function (a, b) { return a + b.precio * b.cant; }, 0));
  const texto = "Hola *Brisa Sur*, quiero hacer este pedido (CP " + cpActual + "):\n" + lineas + "\n*Total: " + total + "*";
  window.open("https://wa.me/" + WHATSAPP_NUM + "?text=" + encodeURIComponent(texto), "_blank");
}

function conectar() {
  $("btnCart").addEventListener("click", function () { toggleCart(true); });
  $("btnCerrarCarrito").addEventListener("click", function () { toggleCart(false); });
  $("btnWhats").addEventListener("click", enviarWhatsApp);
  $("btnCP").addEventListener("click", abrirModalCP);
  $("btnCP2").addEventListener("click", abrirModalCP);
  $("backdrop").addEventListener("click", cerrarTodo);
  $("searchForm").addEventListener("submit", function (e) { e.preventDefault(); filtrar(); });
  $("q").addEventListener("input", filtrar);
  $("orden").addEventListener("change", filtrar);
  document.querySelectorAll(".hero-dots button").forEach(function (b, i) {
    b.addEventListener("click", function () { irSlide(i); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarTodo(); });
  setInterval(function () { irSlide(slideIdx + 1); }, 4500);
}

function iniciar() {
  actualizarCP();
  renderTabs();
  renderCats();
  filtrar();
  guardarCart();
  renderCart();
  conectar();
}

iniciar();
