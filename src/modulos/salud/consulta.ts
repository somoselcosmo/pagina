/* Lo del médico, sin pantalla: qué cita sigue, qué se está acabando y la hoja que se lleva. */
import { aLaHora, laHora } from '../../base/cuando';
import { diasEntre, fechaCorta, mayuscula, MESES, nombreDe, sumarDias } from '../../base/fechas';
import { cuantos, enLista, sinTildes } from '../../base/formato';
import type { Colgado } from '../cartelera';
import { cifra, cuantoHace, lasMedidas, minutos, semanas } from './cuentas';
import { enCuatroSemanas, hm } from './sueno/cuentas';
import { MEDIDA } from './textos';
import type { Cita, DatosSalud, Remedio } from './tipos';
import { comoVan } from './zonas';

/** Con mayúscula la primera letra, aunque antes vaya un signo: «¿Puedo…». Si empieza por un número, se queda como está. */
export const enMayuscula = (t: string) => t.replace(/^[^\p{L}\p{N}]*\p{L}/u, (x) => x.toLocaleUpperCase('es'));
/** Con punto al final, si no lo trae: «3:00 p. m.» ya lo trae. */
export const conPunto = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);

// ---------- Las citas ----------

/** Las que vienen, de la más cercana a la más lejana, y las que ya pasaron, de la más reciente a la más vieja. */
export const lasCitas = ({ citas }: Pick<DatosSalud, 'citas'>, hoy: string) => ({ vienen: citas.filter((c) => c.fecha >= hoy), pasaron: citas.filter((c) => c.fecha < hoy).toReversed() });

type Cuando = Pick<Cita, 'fecha' | 'hora'>;
/** 'Martes 29 de diciembre, 3:00 p. m.' */
export const cuandoEs = ({ fecha, hora }: Cuando, hoy: string) => `${mayuscula(nombreDe(fecha))} ${fechaCorta(fecha, hoy)}${hora && `, ${laHora(hora)}`}`;

/** Hasta aquí una cita se dice con su día y su hora; de más lejos, con su mes. */
const CERCA = 6;
/** La cita en letras grandes, en renglones que caben. */
export function enGrande({ fecha, hora }: Cuando, hoy: string): string[] {
  const [faltan, dia] = [diasEntre(hoy, fecha), Number(fecha.slice(8))];
  if (faltan > CERCA) return [`El ${dia}`, `de ${MESES[Number(fecha.slice(5, 7)) - 1]}`];
  const dice = faltan === 0 ? 'Hoy' : faltan === 1 ? 'Mañana' : `${mayuscula(nombreDe(fecha))} ${dia}`;
  return hora ? [`${dice},`, laHora(hora)] : [dice];
}
/** Lo que falta decir debajo: 'Odontología, 29 de diciembre. Consultorio 204' u 'Odontología, martes a las 3:00 p. m.' */
export function debajo({ que, fecha, hora, donde }: Cita, hoy: string): string {
  const cuando = diasEntre(hoy, fecha) > CERCA ? nombreDe(fecha) + (hora && ` ${aLaHora(hora)}`) : fechaCorta(fecha, hoy);
  return conPunto(`${que}, ${cuando}`) + (donde && ` ${conPunto(donde)}`);
}

/** Hasta tantos días después de una cita se pregunta si costó algo. */
const SE_PREGUNTA = 2;
/** La que ya pasó, hoy o en estos días, y de la que no se ha dicho cuánto costó. */
export const porPagar = (d: Pick<DatosSalud, 'citas'>, hoy: string, ahora: string) =>
  d.citas.findLast((c) => !c.gasto && (c.fecha === hoy ? !!c.hora && c.hora <= ahora : c.fecha < hoy && diasEntre(c.fecha, hoy) <= SE_PREGUNTA));

// ---------- Lo que toma ----------

/** Si quedan para estos días o menos, se está acabando. */
const POCOS_DIAS = 5;
export const seAcaba = ({ quedan, alDia }: Pick<Remedio, 'quedan' | 'alDia'>) => quedan !== null && quedan <= POCOS_DIAS * alDia;
export const cuantasQuedan = (n: number) => (n ? cuantos(n, 'queda', 'quedan') : 'No quedan');
/** Como le dijeron o, si no lo escribió, cuántas al día. */
export const comoSeToma = ({ dice, alDia }: Pick<Remedio, 'dice' | 'alDia'>) => dice || (alDia === 1 ? 'Una al día' : `${alDia} al día`);

/** Como se escribe en la lista de mercado: ahí una coma separa dos cosas. */
export const enLaLista = (nombre: string) => nombre.replace(/[\s,;+()]+/g, ' ').trim();
/** Después de tantos días sin comprarla, ya no está pedida: la pudo quitar de la lista. */
const SE_OLVIDA = 30;
/** Si se puso en la lista de mercado, y si desde entonces ya salió en una compra. */
export function pedida(r: Pick<Remedio, 'nombre' | 'pedido'>, comprado: Colgado<'comprado'>, hoy: string): 'no' | 'falta' | 'comprada' {
  if (!r.pedido || diasEntre(r.pedido, hoy) > SE_OLVIDA) return 'no';
  const mia = `${sinTildes(enLaLista(r.nombre))} `;
  // Mercado puede dejar por fuera el final del nombre: «Vitamina D 2000» allá queda «Vitamina D».
  return comprado?.some((c) => c.fecha >= r.pedido && mia.startsWith(`${sinTildes(c.nombre)} `)) ? 'comprada' : 'falta';
}

// ---------- La hoja para llevar ----------

interface Fila {
  que: string;
  /** Cuánto: va al otro lado */
  es?: string;
  /** Lo que se dice de más */
  dice?: string;
}
export interface Parte {
  titulo: string;
  filas: Fila[];
}
/** Lo que ponen otros módulos. */
export interface DeOtros {
  peso: Colgado<'peso'>;
  suplementos: Colgado<'suplementos'>;
}

/** Lo que sintió hace más de esto ya no va en la hoja. */
const DIAS_ATRAS = 90;
const SEMANAS = ['Esta semana', 'Estas dos semanas', 'Estas tres semanas', 'Estas cuatro semanas'];
/** Lo que se le va a preguntar va de primero, y se puede cambiar ahí mismo. */
export const PREGUNTAS = 'Lo que quiero preguntar';

/** Lo que se le lleva al médico, además de las preguntas: sale solo de lo que ya se anotó. Una parte sin nada no va. */
export function paraLlevar(d: DatosSalud, { peso, suplementos }: DeOtros, hoy: string): Parte[] {
  const sentido = d.senti.filter((s) => s.fecha > sumarDias(hoy, -DIAS_ATRAS)).toReversed();
  const nombres = new Set(d.remedios.map((r) => sinTildes(r.nombre)));
  const van = semanas(d.movs, hoy, 4).map((s) => minutos(s.dias));
  const medidas = lasMedidas(d.tomas).map((p): Fila => {
    const cuando = `El ${fechaCorta(p.fecha, hoy)}`;
    return { que: MEDIDA[p.id].titulo, es: `${cifra(p.ahora)} ${MEDIDA[p.id].unidad}`, dice: p.antes ? `${cuando}. ${mayuscula(cuantoHace(p.desde, p.fecha))} antes, ${cifra(p.antes)}` : cuando };
  });
  const cintura = comoVan(d.cuerpo).cintura;
  if (cintura) medidas.push({ que: 'Cintura', es: `${cifra(cintura.ahora.cm)} cm`, dice: `El ${fechaCorta(cintura.ahora.fecha, hoy)}${cintura.antes ? `. ${mayuscula(cuantoHace(cintura.antes.fecha, cintura.ahora.fecha))} antes, ${cifra(cintura.antes.cm)}` : ''}` });
  const duerme = enCuatroSemanas(d.noches, hoy);
  const pesa = peso?.reduce<(typeof peso)[number] | undefined>((a, b) => (a && a.fecha > b.fecha ? a : b), undefined);
  if (pesa) medidas.push({ que: 'Peso', es: `${cifra(pesa.kg)} kg`, dice: `El ${fechaCorta(pesa.fecha, hoy)}` });
  return [
    { titulo: 'Lo que he sentido', filas: sentido.map((s) => ({ que: s.que, dice: mayuscula(fechaCorta(s.fecha, hoy)) })) },
    {
      titulo: 'Lo que tomo',
      filas: [...d.remedios.map((r) => ({ que: r.nombre, dice: comoSeToma(r) })), ...(suplementos ?? []).filter((s) => !nombres.has(sinTildes(s.nombre))).map((s) => ({ que: s.nombre, dice: s.cantidad }))],
    },
    { titulo: 'Mis alergias', filas: d.emergencia.alergias ? [{ que: d.emergencia.alergias }] : [] },
    { titulo: 'Cuánto me muevo', filas: van.some(Boolean) ? [{ que: `${SEMANAS[van.length - 1]}: ${enLista(van.map(cifra))} ${van.at(-1) === 1 ? 'minuto' : 'minutos'}` }] : [] },
    { titulo: 'Cuánto duermo', filas: duerme ? [{ que: `En promedio, ${hm(duerme.promedio)} por noche`, dice: `Anoté ${duerme.noches} noches en cuatro semanas` }] : [] },
    { titulo: 'Mis medidas', filas: medidas },
  ].filter((p) => p.filas.length);
}

/** La hoja en puro texto, para mandarla en un mensaje. */
export const enTexto = (cita: Cita, partes: readonly Parte[], hoy: string) =>
  [
    `${cita.que}. ${cuandoEs(cita, hoy)}`,
    ...[{ titulo: PREGUNTAS, filas: cita.preguntas.map((que): Fila => ({ que })) }, ...partes]
      .filter((p) => p.filas.length)
      .map((p) => [p.titulo, ...p.filas.map((f) => `- ${[f.es ? `${f.que}: ${f.es}` : f.que, f.dice].filter(Boolean).join('. ')}`)].join('\n')),
  ].join('\n\n');
