# Kosher Travel

A site where travelers rate kosher inflight meals — airline, flight number, the city the
meal was loaded in, the hechsher on the seal, a 1–5 score, notes and photos. Reviewers can
also report, optionally, how the airline treated them as a Jewish traveler, and can sign a
rating with a display name or post it anonymously.

Everything runs on free tiers: the site itself is static files served by **GitHub Pages**,
and accounts, data and photos live in a free **Supabase** project. There is no build step
and nothing to install.

```
index.html      browse + search all ratings
airlines.html   every airline, with logo and averages: meal, respect, kosher handling
submit.html     post a rating (also used to edit one, ?edit=<id>)
mine.html       your own ratings + display name
admin.html      admin dashboard: hide/edit/delete ratings, ban/promote users
css/styles.css  all styling (light + dark)
css/skins.css   the switchable designs (see "Designs" below)
js/design.js    the design presets and how a choice is applied
js/config.js    <- the only file you have to edit
js/app.js       Supabase client, auth, shared rendering
js/browse.js  js/airlines.js  js/submit.js  js/mine.js  js/admin.js  js/review.js
js/options.js   airline / hechsher / meal lists, and the experience-score wording
js/airports.js  airport autocomplete
js/offsite.js   reviews from other sites (see below)
data/airports.json   the airports the site accepts (built by tools/build_airports.py)
data/offsite.json    reviews from other sites, summarized and linked
supabase/schema.sql       tables, row-level security, storage bucket
supabase/migrations/      changes to apply to an already-deployed database
```

## Designs

The admin page has a **Design** tab that switches the whole site between five looks: the
original teal design and the four redesigns under `design-review/`. A design is three
settings stored together in `site_settings` (key `design`): a **skin** (colors, type, radii and
the hero), a **reports** layout (how review cards lay out) and an **airlines** renderer (how the
"airlines on this route" block is drawn). The presets are defined in
[`js/design.js`](js/design.js); the CSS for each skin is in [`css/skins.css`](css/skins.css),
selected by `data-skin` on `<html>`. The choice is cached in `localStorage` so a returning
visitor's first paint already uses it, then refreshed from the database. Once a design is
chosen for good, the others can be deleted from those two files and nothing else changes.

## Flights and airlines

The home page searches by From, To, flight number, airline, hechsher, diet and cabin class. Airlines come from the
`airlines` table (seeded with IATA codes; logos from `logo_url` or a public CDN keyed by code,
falling back to the code in a tile). Flight numbers are checked against the `flight-lookup`
Edge Function (setup step 6): a search for a real flight with no reports yet gets a "flown it?
add yours" prompt, a search for a flight that does not exist says so, and the rating form will
not post to a flight the lookup rejects. Validated flights carry their route, operating carrier
and aircraft onto each report.

### Airports

Every place on the site is an airport, picked from a list as you type a city, an airport name
or a code ("tel", "ben gurion" and "TLV" all find Tel Aviv). On the rating form the airport the
meals were loaded at and the destination accept only an airport from the list, so a typo cannot
become a new city; a report stores them as "City (IATA)", e.g. "New York (JFK)". When the flight
number checked out, the form fills in the destination and offers the flight's airports first. The
search strip suggests airports too but still searches any text, so "new york" finds JFK and
LaGuardia together.

The list is `data/airports.json`: 5,300 airports from [OurAirports](https://ourairports.com/data/)
(public domain) — every large and medium airport with an IATA code plus small ones with
scheduled service. It is about 120 KB compressed and loads only when someone uses an airport
field. To refresh it, download `airports.csv` and `countries.csv` from
[ourairports-data](https://github.com/davidmegginson/ourairports-data) and run
`python3 tools/build_airports.py airports.csv countries.csv`. City names for airports that sit in
a suburb ("Ferno" is Milan Malpensa) and the main airport of multi-airport cities are set at the
top of that script. If the list ever fails to load, the fields fall back to plain text rather
than blocking the form.

## What a rating records

A rating is one flight. The form is one always-visible card for the flight, then a
collapsible section per meal, then two more for the experience and the byline. Each collapsed
section still summarizes itself in its header ("★★★★ · 2 photos", "1 of 2 scored ·
written"), so nothing you filled in is hidden from you. A required field can never be trapped
in a closed section: submitting opens all of them first.

**The meals.** Each meal served on the flight gets its own block: which meal it was
(dinner, breakfast, a snack…), a required 1–5 score, the hechsher on the seal, the caterer
named on the box (Regal, Lewis'…), what it actually was, the diets it suited, an optional
write-up, and up to four photos of the tray. One block is there to
start; "Add another meal from this flight" adds more, up to six, and any block can be removed
while there is more than one. (Airline and the city the meals were loaded in are required too,
and sit in the flight card above.)

On the site a one-meal report looks the same as it always did. A report with several meals
shows the average of its meal scores in the badge ("3.5/5 · 2 meals") and lists each meal with
its own score underneath; the hechsher filter matches a report if any of its meals carries
that seal. The airlines page averages each report's meal average, so a traveler who ate three
meals counts once, like everyone else.

In the database the flight is a row in `reviews` and each meal a row in `review_meals`.
Reports are written through the `save_report()` function, which saves the flight and its meals
in one transaction under the caller's own row-level security. `reviews_public` returns one row
per report with its meals as JSON, plus the summary columns the list pages filter and sort on.
Reports saved before migration 005 became one-meal reports.

**Diets.** Each meal can be marked as suitable for any of: vegetarian, vegan, gluten free,
coeliac safe, peanut free, tree-nut free, dairy free, egg free, sesame free and diabetic
friendly. The form shows them as tappable chips with an icon each; reports show the ones
picked, with the same icons. The list, labels and icons are `DIETS` in
[`js/options.js`](js/options.js); the database accepts only those keys
(`review_meals_diets_check`), so a new diet goes in both places. The home page's Diet filter
opens the same chips and finds a report if any of its meals is marked with any diet picked, so
a report with a gluten-free meal and a vegetarian one shows up under each. A diet also finds the
stricter ones that include it: "Gluten free" finds coeliac-safe meals, and "Vegetarian", "Dairy
free" and "Egg free" find vegan ones. It filters on `reviews_public.diets` (migration 007).

**Lists stay compact.** In a list, a long report is cut to a fixed height and faded, with a
**More** link to the whole report, and shows at most four photos (the last one says "+N" when
there are more). Reports with photos are listed first: on Newest within each batch loaded, on
the score sorts among reports with the same score.

**Each report has its own page**, `review.html?id=…`. Clicking anywhere on a card, in any list
and any design, opens it (Ctrl/Cmd-click opens a new tab; Edit and Delete buttons keep their
own behavior). The page shows every meal with its own photos, which open full size there, and
links to more reports on the same flight, airline and route. Hidden reports open only for
their author and admins.

**Caterers and hechsherim** are suggested as you type but never restricted, since new ones
turn up. Caterer suggestions include every caterer already named on the site, so spellings
converge; the starting lists are `CATERERS` and `HECHSHERIM` in `js/options.js`.

**The travel experience** — how the airline treated you as a Jewish traveler. Entirely
optional, and its scores and its write-up are independent: score both, score neither and just
write, or skip it. Two scores, kept separate because they are different questions:

| Score | What it asks |
| --- | --- |
| **Respect for Jewish passengers** | Courtesy and basic decency toward visibly Jewish passengers. 5 = treated normally and warmly, 1 = hostility or an antisemitic incident. |
| **Kosher & observance handling** | Did they get the kosher meal right and take religious practice in stride — davening, tefillin, bringing your own food, a seat change? |

Both default to "Rather not say" so nobody is pushed into scoring something they did not
observe — a written account with no scores at all is a perfectly good rating, and it is the
part other travelers actually read. `airlines.html` averages each score per airline and shows
how many reports it rests on, since one report is one person's experience.

Both write-ups are searchable from the browse page.

The exact wording of these scores, including each point on the 1–5 scale, lives in
`EXPERIENCE_SCORES` in [`js/options.js`](js/options.js) — change it there and the form, the
review cards and the airline table all follow.

## Reviews from other sites

While the site has few reports of its own, the lists also carry reviews published on blogs and
forums, summarized in our own words with at most one short exact quote. They are kept in
`data/offsite.json`, not in the reviews table. On the home page they look like any other report,
signed with the site they came from, and always come after our own whatever the sort. Opening one
(`review.html?web=<id>`) credits and links to the original in its byline. They never
count in an average; the airlines page includes them in an airline's number of reports.

**To turn them all on or off**, use the switch at the top of the Admin page. It is saved in
`site_settings` under `offsite` and applies on each visitor's next page load.

To add one, copy an entry in that file and give it the next unused `id` (it is the
review's address, so never change or reuse one). `airline`, `airline_iata`, `summary` and `source`
(`site`, `author`, `url`) are required and an entry without an `https` source link is not shown;
leave out anything the source does not say. Airports are "City (IATA)" as in `data/airports.json`,
`cabin` and `hechsher` use the wording in `js/options.js`, and `date` ("2024", "2024-03" or
"2024-03-08") is marked `"flown"` or `"posted"` in `date_kind`. The byline shows both, so
every review needs a date: leave out any you cannot date. `rating` is stars out of 5, never below 1.
Set `rating_from` to `"source"` when it is the writer's own score converted, or `"estimate"` when it
is our reading of the text, in half stars. Grade it as plane food, not against a restaurant on the
ground: 5 restaurant level on a plane (the writer calls it outstanding or the best they have had in
the air, and says why), 4 strong praise, 3.5 good, or praised without detail, 3 decent, 2.5 let
down, 2 disappointing, 1 inedible. The
page marks an estimate with ≈ and says so. Leave both out when no kosher meal was judged, for
example because it never arrived. Do not copy photos or whole
reviews: those belong to whoever wrote them. If an author asks for theirs to come down, delete
its line.

## Bylines and anonymity

Each rating is signed one of two ways, chosen per rating:

- **Under a display name** the reviewer sets on the *My ratings* page. It need not be a real
  name, and leaving it blank shows as "Traveler". Renaming updates the byline on every
  rating they signed.
- **Anonymously**, shown as "Anonymous".

Anonymity is enforced by the database, not just by the page. The public site reads the
`reviews_public` view, which drops the poster's `user_id` on anonymous rows, so an anonymous
rating cannot be matched to the same person's signed ratings even by someone querying the API
directly. Admins can still see who posted what — the form says so plainly — because
moderation is impossible otherwise.

## Setup

### 1. Create the Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a new project (free plan, no card).
2. Open **SQL Editor**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), and run it.
   That creates the `profiles` and `reviews` tables, the `reviews_public` view, the security
   policies, the table privileges the site needs, and the public `meal-photos` storage bucket.
   It is safe to re-run. When creating the project, tick **Enable Data API**; the
   "Automatically expose new tables" and "automatic RLS" options can stay off, since the schema
   handles both itself.
   If you set the project up before a feature was added, run the matching file in
   [`supabase/migrations/`](supabase/migrations) instead — those are also safe to re-run.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key.

### 2. Point the site at it

Edit `js/config.js`:

```js
export const SUPABASE_URL = "https://abcdefgh.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOi...";
```

The anon key is meant to be public — it is safe in a git repo. Every table is guarded by the
row-level security policies in `schema.sql`, so the key alone cannot read hidden ratings,
edit someone else's post, or make anyone an admin. Never commit the *service role* key.

### 3. Turn on sign-in

In Supabase under **Authentication → Providers**:

- **Email** is on by default. The site uses magic links (no passwords to manage).
- **Google**: create an OAuth client in the
  [Google Cloud Console](https://console.cloud.google.com/apis/credentials) (OAuth client ID →
  Web application) with `https://koshertravel.app` as an **Authorized JavaScript origin** and
  `https://<project-ref>.supabase.co/auth/v1/callback` as an **Authorized redirect URI**. On the
  OAuth consent screen give it the app name and logo and publish it. In Supabase enable the
  Google provider and paste the client ID and secret. Then put the same client ID in
  `js/config.js` as `GOOGLE_CLIENT_ID`: with it set, the Google button is rendered by Google on
  the site itself and the consent screen names `koshertravel.app`; without it, the site falls
  back to a redirect through Supabase, and Google shows the Supabase project address instead.

Then under **Authentication → URL Configuration**, set **Site URL** to `https://koshertravel.app/`
and add it to **Redirect URLs** too, plus `http://localhost:8000/` if you want to develop locally.

### 4. Publish

In this repo: **Settings → Pages → Build and deployment → Deploy from a branch**, choose `main`
and the `/ (root)` folder. The `CNAME` file at the repo root tells GitHub to serve the site at
`https://koshertravel.app/`. At the registrar (Cloudflare), the apex needs four `A` records to
GitHub Pages (`185.199.108.153`, `.109.153`, `.110.153`, `.111.153`) and `www` a `CNAME` to
`notapelican.github.io`, both with Cloudflare's proxy **off** (DNS only) so GitHub can issue the
certificate. Then in **Settings → Pages** confirm the custom domain shows a green check and tick
**Enforce HTTPS**. `.app` domains are HTTPS-only by browser policy, so the site will not load
until that certificate exists.

### 5. Make yourself an admin

Sign in on the live site once so your profile row exists, then run this in the Supabase
SQL editor:

```sql
update public.profiles set is_admin = true where email = 'you@example.com';
```

Reload the site and an **Admin** link appears in the header.

### 6. Flight lookup (optional, recommended)

The submit form and the "no reports yet" prompt can check that a flight really exists and pull
its route, operating carrier and aircraft. That needs a data provider key, which must not live
in the browser, so it runs in a small Supabase Edge Function in
[`supabase/functions/flight-lookup/`](supabase/functions/flight-lookup). Results are cached in
the `flights` table, so each flight number costs one provider call ever, then nothing.

1. Sign up for [AeroDataBox on RapidAPI](https://rapidapi.com/aedbx-aedbx/api/aerodatabox)
   (free tier) and copy your RapidAPI key.
2. In Supabase: **Edge Functions → Secrets**, add `RAPIDAPI_KEY` with that value.
3. **Edge Functions → Deploy a new function → Via editor**, name it `flight-lookup`, paste the
   contents of `supabase/functions/flight-lookup/index.ts`, deploy. (Or with the CLI:
   `supabase functions deploy flight-lookup`.)
4. Leave **Verify JWT** on: the site calls the function with the anon key, which is a valid JWT,
   so signed-out visitors can search while random callers cannot.

Without the function the site still works; it just cannot validate flights, and the submit
form falls back to accepting any flight number.

## Logo

The mark is an airliner's tail fin with a fork as its livery: kosher meals in the air. It is
defined in [`js/app.js`](js/app.js) as `LOGO` (the mark alone, for empty states) and `WORDMARK`
(the mark with the name, for the header), both plain inline SVG in `currentColor`. The name is
outlined Overpass ExtraBold, so no web font is needed. In the header it uses `--brand`, a teal
that stays the same in every skin, with a lighter tint in dark mode. The favicon
(`img/favicon.svg`) and home screen icon (`img/apple-touch-icon.png`) put the mark on a teal
tile, beside a `theme-color` for mobile browser chrome.

The earlier marks and the review behind them are under `design-review/logos/`.

## Window photos

The day and night views in the home page window are real photographs, cropped to fit:

- `img/window-day.jpg`: Georg Kevin Paquet, CC0, https://wordpress.org/photos/photo/53767ef92a/
- `img/window-night.jpg`: Unsplash License, https://unsplash.com/photos/AaceTp_LRAM

## Layout

The CSS is mobile-first: everything before the first `min-width` query *is* the phone layout,
and the three breakpoints only ever add — 600px (large phone), 860px (where the bottom tab bar
gives way to inline nav), 1040px (desktop). Notable phone behavior:

- Navigation is a fixed bottom tab bar with icons; the inline header nav appears from 860px.
- Form fields are 16px, which is what stops iOS Safari from zooming when one is focused, and
  touch targets stay at least 44px — they only compact where a fine pointer is detected.
- The admin and airline tables reflow into stacked, labelled rows instead of scrolling
  sideways (the labels come from `data-label` on each cell).
- `env(safe-area-inset-*)` is respected, so nothing hides behind an iPhone's home indicator
  or notch.
- The sign-in dialog is a bottom sheet on phones and a centered modal from 600px.
- Photo upload is a large tappable drop zone rather than a native file button: the real
  `<input type="file">` is visually hidden and a styled label stands in for it, which is the
  only way to restyle "Choose files". It accepts drag-and-drop on desktop, and reports how
  many photos are attached and how many more will fit.

## Testing the security rules

The row-level security policies are the whole defense, so they have tests that run against a
throwaway local Postgres — no Supabase account needed. See
[`supabase/tests/README.md`](supabase/tests/README.md).

## Publishing changes to CSS or JS

GitHub Pages lets browsers reuse files for ten minutes, so a visitor can get a new page with old
scripts. Every local stylesheet and script URL carries the same `?v=` date. When you change a
file in `css/` or `js/`, replace that value everywhere in the `.html` and `js/` files. It must
match everywhere: two versions of one module would load as two separate modules.

## Running locally

Because the pages use ES modules, open them through a server rather than `file://`:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/
```

## How moderation works

- Anyone signed in and not banned can post, with no limit on ratings per meal or per flight.
- Anonymous ratings are anonymous to the public, not to you: the admin ratings tab shows the
  poster's email beside an anonymous byline.
- Ratings are public immediately; the admin dashboard can **hide** one (it stays visible to
  its author and to admins), **edit** it, or **delete** it along with its photos.
- **Ban** blocks a user from posting new ratings or uploading photos, enforced by database
  policy rather than by the page. **Delete ratings** wipes everything they have posted.
- Removing the login itself is done in the Supabase dashboard under **Authentication → Users**;
  that requires the service role, which deliberately never reaches the browser.

## Staying inside the free tiers

- Photos are resized to 1600px and re-encoded as JPEG *in the browser* before upload, so a
  typical meal photo lands around 150–300 KB. Supabase's free plan includes 1 GB of storage,
  which is roughly 4,000 photos, and 500 MB of Postgres.
- Free Supabase projects pause after a week with no database requests. The scheduled workflow in
  [`.github/workflows/keep-alive.yml`](.github/workflows/keep-alive.yml) runs one tiny query against
  the public view twice a week to keep the project counted as active. It reads the project URL and
  anon key from `js/config.js`, so it needs no setup and does nothing until those are filled in.
  Two GitHub rules apply: scheduled workflows only run from the default branch, and GitHub switches
  them off after 60 days without a commit (re-enable it under **Actions**, or push any commit).
- GitHub Pages is free for public repositories, with a 100 GB/month soft bandwidth limit.

## Notes

Ratings are traveler-reported. The site says so in the footer: hechsherim and caterers change
without notice, so the seal in your hand is what counts.
