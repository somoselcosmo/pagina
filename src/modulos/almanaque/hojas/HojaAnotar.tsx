import { useRef, useState, type ReactNode } from 'react';
import { entender } from '../../../base/entender';
import { diasEntre, mayuscula, mesCorto, mesDe, MESES, sumarDias } from '../../../base/fechas';
import { enLista, limpiar } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import Pie from '../../../piezas/Pie';
import Segmento from '../../../piezas/Segmento';
import { DIAS, diaSemana, enRojo, nombreDe } from '../calendario';
import { corregir, enLimpio, hastaAhi, nuevaNota, ponerNota, quitarNota, quitarVez, type Escrita } from '../cambios';
import { useAlmanaque, type Borrador, type Toque } from '../contexto';
import { deLaHoja, laDeEncima } from '../cuentas';
import { aLaHora, cadaCuanto, cosas as cuantasCosas, elDia, laHora } from '../textos';
import { LARGO, type Repite } from '../tipos';

const VUELVE: [Repite | '', string][] = [
  ['', 'Una vez'],
  ['dia', 'Cada día'],
  ['semana', 'Cada semana'],
  ['dos', 'Cada dos semanas'],
  ['mes', 'Cada mes'],
  ['ano', 'Cada año'],
];
/** Con la fecha y la hora que se le quitan, lo escrito es más largo que lo que queda. */
const LARGO_ESCRITO = LARGO.que + 40;

/** 'Hoy', 'Mañana', 'Jueves 31' o 'Sábado 16 de enero' */
const enPastilla = (f: string, hoy: string) => {
  const van = diasEntre(hoy, f);
  if (Math.abs(van) < 2) return mayuscula(elDia(f, hoy));
  return mayuscula(`${nombreDe(f)} ${Number(f.slice(8))}${mesDe(f) === mesDe(hoy) ? '' : ` de ${MESES[Number(f.slice(5, 7)) - 1]}`}`);
};

const Pastilla = ({ puesta, alTocar, children }: { puesta: boolean; alTocar: () => void; children: ReactNode }) => (
  <button type="button" className="al-pastilla" aria-pressed={puesta} onClick={alTocar}>
    {children}
  </button>
);

interface Props {
  /** El día que se estaba viendo o, de una nota, la vez que se tocó */
  dia: string;
  nota?: string;
  borrador?: Borrador;
  alCerrar: () => void;
}

/** Se escribe como se habla, y se va viendo en qué hoja cae y a qué hora. También sirve para cambiar lo que ya está escrito. */
export default function HojaAnotar({ dia, nota: id, borrador, alCerrar }: Props) {
  const { datos, otros, hoy, vista, verDia, dejar, cambiar } = useAlmanaque();
  const [nota] = useState(() => datos.notas.find((n) => n.id === id));
  const [texto, setTexto] = useState(borrador?.texto ?? nota?.que ?? '');
  const [toque, setToque] = useState<Toque>(borrador?.toque ?? {});
  const [literal, setLiteral] = useState(borrador?.literal ?? false);
  const [solo, setSolo] = useState<'solo' | 'todas'>('todas');
  const [falta, setFalta] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);

  // Lo que ya estaba escrito no se vuelve a entender hasta que se cambie: «Pagar lo del mes» se queda así.
  const leer = (t: string) => (literal || t === nota?.que ? { que: limpiar(t) } : entender(t, hoy));
  const e = leer(texto);
  const escribir = (t: string) => {
    const nuevo = leer(t);
    // Lo que se escogió con el dedo se queda, a no ser que lo escrito diga ahora otra cosa.
    setToque((q) => ({
      ...(nuevo.fecha === e.fecha && { fecha: q.fecha }),
      ...(nuevo.hora === e.hora && { hora: q.hora }),
      ...(nuevo.repite === e.repite && nuevo.dias?.join() === e.dias?.join() && { repite: q.repite, dias: q.dias }),
    }));
    setTexto(t);
  };

  const aparte = !!nota?.repite && solo === 'solo';
  const repite = aparte ? '' : (toque.repite ?? e.repite ?? nota?.repite ?? '');
  const deAntes = nota?.repite === repite && nota.dias.length ? nota.dias : undefined;
  const pedida = toque.fecha ?? e.fecha ?? dia;
  const x: Escrita = enLimpio({ que: e.que, fecha: pedida, hora: toque.hora ?? e.hora ?? nota?.hora ?? '', repite, dias: toque.dias ?? (toque.repite === undefined ? e.dias : undefined) ?? deAntes ?? [diaSemana(pedida)] });

  const conToque = Object.values(toque).some((v) => v !== undefined);
  const aMedias = !!limpiar(texto) && (conToque || literal || texto !== (nota?.que ?? ''));
  const cerrar = () => {
    if (aMedias) dejar({ que: 'anotar', dia, nota: id, borrador: { texto, toque, literal } });
    alCerrar();
  };

  const escogerDia = (fecha: string) => setToque((q) => ({ ...q, fecha, ...(repite === 'semana' && x.dias.length === 1 && { repite, dias: [diaSemana(fecha)] }) }));
  const cambiarDia = (d: number) => {
    const dias = x.dias.includes(d) ? x.dias.filter((y) => y !== d) : [...x.dias, d].sort();
    if (dias.length) setToque((q) => ({ ...q, repite: 'semana', dias }));
  };

  const guardar = async () => {
    if (!x.que) {
      setFalta(true);
      return campo.current?.focus();
    }
    const quedo = x.repite ? cadaCuanto(x) : `para ${elDia(x.fecha, hoy)}`;
    const ok = nota ? await cambiar((d) => corregir(d, nota.id, x, dia, aparte), 'Quedó corregido') : await cambiar((d) => ponerNota(d, nuevaNota(x)), `Quedó ${quedo}`);
    if (!ok) return;
    alCerrar();
    if (vista === 'hoja') verDia(x.fecha);
  };
  const borrar = async () => {
    const n = nota!;
    if (await cambiar((d) => (!n.repite ? quitarNota(d, n.id) : aparte ? quitarVez(d, n.id, dia) : hastaAhi(d, n.id, dia)), `Se borró: ${n.que}`)) alCerrar();
  };

  const manana = sumarDias(hoy, 1);
  const sabado = sumarDias(hoy, (5 - diaSemana(hoy) + 7) % 7 || 7);
  const cerca = [hoy, manana, ...(sabado === manana ? [] : [sabado])];
  const hay = deLaHoja(datos, otros, x.fecha, hoy).filter((c) => c.id !== id && !c.hecha);
  const encima = laDeEncima(datos, hoy);
  const sobra = !literal && e.que !== limpiar(texto) && !!e.que;
  return (
    <Hoja
      titulo={nota ? 'Cambiar' : 'Anotar'}
      subtitulo={nota ? undefined : 'Escríbelo como lo dirías'}
      clase="modulo-almanaque al-anotar"
      alCerrar={cerrar}
      aMedias={aMedias}
      foco={nota || borrador ? undefined : campo}
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={nota && { etiqueta: 'Borrar', accion: borrar }} />}
    >
      <div className="campo">
        <div className="al-papel">
          <textarea
            ref={campo}
            rows={2}
            value={texto}
            maxLength={LARGO_ESCRITO}
            onChange={(ev) => escribir(ev.target.value.replace(/\n/g, ' '))}
            onKeyDown={(ev) => {
              if (ev.key !== 'Enter') return;
              ev.preventDefault();
              ev.currentTarget.blur();
            }}
            placeholder="Odontólogo el jueves a las 3"
            aria-label="Qué vas a anotar"
            aria-invalid={falta && !x.que}
            autoComplete="off"
            autoCapitalize="sentences"
            enterKeyHint="done"
          />
          <div className="al-chiquita" data-rojo={enRojo(x.fecha) || undefined} key={x.fecha} aria-hidden="true">
            <small>{mesCorto(mesDe(x.fecha))}</small>
            <b>{Number(x.fecha.slice(8))}</b>
            <span>{nombreDe(x.fecha)}</span>
          </div>
        </div>
        {falta && !x.que ? (
          <p className="error" role="alert">
            Escribe qué hay que hacer.
          </p>
        ) : (
          <p className="al-entendi" aria-live="polite">
            {x.que ? (
              <>
                Queda <b>{x.que}</b>, {elDia(x.fecha, hoy)}
                {x.hora && ` ${aLaHora(x.hora)}`}
                {x.repite && `, ${cadaCuanto(x)}`}
                {(!x.hora || x.repite) && '.'}
              </>
            ) : (
              'Aquí ves cómo queda.'
            )}
            {(sobra || literal) && (
              <button type="button" className="enlace" onClick={() => setLiteral(!literal)}>
                {literal ? 'Sacarle el día y la hora' : 'Dejarlo como lo escribí'}
              </button>
            )}
          </p>
        )}
      </div>
      {nota?.repite && (
        <Segmento
          etiqueta="Qué se cambia"
          opciones={[
            { valor: 'solo', texto: 'Solo la de este día' },
            { valor: 'todas', texto: 'De aquí en adelante' },
          ]}
          valor={solo}
          alCambiar={setSolo}
        />
      )}
      <div>
        <h3>¿Qué día?</h3>
        <div className="al-pastillas" role="group" aria-label="Qué día">
          {cerca.map((f) => (
            <Pastilla key={f} puesta={x.fecha === f} alTocar={() => escogerDia(f)}>
              {f === sabado && f !== manana ? 'El sábado' : enPastilla(f, hoy)}
            </Pastilla>
          ))}
          {!cerca.includes(x.fecha) && (
            <Pastilla puesta alTocar={() => {}}>
              {enPastilla(x.fecha, hoy)}
            </Pastilla>
          )}
          <label className="al-pastilla al-con-campo">
            <Icono nombre="calendario" tamano={18} grosor={2.2} />
            Otro día
            <input type="date" value={x.fecha} min={encima < hoy ? encima : hoy} onChange={(ev) => ev.target.value && escogerDia(ev.target.value)} aria-label="Otro día" />
          </label>
        </div>
        {hay.length > 0 && (
          <p className="suave al-hay">
            Ese día ya hay {cuantasCosas(hay.length)}: {hay.length > 3 ? `${hay.slice(0, 2).map((c) => c.que).join(', ')} y ${hay.length - 2} más` : enLista(hay.map((c) => c.que))}.
          </p>
        )}
      </div>
      <div>
        <h3>¿A qué hora?</h3>
        <div className="al-pastillas" role="group" aria-label="A qué hora">
          <Pastilla puesta={!x.hora} alTocar={() => setToque((q) => ({ ...q, hora: '' }))}>
            Sin hora
          </Pastilla>
          <label className="al-pastilla al-con-campo" data-puesta={!!x.hora || undefined}>
            <Icono nombre="reloj" tamano={18} grosor={2.2} />
            {x.hora ? laHora(x.hora) : 'Ponerle hora'}
            <input type="time" value={x.hora} onChange={(ev) => setToque((q) => ({ ...q, hora: ev.target.value }))} aria-label="Ponerle hora" />
          </label>
        </div>
      </div>
      {!aparte && (
        <div>
          <h3>¿Se repite?</h3>
          <div className="al-pastillas" role="group" aria-label="Cada cuánto se repite">
            {VUELVE.map(([r, t]) => (
              <Pastilla key={t} puesta={x.repite === r} alTocar={() => setToque((q) => ({ ...q, repite: r, dias: undefined }))}>
                {t}
              </Pastilla>
            ))}
          </div>
          {x.repite === 'semana' && (
            <div className="al-siete" role="group" aria-label="Qué días de la semana">
              {DIAS.map((d, i) => (
                <button type="button" key={d} aria-pressed={x.dias.includes(i)} aria-label={d} onClick={() => cambiarDia(i)}>
                  <span>{d[0].toUpperCase()}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </Hoja>
  );
}
