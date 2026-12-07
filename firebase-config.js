// EZEE VISION CHAMPUA - Firebase Web App Configuration
// These web configuration values identify your Firebase project.
// Keep Firestore Security Rules enabled; never add service-account private keys here.
export const firebaseConfig = {
  apiKey: "AIzaSyB1mQq3FXHQxvMLTd6ubax_y_nlVx8A-MA",
  authDomain: "lesson-plan-593ef.firebaseapp.com",
  projectId: "lesson-plan-593ef",
  storageBucket: "lesson-plan-593ef.firebasestorage.app",
  messagingSenderId: "169783406429",
  appId: "1:169783406429:web:f7ae0ae27dafcac83502b4"
};

// Load the class-period, multi-topic, CSV and A4 diary tools only after
// the existing portal scripts and Firebase cloud module have initialized.
if (typeof window !== 'undefined') {
  const loadLessonTools = () => {
    import('./lesson-tools.js').catch((error) => {
      console.error('EZEE VISION lesson tools could not load:', error);
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadLessonTools, { once: true });
  } else {
    loadLessonTools();
  }
}
