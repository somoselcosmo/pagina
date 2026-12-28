/* La mensajera, dibujada para esta app: de lado, sin cara, con las rayas de una abeja y el paquetico del color de su módulo. */

/** La que vuela. Mira hacia la derecha. El paquete va con --paquete. */
export const VOLANDO = `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false">
<g class="mj-alas"><path class="mj-ala mj-ala-atras" d="M31 27C26 15 28 6 35 5s10 9 3 22z"/><path class="mj-ala" d="M27 27C15 20 11 11 16 7s14 4 16 19z"/></g>
<path d="M27 40v6M33 40v6" stroke="var(--paquete)" stroke-width="2" stroke-linecap="round"/>
<path d="M30 44.5l7 4v8l-7 4-7-4v-8z" transform="translate(0 -2.5)" fill="var(--paquete)" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M12 33c0-7 8-10.500 17-10.500S46 26 46 33s-8 10-17 10-17-3-17-10z" fill="#ffc23d"/>
<path d="M22 23.300c-2.300 6-2.300 13.300 0 19l5.600.700c-2.600-6.300-2.600-14.100 0-20.400zM32.400 22.700c-2.400 6.200-2.400 14 0 20.200l5.400-1.100c-2.100-5.500-2.100-12.400 0-18z" fill="#5b3415"/>
<path d="M12.200 31.500 7 33l5.200 1.800z" fill="#5b3415"/>
<circle cx="46.500" cy="31.500" r="6.300" fill="#5b3415"/>
<path d="M48.500 26c.6-3 2.400-4.800 4.900-5.200M51 27.800c1.400-2 3.200-2.900 5.400-2.700" fill="none" stroke="#5b3415" stroke-width="1.700" stroke-linecap="round"/>
</svg>`;

/** La de la moneda: de un solo color. */
export const EN_LA_MONEDA = `<svg viewBox="0 0 48 40" aria-hidden="true" focusable="false" fill="currentColor">
<path d="M25 15C20.500 6 22 1.500 27 1.200s7 5.800 2.300 13.800zM21 15.500C12 12 8 6.500 11.200 3.200S21.500 5 24.500 15z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>
<path d="M13.300 18.800C9 20.200 6.500 22.700 6.500 26s2.500 5.800 6.800 7.200c-1.400-4.600-1.400-9.800 0-14.400zM17 17.900c-1.700 5.200-1.700 11 0 16.200 1.700.3 3.600.4 5.500.4-1.600-5.600-1.600-11.400 0-17-1.900 0-3.800.1-5.500.4zM26.300 17.700c-1.500 5.400-1.500 11.200 0 16.600 1.800-.2 3.400-.6 4.900-1.100-1.200-4.700-1.200-9.700 0-14.400-1.500-.5-3.100-.9-4.900-1.100z"/>
<circle cx="37" cy="25" r="5.200"/>
<path d="M38.500 19.500c.5-2.500 2-4 4.200-4.400M41.300 21.300c1.200-1.700 2.700-2.400 4.500-2.200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`;
