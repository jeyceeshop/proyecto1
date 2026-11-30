// Incluir únicamente los datos facilitados para el portafolio público.
const equipo = [
  {
    id: 'julian-cueto',
    nombre: 'Julian Cueto',
    carrera: 'Big Data y Ciencia de Datos',
    biografia: [
      'Soy Julian Cueto, estudiante de Big Data y Ciencia de Datos en el ITSE. Me considero una persona proactiva, responsable, creativa y apasionada por la tecnología, el desarrollo web y la inteligencia artificial.',
      'Este proyecto sobre la detección inteligente de amenazas digitales se relaciona directamente con mi carrera, ya que involucra el análisis de datos, la identificación de patrones y la detección de comportamientos anormales que podrían representar riesgos informáticos. Durante su desarrollo fortalecí mis habilidades tecnológicas, analíticas y de trabajo en equipo.',
    ],
    habilidades: [
      'Diseño y desarrollo de páginas web.',
      'Análisis, organización e interpretación de información digital.',
      'Uso estratégico y responsable de herramientas de inteligencia artificial.',
    ],
    aporte: 'Contribuí al diseño y desarrollo de la página web, la organización del contenido y la implementación de recursos digitales, procurando que el proyecto tuviera una presentación profesional, funcional, atractiva y fácil de comprender.',
    reflexion: [
      'Aprendí que el análisis de datos y la inteligencia artificial son herramientas fundamentales para identificar patrones, detectar anomalías y prevenir amenazas digitales. Uno de los principales retos fue presentar la información técnica de manera clara, organizada y comprensible, lo cual pude superar mediante la investigación y la aplicación de mis conocimientos tecnológicos.',
      'Utilicé la inteligencia artificial como herramienta de apoyo para optimizar el contenido, organizar ideas y resolver dudas. Aplicaré estos conocimientos en mi formación académica y profesional, especialmente en el análisis de datos, el desarrollo de soluciones tecnológicas y la toma de decisiones basadas en información.',
    ],
  },
  {
    id: 'rolando-guerrero',
    nombre: 'Rolando Guerrero',
    carrera: 'Técnico en Ciberseguridad',
    biografia: [
      'Soy Rolando Guerrero, estudiante de Técnico en Ciberseguridad en el ITSE. Me considero una persona proactiva y responsable, y me interesa entender cómo funcionan los sistemas para poder protegerlos. Este proyecto se relaciona con mi carrera porque muestra cómo detectar actividad sospechosa, como un pico anormal de accesos o un mensaje engañoso, comparándola con el comportamiento habitual. Con él practiqué la investigación, la redacción y el trabajo en equipo, y aprendí que detrás de cada alerta hay que verificar el contexto antes de actuar. Me motiva seguir aprendiendo para proteger la información de las personas.',
    ],
    habilidades: [
      'Búsqueda y verificación de información en línea.',
      'Organización y presentación de contenido digital.',
      'Uso crítico de herramientas de IA.',
    ],
    aporte: 'Investigué y redacté parte del contenido de la web, y revisé que la información fuera clara y estuviera bien organizada.',
    reflexion: [
      'Aprendí que detectar una amenaza no es solo ver un dato raro, sino compararlo con lo normal y verificar el contexto, algo muy ligado a la ciberseguridad. Usé IA para organizar ideas y aclarar dudas, pero verifiqué la información en fuentes confiables y adapté el texto a mi estilo. Aplicaré esto en mis próximas materias y en el trabajo, siendo ordenado y cuidadoso con la información.',
    ],
  },
  {
    id: 'anel-carrera-polanco',
    nombre: 'Anel Carrera Polanco',
    carrera: 'Big Data y Ciencia de Datos',
    habilidades: [
      'Uso de fórmulas y funciones para realizar cálculos.',
      'Organización de datos: clasificación de información mediante tablas y filtros.',
      'Análisis de datos: interpretación de resultados mediante resúmenes e indicadores.',
    ],
    reflexion: [
      'Durante este proyecto aprendí a utilizar mejor Excel y comprendí la importancia de organizar correctamente los datos. Una de las partes que más me costó fue aplicar algunas fórmulas.',
      'Estos conocimientos me servirán en mi formación profesional. Utilicé inteligencia artificial como apoyo para resolver dudas y comprender algunos procedimientos. Verifiqué las fórmulas y los resultados en Excel.',
    ],
  },
  {
    id: 'luis-gaitan',
    nombre: 'Luis Gaitán',
    carrera: 'Técnico en Desarrollo de Software',
    biografia: [
      'Soy estudiante de Desarrollo de Software en el ITSE. Me interesa la tecnología, la programación y aprender nuevas herramientas digitales. Me considero una persona responsable, dedicada y con muchas ganas de seguir aprendiendo. Este proyecto me permitió poner en práctica mis conocimientos, desarrollar mis habilidades digitales y trabajar en equipo. Mi objetivo es seguir creciendo profesionalmente en el área tecnológica y utilizar lo aprendido para crear soluciones que faciliten las actividades de las personas.',
    ],
    habilidades: [
      'Uso de herramientas digitales.',
      'Creación de documentos y presentaciones.',
      'Búsqueda y organización de información.',
    ],
    aporte: 'Colaboré en la elaboración de actividades, organización de información y creación del contenido digital.',
    reflexion: [
      'Aprendí a utilizar mejor las herramientas digitales y a trabajar en equipo. Algunas actividades fueron difíciles, pero me ayudaron a mejorar. La IA me apoyó con ideas y organización, verificando la información antes de utilizarla.',
    ],
  },
  {
    id: 'billy-gutierrez',
    nombre: 'Billy Gutierrez',
    carrera: 'Big Data y Ciencia de Datos',
    biografia: [
      'Soy Billy Gutierrez, estudiante de Big Data y Ciencia de Datos en el ITSE. Me interesa descubrir patrones en los datos y usarlos para tomar mejores decisiones, sobre todo en seguridad digital. Este proyecto se relaciona con mi carrera porque muestra cómo comparar la actividad reciente con el comportamiento habitual ayuda a detectar un pico anormal de accesos o un mensaje sospechoso. Con él practiqué la investigación, la redacción y el trabajo en equipo, y aprendí que detrás de cada alerta hay que verificar el contexto antes de decidir. Me motiva aplicar el análisis de datos a problemas reales.',
    ],
    habilidades: [
      'Análisis y verificación de información en línea.',
      'Redacción y edición de documentos digitales.',
      'Uso crítico de herramientas de IA.',
    ],
    reflexion: [
      'Aprendí que detectar una amenaza no es solo ver un dato raro, sino compararlo con el patrón habitual y verificar el contexto, algo muy cercano a lo que hago en ciencia de datos. Usé IA para organizar ideas y aclarar dudas, pero verifiqué la información en fuentes confiables y adapté el texto a mi estilo.',
    ],
  },
];

const autoresInvestigacion = document.querySelector('#autores-investigacion');
if (autoresInvestigacion) {
  const lista = document.createElement('ul');
  lista.className = 'research-authors';
  for (const persona of equipo) {
    const autor = document.createElement('li');
    autor.textContent = persona.nombre;
    lista.append(autor);
  }
  autoresInvestigacion.replaceChildren(lista);
}
