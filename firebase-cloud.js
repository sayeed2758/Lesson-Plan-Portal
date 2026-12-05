import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, query, where, limit, serverTimestamp, deleteDoc, doc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const $ = (s) => document.querySelector(s);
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
const historySubtitle = $('#historySubtitle');
const historyCount = $('#historyCount');
const statusTitle = $('#cloudStatusTitle');
const statusText = $('#cloudStatusText');
const statusDot = $('#cloudStatusDot');
let auth, db, currentUser = null, createMode = false, records = [];

function toast(message) {
  const node = $('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(window.__evCloudToast);
  window.__evCloudToast = setTimeout(() => node.classList.remove('show'), 3200);
}
function open(dialog) { if (dialog && !dialog.open) dialog.showModal(); }
function close(dialog) { if (dialog?.open) dialog.close(); }
function setCloudStatus(user) {
  currentUser = user || null;
  statusDot?.classList.toggle('online', !!user);
  statusTitle.textContent = user ? (user.displayName || user.email || 'Teacher Account') : 'Teacher Cloud Workspace';
  statusText.textContent = user ? 'Signed in · Your lesson records sync to Firebase.' : 'Sign in to save lessons and view history across devices.';
  signInButton.textContent = user ? 'Account' : 'Teacher Sign In';
  historyButton.disabled = !user;
  signOutButton.hidden = !user;
  authSubmit.textContent = user ? 'Signed In' : (createMode ? 'Create Account' : 'Sign In');
  if (user) authEmail.value = user.email || '';
}
function firebaseReady() {
  return firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('PASTE_') && firebaseConfig.projectId && !firebaseConfig.projectId.startsWith('YOUR_');
}
function errorMessage(error) {
  const map = {
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/email-already-in-use': 'This email already has an account. Please sign in.',
    'auth/weak-password': 'Use a password with at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
    'permission-denied': 'Firebase rules blocked this action. Check the Firestore rules setup.'
  };
  return map[error?.code] || error?.message || 'Something went wrong. Please try again.';
}

if (!firebaseReady()) {
  statusText.textContent = 'Firebase setup pending. Add your project config in firebase-config.js.';
  historyButton.disabled = true;
  window.EVCloud = { configured: false, get user() { return currentUser; } };
} else {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    onAuthStateChanged(auth, (user) => {
      setCloudStatus(user);
      if (user && historyDialog?.open) loadHistory();
    });
    window.EVCloud = { configured: true, get user() { return currentUser; } };
  } catch (error) {
    statusText.textContent = 'Firebase could not initialise. Check firebase-config.js.';
    toast(errorMessage(error));
  }
}

signInButton?.addEventListener('click', () => {
  if (!auth) { open(accountDialog); toast('First add your Firebase web config in firebase-config.js.'); return; }
  if (currentUser) { createMode = false; authModeToggle.hidden = true; authModeHint.textContent = 'You are signed in. Sign out below if you need to switch teacher accounts.'; }
  else { createMode = false; authModeToggle.hidden = false; authModeHint.textContent = 'Sign in to your existing teacher account. New teachers can create an account using the option below.'; }
  setCloudStatus(currentUser);
  open(accountDialog);
});
historyButton?.addEventListener('click', async () => {
  if (!currentUser) { toast('Please sign in as a teacher to view lesson history.'); open(accountDialog); return; }
  open(historyDialog);
  await loadHistory();
});
authModeToggle?.addEventListener('click', () => {
  createMode = !createMode;
  authSubmit.textContent = createMode ? 'Create Account' : 'Sign In';
  authModeToggle.textContent = createMode ? 'Back to Sign In' : 'Create Account';
  authModeHint.textContent = createMode ? 'Create an account using your teacher email. Share access only with trusted teachers.' : 'Sign in to your existing teacher account.';
});
authForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!auth) { toast('Firebase setup pending. Follow README setup steps first.'); return; }
  const email = authEmail.value.trim();
  const password = authPassword.value;
  authSubmit.disabled = true;
  try {
    if (createMode) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: email.split('@')[0] });
      toast('Teacher account created. You are signed in.');
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      toast('Teacher signed in successfully.');
    }
    close(accountDialog);
    authPassword.value = '';
  } catch (error) { toast(errorMessage(error)); }
  finally { authSubmit.disabled = false; }
});
signOutButton?.addEventListener('click', async () => {
  if (!auth) return;
  try { await signOut(auth); close(accountDialog); records = []; toast('Signed out successfully.'); }
  catch (error) { toast(errorMessage(error)); }
});

window.addEventListener('ezee:lesson-created', async (event) => {
  if (!auth || !db) { toast('Lesson message is ready. Configure Firebase and sign in to save it to cloud history.'); return; }
  if (!currentUser) { toast('Message is ready, but sign in to save this lesson in cloud history.'); open(accountDialog); return; }
  const lesson = event.detail || {};
  try {
    await addDoc(collection(db, 'lessons'), {
      ...lesson,
      teacherUid: currentUser.uid,
      teacherEmail: currentUser.email || '',
      createdAt: serverTimestamp(),
      createdAtClient: new Date().toISOString()
    });
    toast('Lesson saved to Firebase cloud history.');
    if (historyDialog?.open) await loadHistory();
  } catch (error) { toast(`Message generated, but cloud save failed: ${errorMessage(error)}`); }
});

async function loadHistory() {
  if (!currentUser || !db) return;
  historySubtitle.textContent = `Records saved by ${currentUser.email || 'this teacher'}`;
  historyList.innerHTML = '<div class="history-empty">Loading your lesson history…</div>';
  try {
    const q = query(collection(db, 'lessons'), where('teacherUid', '==', currentUser.uid), limit(150));
    const snapshot = await getDocs(q);
    records = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    records.sort((a, b) => String(b.createdAtClient || '').localeCompare(String(a.createdAtClient || '')));
    renderHistory();
  } catch (error) {
    historyList.innerHTML = `<div class="history-empty">Could not load history: ${escapeHtml(errorMessage(error))}<br><br>If Firebase requests an index, open the link in the browser console error and create the suggested index.</div>`;
  }
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function renderHistory() {
  const term = (historySearch?.value || '').trim().toLowerCase();
  const filtered = records.filter((r) => [r.classNumber, r.subject, r.chapter, r.topic, r.lessonType, r.classwork, r.homework].join(' ').toLowerCase().includes(term));
  historyCount.textContent = `${filtered.length} lesson${filtered.length === 1 ? '' : 's'}`;
  if (!filtered.length) { historyList.innerHTML = '<div class="history-empty">No lesson records found. Create a lesson plan or change your search.</div>'; return; }
  historyList.innerHTML = filtered.map((r) => `<article class="history-item" data-history-id="${escapeHtml(r.id)}"><div class="history-item-top"><h3>Class ${escapeHtml(r.classNumber)} · ${escapeHtml(r.subject)}</h3><time>${escapeHtml(r.dateLabel || '')}</time></div><p class="history-meta">${escapeHtml(r.chapter || 'Chapter')} · ${escapeHtml(r.topic || 'Topic')} · ${escapeHtml(r.classworkStatus || '')}</p><p class="history-detail"><strong>Classwork:</strong> ${escapeHtml(r.classwork || '')}</p><p class="history-detail"><strong>Homework:</strong> ${escapeHtml(r.homework || '')}</p><div class="history-item-actions"><button class="secondary-action" type="button" data-copy-history="${escapeHtml(r.id)}">Copy Message</button><button class="secondary-action" type="button" data-delete-history="${escapeHtml(r.id)}">Delete</button></div></article>`).join('');
}
historySearch?.addEventListener('input', renderHistory);
$('#historyRefresh')?.addEventListener('click', loadHistory);
historyList?.addEventListener('click', async (event) => {
  const copyButton = event.target.closest('[data-copy-history]');
  const deleteButton = event.target.closest('[data-delete-history]');
  if (copyButton) {
    const record = records.find((r) => r.id === copyButton.dataset.copyHistory);
    if (record?.message) { try { await navigator.clipboard.writeText(record.message); toast('Lesson message copied.'); } catch { toast('Clipboard unavailable in this browser.'); } }
  }
  if (deleteButton) {
    const record = records.find((r) => r.id === deleteButton.dataset.deleteHistory);
    if (!record || !confirm('Delete this saved lesson record? This cannot be undone.')) return;
    try { await deleteDoc(doc(db, 'lessons', record.id)); records = records.filter((r) => r.id !== record.id); renderHistory(); toast('Lesson record deleted.'); }
    catch (error) { toast(errorMessage(error)); }
  }
});
