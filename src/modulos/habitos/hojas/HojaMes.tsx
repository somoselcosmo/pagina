import { nombreMes } from '../../../base/fechas';
import { cuantos, porciento } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Flor from '../../dibujos/Flor';
import Matera from '../../dibujos/Matera';
import { useHabitos } from '../contexto';
import { delMes, materaDelMes } from '../cuentas';
import { materaPasada, pinturaDe } from '../flores';
import { Aro } from '../Huecos';
import { enMes, grietasDelMes } from '../losHuecos';
import { caraDe } from '../Jardin';

/** Una matera de la repisa, de cerca: qué se sembró ese mes y cuánto se cumplió. */
export default function HojaMes({ mes, alCerrar }: { mes: string; alCerrar: () => void }) {
  const { datos, hoy } = useHabitos();
  const m = materaDelMes(datos, mes, hoy);
  const filas = m.habitos.map((h) => ({ h, ...delMes(h, mes, hoy) })).toSorted((a, b) => b.hechos / b.tocaban - a.hechos / a.tocaban);
  const dejando = datos.huecos.flatMap((h) => {
    const suyo = enMes(h, mes, hoy);
    return suyo ? [{ h, ...suyo }] : [];
  });
  return (
    <Hoja titulo={nombreMes(mes)} subtitulo={`Cumpliste ${porciento(m.parte)}`} clase="modulo-habitos h-hoja-mes" alCerrar={alCerrar}>
      <Matera flores={materaPasada(m, hoy)} grietas={grietasDelMes(datos.huecos, mes, hoy)} parte={m.parte} cara={caraDe(m.parte)} {...pinturaDe(mes)} />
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
      {dejando.length > 0 && (
        <div>
          <h3>Lo que estaba dejando</h3>
          <ul className="h-lista h-lista-mes">
            {dejando.map(({ h, cayo, dias }) => (
              <li key={h.id}>
                <Aro nombre={h.nombre} sello={1 - cayo / dias} />
                <span className="fila-texto">
                  <span className="fila-titulo">{h.nombre}</span>
                  <span className="fila-nota">
                    {cayo ? `Caí ${cayo} de ` : 'Sin caer, '}
                    {cuantos(dias, 'día', 'días')}
                  </span>
                </span>
                <strong>{porciento(1 - cayo / dias)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Hoja>
  );
}
