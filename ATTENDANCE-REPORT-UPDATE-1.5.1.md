# Attendance Report Update — Version 1.5.1

## What changed

- Daily A4 attendance print now lists both Absent and Late students. The Late By column shows the saved delay in minutes. Students marked Present or Leave are not included in this daily exception report.
- The class teacher's name is placed above the Class Teacher Signature line in a professional handwritten-style italic treatment:
  - Class 4 — Abdur Rahman Sir
  - Class 5 — Takmil Sir
  - Class 6 — Shahid Sir
  - Class 7 — Zeeshan Sir
  - Class 8 — Shahid Sir
  - Class 9 — Enam Sir
  - Class 10 — Zeeshan Sir
- The founder signature image supplied for this update is placed above the Founder Signature line.
- The new Share PDF · WhatsApp button creates an actual PDF file. In the Android app it opens the Android Sharesheet so the teacher can choose WhatsApp and the class group. Supported mobile browsers use file sharing. If the browser cannot share files, it downloads the PDF so it can be attached in WhatsApp as a Document.
- The existing Print Report · A4 action remains available.

## Files replaced

- `attendance.js`
- `index.html`
- `android-app/android/src/main/java/com/ezeevisionchampua/lessonplan/MainActivity.java`
- `android-app/android/build.gradle`
- `android-app/android/src/main/AndroidManifest.xml`
- `.github/workflows/build-android-apk.yml`
- `README.md`
- `android-app/README.md`
- `ATTENDANCE-SETUP-GUIDE.md`
- `TEST-REPORT.md`
- `VERSION.txt`

## New files

- `assets/founder-signature.png`
- `assets/founder-signature.jpg`
- `assets/ev-logo-print.jpg`
- `android-app/android/src/main/res/xml/file_paths.xml`
- `ATTENDANCE-REPORT-UPDATE-1.5.1.md`

No existing files need to be deleted. `firebase-config.js` and `firestore.rules` are unchanged by this PDF/report enhancement.

## Install / deploy

1. Back up the currently installed project folder.
2. Extract the complete Version 1.5.1 ZIP.
3. Replace the current project folder contents with the extracted `Lesson-Plan-Portal-main` contents. Do not delete any files manually.
4. Deploy the website through the same GitHub/Vercel workflow.
5. For native Android PDF sharing, push the updated `.github` and `android-app` files to GitHub. Run **Build EZEE VISION CHAMPUA Android APK** in GitHub Actions and install the new Version 1.5.1 APK. A previously installed APK does not contain the new native `sharePdf` bridge.
6. No new Firebase Console setting or Firestore rule publication is needed specifically for this report enhancement.

## Important testing note

Static JavaScript, HTML, XML and workflow checks passed. Sample one-page and two-page PDFs were generated and parsed successfully. The Android Gradle build and WhatsApp handoff must still be confirmed through GitHub Actions and on an actual Android device; neither was run in this environment.
