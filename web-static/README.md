# MOVORA Static Web

The static website uses HTML entry pages, vanilla JavaScript modules, Bootstrap and MOVORA-owned
CSS. Vite is used only to serve and bundle static files; the deployable output is `dist/`.
Shared header and footer markup lives in `src/header.js` and `src/footer.js`; `src/shell.js`
mounts them and handles navigation and account state on each page.
The linked pages under `mobilitaet/`, `anbieter/`, `bewertungen/`, `score/`, `unternehmen/`,
`ueber-uns/` and `rechtliches/` are included in the static build. Review submission, profile
claims, business functions and legal texts are not yet available; these pages say so explicitly.
Only the provider directory reads catalog data. No scoring method is activated by these pages.
The linked account, legal and admin pages are informational previews; in particular, the static
admin pages are public and have no authorization checks or access to privileged data.
All pages share the UI-kit look: Montserrat, the blue/yellow palette, a top bar with page search,
three separate glass navigation islands and a structured footer. Tokens live in `src/ui-kit.css`
(`:root`), site-wide layout and building blocks in `src/site.css`. Light appearance only.

### Generated content pages

`src/site-map.js` is the single list of pages; it drives the header search, sub-navigation and
breadcrumbs. The content pages are generated from `scripts/page-content.mjs` by
`scripts/generate-pages.mjs`. Edit the content file, then run `npm run pages`; `npm test` fails when
generated HTML is out of date. The homepage, `login.html`, `account.html`, `reset-password.html`,
`login/` and `ui-kit/` stay hand-written. New HTML files are picked up by the Vite build automatically.
Forms on generated pages are previews: they validate input but never send or store data. Scores on
these pages are either "Nicht genug Daten" states or explicitly labelled synthetic examples.
Photos tagged "KI-Bild" (`public/images/*-ki.webp`) are AI-generated stand-ins and show no real
operators. Line, stop, vehicle and trip pages are templates without data until sources are connected.
Profile templates load published records from Supabase via `?slug=` (company, line, vehicle model) or
`?id=` (stop) in `src/entity-page.js`. `beitragen/` stores proposals and reports for signed-in users
(`src/contribute.js`); `admin/anbieter/` and `admin/bewertungen/` show moderation queues only to roles
granted in the database (`src/admin.js`). Permissions are enforced by RLS and database functions.

### Security headers

`vercel.json` sets the response headers for every path: a CSP limited to own scripts, styles, images
and fonts plus `https://*.supabase.co` for API calls, `nosniff`, `X-Frame-Options`/`frame-ancestors`,
`Referrer-Policy`, `Permissions-Policy` and HSTS. Adding a third-party script, font or embed requires
extending the CSP in this file. `tests/headers.test.js` guards the baseline. Vercel applies the file
because `web-static` is the project's Root Directory.

### Connection search (phase 1)

`verbindungen/` links to official journey planners listed in `src/connection-providers.js`; MOVORA
computes no routes and transmits no input. Inputs are not prefilled because no current official URL
parameters are confirmed (`prefill: false`). Provider links are rendered by `src/connections.js`.
Architecture, database draft and phase status: [`docs/MOBILITY_PLATFORM_ARCHITECTURE.md`](../docs/MOBILITY_PLATFORM_ARCHITECTURE.md).

### Using the UI-kit draft

The reusable draft tokens and Bootstrap overrides live in `src/ui-kit.css` and are scoped
to a `.ui-kit` container. `src/ui-kit.js` imports those styles, the locally bundled Montserrat
font and the existing shared shell. Inside that container, use Bootstrap's `btn btn-primary`
and `btn btn-outline-primary` for actions, `form-control` and `form-select` for fields, and
the `kit-badge` variants for informational states. Use visible labels and connect error text
with `aria-describedby`; the preview demonstrates the markup and keyboard-focus treatment.
UI-kit text uses relative sizes so it responds to browser font preferences. Its preview
navigation, search and footer links provide at least 44 × 44 CSS-pixel targets; layouts
reflow for enlarged text, including the image overlays.
The static site now uses this design; the Next.js/shadcn application is separate and unchanged.

`public/brand/` contains transparent crops of the user-supplied logo: primary, symbol and
wordmark. Their `-4k.png` exports are 3840 px wide, upscaled from a raster image, not
losslessly scalable vector originals. Smaller WebP files are used in the UI-kit preview; its
CSS masks can recolor them for contrasting backgrounds. The versions were refreshed from the
user-supplied enlarged raster image; upscaling cannot restore detail absent from that source.
The header search filters page titles and keywords from `src/site-map.js`; it is not a full-text
or provider search. The native dialog and `<details>`
examples are interactive, but the score visualization is explicitly synthetic.
The score animation is opt-in and respects reduced-motion preferences. Its colors and labels
are visual proposals only, not approved score thresholds. The two UI-kit template illustrations
`public/images/ui-kit-bahn-ki.webp` and `public/images/ui-kit-bus-ki.webp` were AI-generated for
this preview; they do not depict real operators or document real service conditions.

## Local development

```powershell
npm install
npm run dev
```

The app reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the
repository `.env.local` by default. Optional `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY` values in this folder override them. Only the public URL and
publishable key are exposed to the browser. Never configure a service-role key here.

The provider catalog is loaded from Supabase without sample data. Database access remains governed
by Supabase RLS. Sign-in, sign-up and password recovery use Supabase Auth. The account page is a
client-side session view, not an authorization boundary; privileged account and admin operations
remain in the existing server application.

## Build and tests

```powershell
npm test
npm run build
npm run preview
```

Deploy only the generated `dist/` folder as a static website. Add its final URL to the Supabase
Auth redirect allow-list before enabling confirmation and password-recovery links in production.
The source HTML, CSS and JavaScript do not load remote fonts, analytics or third-party assets.
The locally bundled WebP photographs on the static homepage are licensed Unsplash stand-ins, not MOVORA-owned photos:
Paul Steiner's [Munich station photograph](https://unsplash.com/photos/a-train-station-with-people-cPGqbk2WPvE)
and Artem Sapegin's [Berlin traffic photograph](https://unsplash.com/photos/buses-on-road-during-daytime-6Cc7izF3muU).
Both were published for use under the [Unsplash License](https://unsplash.com/license).
The static homepage uses three SVG icons from Lucide; their ISC notice is included in
`public/lucide-license.txt`.

From the repository root, `npm run static:e2e` runs browser tests against mocked Supabase Auth
responses. These tests do not create real accounts and do not replace testing against a dedicated
Supabase test project.
