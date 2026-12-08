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
    if (!select) return;

    const hint = $('#topicHint');
    const manualWrap = $('#manualTopicWrap');
    const manualInput = $('#manualTopic');
    const form = $('#lessonPlanForm');
    if (!hint || !form) return;

    const list = document.createElement('div');
    list.id = 'evTopicCheckboxList';
    list.className = 'ev-topic-checkbox-list';
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Select all topics covered in this lesson');
    list.hidden = true;

    const summary = document.createElement('small');
    summary.id = 'evTopicSelectionSummary';
    summary.className = 'ev-topic-selection-summary';
    summary.setAttribute('aria-live', 'polite');
    summary.textContent = 'No topics selected';
    summary.hidden = true;

    hint.insertAdjacentElement('afterend', list);
    list.insertAdjacentElement('afterend', summary);

    // Keep the original select as the single data source for the existing
    // lesson/message/Firebase code, but remove it from visual interaction.
    select.required = false;
    select.classList.add('ev-topic-source-select');
    select.setAttribute('aria-hidden', 'true');
    select.tabIndex = -1;

    const selectedOptionValues = () => Array.from(select.selectedOptions || []).map((option) => option.value);
    const topicOptions = () => Array.from(select.options).filter((option) => option.value.startsWith('topic_'));
    const manualOption = () => Array.from(select.options).find((option) => option.value === '__manual__');
    const validValues = () => Array.from(select.options).filter((option) => option.value.startsWith('topic_') || option.value === '__manual__');

    function updateSummary() {
      const selected = selectedOptionValues();
      const manualSelected = selected.includes('__manual__');
      const count = selected.filter((value) => value.startsWith('topic_')).length;
      summary.textContent = manualSelected
        ? ((manualInput?.value || '').trim() ? 'Manual topic added' : 'Enter your manual topic below')
        : count ? `${count} topic${count === 1 ? '' : 's'} selected` : 'No topics selected';
      summary.hidden = list.hidden;
      list.classList.toggle('has-selection-error', false);
    }

    function syncCheckboxes() {
      const selected = new Set(selectedOptionValues());
      list.querySelectorAll('input[data-topic-option]').forEach((input) => {
        input.checked = selected.has(input.value);
        input.closest('.ev-topic-checkbox-option')?.classList.toggle('is-selected', input.checked);
      });
      updateSummary();
    }

    function renderCheckboxes() {
      const options = validValues();
      const topicItems = options.filter((option) => option.value.startsWith('topic_'));
      const hasManual = options.some((option) => option.value === '__manual__');
      const signature = options.map((option) => `${option.value}\u0000${option.textContent}`).join('\u0001');
      if (list.dataset.signature !== signature) {
        list.dataset.signature = signature;
        list.replaceChildren();

        topicItems.forEach((option) => {
          const label = document.createElement('label');
          label.className = 'ev-topic-checkbox-option';
          const input = document.createElement('input');
          input.type = 'checkbox';
          input.className = 'ev-topic-checkbox';
          input.value = option.value;
          input.dataset.topicOption = 'true';
          const text = document.createElement('span');
          text.className = 'ev-topic-checkbox-text';
          text.textContent = option.textContent.trim();
          label.append(input, text);
          list.appendChild(label);
        });

        if (hasManual) {
          const label = document.createElement('label');
          label.className = 'ev-topic-checkbox-option ev-topic-manual-option';
          const input = document.createElement('input');
          input.type = 'checkbox';
          input.className = 'ev-topic-checkbox';
          input.value = '__manual__';
          input.dataset.topicOption = 'true';
          const text = document.createElement('span');
          text.className = 'ev-topic-checkbox-text';
          text.textContent = 'Add another topic manually';
          label.append(input, text);
          list.appendChild(label);
        }
      }
      syncCheckboxes();
    }

    function applyMode() {
      const topics = topicOptions();
      const manual = manualOption();
      const hasTopicList = topics.length > 0;

      // A real syllabus topic list is displayed as checkboxes. If no topic
      // list exists for this chapter, preserve the original manual-entry flow.
      select.multiple = hasTopicList;
      select.size = 1;
      select.required = false;
      select.classList.add('ev-topic-source-select');
      select.setAttribute('aria-hidden', 'true');
      select.tabIndex = -1;

      if (hasTopicList) {
        list.hidden = Boolean(select.disabled);
        renderCheckboxes();
      } else {
        list.hidden = true;
        summary.hidden = true;
        list.replaceChildren();
        list.dataset.signature = '';
        if (manual && select.value !== '__manual__' && !select.disabled) {
          select.multiple = false;
          select.value = '__manual__';
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      list.setAttribute('aria-disabled', String(Boolean(select.disabled)));
      list.querySelectorAll('input').forEach((input) => { input.disabled = Boolean(select.disabled); });
      updateSummary();
    }

    list.addEventListener('change', (event) => {
      const checkbox = event.target.closest('input[data-topic-option]');
      if (!checkbox) return;

      const options = Array.from(select.options);
      if (checkbox.value === '__manual__' && checkbox.checked) {
        select.multiple = false;
        options.forEach((option) => { option.selected = option.value === '__manual__'; });
      } else {
        select.multiple = true;
        const checked = new Set(Array.from(list.querySelectorAll('input[data-topic-option]:checked')).map((input) => input.value));
        options.forEach((option) => {
          option.selected = option.value !== '__manual__' && checked.has(option.value);
        });
      }

      // The original script listens to this event to update manual entry and
      // quick-starter text. Dispatch only once, after syncing the source select.
      select.dispatchEvent(new Event('change', { bubbles: true }));
      syncCheckboxes();
      if (manualInput && manualInput.value.trim()) updateSummary();
    });

    manualInput?.addEventListener('input', updateSummary);

    // If the form submits without a topic, stop it before the main submit
    // handler and point the teacher to the visible checkbox list.
    document.addEventListener('submit', (event) => {
      if (event.target !== form) return;
      const selected = Array.from(select.selectedOptions || []);
      const manual = selected.some((option) => option.value === '__manual__');
      pendingTopics = manual
        ? [String(manualInput?.value || '').trim()].filter(Boolean)
        : selected.filter((option) => option.value.startsWith('topic_')).map((option) => option.textContent.trim()).filter(Boolean);

      if (!manual && !pendingTopics.length && !select.disabled) {
        event.preventDefault();
        event.stopImmediatePropagation();
        list.classList.add('has-selection-error');
        summary.textContent = 'Please select at least one topic.';
        summary.hidden = false;
        list.querySelector('input[data-topic-option]')?.focus({ preventScroll: false });
        toast('Please select at least one topic before continuing.');
        pendingTopics = [];
        return;
      }

      if (!manual && pendingTopics.length) {
        const originalValues = selected.map((option) => option.value);
        const originalMultiple = select.multiple;
        const synthetic = new Option(pendingTopics.join(' • '), '__combined_topics__');
        select.multiple = false;
        Array.from(select.options).forEach((option) => { option.selected = false; });
        select.add(synthetic);
        synthetic.selected = true;

        // The original submit handler builds the WhatsApp message from this
        // temporary combined option. Restore the checkbox selection right after.
        setTimeout(() => {
          synthetic.remove();
          select.multiple = originalMultiple;
          Array.from(select.options).forEach((option) => { option.selected = originalValues.includes(option.value); });
          applyMode();
        }, 0);
      }
    }, true);

    // Attach all selected topics to the same lesson event consumed by Firebase.
    window.addEventListener('ezee:lesson-created', (event) => {
      if (!event.detail) return;
      const period = $('#planPeriod')?.value || '';
      event.detail.period = period;
      event.detail.topics = pendingTopics.length
        ? [...pendingTopics]
        : (event.detail.topic ? [event.detail.topic] : []);
      if (event.detail.topics.length) event.detail.topic = event.detail.topics.join(' • ');
      pendingTopics = [];
    }, true);

    const observer = new MutationObserver(applyMode);
    observer.observe(select, { childList: true });
    applyMode();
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

  function currentFilteredRecords() {
    const term = ($('#historySearch')?.value || '').trim().toLowerCase();
    const classValue = $('#historyClassFilter')?.value || '';
    const subjectValue = $('#historySubjectFilter')?.value || '';
    return allRecords.filter((record) => {
      const topicText = Array.isArray(record.topics) ? record.topics.join(' ') : (record.topic || '');
      const searchable = [record.classNumber, record.subject, record.chapter, topicText, record.lessonType, record.classwork, record.homework, record.period].join(' ').toLowerCase();
      return (!term || searchable.includes(term)) && (!classValue || String(record.classNumber).replace(/\D/g, '') === classValue) && (!subjectValue || record.subject === subjectValue);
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
    if (count) count.textContent = `${filtered.length} of ${allRecords.length} lessons · Full history`;
    if (!filtered.length) {
      list.innerHTML = '<div class="history-empty">No lesson records match these filters. Import a CSV or change the search.</div>';
      return;
    }
    list.innerHTML = filtered.map((record) => {
      const topics = Array.isArray(record.topics) && record.topics.length ? record.topics.join(' • ') : (record.topic || '—');
      const period = record.period ? ` · ${escapeHtml(record.period)}` : '';
      return `<article class="history-item" data-history-id="${escapeHtml(record.id)}">
        <div class="history-item-top"><h3>Class ${escapeHtml(record.classNumber)} · ${escapeHtml(record.subject)}</h3><time>${escapeHtml(record.dateLabel || '')}</time></div>
        <p class="history-meta">${escapeHtml(record.chapter || 'Chapter')} · ${escapeHtml(topics)}${period} · ${escapeHtml(record.classworkStatus || '')}</p>
        <p class="history-detail"><strong>Classwork:</strong> ${escapeHtml(record.classwork || '')}</p>
        <p class="history-detail"><strong>Homework:</strong> ${escapeHtml(record.homework || '')}</p>
        <div class="history-item-actions"><button class="secondary-action" type="button" data-copy-history="${escapeHtml(record.id)}">Copy Message</button><button class="secondary-action" type="button" data-delete-history="${escapeHtml(record.id)}">Delete</button></div>
      </article>`;
    }).join('');
  }

  function installHistoryInterceptors() {
    const refresh = $('#historyRefresh');
    refresh?.addEventListener('click', (event) => {
      event.preventDefault(); event.stopImmediatePropagation(); loadAllRecords(true);
    }, true);
    ['historySearch', 'historyClassFilter', 'historySubjectFilter'].forEach((id) => {
      const control = $(`#${id}`);
      const eventName = id === 'historySearch' ? 'input' : 'change';
      control?.addEventListener(eventName, (event) => {
        event.stopImmediatePropagation();
        renderAllHistory();
      }, true);
    });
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
    // Open a browser tab synchronously within the tap gesture; async Firestore
    // loading happens afterwards so Chrome does not block the print window.
    const browserPrintWindow = window.AndroidBridge?.printHtml ? null : window.open('', '_blank');
    (async () => {
      if (!allRecords.length) await loadAllRecords();
      const rows = currentFilteredRecords();
      if (!rows.length) { toast('There are no lesson records to print.'); return; }
      const generated = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
      const cards = rows.map((record, index) => {
        const topics = Array.isArray(record.topics) && record.topics.length ? record.topics.join(' • ') : (record.topic || '—');
        return `<article class="entry">
          <div class="entry-top"><div><span class="entry-no">RECORD ${String(index + 1).padStart(3, '0')}</span><h2>Class ${escapeHtml(record.classNumber)} · ${escapeHtml(record.subject)}</h2></div><div class="entry-date">${escapeHtml(record.dateLabel || '')}<strong>${escapeHtml(record.period || 'Period not recorded')}</strong></div></div>
          <div class="entry-meta"><div><b>Book / Part</b><span>${escapeHtml(record.bookPart || '—')}</span></div><div><b>Chapter</b><span>${escapeHtml(record.chapter || '—')}</span></div><div class="wide"><b>Topic(s) covered</b><span>${escapeHtml(topics)}</span></div><div><b>Lesson type</b><span>${escapeHtml(record.lessonType || '—')}</span></div><div><b>Classwork status</b><span>${escapeHtml(record.classworkStatus || '—')}</span></div></div>
          <section class="work"><h3>✓ Classwork</h3><p>${escapeHtml(record.classwork || '—')}</p></section>
          <section class="work homework"><h3>✎ Homework</h3><p>${escapeHtml(record.homework || '—')}</p></section>
          <div class="entry-foot"><span>Teacher: ${escapeHtml(record.teacherEmail || user.email || '')}</span><span>EZEE VISION CHAMPUA · Academic Diary</span></div>
        </article>`;
      }).join('');
      const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EZEE VISION CHAMPUA – Lesson Diary</title><style>
        @page{size:A4 portrait;margin:12mm}
        *{box-sizing:border-box}body{margin:0;color:#183e33;font-family:Georgia,'Times New Roman',serif;background:#fff;font-size:10.5pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        .page-head{text-align:center;border:2px solid #1c5745;outline:1px solid #d3aa4a;outline-offset:4px;padding:12px 16px;margin:2px 4px 20px}
        .logo{width:58px;height:58px;object-fit:contain;display:block;margin:0 auto 6px}.brand{font-size:16pt;font-weight:700;letter-spacing:2px;margin:2px}.sub{font-size:8pt;letter-spacing:2px;color:#64736b;margin:3px}.title{font-size:18pt;margin:12px 0 4px}.summary{font-size:8.5pt;color:#596b62}
        .entry{border:1px solid #9aaea0;border-left:4px solid #1c5745;border-radius:7px;padding:10px 12px;margin:0 0 12px;break-inside:avoid;page-break-inside:avoid}
        .entry-top{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid #d7dfd6;padding-bottom:7px;margin-bottom:8px}.entry-no{font-size:7pt;letter-spacing:1.6px;color:#9b7934}.entry h2{font-size:13pt;margin:3px 0}.entry-date{text-align:right;font-size:9pt;white-space:nowrap}.entry-date strong{display:block;color:#1d654e;font-size:9pt;margin-top:3px}
        .entry-meta{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-bottom:8px}.entry-meta div{min-width:0}.entry-meta b{display:block;text-transform:uppercase;letter-spacing:1px;font-size:7pt;color:#7a887f;margin-bottom:2px}.entry-meta span{display:block;font-size:9pt;overflow-wrap:anywhere}.entry-meta .wide{grid-column:1/-1}
        .work{background:#f1f6ef;border-radius:5px;padding:7px 9px;margin-top:6px}.work h3{font-size:9pt;margin:0 0 3px;color:#1d654e}.work p{font-size:9pt;line-height:1.38;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.homework{background:#fbf6e9}.homework h3{color:#8b6a27}
        .entry-foot{border-top:1px dashed #c4cec4;margin-top:8px;padding-top:5px;display:flex;justify-content:space-between;gap:8px;font-size:7pt;color:#758078}.endnote{text-align:center;color:#7a887f;font-size:8pt;margin:16px 0 4px}
        @media screen{body{max-width:210mm;margin:18px auto;padding:12px;background:#eef1eb}.page-head,.entry{background:#fff;box-shadow:0 2px 9px #1a3c3010}}
      </style></head><body>
        <header class="page-head"><img class="logo" src="https://lessonplanportal.vercel.app/assets/ev-logo.png" alt="EV Logo"><div class="brand">EZEE VISION CHAMPUA</div><div class="sub">TEACHER WORKSPACE · ACADEMIC RECORDS</div><div class="title">DAILY TEACHING DIARY</div><div class="summary">Teacher: ${escapeHtml(user.email || '')} · ${rows.length} lesson record(s) · Generated: ${escapeHtml(generated)}</div></header>
        ${cards}<footer class="endnote">This diary is generated automatically from the teacher's private lesson records.</footer>
      </body></html>`;

      if (window.AndroidBridge?.printHtml) {
        window.AndroidBridge.printHtml('EZEE VISION CHAMPUA – Daily Teaching Diary', html);
        toast('Opening Android A4 print preview. Choose Save as PDF or a printer.');
      } else {
        if (!browserPrintWindow) { toast('Allow pop-ups to open the A4 print preview.'); return; }
        browserPrintWindow.document.open(); browserPrintWindow.document.write(html); browserPrintWindow.document.close();
        browserPrintWindow.onload = () => browserPrintWindow.print();
      }
    })();
  }

  // Keep complete history on the screen even when there are more than 300 records.
  installHistoryInterceptors();
  addPeriodField();
  setupMultiTopic();
  addHistoryControls();
  onAuthStateChanged(auth, (user) => {
    currentUser = user || null;
    if (user) {
      loadAllRecords();
      // Existing cloud module still renders its legacy list after a 300-row query;
      // refresh the complete list once that first render has finished.
      setTimeout(() => loadAllRecords(), 1200);
    } else {
      allRecords = [];
      renderAllHistory();
    }
  });
  window.addEventListener('ezee:lesson-created', () => {
    setTimeout(() => { if (auth.currentUser) loadAllRecords(); }, 1200);
  });
  ['#historyButton', '#teacherHistory'].forEach((selector) => {
    $(selector)?.addEventListener('click', () => setTimeout(() => loadAllRecords(), 1200));
  });
  window.EVLessonTools = { loadAllRecords, exportCsv, printDiary };
})();
