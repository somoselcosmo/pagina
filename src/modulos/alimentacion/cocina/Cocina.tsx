import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useCajon } from '../../../base/cajon';
import { laHora, mayuscula } from '../../../base/fechas';
import { nuevoId } from '../../../base/formato';
import { useHoy } from '../../../base/useHoy';
import { useCartelera } from '../../cartelera';
import { encargar, useHayQuien } from '../../encargos';
import Hoja from '../avocado/componentes/Hoja';
import Icono from '../avocado/componentes/Icono';
import { useAviso, vibrar } from '../avocado/componentes/aviso';
import { useCapa } from '../avocado/lib/useCapa';
import { alimentacion } from '../datos';
import { cambiarCocina } from '../puente';
import type { Comida, DatosAlimentacion } from '../tipos';
import { anotarPlato, desanotarPlato, type Servido } from './anotar';
import { aMiManera, deReceta, nuevoBorrador, type Borrador } from './borrador';
import { borrarReceta, cambiarPersonas, guardarReceta, loDeHoy, marcarHecho, platosDe, ponerPlato, quitarPlato, sinCambio } from './cambios';
import { ponerCoccion, useCoccion } from './coccion';
import Cocinando from './Cocinando';
import { anotarEnUno, anotarPedido, conPedido, enElMenu, enTexto, loDeUno, loQueSePide, type Falta } from './compras';
import { cualDia, datosDe, tituloDia } from './decir';
import { conCompras, marcarCosas, ultimas } from './despensa';
import { Plato, Trazo } from './Dibujos';
import Escribir from './Escribir';
import { entro } from './lugar';
import type { Receta } from './receta';
import { recetario } from './recetas';
import Servir, { AComer } from './Servir';
import { Taller, useTaller, type Taller as LoDelTaller } from './taller';
import type { DatosCocina, EnMenu } from './tipos';
import VerCompras, { PieCompras } from './VerCompras';
import VerMenu, { PieMenu } from './VerMenu';
import VerReceta from './VerReceta';
import VerRecetas, { EnCasa, type Busqueda } from './VerRecetas';

interface Props {
  /** Hace un cambio. Si no quedó guardado, lo avisa, se sale y responde false */
  guardar: (cambio: () => Promise<unknown>) => Promise<boolean>;
  /** Algo ocupa toda la pantalla: lo de atrás no se puede tocar */
  alLlenar: (llena: boolean) => void;
  /** Quedó en el diario: se muestra ahí */
  alAnotar: (comida: Comida) => void;
  /** Cerrarla: queda Avocado, que está debajo */
  alCerrar: () => void;
  /** Se entró derecho aquí, sin pasar por Avocado: esto la cierra y sale del módulo */
  alSalir?: () => void;
  /** No hay perfil: Avocado, con su barra y su diario, no está */
  sola: boolean;
  /** Empieza cocinando: lo que ya se tenía al fuego, o lo de hoy */
  cocinarYa: boolean;
}

const PARTES = [['menu', 'Menú', 'El menú de la semana'], ['recetas', 'Recetas', 'Recetas'], ['comprar', 'Comprar', 'Lo que falta']] as const;
type Parte = (typeof PARTES)[number][0];

/** La Cocina: el menú de la semana, las recetas, lo que falta comprar y cocinar paso a paso. */
export default function Cocina({ guardar, alLlenar, alAnotar, alCerrar, alSalir, sola, cocinarYa }: Props) {
  const { cocina: guardados, cuerpo } = useCajon(alimentacion);
  const hoy = useHoy();
  const comprado = useCartelera('comprado');
  const compradas = useMemo(() => ultimas(comprado ?? []), [comprado]);
  /** Con lo que se compró en Mercado ya puesto en la casa */
  const datos = useMemo(() => conCompras(guardados, compradas, hoy), [guardados, compradas, hoy]);
  const avisar = useAviso();
  const coccion = useCoccion();
  const recetas = useMemo(() => recetario({ recetas: datos.recetas }), [datos.recetas]);
  const [parte, setParte] = useState<Parte>('menu');
  const [busqueda, setBusqueda] = useState<Busqueda>({ texto: '', filtro: 'todas' });
  /** El día para el que se está escogiendo un plato */
  const [para, setPara] = useState<string | null>(null);
  const [cae, setCae] = useState<string | null>(null);
  const [dia, setDia] = useState<string | null>(null);
  const [enCasa, setEnCasa] = useState(false);
  /** `pedido`: lo que se pasó a Mercado desde la receta, si no está en el menú. Al ponerla en un día, se va con ella */
  const [abierta, setAbierta] = useState<{ receta: string; personas: number; dia: string; pedido?: EnMenu['pedido'] } | null>(null);
  const [escribe, setEscribe] = useState<Borrador | null>(null);
  const [cocina, setCocina] = useState<'no' | 'cocinando' | 'sirviendo'>('no');
  const rueda = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const conMercado = useHayQuien('porComprar');

  const recetaAbierta = abierta && recetas.get(abierta.receta);
  const cociendo = coccion && recetas.get(coccion.receta);
  const llena = !!recetaAbierta || !!escribe || (cocina !== 'no' && !!cociendo);
  const lista = useMemo(() => loQueSePide(datos, hoy, recetas), [datos, hoy, recetas]);
  const faltan = lista.filter((x) => x.como === 'falta');
  const deLaAbierta = useMemo(() => {
    if (!abierta || !recetaAbierta) return [];
    const pedido = enElMenu(datos, hoy, abierta.dia, abierta.receta)?.plato.pedido ?? abierta.pedido ?? {};
    return loDeUno(datos, hoy, recetaAbierta, { personas: abierta.personas, pedido });
  }, [datos, hoy, recetaAbierta, abierta]);

  useEffect(entro, []);
  // Si se entró derecho, «atrás» sale del módulo: de eso se encarga la app.
  useCapa(!alSalir, alCerrar);
  useCapa(para !== null, () => setPara(null));
  useLayoutEffect(() => alLlenar(llena), [llena]);
  // Si los datos se borraron en otra pestaña, Avocado está otra vez en la bienvenida.
  useEffect(() => {
    if (!cuerpo && !alSalir) alCerrar();
  }, [cuerpo]);
  useLayoutEffect(() => {
    if (!cocinarYa) return;
    const toca = loDeHoy(datos, hoy, recetas);
    if (cociendo) setCocina('cocinando');
    else if (toca) cocinar(toca.receta, toca.personas, hoy);
  }, []);
  useLayoutEffect(() => {
    rueda.current?.scrollTo(0, 0);
  }, [parte, para]);
  // Al entrar, y al ponerse a escoger, quien oye la pantalla empieza por su título.
  useEffect(() => titulo.current?.focus({ preventScroll: true }), [para]);
  useEffect(() => {
    if (cae) rueda.current?.querySelector(`[data-dia="${cae}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [cae]);

  const cambiar: LoDelTaller['cambiar'] = async (hacer, aviso) => {
    let [antes, despues] = [datos, datos];
    const quedo = await guardar(() => cambiarCocina((c) => (despues = hacer((antes = c)))));
    if (quedo && aviso) {
      vibrar();
      avisar({ texto: aviso, deshacer: () => void guardar(() => cambiarCocina((c) => sinCambio(c, antes, despues))) });
    }
    return quedo;
  };
  const marcar: LoDelTaller['marcar'] = (claves, hay) => void cambiar((c) => marcarCosas(c, claves, hay, compradas, hoy));
  const alBasico = (hay: readonly string[], no: readonly string[]) =>
    void cambiar(
      (c) => ({ ...marcarCosas(marcarCosas(c, hay, true, compradas, hoy), no, false, compradas, hoy), basico: true }),
      hay.length ? `Listo: ${hay.length === 1 ? 'una cosa' : `${hay.length} cosas`} que siempre hay` : 'Listo. Nada quedó marcado',
    );
  const taller: LoDelTaller = { datos, recetas, hoy, marcar, cambiar };

  const irA = (cual: Parte) => {
    setParte(cual);
    setPara(null);
    setCae(null);
  };
  const escogerPara = (cual: string) => {
    setDia(null);
    setBusqueda({ texto: '', filtro: 'todas' });
    setParte('recetas');
    setPara(cual);
  };
  const ponerEn = async (cual: string, r: Receta, personas: number, pedido?: EnMenu['pedido']) => {
    if (await cambiar((c) => ({ ...ponerPlato(c, hoy, cual, r.id, personas, pedido), personas }), `${r.nombre}: ${cualDia(cual, hoy)}`)) return true;
    return false;
  };
  const alAbrir = async (r: Receta) => {
    if (!para) return setAbierta({ receta: r.id, personas: datos.personas, dia: '' });
    const cual = para;
    if (!(await ponerEn(cual, r, datos.personas))) return;
    irA('menu');
    setCae(cual);
  };

  const cocinar = (receta: string, personas: number, delDia: string) => {
    // Si ya la estaba cocinando, sigue donde iba.
    if (coccion?.receta !== receta) {
      if (cociendo) dejar();
      ponerCoccion({ receta, personas, dia: delDia, paso: 0, echado: [], termina: 0, quedan: null, avisado: 0, tocado: 0 });
    }
    setDia(null);
    setCocina('cocinando');
  };
  const terminar = () => {
    ponerCoccion(null);
    setCocina('no');
    setAbierta(null);
  };
  const dejar = () => {
    const era = coccion!;
    ponerCoccion(null);
    avisar({ texto: `Dejaste de cocinar ${cociendo!.corto}`, deshacer: () => ponerCoccion(era) });
  };
  const anotar = async (x: Servido) => {
    const id = nuevoId();
    let antes = alimentacion.valor();
    if (!(await guardar(() => alimentacion.cambiar((d) => anotarPlato((antes = d), x, id))))) return;
    terminar();
    vibrar();
    alAnotar(x.comida);
    avisar({
      texto: `Anotado ${{ desayuno: 'en el desayuno', almuerzo: 'en el almuerzo', cena: 'en la cena', snacks: 'en los snacks' }[x.comida]}`,
      deshacer: () => void guardar(() => alimentacion.cambiar((d) => desanotarPlato(d, x, id, antes))),
    });
  };

  const sinAnotar = () => {
    const { dia: suDia, receta } = coccion!;
    terminar();
    irA('menu');
    if (suDia) void cambiar((c) => marcarHecho(c, suDia, receta, 'cocinado'));
  };

  /** Pasa eso a Mercado, y en la Cocina deja anotado que ya se pidió. Responde cómo quedó, o false */
  const pasar = async (van: readonly Falta[], anotado: (c: DatosCocina, claves: readonly string[]) => DatosCocina, alDeshacer?: () => void) => {
    const claves = van.map((x) => x.clave);
    let [antes, despues] = [datos, datos];
    let deshacer: ((alReves: (d: DatosAlimentacion) => DatosAlimentacion) => Promise<void>) | undefined;
    const conCocina = (hacer: (c: DatosCocina) => DatosCocina) => (d: DatosAlimentacion) => ({ ...d, cocina: hacer(d.cocina) });
    const pedir = conCocina((c) => (despues = anotado((antes = c), claves)));
    if (!(await guardar(async () => (deshacer = await encargar(alimentacion, pedir, 'porComprar', { id: nuevoId(), lista: enTexto(van) }))))) return false;
    vibrar();
    avisar({
      texto: claves.length === 1 ? 'Una cosa pasó a Mercado' : `${claves.length} cosas pasaron a Mercado`,
      deshacer: () => void guardar(() => deshacer!(conCocina((c) => sinCambio(c, antes, despues)))).then((quedo) => quedo && alDeshacer?.()),
    });
    return true;
  };
  const pasarAMercado = () => pasar(faltan, (c, claves) => anotarPedido(c, hoy, recetas, claves));
  /** Solo lo de la receta abierta. */
  const pasarLaAbierta = async () => {
    const { receta: id, personas, dia: suDia, pedido = {} } = abierta!;
    const r = recetaAbierta!;
    const van = deLaAbierta.filter((x) => x.como === 'falta');
    const queda = (l: EnMenu['pedido']) => setAbierta((a) => (a?.receta === id ? { ...a, pedido: l } : a));
    const suelta = !enElMenu(datos, hoy, suDia, id);
    if (!(await pasar(van, (c, claves) => anotarEnUno(c, hoy, suDia, r, personas, claves), suelta ? () => queda(pedido) : undefined))) return;
    if (suelta) queda(conPedido({ personas, pedido }, r, van.map((x) => x.clave)));
  };

  return (
    <Taller.Provider value={taller}>
      <div className={`co-cocina${sola ? ' co-sola' : ''}`} inert={llena}>
        <div className="co-rueda co-baldosas" ref={rueda}>
          <header className="co-arriba">
            <div className="co-titulo">
              {alSalir && (
                <button className="boton-icono" onClick={alSalir} aria-label="Volver">
                  <Icono nombre="atras" />
                </button>
              )}
              <h1 ref={titulo} tabIndex={-1}>
                {PARTES.find(([id]) => id === parte)![2]}
              </h1>
            </div>
            <div className="segmentado" role="group" aria-label="Partes de la cocina">
              {PARTES.map(([id, nombre]) => (
                <button key={id} className={parte === id ? 'activa' : ''} aria-pressed={parte === id} onClick={() => irA(id)}>
                  {nombre}
                  {id === 'comprar' && faltan.length > 0 && <em aria-label={`, faltan ${faltan.length}`}>{faltan.length}</em>}
                </button>
              ))}
            </div>
            {cociendo && (
              <div className="co-sigue-ahi">
                <button onClick={() => setCocina('cocinando')}>
                  <Trazo nombre="olla" />
                  <span>
                    <b>Seguir con {cociendo.corto}</b>
                    <small>
                      Vas en el paso {Math.min(coccion.paso, cociendo.pasos.length - 1) + 1} de {cociendo.pasos.length}
                      {coccion.termina > Date.now() && `. El reloj termina a la${new Date(coccion.termina).getHours() % 12 === 1 ? '' : 's'} ${laHora(new Date(coccion.termina).getHours(), new Date(coccion.termina).getMinutes())}`}
                    </small>
                  </span>
                </button>
                <button className="boton-icono" onClick={dejar} aria-label={`Dejar de cocinar ${cociendo.corto}`}>
                  <Icono nombre="cerrar" />
                </button>
              </div>
            )}
          </header>
          {parte === 'menu' && <VerMenu cae={cae} alEscoger={escogerPara} alAbrir={setDia} />}
          {parte === 'recetas' && (
            <VerRecetas busqueda={busqueda} alBuscar={setBusqueda} para={para} alNoEscoger={() => irA('menu')} alAbrir={(r) => void alAbrir(r)} alEscribir={() => setEscribe(nuevoBorrador(datos.personas))} alMarcar={() => setEnCasa(true)} />
          )}
          {parte === 'comprar' && (
            <VerCompras alBasico={alBasico} lista={lista} recetas={recetas} alPasar={conMercado ? () => void pasarAMercado() : null} alMenu={() => irA('menu')} />
          )}
        </div>
        {parte === 'menu' && faltan.length > 0 && (
          <PieMenu
            faltan={faltan.length}
            conMercado={conMercado}
            alComprar={() => {
              irA('comprar');
              titulo.current?.focus({ preventScroll: true });
            }}
          />
        )}
        {parte === 'comprar' && conMercado && lista.length > 0 && <PieCompras faltan={faltan.length} alPasar={() => void pasarAMercado()} />}
      </div>

      {/* Las hojas van por fuera: adentro quedarían debajo de la barra. */}
      {enCasa && <EnCasa alCerrar={() => setEnCasa(false)} />}
      {dia && (
        <HojaDia
          dia={dia}
          alCerrar={() => setDia(null)}
          alOtro={() => escogerPara(dia)}
          alVer={(receta, personas) => {
            setDia(null);
            setAbierta({ receta, personas, dia });
          }}
          alCocinar={(receta, personas) => cocinar(receta, personas, dia)}
        />
      )}
      {recetaAbierta && cocina === 'no' && !escribe && (
        <VerReceta
          key={abierta.receta}
          receta={recetaAbierta}
          personas={abierta.personas}
          dia={abierta.dia}
          alCambiarPersonas={(personas) => {
            setAbierta({ ...abierta, personas });
            if (abierta.dia) void cambiar((c) => cambiarPersonas(c, abierta.dia, abierta.receta, personas));
          }}
          lista={deLaAbierta}
          alPasar={conMercado ? () => void pasarLaAbierta() : null}
          alPonerEn={(d) => void ponerEn(d, recetaAbierta, abierta.personas, abierta.pedido).then((quedo) => quedo && setAbierta((a) => a && { ...a, pedido: {} }))}
          alCocinar={() => cocinar(abierta.receta, abierta.personas, abierta.dia || (platosDe(datos, hoy).some((p) => p.receta === abierta.receta && !p.hecho) ? hoy : ''))}
          alCambiar={() => setEscribe(recetaAbierta.mia ? deReceta(recetaAbierta.mia) : aMiManera(recetaAbierta, abierta.personas))}
          alCerrar={() => setAbierta(null)}
        />
      )}
      {escribe && (
        <Escribir
          empieza={escribe}
          existe={datos.recetas.some((r) => r.id === escribe.id)}
          alGuardar={(r) =>
            void cambiar((c) => guardarReceta(c, r)).then((quedo) => {
              if (!quedo) return;
              setEscribe(null);
              setAbierta({ receta: r.id, personas: abierta?.receta === r.id ? abierta.personas : r.personas, dia: abierta?.receta === r.id ? abierta.dia : '' });
              avisar({ texto: 'Quedó guardada en tus recetas' });
            })
          }
          alBorrar={() =>
            void cambiar((c) => borrarReceta(c, hoy, escribe.id), `Se borró «${datos.recetas.find((r) => r.id === escribe.id)?.nombre ?? 'la receta'}»`).then((quedo) => {
              if (!quedo) return;
              setEscribe(null);
              setAbierta(null);
            })
          }
          alCerrar={() => setEscribe(null)}
        />
      )}
      {cocina !== 'no' && cociendo && (
        <Cocinando
          receta={cociendo}
          coccion={{ ...coccion, paso: Math.min(coccion.paso, cociendo.pasos.length - 1) }}
          tapada={cocina === 'sirviendo'}
          alServir={() => setCocina('sirviendo')}
          alCerrar={() => setCocina('no')}
        />
      )}
      {cocina === 'sirviendo' && cociendo && (sola ? <AComer receta={cociendo} alListo={sinAnotar} alCerrar={() => setCocina('cocinando')} /> : <Servir receta={cociendo} dia={coccion.dia} alAnotar={(x) => void anotar(x)} alNo={sinAnotar} alCerrar={() => setCocina('cocinando')} />)}
    </Taller.Provider>
  );
}

interface PropsDia {
  dia: string;
  alVer: (receta: string, personas: number) => void;
  alCocinar: (receta: string, personas: number) => void;
  alOtro: () => void;
  alCerrar: () => void;
}

/** Los platos de un día. */
function HojaDia({ dia, alVer, alCocinar, alOtro, alCerrar }: PropsDia) {
  const { datos, recetas, hoy, cambiar } = useTaller();
  const platos = platosDe(datos, dia).map((p, i) => ({ ...p, i, r: recetas.get(p.receta) }));
  const sigue = platos.find((p) => p.r && !p.hecho) ?? platos.find((p) => p.r);
  const quitar = async (i: number, r: Receta | undefined) => {
    if ((await cambiar((c) => quitarPlato(c, hoy, dia, i), `Quitaste ${r?.corto ?? 'el plato'}`)) && platos.length === 1) alCerrar();
  };
  return (
    <Hoja
      titulo={tituloDia(dia, hoy)}
      alCerrar={alCerrar}
      pie={
        <>
          {sigue && (
            <button className="boton-principal co-cocinala" onClick={() => alCocinar(sigue.receta, sigue.personas)}>
              <Trazo nombre="olla" />
              Cocinar {sigue.r!.corto}
            </button>
          )}
          <button className="boton-secundario" onClick={alOtro}>
            <Icono nombre="mas" />
            Otro plato
          </button>
        </>
      }
    >
      <ul className="co-del-dia">
        {platos.map(({ r, i, personas, hecho }) => (
          <li key={i}>
            <button disabled={!r} onClick={() => alVer(r!.id, personas)}>
              <Plato receta={r ?? { dibujo: ['libre'] }} />
              <span className="co-n">
                <b>{r?.nombre ?? 'Esta receta ya no está'}</b>
                <small>{hecho === 'anotado' ? 'Ya está anotado en tu diario' : hecho ? 'Ya lo cocinaste' : mayuscula(['para ' + personas, ...(r ? [datosDe(r)] : [])].filter(Boolean).join(', '))}</small>
                {r && <span className="co-ver">Ver la receta</span>}
              </span>
            </button>
            <button className="boton-icono" onClick={() => void quitar(i, r)} aria-label={`Quitar ${r?.nombre ?? 'el plato'}`}>
              <Icono nombre="cerrar" tamano={20} />
            </button>
          </li>
        ))}
      </ul>
    </Hoja>
  );
}
