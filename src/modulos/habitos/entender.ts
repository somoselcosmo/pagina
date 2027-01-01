import { mayuscula } from '../../base/fechas';
import { limpiar, sinTildes } from '../../base/formato';
import { deDormir } from '../dormir';
import { deMoverse } from '../ejercicio';
import { LARGO, MAX_META, TODOS_LOS_DIAS, type Rato, type Solo } from './tipos';

/*
 * Entiende un hábito dicho como se dice: «leer 20 minutos de noche», «8 vasos de agua», «ir al gimnasio 3 veces por
 * semana», «llamar a mi mamá los domingos». Lo que dice cuándo o cuántas veces se quita del nombre.
 */

export interface Entendido {
  nombre: string;
  rato: Rato;
  /** Vacío si va por veces */
  dias: number[];
  veces: number;
  meta: number;
  /** Lo que otro módulo podría marcar solo */
  solo: Solo;
}

const NUMEROS: Record<string, number> = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, medio: 0.5, media: 0.5 };
const NUMERO = `(\\d{1,2}(?:[.,]\\d)?|${Object.keys(NUMEROS).join('|')})`;
const aNumero = (t: string) => NUMEROS[t] ?? Number(t.replace(',', '.'));

const DIA = '(?:lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)';
const NOMBRES = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
const cualDia = (t: string) => NOMBRES.indexOf(t.slice(0, 3));

const RATOS: Record<string, Rato> = { manana: 'manana', mananas: 'manana', noche: 'noche', noches: 'noche', tarde: 'dia', tardes: 'dia', dia: 'dia', madrugada: 'manana' };

export function entender(escrito: string): Entendido | null {
  let texto = limpiar(escrito.normalize('NFC')).replace(/[\s.,;:!]+$/, '');
  /** Sin tildes ni mayúsculas, y del mismo largo: lo que se encuentra aquí está en el mismo sitio allá. */
  let plano = sinTildes(texto);
  if (plano.length !== texto.length) return null;
  let rato: Rato | undefined;
  let dias: number[] | undefined;
  let veces = 0;
  let meta = 0;

  /** Busca algo. Si lo que se hace con eso no devuelve false, se quita del nombre; con `queda`, se deja y no se vuelve a mirar. */
  const buscar = (patron: string, hacer: (m: RegExpMatchArray) => unknown, queda = false) => {
    const m = plano.match(new RegExp(`(?<![\\p{L}\\d])(?:${patron})(?![\\p{L}\\d])`, 'u'));
    if (!m || hacer(m) === false) return false;
    const [a, b] = [m.index!, m.index! + m[0].length];
    if (queda) plano = plano.slice(0, a) + '·'.repeat(b - a) + plano.slice(b);
    else [texto, plano] = [texto, plano].map((t) => `${t.slice(0, a)} ${t.slice(b)}`);
    return true;
  };

  // ---- Cuántas veces por semana ----
  const porSemana = '(?:por|a la|en la|cada|x)(?: la)? semana|semanal(?:es)?';
  buscar(`${NUMERO} (?:veces|vez|dias?) (?:${porSemana})`, (m) => {
    const n = Math.round(aNumero(m[1]));
    if (n < 1) return false;
    veces = Math.min(7, n);
  });
  if (!veces) buscar('(?:un )?dia de por medio|un dia si y (?:otro|un dia) no|cada (?:dos|2) dias|dia por medio', () => (veces = 3));
  if (!veces) buscar('semanalmente|cada semana|todas las semanas', () => (veces = 1));

  // ---- Cuántas veces al día ----
  buscar(`${NUMERO} veces (?:al|por|en el|cada) dia|${NUMERO} veces diarias`, (m) => (meta = Math.round(aNumero(m[1] ?? m[2]))));
  buscar(`${NUMERO} vasos?(?: grandes?)? (?:de|con)(?= agua)|${NUMERO} vasos?(?: grandes?)?(?= al dia)`, (m) => (meta = Math.round(aNumero(m[1] ?? m[2]))));
  buscar(`(?:(litro y medio)|${NUMERO} litros?|(litro)) de(?= agua)`, (m) => (meta = Math.round((m[1] ? 1.5 : m[2] ? aNumero(m[2]) : 1) * 4)));

  // ---- Qué días ----
  if (!veces) {
    buscar('todos los dias|cada dia|a diario|diariamente|diari[oa]s?|al dia', () => (dias = [...TODOS_LOS_DIAS]));
    buscar('entre semana|(?:los )?dias habiles', () => (dias = [0, 1, 2, 3, 4]));
    buscar('(?:los |el |cada |en )?(?:los |el )?fin(?:es)? de semana', () => (dias = [5, 6]));
    buscar(`de (${DIA}) a (${DIA})`, (m) => {
      const [de, a] = [cualDia(m[1]), cualDia(m[2])];
      dias = TODOS_LOS_DIAS.filter((n) => (de <= a ? n >= de && n <= a : n >= de || n <= a));
    });
    buscar(`(?:todos )?(?:los |el |cada )?${DIA}(?:(?:, | y | e |, y )(?:los |el )?${DIA})*`, (m) => {
      const suyos = m[0].match(new RegExp(DIA, 'g'))!.map(cualDia);
      dias = TODOS_LOS_DIAS.filter((n) => suyos.includes(n) || dias?.includes(n));
    });
  }

  // ---- A qué hora ----
  // Lo que ayuda a acordarse se queda en el nombre: «a las 8 de la noche», «antes de dormir».
  buscar('a las? (\\d{1,2})(?:[:.](?:\\d\\d))?(?: y media| y cuarto)?(?:( ?a\\.? ?m\\.?| de la (?:manana|madrugada))|( ?p\\.? ?m\\.?)| de la (tarde|noche))?', (m) => {
    const hora = Number(m[1]);
    if (hora > 23) return false;
    rato = m[2] ? 'manana' : m[4] === 'noche' || (m[3] && hora >= 6 && hora < 12) || hora >= 18 ? 'noche' : m[3] || m[4] || hora >= 12 ? 'dia' : hora < 5 ? 'dia' : 'manana';
  }, true);
  buscar('antes de (?:dormir(?:me)?|acostar(?:me|se)|ir(?:me)? a (?:la cama|dormir))|al acostar(?:me|se)|despues de (?:la cena|comida|cenar)', () => (rato ??= 'noche'), true);
  buscar('(?:al|apenas me|despues de|en cuanto me) (?:levant|despiert|despert)\\p{L}*|en ayunas|(?:antes|despues) del? desayun(?:o|ar)|con el desayuno', () => (rato ??= 'manana'), true);
  buscar('(?:por|en|de) las? mananas? y (?:(?:por|en|de) )?las? noches?|(?:manana|dia) y noche', () => ([rato, meta] = ['dia', meta || 2]));
  buscar('(?:todas |todos )?(?:(?:por|en|de|a|cada|las|los) )(?:la |las |el )?(manana|mananas|madrugada|tarde|tardes|noche|noches)', (m) => (rato ??= RATOS[m[1]]));
  buscar('de dia|durante el dia', () => (rato ??= 'dia'));

  // ---- El nombre ----
  const seQuito = limpiar(texto) !== limpiar(escrito.normalize('NFC')).replace(/[\s.,;:!]+$/, '');
  let nombre = limpiar(texto).replace(/^(?:(?:yo )?(?:quiero|voy a|vamos a|tengo que|debo|necesito|me gustar[ií]a|empezar a|volver a|deber[ií]a) )+/i, '');
  // Lo que quedó suelto al quitar lo demás.
  if (seQuito) nombre = nombre.replace(/ +([,.;])/g, '$1').replace(/(?:[\s,.;:y]+| (?:a|de|en|por|los|las|el|la|y|e))+$/i, (fin) => (/^y$/i.test(fin) ? fin : '')).replace(/^(?:[\s,.;:]+|(?:de|en|por|y) )+/i, '');
  nombre = limpiar(nombre);
  const suelto = sinTildes(nombre);
  if (!/[\p{L}\d]/u.test(suelto)) return null;
  const deAgua = /(?<!\p{L})agua(?!\p{L})/u.test(suelto) && !/regar|matas|plantas|perr|gat|mascota/.test(suelto);
  if (deAgua && /^(?:tomar(?:me)?|beber(?:me)?)?(?: de)? ?agua$/.test(suelto)) nombre = 'Tomar agua';
  const deGastos = /(?:anot|apunt|registr|escrib|llevar|revis)\p{L}* .*(?:gasto|plata|cuentas|finanzas|movimientos)/u.test(suelto);
  const deSueno = deDormir(nombre);
  // «Acostarme a las 10» no es por la mañana.
  if (deSueno?.que === 'temprano') rato = 'noche';
  if (!rato) rato = /tender (?:la|mi) cama|madrugar|desayun|levantar(?:me|se)/.test(suelto) ? 'manana' : /dormir|acostar(?:me|se)|cenar/.test(suelto) ? 'noche' : 'dia';
  return {
    nombre: mayuscula(nombre).slice(0, LARGO.nombre).trim(),
    rato,
    dias: veces ? [] : dias?.length ? dias : [...TODOS_LOS_DIAS],
    veces: veces === 7 ? 0 : veces,
    meta: Math.min(MAX_META, Math.max(1, meta || (nombre === 'Tomar agua' ? 8 : 1))),
    solo: deAgua ? 'agua' : deGastos ? 'gastos' : meta < 2 && deSueno ? 'sueno' : meta < 2 && deMoverse(nombre) ? 'ejercicio' : '',
  };
}
