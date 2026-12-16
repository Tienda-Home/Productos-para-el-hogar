<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Depósito de verano · Seguí tu pedido</title>
<meta name="description" content="Consultá el estado de tu envío por número de pedido, teléfono o nombre.">
<meta name="theme-color" content="#b3400f">
<link rel="stylesheet" href="css/estilo.css">
</head>
<body>
<header>
  <div class="hi">
    <div class="logo">DV</div>
    <div class="ht"><h1>Seguí tu pedido</h1><p>Despachos con Andreani a todo el país</p></div>
    <span class="badge-user">Depósito de verano</span>
  </div>
</header>

<div class="hero">
  <h2>¿Dónde está mi pedido?</h2>
  <p>Ingresá tu número de pedido para ver el estado del envío.</p>
  <form class="buscador" id="formBuscar" autocomplete="off">
    <input type="search" id="q" placeholder="Ej: AND-8F3K2A" aria-label="Número de pedido">
    <button type="submit">Buscar</button>
  </form>
  <p class="hint">Buscá por número de pedido, teléfono o nombre.</p>
</div>

<main class="seg">
  <div id="resultado"></div>
  <p class="pie-info"><span id="fuente">Actualizando...</span>
    <button type="button" id="btnActualizar">Actualizar</button></p>
</main>

<div class="pie">
  Portal de seguimiento propio · Despachos con Andreani<br>
  <a href="tienda.html">Volver a la tienda</a> ·
  <a href="arrepentimiento.html">Botón de arrepentimiento</a>
</div>

<script src="js/config.js"></script>
<script src="js/app.js"></script>
</body>
</html>
