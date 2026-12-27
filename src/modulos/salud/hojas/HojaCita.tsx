import { useId, useRef, useState } from 'react';
import { ajustes } from '../../../base/ajustes';
import { useCajon } from '../../../base/cajon';
import { aLaHora, elDia } from '../../../base/cuando';
import { entender } from '../../../base/entender';
import { fechaCorta } from '../../../base/fechas';
import { limpiar, nuevoId } from '../../../base/formato';
import { CampoFecha, CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { borrarCita, ponerCita } from '../cambios';
import { conPunto, enMayuscula } from '../consulta';
import { useSalud, type CitaAMedias } from '../contexto';
import { LARGO } from '../tipos';

/** Con el día y la hora que se le quitan, lo escrito es más largo que lo que queda. */
const LARGO_ESCRITO = LARGO.que + 40;
/** 'mañana, 28 de diciembre' o 'el jueves, 31 de diciembre' */
const queDia = (f: string, hoy: string) => {
  const [cerca, lejos] = [elDia(f, hoy), fechaCorta(f, hoy)];
  return cerca.includes(lejos) ? cerca : `${cerca.replace(/ \d+$/, '')}, ${lejos}`;
};

/** Una cita: se escribe como se dice, y se va viendo cómo queda. El día y la hora también se escogen con el dedo. */
export default function HojaCita({ id, borrador, alCerrar }: { id?: string; borrador?: CitaAMedias; alCerrar: () => void }) {
  const { datos, hoy, cambiar, dejar } = useSalud();
  const conAlmanaque = useCajon(ajustes).modulos.includes('almanaque');
  const [era] = useState(() => datos.citas.find((c) => c.id === id));
  const [primero] = useState<CitaAMedias>(() => ({ texto: era?.que ?? '', donde: era?.donde ?? '' }));
  const [x, setX] = useState(borrador ?? primero);
  const [falta, setFalta] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const deLaHora = useId();

  // Lo que ya estaba guardado no se vuelve a entender hasta que se cambie: «Control del 8» se queda así.
  const leer = (t: string) => (t === era?.que ? { que: t } : entender(t, hoy));
  const e = leer(x.texto);
  const que = enMayuscula(e.que).slice(0, LARGO.que);
  const fecha = x.fecha ?? e.fecha ?? era?.fecha ?? '';
  const hora = x.hora ?? e.hora ?? era?.hora ?? '';
  const escribir = (texto: string) => {
    const nuevo = leer(texto);
    // Lo que se escogió con el dedo se queda, a no ser que lo escrito diga ahora otra cosa.
    setX((y) => ({ texto, donde: y.donde, ...(nuevo.fecha === e.fecha && y.fecha !== undefined && { fecha: y.fecha }), ...(nuevo.hora === e.hora && y.hora !== undefined && { hora: y.hora }) }));
  };

  const aMedias = JSON.stringify(x) !== JSON.stringify(primero);
  const cerrar = () => {
    if (aMedias) dejar({ que: 'cita', id, borrador: x });
    alCerrar();
  };
  const guardar = async () => {
    if (!que || !fecha) {
      setFalta(true);
      if (!que) campo.current?.focus();
      return;
    }
    const cita = { que, fecha, hora, donde: enMayuscula(limpiar(x.donde)) };
    if (await cambiar((d) => ponerCita(d, era?.id ?? nuevoId(), cita), era ? 'Quedó cambiada' : conAlmanaque && fecha >= hoy ? 'Cita anotada. Sale también en El almanaque' : 'Cita anotada')) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => borrarCita(d, era!.id), 'La cita se borró')) alCerrar();
  };
  return (
    <Hoja
      titulo={era ? 'Cambiar la cita' : 'Una cita'}
      clase="modulo-salud sa-letra"
      alCerrar={cerrar}
      aMedias={aMedias}
      foco={era || borrador ? undefined : campo}
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={era && { etiqueta: 'Borrar la cita', accion: quitar }} />}
    >
      <CampoTexto etiqueta="Con quién y cuándo" campo={campo} valor={x.texto} alCambiar={escribir} maximo={LARGO_ESCRITO} ejemplo="Odontología el jueves a las 3" error={falta && !que ? 'Escribe con quién es.' : undefined} />
      <p className="sa-como" aria-live="polite">
        {que && fecha ? (
          <>
            <b>{que}</b>, {conPunto(queDia(fecha, hoy) + (hora && `, ${aLaHora(hora)}`))}
            {e.repite && ' Queda solo esta vez: las citas no se repiten.'}
          </>
        ) : que ? (
          'Falta el día. Escríbelo ahí mismo, o escógelo aquí abajo.'
        ) : (
          'Escríbelo como lo dirías. Aquí ves cómo queda.'
        )}
      </p>
      <div className="sa-dia-y-hora">
        <CampoFecha etiqueta="El día" valor={fecha} alCambiar={(f) => setX((y) => ({ ...y, fecha: f }))} error={falta && !fecha ? 'Falta el día.' : undefined} obligatoria />
        <div className="campo">
          <label htmlFor={deLaHora}>La hora</label>
          <input id={deLaHora} type="time" value={hora} onChange={(ev) => setX((y) => ({ ...y, hora: ev.target.value }))} />
        </div>
      </div>
      <CampoTexto etiqueta="Dónde" valor={x.donde} alCambiar={(donde) => setX((y) => ({ ...y, donde }))} maximo={LARGO.donde} ejemplo="Consultorio 204" />
    </Hoja>
  );
}
