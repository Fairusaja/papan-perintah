PAPAN PERINTAH — OPTIONAL UI ADD-ON

Files:
- enhancements.css
- enhancements.js

This is an optional add-on layer. It does not replace style.css or script.js.
It adds:
1. Thin scroll progress indicator.
2. Active navigation state synchronized with the URL hash.
3. Very subtle ambient background parallax on mouse/trackpad.
4. Keyboard shortcuts:
   - "/" focuses the search field.
   - Alt+1 = first navigation link (Home)
   - Alt+2 = second navigation link (Papan)
   - Alt+3 = third navigation link (Control)
   - Alt+4 = fourth navigation link (About)
5. Small entrance transition when the existing tool panel opens.

INSTALL:
1. Upload enhancements.css and enhancements.js to the same folder as style.css and script.js.
2. In index.html, add this AFTER the existing style.css link:
   <link rel="stylesheet" href="enhancements.css">
3. Add this AFTER the existing script.js tag:
   <script src="enhancements.js"></script>
4. Commit and deploy.
5. Test Home, Papan, Control, About, search, and opening several tools.

IMPORTANT:
- Do not delete or replace existing files.
- The add-on is safe to disable: remove the two include lines from index.html.
- It respects prefers-reduced-motion and does not enable mouse effects on touch devices.
- It uses existing IDs and does not change calculation logic or saved data.
- If your live navigation order differs, adjust the Alt+1..4 mapping in enhancements.js.
