/* El boceto de la cosecha del mes: seis pantallas con datos inventados, y la repisa en Mi panal. */
{
  const raiz = document.documentElement, $ = (id) => document.getElementById(id);
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // El tema es el del celular, o el que se escoja donde se ve el boceto.
  const noche = matchMedia('(prefers-color-scheme: dark)');
  const pintar = () => { raiz.dataset.tema = (raiz.dataset.theme || (noche.matches ? 'dark' : 'light')) === 'dark' ? 'oscuro' : 'claro'; };
  pintar(); noche.addEventListener('change', pintar);
  new MutationObserver(pintar).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
  const alto = () => raiz.style.setProperty('--alto-visible', innerHeight + 'px');
  alto();

  // ---------- Los datos, inventados ----------
  // De abajo hacia arriba. El grueso de cada capa sale de los días.
  const CAPAS = [['Hábitos', 29, '#d9861f'], ['Finanzas', 21, '#f2a42a'], ['Alimentación', 17, '#ffcf57'], ['Casa', 12, '#eb9a28'], ['Estantería', 10, '#ffdf8f']];
  const SEMANA = [['L', 4], ['M', 5], ['M', 5], ['J', 3], ['V', 5], ['S', 4], ['D', 5]];
  const LANA = { s: '#f6bf3c', d: '#8fd0e6', n: '#b5b2aa', v: '#dd7d46', l: '#355f98', '-': '#efe4cf' };
  const DIAS = 'ddsnssd-lnsdvssddssnvs-dnlssdnd';
  const NOTAS = [
    ['Cada capa es un módulo. Entre más días lo usaste, más gruesa quedó.', 'Ver mi mes'],
    ['Cada moneda son $ 200.000. Lo que más se llevó fue Mercado: $ 780.000.', 'Seguir'],
    ['En total cocinaste 14 veces, y 9 platos distintos.', 'Seguir'],
    ['Y en Casa hiciste 6 cosas. La última, lavar el tanque.', 'Seguir'],
    ['Esto solo lo ves tú. No sale en la imagen para compartir.', 'Seguir'],
    ['El frasco queda en Mi panal, para volver a verlo cuando quieras.', 'Guardar en la repisa'],
  ];

  // ---------- El frasco ----------
  const total = CAPAS.reduce((s, c) => s + c[1], 0), ARRIBA = 84;
  let ids = 0;
  /** El frasco, de 300 de ancho y H de alto. Con `vivo`, la miel se puede subir. */
  function frasco(H, { textos = true, vivo = false, mes = 'Enero 2027' } = {}) {
    const n = ++ids, abajo = H - 18;
    let y = abajo, capas = '';
    CAPAS.map(([nombre, dias, color], i) => { const h = ((abajo - ARRIBA) * dias) / total; y -= h; return { nombre, dias, color, y, h, o: i % 2 ? 3 : -3 }; })
      .reverse()
      .forEach(({ nombre, dias, color, y, h, o }) => {
        capas += `<g class="c-capa"><path d="M10 ${y}Q80 ${y - o} 150 ${y}T290 ${y}V${H}H10Z" fill="${color}"/>${textos ? `<text x="46" y="${y + h / 2 + 5.5}">${nombre}</text><text class="c-dias" x="260" y="${y + h / 2 + 5.5}">${dias} días</text>` : ''}</g>`;
      });
    const cuerpo = `M64 52H236C262 52 278 68 278 94V${H - 45}C278 ${H - 21} 262 ${H - 7} 238 ${H - 7}H62C38 ${H - 7} 22 ${H - 21} 22 ${H - 45}V94C22 68 38 52 64 52Z`;
    return `<ellipse class="c-sombra" cx="150" cy="${H - 4}" rx="136" ry="6"/><clipPath id="adentro${n}"><path d="${cuerpo}" transform="translate(150 ${H / 2 + 22}) scale(.955) translate(-150 ${-H / 2 - 22})"/></clipPath>${vivo ? '<clipPath id="nivel"><path id="onda"/></clipPath>' : ''}
      <path class="c-vidrio" d="${cuerpo}"/><g clip-path="url(#adentro${n})">${vivo ? '<rect class="c-chorro" id="chorro" x="145" width="10" y="-40" rx="5"/>' : ''}<g${vivo ? ' clip-path="url(#nivel)"' : ''}>${capas}</g></g>
      <path class="c-luz" d="M34 100V${H * .6}M34 ${H * .6 + 18}V${H * .6 + 24}"/><g class="c-tapa"${vivo ? ' id="tapa"' : ''}><rect class="t1" x="52" y="8" width="196" height="42" rx="10"/><path class="t2" d="M52 40H248V40Q248 50 238 50H62Q52 50 52 40Z"/><text x="150" y="32">${mes}</text></g>`;
  }
  const chico = (x, y, s, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g ${extra}>${frasco(326, { textos: false, mes: 'Enero' })}</g></g>`;
  /** Un puesto vacío en la repisa. */
  const puesto = (x, y, s, mes) => `<g class="c-puesto" transform="translate(${x} ${y}) scale(${s})"><path d="M64 52H236C262 52 278 68 278 94V281C278 305 262 319 238 319H62C38 319 22 305 22 281V94C22 68 38 52 64 52ZM62 10H238Q248 10 248 20V52H52V20Q52 10 62 10Z"/><text x="150" y="204">${mes}</text></g>`;

  // ---------- Las demás escenas. Cada una tiene 350 de ancho y crece hacia arriba si hay espacio ----------
  const ESCENAS = {
    plata(H) {
      const una = (x, i, veces) => `<g class="c-moneda" style="--i:${i}"><path d="M${x - 42} ${H - 10 - i * alza}v-${grueso}a42 9 0 0 1 84 0v${grueso}a42 9 0 0 1-84 0Z" class="canto"/><ellipse cx="${x}" cy="${H - 10 - i * alza - grueso}" rx="42" ry="9"/></g>`;
      const alza = Math.min(15, (H - 90) / 16), grueso = alza * .82;
      const pila = (x, n, dice, cuanto) => `<text class="c-que" x="${x}" y="${H - 42 - n * alza - 12}">${dice}</text><text class="c-cuanto" x="${x}" y="${H - 42 - n * alza + 6}">${cuanto}</text>${Array.from({ length: n }, (_, i) => una(x, i)).join('')}`;
      return `<ellipse class="c-sombra" cx="54" cy="${H - 2}" rx="50" ry="5"/><ellipse class="c-sombra" cx="152" cy="${H - 2}" rx="50" ry="5"/><ellipse class="c-sombra" cx="278" cy="${H - 2}" rx="62" ry="5"/>
        ${pila(54, 16, 'Entró', '$ 3.200.000')}${pila(152, 13, 'Salió', '$ 2.540.000')}
        <text class="c-que" x="276" y="${H - 148}">Quedó</text><text class="c-cuanto" x="276" y="${H - 130}">$ 660.000</text>
        <g class="marranito" data-cara="bien"><g transform="translate(204 ${H - 105}) scale(.45)">${DIBUJOS.marrano}</g></g>`;
    },
    cocina(H) {
      const plato = (x, r, cual, i) => `<g class="c-plato" style="--i:${i}"><ellipse class="c-sombra" cx="${x}" cy="${H - 2}" rx="${r * .7}" ry="5"/><g transform="translate(${x - r} ${H - 2 * r - 2}) scale(${r / 100})"><circle cx="100" cy="100" r="97" class="c-loza"/><circle cx="100" cy="100" r="82" class="c-loza2"/>${DIBUJOS.platos[cual]}</g></g>`;
      const R = Math.min(112, (H - 50) / 2), y = H - 2 * R - 16, humo = H - 2 * R > 90;
      return `${humo ? `<path class="c-humo" d="M140 ${y}q-14-16 0-32t0-32M175 ${y - 8}q-14-16 0-32t0-32M210 ${y}q-14-16 0-32t0-32"/>` : ''}${plato(175, R, 'ajiaco', 0)}${plato(46, 45, 'mojarra', 1)}${plato(304, 45, 'bistec', 2)}
        <text class="c-que" x="31" y="${H - 122}">Mojarra</text><text class="c-cuanto" x="31" y="${H - 104}">3 veces</text><text class="c-que" x="319" y="${H - 122}">Bistec</text><text class="c-cuanto" x="319" y="${H - 104}">2 veces</text>`;
    },
    semana(H) {
      const tierra = H - 74, paso = Math.min(48, (tierra - 40) / 5);
      return `<ellipse class="c-sombra" cx="175" cy="${H - 2}" rx="160" ry="5"/>${SEMANA.map(([, n], i) => {
        const x = 37 + i * 46, y = tierra - n * paso + 6;
        return `<g class="c-flor" style="--i:${i}"><path class="c-tallo" d="M${x} ${tierra + 8}Q${x + (i % 2 ? 7 : -7)} ${(tierra + y) / 2} ${x} ${y}"/><path class="c-hoja-verde" d="M${x} ${tierra - 14}q14-2 17-15q-15-1-17 15"/><g transform="translate(${x} ${y}) scale(.58)">${DIBUJOS.flores[i]}<circle r="17" fill="#fffaf0"/><text class="c-num" y="9">${n}</text></g></g>`;
      }).join('')}<path class="c-matera" d="M10 ${tierra + 4}H340L330 ${H - 12}Q328 ${H - 3} 318 ${H - 3}H32Q22 ${H - 3} 20 ${H - 12}Z"/><rect class="c-matera" x="5" y="${tierra}" width="340" height="18" rx="6"/>${SEMANA.map(([d], i) => `<text class="c-dia" x="${37 + i * 46}" y="${H - 23}">${d}</text>`).join('')}`;
    },
    animo(H) {
      const alza = Math.min(11.5, (H - 62) / 31), y0 = H - 32 - alza * 31, [x, w] = [24, 176];
      const puntos = (y) => { let t = ''; for (let i = x + 4; i < x + w; i += 8) t += `M${i - 3.2} ${y + 1.6}l3.2 ${alza * .62}l3.2-${alza * .62}`; return t; };
      const bola = (y, c, nombre, n) => `<g class="c-ovillo"><circle cx="236" cy="${y}" r="17" fill="${c}"/><path d="M222 ${y - 6}Q238 ${y - 12} 250 ${y + 6}M220 ${y + 3}Q236 ${y - 4} 246 ${y + 13}M228 ${y - 14}Q246 ${y - 8} 253 ${y - 1}"/><text class="c-cuanto izq" x="262" y="${y - 2}">${n} días</text><text class="c-que izq" x="262" y="${y + 15}">${nombre}</text></g>`;
      return `<rect class="c-palo" x="10" y="${y0 - 11}" width="204" height="9" rx="4.5"/>${[...DIAS].map((d, i) => { const y = y0 + i * alza; return `<g class="c-raya" style="--i:${i}"><rect x="${x}" y="${y}" width="${w}" height="${alza + .6}" fill="${LANA[d]}"/><path d="${puntos(y)}"/></g>`; }).join('')}
        <path class="c-fleco" d="${Array.from({ length: 22 }, (_, i) => `M${x + 4 + i * 8} ${H - 32}v${15 + (i % 3) * 3}`).join('')}"/>${bola(H - 172, LANA.s, 'Sol y viento', 11)}${bola(H - 116, LANA.d, 'Despejado', 9)}${bola(H - 60, LANA.n, 'Nublado', 5)}`;
    },
    fin(H) {
      const s = .36, y = H - 326 * s, S2 = Math.min(1, (H - 20) / 326) * .78;
      const lejos = `translate(${175 - 150 * S2}px, ${H - 326 * S2 - 2}px) scale(${S2})`;
      return `<g class="c-atras">${puesto(3, y, s, 'Ene')}${puesto(121, y, s, 'Feb')}${puesto(239, y, s, 'Mar')}</g><g id="viaja" style="--lejos: ${lejos}; --puesto: translate(3px, ${y}px) scale(${s})">${frasco(326, { textos: false, mes: 'Enero' })}</g>`;
    },
  };

  document.querySelectorAll('.c-mesa > svg').forEach((s) => s.setAttribute('preserveAspectRatio', 'xMidYMax meet'));
  let cuadro = 0, ALTO = 326, en = 0, servido = false, guardado = false;
  function dibujar() {
    cancelAnimationFrame(cuadro);
    const mesa = document.querySelector('.c-mesa'), caben = (ancho, min, max) => Math.round(Math.max(min, Math.min(max, (ancho * (mesa.clientHeight - 36)) / (mesa.clientWidth - 40))));
    ALTO = caben(300, 326, 430);
    $('frasco').setAttribute('viewBox', `0 0 300 ${ALTO}`);
    $('frasco').innerHTML = frasco(ALTO, { vivo: true });
    for (const [id, hacer] of Object.entries(ESCENAS)) {
      const H = caben(350, 290, 440);
      $(id).setAttribute('viewBox', `0 0 350 ${H}`); $(id).innerHTML = hacer(H);
    }
    nivel(servido ? 1 : 0, 0);
  }

  // ---------- Servir la miel ----------
  function nivel(v, t) {
    const base = ALTO - 6, s = base - (base - ARRIBA + 4) * v, o = v < 1 ? 5 * Math.sin(t / 130) : 0;
    $('onda').setAttribute('d', `M0 ${s}Q75 ${s - o} 150 ${s}T300 ${s}V460H0Z`);
    return s;
  }
  const listo = () => { cancelAnimationFrame(cuadro); servido = true; nivel(1, 0); $('chorro').setAttribute('height', 0); $('tapa').classList.remove('lejos'); $('cosecha').classList.remove('sirviendo'); };
  function servir() {
    if (servido || quieto()) return listo();
    $('cosecha').classList.add('sirviendo'); $('tapa').classList.add('lejos'); $('chorro').setAttribute('height', 0); nivel(0, 0);
    const [ESPERA, CAE, DURA] = [450, 250, 2700];
    let empezo = 0;
    const paso = (t) => {
      empezo ||= t;
      const va = t - empezo - ESPERA, v = Math.min(1, Math.max(0, (va - CAE) / DURA)), s = nivel(v * (2 - v) * .5 + v * .5, t);
      const cae = Math.min(1, Math.max(0, va / CAE)), acaba = Math.max(0, (v - .93) / .07);
      $('chorro').setAttribute('y', -40 + acaba * (s + 40)); $('chorro').setAttribute('height', Math.max(0, (s + 46) * cae * (1 - acaba)));
      if (v < 1) cuadro = requestAnimationFrame(paso); else listo();
    };
    cuadro = requestAnimationFrame(paso);
  }

  // ---------- Pasar de una a otra ----------
  const tira = $('tira'), hojas = [...tira.children];
  $('pasos').innerHTML = NOTAS.map((_, i) => `<button type="button" aria-label="Pantalla ${i + 1} de ${NOTAS.length}"></button>`).join('');
  const rayas = [...$('pasos').children];
  function mostrar(i) {
    en = i;
    rayas.forEach((r, j) => { r.classList.toggle('va', j <= i); r.toggleAttribute('aria-current', j === i); });
    hojas.forEach((h, j) => { h.classList.toggle('aqui', j === i); h.inert = j !== i; });
    $('nota').textContent = i === 5 && guardado ? 'Ahí queda, en Mi panal, para volver a verlo cuando quieras.' : NOTAS[i][0];
    $('seguir').textContent = i === 5 && guardado ? 'Ver la repisa en Mi panal' : NOTAS[i][1];
    $('compartir').hidden = i !== 5; $('dice').hidden = i === 5;
    if (i && !servido) listo();
  }
  const ir = (i) => tira.scrollTo({ left: i * tira.clientWidth, behavior: quieto() ? 'auto' : 'smooth' });
  tira.addEventListener('scroll', () => { const i = Math.max(0, Math.min(5, Math.round(tira.scrollLeft / tira.clientWidth))); if (i !== en) mostrar(i); }, { passive: true });
  rayas.forEach((r, i) => { r.onclick = () => ir(i); });

  const repisa = () => {
    $('repisa').innerHTML = `<svg viewBox="0 0 330 128">${guardado ? chico(6, 6, .33) : puesto(6, 6, .33, 'Ene')}${puesto(116, 6, .33, 'Feb')}${puesto(226, 6, .33, 'Mar')}<rect class="m1" y="113" width="330" height="13" rx="3"/><rect class="m2" y="121" width="330" height="6" rx="3"/></svg>${guardado ? '<button type="button" id="otra-vez" aria-label="Volver a ver la cosecha de enero"></button>' : ''}`;
    if (guardado) $('otra-vez').onclick = () => abrir($('otra-vez'));
  };
  repisa();

  let desde = $('abrir');
  function abrir(b) {
    desde = b;
    const r = b.getBoundingClientRect(), c = $('cosecha');
    c.style.setProperty('--x', r.left + r.width * .15 + 'px'); c.style.setProperty('--y', r.top + r.height / 2 + 'px');
    c.inert = false; c.classList.add('abierta'); c.classList.toggle('guardado', guardado);
    dibujar(); tira.scrollLeft = 0; mostrar(0); servir(); $('cerrar').focus({ preventScroll: true });
  }
  const cerrar = () => { cancelAnimationFrame(cuadro); $('cosecha').classList.remove('abierta'); $('cosecha').inert = true; desde.focus({ preventScroll: true }); };
  const verPanal = (si) => { $('app-panal').classList.toggle('se-ve', si); $('app-panal').inert = !si; };

  // En las pantallas copiadas de la app solo sirve lo del boceto.
  const sirven = [$('abrir'), document.querySelector('.entrada-panal'), document.querySelector('#app-panal .cabeza button')];
  document.querySelectorAll('.app button').forEach((b) => { if (!sirven.includes(b) && b.id !== 'otra-vez') { b.tabIndex = -1; b.style.pointerEvents = 'none'; } });
  verPanal(false);
  $('abrir').onclick = () => abrir($('abrir'));
  sirven[1].onclick = () => verPanal(true);
  sirven[2].onclick = () => verPanal(false);
  $('cerrar').onclick = cerrar;
  $('seguir').onclick = () => {
    if (en === 0 && !servido) return listo();
    if (en < 5) return ir(en + 1);
    if (!guardado) {
      guardado = true; repisa(); $('cosecha').classList.add('guardado');
      $('abrir').hidden = true; sirven[1].querySelector('small').textContent = 'Tu frasco de enero está en la repisa';
      return mostrar(5);
    }
    verPanal(true); desde = $('otra-vez'); cerrar(); $('mis-cosechas').scrollIntoView({ block: 'center' });
  };

  // ---------- La imagen para compartir ----------
  $('postal').innerHTML = `<rect width="300" height="375" fill="#ffc23d"/><rect y="318" width="300" height="57" fill="#d9a463"/><rect y="318" width="300" height="7" fill="#b67d3e"/><text x="150" y="46">Mi enero</text><g transform="translate(37 74) scale(.753)">${frasco(326)}</g><text class="chica" x="150" y="355">La Colmena</text>`;
  const velo = (si) => { $('velo').classList.toggle('se-ve', si); $('velo').inert = !si; $('cosecha').inert = si; $('postal-dice').textContent = 'Así se vería. No lleva plata ni ánimo.'; (si ? $('enviar') : $('compartir')).focus({ preventScroll: true }); };
  $('compartir').onclick = () => velo(true);
  $('no-enviar').onclick = () => velo(false);
  $('enviar').onclick = () => { $('postal-dice').textContent = 'En el boceto no se envía. En la app abriría WhatsApp y las demás.'; };

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') $('velo').inert ? cerrar() : velo(false);
    if (!$('cosecha').inert && e.key === 'ArrowRight') ir(Math.min(5, en + 1));
    if (!$('cosecha').inert && e.key === 'ArrowLeft') ir(Math.max(0, en - 1));
  });
  addEventListener('resize', () => { alto(); if ($('cosecha').classList.contains('abierta')) { listo(); dibujar(); tira.scrollLeft = en * tira.clientWidth; } });
}
