(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const storageKey = 'ezeeVisionLessonPortal.settings.v2';

  const soundPacks = [
    { id: 'glass', name: 'Modern Glass', category: 'Popular', icon: '✨', description: 'Crisp tactile pops & soft chimes' },
    { id: 'cyber', name: 'Cyberpunk Neon', category: 'High-Tech', icon: '⚡', description: 'Futuristic electronic laser sweeps & synth' },
    { id: 'arcade', name: '8-Bit Arcade', category: 'Gaming', icon: '👾', description: 'Classic coin chimes & chip blips' },
    { id: 'thock', name: 'Mechanical Thock', category: 'Tactile', icon: '⌨️', description: 'Satisfying deep switch clacks & springs' },
    { id: 'crystal', name: 'Crystal Chimes', category: 'Smooth', icon: '🔮', description: 'Sparkling harmonic glass bells' },
    { id: 'water', name: 'Water Drops', category: 'Playful', icon: '💧', description: 'Playful organic water drop pops' },
    { id: 'warp', name: 'Sci-Fi Warp', category: 'Sci-Fi', icon: '🚀', description: 'Interstellar hyperspace pulse & sweep' },
    { id: 'laser', name: 'Laser Blaster', category: 'Action', icon: '🔫', description: 'Twin plasma blaster pew bursts' },
    { id: 'lofi', name: 'Soft Lo-Fi', category: 'Chill', icon: '☕', description: 'Warm mellow Rhodes keys & soft taps' },
    { id: 'wood', name: 'Zen Woodblock', category: 'Minimal', icon: '🎋', description: 'Natural acoustic bamboo knocks' },
    { id: 'bass', name: 'Heavy 808 Bass', category: 'Punchy', icon: '💣', description: 'Deep punchy sub-bass kicks & drops' },
    { id: 'zap', name: 'Electric Zap', category: 'Shock', icon: '⚡', description: 'High-voltage sparks & energy arcs' }
  ];

  const themes = {
    purple: 'Purple White',
    sage: 'Sage Botanical',
    gold: 'Royal Gold',
    dark: 'Dark Violet'
  };

  function readSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
      return saved && typeof saved === 'object' ? saved : {};
    } catch (error) {
      return {};
    }
  }

  const saved = readSettings();
  let activePack = soundPacks.some((pack) => pack.id === saved.activePack) ? saved.activePack : 'glass';
  let soundEnabled = saved.soundEnabled === true;
  let volume = Number.isFinite(Number(saved.volume)) ? Math.min(100, Math.max(0, Number(saved.volume))) : 72;
  let activeTheme = Object.prototype.hasOwnProperty.call(themes, saved.theme) ? saved.theme : 'sage';
  let audioContext = null;
  let masterGain = null;
  let toastTimer = 0;

  const toast = $('#toast');
  const soundDialog = $('#soundDialog');
  const themeDialog = $('#themeDialog');
  const classDialog = $('#classDialog');
  const soundList = $('#soundList');
  const soundToggle = $('#soundToggle');
  const soundState = $('#soundState');
  const volumeSlider = $('#volumeSlider');
  const volumeValue = $('#volumeValue');
  const activePackName = $('#activePackName');
  const activeThemeName = $('#activeThemeName');
  const themeCards = $$('[data-theme-choice]');
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenuPanel');
  const searchInput = $('#classSearch');
  const classCards = $$('.class-card');
  const noResults = $('#noResults');
  const dialogTitle = $('#dialogTitle');

  function saveSettings() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        activePack,
        soundEnabled,
        volume,
        theme: activeTheme
      }));
    } catch (error) {
      // The portal still works when browser storage is unavailable.
    }
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2700);
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  }

  // A tiny Web Audio synthesizer keeps all 12 sound profiles inside the project.
  function getAudioContext() {
    if (audioContext) return audioContext;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showToast('Sound effects are not supported by this browser.');
      return null;
    }
    try {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = (volume / 100) * 0.72;
      masterGain.connect(audioContext.destination);
      return audioContext;
    } catch (error) {
      audioContext = null;
      masterGain = null;
      showToast('Could not start audio on this device.');
      return null;
    }
  }

  function resumeAudio() {
    const context = getAudioContext();
    if (!context) return null;
    if (context.state === 'suspended') {
      context.resume().catch(() => showToast('Tap once more to enable browser audio.'));
    }
    if (masterGain) masterGain.gain.setTargetAtTime((volume / 100) * 0.72, context.currentTime, 0.025);
    return context;
  }

  function tone(context, options) {
    const {
      start = 0,
      duration = 0.12,
      frequency = 600,
      endFrequency = frequency,
      waveform = 'sine',
      level = 0.12,
      detune = 0
    } = options;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const when = context.currentTime + start;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(Math.max(20, frequency), when);
    if (endFrequency !== frequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), when + duration);
    }
    if (detune) oscillator.detune.setValueAtTime(detune, when);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.linearRampToValueAtTime(Math.max(0.0002, level), when + Math.min(0.012, duration * 0.22));
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope);
    envelope.connect(masterGain);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.025);
  }

  function playPack(packId = activePack) {
    const context = resumeAudio();
    if (!context || !masterGain || volume <= 0) return;
    const notes = {
      glass: () => {
        tone(context, { frequency: 760, endFrequency: 980, duration: 0.12, level: 0.095 });
        tone(context, { start: 0.065, frequency: 1180, endFrequency: 1420, duration: 0.16, level: 0.045 });
      },
      cyber: () => {
        tone(context, { frequency: 190, endFrequency: 1220, duration: 0.25, waveform: 'sawtooth', level: 0.075 });
        tone(context, { start: 0.035, frequency: 540, endFrequency: 170, duration: 0.19, waveform: 'triangle', level: 0.035 });
      },
      arcade: () => {
        [523, 659, 784].forEach((frequency, index) => tone(context, { start: index * 0.055, frequency, duration: 0.075, waveform: 'square', level: 0.045 }));
      },
      thock: () => {
        tone(context, { frequency: 165, endFrequency: 92, duration: 0.095, waveform: 'triangle', level: 0.15 });
        tone(context, { start: 0.012, frequency: 92, endFrequency: 58, duration: 0.11, waveform: 'sine', level: 0.075 });
      },
      crystal: () => {
        tone(context, { frequency: 1046, duration: 0.2, level: 0.055 });
        tone(context, { start: 0.025, frequency: 1318, duration: 0.24, level: 0.04 });
        tone(context, { start: 0.055, frequency: 1568, duration: 0.28, level: 0.026 });
      },
      water: () => {
        tone(context, { frequency: 880, endFrequency: 330, duration: 0.32, level: 0.075 });
        tone(context, { start: 0.055, frequency: 1320, endFrequency: 660, duration: 0.2, level: 0.025 });
      },
      warp: () => {
        tone(context, { frequency: 95, endFrequency: 1450, duration: 0.36, waveform: 'sawtooth', level: 0.055 });
        tone(context, { start: 0.04, frequency: 260, endFrequency: 72, duration: 0.32, waveform: 'sine', level: 0.055 });
      },
      laser: () => {
        tone(context, { frequency: 1480, endFrequency: 170, duration: 0.19, waveform: 'sawtooth', level: 0.075 });
        tone(context, { start: 0.105, frequency: 980, endFrequency: 120, duration: 0.16, waveform: 'square', level: 0.035 });
      },
      lofi: () => {
        tone(context, { frequency: 392, endFrequency: 370, duration: 0.19, waveform: 'triangle', level: 0.07 });
        tone(context, { start: 0.025, frequency: 587, endFrequency: 554, duration: 0.22, level: 0.035 });
      },
      wood: () => {
        tone(context, { frequency: 310, endFrequency: 190, duration: 0.075, waveform: 'triangle', level: 0.11 });
        tone(context, { start: 0.025, frequency: 620, endFrequency: 490, duration: 0.075, waveform: 'sine', level: 0.025 });
      },
      bass: () => {
        tone(context, { frequency: 92, endFrequency: 42, duration: 0.32, waveform: 'triangle', level: 0.17 });
        tone(context, { start: 0.012, frequency: 48, endFrequency: 34, duration: 0.27, level: 0.09 });
      },
      zap: () => {
        tone(context, { frequency: 1750, endFrequency: 230, duration: 0.13, waveform: 'square', level: 0.06 });
        tone(context, { start: 0.035, frequency: 620, endFrequency: 85, duration: 0.16, waveform: 'sawtooth', level: 0.045 });
      }
    };
    (notes[packId] || notes.glass)();
  }

  function renderSoundPacks() {
    if (!soundList) return;
    soundList.innerHTML = soundPacks.map((pack) => {
      const selected = pack.id === activePack;
      return `
        <article class="sound-card${selected ? ' active' : ''}" data-pack-card="${pack.id}">
          <span class="sound-icon" aria-hidden="true">${pack.icon}</span>
          <div class="sound-info">
            <div class="sound-title-row"><strong class="sound-title">${pack.name}</strong><span class="sound-category">· ${pack.category}</span></div>
            <p class="sound-description">${pack.description}</p>
          </div>
          <div class="sound-actions">
            <button class="preview-button" type="button" data-preview-pack="${pack.id}" aria-label="Test ${pack.name} sound">▶ Test Sound</button>
            <button class="select-button" type="button" data-select-pack="${pack.id}" aria-pressed="${selected}">${selected ? '✓ Active' : 'Select'}</button>
          </div>
        </article>`;
    }).join('');
    const current = soundPacks.find((pack) => pack.id === activePack);
    if (activePackName && current) activePackName.textContent = current.name;
  }

  function updateSoundControls() {
    if (soundToggle) {
      soundToggle.classList.toggle('is-on', soundEnabled);
      soundToggle.setAttribute('aria-pressed', String(soundEnabled));
      soundToggle.setAttribute('aria-label', soundEnabled ? 'Turn sound off' : 'Turn sound on');
    }
    if (soundState) soundState.textContent = soundEnabled ? 'Sound ON' : 'Sound OFF';
    if (volumeSlider) volumeSlider.value = String(volume);
    if (volumeValue) volumeValue.textContent = `${Math.round(volume)}%`;
  }

  function selectPack(packId) {
    if (!soundPacks.some((pack) => pack.id === packId)) return;
    activePack = packId;
    renderSoundPacks();
    saveSettings();
    if (soundEnabled) playPack(activePack);
  }

  function applyTheme(themeId) {
    if (!Object.prototype.hasOwnProperty.call(themes, themeId)) return;
    activeTheme = themeId;
    document.body.dataset.theme = themeId;
    themeCards.forEach((card) => {
      const selected = card.dataset.themeChoice === themeId;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-pressed', String(selected));
    });
    if (activeThemeName) activeThemeName.textContent = themes[themeId];
    const themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) {
      const colors = { purple: '#f4eaff', sage: '#f4f1e5', gold: '#fbf2d8', dark: '#090611' };
      themeMeta.setAttribute('content', colors[themeId]);
    }
    saveSettings();
  }

  // Initial state: restore theme and preferences, then update the panels.
  applyTheme(activeTheme);
  renderSoundPacks();
  updateSoundControls();
  $('#currentYear').textContent = new Date().getFullYear();

  $('#soundOpen')?.addEventListener('click', () => openDialog(soundDialog));
  $('#themeOpen')?.addEventListener('click', () => openDialog(themeDialog));

  soundToggle?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      const context = resumeAudio();
      if (!context) soundEnabled = false;
      else playPack(activePack);
    }
    updateSoundControls();
    saveSettings();
  });

  volumeSlider?.addEventListener('input', (event) => {
    volume = Math.min(100, Math.max(0, Number(event.target.value) || 0));
    if (masterGain && audioContext) masterGain.gain.setTargetAtTime((volume / 100) * 0.72, audioContext.currentTime, 0.025);
    updateSoundControls();
    saveSettings();
  });

  soundList?.addEventListener('click', (event) => {
    const previewButton = event.target.closest('[data-preview-pack]');
    const selectButton = event.target.closest('[data-select-pack]');
    if (previewButton) {
      playPack(previewButton.dataset.previewPack);
      return;
    }
    if (selectButton) selectPack(selectButton.dataset.selectPack);
  });

  themeCards.forEach((card) => {
    card.addEventListener('click', () => applyTheme(card.dataset.themeChoice));
  });

  $$('[data-close]').forEach((button) => {
    button.addEventListener('click', () => closeDialog(document.getElementById(button.dataset.close)));
  });

  [soundDialog, themeDialog, classDialog].filter(Boolean).forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });

  // Remove the mobile menu without leaving a text-selection state on tap.
  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    if (mobileMenu) mobileMenu.hidden = isOpen;
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.hidden = true;
      menuToggle?.setAttribute('aria-expanded', 'false');
      menuToggle?.setAttribute('aria-label', 'Open navigation');
    });
  });

  searchInput?.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase().replace(/\s+/g, ' ');
    let visibleCount = 0;
    classCards.forEach((card) => {
      const classNumber = card.dataset.class;
      const matches = !query || `class ${classNumber}`.includes(query) || classNumber === query;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    if (noResults) noResults.hidden = visibleCount !== 0;
  });

  classCards.forEach((card) => {
    card.addEventListener('click', () => {
      if (dialogTitle) dialogTitle.textContent = `Class ${card.dataset.class}`;
      openDialog(classDialog);
    });
  });

  $('#timerButton')?.addEventListener('click', () => showToast('Teaching Timer will be added in a later phase.'));
  $('#noticeButton')?.addEventListener('click', () => showToast('You are all caught up. Notifications will appear here.'));

  // One consistent tap profile for controls throughout the portal.
  document.addEventListener('click', (event) => {
    const control = event.target.closest('button, .nav-link');
    if (!control || !soundEnabled) return;
    if (control.matches('[data-preview-pack], [data-select-pack], #soundToggle, #volumeSlider')) return;
    if (control.disabled || control.getAttribute('aria-disabled') === 'true') return;
    playPack(activePack);
  }, true);

  // Keyboard escape is handled by native dialogs; prevent accidental image dragging.
  $$('.brand-logo, .class-dialog-logo img').forEach((image) => {
    image.setAttribute('draggable', 'false');
  });
})();
