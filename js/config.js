/* ===== COMPLETÁ SOLO ESTE BLOQUE ===== */
const CFG = {
  tienda: 'Brisa Sur',
  bot: 'PEGAR_TOKEN_DEL_BOT',
  chat: 'PEGAR_CHAT_ID',
  wsp: '5491100000000',
  script: 'PEGAR_URL_DEL_APPS_SCRIPT',
  clave: 'PEGAR_CLAVE_SECRETA',
  desde: 250000
};
/* ===================================== */

const PRECIO = { ba: 15500, sur: 27500, norte: 32500 };
const DEMORA = { ba: '24 a 48 h', sur: '3 a 6 días', norte: '3 a 6 días' };
const ETIQUETA = { ba: 'Buenos Aires', sur: 'Sur del país', norte: 'Norte del país' };

function zonaDeCp(cp) {
  const n = parseInt(String(cp).replace(/\D/g, '').slice(0, 4), 10);
  if (!n || n < 1000 || n > 9999) return null;
  if (n < 3000) return 'ba';
  if (n < 5000) return 'norte';
  if (n < 7000) return 'sur';
  if (n < 8000) return 'ba';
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
  { id: 1, cat: 'ventiladores', nombre: 'Ventilador de cuello recargable', precio: 19900, img: 'img/01.jpg', stock: 14 },
  { id: 2, cat: 'ventiladores', nombre: 'Turbo ventilador industrial 20"', precio: 89900, img: 'img/02.jpg', stock: 8 },
  { id: 3, cat: 'ventiladores', nombre: 'Ventilador de torre silencioso 46"', precio: 129900, img: 'img/03.jpg', stock: 6 },
  { id: 4, cat: 'ventiladores', nombre: 'Ventilador de mesa 12" 3 velocidades', precio: 34900, img: 'img/04.jpg', stock: 21 },
  { id: 5, cat: 'ventiladores', nombre: 'Ventilador de techo 3 palas con luz', precio: 74900, img: 'img/05.jpg', stock: 9 },
  { id: 6, cat: 'ventiladores', nombre: 'Mini ventilador USB de escritorio', precio: 14900, img: 'img/06.jpg', stock: 30 },
  { id: 7, cat: 'aires', nombre: 'Aire portátil evaporativo 4 en 1', precio: 159900, img: 'img/07.jpg', stock: 7 },
  { id: 8, cat: 'aires', nombre: 'Aire split 3200W frío/calor', precio: 899000, img: 'img/08.jpg', stock: 4 },
  { id: 9, cat: 'aires', nombre: 'Aire split inverter 4500W', precio: 1249000, img: 'img/09.jpg', stock: 3 },
  { id: 10, cat: 'aires', nombre: 'Enfriador de aire portátil 10L', precio: 109900, img: 'img/10.jpg', stock: 11 },
  { id: 11, cat: 'aires', nombre: 'Mini split 2200W con instalación', precio: 679000, img: 'img/11.jpg', stock: 5 },
  { id: 12, cat: 'freezers', nombre: 'Freezer horizontal 200L', precio: 649000, img: 'img/12.jpg', stock: 6 },
  { id: 13, cat: 'freezers', nombre: 'Freezer horizontal 300L', precio: 829000, img: 'img/13.jpg', stock: 4 },
  { id: 14, cat: 'freezers', nombre: 'Freezer exhibidor 400L', precio: 1099000, img: 'img/14.jpg', stock: 3 },
  { id: 15, cat: 'freezers', nombre: 'Freezer vertical 250L', precio: 899000, img: 'img/15.jpg', stock: 4 },
  { id: 16, cat: 'freezers', nombre: 'Conservadora 12V 40L', precio: 219000, img: 'img/16.jpg', stock: 10 },
  { id: 17, cat: 'gazebos', nombre: 'Gazebo plegable 3x3 reforzado', precio: 189000, img: 'img/17.jpg', stock: 9 },
  { id: 18, cat: 'gazebos', nombre: 'Gazebo 3x4 con laterales', precio: 249000, img: 'img/18.jpg', stock: 6 },
  { id: 19, cat: 'gazebos', nombre: 'Gazebo con mosquitero 3x3', precio: 219000, img: 'img/19.jpg', stock: 7 },
  { id: 20, cat: 'gazebos', nombre: 'Carpa plegable 3x3 impermeable', precio: 159000, img: 'img/20.jpg', stock: 12 },
  { id: 21, cat: 'gazebos', nombre: 'Toldo sombrilla 3x3', precio: 139000, img: 'img/21.jpg', stock: 8 },
  { id: 22, cat: 'calor', nombre: 'Piscina inflable familiar 3.05m', precio: 179000, img: 'img/22.jpg', stock: 5 },
  { id: 23, cat: 'calor', nombre: 'Kit manguera de niebla 6 boquillas', precio: 49900, img: 'img/23.jpg', stock: 18 },
  { id: 24, cat: 'calor', nombre: 'Parasol de auto plegable', precio: 27900, img: 'img/24.jpg', stock: 22 },
  { id: 25, cat: 'calor', nombre: 'Sombrilla de playa 2,4m', precio: 39900, img: 'img/25.jpg', stock: 13 },
  { id: 26, cat: 'calor', nombre: 'Piletín inflable 1,80m con pelotas', precio: 89900, img: 'img/26.jpg', stock: 9 }
];
