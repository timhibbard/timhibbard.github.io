# LEDGER: busgood.com apps section

Status: **Done 2026-12-05**, except App Store URLs on live apps (see Follow-ups).

## Done already

- [x] Namecheap DNS for busgood.com → GitHub Pages (A, AAAA, `www` CNAME). Verified with `dig`.
- [x] GitHub Pages custom domain set to `busgood.com` on this repo.
- [x] Enforce HTTPS (certificate approved, expires 2027-03-05).

## Inventory

| App | Slug | App Store ID | State | Marketing repo today | Code links to old URL |
|---|---|---|---|---|---|
| What Dat Temp Dew | `what-dat-temp-dew` | 6838512363 | Live 1.1 | what-dat-temp-dew-marketing (has `/es/`) | SettingsView.swift, docs/listing.json |
| Cold or Allergy | `cold-or-allergy` | 6838513617 | Live 1.0.1 | cold-or-allergy-website | AboutView.swift, AppStore/metadata.md |
| Beacon (was Christian Radio Locator) | `beacon` (old path redirects) | 545689326 | Live 2.1.1 | clrapp-website | none found |
| Dollar Words | `dollar-words` | 6462712171 | Live 1.5.2, **1.6 waiting for review** (2026-12-17) | dollar-words-website | none found |
| On Pace For | `on-pace-for` | 6773984353 | Live 1.4 | on-pace-for-website | SettingsView.swift, PaywallView.swift |
| Hour Line: Zone Compass | `hour-line` | 6838770437 | Live 1.0.1 | hour-line-website | tools/app_store_metadata.py, instagram_post.py |
| No L: Unbeaten Tracker | `no-l` | 6842217269 | Live (2026-12-10), 1.1 waiting for review (2026-12-17) | no-l-marketing | hoops/NoL SettingsView.swift |
| Hang 100 (was Triple Digits) | `triple-digits` | 6842217909 | Live (2026-12-11), 1.2 waiting for review (2026-12-17) | none: the site is `/app/triple-digits/marketing/` | hoops/Hundo SettingsView.swift |
| Phog Formula | `phog-formula` | 6842223611 | Live (2026-12-23) | **none** | none |
| TransitMonitor | `transit-monitor` | 6788531065 | Not submitted | **none** | none |
| Splitssss (web) | `splitssss` | n/a | Live at busgood.com/splitssss/ | n/a | n/a |
| RabbitMiles (web) | `rabbit-miles` | n/a | Live at rabbitmiles.com | n/a | n/a |
| Ben Hibbard (web) | `ben-hibbard` | n/a | Live at benhibbard.com | n/a | n/a |

Excluded by request: ParaPlan Driver, Leaderboard, Step Off, My New Lenexa Home, Bricks, Splitsheet.
Page title: **Apps by Tim Hibbard**. "What Dat Temp Dew" keeps its App Store name and slug (the home-screen name is Dew Check).

## Work

### 1. `/app/` index (this repo)
- [x] Apps list (moved to the site root `/` on 2026-12-05; `/app/` redirects there, bio moved to `/about/`): one card per app with icon, name, one-line blurb, **Download on the App Store** button (`apps.apple.com/app/id<ID>`), and a **Website** link to `/app/<slug>/marketing/`. Apps that aren't submitted get a "Coming soon" label instead of the download button. Web apps (Splitssss, RabbitMiles) get an **Open app** button that goes to their existing URL instead. No marketing page or `/app/<slug>` placeholder for those, since the app already runs on the web, and Splitssss stays at its current URL.
- [x] Icons copied from each app's `AppIcon` asset (or marketing-site icon) into `app/<slug>/icon.png`.
- [x] Blurbs taken from each App Store subtitle or description, written as one plain sentence.
- [x] Shared stylesheet `app/app.css`, light and dark mode, mobile first. No JS needed.
- [x] Add an "Apps" link from the homepage `index.html`.

### 2. Move marketing sites to `/app/<slug>/marketing/` (this repo)
GitHub can't serve another repo at a nested path, so each site's files get **copied into this repo**, and this repo becomes the source of truth.
- [x] Copy each site into `app/<slug>/marketing/`, skipping README.md, `.github/`, and CNAME.
- [x] Rewrite absolute self-links (`timhibbard.github.io/<repo>/...`), canonical/og URLs, and sitemap.xml to `https://busgood.com/app/<slug>/marketing/...`.
- [x] Check that relative links, images, and `/es/` subpaths resolve. Crawled locally: 116 URLs, all 200.
- [x] Add `_config.yml` excludes (LEDGER.md, tasks/, etc.) so Jekyll doesn't publish clutter.
- [x] cold-or-allergy's own `404.html` won't work at a sub-path. Add a root `/404.html` for the whole site instead.
- [x] Privacy and support pages get the same paths under the new root, e.g. `/app/<slug>/marketing/privacy.html`.
- [x] **New starter sites** for Triple Digits, Phog Formula and TransitMonitor: home, privacy and support pages, written from each app's code and App Store text. You review the wording.

### 3. Keep old URLs working (each old marketing repo)
Shipped app builds and App Store records point at the old URLs, so they must not break.
- [x] Replace each old repo's pages with redirect stubs: same file paths, `<meta http-equiv="refresh">` + `<link rel="canonical">` + JS `location.replace`, one per old page, so `/privacy.html` → new `/privacy.html`.
- [x] Add a README note to each old repo: "Moved to busgood.com/app/<slug>/marketing". Repos stay open, not archived.

### 4. Update links in app code (each app repo, one branch + PR per repo)
- [x] Replace old URLs with `https://busgood.com/app/<slug>/marketing/...` in Swift, metadata docs, and scripts listed in the inventory.
- [x] Triple Digits: point at its new `/app/triple-digits/marketing/` (see question about creating it).
- [x] Build each app (`xcodebuild build`) to confirm it still compiles. **No TestFlight or App Store submissions** unless you ask.

### 5. Update App Store Connect records (API key)
- [ ] Privacy Policy URL (app-level, editable on live apps): update for all live apps that use the old domain.
- [ ] Marketing URL and Support URL are per-version. I'll attempt them on live versions. If Apple refuses edits to live versions, I'll set them on the next editable version, and the redirects cover the gap.
- [ ] Dollar Words 1.4 is **waiting for review**, so I won't touch it.
- [ ] No L, Triple Digits, Phog Formula, TransitMonitor: fill in the empty Marketing, Support, and Privacy URLs on their draft versions.
- [ ] `app-ads.txt` stays at the root (`busgood.com/app-ads.txt`). Check that AdMob still sees it once the marketing URLs change domain.

### 6. `/app/<slug>/` placeholders (this repo)
- [x] `app/<slug>/index.html` for each app: icon, name, a short "web version coming soon" line, App Store button, link to marketing site. Same styling as the index, ready to hold the web version later.

### 7. Verify and ship
- [x] Link-check every page under `/app/` (all internal links return 200).
- [x] Check every old URL from the inventory redirects correctly.
- [x] One PR in this repo and one per touched repo. You merge.

## Open questions
None. All answered.

## App Store Connect result
- Set on No L, Triple Digits, Phog Formula, TransitMonitor (privacy, marketing, support).
- **Refused by Apple (409) on all live apps**: privacy, marketing and support URLs can't be edited on a READY_FOR_SALE version. Old URLs redirect, so nothing is broken. Set these in each app's next version:
  - What Dat Temp Dew (en-US and es-MX), Cold or Allergy, On Pace For, Hour Line: all three URLs.
  - Beacon (was Christian Radio Locator): marketing and support.
  - Dollar Words: all three, after 1.4 clears review.

## Follow-ups (not in scope)
- Christian Radio Locator's privacy URL in App Store Connect is `engraph.com/tos`, not its privacy page. Left alone.
- Dollar Words: update its App Store URLs after 1.4 clears review.
- `dollar-words` marketing site references `assets/og-image.png`, which never existed.

## Web versions and deep links for No L and Triple Digits (2026-12-05)

- [x] `/.well-known/apple-app-site-association`: `/app/no-l/` opens No L and `/app/triple-digits/` opens Triple Digits when installed; `marketing/` stays in Safari. Published through `include` in `_config.yml`.
- [x] `/app/no-l/` web version: men's and women's count, On the Line Tonight, Took Their First L Today, Still Perfect, Recent First Ls. `?league=ncaa-m-d1&team=<id>` opens a team or first L.
- [x] `/app/triple-digits/` web version: on pace count, Live, Hit 100 Tonight, Up Next, the season's 100s. `?game=<id>` opens a game (live, tonight's lists, the season, then tonight's finals). `teams.json` is the slim D1 list from the app.
- [x] Shared code in `app/hoops/` (hoops.js, hoops.css). Data straight from the S3 bucket (CORS allows busgood.com). No frameworks, no analytics.
- [x] Share on every row, card and detail (Web Share, copy link fallback). Open Graph preview images made by `tools/make_og.swift` (not published).
- [x] No L's public TestFlight link on its web version, the apps list and the support page. Triple Digits stays Coming soon. App Store buttons when live: hoops issue 24.

## Please Snow marketing site (2026-12-30, [please-snow#13](https://github.com/timhibbard/please-snow/issues/13))

- [x] `/app/please-snow/marketing/`: home, privacy and support pages in the app's Frosty Window look (navy night, lamp glow, CSS snowfall that stops for Reduce Motion, wavy frost along the bottom, rounded type). English only.
- [x] Home: the hook, the four statuses, optimism levels, widgets, alerts, places, postcards and scrapbook, hidden fun. "Coming soon to the App Store" where the badge will go.
- [x] Privacy (effective December 30, 2026): WeatherKit, location on the phone, the alert server's ~25 km grid square + push token + time zone + quiet hours, photos stay on the phone, no ads in 1.0.
- [x] Support: statuses, the long shot, optimism levels, alerts, no "snowing nearby", adding widgets.
- [x] `/app/please-snow/` redirect, icon, and a Coming soon card on the apps list.
- [x] No separate `please-snow-marketing` repo: GitHub can't serve another repo at a nested path (section 2), so this repo is the source, like Phog Formula and TransitMonitor.
- [x] Matched to the app's 1.0 copy (2027-01-01, from `milestone/1.0`): four hope levels with Don't Break My Heart first, scrapbook and postcards, "a few degrees" for If things change. Privacy (effective January 1, 2027): the install id and the Don't Break My Heart flag, when the server forgets a device (right away, or ~60 days after pushes stop), scrapbook copies without location or camera details and in the phone's backup, Save Image. Support: hope levels, the 5-area limit, scrapbook, postcards, hidden fun.
- [ ] When 1.0 is live: App Store badge and Smart App Banner on the marketing page and apps list, plus screenshots.
- [ ] 1.1: privacy page for ads + tip jar.

## Phog Formula on the App Store (2026-12-23, [issue #53](https://github.com/timhibbard/timhibbard.github.io/issues/53))

- [x] Apps list: App Store badge (https://apps.apple.com/us/app/phog-formula/id6842223611) instead of Coming soon.
- [x] Marketing page: Download on the App Store button instead of the disabled Coming soon one; Smart App Banner added.

## Hang 100 1.4: Up Next on several lines (2026-12-21, [hoops#167](https://github.com/timhibbard/hoops/issues/167))

- [x] Web version: Up Next rows like the app's 1.4 rows (each team's logo, rank, name and record, "@" or "vs", then "📺 TV · 2:00 PM"), wrapped rather than cut off; the header shows the count ("Up Next · 46")
- [x] Marketing page: an Up Next line in What it does

## Smart App Banner opens the shared game or team (2026-12-19, [hoops#24](https://github.com/timhibbard/hoops/issues/24))

- [x] App Store badges on both web versions, the apps list and the marketing pages (No L Dec 10, Hang 100 Dec 11). No Coming soon or TestFlight wording left for either.
- [x] `app-argument` set in the page head, before Safari reads the banner, on `/app/no-l/` and `/app/triple-digits/`, so Open goes to the shared team or game. `app.js` keeps it current as the page changes (`Hoops.smartBanner`). Both apps take the link through `onOpenURL`.
- [ ] [T] On an iPhone with the app installed, open a shared game link in Safari, tap the banner's Open, and check the game opens.

## No L on the App Store (2026-12-10, [issue #22](https://github.com/timhibbard/timhibbard.github.io/issues/22))

- [x] Apps list, web version and marketing page: App Store badge (https://apps.apple.com/us/app/no-l-unbeaten-tracker/id6842217269) instead of the public TestFlight link and Coming soon.
- [x] Marketing page: Join the beta section becomes Get it; Smart App Banner added.
- [x] Support page: TestFlight feedback sentence removed.
- [x] Apps list: No L moved to 2nd, under Cold or Allergy ([issue #24](https://github.com/timhibbard/timhibbard.github.io/issues/24)).
