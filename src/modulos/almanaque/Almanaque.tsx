import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { useSeDuerme } from '../../base/dormir';
import { mesDe, sumarDias } from '../../base/fechas';
import { useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useDeNoche, useHoy } from '../../base/useHoy';
import { useAviso, useGuardar, vibrar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import type { PropsPantalla } from '../ficha';
import Cabecera from './Cabecera';
import { arrancar, tachar } from './cambios';
import { Contexto, useOtros, type EnElAlmanaque, type HojaAlmanaque, type VistaAlmanaque } from './contexto';
import { deLaHoja, laDeEncima, laDelDia, loQuePasa } from './cuentas';
import { almanaque } from './datos';
import { sinCambio } from './deshacer';
import { Frente, Respaldo } from './HojaDia';
import HojaAnotar from './hojas/HojaAnotar';
import HojaSellos from './hojas/HojaSellos';
import { CIELOS } from './paisajes';
import Taco, { type ControlTaco } from './Taco';
import type { DatosAlmanaque } from './tipos';
import VistaMes from './VistaMes';
import VistaSemana from './VistaSemana';

const SECCIONES = [
  { id: 'hoja', texto: 'Hoja', icono: 'hoja' },
  { id: 'semana', texto: 'Semana', icono: 'semana' },
] as const;
/** Lo de arriba del cielo del patio (estilos/semana.css). */
const PATIO = { dia: '#8fcdf0', noche: '#231a52' };

/** Lo que se dejó sin guardar y se pidió de vuelta desde afuera: espera a que se vuelva a entrar. */
let pendiente: HojaAlmanaque | undefined;
/** La hoja que se estaba viendo cuando se fue a mirar otro módulo. Al volver sigue ahí. */
let dondeIba: string | undefined;

export default function Almanaque({ vista: v, alCambiarVista, alSalir, alIrA, anotar }: PropsPantalla) {
  const hoy = useHoy();
  const noche = useDeNoche();
  const datos = useCajon(almanaque);
  const otros = useOtros();
  const guardar = useGuardar();
  const guardarSeguidos = useGuardar({ seguidos: true });
  const avisar = useAviso();
  const vista = v as VistaAlmanaque;

  const [encima, delDia] = [laDeEncima(datos, hoy), laDelDia(datos, hoy)];
  const [dia, setDia] = useState(() => dondeIba ?? encima);
  const [mes, setMes] = useState(() => mesDe(dia));
  const taco = useRef<ControlTaco>(null);

  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaAlmanaque }[]>(() => {
    const hoja = pendiente ?? (anotar ? ({ que: 'anotar', dia: delDia } as const) : undefined);
    return hoja ? [{ n: 0, hoja }] : [];
  });
  const abrir = useCallback((hoja: HojaAlmanaque) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));

  const estoy = useRef(false);
  useEffect(() => {
    pendiente = dondeIba = undefined;
    estoy.current = true;
    return () => void (estoy.current = false);
  }, []);
  // El taco se pega el primer día que se abre. Desde ahí, cada hoja espera a que la arranquen.
  useEffect(() => {
    if (almanaque.valor().pegada !== encima) almanaque.cambiar((d) => (laDeEncima(d, hoy) === d.pegada ? d : { ...d, pegada: hoy })).catch(console.error);
  }, [encima, hoy]);

  const dejar = useCallback(
    (hoja: HojaAlmanaque) =>
      avisar({
        texto: 'Quedó sin guardar',
        deshacer: async () => {
          if (estoy.current) abrir(hoja);
          else pendiente = hoja;
        },
      }),
    [avisar, abrir],
  );
  const cambiar = useCallback(
    (hacer: (d: DatosAlmanaque) => DatosAlmanaque, texto: string) => {
      let antes: DatosAlmanaque;
      let despues: DatosAlmanaque;
      return guardar(() => almanaque.cambiar((d) => (despues = hacer((antes = d)))), { texto, deshacer: () => almanaque.cambiar((d) => sinCambio(d, antes, despues)) });
    },
    [guardar],
  );

  const ir = (a: VistaAlmanaque) => {
    if (a === 'mes') setMes(mesDe(dia));
    alCambiarVista(a);
  };
  const enElAlmanaque: EnElAlmanaque = {
    datos,
    otros,
    hoy,
    dia,
    verDia(fecha) {
      setDia(fecha);
      if (vista !== 'hoja') ir('hoja');
    },
    vista,
    ir,
    irA(id, vista) {
      dondeIba = dia;
      alIrA(id, vista);
    },
    volver: () => (vista === 'hoja' ? alSalir() : ir('hoja')),
    abrir,
    dejar,
    cambiar,
    tachar(id, hoja) {
      vibrar();
      guardarSeguidos(() => almanaque.cambiar((d) => tachar(d, id, hoja)));
    },
  };

  /** Se arranca la de encima. Si era vieja, con ella se van todas y queda la de hoy. */
  const alArrancar = async () => {
    const [sigue, estaba] = [encima < hoy ? hoy : sumarDias(hoy, 1), dia];
    const queda = deLaHoja(arrancar(datos, sigue), otros, sigue, hoy);
    let antes: DatosAlmanaque;
    let despues: DatosAlmanaque;
    const ok = await guardar(() => almanaque.cambiar((d) => (despues = arrancar((antes = d), sigue))), {
      texto: loQuePasa(queda, sigue, hoy),
      deshacer: async () => {
        await almanaque.cambiar((d) => sinCambio(d, antes, despues));
        setDia(estaba);
      },
    });
    if (ok) setDia(sigue);
    return ok;
  };

  // La barra del celular sigue el cielo del dibujo.
  const cielo = vista === 'semana' ? undefined : CIELOS[Number((vista === 'mes' ? mes : dia).slice(5, 7))].arriba;
  useColorDeBarra(useMemo(() => (cielo ? { claro: cielo, oscuro: cielo } : { claro: noche ? PATIO.noche : PATIO.dia, oscuro: PATIO.noche }), [cielo, noche]));

  const contenido = useRef<HTMLElement>(null);
  useSeDuerme(contenido);
  const giro = useGiro(vista === 'semana' ? '1' : '0');

  return (
    <Contexto value={enElAlmanaque}>
      <main className="contenido al-contenido" ref={contenido}>
        <div className="al-vista" key={vista === 'semana' ? 'semana' : 'hoja'} data-giro={giro}>
          {vista === 'semana' && <VistaSemana />}
          {vista === 'mes' && <VistaMes mes={mes} alCambiarMes={setMes} />}
          {vista === 'hoja' && (
            <>
              <Cabecera
                mes={mesDe(dia)}
                lado={
                  dia !== delDia && (
                    <button type="button" className="al-a-hoy" onClick={() => setDia(delDia)}>
                      {delDia === hoy ? 'Hoy' : 'Mañana'}
                    </button>
                  )
                }
              />
              <Taco
                control={taco}
                dia={dia}
                debajo={dia === encima && dia < hoy ? hoy : sumarDias(dia, 1)}
                arrancable={dia === encima && dia <= hoy}
                alPasar={setDia}
                alArrancar={alArrancar}
                pinta={(f) => {
                  if (f < encima) return <Respaldo fecha={f} />;
                  const seArranca = f === encima && f <= hoy;
                  return (
                    <>
                      <Frente fecha={f} cosas={deLaHoja(datos, otros, f, hoy)} alArrancar={seArranca ? () => taco.current?.arrancar() : undefined} />
                      {seArranca && (
                        <div className="al-atras" inert aria-hidden="true">
                          <Respaldo fecha={f} />
                        </div>
                      )}
                    </>
                  );
                }}
              />
            </>
          )}
        </div>
      </main>
      <BarraAbajo
        etiqueta="Secciones de El almanaque"
        botones={SECCIONES}
        actual={vista === 'semana' ? 'semana' : 'hoja'}
        alIr={(a) => {
          if (a === 'hoja') setDia(encima);
          ir(a);
        }}
        central={{ texto: 'Anotar', icono: 'lapiz', accion: () => abrir({ que: 'anotar', dia: vista === 'hoja' && dia > delDia ? dia : delDia }) }}
      />
      {hojas.map(({ n, hoja: h }) =>
        h.que === 'sellos' ? <HojaSellos key={n} alCerrar={() => cerrar(n)} /> : <HojaAnotar key={n} {...h} alCerrar={() => cerrar(n)} />,
      )}
    </Contexto>
  );
}
