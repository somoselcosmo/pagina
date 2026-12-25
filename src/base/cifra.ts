/** Lo que mide un número en la letra de la app, en «emes». Las cifras, el $ y los signos miden todos lo mismo; el % es más ancho. */
export const emes = (texto: string) => [...texto].reduce((t, s) => t + (/[.,\s]/.test(s) ? 0.29 : s === '%' ? 0.97 : 0.605), 0);
