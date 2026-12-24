(function(){
  const PAGINAS = {
    ventiladores: 'ventiladores.html',
    aires: 'aires.html',
    freezers: 'freezers.html',
    gazebos: 'gazebos.html',
    calor: 'calor.html'
  };
  const FOTOS = {
    ventiladores: 'img/04.jpg',
    aires: 'img/07.jpg',
    freezers: 'img/12.jpg',
    gazebos: 'img/17.jpg',
    calor: 'img/27.jpg'
  };

  function tarjeta(p){
    return '<article class="card">'
      + '<a href="producto.html?id=' + p.id + '"><img src="' + p.img + '" alt="' + p.nombre + '" loading="lazy"></a>'
      + '<span class="stock' + (p.stock <= 5 ? ' bajo' : '') + '">'
      + (p.stock <= 5 ? 'Últimas ' + p.stock + ' unidades' : 'Stock disponible') + '</span>'
      + '<a class="nom" href="producto.html?id=' + p.id + '">' + p.nombre + '</a>'
      + '<div class="pre">$' + p.precio.toLocaleString('es-AR') + '<small>3 cuotas sin interés</small></div>'
      + '<div style="padding:0 10px 10px;margin-top:auto">'
      + '<button class="btn" data-id="' + p.id + '">Agregar</button></div>'
      + '</article>';
  }

  function cuenta(){
    const cat = document.body.dataset.cat;
    const n = cat
      ? PRODUCTOS.filter(function(p){ return p.cat === cat; }).length
      : PRODUCTOS.length;
    document.querySelectorAll('[data-cuenta]').forEach(function(el){
      el.textContent = n;
    });
  }

  function circulos(){
    const c = document.getElementById('cats');
    if(!c || typeof CATEGORIAS === 'undefined') return;
    c.innerHTML = CATEGORIAS.map(function(x){
      return '<a class="circ-item" href="' + PAGINAS[x.id] + '">'
        + '<img src="' + FOTOS[x.id] + '" alt="' + x.nombre + '" loading="lazy">'
        + '<span>' + x.nombre + '</span></a>';
    }).join('');
  }

  function destacados(){
    const cont = document.getElementById('destacados');
    if(!cont) return;
    const piletas = PRODUCTOS.filter(function(p){ return p.cat === 'calor' && /pileta|piscina|pilet/i.test(p.nombre); });
    const resto = PRODUCTOS.filter(function(p){ return piletas.indexOf(p) === -1; });
    cont.innerHTML = piletas.concat(resto).map(tarjeta).join('');
  }

  function buscador(){
    const inp = document.getElementById('buscar');
    if(!inp || document.body.dataset.page === 'buscar') return;
    inp.addEventListener('keydown', function(e){
      if(e.key === 'Enter' && inp.value.trim()){
        location.href = 'buscar.html?q=' + encodeURIComponent(inp.value.trim());
      }
    });
  }

  function carrusel(){
    const car = document.getElementById('carrusel');
    if(!car) return;
    const slides = car.querySelectorAll('.slide');
    const pts = document.getElementById('puntos');
    let i = 0;
    if(pts){
      slides.forEach(function(_, n){
        const d = document.createElement('i');
        if(!n) d.className = 'on';
        pts.appendChild(d);
      });
      setInterval(function(){
        slides[i].classList.remove('on');
        pts.children[i].classList.remove('on');
        i = (i + 1) % slides.length;
        slides[i].classList.add('on');
        pts.children[i].classList.add('on');
      }, 4000);
    }
  }

  function iniciar(){
    cuenta();
    circulos();
    destacados();
    buscador();
    carrusel();
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
