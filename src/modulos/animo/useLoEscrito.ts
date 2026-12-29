import { useCallback, useEffect, useRef, useState } from 'react';
import { useAviso, useGuardar } from '../../piezas/avisos';
import { escribir } from './cambios';
import { animo } from './datos';
import { enLimpio } from './delDiario';

/** Lo que se espera después de la última letra: guardar en cada una gastaría batería. */
const ESPERA_MS = 500;
/** Lo que todavía no ha quedado guardado, por día. Si no se pudo guardar, sigue aquí al volver a esa hoja. */
const porGuardar = new Map<string, string>();

/**
 * La hoja de un día, que se guarda sola: al dejar de escribir, al pasar a otra parte y al salir de la app.
 * Va en un componente con `key={fecha}`.
 */
export function useLoEscrito(fecha: string, guardado: string) {
  const guardar = useGuardar({ seguidos: true });
  const avisar = useAviso();
  const [texto, setTexto] = useState(() => porGuardar.get(fecha) ?? guardado);
  const [quedo, setQuedo] = useState(false);
  const reloj = useRef(0);
  /** Lo más que hubo en la hoja desde que se empezó a escribir: es lo que vuelve si se borra toda */
  const habia = useRef(texto);

  const yaMismo = useCallback(async () => {
    clearTimeout(reloj.current);
    const dice = porGuardar.get(fecha);
    if (dice === undefined) return;
    let borro = false;
    const bien = await guardar(() =>
      animo.cambiar((d) => {
        borro = !enLimpio(dice) && d.escritos.some((e) => e.id === fecha);
        return escribir(d, fecha, dice);
      }),
    );
    // Si entretanto se escribió más, eso sigue por guardar.
    if (!bien || porGuardar.get(fecha) !== dice) return;
    porGuardar.delete(fecha);
    setQuedo(!!enLimpio(dice));
    const era = habia.current;
    if (borro && era.trim()) {
      avisar({ texto: 'La hoja quedó en blanco', deshacer: () => animo.cambiar((d) => (d.escritos.some((e) => e.id === fecha) ? d : escribir(d, fecha, era))) });
    }
  }, [fecha, guardar, avisar]);

  // Lo que cambia por otro lado, como «Deshacer» u otra pestaña, también se ve aquí. Una pregunta sin contestar no se guarda, pero sigue a la vista.
  useEffect(() => {
    if (!porGuardar.has(fecha)) setTexto((t) => (enLimpio(t) === guardado ? t : guardado));
  }, [fecha, guardado]);

  useEffect(() => {
    const alIrse = () => document.hidden && yaMismo();
    document.addEventListener('visibilitychange', alIrse);
    window.addEventListener('pagehide', yaMismo);
    return () => {
      document.removeEventListener('visibilitychange', alIrse);
      window.removeEventListener('pagehide', yaMismo);
      yaMismo();
    };
  }, [yaMismo]);

  return {
    texto,
    quedo,
    alEmpezar: () => {
      habia.current = texto;
    },
    alEscribir: (t: string) => {
      setTexto(t);
      setQuedo(false);
      if (t.length > habia.current.length) habia.current = t;
      porGuardar.set(fecha, t);
      clearTimeout(reloj.current);
      reloj.current = window.setTimeout(yaMismo, ESPERA_MS);
    },
  };
}
