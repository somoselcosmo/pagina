/* El renglón de algo que se está dejando: su aro tiene un hueco, que se va cerrando con los días sin caer. */
import { cualIcono, IconoHabito } from '../../src/modulos/habitos/iconos';
import { sinTildes } from '../../src/base/formato';
import Icono from '../../src/piezas/Icono';
import { cayoEl, notaDelHueco, sellado, type Hueco } from './huecos';

/** Los de siempre, y los de lo que se suele dejar. */
export function IconoDe({ nombre }: { nombre: string }) {
  const n = sinTildes(nombre);
  if (/fum|cigarr|vape/.test(n)) return <Icono><path d="M3 15.5h12.5v3.4H3zM15.5 15.500H21v3.400h-5.500M18.5 12.500c0-2-2.5-2-2.5-4.2 0-1.8 1.6-2.2 1.6-4M21 12.500c0-1.6-.8-2.3-1.6-3" /></Icono>;
  if (/gaseosa|cerveza|trago|alcohol|licor|guaro|energizante/.test(n)) return <Icono><path d="M6 8h12l-1.3 12.500H7.300zM6.6 13h10.800M11.5 8l1.6-5H16" /></Icono>;
  if (/trasnoch|desvel/.test(n)) return <IconoHabito nombre="dormir" />;
  if (/alarma|despertador|tarde/.test(n)) return <Icono><circle cx="12" cy="13.2" r="7.2" /><path d="M12 9.200v4.300l2.7 1.700M4 6.6 7 4M20 6.6 17 4" /></Icono>;
  if (/compr|antojo/.test(n)) return <Icono nombre="billete" />;
  return cualIcono(nombre) === 'flor' || /uñas/i.test(nombre) ? <IconoHabito nombre="dejar algo" /> : <IconoHabito nombre={nombre} />;
}

/** El aro con su hueco abajo: por ahí se riega. */
export function Aro({ nombre, va, abierto }: { nombre: string; va: number; abierto?: boolean }) {
  const p = va * 100;
  return (
    <svg className="hu-aro" viewBox="-42 -42 84 84" aria-hidden="true" focusable="false">
      <circle className="hu-aro-fondo" r="34" />
      {p > 0 && <circle className="hu-aro-va" r="34" pathLength="100" strokeDasharray={`${p} 100`} transform={`rotate(${90 + (100 - p) * 1.8})`} />}
      <g className="hu-aro-icono" transform="translate(-21.6 -21.6) scale(1.8)">
        <IconoDe nombre={nombre} />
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
        <Aro nombre={h.nombre} va={sellado(h, hoy)} abierto={si} />
        <span className="fila-texto">
          <span className="fila-titulo">{h.nombre}</span>
          <span className="fila-nota">{fecha < h.desde ? 'Todavía no lo estabas dejando' : notaDelHueco(h, fecha, hoy)}</span>
        </span>
      </button>
      <button type="button" className="hu-cai" aria-pressed={si} disabled={fecha < h.desde} onClick={alCaer} aria-label={`${fecha === hoy ? 'Hoy caí' : 'Ese día caí'}: ${h.nombre}`}>
        Caí
      </button>
    </li>
  );
}

/** El dibujo del hueco, para los títulos. */
export const IconoHueco = ({ tamano = 22 }: { tamano?: number }) => (
  <Icono tamano={tamano}>
    <path d="M8.2 19.3a8.2 8.2 0 1 1 7.6 0" />
  </Icono>
);

/** La primera vez: por qué están aquí. */
export function PrimerHueco({ alDejar, alCerrar }: { alDejar: () => void; alCerrar: () => void }) {
  return (
    <section className="tarjeta hu-primero">
      <IconoHueco tamano={30} />
      <div>
        <h2>¿Hay algo que quieras dejar?</h2>
        <p className="suave">Tu matera es como una cubeta. Lo bueno la llena, y los malos hábitos son los huecos por donde se riega.</p>
        <div className="hu-primero-botones">
          <button type="button" className="boton boton-corto" onClick={alDejar}>
            Tapar un hueco
          </button>
          <button type="button" className="boton boton-suave boton-corto" onClick={alCerrar}>
            Ahora no
          </button>
        </div>
      </div>
    </section>
  );
}
