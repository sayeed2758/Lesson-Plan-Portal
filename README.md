# EZEE VISION CHAMPUA — Lesson Plan Portal (Phase 6)

## Phase 6 — Class 6 Syllabus Integration

- Class 6 English Literature (Poorvi): five unit groups and all 16 chapter titles. Chapter numbers follow the sequential numbering in the Poorvi book (1–16).
- Class 6 English Language: manual Chapter and Topic entry, as requested.
- Class 6 Mathematics (Ganita Prakash): Chapters 1–10 with the supplied topic/subtopic choices.
- Class 6 Science (Curiosity): Chapters 1–12 with the supplied topic/activity choices.
- Class 6 Social Science (Exploring Society: India and Beyond): Chapters 1–14. Chapter 14, “Economic Activities Around Us”, has been added after checking the current NCERT catalogue; the user’s supplied list ended at Chapter 13.
- The Book / Unit / Part dropdown adapts to the selected Class 6 subject. English Literature shows Unit 1–5; the other mapped subjects show their corresponding textbook label.
- Classes 7–10 remain on manual Chapter and Topic entry until their lists are supplied.
- All Class 6 chapter/topic names are selectable; use “Other — enter … manually” to cover any school-specific change or alternate edition.

### Subject-label clarification
The user’s original section B was headed “Social Science”, but its chapter list (Patterns in Mathematics, Lines and Angles, Fractions, etc.) is Mathematics. This build maps those chapters to **Mathematics**. Social Science is section D.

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
- Class 6–10 lesson plan workflow; Class 6 has a preloaded chapter/topic database, while Classes 7–10 retain manual entry.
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

## NCERT book references

The database contains only short chapter/section labels for dropdown navigation; it does not contain copied textbook passages, page scans or PDF files. NCERT's online textbook catalogue is the reference point for book titles and the current Social Science chapter count. See the official book pages linked below:
- Poorvi (English): https://ncert.nic.in/textbook.php?gepr1=ps-2
- Ganita Prakash (Mathematics): https://ncert.nic.in/textbook.php?fegp1=0-10
- Curiosity (Science): https://ncert.nic.in/textbook.php?hecu1=10-13
- Exploring Society: India and Beyond (Social Science): https://ncert.nic.in/textbook.php?fees1=6-14
- NCERT textbook catalogue and copyright/use notice: https://ncert.nic.in/textbook.php

The Social Science book currently lists 14 chapters; Chapter 14 is “Economic Activities Around Us”. The user-provided list contained Chapters 1–13, so Chapter 14 has been added with section labels drawn from current publicly available chapter structure. Please compare with the physical book used by the school before the full school-wide rollout.

For future classes or alternate editions, add data under `SYLLABUS_DATA` in `script.js`.


## Phase 7 — Classes 6–10 Syllabus Library (2026–27)

This update keeps the existing Phase 6 Class 6 data and adds Classes 7, 8, 9 and 10 to the lesson-plan dropdowns.

- Class 7: Poorvi; Ganita Prakash Part I & II; Curiosity; Exploring Society: India and Beyond Part I & II.
- Class 8: Poorvi; Ganita Prakash Part I & II; Curiosity; Exploring Society: India and Beyond Part I & II.
- Class 9: Kaveri; Ganita Manjari Part I & II; Exploration; Understanding Society: India and Beyond Part I & II.
- Class 10: First Flight, Footprints Without Feet, Mathematics, Science and the four current Social Science NCERT titles. These are the latest 2026–27 reprints of the existing Class 10 books, not a new Class 10 series.
- English Language remains manual entry for every class.

Where the contents page provides a named unit/reading list, those names are available in the Topic dropdown. For chapter entries without a verified fixed list of subtopics, the manual Topic field is shown instead of guessing subtopics.

### Deployment
Upload the contents of this extracted project folder to the root of your existing GitHub repository, replacing matching files. Keep the `assets/` folder. Commit the changes; Vercel will redeploy automatically. The Firebase configuration file is retained from the working Phase 6 project.
