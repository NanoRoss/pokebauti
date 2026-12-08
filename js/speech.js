/* global window, speechSynthesis, SpeechSynthesisUtterance */
/**
 * El sonido sale de un MP3 ya grabado (español de Argentina).
 * El reproductor se dispara en el mismo tap, sin esperas, para que
 * iPhone y iPad lo dejen sonar. La voz del navegador es el repuesto
 * si el archivo no llega a cargar.
 * No hay mute: cada toque suena.
 */
(function () {
  const PHRASE_AUDIO = {
    PokeBauti: 'audio/phrases/pokebauti.mp3',
    Inicio: 'audio/phrases/inicio.mp3',
    'Pokédex': 'audio/phrases/pokedex.mp3',
    Evoluciones: 'audio/phrases/evoluciones.mp3',
    'Gana a': 'audio/phrases/gana-a.mp3',
    'Pierde con': 'audio/phrases/pierde-con.mp3',
    Ninguno: 'audio/phrases/ninguno.mp3',
    Buscar: 'audio/phrases/buscar.mp3',
    Borrar: 'audio/phrases/borrar.mp3',
    Limpiar: 'audio/phrases/limpiar.mp3',
    'Tu rival es': 'audio/phrases/tu-rival-es.mp3',
    'Elegí tu Pokémon': 'audio/phrases/elegi.mp3',
    'A luchar': 'audio/phrases/a-luchar.mp3',
    'Ganó': 'audio/phrases/gano.mp3',
    Sorpresa: 'audio/phrases/sorpresa.mp3',
    'Otra vez': 'audio/phrases/otra-vez.mp3',
    'Elegí el primero': 'audio/phrases/elegi-primero.mp3',
    'Elegí el otro': 'audio/phrases/elegi-otro.mp3',
    'Elegí el primer Pokémon': 'audio/phrases/elegi-primer-pokemon.mp3',
    'Elegí el segundo': 'audio/phrases/elegi-segundo.mp3',
    Siguiente: 'audio/phrases/siguiente.mp3',
    'Por qué': 'audio/phrases/por-que.mp3',
    'porque es de tipo': 'audio/phrases/porque-es-de-tipo.mp3',
    'es de tipo': 'audio/phrases/es-de-tipo.mp3',
    'y el': 'audio/phrases/y-el.mp3',
    'y la': 'audio/phrases/y-la.mp3',
    'le gana al': 'audio/phrases/le-gana-al.mp3',
    'le gana a la': 'audio/phrases/le-gana-a-la.mp3',
    'y pierde con el': 'audio/phrases/y-pierde-con-el.mp3',
    'y pierde con la': 'audio/phrases/y-pierde-con-la.mp3',
    'porque está más evolucionado y es más fuerte que': 'audio/phrases/mas-evolucionado.mp3',
    'Están igual de fuertes': 'audio/phrases/igual-de-fuertes.mp3',
    Kanto: 'audio/regions/kanto.mp3',
    Johto: 'audio/regions/johto.mp3',
    Hoenn: 'audio/regions/hoenn.mp3',
    Sinnoh: 'audio/regions/sinnoh.mp3',
    Teselia: 'audio/regions/teselia.mp3',
    Kalos: 'audio/regions/kalos.mp3',
    Alola: 'audio/regions/alola.mp3',
    Galar: 'audio/regions/galar.mp3',
    Paldea: 'audio/regions/paldea.mp3',
  };

  const TYPE_AUDIO = {
    Normal: 'audio/types/normal.mp3',
    Lucha: 'audio/types/fighting.mp3',
    Volador: 'audio/types/flying.mp3',
    Veneno: 'audio/types/poison.mp3',
    Tierra: 'audio/types/ground.mp3',
    Roca: 'audio/types/rock.mp3',
    Bicho: 'audio/types/bug.mp3',
    Fantasma: 'audio/types/ghost.mp3',
    Acero: 'audio/types/steel.mp3',
    Fuego: 'audio/types/fire.mp3',
    Agua: 'audio/types/water.mp3',
    Planta: 'audio/types/grass.mp3',
    'Eléctrico': 'audio/types/electric.mp3',
    'Psíquico': 'audio/types/psychic.mp3',
    Hielo: 'audio/types/ice.mp3',
    'Dragón': 'audio/types/dragon.mp3',
    Siniestro: 'audio/types/dark.mp3',
    Hada: 'audio/types/fairy.mp3',
  };

  /** Texto de repuesto si hay que usar la voz del navegador. */
  const SPEECH_BY_ID = {
    12: 'Báterfri',
    16: 'Píyi',
    17: 'Piyoto',
    18: 'Píyot',
    21: 'Spírou',
    22: 'Fírou',
    29: 'Nidoran hembra',
    32: 'Nidoran macho',
    39: 'Yíglipaf',
    40: 'Wíglitaf',
    52: 'Miáut',
    54: 'Sáidak',
    55: 'Góldak',
    56: 'Mánki',
    57: 'Práimeip',
    58: 'Gráulait',
    83: 'Fárfech',
    86: 'Sil',
    87: 'Diugong',
    92: 'Gástli',
    93: 'Jónter',
    96: 'Dráusi',
    98: 'Crabi',
    106: 'Jitmonlí',
    107: 'Jitmonchán',
    108: 'Líkiton',
    110: 'Guising',
    111: 'Ráiorn',
    112: 'Ráidon',
    113: 'Chánsi',
    116: 'Jórsi',
    118: 'Goldín',
    119: 'Síking',
    120: 'Estáriu',
    121: 'Estármi',
    122: 'Míster Maim',
    123: 'Sáizer',
    124: 'Yincs',
    129: 'Máyikarp',
    133: 'Ivi',
    134: 'Vaporión',
    135: 'Yolteón',
    136: 'Flarión',
    150: 'Miu tú',
    151: 'Miu',
  };

  const TIERS = [
    [/^es-ar\b/i],
    [/^es-419\b/i],
    [/^es-us\b/i],
    [/^es-mx\b/i],
    [/^es-es\b/i],
    [/^es\b/i, /^es-/i],
  ];

  const INTRO_URL = 'audio/pokebauti-intro.mp3';
  let token = 0;
  let lastSpoken = 'Poke Bauti';
  let lastAudioUrl = INTRO_URL;
  let introDone = false;
  let openingHold = false;
  let queuedUrl = null;
  let chain = [];
  let seqToken = 0;
  let seqTimers = [];
  let seqAudios = [];
  let audioCtx = null;
  const trimCache = new Map();
  const CHAIN_RATE = 1.2;
  const CHAIN_OVERLAP = 0.045;
  let heldUtterance = null;
  let player = null;
  let wired = false;

  function isIOS() {
    const ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function pad(id) {
    return String(id).padStart(3, '0');
  }

  function setSpeaking(on) {
    document.body.classList.toggle('is-speaking', on);
    const lens = document.getElementById('lens');
    if (lens) lens.classList.toggle('is-speaking', on);
    duckBattle(on);
  }

  function normalizeLang(lang) {
    return String(lang || '').replace(/_/g, '-');
  }

  function quality(voice) {
    const name = String(voice.name || '').toLowerCase();
    let score = 0;
    if (/enhanced|premium|natural|neural/.test(name)) score += 50;
    if (/google/.test(name)) score += 30;
    if (/microsoft/.test(name)) score += 24;
    return score;
  }

  function rankVoices(voices) {
    const list = voices || [];
    for (let tier = 0; tier < TIERS.length; tier += 1) {
      const patterns = TIERS[tier];
      const group = list.filter((voice) => {
        const lang = normalizeLang(voice.lang);
        return patterns.some((pattern) => pattern.test(lang));
      });
      if (!group.length) continue;
      group.sort((a, b) => quality(b) - quality(a));
      return group[0];
    }
    return null;
  }

  function currentVoice() {
    try {
      if (!window.speechSynthesis || !window.speechSynthesis.getVoices) return null;
      return rankVoices(window.speechSynthesis.getVoices());
    } catch (error) {
      return null;
    }
  }

  function speechText(text, options) {
    const opts = options || {};
    if (opts.verbatim) return String(text || '').trim();
    if (opts.pokemonId && SPEECH_BY_ID[opts.pokemonId]) return SPEECH_BY_ID[opts.pokemonId];
    if (text === 'PokeBauti') return 'Poke Bauti';
    return String(text || '').trim();
  }

  function audioUrl(text, options) {
    const opts = options || {};
    if (opts.pokemonId) return `audio/pokemon/${pad(opts.pokemonId)}.mp3`;
    if (PHRASE_AUDIO[text]) return PHRASE_AUDIO[text];
    if (TYPE_AUDIO[text]) return TYPE_AUDIO[text];
    return null;
  }

  function ensurePlayer() {
    if (player && player.isConnected) return player;
    player = document.getElementById('poke-audio');
    if (!player) {
      player = document.createElement('audio');
      player.id = 'poke-audio';
      document.body.appendChild(player);
    }
    player.setAttribute('playsinline', '');
    player.setAttribute('webkit-playsinline', '');
    player.playsInline = true;
    player.preload = 'auto';
    player.muted = false;
    player.volume = 1;
    if (!wired) {
      wired = true;
      player.addEventListener('playing', () => setSpeaking(true));
      player.addEventListener('ended', () => {
        setSpeaking(false);
        if (queuedUrl) {
          const next = queuedUrl;
          queuedUrl = null;
          beginFile(next);
          return;
        }
        if (chain.length) beginFile(chain.shift());
      });
    }
    return player;
  }

  function stopSequence() {
    seqToken += 1;
    seqTimers.forEach((id) => window.clearTimeout(id));
    seqTimers = [];
    seqAudios.forEach((audio) => {
      try {
        audio.pause();
      } catch (error) {
        /* ya cortado */
      }
    });
    seqAudios = [];
    setSpeaking(false);
  }

  function getAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    return audioCtx;
  }

  // LOOPSTART/LOOPLENGTH del tema (44100 Hz): la intro suena una vez y después gira.
  const BATTLE_URL = 'audio/music/lucha.mp3';
  const BATTLE_LOOP_START = 1845855 / 44100;
  const BATTLE_LOOP_END = (1845855 + 1382093) / 44100;
  const BATTLE_NORMAL = 0.5;
  const BATTLE_DUCK = 0.05;
  const BATTLE_FADE = 0.16;
  let battleBuffer = null;
  let battleSource = null;
  let battleGain = null;
  let battleWanted = false;
  let battleLoading = false;
  let battleStarts = 0;

  function rampGain(target) {
    const ctx = audioCtx;
    if (!battleGain || !ctx) return;
    const now = ctx.currentTime;
    const current = battleGain.gain.value;
    battleGain.gain.cancelScheduledValues(now);
    if (Math.abs(current - target) < 0.008) {
      battleGain.gain.value = target;
      return;
    }
    battleGain.gain.setValueAtTime(current, now);
    battleGain.gain.linearRampToValueAtTime(target, now + BATTLE_FADE);
  }

  function duckBattle(on) {
    rampGain(on ? BATTLE_DUCK : BATTLE_NORMAL);
  }

  function stopBattleSource() {
    if (!battleSource) return;
    try {
      battleSource.stop();
    } catch (error) {
      /* ya estaba parado */
    }
    try {
      battleSource.disconnect();
    } catch (error) {
      /* sin conexión */
    }
    battleSource = null;
  }

  function armBattleSource(buffer) {
    const ctx = audioCtx;
    if (!ctx || !battleWanted || battleSource) return;
    if (!battleGain) {
      battleGain = ctx.createGain();
      battleGain.connect(ctx.destination);
    }
    const speaking = document.body.classList.contains('is-speaking');
    battleGain.gain.cancelScheduledValues(ctx.currentTime);
    battleGain.gain.value = speaking ? BATTLE_DUCK : BATTLE_NORMAL;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const loopEnd = Math.min(BATTLE_LOOP_END, buffer.duration - 0.02);
    if (loopEnd > BATTLE_LOOP_START + 0.5) {
      src.loopStart = BATTLE_LOOP_START;
      src.loopEnd = loopEnd;
    }
    src.connect(battleGain);
    src.start(0);
    battleSource = src;
    battleStarts += 1;
  }

  function startBattleMusic() {
    battleWanted = true;
    if (battleSource || battleLoading) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume();
    if (battleBuffer) {
      armBattleSource(battleBuffer);
      return;
    }
    battleLoading = true;
    fetch(BATTLE_URL)
      .then((response) => response.arrayBuffer())
      .then((bytes) => ctx.decodeAudioData(bytes.slice(0)))
      .then((buffer) => {
        battleBuffer = buffer;
        battleLoading = false;
        armBattleSource(buffer);
      })
      .catch(() => {
        battleLoading = false;
      });
  }

  function stopBattleMusic() {
    battleWanted = false;
    stopBattleSource();
  }

  function battleInfo() {
    return {
      on: battleWanted,
      playing: Boolean(battleSource),
      level: battleGain ? battleGain.gain.value : 0,
      loop: battleSource ? battleSource.loop : false,
      loopStart: battleSource ? battleSource.loopStart : 0,
      loopEnd: battleSource ? battleSource.loopEnd : 0,
      starts: battleStarts,
    };
  }

  function unlockAudio() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume();
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    } catch (error) {
      /* el contexto se abre en el próximo toque */
    }
  }

  function loadTrim(url) {
    if (trimCache.has(url)) return trimCache.get(url);
    const pending = (async () => {
      const ctx = getAudioCtx();
      if (!ctx) return null;
      const response = await fetch(url);
      const bytes = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(bytes.slice(0));
      const data = decoded.getChannelData(0);
      const threshold = 0.02;
      let start = 0;
      let end = data.length - 1;
      while (start < end && Math.abs(data[start]) < threshold) start += 1;
      while (end > start && Math.abs(data[end]) < threshold) end -= 1;
      const pad = Math.floor(decoded.sampleRate * 0.02);
      start = Math.max(0, start - pad);
      end = Math.min(data.length - 1, end + pad);
      if ((end - start) / decoded.sampleRate < 0.08) {
        return { start: 0, end: decoded.duration };
      }
      return { start: start / decoded.sampleRate, end: end / decoded.sampleRate };
    })().catch(() => null);
    trimCache.set(url, pending);
    return pending;
  }

  function playFile(url) {
    stopSequence();
    if (openingHold && url !== INTRO_URL) {
      queuedUrl = url;
      chain = [];
      return;
    }
    chain = [];
    queuedUrl = null;
    beginFile(url);
  }

  function beginFile(url) {
    const mine = ++token;
    const audio = ensurePlayer();
    lastAudioUrl = url;
    audio.muted = false;
    audio.volume = 1;
    if (!audio.paused && !audio.ended) {
      try {
        audio.pause();
      } catch (error) {
        /* el primer toque todavía no tiene audio */
      }
    }
    const same = audio.getAttribute('data-src') === url;
    if (same) {
      try {
        audio.currentTime = 0;
      } catch (error) {
        audio.src = url;
      }
    } else {
      audio.src = url;
      audio.setAttribute('data-src', url);
    }
    setSpeaking(true);
    let pending;
    try {
      pending = audio.play();
    } catch (error) {
      speakWeb(lastSpoken);
      return;
    }
    if (pending && typeof pending.then === 'function') {
      pending.then(() => {
        if (mine === token) setSpeaking(true);
      }).catch((error) => {
        if (mine !== token) return;
        if (error && error.name === 'AbortError') return;
        speakWeb(lastSpoken);
      });
    }
  }

  function speakWeb(text) {
    const spoken = String(text || '').trim();
    if (!spoken) return;
    const synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return;

    const utterance = new SpeechSynthesisUtterance(spoken);
    // Sin esta referencia Chrome tira la frase antes de que suene.
    heldUtterance = utterance;
    const voice = currentVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'es-ES';
    } else {
      utterance.lang = 'es-ES';
    }
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    const start = () => {
      try {
        if (synth.paused) synth.resume();
      } catch (error) {
        /* sin cola todavía */
      }
      synth.speak(utterance);
      try {
        synth.resume();
      } catch (error) {
        /* resume puede fallar si nunca se pausó */
      }
    };

    // cancel() y speak() en el mismo instante hace que Chrome y Safari
    // descarten la frase nueva. Si ya hay algo sonando, se corta y se
    // espera un instante, salvo en iOS donde el espera pierde el permiso.
    if (synth.speaking || synth.pending) {
      try {
        synth.cancel();
      } catch (error) {
        /* ignorar */
      }
      if (isIOS()) start();
      else window.setTimeout(start, 50);
    } else {
      start();
    }
  }

  function clipOf(part) {
    const opts = part.options || {};
    const raw = String(part.text || '').trim();
    const spoken = opts.spoken || speechText(raw, opts);
    if (opts.audio) return { url: opts.audio, spoken: spoken || raw || opts.audio };
    if (!raw && !opts.pokemonId) return null;
    const url = audioUrl(raw, opts);
    return url ? { url, spoken } : null;
  }

  function haltMain() {
    token += 1;
    chain = [];
    queuedUrl = null;
    const audio = player || document.getElementById('poke-audio');
    if (!audio) return;
    try {
      audio.pause();
    } catch (error) {
      /* sin audio todavía */
    }
  }

  function speakChain(parts) {
    const clips = (parts || []).map(clipOf).filter(Boolean);
    if (!clips.length) return;
    lastSpoken = clips[clips.length - 1].spoken || lastSpoken;
    if (openingHold) {
      queuedUrl = clips[0].url;
      chain = clips.slice(1).map((clip) => clip.url);
      return;
    }
    stopSequence();
    haltMain();
    unlockAudio();
    const mine = seqToken;
    const rate = CHAIN_RATE;
    const items = clips.map((clip) => {
      const audio = new Audio(clip.url);
      audio.preload = 'auto';
      audio.playsInline = true;
      audio.setAttribute('playsinline', '');
      audio.setAttribute('webkit-playsinline', '');
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      audio.mozPreservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.src = clip.url;
      seqAudios.push(audio);
      return { url: clip.url, audio, trim: null };
    });
    const started = new Set();
    setSpeaking(true);
    items.forEach((item) => {
      loadTrim(item.url).then((trim) => {
        if (mine !== seqToken || !trim) return;
        item.trim = trim;
        if (!item.audio.paused && item.audio.currentTime < trim.start - 0.02) {
          try {
            item.audio.currentTime = trim.start;
          } catch (error) {
            /* todavía no hay metadata */
          }
        }
      });
    });

    function begin(index) {
      if (mine !== seqToken || started.has(index)) return;
      started.add(index);
      const item = items[index];
      const audio = item.audio;
      audio.playbackRate = rate;
      const seek = () => {
        if (item.trim && audio.currentTime < item.trim.start) {
          try {
            audio.currentTime = item.trim.start;
          } catch (error) {
            /* se acomoda al reproducir */
          }
        }
      };
      if (audio.readyState >= 1) seek();
      else audio.addEventListener('loadedmetadata', seek, { once: true });
      try {
        audio.play();
      } catch (error) {
        /* el toque ya abrió el audio */
      }
      const schedule = () => {
        if (mine !== seqToken) return;
        if (!item.trim && !item.waited) {
          item.waited = true;
          seqTimers.push(window.setTimeout(schedule, 140));
          return;
        }
        const trim = item.trim;
        const start = trim ? trim.start : 0;
        const end = trim ? trim.end : audio.duration;
        if (!end) return;
        const cursor = Math.max(audio.currentTime || 0, start);
        const remain = Math.max(0.08, (end - cursor) / rate - CHAIN_OVERLAP);
        if (index + 1 >= items.length) {
          seqTimers.push(window.setTimeout(() => {
            if (mine === seqToken) setSpeaking(false);
          }, (remain + CHAIN_OVERLAP) * 1000 + 60));
          return;
        }
        seqTimers.push(window.setTimeout(() => begin(index + 1), remain * 1000));
      };
      if (audio.readyState >= 1) schedule();
      else audio.addEventListener('loadedmetadata', schedule, { once: true });
      audio.addEventListener('ended', () => {
        if (mine !== seqToken) return;
        if (index + 1 < items.length) begin(index + 1);
        else setSpeaking(false);
      }, { once: true });
    }
    begin(0);
  }

  function prime(parts) {
    const clips = (parts || []).map(clipOf).filter(Boolean);
    clips.forEach((clip) => loadTrim(clip.url));
  }

  function speak(text, options) {
    const opts = options || {};
    const raw = String(text || '').trim();
    if (!raw && !opts.pokemonId && !opts.audio) return;
    const spoken = opts.spoken || speechText(raw, opts);
    if (!spoken && !opts.audio) return;
    lastSpoken = spoken || raw;
    if (opts.audio) {
      playFile(opts.audio);
      return;
    }
    const url = opts.verbatim && lastAudioUrl ? null : audioUrl(raw, opts);
    if (opts.verbatim && lastAudioUrl) {
      playFile(lastAudioUrl);
      return;
    }
    if (url) {
      playFile(url);
      return;
    }
    speakWeb(spoken);
  }

  function repeat() {
    if (lastAudioUrl) playFile(lastAudioUrl);
    else speak(lastSpoken || 'PokeBauti', { verbatim: true });
  }

  function speechForPokemon(pokemon) {
    if (!pokemon) return '';
    return SPEECH_BY_ID[pokemon.id] || pokemon.name;
  }

  function playIntro() {
    introDone = true;
    openingHold = false;
    queuedUrl = null;
    playFile(INTRO_URL);
  }

  function armIntroGesture() {
    const once = () => {
      if (introDone) return;
      introDone = true;
      openingHold = true;
      playFile(INTRO_URL);
      window.setTimeout(() => {
        openingHold = false;
      }, 0);
      document.removeEventListener('pointerdown', once, true);
      document.removeEventListener('touchstart', once, true);
    };
    document.addEventListener('pointerdown', once, { capture: true });
    document.addEventListener('touchstart', once, { capture: true });
  }

  function tryOpeningTheme() {
    const audio = ensurePlayer();
    audio.muted = false;
    audio.volume = 1;
    audio.src = INTRO_URL;
    audio.setAttribute('data-src', INTRO_URL);
    lastAudioUrl = INTRO_URL;
    let pending;
    try {
      pending = audio.play();
    } catch (error) {
      armIntroGesture();
      return;
    }
    if (pending && typeof pending.then === 'function') {
      pending.then(() => {
        introDone = true;
        setSpeaking(true);
      }).catch(() => {
        if (!introDone) armIntroGesture();
      });
    } else {
      introDone = true;
    }
  }

  function init() {
    ensurePlayer();
    document.addEventListener('pointerdown', unlockAudio, { capture: true });
    tryOpeningTheme();
    try {
      if (window.speechSynthesis && window.speechSynthesis.getVoices) {
        window.speechSynthesis.getVoices();
        if (window.speechSynthesis.addEventListener) {
          window.speechSynthesis.addEventListener('voiceschanged', () => currentVoice());
        }
        window.speechSynthesis.onvoiceschanged = () => currentVoice();
      }
    } catch (error) {
      /* la voz del navegador es solo un repuesto */
    }
  }

  window.PokeSpeech = {
    speak,
    speakChain,
    prime,
    repeat,
    playIntro,
    init,
    rankVoices,
    speechForPokemon,
    isIOS,
    ensurePlayer,
    startBattleMusic,
    stopBattleMusic,
    battleInfo,
  };
})();
