import { ajustes, leerNombre } from '../../base/ajustes';
import { abrirCapa as abrirCapaDeLaApp } from '../../base/atras';
import { borrarDatos, tomarFoto } from '../../base/copia';
import { hoyISO } from '../../base/fechas';
import { cambiarTema, temaElegido, type Tema } from '../../base/tema';
import { perfilDe } from './cuentas';
import type { DatosCocina } from './cocina/tipos';
import { alimentacion } from './datos';
import { leerAlimentacion, leerAvocado, sinDiario } from './leer';
import { alContestar, enPantalla } from './plan';
import type { DatosAlimentacion } from './tipos';

/*
 * Lo único que une a Avocado con la app. Avocado está copiado tal cual en la carpeta avocado/ y no sabe que
 * vive aquí adentro: cree que guarda en `localStorage` y que maneja solo el botón «atrás». Eso es lo que recibe
 * de este archivo, para que sus datos queden con los demás de la app y en la misma copia de seguridad.
 */

const PERFIL = 'avocado.perfil';
const TEMA = 'avocado.tema';
/** Lo demás que Avocado guarda, y dónde va en el cajón. */
const PARTES = {
  'avocado.registros': 'registros',
  'avocado.alimentosPropios': 'propios',
  'avocado.agua': 'agua',
  'avocado.pesos': 'pesos',
  'avocado.suplementos': 'suplementos',
  'avocado.tomas': 'tomas',
} as const satisfies Record<string, keyof DatosAlimentacion>;
const TODO = 1 + Object.keys(PARTES).length;

const parteDe = (clave: string) => (Object.hasOwn(PARTES, clave) ? PARTES[clave as keyof typeof PARTES] : null);
/** Lo que es solo de este celular, como la fecha de su última copia. Con otro nombre: Avocado, en esta misma dirección, tiene la suya. */
const claveDeAqui = (clave: string) => clave.replace('avocado.', 'alimentacion.');

/** Lo que Avocado ya guardó y todavía va en camino al celular. */
const enCamino = new Map<string, string | null>();
/** Lo que guardó en este mismo instante: queda todo junto, o nada. */
let lote = new Map<string, string | null>();
let cola: Promise<unknown> = Promise.resolve();
/** Los datos como los dejó Avocado: si son otros, los cambió otra pestaña. Con null, el próximo cambio también es suyo. */
let suyos: DatosAlimentacion | null = null;

interface Pantalla {
  /** Hace el cambio. Si no quedó guardado, lo avisa y responde false */
  guardar: (cambio: () => Promise<unknown>) => Promise<boolean>;
  /** Un cambio no quedó guardado: lo que muestra Avocado ya no es lo que hay */
  alFallar: () => void;
  /** Los datos cambiaron por fuera de Avocado */
  alCambiar: () => void;
}
let pantalla: Pantalla;

/** Mientras Avocado está abierto. Devuelve la función para soltarlo. */
export function conectar(p: Pantalla) {
  pantalla = p;
  suyos = alimentacion.valor();
  enPantalla.noEsDeAvocado = () => (suyos = null);
  const soltar = alimentacion.suscribir(() => {
    const esSuyo = suyos === null || suyos === alimentacion.valor();
    suyos = alimentacion.valor();
    if (!esSuyo) p.alCambiar();
  });
  return () => {
    soltar();
    delete enPantalla.noEsDeAvocado;
    // Lo último que se tocó puede ir todavía en camino: se termina de guardar, y si falla se avisa.
    pantalla = { ...p, alFallar: () => {}, alCambiar: () => {} };
  };
}

function leer(clave: string): string | null {
  if (enCamino.has(clave)) return enCamino.get(clave)!;
  if (clave === TEMA) return temaElegido();
  if (clave === PERFIL) {
    const { nombre } = ajustes.valor();
    return nombre ? JSON.stringify(perfilDe(alimentacion.valor(), nombre)) : null;
  }
  const parte = parteDe(clave);
  return parte ? JSON.stringify(alimentacion.valor()[parte]) : window.localStorage.getItem(claveDeAqui(clave));
}

function escribir(clave: string, texto: string | null) {
  if (clave === TEMA) {
    if (texto !== temaElegido()) cambiarTema(texto as Tema);
  } else if (clave === PERFIL || parteDe(clave)) {
    if (!lote.size) queueMicrotask(mandar);
    lote.set(clave, texto);
    enCamino.set(clave, texto);
  } else if (texto === null) window.localStorage.removeItem(claveDeAqui(clave));
  else window.localStorage.setItem(claveDeAqui(clave), texto);
}

function mandar() {
  const de = lote;
  lote = new Map();
  cola = cola.then(async () => {
    const quedo = await pantalla.guardar(() => guardar(de));
    for (const [clave, texto] of de) if (!quedo || enCamino.get(clave) === texto) enCamino.delete(clave);
    if (!quedo) pantalla.alFallar();
  });
}

async function guardar(de: Map<string, string | null>) {
  const cambios: Partial<DatosAlimentacion> = {};
  let nombre: string | null = null;
  for (const [clave, texto] of de) {
    const crudo = texto === null ? undefined : JSON.parse(texto);
    const parte = parteDe(clave);
    if (parte) Object.assign(cambios, { [parte]: leerAlimentacion({ [parte]: crudo }).datos[parte] });
    else {
      const { cuerpo, metaKcal, metaAguaMl } = leerAvocado({ perfil: crudo }).datos;
      Object.assign(cambios, { cuerpo, metaKcal, metaAguaMl });
      nombre = leerNombre(crudo?.nombre);
    }
  }
  // Solo reemplaza todo de una vez al borrar los datos o al restaurar una copia. Al borrar se va también Cocina, que Avocado no conoce.
  if (de.size === TODO) {
    if (sinDiario({ ...alimentacion.valor(), ...cambios })) {
      suyos = null;
      return borrarDatos('alimentacion');
    }
    await tomarFoto('alimentacion');
  }
  if (nombre !== null && nombre !== ajustes.valor().nombre) await ajustes.cambiar((a) => ({ ...a, nombre: nombre! }));
  const ahora = new Date().toISOString();
  // Al restaurar una copia no contestó nada nuevo: no se le siembra ni se le pregunta.
  const contesto = de.size !== TODO && !!cambios.cuerpo && cambios.cuerpo.actividad !== alimentacion.valor().cuerpo?.actividad;
  await alimentacion.cambiar(
    (d) =>
      (suyos = {
        ...d,
        ...cambios,
        permiso: d.permiso || ahora,
        permisoPeso: d.permisoPeso || (cambios.cuerpo ? ahora : ''),
        ...(contesto && alContestar(d, cambios.cuerpo, hoyISO())),
      }),
  );
  if (contesto) enPantalla.alCambiar?.();
}

/** Cambia lo de Cocina. Como Avocado no lo usa, no hay que abrirlo otra vez: se queda donde estaba. */
export const cambiarCocina = (hacer: (c: DatosCocina) => DatosCocina) => alimentacion.cambiar((d) => (suyos = { ...d, cocina: hacer(d.cocina) }));

/** El lugar donde Avocado cree que guarda. */
export const localStorage = {
  getItem: leer,
  setItem: escribir,
  removeItem: (clave: string) => escribir(clave, null),
};

/** Lo que Avocado abre va encima de las pantallas de la app: «atrás» lo cierra primero. */
export const abrirCapa = (alAtras: () => boolean | void) => abrirCapaDeLaApp('hoja', alAtras);
