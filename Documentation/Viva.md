# Demonstration | From craft to finished work

1. Register a freelancer first. Save a profile with photography, Pune, years of experience and a portfolio URL. Log out.
2. As an artisan, create a clay bowl listing, write its story and save. Post a photography opportunity. Find the freelancer by skill, open their card and invite them to photograph a separate collection. Use a future deadline.
3. Return as the freelancer. Open the bell, accept the invitation, start work and submit a proof URL or note. Show the other direction too: submit a proposal from the opportunity board or a real craft listing.
4. As the artisan, open the tracker. Request warmer lighting. Return as the freelancer and resubmit, then approve as the artisan. Rate the work and check the directory. Reload to demonstrate persistence.
5. As a customer, save a listing and send an enquiry. Check the artisan inbox. Show the story language control. Without authorized live access, demonstrate error recovery or show the automated test instead of calling Gemini.

## Viva questions

**Why React?** A craft card, star picker and proposal form can be reused on different routes with different data. Props carry inputs; state captures edits.

**Why Redux instead of only Context?** The session identifies the current role. Redux Toolkit manages data shared by many screens. A single work action updates the project and the recipient alert together. Both dashboards derive information from one record rather than keeping separate copies.

**Where is the rule for acceptance?** `actions` in work.js allows only the recipient of a pending request to accept or reject. `handleWork` checks again before changing state. Disabled controls alone would be insufficient.

**Why localStorage?** It keeps the demo after refresh with no database service. It is editable, limited in size and specific to the browser and origin. It does not enforce security. Real deployments need server-side identity, permissions and durable records.

**Which hooks are used?** useState stores a draft, useEffect records a listing visit, useMemo filters the directory, useSelector reads the store, useDispatch sends actions, and useParams identifies the current project.

**How does lazy loading work?** React.lazy imports a page when its route renders. Suspense displays a fallback until the chunk arrives. Image lazy loading separately defers offscreen card images.

**Why an API server?** Browser code is public. Express keeps the key outside the bundle, validates the request, limits traffic and sends the result back as JSON. A failed response must not replace the original.

**How do tests differ?** Jest checks isolated transitions and API responses. React Testing Library exercises controls. Playwright checks real navigation across roles, reloads and viewport sizes. A simulated model response is not evidence of live translation quality.
