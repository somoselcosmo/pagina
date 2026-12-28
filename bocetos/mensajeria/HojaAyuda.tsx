import { useState } from 'react';
import { modulo } from '../../src/modulos/catalogo';
import Hoja from '../../src/piezas/Hoja';
import Icono from '../../src/piezas/Icono';
import Segmento from '../../src/piezas/Segmento';
import { ejemplosDe } from './ejemplos';
import { comoQueda } from './entregar';
import { comoSeEnseno, type Contexto } from './repartir';

interface Props {
  c: Contexto;
  alProbar: (texto: string) => void;
  alOlvidar: (clave: string) => void;
  alCerrar: () => void;
}

/** Qué se puede decir, con ejemplos que se tocan, y lo que la persona ya le enseñó. */
export default function HojaAyuda({ c, alProbar, alOlvidar, alCerrar }: Props) {
  const [cual, setCual] = useState<'ejemplos' | 'mias'>('ejemplos');
  const mias = [...c.aprendido].flatMap(([clave, x]) => {
    const sale = comoSeEnseno(x, x.dicho, c);
    return sale ? [{ clave, dicho: x.dicho, a: sale.a, queda: comoQueda(sale, c) }] : [];
  });
  return (
    <Hoja titulo="Qué le puedo decir" clase="mj-ayuda" alCerrar={alCerrar}>
      <Segmento etiqueta="Qué ver" opciones={[{ valor: 'ejemplos', texto: 'Ejemplos' }, { valor: 'mias', texto: 'Lo que le enseñé' }]} valor={cual} alCambiar={setCual} />
      {cual === 'ejemplos' ? (
        c.modulos.map((a) => (
          <section key={a} className={`mj-ejemplos modulo-${a}`}>
            <h3>{modulo(a).nombre}</h3>
            {ejemplosDe(a, c).map((t) => (
              <button type="button" key={t} onClick={() => alProbar(t)}>
                {t}
              </button>
            ))}
          </section>
        ))
      ) : mias.length ? (
        <>
          <p className="ayuda">Cuando digas esto, ya sabe a dónde va.</p>
          <ul className="mj-mias">
            {mias.toReversed().map((x) => (
              <li key={x.clave} className={`modulo-${x.a}`}>
                <span>
                  <b>«{x.dicho}»</b>
                  <small>
                    <i>{modulo(x.a).nombre}</i>
                    {` · ${x.queda.titulo}`}
                  </small>
                </span>
                <button type="button" className="mj-quitar" onClick={() => alOlvidar(x.clave)} aria-label={`Olvidar: ${x.dicho}`}>
                  <Icono nombre="cerrar" tamano={18} grosor={2.4} />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="ayuda">Todavía nada. Si no entiende algo, escoge su celda: la próxima vez ya sabe a dónde va.</p>
      )}
    </Hoja>
  );
}
