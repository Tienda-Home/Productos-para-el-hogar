/* ===== COMPLETÁ SOLO ESTE BLOQUE ===== */
const CFG = {
  tienda: 'Brisa Sur',
  bot: '9233183719:AAE8cPT1ukjwyfy-p4wbz3Oc0M9zkoOGsLE',
  chat: '7524834601',
  wsp: '5491166798131',
  script: '',
  clave: '',
  desde: 250000
};
/* ===================================== */

const PRECIO = { ba: 15500, sur: 27500, norte: 32500 };
const DEMORA = { ba: '24 a 48 h', sur: '3 a 6 días', norte: '3 a 6 días' };
const ETIQUETA = { ba: 'Buenos Aires', sur: 'Sur del país', norte: 'Norte del país' };

function zonaDeCp(cp) {
  const limpio = String(cp || '').replace(/\D/g, '');
  if (limpio.length < 4) return null;
  const n = parseInt(limpio.slice(0, 4), 10);
  if (isNaN(n) || n < 1 || n > 9999) return null;
  if (n < 3000 || (n >= 7000 && n <= 7999)) return 'ba';
  if (n >= 3000 && n < 5000) return 'norte';
  return 'sur';
}

const CATEGORIAS = [
  { id: 'ventiladores', nombre: 'Ventiladores' },
  { id: 'aires', nombre: 'Aires acondicionados' },
  { id: 'freezers', nombre: 'Freezers' },
  { id: 'gazebos', nombre: 'Gazebos' },
  { id: 'calor', nombre: 'Aire libre' }
];

const PRODUCTOS = [
  { id: 1, cat: 'ventiladores', nombre: 'Ventilador de cuello recargable', precio: 19900, img: 'img/01.jpg', stock: 14, desc: 'Diseño liviano y ergonómico manos libres con recarga USB, ideal para caminatas, gimnasio o días de mucho calor al aire libre.' },
  { id: 2, cat: 'ventiladores', nombre: 'Turbo ventilador industrial 20"', precio: 89900, img: 'img/02.jpg', stock: 8, desc: 'Estructura metálica reforzada y gran caudal de aire para talleres, locales, galpones o ambientes amplios.' },
  { id: 3, cat: 'ventiladores', nombre: 'Ventilador de torre silencioso 46"', precio: 129900, img: 'img/03.jpg', stock: 6, desc: 'Formato estilizado de bajo nivel sonoro y oscilación amplia, pensado para dormitorios, oficinas y livings.' },
  { id: 4, cat: 'ventiladores', nombre: 'Ventilador de mesa 12" 3 velocidades', precio: 34900, img: 'img/04.jpg', stock: 21, desc: 'Compacto, estable y fácil de mover, con 3 velocidades regulables para escritorio, cocina o habitación.' },
  { id: 5, cat: 'ventiladores', nombre: 'Ventilador de techo 3 palas con luz', precio: 74900, img: 'img/05.jpg', stock: 9, desc: 'Combina ventilación uniforme en toda la sala con plafón de iluminación integrado para uso diario.' },
  { id: 6, cat: 'ventiladores', nombre: 'Mini ventilador USB de escritorio', precio: 14900, img: 'img/06.jpg', stock: 30, desc: 'Práctico y portátil para conectar a notebook, cargador o power bank mientras trabajás o estudiás.' },
  { id: 7, cat: 'aires', nombre: 'Aire portátil evaporativo 4 en 1', precio: 159900, img: 'img/07.jpg', stock: 7, desc: 'Enfría, humidifica, purifica y ventila sin necesidad de instalación fija ni salida al exterior.' },
  { id: 8, cat: 'aires', nombre: 'Aire split 3200W frío/calor', precio: 899000, img: 'img/08.jpg', stock: 4, desc: 'Climatización eficiente para todo el año con modo frío y calor, control remoto y bajo consumo.' },
  { id: 9, cat: 'aires', nombre: 'Aire split inverter 4500W', precio: 1249000, img: 'img/09.jpg', stock: 3, desc: 'Tecnología inverter que mantiene la temperatura estable con mayor ahorro energético y funcionamiento silencioso.' },
  { id: 10, cat: 'aires', nombre: 'Enfriador de aire portátil 10L', precio: 109900, img: 'img/10.jpg', stock: 11, desc: 'Depósito de 10 litros de fácil carga y ruedas para trasladarlo entre ambientes durante el verano.' },
  { id: 11, cat: 'aires', nombre: 'Mini split 2200W con instalación', precio: 679000, img: 'img/11.jpg', stock: 5, desc: 'Ideal para habitaciones o estudios pequeños, diseñado para climatizar rápido con comodidad.' },
  { id: 12, cat: 'freezers', nombre: 'Freezer horizontal 200L', precio: 649000, img: 'img/12.jpg', stock: 6, desc: 'Amplia capacidad interior con tapa de buen sellado térmico para conservar carnes, hielo y congelados.' },
  { id: 13, cat: 'freezers', nombre: 'Freezer horizontal 300L', precio: 829000, img: 'img/13.jpg', stock: 4, desc: 'Gran espacio de guardado para familias numerosas o comercios que necesitan almacenar más volumen.' },
  { id: 14, cat: 'freezers', nombre: 'Freezer exhibidor 400L', precio: 1099000, img: 'img/14.jpg', stock: 3, desc: 'Pensado para exhibir y conservar bebidas, helados o congelados con acceso cómodo y buena visibilidad.' },
  { id: 15, cat: 'freezers', nombre: 'Freezer vertical 250L', precio: 899000, img: 'img/15.jpg', stock: 4, desc: 'Cajones y compartimentos organizados que ocupan menos superficie de piso y facilitan encontrar todo.' },
  { id: 16, cat: 'freezers', nombre: 'Conservadora 12V 40L', precio: 219000, img: 'img/16.jpg', stock: 10, desc: 'Ideal para viajes en auto, camping o pesca, manteniendo bebidas y alimentos frescos en movimiento.' },
  { id: 17, cat: 'gazebos', nombre: 'Gazebo plegable 3x3 reforzado', precio: 189000, img: 'img/17.jpg', stock: 9, desc: 'Estructura plegable de armado rápido y tela resistente para patios, ferias, reuniones o eventos.' },
  { id: 18, cat: 'gazebos', nombre: 'Gazebo 3x4 con laterales', precio: 249000, img: 'img/18.jpg', stock: 6, desc: 'Mayor cobertura de 3x4 metros con paredes laterales para resguardar del sol, el viento o miradas.' },
  { id: 19, cat: 'gazebos', nombre: 'Gazebo con mosquitero 3x3', precio: 219000, img: 'img/19.jpg', stock: 7, desc: 'Brinda sombra y ventilación protegiendo el espacio contra insectos durante tardes y noches al aire libre.' },
  { id: 20, cat: 'gazebos', nombre: 'Carpa plegable 3x3 impermeable', precio: 159000, img: 'img/20.jpg', stock: 12, desc: 'Cobertura impermeable y plegado práctico para transportar y armar en pocos minutos.' },
  { id: 21, cat: 'gazebos', nombre: 'Toldo sombrilla 3x3', precio: 139000, img: 'img/21.jpg', stock: 8, desc: 'Solución liviana y funcional para crear un sector de sombra cómodo en jardines o terrazas.' },
  { id: 22, cat: 'calor', nombre: 'Piscina inflable familiar 3.05m', precio: 179000, img: 'img/22.jpg', stock: 5, desc: 'Amplio diámetro de 3,05 metros para disfrutar en familia en el patio durante los días de calor.' },
  { id: 23, cat: 'calor', nombre: 'Kit manguera de niebla 6 boquillas', precio: 49900, img: 'img/23.jpg', stock: 18, desc: 'Sistema de nebulización con 6 boquillas para bajar la sensación térmica en galerías, pérgolas o patios.' },
  { id: 24, cat: 'calor', nombre: 'Parasol de auto plegable', precio: 27900, img: 'img/24.jpg', stock: 22, desc: 'Reduce el recalentamiento del interior del vehículo al estacionar bajo el sol y se guarda en segundos.' },
  { id: 25, cat: 'calor', nombre: 'Sombrilla de playa 2,4m', precio: 39900, img: 'img/25.jpg', stock: 13, desc: 'Buena amplitud de sombra de 2,4 metros para llevar a la playa, río, laguna o pileta.' },
  { id: 26, cat: 'calor', nombre: 'Piletín inflable 1,80m con pelotas', precio: 89900, img: 'img/26.jpg', stock: 9, desc: 'Diversión asegurada para los más chicos en casa, con tamaño de 1,80 metros e incluye pelotas.' },
  { id: 27, cat: 'calor', nombre: 'Pileta de lona 2,50 x 1,20 x 0,75 m', precio: 145000, img: 'img/27.jpg', stock: 4, desc: '2.250 litros. Medida chica para patio o terraza, se arma en 40 minutos entre dos personas.' },
  { id: 28, cat: 'calor', nombre: 'Pileta de lona 3,00 x 1,20 x 0,75 m', precio: 178000, img: 'img/28.jpg', stock: 6, desc: '2.700 litros. La más pedida de la temporada, entra en cualquier patio y se llena con manguera.' },
  { id: 29, cat: 'calor', nombre: 'Pileta de lona 3,00 x 2,00 x 0,90 m', precio: 268000, img: 'img/29.jpg', stock: 4, desc: '5.400 litros. Más ancha para que entren los chicos cómodos, ideal para familia chica.' },
  { id: 30, cat: 'calor', nombre: 'Pileta de lona 4,00 x 1,20 x 1,20 m', precio: 295000, img: 'img/30.jpg', stock: 3, desc: '5.760 litros. Opción profunda sin llegar a los 5 metros, se puede tirar de cabeza.' },
  { id: 31, cat: 'calor', nombre: 'Pileta de lona 4,00 x 2,00 x 1,00 m', precio: 385000, img: 'img/31.jpg', stock: 2, desc: '8.000 litros. Para patio mediano y uso familiar, recomendada con equipo de filtrado.' },
  { id: 32, cat: 'calor', nombre: 'Pileta de lona 5,00 x 2,50 x 1,20 m', precio: 565000, img: 'img/32.jpg', stock: 2, desc: '15.000 litros. Para jardín amplio, se entrega con escalera de aluminio incluida.' },
  { id: 33, cat: 'calor', nombre: 'Pileta de lona 6,00 x 3,00 x 1,35 m', precio: 820000, img: 'img/33.jpg', stock: 1, desc: '24.300 litros. Línea grande de catálogo, el armado y la nivelación quedan a nuestro cargo.' },
  { id: 34, cat: 'calor', nombre: 'Pileta redonda estructural 2,50 m', precio: 192000, img: 'img/34.jpg', stock: 3, desc: 'Armado sin pozo sobre caño galvanizado con refuerzo doble, para patio chico o jardín.' },
  { id: 35, cat: 'calor', nombre: 'Pileta redonda estructural 3,00 m', precio: 240000, img: 'img/35.jpg', stock: 2, desc: 'Estructura de caño galvanizado con refuerzo doble y armado sin pozo, para uso familiar.' },
  { id: 36, cat: 'calor', nombre: 'Pileta redonda estructural 3,60 m', precio: 335000, img: 'img/36.jpg', stock: 2, desc: 'La redonda más grande, con refuerzo doble y armado sin pozo para jardines de buen tamaño.' }
];
