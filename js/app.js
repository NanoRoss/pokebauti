/* global window, PokeSpeech, PokeIcons */
(function () {
  const view = document.getElementById('view');
  const toolbar = document.getElementById('toolbar');
  const data = window.POKEBAUTI;

  function showBootError() {
    view.textContent = '';
    const note = document.createElement('p');
    note.className = 'boot-error';
    note.textContent = 'No se encontraron los datos. Pedile a un adulto que lea el README.';
    view.appendChild(note);
  }

  if (!data || !Array.isArray(data.pokemon) || !Array.isArray(data.types)) {
    showBootError();
    return;
  }

  const byId = new Map(data.pokemon.map((pokemon) => [pokemon.id, pokemon]));
  const typeById = new Map(data.types.map((type) => [type.id, type]));
  let homeScroll = 0;

  function dexNo(id) {
    return String(id).padStart(3, '0');
  }

  const REGIONS = [
    { id: 'kanto', name: 'Kanto', start: 1, starter: 4 },
    { id: 'johto', name: 'Johto', start: 152, starter: 155 },
    { id: 'hoenn', name: 'Hoenn', start: 252, starter: 255 },
    { id: 'sinnoh', name: 'Sinnoh', start: 387, starter: 390 },
    { id: 'teselia', name: 'Teselia', start: 494, starter: 498 },
    { id: 'kalos', name: 'Kalos', start: 650, starter: 653 },
    { id: 'alola', name: 'Alola', start: 722, starter: 725 },
    { id: 'galar', name: 'Galar', start: 810, starter: 813 },
    { id: 'paldea', name: 'Paldea', start: 906, starter: 909 },
  ];

  const LETTERS = [
    ['A', 'a'], ['B', 'be'], ['C', 'ce'], ['D', 'de'], ['E', 'e'], ['F', 'efe'], ['G', 'ge'],
    ['H', 'hache'], ['I', 'i'], ['J', 'jota'], ['K', 'ka'], ['L', 'ele'], ['M', 'eme'], ['N', 'ene'],
    ['Ñ', 'eñe'], ['O', 'o'], ['P', 'pe'], ['Q', 'cu'], ['R', 'erre'], ['S', 'ese'], ['T', 'te'],
    ['U', 'u'], ['V', 've'], ['W', 'doble ve'], ['X', 'equis'], ['Y', 'i griega'], ['Z', 'zeta'],
  ];

  let searchText = '';

  function fold(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function parseRoute() {
    const hash = decodeURIComponent(location.hash || '').replace(/^#/, '') || '/';
    if (hash === '/buscar') return { view: 'search' };
    if (hash === '/lucha' || hash === '/lucha/') return { view: 'lucha', stage: 'pick1' };
    if (hash === '/lucha/1') return { view: 'lucha', stage: 'sheet1' };
    if (hash === '/lucha/elegir') return { view: 'lucha', stage: 'pick2' };
    if (hash === '/lucha/2') return { view: 'lucha', stage: 'sheet2' };
    if (hash === '/lucha/pelea') return { view: 'lucha', stage: 'fight' };
    const match = hash.match(/^\/p\/(\d+)(\/evo)?(\/foto)?\/?$/);
    if (!match) return { view: 'home' };
    const id = Number(match[1]);
    if (!byId.has(id)) return { view: 'home' };
    return { view: 'detail', id, evo: Boolean(match[2]), foto: Boolean(match[3]) };
  }

  function clearLightbox() {
    const open = document.getElementById('lightbox');
    if (open) open.remove();
  }

  function closeFoto(pokemonId, evoOpen) {
    location.hash = `#/p/${pokemonId}${evoOpen ? '/evo' : ''}`;
  }

  function showLightbox(pokemon, evoOpen) {
    clearLightbox();
    const root = document.createElement('div');
    root.id = 'lightbox';
    root.className = 'lightbox';

    const backdrop = document.createElement('button');
    backdrop.type = 'button';
    backdrop.className = 'lightbox-backdrop';
    backdrop.setAttribute('aria-label', 'Cerrar');

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'lightbox-close';
    close.setAttribute('aria-label', 'Cerrar');
    close.appendChild(iconSlot(PokeIcons.back));

    const figure = document.createElement('div');
    figure.className = 'lightbox-figure';
    const img = document.createElement('img');
    img.src = pokemon.image;
    img.alt = pokemon.name;
    figure.appendChild(img);

    const shut = () => closeFoto(pokemon.id, evoOpen);
    backdrop.addEventListener('click', shut);
    close.addEventListener('click', shut);

    root.append(backdrop, figure, close);
    document.body.appendChild(root);
  }

  function flash(node) {
    if (!node) return;
    node.classList.add('is-talking');
    window.setTimeout(() => node.classList.remove('is-talking'), 900);
  }

  function iconSlot(svg, className) {
    const slot = document.createElement('span');
    slot.className = className || 'icon-slot';
    slot.innerHTML = svg;
    return slot;
  }

  function speakerSlot() {
    return iconSlot(PokeIcons.speaker, 'mini-speaker');
  }

  function typeIcon(typeId) {
    return (PokeIcons.types && PokeIcons.types[typeId]) || PokeIcons.types.normal;
  }

  function typeChip(typeId, withWord) {
    const type = typeById.get(typeId);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `type-chip ink-${type ? type.ink : 'light'}${withWord ? '' : ' icon-only'}`;
    button.style.setProperty('--type', type ? type.color : '#888');
    button.dataset.type = typeId;
    button.setAttribute('aria-label', type ? type.name : typeId);
    button.appendChild(iconSlot(typeIcon(typeId)));
    if (withWord && type) {
      const word = document.createElement('span');
      word.className = 'type-word';
      word.textContent = type.name;
      button.appendChild(word);
    }
    button.appendChild(speakerSlot());
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      flash(button);
      PokeSpeech.speak(type ? type.name : typeId);
    });
    return button;
  }

  function emptyChip() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'type-chip empty icon-only';
    button.setAttribute('aria-label', 'Ninguno');
    button.appendChild(iconSlot(PokeIcons.none));
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      flash(button);
      PokeSpeech.speak('Ninguno');
    });
    return button;
  }

  function clearToolbar() {
    toolbar.hidden = true;
    toolbar.textContent = '';
  }

  function showBackButton() {
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'back-btn';
    back.setAttribute('aria-label', 'Inicio');
    back.appendChild(iconSlot(PokeIcons.back));
    back.addEventListener('click', () => {
      flash(back);
      PokeSpeech.speak('Inicio');
      location.hash = '#/';
    });
    toolbar.hidden = false;
    toolbar.textContent = '';
    toolbar.appendChild(back);
  }

  function createDexCard(pokemon, eager) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'poke-card';
    card.dataset.id = String(pokemon.id);
    card.setAttribute('aria-label', pokemon.name);

    const img = document.createElement('img');
    img.alt = '';
    img.width = 475;
    img.height = 475;
    img.decoding = 'async';
    if (eager) img.src = pokemon.image;
    else {
      img.dataset.src = pokemon.image;
      img.loading = 'lazy';
    }
    card.appendChild(img);

    const number = document.createElement('span');
    number.className = 'poke-no';
    number.textContent = dexNo(pokemon.id);
    card.appendChild(number);
    card.appendChild(speakerSlot());
    return card;
  }

  function makeCard(pokemon, eager) {
    const card = createDexCard(pokemon, eager);
    card.addEventListener('click', () => {
      homeScroll = view.scrollTop;
      flash(card);
      PokeSpeech.speak(pokemon.name, { pokemonId: pokemon.id });
      location.hash = `#/p/${pokemon.id}`;
    });
    return card;
  }

  function mountLuchaGrid(scrollRoot, onSelect, skipId) {
    const grid = document.createElement('div');
    grid.className = 'grid';
    let eagerLeft = 12;
    REGIONS.forEach((region, regionIndex) => {
      const next = REGIONS[regionIndex + 1];
      const end = next ? next.start - 1 : 1025;
      grid.appendChild(regionDivider(region));
      for (let id = region.start; id <= end; id += 1) {
        const pokemon = byId.get(id);
        if (!pokemon) continue;
        const eager = eagerLeft > 0;
        if (eager) eagerLeft -= 1;
        const card = createDexCard(pokemon, eager);
        if (skipId && pokemon.id === skipId) {
          card.disabled = true;
          card.classList.add('is-taken');
        } else {
          card.addEventListener('click', () => {
            flash(card);
            onSelect(pokemon);
          });
        }
        grid.appendChild(card);
      }
    });
    scrollRoot.appendChild(grid);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        if (img.dataset.src && !img.getAttribute('src')) img.src = img.dataset.src;
        observer.unobserve(img);
      });
    }, { root: scrollRoot, rootMargin: '600px 0px' });
    grid.querySelectorAll('img[data-src]').forEach((img) => observer.observe(img));
    return () => observer.disconnect();
  }

  function regionDivider(region) {
    const starter = byId.get(region.starter);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'region';
    button.dataset.region = region.id;
    if (starter) {
      const img = document.createElement('img');
      img.src = starter.image;
      img.alt = '';
      img.width = 80;
      img.height = 80;
      button.appendChild(img);
    }
    const name = document.createElement('span');
    name.className = 'region-name';
    name.textContent = region.name;
    const line = document.createElement('span');
    line.className = 'region-line';
    button.append(name, line);
    button.addEventListener('click', () => {
      flash(button);
      PokeSpeech.speak(region.name);
    });
    return button;
  }

  function renderHome() {
    clearToolbar();
    view.textContent = '';

    const grid = document.createElement('div');
    grid.className = 'grid';
    let eagerLeft = 12;
    REGIONS.forEach((region, regionIndex) => {
      const next = REGIONS[regionIndex + 1];
      const end = next ? next.start - 1 : 1025;
      grid.appendChild(regionDivider(region));
      for (let id = region.start; id <= end; id += 1) {
        const pokemon = byId.get(id);
        if (!pokemon) continue;
        const eager = eagerLeft > 0;
        if (eager) eagerLeft -= 1;
        grid.appendChild(makeCard(pokemon, eager));
      }
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        if (img.dataset.src && !img.getAttribute('src')) img.src = img.dataset.src;
        observer.unobserve(img);
      });
    }, { root: view, rootMargin: '600px 0px' });
    grid.querySelectorAll('img[data-src]').forEach((img) => observer.observe(img));

    view.append(grid);
    view.scrollTop = homeScroll;
  }

  function clearSearch() {
    const open = document.getElementById('search-modal');
    if (open) open.remove();
  }

  function filteredPokemon() {
    const query = fold(searchText);
    const list = data.pokemon.filter((pokemon) => {
      if (!query) return false;
      const name = fold(pokemon.name);
      return name.startsWith(query) || name.includes(query);
    });
    list.sort((a, b) => {
      const an = fold(a.name);
      const bn = fold(b.name);
      const ap = query && an.startsWith(query) ? 0 : 1;
      const bp = query && bn.startsWith(query) ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return a.id - b.id;
    });
    return list;
  }

  function showSearch() {
    clearSearch();
    const modal = document.createElement('div');
    modal.id = 'search-modal';
    modal.className = 'search-modal';

    const backdrop = document.createElement('button');
    backdrop.type = 'button';
    backdrop.className = 'search-backdrop';
    backdrop.setAttribute('aria-label', 'Cerrar');
    backdrop.addEventListener('click', () => {
      location.hash = '#/';
    });

    const panel = document.createElement('div');
    panel.className = 'search-panel';

    const top = document.createElement('div');
    top.className = 'search-top';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'search-close';
    close.setAttribute('aria-label', 'Cerrar');
    close.appendChild(iconSlot(PokeIcons.close));
    close.addEventListener('click', () => {
      location.hash = '#/';
    });
    const input = document.createElement('input');
    input.className = 'search-input';
    input.type = 'text';
    input.value = searchText;
    input.autocomplete = 'off';
    input.autocapitalize = 'characters';
    input.spellcheck = false;
    input.setAttribute('aria-label', 'Buscar');
    input.addEventListener('input', () => {
      searchText = input.value.toUpperCase();
      input.value = searchText;
      paintResults();
    });
    top.append(close, input);

    const keys = document.createElement('div');
    keys.className = 'search-keys';
    LETTERS.forEach(([letter, spoken]) => {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'search-key';
      key.textContent = letter;
      key.addEventListener('click', () => {
        flash(key);
        searchText = `${searchText}${letter}`;
        input.value = searchText;
        PokeSpeech.speak(spoken, { audio: `audio/letters/${letter === 'Ñ' ? 'enie' : letter.toLowerCase()}.mp3`, spoken });
        paintResults();
      });
      keys.appendChild(key);
    });
    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'search-key wide';
    borrar.textContent = 'Borrar';
    borrar.addEventListener('click', () => {
      flash(borrar);
      searchText = searchText.slice(0, -1);
      input.value = searchText;
      PokeSpeech.speak('Borrar');
      paintResults();
    });
    const limpiar = document.createElement('button');
    limpiar.type = 'button';
    limpiar.className = 'search-key wide';
    limpiar.textContent = 'Limpiar';
    limpiar.addEventListener('click', () => {
      flash(limpiar);
      searchText = '';
      input.value = '';
      PokeSpeech.speak('Limpiar');
      paintResults();
    });
    keys.append(borrar, limpiar);

    const results = document.createElement('div');
    results.className = 'search-results';

    function paintResults() {
      results.textContent = '';
      const list = filteredPokemon();
      if (!list.length) {
        const empty = document.createElement('p');
        empty.className = 'search-empty';
        empty.textContent = searchText ? 'Nada' : 'Tocá letras';
        results.appendChild(empty);
        return;
      }
      list.forEach((pokemon) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'poke-card search-card';
        const img = document.createElement('img');
        img.src = pokemon.image;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        const label = document.createElement('span');
        label.className = 'search-card-name';
        label.textContent = pokemon.name;
        card.append(img, label);
        card.addEventListener('click', () => {
          flash(card);
          PokeSpeech.speak(pokemon.name, { pokemonId: pokemon.id });
          location.hash = `#/p/${pokemon.id}`;
        });
        results.appendChild(card);
      });
    }

    paintResults();
    panel.append(top, keys, results);
    modal.append(backdrop, panel);
    document.body.appendChild(modal);
  }

  function matchupRow(kind, label, typeIds) {
    const row = document.createElement('div');
    row.className = `matchup-row ${kind}`;
    row.dataset.row = kind;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = `matchup-label ${kind}`;
    button.appendChild(iconSlot(kind === 'gana' ? PokeIcons.thumbUp : PokeIcons.thumbDown));
    const text = document.createElement('span');
    text.textContent = label;
    button.appendChild(text);
    button.appendChild(speakerSlot());
    button.addEventListener('click', () => {
      flash(button);
      PokeSpeech.speak(label);
    });
    row.appendChild(button);

    const icons = document.createElement('div');
    icons.className = 'matchup-types';
    if (!typeIds.length) icons.appendChild(emptyChip());
    typeIds.forEach((typeId) => icons.appendChild(typeChip(typeId, false)));
    row.appendChild(icons);
    return row;
  }

  function evolutionCard(pokemonId, currentId) {
    const pokemon = byId.get(pokemonId);
    const card = document.createElement('article');
    card.className = `evo-card${pokemonId === currentId ? ' is-current' : ''}`;
    card.dataset.id = String(pokemonId);

    const imageButton = document.createElement('button');
    imageButton.type = 'button';
    imageButton.className = 'evo-img';
    imageButton.setAttribute('aria-label', pokemon.name);
    const img = document.createElement('img');
    img.src = pokemon.image;
    img.alt = '';
    img.width = 475;
    img.height = 475;
    imageButton.appendChild(img);
    imageButton.appendChild(speakerSlot());
    imageButton.addEventListener('click', () => {
      flash(imageButton);
      PokeSpeech.speak(pokemon.name, { pokemonId: pokemon.id });
      location.hash = `#/p/${pokemon.id}`;
    });

    const nameButton = document.createElement('button');
    nameButton.type = 'button';
    nameButton.className = 'evo-name';
    const name = document.createElement('span');
    name.textContent = pokemon.name;
    nameButton.appendChild(name);
    nameButton.appendChild(speakerSlot());
    nameButton.addEventListener('click', () => {
      flash(nameButton);
      PokeSpeech.speak(pokemon.name, { pokemonId: pokemon.id });
    });

    const types = document.createElement('div');
    types.className = 'evo-types';
    pokemon.types.forEach((typeId) => types.appendChild(typeChip(typeId, false)));

    card.append(imageButton, nameButton, types);
    return card;
  }

  function renderEvolutions(pokemon) {
    const panel = document.createElement('section');
    panel.className = 'evo-panel';
    const scroller = document.createElement('div');
    scroller.className = 'evo-scroller';

    pokemon.evolution.forEach((stage, index) => {
      if (index > 0) {
        const arrow = document.createElement('div');
        arrow.className = 'evo-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = PokeIcons.arrow;
        scroller.appendChild(arrow);
      }
      const column = document.createElement('div');
      column.className = `evo-stage${stage.length > 1 ? ' branched' : ''}`;
      stage.forEach((id) => column.appendChild(evolutionCard(id, pokemon.id)));
      scroller.appendChild(column);
    });

    panel.appendChild(scroller);
    return panel;
  }

  function renderDetail(id, evoOpen, fotoOpen) {
    const pokemon = byId.get(id);
    showBackButton();
    view.textContent = '';
    view.scrollTop = 0;

    const detail = document.createElement('article');
    detail.className = evoOpen ? 'detail' : 'detail is-fit';
    detail.dataset.id = String(pokemon.id);

    const top = document.createElement('div');
    top.className = 'detail-top';

    const hero = document.createElement('button');
    hero.type = 'button';
    hero.className = 'hero';
    hero.setAttribute('aria-label', pokemon.name);
    const img = document.createElement('img');
    img.src = pokemon.image;
    img.alt = '';
    img.width = 475;
    img.height = 475;
    hero.appendChild(img);
    const number = document.createElement('span');
    number.className = 'dex-no';
    number.textContent = dexNo(pokemon.id);
    hero.appendChild(number);
    hero.appendChild(speakerSlot());
    hero.addEventListener('click', () => {
      flash(hero);
      PokeSpeech.speak(pokemon.name, { pokemonId: pokemon.id });
      const evo = evoOpen ? '/evo' : '';
      location.hash = `#/p/${pokemon.id}${evo}/foto`;
    });

    const side = document.createElement('div');
    side.className = 'hero-side';

    const nameButton = document.createElement('button');
    nameButton.type = 'button';
    nameButton.className = 'mon-name';
    const name = document.createElement('span');
    name.textContent = pokemon.name;
    nameButton.appendChild(name);
    nameButton.appendChild(speakerSlot());
    nameButton.addEventListener('click', () => {
      flash(nameButton);
      PokeSpeech.speak(pokemon.name, { pokemonId: pokemon.id });
    });

    const typeList = document.createElement('div');
    typeList.className = 'type-list';
    pokemon.types.forEach((typeId) => typeList.appendChild(typeChip(typeId, true)));

    side.append(nameButton, typeList);
    top.append(hero, side);

    const matchups = document.createElement('div');
    matchups.className = 'matchups';
    matchups.append(
      matchupRow('gana', 'Gana a', pokemon.ganaA),
      matchupRow('pierde', 'Pierde con', pokemon.pierdeCon),
    );

    const evoButton = document.createElement('button');
    evoButton.type = 'button';
    evoButton.className = 'evo-btn';
    evoButton.setAttribute('aria-pressed', evoOpen ? 'true' : 'false');
    evoButton.appendChild(iconSlot(PokeIcons.evolution));
    const evoLabel = document.createElement('span');
    evoLabel.textContent = 'Evoluciones';
    evoButton.appendChild(evoLabel);
    evoButton.appendChild(speakerSlot());
    evoButton.addEventListener('click', () => {
      flash(evoButton);
      if (!evoOpen) PokeSpeech.speak('Evoluciones');
      location.hash = evoOpen ? `#/p/${pokemon.id}` : `#/p/${pokemon.id}/evo`;
    });

    detail.append(top, matchups, evoButton);
    if (evoOpen) detail.appendChild(renderEvolutions(pokemon));
    view.appendChild(detail);

    if (evoOpen) {
      const panel = view.querySelector('.evo-panel');
      if (panel) panel.scrollIntoView({ block: 'nearest' });
    }
    if (fotoOpen) showLightbox(pokemon, evoOpen);
  }

  function render() {
    if (window.PokeLucha) PokeLucha.stop();
    clearLightbox();
    clearSearch();
    const leavingHome = Boolean(view.querySelector('.grid')) && !view.querySelector('.battle');
    const route = parseRoute();
    document.body.classList.toggle('is-battle', route.view === 'lucha');
    syncModeButton(route.view === 'lucha');
    if (route.view === 'lucha') PokeSpeech.startBattleMusic();
    else PokeSpeech.stopBattleMusic();
    if (leavingHome && route.view !== 'home') homeScroll = view.scrollTop;
    if (route.view === 'detail') renderDetail(route.id, route.evo, route.foto);
    else if (route.view === 'lucha') {
      clearToolbar();
      view.textContent = '';
      PokeLucha.show(route.stage, {
        view,
        pokemon: data.pokemon,
        byId,
        typeById,
        typeChip,
        matchupRow,
        fold,
        letters: LETTERS,
        flash,
        showBack: showBackButton,
        mountGrid: mountLuchaGrid,
      });
    } else {
      if (!leavingHome) renderHome();
      else if (route.view === 'home') {
        view.scrollTop = homeScroll;
      }
      if (route.view === 'search') showSearch();
    }
  }

  function homeFromTitle(event) {
    flash(event.currentTarget);
    PokeSpeech.playIntro();
    const hash = location.hash || '#/';
    if (hash !== '#/' && hash !== '#') location.hash = '#/';
  }
  document.getElementById('logo').addEventListener('click', homeFromTitle);
  document.getElementById('lens').addEventListener('click', homeFromTitle);
  document.getElementById('buscar').addEventListener('click', (event) => {
    flash(event.currentTarget);
    PokeSpeech.speak('Buscar');
    location.hash = '#/buscar';
  });
  const GLOVE_SVG = '<svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M9 27c0-9 6-16 15-16 6 0 10 3 12 7 5 1 8 5 8 10 0 7-6 12-14 12H17c-5 0-8-3-8-8v-5z"/><path fill="currentColor" d="M30 14c3-6 10-8 14-4 2 2 2 6-.5 8.5-3.5 2.5-9 1.5-13.5-4.5z"/><rect x="7" y="31" width="14" height="9" rx="2.5" fill="currentColor"/><path d="M9 35.5h10" fill="none" stroke="#172033" stroke-width="2" stroke-linecap="round"/></svg>';
  const BALL_SVG = '<svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="currentColor"/><path d="M6 24h36" fill="none" stroke="#172033" stroke-width="4"/><circle cx="24" cy="24" r="7" fill="#172033"/><circle cx="24" cy="24" r="3.2" fill="currentColor"/></svg>';

  function syncModeButton(inBattle) {
    const button = document.getElementById('lucha');
    const label = button.querySelector('.tool-label');
    const icon = button.querySelector('.icon-slot');
    button.classList.toggle('is-pokedex', inBattle);
    label.textContent = inBattle ? 'Pokédex' : 'Lucha';
    icon.innerHTML = inBattle ? BALL_SVG : GLOVE_SVG;
    button.setAttribute('aria-label', inBattle ? 'Pokédex' : 'Lucha');
  }

  document.getElementById('lucha').addEventListener('click', (event) => {
    flash(event.currentTarget);
    if (document.body.classList.contains('is-battle')) {
      PokeSpeech.speak('Pokédex');
      location.hash = '#/';
      return;
    }
    PokeLucha.reset();
    if ((location.hash || '') === '#/lucha') render();
    else location.hash = '#/lucha';
  });

  PokeSpeech.init();
  window.addEventListener('hashchange', render);
  render();
})();
