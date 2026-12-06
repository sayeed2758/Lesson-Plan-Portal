# EZEE VISION CHAMPUA Android APK Builder

This is a native Android WebView app wrapper for the live portal:

`https://lessonplanportal.vercel.app/`

It loads the deployed website, so Firebase authentication, lesson history and syllabus continue to use the existing cloud-backed portal. An internet connection is required.

## Build an installable APK using GitHub Actions (phone-friendly)

1. Extract this package.
2. Copy the `android-app` folder and the `.github` folder into the **root** of the same GitHub repository that deploys the Vercel website. Do not replace the website's HTML/CSS/JS or Firebase files.
3. Commit the new files.
4. Open the repository on GitHub → **Actions** → **Build EZEE VISION Android APK**.
5. Open the successful workflow run and download the artifact named `ezee-vision-champua-debug-apk`.
6. Extract the downloaded artifact ZIP. It contains `app-debug.apk`. Open the APK on Android and allow installation from that source when prompted.

The workflow also supports manual execution from Actions → Build EZEE VISION Android APK → Run workflow. Android SDK platform 35 and Build Tools 35.0.0 are installed by the workflow.

## App details

- App name: EZEE VISION CHAMPUA
- Package: `com.ezeevisionchampua.lessonplan`
- Minimum Android: Android 6.0 (API 23)
- Target SDK: 34
- Version: 1.0.0
- Build output: debug-signed APK (suitable for direct testing/installation, not Play Store release)

## Included native features

- Branded launcher icon and Android 12+ splash screen
- JavaScript + DOM storage for the website and Firebase web SDK
- Persistent WebView cookies for sign-in sessions
- Native Android share-sheet and clipboard fallback for lesson messages
- External WhatsApp and other external links open in their appropriate app/browser
- DownloadManager support for downloads initiated by the portal
- HTTPS-only traffic; SSL certificate errors are rejected

## Important

This project is a native WebView wrapper around the live Vercel website, not an offline copy of the portal. The website must remain deployed and internet access is required. The APK is built automatically in GitHub Actions because the local authoring environment does not include Android SDK/Gradle. This repository package itself is not an APK; after the workflow succeeds, download the APK artifact described above.

For Play Store publication, create a private release keystore, sign a release build, review privacy disclosures and update target SDK as required. Never commit a keystore or its passwords to GitHub.
