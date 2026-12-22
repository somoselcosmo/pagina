/**
 * Busca la versión más nueva de la app, la pone y vuelve a abrir. Es para cuando la app no
 * puede seguir como está; sin internet, abre otra vez la que hay.
 */
export async function abrirLaMasNueva() {
  try {
    const registro = await navigator.serviceWorker?.getRegistration();
    await registro?.update();
    const nueva = registro?.installing ?? registro?.waiting;
    if (nueva) {
      await new Promise<void>((lista) => {
        const mirar = () => {
          if (nueva.state === 'installed') nueva.postMessage({ type: 'SKIP_WAITING' });
          if (nueva.state === 'activated' || nueva.state === 'redundant') lista();
        };
        nueva.addEventListener('statechange', mirar);
        mirar();
        window.setTimeout(lista, 6000); // con mala señal no se espera más
      });
    }
  } catch {
    /* sin internet */
  }
  location.reload();
}
