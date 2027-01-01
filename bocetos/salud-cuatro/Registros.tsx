/* Registros: escribir a mano lo que se hizo y, si hay una meta de peso, las medidas del cuerpo. Debajo, el cuaderno: día por día. */
import { useEffect, useRef, useState } from 'react';
import { mayuscula, sumarDias } from '../../src/base/fechas';
import { enLista } from '../../src/base/formato';
import Icono from '../../src/piezas/Icono';
import { useSalud } from '../../src/modulos/salud/contexto';
import { cifra, diaMes } from '../../src/modulos/salud/cuentas';
import { Haciendo } from '../../src/modulos/salud/Hechos';
import { QUE } from '../../src/modulos/salud/ques';
import { dia } from '../../src/modulos/salud/textos';
import { ZONAS } from '../../src/modulos/salud/tipos';
import { comoVan, lasZonas, ZONA } from '../../src/modulos/salud/zonas';
import { entender, type Dicho } from './entender';
import { useMeta } from './nada';

/** Lo que la app de hoy no guarda: el nombre que le puso la persona, y las series. */
export type Suyos = Record<string, { nombre: string; detalle: string }>;
interface Props { suyos: Suyos; guardar: (l: Dicho[]) => void; enfoca: number; noSePuede: (t: string) => void }

const cuanto = (x: { min: number; detalle: string }) => [x.min ? `${x.min} min` : '', x.detalle].filter(Boolean).join(' · ');
const CADA_VEZ = 7;

export default function Registros({ suyos, guardar, enfoca, noSePuede }: Props) {
  const { datos, hoy, abrir, ir } = useSalud();
  const quiere = useMeta();
  const [texto, setTexto] = useState('');
  const [dias, setDias] = useState(CADA_VEZ);
  const campo = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (enfoca) campo.current?.focus(); }, [enfoca]);
  const dichos = entender(texto, hoy);
  const van = comoVan(datos.cuerpo);
  const zonas = quiere ? lasZonas(datos.zonas, quiere, datos.cuerpo) : [];
  const fechas = [...new Set([...datos.movs, ...datos.cuerpo].map((x) => x.fecha))].filter((f) => f <= hoy).sort().reverse();
  const listo = () => { guardar(dichos); setTexto(''); campo.current?.blur(); };
  return (
    <>
      <form className="rg-escribe" onSubmit={(e) => { e.preventDefault(); if (dichos.length) listo(); }}>
        <label className="sa-pregunta" htmlFor="rg-campo">¿Qué ejercicio hiciste?</label>
        <textarea id="rg-campo" ref={campo} rows={2} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Caminé 40 minutos, sentadillas 3 de 12" autoCapitalize="sentences" />
        {texto.trim() ? (
          <div aria-live="polite">
            {dichos.length ? (
              <ul className="rg-entendi">
                {dichos.map((d, i) => (
                  <li key={i}>
                    {d.es === 'ejercicio' ? <Haciendo que={d.que} cuadro={[0.95, 1.3]} /> : <span className="rg-cinta" aria-hidden="true" />}
                    <span><strong>{d.es === 'ejercicio' ? d.nombre : ZONA[d.zona].titulo}</strong>{mayuscula(dia(d.fecha, hoy))}</span>
                    <b>{d.es === 'ejercicio' ? cuanto(d) || '¿Cuánto?' : `${cifra(d.cm)} cm`}</b>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="sa-bajo">Dime cuánto fue: minutos, series o kilómetros.</p>
            )}
            <button type="submit" className="boton" disabled={!dichos.length}>Guardar</button>
          </div>
        ) : (
          <p className="sa-bajo">Escribe como hablas. Si no fue hoy, di qué día.</p>
        )}
      </form>

      <section className="sa-parte rg-cuerpo">
        <h3>Tus medidas</h3>
        {quiere ? (
          <>
            <p className="sa-bajo">Tu meta es {quiere} de peso. Toca una para medirla.</p>
            <ul>
              {ZONAS.filter((z) => zonas.includes(z)).map((z) => (
                <li key={z}>
                  <button type="button" onClick={() => abrir({ que: 'zona', zona: z })}>
                    <span>{ZONA[z].titulo}</span>
                    {van[z] ? <><i>{dia(van[z].ahora.fecha, hoy)}</i><b>{cifra(van[z].ahora.cm)} <small>cm</small></b></> : <b className="rg-sin">Medir</b>}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="enlace" onClick={() => ir('cuerpo')}>Ver cuánto han cambiado</button>
          </>
        ) : (
          <div className="so-renglon">
            <p>Si pones una meta de peso, aquí anotas las medidas de tu cuerpo.</p>
            <button type="button" className="enlace" onClick={() => noSePuede('Aquí se abre la meta de peso. Pruébalo con «Con meta», arriba')}>Poner meta</button>
          </div>
        )}
      </section>

      <section className="sa-parte rg-cuaderno">
        <h3>Lo que has anotado</h3>
        {fechas.slice(0, dias).map((f) => {
          const midio = datos.cuerpo.find((c) => c.fecha === f);
          const suyas = midio ? ZONAS.filter((z) => midio[z]) : [];
          return (
            <div key={f} className="rg-dia">
              <h4>{f === hoy ? 'Hoy' : f === sumarDias(hoy, -1) ? 'Ayer' : mayuscula(dia(f, hoy))}{f > sumarDias(hoy, -7) && f < sumarDias(hoy, -1) && <span> {diaMes(f)}</span>}</h4>
              <ul>
                {datos.movs.filter((m) => m.fecha === f).toReversed().map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => abrir({ que: 'anotar', id: m.id })}>
                      <Haciendo que={m.que} cuadro={[0.95, 1.3]} />
                      <strong>{suyos[m.id]?.nombre ?? QUE[m.que].nombre}</strong>
                      <b>{cuanto({ min: m.min, detalle: suyos[m.id]?.detalle ?? '' }) || '¿Cuánto?'}</b>
                    </button>
                  </li>
                ))}
                {suyas.length > 0 && (
                  <li>
                    <button type="button" onClick={() => ir('cuerpo')}>
                      <span className="rg-cinta" aria-hidden="true" />
                      <strong>Medidas</strong>
                      <b>{enLista(suyas.map((z) => `${ZONA[z].titulo.toLowerCase()} ${cifra(midio![z]!)}`))}</b>
                    </button>
                  </li>
                )}
              </ul>
            </div>
          );
        })}
        {fechas.length > dias && <button type="button" className="boton boton-suave" onClick={() => setDias(dias + 14)}>Ver más días</button>}
      </section>

      <div className="so-puertas rg-otras">
        <button type="button" className="so-ir" onClick={() => noSePuede('El cronómetro queda igual que hoy')}>
          <Icono nombre="cronometro" /><span><strong>Cronómetro</strong>Para contar mientras lo haces</span><Icono nombre="adelante" tamano={18} grosor={2.4} />
        </button>
        <button type="button" className="so-ir" onClick={() => ir('medir')}>
          <Icono nombre="salud" /><span><strong>Pulso y fuerza</strong>Una vez al mes</span><Icono nombre="adelante" tamano={18} grosor={2.4} />
        </button>
      </div>
    </>
  );
}
