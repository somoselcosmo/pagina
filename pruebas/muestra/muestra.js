/*
 * Prepara la muestra: guarda los datos inventados la primera vez y después abre la app.
 * Lo que se toque queda guardado solo en este navegador.
 */
import { ejemplo } from './ejemplo.js';

const { app } = document.querySelector('script[data-app]').dataset;
const hoy = new Intl.DateTimeFormat('en-CA').format(new Date());

const abrir = () =>
  new Promise((bien, mal) => {
    const pedido = indexedDB.open('modulos', 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore('cajones');
    pedido.onsuccess = () => bien(pedido.result);
    pedido.onerror = () => mal(pedido.error);
  });

async function sembrar() {
  const base = await abrir();
  const cajones = base.transaction('cajones', 'readwrite');
  const guardados = cajones.objectStore('cajones');
  const cambio = new Date().toISOString();
  const ya = guardados.get('ajustes');
  ya.onsuccess = () => {
    if (ya.result) return; // ya la habían abierto: se respeta lo que tenga
    guardados.put({ valor: ejemplo(hoy), cambio }, 'finanzas');
    guardados.put({ valor: { version: 1, modulos: ['finanzas'], desde: cambio, ultimaCopia: cambio }, cambio }, 'ajustes');
  };
  await new Promise((bien, mal) => {
    cajones.oncomplete = bien;
    cajones.onerror = () => mal(cajones.error);
  });
  base.close();
}

// Estas páginas no dejan bajar archivos con un enlace: se usa el permiso que ellas dan.
const cinta = document.querySelector('.cinta');
const dice = cinta.textContent;
const bajar = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () {
  if (!this.download || !window.claude?.use) return bajar.call(this);
  const { href, download: filename } = this;
  Promise.all([window.claude.use('downloads'), fetch(href).then((r) => r.blob())])
    .then(([permiso, data]) => permiso.save({ filename, data }))
    .catch((e) => {
      console.warn('No se bajó el archivo:', e);
      cinta.textContent = 'El archivo no se bajó en esta muestra.';
      setTimeout(() => (cinta.textContent = dice), 5000);
    });
};

try {
  localStorage.setItem('sin-instalar', '1'); // la muestra no se puede instalar
} catch {
  /* sin permiso: solo se ofrecería instalarla */
}
try {
  // Si el celular no responde, se sigue: la app sabe explicar qué pasó.
  await Promise.race([sembrar(), new Promise((_, mal) => setTimeout(() => mal(new Error('no respondió')), 3000))]);
} catch (e) {
  console.warn('La muestra no pudo guardar los datos de ejemplo:', e);
}
await import(app);
