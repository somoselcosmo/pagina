import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import Icono from '../../piezas/Icono';
import Cielo, { type ControlCielo } from './Cielo';
import { useAnimo } from './contexto';
import { colaDe } from './cuentas';

/** Seis respiraciones de diez segundos: se toma aire un poquito menos de lo que se suelta. */
const VECES = 6;
const DURA = 10;
const TOMA = 4.4;
/** De la tormenta a un cielo casi despejado. */
export const LA_TORMENTA = { viento: 0.95, altura: 0.1 };
export const YA_ESCAMPO = { viento: 0, altura: 0.86 };

/** Un minuto: en cada soplo la tormenta se va calmando. */
export default function Respirar() {
  const { datos, hoy, noche, volver } = useAnimo();
  const cielo = useRef<ControlCielo>(null);
  const cuenta = useRef<HTMLOListElement>(null);
  const [vez, setVez] = useState(0);
  /** 0 es tomar aire por primera vez, 1, soltarlo; y así hasta el final */
  const [parte, setParte] = useState(0);
  useSinApagarse(parte < VECES * 2);

  useEffect(() => {
    const quieto = sinMovimiento();
    let [van, iba, antes] = [0, 0, performance.now()];
    const reloj = window.setInterval(() => {
      const ahora = performance.now();
      // Si se deja la app a un lado, el minuto espera.
      van = Math.min(VECES * DURA, van + Math.min(200, ahora - antes) / 1000);
      antes = ahora;
      const va = Math.min(VECES * 2, Math.floor(van / DURA) * 2 + (van % DURA >= TOMA ? 1 : 0));
      cuenta.current?.style.setProperty('--van', (van / DURA).toFixed(3));
      if (va !== iba) {
        iba = va;
        setParte(va);
        // Para hacerlo con los ojos cerrados: un toque es tomar aire y dos, soltarlo.
        if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(va % 2 ? [14, 90, 14] : 30);
        if (quieto) cielo.current?.ir(enCalma(va / 2 / VECES, 0));
      }
      if (!quieto) cielo.current?.ir(enCalma(van / DURA / VECES, van % DURA));
      if (van >= VECES * DURA) window.clearInterval(reloj);
    }, 60);
    return () => window.clearInterval(reloj);
  }, [vez]);

  const fin = parte >= VECES * 2;
  return (
    <main className="contenido a-hoy a-respirar">
      <Cielo inicio={LA_TORMENTA} noche={noche} cola={colaDe(datos.marcas, hoy)} quieta ancla={0.03} control={cielo}>
        <header className="cabeza">
          <button type="button" className="boton-icono" onClick={volver} aria-label="Volver a hoy">
            <Icono nombre="atras" />
          </button>
          <h1 className="oculto">Respirar</h1>
        </header>
        <div className="a-respira">
          <div aria-live="polite">
            <h2 key={fin ? 'fin' : parte}>{fin ? 'Ya escampó' : parte % 2 ? 'Sopla despacio' : 'Toma aire'}</h2>
          </div>
          {fin ? (
            <div className="fila-botones">
              <button
                type="button"
                className="boton boton-suave"
                onClick={() => {
                  cielo.current?.ir(LA_TORMENTA);
                  setParte(0);
                  setVez(vez + 1);
                }}
              >
                Otra vez
              </button>
              <button type="button" className="boton" onClick={volver}>
                Listo
              </button>
            </div>
          ) : (
            <ol ref={cuenta} aria-label={`Respiración ${Math.floor(parte / 2) + 1} de ${VECES}`}>
              {Array.from({ length: VECES }, (_, i) => (
                <li key={i} style={{ '--n': i } as CSSProperties} />
              ))}
            </ol>
          )}
        </div>
      </Cielo>
    </main>
  );
}

/** Con cada soplo la cometa sube y baja, y el cielo se va calmando. `calma` va de 0 a 1. */
function enCalma(calma: number, segundos: number) {
  if (calma >= 1) return YA_ESCAMPO;
  const sube = segundos < TOMA ? segundos / TOMA : 1 - (segundos - TOMA) / (DURA - TOMA);
  const soplo = ((1 - Math.cos(sube * Math.PI)) / 2) * 0.2;
  return { viento: LA_TORMENTA.viento * (1 - calma), altura: LA_TORMENTA.altura + 0.66 * calma + soplo };
}

/** Mientras dura, la pantalla no se apaga. Si el celular no deja, no pasa nada. */
function useSinApagarse(activo: boolean) {
  useEffect(() => {
    if (!activo || !navigator.wakeLock) return;
    let suyo: WakeLockSentinel | undefined;
    let sigue = true;
    const pedir = () => {
      if (document.hidden) return;
      navigator.wakeLock.request('screen').then(
        (w) => {
          if (sigue) suyo = w;
          else w.release();
        },
        () => {},
      );
    };
    pedir();
    // Al salir de la app el celular la suelta: al volver se pide otra vez.
    document.addEventListener('visibilitychange', pedir);
    return () => {
      sigue = false;
      document.removeEventListener('visibilitychange', pedir);
      suyo?.release().catch(() => {});
    };
  }, [activo]);
}
