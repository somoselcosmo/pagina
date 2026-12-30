/* Anotar una noche, o corregirla. */
import { useState, type ReactNode } from 'react';
import { mayuscula, sumarDias } from '../../src/base/fechas';
import { Quieto } from '../../src/modulos/salud/Dibujo';
import { useSalud } from '../../src/modulos/salud/contexto';
import { Chips } from '../../src/modulos/salud/piezas';
import Hoja from '../../src/piezas/Hoja';
import Pie from '../../src/piezas/Pie';
import { cualNoche, dura, entreDias, hm, type Noche } from './cuentas';
import { useSueno } from './contexto';
import LaHora from './LaHora';
import { levanta as seLevanta, type Amanecio } from './noche';
import UnaNoche, { escribir } from './UnaNoche';

const COMO: [Amanecio, string][] = [['descansado', 'Descansado'], ['normal', 'Normal'], ['cansado', 'Cansado']];
const POSE = Object.fromEntries(COMO.map(([como]) => [como, seLevanta(1, como)])) as Record<Amanecio, ReturnType<typeof seLevanta>>;
const CUADRO: [number, number] = [0.62, 1.26];

/** `arriba` es lo que va antes, si se llegó por la moneda. */
export default function HojaNoche({ de, arriba, alCerrar }: { de?: Noche; arriba?: ReactNode; alCerrar: () => void }) {
  const { hoy } = useSalud();
  const { noches, levanta, momento, estaNoche, ponerNoche, quitarNoche } = useSueno();
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(hoy, -i));
  const laDe = (fecha: string) => noches.find((n) => n.fecha === fecha);
  // La última que falta. Si están todas, la de anoche, para corregirla.
  const [cual] = useState(() => dias.find((f) => !laDe(f)) ?? hoy);
  /** Lo que ya estaba anotado de esa noche. */
  const [era, setEra] = useState(() => de ?? (momento === 'dormido' ? undefined : laDe(cual)));
  /** Una que no está anotada empieza como la última. */
  const nueva = (fecha: string): Noche => ({ fecha, dormi: noches.at(-1)?.dormi ?? -60, desperto: levanta });
  const [n, setN] = useState<Noche>(() => era ?? (momento === 'dormido' ? { fecha: estaNoche.fecha, dormi: estaNoche.desde, desperto: levanta + 5 } : nueva(cual)));
  const guardar = () => {
    ponerNoche(n, era);
    alCerrar();
  };
  return (
    <Hoja
      titulo={era ? 'Corregir la noche' : '¿Cómo fue la noche?'}
      subtitulo={entreDias(sumarDias(n.fecha, -1), n.fecha)}
      clase="modulo-salud sa-letra"
      alCerrar={alCerrar}
      pie={<Pie texto={`${era ? 'Guardar' : 'Anotar'} ${hm(dura(n))}`} alGuardar={guardar} eliminar={era && { etiqueta: 'Borrar', accion: () => { quitarNoche(era); alCerrar(); } }} />}
    >
      {arriba}
      <div className="so-horas">
        <LaHora titulo="Me dormí" min={n.dormi} alCambiar={(m) => setN(escribir(n, 'dormi', m))} />
        <LaHora titulo="Me desperté" min={n.desperto} alCambiar={(m) => setN(escribir(n, 'desperto', m))} />
      </div>
      <UnaNoche n={n} alCambiar={setN} />
      <h3>¿Cómo amaneciste?</h3>
      <div className="so-como" role="group" aria-label="Cómo amaneciste">
        {COMO.map(([como, dice]) => (
          <button type="button" key={como} aria-pressed={n.amanecio === como} onClick={() => setN({ ...n, amanecio: n.amanecio === como ? undefined : como })}>
            <Quieto c={POSE[como]} cuadro={CUADRO} lineas={5} />
            <span>{dice}</span>
          </button>
        ))}
      </div>
      {!de && momento !== 'dormido' && (
        <>
          <h3>¿Cuál noche?</h3>
          <Chips
            titulo="Cuál noche"
            valor={n.fecha}
            alCambiar={(f) => { setEra(laDe(f)); setN(laDe(f) ?? nueva(f)); }}
            opciones={dias.map((f) => [f, mayuscula(cualNoche(f, hoy))] as const)}
          />
        </>
      )}
      <p className="sa-bajo so-pie">Es aproximado, y así sirve. Toca una hora para escribirla.</p>
    </Hoja>
  );
}
