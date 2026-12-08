# EZEE VISION CHAMPUA — Shared Attendance Setup (v1.5.0)

## What this release changes

- Attendance is now an institute-wide shared register for the two currently approved teacher emails:
  - `creativesayeedd@gmail.com`
  - `aqueelenamullah@gmail.com`
- Both teachers sign in with their existing Firebase Email/Password accounts. No account is recreated, deleted, or password-reset by this update.
- Both approved teachers can view, add, edit, and delete students and view/edit attendance for every class and batch.
- Firestore `onSnapshot()` listeners keep the student register and attendance sheets updated on all connected devices in real time.
- Attendance writes store creator and last-editor UID/email plus a client timestamp for audit visibility.
- Concurrent edits to the same daily sheet are protected with a Firestore transaction and version check. A stale edit is rejected instead of silently overwriting the other teacher's newer save.
- Lesson documents remain private to the original signed-in teacher. The `lessons` Firestore rules and UID-filtered Lesson History query are unchanged.

## Firebase Console deployment — required

1. Deploy the website files from this release.
2. Open Firebase Console → `lesson-plan-593ef` → **Firestore Database → Rules**.
3. Replace the rules with the included `firestore.rules` and click **Publish**.
4. Do not delete or recreate users in Firebase Authentication. Do not change their passwords or Email/Password provider.
5. Do not change `firebase-config.js`; it continues to point to the existing Firebase project.
6. Authentication users whose email is one of the two approved values above receive shared Attendance access after the new Firestore Rules are published.
7. Other existing teachers can continue using their existing sign-in for their private Lesson History, but Attendance remains unavailable to them until the institute administrator adds their email to BOTH:
   - `APPROVED_ATTENDANCE_EMAILS` in `firebase-cloud.js`
   - the `approvedAttendanceTeacher()` email list in `firestore.rules`
   Then publish the updated rules and redeploy the site.

## Shared data model

- `attendanceStudents/{studentDocId}` — one institute-wide student register. New entries use a deterministic class/batch/student ID document key to reduce accidental duplicates.
- `attendanceDays/{date_class_batch}` — one shared daily sheet per date, class, and batch. Older teacher-prefixed attendance IDs are retained and remain readable/editable by the approved teachers; they are not deleted by this release.
- `lessons/{lessonId}` — unchanged personal lesson records, still restricted by `teacherUid`.

Older attendance records created before shared access are not bulk-copied or deleted. Existing legacy daily sheets are continued using their existing document IDs on save. If historical duplicate sheets exist for the same date/class/batch from multiple teacher accounts, review them before manually merging; this release does not guess which conflicting version should win.

## Attendance rules

- Attendance is available for Classes 4–10.
- Evening Batch is available for every class. Morning Batch is available only for Classes 6 and 10.
- All approved teachers can manage all classes; class ownership is not enforced.
- Each saved edit records `updatedByUid`, `updatedByEmail`, and `updatedAtClient`.
- If another teacher updates the same daily sheet while a teacher has unsaved marks, the stale save is rejected with a conflict message. The teacher should change away from and back to the same class/date after confirming discard, review the latest records, and reapply any intended corrections.

## Student roster

- The packaged verified roster contains 114 entries for Classes 4, 5, 6, 7, 9, and 10, all in Evening Batch.
- Class 8 entries are excluded until complete Student IDs can be verified from a clearer source image.
- The first approved teacher to import the roster writes to the shared institute register. The second teacher sees the same students automatically; repeated import skips matching Class + Batch + Student ID records.
- No attendance status, fee detail, or handwritten paid note is imported.

## Verification checklist

Use the two existing teacher accounts and their current passwords:

1. Sign in as `creativesayeedd@gmail.com` and confirm the shared Attendance register loads after rules are published.
2. Add a temporary test student to Class 4 Evening; sign in on another browser/device as `aqueelenamullah@gmail.com` and confirm the student appears without refreshing.
3. Mark and save a test attendance sheet as Teacher 1; confirm Teacher 2 sees the saved sheet automatically.
4. Edit that sheet as Teacher 2; confirm Teacher 1 sees the updated statuses and updated-by metadata is written.
5. Try to sign in with a teacher email not in the allowlist; confirm Lesson History remains available to that teacher account but Attendance is denied.
6. Confirm the original teacher accounts and passwords still work.
7. Test two simultaneous edits to one daily sheet; the second stale save should be rejected rather than silently overwriting the first save.

## Verification limitation

This package can be statically checked, but it cannot publish Firestore Rules or sign in to the user's Firebase project from the ZIP build environment. Real two-account/device tests must be performed after deploying the files and publishing the included rules in the Firebase Console.


## Version 1.5.1 report and share changes

No additional Firebase changes are required for the PDF report enhancement. Existing saved `Late` entries already carry `lateMinutes`; the report now displays those values. Class teacher signature is selected by class, and the supplied founder signature is stored in `assets/founder-signature.png` / `assets/founder-signature.jpg`.

Save attendance first, then use **Share PDF · WhatsApp**. In the Android app, choose WhatsApp from the Android Sharesheet and select the class group. In a supported browser, choose WhatsApp from the Web Share file sheet. If file sharing is unavailable, the PDF downloads and can be attached as a WhatsApp Document.
