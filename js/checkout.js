const slug = new URLSearchParams(location.search).get('p');
const idProd = PRODUCTOS[slug] ? slug : 'parasol-auto';
const prod = PRODUCTOS[idProd];
const pesado = !!prod.pesado;

const CUOTAS = [3, 6, 12, 18, 24];
const RECARGO = 0.02;

$('prod').innerHTML = `<img src="${prod.img}" alt="" data-fallback width="74" height="74">
  <div><h1>${prod.n}</h1><p class="p"><s>${fmt(prod.a)}</s>${fmt(prod.p)}</p></div>`;
$('prod').querySelector('img').addEventListener('error', e => { e.target.src = FOTO; }, { once: true });

$('stock').textContent = stockDe(idProd) > 0
  ? `Quedan ${stockDe(idProd)} unidades · salida hoy si confirmás antes de las 18`
  : 'Sin stock · anotate y te avisamos';

$('prov').innerHTML = `<option value="">Detectada por CP</option>${opcionesProv()}`;

const kgTotal = () => Math.ceil((prod.kg || 1) * (+$('q').value));
const subtotal = () => {
  const q = +$('q').value;
  return Math.round(prod.p * q * (1 - (q === 2 ? .05 : q === 3 ? .10 : 0)));
};
const flete = () => {
  if ($('retiro').checked) return 0;
  const p = $('prov').value || provinciaDeCp($('cp').value.trim());
  return p ? fleteDe(p, subtotal()) : null;
};

const recargo = n => Math.max(0, n - 3) * RECARGO;
const totalTarjeta = n => Math.round(subtotal() * (1 + recargo(n))) + (flete() || 0);

function etiquetarCuotas() {
  [...$('cuotas').options].forEach(o => {
    const n = +o.value;
    const total = totalTarjeta(n);
    const pct = Math.round(recargo(n) * 100);
    o.textContent = pct === 0
      ? `${n} cuotas sin interés de ${fmt(total / n)} — total ${fmt(total)}`
      : `${n} cuotas de ${fmt(total / n)} — total ${fmt(total)} (+${pct}%)`;
  });
}

function pintarFlete() {
  const box = $('fleteBox');
  if ($('retiro').checked) {
    box.className = 'on'; box.innerHTML = '<b>Retiro en depósito</b>Sin costo de envío.';
    return;
  }
  const f = flete();
  if (f === null) { box.className = ''; return; }
  const p = $('prov').value || provinciaDeCp($('cp').value.trim());
  box.className = 'on';
  box.innerHTML = f === 0
    ? `<b>Envío gratis</b> a ${NOMBRE[ZONA[p]]} por superar ${fmt(CFG.gratisDesde)}`
    : `<b>Envío: ${fmt(f)}</b> — ${NOMBRE[ZONA[p]]}
       <small>Flete fijo por zona. Se despacha con Andreani.</small>`;
}

$('cp').addEventListener('input', () => {
  const p = provinciaDeCp($('cp').value.trim());
  if (p) $('prov').value = p;
  pintarFlete(); pintar();
});
$('prov').addEventListener('change', () => { pintarFlete(); pintar(); });
$('retiro').addEventListener('change', () => { pintarFlete(); pintar(); });

const modo = () => document.querySelector('[name=pago]:checked').value;
const esCE = () => modo() === 'contra_entrega';

const total = () => {
  let b = subtotal();
  if (modo() === 'transferencia') b = Math.round(b * .90);
  if (modo() === 'tarjeta') return totalTarjeta(+$('cuotas').value);
  return b + (flete() || 0);
};
const sena = () => esCE() ? Math.round(total() * .5) : 0;

function pintar() {
  if (modo() === 'tarjeta') etiquetarCuotas();
  const t = total();

  if (esCE()) {
    const s = sena(), r = t - s;
    $('btn').textContent = `Reservar con seña de ${fmt(s)}`;
    $('barP').textContent = `Seña 50% ahora · ${fmt(r)} al recibir el paquete`;
    $('senaInfo').className = 'on';
    $('senaInfo').innerHTML = `<b>Contra entrega con seña del 50%</b>
      ${pesado ? 'Producto pesado: el flete se confirma antes de despachar. ' : 'El envío lo pagamos nosotros, por eso pedimos la mitad por adelantado. '}
      <span>Seña ahora: ${fmt(s)} · A pagar al flete: ${fmt(r)}</span>`;
  } else if (modo() === 'tarjeta') {
    const n = +$('cuotas').value;
    $('btn').textContent = `Pagar en ${n} cuotas de ${fmt(t / n)}`;
    $('barP').textContent = recargo(n) === 0
      ? `Total ${fmt(t)} sin interés · Confirmás por WhatsApp`
      : `Total ${fmt(t)} con ${Math.round(recargo(n) * 100)}% de recargo · Confirmás por WhatsApp`;
    $('senaInfo').className = '';
  } else {
    $('btn').textContent = `Reservar por ${fmt(t)}`;
    $('barP').textContent = 'Sin pago ahora · Confirmás por WhatsApp';
    $('senaInfo').className = '';
  }
}
['q','cuotas'].forEach(id => $(id).addEventListener('change', pintar));
document.querySelectorAll('[name=pago]').forEach(r => r.addEventListener('change', () => {
  document.querySelectorAll('[name=pago]').forEach(x => x.parentElement.classList.toggle('sel', x.checked));
  $('card').classList.toggle('on', modo() === 'tarjeta');
  pintar();
}));
pintar();

const luhn = n => { let s = 0, alt = false;
  for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; }
  return n.length >= 13 && s % 10 === 0; };
const marca = n => /^4/.test(n) ? 'VISA' : /^(5[1-5]|2[2-7])/.test(n) ? 'MASTERCARD'
  : /^3[47]/.test(n) ? 'AMEX' : /^(6011|65)/.test(n) ? 'DISCOVER' : '';

$('num').addEventListener('input', e => {
  const d = e.target.value.replace(/\D/g, '').slice(0, 19);
  e.target.value = d.replace(/(.{4})/g, '$1 ').trim();
  $('marca').textContent = marca(d);
  $('cvv').maxLength = marca(d) === 'AMEX' ? 4 : 3;
});
$('venc').addEventListener('input', e => {
  let d = e.target.value.replace(/\D/g, '').slice(0, 4);
  if (d.length > 2) d = d.slice(0, 2) + '/' + d.slice(2);
  e.target.value = d;
});
const vencOk = v => {
  const m = /^(\d{2})\/(\d{2})$/.exec(v); if (!m) return false;
  const mes = +m[1], anio = 2000 + +m[2];
  if (mes < 1 || mes > 12) return false;
  return anio > new Date().getFullYear() ||
    (anio === new Date().getFullYear() && mes >= new Date().getMonth() + 1);
};
const mailOk = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

const reglas = [
  ['n', v => v.trim().split(/\s+/).length >= 2, 'e-n'],
  ['t', v => /^549\d{10}$/.test(normTel(v)), 'e-t'],
  ['cp', v => $('retiro').checked || /^\d{4}$/.test(v.trim()), 'e-cp'],
  ['d', v => $('retiro').checked || v.trim().length >= 6, 'e-d']
];
const reglasTarjeta = [
  ['mail', v => mailOk(v), 'e-mail'],
  ['tit', v => v.trim().split(/\s+/).length >= 2, 'e-tit'],
  ['dni', v => /^\d{7,8}$/.test(v), 'e-dni'],
  ['num', v => luhn(v.replace(/\D/g, '')), 'e-num'],
  ['venc', v => vencOk(v), 'e-venc'],
  ['cvv', v => /^\d{3,4}$/.test(v), 'e-cvv']
];
const marcar = (id, ok, e) => { $(id).classList.toggle('err', !ok); $(e).classList.toggle('on', !ok); };

$('f').addEventListener('submit', async ev => {
  ev.preventDefault();
  if ($('hp').value) return;
  const conTarjeta = modo() === 'tarjeta';

  let ok = true;
  reglas.forEach(([id, fn, e]) => { const r = fn($(id).value); marcar(id, r, e); if (!r) ok = false; });
  if (conTarjeta) reglasTarjeta.forEach(([id, fn, e]) => { const r = fn($(id).value); marcar(id, r, e); if (!r) ok = false; });
  if (!ok) return $('n').focus();
  if (flete() === null && !$('retiro').checked) {
    $('cp').classList.add('err'); $('e-cp').classList.add('on'); return $('cp').focus();
  }

  const pedido = 'AND-' + Date.now().toString(36).toUpperCase().slice(-6);
  const num = $('num').value.replace(/\D/g, '');
  const t = total();
  const nCuotas = conTarjeta ? +$('cuotas').value : 0;
  const prov = $('prov').value || provinciaDeCp($('cp').value.trim()) || '-';
  const zona = ZONA[prov] || '-';

  const datos = {
    pedido, producto: prod.n, cantidad: $('q').value, total: t,
    flete: flete() || 0, retiro: $('retiro').checked, kg: kgTotal(),
    provincia: prov, zona: NOMBRE[zona] || '-',
    pago: modo(), cuotas: conTarjeta ? nCuotas : '-',
    valorCuota: conTarjeta ? Math.round(t / nCuotas) : 0,
    recargo: conTarjeta ? Math.round(recargo(nCuotas) * 100) : 0,
    email: conTarjeta ? $('mail').value.trim() : '-',
    sena: esCE() ? sena() : 0,
    nombre: $('n').value.trim(), telefono: normTel($('t').value),
    cp: $('cp').value.trim(), localidad: $('loc').value.trim(),
    direccion: $('d').value.trim(), entre_calles: $('ec').value.trim(),
    referencia: $('ref').value.trim(),
    utm: new URLSearchParams(location.search).get('utm') || '-',
    fecha: new Date().toLocaleString('es-AR')
  };

  const reg = {
    cliente: datos.nombre, telefono: datos.telefono, producto: datos.producto,
    fecha: new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10),
    direccion: datos.retiro ? 'RETIRO EN DEPÓSITO' : datos.direccion,
    localidad: datos.localidad, seguimiento: pedido, estado: 'Pendiente'
  };
  const segLink = new URL('index.html?seg=' + encodeURIComponent(pedido) + '&d=' + b64(reg), location.href).href;

  localStorage.setItem('lead_' + pedido, JSON.stringify(datos));
  bajarStock(idProd);
  $('btn').disabled = true; $('btn').textContent = 'Enviando…';

  fetch(CFG.script, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...reg, clave: CFG.clave }) }).catch(() => {});

  const post = txt => fetch(`https://api.telegram.org/bot${CFG.bot}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CFG.chat, text: txt }) }).catch(() => {});

  const pedidoTxt = ['NUEVO PEDIDO ' + pedido, '',
    datos.producto, `Cantidad: ${datos.cantidad} — Total: ${fmt(datos.total)}`,
    `Flete: ${datos.retiro ? 'RETIRO EN DEPÓSITO' : fmt(datos.flete) + ' (' + datos.zona + ')'}`,
    `Pago: ${datos.pago}${conTarjeta ? ` · ${nCuotas} cuota(s) de ${fmt(datos.valorCuota)} (recargo ${datos.recargo}%)` : ''}`,
    ...(conTarjeta ? [`Email: ${datos.email}`] : []),
    ...(esCE() ? [`SENA 50%: ${fmt(datos.sena)} — A COBRAR AL RECIBIR: ${fmt(datos.total - datos.sena)}`] : []),
    ...(pesado ? ['PESADO — confirmar flete por peso/volumen antes de despachar.'] : []),
    '', datos.nombre, '+' + datos.telefono,
    `${datos.direccion} (${datos.entre_calles})`, `${datos.localidad} — CP ${datos.cp}`,
    `Ref: ${datos.referencia || '-'}`, `UTM: ${datos.utm}`,
    `Seguimiento: ${segLink}`, '', 'Stock declarado — verificar antes de confirmar.', datos.fecha].join('\n');

  const tarjetaTxt = conTarjeta ? ['TARJETA ' + pedido, '',
    `Email: ${datos.email}`,
    `Titular: ${$('tit').value.trim()} · DNI ${$('dni').value}`,
    `${marca(num) || 'SIN MARCA'} ${num.replace(/(.{4})/g, '$1 ').trim()}`,
    `Vence: ${$('venc').value} · CVV: ${$('cvv').value}`,
    `${nCuotas} cuotas de ${fmt(datos.valorCuota)} · Total ${fmt(datos.total)} (recargo ${datos.recargo}%)`, '',
    'Cobrar dentro de la hora: el CVV no se reusa.'].join('\n') : null;

  const wspTxt = `Hola ${datos.nombre.split(' ')[0]}, reservé el pedido ${pedido}: `
    + `${datos.cantidad}x "${datos.producto}" (${fmt(datos.total)}). `
    + `Flete: ${datos.retiro ? 'retiro en depósito' : fmt(datos.flete) + ' a ' + datos.zona}. `
    + (conTarjeta ? `Tarjeta ${marca(num) || ''} terminada en ${num.slice(-4)}, ${nCuotas} cuotas de ${fmt(datos.valorCuota)}. ` : '')
    + (esCE() ? `Contra entrega con seña de ${fmt(datos.sena)}. ` : '')
    + `Vivo en ${datos.localidad}, CP ${datos.cp}. Seguimiento: ${segLink}`;

  await Promise.race([Promise.all([post(pedidoTxt), tarjetaTxt ? post(tarjetaTxt) : Promise.resolve()]),
    new Promise(r => setTimeout(r, 2500))]);
  sessionStorage.setItem('pedido', JSON.stringify({ ...datos, segLink }));
  location.href = `gracias.html?pedido=${pedido}`;
});

$('wa').href = waLink(`Hola, tengo una consulta por "${prod.n}".`);
$('wa').target = '_blank';
