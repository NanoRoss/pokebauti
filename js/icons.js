/* global window */
/**
 * Íconos propios (no son los símbolos oficiales de los tipos).
 * Siluetas simples, relleno blanco y borde oscuro, para que se lean
 * arriba del color de cada tipo.
 */
(function () {
  const plate = 'fill="#fff" stroke="#172033" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';

  function svg(body) {
    return `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  const types = {
    normal: svg(`<circle cx="24" cy="24" r="15" ${plate}/><circle cx="24" cy="24" r="5.5" fill="#172033"/>`),
    fighting: svg(`<rect x="16" y="22" width="20" height="16" rx="5" ${plate}/><rect x="15" y="9" width="7" height="16" rx="3.5" ${plate}/><rect x="22.5" y="6" width="7" height="18" rx="3.5" ${plate}/><rect x="30" y="9" width="7" height="16" rx="3.5" ${plate}/><rect x="8" y="24" width="12" height="8" rx="4" ${plate} transform="rotate(-28 14 28)"/><rect x="20" y="36" width="12" height="8" rx="3" ${plate}/>`),
    flying: svg(`<path ${plate} d="M5 31c9-15 20-20 37-18-7 5-10 11-8 17 7-2 13-1 16 4-11 0-18 5-25 13C16 40 10 35 5 31z"/>`),
    poison: svg(`<circle cx="17" cy="31" r="11" ${plate}/><circle cx="32" cy="26" r="8" ${plate}/><circle cx="31" cy="12" r="5" ${plate}/>`),
    ground: svg(`<path ${plate} d="M3 36 15 16l8 11 7-14 15 23H3z"/><path ${plate} d="M4 39h40v6H4z"/>`),
    rock: svg(`<path ${plate} d="M9 30c1-9 6-16 14-17 3-4 9-5 13-2 5 2 9 8 10 14 1 7-3 13-10 15-9 3-22 1-27-10z"/><path d="M16 28c3-4 7-6 12-5" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>`),
    bug: svg(`<ellipse cx="24" cy="30" rx="12" ry="12" ${plate}/><circle cx="24" cy="15" r="7" ${plate}/><path d="M18 11 11 4M30 11l7-7" fill="none" stroke="#172033" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="4" r="2.3" fill="#172033"/><circle cx="38" cy="4" r="2.3" fill="#172033"/><circle cx="21.2" cy="15" r="1.7" fill="#172033"/><circle cx="26.8" cy="15" r="1.7" fill="#172033"/>`),
    ghost: svg(`<path ${plate} d="M11 23a13 13 0 0 1 26 0v17l-4.3-5.2L28 40l-4-5.2L20 40l-4.3-5.2L11 40V23z"/><circle cx="19" cy="24" r="2.4" fill="#172033"/><circle cx="29" cy="24" r="2.4" fill="#172033"/><path d="M18.5 31c2 2.2 9 2.2 11 0" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>`),
    steel: svg(`<path ${plate} fill-rule="evenodd" d="M24 4.5 41.5 14.5v19L24 43.5 6.5 33.5v-19zM24 17.2a6.8 6.8 0 1 0 .1 0z"/>`),
    fire: svg(`<path ${plate} d="M24 3c.6 6.4-3.4 9.4-5.2 13.2-1.6 3.4-2 5.6-1 8.2 1 1.4 2.4 2.2 4 2.2-3.6.4-7.2-2.2-8.8-6-2.8 3.6-4.5 7.6-4.5 12.2C8.5 40 15.4 46 24 46s15.5-6.2 15.5-13.6c0-6.6-3.6-12-7.4-15.6-1.4 3.8-3 5.6-5.4 5.8.8-4.6 1.2-9.2.3-19.6z"/>`),
    water: svg(`<path ${plate} d="M24 3.2S8 20.2 8 30.4A16 16 0 0 0 40 30.4C40 20.2 24 3.2 24 3.2z"/><path d="M17 28c1.2-2 2.4-3 3.2-5 1.6 2.4 2.2 5.2.4 8.2a6 6 0 0 1-6.2-1.2c.6-.8 1.6-1.6 2.6-2z" fill="#d7f4ff" stroke="none"/>`),
    grass: svg(`<path ${plate} d="M8 38C10 18 22 7 43 8 39 30 26 42 8 38z"/><path d="M14 34c8-8 16-16 24-22" fill="none" stroke="#172033" stroke-width="2.3" stroke-linecap="round"/>`),
    electric: svg(`<path ${plate} d="M28 2 10 26h12L16 46l22-26H26L28 2z"/>`),
    psychic: svg(`<path ${plate} d="M3 24C12 11 36 11 45 24 36 37 12 37 3 24z"/><circle cx="24" cy="24" r="7.2" fill="#fff" stroke="#172033" stroke-width="2.4"/><circle cx="24" cy="24" r="3.3" fill="#172033"/>`),
    ice: svg(`<g fill="none" stroke-linecap="round"><path stroke="#172033" stroke-width="8" d="M24 5v38M8 15.5 40 32.5M8 32.5 40 15.5"/><path stroke="#fff" stroke-width="3.4" d="M24 5v38M8 15.5 40 32.5M8 32.5 40 15.5"/><path stroke="#172033" stroke-width="6" d="M24 11 18.5 6.5M24 11 29.5 6.5M24 37l-5.5 4.5M24 37l5.5 4.5M13.5 18.5 8 16.5M13.5 18.5 12 13M34.5 29.5 40 31.5M34.5 29.5 36 35M13.5 29.5 8 31.5M13.5 29.5 12 35M34.5 18.5 40 16.5M34.5 18.5 36 13"/><path stroke="#fff" stroke-width="2.5" d="M24 11 18.5 6.5M24 11 29.5 6.5M24 37l-5.5 4.5M24 37l5.5 4.5M13.5 18.5 8 16.5M13.5 18.5 12 13M34.5 29.5 40 31.5M34.5 29.5 36 35M13.5 29.5 8 31.5M13.5 29.5 12 35M34.5 18.5 40 16.5M34.5 18.5 36 13"/></g>`),
    dragon: svg(`<path ${plate} d="M4 30c8-2 14-10 22-10 3 1 7 2 10 1 3-6 8-8 11-6-3 3-2 6 0 8l5 2-6 3c1 4-2 8-8 9-2 5-8 7-14 5C12 40 6 34 6 28c0-1-1-1-2 2z"/><path ${plate} d="M24 20 20 7l8 11M32 18l2-10 6 12"/><circle cx="34" cy="26" r="2.1" fill="#172033"/><path d="M40 29h4" stroke="#172033" stroke-width="2" stroke-linecap="round"/>`),
    dark: svg(`<path ${plate} d="M33 7c-9 1.5-16 9.2-16 18.6S24 43.2 33 45C22 43.6 14 36 14 26.2 14 16.2 22 8.6 33 7z"/><path ${plate} d="M12 12.5 14.2 17l4.8.6-3.6 3.3 1 4.6L12 23.2 7.6 25.5l1-4.6L5 17.6l4.8-.6z"/>`),
    fairy: svg(`<path ${plate} d="M24 3.5 27.6 15 40 18.6 27.6 22.4 24 34l-3.6-11.6L8 18.6 20.4 15z"/><path ${plate} d="M38 7.5 39.4 11l3.6 1.4-3.6 1.5L38 17.4 36.6 14 33 12.5l3.6-1.5z"/><path ${plate} d="M11 30l1.1 2.8 2.9 1.1-2.9 1.2L11 38l-1.1-2.9-2.9-1.2 2.9-1.1z"/>`),
  };

  window.PokeIcons = {
    speaker: svg('<path fill="currentColor" d="M7 18h8l11-9v30L15 30H7z"/><path fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" d="M32 16.5c4 3 4 12 0 15M37.5 11c6.5 5 6.5 21 0 26"/>'),
    back: svg('<path fill="currentColor" d="M28 6 10 24l18 18v-10h16V16H28V6z"/>'),
    thumbUp: svg('<path fill="currentColor" d="M16 21h5.5V9.2c0-2.4 1.7-4.7 4.2-4.7 1.5 0 2.6 1.4 2.6 3.3V21H35c2.3 0 4.2 1.9 4.2 4.3 0 .6-.1 1.1-.2 1.6-.7 3.4-1.6 6.4-2.6 8.6-.8 1.5-2.4 2.5-4.1 2.5H22.4c-.9 0-1.7-.2-2.4-.7l-4-2.4V21z"/><path fill="currentColor" d="M6.5 20.5h7v17h-7c-1.2 0-2.2-1-2.2-2.2v-12.6c0-1.2 1-2.2 2.2-2.2z"/>'),
    thumbDown: svg('<g transform="translate(0 48) scale(1 -1)"><path fill="currentColor" d="M16 21h5.5V9.2c0-2.4 1.7-4.7 4.2-4.7 1.5 0 2.6 1.4 2.6 3.3V21H35c2.3 0 4.2 1.9 4.2 4.3 0 .6-.1 1.1-.2 1.6-.7 3.4-1.6 6.4-2.6 8.6-.8 1.5-2.4 2.5-4.1 2.5H22.4c-.9 0-1.7-.2-2.4-.7l-4-2.4V21z"/><path fill="currentColor" d="M6.5 20.5h7v17h-7c-1.2 0-2.2-1-2.2-2.2v-12.6c0-1.2 1-2.2 2.2-2.2z"/></g>'),
    evolution: svg('<circle cx="9" cy="33" r="5.5" fill="currentColor"/><circle cx="23" cy="27" r="8" fill="currentColor"/><circle cx="37.5" cy="19" r="11" fill="currentColor"/>'),
    arrow: svg('<path fill="#FFCB05" stroke="#1d4e89" stroke-width="3" stroke-linejoin="round" d="M4 16h20V7l20 17-20 17v-9H4z"/>'),
    none: svg('<path fill="currentColor" d="M8 20h32v8H8z"/>'),
    search: svg('<circle cx="20" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M27 27 40 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
    swords: svg('<path d="M8 38 34 8M14 8 40 38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="8" r="3" fill="currentColor"/><circle cx="14" cy="8" r="3" fill="currentColor"/>'),
    close: svg('<path d="M12 12 36 36M36 12 12 36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'),
    types,
  };
})();
