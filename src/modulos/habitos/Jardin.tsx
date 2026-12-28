import { useMemo, useState } from 'react';
import { fechaCorta, MESES, mesDe, mayuscula, sumarMeses } from '../../base/fechas';
import { porciento } from '../../base/formato';
import { useLoVisto } from '../../base/movimiento';
import Cifra from '../../piezas/Cifra';
import Icono from '../../piezas/Icono';
import Matera from '../dibujos/Matera';
import { useHabitos } from './contexto';
import { delDia, materaDelMes, repisa, todoListo, type UnMes } from './cuentas';
import { laMasAlta, materaDe, materaPasada, pinturaDe } from './flores';
import { activos, grietasDe, grietasDelMes, seRego } from './losHuecos';
import { Aro } from './Huecos';

/** Contenta si ese mes se cumplió más de la mitad. */
export const caraDe = (parte: number) => (parte >= 0.6 ? 'feliz' : 'bien');
const elMes = (mes: string) => MESES[Number(mes.slice(5)) - 1];

/** Cuántas materas se dibujan antes de pedir las demás: tres años. */
const DE_UNA = 36;

/** La matera de este mes, y las de antes en la repisa. */
export default function Jardin() {
  const { datos, hoy, abrir } = useHabitos();
  const mes = mesDe(hoy);
  const { parte } = materaDelMes(datos, mes, hoy);
  const iba = useLoVisto('habitos.mes', parte, 0);
  const alta = laMasAlta(datos, hoy);
  const dejando = activos(datos.huecos).length > 0;
  const [seHaRegado, seRegoAntes] = [seRego(datos.huecos, mes), seRego(datos.huecos, sumarMeses(mes, -1))];
  const dejados = datos.huecos.filter((h) => h.dejado);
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
          <Matera flores={materaDe(datos, hoy, hoy)} grietas={grietasDe(datos.huecos, hoy, hoy)} parte={parte} desde={iba} cara={!hay ? 'dormido' : todoListo(delDia(datos, hoy, hoy)) ? 'feliz' : 'bien'} />
        </div>
        {(alta || dejando) && (
          <div className="h-alta">
            {alta && (
              <p>
                La flor más alta es <b>{alta.h.nombre}</b>: {alta.hechos} de {alta.tocaban} {alta.en === 'dias' ? 'días' : 'veces'}.
              </p>
            )}
            {dejando && (
              <p>
                {seHaRegado ? `Se ha regado ${seHaRegado === 1 ? 'un día' : `${seHaRegado} días`}` : 'No se ha regado ni un día'}
                {seRegoAntes > 0 && `. En ${elMes(sumarMeses(mes, -1))} ${seRegoAntes === 1 ? 'fue uno' : `fueron ${seRegoAntes}`}`}.
              </p>
            )}
          </div>
        )}
      </section>

      {dejados.length > 0 && (
        <section className="seccion">
          <div className="seccion-cabeza">
            <h2>Lo que ya dejé</h2>
          </div>
          <ul className="tarjeta h-lista">
            {dejados.map((h) => (
              <li className="h-renglon" key={h.id}>
                <button type="button" className="h-marca" onClick={() => abrir({ que: 'hueco', id: h.id })}>
                  <Aro nombre={h.nombre} sello={1} />
                  <span className="fila-texto">
                    <span className="fila-titulo">{h.nombre}</span>
                    <span className="fila-nota">{h.dejado === hoy ? 'Desde hoy' : `El ${fechaCorta(h.dejado, hoy)}`}</span>
                  </span>
                  <Icono nombre="adelante" tamano={20} />
                </button>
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
                    <Matera flores={materaPasada(m, hoy)} grietas={grietasDelMes(datos.huecos, m.mes, hoy)} cara={caraDe(m.parte)} {...pinturaDe(m.mes)} />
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
