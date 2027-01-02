/* Las instrucciones de Finanzas: qué dice el marranito, cuánta plata hay hoy, el tope del mes, lo importante y dónde está cada cosa. */
import { useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { diasDelMes, mesDe } from '../../base/fechas';
import { useHoy } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import type { NombreIcono } from '../../piezas/Icono';
import Molde, { DATOS_AQUI, LoImportante, type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import { MontoGrande, TeclasMonto, useMonto, type Escrito } from '../../piezas/Monto';
import { usePlata } from '../../piezas/plata';
import Marranito from '../dibujos/Marranito';
import type { PropsInstrucciones } from '../ficha';
import { ajustarSaldo, ponerLimite, ponerTope } from './cambios';
import { aspecto, Ficha } from './categorias';
import { saldo } from './cuentas';
import { finanzas } from './datos';
import Grande from './piezas/Grande';
import { paraDecir } from './ritmo';
import { CATEGORIAS_BASE, PRINCIPAL } from './tipos';
import { pulsar, valorDe } from '../../base/calculadora';

// ---------- El marranito ----------

/** Con qué se prueba. Entre todos se pasan: así se ve también qué cara pone. */
const HABIA = 500_000;
const GASTOS = [
  { que: 'Almuerzo', monto: 18_000 },
  { que: 'Mercado', monto: 180_000 },
  { que: 'Luz', monto: 95_000 },
  { que: 'Zapatos', monto: 250_000 },
];
function ElMarranito() {
  const p = usePlata();
  const [puestos, setPuestos] = useState<readonly string[]>([]);
  /** La última moneda que entró o salió. */
  const [moneda, setMoneda] = useState<{ id: string; va: 'entra' | 'sale' }>();
  const queda = HABIA - GASTOS.reduce((t, g) => t + (puestos.includes(g.que) ? g.monto : 0), 0);
  const tocar = (que: string) => {
    const quita = puestos.includes(que);
    setPuestos(quita ? puestos.filter((x) => x !== que) : [...puestos, que]);
    setMoneda({ id: `${que} ${puestos.length}`, va: quita ? 'entra' : 'sale' });
  };
  return (
    <>
      <div className="ins-marranito" aria-live="polite">
        <Marranito parte={queda < 0 ? 1 : queda / HABIA} cara={queda < 0 ? 'mal' : 'bien'} moneda={moneda}>
          <span className="m-etiqueta">{queda < 0 ? 'Te pasaste por' : 'Te quedan'}</span>
          <Grande valor={Math.abs(queda)} tope="2.25rem" />
          <span className="m-de">de {p.plata(HABIA)}</span>
        </Marranito>
      </div>
      <div className="ins-gastos" role="group" aria-label="Gastos de ejemplo">
        {GASTOS.map((g) => (
          <button type="button" key={g.que} aria-pressed={puestos.includes(g.que)} onClick={() => tocar(g.que)}>
            <Ficha nombre={g.que} {...aspecto(g.que)} />
            <span>
              {g.que}
              <b>{p.plata(g.monto)}</b>
            </span>
          </button>
        ))}
      </div>
      <p className="ins-nota">Esto es un ejemplo y no se guarda.</p>
    </>
  );
}

// ---------- Cuánto hay, y el tope ----------

function Cuanto({ etiqueta, escrito, children }: { etiqueta: string; escrito: Escrito; children: string }) {
  const campo = useRef<HTMLInputElement>(null);
  return (
    <>
      <MontoGrande etiqueta={etiqueta} escrito={escrito} campo={campo} />
      <p className="ins-nota ins-centro" aria-live="polite">
        {children}
      </p>
    </>
  );
}

// ---------- Lo importante, y dónde está cada cosa ----------

const IMPORTANTE: readonly (readonly [NombreIcono, string, string])[] = [
  ['alerta', 'Nunca te pide claves', 'Ni claves, ni números de tarjeta o de cuenta. Si alguien te los pide a nombre de la app, es un engaño.'],
  ['banco', 'No se conecta con tu banco', 'Solo sabe lo que tú anotas. Si no lo anotas, no cuenta.'],
  DATOS_AQUI,
];
const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Resumen', icono: 'resumen', para: 'Cuánta plata tienes hoy, cómo va el mes y en qué se va.' },
  { texto: 'Movimientos', icono: 'movimientos', para: 'Todo lo que anotaste, día por día. Ahí lo buscas o lo corriges.' },
  { texto: 'Anotar', icono: 'mas', moneda: true, para: 'Escribes cuánto fue y tocas en qué. También lo que te entra.' },
  { texto: 'Presupuesto', icono: 'presupuestos', para: 'El tope del mes, y un límite para lo que quieras cuidar.' },
  { texto: 'Metas', icono: 'metas', para: 'Para qué estás ahorrando, lo que debes y lo que te deben.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  const datos = useCajon(finanzas);
  const hoy = useHoy();
  const p = usePlata();
  const guardar = useGuardar();
  /** Con varias cuentas no se pregunta: no se sabría en cuál va. */
  const unaSola = datos.cuentas.length < 2;
  const [habia] = useState(() => Math.max(0, saldo(datos, hoy)));
  const tengo = useMonto(habia);
  const campo = useRef<HTMLInputElement>(null);
  /** El tope de cada categoría, escrito como texto: así se ve la cuenta mientras se escribe. */
  const [cuentas, setCuentas] = useState<Record<string, string>>(() =>
    Object.fromEntries(CATEGORIAS_BASE.gasto.map((c) => [c, datos.presupuestos[c] ? String(Math.round(datos.presupuestos[c])) : ''])),
  );
  const [elegida, setElegida] = useState<string>(CATEGORIAS_BASE.gasto[0]);
  const montoDe = (c: string) => Math.max(0, valorDe(cuentas[c] ?? ''));
  /** El tope del mes es la suma de los topes de las categorías. */
  const total = CATEGORIAS_BASE.gasto.reduce((s, c) => s + montoDe(c), 0);
  const cambiaLimites = CATEGORIAS_BASE.gasto.some((c) => montoDe(c) !== (datos.presupuestos[c] ?? 0));
  const alDia = paraDecir(total / diasDelMes(mesDe(hoy)));
  const escrito: Escrito = {
    cuenta: cuentas[elegida] ?? '',
    monto: montoDe(elegida),
    intacto: false,
    tocar(tecla) {
      setCuentas((x) => ({ ...x, [elegida]: pulsar(x[elegida] ?? '', tecla) }));
    },
    poner(n) {
      setCuentas((x) => ({ ...x, [elegida]: String(Math.round(n) || '') }));
    },
  };
  /** Solo se guarda lo que de verdad cambió. Si no se puede, lo dice y se queda ahí. */
  const terminar = async () => {
    const cambioSaldo = unaSola && tengo.monto !== habia;
    if (
      !(cambioSaldo || cambiaLimites) ||
      (await guardar(() =>
        finanzas.cambiar((d) => {
          let x = cambioSaldo ? ajustarSaldo(d, PRINCIPAL, tengo.monto, hoy) : d;
          if (!cambiaLimites) return x;
          for (const c of CATEGORIAS_BASE.gasto) if (montoDe(c) !== (d.presupuestos[c] ?? 0)) x = ponerLimite(x, c, montoDe(c));
          return ponerTope(x, total);
        }),
      ))
    )
      alTerminar();
  };
  const pasos: PasoDeInstrucciones[] = [
    { id: 'marranito', titulo: 'El marranito te cuenta', dice: 'El borde es la plata que te queda en el mes. Toca unos gastos.', que: <ElMarranito /> },
    ...(unaSola
      ? [
          {
            id: 'tengo',
            titulo: '¿Cuánta plata tienes hoy?',
            dice: 'Suma el efectivo, el banco y Nequi.',
            que: (
              <Cuanto etiqueta="Cuánta plata tienes hoy, en pesos" escrito={tengo}>
                Más o menos también sirve. La corriges cuando quieras.
              </Cuanto>
            ),
            pie: <TeclasMonto escrito={tengo} />,
            boton: tengo.monto ? undefined : 'Ahora no',
          },
        ]
      : []),
    {
      id: 'limites',
      titulo: '¿Cuánto quieres gastar en cada cosa?',
      dice: 'Toca una categoría y escribe su tope del mes. Las que dejes vacías no tienen tope.',
      que: (
        <>
          <MontoGrande etiqueta={`Tope de ${elegida}, en pesos`} escrito={escrito} campo={campo} />
          <p className="ins-nota ins-centro ins-total" aria-live="polite">
            {total
              ? `Entre todas suman ${p.plata(total)} al mes${alDia >= 100 ? `, unos ${p.plata(alDia)} al día` : ''}.`
              : 'Sin topes, el marranito mide contra lo que te entre en el mes.'}
          </p>
          <div className="ins-gastos ins-topes" role="group" aria-label="Categorías con tope">
            {CATEGORIAS_BASE.gasto.map((c) => (
              <button type="button" key={c} aria-pressed={elegida === c} onClick={() => setElegida(c)}>
                <Ficha nombre={c} {...aspecto(c)} />
                <span>
                  {c}
                  <b>{montoDe(c) ? p.plata(montoDe(c)) : 'Sin tope'}</b>
                </span>
              </button>
            ))}
          </div>
        </>
      ),
      pie: <TeclasMonto escrito={escrito} />,
      boton: total ? undefined : 'Ahora no',
    },
    { id: 'importante', titulo: 'Antes de empezar', dice: 'Tres cosas que sí hay que leer.', que: <LoImportante cosas={IMPORTANTE} />, importante: true, boton: 'Entendido' },
    {
      id: 'donde',
      titulo: 'Dónde está cada cosa',
      dice: 'Toca los botones para ver qué hay en cada parte.',
      que: (
        <DondeEsta de="Finanzas" partes={PARTES}>
          <p className="ins-nota">Si usabas Mis Finanzas, trae tus datos en Opciones, arriba a la derecha.</p>
        </DondeEsta>
      ),
      boton: 'Entrar a Finanzas',
    },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
