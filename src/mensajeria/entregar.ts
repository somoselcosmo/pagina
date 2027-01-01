/* Cómo se dice cada encargo antes de repartirlo, y cómo queda en su módulo. Cada uno se anota igual que si se hubiera escrito allá. */
import { elDia as elDiaLargo, laHora } from '../base/cuando';
import { mayuscula, mesCorto, mesDe, nombreDe, sumarMeses } from '../base/fechas';
import { conPuntos, cuantos, dinero, enLista, hm, nuevoId } from '../base/formato';
import type { DatosAlimentacion } from '../modulos/alimentacion/tipos';
import { ALIMENTOS } from '../modulos/alimentacion/avocado/datos/alimentos';
import { MAXIMO_DIA_ML, VASO_ML } from '../modulos/alimentacion/avocado/lib/agua';
import { crearRegistro } from '../modulos/alimentacion/avocado/lib/nutricion';
import { nuevaNota, ponerNota, tachar } from '../modulos/almanaque/cambios';
import { marcar as marcarCielo, escribir } from '../modulos/animo/cambios';
import { conMas } from '../modulos/animo/delDiario';
import { CLIMAS } from '../modulos/animo/climas';
import { ponerTarea, ponerVez } from '../modulos/casa/cambios';
import { alcanza, horaCorta, loQuePide } from '../modulos/dormir';
import { empezar, mover, ponerCosa, terminar } from '../modulos/estanteria/cambios';
import { cosaDe, enBlanco, otraTapa } from '../modulos/estanteria/nueva';
import { abonar, aportar, ponerDeuda, ponerMovimiento } from '../modulos/finanzas/cambios';
import { aspectoDe } from '../modulos/finanzas/categorias';
import type { NombreDibujo } from '../modulos/finanzas/piezas/Dibujo';
import type { DatosFinanzas } from '../modulos/finanzas/tipos';
import { caer, marcar as marcarHabito } from '../modulos/habitos/cambios';
import { agregar, marcar as echarALaBolsa } from '../modulos/mercado/cambios';
import { anotar as anotarMov, medir, medirZona, ponerCita, ponerNoche, sentir, tomar } from '../modulos/salud/cambios';
import { comoSuele, QUE } from '../modulos/salud/ques';
import { cualNoche, limiteDe } from '../modulos/salud/sueno/cuentas';
import type { Contexto, Sale } from './tipos';

export interface Queda {
  icono: NombreDibujo;
  /** Lo que se hizo, como se diría */
  titulo: string;
  /** Dónde y cómo queda */
  detalle: string;
  /** Lo que se asoma en la celda al llegar */
  corto: string;
}

/** El año sobra: aquí todo es de estos días. */
const elDia = (fecha: string, hoy: string) => elDiaLargo(fecha, hoy).replace(/ de \d{4}$/, '');
const unidos = (...partes: (string | false | undefined)[]) => partes.filter(Boolean).join(', ');
const alComienzo = (t: string) => t.charAt(0).toLocaleLowerCase('es') + t.slice(1);
const COMIO = { desayuno: 'Desayunaste', almuerzo: 'Almorzaste', cena: 'Cenaste', snacks: 'Comiste' } as const;
export const nombreDelPlato = (id: string) => ALIMENTOS.find((a) => a.id === id)!.nombre.replace(/ \(.*| (?:cocid|blanc)[oa]s?(?: de ma[ií]z| cocido)?$| natural en (?:agua|leche)$/g, '');

const elAgua = (d: DatosAlimentacion, fecha: string) => Math.round((d.agua[fecha] ?? 0) / VASO_ML);
const deCuenta = (d: DatosFinanzas, id: string) => d.cuentas.find((x) => x.id === id)?.nombre;
const enEfectivo = (d: DatosFinanzas, id: string) => d.cuentas.find((x) => x.id === id)?.clase === 'efectivo';
/** '31 dic' */
const corta = (f: string) => `${Number(f.slice(8))} ${mesCorto(mesDe(f)).slice(0, 3)}`;

export function comoQueda(e: Sale, c: Contexto): Queda {
  const x = e.dato;
  const antes = e.fecha !== c.hoy && elDia(e.fecha, c.hoy);
  switch (x.que) {
    case 'gasto':
    case 'ingreso': {
      const gasto = x.que === 'gasto';
      const icono = gasto ? aspectoDe(c.finanzas, 'gasto', x.categoria).icono : 'billete';
      return {
        icono: icono || 'billete',
        titulo: x.monto ? `${gasto ? 'Gastaste' : 'Te entraron'} ${dinero(x.monto)}` : gasto ? (x.nota ? `Gastaste en ${alComienzo(x.nota)}` : 'Un gasto') : 'Te entró plata',
        detalle: unidos(x.monto ? x.nota : '', !x.nota.startsWith(x.categoria) && (gasto || !x.nota || x.categoria !== 'Otros') && x.categoria, x.cuenta && `${gasto ? 'con' : 'a'} ${deCuenta(c.finanzas, x.cuenta)}`, x.fijo && 'es tu pago fijo', antes),
        corto: `${gasto ? '−' : '+'}${dinero(x.monto)}`,
      };
    }
    case 'abono': {
      const queda = x.debia - x.monto;
      return {
        icono: 'recibo',
        titulo: x.tipo === 'medeben' ? `${x.quien} te pagó${x.monto ? ` ${dinero(x.monto)}` : ''}` : `Abonaste${x.monto ? ` ${dinero(x.monto)}` : ''}`,
        detalle: mayuscula(unidos(x.tipo === 'debo' && x.quien, queda > 0 ? `${x.tipo === 'debo' ? 'te faltan' : 'te queda debiendo'} ${dinero(queda)}` : x.tipo === 'debo' ? 'queda pagada' : 'ya no te debe nada', x.tambien && `también como ${x.tipo === 'debo' ? 'gasto' : 'ingreso'}`, antes)),
        corto: `${x.tipo === 'debo' ? '−' : '+'}${dinero(x.monto)}`,
      };
    }
    case 'deuda':
      return x.tipo === 'medeben'
        ? { icono: 'recibo', titulo: `${x.quien || 'Alguien'} te debe${x.monto ? ` ${dinero(x.monto)}` : ''}`, detalle: 'Queda en tus deudas', corto: dinero(x.monto) }
        : { icono: 'recibo', titulo: x.monto ? `Debes ${dinero(x.monto)}` : 'Debes plata', detalle: unidos(x.quien, 'queda en tus deudas'), corto: dinero(x.monto) };
    case 'ahorro':
      return { icono: 'ahorro', titulo: x.monto ? `Ahorraste ${dinero(x.monto)}` : 'Ahorraste', detalle: x.nombre, corto: `+${dinero(x.monto)}` };
    case 'retiro':
      return { icono: 'banco', titulo: `${enEfectivo(c.finanzas, x.a) ? 'Sacaste' : 'Pasaste'} ${x.monto ? dinero(x.monto) : 'plata'}`, detalle: `De ${deCuenta(c.finanzas, x.de)} a ${enEfectivo(c.finanzas, x.a) ? alComienzo(deCuenta(c.finanzas, x.a)!) : deCuenta(c.finanzas, x.a)}. No es un gasto`, corto: dinero(x.monto) };
    case 'agua':
      return { icono: 'gota', titulo: cuantos(x.vasos, 'vaso de agua', 'vasos de agua'), detalle: unidos(`Con ${x.vasos === 1 ? 'ese' : 'esos'} llevas ${elAgua(c.alimentacion, e.fecha) + x.vasos}`, antes), corto: cuantos(x.vasos, 'vaso', 'vasos') };
    case 'comida': {
      const kcal = x.platos.reduce((t, p) => t + registroDe(p, e.fecha, x.comida).kcal, 0);
      return {
        icono: 'restaurantes',
        titulo: `${COMIO[x.comida]} ${enLista(x.platos.map((p) => `${p.cantidad > 1 ? `${p.cantidad} ` : ''}${alComienzo(nombreDelPlato(p.id))}${p.cantidad > 1 && /[aeiou]$/.test(nombreDelPlato(p.id)) ? 's' : ''}`)) || alComienzo(enLista(x.sinEncontrar))}`,
        detalle: unidos(x.platos.length > 0 && `${conPuntos(kcal)} kcal, más o menos`, x.platos.length > 0 && x.sinEncontrar.length > 0 && `falta ${enLista(x.sinEncontrar)}`, antes),
        corto: `${conPuntos(kcal)} kcal`,
      };
    }
    case 'peso':
      return { icono: 'peso', titulo: x.kg ? `Pesas ${String(x.kg).replace('.', ',')} kg` : 'Tu peso', detalle: unidos('Queda en Progreso', antes), corto: `${String(x.kg).replace('.', ',')} kg` };
    case 'mover': {
      const habito = c.habitos.habitos.find((h) => !h.hasta && h.solo === 'ejercicio');
      return { icono: 'corriendo', titulo: `${QUE[x.cual].hizo}${x.min ? ` ${cuantoTiempo(x.min)}` : ''}`, detalle: unidos(habito && x.cual === 'caminar' && x.min > 0 ? 'Y cumple tu hábito' : 'Suma a tu semana', antes), corto: cuantoTiempo(x.min).replace(/ minutos?$/, ' min') };
    }
    case 'noche': {
      const min = x.desperto - x.dormi;
      const cumple = c.habitos.habitos.some((h) => !h.hasta && h.solo === 'sueno' && alcanza({ min, dormi: x.dormi }, loQuePide(h.nombre, { min: c.salud.sueno.meta, antes: limiteDe(c.salud.sueno) })));
      const cual = e.fecha === c.hoy ? 'Anoche' : mayuscula(cualNoche(e.fecha, c.hoy));
      return { icono: 'luna', titulo: `Dormiste ${hm(min)}`, detalle: unidos(`${cual}, de ${horaCorta(x.dormi)} a ${horaCorta(x.desperto)}`, cumple ? 'y cumple tu hábito' : c.salud.noches.some((n) => n.fecha === e.fecha) && 'en vez de la que ya estaba'), corto: hm(min) };
    }
    case 'senti':
      return { icono: 'salud', titulo: x.texto, detalle: unidos('Para contarle al médico', antes), corto: 'Anotado' };
    case 'medida':
      return { icono: 'salud', titulo: `Tu ${x.cual}${x.valor ? `: ${x.valor}${x.cual === 'pulso' ? '' : ' cm'}` : ''}`, detalle: unidos('Queda en tus medidas', antes), corto: String(x.valor) };
    case 'cita':
      return { icono: 'calendario', titulo: x.con, detalle: unidos(mayuscula(elDia(e.fecha, c.hoy)), x.hora && laHora(x.hora)), corto: corta(e.fecha) };
    case 'remedio':
      return { icono: 'pastilla', titulo: x.nombre ? `Tomaste ${x.nombre}` : 'Un remedio', detalle: 'Queda descontada', corto: 'Listo' };
    case 'cielo':
      return { icono: 'cometa', titulo: x.clima ? CLIMAS[x.clima].nombre : '¿Cómo te sientes?', detalle: unidos(x.texto && `«${x.texto}»`, antes), corto: x.clima ? CLIMAS[x.clima].nombre : '' };
    case 'diario':
      return { icono: 'libreta', titulo: 'Para tu diario', detalle: unidos(`«${x.texto}»`, antes), corto: 'Diario' };
    case 'hecho': {
      if (e.a === 'habitos') return { icono: 'florecida', titulo: x.nombre || 'Un hábito', detalle: unidos('Hábito cumplido', antes), corto: 'Cumplido' };
      if (e.a === 'almanaque') return { icono: 'listo', titulo: x.nombre, detalle: 'Se tacha: ya está hecho', corto: 'Hecho' };
      const cada = x.nueva?.cada ?? c.casa.tareas.find((t) => t.id === x.id)?.cada ?? 6;
      const vuelve = sumarMeses(mesDe(e.fecha), cada);
      return { icono: 'casa', titulo: x.nombre || 'Algo de la casa', detalle: unidos(antes ? `Hecho ${antes}` : 'Hecho hoy', x.nombre && `vuelve a tocar en ${mesLargo(vuelve, c.hoy)}`), corto: 'Hecho' };
    }
    case 'cai':
      return { icono: 'hueco', titulo: x.nombre || 'Lo que estás dejando', detalle: antes ? `Se anota que caíste ${antes}` : 'Se anota que hoy caíste', corto: 'Anotado' };
    case 'falta':
      return { icono: 'mercado', titulo: enLista(x.cosas.map((y, i) => (i ? alComienzo(y.nombre) : y.nombre))) || 'Por comprar', detalle: x.cosas.length === 1 ? 'A la lista de compras' : `${x.cosas.length} cosas a la lista`, corto: `+${x.cosas.length}` };
    case 'llevo':
      return { icono: 'mercado', titulo: enLista(x.nombres), detalle: 'Pasa a la bolsa', corto: 'En la bolsa' };
    case 'nota':
      return { icono: 'calendario', titulo: x.texto, detalle: unidos(x.repite && x.repite !== 'ano' ? cadaCuanto(x.repite, x.dias) : mayuscula(elDia(e.fecha, c.hoy)), x.hora && laHora(x.hora), x.repite === 'ano' && 'cada año'), corto: corta(e.fecha) };
    case 'libro': {
      const era = c.estanteria.cosas.find((y) => y.id === x.id);
      const [titulo, detalle] = {
        acabe: [`Acabaste ${x.titulo || 'algo'}`, 'Pasa a la repisa'],
        empece: [`Empezaste ${x.titulo || 'algo'}`, 'Queda entre lo que va por la mitad'],
        pila: [x.titulo || 'Para después', era?.en === 'pila' ? 'Ya estaba en la pila' : 'A la pila, para después'],
        voy: [x.titulo, `Vas en ${era?.clase === 'serie' ? 'el capítulo' : 'la página'} ${x.va} de ${era?.largo ?? ''}`],
      }[x.paso];
      return { icono: 'estante', titulo, detalle: unidos(detalle, antes), corto: x.paso === 'voy' ? `Vas en ${x.va}` : x.paso === 'acabe' ? 'Acabado' : 'Guardado' };
    }
  }
}
/** 'media hora', '40 minutos', 'una hora y 20 minutos' */
const cuantoTiempo = (min: number) => {
  const [h, m] = [Math.floor(min / 60), min % 60];
  return h ? [`${h} ${h === 1 ? 'hora' : 'horas'}`, m && (m === 30 ? 'media' : `${m} min`)].filter(Boolean).join(' y ') : cuantos(m, 'minuto', 'minutos');
};
const mesLargo = (mes: string, hoy: string) => `${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][Number(mes.slice(5)) - 1]}${mes.slice(0, 4) === hoy.slice(0, 4) || sumarMeses(mesDe(hoy), 12) > mes ? '' : ` de ${mes.slice(0, 4)}`}`;
const cadaCuanto = (r: string, dias: number[]) =>
  r === 'semana' && dias.length ? `Cada ${enLista(dias.map((d) => nombreDe(`2026-01-0${5 + d}`)))}` : { dia: 'Todos los días', semana: 'Cada semana', dos: 'Cada dos semanas', mes: 'Cada mes', ano: 'Cada año' }[r]!;

function registroDe(p: { id: string; cantidad: number }, fecha: string, comida: 'desayuno' | 'almuerzo' | 'cena' | 'snacks') {
  const a = ALIMENTOS.find((y) => y.id === p.id)!;
  return crearRegistro(a, fecha, comida, a.porciones[0]?.nombre ?? 'g', a.porciones.length ? p.cantidad : 100 * p.cantidad);
}

/** Los datos de ese módulo, ya con el encargo. */
export function entregar(e: Sale, c: Contexto): Partial<Contexto> {
  const x = e.dato;
  const { fecha } = e;
  const [f, h] = [c.finanzas, c.habitos];
  // Igual que al anotar allá: lo que se guarda de salud lleva desde cuándo se dio el permiso.
  const ahora = new Date().toISOString();
  const al = { ...c.alimentacion, permiso: c.alimentacion.permiso || ahora };
  switch (x.que) {
    case 'gasto':
    case 'ingreso':
      return { finanzas: ponerMovimiento(f, { id: nuevoId(), tipo: x.que, monto: x.monto, categoria: x.categoria, fecha, nota: x.nota, ...(x.cuenta && x.cuenta !== f.cuentas[0]?.id && { cuenta: x.cuenta }), ...(x.fijo && { fijo: x.fijo }) }) };
    case 'abono': {
      const [ultimo, tipo] = [f.movimientos.find((m) => m.id === f.deudas.find((d) => d.id === x.id)?.abonos.at(-1)?.mov), x.tipo === 'debo' ? ('gasto' as const) : ('ingreso' as const)];
      const mov = x.tambien ? { id: nuevoId(), tipo, monto: x.monto, categoria: ultimo?.categoria ?? 'Otros', fecha, nota: x.quien, ...(ultimo?.cuenta && { cuenta: ultimo.cuenta }) } : undefined;
      return { finanzas: abonar(f, x.id, { fecha, monto: x.monto, ...(mov && { mov: mov.id }) }, undefined, mov) };
    }
    case 'deuda':
      return { finanzas: ponerDeuda(f, { id: nuevoId(), nombre: x.quien, tipo: x.tipo, monto: x.monto, nota: '', abonos: [] }) };
    case 'ahorro':
      return { finanzas: aportar(f, x.meta, { fecha, monto: x.monto }) };
    case 'retiro':
      return { finanzas: { ...f, traslados: [...f.traslados, { id: nuevoId(), fecha, monto: x.monto, de: x.de, a: x.a, nota: enEfectivo(f, x.a) ? 'Cajero' : '' }] } };
    case 'agua':
      return { alimentacion: { ...al, agua: { ...al.agua, [fecha]: Math.min(MAXIMO_DIA_ML, (al.agua[fecha] ?? 0) + x.vasos * VASO_ML) } } };
    case 'comida':
      return { alimentacion: { ...al, registros: [...al.registros, ...x.platos.map((p) => registroDe(p, fecha, x.comida))] } };
    case 'peso':
      return { alimentacion: { ...al, permisoPeso: al.permisoPeso || ahora, pesos: { ...al.pesos, [fecha]: x.kg } } };
    case 'mover':
      return { salud: anotarMov(c.salud, { fecha, que: x.cual, min: x.min, como: comoSuele(x.cual) }) };
    case 'noche':
      return { salud: ponerNoche(c.salud, { ...c.salud.noches.find((n) => n.fecha === fecha), fecha, dormi: x.dormi, desperto: x.desperto }) };
    case 'senti':
      return { salud: sentir(c.salud, { fecha, que: x.texto }) };
    case 'medida':
      return { salud: x.cual === 'cintura' ? medirZona(c.salud, fecha, 'cintura', x.valor) : medir(c.salud, fecha, { pulso: x.valor }) };
    case 'cita':
      return { salud: ponerCita(c.salud, nuevoId(), { que: x.con, fecha, hora: x.hora, donde: '' }) };
    case 'remedio':
      return { salud: tomar(c.salud, x.id, c.hoy) };
    case 'cielo':
      return { animo: marcarCielo(c.animo, { id: nuevoId(), fecha, hora: fecha === c.hoy ? c.ahora : '', ...x.punto, que: x.trae, texto: x.texto }) };
    case 'diario': {
      const ya = c.animo.escritos.find((y) => y.id === fecha)?.texto;
      return { animo: escribir(c.animo, fecha, ya ? conMas(ya, x.texto) : x.texto) };
    }
    case 'hecho':
      if (e.a === 'habitos') return { habitos: marcarHabito(h, x.id, fecha, 1) };
      if (e.a === 'almanaque') return { almanaque: tachar(c.almanaque, x.id, c.hoy) };
      return {
        casa: x.nueva
          ? ponerTarea(c.casa, { id: nuevoId(), cosa: x.nueva.cosa, nombre: x.nombre, cada: x.nueva.cada, desde: c.hoy, veces: [{ id: nuevoId(), fecha, quien: 'yo', costo: 0 }] })
          : ponerVez(c.casa, x.id, { id: nuevoId(), fecha, quien: 'yo', costo: 0 }),
      };
    case 'cai':
      return { habitos: caer(h, x.id, fecha, true) };
    case 'falta':
      return { mercado: agregar(c.mercado, x.cosas) };
    case 'llevo':
      return { mercado: x.ids.reduce((d, id) => echarALaBolsa(d, id, true), c.mercado) };
    case 'nota':
      return { almanaque: ponerNota(c.almanaque, nuevaNota({ que: x.texto, fecha, hora: x.hora, repite: x.repite, dias: x.dias })) };
    case 'libro': {
      const e1 = c.estanteria;
      // Si estaba en la pila, o ya se había acabado, es que se empezó.
      const vaEn = () => mover(e1.cosas.some((y) => y.id === x.id && y.en === 'voy') ? e1 : empezar(e1, x.id, c.hoy), x.id, x.va, c.hoy);
      const final = { id: nuevoId(), fecha, parecio: '' as const, dejo: '' };
      if (x.id) return { estanteria: x.paso === 'acabe' ? terminar(e1, x.id, final) : x.paso === 'empece' ? empezar(e1, x.id, c.hoy) : x.paso === 'voy' ? vaEn() : e1 };
      const en = x.paso === 'acabe' ? 'repisa' : x.paso === 'empece' ? 'voy' : 'pila';
      return { estanteria: ponerCosa(e1, cosaDe({ ...enBlanco(en, fecha, otraTapa(null, e1.cosas)), clase: x.clase, titulo: x.titulo, parecio: '' }, c.hoy)) };
    }
  }
}
