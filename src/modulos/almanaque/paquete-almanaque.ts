/* Lo que se baja al agregar Almanaque. */
import './estilos/papel.css';
import './estilos/carton.css';
import './estilos/hoja.css';
import './estilos/mes.css';
import './estilos/semana.css';
import './estilos/anotar.css';
import './estilos/instrucciones.css';
import { vigilarAviso } from './aviso';

export { default as Pantalla } from './Almanaque';
export { default as Instrucciones } from './Instrucciones';
export { default as Celda } from './CeldaAlmanaque';
export { sinCambio } from './deshacer';
export { paraHoy } from './paraHoy';

// Lo que dice el aviso cambia con lo que se haga en cualquier módulo: se mira desde que se abre la app.
vigilarAviso().catch(console.error);
