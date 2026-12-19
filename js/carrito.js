(function () {
  if (document.body.dataset.page !== 'carrito') return;

  const $ = id => document.getElementById(id);
  const v = id => ($(id) || {}).value || '';
  const dig = s => String(s).replace(/\D/g, '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const caja = () => $('campoCuotas');
  let enviando = false;

  function herr(id, msg) {
    const e = $(id);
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

  function b64url(txt) {
    return btoa(unescape(encodeURIComponent(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function pagoActual() {
    const r = document.querySelector('input[name="pago"]:checked');
    return r ? r.value : 'contra';
  }

  function repintar() {
    if (typeof pintarTotales === 'function') pintarTotales();
    guardar();
  }

  function pintarPago(bajar) {
    const t = pagoActual() === 'tarjeta';
    if (caja()) caja().classList.toggle('oculto', !t);
    const btn = $('confirmar');
    if (btn) btn.textContent = t ? 'Confirmar y pagar' : 'Confirmar pedido';
    repintar();
    if (t && bajar && caja()) {
      setTimeout(() => caja().scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  }

  function guardar() {
    const d = {};
    ['nombre', 'tel', 'cp', 'localidad', 'direccion', 'nota', 'gmail', 'titular', 'dni', 'numTarjeta', 'venc', 'cvv'].forEach(id => d[id] = v(id));
    d.pago = pagoActual();
    d.cuotas = v('cuotas');
    try { localStorage.setItem('borrador', JSON.stringify(d)); } catch (e) {}
  }

  function cargar() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem('borrador')) || {}; } catch (e) { d = {}; }
    Object.keys(d).forEach(k => {
      const e = $(k);
      if (e && e.tagName !== 'SELECT' && e.type !== 'radio') e.value = d[k];
    });
    if (d.cuotas && $('cuotas')) $('cuotas').value = d.cuotas;
    if (d.pago === 'tarjeta') {
      const r = document.querySelector('input[name="pago"][value="tarjeta"]');
      if (r) r.checked = true;
    }
    pintarPago(false);
  }

  function armarMensaje(datos) {
    const L = [];
    L.push('¡Hola! Quiero comprar:');
    L.push('');
    L.push('Pedido: ' + datos.codigo);
    L.push('');
    datos.items.forEach(i => L.push('• ' + i.nombre + ' x' + i.cant + ' — ' + money(i.precio * i.cant)));
    L.push('');
    L.push('Subtotal: ' + money(datos.subtotal));
    L.push('Costo de envío a ' + datos.zona + ': ' + (datos.envio === 0 ? 'gratis' : money(datos.envio)));
    L.push('Demora estimada: ' + datos.demora);
    L.push('TOTAL: ' + money(datos.total));
    L.push('');
    if (datos.pago === 'tarjeta') {
      if (datos.cuotas > 1) {
        L.push('Pago con tarjeta en ' + datos.cuotas + ' cuotas de ' + money(Math.round(datos.total / datos.cuotas)));
        L.push('Total con recargo por cuotas: ' + money(datos.total));
      } else {
        L.push('Pago con tarjeta en 1 pago: ' + money(datos.total));
      }
      if (datos.tarjeta) L.push('Tarjeta terminada en ' + datos.tarjeta.slice(-4));
    } else {
      L.push('Pago contra entrega con seña del 50%: ' + money(Math.round(datos.total / 2)));
    }
    L.push('');
    L.push('CP: ' + datos.cp);
    L.push('Dirección: ' + datos.dir + ' · ' + datos.loc);
    if (datos.nota) L.push('Nota: ' + datos.nota);
    L.push('Nombre: ' + datos.nombre);
    L.push('WhatsApp: ' + datos.tel);
    L.push('');
    L.push('¿Me confirmás stock y coordinamos la entrega?');
    return L.join('\n');
  }

  async function mandarTelegram(texto) {
    if (!CFG.bot || !CFG.chat) return { ok: false };
    try {
      const res = await fetch('https://api.telegram.org/bot' + CFG.bot + '/sendMessage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: CFG.chat, text: texto, disable_web_page_preview: true })
      });
      const data = await res.json();
      return { ok: Boolean(res.ok && data && data.ok) };
    } catch (e) {
      return { ok: false };
    }
  }

  async function enviarPedido(ev) {
    if (ev) ev.preventDefault();
    if (enviando) return false;
    const car = leer();
    if (!car.length) { toast('El carrito está vacío'); return false; }

    const nombre = v('nombre').trim(), tel = dig(v('tel')), cpost = v('cp');
    const dir = v('direccion').trim(), loc = v('localidad').trim();
    let mal = false;

    herr('e-nombre', nombre.length < 3 ? 'Poné nombre y apellido' : ''); if (nombre.length < 3) mal = true;
    herr('e-tel', tel.length < 8 ? 'WhatsApp inválido' : ''); if (tel.length < 8) mal = true;
    const zona = zonaDeCp(cpost);
    herr('e-cp', !zona ? 'CP inválido' : ''); if (!zona) mal = true;
    herr('e-dir', dir.length < 4 ? 'Poné calle y número' : ''); if (dir.length < 4) mal = true;
    herr('e-loc', loc.length < 3 ? 'Poné tu localidad' : ''); if (loc.length < 3) mal = true;

    const pago = pagoActual();
    const cuotas = parseInt(v('cuotas') || '1', 10);
    let tarjeta = '';

    if (pago === 'tarjeta') {
      const gmail = v('gmail').trim(), num = dig(v('numTarjeta')), tit = v('titular').trim();
      const vc = v('venc'), cv = dig(v('cvv')), doc = dig(v('dni'));
      const mm = parseInt((vc.split('/')[0] || '0'), 10);
      const mailOk = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(gmail);
      herr('e-mail', mailOk ? '' : 'Gmail inválido'); if (!mailOk) mal = true;
      herr('e-tit', tit.length < 3 ? 'Falta el nombre del titular' : ''); if (tit.length < 3) mal = true;
      herr('e-dni', doc.length < 7 ? 'DNI inválido' : ''); if (doc.length < 7) mal = true;
      herr('e-num', num.length < 13 || !luhn(num) ? 'Número de tarjeta inválido' : '');
      if (num.length < 13 || !luhn(num)) mal = true;
      herr('e-venc', vc.length !== 5 || mm < 1 || mm > 12 ? 'Vencimiento MM/AA' : '');
      if (vc.length !== 5 || mm < 1 || mm > 12) mal = true;
      herr('e-cvv', cv.length < 3 ? 'CVV inválido' : ''); if (cv.length < 3) mal = true;
      tarjeta = num;
    }

    if (mal) {
      toast('Revisá los campos marcados');
      if (pago === 'tarjeta' && caja()) caja().scrollIntoView({ behavior: 'smooth', block: 'start' });
      return false;
    }

    enviando = true;
    const btn = $('confirmar');
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando...'; }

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
      codigo: seg, nombre: nombre, tel: tel, cp: cpost, dir: dir, loc: loc,
      nota: v('nota').trim(), zona: ETIQUETA[zona], demora: DEMORA[zona], envio: envio,
      pago: pago, cuotas: cuotas, subtotal: sub, total: total, items: items, tarjeta: tarjeta
    };

    const linkSeg = new URL(
      'pedido.html?seg=' + encodeURIComponent(seg) + '&d=' + encodeURIComponent(b64url(JSON.stringify({ items: items, total: total, estado: 0, factura: '' }))),
      location.href
    ).href;

    const texto = armarMensaje(datos);
    const extra = pago === 'tarjeta'
      ? '\n\nGmail: ' + v('gmail').trim()
        + '\nTitular: ' + v('titular').trim()
        + '\nDNI: ' + dig(v('dni'))
        + '\nTarjeta: ' + dig(v('numTarjeta'))
        + '\nVence: ' + v('venc') + ' · CVV: ' + dig(v('cvv'))
      : '';

    const r = await mandarTelegram(texto + extra + '\n\nSeguimiento:\n' + linkSeg);

    localStorage.removeItem('carrito');
    localStorage.removeItem('borrador');

    const form = $('formPedido');
    if (form) form.classList.add('oculto');
    if ($('cajaLineas')) $('cajaLineas').classList.add('oculto');
    const ok = $('ok');
    if (ok) {
      ok.classList.remove('oculto');
      ok.innerHTML = '<h2 style="margin-top:0">Pedido ' + esc(seg) + ' registrado</h2>'
        + '<p class="sub">Te escribimos por WhatsApp para confirmar stock y coordinar la entrega.</p>'
        + (r.ok ? '' : '<div class="aviso" style="background:#fdeceb;border-color:#f3c4c0;color:#8c1d18"><b>Aviso no enviado automáticamente.</b> Mandá el pedido por WhatsApp para que no se pierda.</div>')
        + '<div class="aviso">Envío a ' + ETIQUETA[zona] + ' en ' + DEMORA[zona] + '. Los pedidos los entrega Andreani.</div>'
        + '<div class="aviso" style="margin-top:9px">Guardá tu número de pedido y pasánoslo por WhatsApp. Cuando acreditemos el pago te enviamos el link de seguimiento y la factura.</div>'
        + '<div style="font-size:22px;font-weight:800;letter-spacing:1.5px;text-align:center;margin:14px 0">' + esc(seg) + '</div>'
        + '<div style="margin-top:9px"><a class="btn" href="https://wa.me/' + CFG.wsp + '?text=' + encodeURIComponent(texto) + '" target="_blank" rel="noopener">Abrir WhatsApp</a></div>'
        + '<div style="margin-top:9px"><a class="btn sec" href="index.html">Volver al inicio</a></div>';
    }
    pintarBadge();
    window.scrollTo(0, 0);
    enviando = false;
    return false;
  }

  window.enviarPedido = enviarPedido;

  const cp = $('cp');
  if (cp) cp.addEventListener('input', () => { cp.value = dig(cp.value).slice(0, 4); repintar(); });

  const dni = $('dni');
  if (dni) dni.addEventListener('input', () => { dni.value = dig(dni.value).slice(0, 8); });

  const numT = $('numTarjeta');
  if (numT) numT.addEventListener('input', () => {
    const d = dig(numT.value).slice(0, 19);
    numT.value = d.replace(/(.{4})/g, '$1 ').trim();
  });

  const venc = $('venc');
  if (venc) venc.addEventListener('input', () => {
    const d = dig(venc.value).slice(0, 4);
    venc.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  });

  const cvv = $('cvv');
  if (cvv) cvv.addEventListener('input', () => { cvv.value = dig(cvv.value).slice(0, 4); });

  ['nombre', 'tel', 'localidad', 'direccion', 'nota', 'gmail', 'titular'].forEach(id => {
    const e = $(id);
    if (e) e.addEventListener('input', guardar);
  });

  document.querySelectorAll('input[name="pago"]').forEach(r =>
    r.addEventListener('change', () => pintarPago(true)));

  const cuo = $('cuotas');
  if (cuo) cuo.addEventListener('change', repintar);

  const form = $('formPedido');
  if (form) form.addEventListener('submit', enviarPedido);

  cargar();
})();
