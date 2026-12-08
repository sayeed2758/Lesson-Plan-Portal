# Attendance Delete / Undo Update — Version 1.5.3

## New controls

1. **Daily Attendance → Delete Saved Attendance** appears only when the selected class, batch and date already has a saved attendance sheet. It is disabled while unsaved edits exist. After confirmation, the full sheet for that exact date/class/batch is deleted from the shared Firestore `attendanceDays` collection.
2. **Monthly Reports → Action → Delete** removes the one attendance document represented by that row. This is useful for removing accidental test dates or duplicate historical sheets. It does not delete other dates, classes, batches, students, or Lesson Plan history.

## Safety

- Both operations require an explicit confirmation.
- Deletion uses a Firestore transaction and checks `updatedAtClient`; if another teacher changed the record after it was loaded, deletion is blocked and the user must refresh/review.
- Existing `firestore.rules` already allow approved shared Attendance teachers to delete `attendanceDays` documents. No rules change is required.
- Deleted attendance sheets are removed for all approved teachers because Attendance is shared.
- This is a permanent delete, not an archive/undo bin. Make sure the date/class/batch is correct before confirming.

## Files changed

- `attendance.js` — delete actions, confirmation and report refresh.
- `firebase-cloud.js` — transaction-protected shared attendance deletion.
- `index.html` — daily delete button.
- `attendance.css` — restrained danger styling.
- `VERSION.txt` — version 1.5.3.

## No changes

- Firebase configuration and existing teacher accounts/passwords.
- Existing Firestore rules.
- Lesson Plan / Lesson History data and workflow.
- Student register and past student snapshots inside other attendance days.
