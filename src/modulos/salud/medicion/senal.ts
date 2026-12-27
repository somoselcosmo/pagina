/** Para no tener que mirar la pantalla: vibra y pita. */
let sonido: AudioContext | undefined;

export function avisa(larga = false) {
  navigator.vibrate?.(larga ? [180, 90, 180] : 40);
  try {
    sonido ??= new AudioContext();
    // El iPhone lo deja callado hasta que se toca la pantalla.
    if (sonido.state === 'suspended') sonido.resume().catch(() => {});
    const [tono, volumen, ya] = [sonido.createOscillator(), sonido.createGain(), sonido.currentTime];
    const dura = larga ? 0.6 : 0.14;
    tono.frequency.value = larga ? 880 : 620;
    volumen.gain.setValueAtTime(0.12, ya);
    volumen.gain.exponentialRampToValueAtTime(0.001, ya + dura);
    tono.connect(volumen).connect(sonido.destination);
    tono.start(ya);
    tono.stop(ya + dura + 0.1);
  } catch {
    /* sin sonido también sirve */
  }
}

/** Al salir de la medición, el celular ya no guarda nada para sonar. */
export function callar() {
  sonido?.close().catch(() => {});
  sonido = undefined;
}
