/* EZEE VISION CHAMPUA — Attendance Workspace
 * Four-screen app navigation + Firebase-backed class/batch attendance.
 * Daily records store ID/name snapshots so past reports survive student removal.
 */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const screens = {
    home: $('#home'),
    attendance: $('#attendanceScreen'),
    homework: $('#homeworkScreen'),
    teacher: $('#teacherPortalScreen')
  };
  const tabButtons = $$('[data-app-tab]');
  const studentDialog = $('#attendanceStudentDialog');
  const studentForm = $('#attendanceStudentForm');
  const rosterImportButton = $('#attendanceImportRoster');
  const rosterImportStatus = $('#attendanceRosterImportStatus');
  const printSheet = $('#attendancePrintSheet');
  const CLASSES = ['4', '5', '6', '7', '8', '9', '10'];
  const BATCHES = ['Morning', 'Evening'];
  const STATUSES = ['Present', 'Absent', 'Leave', 'Late'];

  const state = {
    screen: 'home',
    panel: 'students',
    user: null,
    attendanceAllowed: false,
    unsubscribeStudents: null,
    unsubscribeDays: null,
    syncUid: '',
    remoteUpdatePending: false,
    cloudReady: false,
    configured: false,
    students: [],
    days: [],
    statuses: new Map(),
    currentRecord: null,
    dirty: false,
    busy: false,
    editingStudentId: null,
    classNumber: '4',
    batch: 'Evening',
    dateKey: todayKey(),
    reportMonth: monthKey(),
    selectedReportStudent: '',
    loadedForUid: '',
    loadedAt: 0
  };

  const els = {
    attendanceLoginRequired: $('#attendanceLoginRequired'),
    attendanceWorkspace: $('#attendanceWorkspace'),
    attendanceAuthState: $('#attendanceAuthState'),
    attendanceAuthText: $('#attendanceAuthText'),
    classSelect: $('#attendanceClass'),
    batchSelect: $('#attendanceBatch'),
    dateSelect: $('#attendanceDate'),
    studentList: $('#attendanceStudentList'),
    registerSummary: $('#attendanceRegisterSummary'),
    dailyList: $('#attendanceDailyList'),
    dailySubheading: $('#attendanceDailySubheading'),
    dailyDateLabel: $('#attendanceDailyDateLabel'),
    markingProgress: $('#attendanceMarkingProgress'),
    statusSummary: $('#attendanceStatusSummary'),
    saveHint: $('#attendanceSaveHint'),
    saveDay: $('#attendanceSaveDay'),
    deleteDay: $('#attendanceDeleteDay'),
    markAllPresent: $('#attendanceMarkAllPresent'),
    printAbsentees: $('#attendancePrintAbsentees'),
    shareAbsentees: $('#attendanceShareAbsentees'),
    reportMonth: $('#attendanceReportMonth'),
    reportStudent: $('#attendanceReportStudent'),
    confirmDialog: $('#attendanceConfirmDialog'),
    confirmTitle: $('#attendanceConfirmTitle'),
    confirmMessage: $('#attendanceConfirmMessage'),
    confirmCancel: $('#attendanceConfirmCancel'),
    confirmAccept: $('#attendanceConfirmAccept'),
    monthSummary: $('#attendanceMonthSummary'),
    studentReport: $('#attendanceStudentReport'),
    exportMonth: $('#attendanceExportMonth'),
    printMonth: $('#attendancePrintMonth'),
    exportStudent: $('#attendanceExportStudent'),
    printStudent: $('#attendancePrintStudent'),
    studentId: $('#attendanceStudentId'),
    studentName: $('#attendanceStudentName'),
    studentClass: $('#attendanceStudentClass'),
    studentBatch: $('#attendanceStudentBatch'),
    studentDialogTitle: $('#attendanceStudentDialogTitle'),
    studentFormMessage: $('#attendanceStudentFormMessage'),
    studentSave: $('#attendanceStudentSave')
  };

  function todayKey() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function monthKey() { return todayKey().slice(0, 7); }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
  }

  function notify(message, isError = false) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle('is-error', isError);
    toast.classList.add('show');
    window.clearTimeout(window.__evAttendanceToast);
    window.__evAttendanceToast = window.setTimeout(() => {
      toast.classList.remove('show', 'is-error');
    }, 4200);
  }

  function showScreen(name, options = {}) {
    if (!screens[name]) return false;
    state.screen = name;
    Object.entries(screens).forEach(([screenName, node]) => {
      if (!node) return;
      const active = screenName === name;
      node.hidden = !active;
      node.classList.toggle('is-active', active);
      node.setAttribute('aria-hidden', String(!active));
    });
    tabButtons.forEach((button) => {
      const active = button.dataset.appTab === name;
      button.classList.toggle('is-active', active);
      if (active) {
        button.setAttribute('aria-current', 'page');
        button.removeAttribute('aria-pressed');
      } else {
        button.removeAttribute('aria-current');
        button.setAttribute('aria-pressed', 'false');
      }
    });
    if (options.scroll !== false) window.scrollTo({ top: 0, behavior: 'auto' });
    if (name === 'attendance') {
      if (state.user && state.attendanceAllowed && (state.loadedForUid !== state.user.uid || Date.now() - state.loadedAt > 120000)) loadAttendanceData().catch((error) => notify(error.message || 'Could not load attendance data.', true));
      else renderLoginState();
    }
    if (name === 'homework') window.EVHomework?.render();
    return true;
  }

  function setAttendancePanel(panel) {
    if (!['students', 'daily', 'reports'].includes(panel)) return;
    state.panel = panel;
    $$('[data-attendance-panel]').forEach((button) => {
      const active = button.dataset.attendancePanel === panel;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $$('[data-attendance-section]').forEach((section) => {
      const active = section.dataset.attendanceSection === panel;
      section.hidden = !active;
      section.classList.toggle('is-active', active);
    });
    if (panel === 'students') renderStudents();
    if (panel === 'daily') renderDailyAttendance();
    if (panel === 'reports') renderReports();
  }

  function allowedBatches(classNumber) {
    return ['6', '10'].includes(String(classNumber)) ? ['Morning', 'Evening'] : ['Evening'];
  }

  function syncBatchOptions(select, classNumber, preferredBatch = 'Evening') {
    if (!select) return;
    const available = allowedBatches(classNumber);
    const selected = available.includes(preferredBatch) ? preferredBatch : 'Evening';
    select.innerHTML = available.map((batch) => `<option value="${batch}">${batch} Batch</option>`).join('');
    select.value = selected;
  }

  function updateContextFromControls() {
    state.classNumber = els.classSelect?.value || '4';
    state.batch = els.batchSelect?.value || 'Evening';
    state.dateKey = els.dateSelect?.value || todayKey();
    state.reportMonth = els.reportMonth?.value || monthKey();
  }

  function activeStudents() {
    return state.students
      .filter((student) => student.active !== false
        && String(student.classNumber) === state.classNumber
        && student.batch === state.batch)
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' }));
  }

  function currentDayRecord() {
    return state.days
      .filter((day) => day.dateKey === state.dateKey
        && String(day.classNumber) === state.classNumber
        && day.batch === state.batch)
      .sort((a, b) => String(b.updatedAtClient || b.createdAtClient || '').localeCompare(String(a.updatedAtClient || a.createdAtClient || '')))[0] || null;
  }

  function makeDayDocumentId() {
    const existing = currentDayRecord();
    if (existing?.id) return existing.id; // Preserve and continue editing a legacy teacher-owned sheet without deleting it.
    return `att_${state.dateKey}_c${state.classNumber}_${state.batch.toLowerCase()}`;
  }

  function updateAuthState() {
    const loggedIn = Boolean(state.user && state.attendanceAllowed);
    if (els.attendanceAuthState) {
      els.attendanceAuthState.classList.toggle('is-online', loggedIn);
      els.attendanceAuthState.classList.toggle('is-error', state.cloudReady && !state.configured);
    }
    if (els.attendanceAuthText) {
      els.attendanceAuthText.textContent = loggedIn
        ? `Shared institute access · ${state.user.email || 'Teacher account'}`
        : (state.user ? 'Signed in, but this email is not approved for shared Attendance' : (state.configured ? 'Teacher sign-in required' : 'Firebase setup required'));
    }
    renderLoginState();
  }

  function renderLoginState() {
    const loggedIn = Boolean(state.user && state.attendanceAllowed);
    if (els.attendanceLoginRequired) {
      els.attendanceLoginRequired.hidden = loggedIn;
      const heading = els.attendanceLoginRequired.querySelector('h2');
      const message = els.attendanceLoginRequired.querySelector('p');
      if (state.user && !state.attendanceAllowed) {
        if (heading) heading.textContent = 'Attendance access not enabled';
        if (message) message.textContent = `You are signed in as ${state.user.email || 'this account'}, but this email is not on the approved shared Attendance list. Ask the administrator to authorise it.`;
      } else {
        if (heading) heading.textContent = 'Teacher sign-in required';
        if (message) message.textContent = 'Sign in with an approved teacher email to access the shared institute Attendance register.';
      }
    }
    if (els.attendanceWorkspace) els.attendanceWorkspace.hidden = !loggedIn;
  }

  function stopAttendanceRealtimeSync() {
    state.unsubscribeStudents?.();
    state.unsubscribeDays?.();
    state.unsubscribeStudents = null;
    state.unsubscribeDays = null;
    state.syncUid = '';
  }

  function startAttendanceRealtimeSync() {
    const cloud = window.EVCloud;
    if (!state.user || !state.attendanceAllowed || !cloud?.configured) return;
    if (state.syncUid === state.user.uid && state.unsubscribeStudents && state.unsubscribeDays) return;
    stopAttendanceRealtimeSync();
    state.syncUid = state.user.uid;
    state.unsubscribeStudents = cloud.listenAttendanceStudents((students) => {
      state.students = Array.isArray(students) ? students : [];
      if (!state.dirty) loadCurrentDayIntoState();
      renderStudents();
      renderDailyAttendance();
      renderReports();
    }, (error) => notify(friendlyError(error), true));
    state.unsubscribeDays = cloud.listenAttendanceDays((days) => {
      const previousVersion = String(state.currentRecord?.updatedAtClient || '');
      state.days = Array.isArray(days) ? days : [];
      const latest = currentDayRecord();
      if (!state.dirty) {
        state.currentRecord = latest;
        loadCurrentDayIntoState();
      } else if (latest && String(latest.updatedAtClient || '') !== previousVersion) {
        state.remoteUpdatePending = true;
      }
      renderDailyAttendance();
      renderReports();
    }, (error) => notify(friendlyError(error), true));
  }

  async function loadAttendanceData() {
    const cloud = window.EVCloud;
    if (!state.user || !state.attendanceAllowed || !cloud?.configured) {
      renderLoginState();
      return;
    }
    const [students, days] = await Promise.all([
      cloud.listAttendanceStudents(),
      cloud.listAttendanceDays()
    ]);
    state.students = Array.isArray(students) ? students : [];
    state.days = Array.isArray(days) ? days : [];
    state.loadedForUid = state.user.uid;
    state.loadedAt = Date.now();
    if (!state.dirty) loadCurrentDayIntoState();
    renderStudents();
    renderDailyAttendance();
    renderReports();
  }

  function loadCurrentDayIntoState() {
    const existing = currentDayRecord();
    state.currentRecord = existing;
    state.statuses = new Map();
    const entries = Array.isArray(existing?.entries) ? existing.entries : [];
    const students = activeStudents();
    students.forEach((student) => {
      const saved = entries.find((entry) => (entry.studentRef && entry.studentRef === student.id)
        || (!entry.studentRef && String(entry.studentId) === String(student.studentId)));
      state.statuses.set(student.id, saved
        ? { status: saved.status || '', lateMinutes: saved.status === 'Late' ? Math.max(1, Number(saved.lateMinutes || 5)) : 0 }
        : { status: '', lateMinutes: 0 });
    });
    state.dirty = false;
  }

  function renderStudents() {
    if (!els.studentList || !els.registerSummary) return;
    if (!state.user || !state.attendanceAllowed) {
      els.registerSummary.textContent = 'Approved teacher access is required.';
      els.studentList.innerHTML = '<div class="attendance-empty-state">Sign in with an approved institute teacher email to view the shared student register.</div>'; 
      return;
    }
    const students = activeStudents();
    els.registerSummary.textContent = `Class ${state.classNumber} · ${state.batch} Batch · ${students.length} active student${students.length === 1 ? '' : 's'}`;
    if (!students.length) {
      els.studentList.innerHTML = '<div class="attendance-empty-state">No students have been added to this class and batch yet. Use “Add Student” to update the shared institute register.</div>';
      return;
    }
    els.studentList.innerHTML = students.map((student, index) => `
      <article class="attendance-student-card" data-student-card="${escapeHtml(student.id)}">
        <div class="attendance-student-identity">
          <strong>${index + 1}. ${escapeHtml(student.name)}</strong>
          <small>Student ID: ${escapeHtml(student.studentId)} · Class ${escapeHtml(student.classNumber)} · ${escapeHtml(student.batch)} Batch</small>
        </div>
        <div class="attendance-student-actions">
          <button type="button" class="attendance-mini-button" data-edit-student="${escapeHtml(student.id)}">Edit</button>
          <details class="attendance-more-menu"><summary aria-label="More student actions" title="More actions">•••</summary><div class="attendance-more-menu-popover"><button type="button" data-delete-student="${escapeHtml(student.id)}">Delete Student</button></div></details>
        </div>
      </article>`).join('');
  }

  function statusCounts(entries) {
    const counts = { Present: 0, Absent: 0, Leave: 0, Late: 0 };
    entries.forEach((entry) => { if (counts[entry.status] !== undefined) counts[entry.status] += 1; });
    return counts;
  }

  function renderStatusSummary(counts) {
    if (!els.statusSummary) return;
    els.statusSummary.innerHTML = [
      ['Present', counts.Present, 'present'],
      ['Absent', counts.Absent, 'absent'],
      ['Leave', counts.Leave, 'leave'],
      ['Late', counts.Late, 'late']
    ].map(([label, count, kind]) => `<span class="attendance-count-pill" data-count-type="${kind}">${label} <strong>${count}</strong></span>`).join('');
  }

  function allDailyEntries() {
    return activeStudents().map((student) => {
      const value = state.statuses.get(student.id) || { status: '', lateMinutes: 0 };
      return {
        studentRef: student.id,
        studentId: String(student.studentId || ''),
        name: String(student.name || ''),
        status: value.status,
        lateMinutes: value.status === 'Late' ? Number(value.lateMinutes || 0) : 0
      };
    });
  }

  function renderDailyAttendance() {
    if (!els.dailyList) return;
    if (!state.user) {
      els.dailyList.innerHTML = '<div class="attendance-empty-state">Sign in to mark attendance.</div>';
      return;
    }
    const students = activeStudents();
    const savedForDate = state.currentRecord || currentDayRecord();
    if (els.dailyDateLabel) els.dailyDateLabel.textContent = formatDate(state.dateKey);
    if (els.dailySubheading) els.dailySubheading.textContent = `Class ${state.classNumber} · ${state.batch} Batch · Mark each student below.`;
    if (!students.length) {
      els.dailyList.innerHTML = '<div class="attendance-empty-state">No students found for this class and batch. Add students in the Student Register first.</div>';
    } else {
      els.dailyList.innerHTML = students.map((student, index) => {
        const current = state.statuses.get(student.id) || { status: '', lateMinutes: 0 };
        const status = current.status;
        return `
          <article class="attendance-daily-card" data-attendance-card="${escapeHtml(student.id)}">
            <div class="attendance-daily-card-top">
              <div class="attendance-student-identity"><strong>${index + 1}. ${escapeHtml(student.name)}</strong><small>ID: ${escapeHtml(student.studentId)}</small></div>
              <span class="attendance-status-current" data-current-status="${escapeHtml(student.id)}" data-status="${escapeHtml(status)}">${status ? escapeHtml(status) : 'Not marked'}</span>
            </div>
            <div class="attendance-status-buttons" role="group" aria-label="Attendance status for ${escapeHtml(student.name)}">
              ${STATUSES.map((option) => `<button type="button" class="attendance-status-button" data-mark-status="${option}" data-student-ref="${escapeHtml(student.id)}" aria-pressed="${status === option}">${option}</button>`).join('')}
            </div>
            <label class="attendance-late-minutes" data-late-wrap="${escapeHtml(student.id)}" ${status === 'Late' ? '' : 'hidden'}>
              Late by (minutes)
              <input type="number" min="1" max="240" step="1" value="${status === 'Late' ? Math.max(1, Number(current.lateMinutes || 5)) : 5}" data-late-minutes="${escapeHtml(student.id)}" inputmode="numeric" aria-label="Late minutes for ${escapeHtml(student.name)}">
            </label>
          </article>`;
      }).join('');
    }

    const entries = allDailyEntries();
    const marked = entries.filter((entry) => STATUSES.includes(entry.status));
    const counts = statusCounts(marked);
    if (els.markingProgress) els.markingProgress.textContent = `${marked.length} of ${entries.length} students marked`;
    renderStatusSummary(counts);
    const lateValid = entries.filter((entry) => entry.status === 'Late').every((entry) => Number.isInteger(entry.lateMinutes) && entry.lateMinutes >= 1 && entry.lateMinutes <= 240);
    const complete = entries.length > 0 && marked.length === entries.length && lateValid;
    if (els.saveDay) els.saveDay.disabled = !complete || state.busy;
    if (els.deleteDay) {
      els.deleteDay.hidden = !savedForDate;
      els.deleteDay.disabled = !savedForDate || state.busy || state.dirty;
      els.deleteDay.textContent = state.busy ? 'Please wait…' : 'Delete Saved Attendance';
    }
    if (els.saveHint) {
      if (!entries.length) els.saveHint.textContent = 'Add students before marking attendance.';
      else if (marked.length !== entries.length) els.saveHint.textContent = `${entries.length - marked.length} student${entries.length - marked.length === 1 ? '' : 's'} still need a status.`;
      else if (!lateValid) els.saveHint.textContent = 'Enter valid late minutes (1–240) for every student marked Late.';
      else els.saveHint.textContent = state.dirty ? 'Changes are not saved yet.' : (savedForDate ? 'Attendance saved. You can edit statuses and save again.' : 'All students marked. Save the daily attendance to keep the record.');
    }
    if (els.printAbsentees) els.printAbsentees.disabled = !savedForDate || state.dirty || state.busy;
    if (els.shareAbsentees) els.shareAbsentees.disabled = !savedForDate || state.dirty || state.busy;
    if (els.markAllPresent) els.markAllPresent.disabled = !entries.length || state.busy;
  }

  function openStudentDialog(student = null) {
    if (!studentForm || !studentDialog) return;
    state.editingStudentId = student?.id || null;
    if (els.studentDialogTitle) els.studentDialogTitle.textContent = student ? 'Edit Student' : 'Add Student';
    if (els.studentSave) els.studentSave.textContent = student ? 'Update Student' : 'Save Student';
    if (els.studentId) els.studentId.value = student?.studentId || '';
    if (els.studentName) els.studentName.value = student?.name || '';
    if (els.studentClass) els.studentClass.value = String(student?.classNumber || state.classNumber);
    syncBatchOptions(els.studentBatch, els.studentClass?.value || state.classNumber, student?.batch || state.batch);
    if (els.studentFormMessage) { els.studentFormMessage.hidden = true; els.studentFormMessage.textContent = ''; }
    if (!studentDialog.open) studentDialog.showModal();
    window.setTimeout(() => els.studentId?.focus({ preventScroll: true }), 80);
  }

  function closeStudentDialog() {
    if (studentDialog?.open) studentDialog.close();
    state.editingStudentId = null;
    studentForm?.reset();
  }

  function setStudentFormError(message) {
    if (!els.studentFormMessage) return;
    els.studentFormMessage.textContent = message;
    els.studentFormMessage.hidden = !message;
  }

  async function saveStudent(event) {
    event.preventDefault();
    if (!state.user || !state.attendanceAllowed || !window.EVCloud?.configured) {
      setStudentFormError('Sign in with an approved teacher email first.');
      return;
    }
    const studentId = els.studentId?.value.trim() || '';
    const name = (els.studentName?.value || '').trim().replace(/\s+/g, ' ');
    const classNumber = els.studentClass?.value || '';
    const batch = els.studentBatch?.value || '';
    if (!studentId || !name) { setStudentFormError('Student ID and Student Name are required.'); return; }
    if (!CLASSES.includes(classNumber) || !allowedBatches(classNumber).includes(batch)) { setStudentFormError('Choose a valid batch for the selected class. Morning is available only for Classes 6 and 10.'); return; }
    if (!state.editingStudentId && String(classNumber) === state.classNumber && batch === state.batch && activeStudents().length >= 300) {
      setStudentFormError('This class and batch has reached the 300-student limit for one daily attendance sheet.');
      return;
    }
    const duplicate = state.students.find((student) => student.active !== false
      && student.id !== state.editingStudentId
      && String(student.studentId).trim().toLowerCase() === studentId.toLowerCase());
    if (duplicate) { setStudentFormError(`Student ID ${studentId} is already registered in Class ${duplicate.classNumber} · ${duplicate.batch} Batch. Student IDs must be unique across the institute.`); return; }

    const payload = { studentId, name, classNumber, batch };
    const wasEditing = Boolean(state.editingStudentId);
    const originalText = els.studentSave?.textContent || 'Save Student';
    if (els.studentSave) { els.studentSave.disabled = true; els.studentSave.textContent = state.editingStudentId ? 'Updating…' : 'Saving…'; }
    setStudentFormError('');
    try {
      if (state.editingStudentId) await window.EVCloud.updateAttendanceStudent(state.editingStudentId, payload);
      else await window.EVCloud.addAttendanceStudent(payload);
      closeStudentDialog();
      await loadAttendanceData();
      notify(wasEditing ? 'Student updated successfully.' : 'Student added successfully.');
    } catch (error) {
      setStudentFormError(friendlyError(error));
    } finally {
      if (els.studentSave) { els.studentSave.disabled = false; els.studentSave.textContent = originalText; }
    }
  }

  let confirmResolver = null;
  function askConfirmation(title, message, actionLabel = 'Confirm') {
    if (!els.confirmDialog) return Promise.resolve(false);
    if (els.confirmTitle) els.confirmTitle.textContent = title;
    if (els.confirmMessage) els.confirmMessage.textContent = message;
    if (els.confirmAccept) els.confirmAccept.textContent = actionLabel;
    if (els.confirmDialog.open) els.confirmDialog.close();
    return new Promise((resolve) => {
      confirmResolver = resolve;
      els.confirmDialog.showModal();
    });
  }
  function finishConfirmation(accepted, closeDialog = true) {
    const resolve = confirmResolver;
    confirmResolver = null;
    if (closeDialog && els.confirmDialog?.open) els.confirmDialog.close();
    if (resolve) resolve(Boolean(accepted));
  }
  // Shared confirmation dialog for adjacent modules such as Homework Tracker.
  window.EVAppConfirm = Object.freeze({ ask: askConfirmation });

  async function importSuppliedRoster() {
    const roster = Array.isArray(window.EVAttendanceRoster?.entries) ? window.EVAttendanceRoster.entries : [];
    const pendingCount = Array.isArray(window.EVAttendanceRoster?.pendingClass8) ? window.EVAttendanceRoster.pendingClass8.length : 0;
    if (!state.user || !state.attendanceAllowed || !window.EVCloud?.configured) {
      notify('Sign in with an approved teacher email before importing the student list.', true);
      showScreen('teacher');
      return;
    }
    if (!roster.length) {
      notify('The supplied student list is not available in this release.', true);
      return;
    }
    const approved = await askConfirmation(
      'Import Supplied Student List',
      `Add ${roster.length} verified students to their classes, all in Evening Batch? Student ID is unique across the entire institute. Existing IDs will be kept and skipped; duplicate register records will be cleaned up. No attendance statuses will be created.`,
      'Import Students'
    );
    if (!approved) return;

    const button = rosterImportButton;
    if (button) { button.disabled = true; button.textContent = 'Preparing…'; }
    if (rosterImportStatus) rosterImportStatus.textContent = 'Checking existing student records…';
    let imported = 0;
    let skipped = 0;
    let failed = 0;
    try {
      const cleanup = await window.EVCloud.deduplicateAttendanceStudents();
      const existing = await window.EVCloud.listAttendanceStudents();
      const normalizeId = (student) => String(student.studentId || '').trim().toLowerCase();
      const existingIds = new Set((Array.isArray(existing) ? existing : []).map(normalizeId));
      const pending = roster.filter((student) => {
        const id = normalizeId(student);
        if (existingIds.has(id)) { skipped += 1; return false; }
        existingIds.add(id);
        return true;
      });
      if (!pending.length) {
        if (rosterImportStatus) rosterImportStatus.textContent = `All ${roster.length} verified roster IDs are already present. Removed duplicate register records: ${cleanup.removed}. ${pendingCount ? `${pendingCount} Class 8 IDs still need a clearer source photo.` : ''}`;
        notify(`No new students needed importing. Existing IDs were skipped; ${cleanup.removed} duplicate register records cleaned up.`);
        return;
      }
      const chunkSize = 8;
      for (let offset = 0; offset < pending.length; offset += chunkSize) {
        const chunk = pending.slice(offset, offset + chunkSize);
        if (button) button.textContent = `Importing ${Math.min(offset + chunk.length, pending.length)} / ${pending.length}…`;
        if (rosterImportStatus) rosterImportStatus.textContent = `Importing verified student records… ${imported} of ${pending.length} completed.`;
        const results = await Promise.all(chunk.map(async (student) => {
          try {
            await window.EVCloud.addAttendanceStudent(student);
            return { ok: true };
          } catch (error) {
            return { ok: false, error };
          }
        }));
        const errors = results.filter((result) => !result.ok);
        imported += results.filter((result) => result.ok).length;
        if (errors.length) {
          failed += errors.length;
          break;
        }
      }
      await loadAttendanceData();
      const class8Note = pendingCount ? ` Class 8: ${pendingCount} students are held back until their cropped Student IDs can be verified.` : '';
      const resultText = `Imported ${imported}; skipped existing IDs ${skipped}; removed duplicate register records ${cleanup.removed}; failed ${failed}.${class8Note}`;
      if (rosterImportStatus) rosterImportStatus.textContent = resultText;
      if (failed) notify(`Import stopped after an error. ${imported} added; ${failed} failed. Check Firebase rules/network and retry.`, true);
      else notify(`Student list checked successfully. ${imported} new students added; ${skipped} existing IDs skipped; ${cleanup.removed} duplicate register records removed.${class8Note}`);
    } catch (error) {
      const message = friendlyError(error);
      if (rosterImportStatus) rosterImportStatus.textContent = `Import could not complete: ${message}`;
      notify(message, true);
    } finally {
      if (button) { button.disabled = false; button.textContent = 'Import Supplied Student List'; }
    }
  }

  async function deleteStudent(studentId) {
    const student = state.students.find((item) => item.id === studentId);
    if (!student) return;
    const approved = await askConfirmation('Delete Student', `Remove ${student.name} (ID: ${student.studentId}) from the active register? Previously saved attendance records will remain available in monthly reports.`, 'Delete Student');
    if (!approved) return;
    try {
      await window.EVCloud.deleteAttendanceStudent(studentId);
      state.students = state.students.filter((item) => item.id !== studentId);
      loadCurrentDayIntoState();
      renderStudents();
      renderDailyAttendance();
      renderReports();
      notify('Student removed from the register. Past attendance records are preserved.');
    } catch (error) {
      notify(friendlyError(error), true);
    }
  }

  function markStudent(studentRef, status) {
    if (!STATUSES.includes(status)) return;
    const current = state.statuses.get(studentRef) || { status: '', lateMinutes: 0 };
    state.statuses.set(studentRef, {
      status,
      lateMinutes: status === 'Late' ? Math.max(1, Number(current.lateMinutes || 5)) : 0
    });
    state.dirty = true;
    renderDailyAttendance();
  }

  async function saveDailyAttendance() {
    if (!state.user || !state.attendanceAllowed || !window.EVCloud?.configured) { notify('Sign in with an approved teacher email before saving attendance.', true); return; }
    const students = activeStudents();
    const activeEntries = allDailyEntries();
    if (!students.length || activeEntries.some((entry) => !STATUSES.includes(entry.status))) {
      notify('Mark every student as Present, Absent, Leave or Late before saving.', true);
      return;
    }
    if (activeEntries.some((entry) => entry.status === 'Late' && !(Number.isInteger(entry.lateMinutes) && entry.lateMinutes >= 1 && entry.lateMinutes <= 240))) {
      notify('Enter late minutes between 1 and 240 for each Late student.', true);
      return;
    }

    const activeRefs = new Set(activeEntries.map((entry) => entry.studentRef));
    const previousEntries = Array.isArray(state.currentRecord?.entries) ? state.currentRecord.entries : [];
    const preservedHistoricalEntries = previousEntries.filter((entry) => entry.studentRef && !activeRefs.has(entry.studentRef));
    const entries = [...activeEntries, ...preservedHistoricalEntries];
    if (entries.length > 300) {
      notify('This attendance record exceeds the 300-entry Firestore safety limit. Review archived student history before saving.', true);
      return;
    }
    const payload = {
      id: makeDayDocumentId(),
      expectedUpdatedAtClient: state.currentRecord?.updatedAtClient || '',
      dateKey: state.dateKey,
      classNumber: state.classNumber,
      batch: state.batch,
      entries,
      statusCounts: statusCounts(activeEntries),
      studentCountAtSave: activeEntries.length,
      schemaVersion: 1
    };
    state.busy = true;
    renderDailyAttendance();
    try {
      const saved = await window.EVCloud.saveAttendanceDay(payload);
      state.days = state.days.filter((day) => day.id !== saved.id).concat(saved);
      state.currentRecord = saved;
      state.dirty = false;
      state.remoteUpdatePending = false;
      notify('Attendance saved to the shared institute register. All approved teachers can see the update.');
      renderDailyAttendance();
      renderReports();
    } catch (error) {
      notify(friendlyError(error), true);
    } finally {
      state.busy = false;
      renderDailyAttendance();
    }
  }

  async function deleteAttendanceRecord(record, source = 'daily') {
    if (!record?.id || !state.user || !state.attendanceAllowed || !window.EVCloud?.configured) {
      notify('Sign in with an approved teacher account before deleting attendance.', true);
      return;
    }
    const details = `Class ${record.classNumber} · ${record.batch} Batch · ${formatDate(record.dateKey, false)}`;
    const title = source === 'daily' ? 'Delete Saved Attendance?' : 'Remove Monthly Attendance Entry?';
    const message = `Permanently remove the entire saved attendance sheet for ${details}? All Present, Absent, Leave and Late entries in this one date/class/batch record will be removed for every teacher. This cannot be undone.`;
    const approved = await askConfirmation(title, message, 'Delete Attendance');
    if (!approved) return;

    const button = source === 'daily' ? els.deleteDay : Array.from(els.monthSummary?.querySelectorAll('[data-delete-attendance-day]') || []).find((item) => item.dataset.deleteAttendanceDay === record.id);
    if (button) { button.disabled = true; button.textContent = 'Deleting…'; }
    try {
      await window.EVCloud.deleteAttendanceDay(record.id, record.updatedAtClient || '');
      state.days = state.days.filter((day) => day.id !== record.id);
      if (state.currentRecord?.id === record.id || (state.dateKey === record.dateKey
        && String(state.classNumber) === String(record.classNumber) && state.batch === record.batch)) {
        state.currentRecord = null;
        state.statuses.clear();
        state.dirty = false;
        loadCurrentDayIntoState();
      }
      renderDailyAttendance();
      renderReports();
      notify(`Attendance removed: ${details}. All approved teachers will see the update.`);
    } catch (error) {
      notify(friendlyError(error), true);
      renderDailyAttendance();
      renderReports();
    }
  }

  async function deleteCurrentAttendance() {
    const record = state.currentRecord || currentDayRecord();
    if (!record) { notify('There is no saved attendance sheet to delete.'); return; }
    if (state.dirty) {
      notify('Save or discard your unsaved changes before deleting the saved attendance.', true);
      return;
    }
    await deleteAttendanceRecord(record, 'daily');
  }

  function formatDate(dateKey, includeWeekday = true) {
    const parts = String(dateKey || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some((part) => !part)) return String(dateKey || '');
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return new Intl.DateTimeFormat('en-IN', includeWeekday
      ? { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }
      : { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  }

  function friendlyError(error) {
    const code = error?.code || '';
    if (code === 'permission-denied' || code === 'firestore/permission-denied') return 'Firebase Firestore Rules blocked this action. Publish the updated firestore.rules file in Firebase Console.';
    if (code === 'unavailable' || code === 'network-request-failed') return 'Network problem. Check your internet connection and try again.';
    if (code === 'unauthenticated') return 'Your teacher session has expired. Sign in again.';
    return error?.message || 'Something went wrong. Please try again.';
  }

  function attendanceRate(counts) {
    const eligibleDays = counts.Present + counts.Absent + counts.Late;
    return eligibleDays ? Math.round(((counts.Present + counts.Late) / eligibleDays) * 100) : 0;
  }

  function monthlyRecords() {
    return state.days.filter((day) => day.dateKey?.startsWith(state.reportMonth)
      && String(day.classNumber) === state.classNumber
      && day.batch === state.batch)
      .sort((a, b) => String(a.dateKey).localeCompare(String(b.dateKey)));
  }

  function getMonthlyEntries() {
    return monthlyRecords().flatMap((day) => (Array.isArray(day.entries) ? day.entries : []).map((entry) => ({
      ...entry,
      dateKey: day.dateKey,
      classNumber: day.classNumber,
      batch: day.batch
    })));
  }

  function reportStudentToken(entry) {
    return entry.studentRef ? `ref:${entry.studentRef}` : `id:${entry.studentId}|${entry.name}`;
  }

  function getReportStudentOptions(entries) {
    const unique = new Map();
    entries.forEach((entry) => {
      const token = reportStudentToken(entry);
      const existing = unique.get(token);
      if (!existing || String(entry.dateKey) > String(existing.dateKey)) unique.set(token, { ...entry, token });
    });
    return Array.from(unique.values()).sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { sensitivity: 'base' }));
  }

  function reportRowsForStudent(entries, selectedToken) {
    return entries.filter((entry) => reportStudentToken(entry) === selectedToken)
      .sort((a, b) => String(a.dateKey).localeCompare(String(b.dateKey)));
  }

  function renderReports() {
    if (!els.monthSummary || !state.user) return;
    const days = monthlyRecords();
    const entries = getMonthlyEntries();
    const counts = statusCounts(entries);
    const markedEntries = entries.filter((entry) => STATUSES.includes(entry.status));
    const total = markedEntries.length;
    const attendancePercent = attendanceRate(counts);
    const dayRows = days.map((day) => {
      const dayCounts = statusCounts(day.entries || []);
      return `<tr><td>${escapeHtml(formatDate(day.dateKey, false))}</td><td>${dayCounts.Present}</td><td>${dayCounts.Absent}</td><td>${dayCounts.Leave}</td><td>${dayCounts.Late}</td><td><button type="button" class="attendance-mini-button is-danger attendance-delete-record-button" data-delete-attendance-day="${escapeHtml(day.id)}" aria-label="Delete attendance for ${escapeHtml(formatDate(day.dateKey, false))}">Delete</button></td></tr>`;
    }).join('');
    els.monthSummary.innerHTML = `
      <div class="attendance-report-stat"><span>Attendance Days</span><strong>${days.length}</strong></div>
      <div class="attendance-report-stat"><span>Present</span><strong>${counts.Present}</strong></div>
      <div class="attendance-report-stat"><span>Absent</span><strong>${counts.Absent}</strong></div>
      <div class="attendance-report-stat"><span>Leave / Late</span><strong>${counts.Leave} / ${counts.Late}</strong></div>
      <div class="attendance-report-stat"><span>Attendance Rate</span><strong>${attendancePercent}%</strong></div>
      <div class="attendance-month-table-wrap" style="grid-column:1/-1"><table class="attendance-month-table"><thead><tr><th>Date</th><th>Present</th><th>Absent</th><th>Leave</th><th>Late</th><th>Action</th></tr></thead><tbody>${dayRows || '<tr><td colspan="6">No attendance days recorded for this month.</td></tr>'}</tbody></table></div>
      <p class="attendance-report-note">Attendance rate = (Present + Late) ÷ (Present + Absent + Late). Leave days are excluded from the rate denominator. Use Delete to remove an incorrect test sheet for that date, class and batch. This removes it for all approved teachers.</p>`;

    const tokens = getReportStudentOptions(entries);
    const previousSelection = state.selectedReportStudent || els.reportStudent?.value || '';
    if (els.reportStudent) {
      els.reportStudent.innerHTML = '<option value="">Choose a student</option>' + tokens.map((student) => `<option value="${escapeHtml(student.token)}">${escapeHtml(student.name)} · ID ${escapeHtml(student.studentId)}</option>`).join('');
      if (tokens.some((student) => student.token === previousSelection)) els.reportStudent.value = previousSelection;
      else state.selectedReportStudent = '';
    }
    if (els.exportMonth) els.exportMonth.disabled = !entries.length;
    if (els.printMonth) els.printMonth.disabled = !entries.length;
    renderStudentReport();
  }

  function renderStudentReport() {
    if (!els.studentReport) return;
    const entries = getMonthlyEntries();
    const selected = state.selectedReportStudent || els.reportStudent?.value || '';
    state.selectedReportStudent = selected;
    const rows = selected ? reportRowsForStudent(entries, selected) : [];
    if (!rows.length) {
      els.studentReport.innerHTML = '<div class="attendance-empty-state">Select a student with saved attendance records to view their monthly report.</div>';
      if (els.exportStudent) els.exportStudent.disabled = true;
      if (els.printStudent) els.printStudent.disabled = true;
      return;
    }
    const counts = statusCounts(rows);
    const total = rows.length;
    const rate = attendanceRate(counts);
    const first = rows[0];
    els.studentReport.innerHTML = `
      <h3>${escapeHtml(first.name)} · Student ID ${escapeHtml(first.studentId)}</h3>
      <p>Class ${escapeHtml(state.classNumber)} · ${escapeHtml(state.batch)} Batch · ${escapeHtml(state.reportMonth)}</p>
      <div class="attendance-month-table-wrap"><table class="attendance-month-table"><thead><tr><th>Present</th><th>Absent</th><th>Leave</th><th>Late</th><th>Rate</th></tr></thead><tbody><tr><td>${counts.Present}</td><td>${counts.Absent}</td><td>${counts.Leave}</td><td>${counts.Late}</td><td>${rate}%</td></tr></tbody></table></div>
      <div class="attendance-month-table-wrap"><table class="attendance-month-table"><thead><tr><th>Date</th><th>Status</th><th>Late Minutes</th></tr></thead><tbody>${rows.map((row) => `<tr><td>${escapeHtml(formatDate(row.dateKey, false))}</td><td>${escapeHtml(row.status)}</td><td>${row.status === 'Late' ? Number(row.lateMinutes || 0) : '—'}</td></tr>`).join('')}</tbody></table></div>`;
    if (els.exportStudent) els.exportStudent.disabled = false;
    if (els.printStudent) els.printStudent.disabled = false;
  }

  function csvCell(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function downloadCsv(fileName, rows) {
    const csv = '\ufeff' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
    if (window.AndroidBridge?.saveCsv) {
      const base64 = btoa(unescape(encodeURIComponent(csv)));
      window.AndroidBridge.saveCsv(fileName, base64);
      notify('Choose Downloads in the Android save window to store this report.');
      return;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1800);
    notify('CSV report exported.');
  }

  function exportMonthlyCsv() {
    const days = monthlyRecords();
    const rows = [['Date', 'Class', 'Batch', 'Student ID', 'Student Name', 'Status', 'Late Minutes']];
    days.forEach((day) => (day.entries || []).forEach((entry) => rows.push([
      day.dateKey, day.classNumber, day.batch, entry.studentId, entry.name, entry.status,
      entry.status === 'Late' ? Number(entry.lateMinutes || 0) : ''
    ])));
    if (rows.length === 1) { notify('No monthly attendance records are available to export.'); return; }
    downloadCsv(`ezee-vision-attendance-${state.classNumber}-${state.batch.toLowerCase()}-${state.reportMonth}.csv`, rows);
  }

  function exportStudentCsv() {
    const entries = getMonthlyEntries();
    const selected = state.selectedReportStudent || els.reportStudent?.value || '';
    const rowsForStudent = reportRowsForStudent(entries, selected);
    if (!rowsForStudent.length) { notify('Choose a student with saved attendance records first.', true); return; }
    const first = rowsForStudent[0];
    const rows = [['Date', 'Class', 'Batch', 'Student ID', 'Student Name', 'Status', 'Late Minutes'], ...rowsForStudent.map((entry) => [
      entry.dateKey, entry.classNumber, entry.batch, entry.studentId, entry.name, entry.status,
      entry.status === 'Late' ? Number(entry.lateMinutes || 0) : ''
    ])];
    downloadCsv(`ezee-vision-student-${safeFilePart(first.studentId)}-${state.reportMonth}.csv`, rows);
  }

  function safeFilePart(value) { return String(value || 'student').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-|-$/g, '').slice(0, 35) || 'student'; }

  function printDocument(title, html) {
    const full = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>${printStyles()}</style></head><body>${html}</body></html>`;
    if (window.AndroidBridge?.printHtml) {
      window.AndroidBridge.printHtml(title, full);
      notify('Opening the Android A4 print preview.');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) { notify('The browser blocked the print window. Allow pop-ups and try again.', true); return; }
    printWindow.document.open();
    printWindow.document.write(full);
    printWindow.document.close();
    printWindow.addEventListener('load', () => printWindow.print(), { once: true });
  }

  function printStyles() {
    return `
      @page{size:A4 portrait;margin:12mm}
      *{box-sizing:border-box}
      html,body{margin:0;padding:0;background:#fff;color:#202820;font-family:Arial,Helvetica,sans-serif;font-size:10pt}
      .ev-print-page{min-height:265mm;padding:9mm;border:1px solid #c8d6ca;border-radius:9px;background:#fff}
      .ev-print-brand{display:flex;align-items:center;justify-content:center;gap:12px;padding:3mm 2mm 4mm;border-bottom:1px solid #d9e1da;text-align:left}
      .ev-print-brand img{width:15mm;height:15mm;object-fit:contain}
      .ev-print-brand h1{margin:0;color:#174833;font-size:16pt;font-weight:800;letter-spacing:.03em}
      .ev-print-brand p{margin:3px 0 0;color:#58665c;font-size:9pt}
      .ev-print-title{margin:7mm 0 6mm;text-align:center;color:#b3261e;font-size:14pt;font-weight:800;line-height:1.35;text-transform:uppercase}
      .ev-print-subtitle{margin:0 0 5mm;text-align:center;color:#4f5c52;font-size:9pt}
      .ev-print-table{width:100%;border-collapse:collapse;font-size:10pt}
      .ev-print-table th,.ev-print-table td{border:1px solid #aeb8b0;padding:8px 9px;text-align:left;vertical-align:middle}
      .ev-print-table th{background:#eef3ee;color:#25382b;font-weight:800}
      .ev-print-empty{text-align:center;color:#5e695f;font-style:italic;padding:15px!important}
      .ev-status-absent{color:#b3261e;font-weight:800}.ev-status-late{color:#245b91;font-weight:800}
      .ev-print-signatures{display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;margin-top:12mm;font-size:9pt;break-inside:avoid;page-break-inside:avoid}
      .ev-signature-block{min-height:17mm;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end}
      .ev-class-teacher-signature{width:38%}
      .ev-founder-signature-block{width:22%;margin-left:auto;align-items:flex-end;text-align:right}
      .ev-signature-script{display:block;min-height:7mm;margin:0 0 1mm 2mm;color:#18241d;font-family:"Segoe Script","Brush Script MT","Comic Sans MS",cursive;font-size:14pt;font-style:italic;font-weight:600;transform:rotate(-2deg)}
      .ev-signature-rule{display:block;width:100%;border-top:1px solid #3e4940;margin-top:1mm}
      .ev-signature-label{display:block;margin-top:2mm;color:#303a32;font-size:8pt;white-space:nowrap}
      .ev-founder-signature{display:block;width:20mm;height:10mm;object-fit:contain;object-position:right bottom;margin:0 0 1mm auto}
      .ev-auto-watermark{margin:9mm 0 0;padding-top:2mm;text-align:center;color:#a5aaa5;font-size:7pt;letter-spacing:.02em}
      .ev-print-foot{margin-top:9mm;padding-top:3mm;border-top:1px solid #e0e4e0;color:#69736b;text-align:center;font-size:8pt}
      .ev-report-summary{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6mm 0}
      .ev-report-stat{padding:9px;border:1px solid #cbd5cd;border-radius:7px;background:#f7faf7}
      .ev-report-stat span{display:block;color:#66736a;font-size:8pt}.ev-report-stat strong{display:block;margin-top:4px;color:#174833;font-size:15pt}
      .ev-report-table td,.ev-report-table th{font-size:8.5pt}
      @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
    `;
  }

  const CLASS_TEACHERS = Object.freeze({
    '4': 'Abdur Rahman Sir', '5': 'Takmil Sir', '6': 'Shahid Sir',
    '7': 'Zeeshan Sir', '8': 'Shahid Sir', '9': 'Enam Sir', '10': 'Zeeshan Sir'
  });

  function assetUrl(path) { return new URL(path, document.baseURI).href; }

  function brandPrintHeader() {
    return `<header class="ev-print-brand"><img src="${escapeHtml(assetUrl('assets/ev-logo-print.jpg'))}" alt="EZEE VISION logo"><div><h1>EZEE VISION CHAMPUA</h1><p>Opposite to Swagat Guest House Champua</p></div></header>`;
  }

  function printSignatureBlock() {
    const classTeacher = CLASS_TEACHERS[String(state.classNumber)] || 'Class Teacher';
    return `<div class="ev-print-signatures">
      <div class="ev-signature-block ev-class-teacher-signature"><span class="ev-signature-script">${escapeHtml(classTeacher)}</span><span class="ev-signature-rule"></span><span class="ev-signature-label">Class Teacher Signature</span></div>
      <div class="ev-signature-block ev-founder-signature-block"><img class="ev-founder-signature" src="${escapeHtml(assetUrl('assets/founder-signature.png'))}" alt="Founder signature"><span class="ev-signature-rule"></span><span class="ev-signature-label">Founder Signature</span></div>
    </div>`;
  }

  function getAbsenteeAndLateEntries() {
    return (state.currentRecord?.entries || []).filter((entry) => entry.status === 'Absent' || entry.status === 'Late');
  }

  function getAttendanceReportMeta() {
    const date = new Date(`${state.dateKey}T00:00:00`);
    const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'long' }).format(date);
    return {
      dateLabel: formatDate(state.dateKey, false), weekday,
      heading: `ABSENTEES & LATE ARRIVALS — CLASS ${state.classNumber} · ${state.batch.toUpperCase()} BATCH, ${formatDate(state.dateKey, false)} (${weekday})`,
      title: `Attendance Report - Class ${state.classNumber} - ${state.batch} Batch - ${state.dateKey}`,
      teacher: CLASS_TEACHERS[String(state.classNumber)] || 'Class Teacher'
    };
  }

  function attendanceReportRowsHtml(entries) {
    if (!entries.length) return '<tr><td class="ev-print-empty" colspan="5">No absentees or late arrivals recorded.</td></tr>';
    return entries.map((entry, index) => {
      const recordedLateMinutes = Number(entry.lateMinutes || 0);
      const lateText = entry.status === 'Late' ? (recordedLateMinutes >= 1 ? `${recordedLateMinutes} minutes` : 'Not recorded') : '—';
      const statusClass = entry.status === 'Absent' ? 'ev-status-absent' : 'ev-status-late';
      return `<tr><td>${index + 1}</td><td>${escapeHtml(entry.studentId)}</td><td>${escapeHtml(entry.name)}</td><td class="${statusClass}">${escapeHtml(entry.status)}</td><td>${escapeHtml(lateText)}</td></tr>`;
    }).join('');
  }

  function attendancePrintHtml(entries, meta) {
    return `<main class="ev-print-page">${brandPrintHeader()}
      <h2 class="ev-print-title">${escapeHtml(meta.heading)}</h2>
      <table class="ev-print-table"><thead><tr><th>Sl. No.</th><th>Student ID</th><th>Name</th><th>Status</th><th>Late By</th></tr></thead>
      <tbody>${attendanceReportRowsHtml(entries)}</tbody></table>
      ${printSignatureBlock()}
      <p class="ev-auto-watermark">This is an auto generated Print Designed By Shahid Sir</p>
    </main>`;
  }

  async function printAbsentees() {
    if (!state.currentRecord || state.dirty || state.busy) {
      notify('Save the daily attendance first, then print the attendance report.', true);
      return;
    }
    const button = els.printAbsentees;
    if (button) { button.disabled = true; button.textContent = 'Preparing PDF…'; }
    try {
      const meta = getAttendanceReportMeta();
      const entries = getAbsenteeAndLateEntries();
      const fileName = `ezee-vision-attendance-class-${safeFilePart(state.classNumber)}-${safeFilePart(state.batch.toLowerCase())}-${state.dateKey}.pdf`;

      // Preferred path: native Android PrintManager receives the same PDF bytes
      // generated by the WhatsApp Share action.
      if (typeof window.AndroidBridge?.printPdf === 'function') {
        const blob = await buildAttendancePdf(entries, meta);
        window.AndroidBridge.printPdf(fileName, bytesToBase64(new Uint8Array(await blob.arrayBuffer())));
        notify('Opening the exact A4 PDF used by WhatsApp sharing.');
        return;
      }

      // Compatibility path: older APKs expose printHtml but not printPdf.
      // Never open a blob: URL from Android WebView: its navigation handler
      // treats blob: as an external link and shows “No app found to open this link.”
      const html = attendancePrintHtml(entries, meta);
      if (typeof window.AndroidBridge?.printHtml === 'function') {
        printDocument(meta.title, html);
        notify('Opening A4 print preview using Android compatibility mode.');
        return;
      }

      const isAndroidApp = /EZEEVisionAndroid/i.test(navigator.userAgent) || Boolean(window.AndroidBridge);
      if (isAndroidApp) {
        notify('This Android app needs the updated print bridge. Install EZEE VISION APK version 1.6.2 and try again.', true);
        return;
      }

      // Standard browser fallback: print the report HTML. This avoids routing a
      // blob: link to Android or desktop URL handlers and uses the same A4 layout.
      printDocument(meta.title, html);
    } catch (error) {
      notify(error?.message || 'Could not prepare the attendance PDF.', true);
    } finally {
      if (button) { button.textContent = 'Print Report · A4'; button.disabled = !state.currentRecord || state.dirty || state.busy; }
    }
  }

  // Self-contained PDF generator: works offline and does not depend on a third-party CDN.
  function concatUint8(parts) {
    const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
    let offset = 0;
    parts.forEach((part) => { result.set(part, offset); offset += part.length; });
    return result;
  }
  function asciiBytes(value) { return new TextEncoder().encode(value); }
  function pdfSafeText(value) {
    return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[–—]/g, '-').replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
      .replace(/[^\x20-\x7E]/g, '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }
  function pdfText(x, y, value, size = 9, font = 'F1', color = '0.13 0.17 0.14') {
    return `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfSafeText(value)}) Tj ET\n`;
  }
  async function fetchAssetBytes(path) {
    const response = await fetch(assetUrl(path), { cache: 'force-cache' });
    if (!response.ok) throw new Error(`Could not load report image: ${path}`);
    return new Uint8Array(await response.arrayBuffer());
  }

  async function buildAttendancePdf(entries, meta) {
    const [logoBytes, signatureBytes] = await Promise.all([
      fetchAssetBytes('assets/ev-logo-print.jpg'), fetchAssetBytes('assets/founder-signature.jpg')
    ]);
    const rowsPerPage = 20;
    const rowChunks = entries.length ? Array.from({ length: Math.ceil(entries.length / rowsPerPage) }, (_, i) => entries.slice(i * rowsPerPage, (i + 1) * rowsPerPage)) : [[]];
    const pageStreams = [];
    const columns = [42, 82, 158, 365, 451, 553];

    rowChunks.forEach((pageRows, pageIndex) => {
      let stream = '1 1 1 rg 0 0 595 842 re f\nq 42 0 0 42 45 770 cm /Logo Do Q\n';
      stream += pdfText(98, 793, 'EZEE VISION CHAMPUA', 16, 'F2', '0.09 0.28 0.19');
      stream += pdfText(98, 776, 'Opposite to Swagat Guest House Champua', 8, 'F1', '0.32 0.38 0.33');
      stream += '0.82 0.86 0.82 RG 0.8 w 42 755 m 553 755 l S\n';
      stream += pdfText(82, 728, 'ABSENTEES & LATE ARRIVALS', 14, 'F2', '0.70 0.13 0.12');
      stream += pdfText(95, 710, `CLASS ${state.classNumber} | ${state.batch.toUpperCase()} BATCH | ${meta.dateLabel} (${meta.weekday})`, 9, 'F2', '0.28 0.33 0.29');
      const headerY = 661, headerH = 24;
      stream += `0.92 0.95 0.92 rg 42 ${headerY} 511 ${headerH} re f\n0.63 0.69 0.64 RG 0.65 w 42 ${headerY} 511 ${headerH} re S\n`;
      ['Sl. No.', 'Student ID', 'Name', 'Status', 'Late By'].forEach((heading, i) => {
        stream += pdfText(columns[i] + 5, headerY + 8, heading, 8.5, 'F2', '0.12 0.20 0.15');
        if (i > 0) stream += `${columns[i]} ${headerY} m ${columns[i]} ${headerY + headerH} l S\n`;
      });
      if (!pageRows.length) {
        stream += '0.72 0.76 0.72 RG 0.65 w 42 613 511 30 re S\n';
        stream += pdfText(168, 625, 'No absentees or late arrivals recorded.', 10, 'F3', '0.35 0.40 0.36');
      } else {
        pageRows.forEach((entry, rowIndex) => {
          const y = 637 - rowIndex * 22;
          stream += `0.70 0.74 0.70 RG 0.55 w 42 ${y} 511 22 re S\n`;
          for (let i = 1; i < columns.length - 1; i++) stream += `${columns[i]} ${y} m ${columns[i]} ${y + 22} l S\n`;
          const serial = pageIndex * rowsPerPage + rowIndex + 1;
          const rawName = String(entry.name || '');
          const name = rawName.length > 37 ? rawName.slice(0, 34) + '...' : rawName;
          const recordedLateMinutes = Number(entry.lateMinutes || 0);
          const lateBy = entry.status === 'Late' ? (recordedLateMinutes >= 1 ? `${recordedLateMinutes} min` : 'Not recorded') : '-';
          stream += pdfText(columns[0] + 5, y + 7.2, serial, 8.5);
          stream += pdfText(columns[1] + 5, y + 7.2, entry.studentId, 8.5);
          stream += pdfText(columns[2] + 5, y + 7.2, name, 8.5);
          const statusColor = entry.status === 'Absent' ? '0.70 0.13 0.12' : (entry.status === 'Late' ? '0.12 0.32 0.62' : '0.13 0.17 0.14');
          stream += pdfText(columns[3] + 5, y + 7.2, entry.status, 8.5, 'F2', statusColor);
          stream += pdfText(columns[4] + 5, y + 7.2, lateBy, 8.5);
        });
      }
      if (pageIndex === rowChunks.length - 1) {
        // Compact class-teacher signature area; the teacher name is styled in the italic script font.
        stream += pdfText(50, 121, meta.teacher, 13, 'F3', '0.09 0.12 0.10');
        stream += '0.18 0.22 0.19 RG 0.8 w 50 108 m 202 108 l S\n';
        stream += pdfText(50, 93, 'Class Teacher Signature', 8, 'F1', '0.18 0.22 0.19');
        // Founder mark is smaller and aligned at the far right with a short signature rule.
        stream += 'q 55 0 0 39 498 91 cm /Sig Do Q\n';
        stream += '0.18 0.22 0.19 RG 0.8 w 488 88 m 553 88 l S\n';
        stream += pdfText(488, 72, 'Founder Signature', 8, 'F1', '0.18 0.22 0.19');
      }
      stream += '0.84 0.86 0.84 RG 0.5 w 42 42 m 553 42 l S\n';
      stream += pdfText(42, 27, 'EZEE VISION CHAMPUA | Attendance Report', 7, 'F1', '0.39 0.43 0.40');
      stream += pdfText(508, 27, `Page ${pageIndex + 1} of ${rowChunks.length}`, 7, 'F1', '0.39 0.43 0.40');
      stream += pdfText(150, 12, 'This is an auto generated Print Designed By Shahid Sir', 6.5, 'F1', '0.66 0.68 0.66');
      pageStreams.push(stream);
    });

    const objects = [];
    objects[1] = asciiBytes('<< /Type /Catalog /Pages 2 0 R >>');
    objects[3] = asciiBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    objects[4] = asciiBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    objects[5] = asciiBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic >>');
    const imageObject = (bytes, width, height) => concatUint8([
      asciiBytes(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`),
      bytes, asciiBytes('\nendstream')
    ]);
    objects[6] = imageObject(logoBytes, 320, 320);
    objects[7] = imageObject(signatureBytes, 1200, 863);
    const pageIds = [];
    let nextId = 8;
    pageStreams.forEach((pageStream) => {
      const pageId = nextId++, contentId = nextId++;
      pageIds.push(pageId);
      objects[pageId] = asciiBytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> /XObject << /Logo 6 0 R /Sig 7 0 R >> >> /Contents ${contentId} 0 R >>`);
      const contentBytes = asciiBytes(pageStream);
      objects[contentId] = concatUint8([asciiBytes(`<< /Length ${contentBytes.length} >>\nstream\n`), contentBytes, asciiBytes('\nendstream')]);
    });
    objects[2] = asciiBytes(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`);
    const parts = [asciiBytes('%PDF-1.4\n')], offsets = [0];
    let offset = parts[0].length;
    for (let id = 1; id < objects.length; id++) {
      if (!objects[id]) continue;
      const bytes = concatUint8([asciiBytes(`${id} 0 obj\n`), objects[id], asciiBytes('\nendobj\n')]);
      offsets[id] = offset; parts.push(bytes); offset += bytes.length;
    }
    const xrefOffset = offset;
    let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let id = 1; id < objects.length; id++) xref += `${String(offsets[id] || 0).padStart(10, '0')} 00000 n \n`;
    xref += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    parts.push(asciiBytes(xref));
    return new Blob([concatUint8(parts)], { type: 'application/pdf' });
  }

  function bytesToBase64(bytes) {
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
    return btoa(binary);
  }

  async function shareAbsenteePdf() {
    if (!state.currentRecord || state.dirty || state.busy) { notify('Save the daily attendance first, then share the PDF.', true); return; }
    const button = els.shareAbsentees;
    if (button) { button.disabled = true; button.textContent = 'Preparing PDF…'; }
    try {
      const meta = getAttendanceReportMeta();
      const blob = await buildAttendancePdf(getAbsenteeAndLateEntries(), meta);
      const fileName = `ezee-vision-attendance-class-${safeFilePart(state.classNumber)}-${safeFilePart(state.batch.toLowerCase())}-${state.dateKey}.pdf`;
      if (typeof window.AndroidBridge?.sharePdf === 'function') {
        window.AndroidBridge.sharePdf(fileName, bytesToBase64(new Uint8Array(await blob.arrayBuffer())));
        notify('PDF ready. Choose WhatsApp, then select the correct class group.');
        return;
      }
      const file = new File([blob], fileName, { type: 'application/pdf' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: meta.title, text: meta.heading });
        notify('Choose WhatsApp and select the correct class group.');
        return;
      }
      const isAndroidWebView = /EZEEVisionAndroid/i.test(navigator.userAgent) || Boolean(window.AndroidBridge);
      if (isAndroidWebView) {
        notify('Direct PDF sharing needs the updated EZEE VISION Android app. Install APK version 1.6.0, then try again.', true);
        return;
      }
      // Browser fallback only. Blob downloads are not supported by Android WebView DownloadManager.
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = fileName; document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      notify('PDF downloaded. Open WhatsApp and attach it as a Document.');
    } catch (error) {
      notify(error?.message || 'Could not prepare the attendance PDF.', true);
    } finally {
      if (button) { button.textContent = 'Share PDF · WhatsApp'; button.disabled = !state.currentRecord || state.dirty || state.busy; }
    }
  }

  function printMonthlyReport() {
    const days = monthlyRecords();
    const entries = getMonthlyEntries();
    if (!entries.length) { notify('No monthly attendance records are available to print.'); return; }
    const counts = statusCounts(entries);
    const total = entries.length;
    const rate = attendanceRate(counts);
    const bodyRows = days.map((day) => {
      const dayCounts = statusCounts(day.entries || []);
      return `<tr><td>${escapeHtml(formatDate(day.dateKey, false))}</td><td>${dayCounts.Present}</td><td>${dayCounts.Absent}</td><td>${dayCounts.Leave}</td><td>${dayCounts.Late}</td></tr>`;
    }).join('');
    const html = `<main class="ev-print-page">${brandPrintHeader()}<h2 class="ev-print-title">MONTHLY ATTENDANCE REPORT — CLASS ${state.classNumber}</h2><p class="ev-print-subtitle">${escapeHtml(state.reportMonth)} · ${escapeHtml(state.batch)} Batch</p><div class="ev-report-summary"><div class="ev-report-stat"><span>Attendance Days</span><strong>${days.length}</strong></div><div class="ev-report-stat"><span>Present</span><strong>${counts.Present}</strong></div><div class="ev-report-stat"><span>Absent</span><strong>${counts.Absent}</strong></div><div class="ev-report-stat"><span>Attendance Rate</span><strong>${rate}%</strong></div></div><table class="ev-print-table ev-report-table"><thead><tr><th>Date</th><th>Present</th><th>Absent</th><th>Leave</th><th>Late</th></tr></thead><tbody>${bodyRows}</tbody></table><div class="ev-print-signatures"><span>Class Teacher: __________________________</span><span>Signature: ________________________</span></div></main>`;
    printDocument(`Monthly Attendance Class ${state.classNumber}`, html);
  }

  function printIndividualReport() {
    const entries = getMonthlyEntries();
    const selected = state.selectedReportStudent || els.reportStudent?.value || '';
    const rows = reportRowsForStudent(entries, selected);
    if (!rows.length) { notify('Select a student with attendance records first.', true); return; }
    const first = rows[0];
    const counts = statusCounts(rows);
    const rate = attendanceRate(counts);
    const bodyRows = rows.map((row) => `<tr><td>${escapeHtml(formatDate(row.dateKey, false))}</td><td>${escapeHtml(row.status)}</td><td>${row.status === 'Late' ? Number(row.lateMinutes || 0) : '—'}</td></tr>`).join('');
    const html = `<main class="ev-print-page">${brandPrintHeader()}<h2 class="ev-print-title">STUDENT MONTHLY ATTENDANCE REPORT</h2><p class="ev-print-subtitle"><strong>${escapeHtml(first.name)}</strong> · Student ID: ${escapeHtml(first.studentId)} · Class ${state.classNumber} · ${escapeHtml(state.batch)} Batch · ${state.reportMonth}</p><div class="ev-report-summary"><div class="ev-report-stat"><span>Present</span><strong>${counts.Present}</strong></div><div class="ev-report-stat"><span>Absent</span><strong>${counts.Absent}</strong></div><div class="ev-report-stat"><span>Leave</span><strong>${counts.Leave}</strong></div><div class="ev-report-stat"><span>Attendance Rate</span><strong>${rate}%</strong></div></div><table class="ev-print-table"><thead><tr><th>Date</th><th>Status</th><th>Late Minutes</th></tr></thead><tbody>${bodyRows}</tbody></table><div class="ev-print-signatures"><span>Class Teacher: __________________________</span><span>Signature: ________________________</span></div></main>`;
    printDocument(`Student Attendance ${first.studentId}`, html);
  }

  function onAuthState(user) {
    state.user = user || null;
    state.attendanceAllowed = Boolean(state.user && window.EVCloud?.attendanceAuthorized);
    updateAuthState();
    if (!state.user || !state.attendanceAllowed) {
      stopAttendanceRealtimeSync();
      state.loadedForUid = '';
      state.remoteUpdatePending = false;
      state.loadedAt = 0;
      state.students = [];
      state.days = [];
      state.statuses.clear();
      state.currentRecord = null;
      state.dirty = false;
      renderStudents();
      renderDailyAttendance();
      renderReports();
      window.EVHomework?.setAuth(null, false);
    } else {
      window.EVHomework?.setAuth(state.user, state.attendanceAllowed);
      startAttendanceRealtimeSync();
      loadAttendanceData().catch((error) => notify(friendlyError(error), true));
    }
  }

  // Main app navigation: only one top-level screen may be visible at a time.
  tabButtons.forEach((button) => button.addEventListener('click', () => showScreen(button.dataset.appTab)));
  document.querySelectorAll('.main-navigation a[href="#home"], .main-navigation a[href="#classes"], .mobile-menu-panel a[href="#home"], .mobile-menu-panel a[href="#classes"], .mobile-menu-panel a[href="#about"]').forEach((link) => {
    link.addEventListener('click', () => showScreen('home', { scroll: false }));
  });
  document.querySelectorAll('[data-open-teacher]').forEach((button) => {
    button.addEventListener('click', () => showScreen('teacher'));
  });
  document.querySelectorAll('[data-attendance-panel]').forEach((button) => {
    button.addEventListener('click', () => setAttendancePanel(button.dataset.attendancePanel));
  });

  window.EVApp = Object.freeze({
    showScreen,
    get currentScreen() { return state.screen; },
    handleBack() {
      const openDialogs = $$('dialog[open]');
      const openDialog = openDialogs[openDialogs.length - 1];
      if (openDialog) { openDialog.close(); return true; }
      if (state.screen === 'attendance' && state.panel !== 'students') { setAttendancePanel('students'); return true; }
      if (state.screen !== 'home') { showScreen('home'); return true; }
      return false;
    }
  });

  // Class, batch and date selectors always update the same attendance context.
  async function handleAttendanceContextChange() {
    if (state.dirty) {
      const accepted = await askConfirmation(
        'Discard Unsaved Attendance?',
        'Your current attendance changes have not been saved. Changing the class, batch or date will discard those changes.',
        'Discard Changes'
      );
      if (!accepted) {
        if (els.classSelect) els.classSelect.value = state.classNumber;
        syncBatchOptions(els.batchSelect, state.classNumber, state.batch);
        if (els.dateSelect) els.dateSelect.value = state.dateKey;
        return;
      }
    }
    syncBatchOptions(els.batchSelect, els.classSelect?.value || state.classNumber, els.batchSelect?.value || state.batch);
    updateContextFromControls();
    loadCurrentDayIntoState();
    renderStudents();
    renderDailyAttendance();
    renderReports();
  }
  [els.classSelect, els.batchSelect, els.dateSelect].forEach((control) => control?.addEventListener('change', handleAttendanceContextChange));

  els.reportMonth?.addEventListener('change', () => {
    state.reportMonth = els.reportMonth.value || monthKey();
    renderReports();
  });
  els.reportStudent?.addEventListener('change', () => {
    state.selectedReportStudent = els.reportStudent.value;
    renderStudentReport();
  });

  rosterImportButton?.addEventListener('click', importSuppliedRoster);
  $('#attendanceAddStudent')?.addEventListener('click', () => {
    if (!state.user) { notify('Sign in to the Teacher Portal before adding students.', true); showScreen('teacher'); return; }
    openStudentDialog();
  });
  els.studentList?.addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-edit-student]');
    const deleteButton = event.target.closest('[data-delete-student]');
    if (editButton) {
      const student = state.students.find((item) => item.id === editButton.dataset.editStudent);
      if (student) openStudentDialog(student);
    }
    if (deleteButton) deleteStudent(deleteButton.dataset.deleteStudent);
  });
  els.studentClass?.addEventListener('change', () => syncBatchOptions(els.studentBatch, els.studentClass.value, els.studentBatch?.value || 'Evening'));
  studentForm?.addEventListener('submit', saveStudent);
  $$('[data-close-attendance-student]').forEach((button) => button.addEventListener('click', closeStudentDialog));
  studentDialog?.addEventListener('click', (event) => { if (event.target === studentDialog) closeStudentDialog(); });
  els.confirmCancel?.addEventListener('click', () => finishConfirmation(false));
  els.confirmAccept?.addEventListener('click', () => finishConfirmation(true));
  els.confirmDialog?.addEventListener('cancel', (event) => { event.preventDefault(); finishConfirmation(false); });
  els.confirmDialog?.addEventListener('close', () => { if (confirmResolver) finishConfirmation(false, false); });
  els.confirmDialog?.addEventListener('click', (event) => { if (event.target === els.confirmDialog) finishConfirmation(false); });

  $('#attendanceDailyList')?.addEventListener('click', (event) => {
    const button = event.target?.closest?.('[data-mark-status]');
    if (!button) return;
    markStudent(button.dataset.studentRef, button.dataset.markStatus);
  });
  $('#attendanceDailyList')?.addEventListener('change', (event) => {
    const input = event.target?.closest?.('[data-late-minutes]');
    if (!input) return;
    const studentRef = input.dataset.lateMinutes;
    const current = state.statuses.get(studentRef) || { status: 'Late', lateMinutes: 5 };
    current.status = 'Late';
    current.lateMinutes = Math.max(0, Math.min(240, Math.trunc(Number(input.value || 0))));
    state.statuses.set(studentRef, current);
    state.dirty = true;
    renderDailyAttendance();
  });
  $('#attendanceMarkAllPresent')?.addEventListener('click', async () => {
    const students = activeStudents();
    if (!students.length) return;
    const approved = await askConfirmation('Mark All Present', `Mark all ${students.length} students as Present for Class ${state.classNumber} · ${state.batch} Batch on ${formatDate(state.dateKey, false)}?`, 'Mark All Present');
    if (!approved) return;
    students.forEach((student) => state.statuses.set(student.id, { status: 'Present', lateMinutes: 0 }));
    state.dirty = true;
    renderDailyAttendance();
  });
  els.saveDay?.addEventListener('click', saveDailyAttendance);
  els.deleteDay?.addEventListener('click', deleteCurrentAttendance);
  els.monthSummary?.addEventListener('click', (event) => {
    const button = event.target?.closest?.('[data-delete-attendance-day]');
    if (!button) return;
    const record = monthlyRecords().find((day) => day.id === button.dataset.deleteAttendanceDay);
    if (record) deleteAttendanceRecord(record, 'monthly');
  });
  els.printAbsentees?.addEventListener('click', printAbsentees);
  els.shareAbsentees?.addEventListener('click', shareAbsenteePdf);
  els.exportMonth?.addEventListener('click', exportMonthlyCsv);
  els.printMonth?.addEventListener('click', printMonthlyReport);
  els.exportStudent?.addEventListener('click', exportStudentCsv);
  els.printStudent?.addEventListener('click', printIndividualReport);

  window.addEventListener('ezee:cloud-ready', (event) => {
    state.cloudReady = true;
    state.configured = Boolean(event.detail?.configured);
    updateAuthState();
    if (window.EVCloud?.user) onAuthState(window.EVCloud.user);
  });
  window.addEventListener('ezee:auth-state', (event) => onAuthState(event.detail?.user || null));

  // Initial values: supplied roster uses Evening. Morning is selectable only in Classes 6 and 10.
  if (els.classSelect) els.classSelect.value = state.classNumber;
  syncBatchOptions(els.batchSelect, state.classNumber, state.batch);
  if (els.studentClass) els.studentClass.value = state.classNumber;
  syncBatchOptions(els.studentBatch, state.classNumber, state.batch);
  if (els.dateSelect) els.dateSelect.value = state.dateKey;
  if (els.reportMonth) els.reportMonth.value = state.reportMonth;
  setAttendancePanel('students');
  updateAuthState();
  if (window.EVCloud?.ready) {
    state.cloudReady = true;
    state.configured = Boolean(window.EVCloud.configured);
    onAuthState(window.EVCloud.user || null);
  }
})();
