import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { ANCHO_CAJA, cajasDe, CON_VINILO, lomoDe, sitioEnLomo, TAPAS } from './medidas';
import { useAcomodado, type Acomodado, type Sitio } from './medirLetra';
import { MOTIVOS } from './motivos';
import type { Cosa } from './tipos';

/** Lo que hace falta para dibujarla. */
type Dibujable = Pick<Cosa, 'clase' | 'titulo' | 'largo' | 'temporadas' | 'tapa'>;

const Titulo = ({ de: { renglones, letra }, unidad }: { de: Acomodado; unidad: 'px' | 'cqw' }) => (
  <b className="e-titulo" style={{ '--letra': `${letra}${unidad}` } as CSSProperties}>
    {renglones.map((r, i) => (
      <Fragment key={i}>
        {i > 0 && <br />}
        {r}
      </Fragment>
    ))}
  </b>
);

/** De lomo: como se ve en la repisa. Una serie son varias cajas, una por temporada. */
export function Lomo({ x }: { x: Dibujable }) {
  const { ancho, alto } = lomoDe(x);
  const sitio = sitioEnLomo(x);
  const titulo = useAcomodado(x.titulo, x.tapa.letra, { largo: sitio.largo, alto: sitio.ancho, max: Math.min(24, Math.max(15, sitio.ancho * 0.5)), min: 11 });
  const cajas = x.clase === 'serie' ? cajasDe(x) : 0;
  return (
    <span className="e-lomo" data-clase={x.clase} data-tela={x.tapa.tela} data-letra={x.tapa.letra} style={{ '--ancho': `${ancho}px`, '--alto': `${alto}px`, '--cajas': `${cajas * ANCHO_CAJA}px` } as CSSProperties}>
      <Titulo de={titulo} unidad="px" />
      {cajas > 0 && (
        <span className="e-cajas">
          {Array.from({ length: cajas }, (_, i) => (
            <i key={i}>{i === cajas - 1 && x.temporadas!.length > cajas ? '+' : i + 1}</i>
          ))}
        </span>
      )}
    </span>
  );
}

/** Lo que el título deja libre a los lados, y al lado de la cinta, en partes de cien. */
const [LADOS, CINTA] = [16, 29];
/** Hasta dónde baja el título: después sigue el dibujo. */
const sitioEnTapa = (clase: Cosa['clase'], conCinta: boolean): Sitio => {
  const { forma } = TAPAS[clase];
  return { largo: 100 - LADOS - (conCinta ? CINTA : 0), alto: forma * (forma > 1.2 ? 36 : 40), max: 17, min: 8 };
};

/** De frente. Sin `ancho`, llena lo que haya. `children` es la cinta. */
export function Tapa({ x, ancho, conCinta = false, children }: { x: Dibujable; ancho?: number; conCinta?: boolean; children?: ReactNode }) {
  const titulo = useAcomodado(x.titulo, x.tapa.letra, sitioEnTapa(x.clase, conCinta));
  const medida = ancho === undefined ? undefined : ({ '--ancho': `${ancho}px` } as CSSProperties);
  const tapa = (
    <span className="e-tapa" data-clase={x.clase} data-tela={x.tapa.tela} data-letra={x.tapa.letra} style={medida}>
      <svg viewBox="0 0 120 172" preserveAspectRatio={`xMidYMax ${TAPAS[x.clase].forma > 1.2 ? 'meet' : 'slice'}`} aria-hidden="true" focusable="false">
        {MOTIVOS[x.tapa.motivo]}
      </svg>
      <Titulo de={titulo} unidad="cqw" />
    </span>
  );
  if (x.clase !== 'disco') return children ? <span className="e-con-cinta">{tapa}{children}</span> : tapa;
  return (
    <span className="e-disco" data-tela={x.tapa.tela} style={{ ...medida, '--asoma': CON_VINILO - 1 } as CSSProperties}>
      {children ? <span className="e-con-cinta">{tapa}{children}</span> : tapa}
    </span>
  );
}

/** Baja hasta donde se va. */
export const Cinta = ({ parte }: { parte: number }) => <i className="e-cinta" style={{ '--va': parte } as CSSProperties} />;
