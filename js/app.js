const $ = id => document.getElementById(id);
const fmt = v => '$' + Number(v || 0).toLocaleString('es-AR');
const waLink = t => `https://wa.me/${CFG.wsp}?text=${encodeURIComponent(t)}`;

const FOTO = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect fill='%23e8eef5' width='800' height='600'/%3E%3Ctext x='400' y='305' font-family='sans-serif' font-size='30' fill='%23a9b8c9' text-anchor='middle'%3EFoto%3C/text%3E%3C/svg%3E";

const normTel = r => {
  let d = String(r || '').replace(/\D/g, '').replace(/^0/, '').replace(/^(\d{2,4})15/, '$1');
  if (!d.startsWith('549')) d = '549' + d;
  return d;
};

const b64 = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const b64dec = s => {
  let x = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (x.length % 4) x += '=';
  const bin = atob(x);
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
};

function arrancarContador(el) {
  if (!el) return;
  const corte = new Date(CFG.corte).getTime();
  const tick = () => {
    const d = corte - Date.now();
    if (d < 0) { el.textContent = 'cerrado'; return; }
    el.textContent = `${Math.floor(d / 36e5)} h ${String(Math.floor(d % 36e5 / 6e4)).padStart(2,'0')} m ${String(Math.floor(d % 6e4 / 1e3)).padStart(2,'0')} s`;
  };
  tick(); setInterval(tick, 1000);
}

const stockDe = slug => Number(localStorage.getItem('stock_' + slug) ?? (PRODUCTOS[slug]?.s ?? 0));
const bajarStock = slug => localStorage.setItem('stock_' + slug, Math.max(0, stockDe(slug) - 1));

/* fletes por zona */
window.ZONA = {
  'CABA':'ba','Buenos Aires (GBA)':'ba','Buenos Aires (interior)':'ba',
  'Santa Fe':'ba','Entre Ríos':'ba','Córdoba':'ba','La Pampa':'ba','San Luis':'ba',
  'Neuquén':'sur','Río Negro':'sur','Chubut':'sur','Santa Cruz':'sur','Tierra del Fuego':'sur',
  'Mendoza':'norte','San Juan':'norte','La Rioja':'norte','Catamarca':'norte','Tucumán':'norte',
  'Santiago del Estero':'norte','Salta':'norte','Jujuy':'norte','Chaco':'norte',
  'Formosa':'norte','Corrientes':'norte','Misiones':'norte'
};
const PRECIO = { ba:15500, sur:27500, norte:32500 };
const NOMBRE = { ba:'Buenos Aires', sur:'Sur del país', norte:'Norte del país' };

function fleteDe(prov, subtotal) {
  const z = ZONA[prov];
  if (!z) return null;
  if (CFG.gratisDesde && subtotal >= CFG.gratisDesde && z === 'ba') return 0;
  return PRECIO[z];
}

function provinciaDeCp(cp) {
  if (!/^\d{4}$/.test(cp)) return '';
  const n = +cp;
  if (n >= 1000 && n <= 1499) return 'CABA';
  if (n >= 1500 && n <= 1999) return 'Buenos Aires (GBA)';
  switch (cp[0]) {
    case '2': return 'Santa Fe';
    case '3': return 'Entre Ríos';
    case '4': return 'Salta';
    case '5': return 'Córdoba';
    case '6': case '7': return 'Buenos Aires (interior)';
    case '8': return 'Río Negro';
    case '9': return 'Santa Cruz';
  }
  return '';
}

const opcionesProv = sel => Object.keys(ZONA)
  .map(p => `<option value="${p}"${p === sel ? ' selected' : ''}>${p}</option>`).join('');

function montarEnvio(cont, slug) {
  const p = PRODUCTOS[slug];
  cont.innerHTML = `<label for="env-${slug}">Envío a</label>
    <select id="env-${slug}"><option value="">Elegí provincia</option>${opcionesProv()}</select>
    <p class="envio-out" aria-live="polite"></p>`;
  const sel = cont.querySelector('select');
  const out = cont.querySelector('.envio-out');
  sel.addEventListener('change', () => {
    const f = fleteDe(sel.value, p.p);
    if (f === null) { out.innerHTML = ''; return; }
    out.innerHTML = f === 0
      ? `<b class="gratis">Envío gratis</b> · total <b>${fmt(p.p)}</b>`
      : `<b>${fmt(f)}</b> de envío a ${NOMBRE[ZONA[sel.value]]} · total <b>${fmt(p.p + f)}</b>`;
  });
}

/* fichas */
function prepararFichas() {
  document.querySelectorAll('.badge[data-slug]').forEach(b => {
    const n = stockDe(b.dataset.slug);
    b.textContent = n > 0 ? `Quedan ${n}` : 'Sin stock';
    if (!n) {
      b.classList.add('agot');
      const btn = b.closest('.ficha').querySelector('.btn');
      if (btn) { btn.classList.add('off'); btn.textContent = 'Anotarme en la lista'; }
    }
  });
  document.querySelectorAll('[data-envio]').forEach(c => montarEnvio(c, c.dataset.envio));
  document.querySelectorAll('[data-precio]').forEach(p => {
    const d = PRODUCTOS[p.dataset.precio];
    p.innerHTML = `<s>${fmt(d.a)}</s> <strong>${fmt(d.p)}</strong>
      <em>${Math.round((1 - d.p / d.a) * 100)}% off</em>`;
  });
  const tot = $('tot');
  if (tot) tot.textContent = Object.keys(PRODUCTOS)
    .filter(k => PRODUCTOS[k].cat === 'impulso').reduce((a, k) => a + stockDe(k), 0);
}

/* categorías */
function initCategoria() {
  const cont = $('lista');
  const cat = cont.dataset.cat;
  Object.entries(PRODUCTOS).filter(([, p]) => p.cat === cat).forEach(([slug, p]) => {
    const art = document.createElement('article');
    art.className = 'ficha'; art.id = slug;
    art.innerHTML = `<img class="ph" src="${p.img}" alt="${p.n}" data-fallback loading="lazy" decoding="async" width="800" height="600">
      <span class="badge" data-slug="${slug}"></span>
      <h3>${p.n}</h3>
      <p class="porque">${p.d}</p>
      <ul class="detalles">${p.det.map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="precio"><s>${fmt(p.a)}</s> <strong>${fmt(p.p)}</strong>
        <em>${Math.round((1 - p.p / p.a) * 100)}% off</em></p>
      <div class="envio" data-envio="${slug}"></div>
      <a class="btn" href="pedido.html?p=${slug}">Reservar</a>`;
    cont.appendChild(art);
  });
  prepararFichas();
  if ($('flot')) $('flot').href = waLink(`Hola, tengo una consulta por ${cat}.`);
}

/* seguimiento */
function initSeguimiento() {
  const CLAVE_API = 'portal_api';
  let datos = [], temporizador = null, api = '';

  const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const soloDig = s => String(s ?? '').replace(/\D/g,'');

  const normalizar = d => ({
    cliente: d.cliente || '', telefono: d.telefono || '', producto: d.producto || '',
    fecha: d.fecha || '', direccion: d.direccion || '', localidad: d.localidad || '',
    seguimiento: d.seguimiento || '', estado: d.estado || 'Pendiente'
  });

  const fmtFecha = f => {
    if (!f) return '—';
    const p = String(f).split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : f;
  };

  function jsonp(url) {
    return new Promise((res, rej) => {
      const cb = 'cb' + Math.random().toString(36).slice(2);
      const s = document.createElement('script');
      const fin = () => { try { delete window[cb]; } catch (e) { window[cb] = undefined; } s.remove(); };
      window[cb] = d => { res(d); fin(); };
      s.src = url + (url.includes('?') ? '&' : '?') + 'prefix=' + cb;
      s.onerror = () => { rej(new Error('jsonp')); fin(); };
      document.body.appendChild(s);
      setTimeout(() => { if (window[cb]) { rej(new Error('timeout')); fin(); } }, 12000);
    });
  }

  const guardar = l => { try { localStorage.setItem('portal_datos', JSON.stringify(l)); } catch (e) {} };
  const leerLocal = () => { try { return JSON.parse(localStorage.getItem('portal_datos')) || []; } catch (e) { return []; } };

  async function traerRemoto() {
    if (!api) return false;
    try {
      const j = await jsonp(api + '?accion=listar');
      if (j && j.ok && j.pedidos) {
        datos = j.pedidos.map(normalizar).filter(d => d.cliente || d.seguimiento);
        guardar(datos); return true;
      }
    } catch (e) {}
    try {
      const r = await fetch(api + '?accion=listar');
      const j = await r.json();
      if (j && j.ok && j.pedidos) {
        datos = j.pedidos.map(normalizar).filter(d => d.cliente || d.seguimiento);
        guardar(datos); return true;
      }
    } catch (e2) {}
    return false;
  }

  async function cargar() {
    $('fuente').textContent = 'Actualizando...';
    if (await traerRemoto()) { $('fuente').textContent = 'Datos en vivo'; return; }
    datos = leerLocal().map(normalizar);
    $('fuente').textContent = api ? 'Sin conexión · datos guardados' : 'Datos locales';
  }

  async function buscarRemoto(q) {
    const u = new URL(api);
    u.searchParams.set('accion', 'buscar');
    u.searchParams.set('q', q);
    const r = await fetch(u);
    const j = await r.json();
    if (!j || !j.ok) throw new Error('api');
    return (j.pedidos || []).map(normalizar);
  }

  function buscarLocal(q) {
    const nq = norm(q), dq = soloDig(q);
    if (!nq && !dq) return [];
    return datos.filter(d =>
      (dq.length >= 3 && soloDig(d.seguimiento).includes(dq)) ||
      (dq.length >= 6 && soloDig(d.telefono).includes(dq)) ||
      (nq && norm(d.cliente).includes(nq)));
  }

  const claseEstado = e => {
    const n = norm(e);
    if (n.includes('entreg')) return 'entregado';
    if (n.includes('transit') || n.includes('camino') || n.includes('repart') || n.includes('despach')) return 'transito';
    return 'pendiente';
  };

  function pasos(estado) {
    const c = claseEstado(estado);
    const base = [
      { t: 'Pedido registrado', s: 'Recibimos los datos del envío.' },
      { t: 'En camino', s: 'Tu pedido está en tránsito hacia el domicilio.' },
      { t: 'Entregado', s: 'El pedido fue entregado.' }
    ];
    return base.map((p, i) => {
      let st = 'pending';
      if (c === 'entregado') st = 'done';
      else if (c === 'transito') st = i === 0 ? 'done' : (i === 1 ? 'current' : 'pending');
      else st = i === 0 ? 'current' : 'pending';
      return { t: p.t, s: p.s, st };
    });
  }

  const fila = (k, v, extra) => `<div class="dato"><span>${esc(k)}</span><b>${esc(v)}${extra || ''}</b></div>`;

  function cardHTML(d) {
    const c = claseEstado(d.estado);
    const entregado = c === 'entregado';
    const demora = !entregado && d.fecha && new Date(d.fecha + 'T23:59:59') < new Date();
    const t = pasos(d.estado).map(p =>
      `<li class="${p.st}"><strong>${esc(p.t)}</strong><small>${esc(p.s)}</small></li>`).join('');
    return `<article class="tarjeta">
      <div class="th"><div><span class="etq">N.º de pedido</span>
      <strong class="seg">${esc(d.seguimiento || 'Sin número')}</strong></div>
      <span class="chip ${c}">${esc(d.estado)}</span></div>
      <ol class="timeline">${t}</ol>
      <div class="datos">
        ${fila('Cliente', d.cliente || '—')}
        ${fila('Producto', d.producto || '—')}
        ${fila(entregado ? 'Entregado el' : 'Entrega estimada', fmtFecha(d.fecha),
               demora ? ' <span class="alerta">Demorado</span>' : '')}
        ${fila('Dirección', (d.direccion || '—') + (d.localidad ? ', ' + d.localidad : ''))}
        ${fila('Teléfono', d.telefono || '—')}
      </div></article>`;
  }

  async function renderResultado(q) {
    const cont = $('resultado');
    if (!q) {
      cont.innerHTML = `<div class="caja vacio"><span class="ico">📦</span>
        <h3>Consultá tu envío</h3><p>Escribí tu número de pedido en el buscador de arriba.</p></div>`;
      return;
    }
    let lista;
    try { lista = await buscarRemoto(q); } catch (e) { lista = buscarLocal(q); }
    if (!lista.length) {
      cont.innerHTML = `<div class="caja vacio"><span class="ico">📦</span>
        <h3>No encontramos ese pedido</h3>
        <p>Revisá el número o probá con tu teléfono.
        <a href="https://wa.me/${CFG.wsp}">Escribinos por WhatsApp</a>.</p></div>`;
      return;
    }
    cont.innerHTML = lista.map(cardHTML).join('');
  }

  const qs = new URLSearchParams(location.search);
  const apiParam = qs.get('api');
  if (apiParam) { api = apiParam; localStorage.setItem(CLAVE_API, api); }
  else api = localStorage.getItem(CLAVE_API) || CFG.script || '';

  $('formBuscar').addEventListener('submit', ev => { ev.preventDefault(); renderResultado($('q').value.trim()); });
  $('q').addEventListener('input', function () {
    clearTimeout(temporizador);
    const v = this.value.trim();
    temporizador = setTimeout(() => renderResultado(v), 250);
  });
  $('btnActualizar').addEventListener('click', async () => {
    await cargar(); renderResultado($('q').value.trim());
  });

  let pre = qs.get('seg') || '';
  if (!pre && qs.get('d')) {
    try {
      const o = JSON.parse(b64dec(qs.get('d')));
      const arr = Array.isArray(o) ? o : [o];
      datos = arr.map(normalizar).concat(datos);
      pre = arr[0]?.seguimiento || '';
    } catch (e) {}
  }

  (async () => {
    await cargar();
    if (pre) { $('q').value = pre; renderResultado(pre); }
    else renderResultado('');
    setInterval(async () => {
      if (document.visibilityState === 'visible' && $('q').value.trim()) {
        await cargar(); renderResultado($('q').value.trim());
      }
    }, 60000);
  })();
}

/* gracias */
function initGracias() {
  const d = JSON.parse(sessionStorage.getItem('pedido') || '{}');
  let html = `<div><span>Pedido</span><b>${d.pedido || '-'}</b></div>
    <div><span>Producto</span><b>${d.producto || '-'} x${d.cantidad || 1}</b></div>
    <div><span>Total</span><b>${fmt(d.total)}</b></div>
    <div><span>Flete</span><b>${d.retiro ? 'retiro en depósito' : fmt(d.flete)}</b></div>`;
  if (d.sena) html += `<div><span>Seña 50%</span><b>${fmt(d.sena)}</b></div>
    <div><span>Al recibir</span><b>${fmt(d.total - d.sena)}</b></div>`;
  $('box').innerHTML = html;
  if (d.segLink) $('seg').href = d.segLink;
  $('wsp').href = waLink(`Hola, soy ${d.nombre || ''}, reservé el pedido ${d.pedido || ''}.`);
}

/* arrepentimiento */
function initArrepentimiento() {
  $('f').addEventListener('submit', e => {
    e.preventDefault();
    const t = ['ARREPENTIMIENTO', '', 'Pedido: ' + $('p').value, 'Nombre: ' + $('n').value,
      'Motivo: ' + $('m').value, 'Detalle: ' + ($('d').value || '-')].join('\n');
    fetch(`https://api.telegram.org/bot${CFG.bot}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CFG.chat, text: t })
    }).finally(() => location.href = waLink('Hola, pedí una devolución por el pedido ' + $('p').value));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  arrancarContador($('cd'));
  document.querySelectorAll('img[data-fallback]').forEach(img => {
    img.addEventListener('error', () => { img.src = FOTO; }, { once: true });
  });
  if (document.querySelector('.ficha')) prepararFichas();
  if ($('lista')) initCategoria();
  if ($('formBuscar')) initSeguimiento();
  if ($('box')) initGracias();
  if ($('m') && $('p')) initArrepentimiento();
  if ($('flot') && !$('lista')) $('flot').href = waLink('Hola, tengo una consulta por el artículo.');
});
