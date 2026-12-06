# EZEE VISION CHAMPUA — Phase 9

## Phase 9 updates
- Added a compact EV logo and brand lockup in the previously empty mobile header area.
- Added a light brand shimmer, smooth button/card feedback and low-cost scroll-reveal transitions.
- Class cards enter with a staggered reveal; motion respects `prefers-reduced-motion` and content remains visible if IntersectionObserver is unavailable.
- Rebuilt the lesson-plan dialog as a fixed-height flex column; only the lesson form body scrolls, including on small mobile screens and with safe-area bottom padding.
- Added five rotating classwork starter suggestions that adapt to lesson type and selected topic.
- Added five rotating homework starter suggestions, with variants for revision, practice and assessment.
- “Use suggestion” inserts the current sentence. If the teacher has already typed text, the starter is appended rather than replacing that text. Teachers can edit every inserted sentence before submitting.
- Preserved Phase 8 Kalam typography, the existing WhatsApp message format, Classes 6–10 syllabus database, Firebase configuration, Firestore rules, themes, sound packs and logo assets.

## Files changed
- `index.html`
- `style.css`
- `script.js`
- `README.md`
- `VERSION.txt`

## Deployment
Upload/replace these five files in the existing GitHub repository root. Leave Firebase configuration, Firestore rules and the `assets` folder unchanged. Vercel will redeploy from the repository commit.

## Testing on mobile
1. Open the portal and confirm the EV brand lockup appears between the menu and settings icons.
2. Open a lesson plan and scroll from the first fields to the bottom action buttons.
3. Select a lesson type and topic; verify the classwork suggestions update.
4. Tap “Change suggestion” and “Use suggestion” for both classwork and homework.
5. Add your specific classwork/homework detail after inserting the starter, submit and verify the existing WhatsApp format.
6. Scroll down the home page to verify the gentle section and class-card reveal motion.
