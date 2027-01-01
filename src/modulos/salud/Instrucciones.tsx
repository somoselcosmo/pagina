/* Las instrucciones de Salud: escribir lo que se hizo, la meta de la semana, a qué hora se levanta, lo importante y dónde está cada cosa. */
import { useMemo, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { mayuscula } from '../../base/fechas';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import Molde, { LoImportante, type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import type { NombreIcono } from '../../piezas/Icono';
import type { PropsInstrucciones } from '../ficha';
import { conMeta, conSueno } from './cambios';
import { cifra } from './cuentas';
import { salud } from './datos';
import { entender, yaDiceCuanto } from './entender';
import { Haciendo } from './Hechos';
import { FONDO, MasMenos } from './piezas';
import { comoSeLlama, cuantoFue } from './ques';
import { enHoras, hora } from './sueno/cuentas';
import LaLuna from './sueno/LaLuna';
import { dia } from './textos';
import type { Que } from './tipos';

/** Lo ancho y lo alto de cada cuerpo, en estaturas. */
const CUERPO: [number, number] = [0.95, 1.3];

// ---------- Escribir ----------

const EJEMPLOS = ['Caminé 40 minutos', 'Sentadillas 3 de 12', 'Ayer nadé media hora'];
/** Se prueba de verdad: entiende lo mismo que en Registros. No se guarda. */
function Escribir({ texto, alCambiar }: { texto: string; alCambiar: (t: string) => void }) {
  const hoy = useHoy();
  const dichos = useMemo(() => entender(texto, hoy).filter((d) => d.es === 'ejercicio'), [texto, hoy]);
  return (
    <div className="rg-escribe">
      <div className="ins-toca" role="group" aria-label="Ejemplos">
        {EJEMPLOS.map((e) => (
          <button type="button" key={e} aria-pressed={texto === e} onClick={() => alCambiar(e)}>
            {e}
          </button>
        ))}
      </div>
      <textarea rows={2} maxLength={300} value={texto} onChange={(e) => alCambiar(e.target.value)} placeholder="O escríbelo a tu manera" aria-label="Qué ejercicio hiciste" autoCapitalize="sentences" autoComplete="off" />
      <div aria-live="polite">
        {dichos.length > 0 && (
          <>
            <p className="ins-rotulo">Así queda</p>
            <ul className="rg-entendi">
              {dichos.map((d, i) => (
                <li key={`${i} ${comoSeLlama(d)}`}>
                  <Haciendo que={d.que} cuadro={CUERPO} />
                  <span>
                    <strong>{comoSeLlama(d)}</strong>
                    {mayuscula(dia(d.fecha, hoy))}
                  </span>
                  <b>{yaDiceCuanto(d) ? cuantoFue(d) : '¿Cuánto?'}</b>
                </li>
              ))}
            </ul>
          </>
        )}
        {!dichos.length && texto.trim() && <p className="ins-nota">Di qué hiciste y cuánto: minutos, series o kilómetros.</p>}
      </div>
      <p className="ins-nota">Esto es una prueba y no se guarda.</p>
    </div>
  );
}

// ---------- La meta de la semana ----------

const METAS: readonly { min: number; que: Que; titulo: string }[] = [
  { min: 60, que: 'caminar', titulo: 'Voy empezando' },
  { min: 100, que: 'bici', titulo: 'Me muevo a ratos' },
  { min: 150, que: 'correr', titulo: 'Lo recomendado' },
  { min: 300, que: 'gimnasio', titulo: 'Entreno seguido' },
];
const Meta = ({ meta, alCambiar }: { meta: number; alCambiar: (min: number) => void }) => (
  <>
    <div className="ins-opciones" role="radiogroup" aria-label="Tu meta de la semana">
      {METAS.map((m) => (
        <button type="button" role="radio" aria-checked={m.min === meta} key={m.min} onClick={() => alCambiar(m.min)}>
          <Haciendo que={m.que} cuadro={CUERPO} />
          <span>
            <strong>{m.titulo}</strong>
            {m.min / 5} minutos, 5 días
          </span>
          <b>
            {m.min}
            <small>min</small>
          </b>
        </button>
      ))}
    </div>
    {/* Quien las ve otra vez puede tener la suya. */}
    {!METAS.some((m) => m.min === meta) && <p className="ins-nota">Hoy tu meta es de {cifra(meta)} minutos. Si no tocas ninguna, sigue igual.</p>}
    <p className="ins-nota">Para un adulto, la Organización Mundial de la Salud recomienda 150 minutos por semana o más.</p>
  </>
);

// ---------- Las noches ----------

/** 'a las 11:00 p. m.', 'a la 1:15 a. m.' */
const alas = (min: number) => `${hora(min).startsWith('1:') ? 'a la' : 'a las'} ${hora(min)}`;
function Noches({ meta, levanta, alCambiar }: { meta: number; levanta: number; alCambiar: (min: number) => void }) {
  const hoy = useHoy();
  return (
    <div className="ins-noches">
      <LaLuna fecha={hoy} dormi={levanta - meta} desperto={levanta} meta={meta} dice={`Una noche de ${enHoras(meta)}`} />
      <p className="ins-rotulo">¿A qué hora te levantas casi siempre?</p>
      <MasMenos n={levanta} enLetras={hora(levanta)} que="15 minutos" paso={15} max={1425} alCambiar={alCambiar} />
      <p className="ins-nota">
        Para dormir {enHoras(meta)}, tienes que dormirte {alas(levanta - meta)}
      </p>
    </div>
  );
}

// ---------- Lo importante, y dónde está cada cosa ----------

/** De dónde sale está en notas/44-instrucciones-de-cada-modulo.md. */
const IMPORTANTE: readonly (readonly [NombreIcono, string, string])[] = [
  ['alerta', 'Detente si algo no está bien', 'Dolor o presión en el pecho, mareo, o falta de aire que no se quita al descansar: detente y pide ayuda. En Colombia, llama al 123.'],
  ['salud', 'Esto no reemplaza al médico', 'Salud no dice qué tienes ni qué tomar. Si tu médico te pidió no hacer esfuerzo, eso va primero.'],
  ['celular', 'Tus datos se quedan aquí', 'Están solo en este celular. Si lo pierdes, se pierden: saca una copia en Ajustes.'],
];
const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Cómo voy', icono: 'carrera', para: 'Si estás en mejor forma que hace un mes, y cómo va tu semana.' },
  { texto: 'Registros', icono: 'libreta', para: 'Escribes el ejercicio y las medidas de tu cuerpo. También está el cronómetro.' },
  { texto: 'Anotar', icono: 'mas', moneda: true, para: 'El camino corto: lo tocas y escribes. En Sueño, anota la noche.' },
  { texto: 'Sueño', icono: 'luna', para: 'A qué hora te duermes y te despiertas, noche por noche.' },
  { texto: 'Info', icono: 'info', para: 'Artículos cortos sobre dormir, moverte y tu cuerpo.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  useColorDeBarra(FONDO);
  const datos = useCajon(salud);
  const guardar = useGuardar();
  const [texto, setTexto] = useState(EJEMPLOS[0]);
  const [meta, setMeta] = useState(datos.meta);
  const [levanta, setLevanta] = useState(datos.sueno.levanta);
  /** Solo se guarda lo que de verdad cambió. Si no se puede, lo dice y se queda ahí. */
  const terminar = async () => {
    const cambio = [meta !== datos.meta, levanta !== datos.sueno.levanta];
    if (
      !cambio.some(Boolean) ||
      (await guardar(() =>
        salud.cambiar((d) => {
          const x = cambio[0] ? conMeta(d, meta) : d;
          return cambio[1] ? conSueno(x, { ...x.sueno, levanta }) : x;
        }),
      ))
    )
      alTerminar();
  };
  const pasos: PasoDeInstrucciones[] = [
    { id: 'escribir', titulo: 'Escribe como hablas', dice: 'Así se anota el ejercicio. Toca un ejemplo.', que: <Escribir texto={texto} alCambiar={setTexto} /> },
    { id: 'meta', titulo: '¿Cuánto te quieres mover?', dice: 'Es la meta de tu semana. La cambias cuando quieras.', que: <Meta meta={meta} alCambiar={setMeta} /> },
    { id: 'noches', titulo: 'Cada noche es una luna', dice: `Si duermes ${enHoras(datos.sueno.meta)}, alcanza a cruzar el cielo.`, que: <Noches meta={datos.sueno.meta} levanta={levanta} alCambiar={setLevanta} /> },
    { id: 'importante', titulo: 'Antes de empezar', dice: 'Tres cosas que sí hay que leer.', que: <LoImportante cosas={IMPORTANTE} />, importante: true, boton: 'Entendido' },
    {
      id: 'donde',
      titulo: 'Dónde está cada cosa',
      dice: 'Toca los botones para ver qué hay en cada parte.',
      que: (
        <DondeEsta de="Salud" partes={PARTES}>
          <p className="ins-nota">Arriba a la derecha está Médico: tus citas, lo que tomas y tus datos para una emergencia.</p>
          <p className="ins-nota">Para ver esto otra vez: Ajustes, Mis módulos, Salud.</p>
        </DondeEsta>
      ),
      boton: 'Entrar a Salud',
    },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
