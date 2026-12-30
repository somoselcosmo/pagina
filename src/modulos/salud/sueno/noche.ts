/* La noche, dibujada: el cuerpo acostado, la cobija de líneas que llega hasta donde se despertó, y el cuerpo que se levanta. Todo en estaturas, con la cama en y = 0. */
import { apoya, arma, corre, entre, type Angulos, type Cuerpo, type Punto } from '../cuerpo';
import { curva, figura } from '../figura';
import type { Amanecio } from '../tipos';

const ACOSTADO: Angulos = { inclina: -90, cabeza: -74, cerca: { muslo: 93, rodilla: 8, tobillo: -24, brazo: 84, codo: 34 }, lejos: { muslo: 91, rodilla: 4, tobillo: -20, brazo: 82, codo: 46 } };
/** Cómo se para al levantarse: descansado se estira, y cansado va encorvado. */
const DE_PIE: Record<Amanecio, Angulos> = {
  descansado: { inclina: -7, cabeza: -17, cerca: { muslo: -4, rodilla: 1, tobillo: 4, brazo: 152, codo: 9 }, lejos: { muslo: 5, rodilla: 3, tobillo: -2, brazo: 197, codo: 9 } },
  normal: { inclina: 0, cerca: { muslo: 1, rodilla: 2, tobillo: 1, brazo: 3, codo: 9 }, lejos: { muslo: 1, rodilla: 2, tobillo: 1, brazo: -4, codo: 9 } },
  cansado: { inclina: 15, cabeza: 48, cerca: { muslo: 9, rodilla: 16, tobillo: 7, brazo: 5, codo: 12 }, lejos: { muslo: 4, rodilla: 12, tobillo: 8, brazo: 0, codo: 12 } },
};

/** De 0 a 1, despacio al empezar y al terminar. */
export const suave = (u: number) => {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
};

/** Acostado, con la coronilla en x = 0 y la espalda en la cama. `aire` es la respiración, de 0 a 1. */
export function acostado(aire = 0): Cuerpo {
  const c = arma({ ...ACOSTADO, cerca: { ...ACOSTADO.cerca, codo: ACOSTADO.cerca.codo + aire * 4 } });
  const xs = figura(c, 2)
    .cuerpo.lineas.flat()
    .map((p) => p.x);
  return corre(c, -Math.min(...xs), -0.073);
}
export const largoAcostado = (() => {
  const f = figura(acostado(), 2);
  return Math.max(...f.cuerpo.pie!.map((p) => p.x));
})();

/** Levantándose: 0 es acostado y 1, de pie, con los pies en x = 0. */
export function levanta(u: number, como: Amanecio): Cuerpo {
  const t = suave(u);
  const c = apoya(arma(entre(ACOSTADO, DE_PIE[como], t)));
  // Mientras está acostado lo que toca la cama es la espalda.
  const hunde =
    t < 0.5
      ? Math.max(
          0,
          ...figura(c, 2)
            .cuerpo.lineas.flat()
            .map((p) => p.y),
        )
      : 0;
  return corre(c, -c.cerca.talon.x - 0.05, -hunde);
}

/** Lo alto que va el cuerpo acostado, de la coronilla a los pies: por ahí pasa la cobija. */
const encima = (() => {
  const f = figura(acostado(), 6);
  const puntos = [f.cuerpo, ...f.lejos].flatMap((p) => [...p.lineas.flat(), ...(p.pie ?? [])]).filter((p) => p.x > 0.2);
  const N = 60;
  const crudo = Array.from({ length: N + 1 }, (_, i) => {
    const x = (i / N) * largoAcostado;
    return Math.max(0.03, ...puntos.filter((p) => Math.abs(p.x - x) < 0.02).map((p) => -p.y));
  });
  return (x: number) => {
    const k = Math.min(N, Math.max(0, (x / largoAcostado) * N));
    const cerca = crudo.slice(Math.max(0, Math.round(k) - 2), Math.round(k) + 3);
    return cerca.reduce((a, b) => a + b, 0) / cerca.length;
  };
})();

export interface Cobija {
  /** De abajo hacia arriba */
  lineas: Punto[][];
  doblez: Punto[];
  /** Lo que tapa */
  borde: Punto[];
}
interface ComoVa {
  /** Desde dónde tapa, contando desde la coronilla */
  desde?: number;
  /** Hasta dónde llega: lo que duró la noche */
  hasta: number;
  cuantas?: number;
  /** Se levanta en la punta, donde salió el cuerpo */
  abierta?: boolean;
  /** Tendida: todavía no hay nadie */
  tendida?: boolean;
}
/** La cobija: sigue el cuerpo, baja después de los pies y sigue tranquila hasta donde terminó la noche. */
export function cobija({ desde = 0.31, hasta, cuantas = 6, abierta, tendida }: ComoVa): Cobija {
  const PASO = 0.03;
  const pies = largoAcostado;
  const alto = (x: number) => {
    if (tendida) return 0.062;
    const cuerpo = x < pies ? encima(x) + 0.014 : 0;
    const despues = 0.062 + (encima(pies - 0.02) + 0.014 - 0.062) * Math.exp(-Math.max(0, x - pies + 0.02) / 0.1);
    const punta = abierta ? 0.09 * suave((x - hasta + 0.3) / 0.3) : 0;
    return Math.max(cuerpo, x > pies - 0.02 ? despues : 0) + punta;
  };
  const lineas = Array.from({ length: cuantas }, (_, j): Punto[] => {
    const q = j / (cuantas - 1);
    const salen: Punto[] = [];
    for (let x = desde; ; x += PASO) {
      const y = Math.min(x, hasta);
      const lejos = suave((y - pies + 0.1) / 0.5);
      const ola = lejos * 0.011 * Math.sin(y * 6.2 + j * 0.75) * (0.35 + 0.65 * q);
      salen.push({ x: y, y: -(alto(y) * (0.06 + 0.94 * q)) - ola });
      if (x >= hasta) break;
    }
    return salen;
  });
  const h = alto(desde);
  // El doblez de arriba: baja redondo hasta la cama.
  const doblez: Punto[] = [0, 0.25, 0.5, 0.75, 1].map((q) => ({ x: desde - 0.034 * Math.sin(Math.PI * Math.min(1, q * 1.05)) ** 0.7, y: -h * (1 - q) }));
  return { lineas, doblez, borde: [...lineas.at(-1)!, ...lineas[0].toReversed(), ...doblez.toReversed()] };
}
/** El camino del corazón: tranquilo por la noche, y sube con el cuerpo que se levanta en `hasta`. */
export function delCorazon(hasta: number, como: Amanecio): Punto[] {
  const de = figura(acostado(), 2).corazon;
  const sube = Array.from({ length: 13 }, (_, k): Punto => {
    const u = 0.3 + (0.7 * k) / 12;
    const { x, y } = figura(levanta(u, como), 2).corazon;
    const s = suave((u - 0.3) / 0.42);
    return { x: Math.max(de.x + 0.02 * k, hasta + x - 0.2 * (1 - s)), y: de.y + (y - de.y) * s };
  });
  const salen: Punto[] = [];
  for (let x = de.x; x < sube[0].x - 0.05; x += 0.07) salen.push({ x, y: de.y });
  return [...salen, ...sube];
}
/** La almohada: levanta un poco la cabeza. */
export const ALMOHADA: Punto[] = [
  { x: 0.2, y: -0.002 },
  { x: 0.185, y: -0.03 },
  { x: 0.1, y: -0.05 },
  { x: 0, y: -0.052 },
  { x: -0.055, y: -0.03 },
  { x: -0.05, y: -0.002 },
];
export const linea = (ps: Punto[], alto: number, x: number, y: number) => curva(ps, alto, x, y);
