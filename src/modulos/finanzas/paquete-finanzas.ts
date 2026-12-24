/** Lo que se baja al agregar Finanzas. */
import './estilos/colores.css';
import './estilos/formas.css';
import './estilos/marranito.css';
import './estilos/resumen.css';
import './estilos/campos.css';
import './estilos/secciones.css';
import './estilos/movimiento.css';

// La letra se alista desde Inicio: así la pantalla abre con ella y no se acomoda otra vez cuando llega.
document.fonts?.load("800 1em 'Nunito Finanzas'").catch(() => {});

export { default as Pantalla } from './Finanzas';
export { default as Tarjeta } from './TarjetaFinanzas';
