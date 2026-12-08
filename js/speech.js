/* global window, speechSynthesis, SpeechSynthesisUtterance */
/**
 * Voz en español para una nena o un nene que todavía no lee.
 * Tiene que arrancar dentro del gesto (tap): en iOS Safari un setTimeout
 * pierde el permiso y no suena nada.
 */
(function () {
  const TIERS = [
    [/^es-ar\b/i],
    [/^es-419\b/i],
    [/^es-us\b/i],
    [/^es-mx\b/i],
    [/^es\b/i, /^es-/i],
  ];

  /** Solo para hablar. En pantalla queda el nombre oficial. */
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

  const PHRASES = {
    PokeBauti: 'Poke Bauti',
  };

  let token = 0;
  let lastSpoken = '';
  let keepAlive = null;

  function isIOS() {
    const ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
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
    if (/compact|basic/.test(name)) score -= 4;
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
    if (!window.speechSynthesis || !window.speechSynthesis.getVoices) return null;
    return rankVoices(window.speechSynthesis.getVoices());
  }

  function setSpeaking(on) {
    document.body.classList.toggle('is-speaking', on);
    const lens = document.getElementById('lens');
    if (lens) lens.classList.toggle('is-speaking', on);
  }

  function speechForPokemon(pokemon) {
    if (!pokemon) return '';
    return SPEECH_BY_ID[pokemon.id] || pokemon.name;
  }

  function speak(text, options) {
    const opts = options || {};
    const raw = String(text || '').trim();
    if (!raw && !opts.pokemonId) return;

    let spoken = raw;
    if (!opts.verbatim) {
      if (opts.pokemonId && SPEECH_BY_ID[opts.pokemonId]) spoken = SPEECH_BY_ID[opts.pokemonId];
      else if (PHRASES[raw]) spoken = PHRASES[raw];
    }
    if (!spoken) return;
    lastSpoken = spoken;

    const mine = ++token;
    setSpeaking(true);

    const synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      window.setTimeout(() => {
        if (mine === token) setSpeaking(false);
      }, 700);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(spoken);
    const voice = currentVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'es-MX';
    } else {
      utterance.lang = 'es-MX';
    }
    utterance.rate = 0.88;
    utterance.pitch = 1.02;
    utterance.volume = 1;

    utterance.onstart = () => {
      if (mine === token) setSpeaking(true);
    };
    const finish = () => {
      if (mine === token) setSpeaking(false);
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      if (synth.speaking || synth.pending) synth.cancel();
    } catch (error) {
      /* algunos navegadores tiran si no hay nada en la cola */
    }

    // En el mismo turno del tap. Sin setTimeout: iOS si no, se queda mudo.
    synth.speak(utterance);
    try {
      synth.resume();
    } catch (error) {
      /* resume puede fallar si nunca se pausó */
    }

    if (keepAlive) window.clearInterval(keepAlive);
    // Chrome a veces pausa solo la cola. En iOS el truco de pause/resume corta la frase.
    if (!isIOS()) {
      keepAlive = window.setInterval(() => {
        if (!synth.speaking) {
          window.clearInterval(keepAlive);
          keepAlive = null;
          return;
        }
        try {
          synth.pause();
          synth.resume();
        } catch (error) {
          /* ignorar */
        }
      }, 8000);
    }
  }

  function repeat() {
    if (lastSpoken) speak(lastSpoken, { verbatim: true });
    else speak('PokeBauti');
  }

  function init() {
    if (!window.speechSynthesis) return;
    const refresh = () => {
      currentVoice();
    };
    refresh();
    if (window.speechSynthesis.addEventListener) {
      window.speechSynthesis.addEventListener('voiceschanged', refresh);
    }
    window.speechSynthesis.onvoiceschanged = refresh;

    // En iOS el audio tiene que "despertarse" dentro de un gesto.
    // resume() en el pointerdown deja lista la cola; el click de después
    // (mismo gesto) llama a speak() sin salir a un timer.
    const unlock = () => {
      try {
        window.speechSynthesis.resume();
      } catch (error) {
        /* sin voces todavía */
      }
    };
    document.addEventListener('pointerdown', unlock, { capture: true });
    document.addEventListener('touchend', unlock, { capture: true });
  }

  window.PokeSpeech = {
    speak,
    repeat,
    init,
    rankVoices,
    speechForPokemon,
    isIOS,
  };
})();
