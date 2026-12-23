import { useEffect, useId, useState } from 'react';
import { redondo } from './porciones';

/** La silueta, sobre un cuadro de 264 por 364 con el centro en 0. */
const SILUETA =
  'M0 -178 C46 -178 72 -140 80 -96 C88 -56 120 -26 120 32 C120 108 66 162 0 162 C-66 162 -120 108 -120 32 C-120 -26 -88 -56 -80 -96 C-72 -140 -46 -178 0 -178 Z';

/** Hasta dónde se había visto lleno: al volver de anotar, solo se llena lo nuevo. */
let visto = { fecha: '', lleno: 0 };

/** Lo que falta para la meta: el número de la semilla y lo que va debajo. */
function loQueDice(kcal: number, meta: number | null) {
  if (meta === null) return { numero: kcal, pie: 'kcal comidas', leido: `${redondo(kcal)} kilocalorías comidas` };
  const faltan = meta - kcal;
  if (faltan < 0) return { numero: -faltan, pie: 'kcal de más', leido: `${redondo(-faltan)} kilocalorías por encima de tu meta de ${redondo(meta)}` };
  return { numero: faltan, pie: faltan ? 'kcal restantes' : 'justo en la meta', leido: `Quedan ${redondo(faltan)} de ${redondo(meta)} kilocalorías` };
}

/**
 * El aguacate del día: la cáscara se va llenando con lo que se come, y la semilla dice cuántas
 * calorías quedan. Sin meta no hay qué llenar: la semilla dice cuántas van.
 */
export default function Aguacate({ fecha, kcal, meta }: { fecha: string; kcal: number; meta: number | null }) {
  // El nombre que inventa React puede traer signos que no sirven en una dirección.
  const pulpa = `pulpa-${useId().replace(/\W/g, '')}`;
  const van = meta === null ? 0 : Math.min(100, (kcal / meta) * 100);
  const [lleno, setLleno] = useState(visto.fecha === fecha ? visto.lleno : van);
  useEffect(() => {
    visto = { fecha, lleno: van };
    // Un momento después, para que se alcance a ver cómo se llena.
    const t = window.setTimeout(() => setLleno(van), 150);
    return () => window.clearTimeout(t);
  }, [fecha, van]);
  const { numero, pie, leido } = loQueDice(kcal, meta);
  const texto = redondo(numero);
  return (
    <figure className={`aguacate${meta !== null && kcal > meta ? ' aguacate-de-mas' : ''}`}>
      <svg viewBox="-132 -190 264 364" role="img" aria-label={leido}>
        <radialGradient id={pulpa} cx="50%" cy="62%" r="62%">
          <stop offset="0" className="pulpa-centro" />
          <stop offset="1" className="pulpa-borde" />
        </radialGradient>
        <path d={SILUETA} fill={`url(#${pulpa})`} />
        <path d={SILUETA} className="cascara" />
        {/* Con la punta redonda, hasta un avance de 0 dibuja un punto: por eso se esconde. */}
        <path d={SILUETA} className="cascara cascara-llena" pathLength={100} strokeDasharray={`${lleno} 100`} opacity={lleno > 0 ? 1 : 0} />
        <circle cy="52" r="76" className="semilla" />
        <text y="54" className="semilla-numero" textAnchor="middle" dominantBaseline="central" fontSize={texto.length > 5 ? 40 : 50}>
          {texto}
        </text>
      </svg>
      <figcaption aria-hidden="true">{pie}</figcaption>
    </figure>
  );
}
