# Kalasetu | Artisan collaboration studio

Kalasetu connects Indian artisans with creative freelancers. Artisans publish listings and invite collaborators. Freelancers propose work, share revisions and collect reviews. Customers can browse, save favourites and send enquiries.

**Hosted demo:** Use fictional details. To demonstrate collaboration, switch roles in one browser on the same URL. Data is saved locally and is not shared between devices. Hosted Gemini calls are disabled; manual storytelling works without a key. AI instructions below apply to local use only.

## Run locally
Clone this repository or extract the ZIP. In the folder containing package.json, use Node 24 LTS or a compatible recent Node (tested on Node 26.13.1) and npm. Installation needs internet access. Use the clean install command below only in a newly extracted folder without node_modules.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run dev
```

Use the address Vite prints (normally http://localhost:5173). After the first installation, only `npm run dev` is needed. Vite runs React and the story API together; no second terminal, proxy or separate backend port. Save drafts before restarting. Use the same browser and address for saved accounts. Stop with Ctrl+C.

For a production build instead, use `npm run build` then `npm start` (default http://127.0.0.1:4532). The standalone Express server serves both the site and API. This is a separate browser storage origin.

## Try it first
Use fictional emails, a dummy phone number and a dummy password with at least six characters. Register first. Login checks your password and role locally. For a legacy demo profile without a password verifier, register once with its original email and role to set a password. This is not secure server authentication. Use a different email per role. Sign out and switch accounts in the same browser profile and tab. Do not use simultaneous tabs: localStorage is per origin and the last save wins. No cross-device sync. Sample listings are for browsing; publish your own to receive proposals and enquiries.

## Optional story service
The app runs without Gemini. Copy `.env.example` to `.env` privately, set GEMINI_API_KEY and a model available to your account, and restart the current server (`npm run dev` for development). Never put a key in a VITE_ variable, distribute .env, or commit it. Only use the live buttons with permission: Gemini can consume quota or money. Improvement sends story, title, region, materials, language and cultural notes; translation sends story and language. Avoid sensitive personal details. Check the suggested wording and facts before saving. A missing key leaves manual editing and the original available. Supported targets: English, Hindi, Punjabi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada and Malayalam.

## Verify
Run `npm test`, `npm run lint`, `npm run build`, then `npm run qa`. The last command uses Chrome on Windows (set CHROME to another executable path if necessary), ports 5194, 4617 and 4621–4623, isolated fictional data and a local story test double. No API key is needed. See [testing](Documentation/Testing.md), [demo and viva](Documentation/Viva.md), [architecture and deployment](Documentation/Architecture.md) and [change list](Documentation/Changes.md).
