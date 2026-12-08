# EZEE VISION CHAMPUA – Phase 15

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
