import type { CSSProperties } from 'react';
import { esFiesta } from '../../base/entender';
import { mayuscula, sumarDias } from '../../base/fechas';
import Icono from '../../piezas/Icono';
import { usePlata } from '../../piezas/plata';
import { modulo } from '../catalogo';
import Sello from '../Sello';
import { enRojo, festivo, hojasQueQuedan, nombreDe, puente } from './calendario';
import { useAlmanaque } from './contexto';
import { alPie, laDeEncima, laDelDia, loQueSigue, porDetras } from './cuentas';
import { Cuadrito, Luna, Torta } from './dibujos';
import { luna } from '../luna';
import { aLaHora, cadaCuanto, deDonde, elDia, laHora } from './textos';
import type { Cosa } from './tipos';

interface PropsRenglon {
  cosa: Cosa;
  hoja: string;
  orden?: number;
  /** En la semana, en vez de cambiarla se pasa a otro día. null: esta no se puede. `va` si ya se escogió */
  pasar?: { va: boolean; alTocar: () => void } | null;
}
/** Una cosa de la hoja. Lo escrito a lápiz se tacha de un toque; lo que tiene sello abre el módulo que lo puso. */
export function Renglon({ cosa: c, hoja, orden = 0, pasar }: PropsRenglon) {
  const { hoy, tachar, irA, abrir } = useAlmanaque();
  const { plata } = usePlata();
  const mia = c.de === 'yo';
  const lado = c.hora ? laHora(c.hora) : c.cuanto ? `${c.entra ? '+ ' : ''}${plata(c.cuanto)}` : c.dato;
  const debajo = c.viene ? deDonde(c.viene, hoja, mia, hoy) : c.nota && mayuscula(cadaCuanto(c.nota));
  const dentro = (
    <>
      {c.de !== 'yo' ? <Sello de={c.de} id={c.id} /> : esFiesta(c.que) ? <Torta /> : <Cuadrito />}
      <span className="al-dice">
        <span className="al-que">
          <span>{c.que}</span>
          {debajo && <small>{debajo}</small>}
        </span>
        {lado && <span className="al-lado">{lado}</span>}
      </span>
    </>
  );
  return (
    <li className={mia ? 'al-mia' : 'al-suya'} data-de={c.de} data-hecha={c.hecha || undefined} data-viene={!!c.viene || undefined} data-en-mano={pasar?.va || undefined} style={{ '--n': orden } as CSSProperties}>
      {c.de === 'yo' ? (
        <button type="button" role="checkbox" aria-checked={c.hecha} onClick={() => tachar(c.id, hoja)}>
          {dentro}
        </button>
      ) : (
        <button type="button" onClick={() => irA(c.de as Exclude<Cosa['de'], 'yo'>, c.en)}>
          {dentro}
          <span className="oculto">{c.hecha ? ', ya está' : ''}. Ver en {modulo(c.de).nombre}</span>
        </button>
      )}
      {pasar && (
        <button type="button" className="al-pasar" aria-pressed={pasar.va} aria-label={`Pasar a otro día: ${c.que}`} onClick={pasar.alTocar}>
          Pasar
        </button>
      )}
      {mia && pasar === undefined && (
        <button type="button" className="al-cambiar" onClick={() => abrir({ que: 'anotar', nota: c.id, dia: c.viene || hoja })} aria-label={`Cambiar: ${c.que}`}>
          <Icono nombre="opciones" tamano={22} grosor={2.4} />
        </button>
      )}
    </li>
  );
}

const cuandoEs = (fecha: string, hoy: string) => (fecha === hoy ? 'Hoy' : fecha === sumarDias(hoy, 1) ? 'Mañana' : fecha === sumarDias(hoy, -1) ? 'Ayer' : '');

/** Por delante: la fecha en grande y lo que toca ese día. */
export function Frente({ fecha, cosas, alArrancar }: { fecha: string; cosas: readonly Cosa[]; alArrancar?: () => void }) {
  const { datos, otros, hoy, abrir, verDia } = useAlmanaque();
  const [fiesta, libres, faltan] = [festivo(fecha), puente(fecha), hojasQueQuedan(fecha)];
  const sigue = loQueSigue(datos.notas, fecha);
  return (
    <div className="al-frente" data-rojo={enRojo(fecha) || undefined}>
      <i className="al-huecos" />
      <div className="al-fecha">
        <span className="al-luna-de-hoy">
          <Luna fecha={fecha} />
          {luna(fecha).nombre}
        </span>
        <b className="al-numero">{Number(fecha.slice(8))}</b>
        <span className="al-quedan">
          <b>{faltan}</b>
          {faltan === 1 ? 'hoja le queda al año' : 'hojas le quedan al año'}
        </span>
        <h2>{nombreDe(fecha)}</h2>
        {fiesta ? (
          <p className="al-fiesta">
            {fiesta}
            {libres && libres[1] > fecha && `, con puente hasta el ${nombreDe(libres[1])}`}
          </p>
        ) : (
          <p>{cuandoEs(fecha, hoy)}</p>
        )}
      </div>
      <ul className="al-cosas">
        {cosas.map((c, i) => (
          <Renglon key={c.id} cosa={c} hoja={fecha} orden={i} />
        ))}
        <li className="al-mia al-escribe">
          <button type="button" onClick={() => abrir({ que: 'anotar', dia: fecha < hoy ? laDelDia(datos, hoy) : fecha })}>
            <Icono nombre="lapiz" tamano={20} grosor={2.2} />
            <span className="al-que">{cosas.length ? 'Escribe algo más' : 'Nada todavía. Escribe algo'}</span>
          </button>
        </li>
      </ul>
      <footer className="al-pie">
        <p>{alPie(datos, otros, fecha, hoy)}</p>
        {alArrancar && (
          <button type="button" className="al-arrancar" onClick={alArrancar}>
            {laDeEncima(datos, hoy) < sumarDias(hoy, -1) ? 'Arrancarlas' : 'Arrancar la hoja'}
          </button>
        )}
      </footer>
      {sigue && (
        <button type="button" className="al-esquina" onClick={() => verDia(sigue)} aria-label={`Lo que sigue: ${elDia(sigue, hoy)}`}>
          <span>{Number(sigue.slice(8))}</span>
        </button>
      )}
    </div>
  );
}

/** Por detrás: lo que pasó ese día, contado por los otros módulos. El número se transparenta. */
export function Respaldo({ fecha }: { fecha: string }) {
  const { datos, otros, hoy, tachar, irA } = useAlmanaque();
  const lineas = porDetras(datos, otros, fecha, usePlata().plata);
  return (
    <div className="al-respaldo">
      <b className="al-transparenta" aria-hidden="true">
        {Number(fecha.slice(8))}
      </b>
      <h2>
        {mayuscula(elDia(fecha, hoy))}
        {fecha === hoy ? ' va así' : ' fue así'}
      </h2>
      {lineas.length ? (
        <ul className="al-cosas">
          {lineas.map(({ id, de, dice, hecha, en }) =>
            de === 'yo' ? (
              <li key={id} className="al-mia" data-hecha={hecha || undefined}>
                <button type="button" role="checkbox" aria-checked={!!hecha} onClick={() => tachar(id, fecha)}>
                  {esFiesta(dice) ? <Torta /> : <Cuadrito />}
                  <span className="al-que">{dice}</span>
                </button>
              </li>
            ) : (
              <li key={id} className="al-suya" data-de={de}>
                <button type="button" onClick={() => irA(de, en)}>
                  <Sello de={de} id={id} />
                  <span className="al-que">{dice}</span>
                  <span className="oculto">. Ver en {modulo(de).nombre}</span>
                </button>
              </li>
            ),
          )}
        </ul>
      ) : (
        <p className="al-nada">De ese día no quedó nada anotado.</p>
      )}
    </div>
  );
}

/** Lo mismo que dice la hoja en grande, para leerlo en voz alta: «viernes 25, Navidad». */
export const enVozAlta = (fecha: string) => [`${nombreDe(fecha)} ${Number(fecha.slice(8))}`, festivo(fecha)].filter(Boolean).join(', ');
/** 'Hoy a las 3:00 p. m.' */
export const cuandoToca = (fecha: string, hora: string, hoy: string) => `${mayuscula(elDia(fecha, hoy))}${hora && ` ${aLaHora(hora)}`}`;
