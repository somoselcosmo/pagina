/* Las zonas del cuerpo que se miden con el metro, y qué quieren decir según lo que la persona quiere con su peso. */
import { diasEntre } from '../../base/fechas';
import { enLista } from '../../base/formato';
import { cifra } from './cuentas';
import { apoya, arma, type Punto } from './cuerpo';
import { figura } from './figura';
import { ZONAS, type Medido, type Quiere, type Zona } from './tipos';

interface Sabe {
  titulo: string;
  el: string;
  donde: string;
  /** De dos lados: se mide siempre el mismo */
  deUnLado?: true;
  /** Donde empieza el número cuando nunca se ha medido */
  empieza: number;
}
export const ZONA: Record<Zona, Sabe> = {
  cuello: { titulo: 'Cuello', el: 'el cuello', donde: 'En la mitad del cuello, mirando al frente y con los hombros sueltos.', empieza: 36 },
  pecho: { titulo: 'Pecho', el: 'el pecho', donde: 'A la altura de las tetillas, con los brazos abajo y después de botar el aire.', empieza: 94 },
  brazo: { titulo: 'Brazo', el: 'el brazo', donde: 'En la mitad entre el hombro y el codo, con el brazo suelto, sin apretar.', deUnLado: true, empieza: 30 },
  antebrazo: { titulo: 'Antebrazo', el: 'el antebrazo', donde: 'En lo más grueso, un poco abajo del codo, con la mano suelta.', deUnLado: true, empieza: 26 },
  cintura: { titulo: 'Cintura', el: 'la cintura', donde: 'Justo encima del hueso de la cadera, después de botar el aire.', empieza: 85 },
  cadera: { titulo: 'Cadera', el: 'la cadera', donde: 'En lo más ancho de la cola, con los pies juntos.', empieza: 98 },
  muslo: { titulo: 'Muslo', el: 'el muslo', donde: 'En la mitad entre la cadera y la rodilla, de pie y con el peso en las dos piernas.', deUnLado: true, empieza: 54 },
  pantorrilla: { titulo: 'Pantorrilla', el: 'la pantorrilla', donde: 'En lo más grueso, de pie y con el peso en las dos piernas.', deUnLado: true, empieza: 36 },
};
/** Las que se siguen mientras la persona no escoja otras. */
export const EMPIEZA: Record<Quiere, readonly Zona[]> = {
  subir: ['cuello', 'brazo', 'antebrazo', 'cintura', 'muslo'],
  mantener: ['brazo', 'cintura', 'muslo'],
  bajar: ['pecho', 'brazo', 'cintura', 'cadera', 'muslo'],
};
/** Las que escogió o, si no, las de su meta. Una que ya se midió no se esconde. */
export function lasZonas(zonas: readonly Zona[], quiere: Quiere | '', cuerpo: readonly Medido[]): Zona[] {
  if (zonas.length) return [...zonas];
  const suyas = EMPIEZA[quiere || 'mantener'];
  return ZONAS.filter((z) => suyas.includes(z) || cuerpo.some((m) => m[z]));
}

// ---------- Cuánto cambió ----------

export interface UnaVez {
  fecha: string;
  cm: number;
}
/** Hasta cuántos días atrás se compara, y desde cuántos ya dice algo: unos tres meses, y tres semanas. */
const [ATRAS, MINIMO] = [100, 20];
export interface Va {
  /** Todas, de la más vieja a la más nueva */
  l: UnaVez[];
  ahora: UnaVez;
  /** Contra cuál se compara. No hay si la otra es de hace muy poco */
  antes?: UnaVez;
  cambio: number;
  /** Cambió más de lo que uno se equivoca midiendo */
  seNota: boolean;
}
export type Van = Partial<Record<Zona, Va>>;
/** Con menos centímetros no se dice que cambió: a mano, el metro no da para más. */
const margen = (z: Zona) => (z === 'cintura' || z === 'pecho' || z === 'cadera' ? 2 : 1);
export function comoVan(cuerpo: readonly Medido[]): Van {
  return Object.fromEntries(
    ZONAS.flatMap((z) => {
      const l = cuerpo.flatMap((m): UnaVez[] => (m[z] ? [{ fecha: m.fecha, cm: m[z] }] : []));
      const ahora = l.at(-1);
      if (!ahora) return [];
      const antes = l.find((x) => diasEntre(x.fecha, ahora.fecha) <= ATRAS && diasEntre(x.fecha, ahora.fecha) >= MINIMO);
      const cambio = antes ? ahora.cm - antes.cm : 0;
      return [[z, { l, ahora, antes, cambio, seNota: Math.abs(cambio) >= margen(z) } satisfies Va]];
    }),
  );
}
/** Desde cuándo se compara: la más vieja de las que se siguen. '' si todavía no hay con qué. */
export const desdeCuando = (van: Van, ve: readonly Zona[]): string => ve.flatMap((z) => van[z]?.antes?.fecha ?? []).toSorted()[0] ?? '';

// ---------- Qué se contesta ----------

export interface Cuenta {
  pregunta: string;
  /** En dos renglones */
  dice: [string, string];
  /** Lo mismo, en una frase */
  corto: string;
  /** Qué quiere decir */
  ojo: string;
}
const NOSE: [string, string] = ['Todavía', 'no se nota'];
const enMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Qué se pregunta, qué se contesta y qué quiere decir, según lo que quiere la persona con su peso. Crecer o bajar no es bueno ni malo por sí solo. */
export function cuenta(q: Quiere, van: Van, ve: readonly Zona[]): Cuenta {
  const cm = (z: Zona) => `${cifra(Math.abs(van[z]!.cambio))} cm`;
  const siguen = ve.filter((z) => van[z]?.antes);
  const crecio = (z: Zona) => !!van[z]?.seNota && van[z].cambio > 0;
  const bajo = (z: Zona) => !!van[z]?.seNota && van[z].cambio < 0;
  const quieta = !!van.cintura?.antes && !van.cintura.seNota;
  const [pregunta, ojo] = {
    subir: ['¿Qué ha crecido?', 'Si la cintura crece tanto como lo demás, parte de lo que subes es grasa.'],
    mantener: ['¿Ha cambiado mi cuerpo?', 'Con el mismo peso también se gana músculo: crece el brazo o el muslo y baja la cintura.'],
    bajar: ['¿Cuánto ha bajado la cintura?', 'Lo ideal es que baje la cintura, y que el brazo y el muslo casi no.'],
  }[q];
  // Sin dos medidas separadas todavía no hay nada que contestar.
  if (!siguen.length) {
    const algo = ve.some((z) => van[z]);
    return { pregunta, ojo, dice: algo ? ['En un mes', 'te cuento'] : ['Todavía', 'no sé'], corto: algo ? 'En un mes te cuento' : 'Mide la primera zona' };
  }
  if (q === 'bajar') {
    const c = van.cintura;
    if (!c?.antes) return { pregunta, ojo, dice: c ? ['En un mes', 'te cuento'] : ['Mide', 'la cintura'], corto: c ? 'En un mes te cuento' : 'Falta medir la cintura' };
    const miran = (['brazo', 'muslo'] as const).filter((z) => van[z]?.antes);
    const firme = bajo('cintura') && miran.length > 0 && !miran.some(bajo);
    return {
      pregunta,
      dice: bajo('cintura') ? [cm('cintura'), 'menos'] : crecio('cintura') ? ['Subió', cm('cintura')] : NOSE,
      corto: bajo('cintura') ? `La cintura bajó ${cm('cintura')}` : crecio('cintura') ? `La cintura subió ${cm('cintura')}` : 'La cintura, casi igual',
      ojo: firme ? `Baja la cintura, y ${enLista(miran.map((z) => ZONA[z].el))} ${miran.some((z) => van[z]!.cambio < 0) ? 'casi no' : 'no'}. Buena señal: conservas el músculo.` : ojo,
    };
  }
  if (q === 'mantener') {
    const cambio = siguen.filter((z) => van[z]!.seNota);
    if (!cambio.length) return { pregunta, ojo, dice: ['Sigue', 'casi igual'], corto: 'Sigue casi igual' };
    const una = cambio.length === 1 && ZONA[cambio[0]].el;
    return { pregunta, ojo, dice: ['Cambió', una || `en ${cambio.length} zonas`], corto: `Cambió ${una || `en ${cambio.length} zonas`}` };
  }
  // La que más creció de verdad, sin contar la cintura.
  const mas = siguen.filter((z) => z !== 'cintura' && crecio(z)).toSorted((a, b) => van[b]!.cambio - van[a]!.cambio)[0];
  if (!mas) return { pregunta, ojo, dice: NOSE, corto: 'Todavía no se nota' };
  const el = enMayuscula(ZONA[mas].el);
  return { pregunta, dice: [`${el},`, cm(mas)], corto: `${el} creció ${cm(mas)}`, ojo: quieta ? 'Creces y la cintura casi no cambia. Buena señal: parte de lo que subes es músculo.' : ojo };
}

// ---------- El dibujo ----------

/** De pie, con el brazo un poco adelante para que se vean todas las zonas. */
export const FIGURA = figura(apoya(arma({ inclina: 0, cerca: { muslo: 2, rodilla: 3, tobillo: 1, brazo: 50, codo: 30 }, lejos: { muslo: -7, rodilla: 4, tobillo: 10, brazo: -16, codo: 12 } })), 6);
const EN: Record<Zona, [brazo: boolean, k: number]> = {
  cuello: [false, 14],
  pecho: [false, 23],
  brazo: [true, 4],
  antebrazo: [true, 8],
  cintura: [false, 27],
  cadera: [false, 31],
  muslo: [false, 35],
  pantorrilla: [false, 43],
};
/** De atrás a adelante: por ahí pasa el metro. */
export function banda(z: Zona): [Punto, Punto] {
  const [brazo, k] = EN[z];
  const { lineas } = brazo ? FIGURA.brazo : FIGURA.cuerpo;
  return [lineas[0][k], lineas.at(-1)![k]];
}
