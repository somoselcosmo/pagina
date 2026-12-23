/** Lo que se baja al agregar Alimentación. */
import './alimentacion.css';

// Su letra se abre desde ya: así, al entrar, las palabras no cambian de forma un momento después.
document.fonts?.load('500 1rem Nunito').catch(() => {});

export { default as Pantalla } from './Alimentacion';
export { default as Tarjeta } from './TarjetaAlimentacion';
