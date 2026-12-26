/*
 * Prepara la muestra: guarda los datos inventados la primera vez y después abre la app.
 * Lo que se toque queda guardado solo en este navegador.
 */
import { ejemplo, ejemploComida } from './ejemplo.js';
import { ALIMENTOS } from './alimentos.js';

const { app } = document.querySelector('script[data-app]').dataset;
const hoy = new Intl.DateTimeFormat('en-CA').format(new Date());

/** Los datos inventados de cada módulo, en el orden en que salen en Inicio. */
const EJEMPLOS = {
  finanzas: () => ejemplo(hoy),
  alimentacion: () => ejemploComida(hoy, ALIMENTOS),
};

/**
 * Los datos inventados son del día en que se abrió la muestra. Al volver otro día se corren las
 * fechas: así hoy siempre tiene algo, y lo que se haya tocado sigue ahí.
 */
function traerAHoy(d) {
  const ultimo = d.registros.reduce((f, r) => (r.fecha > f ? r.fecha : f), '');
  const dias = ultimo ? Math.round((Date.parse(hoy) - Date.parse(ultimo)) / 86_400_000) : 0;
  if (dias <= 0) return null;
  const correr = (fecha) => new Date(Date.parse(fecha) + dias * 86_400_000).toISOString().slice(0, 10);
  const claves = (x) => Object.fromEntries(Object.entries(x).map(([fecha, v]) => [correr(fecha), v]));
  const cocina = d.cocina && { ...d.cocina, menu: claves(d.cocina.menu), casa: Object.fromEntries(Object.entries(d.cocina.casa).map(([cosa, fecha]) => [cosa, correr(fecha)])) };
  return { ...d, registros: d.registros.map((r) => ({ ...r, fecha: correr(r.fecha) })), agua: claves(d.agua), pesos: claves(d.pesos), tomas: claves(d.tomas), ...(cocina && { cocina }) };
}

const abrir = () =>
  new Promise((bien, mal) => {
    const pedido = indexedDB.open('modulos', 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore('cajones');
    pedido.onsuccess = () => bien(pedido.result);
    pedido.onerror = () => mal(pedido.error);
  });

/** Quien ya había abierto la muestra conserva lo que tenga, y recibe solo los módulos nuevos. */
async function sembrar() {
  const base = await abrir();
  const cajones = base.transaction('cajones', 'readwrite');
  const guardados = cajones.objectStore('cajones');
  const cambio = new Date().toISOString();
  const leer = (clave) =>
    new Promise((bien, mal) => {
      const pedido = guardados.get(clave);
      pedido.onsuccess = () => bien(pedido.result?.valor);
      pedido.onerror = () => mal(pedido.error);
    });
  const listo = new Promise((bien, mal) => {
    cajones.oncomplete = bien;
    cajones.onerror = () => mal(cajones.error);
  });

  const ajustes = await leer('ajustes');
  // La primera muestra solo traía Finanzas y no lo dejaba escrito.
  const yaSembrados = (await leer('muestra')) ?? (ajustes ? ['finanzas'] : []);
  const nuevos = Object.keys(EJEMPLOS).filter((modulo) => !yaSembrados.includes(modulo));
  if (nuevos.length) {
    for (const modulo of nuevos) guardados.put({ valor: EJEMPLOS[modulo](), cambio }, modulo);
    guardados.put({ valor: [...yaSembrados, ...nuevos], cambio }, 'muestra');
  }
  const comida = nuevos.includes('alimentacion') ? null : await leer('alimentacion');
  const deHoy = comida && traerAHoy(comida);
  if (deHoy) guardados.put({ valor: deHoy, cambio }, 'alimentacion');
  // El nombre también es inventado. Las primeras muestras no lo traían.
  if (nuevos.length || ajustes?.nombre === undefined) {
    const modulos = [...new Set([...(ajustes?.modulos ?? []), ...nuevos])];
    guardados.put({ valor: { version: 1, desde: cambio, nombre: 'Lucía', ...ajustes, modulos, ultimaCopia: cambio }, cambio }, 'ajustes');
  }
  await listo;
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
