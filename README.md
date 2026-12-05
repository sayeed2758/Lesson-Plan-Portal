# EZEE VISION CHAMPUA — Lesson Plan Portal (Phase 5)

## Included in this build

### Phase 4 — Teacher Cloud Accounts
- Firebase Email/Password teacher sign-in and account creation.
- Per-teacher lesson records stored in Cloud Firestore.
- Teachers can load and delete only their own lesson records when the supplied Firestore rules are deployed.
- A lesson made before sign-in is held in the current page session and saved after the teacher signs in.

### Phase 5 — Teacher Dashboard
- Visible Teacher Portal entry in the top navigation and mobile menu.
- Teacher Cloud Workspace panel on the homepage with sign-in/account and Lesson History actions.
- Dashboard statistics: total lessons, classes covered, and latest lesson date.
- Lesson History search plus Class and Subject filters.
- Export the currently filtered lesson history as a CSV file that opens in Excel or Google Sheets.
- Copy or delete an individual saved lesson.

### Existing portal features preserved
- Original EV logo, four animated themes and 12 synthesized sound packs.
- Class 6–10 lesson plan workflow with manual chapter/topic entry.
- Classwork status, classwork details and compulsory homework.
- Copy, native share and WhatsApp handoff for the class-group message.

## Important: folder structure

Keep these files together in the deployed website root:
- `index.html`
- `style.css`
- `script.js`
- `firebase-cloud.js`
- `firebase-config.js`
- `firestore.rules` (reference copy for Firebase Console)
- `assets/ev-logo.png`

Do not upload the project as an extra nested folder. In the GitHub repository that Vercel deploys, upload the contents of this folder at the same level as the existing `index.html`, replacing the old versions. Keep the `assets` folder. Commit the change and wait for Vercel's deployment to finish. Then open the live site and refresh it.

## Firebase setup/checklist

1. In Firebase Console, open Authentication → Sign-in method → Email/Password and make sure it is enabled.
2. In Project settings → Your apps, confirm the Web App configuration in `firebase-config.js` belongs to the same Firebase project.
3. In Firestore Database → Rules, deploy the rules from `firestore.rules`.
4. In Firebase Authentication → Users, check that a teacher test account appears after account creation.
5. In the deployed site, open Teacher Portal → Create Account (or Sign In), then create one test lesson. Open Lesson History to confirm it syncs.

## Security note before public launch

The current build allows a visitor to create a Firebase Email/Password account from the Teacher Portal. Firestore rules isolate lesson documents by the signed-in Firebase UID, so one teacher account cannot read another teacher's lesson documents through these rules. However, the website does not yet have an administrator approval/invite workflow. Do not publish the link as a restricted staff-only portal until teacher registration is limited to the trusted staff, for example by adding a proper server-validated invitation/approval system. A password or access code placed only in front-end JavaScript is not a secure restriction.

Never put Firebase service-account private keys in this website. The web config in `firebase-config.js` is intended for the browser; Firestore security depends on the deployed rules.

## Testing notes

- Test on the Vercel HTTPS URL, not by opening the HTML file directly. Firebase modules require a web server/HTTPS origin.
- Use a test teacher account first.
- If sign-in works but lesson save fails, check Firestore rules and confirm the `lessons` collection is available.
- CSV export runs in the browser and includes the currently filtered results.

## Add chapter/topic lists later

Open `script.js` and find `const SYLLABUS_DATA = {};`. Add the supplied chapter and topic names in that structure. Until then, manual chapter and topic entry is available.
