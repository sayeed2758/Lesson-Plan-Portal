import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore, collection, query, where, getDocs, doc, deleteDoc,
  writeBatch, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const toast = (message) => {
    const node = $('#toast');
    if (!node) { window.alert(message); return; }
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(window.__evLessonToolsToast);
    window.__evLessonToolsToast = setTimeout(() => node.classList.remove('show'), 4200);
  };
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  let app;
  try { app = getApps().length ? getApp() : initializeApp(firebaseConfig); }
  catch (error) { console.error(error); toast('Firebase could not initialise lesson tools.'); return; }
  const auth = getAuth(app);
  const db = getFirestore(app);
  let currentUser = auth.currentUser || null;
  let allRecords = [];
  const analyticsButton = $('#teacherAnalytics');
  let pendingTopics = [];

  // -----------------------------------------------------------------------
  // 1) Period 1 / Period 2 input in the lesson-plan form.
  // -----------------------------------------------------------------------
  function addPeriodField() {
    const dateInput = $('#planDate');
    const formGrid = dateInput?.closest('.form-grid');
    if (!formGrid || $('#planPeriod')) return;
    const field = document.createElement('label');
    field.className = 'field ev-period-field';
    field.innerHTML = `
      <span>Period <b>*</b></span>
      <select id="planPeriod" name="period" required>
        <option value="">Select period</option>
        <option value="Period 1">Period 1</option>
        <option value="Period 2">Period 2</option>
      </select>
      <small class="field-hint">Choose the class period for this lesson.</small>`;
    dateInput.closest('.field')?.insertAdjacentElement('afterend', field);
  }

  // -----------------------------------------------------------------------
  // 2) Convert the existing topic select into a multi-select list.
  //    On submit, temporarily combine the selected labels into one option so
  //    the existing message builder keeps producing the agreed WhatsApp text.
  // -----------------------------------------------------------------------
  function setupMultiTopic() {
    const select = $('#planTopic');
    // Phase 16 owns the accessible checkbox topic picker and includes the
    // complete topics array in the lesson-created event. Do not re-enable the
    // legacy native multi-select enhancer when that picker is present.
    if (!select || $('#topicPicker')) return;

    const hint = $('#topicHint');
    if (hint && !$('#evMultiTopicHint')) {
      const note = document.createElement('small');
      note.id = 'evMultiTopicHint';
      note.className = 'field-hint ev-multi-topic-hint';
      note.textContent = 'You can select more than one topic for the same class. Tap each topic to add it.';
      hint.insertAdjacentElement('afterend', note);
    }

    const applyMode = () => {
      const topicOptions = Array.from(select.options).filter((option) => option.value.startsWith('topic_'));
      const manualOption = Array.from(select.options).some((option) => option.value === '__manual__');
      if (topicOptions.length && select.value !== '__manual__') {
        select.multiple = true;
        select.size = Math.min(5, Math.max(3, topicOptions.length));
        select.setAttribute('aria-label', 'Select one or more lesson topics');
        select.classList.add('ev-topic-multiselect');
      } else if (manualOption && select.value === '__manual__') {
        select.multiple = false;
        select.size = 1;
        select.classList.remove('ev-topic-multiselect');
      } else if (!topicOptions.length) {
        select.multiple = false;
        select.size = 1;
        select.classList.remove('ev-topic-multiselect');
      }
    };

    const observer = new MutationObserver(() => applyMode());
    observer.observe(select, { childList: true });
    select.addEventListener('change', () => {
      const manualSelected = Array.from(select.selectedOptions).some((option) => option.value === '__manual__');
      const manualWrap = $('#manualTopicWrap');
      const manualInput = $('#manualTopic');
      if (manualSelected) {
        Array.from(select.options).forEach((option) => { option.selected = option.value === '__manual__'; });
        select.multiple = false;
        select.size = 1;
        select.classList.remove('ev-topic-multiselect');
        if (manualWrap) manualWrap.hidden = false;
        if (manualInput) { manualInput.disabled = false; manualInput.required = true; }
      } else {
        if (manualWrap) manualWrap.hidden = true;
        if (manualInput) { manualInput.disabled = true; manualInput.required = false; }
        applyMode();
      }
    });
    applyMode();

    const form = $('#lessonPlanForm');
    if (form) {
      // Capture runs before the original form submit listener.
      document.addEventListener('submit', (event) => {
        if (event.target !== form) return;
        const selected = Array.from(select.selectedOptions || []);
        const manual = selected.some((option) => option.value === '__manual__');
        pendingTopics = manual
          ? [($('#manualTopic')?.value || '').trim()].filter(Boolean)
          : selected.filter((option) => option.value.startsWith('topic_')).map((option) => option.textContent.trim()).filter(Boolean);

        if (!manual && pendingTopics.length) {
          const originalValues = selected.map((option) => option.value);
          const originalMultiple = select.multiple;
          const originalSize = select.size;
          const synthetic = new Option(pendingTopics.join(' • '), '__combined_topics__');
          select.multiple = false;
          Array.from(select.options).forEach((option) => { option.selected = false; });
          select.add(synthetic);
          synthetic.selected = true;
          // Restore the visual multi-selection once the original submit handler has
          // created the message and emitted ezee:lesson-created.
          setTimeout(() => {
            synthetic.remove();
            select.multiple = originalMultiple;
            select.size = originalSize;
            Array.from(select.options).forEach((option) => { option.selected = originalValues.includes(option.value); });
            applyMode();
          }, 0);
        }
      }, true);

      // Attach period and the full topic array to the very same record that the
      // Firebase cloud module saves. The WhatsApp text format remains unchanged.
      window.addEventListener('ezee:lesson-created', (event) => {
        if (!event.detail) return;
        const period = $('#planPeriod')?.value || '';
        event.detail.period = period;
        event.detail.topics = pendingTopics.length ? [...pendingTopics] : (event.detail.topic ? [event.detail.topic] : []);
        if (event.detail.topics.length) event.detail.topic = event.detail.topics.join(' • ');
        pendingTopics = [];
      }, true);
    }
  }

  // -----------------------------------------------------------------------
  // 3) History controls: CSV import, full-history CSV export and A4 diary print.
  // -----------------------------------------------------------------------
  function addHistoryControls() {
    const actions = $('.history-actions');
    if (!actions || $('#evImportCsvButton')) return;

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.id = 'evImportCsvFile';
    fileInput.accept = '.csv,text/csv';
    fileInput.hidden = true;
    actions.appendChild(fileInput);

    const importButton = document.createElement('button');
    importButton.type = 'button';
    importButton.id = 'evImportCsvButton';
    importButton.className = 'secondary-action';
    importButton.textContent = '↑ Import CSV';
    importButton.addEventListener('click', () => fileInput.click());

    const printButton = document.createElement('button');
    printButton.type = 'button';
    printButton.id = 'evPrintDiaryButton';
    printButton.className = 'secondary-action';
    printButton.textContent = '▤ Print A4 Diary';
    printButton.addEventListener('click', printDiary);

    actions.append(importButton, printButton);

    const style = document.createElement('style');
    style.id = 'evLessonToolsStyles';
    style.textContent = `
      .ev-period-field select { width:100%; }
      #planTopic.ev-topic-multiselect { min-height:132px; height:auto; padding:10px 12px; background-image:none; }
      #planTopic.ev-topic-multiselect option { padding:8px 10px; border-radius:7px; }
      #planTopic.ev-topic-multiselect option:checked { background:#dcebdc linear-gradient(0deg,#dcebdc 0%,#dcebdc 100%); color:#123f34; }
      .ev-multi-topic-hint { display:block; margin-top:7px; }
      .history-actions { flex-wrap:wrap; }
      .history-actions button { flex:1 1 130px; }
      @media print { .ev-no-print { display:none !important; } }
    `;
    document.head.appendChild(style);

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const imported = parseCsv(text);
        await importRecords(imported);
      } catch (error) {
        console.error(error);
        toast(`CSV import failed: ${error.message || 'Could not read this CSV file.'}`);
      } finally {
        fileInput.value = '';
      }
    });
  }

  function csvCell(value) {
    let text = String(value ?? '');
    // Reduce spreadsheet formula injection risk for untrusted imported text.
    if (/^[\s]*[=+@\-]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  }

  function csvRows(records) {
    const columns = ['Date', 'Period', 'Class', 'Subject', 'Book / Part', 'Chapter', 'Topic', 'Topics', 'Lesson Type', 'Classwork Status', 'Classwork', 'Homework', 'Message'];
    const rows = records.map((item) => [
      item.dateLabel, item.period || '', item.classNumber, item.subject, item.bookPart,
      item.chapter, item.topic || (Array.isArray(item.topics) ? item.topics.join(' • ') : ''),
      Array.isArray(item.topics) ? item.topics.join(' | ') : (item.topic || ''),
      item.lessonType, item.classworkStatus, item.classwork, item.homework, item.message
    ]);
    return [columns, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  }

  function parseLessonDate(record) {
    const raw = String(record?.dateLabel || '').trim();
    let date = null;
    const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    if (!date || Number.isNaN(date.getTime())) {
      const named = raw.match(/(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
      if (named) date = new Date(`${named[2]} ${named[1]}, ${named[3]} 12:00:00`);
    }
    if (!date || Number.isNaN(date.getTime())) {
      const parsed = raw ? new Date(raw) : null;
      if (parsed && !Number.isNaN(parsed.getTime())) date = parsed;
    }
    if (!date || Number.isNaN(date.getTime())) {
      const client = record?.createdAtClient ? new Date(record.createdAtClient) : null;
      if (client && !Number.isNaN(client.getTime())) date = client;
    }
    if ((!date || Number.isNaN(date.getTime())) && record?.createdAt?.toDate) {
      const timestampDate = record.createdAt.toDate();
      if (!Number.isNaN(timestampDate.getTime())) date = timestampDate;
    }
    return date && !Number.isNaN(date.getTime()) ? date : null;
  }

  function recordDateKey(record) {
    const date = parseLessonDate(record);
    if (!date) return 'undated';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function recordDateHeading(record) {
    const date = parseLessonDate(record);
    if (date) return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    return String(record?.dateLabel || 'Date not recorded');
  }

  function updateDiaryOverview(filtered) {
    const lessons = $('#evDiaryLessonsStat');
    const days = $('#evDiaryDaysStat');
    const classes = $('#evDiaryClassesStat');
    if (lessons) lessons.textContent = String(filtered.length);
    if (days) days.textContent = String(new Set(filtered.map(recordDateKey).filter((key) => key !== 'undated')).size);
    if (classes) classes.textContent = String(new Set(filtered.map((item) => String(item.classNumber || '').replace(/\D/g, '')).filter(Boolean)).size);
  }

  function currentFilteredRecords() {
    const term = ($('#historySearch')?.value || '').trim().toLowerCase();
    const classValue = $('#historyClassFilter')?.value || '';
    const subjectValue = $('#historySubjectFilter')?.value || '';
    const monthValue = $('#historyMonthFilter')?.value || '';
    const periodValue = $('#historyPeriodFilter')?.value || '';
    const filtered = allRecords.filter((record) => {
      const topicText = Array.isArray(record.topics) ? record.topics.join(' ') : (record.topic || '');
      const searchable = [record.classNumber, record.subject, record.chapter, topicText, record.lessonType, record.classwork, record.homework, record.period, record.bookPart].join(' ').toLowerCase();
      const date = parseLessonDate(record);
      const monthKey = date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` : '';
      return (!term || searchable.includes(term))
        && (!classValue || String(record.classNumber).replace(/\D/g, '') === classValue)
        && (!subjectValue || record.subject === subjectValue)
        && (!monthValue || monthKey === monthValue)
        && (!periodValue || String(record.period || '') === periodValue);
    });
    return filtered.sort((a, b) => {
      const aDate = parseLessonDate(a)?.getTime() ?? 0;
      const bDate = parseLessonDate(b)?.getTime() ?? 0;
      if (aDate !== bDate) return bDate - aDate;
      return String(b.createdAtClient || '').localeCompare(String(a.createdAtClient || ''));
    });
  }

  async function requireUser() {
    if (auth.currentUser) { currentUser = auth.currentUser; return currentUser; }
    toast('Please sign in as a teacher to use your private lesson records.');
    $('#teacherSignIn')?.click();
    return null;
  }

  async function loadAllRecords(showMessage = false) {
    const user = await requireUser();
    if (!user) return [];
    try {
      // No arbitrary 300-record cap: fetch every record owned by this signed-in teacher.
      const snapshot = await getDocs(query(collection(db, 'lessons'), where('teacherUid', '==', user.uid)));
      allRecords = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      allRecords.sort((a, b) => String(b.createdAtClient || '').localeCompare(String(a.createdAtClient || '')));
      renderAllHistory();
      window.dispatchEvent(new CustomEvent('ezee:records-updated', { detail: { count: allRecords.length } }));
      if (showMessage) toast(`Loaded all ${allRecords.length} lesson records.`);
      return allRecords;
    } catch (error) {
      console.error(error);
      toast(`Could not load records: ${error.message || 'Check Firestore rules and connection.'}`);
      return [];
    }
  }

  function renderAllHistory() {
    const list = $('#historyList');
    if (!list) return;
    const filtered = currentFilteredRecords();
    const count = $('#historyCount');
    if (count) count.textContent = `${filtered.length} of ${allRecords.length} lesson${allRecords.length === 1 ? '' : 's'} · Full diary`;
    updateDiaryOverview(filtered);
    if (!filtered.length) {
      list.innerHTML = '<div class="history-empty ev-diary-empty-note">No lesson records match these filters. Clear a filter or create a new lesson plan.</div>';
      return;
    }

    const groups = new Map();
    filtered.forEach((record) => {
      const key = recordDateKey(record);
      if (!groups.has(key)) groups.set(key, { title: recordDateHeading(record), records: [] });
      groups.get(key).records.push(record);
    });

    list.innerHTML = Array.from(groups.entries()).map(([key, group]) => {
      const entries = group.records.map((record) => {
        const topics = Array.isArray(record.topics) && record.topics.length ? record.topics.join(' • ') : (record.topic || '—');
        const period = record.period ? `<span class="ev-diary-period-tag">${escapeHtml(record.period)}</span>` : '';
        return `<article class="history-item" data-history-id="${escapeHtml(record.id)}">
          <div class="history-item-top"><h3>Class ${escapeHtml(record.classNumber)} · ${escapeHtml(record.subject)}</h3><time>${escapeHtml(record.dateLabel || '')}</time></div>
          <p class="history-meta">${escapeHtml(record.chapter || 'Chapter')} · ${escapeHtml(topics)} ${period} · ${escapeHtml(record.classworkStatus || '')}</p>
          <p class="history-detail"><strong>Classwork:</strong> ${escapeHtml(record.classwork || '')}</p>
          <p class="history-detail"><strong>Homework:</strong> ${escapeHtml(record.homework || '')}</p>
          <div class="history-item-actions"><button class="secondary-action" type="button" data-copy-history="${escapeHtml(record.id)}">Copy Message</button><button class="secondary-action" type="button" data-delete-history="${escapeHtml(record.id)}">Delete</button></div>
        </article>`;
      }).join('');
      return `<section class="ev-diary-day-group" data-diary-date="${escapeHtml(key)}"><h3 class="ev-diary-day-heading"><span>${escapeHtml(group.title)}</span><small>${group.records.length} lesson${group.records.length === 1 ? '' : 's'}</small></h3>${entries}</section>`;
    }).join('');
  }
  function installHistoryInterceptors() {
    const refresh = $('#historyRefresh');
    refresh?.addEventListener('click', (event) => {
      event.preventDefault(); event.stopImmediatePropagation(); loadAllRecords(true);
    }, true);
    ['historySearch', 'historyClassFilter', 'historySubjectFilter', 'historyMonthFilter', 'historyPeriodFilter'].forEach((id) => {
      const control = $(`#${id}`);
      const eventName = id === 'historySearch' ? 'input' : 'change';
      control?.addEventListener(eventName, (event) => {
        event.stopImmediatePropagation();
        renderAllHistory();
      }, true);
    });
    $('#historyClearFilters')?.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      ['historySearch', 'historyClassFilter', 'historySubjectFilter', 'historyMonthFilter', 'historyPeriodFilter'].forEach((id) => {
        const control = $(`#${id}`);
        if (control) control.value = '';
      });
      renderAllHistory();
      toast('Diary filters cleared.');
    }, true);
    document.addEventListener('click', async (event) => {
      const exportButton = event.target.closest('#historyExportCsv');
      const copyButton = event.target.closest('[data-copy-history]');
      const deleteButton = event.target.closest('[data-delete-history]');
      if (exportButton) {
        event.preventDefault(); event.stopImmediatePropagation();
        await exportCsv();
        return;
      }
      if (copyButton) {
        event.preventDefault(); event.stopImmediatePropagation();
        const record = allRecords.find((item) => item.id === copyButton.dataset.copyHistory);
        if (record?.message) await copyText(record.message);
        else toast('No saved message is available for this record.');
        return;
      }
      if (deleteButton) {
        event.preventDefault(); event.stopImmediatePropagation();
        const record = allRecords.find((item) => item.id === deleteButton.dataset.deleteHistory);
        if (!record || !confirm('Delete this saved lesson record permanently?')) return;
        try {
          await deleteDoc(doc(db, 'lessons', record.id));
          toast('Lesson record deleted.');
          await loadAllRecords();
        } catch (error) { toast(`Delete failed: ${error.message || 'Please try again.'}`); }
      }
    }, true);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const box = document.createElement('textarea');
        box.value = text; box.style.position = 'fixed'; box.style.opacity = '0';
        document.body.appendChild(box); box.select();
        const ok = document.execCommand('copy'); box.remove();
        if (!ok) throw new Error('Clipboard unavailable');
      }
      toast('Lesson message copied.');
    } catch (error) { toast('Could not copy this message on this device.'); }
  }

  async function exportCsv() {
    const user = await requireUser();
    if (!user) return;
    if (!allRecords.length) await loadAllRecords();
    const filtered = currentFilteredRecords();
    if (!filtered.length) { toast('There are no lessons in the current filter to export.'); return; }
    const csv = '\ufeff' + csvRows(filtered);
    const fileName = `ezee-vision-lesson-diary-${new Date().toISOString().slice(0, 10)}.csv`;
    try {
      if (window.AndroidBridge?.saveCsv) {
        const base64 = btoa(unescape(encodeURIComponent(csv)));
        window.AndroidBridge.saveCsv(fileName, base64);
        toast('Choose Downloads in the Android save window to store your CSV.');
      } else {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = fileName;
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast(`Exported ${filtered.length} lesson records to CSV.`);
      }
    } catch (error) { toast(`CSV export failed: ${error.message || 'Try again.'}`); }
  }

  // RFC-4180-style parser: supports quoted commas, escaped quotes and newlines.
  function parseCsv(input) {
    const text = String(input || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (quoted) {
        if (char === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
        else if (char === '"') quoted = false;
        else field += char;
      } else if (char === '"') quoted = true;
      else if (char === ',') { row.push(field); field = ''; }
      else if (char === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (char !== '\r') field += char;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    const nonEmpty = rows.filter((item) => item.some((cell) => String(cell).trim() !== ''));
    if (nonEmpty.length < 2) throw new Error('The CSV must contain a header row and at least one lesson row.');
    const headers = nonEmpty[0].map((value) => String(value).trim().toLowerCase().replace(/\s+/g, ' '));
    return nonEmpty.slice(1).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
  }

  function fieldValue(row, ...names) {
    for (const name of names) {
      const value = row[name.toLowerCase()];
      if (value !== undefined && String(value).trim() !== '') return String(value).trim();
    }
    return '';
  }

  function normaliseImportedRow(row, user) {
    const classRaw = fieldValue(row, 'class', 'class number').replace(/^class\s*/i, '').trim();
    const classNumber = classRaw.match(/\d+/)?.[0] || classRaw;
    const topic = fieldValue(row, 'topic', 'topics');
    const topicsRaw = fieldValue(row, 'topics');
    let topics = topicsRaw ? topicsRaw.split(/\s+\|\s+/).map((item) => item.trim()).filter(Boolean) : [];
    if (!topics.length && topic) topics = topic.split(/\s+•\s+/).map((item) => item.trim()).filter(Boolean);
    if (!topics.length && topic) topics = [topic];
    return {
      classNumber,
      dateLabel: fieldValue(row, 'date', 'date label'),
      period: fieldValue(row, 'period'),
      subject: fieldValue(row, 'subject'),
      bookPart: fieldValue(row, 'book / part', 'book/part', 'book part', 'book / unit / part'),
      chapter: fieldValue(row, 'chapter'),
      topic: topics.join(' • '),
      topics,
      lessonType: fieldValue(row, 'lesson type'),
      classworkStatus: fieldValue(row, 'classwork status', 'status'),
      classwork: fieldValue(row, 'classwork', 'classwork description'),
      homework: fieldValue(row, 'homework', 'homework description'),
      message: fieldValue(row, 'message'),
      teacherUid: user.uid,
      teacherEmail: user.email || '',
      createdAt: serverTimestamp(),
      createdAtClient: new Date().toISOString(),
      importedFromCsv: true
    };
  }

  function duplicateKey(record) {
    return [record.dateLabel, record.period, record.classNumber, record.subject, record.chapter, record.topic, record.classwork, record.homework].join('|').toLowerCase();
  }

  async function importRecords(rows) {
    const user = await requireUser();
    if (!user) return;
    const imported = rows.map((row) => normaliseImportedRow(row, user));
    const valid = imported.filter((item) => item.classNumber && item.dateLabel && item.subject && item.chapter && item.topic);
    if (!valid.length) throw new Error('No valid lesson rows found. Use an EZEE VISION lesson-history CSV.');

    if (!allRecords.length) await loadAllRecords();
    const known = new Set(allRecords.map(duplicateKey));
    const fresh = valid.filter((item) => {
      const key = duplicateKey(item);
      if (known.has(key)) return false;
      known.add(key);
      return true;
    });
    const skipped = valid.length - fresh.length;
    if (!fresh.length) { toast(`No new records to import. ${skipped} duplicate record(s) skipped.`); return; }
    if (!confirm(`Import ${fresh.length} lesson record(s) into ${user.email || 'your teacher account'}?${skipped ? `\n${skipped} duplicate row(s) will be skipped.` : ''}`)) return;

    try {
      // Firestore write batches allow up to 500 writes; use smaller 400-record chunks.
      for (let start = 0; start < fresh.length; start += 400) {
        const batch = writeBatch(db);
        fresh.slice(start, start + 400).forEach((record) => batch.set(doc(collection(db, 'lessons')), record));
        await batch.commit();
      }
      toast(`Imported ${fresh.length} lessons successfully${skipped ? ` · ${skipped} duplicates skipped` : ''}.`);
      await loadAllRecords();
    } catch (error) {
      console.error(error);
      toast(`CSV import stopped: ${error.message || 'Check your Firestore rules and storage.'}`);
    }
  }

  function printDiary() {
    const user = auth.currentUser;
    if (!user) { requireUser(); return; }
    // Open synchronously during the tap; data refresh follows without popup blocking.
    const browserPrintWindow = window.AndroidBridge?.printHtml ? null : window.open('', '_blank');
    if (!window.AndroidBridge?.printHtml && !browserPrintWindow) {
      toast('Allow pop-ups to open the A4 print preview.');
      return;
    }
    (async () => {
      await loadAllRecords();
      const rows = currentFilteredRecords();
      if (!rows.length) {
        browserPrintWindow?.close();
        toast('There are no lesson records in the current diary filters.');
        return;
      }

      const generated = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
      const classes = new Set(rows.map((row) => String(row.classNumber || '')).filter(Boolean)).size;
      const subjects = new Set(rows.map((row) => String(row.subject || '')).filter(Boolean)).size;
      const days = new Map();
      rows.forEach((record) => {
        const key = recordDateKey(record);
        if (!days.has(key)) days.set(key, { title: recordDateHeading(record), records: [] });
        days.get(key).records.push(record);
      });
      const daySections = Array.from(days.entries()).map(([key, group]) => {
        const entries = group.records.map((record, index) => {
          const topics = Array.isArray(record.topics) && record.topics.length
            ? record.topics.join(' · ')
            : (record.topic || '—');
          return `<article class="entry">
            <div class="entry-top">
              <div><span class="entry-no">LESSON RECORD ${String(index + 1).padStart(2, '0')}</span><h2>Class ${escapeHtml(record.classNumber)} · ${escapeHtml(record.subject)}</h2></div>
              <div class="entry-date">${escapeHtml(record.period || 'Period not recorded')}<strong>${escapeHtml(record.classworkStatus || 'Status not recorded')}</strong></div>
            </div>
            <div class="entry-meta">
              <div><b>Book / Unit / Part</b><span>${escapeHtml(record.bookPart || '—')}</span></div>
              <div><b>Chapter</b><span>${escapeHtml(record.chapter || '—')}</span></div>
              <div class="wide"><b>Topic(s) covered</b><span>${escapeHtml(topics)}</span></div>
              <div><b>Lesson type</b><span>${escapeHtml(record.lessonType || '—')}</span></div>
              <div><b>Teacher</b><span>${escapeHtml(record.teacherEmail || user.email || '—')}</span></div>
            </div>
            <section class="work"><h3>Classwork</h3><p>${escapeHtml(record.classwork || '—')}</p></section>
            <section class="work homework"><h3>Homework</h3><p>${escapeHtml(record.homework || '—')}</p></section>
          </article>`;
        }).join('');
        return `<section class="day-section" data-date="${escapeHtml(key)}"><h2 class="day-heading"><span>${escapeHtml(group.title)}</span><small>${group.records.length} lesson${group.records.length === 1 ? '' : 's'}</small></h2>${entries}</section>`;
      }).join('');

      const logoUrl = new URL('./assets/ev-logo.png', window.location.href).href;
      const filterParts = [];
      if ($('#historySearch')?.value.trim()) filterParts.push(`Search: ${$('#historySearch').value.trim()}`);
      if ($('#historyClassFilter')?.value) filterParts.push(`Class ${$('#historyClassFilter').value}`);
      if ($('#historySubjectFilter')?.value) filterParts.push($('#historySubjectFilter').value);
      if ($('#historyMonthFilter')?.value) filterParts.push($('#historyMonthFilter').value);
      if ($('#historyPeriodFilter')?.value) filterParts.push($('#historyPeriodFilter').value);
      const filterLabel = filterParts.length ? filterParts.join(' · ') : 'All available records';
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EZEE VISION CHAMPUA – Digital Teaching Diary</title><style>
        @page{size:A4 portrait;margin:11mm 12mm 13mm}
        *{box-sizing:border-box}
        html{background:#eef1eb}
        body{margin:0;color:#23372f;background:#fff;font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        .page-head{position:relative;text-align:center;border:1.5px solid #245b43;border-radius:9px;padding:11px 14px 10px;margin:0 0 15px;background:linear-gradient(140deg,#f3f7ef,#fffdf5)}
        .logo{display:block;width:48px;height:48px;object-fit:contain;margin:0 auto 5px}
        .brand{color:#174833;font-size:14pt;font-weight:800;letter-spacing:1.5px}
        .sub{color:#718075;font-size:7pt;letter-spacing:1.5px;margin-top:2px}
        .title{color:#23372f;font-size:17pt;font-weight:800;letter-spacing:.5px;margin:9px 0 3px}
        .summary{color:#5d6d63;font-size:8pt}
        .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:11px 0 0;text-align:left}
        .stat{border:1px solid #dce5d9;border-radius:6px;padding:6px 8px;background:#fff}
        .stat b{display:block;color:#6c7d70;font-size:6.5pt;text-transform:uppercase;letter-spacing:.8px}
        .stat strong{display:block;color:#245b43;font-size:12pt;margin-top:1px}
        .scope{margin:7px 0 0;color:#69766d;font-size:7pt}
        .day-section{margin:13px 0 12px}
        .day-heading{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 9px;margin:0 0 8px;border-left:3px solid #b88a2b;background:#f2f6ef;color:#245b43;font-size:10pt;break-after:avoid}
        .day-heading small{color:#708074;font-size:7pt;font-weight:600}
        .entry{border:1px solid #cbd7ca;border-radius:7px;padding:9px 10px;margin:0 0 9px;break-inside:avoid;page-break-inside:avoid}
        .entry-top{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #e1e8df;padding-bottom:6px;margin-bottom:7px}
        .entry-no{color:#9a762d;font-size:6.3pt;letter-spacing:1px;font-weight:800}
        .entry h2{color:#1e4f3c;font-size:11pt;margin:2px 0 0}
        .entry-date{text-align:right;color:#285c45;font-size:8pt;font-weight:700;white-space:nowrap}
        .entry-date strong{display:block;color:#768278;font-size:7pt;margin-top:2px}
        .entry-meta{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-bottom:7px}
        .entry-meta div{min-width:0}.entry-meta b{display:block;color:#7b887d;font-size:6.3pt;text-transform:uppercase;letter-spacing:.7px;margin-bottom:1px}
        .entry-meta span{display:block;color:#34483d;font-size:8pt;overflow-wrap:anywhere}.entry-meta .wide{grid-column:1/-1}
        .work{background:#f0f5ed;border-radius:5px;padding:6px 8px;margin-top:5px}
        .work h3{font-size:8pt;color:#245b43;margin:0 0 3px}.work p{font-size:8pt;line-height:1.38;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
        .homework{background:#fbf6e8}.homework h3{color:#8b6824}
        .endnote{text-align:center;color:#859087;font-size:6.8pt;margin:14px 0 0;padding-top:6px;border-top:1px solid #e1e8df}
        @media screen{body{max-width:210mm;margin:18px auto;padding:12px;box-shadow:0 3px 18px rgba(20,40,25,.08)}.page-head,.entry{background:#fff}}
        @media print{html,body{background:#fff}.page-head{margin-top:0}.endnote{break-inside:avoid}}
      </style></head><body>
        <header class="page-head"><img class="logo" src="${escapeHtml(logoUrl)}" alt="EZEE VISION logo" onerror="this.style.display='none'"><div class="brand">EZEE VISION CHAMPUA</div><div class="sub">TEACHER WORKSPACE · PRIVATE ACADEMIC RECORDS</div><div class="title">DIGITAL TEACHING DIARY</div><div class="summary">Teacher: ${escapeHtml(user.email || '')} · Generated: ${escapeHtml(generated)}</div>
          <div class="stats"><div class="stat"><b>Lesson entries</b><strong>${rows.length}</strong></div><div class="stat"><b>Teaching days</b><strong>${new Set(rows.map(recordDateKey).filter((key) => key !== 'undated')).size}</strong></div><div class="stat"><b>Classes covered</b><strong>${classes}</strong></div></div>
          <p class="scope">Subjects: ${subjects} · Filter: ${escapeHtml(filterLabel)}</p>
        </header>
        ${daySections}<footer class="endnote">EZEE VISION CHAMPUA · Daily Teaching Diary · For the signed-in teacher's private academic records</footer>
      </body></html>`;

      if (window.AndroidBridge?.printHtml) {
        window.AndroidBridge.printHtml('EZEE VISION CHAMPUA – Digital Teaching Diary', html);
        toast('Opening the A4 diary print preview. Choose Save as PDF or a printer.');
      } else {
        browserPrintWindow.document.open();
        browserPrintWindow.document.write(html);
        browserPrintWindow.document.close();
        browserPrintWindow.onload = () => browserPrintWindow.print();
      }
    })().catch((error) => {
      browserPrintWindow?.close();
      console.error(error);
      toast(`Diary print failed: ${error.message || 'Please try again.'}`);
    });
  }
  // Keep complete history on the screen even when there are more than 300 records.
  installHistoryInterceptors();
  addPeriodField();
  setupMultiTopic();
  addHistoryControls();
  window.EVLessonTools = {
    loadAllRecords, exportCsv, printDiary,
    renderHistory: renderAllHistory,
    refreshFromCloud: () => loadAllRecords(false),
    getRecords: () => allRecords.map((record) => ({ ...record })),
    getTeacher: () => auth.currentUser || null
  };

  onAuthStateChanged(auth, async (user) => {
    currentUser = user || null;
    if (analyticsButton) analyticsButton.disabled = true;
    if (user) {
      await loadAllRecords();
      if (analyticsButton) analyticsButton.disabled = false;
      // A second sync catches a lesson saved while the auth state was resolving.
      setTimeout(() => loadAllRecords(), 1200);
    } else {
      allRecords = [];
      renderAllHistory();
      window.dispatchEvent(new CustomEvent('ezee:records-updated', { detail: { count: 0 } }));
    }
  });
  window.addEventListener('ezee:lesson-created', () => {
    setTimeout(() => { if (auth.currentUser) loadAllRecords(); }, 1200);
  });
  ['#historyButton', '#teacherHistory'].forEach((selector) => {
    $(selector)?.addEventListener('click', () => setTimeout(() => loadAllRecords(), 1200));
  });
})();
