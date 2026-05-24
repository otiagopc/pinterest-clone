/* ==========================================================================
   ARQUIVO CRIATIVO - LOGICA E SISTEMA DE ESTADO (script.js)
   ========================================================================== */

/// ==================== 1. CONFIGURAÇÕES & DADOS SEMENTE ====================
const DEFAULT_UNIVERSES = ["COLD SKETCHES", "MIDNIGHT RADIO", "LO-FI DIARIES", "ANALOG DREAMS", "CHROMATIC PHASES", "NET ARCHIVES"];
const TYPE_TO_UNIVERSE = {
  image: "COLD SKETCHES",
  audio: "MIDNIGHT RADIO",
  text: "LO-FI DIARIES",
  video: "ANALOG DREAMS",
  palette: "CHROMATIC PHASES",
  link: "NET ARCHIVES"
};
const DEFAULT_VIBES = ["nostalgic", "lonely", "rain", "midnight", "dreamy", "noisy", "soft", "warm", "neon", "decay", "intimate", "melancholic"];

const MOCK_PINS = [
  {
    id: "reg-1",
    title: "Capa do Álbum Inacabado",
    type: "image",
    universe: "COLD SKETCHES",
    status: "em progresso",
    favorite: true,
    vibes: ["midnight", "noisy", "decay"],
    imageUrl: "imgs/img-18.jpg",
    description: "Estudo visual para o single de estreia. Textura granulada e cores lavadas para refletir a sonoridade lo-fi. Foto tirada em uma câmera analógica de rolo antigo com defeito de revelação.",
    createdAt: "2026-05-18T23:12:00-03:00"
  },
  {
    id: "reg-2",
    title: "Midnight Rain Rhodes",
    type: "audio",
    universe: "MIDNIGHT RADIO",
    status: "em progresso",
    favorite: false,
    vibes: ["rain", "lonely", "melancholic"],
    audioSynth: "rain",
    audioUrl: "",
    description: "Rascunho de piano elétrico Rhodes com ruído de chuva no fundo. Gravado às 3h da manhã em fita cassette. Falta estruturar o refrão e adicionar guitarras.",
    createdAt: "2026-05-20T03:45:00-03:00"
  },
  {
    id: "reg-3",
    title: "Rascunho de Letra - Eco do Silêncio",
    type: "text",
    universe: "LO-FI DIARIES",
    status: "ideia",
    favorite: false,
    vibes: ["intimate", "nostalgic", "soft"],
    textContent: "as luzes da avenida\npiscam sem pressa\num eco do silêncio\nque você deixou aqui\ngravado em fitas velhas\nque ninguém mais vai ouvir.",
    description: "Esboço de letra escrito no trem sob chuva leve. Vibe nostálgica e intimista. Talvez vire letra para o Universo Midnight Radio.",
    createdAt: "2026-05-22T18:30:00-03:00"
  },
  {
    id: "reg-4",
    title: "Atmosfera Cromática Inverno",
    type: "palette",
    universe: "CHROMATIC PHASES",
    status: "finalizado",
    favorite: true,
    vibes: ["decay", "melancholic"],
    paletteColors: ["#12150e", "#313829", "#72825b", "#f5f4ef"],
    description: "Combinação cromática extraída das fotos tiradas no inverno passado na serra. Ideal para dar identidade às artes digitais do projeto Cold Sketches.",
    createdAt: "2026-05-15T10:15:00-03:00"
  },
  {
    id: "reg-5",
    title: "Inspiração Estética: Tumblr de Arquivo",
    type: "link",
    universe: "NET ARCHIVES",
    status: "ideia",
    favorite: false,
    vibes: ["dreamy", "nostalgic"],
    linkUrl: "https://cargocollective.com/",
    linkLabel: "Cargo Collective Archive",
    description: "Excelente moodboard de zines digitais e designs antigos. Referência importante de tipografia editorial e texturas de papel escaneado.",
    createdAt: "2026-05-10T14:22:00-03:00"
  },
  {
    id: "reg-6",
    title: "Oscilador CRT Estático",
    type: "video",
    universe: "ANALOG DREAMS",
    status: "em progresso",
    favorite: false,
    vibes: ["noisy", "neon"],
    videoSynth: "crt-oscilloscope",
    videoUrl: "",
    description: "Experimento com sinal analógico direto no osciloscópio CRT. Capturado em fita VHS antiga com distorção de tracking na imagem.",
    createdAt: "2026-05-19T21:05:00-03:00"
  },
  {
    id: "reg-7",
    title: "Ilustração Digitalizada #09",
    type: "image",
    universe: "COLD SKETCHES",
    status: "em progresso",
    favorite: false,
    vibes: ["lonely", "soft", "decay"],
    imageUrl: "imgs/img-22.jpg",
    description: "Sketch de caneta digitalizado e levemente dessaturado. Expressa a solidão urbana e sensação analógica digital que procuro nessa era.",
    createdAt: "2026-05-21T11:40:00-03:00"
  },
  {
    id: "reg-8",
    title: "Lofi Beat Inacabado #12",
    type: "audio",
    universe: "MIDNIGHT RADIO",
    status: "em progresso",
    favorite: true,
    vibes: ["warm", "dreamy"],
    audioSynth: "lofi",
    audioUrl: "",
    description: "Drum machine 808 lenta combinada com um filtro passa-baixa forte. Adicionado ruído de estática e teclados esparsos.",
    createdAt: "2026-05-23T01:10:00-03:00"
  },
  {
    id: "reg-9",
    title: "Cena Noturna da Cidade",
    type: "image",
    universe: "COLD SKETCHES",
    status: "ideia",
    favorite: false,
    vibes: ["midnight", "neon", "rain"],
    imageUrl: "imgs/img-34.jpg",
    description: "Referência visual de luzes de neon refletidas na calçada molhada durante a chuva de ontem à noite. Inspiração para textura.",
    createdAt: "2026-05-23T19:00:00-03:00"
  }
];

// ==================== 2. ESTADO DO APLICATIVO ====================
let state = {
  pins: [],
  universes: [],
  filters: {
    search: "",
    universe: "all",
    status: "all",
    type: "all",
    vibe: "all",
    favorites: false
  },
  activeTheme: "noir",
  playingPinId: null,
  currentSynth: null,
  externalAudio: null
};

// ==================== 3. SINTETIZADOR WEB AUDIO API ====================
class RetroSynth {
  constructor() {
    this.audioCtx = null;
    this.nodes = [];
    this.isPlaying = false;
    this.intervalId = null;
    this.type = "";
  }

  init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  play(type) {
    this.init();
    this.stop();
    this.isPlaying = true;
    this.type = type;

    if (type === 'rain') {
      this.playRainHiss();
    } else if (type === 'ambient') {
      this.playAmbientPad();
    } else if (type === 'lofi') {
      this.playLofiBeat();
    } else if (type === 'space') {
      this.playSpaceOscillator();
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.nodes.forEach(node => {
      try { node.stop(); } catch (e) { }
      try { node.disconnect(); } catch (e) { }
    });
    this.nodes = [];
  }

  // Sintetizador 1: Chuva e Estática de Fita (Ambient Noise)
  playRainHiss() {
    // Ruído Rosa/Branco simulado
    const bufferSize = this.audioCtx.sampleRate * 2;
    const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = this.audioCtx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const lowpass = this.audioCtx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(750, this.audioCtx.currentTime);

    const noiseGain = this.audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.06, this.audioCtx.currentTime);

    noiseSource.connect(lowpass);
    lowpass.connect(noiseGain);
    noiseGain.connect(this.audioCtx.destination);

    noiseSource.start();
    this.nodes.push(noiseSource);

    // Chords progressivos lentos
    const chords = [
      [130.81, 164.81, 196.00, 246.94], // Cmaj7
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [164.81, 196.00, 246.94, 293.66], // Em7
      [130.81, 174.61, 220.00, 261.63]  // Fmaj7
    ];
    let idx = 0;

    const playChord = () => {
      if (!this.isPlaying) return;
      const now = this.audioCtx.currentTime;
      const chord = chords[idx];
      idx = (idx + 1) % chords.length;

      const chordGain = this.audioCtx.createGain();
      chordGain.gain.setValueAtTime(0, now);
      chordGain.gain.linearRampToValueAtTime(0.03, now + 1.2);
      chordGain.gain.linearRampToValueAtTime(0, now + 3.8);

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);

      chord.forEach(freq => {
        const osc = this.audioCtx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + 4);
        this.nodes.push(osc);
      });

      filter.connect(chordGain);
      chordGain.connect(this.audioCtx.destination);
    };

    playChord();
    this.intervalId = setInterval(playChord, 4000);
  }

  // Sintetizador 2: Teclado Ambient (Dreamy Sine Notes)
  playAmbientPad() {
    const delay = this.audioCtx.createDelay(1.0);
    delay.delayTime.value = 0.5;
    const delayGain = this.audioCtx.createGain();
    delayGain.gain.value = 0.35;

    delay.connect(delayGain);
    delayGain.connect(delay);
    delayGain.connect(this.audioCtx.destination);

    const scale = [196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25]; // Sol maior pentatônico

    const playNote = () => {
      if (!this.isPlaying) return;
      const now = this.audioCtx.currentTime;
      const noteFreq = scale[Math.floor(Math.random() * scale.length)];

      const osc = this.audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);

      const oscGain = this.audioCtx.createGain();
      oscGain.gain.setValueAtTime(0, now);
      oscGain.gain.linearRampToValueAtTime(0.035, now + 0.1);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      osc.connect(oscGain);
      oscGain.connect(this.audioCtx.destination);
      oscGain.connect(delay);

      osc.start(now);
      osc.stop(now + 1.6);
      this.nodes.push(osc);
    };

    playNote();
    this.intervalId = setInterval(playNote, 700);
  }

  // Sintetizador 3: Batida Lo-Fi Lenta
  playLofiBeat() {
    let step = 0;

    const runBeat = () => {
      if (!this.isPlaying) return;
      const now = this.audioCtx.currentTime;

      // Kick (Bumbo) nos passos 0 e 4
      if (step === 0 || step === 4) {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.15);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      }

      // Caixa Filtrada (Snare) nos passos 2 e 6
      if (step === 2 || step === 6) {
        const osc = this.audioCtx.createOscillator();
        const filter = this.audioCtx.createBiquadFilter();
        const gain = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        filter.type = 'bandpass';
        filter.frequency.value = 650;
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      }

      // Teclas Melancólicas Esparsas
      if (step === 0) {
        const chord = [220.00, 261.63, 329.63]; // Am
        chord.forEach(freq => {
          const osc = this.audioCtx.createOscillator();
          const filter = this.audioCtx.createBiquadFilter();
          const gain = this.audioCtx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(380, now);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.025, now + 0.3);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.audioCtx.destination);

          osc.start(now);
          osc.stop(now + 2.2);
          this.nodes.push(osc);
        });
      }

      step = (step + 1) % 8;
    };

    runBeat();
    this.intervalId = setInterval(runBeat, 360);
  }

  // Sintetizador 4: Oscilador Espacial Analógico
  playSpaceOscillator() {
    const now = this.audioCtx.currentTime;

    const mainOsc = this.audioCtx.createOscillator();
    mainOsc.type = 'triangle';
    mainOsc.frequency.setValueAtTime(260, now);

    const lfo = this.audioCtx.createOscillator();
    lfo.frequency.setValueAtTime(1.8, now); // Modulador 1.8 Hz

    const lfoGain = this.audioCtx.createGain();
    lfoGain.gain.setValueAtTime(15, now); // Amplitude de LFO

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, now);

    const mainGain = this.audioCtx.createGain();
    mainGain.gain.setValueAtTime(0.035, now);

    lfo.connect(lfoGain);
    lfoGain.connect(mainOsc.frequency);
    mainOsc.connect(filter);
    filter.connect(mainGain);
    mainGain.connect(this.audioCtx.destination);

    lfo.start(now);
    mainOsc.start(now);

    this.nodes.push(lfo);
    this.nodes.push(mainOsc);
  }
}

// Instanciar tocador de synth global
state.currentSynth = new RetroSynth();

// ==================== 4. ANIMAÇÕES EM CANVAS (CRT & OUTROS) ====================
const activeCanvasLoops = new Map();

function startCanvasAnimation(canvasId, type) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // Cancelar loop se já existir
  if (activeCanvasLoops.has(canvasId)) {
    cancelAnimationFrame(activeCanvasLoops.get(canvasId));
  }

  let frame = 0;

  function render() {
    if (!document.getElementById(canvasId)) {
      activeCanvasLoops.delete(canvasId);
      return; // Elemento removido do DOM
    }

    ctx.fillStyle = "#0c0f0f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (type === "crt-oscilloscope") {
      // Desenhar grade técnica no fundo
      ctx.strokeStyle = "rgba(0, 255, 0, 0.05)";
      ctx.lineWidth = 1;
      for (let i = 20; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 20; i < canvas.height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // Desenhar onda verde estilo osciloscópio
      ctx.strokeStyle = "#00ff77";
      ctx.lineWidth = 2;
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#00ff77";
      ctx.beginPath();

      for (let x = 0; x < canvas.width; x++) {
        // Multiplas frequências somadas para fazer uma onda complexa e orgânica
        const y = canvas.height / 2 +
          Math.sin(x * 0.02 + frame * 0.1) * 20 +
          Math.sin(x * 0.08 - frame * 0.2) * 5 +
          (Math.random() - 0.5) * 2; // Ruído estático
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

    } else if (type === "static-noise") {
      // Desenhar ruído cinza analógico rápido (TV sem sinal)
      const imgData = ctx.createImageData(canvas.width, canvas.height);
      const buffer = new Uint32Array(imgData.data.buffer);
      for (let i = 0; i < buffer.length; i++) {
        const val = (Math.random() * 255) | 0;
        // Padrão de cinza lo-fi com ligeiro tom verde
        buffer[i] = (255 << 24) | (val << 16) | (((val * 1.05) | 0) << 8) | val;
      }
      ctx.putImageData(imgData, 0, 0);

      // Adicionar barra de interferência escura que sobe
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      const barY = (frame * 1.5) % canvas.height;
      ctx.fillRect(0, barY, canvas.width, 30);
    }

    frame++;
    activeCanvasLoops.set(canvasId, requestAnimationFrame(render));
  }

  render();
}

// ==================== 5. INICIALIZAÇÃO DE DADOS & STORAGE ====================
function initApp() {
  // Carregar temas e dados do LocalStorage
  const storedTheme = localStorage.getItem("creative_archive_theme");
  if (storedTheme) {
    setTheme(storedTheme);
  }

  // Universos são estáticos e fixos mapeados de forma 1:1 para tipos de arquivos
  state.universes = [...DEFAULT_UNIVERSES];

  const storedPins = localStorage.getItem("creative_archive_pins");
  if (storedPins) {
    state.pins = JSON.parse(storedPins);
    
    // Migração automática de dados legados do localStorage
    let migrated = false;
    state.pins.forEach(pin => {
      // 1. Migrar status legados
      if (pin.status === "refinando") {
        pin.status = "em progresso";
        migrated = true;
      } else if (pin.status === "pausado") {
        pin.status = "arquivado";
        migrated = true;
      }
      
      // 2. Sincronizar universos de acordo com o tipo
      const correctUniverse = TYPE_TO_UNIVERSE[pin.type];
      if (correctUniverse && pin.universe !== correctUniverse) {
        pin.universe = correctUniverse;
        migrated = true;
      }
    });
    
    if (migrated) {
      localStorage.setItem("creative_archive_pins", JSON.stringify(state.pins));
    }
  } else {
    state.pins = [...MOCK_PINS];
    localStorage.setItem("creative_archive_pins", JSON.stringify(state.pins));
  }

  // Desenhar barras laterais e nuvem de tags
  renderSidebarUniverses();
  renderVibeCloud();

  // Renderizar grid inicial
  renderGallery();

  // Setup dos eventos de clique nos elementos estáticos
  setupEventListeners();

  // Renderizar checkboxes de vibes no formulário de criação
  renderFormVibeCheckboxes();

  // Popular select de imagem padrão do formulário
  populateDefaultImageSelect();
}

function saveState() {
  localStorage.setItem("creative_archive_pins", JSON.stringify(state.pins));
  localStorage.setItem("creative_archive_universes", JSON.stringify(state.universes));
}

// Alternar temas cromáticos
window.setTheme = function (theme) {
  document.body.classList.remove("theme-noir", "theme-vinho", "theme-oliva", "theme-petroleo");
  document.body.classList.add(`theme-${theme}`);
  state.activeTheme = theme;
  localStorage.setItem("creative_archive_theme", theme);

  // Atualizar pontos do seletor
  document.querySelectorAll(".theme-dot").forEach(dot => {
    dot.classList.remove("active");
  });
  const activeDot = document.querySelector(`.dot-${theme}`);
  if (activeDot) activeDot.classList.add("active");
};

// ==================== 6. GERENCIAMENTO DE EVENTOS ====================
function setupEventListeners() {
  // Busca
  const searchBar = document.getElementById("searchBar");
  const searchClearBtn = document.getElementById("searchClearBtn");

  searchBar.oninput = (e) => {
    state.filters.search = e.target.value.trim().toLowerCase();
    searchClearBtn.style.display = state.filters.search ? "block" : "none";
    renderGallery();
  };

  searchClearBtn.onclick = () => {
    searchBar.value = "";
    state.filters.search = "";
    searchClearBtn.style.display = "none";
    renderGallery();
  };

  // Botão de Favoritos no Header
  const favoritesToggle = document.getElementById("favoritesToggle");
  favoritesToggle.onclick = () => {
    state.filters.favorites = !state.filters.favorites;
    favoritesToggle.classList.toggle("active", state.filters.favorites);
    renderGallery();
  };

  // Novo Pin Trigger
  document.getElementById("openCreateModalBtn").onclick = () => openPinCreateModal();
  document.getElementById("emptyCreateBtn").onclick = () => openPinCreateModal();

  // Filtro de Status
  document.querySelectorAll("#statusList li").forEach(item => {
    item.onclick = () => {
      const targetStatus = item.getAttribute("data-status");
      document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active"));
      
      if (state.filters.status === targetStatus && targetStatus !== "all") {
        state.filters.status = "all";
        document.querySelector("#statusList li[data-status='all']").classList.add("active");
      } else {
        item.classList.add("active");
        state.filters.status = targetStatus;
      }
      renderGallery();
    };
  });

  // Botão Limpar Filtros
  document.getElementById("clearAllFilters").onclick = () => resetAllFilters();
  document.getElementById("resetFiltersLink").onclick = () => resetAllFilters();
}

// Redefinir todos os filtros da interface
function resetAllFilters() {
  state.filters = {
    search: "",
    universe: "all",
    status: "all",
    type: "all",
    vibe: "all",
    favorites: false
  };

  // Reset inputs e classes
  document.getElementById("searchBar").value = "";
  document.getElementById("searchClearBtn").style.display = "none";

  document.getElementById("favoritesToggle").classList.remove("active");

  document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active"));
  document.querySelector("#statusList li[data-status='all']").classList.add("active");

  renderSidebarUniverses();
  renderVibeCloud();
  renderGallery();
}

// ==================== 7. RENDERIZADORES DE INTERFACE E CONTROLES ====================

// Listar universos no painel lateral
function renderSidebarUniverses() {
  const ul = document.getElementById("universeList");
  ul.innerHTML = "";

  // Adicionar a opção "Todos os Universos"
  const liAll = document.createElement("li");
  liAll.setAttribute("data-univ", "all");
  liAll.innerHTML = `<span class="bullet">[⊙]</span> TODOS OS REGISTROS`;
  if (state.filters.universe === "all") liAll.className = "active";
  liAll.onclick = () => selectUniverse("all");
  ul.appendChild(liAll);

  state.universes.forEach(uni => {
    const li = document.createElement("li");
    li.setAttribute("data-univ", uni);
    li.innerHTML = `<span class="bullet">[•]</span> ${uni}`;
    if (state.filters.universe === uni) li.className = "active";
    li.onclick = () => selectUniverse(uni);
    ul.appendChild(li);
  });
}

function selectUniverse(uni) {
  if (state.filters.universe === uni && uni !== "all") {
    state.filters.universe = "all";
  } else {
    state.filters.universe = uni;
  }
  renderSidebarUniverses();
  renderGallery();
}

// Desenhar nuvem de vibes atmosféricas
function renderVibeCloud() {
  const container = document.getElementById("vibeContainer");
  container.innerHTML = "";

  // Pill de "TODAS"
  const tagAll = document.createElement("span");
  tagAll.className = `vibe-tag ${state.filters.vibe === "all" ? "active" : ""}`;
  tagAll.textContent = "todas_as_sensações";
  tagAll.onclick = () => selectVibe("all");
  container.appendChild(tagAll);

  DEFAULT_VIBES.forEach(vibe => {
    const tag = document.createElement("span");
    tag.className = `vibe-tag ${state.filters.vibe === vibe ? "active" : ""}`;
    tag.textContent = vibe;
    tag.onclick = () => selectVibe(vibe);
    container.appendChild(tag);
  });
}

function selectVibe(vibe) {
  if (state.filters.vibe === vibe && vibe !== "all") {
    state.filters.vibe = "all";
  } else {
    state.filters.vibe = vibe;
  }
  renderVibeCloud();
  renderGallery();
}

// Renderiza a nuvem de checkbox de vibes no Modal Criar Pin
function renderFormVibeCheckboxes() {
  const container = document.querySelector(".tags-checkbox-grid");
  container.innerHTML = "";
  DEFAULT_VIBES.forEach(vibe => {
    const label = document.createElement("label");
    label.className = "tag-checkbox-label";
    label.innerHTML = `
      <input type="checkbox" name="createVibes" value="${vibe}">
      <span>${vibe}</span>
    `;
    container.appendChild(label);
  });
}

// Preenche imagens pré-carregadas para facilitar o cadastro
function populateDefaultImageSelect() {
  const select = document.getElementById("createImageDefault");
  // O Pinterest Clone original continha até 45 imagens no script.js
  for (let i = 1; i <= 44; i++) {
    const opt = document.createElement("option");
    opt.value = `imgs/img-${i}.jpg`;
    opt.textContent = `Sketch/Referência Visual #${i}`;
    select.appendChild(opt);
  }
}

window.useDefaultImage = function (val) {
  if (val) {
    document.getElementById("createImageUrl").value = val;
  }
};

// ==================== 8. MASONRY GALLERY RENDERER ====================
function renderGallery() {
  const gallery = document.getElementById("gallery");
  const emptyState = document.getElementById("emptyState");
  const filterIndicator = document.getElementById("filterIndicator");
  const activeFiltersTags = document.getElementById("activeFiltersTags");
  const clearFiltersBtn = document.getElementById("clearAllFilters");

  gallery.innerHTML = "";

  // Aplicar filtros cumulativos
  const filteredPins = state.pins.filter(pin => {
    // 1. Busca textual
    if (state.filters.search) {
      const matchTitle = pin.title.toLowerCase().includes(state.filters.search);
      const matchDesc = pin.description.toLowerCase().includes(state.filters.search);
      if (!matchTitle && !matchDesc) return false;
    }
    // 2. Universo
    if (state.filters.universe !== "all" && pin.universe !== state.filters.universe) return false;
    // 3. Status
    if (state.filters.status !== "all" && pin.status !== state.filters.status) return false;
    // 5. Vibe/Tag
    if (state.filters.vibe !== "all" && (!pin.vibes || !pin.vibes.includes(state.filters.vibe))) return false;
    // 6. Apenas favoritos
    if (state.filters.favorites && !pin.favorite) return false;

    return true;
  });

  // Atualizar indicador de filtros ativos no topo do grid
  const hasActiveFilters = state.filters.search || state.filters.universe !== "all" || state.filters.status !== "all" || state.filters.vibe !== "all" || state.filters.favorites;

  if (hasActiveFilters) {
    filterIndicator.style.display = "flex";
    clearFiltersBtn.style.display = "block";
    activeFiltersTags.innerHTML = "";

    const addBadge = (label, resetFn) => {
      const badge = document.createElement("span");
      badge.className = "filter-tag-badge";
      badge.innerHTML = `${label} <button>&times;</button>`;
      badge.querySelector("button").onclick = resetFn;
      activeFiltersTags.appendChild(badge);
    };

    if (state.filters.search) addBadge(`Busca: "${state.filters.search}"`, () => { document.getElementById("searchBar").value = ""; state.filters.search = ""; renderGallery(); });
    if (state.filters.universe !== "all") addBadge(`Uni: ${state.filters.universe}`, () => { state.filters.universe = "all"; renderSidebarUniverses(); renderGallery(); });
    if (state.filters.status !== "all") addBadge(`Status: ${state.filters.status}`, () => { state.filters.status = "all"; document.querySelectorAll("#statusList li").forEach(li => li.classList.remove("active")); document.querySelector("#statusList li[data-status='all']").classList.add("active"); renderGallery(); });
    if (state.filters.vibe !== "all") addBadge(`Vibe: ${state.filters.vibe}`, () => { state.filters.vibe = "all"; renderVibeCloud(); renderGallery(); });
    if (state.filters.favorites) addBadge(`Favoritos`, () => { state.filters.favorites = false; document.getElementById("favoritesToggle").classList.remove("active"); renderGallery(); });
  } else {
    filterIndicator.style.display = "none";
    clearFiltersBtn.style.display = "none";
  }

  // Verificar estado vazio
  if (filteredPins.length === 0) {
    gallery.style.display = "none";
    emptyState.style.display = "flex";
    return;
  }

  gallery.style.display = "block";
  emptyState.style.display = "none";

  // Desenhar os cards do grid
  filteredPins.forEach(pin => {
    gallery.appendChild(createPinCard(pin));
  });
}

function createPinCard(pin) {
  const wrapper = document.createElement("div");
  wrapper.className = "pin-wrapper";

  const card = document.createElement("div");
  card.className = `pin pin-${pin.type} ${pin.favorite ? 'is-favorite' : ''}`;
  card.setAttribute("data-id", pin.id);

  // Parar cliques de modais ao interagir com o player ou links
  card.onclick = () => openPinDetailModal(pin.id);

  // 1. Cabecalho do Card (Tipo + Favoritos)
  const header = document.createElement("div");
  header.className = "pin-header";

  const typeLabel = document.createElement("span");
  typeLabel.className = "pin-type";
  typeLabel.textContent = pin.universe;

  const favBtn = document.createElement("button");
  favBtn.className = "pin-fav-btn";
  favBtn.innerHTML = pin.favorite ? "♥" : "♡";
  favBtn.title = pin.favorite ? "Remover dos favoritos" : "Favoritar ideia";
  favBtn.onclick = (e) => {
    e.stopPropagation();
    toggleFavorite(pin.id);
  };

  header.append(typeLabel, favBtn);

  // 2. Corpo do Card (Depende do Tipo)
  const body = document.createElement("div");
  body.className = "pin-body";

  switch (pin.type) {
    case "image":
      const img = new Image();
      img.src = pin.imageUrl || "imgs/img-1.jpg";
      img.alt = pin.title;
      img.loading = "lazy";
      body.appendChild(img);
      break;

    case "audio":
      body.innerHTML = `
        <div class="cassette-shell">
          <div class="cassette-label">${pin.title}</div>
          <div class="cassette-wheels">
            <div class="wheel"></div>
            <div class="wheel"></div>
          </div>
        </div>
        <div class="audio-controls-row">
          <button class="audio-play-btn" title="Reproduzir demo" data-action="play">▶</button>
          <div class="audio-waveform-container">
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
            <div class="wave-bar"></div>
          </div>
          <span class="audio-time">0:30</span>
        </div>
      `;

      // Lógica de áudio local ao clicar no botão de play do card
      const playBtn = body.querySelector(".audio-play-btn");
      playBtn.onclick = (e) => {
        e.stopPropagation();
        toggleAudioPlayer(pin, body);
      };

      // Se este pin já estava tocando ao renderizar, restaurar classe
      if (state.playingPinId === pin.id) {
        body.classList.add("playing");
        playBtn.textContent = "■";
      }
      break;

    case "text":
      body.innerHTML = `
        <div class="text-quote">${pin.textContent || ""}</div>
        <div class="ripped-edge-bottom"></div>
      `;
      break;

    case "palette":
      const swatchRow = document.createElement("div");
      swatchRow.className = "palette-swatch-row";

      const colors = pin.paletteColors || ["#000000", "#555555", "#aaaaaa", "#ffffff"];
      colors.forEach(hex => {
        const swatch = document.createElement("div");
        swatch.className = "color-swatch";
        swatch.style.backgroundColor = hex;

        const hexLabel = document.createElement("span");
        hexLabel.className = "color-swatch-hex";
        hexLabel.textContent = hex.toUpperCase();

        swatch.appendChild(hexLabel);
        swatch.onclick = (e) => {
          e.stopPropagation();
          navigator.clipboard.writeText(hex);

          hexLabel.textContent = "COPIADO!";
          setTimeout(() => {
            hexLabel.textContent = hex.toUpperCase();
          }, 1000);
        };

        swatchRow.appendChild(swatch);
      });

      const copyNotice = document.createElement("div");
      copyNotice.className = "palette-copy-notice";
      copyNotice.textContent = "[clique nas cores para copiar o HEX]";

      body.append(swatchRow, copyNotice);
      break;

    case "link":
      body.innerHTML = `
        <div class="link-card-content">
          <span class="link-label-title">${pin.linkLabel || "Acessar link"}</span>
          <p class="link-description">${limitString(pin.description, 80)}</p>
          <span class="link-url-text">${pin.linkUrl}</span>
        </div>
      `;
      break;

    case "video":
      const canvasId = `canvas-crt-${pin.id}`;
      body.innerHTML = `
        <div class="crt-frame">
          <div class="crt-scanlines"></div>
          <div class="crt-flicker"></div>
          <div class="crt-badge">REC</div>
          ${pin.videoUrl
          ? `<video class="crt-video" src="${pin.videoUrl}" loop muted autoplay playsinline></video>`
          : `<canvas id="${canvasId}" class="crt-canvas" width="260" height="160"></canvas>`
        }
        </div>
      `;

      // Iniciar a animação de CRT no canvas se não for um vídeo de URL
      if (!pin.videoUrl) {
        setTimeout(() => startCanvasAnimation(canvasId, pin.videoSynth || "crt-oscilloscope"), 50);
      }
      break;
  }

  // 3. Rodape (Metadados do Registro)
  const footer = document.createElement("div");
  footer.className = "pin-footer";

  const titleRow = document.createElement("div");
  titleRow.className = "pin-title-row";

  const title = document.createElement("span");
  title.className = "pin-card-title";
  title.textContent = pin.title;

  titleRow.append(title);

  const metaRow = document.createElement("div");
  metaRow.className = "pin-meta-row";

  const status = document.createElement("span");
  status.className = "pin-status";
  status.textContent = getStatusLabel(pin.status);

  const tagsPrev = document.createElement("div");
  tagsPrev.className = "pin-tags-preview";
  if (pin.vibes) {
    pin.vibes.forEach(tag => {
      const span = document.createElement("span");
      span.className = "pin-tag-inline";
      span.textContent = `#${tag}`;
      tagsPrev.appendChild(span);
    });
  }

  metaRow.append(status, tagsPrev);
  footer.append(titleRow, metaRow);

  card.append(header, body, footer);
  wrapper.appendChild(card);
  return wrapper;
}

// Auxiliares de strings e ícones
function getTypeIcon(type) {
  switch (type) {
    case "image": return "[img]";
    case "audio": return "[aud]";
    case "text": return "[txt]";
    case "palette": return "[col]";
    case "link": return "[lnk]";
    case "video": return "[vid]";
    default: return "[pin]";
  }
}

function getStatusLabel(status) {
  switch (status) {
    case "ideia": return "[○] ideia";
    case "em progresso": return "[/] em progresso";
    case "finalizado": return "[x] finalizado";
    case "arquivado": return "[-] arquivado";
    default: return "[?] status";
  }
}

function limitString(str, num) {
  if (!str) return "";
  if (str.length <= num) return str;
  return str.slice(0, num) + "...";
}

// ==================== 9. TOCADOR DE ÁUDIO INTEGRADO ====================
function toggleAudioPlayer(pin, containerElement) {
  const isPlaying = containerElement.classList.contains("playing");

  // Parar tudo que estiver tocando primeiro
  stopAllAudio();

  if (!isPlaying) {
    // Definir no estado qual pin está tocando
    state.playingPinId = pin.id;
    containerElement.classList.add("playing");
    const playBtn = containerElement.querySelector(".audio-play-btn");
    if (playBtn) playBtn.textContent = "■";

    // Reproduzir sintetizador ou áudio externo
    if (pin.audioUrl) {
      if (state.externalAudio) {
        state.externalAudio.pause();
      }
      state.externalAudio = new Audio(pin.audioUrl);
      state.externalAudio.loop = true;
      state.externalAudio.play().catch(err => {
        console.error("Audio playback blocked or failed:", err);
        stopAllAudio();
      });
    } else {
      state.currentSynth.play(pin.audioSynth || "rain");
    }
  }
}

function stopAllAudio() {
  state.playingPinId = null;
  state.currentSynth.stop();
  if (state.externalAudio) {
    state.externalAudio.pause();
    state.externalAudio = null;
  }

  // Resetar visual em todos os botões de áudio nos cards
  document.querySelectorAll(".pin-audio .pin-body").forEach(el => {
    el.classList.remove("playing");
    const btn = el.querySelector(".audio-play-btn");
    if (btn) btn.textContent = "▶";
  });
}

// ==================== 10. LÓGICA DE FAVORITOS ====================
function toggleFavorite(id) {
  const pin = state.pins.find(p => p.id === id);
  if (pin) {
    pin.favorite = !pin.favorite;
    saveState();
    renderGallery();
  }
}

// ==================== 11. CONTROLE DOS MODAIS ====================

// --- MODAL DE DETALHES ---
let activeDetailPinId = null;

window.openPinDetailModal = function (id) {
  const pin = state.pins.find(p => p.id === id);
  if (!pin) return;

  activeDetailPinId = id;

  // Preencher textos básicos
  document.getElementById("detailId").textContent = `REG_ID: #${pin.id}`;
  document.getElementById("detailTypeBadge").textContent = pin.universe;
  document.getElementById("detailTitle").textContent = pin.title;
  document.getElementById("detailUniverse").textContent = pin.universe;
  document.getElementById("detailDescription").textContent = pin.description || "[Sem anotações no registro]";
  document.getElementById("detailDate").textContent = new Date(pin.createdAt).toLocaleDateString('pt-BR');

  // Selecionar status correto
  document.getElementById("detailStatusSelect").value = pin.status;

  // Favorito Status
  const favBtn = document.getElementById("detailFavoriteBtn");
  const favText = document.getElementById("detailFavoriteText");
  if (pin.favorite) {
    favBtn.classList.add("active");
    favText.textContent = "FAVORITADO";
  } else {
    favBtn.classList.remove("active");
    favText.textContent = "FAVORITAR";
  }

  // Preencher Tags Atmosféricas
  const tagsContainer = document.getElementById("detailTags");
  tagsContainer.innerHTML = "";
  if (pin.vibes && pin.vibes.length > 0) {
    pin.vibes.forEach(tag => {
      const span = document.createElement("span");
      span.className = "detail-tag-pill";
      span.textContent = `#${tag}`;
      tagsContainer.appendChild(span);
    });
  } else {
    tagsContainer.innerHTML = "<span style='color:var(--text-muted); font-size:0.8rem;'>[Sem tags de vibe]</span>";
  }

  // Preencher mídia do lado esquerdo dependendo do tipo
  const mediaContainer = document.getElementById("detailMediaContent");
  mediaContainer.innerHTML = "";

  switch (pin.type) {
    case "image":
      mediaContainer.innerHTML = `<img src="${pin.imageUrl || 'imgs/img-1.jpg'}" alt="${pin.title}">`;
      break;

    case "audio":
      mediaContainer.innerHTML = `
        <div style="text-align: center; color: var(--text-main); font-family: var(--font-mono); width: 100%; max-width: 320px;">
          <div class="cassette-shell" style="border: 2px solid #555; background: #121212; padding: 20px 10px; margin-bottom: 20px;">
            <div class="cassette-label" style="font-size: 0.8rem; padding: 6px;">${pin.title}</div>
            <div class="cassette-wheels" style="margin-top: 15px;">
              <div class="wheel" id="detail-wheel-1"></div>
              <div class="wheel" id="detail-wheel-2"></div>
            </div>
          </div>
          <button id="detailAudioPlayBtn" class="btn-create" style="width: 100%;">TOCAR DEMO</button>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top: 10px;">
            ${pin.audioUrl ? "Arquivo MP3 Externo" : `Sintetizador Analógico: ${pin.audioSynth}`}
          </div>
        </div>
      `;

      const playBtn = mediaContainer.querySelector("#detailAudioPlayBtn");
      const wheel1 = mediaContainer.querySelector("#detail-wheel-1");
      const wheel2 = mediaContainer.querySelector("#detail-wheel-2");

      // Checar se já está tocando
      const updateDetailCassetteUI = () => {
        if (state.playingPinId === pin.id) {
          playBtn.textContent = "PARAR DEMO";
          wheel1.style.animation = "spin 3s linear infinite";
          wheel2.style.animation = "spin 3s linear infinite";
        } else {
          playBtn.textContent = "TOCAR DEMO";
          wheel1.style.animation = "none";
          wheel2.style.animation = "none";
        }
      };

      updateDetailCassetteUI();

      playBtn.onclick = () => {
        // Encontrar o contêiner no grid para manter sincronizado se estiver visível
        const gridCard = document.querySelector(`.pin[data-id="${pin.id}"] .pin-body`);
        toggleAudioPlayer(pin, gridCard || document.createElement("div"));
        updateDetailCassetteUI();
      };
      break;

    case "text":
      mediaContainer.innerHTML = `
        <div class="detail-text-scrap">
          <div class="text-quote" style="font-size: 1.05rem;">${pin.textContent || ""}</div>
        </div>
      `;
      break;

    case "palette":
      const paletteGrid = document.createElement("div");
      paletteGrid.className = "detail-palette-grid";
      const colors = pin.paletteColors || [];
      colors.forEach(hex => {
        const item = document.createElement("div");
        item.className = "detail-palette-item";
        item.innerHTML = `
          <div class="detail-palette-color" style="background-color: ${hex};"></div>
          <div class="detail-palette-info">
            <span class="detail-palette-hex">${hex.toUpperCase()}</span>
            <button class="btn-icon" style="width: auto; padding: 2px 8px; font-size: 0.65rem;" onclick="copyHexColor('${hex}', this)">COPIAR</button>
          </div>
        `;
        paletteGrid.appendChild(item);
      });
      mediaContainer.appendChild(paletteGrid);
      break;

    case "link":
      mediaContainer.innerHTML = `
        <div class="detail-text-scrap" style="text-align: center; max-width: 320px;">
          <h4 class="notes-header">REFERÊNCIA EXTERNA</h4>
          <a href="${pin.linkUrl}" target="_blank" class="btn-create" style="display: block; text-decoration: none; text-align: center; margin: 20px 0;">
            ABRIR SITE EXTERNO
          </a>
          <span style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); word-break: break-all;">
            ${pin.linkUrl}
          </span>
        </div>
      `;
      break;

    case "video":
      const canvasId = `detail-canvas-crt-${pin.id}`;
      mediaContainer.innerHTML = `
        <div class="crt-frame" style="width: 100%; max-width: 400px;">
          <div class="crt-scanlines"></div>
          <div class="crt-flicker"></div>
          <div class="crt-badge">REC</div>
          ${pin.videoUrl
          ? `<video class="crt-video" src="${pin.videoUrl}" loop muted autoplay playsinline style="max-height:50vh;"></video>`
          : `<canvas id="${canvasId}" class="crt-canvas" width="400" height="240"></canvas>`
        }
        </div>
      `;
      if (!pin.videoUrl) {
        setTimeout(() => startCanvasAnimation(canvasId, pin.videoSynth || "crt-oscilloscope"), 50);
      }
      break;
  }

  document.getElementById("pinDetailModal").classList.add("active");
  document.getElementById("pinDetailModal").setAttribute("aria-hidden", "false");
};

window.closePinDetailModal = function () {
  document.getElementById("pinDetailModal").classList.remove("active");
  document.getElementById("pinDetailModal").setAttribute("aria-hidden", "true");
  activeDetailPinId = null;
};

// Mudar status de um pin diretamente pelo modal de detalhes
window.updatePinStatusFromDetail = function () {
  if (!activeDetailPinId) return;
  const pin = state.pins.find(p => p.id === activeDetailPinId);
  const selectVal = document.getElementById("detailStatusSelect").value;
  if (pin) {
    pin.status = selectVal;
    saveState();
    renderGallery();
  }
};

// Favoritar no modal de detalhes
window.toggleFavoriteDetail = function () {
  if (!activeDetailPinId) return;
  toggleFavorite(activeDetailPinId);

  // Atualizar visual do botão no detalhe
  const pin = state.pins.find(p => p.id === activeDetailPinId);
  const favBtn = document.getElementById("detailFavoriteBtn");
  const favText = document.getElementById("detailFavoriteText");

  if (pin.favorite) {
    favBtn.classList.add("active");
    favText.textContent = "FAVORITADO";
  } else {
    favBtn.classList.remove("active");
    favText.textContent = "FAVORITAR";
  }
};

// Excluir pin pelo modal de detalhes
window.deletePinFromDetail = function () {
  if (!activeDetailPinId) return;
  if (confirm("Tem certeza que deseja excluir permanentemente este registro do arquivo criativo?")) {
    state.pins = state.pins.filter(p => p.id !== activeDetailPinId);

    // Se estivesse tocando áudio desse pin, parar
    if (state.playingPinId === activeDetailPinId) {
      stopAllAudio();
    }

    saveState();
    closePinDetailModal();
    renderGallery();
  }
};

// Copiar Hex no modal detalhado
window.copyHexColor = function (hex, btn) {
  navigator.clipboard.writeText(hex);
  const original = btn.textContent;
  btn.textContent = "COPIADO!";
  setTimeout(() => {
    btn.textContent = original;
  }, 1000);
};

// --- MODAL DE CRIAÇÃO DE PIN ---
let activeCreateFormType = "image";

window.openPinCreateModal = function () {
  document.getElementById("createPinForm").reset();

  setCreateFormType("image");

  document.getElementById("pinCreateModal").classList.add("active");
  document.getElementById("pinCreateModal").setAttribute("aria-hidden", "false");
};

window.closePinCreateModal = function () {
  document.getElementById("pinCreateModal").classList.remove("active");
  document.getElementById("pinCreateModal").setAttribute("aria-hidden", "true");
};

// Toggles dinâmicos de tipo no formulário de criação
window.setCreateFormType = function (type) {
  activeCreateFormType = type;

  // Atualizar botões de aba
  document.querySelectorAll(".type-tab").forEach(tab => {
    tab.classList.remove("active");
    if (tab.getAttribute("data-type") === type) {
      tab.classList.add("active");
    }
  });

  // Ocultar todos os grupos e exibir o selecionado
  document.querySelectorAll(".dynamic-input-group").forEach(group => {
    group.style.display = "none";
  });
  const activeGroup = document.getElementById(`input-group-${type}`);
  if (activeGroup) activeGroup.style.display = "block";
};

// Enviar formulário para criar novo Pin
window.handleCreatePinSubmit = function (e) {
  e.preventDefault();

  const title = document.getElementById("createTitle").value.trim();
  const universe = TYPE_TO_UNIVERSE[activeCreateFormType];
  const description = document.getElementById("createDescription").value.trim();
  const status = document.getElementById("createStatus").value;
  const favorite = document.getElementById("createFavorite").checked;

  // Pegar vibes selecionadas
  const vibes = [];
  document.querySelectorAll("input[name='createVibes']:checked").forEach(cb => {
    vibes.push(cb.value);
  });

  const id = `reg-${Date.now()}`;
  const createdAt = new Date().toISOString();

  const newPin = {
    id,
    title,
    universe,
    description,
    status,
    favorite,
    vibes,
    createdAt,
    type: activeCreateFormType
  };

  // Preencher campos dependendo do tipo
  switch (activeCreateFormType) {
    case "image":
      newPin.imageUrl = document.getElementById("createImageUrl").value.trim() || "imgs/img-1.jpg";
      break;
    case "audio":
      newPin.audioSynth = document.getElementById("createAudioSynth").value;
      newPin.audioUrl = document.getElementById("createAudioUrl").value.trim();
      break;
    case "text":
      newPin.textContent = document.getElementById("createPoemText").value;
      break;
    case "palette":
      newPin.paletteColors = [
        document.getElementById("createPaletteColor1").value,
        document.getElementById("createPaletteColor2").value,
        document.getElementById("createPaletteColor3").value,
        document.getElementById("createPaletteColor4").value
      ];
      break;
    case "link":
      newPin.linkUrl = document.getElementById("createLinkUrl").value.trim() || "https://google.com";
      newPin.linkLabel = document.getElementById("createLinkLabel").value.trim() || title;
      break;
    case "video":
      newPin.videoUrl = document.getElementById("createVideoUrl").value.trim();
      newPin.videoSynth = document.getElementById("createVideoSynth").value;
      break;
  }

  state.pins.unshift(newPin); // Adicionar no topo
  saveState();

  closePinCreateModal();
  renderGallery();
};



// ==================== 12. RUN APP ====================
document.addEventListener("DOMContentLoaded", () => {
  initApp();
});