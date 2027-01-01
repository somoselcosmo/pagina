/* Hace un mes y ahora, en la misma escala. */
import { hm } from '../../src/modulos/salud/sueno/cuentas';

export default function DosBarras({ antes, ahora, dice }: { antes: number; ahora: number; dice: [string, string] }) {
  const cabe = Math.max(antes, ahora);
  return (
    <>
      <span className="so-dos no-dos" aria-hidden="true">
        <i style={{ width: `${(100 * antes) / cabe}%` }} />
        <i className="yo" style={{ width: `${(100 * ahora) / cabe}%` }} />
      </span>
      <span className="sa-cifras so-cifras">
        <span className="oculto">{dice[0]} </span><span>{hm(antes)}</span>
        <span className="oculto">. {dice[1]} </span><b>{hm(ahora)}</b>
      </span>
    </>
  );
}
