# EZEE VISION CHAMPUA — Lesson Plan Portal

## Phase 7 — Complete Chapter-wise Topics (Classes 7–10)

This project retains the existing Class 6 syllabus and adds populated chapter-wise topic dropdowns for Classes 7, 8, 9 and 10. English Language remains manual-entry for every class.

### Syllabus structure
- Class 7: Poorvi, Ganita Prakash Parts I & II, Curiosity, Exploring Society: India and Beyond Parts I & II.
- Class 8: Poorvi, Ganita Prakash Parts I & II, Curiosity, Exploring Society: India and Beyond Parts I & II.
- Class 9: Kaveri, Ganita Manjari Parts I & II, Exploration, Understanding Society: India and Beyond Parts I & II.
- Class 10: First Flight, Footprints Without Feet, Mathematics, Science, and the four established Social Science NCERT books (History, Geography, Political Science and Economics), using 2026–27 reprints.

### Topic-label policy
Mathematics topic labels follow textbook section headings wherever available. Science and Social Science topics are chapter-wise teaching headings derived from the textbook topics and learning content; where the book's contents page does not present a numbered subsection list, these labels are concise classroom-friendly breakdowns, not claimed as verbatim NCERT section headings. English Literature dropdowns list the textbook readings/poems and add lesson-study focus options where useful. English Language is intentionally left as manual Chapter and Topic entry.

### Files to replace in the existing GitHub project root
1. `script.js` — updated syllabus database for Classes 7–10; Class 6 entries are retained.
2. `README.md` — this project/coverage note.
3. `VERSION.txt` — phase version.

Do not replace `index.html`, `style.css`, `assets/`, `firebase-config.js`, `firebase-cloud.js`, or `firestore.rules` for this syllabus-only update.

### Verification
- Every Classes 7–10 chapter record has a non-empty topic list.
- Class 6 database object was preserved from the previous working project.
- `script.js` passed Node syntax check.
- Live Vercel deployment and Firebase behavior must still be tested after committing the update.


## Phase 8 updates
- Applied the Kalam handwritten font family across the complete website, including headings, navigation, forms, dialogs, history and message preview.
- Updated WhatsApp class-group message to the EZEE VISION CHAMPUA Daily Class Update format.
- The share message shows date, subject, chapter, topic, classwork and homework.
- Full lesson details (class, book/part, lesson type and classwork status) remain in the saved lesson record; they are omitted only from the WhatsApp message.
- Existing Firebase settings, teacher portal, Class 6–10 syllabus data, themes and sound packs are retained.
