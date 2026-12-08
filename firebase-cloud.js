import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, query, where, limit, serverTimestamp, deleteDoc, doc, setDoc, updateDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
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
  if (authModeHint && user) authModeHint.textContent = `Signed in as ${user.email || 'teacher'}. Your records are private to this account.`;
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

function requireAttendanceAccess() {
  if (!db || !currentUser) throw new Error('Sign in to the Teacher Portal before managing attendance.');
  return currentUser;
}

function createCloudBridge(configured) {
  return Object.freeze({
    ready: true,
    configured: Boolean(configured),
    get user() { return currentUser; },
    async listAttendanceStudents() {
      const user = requireAttendanceAccess();
      const snapshot = await getDocs(query(collection(db, 'attendanceStudents'), where('teacherUid', '==', user.uid)));
      return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    },
    async addAttendanceStudent(student) {
      const user = requireAttendanceAccess();
      const payload = {
        studentId: String(student.studentId || '').trim(),
        name: String(student.name || '').trim(),
        classNumber: String(student.classNumber || ''),
        batch: String(student.batch || ''),
        active: true,
        teacherUid: user.uid,
        createdAt: serverTimestamp(),
        createdAtClient: new Date().toISOString(),
        updatedAt: serverTimestamp(),
        updatedAtClient: new Date().toISOString()
      };
      const reference = await addDoc(collection(db, 'attendanceStudents'), payload);
      return { id: reference.id, ...payload };
    },
    async updateAttendanceStudent(id, student) {
      const user = requireAttendanceAccess();
      if (!id) throw new Error('Student record ID is missing. Refresh the register and try again.');
      const payload = {
        studentId: String(student.studentId || '').trim(),
        name: String(student.name || '').trim(),
        classNumber: String(student.classNumber || ''),
        batch: String(student.batch || ''),
        updatedAt: serverTimestamp(),
        updatedAtClient: new Date().toISOString()
      };
      await updateDoc(doc(db, 'attendanceStudents', id), { ...payload, teacherUid: user.uid });
      return { id, ...payload, teacherUid: user.uid, active: true };
    },
    async deleteAttendanceStudent(id) {
      requireAttendanceAccess();
      if (!id) throw new Error('Student record ID is missing. Refresh the register and try again.');
      // Daily attendance documents keep a historical copy of Student ID and Name.
      await deleteDoc(doc(db, 'attendanceStudents', id));
      return true;
    },
    async listAttendanceDays() {
      const user = requireAttendanceAccess();
      const snapshot = await getDocs(query(collection(db, 'attendanceDays'), where('teacherUid', '==', user.uid)));
      return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    },
    async saveAttendanceDay(day) {
      const user = requireAttendanceAccess();
      const id = String(day.id || '').trim();
      if (!id) throw new Error('Attendance record key is missing.');
      const { id: ignoredId, ...data } = day;
      const payload = {
        ...data,
        teacherUid: user.uid,
        teacherEmail: user.email || '',
        updatedAt: serverTimestamp(),
        updatedAtClient: new Date().toISOString()
      };
      await setDoc(doc(db, 'attendanceDays', id), payload, { merge: true });
      return { id, ...payload };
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
      dispatchCloudEvent('ezee:auth-state', { user: user ? { uid: user.uid, email: user.email || '', displayName: user.displayName || '' } : null });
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
    ? `Signed in as ${currentUser.email || 'teacher'}. Your records are private to this account.`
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
