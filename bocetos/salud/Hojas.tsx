import { useRef, useState } from 'react';
import { mayuscula, MESES } from '../../src/base/fechas';
import { cuantos } from '../../src/base/formato';
import { entender } from '../../src/modulos/almanaque/entender';
import { laHora } from '../../src/modulos/almanaque/textos';
import Icono from '../../src/piezas/Icono';
import Segmento from '../../src/piezas/Segmento';
import { alcanza, EN, type Cita } from './Cuidarme';
import { conFecha, diasEntre, elDe, FUERZA, horas, HOY, media, minutosDe, movidos, type Dia, type Dolor, type Momento, type Remedio } from './datos';
import { Blister, Pastilla } from './dibujos';
import { Hoja, useSubir } from './piezas';

export function HojaRemedio({ r, tomas, enMercado, alMercado, alComprar, alCerrar }: { r: Remedio; tomas: ReadonlySet<string>; enMercado: boolean; alMercado: () => void; alComprar: () => void; alCerrar: () => void }) {
  const [nuevas, setNuevas] = useState(0);
  return (
    <Hoja
      titulo={r.nombre}
      alCerrar={alCerrar}
      pie={
        <>
          <button type="button" className="boton" onClick={() => { setNuevas(nuevas + 1); alComprar(); }}>Ya compré otra caja</button>
          <button type="button" className="boton boton-suave" disabled={enMercado} onClick={alMercado}><Icono nombre="mercado" tamano={20} />{enMercado ? 'Ya está en Mercado' : 'Anotar en Mercado'}</button>
        </>
      }
    >
      <div className="s-blister-grande"><Blister de={{ ...r, quedan: Math.min(r.quedan, r.trae) }} nuevas={nuevas} key={nuevas} /></div>
      <dl className="comparar">
        <div><dt>Cómo la tomo</dt><dd>{r.dice}</dd></div>
        <div><dt>Me quedan</dt><dd>{r.quedan}</dd></div>
        <div><dt>Alcanzan hasta</dt><dd>El {elDe(alcanza(r, tomas))}</dd></div>
      </dl>
      <p className="ayuda">Lo de cómo tomarla es lo que tú escribiste. Si tienes dudas, pregúntale a tu médico: la app no cambia ni recomienda remedios.</p>
    </Hoja>
  );
}

export function HojaRemedioNuevo({ alGuardar, alCerrar }: { alGuardar: (r: Omit<Remedio, 'id'>) => void; alCerrar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [momento, setMomento] = useState<Momento>('manana');
  const [forma, setForma] = useState<Remedio['forma']>('redonda');
  const [quedan, setQuedan] = useState(30);
  const cuantas = useSubir(quedan, setQuedan, { paso: 1, mide: 12, min: 1, max: 120 });
  return (
    <Hoja
      titulo="Un remedio"
      alCerrar={alCerrar}
      pie={<button type="button" className="boton" disabled={!nombre.trim()} onClick={() => alGuardar({ nombre: nombre.trim(), momento, forma, quedan, trae: Math.min(20, Math.max(2, 2 * Math.ceil(quedan / 2))), dice: `Una ${EN[momento]}` })}>Guardar</button>}
    >
      <div className="campo"><label htmlFor="s-nombre">Cómo se llama</label><input id="s-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Como dice la caja" autoComplete="off" /></div>
      <div><span className="etiqueta">Cuándo la tomas</span><Segmento etiqueta="Cuándo la tomas" valor={momento} alCambiar={setMomento} opciones={[{ valor: 'manana', texto: 'En la mañana' }, { valor: 'noche', texto: 'En la noche' }]} /></div>
      <div className="s-formas">
        {(['redonda', 'capsula'] as const).map((f) => <button type="button" key={f} aria-pressed={f === forma} onClick={() => setForma(f)}><Pastilla forma={f} />{f === 'redonda' ? 'Pastilla' : 'Cápsula'}</button>)}
      </div>
      <div className="s-pasos">
        <span className="etiqueta">Cuántas te quedan</span>
        <button type="button" className="boton-icono" onClick={cuantas.menos} aria-label="Una menos"><Icono nombre="menos" grosor={2.6} /></button>
        <b aria-live="polite">{quedan}</b>
        <button type="button" className="boton-icono" onClick={cuantas.mas} aria-label="Una más"><Icono nombre="mas" grosor={2.6} /></button>
      </div>
    </Hoja>
  );
}

/** Se escribe como en El almanaque, con lo mismo que ya entiende. */
export function HojaCitaNueva({ alGuardar, alCerrar }: { alGuardar: (c: Omit<Cita, 'id'>) => void; alCerrar: () => void }) {
  const [texto, setTexto] = useState('');
  const e = entender(texto, HOY);
  const fecha = e.fecha ?? HOY;
  return (
    <Hoja titulo="Una cita" alCerrar={alCerrar} pie={<button type="button" className="boton" disabled={!e.que || !e.fecha} onClick={() => alGuardar({ que: mayuscula(e.que), fecha, hora: e.hora })}>Guardar</button>}>
      <div className="campo"><label htmlFor="s-cita">Con quién y cuándo</label><input id="s-cita" value={texto} onChange={(x) => setTexto(x.target.value)} placeholder="Odontología el jueves a las 3" autoComplete="off" /></div>
      <div className="s-citas">
        <div>
          <span className="s-hojita" key={fecha}><small>{e.fecha ? MESES[Number(fecha.slice(5, 7)) - 1].slice(0, 3) : 'día'}</small><b>{e.fecha ? Number(fecha.slice(8)) : '?'}</b></span>
          <p aria-live="polite">{e.que && e.fecha ? <><b>{mayuscula(e.que)}</b>{mayuscula(conFecha(fecha))}{e.hora && `, a las ${laHora(e.hora)}`}</> : 'Escríbelo como lo dirías. Aquí ves cómo queda.'}</p>
        </div>
      </div>
      <p className="ayuda">En El almanaque sale «Tienes una cita», sin decir de qué.</p>
    </Hoja>
  );
}

export function HojaMedico({ cita, remedios, tomas, dolores, semanas, alCerrar, alMandar }: { cita: Cita; remedios: readonly Remedio[]; tomas: ReadonlySet<string>; dolores: readonly Dolor[]; semanas: readonly (readonly Dia[])[]; alCerrar: () => void; alMandar: () => void }) {
  const [preguntas, setPreguntas] = useState(['¿Puedo seguir jugando fútbol?']);
  const [nueva, setNueva] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const dias = semanas.flat().filter((d) => d.fecha <= HOY);
  const sumar = () => {
    if (!nueva.trim()) return campo.current?.focus();
    setPreguntas([...preguntas, nueva.trim()]);
    setNueva('');
  };
  const pasadas = semanas[semanas.length - 1].filter((d) => d.fecha < HOY);
  return (
    <Hoja clase="s-medico" titulo="La hoja para el médico" abajo={<p className="suave">Se arma sola con lo que has anotado.</p>} alCerrar={alCerrar} pie={<button type="button" className="boton" onClick={alMandar}><Icono nombre="compartir" tamano={20} />Mandarla o imprimirla</button>}>
      <div className="s-papel-medico">
        <h3>{cita.que}</h3>
        <p>{mayuscula(conFecha(cita.fecha))} de {MESES[Number(cita.fecha.slice(5, 7)) - 1]}{cita.hora && `, ${laHora(cita.hora)}`}</p>
        <h4>Lo que siento</h4>
        <ul>
          {dolores.map((d) => <li key={d.id}><b>{d.que}.</b> {FUERZA[d.fuerza]}. {d.hasta ? `Duró ${cuantos(diasEntre(d.desde, d.hasta) + 1, 'día', 'días')}, desde el ${conFecha(d.desde)}.` : `Desde el ${conFecha(d.desde)}: ${cuantos(diasEntre(d.desde, HOY) + 1, 'día', 'días')}.`}</li>)}
          {!dolores.length && <li>Nada anotado en este mes.</li>}
        </ul>
        <h4>Lo que tomo</h4>
        <ul>
          {remedios.map((r) => {
            const van = pasadas.filter((d) => tomas.has(`${d.fecha} ${r.momento}`)).length;
            return <li key={r.id}><b>{r.nombre}.</b> {r.dice}. {van === pasadas.length ? 'Esta semana, todas.' : `Esta semana, ${van} de ${pasadas.length}.`}</li>;
          })}
        </ul>
        <h4>Cómo he estado estas cuatro semanas</h4>
        <ul>
          <li>Dormí {horas(media(dias.flatMap((d) => d.dormi ?? [])))} por noche.</li>
          <li>Me moví {cuantos(movidos(dias), 'día', 'días')}: {minutosDe(dias)} minutos en total.</li>
          <li>Peso 70,4 kg. Hace un mes, 71.</li>
        </ul>
        <h4>Lo que quiero preguntar</h4>
        <ul>{preguntas.map((p) => <li key={p} className="aparece">{p}</li>)}</ul>
        <div className="s-pregunta">
          <input ref={campo} value={nueva} onChange={(e) => setNueva(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sumar()} placeholder="Otra pregunta" aria-label="Otra pregunta" enterKeyHint="done" />
          <button type="button" className="boton-icono" onClick={sumar} aria-label="Agregar la pregunta"><Icono nombre="mas" grosor={2.6} /></button>
        </div>
      </div>
    </Hoja>
  );
}

export function HojaEmergencia({ remedios, alCerrar, alImagen }: { remedios: readonly Remedio[]; alCerrar: () => void; alImagen: () => void }) {
  return (
    <Hoja clase="s-sos" titulo="Si hay una emergencia" alCerrar={alCerrar} pie={<button type="button" className="boton boton-suave" onClick={alImagen}><Icono nombre="celular" tamano={20} />Ponerla en la pantalla bloqueada</button>}>
      <div className="s-carne">
        <p><span>Mi sangre es</span><b className="s-sangre">O+</b></p>
        <p><span>Me da alergia</span><b>La penicilina</b></p>
        <p><span>Tomo</span><b>{remedios.map((r) => r.nombre).join(', ')}</b></p>
        <p><span>Mi EPS es</span><b>EPS de ejemplo</b></p>
      </div>
      <a className="boton s-llamar" href="#llamar" onClick={(e) => e.preventDefault()}><Icono nombre="telefono" tamano={22} />Llamar a Mamá</a>
      <a className="boton boton-suave" href="#123" onClick={(e) => e.preventDefault()}><Icono nombre="telefono" tamano={22} />Llamar al 123</a>
      <p className="ayuda">Se guarda como una imagen para que la pongas de fondo: así se puede leer sin desbloquear el celular. Tú decides qué sale.</p>
    </Hoja>
  );
}

export function HojaMeta({ meta, alGuardar, alCerrar }: { meta: number; alGuardar: (m: number) => void; alCerrar: () => void }) {
  const [m, setM] = useState(meta);
  const pasos = useSubir(m, setM, { paso: 10, mide: 8, min: 30, max: 600 });
  return (
    <Hoja titulo="Mi meta de la semana" alCerrar={alCerrar} pie={<button type="button" className="boton" onClick={() => alGuardar(m)}>Guardar</button>}>
      <div className="s-meta" {...pasos.dedo}>
        <button type="button" className="boton-icono" onClick={pasos.menos} aria-label="Diez minutos menos"><Icono nombre="menos" grosor={2.6} /></button>
        <p aria-live="polite"><b>{m}</b> minutos</p>
        <button type="button" className="boton-icono" onClick={pasos.mas} aria-label="Diez minutos más"><Icono nombre="mas" grosor={2.6} /></button>
      </div>
      <p className="suave">La Organización Mundial de la Salud recomienda a los adultos por lo menos 150 minutos de ejercicio moderado a la semana. Si vas a arrancar de cero, puedes empezar con menos.</p>
    </Hoja>
  );
}
