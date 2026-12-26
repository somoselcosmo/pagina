import { mayuscula } from '../../base/fechas';
import { limpiar, sinTildes } from '../../base/formato';
import { enOtraUnidad, esMenuda, PASILLOS, sinDecir } from './pasillos';
import { raiz } from '../../base/raiz';
import { buscarEnSurtido, esDelSurtido } from './surtido';
import { LARGO, type Cosa, type Pasillo, type Unidad } from './tipos';

/*
 * Entiende una lista como la escribe la gente: «2 libras de arroz, leche x4 y media docena de huevos», o una pegada de
 * WhatsApp, con una cosa por renglón. Lo que no reconoce lo deja tal cual, en «Otras cosas»: nunca se pierde nada.
 */

export interface Entendido {
  nombre: string;
  pasillo: Pasillo;
  /** 0 si no se dijo cuánto */
  cantidad: number;
  unidad: Unidad;
  /** Lo que cuesta cada una, si se sabe */
  precio: number;
  nota?: string;
  /** La que ya se había comprado o ya está en la lista */
  id?: string;
}

/** Dice si un nombre completo es el de algo que se conoce. */
type Sabe = (nombre: string) => boolean;

// ---------- Números y unidades ----------

const FRACCIONES = new Map([['1/2', 0.5], ['1/4', 0.25], ['3/4', 0.75]]);
const NUMEROS = new Map([
  ...FRACCIONES, ['un', 1], ['una', 1], ['uno', 1], ['dos', 2], ['tres', 3], ['cuatro', 4], ['cinco', 5], ['seis', 6], ['siete', 7], ['ocho', 8], ['nueve', 9], ['diez', 10], ['doce', 12],
  ['quince', 15], ['veinte', 20], ['treinta', 30], ['medio', 0.5], ['media', 0.5],
]);
const PALABRAS: [RegExp, Unidad][] = [
  [/^(libras?|lbs?)$/i, 'lb'],
  [/^(kilos?|kgs?|kilogramos?|k)$/i, 'kg'],
  [/^(gramos?|grs?|g)$/i, 'g'],
  [/^(litros?|lts?|l)$/i, 'L'],
  [/^(mililitros?|ml|cc)$/i, 'ml'],
  [/^(paquetes?|paqs?|pqts?)$/i, 'paquete'],
  [/^(bolsas?|bls)$/i, 'bolsa'],
  [/^(botellas?|garrafas?)$/i, 'botella'],
  [/^(cajas?|cajitas?)$/i, 'caja'],
  [/^(latas?|laticas?)$/i, 'lata'],
  [/^(frascos?|tarros?)$/i, 'frasco'],
  [/^docenas?$/i, 'docena'],
  [/^(cubetas?|panal(es)?|cartones|cart[oó]n)$/i, 'cubeta'],
  [/^(atados?|manojos?|ramas?|ramitos?)$/i, 'atado'],
  [/^rollos?$/i, 'rollo'],
  [/^barras?$/i, 'barra'],
];
const unidadDe = (p = '') => PALABRAS.find(([r]) => r.test(p.replace(/[.,]$/, '')))?.[1];

/** «dos», «2», «2,5», «1.500», «1/2» o «x4» */
function numeroDe(p = ''): number | undefined {
  const t = p.toLowerCase().replace(/^x(?=\d)/, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) return Number(t.replaceAll('.', ''));
  return NUMEROS.get(t) ?? (/^\d+([.,]\d+)?$/.test(t) ? Number(t.replace(',', '.')) : undefined);
}

interface Cuanto {
  cantidad: number;
  unidad?: Unidad;
  conNumero: boolean;
  /** «libra y media» */
  conMedia: boolean;
  /** La palabra que va después del número, y la que va después de todo */
  trasNumero: number;
  sigue: number;
}

/** Lee una cantidad desde una palabra: «2 libras», «una y media», «libra y media», «x4». null si ahí no hay. */
function leerCuanto(p: readonly string[], i: number): Cuanto | null {
  const n = numeroDe(p[i]);
  const conNumero = n !== undefined;
  let cantidad = n ?? 1;
  let conMedia = false;
  /** «… y media» */
  const media = () => {
    if (!/^y$/i.test(p[i] ?? '') || !/^medi[oa]$/i.test(p[i + 1] ?? '')) return;
    cantidad += 0.5;
    conMedia = true;
    i += 2;
  };
  if (conNumero) {
    i++;
    const parte = FRACCIONES.get(p[i] ?? ''); // «1 1/2»
    if (parte && Number.isInteger(cantidad)) {
      cantidad += parte;
      i++;
    }
    media();
  }
  const trasNumero = i;
  // Una letra suelta sin número, como en «vitamina K», no es una medida.
  const unidad = conNumero || (p[i] ?? '').length > 1 ? unidadDe(p[i]) : undefined;
  if (unidad) {
    i++;
    media();
  }
  return conNumero || unidad ? { cantidad, unidad, conNumero, conMedia, trasNumero, sigue: i } : null;
}

// ---------- Una cosa ----------

/** Cuánta plata: «$ 6.900», «3500», «2 mil». */
const PLATA = String.raw`(?:\$\s*(\d[\d.]*)?|(\d{1,3}(?:\.\d{3})+|\d{4,})|(\d+(?:[.,]\d+)?)\s*(?:mil|lucas))(?:\s*pesos)?`;
const cuantaPlata = (conSigno = '', sinSigno = '', miles = '') => (miles ? Number(miles.replace(',', '.')) * 1000 : Number((conSigno || sinSigno).replace(/\D/g, '')));
/** Al final: «$ 6.900», «por 4.600», «a 2.900 la libra». Después de «a», cualquier número es un precio. */
const PRECIO = new RegExp(String.raw`(?:^|\s)(?:a\s+(\d[\d.]*)|(?:(?:a|por|en|vale|cuesta)\s+)?${PLATA})(\s+c\/u|\s+(?:cada|la|el|x|por)\s+\p{L}+|\s*\/\s*\p{L}+)?$`, 'iu');
/** Al comienzo, si se pide por lo que cuesta: «2.000 de pan», «5 mil de carne». */
const EN_PLATA = new RegExp(String.raw`^${PLATA}\s+de\s+(?=\S)`, 'iu');

/** Lo que se dice al hablar y no es la cosa: «hay que comprar unos limones». */
const sinRodeos = (t: string) =>
  t
    .replace(/^(?:hay que\s+)?(?:comprar|traer|(?:me |nos )?faltan?|necesit(?:o|amos))\s+/i, '')
    .replace(/^(?:unos|unas|algunos|algunas)\s+/i, '')
    .replace(/^(?:un\s+)?par\s+de\s+/i, '2 ')
    .replace(/^\d+\s+[oa]\s+(?=\d+\s)/i, '') // «2 o 3 aguacates»
    .replace(/(?:^|\s)(?:un\s+)?cuarto\s+de\s+(?=libra|kilo)/gi, ' 1/4 ')
    .replace(/(\d\/\d)\s+de\s+(?=libra|kilo)/gi, '$1 ');

/** Lo que queda colgado mientras se escribe: «leche y», «arroz con», «tomate a». */
function sinColgar(t: string, sabe: Sabe): string {
  const corto = t.replace(/(?:(?:^|\s+)(?:y|de|del|x|por|con|para|en|la|el))+$/i, '');
  const [, antes] = corto.match(/^(.+)\s+[ae]$/i) ?? [];
  return antes && sabe(antes) ? antes : corto;
}

/** En palabras sueltas: «2lb» son dos, y lo que separa la cantidad («leche: 2», «leche - 2», «2 x leche») se quita. */
const enPalabras = (t: string) =>
  sinRodeos(t.replaceAll('½', ' 1/2 ').replaceAll('¼', ' 1/4 ').replaceAll('¾', ' 3/4 ').trim())
    .replace(/(\d)(?=(?:lbs?|kgs?|grs?|g|k|lts?|l|ml|cc)\b)/gi, '$1 ')
    .replace(/(\d)\s*[x×]\s+(?=\p{L})/giu, '$1 ')
    .replace(/(^|\s)[x×]\s*(?=\d)/gi, '$1x')
    .replace(/(^|\s)[x×]\s+(\p{L}+)/giu, (todo, a: string, p: string) => (unidadDe(p) ? `${a}1 ${p}` : todo)) // «arroz x libra»
    .replace(/\s*[:=]\s*|\s+[-–—]\s+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

/** Si va antes de un número, el número es del nombre: «pañales etapa 3», «agua de 5 litros». */
const ES_DEL_NOMBRE = /^(de|con|para|en|y|etapa|talla|n[uú]mero|tamaño|tipo)$/i;
/** «libra» sola todavía no dice de qué. «Bolsas» sola sí es algo que se compra. */
const MEDIDAS: readonly (Unidad | undefined)[] = ['lb', 'kg', 'g', 'L', 'ml', 'docena'];

type Dicho = Pick<Partes, 'nombre' | 'cantidad' | 'unidad'>;

/** «arroz 2 libras», «leche x4», «queso libra y media» */
function cuantoAlFinal(p: readonly string[]): Dicho | null {
  for (let i = 1; i < p.length; i++) {
    const b = leerCuanto(p, i);
    if (!b || b.sigue !== p.length || !(b.conNumero || b.conMedia) || ES_DEL_NOMBRE.test(p[i - 1])) continue;
    // «gaseosa 1.5» no es una y media: es la grande.
    if (!b.unidad && /\d[.,]\d/.test(p[i])) return null;
    return { nombre: p.slice(0, i).join(' '), cantidad: b.cantidad, unidad: b.unidad };
  }
  return null;
}

function nombreYCuanto(p: readonly string[], sabe: Sabe): Dicho {
  const todo = p.join(' ');
  if (sabe(todo)) return { nombre: todo, cantidad: 0 };
  const alFinal = cuantoAlFinal(p);
  // «bolsas de basura x3», «7 up x2»: lo que parece cuánto es del nombre.
  if (alFinal && sabe(alFinal.nombre)) return alFinal;
  const a = leerCuanto(p, 0);
  if (a) {
    // «2 bolsas de basura»: las bolsas son lo que se compra.
    const sinNumero = p.slice(a.trasNumero).join(' ');
    if (a.conNumero && a.unidad && sabe(sinNumero)) return { nombre: sinNumero, cantidad: a.cantidad };
    const conDe = /^de$/i.test(p[a.sigue] ?? '');
    const resto = p.slice(a.sigue + (conDe ? 1 : 0));
    if (a.conNumero || a.conMedia || (p.length === 1 && MEDIDAS.includes(a.unidad))) return { nombre: resto.join(' '), cantidad: a.cantidad, unidad: a.unidad };
    if (conDe && resto.length) {
      // «caja de leche», «caja de leche x2»
      const { nombre, cantidad, unidad } = cuantoAlFinal(resto) ?? { nombre: resto.join(' '), cantidad: 1 };
      return { nombre, cantidad, unidad: unidad ?? a.unidad };
    }
  }
  return alFinal ?? { nombre: todo, cantidad: 0 };
}

interface Partes {
  /** '' si lo escrito solo dice cuánto o a cómo */
  nombre: string;
  cantidad: number;
  unidad?: Unidad;
  /** Lo que cuesta todo, o cada una si `cadaUna` */
  plata: number;
  cadaUna: boolean;
  /** «a 2.900 la libra» */
  porCada?: Unidad;
  nota: string;
}

/** De «2 libras de tomate a 2.300 (maduros)» saca cuánto, en qué, qué cosa es, a cómo y la nota. */
function partir(texto: string, sabe: Sabe): Partes {
  let t = limpiar(texto).replace(/[.!]+$/, '');
  let nota = '';
  const quitarNota = () => {
    const [, antes, entre] = t.match(/^(.+?)\s*\(([^()]*)\)?$/) ?? [];
    if (!antes) return;
    // «huevos (una cubeta)» dice cuánto; «banano (maduros)», cómo.
    const dice = partir(entre, sabe);
    if (!raiz(dice.nombre) && (dice.cantidad || dice.plata)) t = `${antes} ${entre}`;
    else [t, nota] = [antes, limpiar(entre).slice(0, LARGO.nota)];
  };
  quitarNota();
  let plata = 0;
  let cadaUna = false;
  let porCada: Unidad | undefined;
  const [todo, trasA, ...resto] = t.match(PRECIO) ?? [];
  if (todo) {
    const cada = resto.pop();
    plata = trasA ? cuantaPlata(trasA) : cuantaPlata(...resto);
    cadaUna = /^\s*a\s/i.test(todo) || !!cada;
    porCada = unidadDe(cada?.split(/[\s/]+/).at(-1));
    t = t.slice(0, t.length - todo.length).trim();
    if (!nota) quitarNota(); // «tomates (maduros) a 2.300»
  } else {
    const [alComienzo, ...suya] = t.match(EN_PLATA) ?? [];
    if (alComienzo) [plata, t] = [cuantaPlata(...suya), t.slice(alComienzo.length)];
  }
  return { ...nombreYCuanto(enPalabras(sinColgar(t, sabe)), sabe), plata, cadaUna, porCada, nota };
}

// ---------- Toda la lista ----------

/** Lo que va al comienzo de un renglón: viñetas, casillas y números. */
const VINETA = /^\s*(?:[-*•·–—☐☑✓✔✅▪◦>]|\[[ xX]?\]|\d{1,2}[.)](?=\s))\s*/u;
/** «[24/12, 9:15 a. m.] Mamá: leche» o «24/12/26, 9:15 a. m. - Mamá: leche»: así sale lo que se copia de varios mensajes. */
const DE_MENSAJES = /^\s*(?:\[\d[^\]]*\]\s*|\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}[^-–]*[-–]\s*)[^:]{1,60}:\s*/;
/** Los pasillos, como van escritos en la lista que se comparte (compartir.ts). */
const PASILLO = new Map(PASILLOS.flatMap((p) => [[raiz(p.nombre), p.id], [raiz(p.corto), p.id]] as const));
/** «Lista de mercado», «Lista para el asado»: es el título, no algo que falte. */
const ES_TITULO = /^(?:mi |la )?(?:mercado|compras|lista(?: (?:de|del|para) [^:]*)?)$/i;

/** Lo que no se parte: una nota entre paréntesis, y la coma de un número (2,5). */
const [COMA, ESPACIO] = ['\u0001', '\u0002'];
const tapar = (t: string) => t.replace(/\([^()]*\)/g, (nota) => nota.replaceAll(',', COMA).replaceAll(' ', ESPACIO)).replace(/(\d),(?=\d)/g, `$1${COMA}`);
const destapar = (t: string) => limpiar(t.replaceAll(COMA, ',').replaceAll(ESPACIO, ' '));

/** «queso libra y media», «2 kilos y medio a 9.000»: la media es de lo que va antes, y no otra cosa. */
const esLaMedia = (antes: string, parte: string) => {
  const ultima = antes.split(/\s+/).at(-1);
  return /^medi[oa](?:\s+(?:a|por)\s|\s*\$|\s*$)/i.test(parte) && (!!unidadDe(ultima) || numeroDe(ultima) !== undefined);
};

/** En «banano, 3 libras», lo de después de la coma es del banano. */
function sigueTrasComa(antes: string, parte: string, sabe: Sabe): boolean {
  const [a, b] = [partir(antes, sabe), partir(parte, sabe)];
  return !!a.nombre && !b.nombre && !(a.cantidad && b.cantidad) && !(a.plata && b.plata);
}

/** «Yogur de fresa y banano» es uno. «Leche y pan» son dos, si se reconoce lo de cada lado. */
function sigueTrasY(antes: string, parte: string, sabe: Sabe): boolean {
  const [a, b] = [partir(antes, sabe), partir(parte, sabe)];
  // Lo de la izquierda todavía no dice qué: «libra y media de queso».
  if (!a.nombre || esLaMedia(antes, parte)) return true;
  // Si lo de la derecha dice cuánto, es otra cosa.
  if (b.cantidad > 0) return false;
  const seSabe = ({ nombre, cantidad }: Partes) => cantidad > 0 || sabe(nombre) || !!buscarEnSurtido(nombre);
  // Lo que se junta con «de» o «con» puede seguir: «yogur de fresa y…».
  const puedeSeguir = !a.cantidad && !sabe(a.nombre) && /\s(de|con|para)\s/i.test(a.nombre);
  return !seSabe(a) || !seSabe(b) || puedeSeguir;
}

/** Las cosas de un renglón: van separadas por comas, por «y» o por «+». */
function porPartes(renglon: string, sabe: Sabe): string[] {
  const salen: string[] = [];
  const pedazos = tapar(renglon).split(/(\s*,\s*|\s+[+ye]\s+)/i);
  for (let i = 0; i < pedazos.length; i += 2) {
    const parte = destapar(pedazos[i]).replace(/^[ye]\s+/i, ''); // «leche, y pan»
    if (!parte) continue;
    const antes = salen.at(-1);
    const y = /[ye]/i.test(pedazos[i - 1] ?? '');
    if (antes && (y ? sigueTrasY : sigueTrasComa)(antes, parte, sabe)) salen[salen.length - 1] = `${antes}${y ? ` ${pedazos[i - 1].trim()} ` : ' '}${parte}`;
    else salen.push(parte);
  }
  return salen;
}

interface Trozo {
  texto: string;
  /** El del título que va encima */
  pasillo?: Pasillo;
}

/** Separa las cosas: por renglones, por comas, y por «y». */
function separar(texto: string, sabe: Sabe): Trozo[] {
  const salen: Trozo[] = [];
  let encima: Pasillo | undefined;
  const renglones = texto.split(/\n|;|\.\s+(?=\p{Lu})/u);
  for (const [i, renglon] of renglones.entries()) {
    // Las negritas de WhatsApp van con asteriscos: «*Carnes:*».
    let t = limpiar(renglon.replace(DE_MENSAJES, '').replace(VINETA, '').replace(/[*_~]/g, ''));
    let pasillo = encima;
    if (ES_TITULO.test(t)) continue;
    // «Frutas y verduras:» no es una cosa: dice de qué pasillo es lo que sigue.
    const [, titulo, resto] = t.match(/^([^:,(]{2,40}):\s*(.*)$/) ?? [];
    if (titulo) {
      const conocido = buscarEnSurtido(titulo);
      const suyo = PASILLO.get(raiz(titulo)) ?? conocido?.pasillo;
      if (!resto && (!conocido || i < renglones.length - 1)) {
        encima = suyo;
        continue;
      }
      const esTitulo = PASILLO.has(raiz(titulo)) || ES_TITULO.test(titulo) || (!sabe(titulo) && !conocido && !!partir(resto, sabe).nombre);
      if (esTitulo) [t, pasillo] = [resto, suyo];
    }
    salen.push(...porPartes(t, sabe).map((x) => ({ texto: x, pasillo })));
  }
  return salen;
}

/** «2 tomates» no son dos libras, ni «12 huevos» doce cubetas. */
const SUELTAS: readonly Unidad[] = ['lb', 'kg', 'g', 'L', 'ml', 'cubeta', 'docena'];
/** Una sola letra no es nada que se compre: se está empezando a escribir. */
const esAlgo = (nombre: string) => sinTildes(nombre).replace(/[^\p{L}\p{N}]/gu, '').length > 1;

const queSabe = (suyas: ReadonlyMap<string, Cosa>): Sabe => (nombre) => suyas.has(raiz(nombre)) || !!esDelSurtido(nombre);
const porRaiz = (conocidas: readonly Cosa[]) => new Map(conocidas.map((c) => [raiz(c.nombre), c]));

/** `conocidas` son las cosas que esta persona ya ha comprado: mandan sobre el surtido. */
export function entender(texto: string, conocidas: readonly Cosa[] = []): Entendido[] {
  const suyas = porRaiz(conocidas);
  const sabe = queSabe(suyas);
  const salen = new Map<string, Entendido>();
  for (const { texto: t, pasillo } of separar(texto, sabe)) {
    const { nombre, cantidad: dicen, unidad: dicha, plata, cadaUna, porCada, nota } = partir(t, sabe);
    // «2 libras» todavía no dice qué.
    if (!esAlgo(nombre) || !raiz(nombre)) continue;
    const surte = buscarEnSurtido(nombre);
    const suya = suyas.get(raiz(nombre)) ?? suyas.get(raiz(esDelSurtido(nombre)?.nombre ?? ''));
    const deSiempre = (suya ?? surte)?.unidad ?? '';
    // «4 leches» son cuatro bolsas, pero «5 arepas» solo son cinco paquetes si así se compran siempre.
    const sueltas = SUELTAS.includes(deSiempre) || (!suya && deSiempre === 'paquete');
    // «queso a 10.900 la libra» va por libras.
    const unidad = dicha ?? (!dicen ? (porCada ?? deSiempre) : sueltas ? '' : deSiempre);
    const cantidad = dicen || sinDecir(unidad, suya?.cantidad);
    const suPrecio = () => {
      if (!plata) return suya ? enOtraUnidad(suya.precio, suya.unidad, unidad) : 0;
      if (porCada) return enOtraUnidad(plata, porCada, unidad);
      return cadaUna && !esMenuda(unidad) ? plata : plata / (cantidad || 1);
    };
    const e: Entendido = {
      // «frijoles» queda «Fríjoles»; lo que se pide con otra palabra se deja como se escribió.
      nombre: suya ? suya.nombre : surte && raiz(surte.nombre) === raiz(nombre) ? surte.nombre : mayuscula(nombre).slice(0, LARGO.nombre).trim(),
      pasillo: (suya ?? surte)?.pasillo ?? pasillo ?? 'otros',
      cantidad,
      unidad,
      precio: suPrecio(),
      ...(nota && { nota }),
      ...(suya && { id: suya.id }),
    };
    salen.set(raiz(e.nombre), e);
  }
  return [...salen.values()];
}

/** Lo que se está escribiendo de última, y lo que va antes: «leche, 2 libras de to» → «to». */
export function aMedias(texto: string, conocidas: readonly Cosa[] = []): { antes: string; nombre: string } {
  const hasta = texto.trimEnd();
  const enUnaNota = texto.lastIndexOf('(') > texto.lastIndexOf(')');
  const { nombre } = partir(texto.split(/[\n;]|,(?!\d)|\s[ye]\s/i).at(-1)!, queSabe(porRaiz(conocidas)));
  // Si ya se dijo cuánto o a cómo, no se está escribiendo el nombre.
  if (enUnaNota || !esAlgo(nombre) || !hasta.toLowerCase().endsWith(nombre.toLowerCase())) return { antes: texto, nombre: '' };
  // La «y» se vuelve coma: lo que se propone es otra cosa, aunque antes diga «yogur de fresa».
  return { antes: hasta.slice(0, -nombre.length).replace(/\s+[ye]\s+$/i, ', '), nombre };
}
