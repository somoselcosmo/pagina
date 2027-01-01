/* Lo que lleva la hoja de una noche, para anotarla o corregirla. */
import { useState } from 'react';
import { mayuscula, sumarDias } from '../../../base/fechas';
import Pie from '../../../piezas/Pie';
import { useCartelera } from '../../cartelera';
import { alcanza, loQuePide } from '../../dormir';
import { borrarNoche, ponerNoche, type LoDeNoche } from '../cambios';
import { useSalud } from '../contexto';
import type { Cuerpo } from '../cuerpo';
import { Quieto } from '../Dibujo';
import { Chips } from '../piezas';
import { alDespertar, cualNoche, dura, entreDias, hm, lasSiete, limiteDe, propuesta } from '../sueno/cuentas';
import LaHora from '../sueno/LaHora';
import { levanta } from '../sueno/noche';
import UnaNoche, { escribir } from '../sueno/UnaNoche';
import { useSueno } from '../sueno/useSueno';
import { AMANECIO, type Amanecio } from '../tipos';
import type { UnaHoja } from './HojaAnotar';

const POSE = Object.fromEntries(AMANECIO.map((como) => [como, levanta(1, como)])) as Record<Amanecio, Cuerpo>;
const CUADRO: [number, number] = [0.62, 1.26];

/** Con `fecha`, la de ese día. */
export function useLaNoche({ fecha, borrador }: { fecha?: string; borrador?: LoDeNoche }, alCerrar: () => void): UnaHoja {
  const { datos, hoy, cambiar } = useSalud();
  const { ahora } = useSueno();
  const habitos = (useCartelera('habitosDeSueno') ?? []).filter((h) => h.unido);
  const proponer = (f: string): LoDeNoche => propuesta(datos, f, hoy, ahora);
  // Todo sale de cómo estaba al abrir.
  const [{ noches, dias, despierta, primera }] = useState(() => {
    const [suyas, despierta] = [lasSiete(datos, hoy, ahora), !fecha && !!datos.acostado];
    const laDe = (f: string) => datos.noches.find((n) => n.fecha === f);
    // La última que falta. Si están todas, la más cercana, para corregirla.
    const cual = fecha ?? suyas.find((f) => !laDe(f)) ?? suyas[0];
    const primera: LoDeNoche = despierta ? alDespertar(datos, hoy, ahora) : (laDe(cual) ?? proponer(cual));
    return { noches: datos.noches, dias: suyas, despierta, primera };
  });
  const laDe = (f: string) => noches.find((n) => n.fecha === f);
  const [n, setN] = useState<LoDeNoche>(borrador ?? primera);
  const era = laDe(n.fecha);
  const base = despierta || n.fecha === primera.fecha ? primera : (era ?? proponer(n.fecha));

  const guardar = async () => {
    const suya: LoDeNoche = { fecha: n.fecha, dormi: n.dormi, desperto: n.desperto, ...(n.amanecio && { amanecio: n.amanecio }) };
    const conHabito = habitos.some((h) => alcanza({ min: dura(n), dormi: n.dormi }, loQuePide(h.nombre, { min: datos.sueno.meta, antes: limiteDe(datos.sueno) })));
    if (await cambiar((d) => ponerNoche(d, suya, despierta), `Quedó ${era ? 'corregida' : 'anotada'}: ${hm(dura(n))}${conHabito ? ', y tu hábito, cumplido' : ''}`)) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => borrarNoche(d, n.fecha), 'Quedó borrada')) alCerrar();
  };
  return {
    titulo: era ? 'Corregir la noche' : '¿Cómo fue la noche?',
    subtitulo: entreDias(sumarDias(n.fecha, -1), n.fecha),
    aMedias: n.dormi !== base.dormi || n.desperto !== base.desperto || n.amanecio !== base.amanecio,
    borrador: { que: 'noche', fecha, borrador: n },
    pie: <Pie texto={`${era ? 'Guardar' : 'Anotar'} ${hm(dura(n))}`} alGuardar={guardar} eliminar={era && !despierta ? { etiqueta: 'Borrar', accion: quitar } : undefined} />,
    campos: (
      <>
        <div className="so-horas">
          <LaHora titulo="Me dormí" min={n.dormi} alCambiar={(m) => setN(escribir(n, 'dormi', m))} />
          <LaHora titulo="Me desperté" min={n.desperto} alCambiar={(m) => setN(escribir(n, 'desperto', m))} />
        </div>
        <UnaNoche n={n} alCambiar={setN} />
        <h3>¿Cómo amaneciste?</h3>
        <div className="so-como" role="group" aria-label="Cómo amaneciste">
          {AMANECIO.map((como) => (
            <button type="button" key={como} aria-pressed={n.amanecio === como} onClick={() => setN({ ...n, amanecio: n.amanecio === como ? undefined : como })}>
              <Quieto c={POSE[como]} cuadro={CUADRO} lineas={5} />
              <span>{mayuscula(como)}</span>
            </button>
          ))}
        </div>
        {!fecha && !despierta && (
          <>
            <h3>¿Cuál noche?</h3>
            <Chips titulo="Cuál noche" valor={n.fecha} alCambiar={(f) => setN(laDe(f) ?? proponer(f))} opciones={dias.map((f) => [f, mayuscula(cualNoche(f, hoy))] as const)} />
          </>
        )}
        <p className="sa-bajo so-pie">Es aproximado, y así sirve. Toca una hora para escribirla.</p>
      </>
    ),
  };
}
