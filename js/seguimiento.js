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
  caja.className = 'caja caja-factura';
  caja.innerHTML = '<a class="btn btn-factura" href="' + url + '" target="_blank" rel="noopener">'
    + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/></svg>'
    + 'Descargar factura</a>';
}

function decodificarDatos(raw) {
  if (!raw) return null;
  try {
    let norm = decodeURIComponent(raw).replace(/-/g, '+').replace(/_/g, '/');
    while (norm.length % 4) norm += '=';
    return JSON.parse(decodeURIComponent(escape(atob(norm))));
  } catch (e) {
    try {
      return JSON.parse(decodeURIComponent(escape(atob(raw))));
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
    pintar({ estado: 0, factura: '' }, seg);
  }
}

document.addEventListener('DOMContentLoaded', initSeguimiento);
