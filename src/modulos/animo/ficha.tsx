import { mayuscula } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import Cometa, { DE_TODOS } from '../dibujos/Cometa';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { animo } from './datos';
import { juntar } from './juntar';
import { estaVacio, leerAnimo, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay } from './paraTraer';
import './porFuera.css';
import type { DatosAnimo } from './tipos';

export const ficha: Ficha<DatosAnimo, Descartados> = {
  nombre: 'Ánimo',
  frase: 'Cómo te sientes, como si fuera el clima. Mueves una cometa por el cielo y se va tejiendo tu año.',
  estado: 'listo',
  hace: [
    'Mueves la cometa con el dedo: arriba si estás bien, abajo si estás mal, y a la derecha si hay agitación',
    'Un diario, con una hoja por día: lo que marcaste ya está ahí, y tú cuentas lo demás',
    'Un paraguas que guarda lo que te hizo bien, y te lo devuelve el día que llueve',
    'Un minuto para respirar, mientras la tormenta se va calmando',
    'Una ruana que se teje sola: cada día es una hilera, del color de tu cielo',
    'Si tienes Salud, tus horas de sueño contra tu cielo: así ves si se te nota cuando duermes bien',
    'Una cortina para que nadie más vea tu cielo en Inicio',
  ],
  guarda: 'Cómo estaba tu cielo cada vez que lo marcaste, a qué hora, qué lo trajo, lo que escribas y tu diario. Se queda en tu celular y lo puedes borrar cuando quieras. Ánimo mira en Salud cuánto duermes. Almanaque ve tu cielo y lo del paraguas, y la cosecha del mes, si estuvo claro o gris: las dos cosas las puedes apagar allá. El diario y lo que escribes en un mal rato no los ve ninguno.',
  anota: 'Cómo me siento',
  sello: 'cometa',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Cometa clima="despejado" cola={DE_TODOS} parte={parte} /> : <Cometa clima="sol" cola={DE_TODOS} veces={veces} />),
  forma: '260 / 400',
  // Con la cortina cerrada no hay cometa en Inicio, y no sale volando: se vería la cara que tiene hoy.
  dibujoAfuera: '.cometa',
  dibujoAdentro: '.a-vuela .cometa',

  codigo: () => import('./paquete-animo'),
  entrada: 'hoy',
  sensible: true,
  instrucciones: true,

  cajon: animo,
  leer: leerAnimo,
  vacio: estaVacio,
  comparte,
  // Solo qué días. Cómo estaba el cielo y lo que se escribió no salen de aquí.
  panal: { dias: (d) => d.marcas.map((m) => m.fecha) },

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Record<'marcas' | 'cosas' | 'escritos', number>),
  loDanado: enPartes,
  filas: filasTotales,
  cuanto: (d) => (d.marcas.length || !d.escritos.length ? cuantos(d.marcas.length, 'marca de ánimo', 'marcas de ánimo') : cuantos(d.escritos.length, 'hoja del diario', 'hojas del diario')),
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver mi cielo',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay nada marcado.' };
  },
};
