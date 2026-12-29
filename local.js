// El listado de farmacias se publica cifrado (farmacias.enc) y se abre con una contraseña.
(() => {
  const CLAVE = 'farmacias';
  const real = window.fetch.bind(window);
  window.fetch = (url, o) => {
    const propio = url === 'farmacias.json' && localStorage.getItem(CLAVE);
    return propio ? Promise.resolve(new Response(propio)) : real(url, o);
  };
  const abrir = async (clave) => {
    const r = await real('farmacias.enc', { cache: 'no-cache' });
    if (!r.ok) throw new Error('descarga');
    const d = new Uint8Array(await r.arrayBuffer());
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: d.slice(0, 16), iterations: 600000, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(16, 28) }, k, d.slice(28));
    return new Response(new Blob([plano]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  };
  const caja = document.createElement('form');
  caja.className = 'av';
  const texto = document.createElement('p');
  caja.append(texto);
  if (localStorage.getItem(CLAVE)) {
    texto.textContent = 'Listado abierto en este navegador.';
    const cerrar = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Cerrar listado en esta computadora', className: 'r' });
    cerrar.onclick = () => { localStorage.removeItem(CLAVE); location.reload(); };
    caja.append(cerrar);
  } else {
    texto.textContent = 'Ingresá la contraseña para ver el listado de farmacias.';
    const campo = Object.assign(document.createElement('input'), { type: 'password', id: 'clave', required: true, autocomplete: 'current-password' });
    campo.setAttribute('aria-label', 'Contraseña');
    const boton = Object.assign(document.createElement('button'), { textContent: 'Abrir' });
    caja.append(campo, ' ', boton);
    caja.onsubmit = async (e) => {
      e.preventDefault();
      boton.disabled = true;
      texto.textContent = 'Abriendo…';
      try { localStorage.setItem(CLAVE, await abrir(campo.value.trim().toLowerCase())); location.reload(); }
      catch (err) {
        texto.textContent = err.name === 'OperationError' ? 'Contraseña incorrecta.' : 'No se pudo abrir el listado. Probá de nuevo.';
        boton.disabled = false;
      }
    };
  }
  const ver = () => { caja.hidden = location.hash !== '#farmacias'; };
  document.getElementById('vista').before(caja);
  addEventListener('hashchange', ver);
  ver();
})();
