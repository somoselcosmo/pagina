/*
 * Los artículos de Info. Los textos son propios: no se copian de ninguna parte. Los números salen de las fuentes de cada uno
 * (notas/43-salud-en-cuatro.md). Ninguno dice qué tiene la persona ni qué tomar.
 */
export interface Articulo {
  id: string;
  tema: Tema;
  titulo: string;
  /** La respuesta en un renglón: se lee desde la lista */
  corto: string;
  /** En los textos, [[otro|así se dice]] lleva a otro artículo, y {1}, a la primera fuente */
  empieza: string;
  enCorto: readonly (readonly [que: string, cuanto: string])[];
  partes: readonly { titulo: string; textos: readonly string[] }[];
  fuentes: readonly (readonly [quien: string, donde: string])[];
  /** El mes en que se revisó con sus fuentes */
  revisado: string;
}
export const TEMAS = ['Dormir', 'Moverse', 'El cuerpo'] as const;
export type Tema = (typeof TEMAS)[number];

export const ARTICULOS: readonly Articulo[] = [
  {
    id: 'cuanto-dormir',
    tema: 'Dormir',
    titulo: 'Cuánto hay que dormir',
    corto: 'Un adulto, 7 horas o más',
    empieza: 'Las horas de sueño que necesita una persona dependen sobre todo de su edad. Para un adulto de 18 a 60 años son 7 o más cada noche {1}.',
    enCorto: [
      ['De 6 a 12 años', '9 a 12 horas'],
      ['De 13 a 17', '8 a 10 horas'],
      ['De 18 a 60', '7 o más'],
      ['De 61 a 64', '7 a 9 horas'],
      ['Desde los 65', '7 a 8 horas'],
    ],
    partes: [
      {
        titulo: 'Qué pasa si se duerme menos',
        textos: ['Dormir seguido menos de 7 horas se ha relacionado con más riesgo de subir de peso y de tener diabetes, presión alta y enfermedades del corazón {2}. Que dos cosas vayan juntas no prueba que una cause la otra.'],
      },
      {
        titulo: 'Cómo dormir mejor',
        textos: [
          'Lo que más se recomienda es acostarse y levantarse todos los días a la misma hora {1}.',
          'También ayuda apagar las pantallas media hora antes, no tomar café desde la tarde y no comer mucho ni tomar alcohol antes de acostarse {1}. Moverse durante la semana también ayuda: mira [[cuanto-ejercicio|cuánto ejercicio hacer]].',
        ],
      },
      {
        titulo: 'Lo que uno cree que durmió',
        textos: ['La hora de acostarse y la de levantarse dan un poco más de lo que de verdad se durmió, porque uno tarda en dormirse y se despierta en la noche. Por eso sirve más para compararse con uno mismo que como un número exacto.'],
      },
      {
        titulo: 'Cuándo consultar',
        textos: ['Si cuesta dormir tres noches o más por semana durante tres meses, puede ser insomnio {3}, y vale la pena hablarlo con el médico. También si se duermen las horas completas y uno sigue cansado.'],
      },
    ],
    fuentes: [
      ['CDC: sobre el sueño', 'https://www.cdc.gov/sleep/about/index.html'],
      ['CDC: horas de sueño en adultos', 'https://www.cdc.gov/mmwr/volumes/65/wr/mm6506a1.htm'],
      ['NHLBI: insomnio', 'https://www.nhlbi.nih.gov/health/insomnia'],
    ],
    revisado: 'enero de 2027',
  },
  {
    id: 'cuanto-ejercicio',
    tema: 'Moverse',
    titulo: 'Cuánto ejercicio hacer',
    corto: '150 minutos por semana, o más',
    empieza: 'La Organización Mundial de la Salud recomienda que un adulto haga entre 150 y 300 minutos de ejercicio moderado por semana, o entre 75 y 150 si es fuerte {1}.',
    enCorto: [
      ['Moderado', '150 a 300 min'],
      ['Fuerte', '75 a 150 min'],
      ['De fuerza', '2 días o más'],
      ['Si son 5 días', '30 min cada uno'],
    ],
    partes: [
      {
        titulo: 'Moderado o fuerte',
        textos: ['Una forma fácil de saberlo es hablar mientras se hace. Si se puede conversar pero no cantar, es moderado. Si solo salen unas pocas palabras, es fuerte {2}.', 'Las dos clases se pueden mezclar en la misma semana.'],
      },
      {
        titulo: 'La fuerza también cuenta',
        textos: ['Además de caminar o trotar, se recomienda trabajar los músculos grandes por lo menos dos días por semana {1}. Sirven las pesas, las sentadillas o las flexiones, también en la casa.'],
      },
      { titulo: 'Qué cambia en el cuerpo', textos: ['Con los meses, el ejercicio tiende a bajar el [[pulso|pulso en reposo]]. Con una sola vez ya se puede [[cuanto-dormir|dormir mejor]] {3}.'] },
      { titulo: 'Cuándo tener cuidado', textos: ['Si el médico pidió no hacer esfuerzo, lo que diga va primero. Si algo duele, da mareo o falta el aire, hay que parar.'] },
    ],
    fuentes: [
      ['OMS: directrices sobre actividad física', 'https://iris.who.int/server/api/core/bitstreams/1ef147b4-c184-4053-a9c7-6f8461ab3ef3/content'],
      ['CDC: cómo medir qué tan fuerte es', 'https://www.cdc.gov/physical-activity-basics/measuring/index.html'],
      ['CDC: lo que hace el ejercicio en adultos', 'https://www.cdc.gov/physical-activity-basics/health-benefits/adults.html'],
    ],
    revisado: 'enero de 2027',
  },
  {
    id: 'pulso',
    tema: 'El cuerpo',
    titulo: 'Pulso en reposo',
    corto: 'De 60 a 100 latidos por minuto',
    empieza: 'El pulso en reposo es cuántas veces late el corazón en un minuto cuando el cuerpo está quieto. En un adulto, lo normal es de 60 a 100 {1}.',
    enCorto: [
      ['Adultos', '60 a 100'],
      ['Deportistas', '40 a 60'],
      ['Se mide en', 'latidos por minuto'],
      ['Cuándo', 'al despertar'],
    ],
    partes: [
      {
        titulo: 'Cómo se toma',
        textos: [
          'Se ponen dos dedos en la muñeca o a un lado del cuello, se cuentan los latidos de 30 segundos y se multiplica por dos {1}. Antes hay que haber estado quieto por lo menos 10 minutos {1}.',
          'El mejor momento es al despertar, antes de levantarse de la cama {2}.',
        ],
      },
      { titulo: 'Por qué cambia', textos: ['Cambia de un día para otro, y una diferencia de pocos latidos no quiere decir nada. Con los meses, hacer [[cuanto-ejercicio|ejercicio seguido]] tiende a bajarlo {3}.'] },
      {
        titulo: 'Cuándo consultar',
        textos: ['Si en reposo casi siempre pasa de 100, o baja de 60 en alguien que no entrena, vale la pena hablarlo con el médico. Si además hay mareo, desmayo, dolor en el pecho o falta el aire, no hay que esperar.'],
      },
    ],
    fuentes: [
      ['MedlinePlus: pulso', 'https://medlineplus.gov/spanish/ency/article/003399.htm'],
      ['Asociación Americana del Corazón: el pulso', 'https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse'],
      ['Cómo lo baja el ejercicio, estudio de 2018', 'https://pubmed.ncbi.nlm.nih.gov/30513777/'],
    ],
    revisado: 'enero de 2027',
  },
];

export const elArticulo = (id: string | undefined) => ARTICULOS.find((a) => a.id === id);
