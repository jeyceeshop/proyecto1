const habilidades = [
  [traducir('Google Workspace y Microsoft Teams'), traducir('Organización de archivos, edición compartida y coordinación de actividades de clase.'), 'M4 6h16v10H8l-4 4z M8 10h8'],
  ['Seguridad digital', traducir('Reconocimiento de señales de fraude y protección de cuentas e información personal.'), 'M12 3l8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6z M9 12l2 2 4-4'],
  [traducir('Microsoft Word y normas APA'), traducir('Preparación de documentos académicos con estructura, citas y referencias.'), 'M6 3h9l3 3v15H6z M9 10h6m-6 4h6m-6 4h4'],
  ['Microsoft Excel', traducir('Uso de fórmulas, tablas y gráficos para organizar y analizar datos de clase.'), 'M4 4h16v16H4z M4 9h16M4 14h16M10 9v11'],
  ['Microsoft PowerPoint', traducir('Diseño de diapositivas que sintetizan información y apoyan una explicación oral.'), 'M4 4h16v12H4z M12 16v5m-4 0h8 M8 12l3-3 2 2 3-4'],
  ['Inteligencia artificial responsable', traducir('Formulación de consultas, verificación de respuestas y registro del apoyo recibido.'), 'M12 3v4m0 10v4M3 12h4m10 0h4M8 8h8v8H8z'],
  [traducir('PSeInt y algoritmos'), traducir('Representación de soluciones paso a paso con decisiones, ciclos y estructuras de datos.'), 'M9 3h6v5H9z M12 8v4m-6 4v-4h12v4 M3 16h6v5H3z M15 16h6v5h-6z'],
  ['HTML5', traducir('Estructuración del contenido web con secciones, enlaces y encabezados semánticos.'), 'M8 6l-6 6 6 6m8-12 6 6-6 6m-2-14-4 16'],
  ['Tailwind CSS', traducir('Uso de clases utilitarias para controlar el espaciado y adaptar la composición.'), 'M4 5h16v14H4z M4 10h16m-10 0v9'],
  ['JavaScript', traducir('Implementación del menú, los filtros y otras interacciones directamente en el navegador.'), 'M13 2L5 13h6l-1 9 9-12h-6z'],
  [traducir('Git y GitHub'), traducir('Registro de cambios del proyecto y coordinación del trabajo en un repositorio compartido.'), 'M6 6v12m0-5h7a4 4 0 0 0 4-4V6 M4 3h4v3H4z M15 3h4v3h-4z M4 18h4v3H4z'],
  ['Vercel', traducir('Preparación de un sitio estático y revisión de sus páginas y recursos tras el despliegue.'), 'M4 19L12 5l8 14z'],
];

const unidades = {
  I: traducir('Habilidades digitales'),
  II: traducir('Web y seguridad digital'),
  III: traducir('Ofimática'),
  IV: 'Algoritmos',
  V: traducir('Creación de contenido'),
};

// Cada publicación autorizada incluye titulo, unidad, estudiante, descripcion, aprendizaje,
// archivo y, si está disponible, vistaPrevia (una imagen autorizada con su texto alternativo).
const evidenciasAprobadas = [];
let publicacionesRemotas = [];
let filtroActivo = '';

function elemento(etiqueta, texto, clase) {
  const nodo = document.createElement(etiqueta);
  if (texto) nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

function enlace(texto, destino, clase) {
  const nodo = elemento('a', texto, clase);
  nodo.href = destino;
  return nodo;
}

function parrafoPersonal(texto) {
  const parrafo = elemento('p', texto);
  parrafo.lang = 'es';
  return parrafo;
}

function mostrarEquipo() {
  equipo.forEach((persona, indice) => {
    const nombre = persona.nombre || traducir("Integrante {0}", indice + 1);
    const tarjeta = elemento('article', '', 'card team-card');
    const foto = elemento('img');
    foto.src = persona.foto || 'img/recursos/avatar.svg';
    foto.alt = persona.foto ? traducir("Retrato de {0}", nombre) : '';
    foto.width = foto.height = 64;
    foto.loading = 'lazy';
    const detalles = elemento('details');
    detalles.append(elemento('summary', traducir('Presentación y aporte')));
    if (persona.biografia?.length) {
      detalles.append(...persona.biografia.map(texto => parrafoPersonal(texto)));
    } else {
      detalles.append(elemento('p', traducir('Presentación pendiente de editar.')));
    }

    if (persona.habilidades.length) {
      const lista = elemento('ul', '', 'team-skills');
      lista.lang = 'es';
      lista.append(...persona.habilidades.map(habilidad => elemento('li', habilidad)));
      detalles.append(elemento('p', traducir('Habilidades aplicadas')), lista);
    }

    const aporte = elemento('p');
    aporte.append(elemento('strong', traducir('Aporte')), ': ');
    const textoAporte = elemento('span', persona.aporte || traducir('Pendiente de editar.'));
    if (persona.aporte) textoAporte.lang = 'es';
    aporte.append(textoAporte);
    detalles.append(aporte);
    tarjeta.append(foto, elemento('h3', nombre), elemento('p', traducir(persona.carrera)), detalles);
    const acciones = elemento('div', '', 'panel-actions');
    const portafolio = new URL('portafolio.html#evidencias', location.href);
    portafolio.searchParams.set('integrante', persona.id);
    portafolio.searchParams.set('lang', idioma);
    const subir = new URL('portal.html', location.href);
    subir.searchParams.set('subir', '1');
    subir.searchParams.set('lang', idioma);
    acciones.append(
      enlace(traducir('Ver portafolio individual'), portafolio.href, 'button small'),
      enlace(traducir('Subir mis evidencias'), subir.href, 'button small'),
    );
    tarjeta.append(acciones);
    document.querySelector('#equipo').append(tarjeta);

    const reflexion = elemento('details', '', 'card');
    reflexion.append(elemento('summary', nombre));
    if (persona.reflexion?.length) {
      reflexion.append(...persona.reflexion.map(texto => parrafoPersonal(texto)));
    } else {
      reflexion.append(elemento('p', traducir('Reflexión individual pendiente.')));
    }
    document.querySelector('#reflexiones').append(reflexion);

    const contacto = elemento('article', '', 'card');
    contacto.append(elemento('h3', nombre));
    const correo = elemento('p');
    correo.append(persona.correo ? enlace(persona.correo, `mailto:${persona.correo}`) : traducir('Correo institucional pendiente de autorización.'));
    contacto.append(correo);
    if (persona.linkedin) contacto.append(enlace('LinkedIn', persona.linkedin));
    document.querySelector('#contactos').append(contacto);
  });
}

function mostrarHabilidades() {
  const svgNS = 'http://www.w3.org/2000/svg';
  habilidades.forEach(([nombre, descripcion, trazado]) => {
    const tarjeta = elemento('article', '', 'card skill-card');
    const icono = document.createElementNS(svgNS, 'svg');
    icono.setAttribute('viewBox', '0 0 24 24');
    icono.setAttribute('class', 'skill-icon');
    icono.setAttribute('aria-hidden', 'true');
    const figura = document.createElementNS(svgNS, 'path');
    figura.setAttribute('d', trazado);
    figura.setAttribute('fill', 'none');
    figura.setAttribute('stroke', 'currentColor');
    figura.setAttribute('stroke-width', '1.5');
    figura.setAttribute('stroke-linejoin', 'round');
    icono.append(figura);
    tarjeta.append(icono, elemento('h3', nombre), elemento('p', descripcion));
    document.querySelector('#lista-habilidades').append(tarjeta);
  });
}

// El filtro se aplica al listado local, sin enviar el formulario ni recargar la página.
const filtros = document.querySelector('#filtros');
const lista = document.querySelector('#lista-evidencias');
const estado = document.querySelector('#estado-evidencias');
const filtroIntegrante = document.querySelector('#filtro-integrante');
const tituloEvidencias = document.querySelector('#titulo-evidencias');

function seleccionarIntegranteDesdeURL() {
  const id = new URLSearchParams(location.search).get('integrante');
  filtroIntegrante.value = equipo.some(persona => persona.id === id) ? id : '';
}

function normalizarNombre(nombre) {
  return nombre?.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('es');
}

function mostrarEvidencias(unidad) {
  filtroActivo = unidad;
  const integrante = equipo.find(persona => persona.id === filtroIntegrante.value);
  const nombre = normalizarNombre(integrante?.nombre);
  tituloEvidencias.textContent = integrante
    ? traducir('Portafolio de {0}', integrante.nombre)
    : traducir('Evidencias del portafolio');
  const visibles = [...publicacionesRemotas, ...evidenciasAprobadas]
    .filter(evidencia => (!unidad || evidencia.unidad === unidad)
      && (!integrante || normalizarNombre(evidencia.estudiante) === nombre));
  lista.replaceChildren();
  lista.hidden = !visibles.length;
  estado.classList.toggle('empty', !visibles.length);
  estado.textContent = visibles.length
    ? traducir("Evidencias disponibles: {0}.", visibles.length)
    : integrante ? traducir('Este integrante aún no tiene evidencias aprobadas para esta selección.')
      : unidad ? traducir("Aún no hay evidencias aprobadas en la Unidad {0} — {1}.", unidad, unidades[unidad])
      : traducir('Aún no hay evidencias aprobadas. Aquí aparecerán los trabajos autorizados para su publicación.');

  visibles.forEach(evidencia => {
    const tarjeta = elemento('article', '', 'card evidence-card');
    const archivos = evidencia.archivos ?? [evidencia];
    let indice = 0;
    const vista = elemento('div', '', 'evidence-media');
    const abrir = enlace(traducir('Ver evidencia'), archivos[0].archivo, 'button');
    const posicion = elemento('span', '');
    posicion.setAttribute('aria-live', 'polite');

    function mostrarArchivo() {
      const archivo = archivos[indice];
      const previa = archivo.vistaPrevia
        ? elemento('img', '', 'evidence-preview')
        : elemento('div', archivo.nombre || traducir('Documento académico'), 'evidence-preview');
      if (archivo.vistaPrevia) {
        previa.src = archivo.vistaPrevia;
        previa.alt = archivo.textoVistaPrevia || traducir("Vista previa de {0}, archivo {1}", evidencia.titulo, indice + 1);
        previa.loading = 'lazy';
      }
      vista.replaceChildren(previa);
      abrir.href = archivo.archivo;
      posicion.textContent = traducir("{0} de {1}", indice + 1, archivos.length);
    }

    mostrarArchivo();
    abrir.addEventListener('click', async evento => {
      const renovar = archivos[indice].renovar;
      if (!renovar) return;
      evento.preventDefault();
      try {
        const { data, error } = await renovar();
        if (error) throw error;
        location.assign(data.signedUrl);
      } catch {
        document.querySelector('#aviso-galeria').hidden = false;
      }
    });

    tarjeta.append(vista);
    if (archivos.length > 1) {
      const controles = elemento('div', '', 'evidence-carousel-controls');
      for (const [paso, texto, etiqueta] of [[-1, '‹', traducir('Archivo anterior')], [1, '›', traducir('Archivo siguiente')]]) {
        const boton = elemento('button', texto, 'button small');
        boton.type = 'button';
        boton.setAttribute('aria-label', etiqueta);
        boton.addEventListener('click', () => {
          indice = (indice + paso + archivos.length) % archivos.length;
          mostrarArchivo();
        });
        controles.append(boton);
      }
      controles.insertBefore(posicion, controles.lastChild);
      tarjeta.append(controles);
    }
    tarjeta.append(elemento('h3', evidencia.titulo),
      elemento('p', traducir("Unidad {0} — {1} · {2}", evidencia.unidad, unidades[evidencia.unidad], evidencia.estudiante)),
      elemento('p', evidencia.descripcion), elemento('p', traducir("Lo que aprendí: {0}", evidencia.aprendizaje)),
      abrir);
    lista.append(tarjeta);
  });
}

['', ...Object.keys(unidades)].forEach(unidad => {
  const boton = elemento('button', unidad ? traducir("Unidad {0}", unidad) : traducir('Todas'));
  boton.type = 'button';
  boton.dataset.unidad = unidad;
  boton.setAttribute('aria-pressed', String(!unidad));
  filtros.append(boton);
});
filtros.addEventListener('click', evento => {
  const boton = evento.target.closest('button[data-unidad]');
  if (!boton) return;
  filtros.querySelectorAll('button').forEach(opcion => opcion.setAttribute('aria-pressed', String(opcion === boton)));
  mostrarEvidencias(boton.dataset.unidad);
});

filtroIntegrante.append(...equipo.map(persona => new Option(persona.nombre, persona.id)));
seleccionarIntegranteDesdeURL();
filtroIntegrante.addEventListener('change', () => {
  const url = new URL(location.href);
  if (filtroIntegrante.value) url.searchParams.set('integrante', filtroIntegrante.value);
  else url.searchParams.delete('integrante');
  history.replaceState(null, '', url);
  mostrarEvidencias(filtroActivo);
});

mostrarEquipo();
mostrarHabilidades();
mostrarEvidencias('');

// Las copias se sirven desde el bucket de publicaciones con acceso de solo lectura.
async function cargarPublicaciones() {
  try {
    const { conectarSupabase } = await import('./supabase-config.js');
    const cliente = await conectarSupabase();
    if (!cliente) return;
    const { data, error } = await cliente.from('approved_evidences').select('*');
    if (error) throw error;
    const bucket = cliente.storage.from('evidencias-publicadas');
    const items = await Promise.all(data.map(async item => {
      const adjuntos = [{ type: item.file_type }, ...(item.extra_files ?? [])];
      const archivos = await Promise.all(adjuntos.map(async (adjunto, indice) => {
        const ruta = indice ? `${item.file_path}-${indice}` : item.file_path;
        const renovar = () => bucket.createSignedUrl(ruta, 90);
        const { data: archivo, error: errorArchivo } = await renovar();
        if (errorArchivo) return null;
        return {
          archivo: archivo.signedUrl,
          nombre: adjunto.name,
          vistaPrevia: adjunto.type.startsWith('image/') ? archivo.signedUrl : '',
          renovar,
        };
      }));
      if (archivos.some(archivo => !archivo)) return null;
      return {
        titulo: item.title,
        unidad: item.unit,
        estudiante: item.full_name,
        descripcion: item.description,
        aprendizaje: item.learning,
        archivos,
      };
    }));
    publicacionesRemotas = items.filter(Boolean);
    document.querySelector('#aviso-galeria').hidden = items.every(Boolean);
    mostrarEvidencias(filtroActivo);
  } catch {
    document.querySelector('#aviso-galeria').hidden = false;
  }
}

if (location.protocol !== 'file:') cargarPublicaciones();
