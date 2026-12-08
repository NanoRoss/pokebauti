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
    ghost: ['normal'],
    dragon: ['fairy'],
  };
  const TYPE_NAME = {
    normal: 'Normal',
    fighting: 'Lucha',
    flying: 'Volador',
    poison: 'Veneno',
    ground: 'Tierra',
    rock: 'Roca',
    bug: 'Bicho',
    ghost: 'Fantasma',
    steel: 'Acero',
    fire: 'Fuego',
    water: 'Agua',
    grass: 'Planta',
    electric: 'Eléctrico',
    psychic: 'Psíquico',
    ice: 'Hielo',
    dragon: 'Dragón',
    dark: 'Siniestro',
    fairy: 'Hada',
  };
  const LA = { fighting: 1, ground: 1, rock: 1, grass: 1 };
  const IMMUNE_AUDIO = {
    'electric-ground': 'audio/phrases/inm-electric-ground.mp3',
    'ground-flying': 'audio/phrases/inm-ground-flying.mp3',
    'normal-ghost': 'audio/phrases/inm-normal-ghost.mp3',
    'fighting-ghost': 'audio/phrases/inm-fighting-ghost.mp3',
    'ghost-normal': 'audio/phrases/inm-ghost-normal.mp3',
    'poison-steel': 'audio/phrases/inm-poison-steel.mp3',
    'psychic-dark': 'audio/phrases/inm-psychic-dark.mp3',
    'dragon-fairy': 'audio/phrases/inm-dragon-fairy.mp3',
  };
  const IMMUNE_LINE = {
    'electric-ground': 'la electricidad no le hace nada a la tierra',
    'ground-flying': 'la tierra no alcanza a quien vuela',
    'normal-ghost': 'lo normal no le pega al fantasma',
    'fighting-ghost': 'los golpes no le pegan al fantasma',
    'ghost-normal': 'el fantasma no le pega a lo normal',
    'poison-steel': 'el veneno no le hace nada al acero',
    'psychic-dark': 'lo psíquico no le hace nada al siniestro',
    'dragon-fairy': 'el dragón no le hace nada al hada',
  };
  const META = {
    'water-fire': 'El agua apaga el fuego.',
    'fire-grass': 'El fuego quema la planta.',
    'fire-bug': 'El fuego quema el bicho.',
    'fire-ice': 'El fuego derrite el hielo.',
    'fire-steel': 'El fuego funde el acero.',
    'grass-water': 'La planta absorbe el agua.',
    'grass-ground': 'La planta crece en la tierra.',
    'grass-rock': 'La planta parte la roca.',
    'electric-water': 'La electricidad viaja por el agua.',
    'ground-electric': 'La tierra traga la electricidad.',
    'ground-fire': 'La tierra apaga el fuego.',
    'rock-fire': 'La roca aguanta el fuego.',
    'rock-flying': 'La roca tumba al volador.',
    'rock-ice': 'La roca rompe el hielo.',
    'rock-bug': 'La roca aplasta al bicho.',
    'ice-grass': 'El hielo congela la planta.',
    'ice-ground': 'El hielo congela la tierra.',
    'ice-flying': 'El hielo congela al volador.',
    'ice-dragon': 'El hielo enfría al dragón.',
    'water-ground': 'El agua ablanda la tierra.',
    'water-rock': 'El agua desgasta la roca.',
    'flying-grass': 'Vuela por encima de la planta.',
    'flying-bug': 'Caza al bicho en el aire.',
    'flying-fighting': 'Esquiva los golpes.',
    'bug-grass': 'El bicho se come la planta.',
    'bug-psychic': 'El bicho distrae al psíquico.',
    'ghost-psychic': 'El fantasma asusta al psíquico.',
    'dark-psychic': 'El siniestro asusta al psíquico.',
    'psychic-fighting': 'Confunde al que lucha.',
    'fairy-dragon': 'El hada calma al dragón.',
    'poison-grass': 'El veneno marchita la planta.',
    'poison-fairy': 'El veneno lastima al hada.',
  };
  const HIT_LINE = {
    normal: 'le pegó con un golpe, pero no le hizo nada',
    fighting: 'le pegó con golpes, pero no le hizo nada',
    flying: 'le pegó con viento, pero no le hizo nada',
    poison: 'le pegó con veneno, pero no le hizo nada',
    ground: 'le pegó con tierra, pero no le hizo nada',
    rock: 'le pegó con rocas, pero no le hizo nada',
    bug: 'le pegó con bichos, pero no le hizo nada',
    ghost: 'lo atravesó como fantasma, pero no le hizo nada',
    steel: 'le pegó con metal, pero no le hizo nada',
    fire: 'le pegó con fuego, pero no le hizo nada',
    water: 'le pegó con agua, pero no le hizo nada',
    grass: 'le pegó con hojas, pero no le hizo nada',
    electric: 'le pegó con rayos, pero no le hizo nada',
    psychic: 'le pegó con poderes, pero no le hizo nada',
    ice: 'le pegó con hielo, pero no le hizo nada',
    dragon: 'le pegó con aliento de dragón, pero no le hizo nada',
    dark: 'le pegó con un ataque oscuro, pero no le hizo nada',
    fairy: 'le pegó con magia, pero no le hizo nada',
  };

  let focusSlot = 1;
  let first = null;
  let second = null;
  let timers = [];
  let query = '';
  let dropGrid = null;

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (dropGrid) {
      dropGrid();
      dropGrid = null;
    }
  }

  function later(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function reset() {
    first = null;
    second = null;
    focusSlot = 1;
    query = '';
    clearTimers();
  }

  function pickRandom(list, exceptId) {
    const pool = list.filter((mon) => mon.id !== exceptId);
    const source = pool.length ? pool : list;
    return source[Math.floor(Math.random() * source.length)];
  }

  function single(attack, defend) {
    if ((ZERO[attack] || []).indexOf(defend) !== -1) return 0;
    if ((DOUBLE[attack] || []).indexOf(defend) !== -1) return 2;
    if ((HALF[attack] || []).indexOf(defend) !== -1) return 0.5;
    return 1;
  }

  function multiplier(attack, defenders) {
    let product = 1;
    for (let i = 0; i < defenders.length; i += 1) {
      const piece = single(attack, defenders[i]);
      if (piece === 0) return 0;
      product *= piece;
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

  function powerOf(mon) {
    const stages = mon.evolution && mon.evolution.length ? mon.evolution : [[mon.id]];
    let index = 0;
    stages.forEach((group, i) => {
      if (group.indexOf(mon.id) !== -1) index = i;
    });
    if (stages.length <= 1) return 3;
    return 1 + (index * 2) / (stages.length - 1);
  }

  function baseOf(mon) {
    const row = (window.POKESTATS && window.POKESTATS[mon.id]) || [50, 50, 50, 50, 50, 50, 0];
    return {
      hp: row[0],
      atk: row[1],
      def: row[2],
      spa: row[3],
      spd: row[4],
      spe: row[5],
      legend: row[6] === 1,
      bst: row[0] + row[1] + row[2] + row[3] + row[4] + row[5],
      offense: Math.max(row[1], row[3]),
      bulk: row[0] + Math.max(row[2], row[4]),
    };
  }

  function threat(attacker, defender) {
    const move = bestMove(attacker, defender);
    const power = powerOf(attacker);
    const st = baseOf(attacker);
    if (move.mult === 0) return { move, power, st, score: 0 };
    const statFactor = 0.8 + 0.2 * Math.min(1.4, st.bst / 500);
    return { move, power, st, score: move.mult * statFactor };
  }

  function sameLine(a, b) {
    const ids = [];
    (a.evolution || []).forEach((group) => group.forEach((id) => ids.push(id)));
    return ids.indexOf(b.id) !== -1;
  }

  function statNotes(winner, loser) {
    const w = winner.st;
    const l = loser.st;
    const notes = [];
    if (w.offense >= l.offense * 1.28 && w.offense - l.offense >= 18) {
      notes.push({ key: 'offense', ratio: w.offense / l.offense, label: 'pega más fuerte', audio: 'audio/phrases/porque-fuerte.mp3', extra: 'audio/phrases/y-fuerte.mp3' });
    }
    if (w.bulk >= l.bulk * 1.25 && w.bulk - l.bulk >= 28) {
      notes.push({ key: 'bulk', ratio: w.bulk / l.bulk, label: 'aguanta más golpes', audio: 'audio/phrases/porque-aguanta.mp3', extra: 'audio/phrases/y-aguanta.mp3' });
    }
    if (w.spe >= l.spe * 1.28 && w.spe - l.spe >= 15) {
      notes.push({ key: 'speed', ratio: w.spe / l.spe, label: 'es mucho más rápido', audio: 'audio/phrases/porque-rapido.mp3', extra: 'audio/phrases/y-rapido.mp3' });
    }
    notes.sort((x, y) => y.ratio - x.ratio);
    return notes;
  }

  function art(typeId) {
    return LA[typeId] ? 'la' : 'el';
  }

  function weakSpot(attack, defender) {
    let best = defender.types[0];
    let bestM = -1;
    defender.types.forEach((defend) => {
      const value = single(attack, defend);
      if (value > bestM) {
        bestM = value;
        best = defend;
      }
    });
    return best;
  }

  function immunePair(loser, winner) {
    for (let i = 0; i < loser.types.length; i += 1) {
      for (let j = 0; j < winner.types.length; j += 1) {
        if (single(loser.types[i], winner.types[j]) === 0) {
          return { attack: loser.types[i], defend: winner.types[j] };
        }
      }
    }
    return null;
  }

  function part(text, options) {
    return options ? { text, options } : { text };
  }

  function judge(a, b) {
    const ta = threat(a, b);
    const tb = threat(b, a);
    let winner = a;
    let loser = b;
    let winT = ta;
    let loseT = tb;
    const bBetter = tb.score !== ta.score
      ? tb.score > ta.score
      : (tb.st.bst !== ta.st.bst
        ? tb.st.bst > ta.st.bst
        : (tb.power !== ta.power ? tb.power > ta.power : b.id < a.id));
    if (bBetter) {
      winner = b;
      loser = a;
      winT = tb;
      loseT = ta;
    }
    const story = explain(winner, loser, winT, loseT);
    return {
      winner,
      loser,
      reason: story.reason,
      text: story.text,
      audio: story.audio,
      left: ta,
      right: tb,
    };
  }

  function explain(winner, loser, winT, loseT) {
    const audio = [part('Ganó'), part(winner.name, { pokemonId: winner.id })];
    const immune = loseT.move.mult === 0 ? immunePair(loser, winner) : null;
    const evolved = sameLine(winner, loser) && winT.power - loseT.power >= 0.9;
    const notes = statNotes(winT, loseT);
    const clearType = winT.move.mult >= 2 && winT.move.mult > loseT.move.mult;
    const variant = (winner.id * 5 + loser.id) % 2;

    if (immune && IMMUNE_LINE[`${immune.attack}-${immune.defend}`]) {
      const line = IMMUNE_LINE[`${immune.attack}-${immune.defend}`];
      const hit = HIT_LINE[immune.attack] || HIT_LINE.normal;
      const text = `Ganó ${winner.name} porque ${line}. ${loser.name} ${hit}.`;
      audio.push(part('', { audio: IMMUNE_AUDIO[`${immune.attack}-${immune.defend}`] }));
      audio.push(part(loser.name, { pokemonId: loser.id }));
      audio.push(part('', { audio: `audio/phrases/hit-${immune.attack}.mp3` }));
      return { reason: 'immune', text, audio };
    }

    if (winT.score === loseT.score && winT.st.bst === loseT.st.bst && winT.move.mult === loseT.move.mult) {
      audio.push(part('Están igual de fuertes'));
      return { reason: 'tie', text: `Ganó ${winner.name}. Están igual de fuertes.`, audio };
    }

    if (clearType) {
      const attack = winT.move.type;
      const defend = weakSpot(attack, loser);
      const attackArt = art(attack);
      const defendArt = art(defend);
      const attackName = TYPE_NAME[attack];
      const defendName = TYPE_NAME[defend];
      const metaphor = META[`${attack}-${defend}`];
      let text = `Ganó ${winner.name} porque es de tipo ${attackName}, y ${attackArt} ${attackName} le gana ${defendArt === 'la' ? 'a la' : 'al'} ${defendName}.`;
      if (metaphor) text += ` ${metaphor}`;
      text += ` ${loser.name} es de tipo ${defendName} y pierde con ${attackArt} ${attackName}.`;
      audio.push(part('', { audio: `audio/phrases/why/${attack}-${defend}.mp3` }));
      if (notes[0] && notes[0].ratio >= 1.55 && variant === 1) {
        text += ` Y ${notes[0].label}.`;
        audio.push(part('', { audio: notes[0].extra }));
      }
      audio.push(part(loser.name, { pokemonId: loser.id }));
      audio.push(part('', { audio: `audio/phrases/why/${attack}-${defend}-fin.mp3` }));
      return { reason: 'type', text, audio };
    }

    if (winT.st.legend && !loseT.st.legend && winT.st.bst > loseT.st.bst) {
      const extra = notes[0];
      const text = extra
        ? `Ganó ${winner.name} porque es legendario y ${extra.label}. ${loser.name} no pudo ganarle.`
        : `Ganó ${winner.name} porque es legendario. ${loser.name} no pudo ganarle.`;
      audio.push(part('', { audio: 'audio/phrases/porque-legendario.mp3' }));
      if (extra) audio.push(part('', { audio: extra.extra }));
      audio.push(part(loser.name, { pokemonId: loser.id }));
      audio.push(part('', { audio: 'audio/phrases/no-pudo.mp3' }));
      return { reason: 'legend', text, audio };
    }

    const top = notes.slice(0, 2);
    const bits = [];
    if (evolved && top.length) {
      bits.push('está más evolucionado');
      audio.push(part('', { audio: 'audio/phrases/porque-evo.mp3' }));
    }
    top.forEach((note, index) => {
      bits.push(note.label);
      audio.push(part('', { audio: index === 0 && !evolved ? note.audio : note.extra }));
    });
    if (!bits.length && evolved) {
      bits.push('está más evolucionado');
      audio.push(part('', { audio: 'audio/phrases/porque-evo.mp3' }));
    }
    if (!bits.length) {
      bits.push('es más fuerte');
      audio.push(part('', { audio: 'audio/phrases/porque-fuerte.mp3' }));
    }
    const joined = bits.length === 1
      ? bits[0]
      : `${bits.slice(0, -1).join(', ')} y ${bits[bits.length - 1]}`;
    const end = top[0] && top[0].key === 'speed' && variant === 0 ? 'no lo alcanzó' : 'no pudo ganarle';
    const text = `Ganó ${winner.name} porque ${joined}. ${loser.name} ${end}.`;
    audio.push(part(loser.name, { pokemonId: loser.id }));
    audio.push(part('', { audio: end.startsWith('no lo') ? 'audio/phrases/no-alcanzo.mp3' : 'audio/phrases/no-pudo.mp3' }));
    return { reason: evolved ? 'stage' : 'stats', text, audio };
  }

  function saySheet(mon) {
    const parts = [part(mon.name, { pokemonId: mon.id })];
    mon.types.forEach((typeId) => parts.push(part(TYPE_NAME[typeId])));
    parts.push(part('Gana a'));
    const wins = (mon.ganaA || []).slice(0, 3);
    if (!wins.length) parts.push(part('Ninguno'));
    wins.forEach((typeId) => parts.push(part(TYPE_NAME[typeId])));
    parts.push(part('Pierde con'));
    const loses = (mon.pierdeCon || []).slice(0, 3);
    if (!loses.length) parts.push(part('Ninguno'));
    loses.forEach((typeId) => parts.push(part(TYPE_NAME[typeId])));
    PokeSpeech.speakChain(parts);
  }

  function renderSheet(ctx, mon, step) {
    const root = document.createElement('div');
    root.className = 'battle lucha-sheet lucha-rival';
    const kicker = document.createElement('div');
    kicker.className = 'lucha-kicker';
    kicker.textContent = step === 1 ? '1' : '2';

    const hero = document.createElement('button');
    hero.type = 'button';
    hero.className = 'lucha-hero';
    const img = document.createElement('img');
    img.src = mon.image;
    img.alt = '';
    const name = document.createElement('span');
    name.className = 'lucha-name';
    name.textContent = mon.name;
    hero.append(img, name);
    hero.addEventListener('click', () => {
      ctx.flash(hero);
      PokeSpeech.speak(mon.name, { pokemonId: mon.id });
    });

    const types = document.createElement('div');
    types.className = 'lucha-types';
    mon.types.forEach((typeId) => types.appendChild(ctx.typeChip(typeId, true)));

    const matchups = document.createElement('div');
    matchups.className = 'matchups';
    matchups.append(
      ctx.matchupRow('gana', 'Gana a', mon.ganaA),
      ctx.matchupRow('pierde', 'Pierde con', mon.pierdeCon),
    );

    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'lucha-go';
    go.textContent = step === 1 ? 'Siguiente' : 'A luchar';
    go.addEventListener('click', () => {
      ctx.flash(go);
      if (step === 1) {
        PokeSpeech.speak('Siguiente');
        location.hash = '#/lucha/elegir';
      } else {
        PokeSpeech.speak('A luchar');
        location.hash = '#/lucha/pelea';
      }
    });

    root.append(kicker, hero, types, matchups, go);
    ctx.view.appendChild(root);
    saySheet(mon);
  }

  function card(ctx, mon, onChoose) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'poke-card lucha-choice';
    const img = document.createElement('img');
    img.src = mon.image;
    img.alt = '';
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

  function renderPick(ctx, step) {
    const other = step === 1 ? second : first;
    const root = document.createElement('div');
    root.className = 'battle lucha-pick';

    const banner = document.createElement('div');
    banner.className = 'lucha-banner';
    const title = document.createElement('p');
    title.textContent = step === 1 ? 'Elegí el primer Pokémon' : 'Elegí el segundo';
    const lupita = document.createElement('button');
    lupita.type = 'button';
    lupita.className = 'lucha-lupita';
    lupita.setAttribute('aria-label', 'Buscar');
    lupita.innerHTML = '<svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26.5 26.5 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
    const surprise = document.createElement('button');
    surprise.type = 'button';
    surprise.className = 'lucha-mini-sorpresa';
    surprise.textContent = 'Sorpresa';
    banner.append(title, lupita, surprise);

    root.append(banner);
    if (step === 2 && first) {
      const chosen = document.createElement('button');
      chosen.type = 'button';
      chosen.className = 'lucha-chosen';
      const img = document.createElement('img');
      img.src = first.image;
      img.alt = '';
      const name = document.createElement('span');
      name.textContent = first.name;
      chosen.append(img, name);
      chosen.addEventListener('click', () => {
        ctx.flash(chosen);
        PokeSpeech.speak(first.name, { pokemonId: first.id });
      });
      root.append(chosen);
    }

    const stage = document.createElement('div');
    stage.className = 'lucha-stage';
    const scroll = document.createElement('div');
    scroll.className = 'lucha-grid-scroll';
    const find = document.createElement('div');
    find.className = 'lucha-find';
    find.hidden = true;

    function choose(mon) {
      if (other && mon.id === other.id) return;
      query = '';
      PokeSpeech.speak(mon.name, { pokemonId: mon.id });
      if (step === 1) {
        first = mon;
        location.hash = '#/lucha/1';
      } else {
        second = mon;
        location.hash = '#/lucha/2';
      }
    }

    surprise.addEventListener('click', () => {
      ctx.flash(surprise);
      const picked = pickRandom(ctx.pokemon, other ? other.id : null);
      PokeSpeech.speak('Sorpresa');
      later(() => choose(picked), 280);
    });

    const input = document.createElement('input');
    input.className = 'search-input lucha-input';
    input.type = 'text';
    input.value = '';
    input.autocomplete = 'off';
    input.autocapitalize = 'characters';
    input.spellcheck = false;
    input.setAttribute('aria-label', 'Buscar');
    const findTop = document.createElement('div');
    findTop.className = 'lucha-find-top';
    const closeFind = document.createElement('button');
    closeFind.type = 'button';
    closeFind.className = 'lucha-find-close';
    closeFind.setAttribute('aria-label', 'Cerrar');
    closeFind.textContent = '×';
    findTop.append(closeFind, input);
    const keys = document.createElement('div');
    keys.className = 'lucha-keys';
    const results = document.createElement('div');
    results.className = 'lucha-scroll';

    function paint() {
      results.textContent = '';
      const folded = ctx.fold(query);
      const grid = document.createElement('div');
      grid.className = 'lucha-results';
      if (!folded) {
        const empty = document.createElement('p');
        empty.className = 'search-empty';
        empty.textContent = 'Tocá letras';
        grid.appendChild(empty);
      } else {
        const list = ctx.pokemon.filter((mon) => {
          if (other && mon.id === other.id) return false;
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
        if (!list.length) {
          const empty = document.createElement('p');
          empty.className = 'search-empty';
          empty.textContent = 'Nada';
          grid.appendChild(empty);
        } else {
          list.slice(0, 24).forEach((mon) => grid.appendChild(card(ctx, mon, choose)));
        }
      }
      results.appendChild(grid);
    }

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
    closeFind.addEventListener('click', () => {
      ctx.flash(closeFind);
      find.hidden = true;
      query = '';
      input.value = '';
    });
    lupita.addEventListener('click', () => {
      ctx.flash(lupita);
      query = '';
      input.value = '';
      paint();
      find.hidden = false;
      PokeSpeech.speak('Buscar');
    });
    find.append(findTop, keys, results);
    paint();

    stage.append(scroll, find);
    root.appendChild(stage);
    ctx.view.appendChild(root);
    dropGrid = ctx.mountGrid(scroll, choose, other ? other.id : null);
    if (step === 1) {
      PokeSpeech.speakChain([part('Lucha'), part('Elegí el primer Pokémon')]);
    } else {
      PokeSpeech.speak('Elegí el segundo');
    }
  }

  function side(mon, who) {
    const box = document.createElement('div');
    box.className = `lucha-side is-${who}`;
    const artBox = document.createElement('div');
    artBox.className = 'lucha-art';
    const img = document.createElement('img');
    img.src = mon.image;
    img.alt = '';
    artBox.appendChild(img);
    const hp = document.createElement('div');
    hp.className = 'hp';
    const fill = document.createElement('span');
    fill.dataset.hp = who;
    hp.appendChild(fill);
    const name = document.createElement('div');
    name.className = 'lucha-name';
    name.textContent = mon.name;
    box.append(artBox, hp, name);
    return box;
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

  function scriptHits(left, right, winner) {
    const mL = bestMove(left, right);
    const mR = bestMove(right, left);
    const order = ['left', 'right', 'left', 'right'];
    let hpL = 100;
    let hpR = 100;
    return order.map((from, index) => {
      const move = from === 'left' ? mL : mR;
      const winnerHitting = (from === 'left') === (winner === 'left');
      let dmg = 0;
      if (move.mult !== 0) {
        if (winnerHitting) dmg = move.mult >= 2 ? 48 : 34;
        else dmg = move.mult >= 2 ? 14 : 8;
      }
      const lastWinnerHit = winnerHitting && index >= 2;
      if (from === 'left') {
        if (winner === 'left' && lastWinnerHit) dmg = hpR;
        else if (winner === 'right') dmg = Math.min(dmg, Math.max(0, hpR - 36));
        hpR = Math.max(0, hpR - dmg);
      } else {
        if (winner === 'right' && lastWinnerHit) dmg = hpL;
        else if (winner === 'left') dmg = Math.min(dmg, Math.max(0, hpL - 36));
        hpL = Math.max(0, hpL - dmg);
      }
      return { from, type: move.type, mult: move.mult, dmg, hpL, hpR };
    });
  }

  function renderFight(ctx) {
    if (!first || !second) {
      location.hash = first ? '#/lucha/elegir' : '#/lucha';
      return;
    }
    const result = judge(first, second);
    const winnerSide = result.winner.id === first.id ? 'left' : 'right';
    const hits = scriptHits(first, second, winnerSide);
    if (PokeSpeech.prime) PokeSpeech.prime(result.audio);
    const root = document.createElement('div');
    root.className = 'battle lucha-fight';
    const arena = document.createElement('div');
    arena.className = 'lucha-arena';
    const flash = document.createElement('div');
    flash.className = 'lucha-flash';
    const leftSide = side(first, 'left');
    const vs = document.createElement('div');
    vs.className = 'lucha-vs';
    vs.textContent = 'VS';
    const rightSide = side(second, 'right');
    arena.append(flash, leftSide, vs, rightSide);

    const whyText = document.createElement('button');
    whyText.type = 'button';
    whyText.className = 'lucha-why-text';
    whyText.hidden = true;
    whyText.textContent = result.text;

    const actions = document.createElement('div');
    actions.className = 'lucha-actions';
    const why = document.createElement('button');
    why.type = 'button';
    why.className = 'lucha-why';
    why.hidden = true;
    why.textContent = 'Por qué';
    const playWhy = () => {
      whyText.hidden = false;
      PokeSpeech.speakChain(result.audio);
    };
    why.addEventListener('click', () => {
      ctx.flash(why);
      playWhy();
    });
    whyText.addEventListener('click', () => {
      ctx.flash(whyText);
      playWhy();
    });
    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'lucha-again';
    again.hidden = true;
    again.textContent = 'Otra vez';
    again.addEventListener('click', () => {
      ctx.flash(again);
      PokeSpeech.speak('Otra vez');
      reset();
      if (location.hash === '#/lucha') window.dispatchEvent(new Event('hashchange'));
      else location.hash = '#/lucha';
    });
    actions.append(why, again);
    root.append(arena, whyText, actions);
    ctx.view.appendChild(root);

    const fills = {
      left: leftSide.querySelector('[data-hp="left"]'),
      right: rightSide.querySelector('[data-hp="right"]'),
    };
    const sides = { left: leftSide, right: rightSide };
    hits.forEach((hit, index) => {
      later(() => {
        const attacker = sides[hit.from];
        const defender = sides[hit.from === 'left' ? 'right' : 'left'];
        attacker.classList.add('is-lunge');
        defender.classList.add('is-hit');
        const shell = document.querySelector('.dex');
        if (shell) {
          shell.classList.remove('is-impact');
          void shell.offsetWidth;
          shell.classList.add('is-impact');
          later(() => shell.classList.remove('is-impact'), 340);
        }
        const type = ctx.typeById.get(hit.type);
        flash.style.background = type ? type.color : '#fff';
        flash.classList.remove('is-on');
        void flash.offsetWidth;
        flash.classList.add('is-on');
        burst(ctx, defender, hit.type, hit.mult);
        setHp(fills.left, hit.hpL);
        setHp(fills.right, hit.hpR);
        PokeSpeech.speak('', { audio: hit.mult >= 2 ? 'audio/sfx/super.mp3' : 'audio/sfx/hit.mp3' });
        later(() => {
          attacker.classList.remove('is-lunge');
          defender.classList.remove('is-hit');
        }, 420);
      }, 700 + index * 900);
    });
    later(() => {
      const winEl = sides[winnerSide];
      const loseEl = sides[winnerSide === 'left' ? 'right' : 'left'];
      winEl.classList.add('is-champ');
      loseEl.classList.add('is-faint');
      for (let i = 0; i < 12; i += 1) {
        const star = document.createElement('span');
        star.className = 'lucha-star';
        star.textContent = '★';
        star.style.left = `${10 + (i * 7) % 80}%`;
        star.style.animationDelay = `${i * 0.04}s`;
        winEl.appendChild(star);
      }
      why.hidden = false;
      again.hidden = false;
      PokeSpeech.speakChain([
        part('', { audio: 'audio/sfx/win.mp3' }),
        part('Ganó'),
        part(result.winner.name, { pokemonId: result.winner.id }),
      ]);
    }, 700 + hits.length * 900 + 240);
  }

  const MYSTERY = '<svg class="ico" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="42" rx="18" ry="14" fill="#4a4a55"/><circle cx="32" cy="24" r="12" fill="#4a4a55"/><path d="M22 20 14 8l12 8M42 20l8-12-12 8" fill="#4a4a55"/></svg>';

  function renderBoard(ctx) {
    const root = document.createElement('div');
    root.className = 'battle lucha-board';
    const slots = document.createElement('div');
    slots.className = 'fight-slots';
    const strip = document.createElement('div');
    strip.className = 'slot-strip';
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'lucha-go';
    go.textContent = 'A luchar';
    go.hidden = true;
    go.addEventListener('click', () => {
      if (!first || !second) return;
      ctx.flash(go);
      PokeSpeech.speak('A luchar');
      location.hash = '#/lucha/pelea';
    });

    const tools = document.createElement('div');
    tools.className = 'lucha-tools';
    const lupita = document.createElement('button');
    lupita.type = 'button';
    lupita.className = 'lucha-lupita';
    lupita.setAttribute('aria-label', 'Buscar');
    lupita.innerHTML = '<svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26.5 26.5 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
    const surprise = document.createElement('button');
    surprise.type = 'button';
    surprise.className = 'lucha-mini-sorpresa';
    surprise.textContent = 'Sorpresa';
    tools.append(lupita, surprise);

    const stage = document.createElement('div');
    stage.className = 'lucha-stage';
    const scroll = document.createElement('div');
    scroll.className = 'lucha-grid-scroll';
    const find = document.createElement('div');
    find.className = 'lucha-find';
    find.hidden = true;

    function otherId() {
      const other = focusSlot === 1 ? second : first;
      return other ? other.id : null;
    }

    function paintSlots(popSlot) {
      slots.textContent = '';
      [1, 2].forEach((n) => {
        if (n === 2) {
          const vs = document.createElement('div');
          vs.className = 'slot-vs';
          vs.textContent = 'VS';
          slots.appendChild(vs);
        }
        const mon = n === 1 ? first : second;
        const slot = document.createElement('div');
        slot.setAttribute('role', 'button');
        slot.className = `fight-slot${focusSlot === n ? ' is-on' : ''}${mon ? ' is-filled' : ''}${popSlot === n ? ' is-pop' : ''}`;
        const label = document.createElement('span');
        label.className = 'slot-label';
        label.textContent = n === 1 ? 'Primer Pokémon' : 'Segundo Pokémon';
        const photo = document.createElement('span');
        photo.className = 'slot-photo';
        if (mon) {
          const img = document.createElement('img');
          img.src = mon.image;
          img.alt = '';
          photo.appendChild(img);
        } else {
          photo.classList.add('is-mystery');
          photo.innerHTML = MYSTERY;
        }
        const name = document.createElement('span');
        name.className = 'slot-name';
        name.textContent = mon ? mon.name : '?';
        const types = document.createElement('span');
        types.className = 'slot-types';
        if (mon) {
          mon.types.forEach((typeId) => {
            const type = ctx.typeById.get(typeId);
            const badge = document.createElement('span');
            badge.className = 'slot-badge';
            badge.style.background = type ? type.color : '#888';
            badge.innerHTML = (window.PokeIcons.types && window.PokeIcons.types[typeId]) || '';
            types.appendChild(badge);
          });
        }
        slot.append(label, photo, name, types);
        if (mon) slot.appendChild(slotMatch(mon));
        slot.addEventListener('click', () => {
          ctx.flash(slot);
          focusSlot = n;
          paintSlots(0);
          markTaken();
          if (mon) {
            paintStrip(mon);
            saySheet(mon);
          } else {
            strip.textContent = '';
            PokeSpeech.speak(n === 1 ? 'Elegí el primer Pokémon' : 'Elegí el segundo');
          }
        });
        slots.appendChild(slot);
      });
      go.hidden = !(first && second);
    }

    function slotMatch(mon) {
      const box = document.createElement('div');
      box.className = 'slot-match';
      [['gana', 'Gana a', mon.ganaA], ['pierde', 'Pierde con', mon.pierdeCon]].forEach(([kind, labelText, ids]) => {
        const line = document.createElement('div');
        line.className = 'slot-line';
        const tag = document.createElement('span');
        tag.className = `tag ${kind}`;
        tag.textContent = labelText;
        line.appendChild(tag);
        const list = ids || [];
        if (!list.length) {
          const none = document.createElement('span');
          none.className = 'slot-none';
          none.textContent = '—';
          line.appendChild(none);
        } else {
          list.slice(0, 6).forEach((typeId) => {
            const type = ctx.typeById.get(typeId);
            const badge = document.createElement('span');
            badge.className = 'slot-badge';
            badge.style.background = type ? type.color : '#888';
            badge.innerHTML = (window.PokeIcons.types && window.PokeIcons.types[typeId]) || '';
            line.appendChild(badge);
          });
        }
        box.appendChild(line);
      });
      return box;
    }

    function paintStrip(mon) {
      strip.textContent = '';
      if (!mon) return;
      const box = document.createElement('div');
      box.className = 'slot-strip-btn';
      const gana = document.createElement('span');
      gana.className = 'slot-mini gana';
      gana.textContent = 'Gana a';
      const gIcons = document.createElement('span');
      gIcons.className = 'slot-icons';
      (mon.ganaA || []).slice(0, 4).forEach((typeId) => gIcons.appendChild(ctx.typeChip(typeId, false)));
      if (!(mon.ganaA || []).length) gIcons.textContent = '—';
      const pierde = document.createElement('span');
      pierde.className = 'slot-mini pierde';
      pierde.textContent = 'Pierde con';
      const pIcons = document.createElement('span');
      pIcons.className = 'slot-icons';
      (mon.pierdeCon || []).slice(0, 4).forEach((typeId) => pIcons.appendChild(ctx.typeChip(typeId, false)));
      if (!(mon.pierdeCon || []).length) pIcons.textContent = '—';
      box.append(gana, gIcons, pierde, pIcons);
      box.addEventListener('click', (event) => {
        event.stopPropagation();
        ctx.flash(box);
        saySheet(mon);
      });
      strip.appendChild(box);
    }

    function markTaken() {
      const skip = otherId();
      scroll.querySelectorAll('.poke-card').forEach((card) => {
        const taken = skip && Number(card.dataset.id) === skip;
        card.disabled = Boolean(taken);
        card.classList.toggle('is-taken', Boolean(taken));
      });
    }

    function assign(mon) {
      if (otherId() === mon.id) return;
      if (focusSlot === 1) first = mon;
      else second = mon;
      const filled = focusSlot;
      if (focusSlot === 1 && !second) focusSlot = 2;
      else if (focusSlot === 2 && !first) focusSlot = 1;
      paintSlots(filled);
      paintStrip(mon);
      markTaken();
      saySheet(mon);
    }

    surprise.addEventListener('click', () => {
      ctx.flash(surprise);
      const picked = pickRandom(ctx.pokemon, otherId());
      PokeSpeech.speak('Sorpresa');
      later(() => assign(picked), 280);
    });

    const input = document.createElement('input');
    input.className = 'search-input lucha-input';
    input.type = 'text';
    input.autocomplete = 'off';
    input.autocapitalize = 'characters';
    input.spellcheck = false;
    input.setAttribute('aria-label', 'Buscar');
    const findTop = document.createElement('div');
    findTop.className = 'lucha-find-top';
    const closeFind = document.createElement('button');
    closeFind.type = 'button';
    closeFind.className = 'lucha-find-close';
    closeFind.setAttribute('aria-label', 'Cerrar');
    closeFind.textContent = '×';
    findTop.append(closeFind, input);
    const keys = document.createElement('div');
    keys.className = 'lucha-keys';
    const results = document.createElement('div');
    results.className = 'lucha-scroll';

    function paintSearch() {
      results.textContent = '';
      const folded = ctx.fold(query);
      const grid = document.createElement('div');
      grid.className = 'lucha-results';
      if (!folded) {
        const empty = document.createElement('p');
        empty.className = 'search-empty';
        empty.textContent = 'Tocá letras';
        grid.appendChild(empty);
      } else {
        const list = ctx.pokemon.filter((mon) => {
          if (otherId() === mon.id) return false;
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
        if (!list.length) {
          const empty = document.createElement('p');
          empty.className = 'search-empty';
          empty.textContent = 'Nada';
          grid.appendChild(empty);
        } else {
          list.slice(0, 18).forEach((mon) => grid.appendChild(card(ctx, mon, assign)));
        }
      }
      results.appendChild(grid);
    }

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
        paintSearch();
      });
      keys.appendChild(key);
    });
    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'lucha-key wide';
    borrar.textContent = 'Borrar';
    borrar.textContent = 'Borrar';
    borrar.addEventListener('click', () => {
      ctx.flash(borrar);
      query = query.slice(0, -1);
      input.value = query;
      PokeSpeech.speak('Borrar');
      paintSearch();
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
      paintSearch();
    });
    keys.append(borrar, limpiar);
    input.addEventListener('input', () => {
      query = input.value.toUpperCase();
      input.value = query;
      paintSearch();
    });
    closeFind.addEventListener('click', () => {
      find.hidden = true;
      query = '';
      input.value = '';
    });
    find.append(findTop, keys, results);
    lupita.addEventListener('click', () => {
      ctx.flash(lupita);
      query = '';
      input.value = '';
      paintSearch();
      find.hidden = false;
      PokeSpeech.speak('Buscar');
    });
    stage.append(scroll, find);
    root.append(slots, go, tools, stage);
    ctx.view.appendChild(root);
    paintSlots(0);
    const shown = focusSlot === 1 ? first : second;
    if (shown) paintStrip(shown);
    dropGrid = ctx.mountGrid(scroll, assign, otherId());
    const prompt = focusSlot === 2 && !second
      ? 'Elegí el segundo'
      : 'Elegí el primer Pokémon';
    if (!first && !second) PokeSpeech.speakChain([part('Lucha'), part(prompt)]);
    else if (!shown) PokeSpeech.speak(prompt);
  }

  function show(stage, ctx) {
    clearTimers();
    ctx.view.textContent = '';
    if (stage === 'fight') {
      if (!first || !second) {
        location.hash = '#/lucha';
        return;
      }
      renderFight(ctx);
      return;
    }
    renderBoard(ctx);
  }

  window.PokeLucha = {
    show,
    stop: clearTimers,
    reset,
    judge,
    bestMove,
    powerOf,
  };
})();
