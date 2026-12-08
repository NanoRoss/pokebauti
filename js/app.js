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

  function parseRoute() {
    const hash = decodeURIComponent(location.hash || '').replace(/^#/, '');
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

  function renderHome() {
    clearToolbar();
    view.textContent = '';
    const grid = document.createElement('div');
    grid.className = 'grid';
    data.pokemon.forEach((pokemon, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'poke-card';
      card.dataset.id = String(pokemon.id);
      card.setAttribute('aria-label', pokemon.name);

      const img = document.createElement('img');
      img.src = pokemon.image;
      img.alt = '';
      img.width = 475;
      img.height = 475;
      img.decoding = 'async';
      if (index > 15) img.loading = 'lazy';
      card.appendChild(img);

      const number = document.createElement('span');
      number.className = 'poke-no';
      number.textContent = dexNo(pokemon.id);
      card.appendChild(number);
      card.appendChild(speakerSlot());

      card.addEventListener('click', () => {
        homeScroll = view.scrollTop;
        flash(card);
        PokeSpeech.speak(pokemon.name, { pokemonId: pokemon.id });
        location.hash = `#/p/${pokemon.id}`;
      });
      grid.appendChild(card);
    });
    view.appendChild(grid);
    view.scrollTop = homeScroll;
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
    clearLightbox();
    const leavingHome = Boolean(view.querySelector('.grid'));
    const route = parseRoute();
    if (leavingHome && route.view !== 'home') homeScroll = view.scrollTop;
    if (route.view === 'detail') renderDetail(route.id, route.evo, route.foto);
    else renderHome();
  }

  document.getElementById('logo').addEventListener('click', (event) => {
    flash(event.currentTarget);
    PokeSpeech.speak('PokeBauti');
  });
  document.getElementById('lens').addEventListener('click', (event) => {
    flash(event.currentTarget);
    PokeSpeech.speak('PokeBauti');
  });
  document.getElementById('replay').addEventListener('click', (event) => {
    flash(event.currentTarget);
    PokeSpeech.repeat();
  });

  PokeSpeech.init();
  window.addEventListener('hashchange', render);
  render();
})();
