# EZEE VISION CHAMPUA — Lesson Plan Portal

**Unified source release: 1.3.1**

A mobile-first teacher workspace for Classes 6–10. Teachers can prepare lesson plans, select Period 1/2 and multiple topics, generate class-group messages, save teacher-private lesson records, review a Digital Teaching Diary, export/import CSV files, print A4 reports and view teaching analytics.

## App screens

The portal uses four persistent app destinations:

1. **Home** — welcome section, class search and Class 6–10 chooser. Home ends after the class cards.
2. **Teacher Portal** — secure cloud workspace, sign-in, lesson history entry point, Teaching Analytics entry point and teacher teaching summary.
3. **Digital Teaching Diary** — a separate full-screen destination with search, class/subject/month/period filters, refresh, CSV import/export and A4 print.
4. **Account** — separate teacher profile and security screen. Display name can be edited; email and account metadata are read-only; password changes use Firebase re-authentication. Existing passwords are never retrieved or displayed.

Android Back closes the currently open app panel first, then returns from Teacher Portal to Home, then uses WebView history or exits.

## Consolidated web source layout

The phase-by-phase UI assets are merged into two files:

- `app.css` — the complete stylesheet stack, in cascade order: base style, design system, lesson interactions/form, motion, diary, analytics, accessibility, navigation, account and screen-flow refinements.
- `app.js` — the browser UI scripts in dependency order: core portal script, motion lifecycle, analytics, accessibility and app navigation.

The Firebase services intentionally remain separate ES modules because they have different responsibilities and share the Firebase SDK:

- `firebase-config.js` — Firebase web-app configuration only. This is public client configuration, not a service-account key.
- `firebase-cloud.js` — Authentication, profile/password actions and saving newly created lesson documents.
- `lesson-tools.js` — one owner for teacher-scoped lesson history, filters, CSV import/export and A4 diary printing. Analytics reads its record snapshot instead of issuing a second history query.

`index.html` loads only `app.css`, `app.js` and the two Firebase feature modules. Do not re-add phase CSS/JS files to the page.


## Interaction reliability update 1.3.1

- Topic checkboxes and Classwork Status radio cards use native browser activation. Do not add delegated click handlers that call `preventDefault()` and manually toggle `checked`; that can cancel the browser's activation in Android WebView.
- Lesson submission validates the complete form in one place and shows inline feedback for the first missing field. Review/message generation errors are shown in the form instead of failing silently.
- Firebase Sign In/Create Account uses the current `data-auth-mode`, has a 20-second request timeout, restores the submit button after failure, and displays common Firebase configuration/network/credential errors inside the Account screen.
- The Home screen ends after class selection. Digital Teaching Diary remains a separate bottom-navigation destination.
- See `FIX-REPORT.md` for confirmed root cause and test scope.

## Firebase setup and data safety

1. In Firebase Authentication, enable **Email/Password** and add the deployed website domain to authorised domains.
2. Deploy `firestore.rules` to the Firebase project configured in `firebase-config.js`.
3. Keep the existing project ID and application credentials unless you deliberately migrate the Firebase project. Never add Firebase service-account/private keys to browser code or Git.
4. Each lesson document is associated with `teacherUid`; the Firestore rules restrict reads and changes to the signed-in teacher's own records.
5. Test CSV import/delete and profile/password flows with a dedicated test teacher account before using real teaching data.

The history module loads records for the signed-in teacher without an arbitrary 300-record cap. Very large datasets may eventually need Firestore pagination to manage read volume and mobile memory.

## Android app

The `android-app/` directory contains a native WebView wrapper. GitHub Actions builds the APK when files in `android-app/**` or the APK workflow change. See [`android-app/README.md`](android-app/README.md) for build/install instructions. The wrapper requires the deployed website and internet access.

## Source file cleanup

This package already uses the consolidated source layout: `app.css` and `app.js` contain the browser styles and UI logic. The older phase-specific CSS/JS files are not included here. Do not upload individual files from older phase ZIPs on top of this release; that would reintroduce duplicate/stale code. Keep the Firebase service modules, `assets/`, Android wrapper and workflow folders because they are required.

# EZEE VISION CHAMPUA — Lesson Plan Portal

**Unified source release: 1.3.1**

A mobile-first teacher workspace for Classes 6–10. Teachers can prepare lesson plans, select Period 1/2 and multiple topics, generate class-group messages, save teacher-private lesson records, review a Digital Teaching Diary, export/import CSV files, print A4 reports and view teaching analytics.

## App screens

The portal uses four persistent app destinations:

1. **Home** — welcome section, class search and Class 6–10 chooser. Home ends after the class cards.
2. **Teacher Portal** — secure cloud workspace, sign-in, lesson history entry point, Teaching Analytics entry point and teacher teaching summary.
3. **Digital Teaching Diary** — a separate full-screen destination with search, class/subject/month/period filters, refresh, CSV import/export and A4 print.
4. **Account** — separate teacher profile and security screen. Display name can be edited; email and account metadata are read-only; password changes use Firebase re-authentication. Existing passwords are never retrieved or displayed.

Android Back closes the currently open app panel first, then returns from Teacher Portal to Home, then uses WebView history or exits.

## Consolidated web source layout

The phase-by-phase UI assets are merged into two files:

- `app.css` — the complete stylesheet stack, in cascade order: base style, design system, lesson interactions/form, motion, diary, analytics, accessibility, navigation, account and screen-flow refinements.
- `app.js` — the browser UI scripts in dependency order: core portal script, motion lifecycle, analytics, accessibility and app navigation.

The Firebase services intentionally remain separate ES modules because they have different responsibilities and share the Firebase SDK:

- `firebase-config.js` — Firebase web-app configuration only. This is public client configuration, not a service-account key.
- `firebase-cloud.js` — Authentication, profile/password actions and saving newly created lesson documents.
- `lesson-tools.js` — one owner for teacher-scoped lesson history, filters, CSV import/export and A4 diary printing. Analytics reads its record snapshot instead of issuing a second history query.

`index.html` loads only `app.css`, `app.js` and the two Firebase feature modules. Do not re-add phase CSS/JS files to the page.


## Interaction reliability update 1.3.1

- Topic checkboxes and Classwork Status radio cards use native browser activation. Do not add delegated click handlers that call `preventDefault()` and manually toggle `checked`; that can cancel the browser's activation in Android WebView.
- Lesson submission validates the complete form in one place and shows inline feedback for the first missing field. Review/message generation errors are shown in the form instead of failing silently.
- Firebase Sign In/Create Account uses the current `data-auth-mode`, has a 20-second request timeout, restores the submit button after failure, and displays common Firebase configuration/network/credential errors inside the Account screen.
- The Home screen ends after class selection. Digital Teaching Diary remains a separate bottom-navigation destination.
- See `FIX-REPORT.md` for confirmed root cause and test scope.

## Firebase setup and data safety

1. In Firebase Authentication, enable **Email/Password** and add the deployed website domain to authorised domains.
2. Deploy `firestore.rules` to the Firebase project configured in `firebase-config.js`.
3. Keep the existing project ID and application credentials unless you deliberately migrate the Firebase project. Never add Firebase service-account/private keys to browser code or Git.
4. Each lesson document is associated with `teacherUid`; the Firestore rules restrict reads and changes to the signed-in teacher's own records.
5. Test CSV import/delete and profile/password flows with a dedicated test teacher account before using real teaching data.

The history module loads records for the signed-in teacher without an arbitrary 300-record cap. Very large datasets may eventually need Firestore pagination to manage read volume and mobile memory.

## Android app

The `android-app/` directory contains a native WebView wrapper. GitHub Actions builds the APK when files in `android-app/**` or the APK workflow change. See [`android-app/README.md`](android-app/README.md) for build/install instructions. The wrapper requires the deployed website and internet access.

## Repository cleanup — remove obsolete phase files

After uploading this consolidated project, delete the following old files from the GitHub repository root. Their contents are already merged into `app.css` or `app.js`:

### Old CSS files to delete

- `style.css`
- `design-system.css`
- `phase15-interactions.css`
- `phase16-lesson-form.css`
- `phase17-motion.css`
- `phase18-digital-diary.css`
- `phase19-analytics.css`
- `phase20-accessibility.css`
- `phase21-app-navigation.css`
- `phase22-account-profile.css`
- `phase23-screen-flow.css`

### Old JavaScript files to delete

- `script.js`
- `phase17-motion.js`
- `phase19-analytics.js`
- `phase20-accessibility.js`
- `phase21-app-navigation.js`
- `assets/ev-logo.png` (the optimised replacement is `assets/ev-logo.webp`)

### Do NOT delete these files/folders

- `firebase-config.js`, `firebase-cloud.js`, `lesson-tools.js` — required Firebase ES modules.
- `index.html`, `app.css`, `app.js`, `firestore.rules`, `assets/` — core web app.
- `android-app/`, `.github/workflows/` — Android wrapper and APK build workflow.
- `README.md`, `VERSION.txt` — project documentation/version.

## Recommended upload procedure

1. Download and extract the consolidated ZIP.
2. In GitHub, open the repository root on the intended branch (your current workflow uses `main`).
3. Upload/replace the files from the extracted project, preserving the `.github/` hidden folder and `android-app/` directory structure.
4. Delete the 16 obsolete phase/root CSS and JavaScript files listed above.
5. Commit once after checking the file list. A commit to the Vercel production branch may update the live website immediately.
6. Open the Vercel deployment and test Home, Teacher Portal, Account sign-in errors, Diary, Analytics, lesson save, CSV and print on mobile.

## Validation performed for this consolidated package

- JavaScript parse checks (browser bundle and Firebase ES modules)
- CSS parser check for the merged stylesheet
- HTML parse, duplicate ID check and local-reference check
- Firebase-history ownership review to keep one record-query/render owner
- Android workflow/version consistency review
- ZIP integrity and final file-list check

Automated local checks do not prove that a real Firebase account, deployed Firestore rules, Vercel domain, Android device or GitHub Actions runner will succeed. Verify those live integrations after deployment with a test teacher account.
