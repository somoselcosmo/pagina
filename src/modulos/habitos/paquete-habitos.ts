/** Lo que se baja al agregar Hábitos. */
import './estilos/dibujos.css';
import './estilos/hoy.css';
import './estilos/hojas.css';
import './estilos/jardin.css';
import './estilos/huecos.css';
import './estilos/movimiento.css';
import './estilos/instrucciones.css';
import { verCartelera } from '../cartelera';
import { porMarcar as loQueFalta } from './cuentas';
import type { DatosHabitos } from './tipos';
import { yaNoAlcanza } from './vistos';

export { default as Pantalla } from './Habitos';
export { default as Instrucciones } from './Instrucciones';
export { default as Celda } from './CeldaHabitos';
export { default as Marcas } from './Marcas';
export const porMarcar = (d: DatosHabitos, hoy: string) => loQueFalta(d, hoy, yaNoAlcanza(d, verCartelera('noches'), hoy));
