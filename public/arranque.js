// Corre antes que la app y no depende de ella.

// 1. Pone el tema claro u oscuro antes de dibujar, para que no parpadee.
//    La misma regla está en src/base/tema.ts.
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

// 2. Si la app no bajó completa (se cortó la señal, por ejemplo), la pantalla no se queda en
//    blanco: ofrece bajarla otra vez. Lo que se ha anotado vive aparte y aquí no se toca.
(function () {
  function bajarOtraVez(boton, nota) {
    boton.disabled = true;
    nota.textContent = '';
    // Primero se comprueba que hay internet: sin eso, no se bota lo que hay guardado de la app.
    fetch('manifest.webmanifest?' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return navigator.serviceWorker && navigator.serviceWorker.getRegistration();
      })
      .then(function (registro) {
        if (!registro) return;
        // En la misma dirección puede haber otras apps: solo se bota lo de esta.
        return caches.keys()
          .then(function (claves) {
            var propias = claves.filter(function (c) { return c.endsWith(registro.scope); });
            return Promise.all(propias.map(function (c) { return caches.delete(c); }));
          })
          .then(function () { return registro.unregister(); });
      })
      .then(function () {
        location.reload();
      })
      .catch(function () {
        boton.disabled = false;
        nota.textContent = 'Todavía no hay internet. Revisa la señal y toca otra vez.';
      });
  }

  addEventListener(
    'error',
    function (e) {
      if (!(e.target instanceof HTMLScriptElement) || document.querySelector('.pantalla-aviso')) return;
      var abriendo = document.querySelector('.abriendo');
      if (abriendo) abriendo.remove();
      var pantalla = document.createElement('main');
      pantalla.className = 'app pantalla-aviso';
      pantalla.innerHTML =
        '<h1>La app no bajó completa</h1>' +
        '<p>Conéctate a internet y bájala otra vez. Lo que has anotado sigue guardado en el celular.</p>' +
        '<button type="button" class="boton">Bajar otra vez</button><p role="status"></p>';
      var boton = pantalla.querySelector('button');
      boton.addEventListener('click', function () {
        bajarOtraVez(boton, pantalla.querySelector('[role=status]'));
      });
      document.body.appendChild(pantalla);
    },
    true,
  );
})();
