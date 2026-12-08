/* global window, PokeSpeech */
(function () {
  const DOUBLE = {
    normal: [],
    fighting: ['normal', 'rock', 'steel', 'ice', 'dark'],
    flying: ['fighting', 'bug', 'grass'],
    poison: ['grass', 'fairy'],
    ground: ['poison', 'rock', 'steel', 'fire', 'electric'],
    rock: ['flying', 'bug', 'fire', 'ice'],
    bug: ['grass', 'psychic', 'dark'],
    ghost: ['ghost', 'psychic'],
    steel: ['rock', 'ice', 'fairy'],
    fire: ['bug', 'steel', 'grass', 'ice'],
    water: ['ground', 'rock', 'fire'],
    grass: ['ground', 'rock', 'water'],
    electric: ['flying', 'water'],
    psychic: ['fighting', 'poison'],
    ice: ['flying', 'ground', 'grass', 'dragon'],
    dragon: ['dragon'],
    dark: ['ghost', 'psychic'],
    fairy: ['fighting', 'dragon', 'dark'],
  };
  const HALF = {
    normal: ['rock', 'steel'],
    fighting: ['flying', 'poison', 'bug', 'psychic', 'fairy'],
    flying: ['rock', 'steel', 'electric'],
    poison: ['poison', 'ground', 'rock', 'ghost'],
    ground: ['bug', 'grass'],
    rock: ['fighting', 'ground', 'steel'],
    bug: ['fighting', 'flying', 'poison', 'ghost', 'steel', 'fire', 'fairy'],
    ghost: ['dark'],
    steel: ['steel', 'fire', 'water', 'electric'],
    fire: ['rock', 'fire', 'water', 'dragon'],
    water: ['water', 'grass', 'dragon'],
    grass: ['flying', 'poison', 'bug', 'steel', 'fire', 'grass', 'dragon'],
    electric: ['grass', 'electric', 'dragon'],
    psychic: ['steel', 'psychic'],
    ice: ['steel', 'fire', 'water', 'ice'],
    dragon: ['steel'],
    dark: ['fighting', 'dark', 'fairy'],
    fairy: ['poison', 'steel', 'fire'],
  };
  const ZERO = {
    normal: ['ghost'],
    fighting: ['ghost'],
    poison: ['steel'],
    ground: ['flying'],
    electric: ['ground'],
    psychic: ['dark'],
    dragon: ['fairy'],
  };
  const FAVORITES = [25, 4, 7, 1, 133, 6, 94, 143, 39, 52, 149, 448];

  let rival = null;
  let mine = null;
  let timers = [];
  let query = '';

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  function later(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function pickRandom(list, exceptId) {
    if (!list.length) return null;
    let choice = list[Math.floor(Math.random() * list.length)];
    let guard = 0;
    while (choice && choice.id === exceptId && list.length > 1 && guard < 8) {
      choice = list[Math.floor(Math.random() * list.length)];
      guard += 1;
    }
    return choice;
  }

  function roll(list) {
    rival = pickRandom(list, null);
    mine = null;
    query = '';
    return rival;
  }

  function multiplier(attack, defenders) {
    let product = 1;
    for (let i = 0; i < defenders.length; i += 1) {
      const defend = defenders[i];
      if ((ZERO[attack] || []).indexOf(defend) !== -1) return 0;
      if ((DOUBLE[attack] || []).indexOf(defend) !== -1) product *= 2;
      else if ((HALF[attack] || []).indexOf(defend) !== -1) product *= 0.5;
    }
    return product;
  }

  function bestMove(attacker, defender) {
    let mult = -1;
    let type = attacker.types[0];
    attacker.types.forEach((attack) => {
      const value = multiplier(attack, defender.types);
      if (value > mult) {
        mult = value;
        type = attack;
      }
    });
    return { mult: mult < 0 ? 0 : mult, type };
  }

  function simulate(left, right, rand) {
    const random = rand || Math.random;
    let hpM = 100;
    let hpR = 100;
    const hits = [];
    const mineBest = bestMove(left, right);
    const rivalBest = bestMove(right, left);
    for (let turn = 0; turn < 8 && hpM > 0 && hpR > 0; turn += 1) {
      const mineHits = turn % 2 === 0;
      const best = mineHits ? mineBest : rivalBest;
      const rollValue = 0.9 + random() * 0.2;
      let dmg = best.mult === 0 ? 0 : Math.round(17 * best.mult * rollValue);
      dmg = Math.min(dmg, mineHits ? hpR : hpM);
      if (mineHits) hpR -= dmg;
      else hpM -= dmg;
      hits.push({
        from: mineHits ? 'mine' : 'rival',
        type: best.type,
        mult: best.mult,
        dmg,
        hpM,
        hpR,
      });
    }
    let winner = 'mine';
    if (hpR <= 0 && hpM > 0) winner = 'mine';
    else if (hpM <= 0 && hpR > 0) winner = 'rival';
    else if (hpM > hpR) winner = 'mine';
    else if (hpR > hpM) winner = 'rival';
    else if (mineBest.mult > rivalBest.mult) winner = 'mine';
    else if (rivalBest.mult > mineBest.mult) winner = 'rival';
    else winner = random() < 0.5 ? 'mine' : 'rival';
    return { hits, winner, mineBest, rivalBest };
  }

  function typeNames(ctx, ids, limit) {
    const names = [];
    (ids || []).slice(0, limit).forEach((id) => {
      const type = ctx.typeById.get(id);
      if (type) names.push(type.name);
    });
    return names;
  }

  function sayRival(ctx, mon) {
    const parts = [
      { text: 'Lucha' },
      { text: 'Tu rival es' },
      { text: mon.name, options: { pokemonId: mon.id } },
      { text: 'Gana a' },
    ];
    const wins = typeNames(ctx, mon.ganaA, 3);
    if (!wins.length) parts.push({ text: 'Ninguno' });
    wins.forEach((name) => parts.push({ text: name }));
    parts.push({ text: 'Pierde con' });
    const loses = typeNames(ctx, mon.pierdeCon, 3);
    if (!loses.length) parts.push({ text: 'Ninguno' });
    loses.forEach((name) => parts.push({ text: name }));
    PokeSpeech.speakChain(parts);
  }

  function side(ctx, mon, who) {
    const box = document.createElement('div');
    box.className = `lucha-side is-${who}`;
    box.dataset.who = who;

    const art = document.createElement('div');
    art.className = 'lucha-art';
    const img = document.createElement('img');
    img.src = mon.image;
    img.alt = '';
    img.width = 475;
    img.height = 475;
    art.appendChild(img);

    const hp = document.createElement('div');
    hp.className = 'hp';
    const fill = document.createElement('span');
    fill.dataset.hp = who;
    hp.appendChild(fill);

    const name = document.createElement('button');
    name.type = 'button';
    name.className = 'lucha-name';
    name.textContent = mon.name;
    name.addEventListener('click', () => {
      ctx.flash(name);
      PokeSpeech.speak(mon.name, { pokemonId: mon.id });
    });

    box.append(art, hp, name);
    return box;
  }

  function renderRival(ctx) {
    const mon = rival;
    const root = document.createElement('div');
    root.className = 'lucha lucha-rival';

    const hero = document.createElement('button');
    hero.type = 'button';
    hero.className = 'lucha-hero';
    const img = document.createElement('img');
    img.src = mon.image;
    img.alt = '';
    img.width = 475;
    img.height = 475;
    const name = document.createElement('span');
    name.className = 'lucha-name';
    name.textContent = mon.name;
    hero.append(img, name);
    hero.addEventListener('click', () => {
      ctx.flash(hero);
      PokeSpeech.speak(mon.name, { pokemonId: mon.id });
    });

    const matchups = document.createElement('div');
    matchups.className = 'matchups';
    matchups.append(
      ctx.matchupRow('gana', 'Gana a', mon.ganaA),
      ctx.matchupRow('pierde', 'Pierde con', mon.pierdeCon),
    );

    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'lucha-go';
    go.textContent = 'Elegí tu Pokémon';
    go.addEventListener('click', () => {
      ctx.flash(go);
      PokeSpeech.speak('Elegí tu Pokémon');
      location.hash = '#/lucha/elegir';
    });

    root.append(hero, matchups, go);
    ctx.view.appendChild(root);
    sayRival(ctx, mon);
  }

  function card(ctx, mon, onChoose) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'poke-card lucha-choice';
    button.dataset.id = String(mon.id);
    const img = document.createElement('img');
    img.src = mon.image;
    img.alt = '';
    img.loading = 'lazy';
    const label = document.createElement('span');
    label.className = 'lucha-choice-name';
    label.textContent = mon.name;
    button.append(img, label);
    button.addEventListener('click', () => {
      ctx.flash(button);
      onChoose(mon);
    });
    return button;
  }

  function choose(mon) {
    mine = mon;
    PokeSpeech.speak(mon.name, { pokemonId: mon.id });
    location.hash = '#/lucha/pelea';
  }

  function renderPick(ctx) {
    const root = document.createElement('div');
    root.className = 'lucha lucha-pick';

    const input = document.createElement('input');
    input.className = 'search-input lucha-input';
    input.type = 'text';
    input.value = query;
    input.autocomplete = 'off';
    input.autocapitalize = 'characters';
    input.spellcheck = false;
    input.setAttribute('aria-label', 'Elegí tu Pokémon');

    const keys = document.createElement('div');
    keys.className = 'lucha-keys';
    ctx.letters.forEach(([letter, spoken]) => {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'lucha-key';
      key.textContent = letter;
      key.addEventListener('click', () => {
        ctx.flash(key);
        query = `${query}${letter}`;
        input.value = query;
        PokeSpeech.speak(spoken, {
          audio: `audio/letters/${letter === 'Ñ' ? 'enie' : letter.toLowerCase()}.mp3`,
          spoken,
        });
        paint();
      });
      keys.appendChild(key);
    });
    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'lucha-key wide';
    borrar.textContent = 'Borrar';
    borrar.addEventListener('click', () => {
      ctx.flash(borrar);
      query = query.slice(0, -1);
      input.value = query;
      PokeSpeech.speak('Borrar');
      paint();
    });
    const limpiar = document.createElement('button');
    limpiar.type = 'button';
    limpiar.className = 'lucha-key wide';
    limpiar.textContent = 'Limpiar';
    limpiar.addEventListener('click', () => {
      ctx.flash(limpiar);
      query = '';
      input.value = '';
      PokeSpeech.speak('Limpiar');
      paint();
    });
    keys.append(borrar, limpiar);
    input.addEventListener('input', () => {
      query = input.value.toUpperCase();
      input.value = query;
      paint();
    });

    const scroll = document.createElement('div');
    scroll.className = 'lucha-scroll';

    function paint() {
      scroll.textContent = '';
      const folded = ctx.fold(query);
      if (!folded) {
        const row = document.createElement('div');
        row.className = 'lucha-suggest';
        const pool = FAVORITES
          .map((id) => ctx.byId.get(id))
          .filter((mon) => mon && (!rival || mon.id !== rival.id));
        pool.slice(0, 3).forEach((mon) => row.appendChild(card(ctx, mon, choose)));
        const surprise = document.createElement('button');
        surprise.type = 'button';
        surprise.className = 'lucha-sorpresa';
        surprise.textContent = 'Sorpresa';
        surprise.addEventListener('click', () => {
          ctx.flash(surprise);
          const picked = pickRandom(ctx.pokemon, rival ? rival.id : null);
          PokeSpeech.speak('Sorpresa');
          mine = picked;
          later(() => {
            location.hash = '#/lucha/pelea';
          }, 350);
        });
        row.appendChild(surprise);
        scroll.appendChild(row);
        return;
      }
      const list = ctx.pokemon.filter((mon) => {
        const name = ctx.fold(mon.name);
        return name.startsWith(folded) || name.includes(folded);
      });
      list.sort((a, b) => {
        const an = ctx.fold(a.name);
        const bn = ctx.fold(b.name);
        const ap = an.startsWith(folded) ? 0 : 1;
        const bp = bn.startsWith(folded) ? 0 : 1;
        if (ap !== bp) return ap - bp;
        return a.id - b.id;
      });
      const grid = document.createElement('div');
      grid.className = 'lucha-results';
      if (!list.length) {
        const empty = document.createElement('p');
        empty.className = 'search-empty';
        empty.textContent = 'Nada';
        grid.appendChild(empty);
      } else {
        list.slice(0, 24).forEach((mon) => grid.appendChild(card(ctx, mon, choose)));
      }
      scroll.appendChild(grid);
    }

    paint();
    root.append(input, keys, scroll);
    ctx.view.appendChild(root);
    PokeSpeech.speak('Elegí tu Pokémon');
  }

  function setHp(fill, value) {
    const hp = Math.max(0, Math.min(100, value));
    fill.style.width = `${hp}%`;
    const bar = fill.parentElement;
    bar.classList.toggle('mid', hp <= 55 && hp > 25);
    bar.classList.toggle('low', hp <= 25);
  }

  function burst(ctx, sideEl, typeId, mult) {
    const type = ctx.typeById.get(typeId);
    const pop = document.createElement('div');
    pop.className = `lucha-burst${mult >= 2 ? ' is-super' : ''}${mult === 0 ? ' is-miss' : ''}`;
    if (type) pop.style.color = type.color;
    pop.innerHTML = (window.PokeIcons.types && window.PokeIcons.types[typeId]) || '';
    sideEl.appendChild(pop);
    later(() => pop.remove(), 700);
  }

  function renderFight(ctx) {
    if (!mine) {
      location.hash = '#/lucha/elegir';
      return;
    }
    const plan = simulate(mine, rival);
    const root = document.createElement('div');
    root.className = 'lucha lucha-fight';
    const arena = document.createElement('div');
    arena.className = 'lucha-arena';
    const flash = document.createElement('div');
    flash.className = 'lucha-flash';
    const mineSide = side(ctx, mine, 'mine');
    const vs = document.createElement('div');
    vs.className = 'lucha-vs';
    vs.textContent = 'VS';
    const rivalSide = side(ctx, rival, 'rival');
    arena.append(flash, mineSide, vs, rivalSide);

    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'lucha-again';
    again.hidden = true;
    again.textContent = 'Otra vez';
    again.addEventListener('click', () => {
      ctx.flash(again);
      PokeSpeech.speak('Otra vez');
      roll(ctx.pokemon);
      if (location.hash === '#/lucha') window.dispatchEvent(new Event('hashchange'));
      else location.hash = '#/lucha';
    });

    root.append(arena, again);
    ctx.view.appendChild(root);
    PokeSpeech.speak('A luchar');

    const fills = {
      mine: mineSide.querySelector('[data-hp="mine"]'),
      rival: rivalSide.querySelector('[data-hp="rival"]'),
    };
    const sides = { mine: mineSide, rival: rivalSide };

    plan.hits.forEach((hit, index) => {
      later(() => {
        const attacker = sides[hit.from];
        const defender = sides[hit.from === 'mine' ? 'rival' : 'mine'];
        attacker.classList.add('is-lunge');
        defender.classList.add('is-hit');
        const type = ctx.typeById.get(hit.type);
        flash.style.background = type ? type.color : '#fff';
        flash.classList.remove('is-on');
        void flash.offsetWidth;
        flash.classList.add('is-on');
        burst(ctx, defender, hit.type, hit.mult);
        setHp(fills.mine, hit.hpM);
        setHp(fills.rival, hit.hpR);
        const effect = hit.mult >= 2 ? 'audio/sfx/super.mp3' : 'audio/sfx/hit.mp3';
        if (hit.mult === 0) PokeSpeech.speak('', { audio: 'audio/sfx/hit.mp3' });
        else PokeSpeech.speak('', { audio: effect });
        later(() => {
          attacker.classList.remove('is-lunge');
          defender.classList.remove('is-hit');
        }, 480);
      }, 800 + index * 1050);
    });

    later(() => {
      const winSide = sides[plan.winner];
      const loseSide = sides[plan.winner === 'mine' ? 'rival' : 'mine'];
      const winner = plan.winner === 'mine' ? mine : rival;
      winSide.classList.add('is-champ');
      loseSide.classList.add('is-faint');
      for (let i = 0; i < 14; i += 1) {
        const star = document.createElement('span');
        star.className = 'lucha-star';
        star.textContent = '★';
        star.style.left = `${8 + Math.random() * 84}%`;
        star.style.animationDelay = `${i * 0.05}s`;
        arena.appendChild(star);
      }
      again.hidden = false;
      PokeSpeech.speakChain([
        { text: '', options: { audio: 'audio/sfx/win.mp3' } },
        { text: 'Ganó' },
        { text: winner.name, options: { pokemonId: winner.id } },
      ]);
    }, 800 + plan.hits.length * 1050 + 280);
  }

  function show(stage, ctx) {
    clearTimers();
    ctx.showBack();
    ctx.view.textContent = '';
    if (!rival) roll(ctx.pokemon);
    if (stage === 'pick') renderPick(ctx);
    else if (stage === 'fight') renderFight(ctx);
    else renderRival(ctx);
  }

  function stop() {
    clearTimers();
  }

  window.PokeLucha = {
    show,
    stop,
    roll,
    bestMove,
    simulate,
    multiplier,
    hasRival: () => Boolean(rival),
  };
})();
