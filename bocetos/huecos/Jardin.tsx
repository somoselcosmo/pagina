/* Copia de src/modulos/habitos/Jardin.tsx con las grietas: solo para el boceto. */
import { useMemo, useState } from 'react';
import { fechaCorta, MESES, mesDe, mayuscula, sumarMeses } from '../../src/base/fechas';
import { porciento } from '../../src/base/formato';
import { useLoVisto } from '../../src/base/movimiento';
import Cifra from '../../src/piezas/Cifra';
import Matera from '../../src/modulos/dibujos/Matera';
import { useHabitos } from '../../src/modulos/habitos/contexto';
import { delDia, materaDelMes, repisa, todoListo, type UnMes } from '../../src/modulos/habitos/cuentas';
import { laMasAlta, materaDe, materaPasada, pinturaDe } from '../../src/modulos/habitos/flores';

import { Aro } from './Hueco';
import ConGrietas, { lasDelDia, lasDelMes } from './Grietas';
import { activos, seRego, type Hueco } from './huecos';

/** Contenta si ese mes se cumplió más de la mitad. */
export const caraDe = (parte: number) => (parte >= 0.6 ? 'feliz' : 'bien');
const elMes = (mes: string) => MESES[Number(mes.slice(5)) - 1];

/** Cuántas materas se dibujan antes de pedir las demás: tres años. */
const DE_UNA = 36;

/** La matera de este mes, y las de antes en la repisa. */
export default function Jardin({ huecos }: { huecos: readonly Hueco[] }) {
  const { datos, hoy, abrir } = useHabitos();
  const mes = mesDe(hoy);
  const { parte } = materaDelMes(datos, mes, hoy);
  const iba = useLoVisto('habitos.mes', parte, 0);
  const alta = laMasAlta(datos, hoy);
  const pasadas = useMemo(() => repisa(datos, hoy), [datos, hoy]);
  const [todas, setTodas] = useState(false);
  const aLaVista = todas ? pasadas : pasadas.slice(0, DE_UNA);
  const anos = [...new Set(aLaVista.map((m) => m.mes.slice(0, 4)))];
  const hay = datos.habitos.some((h) => !h.hasta);
  return (
    <>
      <section className="tarjeta h-frente h-creciendo" aria-label="La matera de este mes">
        <div className="h-frente-texto">
          {hay ? (
            <>
              <p className="suave">En {elMes(mes)} has cumplido</p>
              <Cifra valor={Math.round(parte * 100)} escribir={(n) => `${n} %`} tope="2.375rem" />
              <p className="suave">El primero de {elMes(sumarMeses(mes, 1))} pasa a la repisa y siembras otra.</p>
            </>
          ) : (
            <>
              <h2>La matera está vacía</h2>
              <p className="suave">Toca «Nuevo» y siembra algo que quieras hacer.</p>
            </>
          )}
        </div>
        <div>
          <ConGrietas de={lasDelDia(huecos, hoy, hoy)}>
            <Matera flores={materaDe(datos, hoy, hoy)} parte={parte} desde={iba} cara={!hay ? 'dormido' : todoListo(delDia(datos, hoy, hoy)) ? 'feliz' : 'bien'} />
          </ConGrietas>
        </div>
        {alta && (
          <p className="h-alta">
            La flor más alta es <b>{alta.h.nombre}</b>: {alta.hechos} de {alta.tocaban} {alta.en === 'dias' ? 'días' : 'veces'}.
            {activos(huecos).length > 0 && <Regado huecos={huecos} mes={mes} />}
          </p>
        )}
      </section>

      {huecos.some((h) => h.dejado) && (
        <section className="seccion">
          <div className="seccion-cabeza">
            <h2>Lo que ya dejé</h2>
          </div>
          <ul className="tarjeta h-lista">
            {huecos.filter((h) => h.dejado).map((h) => (
              <li className="h-renglon" key={h.id}>
                <span className="h-marca">
                  <Aro nombre={h.nombre} va={1} />
                  <span className="fila-texto">
                    <span className="fila-titulo">{h.nombre}</span>
                    <span className="fila-nota">{h.dejado === hoy ? 'Sellada hoy' : `Sellada el ${fechaCorta(h.dejado, hoy)}`}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {anos.map((ano, i) => (
        <section className="seccion" key={ano}>
          <div className="seccion-cabeza">
            <h2>{i ? `En ${ano}` : 'Mi repisa'}</h2>
            {!i && <span className="suave h-ano">{ano}</span>}
          </div>
          <div className="tarjeta h-repisas">
            {deATres(aLaVista.filter((m) => m.mes.startsWith(ano))).map((l) => (
              <div className="h-repisa" key={l[0].mes}>
                {l.map((m) => (
                  <button type="button" key={m.mes} onClick={() => abrir({ que: 'mes', mes: m.mes })}>
                    <ConGrietas de={lasDelMes(huecos, m.mes, hoy)}>
                      <Matera flores={materaPasada(m, hoy)} cara={caraDe(m.parte)} {...pinturaDe(m.mes)} />
                    </ConGrietas>
                    <span>{mayuscula(elMes(m.mes))}</span>
                    <em>{porciento(m.parte)}</em>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </section>
      ))}
      {pasadas.length > aLaVista.length && (
        <button type="button" className="boton boton-suave h-ver-todas" onClick={() => setTodas(true)}>
          Ver las de antes
        </button>
      )}

      {!pasadas.length && hay && (
        <section className="seccion">
          <div className="seccion-cabeza">
            <h2>Mi repisa</h2>
          </div>
          <div className="tarjeta h-repisas h-vacia">
            <div className="h-repisa" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <span key={n}>
                  <i />
                  {mayuscula(elMes(sumarMeses(mes, n - 1)))}
                </span>
              ))}
            </div>
            <p className="suave">Aquí van quedando tus materas, una por cada mes.</p>
          </div>
        </section>
      )}
    </>
  );
}

const deATres = (l: UnMes[]): UnMes[][] => Array.from({ length: Math.ceil(l.length / 3) }, (_, i) => l.slice(i * 3, i * 3 + 3));

/** En cuántos días de este mes se regó, y en cuántos del pasado. */
function Regado({ huecos, mes }: { huecos: readonly Hueco[]; mes: string }) {
  const [van, eran] = [seRego(huecos, mes), seRego(huecos, sumarMeses(mes, -1))];
  return (
    <span className="hu-regado">
      {van ? `Se ha regado ${van === 1 ? 'un día' : `${van} días`}` : 'No se ha regado ni un día'}
      {eran > 0 && `. En ${elMes(sumarMeses(mes, -1))} fueron ${eran}`}.
    </span>
  );
}
