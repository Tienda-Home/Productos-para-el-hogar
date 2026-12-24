const WHATSAPP_NUM = "5491166798131";

const PRODUCTOS = [
  { id:1, nom:"Conservadora 36L Brisa Sur", cat:"aire-libre", precio:85000, cuotas:6, stock:7, img:"https://via.placeholder.com/400x400?text=Conservadora+36L", desc:"Aislación térmica reforzada, manija ergonómica y tapa encastrable." },
  { id:2, nom:"Reposera 5 posiciones reforzada", cat:"aire-libre", precio:64000, cuotas:3, stock:3, img:"https://via.placeholder.com/400x400?text=Reposera+5+Pos", desc:"Estructura liviana y tela respirable para playa, patio o camping." },
  { id:3, nom:"Ventilador de pie turbo", cat:"climatizacion", precio:92000, cuotas:6, stock:5, img:"https://via.placeholder.com/400x400?text=Ventilador", desc:"3 velocidades, oscilación silenciosa y base estable." },
  { id:4, nom:"Parlante portátil Bluetooth", cat:"audio", precio:58000, cuotas:3, stock:9, img:"https://via.placeholder.com/400x400?text=Parlante", desc:"Batería recargable, entrada USB y sonido claro para interiores." }
];

const CATS = [
  { id:"todos", nom:"Todo", img:"https://via.placeholder.com/120?text=Todo" },
  { id:"hogar", nom:"Hogar", img:"https://via.placeholder.com/120?text=Hogar" },
  { id:"climatizacion", nom:"Clima", img:"https://via.placeholder.com/120?text=Clima" },
  { id:"aire-libre", nom:"Aire libre", img:"https://via.placeholder.com/120?text=Patio" },
  { id:"audio", nom:"Audio", img:"https://via.placeholder.com/120?text=Audio" }
];

let catActual = "todos";
let cpActual = localStorage.getItem("bs_cp") || "1864";
let carrito = JSON.parse(localStorage.getItem("bs_cart") || "[]");
let slideIdx = 0;

const money = n => "$" + Number(n).toLocaleString("es-AR");

function toast(msg){
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("on"), 1800);
}

function irSlide(i){
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".hero-dots button");
  slideIdx = i % slides.length;
  slides.forEach((s,idx)=>s.classList.toggle("on", idx===slideIdx));
  dots.forEach((d,idx)=>d.classList.toggle("on", idx===slideIdx));
}
setInterval(()=>irSlide(slideIdx+1), 4500);

function renderCats(){
  document.getElementById("catsGrid").innerHTML = CATS.map(c => `
    <button type="button" class="cat-card ${catActual===c.id?'on':''}" onclick="setCat('${c.id}')">
      <img src="${c.img}" alt="${c.nom}">
      <b>${c.nom}</b>
    </button>
  `).join("");
  document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("on", b.dataset.cat===catActual));
}

function setCat(cat){
  catActual = cat;
  renderCats();
  filtrar();
}

function resetFiltros(){
  catActual = "todos";
  document.getElementById("q").value = "";
  const sel = document.getElementById("orden");
  if (sel) sel.value = "destacados";
  renderCats();
  filtrar();
}

function ordenarProductos(lista, criterio){
  const copia = [...lista];
  if (criterio === "precio-asc") return copia.sort((a, b) => a.precio - b.precio);
  if (criterio === "precio-desc") return copia.sort((a, b) => b.precio - a.precio);
  if (criterio === "stock-desc") {
    return copia
      .filter(p => p.stock > 0)
      .sort((a, b) => b.stock - a.stock || a.precio - b.precio);
  }
  return copia;
}

function filtrar(){
  const q = (document.getElementById("q").value || "").trim().toLowerCase();
  const criterio = document.getElementById("orden")?.value || "destacados";

  const base = PRODUCTOS.filter(p =>
    (catActual === "todos" || p.cat === catActual) &&
    (!q || p.nom.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))
  );

  const items = ordenarProductos(base, criterio);

  document.getElementById("listTitle").textContent = q
    ? `Resultados para "${q}"`
    : (catActual === "todos" ? "Productos destacados" : `Categoría: ${catActual}`);
  document.getElementById("listCount").textContent = `${items.length} producto(s)`;

  document.getElementById("prodGrid").innerHTML = items.length ? items.map(p => `
    <article class="card">
      <div class="card-img" onclick="verDetalle(${p.id})">
        <img src="${p.img}" alt="${p.nom}">
        <span class="tag-envio">${p.stock > 0 ? "Envío disponible" : "Sin stock"}</span>
      </div>
      <div class="card-body">
        <div class="card-title" onclick="verDetalle(${p.id})">${p.nom}</div>
        <div class="price-now">${money(p.precio)}</div>
        <div class="price-cuotas">Hasta ${p.cuotas} cuotas de ${money(Math.round(p.precio / p.cuotas))}</div>
        <div class="stock-txt ${p.stock <= 3 ? "low" : ""}">${
          p.stock <= 0 ? "Agotado" : (p.stock <= 3 ? `¡Últimas ${p.stock} unidades!` : `Stock: ${p.stock} disponibles`)
        }</div>
        <div class="card-actions">
          <button class="btn-add" ${p.stock <= 0 ? "disabled" : ""} onclick="agregar(${p.id})">${p.stock <= 0 ? "Sin stock" : "Agregar"}</button>
          <button class="btn-det" onclick="verDetalle(${p.id})">Ver</button>
        </div>
      </div>
    </article>
  `).join("") : `<p style="grid-column:1/-1;text-align:center;color:#666">No encontramos productos con ese filtro.</p>`;
}

function guardarCart(){
  localStorage.setItem("bs_cart", JSON.stringify(carrito));
  const totalCant = carrito.reduce((a,b)=>a+b.cant,0);
  document.getElementById("cartCount").textContent = totalCant;
}

function agregar(id){
  const p = PRODUCTOS.find(x=>x.id===id);
  if(!p || p.stock <= 0) return;
  const found = carrito.find(x=>x.id===id);
  if(found) found.cant = Math.min(p.stock, found.cant+1);
  else carrito.push({ id:p.id, nom:p.nom, precio:p.precio, img:p.img, cant:1 });
  guardarCart();
  renderCart();
  toast(`Agregado: ${p.nom}`);
}

function cambiarCant(id, delta){
  const item = carrito.find(x=>x.id===id);
  if(!item) return;
  item.cant += delta;
  if(item.cant<=0) carrito = carrito.filter(x=>x.id!==id);
  guardarCart();
  renderCart();
}

function renderCart(){
  const box = document.getElementById("cartItems");
  if(!carrito.length){
    box.innerHTML = `<p style="color:#666;text-align:center;padding:30px 0">Tu carrito está vacío.</p>`;
    document.getElementById("cartTotal").textContent = "$0";
    return;
  }
  box.innerHTML = carrito.map(i=>`
    <div class="cart-item">
      <img src="${i.img}" alt="${i.nom}">
      <div style="flex:1">
        <b style="font-size:13.5px">${i.nom}</b>
        <div style="font-size:13px;color:#555">${money(i.precio)} c/u</div>
        <div class="qty">
          <button onclick="cambiarCant(${i.id},-1)">-</button>
          <span>${i.cant}</span>
          <button onclick="cambiarCant(${i.id},1)">+</button>
        </div>
      </div>
    </div>
  `).join("");
  const total = carrito.reduce((a,b)=>a+b.precio*b.cant,0);
  document.getElementById("cartTotal").textContent = money(total);
}

function toggleCart(open){
  cerrarModal();
  document.getElementById("cartDrawer").classList.toggle("on", open);
  document.getElementById("backdrop").classList.toggle("on", open);
}

function abrirModal(html){
  toggleCart(false);
  const m = document.getElementById("modalBox");
  m.innerHTML = html;
  m.classList.add("on");
  document.getElementById("backdrop").classList.add("on");
}

function cerrarModal(){
  document.getElementById("modalBox").classList.remove("on");
}

function cerrarTodo(){
  toggleCart(false);
  cerrarModal();
  document.getElementById("backdrop").classList.remove("on");
}

function verDetalle(id){
  const p = PRODUCTOS.find(x=>x.id===id);
  if(!p) return;
  abrirModal(`
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:start">
      <h3 style="margin:0;font-size:18px">${p.nom}</h3>
      <button class="btn-det" onclick="cerrarTodo()">✕</button>
    </div>
    <img src="${p.img}" alt="${p.nom}" style="width:100%;max-height:260px;object-fit:cover;border-radius:10px;margin:12px 0">
    <p style="margin:0 0 10px;color:#444;font-size:14px">${p.desc}</p>
    <div style="font-size:22px;font-weight:900">${money(p.precio)}</div>
    <div style="color:#0f7a4a;font-weight:700;font-size:13px;margin-bottom:14px">Hasta ${p.cuotas} cuotas de ${money(Math.round(p.precio/p.cuotas))} · CP ${cpActual}</div>
    <button class="btn-add" style="width:100%" ${p.stock <= 0 ? "disabled" : ""} onclick="agregar(${p.id});cerrarTodo();">${p.stock <= 0 ? "Sin stock" : "Agregar al carrito"}</button>
  `);
}

function abrirModalCP(){
  abrirModal(`
    <h3 style="margin:0 0 8px">Calcular envío — Brisa Sur</h3>
    <p style="margin:0 0 12px;font-size:13.5px;color:#555">Ingresá tu código postal para guardar la zona de entrega.</p>
    <input id="cpInput" value="${cpActual}" style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px">
    <button class="btn-add" style="width:100%" onclick="guardarCP()">Guardar CP</button>
  `);
}

function guardarCP(){
  const val = (document.getElementById("cpInput").value || "").trim();
  if(!val) return;
  cpActual = val;
  localStorage.setItem("bs_cp", cpActual);
  actualizarCP();
  cerrarTodo();
  toast(`Código postal actualizado: ${cpActual}`);
}

function actualizarCP(){
  document.getElementById("cpLbl").textContent = `CP ${cpActual}`;
  document.getElementById("cpTxt").textContent = `CP ${cpActual}`;
}

function enviarWhatsApp(){
  if(!carrito.length){ toast("Agregá un producto primero"); return; }
  const lineas = carrito.map(i=>`• ${i.cant}x ${i.nom} (${money(i.precio*i.cant)})`).join("%0A");
  const total = money(carrito.reduce((a,b)=>a+b.precio*b.cant,0));
  const texto = `Hola *Brisa Sur*, quiero hacer este pedido (CP ${cpActual}):%0A${lineas}%0A*Total: ${total}*`;
  window.open(`https://wa.me/${WHATSAPP_NUM}?text=${texto}`, "_blank");
}

actualizarCP();
renderCats();
filtrar();
guardarCart();
renderCart();
