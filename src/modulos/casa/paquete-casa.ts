/** Lo que se baja al agregar Casa. */
import './estilos/casa.css';
import './estilos/cosas.css';
import './estilos/frente.css';
import './estilos/trapo.css';
import './estilos/nevera.css';
import './estilos/pantallas.css';
import './estilos/hojas.css';
import './estilos/instrucciones.css';

export { default as Pantalla } from './Casa';
export { default as Instrucciones } from './Instrucciones';
export { default as Celda } from './CeldaCasa';
export { sinCambio } from './deshacer';
export { paraHoy } from './paraHoy';
