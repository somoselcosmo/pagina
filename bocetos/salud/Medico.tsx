/* Lo del médico: una lista sencilla con la cita, lo que tomo, lo que he sentido y lo de una emergencia. */
import { useRef, useState, type FormEvent } from 'react';
import { nombreDia } from '../../src/base/fechas';
import { cuantos } from '../../src/base/formato';
import { entender } from '../../src/modulos/almanaque/entender';
import { laHora } from '../../src/modulos/almanaque/textos';
import Icono from '../../src/piezas/Icono';
import { cifra, diaMes } from './cuentas';
import { HOY, IDS, PREGUNTAS, SANGRES, type Cita, type Dato, type Remedio, type Sentido, type Toma } from './datos';
import { Chips, elDia } from './Moverme';
import { Grande, Hoja, MasMenos } from './piezas';
import { MEDIDA } from './textos';

const POCAS = 5;
/** Con mayúscula la primera letra, aunque antes haya un signo: «¿Puedo…». */
const mayuscula = (t: string) => t.replace(/\p{L}/u, (l) => l.toLocaleUpperCase('es'));
const cuandoEs = (c: Cita): [string, string?] => { const [dia, resto] = nombreDia(c.fecha).split(', '); return [`${dia} ${resto.split(' ')[0]}`, c.hora && laHora(c.hora)]; };

interface Props {
  cita?: Cita;
  remedios: readonly Remedio[];
  tomados: ReadonlySet<string>;
  pedidos: ReadonlySet<string>;
  senti: readonly Sentido[];
  emergencia: readonly Dato[];
  alTomar: (r: Remedio) => void;
  alPedir: (r: Remedio) => void;
  alSentir: (que: string) => void;
  alAbrir: (que: 'hojaMedico' | 'cita' | 'remedio' | 'emergencia') => void;
}
export default function Medico({ cita, remedios, tomados, pedidos, senti, emergencia, alTomar, alPedir, alSentir, alAbrir }: Props) {
  const [nuevo, setNuevo] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const anota = (e: FormEvent) => {
    e.preventDefault();
    if (!nuevo.trim()) return campo.current?.focus();
    alSentir(mayuscula(nuevo.trim()));
    setNuevo('');
    campo.current?.blur();
  };
  const cuando = cita && cuandoEs(cita);
  return (
    <>
      <h2 className="f-pregunta">{cita ? 'Tu próxima cita' : 'Lo del médico, en un solo lugar'}</h2>
      <Grande en={cuando ? cuando.flatMap((x, i) => (x ? [i || !cuando[1] ? x : `${x},`] : [])) : ['Sin citas']} />
      <p className="f-bajo">{cita ? [`${cita.que}, ${diaMes(cita.fecha)}`, cita.donde].filter(Boolean).join('. ') : 'Anota la próxima y te sale también en El almanaque.'}</p>
      <div className="fila-botones f-de-cita">
        <button type="button" className="boton boton-suave" onClick={() => alAbrir(cita ? 'hojaMedico' : 'cita')}>{cita ? 'Ver la hoja para llevar' : 'Anotar una cita'}</button>
        {cita && <button type="button" className="enlace" onClick={() => alAbrir('cita')}>Otra cita</button>}
      </div>

      <section className="f-parte">
        <div className="f-titulo"><h3>Lo que tomas</h3><button type="button" className="enlace" onClick={() => alAbrir('remedio')}>Agregar</button></div>
        {remedios.length ? (
          <ul className="f-filas">
            {remedios.map((r) => {
              const ya = tomados.has(r.id);
              return (
                <li key={r.id}>
                  <button type="button" role="checkbox" aria-checked={ya} className="f-tomar" onClick={() => alTomar(r)}>
                    <i><Icono tamano={18} grosor={3}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icono></i>
                    <span><strong>{r.nombre}</strong>{ya ? 'Hoy ya la tomaste' : r.dice}</span>
                  </button>
                  {r.quedan <= POCAS || pedidos.has(r.id)
                    ? <button type="button" className="enlace f-quedan" disabled={pedidos.has(r.id)} onClick={() => alPedir(r)}>{pedidos.has(r.id) ? 'En Mercado' : <><b>{cuantos(r.quedan, 'queda', 'quedan')}</b>Pedir más</>}</button>
                    : <span className="f-quedan">{cuantos(r.quedan, 'queda', 'quedan')}</span>}
                </li>
              );
            })}
          </ul>
        ) : <p className="f-bajo">Si tomas algo todos los días, aquí lo marcas y te aviso cuando se esté acabando.</p>}
      </section>

      <section className="f-parte">
        <h3>Lo que has sentido</h3>
        <form className="f-escribe" onSubmit={anota}>
          <input ref={campo} value={nuevo} onChange={(e) => setNuevo(e.target.value)} placeholder="Me duele la rodilla al trotar" aria-label="Lo que sientes" enterKeyHint="done" autoComplete="off" />
          <button type="submit" className="boton boton-corto">Anotar</button>
        </form>
        <ul className="f-senti">{senti.map((s) => <li key={s.id}><span>{s.fecha === HOY ? 'Hoy' : diaMes(s.fecha)}</span>{s.que}</li>)}</ul>
      </section>

      <section className="f-parte">
        <div className="f-titulo"><h3>En una emergencia</h3><button type="button" className="enlace" onClick={() => alAbrir('emergencia')}>{emergencia.length ? 'Cambiar' : 'Llenar'}</button></div>
        {emergencia.length
          ? <dl className="f-datos">{emergencia.map(([que, es]) => <div key={que}><dt>{que}</dt><dd>{es}</dd></div>)}</dl>
          : <p className="f-bajo">Tu sangre, tus alergias, tu EPS y a quién avisar, para tenerlos a la mano.</p>}
      </section>
    </>
  );
}

export function HojaCita({ alGuardar, alCerrar }: { alGuardar: (c: Cita) => void; alCerrar: () => void }) {
  const [texto, setTexto] = useState('');
  const e = entender(texto, HOY);
  const cita = e.que && e.fecha ? { que: mayuscula(e.que), fecha: e.fecha, hora: e.hora } : undefined;
  return (
    <Hoja titulo="Una cita" alCerrar={alCerrar} pie={<button type="button" className="boton" disabled={!cita} onClick={() => alGuardar(cita!)}>Guardar</button>}>
      <div className="campo"><label htmlFor="f-cita">Con quién y cuándo</label><input id="f-cita" value={texto} onChange={(x) => setTexto(x.target.value)} placeholder="Odontología el jueves a las 3" autoComplete="off" /></div>
      <p className="f-como" aria-live="polite">{cita ? <><b>{cita.que}</b>, {elDia(cita.fecha)} {diaMes(cita.fecha)}{cita.hora && `, a las ${laHora(cita.hora)}`}.</> : 'Escríbelo como lo dirías. Aquí ves cómo queda.'}</p>
    </Hoja>
  );
}

export function HojaRemedio({ alGuardar, alCerrar }: { alGuardar: (r: Omit<Remedio, 'id'>) => void; alCerrar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [dice, setDice] = useState('');
  const [quedan, setQuedan] = useState(30);
  return (
    <Hoja titulo="Algo que tomas" alCerrar={alCerrar} pie={<button type="button" className="boton" disabled={!nombre.trim()} onClick={() => alGuardar({ nombre: mayuscula(nombre.trim()), dice: mayuscula(dice.trim()) || 'Una al día', quedan })}>Guardar</button>}>
      <div className="campo"><label htmlFor="f-nombre">Cómo se llama</label><input id="f-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Como dice la caja" autoComplete="off" /></div>
      <div className="campo"><label htmlFor="f-dice">Cómo te dijo el médico</label><input id="f-dice" value={dice} onChange={(e) => setDice(e.target.value)} placeholder="Una después del almuerzo" autoComplete="off" /></div>
      <div><span className="etiqueta">Cuántas te quedan</span><MasMenos n={quedan} de="" que="una" min={1} alCambiar={setQuedan} /></div>
    </Hoja>
  );
}

export function HojaEmergencia({ datos, alGuardar, alCerrar }: { datos: readonly Dato[]; alGuardar: (d: Dato[]) => void; alCerrar: () => void }) {
  const [es, setEs] = useState<Record<string, string>>(() => Object.fromEntries(datos));
  const pon = (que: string, v: string) => setEs({ ...es, [que]: v });
  const guarda = () => alGuardar(['Sangre', ...PREGUNTAS.map(([que]) => que)].flatMap((que): Dato[] => (es[que]?.trim() ? [[que, mayuscula(es[que].trim())]] : [])));
  return (
    <Hoja titulo="En una emergencia" alCerrar={alCerrar} pie={<button type="button" className="boton" onClick={guarda}>Guardar</button>}>
      <div><span className="etiqueta">Tu sangre</span><Chips titulo="Tu sangre" opciones={SANGRES.map((s) => [s, s] as const)} valor={es.Sangre ?? ''} alCambiar={(s) => pon('Sangre', s === es.Sangre ? '' : s)} /></div>
      {PREGUNTAS.map(([que, vacio], i) => <div className="campo" key={que}><label htmlFor={`f-e${i}`}>{que}</label><input id={`f-e${i}`} value={es[que] ?? ''} onChange={(e) => pon(que, e.target.value)} placeholder={vacio} autoComplete="off" /></div>)}
    </Hoja>
  );
}

/** La hoja que se lleva a la cita: se arma sola con lo anotado. */
export function HojaParaMedico({ cita, remedios, senti, semanas, tomas, alCompartir, alCerrar }: { cita: Cita; remedios: readonly Remedio[]; senti: readonly Sentido[]; semanas: readonly number[]; tomas: readonly Toma[]; alCompartir: () => void; alCerrar: () => void }) {
  const [preguntas, setPreguntas] = useState<string[]>(['¿Puedo seguir trotando?']);
  const [nueva, setNueva] = useState('');
  const [antes, hoy] = tomas.length > 1 ? tomas.slice(-2) : [undefined, tomas[0]];
  const suma = (e: FormEvent) => { e.preventDefault(); if (nueva.trim()) { setPreguntas([...preguntas, mayuscula(nueva.trim())]); setNueva(''); } };
  return (
    <Hoja titulo={cita.que} bajo={cuandoEs(cita).filter(Boolean).join(', ')} alCerrar={alCerrar} clase="f-papel" pie={<button type="button" className="boton" onClick={alCompartir}><Icono nombre="compartir" tamano={20} />Compartir o imprimir</button>}>
      <h3>Lo que quiero preguntar</h3>
      <ul>{preguntas.map((p) => <li key={p}>{p}</li>)}</ul>
      <form className="f-escribe" onSubmit={suma}>
        <input value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Otra pregunta" aria-label="Otra pregunta" enterKeyHint="done" autoComplete="off" />
        <button type="submit" className="boton boton-suave boton-corto">Agregar</button>
      </form>
      <h3>Lo que he sentido</h3>
      <ul>{senti.length ? senti.map((s) => <li key={s.id}>{s.que}. <span>{mayuscula(diaMes(s.fecha))}.</span></li>) : <li>Nada anotado.</li>}</ul>
      <h3>Lo que tomo</h3>
      <ul>{remedios.length ? remedios.map((r) => <li key={r.id}>{r.nombre}. <span>{r.dice}.</span></li>) : <li>Nada anotado.</li>}</ul>
      <h3>Cuánto me muevo</h3>
      <p>Estas cuatro semanas: {semanas.slice(0, -1).join(', ')} y {semanas.at(-1)} minutos.</p>
      {hoy && (
        <>
          <h3>Mis medidas</h3>
          <dl className="f-datos">{IDS.filter((id) => hoy[id]).map((id) => <div key={id}><dt>{MEDIDA[id].titulo}</dt><dd>{cifra(hoy[id]!)} {MEDIDA[id].unidad}{antes?.[id] ? <span>Hace un mes, {cifra(antes[id])}</span> : null}</dd></div>)}</dl>
        </>
      )}
    </Hoja>
  );
}
