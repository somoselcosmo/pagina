/*
 * En algunos celulares Android el selector de archivos cierra la app. Se vio en uno: en el navegador se cierra con un campo que
 * pide solo ciertos archivos, y abre bien por `showOpenFilePicker`; en la app instalada, por ese camino tampoco abre.
 * Por eso en Android ningún campo pide un tipo, y en el navegador se usa el otro camino. Se hace aquí, para todos los campos de la
 * app a la vez: también los de Avocado, que no se cambia por dentro. La página de rescate (public/rescate.js) sigue la misma regla.
 */
type Abrir = () => Promise<{ getFile: () => Promise<File> }[]>;

async function porElOtro(campo: HTMLInputElement, abrir: Abrir) {
  try {
    const [cual] = await abrir();
    const lista = new DataTransfer();
    lista.items.add(await cual.getFile());
    campo.files = lista.files;
    campo.dispatchEvent(new Event('change', { bubbles: true }));
  } catch {
    campo.dispatchEvent(new Event('cancel', { bubbles: true })); // se arrepintió, o no se pudo
  }
}

export function vigilarSelector() {
  if (!/Android/.test(navigator.userAgent)) return;
  window.addEventListener(
    'click',
    (e) => {
      const campo = e.target;
      if (!(campo instanceof HTMLInputElement) || campo.type !== 'file') return;
      campo.removeAttribute('accept');
      const { showOpenFilePicker: abrir } = window as { showOpenFilePicker?: Abrir };
      if (!abrir || matchMedia('(display-mode: standalone)').matches) return;
      e.preventDefault();
      void porElOtro(campo, () => abrir());
    },
    true,
  );
}
