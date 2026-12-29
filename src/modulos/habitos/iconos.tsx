import type { ReactNode } from 'react';
import { sinTildes } from '../../base/formato';
import Icono, { type NombreIcono } from '../../piezas/Icono';

/** El dibujito de cada hábito sale de su nombre, o es el que se escoja. Van sobre un cuadro de 24, como los de la app. */
const PROPIOS = {
  libro: <path d="M12 6.8C10 5.2 7 4.7 3.8 5v13.2c3.2-.3 6.2.2 8.2 1.8 2-1.6 5-2.1 8.2-1.8V5C17 4.7 14 5.2 12 6.8zM12 6.8V20" />,
  cama: <path d="M3.5 19v-6.2a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V19M3.5 16.2h17M5.5 10.8V7a1.8 1.8 0 0 1 1.8-1.8h9.4A1.8 1.8 0 0 1 18.5 7v3.8M9 10.8V9h6v1.8" />,
  zapato: <path d="M3.5 8.2c1.8 1.3 3.7 1 5-.9l4.3 4.5c1 1 2.3 1.5 3.7 1.7l1.6.2a2.7 2.7 0 0 1 2.4 2.7v1.8H3.5zM3.5 15.3h17M10.3 11.2l1.7-1.3" />,
  pesa: <path d="M6.8 7.2v9.6M3.6 9.4v5.2M17.2 7.2v9.6M20.4 9.4v5.2M6.8 12h10.4" />,
  bici: (
    <>
      <circle cx="5.8" cy="15.8" r="3.6" />
      <circle cx="18.2" cy="15.8" r="3.6" />
      <path d="M5.8 15.8 9.6 8.8h5.6l3 7M9.6 8.8l3 7H5.8M15.2 8.8 14.3 6h2.6M8 6.3h2.9" />
    </>
  ),
  loto: (
    <>
      <circle cx="12" cy="5.6" r="2.2" />
      <path d="M12 10.2v4M12 10.6c-2.6.4-4.1 2.3-5.3 4.8M12 10.6c2.6.4 4.1 2.3 5.3 4.8M4 19.2c3 .4 5.7-.6 8-2.9 2.3 2.3 5 3.3 8 2.9" />
    </>
  ),
  telefono: <path d="M6.6 3.8 9 4.3l1.3 3.9-1.9 1.5a11.5 11.5 0 0 0 5.9 5.9l1.5-1.9 3.9 1.3.5 2.4a2 2 0 0 1-2 2.4C10.9 19.8 4.2 13.1 4.2 5.8a2 2 0 0 1 2.4-2z" />,
  diente: <path d="M8 4.2c1.6 0 2.6.9 4 .9s2.4-.9 4-.9c2.4 0 4 2 4 4.6 0 2.2-.9 3.4-1.3 5.2-.5 2.4-.7 5.9-2.3 5.9-1.7 0-1.5-5.3-4.4-5.3s-2.7 5.3-4.4 5.3c-1.6 0-1.8-3.5-2.3-5.9C4.9 12.2 4 11 4 8.8c0-2.6 1.6-4.6 4-4.6z" />,
  musica: (
    <>
      <path d="M9.2 17.4V5.9l10-2.1v11.6" />
      <circle cx="6.8" cy="17.4" r="2.4" />
      <circle cx="16.8" cy="15.4" r="2.4" />
    </>
  ),
  globo: <path d="M5.5 4.8h13A1.7 1.7 0 0 1 20.2 6.5v8a1.7 1.7 0 0 1-1.7 1.7h-6.8L7.4 20v-3.8H5.5a1.7 1.7 0 0 1-1.7-1.7v-8a1.7 1.7 0 0 1 1.7-1.7zM8 8.9h8M8 12.3h5" />,
  hoja: <path d="M12 20.3v-8M12 14.8C7.5 15.3 5 12.8 4.5 7.8 9 7.3 11.7 9.8 12 14.8zM12 12.3c.2-4 2.5-6.6 7.5-7 .3 4.8-2.7 7.3-7.5 7" />,
  huella: (
    <>
      <circle cx="6.6" cy="10.4" r="1.7" />
      <circle cx="10" cy="6.5" r="1.7" />
      <circle cx="14" cy="6.5" r="1.7" />
      <circle cx="17.4" cy="10.4" r="1.7" />
      <path d="M12 11.8c-2.6 0-4.9 2.7-4.9 5 0 1.7 1.2 2.5 2.5 2.5 1 0 1.5-.5 2.4-.5s1.4.5 2.4.5c1.3 0 2.5-.8 2.5-2.5 0-2.3-2.3-5-4.9-5z" />
    </>
  ),
  brillo: <path d="M10.5 4.2l1.7 4.6 4.6 1.7-4.6 1.7-1.7 4.6-1.7-4.6-4.6-1.7 4.6-1.7zM18 14.8l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" />,
  sin: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M6.1 6.1l11.8 11.8" />
    </>
  ),
  frasco: <path d="M10.3 6V4.2a1.7 1.7 0 0 1 3.4 0V6M8.8 6h6.4v2.8H8.8zM9.8 8.8v1.3c-2 .6-3.3 1.9-3.3 3.9v4.8a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V14c0-2-1.3-3.3-3.3-3.9V8.8M6.5 15.2h11" />,
  tarro: <path d="M6 5.2h12a1 1 0 0 1 1 1V9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6.2a1 1 0 0 1 1-1zM6.2 10v7.4a2.4 2.4 0 0 0 2.4 2.4h6.8a2.4 2.4 0 0 0 2.4-2.4V10M9.6 14.9h4.8" />,
  peinilla: <path d="M4.6 6.8h14.8a1.4 1.4 0 0 1 1.4 1.4V11H3.2V8.2a1.4 1.4 0 0 1 1.4-1.4zM3.9 11v6.4M7.1 11v5M10.4 11v5M13.6 11v5M16.9 11v5M20.1 11v6.4" />,
  afeitar: <path d="M5.5 4h13a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 6.5h8M12 9v3.2M10.3 12.2h3.4l-.5 7.3a1.2 1.2 0 0 1-2.4 0z" />,
  estrella: <path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />,
  ducha: <path d="M4.5 20V7.2a3 3 0 0 1 6-.3M7.3 9.8a3.3 3.3 0 0 1 6.5-1.7zM11.5 13v1.5M15 11.5V13M14 16.5V18M18 14.5V16M17.5 19v1.2" />,
} satisfies Record<string, ReactNode>;

/** Los que se pueden escoger, en el orden en que salen, y cómo los dice el lector de pantalla. */
const NOMBRES = {
  flor: 'Flor',
  frasco: 'Frasco',
  tarro: 'Tarro de crema',
  pastilla: 'Pastilla',
  ducha: 'Ducha',
  diente: 'Diente',
  peinilla: 'Peinilla',
  afeitar: 'Máquina de afeitar',
  brillo: 'Brillo',
  gota: 'Gota de agua',
  taza: 'Taza',
  alimentos: 'Manzana',
  restaurantes: 'Cubiertos',
  peso: 'Báscula',
  pesa: 'Pesa',
  zapato: 'Zapato',
  bici: 'Bicicleta',
  loto: 'Persona meditando',
  cama: 'Cama',
  luna: 'Luna',
  amanecer: 'Amanecer',
  sol: 'Sol',
  reloj: 'Reloj',
  calendario: 'Calendario',
  libro: 'Libro',
  lapiz: 'Lápiz',
  globo: 'Globo de hablar',
  telefono: 'Teléfono',
  celular: 'Celular',
  musica: 'Música',
  salud: 'Corazón',
  estrella: 'Estrella',
  metas: 'Bandera',
  billete: 'Billete',
  hoja: 'Mata',
  huella: 'Huella',
  sin: 'Prohibido',
} satisfies Partial<Record<keyof typeof PROPIOS | NombreIcono, string>>;

export type Cual = keyof typeof NOMBRES;
export const DIBUJOS = Object.entries(NOMBRES) as [Cual, string][];
export const esDibujo = (x: unknown): x is Cual => typeof x === 'string' && Object.hasOwn(NOMBRES, x);

/** Se mira de arriba abajo: lo que se deja de hacer va primero, para que «no ver el celular» no sea un celular. */
const POR_PALABRA: readonly (readonly [Cual, RegExp])[] = [
  ['sin', /^(?:no|dejar|evitar|cero|nada)\b|\bsin (?:azucar|dulces?|gaseosas?|fumar|alcohol|trago)|menos (?:azucar|dulces?)/],
  ['celular', /celular|pantallas?|redes|instagram|tiktok|telefono lejos/],
  ['pastilla', /pastillas?|vitaminas?|medicina|medicamentos?|remedios?|droga|suplementos?|creatina|colageno/],
  ['frasco', /minoxidil|\bserums?\b|\btonicos?\b|\bgotas\b|gotero|\blocion|perfume|jarabe|\bampollas?\b/],
  ['gota', /\bagua\b|hidrat(?!ante)/],
  ['hoja', /regar|matas?\b|plantas?|jardin|huerta/],
  ['huella', /perr|gat[oa]|mascota/],
  ['telefono', /llamar|telefono|hablar con|escribirle/],
  ['billete', /gastos?|plata|cuentas|ahorr|finanzas|presupuesto/],
  ['cama', /tender|\bcama\b/],
  ['luna', /dormir|acostar|sueno|siesta/],
  ['amanecer', /madrugar|levantar|despertar/],
  ['peinilla', /pein|cepill\w* (?:el |mi )?(?:pelo|cabello)/],
  ['afeitar', /afeit|rasur|\bbarba\b/],
  ['diente', /dientes?|dental|cepill|enjuague/],
  ['ducha', /duchar|banar|bano|ducha/],
  ['zapato', /camin|trotar|correr|pasos|andar|pasear/],
  ['bici', /bici|ciclo|spinning/],
  ['loto', /medita|yoga|respir|estir|pilates|relaj|silencio|postura/],
  ['pesa', /ejercicio|gimnasio|gym|pesas|entren|flexiones|sentadillas|abdominales|deporte|nadar|natacion|futbol|bailar|plancha/],
  ['globo', /ingles|frances|portugues|aleman|italiano|idioma|palabras|vocabulario/],
  ['musica', /guitarra|piano|cant|musica|instrumento|violin|bateria|ensay/],
  ['lapiz', /escrib|diario|dibuj|pint|gratitud|agradec|anotar|carta/],
  ['libro', /leer|libro|lectura|paginas?|estudi|biblia|repasar|tarea|curso/],
  ['taza', /\bte\b|cafe|aromatica/],
  ['alimentos', /frutas?|verduras?|ensalada|desayun|almorz|almuerzo|cenar|cena|comer|comida|saludable/],
  ['restaurantes', /cocinar|preparar/],
  ['sol', /\bsol\b|protector|bloqueador/],
  ['tarro', /\bcremas?\b|hidratante|humectante|pomada|mascarilla/],
  ['brillo', /orden|limpi|lavar|barrer|trapear|aseo|recoger|loza|platos|organizar|piel|cara|skincare/],
  ['salud', /orar|rezar|misa|familia|mama|papa|hij[oa]s?|abrazar|amor/],
  ['peso', /\bpeso\b|pesarme/],
  ['calendario', /plane|agenda|semana/],
  ['reloj', /puntual|a tiempo/],
  ['metas', /trabaj|proyecto|program|meta/],
];

export function cualIcono(nombre: string): Cual {
  const n = sinTildes(nombre);
  return POR_PALABRA.find(([, palabras]) => palabras.test(n))?.[0] ?? 'flor';
}

/** Lo que se suele dejar y no es algo que se quiera hacer. Lo demás lleva el de siempre. */
const DE_DEJAR: readonly (readonly [RegExp, ReactNode])[] = [
  [/fum|cigarr|vape/, <path d="M3 15.5h12.5v3.4H3zM15.5 15.5H21v3.4h-5.5M18.5 12.5c0-2-2.5-2-2.5-4.2 0-1.8 1.6-2.2 1.6-4M21 12.5c0-1.6-.8-2.3-1.6-3" />],
  [/gaseosa|cerveza|trago|alcohol|licor|guaro|energizante|\bron\b|vino/, <path d="M6 8h12l-1.3 12.5H7.3zM6.6 13h10.8M11.5 8l1.6-5H16" />],
  [
    /alarma|despertador|llegar tarde/,
    <>
      <circle cx="12" cy="13.2" r="7.2" />
      <path d="M12 9.2v4.3l2.7 1.7M4 6.6 7 4M20 6.6 17 4" />
    </>,
  ],
];

/** El de algo que se está dejando. */
export function IconoDeHueco({ nombre }: { nombre: string }) {
  const n = sinTildes(nombre);
  const suyo = DE_DEJAR.find(([palabras]) => palabras.test(n))?.[1];
  if (suyo) return <Icono>{suyo}</Icono>;
  if (/trasnoch|desvel/.test(n)) return <Icono nombre="luna" />;
  if (/compra|antojo|apostar|apuesta/.test(n)) return <Icono nombre="billete" />;
  const cual = cualIcono(nombre);
  // Una flor es de lo que se siembra. Y «uñas», sin tildes, no es comida.
  return cual === 'flor' || /uñas/i.test(nombre) ? <Icono>{PROPIOS.sin}</Icono> : <IconoHabito nombre={nombre} />;
}

/** El que se escogió o, si no, el que sale del nombre. */
export function IconoHabito({ nombre, icono }: { nombre: string; icono?: Cual }) {
  const cual = icono ?? cualIcono(nombre);
  return Object.hasOwn(PROPIOS, cual) ? <Icono>{PROPIOS[cual as keyof typeof PROPIOS]}</Icono> : <Icono nombre={cual as NombreIcono} />;
}
