/*
 * Traer la copia cuando la app se cierra al escoger el archivo. No usa nada de la app, para pesar casi nada y para que abra
 * aunque el celular tenga una versión anterior. Lo que llega se deja en el mismo cajón que usa «Compartir» (src/base/recibido.ts),
 * y la app lo revisa y pregunta antes de guardar.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const decir = (texto) => {
    $('mensaje').textContent = texto;
    if (texto) $('mensaje').scrollIntoView({ block: 'center' });
  };

  // ---------- Los cajones de la app (src/base/almacen.ts) ----------
  const abrirBase = () =>
    new Promise((bien, mal) => {
      const pedido = indexedDB.open('modulos', 1);
      pedido.onupgradeneeded = () => pedido.result.createObjectStore('cajones');
      pedido.onsuccess = () => bien(pedido.result);
      pedido.onerror = () => mal(pedido.error);
    });
  async function enCajon(modo, hacer) {
    const base = await abrirBase();
    try {
      return await new Promise((bien, mal) => {
        // 'strict': queda escrito de verdad antes de seguir, aunque el navegador se cierre enseguida.
        const tx = base.transaction('cajones', modo, { durability: 'strict' });
        const pedido = hacer(tx.objectStore('cajones'));
        tx.oncomplete = () => bien(pedido.result);
        tx.onabort = () => mal(tx.error);
      });
    } finally {
      base.close();
    }
  }
  const guardar = (clave, valor) => enCajon('readwrite', (c) => c.put({ valor, cambio: new Date().toISOString() }, clave));

  // ---------- Qué pasó ----------
  let pasos = [];
  const anotar = (que) => {
    pasos = [...pasos, `${new Date().toTimeString().slice(0, 8)} ${que}`].slice(-14);
    mostrar();
    return guardar('rescate', pasos).catch(() => {});
  };
  let celular = navigator.userAgent;
  const mostrar = () => ($('datos').textContent = [celular, matchMedia('(display-mode: standalone)').matches ? 'App instalada' : 'Pestaña del navegador', ...pasos].join('\n'));
  const TOCO = 'tocó escoger';
  const llegoAntes = enCajon('readonly', (c) => c.get('rescate')).then(
    (r) => {
      const de = Array.isArray(r?.valor) ? r.valor : [];
      pasos = [...de, ...pasos];
      // Después de tocar no volvió: lo último que se alcanzó a anotar es eso, o que la página quedó detrás.
      const ultimo = de.findLastIndex((p) => p.endsWith(TOCO));
      $('cerro').hidden = ultimo < 0 || de.slice(ultimo + 1).some((p) => / (volvió|llegó|canceló)/.test(p));
      return anotar('abrió la página');
    },
    () => {},
  );
  navigator.userAgentData?.getHighEntropyValues(['model', 'platformVersion', 'fullVersionList']).then(
    (d) => {
      const marcas = (d.fullVersionList ?? d.brands).filter((b) => !/not.?a.?brand/i.test(b.brand.replace(/[^a-z]/gi, '.')));
      celular = [`${d.platform} ${d.platformVersion} ${d.model}`, marcas.map((b) => `${b.brand} ${b.version}`).join(', '), `Memoria: ${navigator.deviceMemory ?? '?'} GB`].join('\n');
      mostrar();
    },
    () => {},
  );
  mostrar();

  // ---------- La copia ----------
  const MARCA = 'COLMENA1:';
  let copia = '';
  const pasarPor = async (cosa, por) => new Response(new Blob([cosa]).stream().pipeThrough(por));
  /** Más corta, para que quepa en lo que copia el celular. */
  async function encoger(texto) {
    const bytes = new Uint8Array(await (await pasarPor(texto, new CompressionStream('gzip'))).arrayBuffer());
    let s = '';
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return MARCA + btoa(s);
  }
  async function estirar(texto) {
    const limpio = texto.trim();
    if (!limpio.startsWith(MARCA)) return limpio;
    const bytes = Uint8Array.from(atob(limpio.slice(MARCA.length).replace(/\s/g, '')), (c) => c.charCodeAt(0));
    return (await pasarPor(bytes, new DecompressionStream('gzip'))).text();
  }
  async function recibir(crudo) {
    decir('');
    $('lista').hidden = true;
    if (!crudo.trim()) return decir('No hay nada copiado todavía.');
    try {
      const texto = (await estirar(crudo)).replace(/^\ufeff/, '');
      const x = JSON.parse(texto);
      if (!x || typeof x !== 'object') throw new Error('no es');
      copia = texto;
      const cuando = new Date(x.creada ?? x.fecha ?? NaN);
      $('trae').textContent = Number.isNaN(cuando.getTime()) ? 'Llegó completa.' : `Llegó completa. Es del ${cuando.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
      $('lista').hidden = false;
      $('lista').scrollIntoView({ block: 'center' });
      void anotar('llegó la copia');
    } catch {
      void anotar('llegó algo que no es una copia');
      decir('Eso no es una copia, o quedó incompleta. Vuelve a copiarla completa.');
    }
  }

  const archivo = $('archivo');
  $('escoger').onclick = async () => {
    decir('');
    // Primero queda escrito que se tocó: si el navegador se cierra, al volver se sabe.
    await llegoAntes;
    await anotar(TOCO);
    // En Android, la misma regla que src/base/selector.ts.
    const instalada = matchMedia('(display-mode: standalone)').matches;
    if (!window.showOpenFilePicker || instalada || !/Android/.test(navigator.userAgent)) return archivo.click();
    try {
      const [cual] = await window.showOpenFilePicker();
      await leer(await cual.getFile());
    } catch (e) {
      void anotar('canceló');
      if (e.name !== 'AbortError') decir('No se pudo abrir el archivo. Tócalo otra vez.');
    }
  };
  async function leer(f) {
    void anotar(`volvió con un archivo de ${Math.round(f.size / 1024)} KB`);
    const texto = f.size > 40 * 1024 * 1024 ? 'x' : await f.text().catch(() => null);
    if (texto === null) return decir('No se pudo leer el archivo. Escógelo otra vez.');
    await recibir(texto || 'x');
  }
  archivo.onchange = async () => {
    const f = archivo.files[0];
    if (f) await leer(f);
    archivo.value = '';
  };
  archivo.oncancel = () => void anotar('canceló');
  document.addEventListener('visibilitychange', () => {
    if (pasos.at(-1)?.endsWith(TOCO) && document.hidden) void anotar('se abrió el selector');
  });

  $('pegar').onclick = async () => {
    let texto;
    try {
      texto = await navigator.clipboard.readText();
    } catch {
      $('texto').focus();
      return decir('El navegador no dejó pegar con el botón. Deja el dedo en el cuadro de abajo y toca Pegar.');
    }
    await recibir(texto);
  };
  // Lo pegado no se escribe en el cuadro: con una copia grande se pondría lento.
  $('texto').addEventListener('paste', (e) => {
    e.preventDefault();
    void recibir(e.clipboardData.getData('text/plain'));
  });
  // Algunos teclados pegan sin avisar.
  $('texto').addEventListener('input', () => {
    const t = $('texto').value;
    if (t.length < 20) return;
    $('texto').value = '';
    void recibir(t);
  });

  const alPortapapeles = async (texto, listo) => {
    try {
      await navigator.clipboard.writeText(await texto);
      decir(listo);
    } catch {
      decir('El navegador no dejó copiar. Tócalo otra vez.');
    }
  };
  $('direccion').onclick = () => alPortapapeles(new URL('rescate.html', location.href).href, 'Dirección copiada. Ahora ábrela en el navegador.');
  $('copiar').onclick = () => alPortapapeles(encoger(copia), 'Copiada. Vuelve a La Colmena, a esta misma página, y toca «Pegar mi copia».');

  $('seguir').onclick = async () => {
    try {
      await guardar('recibido', copia);
      location.assign('./?abrir=copia');
    } catch {
      decir('El celular no dejó guardarla. Cierra las otras pestañas de La Colmena y toca otra vez.');
    }
  };
})();
