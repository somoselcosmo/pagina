/** Lo que se baja al agregar Estantería. */
import './estilos/cosas.css';
import './estilos/mueble.css';
import './estilos/pila.css';
import './estilos/hojas.css';
import './estilos/instrucciones.css';

export { default as Pantalla } from './Estanteria';
export { default as Instrucciones } from './Instrucciones';
export { default as Celda } from './CeldaEstanteria';
export { sinCambio } from './deshacer';
export { paraHoy } from './paraHoy';
