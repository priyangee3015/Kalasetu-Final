# Architecture and deployment

`src/main.jsx` mounts Redux Provider, SessionProvider and BrowserRouter. `src/App.jsx` loads pages. Dashboard → `OpportunityBoard` or directory → `Connect` → `work` action → `craftsSlice` and `work.js` → subscribers in `app/store.js` → browser storage. `Tracker` and `Alerts` read the result. Legacy request, interest and rating routes now open the tracker. Public assets and original styles remain in public; studio.css adds responsive controls.

`kalasetu-marketplace-v3` stores a {version,data} envelope. Profiles use demo IDs derived from normalized email. The loader supplies missing arrays, maps older opportunity participants and falls back to example crafts on unreadable JSON. Browser storage can be disabled or full; in that case do not rely on persistence. Only use fictional demo data.

Pending → accepted → in progress → submitted for review → completed. Revision requests return to submission. A sender can cancel pending work; a recipient can reject. Active projects can be cancelled. The displayed progress is a milestone estimate, not time tracked. Completion enables one artisan review per project. Submissions are text or URLs, not uploaded files. Enquiries are one-way alerts.

`POST /api/story` accepts action (enhance or translate), language, story and optional context. Story.jsx does not replace text automatically. Express caches up to 100 translations in process for ten minutes and limits uncached requests per IP. The application has no chat or matching endpoint. Prompt restrictions are not a security boundary.

## Hosting checklist (not deployed)
Build with the locked dependencies, serve dist and /api on the same origin, and route deep links to index.html. The included server binds to loopback for local use. A private demonstration can run behind an authenticated HTTPS reverse proxy on that host. Configure server secrets privately, verify deep links, test absent credentials and restrict access before enabling a paid provider. A static-only host cannot run Express. Do not expose this local demo as a production service; add real authentication, server authorization, shared storage and quota controls first. Publish source only after checking ignored files and repository permissions.

## Local account checks
Registration normalizes the email, assigns a random salt and uses Web Crypto PBKDF2-SHA256 (600,000 iterations) to derive a verifier. Raw passwords are not stored. The verifier stays out of the active session. Legacy demo profiles have no original verifier and can be claimed on this browser; only use fictional identities. This is not a substitute for trusted server authentication. Login requires a secure browser context (localhost, loopback or HTTPS). Logout clears the session and replaces the active page to avoid redirecting the next person to the previous profile.
