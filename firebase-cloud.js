import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, reauthenticateWithCredential, EmailAuthProvider, updatePassword, sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, query, where, serverTimestamp, deleteDoc, doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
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
const authStatus = $('#authStatus');
const signInButton = $('#teacherSignIn');
const signOutButton = $('#teacherSignOut');
const profilePanel = $('#teacherProfilePanel');
const profileForm = $('#teacherProfileForm');
const teacherDisplayName = $('#teacherDisplayName');
const saveProfileButton = $('#saveTeacherProfile');
const profileStatus = $('#accountProfileStatus');
const passwordForm = $('#accountPasswordForm');
const passwordSubmit = $('#accountPasswordSubmit');
const passwordResetButton = $('#accountPasswordReset');
const passwordStatus = $('#accountPasswordStatus');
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
function setAuthStatus(message = '', state = 'info') {
  if (!authStatus) return;
  authStatus.textContent = message;
  authStatus.dataset.state = state;
  authStatus.setAttribute('role', state === 'error' ? 'alert' : 'status');
  authStatus.hidden = !message;
}
function open(dialog) {
  if (!dialog || dialog.open) return;
  const panelTab = dialog.id === 'accountDialog' ? 'account' : dialog.id === 'historyDialog' ? 'diary' : '';
  if (panelTab) window.EVApp?.beforePanelOpen(panelTab);
  dialog.showModal();
}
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
  if (profilePanel) profilePanel.hidden = !user;
  if (!user) { passwordForm?.reset(); if (profileStatus) profileStatus.textContent = ''; if (passwordStatus) passwordStatus.textContent = ''; }
  if (authModeHint && user) authModeHint.textContent = `Signed in as ${user.email || 'teacher'}. Your records are private to this account.`;
  if (authEmail && user) authEmail.value = user.email || '';
  if (user) {
    const displayName = String(user.displayName || '').trim();
    const email = user.email || 'Email unavailable';
    const fallbackName = displayName || 'Teacher';
    const initials = fallbackName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'EV';
    const byId = (id) => document.getElementById(id);
    if (teacherDisplayName) teacherDisplayName.value = displayName;
    if (byId('accountHeaderName')) byId('accountHeaderName').textContent = fallbackName;
    if (byId('accountAvatarInitials')) byId('accountAvatarInitials').textContent = initials;
    if (byId('accountHeaderEmail')) byId('accountHeaderEmail').textContent = email;
    if (byId('accountRegisteredEmail')) byId('accountRegisteredEmail').textContent = email;
    if (byId('accountCreatedAt')) byId('accountCreatedAt').textContent = formatAccountDate(user.metadata?.creationTime);
    if (byId('accountEmailStatus')) byId('accountEmailStatus').textContent = user.emailVerified ? 'Verified' : 'Not verified';
    if (byId('accountTeacherId')) byId('accountTeacherId').textContent = user.uid ? `EV-${user.uid.slice(-8).toUpperCase()}` : '—';
  }
}
function formatAccountDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}
function firebaseReady() {
  return Boolean(firebaseConfig?.apiKey && !firebaseConfig.apiKey.startsWith('PASTE_') && firebaseConfig?.projectId && !firebaseConfig.projectId.startsWith('YOUR_'));
}
function errorMessage(error) {
  const messages = {
    'auth/invalid-credential': 'Email or password is incorrect. Check both fields and try again.',
    'auth/invalid-login-credentials': 'Email or password is incorrect. Check both fields and try again.',
    'auth/wrong-password': 'Password is incorrect. Check it and try again.',
    'auth/user-not-found': 'No teacher account was found for this email. Check the email or create an authorised account.',
    'auth/email-already-in-use': 'This email already has an account. Please sign in instead.',
    'auth/weak-password': 'Use a stronger password with at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid teacher email address.',
    'auth/missing-password': 'Enter your password to continue.',
    'auth/operation-not-allowed': 'Email/password sign-in is disabled in Firebase Authentication. Enable the Email/Password provider in Firebase Console.',
    'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
    'auth/too-many-requests': 'Too many attempts. Please wait a little before trying again.',
    'auth/user-disabled': 'This teacher account has been disabled. Contact the portal administrator.',
    'auth/invalid-api-key': 'Firebase API key is invalid. Check firebase-config.js.',
    'auth/app-not-authorized': 'This website is not authorised in Firebase. Check the authorised domains in Firebase Console.',
    'auth/unauthorized-domain': 'This website domain is not allowed in Firebase Authentication. Add it to the authorised domains in Firebase Console.',
    'auth/internal-error': 'Firebase returned an internal sign-in error. Check the project setup and try again.',
    'auth/requires-recent-login': 'Please verify your current password again, then retry.',
    'permission-denied': 'Firebase rules blocked this action. Check the Firestore rules setup.'
  };
  return messages[error?.code] || (error?.code ? `The request failed (${error.code}). Check your connection and Firebase Authentication settings.` : error?.message || 'Something went wrong. Please try again.');
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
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
    setAuthStatus('Firebase setup is incomplete. Check firebase-config.js before signing in.', 'error');
    window.EVCloud = { configured: false, get user() { return currentUser; } };
    return;
  }
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    onAuthStateChanged(auth, async (user) => {
      setCloudStatus(user);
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
    window.EVCloud = { configured: true, get user() { return currentUser; } };
  } catch (error) {
    if (statusText) statusText.textContent = 'Firebase could not initialise. Check the web app configuration.';
    toast(errorMessage(error));
    window.EVCloud = { configured: false, get user() { return currentUser; } };
  }
}
setInitialCloudState();

function openTeacherAccount() {
  if (!auth) {
    open(accountDialog);
    if (authModeHint) authModeHint.textContent = 'Firebase is not connected yet. Check the project configuration and reload this page.';
    setAuthStatus('Firebase is not ready. Check firebase-config.js and the Firebase Authentication setup.', 'error');
    return;
  }
  setAuthStatus('');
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
  if (window.EVApp?.navigate) window.EVApp.navigate('teacher');
  else openTeacherAccount();
}));

historyButton?.addEventListener('click', async () => {
  if (!currentUser) { setAuthStatus('Please sign in with your teacher email and password to open private lesson records.', 'error'); open(accountDialog); return; }
  open(historyDialog);
  await loadHistory();
});
[authEmail, authPassword].forEach((input) => input?.addEventListener('input', () => {
  if (authStatus?.dataset.state === 'error') setAuthStatus('');
}));
authModeToggle?.addEventListener('click', () => {
  setAuthStatus('');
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
      setAuthStatus('Teacher account created successfully. Your profile is ready below.', 'success');
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      setAuthStatus('Sign-in successful. Your teacher profile is now available below.', 'success');
    }
    authPassword.value = '';
  } catch (error) {
    const message = errorMessage(error);
    setAuthStatus(message, 'error');
    toast(message);
  } finally {
    setButtonBusy(authSubmit, false);
  }
});
profileForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!currentUser || !auth) { toast('Please sign in to edit teacher information.'); return; }
  if (!profileForm.reportValidity()) return;
  const name = teacherDisplayName?.value.trim() || '';
  if (name.length < 2) { toast('Enter your full name (at least 2 characters).'); return; }
  setButtonBusy(saveProfileButton, true, 'Saving…');
  if (profileStatus) profileStatus.textContent = '';
  try {
    await updateProfile(currentUser, { displayName: name });
    currentUser = auth.currentUser || currentUser;
    setCloudStatus(currentUser);
    if (profileStatus) profileStatus.textContent = 'Teacher information saved successfully.';
    toast('Teacher name updated.');
  } catch (error) {
    if (profileStatus) profileStatus.textContent = errorMessage(error);
    toast(`Could not save teacher name: ${errorMessage(error)}`);
  } finally {
    setButtonBusy(saveProfileButton, false);
  }
});

passwordForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!currentUser || !auth) { toast('Please sign in to change your password.'); return; }
  if (!passwordForm.reportValidity()) return;
  const currentPassword = $('#accountCurrentPassword')?.value || '';
  const newPassword = $('#accountNewPassword')?.value || '';
  const confirmPassword = $('#accountConfirmPassword')?.value || '';
  if (newPassword.length < 8) { toast('Choose a new password with at least 8 characters.'); return; }
  if (newPassword !== confirmPassword) { toast('New password and confirmation do not match.'); return; }
  if (newPassword === currentPassword) { toast('Choose a password different from your current password.'); return; }
  if (!currentUser.email) { toast('This account does not have an email address for password verification.'); return; }
  setButtonBusy(passwordSubmit, true, 'Updating…');
  if (passwordStatus) passwordStatus.textContent = '';
  try {
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await updatePassword(currentUser, newPassword);
    passwordForm.reset();
    if (passwordStatus) passwordStatus.textContent = 'Password changed successfully. Your password remains hidden.';
    toast('Password updated successfully.');
  } catch (error) {
    if (passwordStatus) passwordStatus.textContent = errorMessage(error);
    toast(`Password was not changed: ${errorMessage(error)}`);
  } finally {
    setButtonBusy(passwordSubmit, false);
  }
});

passwordResetButton?.addEventListener('click', async () => {
  if (!auth || !currentUser?.email) { toast('Sign in with your teacher email to request a password reset.'); return; }
  setButtonBusy(passwordResetButton, true, 'Sending reset link…');
  if (passwordStatus) passwordStatus.textContent = '';
  try {
    await sendPasswordResetEmail(auth, currentUser.email);
    if (passwordStatus) passwordStatus.textContent = `A secure password reset link was sent to ${currentUser.email}.`;
    toast('Password reset email sent.');
  } catch (error) {
    if (passwordStatus) passwordStatus.textContent = errorMessage(error);
    toast(`Could not send reset email: ${errorMessage(error)}`);
  } finally {
    setButtonBusy(passwordResetButton, false);
  }
});

signOutButton?.addEventListener('click', async () => {
  if (!auth) return;
  setButtonBusy(signOutButton, true, 'Signing out…');
  try {
    await signOut(auth);
    records = [];
    updateDashboardMetrics();
    setAuthStatus('You have been signed out. Sign in again to access your private teaching records.', 'success');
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
    const ownLessons = query(collection(db, 'lessons'), where('teacherUid', '==', currentUser.uid));
    const snapshot = await getDocs(ownLessons);
    records = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    records.sort((a, b) => String(b.createdAtClient || '').localeCompare(String(a.createdAtClient || '')));
    updateDashboardMetrics();
    if (window.EVLessonTools?.refreshFromCloud) await window.EVLessonTools.refreshFromCloud();
    else renderHistory();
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
