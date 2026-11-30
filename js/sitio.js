// Mantener el estado del botón sincronizado con el menú visible.
const menu = document.querySelector('#menu-toggle');
const navegacion = document.querySelector('#navegacion');
function abrirMenu(abierto) {
  navegacion.classList.toggle('open', abierto);
  menu.setAttribute('aria-expanded', String(abierto));
}
menu.addEventListener('click', () => abrirMenu(menu.getAttribute('aria-expanded') === 'false'));
navegacion.addEventListener('click', evento => {
  if (evento.target.closest('a')) abrirMenu(false);
});
document.addEventListener('click', evento => {
  if (!menu.contains(evento.target) && !navegacion.contains(evento.target)) abrirMenu(false);
});
document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    abrirMenu(false);
    menu.focus();
  }
});
matchMedia('(min-width: 1200px)').addEventListener('change', () => abrirMenu(false));

document.querySelectorAll('[data-year]').forEach(anio => { anio.textContent = new Date().getFullYear(); });

// Marcar la sección que ha pasado por debajo del encabezado fijo.
const enlacesDeSeccion = [...document.querySelectorAll('.section-nav a[href^="#"]')];
const secciones = enlacesDeSeccion.map(enlace => document.querySelector(enlace.hash));
const encabezado = document.querySelector('.site-header');
const indiceInvestigacion = document.querySelector('.research-index');
const botonIndice = document.querySelector('#indice-toggle');
const textoIndice = document.querySelector('#indice-seccion');
const inicioInvestigacion = document.querySelector('.research-content > section');
const indiceAmplio = matchMedia('(min-width: 880px)');

function abrirIndice(abierto) {
  indiceInvestigacion.classList.toggle('index-open', abierto);
  botonIndice.setAttribute('aria-expanded', String(abierto));
  if (abierto) {
    const lista = document.querySelector('#indice-enlaces');
    const activo = lista.querySelector('[aria-current="location"]');
    if (activo) lista.scrollTop += activo.getBoundingClientRect().top - lista.getBoundingClientRect().top - 6;
  }
}

if (botonIndice) {
  indiceInvestigacion.classList.add('index-interactive');
  botonIndice.hidden = false;
  botonIndice.addEventListener('click', () => abrirIndice(botonIndice.getAttribute('aria-expanded') === 'false'));
  indiceAmplio.addEventListener('change', () => abrirIndice(false));
  indiceInvestigacion.addEventListener('keydown', evento => {
    if (evento.key === 'Escape' && botonIndice.getAttribute('aria-expanded') === 'true') {
      abrirIndice(false);
      botonIndice.focus();
    }
  });
  indiceInvestigacion.addEventListener('click', evento => {
    const enlace = evento.target.closest('a');
    if (!enlace || indiceAmplio.matches) return;
    abrirIndice(false);
    const destino = document.getElementById(enlace.hash.slice(1));
    if (destino === indiceInvestigacion) {
      botonIndice.focus({ preventScroll: true });
    } else {
      destino.tabIndex = -1;
      destino.focus({ preventScroll: true });
    }
  });
}
let actualizacionPendiente = false;

function actualizarSeccionActiva() {
  actualizacionPendiente = false;
  const bordeEncabezado = encabezado.getBoundingClientRect().bottom;
  const limite = botonIndice && !indiceAmplio.matches
    ? Math.max(bordeEncabezado, parseFloat(getComputedStyle(inicioInvestigacion).scrollMarginTop)) + 8
    : bordeEncabezado + 25;
  const finalDePagina = window.scrollY > 0
    && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const destino = finalDePagina && secciones.find(seccion => {
    const borde = seccion.getBoundingClientRect().top;
    return '#' + seccion.id === location.hash && borde >= bordeEncabezado && borde < window.innerHeight;
  });
  const activa = finalDePagina
    ? destino || secciones.at(-1)
    : secciones.findLast(seccion => seccion.getBoundingClientRect().top <= limite) || secciones[0];

  enlacesDeSeccion.forEach(enlace => {
    if (enlace.hash !== '#' + activa.id) {
      enlace.removeAttribute('aria-current');
      return;
    }
    if (enlace.hasAttribute('aria-current')) return;
    enlace.setAttribute('aria-current', 'location');
    if (textoIndice) textoIndice.textContent = enlace.textContent;
    if (indiceAmplio.matches && indiceInvestigacion && indiceInvestigacion.scrollHeight > indiceInvestigacion.clientHeight) {
      const item = enlace.getBoundingClientRect();
      const indice = indiceInvestigacion.getBoundingClientRect();
      if (item.top < indice.top) indiceInvestigacion.scrollTop += item.top - indice.top - 6;
      else if (item.bottom > indice.bottom) indiceInvestigacion.scrollTop += item.bottom - indice.bottom + 6;
    }
  });
}

function programarActualizacion() {
  if (actualizacionPendiente) return;
  actualizacionPendiente = true;
  requestAnimationFrame(actualizarSeccionActiva);
}

if (secciones.length) {
  window.addEventListener('scroll', programarActualizacion, { passive: true });
  window.addEventListener('resize', programarActualizacion);
  window.addEventListener('hashchange', programarActualizacion);
  actualizarSeccionActiva();
}

// Animar los títulos una sola vez y respetar la preferencia de movimiento.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('section-heading-enter');
      observador.unobserve(entrada.target);
    });
  });
  document.querySelectorAll('.section h2').forEach(titulo => observador.observe(titulo));
}


// Mantener operativos los enlaces a secciones que antes vivían en Inicio.
if (document.querySelector('.home-modules')) {
  const seccion = location.hash.slice(1);
  const rutas = {
    laboratorio: 'laboratorio.html',
    proyecto: 'ciberseguridad.html', problema: 'ciberseguridad.html',
    amenazas: 'ciberseguridad.html', 'inteligencia-artificial': 'ciberseguridad.html',
    proteccion: 'ciberseguridad.html', glosario: 'ciberseguridad.html', fuentes: 'ciberseguridad.html',
    'sobre-mi': 'portafolio.html', habilidades: 'portafolio.html',
    evidencias: 'portafolio.html', 'linea-de-tiempo': 'portafolio.html',
    reflexion: 'portafolio.html', contacto: 'portafolio.html',
  };
  if (Object.hasOwn(rutas, seccion)) location.replace(rutas[seccion] + location.search + location.hash);
}

// Si una imagen externa se bloquea, conservar visible la ficha de procedencia.
document.querySelectorAll('.timeline-figure img').forEach(imagen => {
  const quitarImagenNoDisponible = () => { imagen.hidden = true; };
  imagen.addEventListener('error', quitarImagenNoDisponible, { once: true });
  if (imagen.complete && imagen.naturalWidth === 0) quitarImagenNoDisponible();
});
