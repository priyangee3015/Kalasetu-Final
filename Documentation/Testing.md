## Single-server update
Run `node qa/dev.mjs` for a local Vite test on 5194 with no live Gemini requests. It covers the development page and story route, missing key, translation, enhancement, invalid requests, network failure, timeout, quota, access errors and recovery. Included in `npm run qa`. The earlier line measurements below refer to the role-review release before this change.

# Kalasetu | Role regression report

## Reproduce
In a fresh extraction follow README.md. Run `npm run build`, `npm run lint`, `npm test` and `npm run qa`. Keep Chrome available and the four test ports free. Browser tests use their own localhost origins, fictional accounts and a substitute story provider, never the user's browser data. The optional font stylesheet is stubbed for consistency. No live provider call is required. The checks stop at the first failed assertion.

## Findings and repairs

| Before | Repair and verification |
|---|---|
| A new email silently signed in. Wrong passwords and duplicate registrations were accepted. | Registered separate artisan and freelancer accounts, refreshed, logged out and returned. Wrong password, unknown email, wrong role and case-variant duplicate rejected. Login no longer overwrites phone data. |
| Signing out on a profile could send the next user back there. | Clear the session, then replace the page with login. Tested after profile edits, role changes and dashboard navigation. |
| Edited prices and copied descriptions stayed stale. Legacy edit could select a sample listing. | Regenerate the label, preserve custom descriptions and resolve an owned listing. Tested owner and non-owner paths. |
| New work was buried behind samples. Unpublished favourites were counted. | Show newest user listings first. Use the visible favourites list for totals. Remove stale bookmarks when an owned item is removed. |
| Spaces broke freelancer search. Invalid portfolio links and malformed dates could pass checks. | Trim queries, clarify no matches and validate links and dates. |
| Saved data with broken nested records could break rendering. Save errors were silent. | Filter invalid records and show storage failure notices. Tested malformed state, legacy migration and simulated quota and session failures. |
| Review and directory selectors returned new values for unchanged inputs. | Memoized derived data. Tested stable references. |
| Mobile targets were small, search was clipped, last shortcut sat alone and rejection used success styling. | Enlarged menu and notification controls, improved contrast and keyboard focus, fixed skip-link targets, balanced shortcut rows and differentiated status labels. |
| Story polish previously implied unsupported history, and Hindi assumed gender. | Tightened instructions and added an editing reminder. Only simulated responses and prompt checks were used for this revision; live model behaviour is not guaranteed. |

## Scope
- `qa/check.mjs`: opportunity creation and proposal, directory invitation, notification navigation, acceptance, progress, review, revision, resubmission, approval, keyboard rating, public feedback, unrelated freelancer and customer restrictions, enquiries and story cache.
- `qa/roles.mjs`: role identities, sign-out, validation, legacy routes, keyboard submit, mobile navigation, missing route and direct URL checks.
- `qa/listings.mjs`: ownership, edits, discoverability, sort and filter, saved items, publication, rejection and cancellation, duplicate prevention and profile persistence.
- `qa/recovery.mjs`: fictional geolocation success, denial and unavailability; image fallback; invalid forms; declined confirmation; removal of a fictional test listing; storage failures.
- Chrome viewport widths across suites: 320, 375, 768, 1024, 1366 and 1440 CSS pixels. Not physical devices. No concurrent-tab guarantee, external map navigation, real email verification or public deployment.

## Line coverage
57 Jest checks across seven suites plus Chrome journeys. Separate instrumented run: Istanbul statement-start lines, merged by source path and line across Jest and Chrome. A line counts once if any mapped statement on that line ran. Logout navigation was captured at pagehide. Includes src JS/JSX and api.js, not CSS, build tooling, dependencies, tests or the server startup wrapper. Re-export-only modules have no measured lines. This is line coverage, not proof of every branch, browser or input. Ordinary npm run qa does not instrument the app.

| Source | Hit / measured |
|---|---:|
| api.js | 41 / 41 |
| src/App.jsx | 22 / 22 |
| src/app/store.js | 8 / 8 |
| src/components/Connect.jsx | 22 / 22 |
| src/components/CraftCards.jsx | 9 / 9 |
| src/components/CraftDiscovery.jsx | 42 / 42 |
| src/components/Footer.jsx | 1 / 1 |
| src/components/FreelancerRatingSummary.jsx | 3 / 3 |
| src/components/FreelancerReviewForm.jsx | 35 / 35 |
| src/components/FreelancerReviews.jsx | 3 / 3 |
| src/components/Layout.jsx | 4 / 4 |
| src/components/Navbar.jsx | 10 / 10 |
| src/components/OpportunityBoard.jsx | 7 / 7 |
| src/components/RequireRole.jsx | 7 / 7 |
| src/components/Story.jsx | 46 / 46 |
| src/context/SessionProvider.jsx | 31 / 31 |
| src/context/localAccount.js | 7 / 7 |
| src/context/sessionContext.js | 1 / 1 |
| src/context/useSession.js | 3 / 3 |
| src/features/crafts/craftsSlice.js | 85 / 85 |
| src/features/crafts/persistence.js | 27 / 27 |
| src/features/crafts/sampleData.js | 3 / 3 |
| src/features/crafts/work.js | 67 / 67 |
| src/languages.js | 1 / 1 |
| src/main.jsx | 1 / 1 |
| src/pages/AboutPage.jsx | 1 / 1 |
| src/pages/Alerts.jsx | 10 / 10 |
| src/pages/ArtisanDashboard.jsx | 19 / 19 |
| src/pages/AuthPage.jsx | 58 / 58 |
| src/pages/CraftDetailsPage.jsx | 29 / 29 |
| src/pages/CraftFormPage.jsx | 53 / 53 |
| src/pages/DiscoverPage.jsx | 1 / 1 |
| src/pages/FavoritesPage.jsx | 6 / 6 |
| src/pages/FreelancerDashboard.jsx | 10 / 10 |
| src/pages/FreelancerDirectoryPage.jsx | 8 / 8 |
| src/pages/HomePage.jsx | 18 / 18 |
| src/pages/InterestFormPage.jsx | 5 / 5 |
| src/pages/InterestsPage.jsx | 0 / 0 |
| src/pages/OpportunityFormPage.jsx | 22 / 22 |
| src/pages/ProfileFormPage.jsx | 32 / 32 |
| src/pages/RateFreelancerPage.jsx | 0 / 0 |
| src/pages/RequestsPage.jsx | 0 / 0 |
| src/pages/Tracker.jsx | 28 / 28 |
| src/pages/UserPanel.jsx | 3 / 3 |
| src/routes/roleRoutes.js | 13 / 13 |
| Total | 802 / 802 |
