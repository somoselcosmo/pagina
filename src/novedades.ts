import type { IdModulo } from './modulos/catalogo';
import type { NombreIcono } from './piezas/Icono';

/** Lo que trajo una versión, dicho para quien la usa. */
export type Novedad = {
  version: string;
  /** El día que se publicó */
  fecha: string;
  titulo: string;
  cosas: readonly string[];
  /** Lleva el dibujo de su módulo o, si es de toda la app, un ícono */
} & ({ modulo: IdModulo; icono?: never } | { icono: NombreIcono; modulo?: never });

/**
 * Las novedades que se ven en la campana de Inicio, de la más nueva a la más vieja. Van las versiones que se publicaron: lo de
 * una que no salió sola se cuenta en la que la trajo. Cada versión nueva se escribe aquí arriba; sin eso no pasan las pruebas.
 */
export const NOVEDADES: readonly [Novedad, ...Novedad[]] = [
  {
    version: '0.38.0',
    fecha: '2027-01-02',
    titulo: 'Tus datos, con tu permiso',
    icono: 'listo',
    cosas: [
      'Antes de guardar algo de salud, la app te pide permiso. Es una sola vez.',
      'En Ajustes ves cuándo lo diste, y ahí lo puedes quitar.',
      'En Alimentación puedes borrar solo el peso, sin perder el diario.',
      'En Presupuesto, los topes se ponen y se cambian deslizando.',
    ],
  },
  {
    version: '0.37.1',
    fecha: '2027-01-02',
    titulo: 'Finanzas, más claro',
    modulo: 'finanzas',
    cosas: [
      'Los topes de cada categoría se llenan deslizando el dedo.',
      'Cada mes empieza con lo que quedó del anterior.',
      'Lo que se gasta en una categoría sin tope no cuenta contra el tope del mes.',
    ],
  },
  {
    version: '0.37.0',
    fecha: '2027-01-01',
    titulo: 'Cada módulo te enseña',
    icono: 'info',
    cosas: [
      'La primera vez que abres uno salen unos pasos cortos, para probar ahí mismo.',
      'Lo que escribas en ellos queda puesto: tu primer hábito, la lista, tu cielo.',
      'Las ves cuando quieras en Ajustes, Mis módulos.',
      'Casa se apagó: más adelante será otra cosa. Lo que anotaste sigue guardado.',
    ],
  },
  {
    version: '0.36.0',
    fecha: '2027-01-01',
    titulo: 'Salud, en cuatro partes',
    modulo: 'salud',
    cosas: [
      'Registros: escribes «caminé 40 minutos, sentadillas 3 de 12» y queda anotado.',
      'Ahí mismo van las medidas de tu cuerpo, si tienes una meta de peso.',
      'Sueño: cada noche es una luna que cruza el cielo, y el historial va por semanas.',
      'Info: artículos cortos sobre dormir, moverte y tu pulso, con sus fuentes.',
    ],
  },
  {
    version: '0.35.0',
    fecha: '2027-01-01',
    titulo: 'Dormir también es un hábito',
    modulo: 'habitos',
    cosas: [
      '«Dormir 7 horas» o «Acostarme temprano» se marcan solos con tus noches.',
      'Si falta la noche, la anotas desde Hábitos o desde Inicio, y queda en Salud.',
      'En Dormir ves cómo va tu hábito, o lo creas con un toque. La meta es la misma.',
      'En Anotar puedes escribir «anoche dormí de 11 a 6». Sale también en la cosecha.',
    ],
  },
  {
    version: '0.34.0',
    fecha: '2026-12-31',
    titulo: 'Dormir y mi cielo',
    modulo: 'animo',
    cosas: [
      'En Ruana y en Dormir: cómo estuvo tu cielo según las horas que dormiste.',
      'Corres el dedo por las horas y la cometa vuela al cielo de esos días.',
      'Almanaque y la cosecha ya ven tu cielo sin pedir permiso. Se puede apagar.',
      'En iPhone, el ícono ya viene dentro de la app, para que no salga una letra.',
    ],
  },
  {
    version: '0.33.4',
    fecha: '2026-12-30',
    titulo: 'Preguntas y días sin marcar',
    modulo: 'animo',
    cosas: ['En el diario, las preguntas salen al azar, y hay muchas más.', 'Si ayer no marcaste tu cielo, lo marcas desde Hoy o desde el diario.'],
  },
  {
    version: '0.33.3',
    fecha: '2026-12-30',
    titulo: 'Tu copia, sin que se cierre',
    icono: 'traer',
    cosas: ['En el navegador, abrir tus archivos ya no cierra la página.', 'Si se cierra, toca «Tráela así»: la puedes pegar.'],
  },
  {
    version: '0.33.2',
    fecha: '2026-12-30',
    titulo: 'Otra forma de abrir tu copia',
    icono: 'traer',
    cosas: ['Si la app se cierra al escoger la copia, hay otra manera de abrirla.'],
  },
  {
    version: '0.33.1',
    fecha: '2026-12-30',
    titulo: 'Traer tu copia, más fácil',
    icono: 'traer',
    cosas: ['Si la app se cierra al escoger la copia, al abrirla sigues ahí.', 'En Archivos o Drive, toca Compartir y escoge La Colmena.'],
  },
  {
    version: '0.33.0',
    fecha: '2026-12-30',
    titulo: 'Dormir y Tu cuerpo',
    modulo: 'salud',
    cosas: ['Anota a qué hora te dormiste y mira si duermes lo suficiente.', 'Toca «Me voy a dormir»: al despertar, las horas ya están puestas.', 'En Tu cuerpo, escoge qué zonas medir y mira cuánto cambian.', 'El pulso se toma al despertar. Medirme ahora está en Cómo voy.'],
  },
  {
    version: '0.32.2',
    fecha: '2026-12-30',
    titulo: 'Salud, más clara',
    modulo: 'salud',
    cosas: ['La primera vez que te mides, la prueba de la silla ya no falla.', 'La meta dice qué es: minutos de ejercicio en toda la semana.', 'Cada medida explica su número. En el pulso, lo normal es de 60 a 100.', 'Si una medición queda a medias, te dice qué falta y sigue desde ahí.'],
  },
  {
    version: '0.32.1',
    fecha: '2026-12-29',
    titulo: 'Arreglos pequeños',
    modulo: 'animo',
    cosas: ['El diario guarda la pregunta con tu respuesta, y caben varias en una hoja.', 'En Hábitos, toca el dibujo de un hábito para escoger otro. Hay cinco nuevos.', 'En Finanzas, toca el marranito y te explica de dónde salen las cifras.', 'También te dice cuánta plata tienes aparte de lo que entró en el mes.'],
  },
  {
    version: '0.32.0',
    fecha: '2026-12-29',
    titulo: 'Un solo plan de ejercicio',
    modulo: 'habitos',
    cosas: ['Tus días de Hábitos y los de tu comida se comparan, y tú escoges cuál vale.', 'Si primero lo dices en Alimentación, el hábito se siembra solo.', 'Almanaque pone el ejercicio en los días que escogiste.', 'Inicio te recuerda lo que tomas cada día, sin decir qué es.'],
  },
  {
    version: '0.31.0',
    fecha: '2026-12-29',
    titulo: 'La cosecha del mes',
    icono: 'inicio',
    cosas: ['Cada mes queda en un frasco de miel, con su nombre y lo que lo hizo distinto.', 'Le puedes pegar una frase: en un año el frasco se abre y te la muestra.', 'Siembras una sola cosa para el mes que sigue, y después ves cómo le fue.', 'Los frascos quedan en una repisa, en Mi panal, y van en la copia.'],
  },
  {
    version: '0.30.0',
    fecha: '2026-12-28',
    titulo: 'Mi panal',
    icono: 'inicio',
    cosas: ['En Inicio hay un panal que se llena de miel con lo que haces.', 'Cada módulo tiene su celda: se llena al usarlo siete días, seguidos o no.', 'Lo que ya tenías anotado cuenta, y una celda llena no se vacía nunca.', 'Dos son secretas. Tu panal también va en la copia.'],
  },
  {
    version: '0.29.0',
    fecha: '2026-12-28',
    titulo: 'Veinte recetas más',
    modulo: 'alimentacion',
    cosas: ['Sobrebarriga, carne desmechada, bistec, chuleta, albóndigas y más.', 'Sopas como el mondongo y el viudo, y granos como los fríjoles con garra.', 'Están en Cocina, y también salen al llenar la semana.'],
  },
  {
    version: '0.28.1',
    fecha: '2026-12-28',
    titulo: 'Ahora se llama La Colmena',
    icono: 'inicio',
    cosas: ['La app se llama La Colmena.', 'Los módulos tienen nombres más cortos: Almanaque, Casa y Estantería.', '«Lléname la semana» empieza por lo que hay en tu casa.', 'Tus datos siguen igual.'],
  },
  {
    version: '0.28.0',
    fecha: '2026-12-28',
    titulo: 'Todos los módulos en Inicio',
    icono: 'inicio',
    cosas: ['Ya no hay Tienda: los módulos que te faltan están en Inicio, a lápiz.', 'Al tocar uno por primera vez, te cuenta cómo funciona y qué guarda.', 'Se descarga ahí mismo, solo si lo quieres.', 'Para volver a verlo, o para quitarlo, ve a Ajustes, en «Mis módulos».'],
  },
  {
    version: '0.27.1',
    fecha: '2026-12-28',
    titulo: 'El teclado, sin saltos',
    icono: 'mas',
    cosas: ['Al abrir y cerrar el teclado, la pantalla se desliza.', 'Mientras escribes, la hoja se queda quieta.', 'En Anotar, la X borra de una vez todo lo escrito.', 'Anotar ya no se queda trabado cuando quitas todas las tarjetas.'],
  },
  {
    version: '0.27.0',
    fecha: '2026-12-27',
    titulo: 'Anota todo junto',
    icono: 'mas',
    cosas: ['En Anotar, escribe o dicta todo como lo dirías, y cada cosa vuela a su celda.', 'Toca una tarjeta para corregirla o mandarla a otra celda.', 'Lo que no entienda te lo pregunta, y la próxima vez ya lo sabe.', 'Todo pasa en tu celular, sin internet.'],
  },
  {
    version: '0.26.0',
    fecha: '2026-12-27',
    titulo: 'Deja un mal hábito',
    modulo: 'habitos',
    cosas: ['Los malos hábitos son grietas en tu matera, por donde se riega lo bueno.', 'Marcas solo si caes, y cada día sin caer la va sellando con dorado.', 'Escoge con qué la tapas cuando te den ganas.', 'Está en Hábitos, en «Nuevo». Ningún otro módulo lo ve.'],
  },
  {
    version: '0.25.0',
    fecha: '2026-12-27',
    titulo: 'Un diario en Ánimo',
    modulo: 'animo',
    cosas: ['Una hoja por día: lo que marcaste ya está ahí, y tú cuentas lo demás.', 'Busca una palabra, o mira cualquier mes.', 'Guarda una frase en el paraguas, para un día de lluvia.', 'Ningún otro módulo lo ve.'],
  },
  {
    version: '0.24.1',
    fecha: '2026-12-27',
    titulo: 'Los hábitos que faltan',
    modulo: 'habitos',
    cosas: ['En Inicio, al marcar un hábito, su puesto lo toma uno que te falta.', 'El «+» del final cuenta solo los que faltan.'],
  },
  {
    version: '0.24.0',
    fecha: '2026-12-27',
    titulo: 'Un Inicio nuevo',
    icono: 'inicio',
    cosas: ['Arriba, lo que falta hoy, y lo resuelves ahí mismo.', 'Tus módulos, en un panal. Deja el dedo quieto en una celda y la mueves.', 'El botón «Anotar», en el centro, sirve para todo.', 'La cortina de Ánimo ahora se cierra adentro, en «Tapar mi cielo en Inicio».'],
  },
  {
    version: '0.23.0',
    fecha: '2026-12-27',
    titulo: 'Salud',
    modulo: 'salud',
    cosas: ['Un módulo nuevo: te mueves, te mides y ves si estás en mejor forma.', 'Lo del médico: tus citas, lo que tomas y una hoja lista para llevar.', 'Alimentación avisa si tu meta de comida no cuadra con lo que te mueves.', 'Si ya tenías un hábito de ejercicio, únelo con Salud en «Cambiar».'],
  },
  {
    version: '0.21.0',
    fecha: '2026-12-27',
    titulo: 'El agua es un hábito',
    modulo: 'habitos',
    cosas: ['El agua sale en Alimentación solo si siembras «Tomar agua» en Hábitos.', 'La marcas en cualquiera de los dos, y los vasos son los mismos.', 'La meta de vasos ahora se pone en Hábitos.', 'El agua que ya habías anotado sigue guardada.'],
  },
  {
    version: '0.20.0',
    fecha: '2026-12-26',
    titulo: 'Empezar de cero',
    icono: 'ajustes',
    cosas: ['Al final de Ajustes, un botón para dejar la app como recién instalada.', 'Antes de borrar, te ofrece guardar una copia.'],
  },
  {
    version: '0.19.0',
    fecha: '2026-12-26',
    titulo: 'Del menú a Mercado',
    modulo: 'alimentacion',
    cosas: ['El menú de la semana dice cuántas cosas te faltan, y de ahí pasan a Mercado.', 'En cada receta marcas lo que ya tienes, y lo demás pasa a Mercado.', 'Lo que compras en Mercado queda como «Hay en casa».', 'Lo que siempre tienes, como la sal, se marca todo de una vez.'],
  },
  {
    version: '0.18.0',
    fecha: '2026-12-26',
    titulo: 'La campana',
    icono: 'campana',
    cosas: ['En Inicio, una campana con lo que trae cada versión.', 'Un punto azul avisa cuando hay algo que no has visto.'],
  },
  {
    version: '0.17.0',
    fecha: '2026-12-26',
    titulo: 'Cocina',
    modulo: 'alimentacion',
    cosas: ['Recetas paso a paso, dentro de Alimentación.', 'El menú de la semana. El plato de hoy sale en Inicio y en Almanaque.', 'Lo que falta comprar pasa a Mercado con un toque.'],
  },
  {
    version: '0.16.0',
    fecha: '2026-12-26',
    titulo: 'Estantería',
    modulo: 'estanteria',
    cosas: ['Un módulo nuevo: lo que lees, ves y oyes, en su repisa.', 'Una cinta marca por dónde vas y te dice cuándo acabas.', 'Al salir de cualquier módulo, Inicio sigue donde estaba.'],
  },
  {
    version: '0.15.0',
    fecha: '2026-12-25',
    titulo: 'Almanaque',
    modulo: 'almanaque',
    cosas: ['Un módulo nuevo: qué toca hoy, en hojas que se arrancan.', 'Junta lo de los otros módulos con lo que escribas a lápiz.', 'Si lo prendes, manda un aviso al día.'],
  },
  {
    version: '0.14.0',
    fecha: '2026-12-25',
    titulo: 'Casa',
    modulo: 'casa',
    cosas: ['Un módulo nuevo: lo que toca hacerle a la casa cada tanto.', 'Las cosas se empolvan, y les pasas el trapo con el dedo.', 'En la nevera quedan los teléfonos y las garantías.'],
  },
  {
    version: '0.13.1',
    fecha: '2026-12-25',
    titulo: 'La app se llama Colmena',
    icono: 'etiqueta',
    cosas: ['Tiene nombre propio, y una C hecha de celdas como ícono.'],
  },
  {
    version: '0.13.0',
    fecha: '2026-12-25',
    titulo: 'Ánimo',
    modulo: 'animo',
    cosas: ['Un módulo nuevo: cómo te sientes, como si fuera el clima.', 'Mueves una cometa y el cielo cambia con ella.', 'El paraguas guarda lo bueno para los ratos malos.'],
  },
  {
    version: '0.12.0',
    fecha: '2026-12-25',
    titulo: 'Hábitos',
    modulo: 'habitos',
    cosas: ['Un módulo nuevo: lo que quieres hacer cada día, en una matera.', 'Cada hábito es una flor, y se marca sin salir de Inicio.'],
  },
  {
    version: '0.11.0',
    fecha: '2026-12-25',
    titulo: 'Mercado',
    modulo: 'mercado',
    cosas: ['Un módulo nuevo: lo que falta en la casa y cuánto vas a gastar.', 'Al terminar la compra, el gasto puede quedar en Finanzas.'],
  },
  {
    version: '0.10.0',
    fecha: '2026-12-24',
    titulo: 'Detalles arreglados',
    icono: 'listo',
    cosas: [
      '«Atrás» te lleva a los módulos, y ya no te saca de la app.',
      'El aviso de la copia sale cada semana y la manda a Drive.',
      'En un celular nuevo, Inicio te ofrece traer tu copia.',
      'En modo oscuro ya no sale la franja clara de abajo.',
    ],
  },
  {
    version: '0.8.0',
    fecha: '2026-12-24',
    titulo: 'Un mismo estilo',
    icono: 'inicio',
    cosas: ['Inicio, la Tienda y Ajustes se ven como los módulos.', 'El borde de cada dibujo dice cómo vas.'],
  },
  {
    version: '0.7.0',
    fecha: '2026-12-23',
    titulo: 'Finanzas completa',
    modulo: 'finanzas',
    cosas: ['Cuentas, pagos fijos y un tope para el mes.', 'Busca en todos los meses, y puedes esconder las cifras.', 'Alimentación pasa a ser Avocado, la misma aplicación.'],
  },
  {
    version: '0.5.0',
    fecha: '2026-12-23',
    titulo: 'Más movimiento',
    modulo: 'alimentacion',
    cosas: ['Las pantallas de Avocado llegan a Alimentación.', 'Hay movimiento en toda la app.'],
  },
  {
    version: '0.4.0',
    fecha: '2026-12-23',
    titulo: 'La app va por piezas',
    icono: 'descargar',
    cosas: ['Cada módulo se baja solo cuando lo agregas.', 'El diario de comidas cambia de diseño.'],
  },
  {
    version: '0.2.0',
    fecha: '2026-12-22',
    titulo: 'Alimentación',
    modulo: 'alimentacion',
    cosas: ['Un módulo nuevo: comidas, agua, suplementos y peso.', 'Una sola copia guarda lo de todos los módulos.'],
  },
  {
    version: '0.1.0',
    fecha: '2026-12-22',
    titulo: 'La primera',
    icono: 'tienda',
    cosas: ['Empieza la app, con Inicio, la Tienda y Finanzas.'],
  },
];

/** Más de 0 si `a` es más nueva que `b`. */
export function comparar(a: string, b: string): number {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

/** Las que salieron después de la última que se vio. Si nunca se ha visto ninguna, solo la de ahora: no todas de una vez. */
export const sinVer = (vista: string | null): string[] =>
  vista ? NOVEDADES.filter((n) => comparar(n.version, vista) > 0).map((n) => n.version) : [NOVEDADES[0].version];
