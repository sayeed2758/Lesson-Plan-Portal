(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const storageKey = 'ezeeVisionLessonPortal.settings.v3';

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

  const themes = { purple: 'Purple White', sage: 'Sage Botanical', gold: 'Royal Gold', dark: 'Dark Violet' };

  // Add the user's chapter/topic lists here when supplied.
  // Format: class -> subject -> book/part -> [{ name: 'Chapter name', topics: ['Topic 1', 'Topic 2'] }]
  // Example key for a book: 'Single Book', 'Part 1', or 'Part 2'.
  const SYLLABUS_DATA = {};

  function readSettings() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '{}');
      return value && typeof value === 'object' ? value : {};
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
  const lessonDialog = $('#classDialog');
  const messageDialog = $('#messageDialog');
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

  const lessonForm = $('#lessonPlanForm');
  const planClass = $('#planClass');
  const planDate = $('#planDate');
  const planSubject = $('#planSubject');
  const planBookPart = $('#planBookPart');
  const planChapter = $('#planChapter');
  const chapterHint = $('#chapterHint');
  const manualChapterWrap = $('#manualChapterWrap');
  const manualChapter = $('#manualChapter');
  const lessonType = $('#lessonType');
  const otherLessonTypeWrap = $('#otherLessonTypeWrap');
  const otherLessonType = $('#otherLessonType');
  const planTopic = $('#planTopic');
  const topicHint = $('#topicHint');
  const manualTopicWrap = $('#manualTopicWrap');
  const manualTopic = $('#manualTopic');
  const messageOutput = $('#messageOutput');
  const copyMessageButton = $('#copyMessage');
  const shareMessageButton = $('#shareMessage');
  const whatsappMessage = $('#whatsappMessage');
  let latestMessage = '';

  function saveSettings() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ activePack, soundEnabled, volume, theme: activeTheme }));
    } catch (error) {
      // Keep the portal usable if local storage is disabled.
    }
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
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

  // Web Audio is resumed before scheduling notes. This fixes silent taps on mobile browsers.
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

  function tone(context, options) {
    const { start = 0, duration = 0.12, frequency = 600, endFrequency = frequency, waveform = 'sine', level = 0.12, detune = 0 } = options;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const when = context.currentTime + start;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(Math.max(20, frequency), when);
    if (endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), when + duration);
    if (detune) oscillator.detune.setValueAtTime(detune, when);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.linearRampToValueAtTime(Math.max(0.0002, level), when + Math.min(0.012, duration * 0.22));
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope);
    envelope.connect(masterGain);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.025);
  }

  async function playPack(packId = activePack) {
    const context = getAudioContext();
    if (!context || !masterGain || volume <= 0) return;
    try {
      // Call resume immediately from the user's tap, then wait before scheduling sound.
      const resumePromise = context.state === 'suspended' ? context.resume() : Promise.resolve();
      await resumePromise;
      if (context.state !== 'running') return;
      masterGain.gain.setTargetAtTime((volume / 100) * 0.72, context.currentTime, 0.018);

      const notes = {
        glass: () => { tone(context, { frequency: 760, endFrequency: 980, duration: 0.12, level: 0.12 }); tone(context, { start: 0.065, frequency: 1180, endFrequency: 1420, duration: 0.16, level: 0.06 }); },
        cyber: () => { tone(context, { frequency: 190, endFrequency: 1220, duration: 0.25, waveform: 'sawtooth', level: 0.09 }); tone(context, { start: 0.035, frequency: 540, endFrequency: 170, duration: 0.19, waveform: 'triangle', level: 0.045 }); },
        arcade: () => [523, 659, 784].forEach((frequency, index) => tone(context, { start: index * 0.055, frequency, duration: 0.075, waveform: 'square', level: 0.06 })),
        thock: () => { tone(context, { frequency: 165, endFrequency: 92, duration: 0.095, waveform: 'triangle', level: 0.17 }); tone(context, { start: 0.012, frequency: 92, endFrequency: 58, duration: 0.11, level: 0.085 }); },
        crystal: () => { tone(context, { frequency: 1046, duration: 0.2, level: 0.075 }); tone(context, { start: 0.025, frequency: 1318, duration: 0.24, level: 0.055 }); tone(context, { start: 0.055, frequency: 1568, duration: 0.28, level: 0.04 }); },
        water: () => { tone(context, { frequency: 880, endFrequency: 330, duration: 0.32, level: 0.09 }); tone(context, { start: 0.055, frequency: 1320, endFrequency: 660, duration: 0.2, level: 0.04 }); },
        warp: () => { tone(context, { frequency: 95, endFrequency: 1450, duration: 0.36, waveform: 'sawtooth', level: 0.07 }); tone(context, { start: 0.04, frequency: 260, endFrequency: 72, duration: 0.32, level: 0.065 }); },
        laser: () => { tone(context, { frequency: 1480, endFrequency: 170, duration: 0.19, waveform: 'sawtooth', level: 0.09 }); tone(context, { start: 0.105, frequency: 980, endFrequency: 120, duration: 0.16, waveform: 'square', level: 0.045 }); },
        lofi: () => { tone(context, { frequency: 392, endFrequency: 370, duration: 0.19, waveform: 'triangle', level: 0.085 }); tone(context, { start: 0.025, frequency: 587, endFrequency: 554, duration: 0.22, level: 0.045 }); },
        wood: () => { tone(context, { frequency: 310, endFrequency: 190, duration: 0.075, waveform: 'triangle', level: 0.13 }); tone(context, { start: 0.025, frequency: 620, endFrequency: 490, duration: 0.075, level: 0.035 }); },
        bass: () => { tone(context, { frequency: 92, endFrequency: 42, duration: 0.32, waveform: 'triangle', level: 0.19 }); tone(context, { start: 0.012, frequency: 48, endFrequency: 34, duration: 0.27, level: 0.10 }); },
        zap: () => { tone(context, { frequency: 1750, endFrequency: 230, duration: 0.13, waveform: 'square', level: 0.075 }); tone(context, { start: 0.035, frequency: 620, endFrequency: 85, duration: 0.16, waveform: 'sawtooth', level: 0.055 }); }
      };
      (notes[packId] || notes.glass)();
    } catch (error) {
      showToast('Tap once again to enable sound on this browser.');
    }
  }

  function renderSoundPacks() {
    if (!soundList) return;
    soundList.innerHTML = soundPacks.map((pack) => {
      const selected = pack.id === activePack;
      return `<article class="sound-card${selected ? ' active' : ''}" data-pack-card="${pack.id}">
        <span class="sound-icon" aria-hidden="true">${pack.icon}</span>
        <div class="sound-info"><div class="sound-title-row"><strong class="sound-title">${pack.name}</strong><span class="sound-category">· ${pack.category}</span></div><p class="sound-description">${pack.description}</p></div>
        <div class="sound-actions"><button class="preview-button" type="button" data-preview-pack="${pack.id}" aria-label="Test ${pack.name} sound">▶ Test Sound</button><button class="select-button" type="button" data-select-pack="${pack.id}" aria-pressed="${selected}">${selected ? '✓ Active' : 'Select'}</button></div>
      </article>`;
    }).join('');
    const current = soundPacks.find((pack) => pack.id === activePack);
    if (activePackName && current) activePackName.textContent = current.name;
  }

  function updateSoundControls() {
    soundToggle?.classList.toggle('is-on', soundEnabled);
    soundToggle?.setAttribute('aria-pressed', String(soundEnabled));
    soundToggle?.setAttribute('aria-label', soundEnabled ? 'Turn sound off' : 'Turn sound on');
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
    if (themeMeta) themeMeta.setAttribute('content', { purple: '#f4eaff', sage: '#f4f1e5', gold: '#fbf2d8', dark: '#090611' }[themeId]);
    saveSettings();
  }

  function formatDate(date = new Date()) {
    return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
  }

  function updateDate() {
    if (planDate) planDate.value = formatDate();
  }

  function setManualField(wrapper, input, visible) {
    if (!wrapper || !input) return;
    wrapper.hidden = !visible;
    input.disabled = !visible;
    input.required = visible;
    if (!visible) input.value = '';
  }

  function getSyllabusChapters() {
    const classKey = planClass?.value;
    const subjectKey = planSubject?.value;
    const partLabel = planBookPart?.selectedOptions?.[0]?.textContent || 'Single Book';
    return SYLLABUS_DATA?.[classKey]?.[subjectKey]?.[partLabel] || [];
  }

  function updateTopicOptions(chapterIndex = null) {
    if (!planTopic) return;
    if (chapterIndex === '') {
      planTopic.innerHTML = '<option value="">Select chapter first</option>';
      planTopic.disabled = true;
      topicHint.textContent = 'Select a chapter to load its topic list.';
      setManualField(manualTopicWrap, manualTopic, false);
      return;
    }
    const chapterIsManual = chapterIndex === '__manual__' || chapterIndex === null;
    const chapters = getSyllabusChapters();
    const selectedChapter = chapterIsManual ? null : chapters[Number(chapterIndex)];
    const topics = Array.isArray(selectedChapter?.topics) ? selectedChapter.topics : [];

    planTopic.innerHTML = '';
    if (topics.length) {
      planTopic.add(new Option('Select topic', ''));
      topics.forEach((topic, index) => planTopic.add(new Option(topic, `topic_${index}`)));
      planTopic.add(new Option('Other — enter topic manually', '__manual__'));
      planTopic.disabled = false;
      topicHint.textContent = 'Select a topic from the selected chapter, or enter a different topic manually.';
      setManualField(manualTopicWrap, manualTopic, false);
    } else {
      planTopic.add(new Option('Topic list not added — enter manually', '__manual__'));
      planTopic.value = '__manual__';
      planTopic.disabled = false;
      topicHint.textContent = 'Your topic list has not been added yet. Enter the topic in the field below.';
      setManualField(manualTopicWrap, manualTopic, true);
    }
  }

  function updateChapterOptions() {
    if (!planChapter) return;
    const hasContext = Boolean(planClass.value && planSubject.value);
    planChapter.innerHTML = '';
    setManualField(manualChapterWrap, manualChapter, false);
    planTopic.innerHTML = '<option value="">Select chapter first</option>';
    planTopic.disabled = true;
    setManualField(manualTopicWrap, manualTopic, false);
    if (!hasContext) {
      planChapter.add(new Option('Select class and subject first', ''));
      planChapter.disabled = true;
      chapterHint.textContent = 'Choose class and subject to load the chapter list.';
      return;
    }

    const chapters = getSyllabusChapters();
    if (chapters.length) {
      planChapter.add(new Option('Select chapter', ''));
      chapters.forEach((chapter, index) => planChapter.add(new Option(chapter.name, `chapter_${index}`)));
      planChapter.add(new Option('Other — enter chapter manually', '__manual__'));
      chapterHint.textContent = 'Choose a chapter. Its topic list will load automatically.';
    } else {
      planChapter.add(new Option('Chapter list not added — enter manually', '__manual__'));
      planChapter.value = '__manual__';
      chapterHint.textContent = 'Chapter names are not loaded yet. Enter the chapter manually for now; your supplied list can be added later.';
      setManualField(manualChapterWrap, manualChapter, true);
      updateTopicOptions('__manual__');
    }
    planChapter.disabled = false;
  }

  function getSelectedText(select) {
    return select?.selectedOptions?.[0]?.textContent?.trim() || '';
  }

  function updateLessonTypeField() {
    const showOther = lessonType.value === 'other';
    setManualField(otherLessonTypeWrap, otherLessonType, showOther);
  }

  function resetLessonForm(classNumber = '') {
    lessonForm.reset();
    if (classNumber) planClass.value = String(classNumber);
    updateDate();
    updateChapterOptions();
    updateLessonTypeField();
  }

  function openLessonPlan(classNumber) {
    resetLessonForm(classNumber);
    openDialog(lessonDialog);
  }

  function selectedClassworkStatus() {
    return $('input[name="classworkStatus"]:checked', lessonForm)?.value || '';
  }

  function makeLessonMessage() {
    const classNumber = planClass.value;
    const subject = planSubject.value;
    const part = getSelectedText(planBookPart);
    const chapter = planChapter.value === '__manual__' ? manualChapter.value.trim() : (() => {
      const chapters = getSyllabusChapters();
      const index = Number(String(planChapter.value).replace('chapter_', ''));
      return chapters[index]?.name || getSelectedText(planChapter);
    })();
    const topic = planTopic.value === '__manual__' ? manualTopic.value.trim() : (() => {
      const chapters = getSyllabusChapters();
      const chapterIndex = Number(String(planChapter.value).replace('chapter_', ''));
      const topics = chapters[chapterIndex]?.topics || [];
      const topicIndex = Number(String(planTopic.value).replace('topic_', ''));
      return topics[topicIndex] || getSelectedText(planTopic);
    })();
    const type = lessonType.value === 'other' ? otherLessonType.value.trim() : lessonType.value;
    const classworkStatus = selectedClassworkStatus();
    const classwork = $('#classworkDescription').value.trim();
    const homework = $('#homeworkDescription').value.trim();

    return [
      '📚 EZEE VISION CHAMPUA — CLASS UPDATE',
      `Date: ${planDate.value}`,
      `Class: ${`Class ${classNumber}`}`,
      `Subject: ${subject}${part && part !== 'Single Book' ? ` (${part})` : ''}`,
      `Chapter: ${chapter}`,
      `Topic: ${topic}`,
      `Lesson Type: ${type}`,
      '',
      `CLASSWORK (${classworkStatus}):`,
      classwork,
      '',
      'HOMEWORK:',
      homework
    ].join('\n');
  }

  function showMessagePreview(message) {
    latestMessage = message;
    messageOutput.textContent = message;
    whatsappMessage.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    closeDialog(lessonDialog);
    openDialog(messageDialog);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temporary = document.createElement('textarea');
        temporary.value = text;
        temporary.style.position = 'fixed';
        temporary.style.opacity = '0';
        document.body.appendChild(temporary);
        temporary.focus();
        temporary.select();
        const successful = document.execCommand('copy');
        temporary.remove();
        if (!successful) throw new Error('Clipboard unavailable');
      }
      showToast('Message copied. Paste it into your class group.');
    } catch (error) {
      showToast('Copy was blocked by the browser. Select the message and copy it manually.');
    }
  }

  // Initial settings and panels.
  applyTheme(activeTheme);
  renderSoundPacks();
  updateSoundControls();
  updateDate();
  $('#currentYear').textContent = new Date().getFullYear();

  $('#soundOpen')?.addEventListener('click', () => openDialog(soundDialog));
  $('#themeOpen')?.addEventListener('click', () => openDialog(themeDialog));

  soundToggle?.addEventListener('click', async () => {
    soundEnabled = !soundEnabled;
    updateSoundControls();
    saveSettings();
    if (soundEnabled) await playPack(activePack);
  });

  volumeSlider?.addEventListener('input', () => {
    volume = Math.min(100, Math.max(0, Number(volumeSlider.value) || 0));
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

  themeCards.forEach((card) => card.addEventListener('click', () => applyTheme(card.dataset.themeChoice)));

  $$('[data-close]').forEach((button) => button.addEventListener('click', () => closeDialog(document.getElementById(button.dataset.close))));
  [soundDialog, themeDialog, lessonDialog, messageDialog].filter(Boolean).forEach((dialog) => {
    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(dialog); });
  });

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    if (mobileMenu) mobileMenu.hidden = isOpen;
  });
  mobileMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    mobileMenu.hidden = true;
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  }));

  searchInput?.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase().replace(/\s+/g, ' ');
    let visibleCount = 0;
    classCards.forEach((card) => {
      const number = card.dataset.class;
      const matches = !query || `class ${number}`.includes(query) || number === query;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    if (noResults) noResults.hidden = visibleCount !== 0;
  });

  classCards.forEach((card) => card.addEventListener('click', () => openLessonPlan(card.dataset.class)));
  planClass?.addEventListener('change', updateChapterOptions);
  planSubject?.addEventListener('change', updateChapterOptions);
  planBookPart?.addEventListener('change', updateChapterOptions);
  planChapter?.addEventListener('change', () => {
    const manual = planChapter.value === '__manual__';
    setManualField(manualChapterWrap, manualChapter, manual);
    updateTopicOptions(manual ? '__manual__' : planChapter.value.replace('chapter_', ''));
  });
  planTopic?.addEventListener('change', () => setManualField(manualTopicWrap, manualTopic, planTopic.value === '__manual__'));
  lessonType?.addEventListener('change', updateLessonTypeField);

  lessonForm?.addEventListener('reset', () => {
    window.setTimeout(() => {
      updateDate();
      updateChapterOptions();
      updateLessonTypeField();
    }, 0);
  });

  lessonForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    updateDate();
    if (!lessonForm.reportValidity()) return;
    if (!selectedClassworkStatus()) {
      showToast('Please select the classwork completion status.');
      return;
    }
    const message = makeLessonMessage();
    const record = {
      classNumber: planClass.value,
      dateLabel: planDate.value,
      subject: planSubject.value,
      bookPart: getSelectedText(planBookPart),
      chapter: planChapter.value === '__manual__' ? manualChapter.value.trim() : getSelectedText(planChapter),
      topic: planTopic.value === '__manual__' ? manualTopic.value.trim() : getSelectedText(planTopic),
      lessonType: lessonType.value === 'other' ? otherLessonType.value.trim() : lessonType.value,
      classworkStatus: selectedClassworkStatus(),
      classwork: $('#classworkDescription').value.trim(),
      homework: $('#homeworkDescription').value.trim(),
      message
    };
    window.dispatchEvent(new CustomEvent('ezee:lesson-created', { detail: record }));
    showMessagePreview(message);
  });

  copyMessageButton?.addEventListener('click', () => copyText(latestMessage));
  shareMessageButton?.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'EZEE VISION CHAMPUA — Class Update', text: latestMessage }); }
      catch (error) { if (error.name !== 'AbortError') showToast('Sharing is not available here. Use Copy Message or WhatsApp.'); }
    } else {
      await copyText(latestMessage);
    }
  });

  $('#timerButton')?.addEventListener('click', () => showToast('Teaching Timer will be added in a later update.'));
  $('#noticeButton')?.addEventListener('click', () => showToast('You are all caught up. Notifications will appear here.'));

  // One chosen sound is used on taps throughout the portal. Preview/select controls have their own sound path.
  document.addEventListener('click', (event) => {
    const control = event.target.closest('button, a');
    if (!control || !soundEnabled) return;
    if (control.matches('[data-preview-pack], [data-select-pack], #soundToggle, #copyMessage, #shareMessage')) return;
    if (control.disabled || control.getAttribute('aria-disabled') === 'true') return;
    playPack(activePack);
  }, true);

  $$('.brand-logo').forEach((image) => image.setAttribute('draggable', 'false'));
})();
