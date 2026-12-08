# EZEE VISION CHAMPUA – Version 1.5.3

## Button & Interaction System

Phase 15 standardises button feedback and interaction states while preserving the Phase 13 page layout and visual direction. The rejected Phase 14 dashboard layout is not included.

### Included
- Phase 13 versions of `index.html`, `design-system.css` and `script.js` to restore the previous approved page layout
- Consistent keyboard focus indicators across buttons, links and controls
- Subtle and quick press feedback for mouse, keyboard and touch interactions
- Consistent minimum height for text action buttons on mobile
- Clear selected states for theme, sound and sound-pack controls
- Disabled and `aria-disabled` states that remain readable
- Inline loading spinner for real asynchronous actions
- Reduced-motion support
- Accessible busy states for sign-in, sign-out, history refresh and record deletion
- No changes to lesson fields, syllabus data or saved lesson format

### Files in this package
- `index.html` – Phase 13 page structure with Phase 15 stylesheet linked
- `style.css` – unchanged original page stylesheet (not included in changed-files ZIP)
- `design-system.css` – Phase 13 design-system base, restoring the previous visual layout
- `script.js` – Phase 13 application interactions and existing theme/sound selected states
- `phase15-interactions.css` – dedicated button and interaction states
- `firebase-cloud.js` – accessible busy states for real asynchronous actions
- `README.md` and `VERSION.txt` – phase documentation and version marker

Firebase configuration, Firestore rules, teacher-specific record access, class syllabus content, Android wrapper and saved record structure are preserved.


## Phase 15.1 update

- Replaced the topic multi-select dropdown with a touch-friendly checkbox list.
- Multiple checked topics remain synchronised with the original lesson data flow and are stored as a `topics` array.
- Manual topic entry remains available through the final checkbox option.
- Replaced the Kalam handwritten font with the device's standard system UI font across the portal.
- Removed the external Google Fonts dependency.

The existing Phase 15 layout, Firebase authentication, history, CSV tools and A4 diary flow are preserved.

## Attendance Management (v1.4.1)

The app now has three fixed bottom tabs: **Home**, **Attendance**, and **Teacher Portal**. The Teacher Portal retains the existing teacher sign-in and lesson-history flow. Attendance is a separate, teacher-authenticated workspace for Classes 4–10. All supplied roster students are assigned to Evening Batch. Morning Batch is selectable only for Classes 6 and 10.

### Attendance workflow

1. Sign in from Teacher Portal using the existing Firebase Email/Password account.
2. Open Attendance and select Class, Batch, and Date.
3. In Student Register, tap **Import Supplied Student List** to import the 114 verified students from Classes 4, 5, 6, 7, 9 and 10 into Evening Batch. Matching Class + Batch + Student ID records are skipped and never overwritten. Add/edit/delete individual students as needed.
4. In Daily Attendance, mark every student as Present, Absent, Leave, or Late. Late requires a number of minutes (1–240).
5. Save the date/class/batch record. Reopen the same date to edit and save it again.
6. Print the daily absentee-only A4 page. It contains the small EV logo, EZEE VISION CHAMPUA branding, the supplied Champua address, a red ABSENTEES heading, and only the Sl. No. / Student ID / Name columns. Present, Leave and Late students are intentionally excluded from this print.
7. Use Monthly Reports to export a class/batch monthly CSV or view/export/print an individual student's monthly report.

### Firebase setup required once

Attendance uses the existing Firebase project and authenticated teacher account. It stores data in two new Firestore collections:

- `attendanceStudents` — the active student register (teacher-owned records).
- `attendanceDays` — one saved snapshot per date + class + batch. Each entry stores a Student ID and name snapshot so historical reports remain available even if a student is later removed from the active register.

**Important:** after uploading this project, publish the updated `firestore.rules` file in Firebase Console → Firestore Database → Rules. The existing rules only covered `lessons`; without the two attendance rule blocks, attendance reads/writes will be rejected with `permission-denied`. The rules restrict student and attendance records to the signed-in teacher UID. Do not make these collections public.

No student roster has been prefilled. Add students manually after signing in. The user will provide the verified Class 4–10 Student ID/name lists separately before any bulk roster is added.

### Attendance data and reports

- Class values: 4, 5, 6, 7, 8, 9, 10.
- Batch values: Evening for all classes; Morning is available only for Classes 6 and 10.
- Supplied roster: 114 verified students are ready for import, all in Evening Batch. The 15 Class 8 names are not imported because the photo cuts off the leading digits of their Student IDs; see `CLASS-8-ID-REVIEW-REQUIRED.md`.
- Status values: Present, Absent, Leave, Late.
- Shared daily record key: date + class + batch (all approved teachers view and edit the same institute record; creator/updater metadata preserves the teacher audit trail).
- Monthly attendance rate: (Present + Late) ÷ (Present + Absent + Late) × 100. Leave days are excluded from the rate denominator and shown separately.
- Deleting a student removes the active register document only. Previously saved attendance day snapshots are retained for monthly reporting.

### Release notes

`VERSION.txt` identifies the current release. The Android module and GitHub Actions APK workflow use versionName 1.5.2 / versionCode 6. Android Back asks the web app to close a dialog or return from Attendance/Teacher Portal to Home before navigating backward or exiting.


### Supplied student roster update (1.4.1)

The package includes `attendance-roster.js` and `ATTENDANCE-ROSTER-VERIFIED.csv`. After teacher sign-in, use **Import Supplied Student List** in Attendance → Student Register. The import writes only Student ID, Student Name, Class, Batch and the standard Firebase ownership/timestamps; it does not write attendance statuses or fees/paid notes. Re-running the import skips existing Class + Batch + Student ID matches.

The Class 8 photo is cropped on the left side of the Student ID column. Its 15 names are preserved in `CLASS-8-ID-REVIEW-REQUIRED.md`, but no Class 8 records are imported until their full IDs can be verified. No ID digits have been guessed.


## Version 1.5.0 — Shared Attendance

Attendance is shared between the two currently approved teacher emails: `creativesayeedd@gmail.com` and `aqueelenamullah@gmail.com`. Both use their existing Firebase Auth email/password accounts. Publish the updated `firestore.rules` in Firebase Console before testing. Other teachers' accounts and passwords are not removed, but additional email addresses must be added to both the allowlist in `firebase-cloud.js` and `approvedAttendanceTeacher()` in `firestore.rules` before they can use shared Attendance. Lesson History remains private to each teacher UID. See `ATTENDANCE-SETUP-GUIDE.md` for deployment and verification steps.


## Version 1.5.2 — Attendance report and PDF sharing

- A4 daily attendance report now includes both Absent and Late entries; Late rows show the saved delay in minutes.
- Class teacher signature name is prefilled for Classes 4–10: Abdur Rahman Sir (4), Takmil Sir (5), Shahid Sir (6 and 8), Zeeshan Sir (7 and 10), and Enam Sir (9).
- Founder signature supplied for this update is included in the report assets.
- Added Share PDF · WhatsApp. In the Android app it uses Android Sharesheet with an application/pdf attachment; supported mobile browsers use Web Share file sharing. Where file sharing is unavailable, the PDF downloads for manual WhatsApp attachment.
- Print Report · A4 remains available. Daily reports require saved attendance.
- Android version metadata updated to 1.5.2 / versionCode 6.


## Version 1.5.3 — Attendance deletion controls

- Daily Attendance now shows **Delete Saved Attendance** when the selected date/class/batch already has a saved sheet. The button is disabled while unsaved edits exist.
- Monthly Reports now has a **Delete** action on each date row. Use it to remove an accidental test sheet or an extra saved row without removing other dates/classes/batches.
- Deletion is permanent and shared: all approved Attendance teachers see the record disappear. A confirmation is required, and a Firestore transaction checks the record version so a teacher cannot delete a sheet that another teacher has just changed.
- Student register records, other dates, and Lesson Plan history are not deleted by these controls.
- Existing `firestore.rules` already allow approved Attendance teachers to delete `attendanceDays`; no rules update is required for this release.
