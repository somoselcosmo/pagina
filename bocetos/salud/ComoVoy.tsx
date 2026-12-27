import { mayuscula } from '../../src/base/fechas';
import { enLista } from '../../src/base/formato';
import { CLIMAS } from '../../src/modulos/animo/climas';
import Icono from '../../src/piezas/Icono';
import type { Cara } from './Corazon';
import { conFecha, delAl, HOY, horas, minutosDe, movidos, trasMoverse, type Dia, type Mov, type Que } from './datos';
import { Luna } from './dibujos';
import Tira from './Tira';

const HICISTE: Record<Que, string> = {
  caminar: 'caminaste', futbol: 'jugaste fútbol', gimnasio: 'fuiste al gimnasio', bailar: 'bailaste', trotar: 'trotaste',
  bici: 'montaste en bici', nadar: 'nadaste', yoga: 'hiciste yoga', otra: 'te moviste',
};

/** Un día en una frase. Lo que no se anotó, no se inventa. */
function contar(d: Dia, movs: readonly Mov[], conAnimo: boolean): string {
  const hizo = movs.length ? movs.map((m) => `${HICISTE[m.que]} ${m.min} minutos`) : [d.min === 0 ? 'descansaste' : 'no anotaste si te moviste'];
  if (d.dormi) hizo.push(`dormiste ${horas(d.dormi)}`);
  if (d.come) hizo.push(d.come > 1.03 ? 'comiste más que tu meta' : 'comiste dentro de tu meta');
  return `${mayuscula(enLista(hizo))}.${conAnimo && d.clima ? ` Tu clima: ${CLIMAS[d.clima].nombre.toLowerCase()}.` : ''}`;
}

interface Props {
  semanas: readonly (readonly Dia[])[];
  movs: readonly Mov[];
  meta: number;
  cual: number;
  alCambiar: (n: number) => void;
  dia: string;
  alEscoger: (f: string) => void;
  conAnimo: boolean;
  alAnimo: (si: boolean) => void;
  cara: Cara;
  camina: boolean;
  alDormir: () => void;
  alAnotar: (fecha: string) => void;
}

export default function ComoVoy({ semanas, movs, meta, cual, alCambiar, dia, alEscoger, conAnimo, alAnimo, cara, camina, alDormir, alAnotar }: Props) {
  const semana = semanas[cual];
  const esta = cual === semanas.length - 1;
  const llevo = minutosDe(semana);
  const elegido = semana.find((d) => d.fecha === dia && dia !== HOY);
  const nota = trasMoverse(semanas.flat());
  // La diferencia de lo que se ve escrito, para que la resta dé.
  const mas = (Math.round(nota.con * 12) - Math.round(nota.sin * 12)) * 5;
  const sinDormir = !semanas.at(-1)!.find((d) => d.fecha === HOY)?.dormi;
  return (
    <>
      <div className="s-dice" aria-live="polite" key={elegido ? dia : cual}>
        {elegido ? (
          <>
            <h2>{mayuscula(conFecha(dia))}</h2>
            <p>{contar(elegido, movs.filter((m) => m.fecha === dia), conAnimo)}</p>
            {elegido.min === null && <button type="button" className="enlace" onClick={() => alAnotar(dia)}>Anotar ese día</button>}
          </>
        ) : esta ? (
          <>
            <h2>{llevo ? `Te has movido ${llevo} minutos` : 'Tu semana empieza aquí'}</h2>
            <p>{llevo >= meta ? `¡Cumpliste tu meta de ${meta}!` : `Te faltan ${meta - llevo} para tu meta de la semana.`} Toca un día para verlo.</p>
          </>
        ) : (
          <>
            <h2>{mayuscula(delAl(semana[0].fecha, semana[6].fecha))}</h2>
            <p>Te moviste {llevo} minutos, en {movidos(semana) === 1 ? 'un día' : `${movidos(semana)} días`}. Toca un día para verlo.</p>
          </>
        )}
      </div>
      <Tira {...{ semanas, cual, alCambiar, dia, alEscoger, alDormir, conAnimo, cara, camina }} />

      {sinDormir && esta && (
        <button type="button" className="s-anoche" onClick={alDormir}>
          <Luna horas={3} />
          <span><b>¿Cuánto dormiste anoche?</b>Falta anotarlo.</span>
          <Icono nombre="adelante" tamano={18} grosor={2.6} />
        </button>
      )}

      <section className="seccion">
        <div className="seccion-cabeza"><h2>Lo que se nota</h2></div>
        <div className="tarjeta s-nota">
          <p>Las noches después de moverte dormiste <b>{mas} minutos más</b> que las otras.</p>
          <div>
            <figure><Luna horas={nota.con} cara /><figcaption><b>{horas(nota.con)}</b>después de moverte</figcaption></figure>
            <figure><Luna horas={nota.sin} cara /><figcaption><b>{horas(nota.sin)}</b>las otras noches</figcaption></figure>
          </div>
          <p className="ayuda">Sale de {nota.noches} noches. Pasaron juntas: no quiere decir que una cause la otra.</p>
        </div>
      </section>

      <label className="interruptor s-con-animo">
        <span>Mostrar cómo me sentí<small>Sale de Ánimo, y solo se ve aquí si tú quieres.</small></span>
        <input type="checkbox" checked={conAnimo} onChange={(e) => alAnimo(e.target.checked)} />
      </label>
    </>
  );
}
