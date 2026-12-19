const PASOS = ['Pedido recibido', 'Pago acreditado', 'En preparación', 'En camino', 'Entregado'];

function pasosHTML(actual) {
  return PASOS.map(function (t, i) {
    return '<div class="paso' + (i <= actual ? ' on' : '') + '"><b>' + (i + 1) + '</b><span>' + t + '</span></div>';
  }).join('');
}

function detalleHTML(datos) {
  if (!datos.items) return '';
  return datos.items.map(function (i) {
    return '<div class="tot"><span>' + i.nombre + ' x' + i.cant + '</span><span>' + money(i.precio * i.cant) + '</span></div>';
  }).join('') + '<div class="tot big"><span>Total</span><span>' + money(datos.total) + '</span></div>';
}

function pintarFactura(url) {
  const caja = document.getElementById('cajaFac');
  if (!url) { caja.className = 'caja oculto'; return; }
  caja.className = 'caja';
  caja.innerHTML = '<h2 style="margin-top:0">Comprobante</h2>'
    + '<a class="btn sec" href="' + url + '" target="_blank" rel="noopener">Ver factura</a>';
}

function pintar(datos, codigo) {
  document.getElementById('codigo').textContent = codigo;
  const estado = typeof datos.estado === 'number' ? datos.estado : 0;
  document.getElementById('seg').innerHTML = pasosHTML(estado);
  document.getElementById('det').innerHTML = detalleHTML(datos);
  pintarFactura(datos.factura);
  if (estado === 4) {
    const a = document.getElementById('ayuda');
    a.className = 'caja';
    a.innerHTML = '<h2 style="margin-top:0">¿Algo salió mal?</h2>'
      + '<p class="sub">Escribinos con el número de pedido y lo resolvemos.</p>'
      + '<a class="btn" href="https://wa.me/' + CFG.wsp + '?text=' + encodeURIComponent('Hola, consulto por el pedido ' + codigo) + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>';
  }
}

function decodificar(txt) {
  if (!txt) return {};
  let t = txt.replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  try { return JSON.parse(decodeURIComponent(atob(t))); } catch (e) { return {}; }
}

function initSeguimiento() {
  const q = new URLSearchParams(location.search);
  const seg = q.get('seg');
  if (!seg) {
    document.getElementById('seg').innerHTML = '<p class="vacio">Falta el número de pedido.<br><br><a class="btn mini" href="tienda.html">Ver productos</a></p>';
    return;
  }
  document.getElementById('codigo').textContent = seg;
  const local = decodificar(q.get('d'));

  const hayScript = CFG.script && CFG.script.indexOf('PEGAR') === -1;
  const pedir = hayScript
    ? fetch(CFG.script + '?accion=uno&clave=' + encodeURIComponent(CFG.clave) + '&codigo=' + encodeURIComponent(seg))
        .then(function (r) { return r.json(); })
        .then(function (j) { return j && j.pedido ? j.pedido : null; })
        .catch(function () { return null; })
    : Promise.resolve(null);

  pedir.then(function (remoto) {
    if (remoto) {
      let items = [];
      try { items = JSON.parse(remoto.items || '[]'); } catch (e) { items = []; }
      pintar({ items: items, total: remoto.total, estado: Number(remoto.estado) || 0, factura: remoto.factura }, seg);
    } else if (local.items) {
      pintar(local, seg);
    } else {
      document.getElementById('seg').innerHTML = '<p class="vacio">No encontramos el pedido ' + seg + '.<br><br><a class="btn mini" href="https://wa.me/' + CFG.wsp + '" target="_blank" rel="noopener">Consultar por WhatsApp</a></p>';
    }
  });
}

document.addEventListener('DOMContentLoaded', initSeguimiento);
