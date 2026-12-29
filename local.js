// El listado de farmacias no se publica: cada persona lo carga desde su equipo y queda solo en su navegador.
(() => {
  const CLAVE = 'farmacias';
  const real = window.fetch.bind(window);
  window.fetch = (url, o) => {
    const propio = url === 'farmacias.json' && localStorage.getItem(CLAVE);
    return propio ? Promise.resolve(new Response(propio)) : real(url, o);
  };
  const caja = document.createElement('div');
  caja.className = 'av';
  const archivo = Object.assign(document.createElement('input'), { type: 'file', accept: '.json', id: 'padron' });
  const texto = document.createElement('p');
  texto.textContent = localStorage.getItem(CLAVE)
    ? 'Listado cargado en este navegador. Podés reemplazarlo:'
    : 'Cargá el archivo farmacias.json desde tu equipo. Queda solo en este navegador, no se sube a internet.';
  caja.append(texto, archivo);
  if (localStorage.getItem(CLAVE)) {
    const quitar = Object.assign(document.createElement('button'), { textContent: 'Quitar listado', className: 'r' });
    quitar.onclick = () => { localStorage.removeItem(CLAVE); location.reload(); };
    caja.append(' ', quitar);
  }
  archivo.onchange = async () => {
    try {
      const t = await archivo.files[0].text(), L = JSON.parse(t);
      if (!Array.isArray(L) || !L.length || !L.every((f) => typeof f.cuit === 'string' && typeof f.nombre === 'string')) throw 0;
      localStorage.setItem(CLAVE, t);
      location.reload();
    } catch { texto.textContent = 'No se pudo cargar ese archivo. Elegí farmacias.json.'; }
  };
  const ver = () => { caja.hidden = location.hash !== '#farmacias'; };
  document.getElementById('vista').before(caja);
  addEventListener('hashchange', ver);
  ver();
})();
