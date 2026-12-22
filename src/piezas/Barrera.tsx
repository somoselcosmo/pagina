import { Component, type ReactNode } from 'react';
import { guardarCopia } from '../base/guardarCopia';
import { abrirLaMasNueva } from '../base/version';

/** Si una pantalla falla, la app no queda en blanco: se puede sacar una copia y volver a abrir. */
export default class Barrera extends Component<{ children: ReactNode }, { fallo: boolean; copia: '' | 'lista' | 'mal' }> {
  state = { fallo: false, copia: '' as const };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  componentDidCatch(e: unknown) {
    console.error(e);
  }

  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <main className="app pantalla-aviso">
        <h1>Algo falló en esta pantalla</h1>
        <p>Lo que ya habías anotado sigue guardado en el celular. Abre la app otra vez. Si vuelve a pasar, guarda una copia.</p>
        <button type="button" className="boton" onClick={() => abrirLaMasNueva()}>
          Abrir otra vez
        </button>
        <button
          type="button"
          className="boton boton-suave"
          onClick={() =>
            guardarCopia('descargar').then(
              () => this.setState({ copia: 'lista' }),
              () => this.setState({ copia: 'mal' }),
            )
          }
        >
          Guardar una copia
        </button>
        {this.state.copia && <p role="status">{(this.state.copia as string) === 'lista' ? 'Copia guardada en Descargas.' : 'No se pudo guardar la copia.'}</p>}
      </main>
    );
  }
}
