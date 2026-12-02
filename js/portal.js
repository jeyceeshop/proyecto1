import { conectarSupabase } from './supabase-config.js';

const $ = selector => document.querySelector(selector);
const estados = {
  pending: { singular: traducir('Pendiente'), plural: traducir('Pendientes') },
  approved: { singular: traducir('Aprobada'), plural: traducir('Aprobadas') },
  rejected: { singular: traducir('Rechazada'), plural: traducir('Rechazadas') },
};
const materias = {
  matematica: traducir('Matemática'),
  'redaccion-de-informe': traducir('Redacción de Informe'),
  ingles: traducir('Inglés'),
  'habilidades-digitales': traducir('Habilidades Digitales'),
};
const materiaAnterior = 'habilidades-digitales';
const unidades = ['I', 'II', 'III', 'IV', 'V'];
const originales = 'evidencias-originales';
const publicaciones = 'evidencias-publicadas';
const maxArchivos = 10;
const limite = 100_000_000;
const editor = $('#editor');
const revision = $('#revision');
const formulario = $('#form-evidencia');
const selectorArchivos = formulario.elements.archivo;
const acceso = $('#login');
const formRevision = $('#form-revision');
const filtroEstudiante = $('#filtro-estudiante');
const filtroUnidad = $('#filtro-unidad');
const filtroEstado = $('#filtro-estado');
let cliente;
let perfil;
let evidencias = [];
let integrantes = [];
let editando;
let archivosSeleccionados = [];
let revisando;
let decision;
let operacionEnCurso = false;

function nodo(tag, texto, clase) {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

function informar(texto, selector = '#portal-status', error = false) {
  const estado = $(selector);
  estado.textContent = texto;
  estado.classList.toggle('status-error', error);
}

function valor(resultado) {
  if (resultado.error) throw resultado.error;
  return resultado.data;
}

function boton(texto, accion) {
  const control = nodo('button', texto, 'button small');
  control.type = 'button';
  control.addEventListener('click', accion);
  return control;
}

async function ejecutar(trabajo, selector = '#portal-status') {
  if (operacionEnCurso) return;
  operacionEnCurso = true;
  selectorArchivos.disabled = true;
  informar(traducir('Procesando…'), selector);
  try {
    await trabajo();
  } catch (error) {
    informar(traducir(error.message || 'Ocurrió un error inesperado.'), selector, true);
  } finally {
    operacionEnCurso = false;
    selectorArchivos.disabled = false;
  }
}

async function cargarPanel() {
  const nuevas = valor(await cliente.from('evidences').select('*').order('created_at', { ascending: false }));
  const equipo = perfil.role === 'coordinator'
    ? valor(await cliente.from('profiles').select('id,full_name').order('full_name'))
    : [perfil];

  evidencias = nuevas;
  integrantes = equipo;
  const propias = evidencias.filter(item => item.student_id === perfil.id);
  $('#mis-estadisticas').replaceChildren(...estadisticas(propias));
  $('#mis-evidencias').replaceChildren(...tarjetas(propias));

  if (perfil.role === 'coordinator') {
    const seleccionado = filtroEstudiante.value;
    filtroEstudiante.replaceChildren(new Option(traducir('Todos'), ''), ...equipo.map(persona => new Option(persona.full_name, persona.id)));
    filtroEstudiante.value = equipo.some(persona => persona.id === seleccionado) ? seleccionado : '';
    $('#equipo-estadisticas').replaceChildren(datoEstadistica(traducir('Integrantes'), equipo.length), ...estadisticas(evidencias));
    mostrarRevision();
  }
}

function datoEstadistica(etiqueta, cantidad) {
  const grupo = nodo('div', '', 'card');
  grupo.append(nodo('dt', etiqueta), nodo('dd', String(cantidad)));
  return grupo;
}

function estadisticas(items) {
  return [
    datoEstadistica('Total', items.length),
    ...Object.entries(estados).map(([estado, etiqueta]) =>
      datoEstadistica(etiqueta.plural, items.filter(item => item.status === estado).length)),
  ];
}

function mostrarRevision() {
  const visibles = evidencias.filter(item =>
    (!filtroEstudiante.value || item.student_id === filtroEstudiante.value)
    && (!filtroUnidad.value || item.unit === filtroUnidad.value)
    && (!filtroEstado.value || item.status === filtroEstado.value));
  $('#equipo-evidencias').replaceChildren(...tarjetas(visibles, true));
}

function adjuntos(item) {
  return [{ name: item.file_name, type: item.file_type }, ...(item.extra_files ?? [])]
    .map((archivo, indice) => {
      const sufijo = indice ? `-${indice}` : '';
      return { ...archivo, original: item.file_path + sufijo, publicado: item.id + sufijo };
    });
}

function tarjetas(items, coordinacion = false) {
  if (!items.length) return [nodo('p', traducir('No hay evidencias para mostrar.'), 'portal-status')];
  return items.map(item => {
    const tarjeta = nodo('article', '', 'card');
    const autor = integrantes.find(persona => persona.id === item.student_id)?.full_name || traducir('Integrante');
    const fecha = new Intl.DateTimeFormat(idioma === 'en' ? 'en-PA' : 'es-PA', { dateStyle: 'medium' }).format(new Date(item.created_at));
    const acciones = nodo('div', '', 'panel-actions');
    for (const adjunto of adjuntos(item)) {
      const archivo = nodo('a', adjunto.name, 'button small');
      archivo.href = '#portal-status';
      archivo.addEventListener('click', evento => {
        evento.preventDefault();
        ejecutar(async () => {
          const { signedUrl } = valor(await cliente.storage.from(originales).createSignedUrl(adjunto.original, 90));
          informar(traducir('Abriendo el archivo en esta pestaña.'));
          window.location.assign(signedUrl);
        });
      });
      acciones.append(archivo);
    }
    tarjeta.append(nodo('h4', item.title), nodo('p', traducir("{0} · Unidad {1} · {2} · {3}", materias[item.subject ?? materiaAnterior], item.unit, autor, fecha)),
      nodo('p', estados[item.status].singular, `badge-${item.status}`),
      nodo('p', item.description), nodo('p', traducir("Lo que aprendí: {0}", item.learning)));
    if (item.rejection_reason) tarjeta.append(nodo('p', traducir("Motivo: {0}", item.rejection_reason)));
    if (!coordinacion && item.status !== 'approved') acciones.append(boton(traducir('Editar'), () => abrirEditor(item)));
    if (!coordinacion && item.status === 'pending') acciones.append(boton(traducir('Eliminar'), () => eliminar(item)));
    if (coordinacion && item.status === 'pending') {
      acciones.append(boton(traducir('Aprobar'), () => abrirRevision(item, 'approved')),
        boton(traducir('Rechazar'), () => abrirRevision(item, 'rejected')));
    }
    if (coordinacion && item.status === 'approved') {
      acciones.append(boton(traducir('Retirar publicación'), () => abrirRevision(item, 'rejected')));
    }
    tarjeta.append(acciones);
    return tarjeta;
  });
}

function abrirEditor(item) {
  editando = item;
  formulario.reset();
  informar('', '#editor-estado');
  $('#editor-titulo').textContent = item ? traducir('Editar evidencia') : traducir('Nueva evidencia');
  $('#editor-publicacion').hidden = Boolean(item);
  $('#editor-propietario').textContent = traducir('Esta evidencia se guarda en el perfil de {0}.', perfil.full_name);
  $('#campo-archivo').hidden = Boolean(item);
  archivosSeleccionados = [];
  mostrarArchivos();
  if (item) {
    formulario.elements.titulo.value = item.title;
    formulario.elements.materia.value = item.subject ?? materiaAnterior;
    formulario.elements.unidad.value = item.unit;
    formulario.elements.descripcion.value = item.description;
    formulario.elements.aprendizaje.value = item.learning;
  }
  editor.showModal();
}

async function verificarArchivo(archivo) {
  if (!archivo.size || archivo.name.length > 255) throw new Error(traducir("Revisa el tamaño o nombre de «{0}».", archivo.name));
  const bytes = new Uint8Array(await archivo.slice(0, 12).arrayBuffer());
  const cabecera = new TextDecoder('latin1').decode(bytes);
  const formato = {
    'application/pdf': cabecera.startsWith('%PDF-'),
    'image/jpeg': bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    'image/png': [137,80,78,71,13,10,26,10].every((byte, indice) => bytes[indice] === byte),
    'image/webp': cabecera.startsWith('RIFF') && cabecera.slice(8,12) === 'WEBP',
  };
  if (!Object.hasOwn(formato, archivo.type) || !formato[archivo.type]) {
    throw new Error(traducir('Selecciona un PDF, JPEG, PNG o WEBP válido.'));
  }
}

function mostrarArchivos() {
  const total = archivosSeleccionados.reduce((suma, archivo) => suma + archivo.size, 0);
  const mb = new Intl.NumberFormat(idioma === 'en' ? 'en-PA' : 'es-PA', { maximumFractionDigits: 2 }).format(total / 1_000_000);
  $('#resumen-archivos').textContent = traducir("{0} de {1} archivos · {2} MB de 100 MB", archivosSeleccionados.length, maxArchivos, mb);
  $('#archivos-seleccionados').replaceChildren(...archivosSeleccionados.map((archivo, indice) => {
    const fila = nodo('li', '', 'panel-actions');
    const quitar = boton(traducir('Quitar'), () => {
      if (operacionEnCurso) return;
      archivosSeleccionados.splice(indice, 1);
      mostrarArchivos();
      selectorArchivos.focus();
    });
    quitar.setAttribute('aria-label', traducir("Quitar {0}", archivo.name));
    fila.append(nodo('span', archivo.name), quitar);
    return fila;
  }));
}

async function agregarArchivos() {
  const nuevos = [...selectorArchivos.files];
  selectorArchivos.value = '';
  const seleccion = [...archivosSeleccionados, ...nuevos];
  if (seleccion.length > maxArchivos || seleccion.reduce((suma, archivo) => suma + archivo.size, 0) > limite) {
    throw new Error(traducir('El envío admite hasta 10 archivos y 100 MB en total.'));
  }
  for (const archivo of nuevos) await verificarArchivo(archivo);
  archivosSeleccionados = seleccion;
  mostrarArchivos();
  informar('', '#editor-estado');
}

async function guardar() {
  if (!perfil) throw new Error(traducir('Vuelve a iniciar sesión.'));
  const datos = new FormData(formulario);
  const parametros = {
    evidence_id: editando?.id || crypto.randomUUID(),
    evidence_title: datos.get('titulo').trim(),
    evidence_subject: datos.get('materia'),
    evidence_unit: datos.get('unidad'),
    evidence_description: datos.get('descripcion').trim(),
    evidence_learning: datos.get('aprendizaje').trim(),
  };
  if (!parametros.evidence_title || !parametros.evidence_description || !parametros.evidence_learning) {
    throw new Error(traducir('Completa el título, la descripción y lo que aprendiste.'));
  }
  if (!Object.hasOwn(materias, parametros.evidence_subject)) {
    throw new Error(traducir('Selecciona una materia.'));
  }
  if (editando) {
    valor(await cliente.rpc('edit_evidence', parametros));
  } else {
    if (!archivosSeleccionados.length) throw new Error(traducir('Agrega al menos un archivo.'));
    const usuario = valor(await cliente.auth.getUser()).user;
    if (usuario?.id !== perfil.id) throw new Error(traducir('Vuelve a iniciar sesión.'));
    const bucket = cliente.storage.from(originales);
    const rutas = [];
    try {
      for (const [indice, archivo] of archivosSeleccionados.entries()) {
        const sufijo = indice ? `-${indice}` : '';
        const ruta = `${usuario.id}/${parametros.evidence_id}${sufijo}`;
        rutas.push(ruta);
        valor(await bucket.upload(ruta, archivo, { contentType: archivo.type }));
      }
      valor(await cliente.rpc('submit_evidence_batch', {
        ...parametros,
        evidence_files: archivosSeleccionados.map(archivo => ({ name: archivo.name, type: archivo.type })),
      }));
    } catch (error) {
      const consulta = await cliente.from('evidences').select('id').eq('id', parametros.evidence_id).maybeSingle();
      if (consulta.error) throw new Error(traducir('No se pudo confirmar el guardado. Actualiza la lista antes de volver a cargar los archivos.'));
      if (!consulta.data) {
        const limpieza = await bucket.remove(rutas);
        if (limpieza.error) throw new Error(traducir("Falló el registro y no se pudo limpiar la carga {0}.", parametros.evidence_id));
        throw error;
      }
    }
  }
  editor.close();
  await actualizarTrasCambio(traducir('Evidencia guardada. Consulta su estado en Mis evidencias.'));
}

async function actualizarTrasCambio(mensaje) {
  try {
    await cargarPanel();
    informar(mensaje);
  } catch {
    informar(mensaje + traducir(' Recarga la página para actualizar la lista.'));
  }
}

function eliminar(item) {
  if (!window.confirm(traducir("¿Eliminar «{0}»?", item.title))) return;
  ejecutar(async () => {
    valor(await cliente.rpc('delete_pending_evidence', { evidence_id: item.id }));
    const limpieza = await cliente.storage.from(originales).remove(adjuntos(item).map(archivo => archivo.original));
    await actualizarTrasCambio(limpieza.error
      ? traducir('Se retiró la evidencia. Queda pendiente limpiar sus archivos privados.') : traducir('Evidencia eliminada.'));
  });
}

function abrirRevision(item, nuevoEstado) {
  revisando = item;
  decision = nuevoEstado;
  const aprobar = nuevoEstado === 'approved';
  formRevision.reset();
  informar('', '#revision-estado');
  $('#revision-titulo').textContent = aprobar ? traducir('Aprobar y publicar')
    : item.status === 'approved' ? traducir('Retirar publicación') : traducir('Rechazar evidencia');
  $('#campo-confirmacion').hidden = !aprobar;
  $('#campo-motivo').hidden = aprobar;
  formRevision.elements.confirmacion.required = aprobar;
  formRevision.elements.motivo.required = !aprobar;
  revision.showModal();
}

async function decidir() {
  const item = revisando;
  const aprobar = decision === 'approved';
  const motivo = formRevision.elements.motivo.value.trim();
  if (!aprobar && !motivo) throw new Error(traducir('Escribe el motivo de la decisión.'));
  const bucket = cliente.storage.from(publicaciones);
  for (const adjunto of aprobar ? adjuntos(item) : []) {
    // Si un intento anterior dejó una copia privada, se puede reutilizar.
    const copia = await bucket.info(adjunto.publicado);
    if (copia.error) {
      const archivo = valor(await cliente.storage.from(originales).download(adjunto.original));
      valor(await bucket.upload(adjunto.publicado, archivo, { contentType: adjunto.type }));
    }
  }
  valor(await cliente.rpc('review_evidence', {
    evidence_id: item.id, expected_update: item.updated_at, decision, reason: aprobar ? null : motivo,
  }));
  revision.close();
  await actualizarTrasCambio(aprobar ? traducir('Evidencia aprobada y publicada.') : traducir('Evidencia rechazada y retirada de la galería.'));
}

async function mostrarSesion(sesion) {
  $('#acceso').hidden = Boolean(sesion);
  $('#panel').hidden = true;
  perfil = null;
  $('#mis-evidencias').replaceChildren();
  $('#equipo-evidencias').replaceChildren();
  $('#bienvenida').textContent = '';
  evidencias = [];
  integrantes = [];
  if (!sesion) {
    informar(traducir('Inicia sesión con la cuenta asignada.'));
    return;
  }
  perfil = valor(await cliente.from('profiles').select('id,full_name,role').eq('id', sesion.user.id).maybeSingle());
  if (!perfil) {
    valor(await cliente.auth.signOut());
    $('#acceso').hidden = false;
    informar(traducir('La cuenta aún no tiene un perfil autorizado. Consulta al coordinador.'), '#portal-status', true);
    return;
  }
  $('#bienvenida').textContent = traducir("Bienvenido, {0}", perfil.full_name);
  $('#coordinacion').hidden = perfil.role !== 'coordinator';
  await cargarPanel();
  $('#panel').hidden = false;
  informar('');
}

for (const [valorMateria, nombre] of Object.entries(materias)) {
  formulario.elements.materia.add(new Option(nombre, valorMateria));
}
unidades.forEach(unidad => {
  filtroUnidad.add(new Option(traducir('Unidad ') + unidad, unidad));
  formulario.elements.unidad.add(new Option(traducir('Unidad ') + unidad, unidad));
});
[filtroEstudiante, filtroUnidad, filtroEstado].forEach(control => control.addEventListener('change', mostrarRevision));
document.querySelectorAll('[data-close]').forEach(control => control.addEventListener('click', () => {
  if (!operacionEnCurso) document.getElementById(control.dataset.close).close();
}));
[editor, revision].forEach(dialogo => dialogo.addEventListener('cancel', evento => {
  if (operacionEnCurso) evento.preventDefault();
}));
selectorArchivos.addEventListener('change', () => ejecutar(agregarArchivos, '#editor-estado'));
$('#nueva').addEventListener('click', () => abrirEditor(null));
formulario.addEventListener('submit', evento => {
  evento.preventDefault();
  ejecutar(guardar, '#editor-estado');
});
formRevision.addEventListener('submit', evento => {
  evento.preventDefault();
  ejecutar(decidir, '#revision-estado');
});
acceso.addEventListener('submit', evento => {
  evento.preventDefault();
  ejecutar(async () => {
    const datos = new FormData(acceso);
    const { session } = valor(await cliente.auth.signInWithPassword({
      email: datos.get('correo').trim(), password: datos.get('password'),
    }));
    acceso.reset();
    await mostrarSesion(session);
  });
});
$('#salir').addEventListener('click', () => ejecutar(async () => {
  valor(await cliente.auth.signOut());
  await mostrarSesion(null);
}));

try {
  cliente = await conectarSupabase();
  if (!cliente) informar(traducir('El acceso de estudiantes estará disponible cuando se configure Supabase.'));
  else {
    await mostrarSesion(valor(await cliente.auth.getSession()).session);
    cliente.auth.onAuthStateChange(evento => {
      if (evento === 'SIGNED_OUT' && perfil) {
        // La sesión también puede cerrarse desde otra pestaña.
        editor.close();
        revision.close();
        mostrarSesion(null);
      }
    });
  }
} catch (error) {
  if (cliente) $('#acceso').hidden = false;
  informar(traducir("No se pudo iniciar el portal: {0}", traducir(error.message)), '#portal-status', true);
}
