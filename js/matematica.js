(() => {
  const deck = document.querySelector('.math-deck');
  const slides = [...deck.querySelectorAll('[data-math-slide]')];
  const controls = deck.querySelector('.math-controls');
  const previous = deck.querySelector('#math-prev');
  const next = deck.querySelector('#math-next');
  const topic = deck.querySelector('#math-topic');
  const position = deck.querySelector('#math-position');
  const fullscreen = deck.querySelector('#math-fullscreen');
  let active = 0;

  for (const [index, slide] of slides.entries()) {
    topic.add(new Option(slide.querySelector('h4').textContent, index));
  }

  function show(index) {
    active = (index + slides.length) % slides.length;
    for (const [slideIndex, slide] of slides.entries()) slide.hidden = slideIndex !== active;
    topic.value = String(active);
    position.textContent = traducir('Diapositiva {0} de {1}', active + 1, slides.length);
  }

  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
  topic.addEventListener('change', () => show(Number(topic.value)));
  deck.addEventListener('keydown', event => {
    if (event.target === topic || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? 1 : -1));
  });

  if (document.fullscreenEnabled && typeof deck.requestFullscreen === 'function') {
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === deck) await document.exitFullscreen();
        else await deck.requestFullscreen();
      } catch {
        // El navegador puede denegar la pantalla completa y la presentación sigue disponible.
      }
    });
    document.addEventListener('fullscreenchange', () => {
      fullscreen.textContent = traducir(document.fullscreenElement === deck ? 'Salir de pantalla completa' : 'Pantalla completa');
    });
  }

  show(active);
  controls.hidden = false;
})();
