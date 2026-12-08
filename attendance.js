/* EZEE VISION CHAMPUA — Attendance Workspace
 * Three-screen app navigation + Firebase-backed class/batch attendance.
 * Daily records store ID/name snapshots so past reports survive student removal.
 */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const screens = {
    home: $('#home'),
    attendance: $('#attendanceScreen'),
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
    markAllPresent: $('#attendanceMarkAllPresent'),
    printAbsentees: $('#attendancePrintAbsentees'),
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
          <button type="button" class="attendance-mini-button is-danger" data-delete-student="${escapeHtml(student.id)}">Delete</button>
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
    if (els.saveHint) {
      if (!entries.length) els.saveHint.textContent = 'Add students before marking attendance.';
      else if (marked.length !== entries.length) els.saveHint.textContent = `${entries.length - marked.length} student${entries.length - marked.length === 1 ? '' : 's'} still need a status.`;
      else if (!lateValid) els.saveHint.textContent = 'Enter valid late minutes (1–240) for every student marked Late.';
      else els.saveHint.textContent = state.dirty ? 'Changes are not saved yet.' : (savedForDate ? 'Attendance saved. You can edit statuses and save again.' : 'All students marked. Save the daily attendance to keep the record.');
    }
    if (els.printAbsentees) els.printAbsentees.disabled = !savedForDate || state.dirty || state.busy;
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
      && String(student.classNumber) === classNumber
      && student.batch === batch
      && String(student.studentId).trim().toLowerCase() === studentId.toLowerCase());
    if (duplicate) { setStudentFormError(`Student ID ${studentId} already exists in Class ${classNumber} · ${batch} Batch.`); return; }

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
      `Add ${roster.length} verified students to their classes, all in Evening Batch? Existing matching Class + Batch + Student ID records will be skipped. No attendance statuses will be created.`,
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
      const existing = await window.EVCloud.listAttendanceStudents();
      const keyFor = (student) => `${String(student.classNumber)}|${String(student.batch)}|${String(student.studentId).trim().toLowerCase()}`;
      const existingKeys = new Set((Array.isArray(existing) ? existing : []).map(keyFor));
      const pending = roster.filter((student) => {
        const key = keyFor(student);
        if (existingKeys.has(key)) { skipped += 1; return false; }
        existingKeys.add(key);
        return true;
      });
      if (!pending.length) {
        if (rosterImportStatus) rosterImportStatus.textContent = `All ${roster.length} verified roster records are already present. ${pendingCount ? `${pendingCount} Class 8 IDs still need a clearer source photo.` : ''}`;
        notify('No new students needed importing. Existing records were left unchanged.');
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
      const resultText = `Imported ${imported}; skipped existing ${skipped}; failed ${failed}.${class8Note}`;
      if (rosterImportStatus) rosterImportStatus.textContent = resultText;
      if (failed) notify(`Import stopped after an error. ${imported} added; ${failed} failed. Check Firebase rules/network and retry.`, true);
      else notify(`Student list imported successfully. ${imported} added; ${skipped} already existed.${class8Note}`);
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
      return `<tr><td>${escapeHtml(formatDate(day.dateKey, false))}</td><td>${dayCounts.Present}</td><td>${dayCounts.Absent}</td><td>${dayCounts.Leave}</td><td>${dayCounts.Late}</td></tr>`;
    }).join('');
    els.monthSummary.innerHTML = `
      <div class="attendance-report-stat"><span>Attendance Days</span><strong>${days.length}</strong></div>
      <div class="attendance-report-stat"><span>Present</span><strong>${counts.Present}</strong></div>
      <div class="attendance-report-stat"><span>Absent</span><strong>${counts.Absent}</strong></div>
      <div class="attendance-report-stat"><span>Leave / Late</span><strong>${counts.Leave} / ${counts.Late}</strong></div>
      <div class="attendance-report-stat"><span>Attendance Rate</span><strong>${attendancePercent}%</strong></div>
      <div class="attendance-month-table-wrap" style="grid-column:1/-1"><table class="attendance-month-table"><thead><tr><th>Date</th><th>Present</th><th>Absent</th><th>Leave</th><th>Late</th></tr></thead><tbody>${dayRows || '<tr><td colspan="5">No attendance days recorded for this month.</td></tr>'}</tbody></table></div>
      <p class="attendance-report-note">Attendance rate = (Present + Late) ÷ (Present + Absent + Late). Leave days are excluded from the rate denominator.</p>`;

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
      .ev-print-signatures{display:flex;justify-content:space-between;gap:20px;margin-top:18mm;font-size:9pt}
      .ev-print-foot{margin-top:9mm;padding-top:3mm;border-top:1px solid #e0e4e0;color:#69736b;text-align:center;font-size:8pt}
      .ev-report-summary{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6mm 0}
      .ev-report-stat{padding:9px;border:1px solid #cbd5cd;border-radius:7px;background:#f7faf7}
      .ev-report-stat span{display:block;color:#66736a;font-size:8pt}.ev-report-stat strong{display:block;margin-top:4px;color:#174833;font-size:15pt}
      .ev-report-table td,.ev-report-table th{font-size:8.5pt}
      @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
    `;
  }

  function brandPrintHeader() {
    return `<header class="ev-print-brand"><img src="assets/ev-logo.png" alt="EZEE VISION logo"><div><h1>EZEE VISION CHAMPUA</h1><p>Opposite to Swagat Guest House Champua</p></div></header>`;
  }

  function printAbsentees() {
    if (!state.currentRecord || state.dirty) {
      notify('Save the daily attendance first, then print the absentee list.', true);
      return;
    }
    const absent = (state.currentRecord.entries || []).filter((entry) => entry.status === 'Absent');
    const title = `Absentees — Class ${state.classNumber} — ${state.batch} Batch`;
    const date = new Date(`${state.dateKey}T00:00:00`);
    const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'long' }).format(date);
    const heading = `ABSENTEES — CLASS ${state.classNumber} · ${state.batch.toUpperCase()} BATCH, ${formatDate(state.dateKey, false)} (${weekday})`;
    const rows = absent.length
      ? absent.map((student, index) => `<tr><td>${index + 1}</td><td>${escapeHtml(student.studentId)}</td><td>${escapeHtml(student.name)}</td></tr>`).join('')
      : '<tr><td class="ev-print-empty" colspan="3">No absentees recorded.</td></tr>';
    const html = `<main class="ev-print-page">${brandPrintHeader()}<h2 class="ev-print-title">${escapeHtml(heading)}</h2><table class="ev-print-table"><thead><tr><th style="width:16%">Sl. No.</th><th style="width:28%">Student ID</th><th>Name</th></tr></thead><tbody>${rows}</tbody></table><div class="ev-print-signatures"><span>Class Teacher: __________________________</span><span>Signature: ________________________</span></div></main>`;
    printDocument(title, html);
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
    } else {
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
  els.printAbsentees?.addEventListener('click', printAbsentees);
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
