# Kalasetu • demonstration guide

Start with `npm ci` in a fresh clone, then `npm run dev`. No key is needed for the atlas. Use fictional details and a unique test password. Accounts and work are browser-local; they are not secure production identities or a shared database.

1. Discover Crafts → Craft atlas. Search **bamboo**. In DevTools → Network → Fetch/XHR, inspect `GET /api/crafts?q=bamboo` (JSON). Open the result, reload, then go Back. Try **zzzzzzzz** for an empty result. Clear search.
2. Throttle the network and search to see loading. Block only `/api/crafts*` in DevTools, submit a different query, unblock it and click Retry. Restore normal networking. The endpoint filters public examples, never personal listings. All listings also includes locally published crafts.
3. Register as an artisan, save a craft with a handwritten story, sign out, then use a freelancer account in the same browser and origin to find it. Hosted AI is off. Local story controls are separate from catalogue search.
4. Run `npm test`, `npm run lint`, `npm run build`, then `npm run qa` with Chrome installed. For atlas checks start `npm run dev -- --host 127.0.0.1 --port 5218 --strictPort` and run `node qa/catalog.mjs` in another terminal. Story QA uses a test double, not a live provider.

## Viva practice

- Why use a nested route? `App.jsx` maps the index and atlas to one Discover layout. `Outlet` renders the active child. `/crafts/:id` is a separate dynamic detail route.
- How do results stay current? `CraftAtlas.jsx` keeps the submitted query in the URL. `useCallback` stabilizes the loader, `useEffect` runs and cancels requests, and `useRef` restores focus after clearing. HTTP status and response shape are checked before rendering.
- Where does data live? The server reads the example catalogue. Redux manages marketplace state, Context provides the session, and localStorage persists data only for that browser and origin.
- Explain one change you personally made, where it is tested and what happened before it. Identify any assisted work honestly.
