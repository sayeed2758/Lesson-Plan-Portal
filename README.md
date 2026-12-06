# EZEE VISION CHAMPUA – Lesson Plan Portal

## Phase 10 update
- Teacher Account panel redesigned with a branded secure header.
- Five selectable panel colour palettes: Amber, Ocean, Rose, Emerald and Violet.
- Palette selection is saved locally on the device and is independent of the website's main theme.
- Existing Firebase sign-in, create-account, sign-out, and lesson-history behaviour is retained.
- Previous floating background blobs and drifting textbook motifs are replaced by a lightweight orbital learning-motion system around the hero logo.
- CSS-only motion uses transforms/opacity; reduced-motion preferences disable the motion.

## Files changed in the Changed Files ZIP
- `index.html`
- `style.css`
- `script.js`
- `README.md`
- `VERSION.txt`

## Deployment
Replace the matching files in the repository root. Keep `firebase-config.js`, `firebase-cloud.js`, `firestore.rules`, and `assets/ev-logo.png` unchanged. Commit the changes and allow Vercel to redeploy.

The Firebase integration is unchanged. Verify sign-in and account creation on the deployed site after publishing.
