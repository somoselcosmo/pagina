import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { ajustes, conInstrucciones, ponerModulo } from './base/ajustes';
import { yaSeVioVolver } from './base/atras';
import { useCajon } from './base/cajon';
import { pasarEncima } from './base/movimiento';
import { ABRE, quedoEscogiendo } from './base/recibido';
import { conPermisoDe, debePreguntar, esSensible, pedirPermiso, usePidiendo } from './base/permiso';
import { pendiente } from './base/version';
import { useCapa } from './base/useCapa';
import { cargarCosecha, type DeCosecha, type PorAbrir } from './cosecha/cargar';
import { cargarMensajeria, type DeAnotar } from './mensajeria/cargar';
import Cuenta from './cuenta/Cuenta';
import { volvioDeGoogle, type Regreso } from './cuenta/sesion';
import { ATAJOS } from './modulos/atajos';
import { esModulo, modulo, type IdModulo, type Modulo } from './modulos/catalogo';
import { usePaquete } from './modulos/paquetes';
import MiPanal from './panal/MiPanal';
import { useAvisoDelPanal } from './panal/useAvisoDelPanal';
import { usarModulo } from './panal/vigilar';
import Ajustes from './pantallas/Ajustes';
import Inicio from './pantallas/Inicio';
import HojaAnotar from './pantallas/inicio/HojaAnotar';
import Permiso from './pantallas/Permiso';
import TraerDatos, { esFuente, type Fuente } from './pantallas/TraerDatos';
import BarraAbajo from './piezas/BarraAbajo';
import FaltaBajar from './piezas/FaltaBajar';
import Icono from './piezas/Icono';
import { useAviso } from './piezas/avisos';

type Seccion = 'inicio' | 'ajustes';
type Lugar =
  | { en: Seccion }
  /**
   * `desde`: el módulo de donde se vino a mirar este. Al salir se vuelve a él.
   * `antes`: la vista de ese módulo a la que devuelve «atrás», si no es su entrada.
   * `instrucciones`: antes de entrar, se ven las suyas.
   * `directo`: se entró derecho a esa vista. «Atrás» sale del módulo, sin pasar por su entrada
   */
  | { en: IdModulo; vista: string; anotar?: boolean; directo?: true; instrucciones?: true; antes?: string; desde?: Lugar }
  /** Entrar con cuenta. `vuelve`: ya tenía. `regreso`: se acaba de volver de Google */
  | { en: 'cuenta'; vuelve: boolean; regreso?: Regreso; desde: Lugar }
  /** `repisa`: a donde están los frascos */
  | { en: 'panal'; repisa?: true }
  /** `llega`: la copia se mandó con «Compartir». `seCerro`: el celular cerró la app mientras se escogía el archivo */
  | { en: 'traer'; fuente: Fuente; desde: Lugar; como?: 'llega' | 'seCerro' };

const SECCIONES = [
  { id: 'inicio', texto: 'Inicio', icono: 'inicio' },
  { id: 'ajustes', texto: 'Ajustes', icono: 'ajustes' },
] as const;

type EnModulo = Extract<Lugar, { vista: string }>;
const INICIO: Lugar = { en: 'inicio' };

/** Por dónde se entra a cada módulo. Con `anotar`, directo a anotar. */
const entrada = (id: IdModulo, anotar?: true): EnModulo => ({ en: id, vista: modulo(id).entrada, anotar });
const conLasSuyas = (l: EnModulo): EnModulo => (faltanInstrucciones(modulo(l.en), l.anotar) ? { ...l, instrucciones: true } : l);
const derecho = (id: IdModulo, vista?: string): EnModulo => (vista ? { en: id, vista, directo: true } : entrada(id));
const enModulo = (l: Lugar): l is EnModulo => esModulo(l.en);

/** Trae instrucciones, no se han visto, y todavía no hay nada anotado en él. Al entrar derecho a anotar no salen, a no ser que el módulo lo pida. */
function faltanInstrucciones({ id, instrucciones, cajon, vacio }: Modulo, anotar?: boolean): boolean {
  if (!instrucciones || ajustes.valor().instrucciones.includes(id)) return false;
  return instrucciones === true ? !anotar && vacio(cajon.valor()) : instrucciones(cajon.valor());
}

/** El dibujo de cada módulo en Inicio. */
const dibujoAfuera = (m: Modulo) => `.modulo-${m.id} .celda-dibujo :is(${m.dibujoAfuera})`;

/** Es un módulo, y ya se descargó. */
const estaPuesto = (id: unknown): id is IdModulo => esModulo(id) && ajustes.valor().modulos.includes(id);

/** Los atajos del ícono abren la app con ?abrir=… y el aviso del día, con ?ver=… (src/sw.ts) */
function lugarInicial(): Lugar {
  const pide = new URLSearchParams(location.search);
  const [abrir, ver] = [pide.get('abrir'), pide.get('ver')];
  if (pendiente()) return INICIO; // ahí se sigue descargando
  const regreso = volvioDeGoogle();
  if (regreso) return { en: 'cuenta', vuelve: regreso.vuelve, regreso, desde: { en: 'ajustes' } };
  const escogia = quedoEscogiendo();
  if (!abrir && !ver) return esFuente(escogia) ? { en: 'traer', fuente: escogia, desde: INICIO, como: 'seCerro' } : INICIO;
  history.replaceState(null, '', location.pathname);
  if (abrir === ABRE) return { en: 'traer', fuente: 'copia', desde: INICIO, como: 'llega' };
  const id = ATAJOS.find((x) => x.abrir === abrir)?.modulo;
  return estaPuesto(id) ? conLasSuyas(entrada(id, true)) : estaPuesto(ver) ? entrada(ver) : INICIO;
}

/** A dónde lleva «atrás» desde cada lugar. */
function anterior(l: Lugar): Lugar {
  if (l.en === 'traer' || l.en === 'cuenta') return l.desde;
  if (!enModulo(l)) return INICIO;
  return l.vista !== modulo(l.en).entrada && !l.directo ? { ...entrada(l.en), ...(l.antes && { vista: l.antes }), desde: l.desde } : (l.desde ?? INICIO);
}

/** Qué tan adentro queda cada lugar. */
const hondo = (l: Lugar) => (l.en === 'traer' || l.en === 'cuenta' ? 3 : enModulo(l) ? (l.desde ? 2 : 1) : l.en === 'panal' ? 1 : 0);
/** Cómo se llegó a una pantalla: con eso se mueve (src/estilos/movimiento.css). Con «cambia» se queda quieta. */
type Paso = 'arranca' | 'entra' | 'vuelve' | 'adelante' | 'atras' | 'cambia';
function pasoDe(de: Lugar, a: Lugar): Paso {
  const cambio = hondo(a) - hondo(de);
  if (cambio) return cambio > 0 ? 'entra' : 'vuelve';
  // Entre Inicio y Ajustes, por el lado de su botón.
  const [va, estaba] = [a, de].map((l) => SECCIONES.findIndex((s) => s.id === l.en));
  return va === estaba ? 'cambia' : va > estaba ? 'adelante' : 'atras';
}

export default function App() {
  const [{ lugar, paso }, setDonde] = useState<{ lugar: Lugar; paso: Paso }>(() => ({ lugar: lugarInicial(), paso: 'arranca' }));
  /** El alto de la pantalla donde se tocó por última vez: de ahí sale lo que se abre. */
  const toque = useRef<string>(undefined);
  const pantalla = useRef<HTMLDivElement>(null);
  const rueda = () => pantalla.current?.querySelector(':scope > .contenido');
  /** Hasta dónde se había bajado al entrar a algo desde Inicio o Ajustes: al volver ahí, sigue igual. */
  const bajado = useRef<{ en: Lugar['en']; y: number }>(undefined);
  const setLugar = (a: Lugar) => {
    if (!hondo(lugar) && hondo(a)) bajado.current = { en: lugar.en, y: rueda()?.scrollTop ?? 0 };
    const ir = (yaSeMueve: boolean) => setDonde(({ lugar: de }) => ({ lugar: a, paso: yaSeMueve ? 'cambia' : pasoDe(de, a) }));
    const [sale, entra] = [lugar, a].map((l) => (enModulo(l) ? modulo(l.en) : null));
    // Una hoja abierta, como la de «Cómo funciona», se va bajando mientras tanto: debajo de ella, el módulo entra solo.
    // Uno que va aparte no puede: es otra página completa.
    const conHoja = document.documentElement.classList.contains('con-hoja');
    if (entra && !sale && (entra.aparte || !(hondo(lugar) || conHoja))) {
      // El dibujo va por delante de todo: si hay una hoja, o se va a abrir la de anotar, no viaja. En otra vista no está.
      const viaja = !conHoja && enModulo(a) && !a.anotar && !a.directo && !a.instrucciones;
      pasarEncima(ir, { va: 'entra', toque: toque.current, dibujo: viaja ? { antes: dibujoAfuera(entra), despues: entra.dibujoAdentro } : undefined });
    } else if (enModulo(lugar) && lugar.instrucciones && entra) {
      // Ya se vieron las instrucciones: entra el módulo.
      pasarEncima(ir, { va: 'entra', toque: toque.current });
    } else if (sale && entra && sale !== entra) {
      // De un módulo a otro, y de vuelta.
      pasarEncima(ir, { va: hondo(a) > hondo(lugar) ? 'entra' : 'vuelve', toque: toque.current });
    } else if (sale && !hondo(a)) {
      pasarEncima(ir, { va: 'vuelve', dibujo: { antes: sale.dibujoAdentro, despues: dibujoAfuera(sale) } });
    } else ir(yaSeVioVolver());
  };
  // Antes de que se vea: así el dibujo que viaja de vuelta encuentra su tarjeta donde estaba.
  useLayoutEffect(() => {
    if (hondo(lugar)) return;
    if (bajado.current?.en === lugar.en) rueda()?.scrollTo({ top: bajado.current.y, behavior: 'instant' });
    bajado.current = undefined;
  }, [lugar]);
  const conPermiso = conPermisoDe(useCajon(ajustes));
  const pidiendo = usePidiendo();
  /** A uno de salud no se entra sin el permiso. */
  const cerrado = enModulo(lugar) && esSensible(lugar.en) && !conPermiso;
  const aqui = enModulo(lugar) && !cerrado ? lugar : null;
  useLayoutEffect(() => {
    if (!cerrado) return;
    let sigue = true;
    void pedirPermiso().then((si) => sigue && !si && setLugar((lugar as EnModulo).desde ?? INICIO));
    return () => void (sigue = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cerrado]);
  // Quien ya tenía algo anotado de antes lo contesta una vez, al abrir la app.
  useEffect(() => {
    if (debePreguntar(ajustes.valor())) void pedirPermiso();
  }, []);
  const paquete = usePaquete(aqui && aqui.en);
  const usando = aqui && paquete && aqui.en;
  useEffect(() => {
    if (usando) usarModulo(usando);
  }, [usando]);
  useAvisoDelPanal(lugar.en);

  useCapa(lugar.en !== 'inicio', 'pantalla', () => {
    const a = anterior(lugar);
    setLugar(a);
    return a.en !== 'inicio'; // si todavía no llega a Inicio, «atrás» sigue sirviendo
  });

  const { modulos } = useCajon(ajustes);
  /** Se tocó Anotar, y falta decir qué: con Mensajería o, si no cargó, escogiendo el módulo. */
  const [Anotando, setAnotando] = useState<ComponentType<DeAnotar> | null>(null);
  const varios = modulos.length > 1;
  useEffect(() => {
    // Cuando Inicio ya se ve: así, al tocar Anotar ya está.
    const t = varios && setTimeout(cargarMensajeria, 600);
    return () => void (t && clearTimeout(t));
  }, [varios]);
  const preguntarQue = async () => {
    const hoja = await Promise.race([cargarMensajeria(), new Promise<null>((r) => setTimeout(r, 2000, null))]);
    setAnotando(() => hoja ?? HojaAnotar);
  };
  /** La cosecha de un mes, encima de Inicio o de Mi panal. */
  const [cosecha, setCosecha] = useState<{ Pantalla: ComponentType<DeCosecha>; que: PorAbrir } | null>(null);
  const avisar = useAviso();
  const abrirCosecha = async (que: PorAbrir) => {
    const Pantalla = await cargarCosecha();
    if (Pantalla) setCosecha({ Pantalla, que });
    else avisar({ texto: 'No se pudo abrir. Vuelve a intentarlo.', error: true });
  };
  const anotar = (id: IdModulo) => setLugar(conLasSuyas(entrada(id, true)));

  const abrir = (id: IdModulo, vista?: string) => setLugar(vista ? derecho(id, vista) : conLasSuyas(entrada(id)));
  // Se tocó el aviso del día con la app abierta. Si la persona está en otra cosa, no se la quita.
  useEffect(() => {
    const alPedir = (e: MessageEvent) => {
      const { ver } = (e.data ?? {}) as { ver?: unknown };
      if (estaPuesto(ver) && !hondo(lugar) && !document.documentElement.classList.contains('con-hoja')) abrir(ver);
    };
    navigator.serviceWorker?.addEventListener('message', alPedir);
    return () => navigator.serviceWorker?.removeEventListener('message', alPedir);
  });
  const traer = (fuente: Fuente) => setLugar({ en: 'traer', fuente, desde: lugar });

  return (
    // Adentro de un módulo todo va con sus colores. Uno que va aparte trae su propia página, y solo los usa en sus instrucciones.
    <div className={`app${aqui && (aqui.instrucciones || !modulo(aqui.en).aparte) ? ` modulo-${aqui.en}` : ''}`} onPointerDownCapture={(e) => (toque.current = `${Math.round(e.clientY)}px`)}>
      <div ref={pantalla} className="pantalla" key={hondo(lugar) ? lugar.en : 'base'} data-paso={paso} style={{ '--toque': toque.current } as CSSProperties}>
        {aqui && paquete && paquete.Instrucciones && aqui.instrucciones && (
          <paquete.Instrucciones
            alTerminar={() => {
              // Si no se pudo guardar, la próxima vez salen otra vez: no es para decirlo.
              ajustes.cambiar((a) => conInstrucciones(a, aqui.en)).catch(() => {});
              setLugar({ ...aqui, instrucciones: undefined });
            }}
            alSalir={() => setLugar(aqui.desde ?? INICIO)}
          />
        )}
        {aqui && paquete && !(paquete.Instrucciones && aqui.instrucciones) && (
          <paquete.Pantalla
            vista={aqui.vista}
            anotar={aqui.anotar}
            directo={aqui.directo}
            alCambiarVista={(vista, antes) => setLugar({ en: aqui.en, vista, antes, desde: aqui.desde })}
            alSalir={() => setLugar(aqui.desde ?? INICIO)}
            alIrA={(id, vista) => setLugar({ ...derecho(id, vista), desde: { ...aqui, anotar: undefined } })}
            alTraer={() => traer(modulo(aqui.en).vieneDe ?? 'copia')}
          />
        )}
        {aqui && !paquete && (
          <>
            <header className="cabeza">
              <button type="button" className="boton-icono" onClick={() => setLugar(aqui.desde ?? INICIO)} aria-label="Volver">
                <Icono nombre="atras" />
              </button>
            </header>
            <main className="contenido">
              <FaltaBajar id={aqui.en} />
            </main>
          </>
        )}
        {lugar.en === 'traer' && (
          <TraerDatos
            fuente={lugar.fuente}
            como={lugar.como}
            alVolver={() => setLugar(lugar.desde)}
            alVer={(id) => {
              if (!id) return setLugar(INICIO);
              // Si se devolvieron los datos, el módulo pudo haberse quitado: se vuelve a poner.
              ajustes.cambiar((a) => ponerModulo(a, id)).catch(() => {});
              abrir(id);
            }}
          />
        )}
        {lugar.en === 'cuenta' && <Cuenta vuelve={lugar.vuelve} regreso={lugar.regreso} alSalir={() => setLugar(lugar.desde)} />}
        {lugar.en === 'inicio' && <Inicio alEntrar={() => setLugar({ en: 'cuenta', vuelve: true, desde: INICIO })} alAbrir={abrir} alAnotar={anotar} alTraer={() => traer('copia')} alPanal={() => setLugar({ en: 'panal' })} alCosecha={abrirCosecha} />}
        {lugar.en === 'panal' && <MiPanal repisa={lugar.repisa} alVolver={() => setLugar(INICIO)} alCosecha={abrirCosecha} />}
        {lugar.en === 'ajustes' && <Ajustes alEntrar={(vuelve) => setLugar({ en: 'cuenta', vuelve, desde: lugar })} alTraer={() => traer('copia')} alAbrir={abrir} alVerInstrucciones={(id) => setLugar({ ...entrada(id), instrucciones: true })} />}
        {(lugar.en === 'inicio' || lugar.en === 'ajustes') && (
          <BarraAbajo
            etiqueta="Secciones"
            botones={SECCIONES}
            actual={lugar.en}
            alIr={(en) => setLugar({ en })}
            central={modulos.length ? { texto: 'Anotar', icono: 'mas', accion: () => void (varios ? preguntarQue() : anotar(modulos[0])) } : undefined}
          />
        )}
      </div>
      {pidiendo && <Permiso />}
      {cosecha && (
        <cosecha.Pantalla
          {...cosecha.que}
          enPanal={lugar.en === 'panal'}
          alCerrar={() => setCosecha(null)}
          alVerRepisa={() => {
            setCosecha(null);
            setLugar({ en: 'panal', repisa: true });
          }}
        />
      )}
      {Anotando && (
        <Anotando
          modulos={modulos}
          alCerrar={() => setAnotando(null)}
          alEscoger={(id) => {
            setAnotando(null);
            anotar(id);
          }}
        />
      )}
    </div>
  );
}
