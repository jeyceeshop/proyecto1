(() => {
  'use strict';
  const amenazas = [
    ['Phishing', traducir('Mensaje o sitio engañoso que intenta obtener información confidencial.'), traducir('Una alerta ficticia pide volver a iniciar sesión para conservar el acceso al correo.'), traducir('Pérdida del control de la cuenta.'), traducir('Entra a la plataforma desde un marcador conocido y revisa las notificaciones ahí.')],
    ['Malware', traducir('Software malicioso que puede dañar dispositivos, espiar o alterar información.'), traducir('Un supuesto instalador gratuito incluye un programa que modifica el equipo.'), traducir('Robo de datos o funcionamiento irregular.'), traducir('Instala programas desde fuentes oficiales y mantén las protecciones activas.')],
    ['Ransomware', traducir('Malware que bloquea el acceso a un sistema o cifra los archivos y exige un pago.'), traducir('Una oficina descubre que sus documentos compartidos ya no se pueden abrir.'), traducir('Interrupción del trabajo y posible pérdida de archivos.'), traducir('Mantén copias de seguridad independientes y comprueba que se puedan restaurar.')],
    [traducir('Robo de identidad'), traducir('Uso de información personal para hacerse pasar por otra persona.'), traducir('Alguien crea un perfil usando el nombre y la foto de un compañero.'), traducir('Fraude o daño reputacional.'), traducir('Limita los datos que publicas y reporta las cuentas que te suplanten.')],
    [traducir('Ingeniería social'), traducir('Manipulación que aprovecha la confianza, la autoridad o la presión.'), traducir('Una persona se presenta como soporte y pide un código de verificación.'), traducir('Acceso indebido a cuentas o información.'), traducir('Confirma las solicitudes por un canal oficial y conserva el código en privado.')],
    [traducir('Enlaces fraudulentos'), traducir('Direcciones que llevan a páginas engañosas o descargas peligrosas.'), traducir('Un enlace de un supuesto envío dirige a un sitio ajeno a la empresa de mensajería.'), traducir('Robo de credenciales, cobros indebidos o descargas peligrosas.'), traducir('Busca el servicio por tu cuenta y verifica el dominio antes de continuar.')],
  ];
  const protecciones = [
    [traducir('Usa contraseñas únicas'), traducir('Crea contraseñas largas y distintas para cada cuenta. Un gestor te ayuda a guardarlas.')],
    [traducir('Activa un segundo factor'), traducir('Configura autenticación multifactor para añadir una comprobación al inicio de sesión.')],
    [traducir('Verifica remitentes y dominios'), traducir('Revisa la dirección completa y confirma solicitudes inesperadas por otro canal.')],
    [traducir('Evita enlaces sospechosos'), traducir('Abre la aplicación o el sitio legítimo desde un marcador o una dirección conocida.')],
    [traducir('Instala actualizaciones'), traducir('Activa las actualizaciones del sistema, navegador y aplicaciones para recibir correcciones.')],
    [traducir('Haz copias de seguridad'), traducir('Conserva una copia separada de los archivos importantes y prueba su restauración.')],
    [traducir('Protege tus códigos'), traducir('Mantén en privado los códigos de verificación aunque alguien diga ser parte de soporte.')],
    [traducir('Consulta fuentes oficiales'), traducir('Busca avisos en canales conocidos de la institución o de un organismo de ciberseguridad.')],
  ];
  const glosario = [
    [traducir('Ciberseguridad'), traducir('Prácticas para proteger sistemas, cuentas y datos frente a incidentes digitales.')],
    [traducir('Amenaza digital'), traducir('Situación, actor o acción con capacidad de afectar información o servicios digitales.')],
    [traducir('Vulnerabilidad'), traducir('Debilidad que puede permitir que una amenaza cause daño.')],
    ['Phishing', traducir('Engaño que intenta conseguir información o una acción mediante mensajes o sitios fraudulentos.')],
    ['Malware', traducir('Programa creado para causar daño, espiar o realizar acciones sin autorización.')],
    ['Ransomware', traducir('Tipo de malware que bloquea o cifra información y exige un rescate.')],
    [traducir('Inteligencia artificial'), traducir('Sistemas que pueden producir predicciones, recomendaciones u otros resultados a partir de datos y objetivos.')],
    [traducir('Detección de anomalías'), traducir('Identificación de comportamientos que se apartan de lo esperado y merecen revisión.')],
    [traducir('Autenticación multifactor'), traducir('Comprobación de identidad mediante dos o más factores de distinta clase.')],
    [traducir('Protección de datos'), traducir('Medidas para resguardar la información personal y controlar cómo se usa y comparte.')],
  ];
  const iconos = [
    'M3 5h18v14H3z M3 6l9 7 9-7', 'M5 4h14v12H5z M8 20h8m-4-4v4 M9 8h6m-3-2v6',
    'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
    'M3 5h18v14H3z M7 16c0-3 6-3 6 0 M10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M15 10h3m-3 4h3',
    'M4 5h16v11h-9l-5 4v-4H4z M8 9h8m-8 4h5', 'M10 8l3-3a4 4 0 0 1 6 6l-3 3m-2 2-3 3a4 4 0 0 1-6-6l3-3m1 5 6-6',
    'M8 10a4 4 0 1 1 4 4l-3 6H5v-4l4-4', 'M12 3l8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6z M8 12l3 3 5-6',
  ];

  const indicadores = {
    password: traducir('Solicitud de contraseña'),
    dominio: traducir('Dominio que imita una marca'),
    urgencia: traducir('Urgencia excesiva'),
    adjunto: traducir('Archivo adjunto inesperado'),
    datos: traducir('Solicitud de datos confidenciales'),
    promesa: traducir('Promesa poco realista'),
    pico: traducir('Intentos fallidos fuera del patrón habitual'),
    contexto: traducir('Actividad inesperada que requiere confirmación'),
  };
  // Los ejemplos son ficticios y los dominios .invalid se muestran como texto.
  const casos = [
    { nombre: traducir('Aviso del aula virtual'), origen: traducir('Remitente simulado · cuenta@campus-ayuda.invalid'),
      mensaje: traducir('Tu acceso al aula caduca en cinco minutos. Para conservarlo, responde con tu contraseña.'),
      senales: { password: traducir('El aviso pide revelar la contraseña por correo.'), urgencia: traducir('Impone cinco minutos para presionar una respuesta.') },
      consejo: traducir('Entra al aula desde la dirección que ya conoces y confirma el aviso con soporte.') },
    { nombre: traducir('Recibo de un pedido'), origen: traducir('Correo ficticio · tienda@recibos.invalid'),
      mensaje: traducir('Te adjuntamos el recibo de tu compra. No recuerdas haber pedido nada. El mensaje menciona un archivo llamado «Recibo».'),
      senales: { adjunto: traducir('El supuesto recibo llega como archivo de una compra que no reconoces.') },
      consejo: traducir('Revisa el historial de compras en la aplicación oficial antes de abrir adjuntos.') },
    { nombre: traducir('Enlace de la biblioteca'), origen: traducir('Mensaje ficticio · Biblioteca Horizonte'),
      mensaje: traducir('Dirección que conoces: biblioteca-horizonte.invalid. Dirección en el mensaje: biblioteca-h0rizonte.invalid. El mensaje invita a consultar el catálogo.'),
      senales: { dominio: traducir('El segundo dominio sustituye la letra o por un cero.') },
      consejo: traducir('Abre el catálogo desde tu marcador habitual y confirma cualquier cambio de dominio.') },
    { nombre: traducir('Solicitud de soporte'), origen: traducir('Chat ficticio · supuesto personal técnico'),
      mensaje: traducir('Para validar tu cuenta, comparte tu contraseña y el código de verificación que acabas de recibir.'),
      senales: { password: traducir('El supuesto soporte pide tu contraseña.'), datos: traducir('El código de verificación sirve para acceder a tu cuenta y es confidencial.') },
      consejo: traducir('Conserva el código y contacta a soporte desde sus canales oficiales.') },
    { nombre: traducir('Alerta de entrega'), origen: traducir('Mensaje de texto ficticio'),
      mensaje: traducir('Confirma tu número de identificación y los datos de tu tarjeta en los próximos tres minutos o se cancelará tu entrega.'),
      senales: { datos: traducir('El mensaje solicita información sensible para una supuesta entrega.'), urgencia: traducir('El límite de tres minutos busca que actúes antes de verificar.') },
      consejo: traducir('Consulta el número de seguimiento en la aplicación oficial de mensajería.') },
    { nombre: traducir('Promoción instantánea'), origen: traducir('Anuncio ficticio en una red social'),
      mensaje: traducir('Ganaste un teléfono aunque no participaste. Envía los datos de tu tarjeta antes de un minuto para reclamarlo.'),
      senales: { promesa: traducir('El anuncio ofrece un premio sin participación previa.'), datos: traducir('La tarjeta contiene información financiera que el anuncio intenta obtener.'), urgencia: traducir('El plazo de un minuto presiona al visitante.') },
      consejo: traducir('Verifica las condiciones en el sitio oficial de la marca y reporta anuncios sospechosos.') },
    { nombre: traducir('Pico de accesos fallidos'), origen: traducir('Registro de autenticación · cuenta de práctica'),
      mensaje: traducir('El sistema detectó varios rechazos seguidos. La cuenta suele iniciar sesión una vez durante este tramo del día. Revisa si el patrón justifica elevar la alerta.'),
      registro: [['08:42', traducir('Acceso habitual'), traducir('Permitido')], ['10:11', traducir('6 intentos en 2 minutos'), traducir('Rechazados')], ['10:13', traducir('Nuevo acceso a la cuenta'), traducir('Permitido')]],
      senales: { pico: traducir('Los rechazos se concentran en una ventana corta y se apartan del patrón habitual.'), contexto: traducir('El acceso posterior requiere confirmación con la persona titular.') },
      accion: 'reportar', consejo: traducir('Conserva el reporte y solicita al equipo de seguridad verificar si el titular reconoce el acceso.') },
    { nombre: traducir('Cambio de hora en el portal'), origen: traducir('Registro de acceso · cuenta de práctica'),
      mensaje: traducir('La cuenta ingresó fuera del horario habitual, con el mismo dispositivo. La institución había programado un turno nocturno. Todavía falta confirmar si el acceso correspondió a esa persona.'),
      registro: [['16:55', traducir('Acceso habitual'), traducir('Permitido')], ['21:30', traducir('Inicio del turno previsto'), traducir('Programado')], ['21:40', traducir('Acceso del dispositivo habitual'), traducir('Permitido')]],
      senales: { contexto: traducir('La hora se aparta del patrón, pero el turno y el dispositivo ofrecen una explicación plausible.') },
      consejo: traducir('Confirma la actividad con la persona titular por un canal oficial antes de tratarla como incidente.') },
  ];

  const $ = selector => document.querySelector(selector);
  function crear(etiqueta, texto, clase) {
    const nodo = document.createElement(etiqueta);
    if (texto) nodo.textContent = texto;
    if (clase) nodo.className = clase;
    return nodo;
  }
  function icono(trazo) {
    const espacio = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(espacio, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'skill-icon');
    svg.setAttribute('aria-hidden', 'true');
    const figura = document.createElementNS(espacio, 'path');
    Object.entries({ d: trazo, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })
      .forEach(([atributo, valor]) => figura.setAttribute(atributo, valor));
    svg.append(figura);
    return svg;
  }

  if ($('#tarjetas-amenazas')) {
    amenazas.forEach(([nombre, descripcion, ejemplo, consecuencia, consejo], indice) => {
      const tarjeta = crear('article', '', 'card skill-card');
      tarjeta.append(icono(iconos[indice]), crear('h4', nombre), crear('p', descripcion));
      const detalles = crear('dl', '', 'threat-details');
      [[traducir('Ejemplo'), ejemplo], [traducir('Posible consecuencia'), consecuencia], [traducir('Prevención'), consejo]].forEach(([titulo, texto]) => {
        detalles.append(crear('dt', titulo), crear('dd', texto));
      });
      tarjeta.append(detalles);
      $('#tarjetas-amenazas').append(tarjeta);
    });
    protecciones.forEach(([titulo, texto], indice) => {
      const tarjeta = crear('article', '', 'card skill-card');
      tarjeta.append(icono(iconos[(indice + 6) % iconos.length]), crear('h4', titulo), crear('p', texto));
      $('#tarjetas-proteccion').append(tarjeta);
    });
    glosario.forEach(([termino, significado]) => {
      const entrada = crear('details', '', 'card');
      entrada.append(crear('summary', termino), crear('p', significado));
      $('#glosario-lista').append(entrada);
    });
  }

  const formulario = $('#lab-form');
  if (!formulario) return;
  const selector = $('#lab-caso');
  const resultado = $('#lab-resultado');
  const tituloResultado = $('#lab-resultado-titulo');
  casos.forEach((caso, indice) => selector.add(new Option(caso.nombre, indice)));
  Object.entries(indicadores).forEach(([clave, texto]) => {
    const etiqueta = crear('label', texto);
    const opcion = crear('input');
    opcion.type = 'checkbox';
    opcion.name = 'indicador';
    opcion.value = clave;
    etiqueta.prepend(opcion);
    $('#lab-indicadores').append(etiqueta);
  });

  function mostrarCaso() {
    const caso = casos[selector.selectedIndex];
    $('#lab-mensaje-titulo').textContent = caso.nombre;
    $('#lab-mensaje-origen').textContent = caso.origen;
    $('#lab-mensaje-cuerpo').textContent = caso.mensaje;
    $('#lab-metadatos').replaceChildren(
      crear('dt', traducir('Caso')), crear('dd', 'ITSE-' + String(selector.selectedIndex + 1).padStart(2, '0')),
      crear('dt', traducir('Fuente')), crear('dd', caso.registro ? traducir('Registro de acceso') : traducir('Comunicación reportada')),
      crear('dt', traducir('Estado')), crear('dd', traducir('Por revisar')),
    );
    const registro = $('#lab-registro');
    registro.hidden = !caso.registro;
    registro.replaceChildren();
    if (caso.registro) {
      const tabla = crear('table', '', 'case-events');
      const cabecera = tabla.createTHead().insertRow();
      [traducir('Hora'), traducir('Evento'), traducir('Resultado')].forEach(texto => {
        const columna = crear('th', texto);
        columna.scope = 'col';
        cabecera.append(columna);
      });
      const cuerpo = tabla.createTBody();
      caso.registro.forEach(evento => {
        const fila = cuerpo.insertRow();
        evento.forEach(dato => { fila.insertCell().textContent = dato; });
      });
      registro.append(tabla);
    }
    $('#lab-respuesta').value = '';
    formulario.querySelectorAll('input').forEach(opcion => { opcion.checked = false; });
    resultado.hidden = true;
  }

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    const caso = casos[selector.selectedIndex];
    const seleccion = new Set(new FormData(formulario).getAll('indicador'));
    const esperadas = Object.keys(caso.senales);
    const aciertos = esperadas.filter(clave => seleccion.has(clave));
    const adicionales = [...seleccion].filter(clave => !Object.hasOwn(caso.senales, clave));
    const nivel = [traducir('Pocas señales'), traducir('Precaución'), traducir('Múltiples señales')][esperadas.length - 1];

    tituloResultado.textContent = traducir('Resultado · ') + caso.nombre;
    $('#lab-nivel').textContent = traducir('Nivel orientativo del caso: ') + nivel;
    resultado.dataset.nivel = String(esperadas.length);
    $('#lab-explicacion').textContent = traducir("Identificaste {0} de {1} señales del caso.", aciertos.length, esperadas.length);
    const detalle = esperadas.map(clave => crear('li',
      `${seleccion.has(clave) ? traducir('Identificada') : traducir('Por reconocer')} · ${indicadores[clave]}: ${caso.senales[clave]}`));
    if (adicionales.length) {
      detalle.push(crear('li', traducir('Otras señales marcadas que este ejemplo no muestra: ') + adicionales.map(clave => indicadores[clave]).join(', ') + '.'));
    }
    $('#lab-detalle').replaceChildren(...detalle);
    $('#lab-recomendacion').textContent = traducir('Recomendación: ') + caso.consejo;
    const accion = $('#lab-respuesta').value;
    const esperada = caso.accion || 'verificar';
    const mensaje = accion === esperada ? traducir('Tu primera acción coincide con la respuesta recomendada para el caso.')
      : accion === 'continuar' ? traducir('Continuar sin verificar dejaría pasar indicios que requieren revisión.')
        : traducir('Tu acción puede ayudar, pero la recomendación indica qué conviene priorizar en este caso.');
    $('#lab-respuesta-resultado').textContent = mensaje;
    resultado.hidden = false;
    tituloResultado.focus();
  });
  selector.addEventListener('change', mostrarCaso);
  $('#lab-otro').addEventListener('click', () => {
    selector.selectedIndex = (selector.selectedIndex + 1) % casos.length;
    mostrarCaso();
    selector.focus();
  });
  mostrarCaso();
  formulario.hidden = false;
})();
