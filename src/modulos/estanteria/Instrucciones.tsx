/* Las instrucciones de Estantería: lo que se está leyendo o viendo, la cinta, la pila y dónde está cada cosa. */
import { useState } from 'react';
import { useCajon } from '../../base/cajon';
import { mayuscula } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useGuardar, vibrar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import Icono from '../../piezas/Icono';
import Molde, { type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import type { PropsInstrucciones } from '../ficha';
import Agarrable from './Agarrable';
import { ponerCosa } from './cambios';
import { CLASES } from './clases';
import { PAPEL } from './contexto';
import { Tapa } from './Cosas';
import { escoger } from './cuentas';
import { estanteria } from './datos';
import { Propio } from './iconos';
import { cosaDe, enBlanco, otraTapa, type Escrita } from './nueva';
import { conUnidad, dondeVa, tiempoDe } from './textos';
import { CLASE_IDS, TOPE, type Cosa, type IdClase } from './tipos';
import { LomoAcostado } from './VistaPila';

// ---------- En qué voy ----------

function EnQueVoy({ x, titulo, alEscribir, alEscoger }: { x: Cosa; titulo: string; alEscribir: (t: string) => void; alEscoger: (c: IdClase) => void }) {
  return (
    <>
      <input className="ins-campo" type="text" value={titulo} onChange={(e) => alEscribir(e.target.value)} placeholder="Cómo se llama" aria-label="Cómo se llama" maxLength={TOPE.titulo} autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" />
      <div className="opciones ins-clases" role="group" aria-label="Qué es">
        {CLASE_IDS.map((c) => (
          <button type="button" className="opcion" key={c} aria-pressed={x.clase === c} onClick={() => alEscoger(c)}>
            <Propio cual={c} tamano={18} />
            {CLASES[c].uno}
          </button>
        ))}
      </div>
      <div className="ins-tapa" data-clase={x.clase}>
        <Tapa x={x} />
      </div>
    </>
  );
}

// ---------- La cinta ----------

function LaCinta({ x, va, alMover, suyo }: { x: Cosa; va: number; alMover: (n: number) => void; suyo: boolean }) {
  const { paso } = CLASES[x.clase];
  const ir = (n: number) => alMover(Math.min(x.largo, Math.max(0, Math.round(n))));
  const donde = dondeVa(x, va);
  return (
    <>
      <div className="ins-tapa" data-clase={x.clase}>
        <Agarrable x={x} va={va} ir={ir} />
      </div>
      <div className="e-donde">
        <button type="button" className="boton-icono" onClick={() => ir(va - paso)} disabled={!va} aria-label={`${conUnidad(x, paso)} menos`}>
          <Icono nombre="menos" />
        </button>
        <div aria-live="polite">
          <strong>{donde.largo}</strong>
          <p className="suave">{donde.de}</p>
        </div>
        <button type="button" className="boton-icono" onClick={() => ir(va + paso)} disabled={va >= x.largo} aria-label={`${conUnidad(x, paso)} más`}>
          <Icono nombre="mas" />
        </button>
      </div>
      <p className="ins-nota">{suyo ? `Queda guardado. Cuánto tiene de verdad ${CLASES[x.clase].ella ? 'la' : 'el'} tuy${CLASES[x.clase].ella ? 'a' : 'o'} se lo dices adentro.` : 'Es un ejemplo y no se guarda.'}</p>
    </>
  );
}

// ---------- La pila ----------

const DE_EJEMPLO = (
  [
    ['libro', 'María', { tela: 'rosado', letra: 'mano', motivo: 'corazon' }, '250'],
    ['pelicula', 'La estrategia del caracol', { tela: 'mostaza', letra: 'recta', motivo: 'casa' }, '110'],
    ['libro', 'La vorágine', { tela: 'verde', letra: 'cuento', motivo: 'selva' }, '300'],
    ['serie', 'Cien años de soledad', { tela: 'azul', letra: 'cuento', motivo: 'mariposas' }, ''],
  ] as const
).map(([clase, titulo, tapa, largo]) => cosaDe({ ...enBlanco('pila', '', tapa), clase, titulo, largo }, ''));
function LaPila() {
  const [cual, setCual] = useState<Cosa>();
  const otra = () => {
    setCual(escoger(DE_EJEMPLO, '', cual && [cual.id]));
    vibrar();
  };
  return (
    <>
      <ul className="ins-pila">
        {DE_EJEMPLO.map((x) => (
          <li key={x.id} data-cual={x === cual || undefined}>
            <LomoAcostado x={x} dice={mayuscula(tiempoDe(x))} alTocar={() => setCual(x)} />
          </li>
        ))}
      </ul>
      <p className="ins-escogida" aria-live="polite">
        {cual ? (
          <>
            Sale <b key={cual.id}>{cual.titulo}</b>
          </>
        ) : (
          '¿Cuál sigue?'
        )}
      </p>
      <button type="button" className="boton boton-suave" onClick={otra}>
        {cual ? 'Escoger otra' : 'Que escoja la pila'}
      </button>
    </>
  );
}

// ---------- Dónde está cada cosa ----------

const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Estantería', icono: 'estante', para: 'Arriba, en lo que vas. Debajo, todo lo que has terminado, por año.' },
  { texto: 'Agregar', icono: 'mas', moneda: true, para: 'Pones algo que empezaste, que quieres ver o que ya terminaste.' },
  { texto: 'La pila', icono: 'pila', para: 'Lo que quieres leer o ver después. Si no sabes cuál, que escoja ella.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  useColorDeBarra(PAPEL);
  const datos = useCajon(estanteria);
  const hoy = useHoy();
  const guardar = useGuardar();
  const [e, setE] = useState<Escrita>(() => enBlanco('voy', hoy, otraTapa(null, datos.cosas)));
  const titulo = limpiar(e.titulo);
  const x = cosaDe({ ...e, titulo: titulo || 'El título' }, hoy);
  const terminar = async () => {
    if (!titulo || (await guardar(() => estanteria.cambiar((d) => ponerCosa(d, cosaDe({ ...e, titulo }, hoy)))))) alTerminar();
  };
  const pasos: PasoDeInstrucciones[] = [
    {
      id: 'voy',
      titulo: '¿Qué estás leyendo o viendo?',
      dice: 'Un libro, una serie, una película, un disco, un juego.',
      // Cada clase se mide distinto: al cambiarla, la cinta vuelve al comienzo.
      que: <EnQueVoy x={x} titulo={e.titulo} alEscribir={(t) => setE({ ...e, titulo: t })} alEscoger={(clase) => setE({ ...e, clase, va: '' })} />,
      boton: titulo ? undefined : 'Ahora no',
    },
    { id: 'cinta', titulo: 'Baja la cinta hasta donde vas', dice: 'Con el dedo, o con los botones.', que: <LaCinta x={x} va={x.va} alMover={(n) => setE({ ...e, va: String(n) })} suyo={!!titulo} /> },
    { id: 'pila', titulo: 'Lo que quieres ver después, a la pila', dice: 'Y si no sabes cuál sigue, que escoja ella.', que: <LaPila /> },
    { id: 'donde', titulo: 'Dónde está cada cosa', dice: 'Toca los botones para ver qué hay en cada parte.', que: <DondeEsta de="Estantería" partes={PARTES} />, boton: 'Entrar a Estantería' },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
