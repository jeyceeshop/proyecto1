const idioma = (() => {
  const solicitado = new URLSearchParams(location.search).get('lang');
  if (solicitado === 'es' || solicitado === 'en') return solicitado;
  try {
    return localStorage.getItem('proyecto1-idioma') === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
})();

document.documentElement.lang = idioma;

function traducir(texto, ...valores) {
  const clave = texto.trim().replace(/\s+/g, ' ');
  const traduccion = idioma === 'en' && Object.hasOwn(traduccionesIngles, clave)
    ? (texto.match(/^\s*/)[0] + traduccionesIngles[clave] + texto.match(/\s*$/)[0])
    : texto;
  return valores.length ? traduccion.replace(/\{(\d+)\}/g, (_, indice) => valores[indice]) : traduccion;
}

function activarIdioma() {
  const selector = document.querySelector('[data-language]');
  selector.hidden = false;
  selector.value = idioma;
  selector.title = idioma === 'en' ? 'Choose your language' : 'Elige tu idioma';
  selector.addEventListener('change', () => {
    try { localStorage.setItem('proyecto1-idioma', selector.value); } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang', selector.value);
    location.assign(url);
  });

  if (idioma !== 'en') return;
  const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: nodo => nodo.parentElement.closest('script, style, [lang]:not(html), .research-references, code')
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  while (textos.nextNode()) {
    const nodo = textos.currentNode;
    nodo.nodeValue = traducir(nodo.nodeValue);
  }
  document.title = traducir(document.title);
  for (const elemento of document.querySelectorAll('[alt], [aria-label], [placeholder], meta[name="description"]')) {
    for (const atributo of ['alt', 'aria-label', 'placeholder', 'content']) {
      if (elemento.hasAttribute(atributo)) elemento.setAttribute(atributo, traducir(elemento.getAttribute(atributo)));
    }
  }
  for (const enlace of document.querySelectorAll('a[href]')) {
    if (!/^[\w-]+\.html(?:[#?]|$)/.test(enlace.getAttribute('href'))) continue;
    const url = new URL(enlace.href);
    url.searchParams.set('lang', idioma);
    enlace.href = url.href;
  }
}
