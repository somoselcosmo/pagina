/* Lo que hay que leer antes de empezar en Alimentación. Cómo se usa lo enseña Avocado, que viene después. */
import { useColorDeBarra } from '../../base/tema';
import Molde, { DATOS_AQUI, LoImportante, type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import type { PropsInstrucciones } from '../ficha';
import { BARRA } from './barra';

const IMPORTANTE = [
  ['alerta', 'No es para todo el mundo', 'No la uses para guiarte si estás en embarazo o tienes, o has tenido, un trastorno de la alimentación. En esos casos, o si tienes una enfermedad, habla primero con un médico o un nutricionista.'],
  ['info', 'No reemplaza a un profesional', 'Las calorías son aproximadas y las metas son estimaciones, no un diagnóstico. Es solo para mayores de 18 años.'],
  DATOS_AQUI,
] as const;
const PASOS: readonly PasoDeInstrucciones[] = [{ id: 'importante', titulo: 'Antes de empezar', dice: 'Tres cosas que sí hay que leer.', que: <LoImportante cosas={IMPORTANTE} />, importante: true, boton: 'Entendido' }];

export default function Instrucciones(props: PropsInstrucciones) {
  useColorDeBarra(BARRA);
  return <Molde pasos={PASOS} {...props} />;
}
