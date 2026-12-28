/* Copia de src/modulos/habitos/hojas/HojaMes.tsx con las grietas: solo para el boceto. */
import { nombreMes } from '../../src/base/fechas';
import { porciento } from '../../src/base/formato';
import Hoja from '../../src/piezas/Hoja';
import Flor from '../../src/modulos/dibujos/Flor';
import Matera from '../../src/modulos/dibujos/Matera';
import { useHabitos } from '../../src/modulos/habitos/contexto';
import { delMes, materaDelMes } from '../../src/modulos/habitos/cuentas';
import { materaPasada, pinturaDe } from '../../src/modulos/habitos/flores';
import ConGrietas, { lasDelMes } from './Grietas';
import { Aro } from './Hueco';
import { enMes, type Hueco } from './huecos';
import { caraDe } from './Jardin';

/** Una matera de la repisa, de cerca: qué se sembró ese mes y cuánto se cumplió. */
export default function HojaMes({ mes, huecos, alCerrar }: { mes: string; huecos: readonly Hueco[]; alCerrar: () => void }) {
  const { datos, hoy } = useHabitos();
  const m = materaDelMes(datos, mes, hoy);
  const filas = m.habitos.map((h) => ({ h, ...delMes(h, mes, hoy) })).toSorted((a, b) => b.hechos / b.tocaban - a.hechos / a.tocaban);
  const suyos = huecos.flatMap((h) => {
    const x = enMes(h, mes, hoy);
    return x ? [{ h, ...x }] : [];
  });
  return (
    <Hoja titulo={nombreMes(mes)} subtitulo={`Cumpliste ${porciento(m.parte)}`} clase="modulo-habitos h-hoja-mes" alCerrar={alCerrar}>
      <ConGrietas de={lasDelMes(huecos, mes, hoy)}>
        <Matera flores={materaPasada(m, hoy)} parte={m.parte} cara={caraDe(m.parte)} {...pinturaDe(mes)} />
      </ConGrietas>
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
      {suyos.length > 0 && (
        <div>
          <h3>Lo que estaba dejando</h3>
          <ul className="h-lista h-lista-mes">
            {suyos.map(({ h, cayo, dias }) => (
              <li key={h.id}>
                <Aro nombre={h.nombre} va={1 - cayo / dias} />
                <span className="fila-texto">
                  <span className="fila-titulo">{h.nombre}</span>
                  <span className="fila-nota">{cayo ? `Caí ${cayo} de ${dias} días` : `${dias} días sin caer`}</span>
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
