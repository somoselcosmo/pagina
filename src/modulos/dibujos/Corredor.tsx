import { useEffect, useRef, type CSSProperties } from 'react';
import { sinMovimiento } from '../../base/movimiento';

/*
 * El corredor de Salud: un cuerpo hecho de líneas, con la estela de por dónde pasó. Es el mismo de la carrera
 * (salud/figura.ts), pero ya dibujado: así su presentación no tiene que bajar cómo se mueve.
 */

/** El brazo y la pierna de allá, el cuerpo con la pierna de acá, y el brazo de acá. */
const PARTES: { tapa: string; pie?: string; lineas: string }[] = [
  { tapa: 'M426 121c-3 7-13 29-22 40s-28 20-31 28s6 8 11 16s15 21 21 27s9 6 13 10s6 10 7 13s0 4-3 4s-9-4-13-7s-6-7-12-12s-19-13-26-24s-17-25-15-37s18-26 29-36s32-21 38-25s6-5 3 3z', lineas: 'M423 118c-6 4-27 15-38 25s-27 24-29 36s9 27 15 37s19 18 26 24s8 9 12 12s11 5 13 7M425 119c-5 6-20 22-30 33s-28 22-30 32s7 18 13 27s17 19 23 25s8 8 12 11s9 8 11 10M426 121c-4 6-13 29-22 40s-28 20-31 28s6 8 11 16s15 21 21 27s9 6 13 10s6 11 7 13' },
  { tapa: 'M412 242c12-1 22 20 32 32s18 23 26 36s17 30 23 44s10 28 16 42s16 34 17 42s-8 11-14 6s-17-25-24-38s-13-29-20-41s-11-23-21-33s-25-17-37-26s-38-15-37-26s28-37 39-38z', pie: 'M512 444c-3 3-5 9-5 12s2 6 4 7s5-2 10-5s16-10 24-14s17-8 21-11s4-5 3-6s-6-1-11-1s-11 3-16 5s-11 3-16 6s-10 4-14 7z', lineas: 'M373 280c6 5 25 18 37 26s28 16 37 26s15 21 21 33s12 27 20 41s20 31 24 38M386 267c6 5 24 19 35 28s25 19 34 30s15 23 22 36s11 28 18 41s18 33 21 40M399 255c6 5 23 19 34 30s21 20 30 33s15 26 22 40s11 28 17 41s16 34 19 41M412 242c6 5 22 20 32 32s18 23 26 36s17 30 23 44s10 28 16 42s14 35 17 42' },
  { tapa: 'M439 40c3 2 7 6 9 8s1 4 1 7s2 4 2 6s0 4-1 6s-3 4-2 6s5 5 5 7s-4 3-5 5s-2 3-3 5s-1 3-2 5s-5 0-7 3s-4 10-5 14s0 6 1 14s9 19 8 33s-10 34-13 50s-6 35-8 51s-4 31-7 45s-7 29-13 44s-15 31-23 44s-18 24-27 36s-20 32-27 36s-12-4-12-8s7-9 12-19s9-30 17-43s22-20 27-32s1-27 0-42s-3-30-2-46s6-31 9-48s9-35 12-51s4-34 7-44s7-14 10-19s5-7 6-12s-2-12-3-19s-5-16-1-24s18-17 24-20s8 1 11 2z', pie: 'M312 456c-4-3-10-4-13-4s-6 3-6 6s3 4 7 9s13 14 18 20s12 15 15 18s6 3 7 2s0-6-2-10s-4-10-7-15s-6-10-9-14s-7-10-10-12z', lineas: 'M428 38c-4 4-20 13-24 20s1 17 1 24s4 14 3 19s-4 7-6 12s-8 8-10 19s-4 28-7 44s-8 35-12 51s-8 33-9 48s2 31 2 46s4 30 0 42s-20 20-27 32s-12 33-17 43s-10 16-12 19M432 39c-2 4-10 15-13 22s0 17-1 24s-1 13-2 18s-3 7-4 12s-4 8-5 19s-3 29-5 45s-9 34-12 51s-7 32-8 48s-1 30-2 45s0 30-6 43s-20 22-28 34s-14 31-20 41s-10 16-12 19M435 40c0 4 1 16 0 24s-2 17-3 23s-6 12-7 17s-3 7-3 13s0 9 0 20s-2 28-4 44s-8 35-11 52s-5 32-8 48s-3 29-6 44s-4 31-11 44s-19 24-28 37s-17 28-23 38s-11 15-13 19M439 40c1 2 7 6 9 8s1 4 1 7s2 4 2 6s0 4-1 6s-3 4-2 6s5 5 5 7s-4 3-5 5s-2 3-3 5s-1 3-2 5s-5 0-7 3s-4 10-5 14s0 6 1 14s9 19 8 33s-10 34-13 50s-6 35-8 51s-4 31-7 45s-7 29-13 44s-15 31-23 44s-18 24-27 36s-22 30-27 36' },
  { tapa: 'M413 116c6 6 23 23 30 35s10 35 14 40s6-6 13-11s22-13 29-18s7-9 11-12s11-6 14-6s4 0 3 3s-4 8-8 12s-7 6-13 12s-15 18-25 23s-29 14-39 9s-18-26-23-40s-8-37-9-45s-2-7 3-2z', lineas: 'M410 118c1 8 4 31 9 45s13 34 23 40s28-4 39-9s19-17 25-23s10-8 13-12s7-10 8-12M411 117c4 7 14 27 20 40s11 35 19 40s17-5 25-10s21-15 27-21s9-8 13-11s9-8 11-10M413 116c5 6 23 23 30 35s10 35 14 40s6-6 13-11s22-13 29-18s7-9 11-12s12-5 14-6' },
];
/** Los pasos de antes, del último al primero. */
const ESTELA = [
  'M360 96c-1 6-5 25-8 39s-3 16-7 40s-12 70-15 103s4 63-2 93s-29 58-31 84s17 57 20 69M349 155c0 14-12 74 4 85s76-16 92-19',
  'M292 110c-1 6-5 25-8 38s-3 17-7 41s-14 70-13 102s23 60 23 89s-20 62-18 85s25 47 30 57M281 169c-7 12-47 56-39 75s70 34 84 41',
  'M224 109c-1 6-5 26-8 39s-3 16-7 40s-16 71-11 102s30 53 41 80s12 65 26 87s50 35 59 42M213 168c-11 10-61 38-61 59s51 59 62 71',
  'M156 67c-1 6-5 25-8 38s-4 17-7 41s-18 72-10 100s39 45 55 69s23 61 41 80s55 33 66 39M145 126c-10 10-58 42-56 64s57 53 68 64',
];
const PISO = 'M16 524H584';

interface Props {
  /** Qué parte del piso va recorrida, de 0 a 1 */
  parte?: number;
  /** Cuántas veces se ha pintado aquí mismo: cada una, llega corriendo */
  veces?: number;
}

export default function Corredor({ parte = 1, veces = 0 }: Props) {
  const todo = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!veces || sinMovimiento()) return;
    todo.current!.animate([{ transform: 'translateX(-190px)' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(0.15, 0.6, 0.3, 1)' });
  }, [veces]);
  return (
    <svg className="corredor" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      <path className="r-piso" d={PISO} />
      {parte > 0 && <path className="r-avance" d={PISO} pathLength="100" strokeDasharray={`${parte * 100} 100`} />}
      <g ref={todo}>
        {ESTELA.map((d, i) => (
          <path key={d} className="r-estela" d={d} style={{ '--o': 0.5 - i * 0.11 } as CSSProperties} />
        ))}
        {PARTES.map(({ tapa, pie, lineas }, i) => (
          <g key={tapa} className={i < 2 ? 'r-lejos' : undefined}>
            <path className="r-tapa" d={tapa} />
            {pie && <path className="r-pie" d={pie} />}
            <path className="r-linea" d={lineas} />
          </g>
        ))}
        <circle className="r-corazon" cx="421" cy="163" r="13" />
      </g>
    </svg>
  );
}
