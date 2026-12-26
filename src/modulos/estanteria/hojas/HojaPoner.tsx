import { useRef, useState } from 'react';
import { limpiar } from '../../../base/formato';
import { CampoFecha, CampoLista, CampoTexto, Debajo } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import Pie from '../../../piezas/Pie';
import Segmento from '../../../piezas/Segmento';
import { ponerCosa, quitarCosa } from '../cambios';
import { CLASES } from '../clases';
import { useEstanteria } from '../contexto';
import { Lomo, Tapa } from '../Cosas';
import { SIN_FILTRO } from '../cuentas';
import { Propio } from '../iconos';
import { cosaDe, enBlanco, escritaDe, largoDe, otraTapa, type Escrita } from '../nueva';
import { lo } from '../textos';
import { CLASE_IDS, TOPE } from '../tipos';
import Parecio from './Parecio';

const DONDE = [
  { valor: 'pila', texto: 'A la pila' },
  { valor: 'voy', texto: 'Ya empecé' },
  { valor: 'repisa', texto: 'Ya acabé' },
] as const;
const QUEDO = { pila: 'Quedó encima de la pila', voy: 'Quedó en la repisa de arriba', repisa: 'Quedó en su repisa' };
/** Hasta cuándo se puede decir que se leyó algo. */
const ANOS = 70;

interface Props {
  /** Sin él, es una nueva */
  id?: string;
  borrador?: Escrita;
  alCerrar: () => void;
}

/** Poner algo en la estantería, o corregirlo. Lo único que hace falta es cómo se llama. */
export default function HojaPoner({ id, borrador, alCerrar }: Props) {
  const { datos, hoy, vista, cambiar, dejar, cerrarTodo, ir, setFiltro } = useEstanteria();
  // Lo que se corrige se queda como estaba al abrir, aunque se quite.
  const [era] = useState(() => datos.cosas.find((x) => x.id === id));
  const [primero] = useState(() => (era ? escritaDe(era) : enBlanco(vista === 'pila' ? 'pila' : 'voy', hoy, otraTapa(null, datos.cosas))));
  const [e, setE] = useState(borrador ?? primero);
  const [reviso, setReviso] = useState(false);
  const campos = { titulo: useRef<HTMLInputElement>(null), deQuien: useRef<HTMLInputElement>(null) };
  const pon = (x: Partial<Escrita>) => setE((antes) => ({ ...antes, ...x }));

  const clase = CLASES[e.clase];
  const faltan = { titulo: !limpiar(e.titulo), deQuien: e.ajena && !limpiar(e.deQuien) };
  const { tapa: _, ...escrito } = e;
  const aMedias = era ? JSON.stringify(e) !== JSON.stringify(primero) : JSON.stringify(escrito) !== JSON.stringify({ ...primero, tapa: undefined, clase: e.clase, en: e.en });
  // Lo que se corrige y todavía no se acabó no tiene cómo le pareció. Y lo que se está leyendo otra vez, no se confunde con la de antes.
  const seAcabo = era ? era.en === 'repisa' : e.en === 'repisa';

  const cerrar = () => {
    if (aMedias) dejar({ que: 'poner', id, borrador: e });
    alCerrar();
  };
  const guardar = async () => {
    setReviso(true);
    if (faltan.titulo) return campos.titulo.current?.focus();
    if (faltan.deQuien) return campos.deQuien.current?.focus();
    const x = cosaDe(e, hoy, era);
    if (era) {
      if (await cambiar((d) => ponerCosa(d, x), 'Quedó corregido')) alCerrar();
      return;
    }
    if (!(await cambiar((d) => ponerCosa(d, x), QUEDO[e.en], x.id))) return;
    setFiltro(SIN_FILTRO);
    cerrarTodo();
    ir(e.en === 'pila' ? 'pila' : 'estante');
  };
  const quitar = async () => {
    if (await cambiar((d) => quitarCosa(d, era!.id), `Quitaste «${era!.titulo}»`)) cerrarTodo();
  };
  return (
    <Hoja
      titulo={era ? 'Corregir' : '¿Qué vas a poner?'}
      subtitulo={era?.titulo}
      clase="modulo-estanteria"
      alCerrar={cerrar}
      aMedias={aMedias}
      pie={<Pie texto={era ? 'Guardar' : `Poner${lo(e)}`} alGuardar={guardar} eliminar={era && { etiqueta: 'Quitar de la estantería', accion: quitar }} />}
    >
      <Muestra e={e} alCambiar={() => pon({ tapa: otraTapa(e.tapa, datos.cosas) })} />
      <div className="opciones" role="group" aria-label="Qué es">
        {CLASE_IDS.map((c) => (
          <button type="button" className="opcion" key={c} aria-pressed={e.clase === c} onClick={() => pon({ clase: c })}>
            <Propio cual={c} tamano={18} />
            {CLASES[c].uno}
          </button>
        ))}
      </div>
      <CampoTexto etiqueta="¿Cómo se llama?" valor={e.titulo} alCambiar={(titulo) => pon({ titulo })} maximo={TOPE.titulo} campo={campos.titulo} error={reviso && faltan.titulo ? 'Escribe cómo se llama.' : ''} />
      <CampoTexto etiqueta={`${clase.de} Si quieres`} valor={e.de} alCambiar={(de) => pon({ de })} maximo={TOPE.de} />
      {e.clase === 'serie' ? (
        <Temporadas valor={e.temporadas} alCambiar={(temporadas) => pon({ temporadas })} />
      ) : (
        <CampoTexto etiqueta={clase.cuanto} valor={e.largo} alCambiar={(largo) => pon({ largo })} maximo={4} ejemplo={`Si no sabes, pongo ${clase.suele}`} esNumero />
      )}
      {!era && <Segmento etiqueta="Dónde va" opciones={DONDE} valor={e.en} alCambiar={(en) => pon({ en })} />}
      {!era && e.en === 'voy' && <CampoTexto etiqueta={clase.vas} valor={e.va} alCambiar={(va) => pon({ va })} maximo={4} ejemplo="Apenas empiezo" esNumero />}
      {seAcabo && <Acabada e={e} pon={pon} hoy={hoy} />}
      <CampoTexto etiqueta={`¿Quién te ${lo(e)} recomendó? Si quieres`} valor={e.reco} alCambiar={(reco) => pon({ reco })} maximo={TOPE.persona} />
      {!era?.prestado && (
        <>
          <label className="interruptor">
            <span>
              Me {lo(e)} prestaron
              <small>Para que no se te olvide devolver{lo(e)}</small>
            </span>
            <input type="checkbox" role="switch" checked={e.ajena} onChange={() => pon({ ajena: !e.ajena })} />
          </label>
          {e.ajena && (
            <>
              <CampoTexto etiqueta="¿De quién es?" valor={e.deQuien} alCambiar={(deQuien) => pon({ deQuien })} maximo={TOPE.persona} campo={campos.deQuien} error={reviso && faltan.deQuien ? 'Escribe de quién es.' : ''} />
              <CampoFecha etiqueta="¿Para cuándo?" valor={e.para} alCambiar={(para) => pon({ para })} ayuda="Si no hay afán, déjalo sin fecha." />
            </>
          )}
        </>
      )}
    </Hoja>
  );
}

/** Cómo va quedando: el lomo engorda con las páginas. */
function Muestra({ e, alCambiar }: { e: Escrita; alCambiar: () => void }) {
  const x = { ...largoDe(e), clase: e.clase, titulo: limpiar(e.titulo) || 'El título', tapa: e.tapa };
  return (
    <div className="e-muestra">
      <div aria-hidden="true">
        {['libro', 'pelicula', 'serie'].includes(e.clase) && <Lomo x={x} />}
        <Tapa x={x} ancho={92} />
      </div>
      <button type="button" className="boton boton-suave boton-corto" onClick={alCambiar}>
        <Propio cual="dado" tamano={20} />
        Otra tapa
      </button>
    </div>
  );
}

/** Los capítulos de cada temporada. */
function Temporadas({ valor, alCambiar }: { valor: string[]; alCambiar: (v: string[]) => void }) {
  return (
    <fieldset className="campo e-temporadas">
      <legend>{CLASES.serie.cuanto}</legend>
      <div>
        {valor.map((v, i) => (
          <label key={i}>
            <span>
              <span className="oculto">Temporada</span> <span aria-hidden="true">T</span>
              {i + 1}
            </span>
            <input type="text" inputMode="numeric" enterKeyHint="done" autoComplete="off" maxLength={3} value={v} onChange={(e) => alCambiar(valor.with(i, e.target.value.replace(/\D/g, '')))} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
          </label>
        ))}
        {valor.length > 1 && (
          <button type="button" className="boton-icono" onClick={() => alCambiar(valor.slice(0, -1))} aria-label={`Quitar la temporada ${valor.length}`}>
            <Icono nombre="menos" />
          </button>
        )}
        {valor.length < TOPE.temporadas && (
          <button type="button" className="boton-icono" onClick={() => alCambiar([...valor, valor.at(-1)!])} aria-label={`Agregar la temporada ${valor.length + 1}`}>
            <Icono nombre="mas" />
          </button>
        )}
      </div>
      <Debajo ayuda="Si no sabes, déjalo vacío." />
    </fieldset>
  );
}

/** Cuándo se acabó y cómo estuvo. De algo viejo basta con el año, o nada. */
function Acabada({ e, pon, hoy }: { e: Escrita; pon: (x: Partial<Escrita>) => void; hoy: string }) {
  const [conDia, setConDia] = useState(e.fecha.length > 4 && e.fecha !== hoy);
  const este = Number(hoy.slice(0, 4));
  const cual = conDia ? 'dia' : e.fecha === hoy ? 'hoy' : e.fecha || 'no-se';
  const alEscoger = (v: string) => {
    setConDia(v === 'dia');
    pon({ fecha: v === 'hoy' || v === 'dia' ? hoy : v === 'no-se' ? '' : v });
  };
  return (
    <>
      <CampoLista
        etiqueta={`¿Cuándo ${lo(e)} acabaste?`}
        valor={cual}
        alCambiar={alEscoger}
        opciones={[
          { valor: 'hoy', texto: 'Hoy' },
          { valor: 'dia', texto: 'Otro día' },
          ...Array.from({ length: ANOS }, (_, i) => String(este - i)).map((a) => ({ valor: a, texto: `En ${a}` })),
          { valor: 'no-se', texto: 'No me acuerdo' },
        ]}
      />
      {conDia && <CampoFecha etiqueta="¿Qué día?" valor={e.fecha} alCambiar={(fecha) => pon({ fecha })} hasta={hoy} obligatoria />}
      <Parecio valor={e.parecio} alCambiar={(parecio) => pon({ parecio })} />
      <CampoTexto etiqueta="¿Qué te dejó? Si quieres" valor={e.dejo} alCambiar={(dejo) => pon({ dejo })} maximo={TOPE.dejo} ejemplo="Una frase, para acordarte" />
    </>
  );
}
