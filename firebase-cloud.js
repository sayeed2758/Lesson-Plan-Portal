import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, updateProfile,
  reauthenticateWithCredential, EmailAuthProvider, updatePassword,
  sendPasswordResetEmail
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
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
const statusTitle = $('#cloudStatusTitle');
const statusText = $('#cloudStatusText');
const statusDot = $('#cloudStatusDot');
window.EVAuthModuleLoaded = true;

let auth = null;
let db = null;
let currentUser = null;
let createMode = authForm?.dataset.authMode === 'create';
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

function setCloudStatus(user) {
  currentUser = user || null;
  if (statusDot) statusDot.classList.toggle('online', !!user);
  if (statusTitle) statusTitle.textContent = user ? (user.displayName || user.email || 'Teacher Account') : 'Teacher Cloud Workspace';
  if (statusText) statusText.textContent = user ? 'Signed in · Your lesson records sync to Firebase.' : 'Sign in to save lessons and view your history across devices.';
  if (signInButton) {
    signInButton.disabled = false;
    signInButton.textContent = user ? 'My Account' : 'Teacher Sign In';
  }
  if (historyButton) historyButton.disabled = !user;
  if (signOutButton) signOutButton.hidden = !user;
  createMode = authForm?.dataset.authMode === 'create';
  if (authSubmit) authSubmit.textContent = createMode ? 'Create Account' : 'Sign In';
  if (authForm) authForm.hidden = !!user;
  if (authModeToggle) authModeToggle.hidden = !!user;
  if (profilePanel) profilePanel.hidden = !user;
  if (!user) {
    passwordForm?.reset();
    if (profileStatus) profileStatus.textContent = '';
    if (passwordStatus) passwordStatus.textContent = '';
  }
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
  updateDashboardMetrics();
}

function formatAccountDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function firebaseReady() {
  return Boolean(
    typeof firebaseConfig?.apiKey === 'string' && firebaseConfig.apiKey.length > 10 && !firebaseConfig.apiKey.startsWith('PASTE_')
    && typeof firebaseConfig?.authDomain === 'string' && firebaseConfig.authDomain.includes('.')
    && typeof firebaseConfig?.projectId === 'string' && firebaseConfig.projectId.length > 3 && !firebaseConfig.projectId.startsWith('YOUR_')
    && typeof firebaseConfig?.appId === 'string' && firebaseConfig.appId.length > 10
  );
}

function errorMessage(error) {
  const messages = {
    'auth/invalid-credential': 'Email or password is incorrect. Check both fields and try again.',
    'auth/invalid-login-credentials': 'Email or password is incorrect. Check both fields and try again.',
    'auth/wrong-password': 'Password is incorrect. Check it and try again.',
    'auth/user-not-found': 'No teacher account was found for this email. Check the email or create an authorised account.',
    'auth/email-already-in-use': 'This email already has an account. Please sign in instead.',
    'auth/weak-password': 'Use a stronger password with at least 6 characters.',
    'auth/password-does-not-meet-requirements': 'Your password does not meet the Firebase password policy. Choose a stronger password and try again.',
    'auth/invalid-email': 'Please enter a valid teacher email address.',
    'auth/missing-password': 'Enter your password to continue.',
    'auth/operation-not-allowed': 'Email/password sign-in is disabled in Firebase Authentication. Enable the Email/Password provider in Firebase Console.',
    'auth/configuration-not-found': 'Firebase Authentication is not configured for this project. Enable Email/Password in Firebase Console and check the project settings.',
    'auth/operation-not-supported-in-this-environment': 'This sign-in operation is not supported in the current browser or Android WebView. Update the app and allow secure HTTPS access.',
    'auth/unsupported-first-factor': 'This account uses a sign-in method that is not supported by the current teacher portal. Contact the portal administrator.',
    'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
    'auth/too-many-requests': 'Too many attempts. Please wait a little before trying again.',
    'auth/user-disabled': 'This teacher account has been disabled. Contact the portal administrator.',
    'auth/invalid-api-key': 'Firebase API key is invalid. Check firebase-config.js.',
    'auth/app-not-authorized': 'This website is not authorised in Firebase. Check the authorised domains in Firebase Console.',
    'auth/unauthorized-domain': 'This website domain is not allowed in Firebase Authentication. Add it to the authorised domains in Firebase Console.',
    'auth/internal-error': 'Firebase returned an internal sign-in error. Check the project setup and try again.',
    'ev/request-timeout': 'Firebase did not respond within 20 seconds. Check your internet connection and try again.',
    'auth/requires-recent-login': 'Please verify your current password again, then retry.',
    'permission-denied': 'Firebase rules blocked this action. Check the Firestore rules setup.'
  };
  if (error?.code && messages[error.code]) return messages[error.code];
  if (error?.code) return `The request failed (${error.code}). Check your connection and Firebase Authentication settings.`;
  return error?.message || 'Something went wrong. Please try again.';
}

function updateDashboardMetrics() {
  const records = window.EVLessonTools?.getRecords?.() || [];
  const lessonCount = $('#metricLessonCount');
  const classCount = $('#metricClassCount');
  const latest = $('#metricRecent');
  if (lessonCount) lessonCount.textContent = String(records.length);
  if (classCount) classCount.textContent = String(new Set(records.map((item) => String(item.classNumber || '')).filter(Boolean)).size);
  if (latest) latest.textContent = records[0]?.dateLabel || '—';
}
window.addEventListener('ezee:records-updated', updateDashboardMetrics);

function setInitialCloudState() {
  if (statusText) statusText.textContent = 'Connecting to Firebase…';
  if (historyButton) historyButton.disabled = true;
  if (signInButton) { signInButton.disabled = true; signInButton.textContent = 'Connecting…'; }
  if (!firebaseReady()) {
    if (statusText) statusText.textContent = 'Firebase setup pending. Check firebase-config.js.';
    if (signInButton) { signInButton.disabled = false; signInButton.textContent = 'Teacher Sign In'; }
    setAuthStatus('Firebase setup is incomplete. Check firebase-config.js before signing in.', 'error');
    window.EVCloud = { configured: false, get user() { return currentUser; } };
    return;
  }
  try {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    window.EVCloud = { configured: true, get user() { return currentUser; }, get ready() { return Boolean(auth && db); } };
    onAuthStateChanged(auth, async (user) => {
      setCloudStatus(user);
      if (user && pendingLesson) {
        const lesson = pendingLesson;
        pendingLesson = null;
        await saveLesson(lesson);
      }
    }, (error) => {
      setAuthStatus(`Firebase authentication could not start: ${errorMessage(error)}`, 'error');
      if (signInButton) signInButton.disabled = false;
    });
  } catch (error) {
    if (statusText) statusText.textContent = 'Firebase could not initialise. Check the web app configuration.';
    if (signInButton) { signInButton.disabled = false; signInButton.textContent = 'Teacher Sign In'; }
    setAuthStatus(`Firebase could not initialise: ${errorMessage(error)}`, 'error');
    window.EVCloud = { configured: false, get user() { return currentUser; } };
  }
}
setInitialCloudState();

function openTeacherAccount() {
  if (!auth) {
    open(accountDialog);
    setAuthStatus('Firebase is still connecting or is not configured. Check your internet connection and Firebase settings, then reload the portal.', 'error');
    return;
  }
  setAuthStatus('');
  createMode = false;
  if (authForm) authForm.dataset.authMode = 'signin';
  if (authModeHint) authModeHint.textContent = currentUser
    ? `Signed in as ${currentUser.email || 'teacher'}. Your records are private to this account.`
    : 'Sign in with your existing teacher account. Only trusted teachers should create accounts.';
  if (authModeToggle) {
    authModeToggle.hidden = !!currentUser;
    authModeToggle.textContent = 'Create Account';
  }
  if (authSubmit) authSubmit.textContent = 'Sign In';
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
  if (!currentUser) {
    setAuthStatus('Please sign in with your teacher email and password to open private lesson records.', 'error');
    open(accountDialog);
    return;
  }
  open(historyDialog);
  if (window.EVLessonTools?.loadAllRecords) await window.EVLessonTools.loadAllRecords(false);
  else toast('Your teaching records are still loading. Please refresh the diary in a moment.');
});

[authEmail, authPassword].forEach((input) => input?.addEventListener('input', () => {
  if (authStatus?.dataset.state === 'error') setAuthStatus('');
}));

function withTimeout(promise, milliseconds = 20000) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = window.setTimeout(() => reject(Object.assign(new Error('Firebase request timed out. Check your connection and try again.'), { code: 'ev/request-timeout' })), milliseconds);
    })
  ]).finally(() => window.clearTimeout(timer));
}

authForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!auth) { setAuthStatus('Firebase is not ready. Check firebase-config.js and reload the portal.', 'error'); return; }
  const email = authEmail.value.trim();
  const password = authPassword.value;
  if (!email) { setAuthStatus('Enter your teacher email address.', 'error'); authEmail.focus(); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setAuthStatus('Enter a valid email address, for example name@example.com.', 'error'); authEmail.focus(); return; }
  if (!password || password.length < 6) { setAuthStatus('Enter a password with at least 6 characters.', 'error'); authPassword.focus(); return; }
  createMode = authForm.dataset.authMode === 'create';
  setAuthStatus('');
  setButtonBusy(authSubmit, true, createMode ? 'Creating account…' : 'Signing in…');
  try {
    if (createMode) {
      const credential = await withTimeout(createUserWithEmailAndPassword(auth, email, password), 20000);
      try { await updateProfile(credential.user, { displayName: email.split('@')[0] }); } catch (profileError) { console.warn('Initial profile name could not be saved:', profileError); }
      setAuthStatus('Teacher account created successfully. Your profile is ready below.', 'success');
    } else {
      await withTimeout(signInWithEmailAndPassword(auth, email, password), 20000);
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
  if (!currentUser || !auth) { setAuthStatus('Please sign in to edit teacher information.', 'error'); return; }
  if (!profileForm.reportValidity()) return;
  const name = teacherDisplayName?.value.trim() || '';
  if (name.length < 2) { if (profileStatus) profileStatus.textContent = 'Enter your full name (at least 2 characters).'; return; }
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
  if (!currentUser || !auth) { if (passwordStatus) passwordStatus.textContent = 'Please sign in to change your password.'; return; }
  if (!passwordForm.reportValidity()) return;
  const currentPassword = $('#accountCurrentPassword')?.value || '';
  const newPassword = $('#accountNewPassword')?.value || '';
  const confirmPassword = $('#accountConfirmPassword')?.value || '';
  if (newPassword.length < 8) { if (passwordStatus) passwordStatus.textContent = 'Choose a new password with at least 8 characters.'; return; }
  if (newPassword !== confirmPassword) { if (passwordStatus) passwordStatus.textContent = 'New password and confirmation do not match.'; return; }
  if (newPassword === currentPassword) { if (passwordStatus) passwordStatus.textContent = 'Choose a password different from your current password.'; return; }
  if (!currentUser.email) { if (passwordStatus) passwordStatus.textContent = 'This account does not have an email address for password verification.'; return; }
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
  if (!auth || !currentUser?.email) { if (passwordStatus) passwordStatus.textContent = 'Sign in with your teacher email to request a password reset.'; return; }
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
    setAuthStatus('You have been signed out. Sign in again to access your private teaching records.', 'success');
    toast('Signed out successfully.');
  } catch (error) {
    setAuthStatus(errorMessage(error), 'error');
    toast(errorMessage(error));
  } finally {
    setButtonBusy(signOutButton, false);
  }
});

async function saveLesson(lesson) {
  if (!auth || !db) { toast('Lesson message is ready, but Firebase is not connected.'); return; }
  if (!currentUser) {
    pendingLesson = lesson;
    toast('Lesson prepared. Sign in through Teacher Portal to save it to your cloud history.');
    return;
  }
  try {
    await addDoc(collection(db, 'lessons'), {
      ...lesson,
      teacherUid: currentUser.uid,
      teacherEmail: currentUser.email || '',
      createdAt: serverTimestamp(),
      createdAtClient: new Date().toISOString()
    });
    toast('Lesson saved to your Firebase cloud history.');
    if (window.EVLessonTools?.loadAllRecords) await window.EVLessonTools.loadAllRecords(false);
    else window.dispatchEvent(new CustomEvent('ezee:lesson-saved'));
  } catch (error) {
    toast(`Message generated, but cloud save failed: ${errorMessage(error)}`);
  }
}

window.addEventListener('ezee:lesson-created', (event) => {
  saveLesson(event.detail || {});
});

updateDashboardMetrics();
