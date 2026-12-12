import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, query, where, limit, serverTimestamp, deleteDoc, doc, updateDoc, onSnapshot, runTransaction } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const $ = (selector) => document.querySelector(selector);
const accountDialog = $('#accountDialog');
const historyDialog = $('#historyDialog');
const authForm = $('#teacherAuthForm');
const authEmail = $('#teacherEmail');
const authPassword = $('#teacherPassword');
const authSubmit = $('#authSubmit');
const authModeToggle = $('#authModeToggle');
const authModeHint = $('#authModeHint');
const signInButton = $('#teacherSignIn');
const signOutButton = $('#teacherSignOut');
const historyButton = $('#teacherHistory');
const historyList = $('#historyList');
const historySearch = $('#historySearch');
const historyClassFilter = $('#historyClassFilter');
const historySubjectFilter = $('#historySubjectFilter');
const historySubtitle = $('#historySubtitle');
const historyCount = $('#historyCount');
const statusTitle = $('#cloudStatusTitle');
const statusText = $('#cloudStatusText');
const statusDot = $('#cloudStatusDot');
let auth = null;
let db = null;
let currentUser = null;
let createMode = false;
let records = [];
let pendingLesson = null;
// Attendance access is intentionally limited to the three teacher emails supplied by the institute owner.
// Add future teacher emails here AND to firestore.rules; no Firebase Auth accounts or passwords are recreated.
const APPROVED_ATTENDANCE_EMAILS = new Set([
  'creativesayeedd@gmail.com',
  'aqueelenamullah@gmail.com',
  'mdtakmil300@gmail.com',
  'mdzeeshanaqueel@gmail.com'
]);
const buttonBusyStates = new WeakMap();

function setButtonBusy(button, busy, loadingLabel = '') {
  if (!button) return;
  if (busy) {
    if (!buttonBusyStates.has(button)) {
      buttonBusyStates.set(button, { html: button.innerHTML, disabled: button.disabled });
    }
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    if (loadingLabel) button.textContent = loadingLabel;
    return;
  }
  const original = buttonBusyStates.get(button);
  if (original) {
    button.innerHTML = original.html;
    button.disabled = original.disabled;
    buttonBusyStates.delete(button);
  }
  button.removeAttribute('aria-busy');
}

function toast(message) {
  const node = $('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(window.__evCloudToast);
  window.__evCloudToast = setTimeout(() => node.classList.remove('show'), 3600);
}
function open(dialog) { if (dialog && !dialog.open) dialog.showModal(); }
function close(dialog) { if (dialog?.open) dialog.close(); }
function setCloudStatus(user) {
  currentUser = user || null;
  if (statusDot) statusDot.classList.toggle('online', !!user);
  if (statusTitle) statusTitle.textContent = user ? (user.displayName || user.email || 'Teacher Account') : 'Teacher Cloud Workspace';
  if (statusText) statusText.textContent = user ? 'Signed in · Your lesson records sync to Firebase.' : 'Sign in to save lessons and view history across devices.';
  if (signInButton) signInButton.textContent = user ? 'My Account' : 'Teacher Sign In';
  if (historyButton) historyButton.disabled = !user;
  if (signOutButton) signOutButton.hidden = !user;
  if (authSubmit) authSubmit.textContent = createMode ? 'Create Account' : 'Sign In';
  if (authForm) authForm.hidden = !!user;
  if (authModeToggle) authModeToggle.hidden = !!user;
  if (authModeHint && user) authModeHint.textContent = `Signed in as ${user.email || 'teacher'}. Lesson history remains private to this account.`;
  if (authEmail && user) authEmail.value = user.email || '';
}
function firebaseReady() {
  return Boolean(firebaseConfig?.apiKey && !firebaseConfig.apiKey.startsWith('PASTE_') && firebaseConfig?.projectId && !firebaseConfig.projectId.startsWith('YOUR_'));
}
function errorMessage(error) {
  const messages = {
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/email-already-in-use': 'This email already has an account. Please sign in.',
    'auth/weak-password': 'Use a password with at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
    'auth/too-many-requests': 'Too many attempts. Try again later.',
    'permission-denied': 'Firebase rules blocked this action. Check the Firestore rules setup.'
  };
  return messages[error?.code] || error?.message || 'Something went wrong. Please try again.';
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function dispatchCloudEvent(name, detail = {}) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

function isApprovedAttendanceTeacher(user = currentUser) {
  return Boolean(user?.email && APPROVED_ATTENDANCE_EMAILS.has(String(user.email).trim().toLowerCase()));
}

function requireAttendanceAccess() {
  if (!db || !currentUser) throw new Error('Sign in to the Teacher Portal before managing attendance.');
  if (!isApprovedAttendanceTeacher(currentUser)) throw new Error('This email is not yet approved for shared institute Attendance. Contact the portal administrator.');
  return currentUser;
}

function createCloudBridge(configured) {
  return Object.freeze({
    ready: true,
    configured: Boolean(configured),
    get user() { return currentUser; },
    get attendanceAuthorized() { return isApprovedAttendanceTeacher(currentUser); },
    isAttendanceTeacher(user = currentUser) { return isApprovedAttendanceTeacher(user); },
    async listAttendanceStudents() {
      requireAttendanceAccess();
      const snapshot = await getDocs(collection(db, 'attendanceStudents'));
      return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    },
    listenAttendanceStudents(onData, onError = () => {}) {
      requireAttendanceAccess();
      return onSnapshot(collection(db, 'attendanceStudents'), (snapshot) => {
        onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      }, onError);
    },
    async deduplicateAttendanceStudents() {
      requireAttendanceAccess();
      const snapshot = await getDocs(collection(db, 'attendanceStudents'));
      const groups = new Map();
      snapshot.docs.forEach((item) => {
        const value = String(item.data().studentId || '').trim().toLowerCase();
        if (!value) return;
        if (!groups.has(value)) groups.set(value, []);
        groups.get(value).push({ id: item.id, ...item.data() });
      });
      let removed = 0;
      for (const records of groups.values()) {
        if (records.length < 2) continue;
        // Retain the most recently maintained register record. Old attendance-day snapshots remain untouched.
        records.sort((a, b) => String(b.updatedAtClient || b.createdAtClient || '').localeCompare(String(a.updatedAtClient || a.createdAtClient || '')));
        const keep = records[0];
        const duplicates = records.slice(1);
        await Promise.all(duplicates.map((item) => deleteDoc(doc(db, 'attendanceStudents', item.id))));
        removed += duplicates.length;
      }
      return { removed };
    },
    async addAttendanceStudent(student) {
      const user = requireAttendanceAccess();
      const studentId = String(student.studentId || '').trim();
      const normalizedId = studentId.toLowerCase();
      const classNumber = String(student.classNumber || '');
      const batch = String(student.batch || '');
      if (!studentId) throw new Error('Student ID is required.');
      // Student ID is institute-wide unique, not just unique within one class/batch.
      const allStudents = await getDocs(collection(db, 'attendanceStudents'));
      const duplicate = allStudents.docs.find((item) => String(item.data().studentId || '').trim().toLowerCase() === normalizedId);
      if (duplicate) {
        const existing = { id: duplicate.id, ...duplicate.data() };
        throw new Error(`Student ID ${studentId} is already registered in Class ${existing.classNumber} · ${existing.batch} Batch. Existing record was kept; no duplicate was added.`);
      }
      const recordId = `stu_${encodeURIComponent(normalizedId)}`;
      const reference = doc(db, 'attendanceStudents', recordId);
      const now = new Date().toISOString();
      const payload = {
        studentId,
        name: String(student.name || '').trim(),
        classNumber,
        batch,
        active: true,
        // teacherUid is retained for compatibility with older records; it is the creator, not an access boundary.
        teacherUid: user.uid,
        createdByUid: user.uid,
        createdByEmail: user.email || '',
        updatedByUid: user.uid,
        updatedByEmail: user.email || '',
        createdAt: serverTimestamp(),
        createdAtClient: now,
        updatedAt: serverTimestamp(),
        updatedAtClient: now
      };
      let concurrentDuplicate = false;
      await runTransaction(db, async (transaction) => {
        const existing = await transaction.get(reference);
        if (existing.exists()) { concurrentDuplicate = true; return; }
        transaction.set(reference, payload);
      });
      if (concurrentDuplicate) throw new Error(`Student ID ${studentId} was just added by another teacher. The duplicate was not created.`);
      return { id: recordId, ...payload };
    },
    async updateAttendanceStudent(id, student) {
      const user = requireAttendanceAccess();
      if (!id) throw new Error('Student record ID is missing. Refresh the register and try again.');
      const studentId = String(student.studentId || '').trim();
      if (!studentId) throw new Error('Student ID is required.');
      const allStudents = await getDocs(collection(db, 'attendanceStudents'));
      const duplicate = allStudents.docs.find((item) => item.id !== id && String(item.data().studentId || '').trim().toLowerCase() === studentId.toLowerCase());
      if (duplicate) throw new Error(`Student ID ${studentId} is already used by another student. Each Student ID must be unique across the institute.`);
      const payload = {
        studentId,
        name: String(student.name || '').trim(),
        classNumber: String(student.classNumber || ''),
        batch: String(student.batch || ''),
        updatedByUid: user.uid,
        updatedByEmail: user.email || '',
        updatedAt: serverTimestamp(),
        updatedAtClient: new Date().toISOString()
      };
      // Do not replace the creator's legacy teacherUid when another approved teacher edits the shared record.
      await updateDoc(doc(db, 'attendanceStudents', id), payload);
      return { id, ...payload, active: true };
    },
    async deleteAttendanceStudent(id) {
      requireAttendanceAccess();
      if (!id) throw new Error('Student record ID is missing. Refresh the register and try again.');
      // Daily attendance documents keep a historical copy of Student ID and Name.
      await deleteDoc(doc(db, 'attendanceStudents', id));
      return true;
    },
    async listAttendanceDays() {
      requireAttendanceAccess();
      const snapshot = await getDocs(collection(db, 'attendanceDays'));
      return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    },
    listenAttendanceDays(onData, onError = () => {}) {
      requireAttendanceAccess();
      return onSnapshot(collection(db, 'attendanceDays'), (snapshot) => {
        onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      }, onError);
    },
    async deleteAttendanceDay(id, expectedUpdatedAtClient = '') {
      requireAttendanceAccess();
      if (!id) throw new Error('Attendance record key is missing. Refresh the report and try again.');
      const reference = doc(db, 'attendanceDays', id);
      let deletedRecord = null;
      await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(reference);
        if (!snapshot.exists()) throw new Error('This attendance record has already been removed. Refresh the reports.');
        const existing = snapshot.data();
        const actualVersion = String(existing.updatedAtClient || '');
        if (actualVersion !== String(expectedUpdatedAtClient || '')) {
          throw new Error('Another teacher changed this attendance record. Refresh the report and review the latest record before deleting.');
        }
        deletedRecord = {
          dateKey: String(existing.dateKey || ''),
          classNumber: String(existing.classNumber || ''),
          batch: String(existing.batch || '')
        };
        transaction.delete(reference);
      });
      return deletedRecord;
    },
    async saveAttendanceDay(day) {
      const user = requireAttendanceAccess();
      const id = String(day.id || '').trim();
      if (!id) throw new Error('Attendance record key is missing.');
      const { id: ignoredId, expectedUpdatedAtClient = '', ...data } = day;
      const reference = doc(db, 'attendanceDays', id);
      const now = new Date().toISOString();
      let savedPayload = null;
      await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(reference);
        const existing = snapshot.exists() ? snapshot.data() : null;
        const actualVersion = String(existing?.updatedAtClient || '');
        if (actualVersion !== String(expectedUpdatedAtClient || '')) {
          throw new Error('Another teacher updated this attendance sheet while you were editing. Your unsaved changes are still on this device. Refresh the sheet, review the latest marks, and then save again.');
        }
        savedPayload = {
          ...data,
          // Preserve original creator/legacy fields; editing teacher is separately audited.
          teacherUid: existing?.teacherUid || user.uid,
          teacherEmail: existing?.teacherEmail || existing?.createdByEmail || user.email || '',
          createdByUid: existing?.createdByUid || existing?.teacherUid || user.uid,
          createdByEmail: existing?.createdByEmail || existing?.teacherEmail || user.email || '',
          updatedByUid: user.uid,
          updatedByEmail: user.email || '',
          updatedAt: serverTimestamp(),
          updatedAtClient: now
        };
        transaction.set(reference, savedPayload, { merge: true });
      });
      return { id, ...savedPayload };
    },
    async listHomeworkAssignments() {
      requireAttendanceAccess();
      const snapshot = await getDocs(collection(db, 'homeworkAssignments'));
      return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    },
    listenHomeworkAssignments(onData, onError = () => {}) {
      requireAttendanceAccess();
      return onSnapshot(collection(db, 'homeworkAssignments'), (snapshot) => {
        onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      }, onError);
    },
    async saveHomeworkAssignment(assignment) {
      const user = requireAttendanceAccess();
      const id = String(assignment.id || '').trim();
      const expectedVersion = String(assignment.expectedUpdatedAtClient || '');
      const data = { ...assignment };
      delete data.id;
      delete data.expectedUpdatedAtClient;
      const classNumber = String(data.classNumber || '');
      const batch = String(data.batch || '');
      const entries = Array.isArray(data.entries) ? data.entries : [];
      if (!['4', '5', '6', '7', '8', '9', '10'].includes(classNumber)) throw new Error('Choose a valid class for this homework.');
      if (!(batch === 'Evening' || (batch === 'Morning' && ['6', '10'].includes(classNumber)))) throw new Error('This batch is not available for the selected class.');
      if (!String(data.subject || '').trim() || !String(data.topic || '').trim()) throw new Error('Subject and Chapter / Topic are required.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data.givenDate || '')) || !/^\d{4}-\d{2}-\d{2}$/.test(String(data.dueDate || ''))) throw new Error('Enter valid Given Date and Due Date.');
      if (entries.length > 300) throw new Error('A homework assignment can contain up to 300 students.');
      const allowedStatuses = ['Submitted', 'Not Done', 'Incomplete', 'Excused', 'Not Checked'];
      if (entries.some((entry) => !entry.studentId || !entry.name || !allowedStatuses.includes(entry.status))) throw new Error('Every student must have a valid Student ID, name and homework status.');
      const now = new Date().toISOString();
      if (!id) {
        const payload = {
          ...data,
          classNumber, batch,
          createdByUid: user.uid, createdByEmail: user.email || '',
          updatedByUid: user.uid, updatedByEmail: user.email || '',
          createdAt: serverTimestamp(), createdAtClient: now,
          updatedAt: serverTimestamp(), updatedAtClient: now,
          schemaVersion: 1
        };
        const reference = await addDoc(collection(db, 'homeworkAssignments'), payload);
        return { id: reference.id, ...payload };
      }
      const reference = doc(db, 'homeworkAssignments', id);
      let savedPayload = null;
      await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(reference);
        if (!snapshot.exists()) throw new Error('This homework assignment has been removed. Refresh the Homework Tracker.');
        const existing = snapshot.data();
        if (String(existing.updatedAtClient || '') !== expectedVersion) throw new Error('Another teacher edited this homework assignment. Refresh it and review the latest data before saving again.');
        savedPayload = {
          ...data,
          classNumber, batch,
          createdByUid: existing.createdByUid || user.uid,
          createdByEmail: existing.createdByEmail || user.email || '',
          updatedByUid: user.uid, updatedByEmail: user.email || '',
          updatedAt: serverTimestamp(), updatedAtClient: now,
          schemaVersion: 1
        };
        transaction.set(reference, savedPayload, { merge: true });
      });
      return { id, ...savedPayload };
    },
    async deleteHomeworkAssignment(id, expectedUpdatedAtClient = '') {
      requireAttendanceAccess();
      if (!id) throw new Error('Homework assignment ID is missing. Refresh and try again.');
      const reference = doc(db, 'homeworkAssignments', id);
      let removed = null;
      await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(reference);
        if (!snapshot.exists()) throw new Error('This homework assignment has already been deleted.');
        const existing = snapshot.data();
        if (String(existing.updatedAtClient || '') !== String(expectedUpdatedAtClient || '')) throw new Error('Another teacher updated this homework assignment. Refresh before deleting.');
        removed = { subject: existing.subject || '', topic: existing.topic || '', classNumber: existing.classNumber || '', batch: existing.batch || '' };
        transaction.delete(reference);
      });
      return removed;
    }
  });
}
function publishCloudBridge(configured) {
  window.EVCloud = createCloudBridge(configured);
  dispatchCloudEvent('ezee:cloud-ready', { configured: Boolean(configured) });
}

function updateDashboardMetrics() {
  const lessonCount = $('#metricLessonCount');
  const classCount = $('#metricClassCount');
  const latest = $('#metricRecent');
  if (lessonCount) lessonCount.textContent = String(records.length);
  if (classCount) classCount.textContent = String(new Set(records.map((item) => item.classNumber).filter(Boolean)).size);
  if (latest) latest.textContent = records[0]?.dateLabel || '—';
}
function setInitialCloudState() {
  if (statusText) statusText.textContent = 'Connecting to Firebase…';
  if (historyButton) historyButton.disabled = true;
  if (!firebaseReady()) {
    if (statusText) statusText.textContent = 'Firebase setup pending. Check firebase-config.js.';
    publishCloudBridge(false);
    return;
  }
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    onAuthStateChanged(auth, async (user) => {
      setCloudStatus(user);
      dispatchCloudEvent('ezee:auth-state', { user: user ? { uid: user.uid, email: user.email || '', displayName: user.displayName || '' } : null, attendanceAuthorized: isApprovedAttendanceTeacher(user) });
      if (user) {
        await loadHistory(false);
        if (pendingLesson) {
          const lesson = pendingLesson;
          pendingLesson = null;
          await saveLesson(lesson);
        }
      } else {
        records = [];
        updateDashboardMetrics();
      }
    });
    publishCloudBridge(true);
  } catch (error) {
    if (statusText) statusText.textContent = 'Firebase could not initialise. Check the web app configuration.';
    toast(errorMessage(error));
    publishCloudBridge(false);
  }
}
setInitialCloudState();

function openTeacherAccount() {
  if (!auth) {
    open(accountDialog);
    if (authModeHint) authModeHint.textContent = 'Firebase is not connected yet. Check the project configuration and reload this page.';
    return;
  }
  createMode = false;
  if (authModeHint) authModeHint.textContent = currentUser
    ? `Signed in as ${currentUser.email || 'teacher'}. Lesson history remains private to this account.`
    : 'Sign in with your existing teacher account. Only trusted teachers should create accounts.';
  if (authModeToggle) {
    authModeToggle.hidden = !!currentUser;
    authModeToggle.textContent = 'Create Account';
  }
  setCloudStatus(currentUser);
  open(accountDialog);
}
signInButton?.addEventListener('click', openTeacherAccount);
document.querySelectorAll('[data-open-teacher]').forEach((button) => button.addEventListener('click', () => {
  window.EVNavigation?.close();
  openTeacherAccount();
}));

historyButton?.addEventListener('click', async () => {
  if (!currentUser) { toast('Please sign in as a teacher to view lesson history.'); open(accountDialog); return; }
  open(historyDialog);
  await loadHistory();
});
authModeToggle?.addEventListener('click', () => {
  createMode = !createMode;
  if (authSubmit) authSubmit.textContent = createMode ? 'Create Account' : 'Sign In';
  authModeToggle.textContent = createMode ? 'Back to Sign In' : 'Create Account';
  if (authModeHint) authModeHint.textContent = createMode
    ? 'Create an account only for a trusted teacher who is authorised to use this portal.'
    : 'Sign in to your existing teacher account.';
  if (authPassword) authPassword.value = '';
});
authForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!auth) { toast('Firebase setup is not ready. Check firebase-config.js.'); return; }
  if (!authForm.reportValidity()) return;
  const email = authEmail.value.trim();
  const password = authPassword.value;
  setButtonBusy(authSubmit, true, createMode ? 'Creating account…' : 'Signing in…');
  try {
    if (createMode) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      try { await updateProfile(credential.user, { displayName: email.split('@')[0] }); } catch (profileError) { /* Account creation remains valid if profile naming fails. */ }
      toast('Teacher account created and signed in.');
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      toast('Teacher signed in successfully.');
    }
    close(accountDialog);
    authPassword.value = '';
  } catch (error) {
    toast(errorMessage(error));
  } finally {
    setButtonBusy(authSubmit, false);
  }
});
signOutButton?.addEventListener('click', async () => {
  if (!auth) return;
  setButtonBusy(signOutButton, true, 'Signing out…');
  try {
    await signOut(auth);
    close(accountDialog);
    records = [];
    updateDashboardMetrics();
    toast('Signed out successfully.');
  } catch (error) { toast(errorMessage(error)); }
  finally { setButtonBusy(signOutButton, false); }
});

async function saveLesson(lesson) {
  if (!auth || !db) { toast('Lesson message is ready, but Firebase is not connected.'); return; }
  if (!currentUser) { pendingLesson = lesson; toast('Lesson prepared. Sign in through Teacher Portal to save it to your cloud history.'); return; }
  try {
    await addDoc(collection(db, 'lessons'), {
      ...lesson,
      teacherUid: currentUser.uid,
      teacherEmail: currentUser.email || '',
      createdAt: serverTimestamp(),
      createdAtClient: new Date().toISOString()
    });
    toast('Lesson saved to your Firebase cloud history.');
    await loadHistory(false);
    if (historyDialog?.open) renderHistory();
  } catch (error) {
    toast(`Message generated, but cloud save failed: ${errorMessage(error)}`);
  }
}
window.addEventListener('ezee:lesson-created', (event) => {
  const lesson = event.detail || {};
  saveLesson(lesson);
});

async function loadHistory(showLoading = true) {
  if (!currentUser || !db) return;
  if (historySubtitle) historySubtitle.textContent = `Saved by ${currentUser.email || 'this teacher'} · Private to your account`;
  if (showLoading && historyList) historyList.innerHTML = '<div class="history-empty">Loading your lesson history…</div>';
  try {
    const ownLessons = query(collection(db, 'lessons'), where('teacherUid', '==', currentUser.uid), limit(300));
    const snapshot = await getDocs(ownLessons);
    records = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    records.sort((a, b) => String(b.createdAtClient || '').localeCompare(String(a.createdAtClient || '')));
    updateDashboardMetrics();
    renderHistory();
  } catch (error) {
    if (historyList) historyList.innerHTML = `<div class="history-empty">Could not load history: ${escapeHtml(errorMessage(error))}<br><br>Check the Firestore rules and internet connection.</div>`;
  }
}
function getFilteredRecords() {
  const term = (historySearch?.value || '').trim().toLowerCase();
  const classValue = historyClassFilter?.value || '';
  const subjectValue = historySubjectFilter?.value || '';
  return records.filter((record) => {
    const text = [record.classNumber, record.subject, record.chapter, record.topic, record.lessonType, record.classwork, record.homework].join(' ').toLowerCase();
    return (!term || text.includes(term)) && (!classValue || String(record.classNumber) === classValue) && (!subjectValue || record.subject === subjectValue);
  });
}
function renderHistory() {
  if (!historyList) return;
  const filtered = getFilteredRecords();
  if (historyCount) historyCount.textContent = `${filtered.length} of ${records.length} lesson${records.length === 1 ? '' : 's'}`;
  if (!filtered.length) {
    historyList.innerHTML = '<div class="history-empty">No lesson records match these filters. Create a lesson plan or change your search.</div>';
    return;
  }
  historyList.innerHTML = filtered.map((record) => `
    <article class="history-item" data-history-id="${escapeHtml(record.id)}">
      <div class="history-item-top"><h3>Class ${escapeHtml(record.classNumber)} · ${escapeHtml(record.subject)}</h3><time>${escapeHtml(record.dateLabel || '')}</time></div>
      <p class="history-meta">${escapeHtml(record.chapter || 'Chapter')} · ${escapeHtml(record.topic || 'Topic')} · ${escapeHtml(record.classworkStatus || '')}</p>
      <p class="history-detail"><strong>Classwork:</strong> ${escapeHtml(record.classwork || '')}</p>
      <p class="history-detail"><strong>Homework:</strong> ${escapeHtml(record.homework || '')}</p>
      <div class="history-item-actions"><button class="secondary-action" type="button" data-copy-history="${escapeHtml(record.id)}">Copy Message</button><button class="secondary-action" type="button" data-delete-history="${escapeHtml(record.id)}">Delete</button></div>
    </article>`).join('');
}
historySearch?.addEventListener('input', renderHistory);
historyClassFilter?.addEventListener('change', renderHistory);
historySubjectFilter?.addEventListener('change', renderHistory);
$('#historyRefresh')?.addEventListener('click', async (event) => {
  const button = event.currentTarget;
  setButtonBusy(button, true, 'Refreshing…');
  try { await loadHistory(); }
  finally { setButtonBusy(button, false); }
});

function csvCell(value) {
  const string = String(value ?? '');
  return `"${string.replace(/"/g, '""')}"`;
}
$('#historyExportCsv')?.addEventListener('click', () => {
  const filtered = getFilteredRecords();
  if (!filtered.length) { toast('There are no filtered lessons to export.'); return; }
  const columns = ['Date', 'Class', 'Subject', 'Book / Part', 'Chapter', 'Topic', 'Lesson Type', 'Classwork Status', 'Classwork', 'Homework', 'Message'];
  const rows = filtered.map((item) => [item.dateLabel, item.classNumber, item.subject, item.bookPart, item.chapter, item.topic, item.lessonType, item.classworkStatus, item.classwork, item.homework, item.message]);
  const csv = [columns, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ezee-vision-lesson-history-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast(`Exported ${filtered.length} lesson record${filtered.length === 1 ? '' : 's'}.`);
});

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else {
      const box = document.createElement('textarea');
      box.value = text;
      box.style.position = 'fixed'; box.style.opacity = '0';
      document.body.appendChild(box); box.select();
      const ok = document.execCommand('copy'); box.remove();
      if (!ok) throw new Error('Clipboard unavailable');
    }
    toast('Lesson message copied.');
  } catch (error) { toast('Clipboard is unavailable in this browser.'); }
}
historyList?.addEventListener('click', async (event) => {
  const copyButton = event.target.closest('[data-copy-history]');
  const deleteButton = event.target.closest('[data-delete-history]');
  if (copyButton) {
    const record = records.find((item) => item.id === copyButton.dataset.copyHistory);
    if (record?.message) await copyText(record.message);
  }
  if (deleteButton) {
    const record = records.find((item) => item.id === deleteButton.dataset.deleteHistory);
    if (!record || !confirm('Delete this saved lesson record? This cannot be undone.')) return;
    setButtonBusy(deleteButton, true, 'Deleting…');
    try {
      await deleteDoc(doc(db, 'lessons', record.id));
      records = records.filter((item) => item.id !== record.id);
      renderHistory(); updateDashboardMetrics();
      toast('Lesson record deleted.');
    } catch (error) { toast(errorMessage(error)); }
    finally { setButtonBusy(deleteButton, false); }
  }
});

updateDashboardMetrics();
