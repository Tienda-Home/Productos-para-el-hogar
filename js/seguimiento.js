const PASOS = ['Pedido recibido', 'Pago acreditado', 'En preparación', 'En camino', 'Entregado'];

function pasosHTML(actual) {
  return PASOS.map(function (t, i) {
    return '<div class="paso' + (i <= actual ? ' on' : '') + '"><b>' + (i + 1) + '</b><span>' + t + '</span></div>';
  }).join('');
}

function detalleHTML(datos) {
  if (!datos || !Array.isArray(datos.items) || !datos.items.length) return '';
  return datos.items.map(function (i) {
    return '<div class="tot"><span>' + i.nombre + ' x' + i.cant + '</span><span>' + money(i.precio * i.cant) + '</span></div>';
  }).join('') + (typeof datos.total === 'number'
    ? '<div class="tot big"><span>Total</span><span>' + money(datos.total) + '</span></div>'
    : '');
}

function pintarFactura(url) {
  const caja = document.getElementById('cajaFac');
  if (!caja) return;
  if (!url) { caja.className = 'caja oculto'; return; }
  caja.className = 'caja';
  caja.innerHTML = '<h2 style="margin-top:0">Comprobante</h2>'
    + '<a class="btn sec" href="' + url + '" target="_blank" rel="noopener">Ver / Descargar factura (PDF)</a>';
}

function decodificarDatos(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(escape(atob(raw))));
  } catch (e) {
    try {
      return JSON.parse(decodeURIComponent(atob(raw)));
    } catch (e2) {
      return null;
    }
  }
}

function pintar(datos, codigo) {
  document.getElementById('codigo').textContent = codigo;
  const estado = typeof datos.estado === 'number' ? datos.estado : (Number(datos.estado) || 0);
  document.getElementById('seg').innerHTML = pasosHTML(estado);
  document.getElementById('det').innerHTML = detalleHTML(datos);
  pintarFactura(datos.factura);
  if (estado === 4) {
    const a = document.getElementById('ayuda');
    if (a) {
      a.className = 'caja';
      a.innerHTML = '<h2 style="margin-top:0">¿Algo salió mal?</h2>'
        + '<p class="sub">Escribinos con el número de pedido y lo resolvemos.</p>'
        + '<a class="btn" href="https://wa.me/' + CFG.wsp + '?text=' + encodeURIComponent('Hola, consulto por el pedido ' + codigo) + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>';
    }
  }
}

function initSeguimiento() {
  const q = new URLSearchParams(location.search);
  const seg = q.get('seg');
  if (!seg) {
    document.getElementById('seg').innerHTML = '<p class="vacio">Falta el número de pedido.<br><br><a class="btn mini" href="tienda.html">Ver productos</a></p>';
    return;
  }
  document.getElementById('codigo').textContent = seg;

  const datos = decodificarDatos(q.get('d'));
  if (datos && (Array.isArray(datos.items) || typeof datos.estado !== 'undefined')) {
    pintar(datos, seg);
  } else {
    document.getElementById('seg').innerHTML = '<p class="vacio">No encontramos los datos del pedido ' + seg + '.<br><br><a class="btn mini" href="https://wa.me/' + CFG.wsp + '" target="_blank" rel="noopener">Consultar por WhatsApp</a></p>';
  }
}

document.addEventListener('DOMContentLoaded', initSeguimiento);
