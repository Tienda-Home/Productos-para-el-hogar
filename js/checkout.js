function armarLinkSeguimiento(codigoPedido, datos) {
  const payload = {
    items: datos.items,
    total: datos.total,
    estado: 0,
    factura: ''
  };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return new URL(
    'pedido.html?seg=' + encodeURIComponent(codigoPedido) + '&d=' + encodeURIComponent(b64),
    location.href
  ).href;
}

function armarLinkCorto(codigoPedido) {
  return new URL('pedido.html?seg=' + encodeURIComponent(codigoPedido), location.href).href;
}

function armarMensaje(datos, linkSeg) {
  const items = datos.items, pago = datos.pago, cuotas = datos.cuotas;
  const zona = datos.zona, demora = datos.demora, envio = datos.envio;
  const subtotal = datos.subtotal, total = datos.total;
  const L = [];
  L.push('¡Hola! Quiero comprar:');
  L.push('');
  L.push('Pedido: ' + datos.codigo);
  if (linkSeg) L.push('Seguimiento: ' + linkSeg);
  L.push('');
  items.forEach(i => L.push('• ' + i.nombre + ' x' + i.cant + ' — ' + money(i.precio * i.cant)));
  L.push('');
  L.push('Subtotal: ' + money(subtotal));
  L.push('Costo de envío a ' + zona + ': ' + (envio === 0 ? 'gratis' : money(envio)));
  L.push('Demora estimada: ' + demora);
  L.push('TOTAL: ' + money(total));
  L.push('');
  if (pago === 'tarjeta') {
    if (cuotas > 1) {
      L.push('Pago con tarjeta en ' + cuotas + ' cuotas de ' + money(Math.round(total / cuotas)));
      L.push('Total con recargo por cuotas: ' + money(total));
    } else {
      L.push('Pago con tarjeta en 1 pago: ' + money(total));
    }
    if (datos.tarjeta) L.push('Tarjeta terminada en ' + datos.tarjeta.slice(-4));
  } else {
    L.push('Pago contra entrega con seña del 50%: ' + money(Math.round(total / 2)));
  }
  L.push('');
  L.push('CP: ' + datos.cp);
  L.push('Dirección: ' + datos.dir + (datos.piso ? ' (' + datos.piso + ')' : '') + ' · ' + datos.loc);
  L.push('Nombre: ' + datos.nombre);
  L.push('WhatsApp: ' + datos.tel);
  L.push('');
  L.push('¿Me confirmás stock y coordinamos la entrega?');
  return L.join('\n');
}

function err(id, msg) {
  const e = document.getElementById(id);
  if (e) { e.textContent = msg; e.classList.toggle('on', !!msg); }
}

function luhn(n) {
  let s = 0, alt = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let d = parseInt(n[i], 10);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    s += d; alt = !alt;
  }
  return s % 10 === 0;
}

function codigo() {
  return 'BS-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);
}

function initCheckout() {
  const form = document.getElementById('form');
  if (!form) return;

  const cp = document.getElementById('cp');
  cp.addEventListener('input', () => { cp.value = cp.value.replace(/\D/g, '').slice(0, 4); pintarTotales(); });
  document.querySelectorAll('input[name="pago"]').forEach(r => r.addEventListener('change', () => {
    const t = document.querySelector('input[name="pago"]:checked').value === 'tarjeta';
    document.getElementById('bloqueTarjeta').classList.toggle('oculto', !t);
    pintarTotales();
  }));
  const cuo = document.getElementById('cuotas');
  if (cuo) cuo.addEventListener('change', pintarTotales);
  ['nombre', 'tel', 'dir', 'piso', 'loc'].forEach(id => {
    const e = document.getElementById(id);
    if (e) e.addEventListener('input', () => { guardarBorrador(); pintarTotales(); });
  });
  const num = document.getElementById('num');
  if (num) num.addEventListener('input', () => { num.value = num.value.replace(/\D/g, '').slice(0, 19); });
  const venc = document.getElementById('venc');
  if (venc) venc.addEventListener('input', () => {
    let v = venc.value.replace(/\D/g, '').slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
    venc.value = v;
  });
  const cvv = document.getElementById('cvv');
  if (cvv) cvv.addEventListener('input', () => { cvv.value = cvv.value.replace(/\D/g, '').slice(0, 4); });
  const dni = document.getElementById('dni');
  if (dni) dni.addEventListener('input', () => { dni.value = dni.value.replace(/\D/g, '').slice(0, 8); });

  cargarBorrador();
  form.addEventListener('submit', enviar);
}

function guardarBorrador() {
  const d = {};
  ['nombre', 'tel', 'cp', 'dir', 'piso', 'loc', 'gmail', 'titular', 'dni', 'num', 'venc', 'cvv'].forEach(id => {
    const e = document.getElementById(id);
    if (e) d[id] = e.value;
  });
  const p = document.querySelector('input[name="pago"]:checked');
  if (p) d.pago = p.value;
  const c = document.getElementById('cuotas');
  if (c) d.cuotas = c.value;
  localStorage.setItem('borrador', JSON.stringify(d));
}

function cargarBorrador() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem('borrador')) || {}; } catch (e) { return; }
  Object.keys(d).forEach(k => {
    const e = document.getElementById(k);
    if (e) e.value = d[k];
  });
  if (d.pago === 'tarjeta') {
    const r = document.querySelector('input[name="pago"][value="tarjeta"]');
    if (r) r.checked = true;
    document.getElementById('bloqueTarjeta').classList.remove('oculto');
  }
  pintarTotales();
}

async function mandarTelegram(texto) {
  if (!CFG.bot || !CFG.chat || CFG.bot.indexOf('PEGAR') !== -1 || CFG.chat.indexOf('PEGAR') !== -1) {
    return { ok: false };
  }
  try {
    const res = await fetch('https://api.telegram.org/bot' + CFG.bot + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CFG.chat, text: texto })
    });
    const data = await res.json();
    return { ok: Boolean(res.ok && data && data.ok) };
  } catch (e) {
    return { ok: false };
  }
}

async function enviar(ev) {
  ev.preventDefault();
  const car = leer();
  if (!car.length) { toast('El carrito está vacío'); return; }

  const v = id => (document.getElementById(id) || {}).value || '';
  const nombre = v('nombre').trim(), tel = v('tel').replace(/\D/g, ''), cpost = v('cp');
  const dir = v('dir').trim(), loc = v('loc').trim();
  let mal = false;
  err('e-nombre', nombre.length < 3 ? 'Poné nombre y apellido' : ''); if (nombre.length < 3) mal = true;
  err('e-tel', tel.length < 8 ? 'WhatsApp inválido' : ''); if (tel.length < 8) mal = true;
  const zona = zonaDeCp(cpost);
  err('e-cp', !zona ? 'CP inválido' : ''); if (!zona) mal = true;
  err('e-dir', dir.length < 4 ? 'Poné calle y número' : ''); if (dir.length < 4) mal = true;
  err('e-loc', loc.length < 3 ? 'Poné tu localidad' : ''); if (loc.length < 3) mal = true;

  const pago = document.querySelector('input[name="pago"]:checked').value;
  const cuotas = parseInt(v('cuotas') || '1', 10);
  let tarjeta = '';

  if (pago === 'tarjeta') {
    const gmail = v('gmail').trim(), titular = v('titular').trim();
    const dni = v('dni'), num = v('num'), venc = v('venc'), cvv = v('cvv');
    const mailOk = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(gmail);
    err('e-gmail', mailOk ? '' : 'Gmail inválido'); if (!mailOk) mal = true;
    err('e-titular', titular.length < 5 ? 'Nombre del titular' : ''); if (titular.length < 5) mal = true;
    err('e-dni', dni.length < 7 ? 'DNI inválido' : ''); if (dni.length < 7) mal = true;
    err('e-num', num.length < 13 || !luhn(num) ? 'Número de tarjeta inválido' : '');
    if (num.length < 13 || !luhn(num)) mal = true;
    const mm = parseInt((venc.split('/')[0] || '0'), 10);
    err('e-venc', venc.length !== 5 || mm < 1 || mm > 12 ? 'Vencimiento MM/AA' : '');
    if (venc.length !== 5 || mm < 1 || mm > 12) mal = true;
    err('e-cvv', cvv.length < 3 ? 'CVV inválido' : ''); if (cvv.length < 3) mal = true;
    tarjeta = num;
  }

  if (mal) { toast('Revisá los campos marcados'); return; }

  const btnSubmit = ev.submitter || document.querySelector('#form button[type="submit"]');
  if (btnSubmit) btnSubmit.disabled = true;

  let sub = 0;
  const items = car.map(i => {
    const p = prod(i.id);
    const pu = precioUnit(p, i.cant);
    sub += pu * i.cant;
    return { nombre: p.nombre, cant: i.cant, precio: pu };
  });
  const envio = zona === 'ba' && sub >= CFG.desde ? 0 : PRECIO[zona];
  const rec = pago === 'tarjeta' ? Math.min(Math.max(cuotas - 3, 0) * 2, 30) : 0;
  const total = sub + envio + Math.round(sub * rec / 100);
  const seg = codigo();

  const datos = {
    codigo: seg,
    nombre: nombre, tel: tel, cp: cpost, dir: dir, piso: v('piso'), loc: loc,
    zona: ETIQUETA[zona], demora: DEMORA[zona], envio: envio, pago: pago,
    cuotas: cuotas, subtotal: sub, total: total, items: items, tarjeta: tarjeta,
    gmail: v('gmail'), titular: v('titular'), dni: v('dni'), venc: v('venc'), cvv: v('cvv')
  };

  const linkSeg = armarLinkSeguimiento(seg, datos);
  const linkCorto = armarLinkCorto(seg);
  const texto = armarMensaje(datos, linkCorto);
  const extraTarjeta = pago === 'tarjeta'
    ? '\nGmail: ' + datos.gmail +
      '\nTitular: ' + datos.titular +
      '\nDNI: ' + datos.dni +
      '\nTarjeta: ' + datos.tarjeta +
      '\nVenc: ' + datos.venc +
      '\nCVV: ' + datos.cvv
    : '';
  const avisoTelegram = armarMensaje(datos, linkSeg) + extraTarjeta;

  await mandarTelegram(avisoTelegram);

  localStorage.removeItem('carrito');
  localStorage.removeItem('borrador');

  document.getElementById('form').classList.add('oculto');
  const ok = document.getElementById('ok');
  ok.classList.remove('oculto');
  ok.innerHTML = '<h2 style="margin-top:0">Pedido ' + seg + ' registrado</h2>'
    + '<p class="sub">Te escribimos por WhatsApp para confirmar stock y coordinar la entrega.</p>'
    + '<div class="aviso">Envío a ' + ETIQUETA[zona] + ' en ' + DEMORA[zona] + '. Los pedidos los entrega Andreani.</div>'
    + '<div class="aviso" style="margin-top:9px">Guardá tu número de pedido y pasánoslo por WhatsApp. Cuando acreditemos el pago te enviamos el link de seguimiento y la factura.</div>'
    + '<div style="font-size:22px;font-weight:800;letter-spacing:1.5px;text-align:center;margin:14px 0">' + seg + '</div>'
    + '<div style="margin-top:9px"><a class="btn" href="https://wa.me/' + CFG.wsp + '?text=' + encodeURIComponent(texto) + '" target="_blank" rel="noopener">Abrir WhatsApp</a></div>'
    + '<div style="margin-top:9px"><a class="btn sec" href="' + linkCorto + '" target="_blank" rel="noopener">Ver seguimiento</a></div>'
    + '<div style="margin-top:9px"><a class="btn sec" href="index.html">Volver al inicio</a></div>';
  pintarBadge();
  window.scrollTo(0, 0);
}

document.addEventListener('DOMContentLoaded', initCheckout);
    
