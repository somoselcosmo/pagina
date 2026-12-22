// Corre antes de que se dibuje la app. La misma regla está en src/base/tema.ts.
(function () {
  var elegido = 'sistema';
  try {
    elegido = localStorage.getItem('tema') || 'sistema';
  } catch (e) {
    /* sin acceso: se usa el tema del celular */
  }
  var oscuro = elegido === 'oscuro' || (elegido !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro';
})();
