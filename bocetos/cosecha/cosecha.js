/* El boceto de la cosecha del mes: cinco pantallas con datos inventados, y la repisa en Mi panal. */
{
  const raiz = document.documentElement, $ = (id) => document.getElementById(id);
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seguro = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  // El tema es el del celular, o el que se escoja donde se ve el boceto.
  const noche = matchMedia('(prefers-color-scheme: dark)');
  const pintar = () => { raiz.dataset.tema = (raiz.dataset.theme || (noche.matches ? 'dark' : 'light')) === 'dark' ? 'oscuro' : 'claro'; };
  pintar(); noche.addEventListener('change', pintar);
  new MutationObserver(pintar).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
  // El teclado no tapa los botones: lo de abajo sube con él.
  const medir = () => { raiz.style.setProperty('--alto-visible', innerHeight + 'px'); raiz.style.setProperty('--teclado', Math.max(0, innerHeight - (visualViewport?.height ?? innerHeight) - (visualViewport?.offsetTop ?? 0)) + 'px'); };
  medir();

  // ---------- Los datos, inventados ----------
  const CAPAS = [['Hábitos', 29, '#d9861f'], ['Finanzas', 21, '#f2a42a'], ['Alimentación', 17, '#ffcf57'], ['Casa', 12, '#eb9a28'], ['Estantería', 10, '#ffdf8f']];
  const NOMBRES = ['El mes del ajiaco', 'El mes del primer libro', 'El mes de las flores'];
  const SEMILLAS = [['Cocinar más', '3 veces por semana'], ['Leer más', '10 minutos, 4 días'], ['Moverme más', '3 días por semana']];
  /** [días que se movió, cuántos claros, los demás días, cuántos claros] */
  const ENERO = [11, 9, 13, 5], FEBRERO = [12, 9, 12, 5];
  const e = { nombre: NOMBRES[0], cielo: 'sin', frase: '', semilla: null, guardado: false, tapada: true };

  // ---------- Dibujos ----------
  const total = CAPAS.reduce((s, c) => s + c[1], 0), ARRIBA = 84;
  let ids = 0;
  /** En dos renglones si no cabe en uno. */
  function renglones(t, cabe) {
    const l = [''];
    for (const p of t.split(' ')) (l.at(-1) + ' ' + p).trim().length > cabe && l.at(-1) ? l.push(p) : (l[l.length - 1] = (l.at(-1) + ' ' + p).trim());
    return l;
  }
  function frasco(H, { textos = false, vivo = false, tapa = 'Enero', papel } = {}) {
    const n = ++ids, abajo = H - 18;
    let y = abajo;
    const capas = CAPAS.map(([nombre, dias, color], i) => { const h = ((abajo - ARRIBA) * dias) / total; y -= h; return { nombre, dias, color, y, h, o: i % 2 ? 3 : -3 }; }).reverse()
      .map(({ nombre, dias, color, y, h, o }) => `<g class="c-capa"><path d="M10 ${y}Q80 ${y - o} 150 ${y}T290 ${y}V${H}H10Z" fill="${color}"/>${textos ? `<text x="46" y="${y + h / 2 + 5.5}">${nombre}</text><text class="c-dias" x="260" y="${y + h / 2 + 5.5}">${dias} días</text>` : ''}</g>`).join('');
    const cuerpo = `M64 52H236C262 52 278 68 278 94V${H - 45}C278 ${H - 21} 262 ${H - 7} 238 ${H - 7}H62C38 ${H - 7} 22 ${H - 21} 22 ${H - 45}V94C22 68 38 52 64 52Z`;
    const letra = papel === undefined ? '' : (() => { const l = renglones(papel || 'Aquí va tu frase', 20).slice(0, 5), m = H / 2 + 34; return `<g transform="rotate(-2 150 ${m})"><rect class="c-papel" x="44" y="${m - 76}" width="212" height="152" rx="8"/>${l.map((t, i) => `<text class="c-papel-letra${papel ? '' : ' vacia'}" x="150" y="${m + 8 + (i - (l.length - 1) / 2) * 28}">${seguro(t)}</text>`).join('')}</g>`; })();
    return `<ellipse class="c-sombra" cx="150" cy="${H - 4}" rx="136" ry="6"/><clipPath id="adentro${n}"><path d="${cuerpo}" transform="translate(150 ${H / 2 + 22}) scale(.955) translate(-150 ${-H / 2 - 22})"/></clipPath>${vivo ? '<clipPath id="nivel"><path id="onda"/></clipPath>' : ''}
      <path class="c-vidrio" d="${cuerpo}"/><g clip-path="url(#adentro${n})">${vivo ? '<rect class="c-chorro" id="chorro" x="145" width="10" y="-40" rx="5"/>' : ''}<g${vivo ? ' clip-path="url(#nivel)"' : ''}>${capas}</g></g>
      <path class="c-luz" d="M34 100V${H * .6}M34 ${H * .6 + 18}V${H * .6 + 24}"/>${letra}<g class="c-tapa"${vivo ? ' id="tapa"' : ''}><rect class="t1" x="52" y="8" width="196" height="42" rx="10"/><path class="t2" d="M52 40H248V40Q248 50 238 50H62Q52 50 52 40Z"/><text x="150" y="32">${tapa}</text></g>`;
  }
  const puesto = (x, y, s, mes) => `<g class="c-puesto" transform="translate(${x} ${y}) scale(${s})"><path d="M64 52H236C262 52 278 68 278 94V281C278 305 262 319 238 319H62C38 319 22 305 22 281V94C22 68 38 52 64 52ZM62 10H238Q248 10 248 20V52H52V20Q52 10 62 10Z"/><text x="150" y="204">${mes}</text></g>`;
  /** La matera de la semilla: cabe en 120 de ancho y 150 de alto, parada en 0. Con `flor`, ya abrió. */
  const matera = ({ brote = 0, flor = false } = {}) => `<ellipse class="c-sombra" cx="60" cy="-2" rx="42" ry="4"/>${brote ? `<g class="${brote === 2 ? 'c-brota' : ''}"><path class="c-tallo" d="M60-62Q56-84 60-${flor ? 116 : 98}"/><path class="c-hoja-verde" d="M60-${flor ? 80 : 90}q16-3 20-18q-18-1-20 18M60-${flor ? 72 : 80}q-16-2-20-16q18-2 20 16"/>${flor ? `<g transform="translate(60 -122) scale(.62)">${DIBUJOS.flor}</g>` : ''}</g>` : ''}<path class="c-matera" d="M22-54H98L88-8Q86-2 80-2H40Q34-2 32-8Z"/><rect class="c-matera" x="15" y="-64" width="90" height="15" rx="5"/>`;
  const plato = (x, y, r) => `<g transform="translate(${x - r} ${y - 2 * r}) scale(${r / 100})"><circle cx="100" cy="100" r="97" class="c-loza"/><circle cx="100" cy="100" r="82" class="c-loza2"/>${DIBUJOS.ajiaco}</g>`;

  const ESCENAS = {
    // Tres repisas: en cada una, algo especial del mes.
    distinto(H) {
      const h = (H - 6) / 3, en = [h - 6, 2 * h - 3, H - 2], a = Math.min(1, (h - 16) / 118);
      const dice = (x, y, a, b, c = '') => `<text class="c-que ${c}" x="${x}" y="${y - h * .42}">${a}</text><text class="c-cuanto ${c} grande" x="${x}" y="${y - h * .42 + 21}">${b}</text>`;
      const tabla = (x, y) => `<rect class="c-tabla" x="${x}" y="${y}" width="222" height="9" rx="2"/><rect class="c-tabla2" x="${x}" y="${y + 6}" width="222" height="5" rx="2"/>`;
      return `<g class="c-cosa" style="--i:0">${tabla(-6, en[0])}<g transform="translate(26 ${en[0]}) scale(${a})"><path class="c-hojas" d="M8 0V-104H72V0Z"/><path class="c-libro" d="M0-6Q0-106 10-106H64V-10H10Q0-10 0 0Q0 2 8 2H64V-10"/><path class="c-libro" style="fill:#fffaf0" d="M20-86H52V-64H20Z"/></g>${dice(122, en[0], 'Tu primer libro', 'La vorágine', 'izq')}</g>
        <g class="c-cosa" style="--i:1">${tabla(134, en[1])}<g transform="translate(236 ${en[1]}) scale(${a * .82})">${matera({ brote: 1, flor: true })}</g>${dice(228, en[1], 'Tu mejor semana', 'Del 11 al 17', 'der')}</g>
        <g class="c-cosa" style="--i:2"><ellipse class="c-sombra" cx="66" cy="${H - 2}" rx="46" ry="4"/>${plato(66, H - 2, Math.min(66, h * .5))}${dice(146, H - 2, 'Primera vez', 'Hiciste ajiaco', 'izq')}</g>`;
    },
    // Dos frascos con un ovillo por día: los claros y los demás.
    cora(H) {
      const ve = e.cielo !== 'sin', [a, ac, b, bc] = e.cielo === 'febrero' ? FEBRERO : ENERO, alto = Math.min(230, H - 84);
      const uno = (x, n, claros, t1, i0) => {
        const w = 148, r = 17, y0 = H - 4, bolas = Array.from({ length: n }, (_, i) => {
          const f = Math.floor(i / 4), cx = x + 25 + (i % 4) * 32 + (f % 2 ? 2 : -2), cy = y0 - 12 - r - f * 33, claro = i < claros;
          return `<g class="c-cae" style="--i:${i + i0}"><circle class="${ve ? 'c-bola' : 'c-bola c-sin'}" cx="${cx}" cy="${cy}" r="${r - 1.5}"${ve ? ` fill="${claro ? (i % 3 ? '#f6bf3c' : '#8fd0e6') : '#a3a099'}"` : ''}/>${ve ? `<path class="c-bola-hilo" d="M${cx - 11} ${cy - 4}Q${cx + 2} ${cy - 10} ${cx + 11} ${cy + 4}M${cx - 11} ${cy + 4}Q${cx} ${cy - 2} ${cx + 6} ${cy + 11}"/>` : ''}</g>`;
        }).join('');
        return `<ellipse class="c-sombra" cx="${x + w / 2}" cy="${H - 2}" rx="70" ry="5"/><path class="c-vidrio" d="M${x + 12} ${H - alto}V${H - alto + 8}Q${x + 2} ${H - alto + 14} ${x + 2} ${H - alto + 30}V${H - 26}Q${x + 2} ${H - 4} ${x + 24} ${H - 4}H${x + w - 24}Q${x + w - 2} ${H - 4} ${x + w - 2} ${H - 26}V${H - alto + 30}Q${x + w - 2} ${H - alto + 14} ${x + w - 12} ${H - alto + 8}V${H - alto}"/>${bolas}
          <text class="c-que" x="${x + w / 2}" y="${H - alto - 36}">${t1}</text><text class="c-cuanto grande" x="${x + w / 2}" y="${H - alto - 14}">${ve ? `${claros} de ${n} claros` : `${n} días`}</text>`;
      };
      return uno(14, a, ac, 'Te moviste', 0) + uno(188, b, bc, 'Los otros días', 6);
    },
    recuerdo(H) { const s = H / 326; return `<g transform="translate(${175 - 150 * s} 0) scale(${s})">${frasco(326, { papel: e.frase })}</g>`; },
    fin(H) {
      const s = .36, y = H - 326 * s, S2 = Math.min(1, (H - 20) / 326) * .9;
      if (!e.guardado) { const m = Math.min(2, (H - 6) / 150); return `<g transform="translate(${175 - 60 * m} ${H - 2}) scale(${m})">${matera({ brote: e.semilla ? 2 : 0 })}</g>`; }
      return `${e.semilla ? `<g transform="translate(115 ${H - 2})">${matera({ brote: 1 })}</g>` : puesto(121, y, s, 'Feb')}${puesto(239, y, s, 'Mar')}<g id="viaja" style="--lejos: translate(${175 - 150 * S2}px, ${H - 326 * S2 - 2}px) scale(${S2}); --puesto: translate(3px, ${y}px) scale(${s})">${frasco(326, { papel: e.frase || undefined })}</g>`;
    },
  };

  let cuadro = 0, ALTO = 326, en = 0, servido = false;
  const TODAS = ['distinto', 'cora', 'recuerdo', 'fin'];
  document.querySelectorAll('.c-mesa > svg').forEach((s) => s.setAttribute('preserveAspectRatio', 'xMidYMax meet'));
  const caben = (mesa, ancho, min, max) => Math.round(Math.max(min, Math.min(max, (ancho * (mesa.clientHeight - 36)) / (mesa.clientWidth - 40))));
  function escena(id) { const H = caben($(id).parentElement, 350, 240, 430); $(id).setAttribute('viewBox', `0 0 350 ${H}`); $(id).innerHTML = ESCENAS[id](H); }
  function dibujar() {
    cancelAnimationFrame(cuadro);
    ALTO = caben($('frasco').parentElement, 300, 326, 430);
    $('frasco').setAttribute('viewBox', `0 0 300 ${ALTO}`); $('frasco').innerHTML = frasco(ALTO, { textos: true, vivo: true, tapa: 'Enero 2027' });
    TODAS.forEach(escena); nivel(servido ? 1 : 0, 0);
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
    const [ESPERA, CAE, DURA] = [450, 250, 2400];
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

  // ---------- Qué dice cada pantalla ----------
  const tira = $('tira'), hojas = [...tira.children], PASOS = hojas.length;
  $('pasos').innerHTML = hojas.map((_, i) => `<button type="button" aria-label="Pantalla ${i + 1} de ${PASOS}"></button>`).join('');
  const rayas = [...$('pasos').children];
  const CORA = {
    sin: ['¿Miro también tu cielo?', 'Busco si tu ánimo coincide con algo que haces', 'Solo miro si estuvo claro o gris. Lo que escribes en el diario no lo leo.', 'Sí, puedes mirar', 'Ahora no'],
    enero: ['Tengo una corazonada', 'Los días que te moviste, tu cielo estuvo más claro', '¿Será, o fue casualidad? En febrero lo miramos otra vez.', 'Seguir', 'Ver cómo contestaría febrero'],
    febrero: ['Se repitió en febrero', 'Otra vez, más claro los días que te moviste', 'Ya van dos meses. Coincide, aunque eso no prueba que sea por moverte.', 'Seguir', 'Volver a enero'],
  };
  function poner() {
    const c = CORA[e.cielo], pantallas = [
      { nota: 'Toca el frasco para ver los números del mes.', boton: 'Seguir', otro: 'Cambiar el nombre' },
      { nota: 'También cocinaste 9 platos distintos, y en Casa hiciste 6 cosas.', boton: 'Seguir' },
      { nota: c[2], boton: c[3], otro: c[4] },
      { campo: true, boton: e.frase ? 'Pegarla al frasco' : 'Ahora no', dice: 'En un año, el frasco se abre y te la muestra' },
      e.guardado ? { nota: e.semilla ? 'La cosecha de febrero empieza por tu semilla.' : 'El frasco de febrero ya se está llenando.', boton: 'Ver la repisa en Mi panal', otro: 'Compartir una imagen' }
        : { semillas: true, boton: e.semilla ? 'Sembrar y guardar el frasco' : 'Guardar sin sembrar', dice: 'Una sola. Si no se da, no pasa nada' },
    ], x = pantallas[en];
    $('nota').hidden = !x.nota; $('nota').textContent = x.nota ?? '';
    $('campo-frase').hidden = !x.campo; $('semillas').hidden = !x.semillas;
    $('seguir').textContent = x.boton;
    $('otro').hidden = !x.otro; $('otro').textContent = x.otro ?? ''; $('dice').hidden = !!x.otro; $('dice').textContent = x.dice ?? 'Boceto, con datos inventados';
    $('t-nombre').textContent = `Enero, ${e.nombre.charAt(0).toLocaleLowerCase('es')}${e.nombre.slice(1)}`;
    $('t-nombre').nextElementSibling.hidden = e.nombre !== NOMBRES[0];
    $('t-cora').textContent = c[0]; $('d-cora').textContent = c[1]; $('cora').setAttribute('aria-label', e.cielo === 'sin' ? 'Dos frascos con un ovillo por día, sin pintar' : c[1]);
    $('t-fin').textContent = e.guardado ? 'Enero queda guardado' : '¿Qué siembras para febrero?';
    $('d-fin').textContent = e.semilla ? `${e.semilla[0]}${e.semilla[1] ? `: ${e.semilla[1]}` : ''}` : e.guardado ? 'Sin semilla este mes' : 'Escoge una sola cosa';
    $('semillas').innerHTML = [...SEMILLAS, e.semilla && !SEMILLAS.some((s) => s[0] === e.semilla[0]) ? e.semilla : ['Escribir otra']].map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${e.semilla?.[0] === s[0]}">${seguro(s[0])}</button>`).join('');
  }
  function mostrar(i) {
    en = i;
    rayas.forEach((r, j) => { r.classList.toggle('va', j <= i); r.toggleAttribute('aria-current', j === i); });
    hojas.forEach((h, j) => { h.classList.toggle('aqui', j === i); h.inert = j !== i; });
    if (i && !servido) listo();
    poner();
    // Lo de abajo cambia de alto: el dibujo se acomoda al espacio que queda.
    if (i) escena(TODAS[i - 1]);
  }
  const ir = (i) => { document.activeElement?.blur?.(); tira.scrollTo({ left: i * tira.clientWidth, behavior: quieto() ? 'auto' : 'smooth' }); };
  tira.addEventListener('scroll', () => { const i = Math.max(0, Math.min(PASOS - 1, Math.round(tira.scrollLeft / tira.clientWidth))); if (i !== en) mostrar(i); }, { passive: true });
  rayas.forEach((r, i) => { r.onclick = () => ir(i); });
  $('frase').oninput = () => { e.frase = $('frase').value.trim(); escena('recuerdo'); $('seguir').textContent = e.frase ? 'Pegarla al frasco' : 'Ahora no'; };
  $('frase').onkeydown = (k) => { if (k.key === 'Enter') ir(4); };
  $('semillas').onclick = (k) => {
    const b = k.target.closest('button'); if (!b) return;
    const i = +b.dataset.i;
    if (i === 3) return hojaEscribir('Tu semilla de febrero', [], e.semilla && b.getAttribute('aria-pressed') === 'true' ? e.semilla[0] : '', 'Sembrar esta', 34, (t) => { e.semilla = [t]; poner(); escena('fin'); });
    e.semilla = e.semilla?.[0] === SEMILLAS[i][0] ? null : SEMILLAS[i]; poner(); escena('fin'); $('semillas').children[i].focus({ preventScroll: true });
  };

  // ---------- Las hojas ----------
  let volverA = null;
  function hoja(titulo, html) { volverA = document.activeElement; $('velo').setAttribute('aria-label', titulo); $('hoja').innerHTML = html; $('velo').classList.add('se-ve'); $('velo').inert = false; $('cosecha').inert = true; }
  const quitarHoja = () => { e.tapada = true; $('velo').classList.remove('se-ve'); $('velo').inert = true; $('cosecha').inert = false; volverA?.isConnected && volverA.focus({ preventScroll: true }); };
  $('velo').onclick = (k) => { if (k.target === $('velo')) quitarHoja(); };
  function hojaEscribir(titulo, sugeridos, valor, boton, largo, alListo) {
    hoja(titulo, `<h2>${titulo}</h2>${sugeridos.length ? `<div class="c-semillas">${sugeridos.map((n) => `<button type="button" aria-pressed="${n === valor}">${n}</button>`).join('')}</div>` : ''}<label class="c-campo"><span>${sugeridos.length ? 'O escribe el tuyo' : 'Algo chiquito y concreto'}</span><input id="texto-hoja" type="text" maxlength="${largo}" autocomplete="off" enterkeyhint="done" value="${sugeridos.includes(valor) ? '' : seguro(valor)}"></label><button type="button" class="boton" id="hoja-si">${boton}</button><button type="button" class="c-enlace" id="hoja-no">Volver</button>`);
    const fin = (t) => { if (t) alListo(t); quitarHoja(); };
    $('hoja').querySelectorAll('.c-semillas button').forEach((b, i) => { b.onclick = () => fin(sugeridos[i]); });
    $('hoja-si').onclick = () => fin($('texto-hoja').value.trim()); $('texto-hoja').onkeydown = (k) => { if (k.key === 'Enter') fin($('texto-hoja').value.trim()); }; $('hoja-no').onclick = quitarHoja;
    if (!sugeridos.length) $('texto-hoja').focus();
  }
  function hojaNumeros() {
    const plata = (n) => (e.tapada ? '$ ••••' : n), filas = [['Entró', plata('$ 3.200.000')], ['Salió', plata('$ 2.540.000')], ['Quedó', plata('$ 660.000')], ['Cocinaste', '14 veces'], ['Mejor semana de hábitos', '31 de 35'], ['Cosas de la casa', '6'], ['Libros terminados', '1']];
    hoja('Los números de enero', `<h2>Los números de enero</h2><dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="c-ayuda">${e.tapada ? 'La plata está escondida, como la tienes en Finanzas.' : 'La plata se ve solo por ahora.'}</p><button type="button" class="boton" id="hoja-si">Listo</button><button type="button" class="c-enlace" id="hoja-no">${e.tapada ? 'Mostrar la plata' : 'Esconder la plata'}</button>`);
    $('hoja-si').onclick = () => { volverA = $('ver-numeros'); quitarHoja(); }; $('hoja-no').onclick = () => { e.tapada = !e.tapada; hojaNumeros(); };
  }
  function hojaCompartir() {
    const l = renglones(e.nombre, 20);
    hoja('Compartir una imagen', `<svg id="postal" viewBox="0 0 300 375" role="img" aria-label="Mi enero: ${seguro(e.nombre)}"><rect width="300" height="375" fill="#ffc23d"/><rect y="318" width="300" height="57" fill="#d9a463"/><rect y="318" width="300" height="7" fill="#b67d3e"/>${l.slice(0, 2).map((t, i) => `<text x="150" y="${(l.length > 1 ? 40 : 54) + i * 30}">${seguro(t)}</text>`).join('')}<g transform="translate(47 88) scale(.69)">${frasco(326, { tapa: 'Enero 2027' })}</g><text class="chica" x="150" y="355">La Colmena</text></svg><p class="c-ayuda" id="postal-dice">No lleva plata, ni ánimo, ni tu frase.</p><button type="button" class="boton" id="hoja-si">Compartir</button><button type="button" class="c-enlace" id="hoja-no">Volver</button>`);
    $('hoja-si').onclick = () => { $('postal-dice').textContent = 'En el boceto no se envía. En la app abriría WhatsApp y las demás.'; }; $('hoja-no').onclick = quitarHoja;
  }

  // ---------- La repisa, en Mi panal ----------
  function repisa() {
    $('repisa').innerHTML = `<svg viewBox="0 0 330 128" aria-hidden="true">${e.guardado ? `<g transform="translate(6 6) scale(.33)">${frasco(326)}</g>` : puesto(6, 6, .33, 'Ene')}${e.guardado && e.semilla ? `<g transform="translate(110 113) scale(.92)">${matera({ brote: 1 })}</g>` : puesto(116, 6, .33, 'Feb')}${puesto(226, 6, .33, 'Mar')}<rect class="m1" y="113" width="330" height="13" rx="3"/><rect class="m2" y="121" width="330" height="6" rx="3"/></svg>${e.guardado ? `<ol><li>${seguro(e.nombre)}</li><li>${e.semilla ? `Febrero: ${seguro(e.semilla[0].charAt(0).toLocaleLowerCase('es') + e.semilla[0].slice(1))}` : ''}</li><li></li></ol><button type="button" id="otra-vez" aria-label="Volver a ver la cosecha de enero"></button>` : ''}`;
    if (e.guardado) $('otra-vez').onclick = () => abrir($('otra-vez'));
  }
  repisa();

  // ---------- Abrir, pasar y cerrar ----------
  let desde = $('abrir');
  function abrir(b) {
    desde = b;
    const r = b.getBoundingClientRect(), c = $('cosecha');
    c.style.setProperty('--x', r.left + r.width * .15 + 'px'); c.style.setProperty('--y', r.top + r.height / 2 + 'px');
    c.inert = false; c.classList.add('abierta');
    tira.scrollLeft = 0; mostrar(0); dibujar(); servir(); $('cerrar').focus({ preventScroll: true });
  }
  const cerrar = () => { cancelAnimationFrame(cuadro); $('cosecha').classList.remove('abierta'); $('cosecha').inert = true; desde.focus({ preventScroll: true }); };
  const verPanal = (si) => { $('app-panal').classList.toggle('se-ve', si); $('app-panal').inert = !si; };
  // En las pantallas copiadas de la app solo sirve lo del boceto.
  const entrada = document.querySelector('.entrada-panal'), volver = document.querySelector('#app-panal .cabeza button');
  document.querySelectorAll('.app button').forEach((b) => { if (![$('abrir'), entrada, volver].includes(b) && b.id !== 'otra-vez') { b.tabIndex = -1; b.style.pointerEvents = 'none'; } });
  verPanal(false);
  $('abrir').onclick = () => abrir($('abrir'));
  entrada.onclick = () => verPanal(true);
  volver.onclick = () => verPanal(false);
  $('cerrar').onclick = cerrar;
  $('ver-numeros').onclick = () => (servido ? hojaNumeros() : listo());
  $('seguir').onclick = () => {
    if (en === 0 && !servido) return listo();
    if (en === 2 && e.cielo === 'sin') { e.cielo = 'enero'; return mostrar(2); }
    if (en < PASOS - 1) return ir(en + 1);
    if (!e.guardado) {
      e.guardado = true; repisa(); $('abrir').hidden = true; entrada.querySelector('small').textContent = `Enero: ${e.nombre.charAt(0).toLocaleLowerCase('es')}${e.nombre.slice(1)}`;
      mostrar(4); $('viaja').getBoundingClientRect(); return void setTimeout(() => $('cosecha').classList.add('guardado'), 350);
    }
    verPanal(true); desde = $('otra-vez'); cerrar(); $('mis-cosechas').scrollIntoView({ block: 'center' });
  };
  $('otro').onclick = () => {
    if (en === 0) return hojaEscribir('El nombre de enero', NOMBRES, e.nombre, 'Ponerle este nombre', 26, (t) => { e.nombre = t; poner(); repisa(); if (e.guardado) entrada.querySelector('small').textContent = `Enero: ${t}`; });
    if (en === 4) return hojaCompartir();
    if (e.cielo === 'sin') return ir(3);
    e.cielo = e.cielo === 'enero' ? 'febrero' : 'enero'; mostrar(2);
  };
  addEventListener('keydown', (k) => {
    if (k.key === 'Escape') return $('velo').inert ? cerrar() : quitarHoja();
    if ($('cosecha').inert || k.target.tagName === 'INPUT') return;
    if (k.key === 'ArrowRight') ir(Math.min(PASOS - 1, en + 1));
    if (k.key === 'ArrowLeft') ir(Math.max(0, en - 1));
  });
  const acomodar = () => { medir(); if ($('cosecha').classList.contains('abierta')) requestAnimationFrame(() => { if (!servido) listo(); dibujar(); tira.scrollLeft = en * tira.clientWidth; }); };
  addEventListener('resize', acomodar); visualViewport?.addEventListener('resize', acomodar);
}
