/* La noche que falta, para el hábito de dormir: con las dos horas queda en Salud, y el hábito se marca si alcanzó. */
import { useId, useState } from 'react';
import { hoyISO, nombreDe, sumarDias } from '../../../base/fechas';
import { hm } from '../../../base/formato';
import { useAhora } from '../../../base/useHoy';
import { useGuardar, vibrar } from '../../../piezas/avisos';
import { Debajo } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { useCartelera } from '../../cartelera';
import { deDosHoras, deReloj } from '../../dormir';
import { anotarNoche } from '../enLosDos';

const aMinutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

function LaHora({ titulo, valor, alCambiar }: { titulo: string; valor: string; alCambiar: (v: string) => void }) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{titulo}</label>
      <input id={id} type="time" value={valor} onChange={(e) => e.target.value && alCambiar(e.target.value)} />
    </div>
  );
}

export default function HojaNoche({ fecha, alAnotar, alCerrar }: { fecha: string; alAnotar?: (n: { min: number; dormi: number }) => void; alCerrar: () => void }) {
  const guardar = useGuardar();
  const ahora = useAhora();
  const meta = useCartelera('metaDeSueno')?.[0] ?? { min: 420, antes: -60 };
  const ultima = useCartelera('noches')?.at(-1);
  const esHoy = fecha === hoyISO();
  /** Como la última que anotó, y a la hora en que se levanta siempre, si ya es esa hora. */
  const [{ dormi, desperto }, setN] = useState(() => {
    const levanta = meta.antes + meta.min;
    return { dormi: deReloj(ultima?.dormi ?? meta.antes), desperto: deReloj(esHoy ? Math.min(levanta, Math.floor(aMinutos(ahora) / 5) * 5) : levanta) };
  });
  const noche = deDosHoras(aMinutos(dormi), aMinutos(desperto));
  const anotar = async () => {
    if (!noche) return;
    let alReves: () => Promise<void>;
    if (!(await guardar(async () => void (alReves = await anotarNoche(fecha, noche)), { texto: `Quedó en Salud: ${hm(noche.desperto - noche.dormi)}`, deshacer: () => alReves() }))) return;
    vibrar();
    alCerrar();
    alAnotar?.({ min: noche.desperto - noche.dormi, dormi: noche.dormi });
  };
  return (
    <Hoja
      titulo={esHoy ? '¿Cómo fue la noche?' : `¿Cómo fue la noche del ${nombreDe(sumarDias(fecha, -1))}?`}
      subtitulo="Queda en Salud. Si alcanza, tu hábito se marca solo."
      clase="modulo-habitos"
      alCerrar={alCerrar}
      pie={<Pie texto={noche ? `Anotar ${hm(noche.desperto - noche.dormi)}` : 'Anotar'} alGuardar={anotar} />}
    >
      <div>
        <div className="h-dos h-la-noche">
          <LaHora titulo="Me dormí a las" valor={dormi} alCambiar={(v) => setN((n) => ({ ...n, dormi: v }))} />
          <LaHora titulo="Me desperté a las" valor={desperto} alCambiar={(v) => setN((n) => ({ ...n, desperto: v }))} />
        </div>
        <Debajo error={noche ? undefined : 'Revisa las horas: entre una y otra tiene que haber de 1 a 16 horas.'} />
      </div>
    </Hoja>
  );
}
