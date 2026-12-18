const PASOS = ['Pedido recibido', 'Pago acreditado', 'En preparación', 'En camino', 'Entregado'];

function pasosHTML(actual) {
  return PASOS.map(function (t, i) {
    return '<div class="paso' + (i <= actual ? ' on' : '') + '"><b>' + (i + 1) + '</b><span>' + t + '</span></div>';
  }).join('');
}

function pintarFactura(url) {
  const caja = document.getElementById('cajaFac');
  if (!caja) return;
  if (!url) {
    caja.className = 'caja oculto';
    caja.innerHTML = '';
    return;
  }
  caja.className = 'caja';
  caja.innerHTML = '<a class="btn" href="' + url + '" target="_blank" rel="noopener">Descargar PDF</a>';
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
  pintarFactura(datos.factura);
}

function initSeguimiento() {
  const q = new URLSearchParams(location.search);
  const seg = q.get('seg');
  if (!seg) {
    document.getElementById('seg').innerHTML = '<p class="vacio">Falta el número de pedido.</p>';
    return;
  }
  document.getElementById('codigo').textContent = seg;

  const datos = decodificarDatos(q.get('d'));
  if (datos && (Array.isArray(datos.items) || typeof datos.estado !== 'undefined')) {
    pintar(datos, seg);
  } else {
    document.getElementById('seg').innerHTML = '<p class="vacio">No encontramos el pedido ' + seg + '.</p>';
  }
}

document.addEventListener('DOMContentLoaded', initSeguimiento);
