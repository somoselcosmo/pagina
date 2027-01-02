/* Las instrucciones de Hábitos: sembrar el primero, marcarlo, qué pasa si se falla, lo que se quiere dejar y dónde está cada cosa. */
import { useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { sumarDias } from '../../base/fechas';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useGuardar, vibrar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import Molde, { type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import Flor from '../dibujos/Flor';
import Matera, { type ControlMatera } from '../dibujos/Matera';
import type { PropsInstrucciones } from '../ficha';
import { dejar, nuevoHabito, nuevoHueco, sembrar, type LoSuyo } from './cambios';
import { BARRA, useSolos } from './contexto';
import { diaDeLaSemana, rachaDe } from './cuentas';
import { habitos } from './datos';
import { conSuMeta } from './enLosDos';
import { entender } from './entender';
import { floresLibres } from './flores';
import { Propuestas } from './Hoy';
import { Aro } from './Huecos';
import { nombreDelHueco, pareceDejar } from './losHuecos';
import Redondel from './Redondel';
import { cuando, deCuantas, DIAS, LETRAS } from './textos';
import type { DatosHabitos } from './tipos';

// ---------- Sembrar ----------

/** Lo que se escribió: un hábito, algo que se quiere dejar, o nada todavía. */
type Escrito = { nuevo?: LoSuyo; deja?: string };
function Sembrar({ texto, alCambiar, datos, escrito: { nuevo, deja } }: { texto: string; alCambiar: (t: string) => void; datos: DatosHabitos; escrito: Escrito }) {
  return (
    <>
      <input className="ins-campo" type="text" value={texto} onChange={(e) => alCambiar(e.target.value)} placeholder="Leer 20 minutos de noche" aria-label="Qué quieres hacer" maxLength={120} autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" />
      <div aria-live="polite">
        {(nuevo || deja) && (
          <>
            <p className="ins-rotulo">Así va a quedar</p>
            <div className="h-queda">
              {nuevo ? (
                <span className="h-queda-flor">
                  <Flor forma={nuevo.forma} color={nuevo.color} />
                </span>
              ) : (
                <Aro nombre={deja!} sello={0} />
              )}
              <span className="fila-texto">
                <span className="fila-titulo">{nuevo?.nombre ?? deja}</span>
                <span className="fila-nota">{nuevo ? [cuando(nuevo, nuevo.rato, nuevo.solo), nuevo.meta > 1 && deCuantas(nuevo, nuevo.meta)].filter(Boolean).join(', ') : 'Es para dejar: marcas solo si caes'}</span>
              </span>
            </div>
          </>
        )}
      </div>
      <div className="ins-propuestas">
        <Propuestas datos={datos} cuantas={6} alEscoger={alCambiar} />
      </div>
    </>
  );
}

// ---------- Marcar ----------

const DE_EJEMPLO: LoSuyo = { nombre: 'Leer 20 minutos', rato: 'noche', forma: 'margarita', color: 'dorado', solo: '', dias: [0, 1, 2, 3, 4, 5, 6], veces: 0, meta: 1 };
function Marcar({ h }: { h: LoSuyo }) {
  const [lleva, setLleva] = useState(0);
  const control = useRef<ControlMatera>(null);
  const hecho = lleva >= h.meta;
  const tocar = () => {
    const van = hecho ? 0 : lleva + 1;
    setLleva(van);
    vibrar();
    if (van === h.meta) control.current?.brincar();
  };
  return (
    <>
      <div className="ins-matera">
        <Matera flores={[{ id: 'una', forma: h.forma, color: h.color, crece: 0.55, como: hecho ? 'abierta' : 'capullo' }]} parte={lleva / h.meta} cara={hecho ? 'feliz' : 'bien'} ventana="dia" control={control} />
      </div>
      <div className="h-renglon ins-renglon">
        <button type="button" className="h-marca" {...(h.meta > 1 ? { 'aria-label': `${h.nombre}: ${lleva} de ${h.meta}` } : { role: 'checkbox', 'aria-checked': hecho })} onClick={tocar}>
          <Redondel h={h} hecho={hecho} lleva={lleva} meta={h.meta} />
          <span className="fila-texto">
            <span className="fila-titulo">{h.nombre}</span>
            <span className="fila-nota">{hecho ? '¡Listo por hoy!' : h.meta > 1 ? `${lleva} de ${deCuantas(h, h.meta)}` : 'Tócalo'}</span>
          </span>
        </button>
      </div>
      <p className="ins-nota">Es una prueba: no marca nada de verdad. Si te equivocas, lo tocas otra vez.</p>
    </>
  );
}

// ---------- Si se falla ----------

const ANTES = [5, 4, 3, 2, 1];
/** La racha se cuenta como la de verdad (cuentas.ts). */
function Fallar({ hoy }: { hoy: string }) {
  const [fallos, setFallos] = useState<readonly number[]>([3]);
  const dias = ANTES.map((n) => ({ n, fecha: sumarDias(hoy, -n), hecho: !fallos.includes(n) }));
  const h = { ...nuevoHabito(DE_EJEMPLO, dias[0].fecha), id: 'ejemplo', hechos: Object.fromEntries(dias.filter((d) => d.hecho).map((d) => [d.fecha, 1])) };
  const { van } = rachaDe(h, hoy);
  const dosSeguidos = fallos.some((n) => fallos.includes(n + 1));
  return (
    <>
      <div className="ins-dias" role="group" aria-label="Los últimos cinco días">
        {dias.map((d) => {
          const cual = diaDeLaSemana(d.fecha);
          return (
            <button type="button" key={d.n} role="checkbox" aria-checked={d.hecho} aria-label={DIAS[cual]} onClick={() => setFallos((l) => (d.hecho ? [...l, d.n] : l.filter((x) => x !== d.n)))}>
              {LETRAS[cual]}
              <Redondel h={DE_EJEMPLO} hecho={d.hecho} />
            </button>
          );
        })}
      </div>
      <p className="ins-racha" aria-live="polite">
        <b key={van}>{van}</b>
        <span>
          <strong>{van === 1 ? 'día de racha' : 'días de racha'}</strong>
          {dosSeguidos ? 'Fueron dos seguidos: volvió a empezar.' : fallos.length ? 'Fue un solo día: la racha te esperó.' : 'Sin fallar ninguno.'}
        </span>
      </p>
      <p className="ins-nota">Y lo que ya creció tu flor en el mes no se borra.</p>
    </>
  );
}

// ---------- Lo que se quiere dejar ----------

const DEJA = 'Celular en la cama';
function Dejar() {
  const [cayo, setCayo] = useState(false);
  return (
    <>
      <div className="ins-matera">
        <Matera flores={[{ id: 'una', forma: DE_EJEMPLO.forma, color: DE_EJEMPLO.color, crece: 0.55, como: 'abierta' }]} grietas={[{ id: 'una', lugar: 0, sello: 0.6, abierta: cayo }]} parte={1} desde={1} cara="bien" ventana="noche" />
      </div>
      <div className="h-renglon hu-renglon ins-renglon">
        <span className="h-marca">
          <Aro nombre={DEJA} sello={0.6} abierto={cayo} />
          <span className="fila-texto">
            <span className="fila-titulo">{DEJA}</span>
            <span className="fila-nota">{cayo ? 'Por ahí se riega hoy' : '18 días sin caer'}</span>
          </span>
        </span>
        <button type="button" className="hu-cai" aria-pressed={cayo} onClick={() => setCayo(!cayo)}>
          Caí
        </button>
      </div>
      <p className="ins-nota">Los días sin caer van sellando la grieta. Lo que estás dejando no lo ve ningún otro módulo.</p>
    </>
  );
}

// ---------- Dónde está cada cosa ----------

const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Hoy', icono: 'flor', para: 'Lo que toca hoy. Tocas cada uno cuando lo haces.' },
  { texto: 'Nuevo', icono: 'mas', moneda: true, para: 'Siembras otro hábito, o pones algo que quieres dejar.' },
  { texto: 'Jardín', icono: 'jardin', para: 'Cómo va tu mes, y la matera de cada mes que ya pasó.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  useColorDeBarra(BARRA);
  const datos = useCajon(habitos);
  const hoy = useHoy();
  const solos = useSolos();
  const guardar = useGuardar();
  const [texto, setTexto] = useState('');
  const [flor] = useState(() => floresLibres(datos)[0]);
  const deja = pareceDejar(texto) ? nombreDelHueco(texto) : undefined;
  const dicho = deja ? null : entender(texto);
  // Igual que en «Nuevo»: lo de los gastos solo se marca solo si está Finanzas, y el de dormir, por la mañana.
  const nuevo: LoSuyo | undefined = dicho ? { ...dicho, ...flor, ...(dicho.solo === 'sueno' && solos.includes('sueno') && { rato: 'manana' as const }), solo: dicho.solo !== 'gastos' || solos.includes('gastos') ? dicho.solo : '' } : undefined;
  const terminar = async () => {
    if (nuevo || deja) {
      if (!(await guardar(() => habitos.cambiar((d) => (nuevo ? sembrar(d, nuevoHabito(nuevo, hoy)) : dejar(d, nuevoHueco({ nombre: deja!, tapa: null }, hoy))))))) return;
      if (nuevo) await conSuMeta(nuevo).catch(console.error);
    }
    alTerminar();
  };
  const primero = datos.habitos.length ? 'otro' : 'el primero';
  const pasos: PasoDeInstrucciones[] = [
    { id: 'sembrar', titulo: 'Siembra un hábito', dice: `Escribe ${primero} como lo dirías, o toca uno. Cada hábito es una flor.`, que: <Sembrar texto={texto} alCambiar={setTexto} datos={datos} escrito={{ nuevo, deja }} />, boton: nuevo || deja ? undefined : 'Ahora no' },
    { id: 'marcar', titulo: 'Tócalo cuando lo hagas', dice: 'Su flor se abre en la matera.', que: <Marcar h={nuevo ?? DE_EJEMPLO} /> },
    { id: 'fallar', titulo: 'Fallar un día no daña nada', dice: 'Toca los días y mira qué pasa con la racha.', que: <Fallar hoy={hoy} /> },
    { id: 'dejar', titulo: 'También sirve para dejar algo', dice: 'Es una grieta en la matera. Solo la tocas el día que caes.', que: <Dejar /> },
    { id: 'donde', titulo: 'Dónde está cada cosa', dice: 'Toca los botones para ver qué hay en cada parte.', que: <DondeEsta de="Hábitos" partes={PARTES} />, boton: 'Entrar a Hábitos' },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
