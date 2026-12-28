/* El renglón de algo que se está dejando: su aro tiene un hueco, que se va cerrando con los días sin caer. */
import { IconoHabito } from '../../src/modulos/habitos/iconos';
import { cayoEl, notaDelHueco, sellado, type Hueco } from './huecos';

/** El aro con su hueco abajo: por ahí se riega. */
function Aro({ h, hoy, abierto }: { h: Hueco; hoy: string; abierto: boolean }) {
  const p = sellado(h, hoy) * 100;
  return (
    <svg className="hu-aro" viewBox="-42 -42 84 84" aria-hidden="true" focusable="false" data-abierto={abierto || undefined}>
      <circle className="hu-aro-fondo" r="34" />
      {p > 0 && <circle className="hu-aro-va" r="34" pathLength="100" strokeDasharray={`${p} 100`} transform={`rotate(${90 + (100 - p) * 1.8})`} />}
      <g className="hu-aro-icono" transform="translate(-21.6 -21.6) scale(1.8)">
        <IconoHabito nombre={h.nombre} />
      </g>
      {abierto && <path className="hu-gota" d="M0 27C6 35 9 39 9 44a9 9 0 0 1-18 0C-9 39-6 35 0 27Z" />}
    </svg>
  );
}

export default function RenglonHueco({ h, fecha, hoy, alCaer, alVer }: { h: Hueco; fecha: string; hoy: string; alCaer: () => void; alVer: () => void }) {
  const si = cayoEl(h, fecha);
  return (
    <li className="h-renglon hu-renglon">
      <button type="button" className="h-marca" onClick={alVer} aria-label={`Ver ${h.nombre}`}>
        <Aro h={h} hoy={hoy} abierto={si} />
        <span className="fila-texto">
          <span className="fila-titulo">{h.nombre}</span>
          <span className="fila-nota">{notaDelHueco(h, fecha, hoy)}</span>
        </span>
      </button>
      <button type="button" className="hu-cai" aria-pressed={si} onClick={alCaer} aria-label={`${fecha === hoy ? 'Hoy caí' : 'Ese día caí'}: ${h.nombre}`}>
        Caí
      </button>
    </li>
  );
}
