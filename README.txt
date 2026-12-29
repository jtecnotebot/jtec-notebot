UPDATE: SETUP REQUIRED BEFORE PUBLISHING RULES
1. Firebase Console > Authentication > Users: copy your UID.
2. Firestore > Start collection "admins" > Document ID = that UID (add any field).
3. Then publish firestore.rules and storage.rules.

JTEC NoteBot CMS — FINAL V2

IMPORTANT LOGIN:
- Use Live Server. Do NOT open admin.html with file://.
- Firebase Authentication > Sign-in method must have Email/Password enabled.
- Login now has visible error messages and a Signing in... state.
- Firebase errors will no longer produce a blank white screen.

FILES:
index.html
admin.html
firestore.rules
README.txt
js/firebase-config.js
js/firebase.js
js/auth.js
js/database.js
js/visitors.js
js/public.js
js/admin.js

After login, Dashboard opens immediately. Default content can be initialized from the Dashboard button.

ADMIN PROFILE:
- New "👤 Admin Profile" menu.
- Set Admin Name and Admin Role.
- The name appears in the top-right of the admin panel.
- Changing Admin Name does NOT change Firebase Authentication email/password.

PUBLIC WEBSITE:
- Added a small 🔐 Admin Login button at the bottom of the public user screen.
- Clicking it opens admin.html, where the Firebase admin login page appears.

LOGIN SPEED / UX UPDATE:
- Firebase Auth persistence is initialized once when the admin page starts, instead of on every login click.
- Login button immediately shows "Signing in securely…" with a spinner.
- After successful authentication, an "Opening Admin Panel…" loading animation appears while the dashboard initializes.
- This improves perceived speed and prevents the screen from looking frozen. Actual Firebase network latency cannot be eliminated by animation.

PUBLIC USER SCREEN LOADING:
- Added a full-screen JTEC loading animation before Firebase content is ready.
- Shows the JTEC logo, animated spinner, and "Loading JTEC NoteBot…" message.
- Automatically fades away when the public page finishes loading.
- If Firebase has an error, the loading screen still disappears so the user is not stuck.

VISITOR ANALYTICS V9:
- Dashboard now shows Today, Yesterday, Last 7 Days and Last 30 Days.
- Added a 14-day visitor bar chart.
- Public visitor tracking writes one daily visitor record per browser/day.
- Daily aggregate counts are stored in Firestore collection: visitorStats.
- Existing visitorEvents remain for event-level records.
- Analytics are visible only to authenticated admin users.

V10 FULL CMS:
- Image upload has TWO options: paste an Image URL OR upload from device to Firebase Storage.
- Added drag/drop-ready ordering controls via numeric Order fields (safe reordering without HTML edits).
- Added public Announcement/Notice manager.
- Added Backup/Restore JSON for CMS data.
- Added Admin Security page with current Firebase UID.
- Added Firebase Storage rules (storage.rules).
- Added mobile-friendly management UI.

V11 FIX:
- Fixed blank/white Notice, Backup, Security and Admin Profile pages by adding their missing render handlers.
- Notice now appears on the public user screen as a 🔔 bell icon.
- Clicking the bell opens a clean notification modal with title, message and optional button/link.
- Notice can be turned ON/OFF from Admin > Notice.
- Admin profile name/role is shown in the top-right of the admin panel.

V12 ADMIN PROFILE FIX:
- Rebuilt Admin Profile as a self-contained renderer.
- Shows editable Admin Name, Admin Role, Firebase Login Email, Save and Reset.
- Profile save errors are shown inside the page instead of producing a blank/white section.
- Added a generic section error fallback so future renderer errors are visible.

V13 LOGIN FIX:
- Login no longer waits for Firestore, profile loading, or persistence setup.
- Firebase signInWithEmailAndPassword runs immediately after clicking Login.
- Auth state handling cannot be blocked by Admin Profile / Dashboard errors.
- Added "Check Firebase Login Setup" button on the login page.
- If opened with file://, the page explains that Live Server is required.

V14 MOBILE + PUBLIC POLISH:
- Admin sidebar becomes a slide-out mobile menu.
- Admin forms, stats, upload controls and panels are mobile-friendly.
- Public cards are responsive on small screens.
- Added subtle hover, press, fade-in and smooth scrolling effects.
- Preserved existing logo, footer and core public design.

V15 PUBLIC MOBILE:
- Public/user screen has been optimized specifically for phones.
- Prevents horizontal overflow.
- Two-column responsive cards on small screens.
- Responsive hero, images, footer, ads, notification modal, and theme controls.
- Text wraps safely for long links.
- Preserves existing logo/design identity.
