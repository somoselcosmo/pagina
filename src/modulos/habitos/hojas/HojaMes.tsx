import { nombreMes } from '../../../base/fechas';
import { porciento } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Flor from '../../dibujos/Flor';
import Matera from '../../dibujos/Matera';
import { useHabitos } from '../contexto';
import { delMes, materaDelMes } from '../cuentas';
import { materaPasada, pinturaDe } from '../flores';
import { caraDe } from '../Jardin';

/** Una matera de la repisa, de cerca: qué se sembró ese mes y cuánto se cumplió. */
export default function HojaMes({ mes, alCerrar }: { mes: string; alCerrar: () => void }) {
  const { datos, hoy } = useHabitos();
  const m = materaDelMes(datos, mes, hoy);
  const filas = m.habitos.map((h) => ({ h, ...delMes(h, mes, hoy) })).toSorted((a, b) => b.hechos / b.tocaban - a.hechos / a.tocaban);
  return (
    <Hoja titulo={nombreMes(mes)} subtitulo={`Cumpliste ${porciento(m.parte)}`} clase="modulo-habitos h-hoja-mes" alCerrar={alCerrar}>
      <Matera flores={materaPasada(m, hoy)} parte={m.parte} cara={caraDe(m.parte)} {...pinturaDe(mes)} />
      <ul className="h-lista h-lista-mes">
        {filas.map(({ h, hechos, tocaban, en }) => (
          <li key={h.id}>
            <Flor forma={h.forma} color={h.color} />
            <span className="fila-texto">
              <span className="fila-titulo">{h.nombre}</span>
              <span className="fila-nota">
                {hechos} de {tocaban} {en === 'dias' ? (tocaban === 1 ? 'día' : 'días') : tocaban === 1 ? 'vez' : 'veces'}
              </span>
            </span>
            <strong>{porciento(hechos / tocaban)}</strong>
          </li>
        ))}
      </ul>
    </Hoja>
  );
}
