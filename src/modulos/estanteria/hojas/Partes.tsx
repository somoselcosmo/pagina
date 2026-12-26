import type { ReactNode } from 'react';
import { useCajon } from '../../../base/cajon';
import { ajustes } from '../../../base/ajustes';
import Icono from '../../../piezas/Icono';
import { devolver } from '../cambios';
import { useEstanteria } from '../contexto';
import { Tapa } from '../Cosas';
import { Propio } from '../iconos';
import { deQuienEs, lo } from '../textos';
import type { Cosa } from '../tipos';

/** El título, quién la hizo y el lápiz para corregirla. */
export function Cabeza({ x }: { x: Cosa }) {
  const { abrir } = useEstanteria();
  return (
    <div className="e-cabeza-hoja">
      <div>
        <h2>{x.titulo}</h2>
        {x.de && <p className="suave">{x.de}</p>}
      </div>
      <button type="button" className="boton-icono" onClick={() => abrir({ que: 'poner', id: x.id })} aria-label="Corregir">
        <Icono nombre="lapiz" />
      </button>
    </div>
  );
}

/** La cosa afuera de la repisa, de frente. */
export const Sacada = ({ x, children }: { x: Cosa; children?: ReactNode }) => (
  <div className="e-sacada">
    <div className="e-grande">{children ?? <Tapa x={x} />}</div>
  </div>
);

/** Algo que se sabe de ella, con su dibujo. */
export const Dato = ({ icono, ojo, children }: { icono: ReactNode; ojo?: boolean; children: ReactNode }) => (
  <div className="e-dato" data-ojo={ojo || undefined}>
    {icono}
    <div>{children}</div>
  </div>
);

export const Reco = ({ x }: { x: Cosa }) =>
  x.reco && (
    <Dato icono={<Propio cual="persona" />}>
      <p>
        Te {lo(x)} recomendó {x.reco}.
      </p>
    </Dato>
  );

/** De quién es, cuándo se devuelve y si se alcanza a acabar. */
export function Ajena({ x, va }: { x: Cosa; va?: number }) {
  const { hoy, cambiar } = useEstanteria();
  const conAlmanaque = useCajon(ajustes).modulos.includes('almanaque');
  const es = deQuienEs(x, hoy, va);
  if (!es) return null;
  return (
    <Dato icono={es.ojo ? <Icono nombre="alerta" tamano={22} /> : <Propio cual="persona" />} ojo={es.ojo}>
      <p>
        {es.dice}
        {!es.ojo && x.ajeno!.para && conAlmanaque && ' Sale en El almanaque ese día.'}
      </p>
      <button type="button" className="enlace" onClick={() => cambiar((d) => devolver(d, x.id, hoy), `Quedó como devuelt${lo(x) === 'la' ? 'a' : 'o'}`)}>
        Ya {lo(x)} devolví
      </button>
    </Dato>
  );
}
