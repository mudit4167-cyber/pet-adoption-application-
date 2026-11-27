# PawHaven — Online Pet Adoption Platform

A browser-based GUI version of the pet adoption platform. Shelters (and individuals) list pets, adopters browse and apply, and admins oversee users, listings and system settings — all from a single-page graphical interface.

> This repository originally shipped as a Java console program (`PetAdoptionApp.java`). That file is kept for reference; the application you open is the web GUI in `index.html`.

## Run it

No build step, no dependencies, no install.

```bash
# option 1 — open the file directly
open index.html          # macOS (or double-click the file)

# option 2 — serve it locally (recommended, uses the same URLs as production)
python3 -m http.server 8080
# then visit http://localhost:8080
```

Optional helpers if you have Node installed:

```bash
npm start     # same python http.server on port 8080
npm run dev   # node dev-server.js on port 8080 with no-cache headers
```

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@pawhaven.in` | `admin123` |
| Adopter | `ravi@example.com` | `user123` |
| Adopter | `ananya@example.com` | `user123` |
| Adopter | `imran@example.com` | `user123` |

The sign-in page also has one-click demo buttons. All data is seeded into `localStorage` on first load and can be reset from **Dashboard → Profile → Reset demo data**.

## What you can do in the GUI

**Visitors**
- Browse the landing page, adoption stats, testimonials and "how it works" flow
- Filter pets by species, age, size, gender, city and temperament; search by name/breed; sort by newest, longest waiting or age
- Open a full pet profile: photo, story, medical status, shelter details and related pets

**Adopters (registered users)**
- Save pets to a shortlist
- Apply to adopt with a structured form (home, household, experience, motivation)
- Track every application on a timeline, message the shelter in-app, or withdraw
- List a foster pet with photos and care flags, then manage or edit it
- Update profile details and password

**Administrators**
- Dashboard with platform-wide KPIs
- Review, approve, decline or complete applications (declining requires a note to the applicant)
- Add, edit and delete any pet listing
- Manage users (remove accounts and their applications)
- Read enquiries submitted from the About page contact form
- Configure system settings: platform identity, listing limits, response window, auto-publish and guest browsing

## Project structure

```
index.html                  single-page shell (header, footer, modal + toast roots)
assets/css/styles.css       design system, components, responsive layout
assets/js/icons.js          inline SVG icon set
assets/js/store.js          data layer: persistence, auth, listings, applications, settings
assets/js/views.js          view builders for every page
assets/js/app.js            hash router, event delegation, modals, toasts
assets/images/              hero + pet photography, favicon
assets/fonts/               self-hosted Fraunces & DM Sans variable fonts
PetAdoptionApp.java         original console version (reference)
```

## Architecture notes

- **Hash routing** (`#/pets`, `#/pets/:id`, `#/dashboard/applications`) works from `file://` and any static host.
- **Local persistence** — `assets/js/store.js` owns all domain rules (application state transitions, pet status changes, validation) and writes to `localStorage`.
- **No frameworks** — plain HTML/CSS/ES5-compatible JavaScript, so it runs straight from disk with no toolchain.
- **Accessibility** — keyboard-operable dialogs, focus management, skip link, ARIA labels, reduced-motion support.

## Adoption workflow encoded in the app

1. Adopter submits an application → status `New`, the pet moves to `Pending`.
2. Shelter/admin reviews → `In review`, then `Approved` or `Rejected` (with a note).
3. Approved applications can be marked **adopted**, which finalises the listing as `Adopted`.
4. A withdrawal or a decline automatically reopens the pet for other applicants if no other application is open.
