# Changelog

Notable changes, newest first. Dates are the day the work landed.

## Unreleased

### Changed — Text boxes grow to fit their text (2026-12-13)

Multi-line boxes, such as recipe steps, descriptions, notes and the paste box,
now expand to show everything in them instead of having to be dragged open.

## 0.7.0 (2026-12-12)

### Added — Reorder a recipe's ingredients and steps (2026-12-12)

Ingredients and steps can be dragged into a new order, both when editing a
recipe and when checking a pasted one. Each row has a grip to drag by; with the
grip focused, the up and down arrow keys do the same. An ingredient dragged in
among the lines of another group, such as "For the sauce", joins that group.

### Fixed — Editing a recipe keeps its ingredient groups (2026-12-12)

Saving a recipe from the edit form used to drop its "For the sauce" headings.
The form now shows them and saves them back. A group already lost this way has
to be pasted in again.

### Fixed — The smoke run works again (2026-12-12)

`npm run smoke` had stopped partway through since the pantry endpoints began
returning pages: it still expected a bare list. It reads the page now, and once
more walks the whole paste, plan, shop, cook and undo loop.

### Added — Markdown in recipe descriptions, steps and notes (2026-12-11)

Bold, lists, links, headings, tables and `~~strikethrough~~` now display as
formatting on the recipe page, with single line breaks kept as typed. Recipe
cards show the description's words without the formatting. What is stored is
still exactly the text that was typed.

Some markdown is deliberately not honoured. A single `~` is left alone, because
recipes use it for "about" and for ranges. Images show only their alt text and
HTML shows as text, because a shared recipe is read by every household.

The recipe form now says when notes run past the 5,000 characters the server
accepts, or a description past 2,000, instead of failing to save unexplained.
The frontend also has its first unit tests, run by `npm test`.

### Fixed — Recipe notes keep their line breaks (2026-12-11)

Notes written over several lines were saved intact but ran together into one
paragraph on the recipe page. They now display with the line breaks and blank
lines as typed, including on recipes saved before this change.

### Added — Filter recipes by meal type, tags, and visibility (2026-08-25)

The recipe browsing page now has three filters above the search box: meal
type and tags are both multi-select, matching recipes with any of the
selected values (a recipe marked "any" meal matches them all), and a visibility filter narrows to the shared catalog or
the household's own recipes. A new `GET /recipes/tags` endpoint feeds the
tag picker from the household's own tag catalog.

### Changed — A recipe can suit more than one meal (2026-08-25)

Recipe type is no longer a single choice: the meal picker on the recipe
form and the paste-and-review screen is multi-select, so a recipe can be
tagged both breakfast and brunch instead of picking one. Existing recipes
keep their previous tag as a one-element list, and household exports written by
earlier versions still restore. On the list and detail
pages, the meal-type badge now renders visually distinct from ordinary
tags and appears once per selected meal, ahead of the tag chips.

### Added — Build a shopping list directly from recipes (2026-08-24)

Recipes no longer have to go on the meal plan to reach a shopping list. The
recipe browsing page now offers a checkbox per card and a servings stepper per
selected recipe; the resulting demand can be previewed and either saved as a
new list or merged onto an already-open one. Merging increments an existing
line rather than duplicating it when the ingredient and unit already match.

Generating a list for the same planned meals twice no longer buys everything
twice: what an open list already holds for those meals is subtracted, so a
week's shopping can be split across two stores. Anything on a list for some
other recipe or meal is left out of that sum, since it is already spoken for,
and so is pantry stock another recipe on an open list is using. Adding a
recipe never changes a line that has already been ticked off; the extra goes on
a line of its own.

## 0.6.0 (2026-08-24)

### Added — Steer AI cook suggestions with a free-text request (2026-08-24)

The Ideas tab's "Suggest something" button now takes an optional 250-character
hint, e.g. "i want a salmon breakfast dish", sent to Claude alongside the usual
pantry and match context. It outranks the model's default preference for using
only what's already on hand: a generated suggestion can now name an ingredient
the household doesn't have, calling it out honestly in its "why" rather than
the request being quietly dropped. Each saved recipe's meal type (see below)
now travels with its title and id, so a request naming a meal no longer gets a
mismatched recipe dressed up to sound like it fits.

### Added — Recipe type selection (2026-08-24)

A recipe can now be tagged breakfast, lunch, dinner, dessert, snack, or any,
defaulting to any. The picker is on the recipe form and the paste-a-recipe
review screen; the type shows as a chip on the recipe list and detail pages
whenever it isn't "any." It survives publishing to the shared catalog, forking
a copy, and household export/import, and is part of a recipe's content hash so
changing it is recorded like any other edit.

### Fixed — Expired pantry stock no longer counts toward suggestions (2026-08-24)

`pantryBalances()` — shared by the pantry match, AI suggestions and
shopping-list generation, so every screen agrees on stock — counted every
pantry lot regardless of expiry. A recipe could show as cookable, or a
household could be told it already had enough of something and skip
restocking, using a lot that had already gone off. `expiringSoon()` had the
same gap the other direction: an item that expired weeks ago still matched
"expires within 7 days" and could be handed to the AI as "going off soon"
alongside things genuinely about to turn. Both queries now exclude a lot whose
`expiresOn` is in the past. Deduction and cooking are unaffected — they use a
separate query and still allow using up an expired lot on purpose.

### Added — Persist AI cook suggestions and what they cost (2026-08-24)

Asking the Ideas tab for suggestions used to be thrown away the moment you left
`/cook` or reloaded — a paid Anthropic call with no way to see it again except
paying for it twice, and no way to see what the household had spent overall.
Every run is now persisted per household, refusals and unparseable responses
included, since those still cost tokens even with nothing usable to show. The
Ideas tab shows the most recent run on arrival instead of an empty panel, with
a "Past suggestions" list to page back through history; Settings' AI section
shows cumulative usage to date. A suggestion pointing at a recipe that's since
been archived is caught on read and shown as plain text rather than a dead
link, without relabelling what kind of suggestion it was.

Also raised the request's token budget and added a check for a response cut
off mid-generation: a GENERATED suggestion's recipe body could make responses
large enough to hit the old ceiling, which could silently come back as a
technically valid but empty result instead of an obvious failure to retry.

### Added — AI-generated suggestions come back as a full recipe, not just a name (2026-08-23)

A GENERATED suggestion in the Ideas tab used to be a dish name and a sentence —
nothing to actually cook from, and no way to save it. It now comes back with
real ingredient lines and ordered steps, resolved against the household's
catalog the same way a pasted recipe is. A "Save this recipe" action opens the
paste-import review screen pre-filled with the suggestion, so anything the
model got wrong — an unmatched ingredient, an unrecognised unit — is flagged
for a look before it's saved, the same trust model already used for a pasted
recipe. Suggestions that point at a saved recipe or a substitution are
unaffected; they already point at something real.

### Added — Pick a default storage location (2026-08-23)

Stocking the pantry always defaulted to whichever location sorted first, with
no way to change that. Settings now lets a household mark one storage location
as the default — a star toggle next to each place in "Where things are kept."
The pantry add-item form and a shopping list's put-away step both start from
that default instead of the alphabetically-first shelf, while a location
picked by hand for the item in front of you still wins over it.

### Fixed — Each scanned item now fills in from its own product (2026-08-23)

Stocking several scanned barcodes in one go carried the first item's details
onto every item after it. The form was reused as the queue advanced but never
cleared, and because it only fills a field that is still empty, the previous
item's amount both stayed on screen and stopped the new product's own pack size
being read from the food database. Three scanned items with nothing in common
all read "16 each, Rao's". Each item now starts clean and fills in from its own
barcode — while keeping the storage location picked by hand, since putting one
shop away should mean choosing the cupboard once rather than for every item.

Pack size and pack unit are also applied together now instead of separately.
The ingredient's default unit used to get there first, so the number off the
pack landed beside the wrong unit: a 2 fl oz bottle of vanilla extract read
"2 teaspoon", and a 16 oz jar read "16 each".

### Added — Cook a recipe without adding it to the calendar (2026-08-23)

Deducting a recipe's ingredients used to require putting it on a calendar day
first, then cooking it from there — a fabricated planned meal for something
that was never planned, left sitting on the week afterward. The confirm/pin
lot-picker screen now works against a bare recipe as well as a planned meal,
reached by a Cook button on the recipe detail page (using whatever serving
count is currently on screen) or a one-click icon on each recipe card. Nothing
is written to the calendar; the cook session, deduction, and undo all worked
this way already under the hood.

## 0.5.0 (2026-08-03)

### Changed — A `dev` branch between features and production (2026-08-03)

Work used to branch from `main` and merge straight back, which meant `main` was
production and staging at once: nothing could ship while anything else sat
half-finished on it. There is now a `dev` branch in between. Features branch
from `dev` and merge back into it; `main` receives only a release merge from
`dev` — changelog roll-up and version bump in one commit, tagged `v<version>` —
or a `hotfix/*` branch when production cannot wait, which is then merged forward
into `dev` so the next release does not undo it.

The rules are written down in [docs/BRANCHING.md](docs/BRANCHING.md), with the
branch protection settings that have to be applied on GitHub rather than
committed here. A CI workflow builds all three packages and runs the tests on
every pull request into `dev` or `main`, giving that protection a status check
to require, and a pull request template carries the checks that this repo's
history says are the ones that actually catch things — including driving the
change in a browser, since every serious bug here passed the compiler first.

### Added — Choose which pantry lots a deduction comes from (2026-08-03)

Deducting an ingredient used to take a quantity and nothing else: every lot of
that ingredient went into one pool and was drawn down soonest-expiry-first.
That is still the default, and still the right one, but there was no way to say
"use *this* jar — the one I just opened", let alone "I used 300 g of the old
bag and half of the new one".

Both are now possible. A deduction can be pinned to a single lot or to every
lot carrying one barcode, or given an exact amount per lot, on the cook flow
and on the manual "use some of this" flow alike. Pinning by barcode still spans
several lots of that product, oldest first; pinning to one lot deliberately
does not spill onto another if it runs short, since drawing from a jar the cook
did not name is the one outcome they ruled out.

Cooking a planned meal no longer fires straight off the menu. It opens a
confirmation showing what will come out of each lot, with the amounts editable
— pre-filled with what the app was going to do, so correcting it is typing over
a number rather than starting from nothing. The report this screen renders (what
was taken, what fell short, what was skipped) was always returned by the server
and never previously shown anywhere. The pantry's balances tab gained the same
across-lots editor, and each individual lot a "use some of this one" form; the
consume endpoint had no interface at all before this.

Amounts are entered in each lot's own unit — the figure on the jar in front of
you — and a lot can be measured in grams while the recipe asks for cups. Three
outcomes are kept distinct rather than collapsed into a shortfall: stock that
was taken, stock that could not be measured and so was left alone, and stock
that was taken on the cook's word but could not be counted towards the recipe.
The last is new, and exists because refusing to record a withdrawal someone
watched themselves make would leave their pantry quietly wrong.

### Added — Delete a shopping list (2026-08-02)

A shopping list can now be deleted from the "Your lists" screen with a single
click, no confirmation dialog — the same immediate-delete pattern used
elsewhere in the app. It archives rather than truly removes the row (the
existing `DELETE /shopping-lists/:id` endpoint already did this, just had no
frontend caller): an archived list drops out of the Active filter but still
shows under Archived, so nothing is silently lost.

### Added — Edit and delete shopping list items (2026-08-02)

A shopping list item's quantity, unit, and note can now be changed inline on
the list screen, the same draft-on-blur pattern already used for the paid
price, and an item can be removed from the list entirely with a single click
— no confirmation dialog, matching how the pantry's discard button already
works. Both use REST endpoints (`PATCH`/`DELETE /shopping-lists/:id/items/:itemId`)
that already existed on the backend; only the frontend was missing the UI.

## 0.4.0 (2026-08-02)

### Added — Forgot-password email flow (2026-08-02)

A user who forgets their password can now request a reset link from the login
page instead of asking an admin to fix it by hand. The request always resolves
the same way whether or not the email is registered, matching how login itself
refuses to say which part of a credential pair was wrong, so the endpoint
can't be used to enumerate accounts.

The link carries a one-time token; only its SHA-256 hash is stored, and
redeeming it bumps the user's `tokenVersion`, signing out every other session
already open for that account. Outgoing mail goes through a generic SMTP relay
(`nodemailer`), consistent with this app's bring-your-own-credentials
approach elsewhere — a fresh clone with no `SMTP_HOST` configured logs the
reset link to the server console instead of failing outright, so the flow
still works end to end without an SMTP account.

## 0.3.3 (2026-08-02)

### Fixed — Household data import failed on any recipe with an internal server error (2026-08-01)

`POST /household-data/import` 500'd instead of restoring: `Recipe.hash` is a
required column, computed from the recipe's content via `computeRecipeHash()`
everywhere else a recipe is created, but the import path never called it. Every
recipe row in an imported file hit `PrismaClientValidationError: Argument hash
is missing`, surfaced to the client as a bare internal server error rather than
the typed `BadRequestException` the import otherwise uses for real collisions.

Import now computes the hash the same way `recipes.service.ts` does, from the
resolved ingredient/unit ids and steps, before creating the row.

## 0.3.2 (2026-08-01)

### Fixed — The OFF CLIs now build `@kitchen/shared-types` before running (2026-08-01)

`npm run off:import` on a deployment host died with
`Cannot find module '@kitchen/shared-types'`. The package resolves through
`dist/index.js`, and on a host checkout that `dist/` has never been built — the
Docker image compiles it inside the builder stage, so nothing on the host ever
does. The error reads like a broken `npm ci` rather than an unbuilt workspace,
which is what made it hard to place.

Every other root script that enters a workspace already guarded against this by
building shared-types first (`dev`, `build`, `test`, `seed`); the three `off:*`
scripts and `smoke` were the ones that did not. They do now.

The documented invocations were also the ones that bypass the guard: the README
and both CLI usage strings said `npm run off:import -w packages/backend`, which
goes straight to the workspace. They now show the root form. Separately, the
fixture example's `--file` path was repo-root-relative and had never resolved —
npm runs a workspace script with `packages/backend` as its cwd, with or without
`-w` — so it is now relative to that, and the importer's "no such file" message
says which directory paths are resolved against.

## 0.3.1 (2026-08-01)

### Fixed — Keep the Open Food Facts dump out of the Docker build context (2026-08-01)

A production build failed with `no space left on device` while running
`COPY packages/backend packages/backend`. `npm run off:download` writes the
~12 GB OFF dump to `packages/backend/data/off/`, and while `.gitignore` covers
`/packages/backend/data/`, `.dockerignore` had no matching rule — so the dump
was invisible in `git status` and copied into an image layer on every build.

`.dockerignore` now excludes `packages/backend/data`. Nothing in the image
needs the dump: `off:import` is run by hand against a host path, and the
fixtures the tests and seed use live in
`packages/backend/prisma/seed/off-fixtures/`.

## 0.3.0 (2026-08-01)

### Added — Recipe sharing, with content-hash lineage (2026-08-01)

A household can now publish one of its recipes to a shared catalog every
household can browse and cook from, and copy any shared recipe into its own
collection to edit. Both follow the convention the ingredient catalog already
uses: the shared copy is owned by the reserved system household
(`SYSTEM_HOUSEHOLD_ID`), reads see the shared rows plus the household's own,
and editing a shared recipe directly is refused in favour of an explicit fork
— `Recipe` simply moves into `SHARED_CATALOG_MODELS` and inherits all of it.
The recipe list gained a Mine/Shared/All scope filter.

Every recipe also now carries a `hash` of its content and a `parentHash`
naming the row it was derived from, so a recipe's history survives being
copied. Publishing content that is already published resolves to the existing
shared row rather than creating a duplicate; publishing an edited fork creates
a new shared row whose `parentHash` chains back through the fork to the
original, which is what makes the sequence of publishes a version history.

Because a household's own recipe stays editable after it is published, its
hash would otherwise go stale the moment it is edited again and leave the
published row's `parentHash` pointing at nothing. So the instant a private
recipe becomes a parent, its content at that exact hash is frozen into a row
owned by a second reserved household, `ARCHIVE_HOUSEHOLD_ID` (-1, seeded
alongside the system household). Those rows are append-only, never updated,
and invisible to every read path — they exist only so a `parentHash` always
resolves to something permanent.

### Changed — Replaced nullable `householdId` on the catalog with a reserved system household (2026-08-01)

`Unit.householdId` and `Ingredient.householdId` were nullable, with `NULL`
meaning "seeded/global" — which meant Postgres's NULL-is-distinct behavior
required a second migration of partial unique indexes just to stop duplicate
global rows, and every consumer carried a `number | null`. Both columns are
now a required FK to a single reserved `Household` row, id `0`
(`SYSTEM_HOUSEHOLD_ID`, exported from `@kitchen/shared-types`), and the
partial indexes are gone — the ordinary composite unique constraints cover
global rows the same way they cover a household's own. The separately-named
`'OFF Auto-Match'` household (see the entry below) is folded into the same
reserved household, so there is now one convention for "belongs to everyone,"
not two. A hand-written migration backfills existing data in place: global
catalog rows move from `NULL` to `0`, the auto-match household's product
bindings are re-owned by household `0`, and the now-redundant partial indexes
are dropped.

### Added — Search, filter, and paging for recipes, the ingredient catalog, pantry, shopping lists, and product category overrides (2026-08-01)

Recipes, the ingredient catalog, pantry lots and balances, shopping lists, and
product category overrides all now support search/filter and page-number
paging in the UI, backed by a shared `Paged<T>` response shape
(`total`/`limit`/`offset`/`items`) on the API. Two previously-unbounded
queries — pantry lots and, worst of all, product category overrides (no
`where`, no `take` at all) — now page at the SQL level instead of returning
every row. Pantry balances page in memory instead, since the aggregation
needs the complete lot set per ingredient before it can compute a single row.
The ingredient catalog's paging accounts for `preferOwn` collapsing
global/household-forked duplicates *after* the query, which a plain
`skip`/`take` would get wrong across page boundaries — pickers keep using the
existing flat, unpaged endpoint so they're unaffected. Default page size is
20 everywhere.

### Fixed — Household export crashing on a dangling shopping-list reference (2026-08-01)

`ShoppingListItem.sourcePlannedMealId` has no real foreign key — nothing
enforces or cascades it — so it can legitimately point at a planned meal that
was later deleted. The household export treated every such reference as a
bug and threw instead of exporting `null`, which crashed the whole export for
any household that had ever removed a planned meal after generating a
shopping list from it.

### Added — Whole-household data export and restore (2026-08-01)

Added `GET /household-data/export` and `POST /household-data/import`
(admin-only, new "Your data" settings page) so a household can download
everything it owns — recipes, pantry, planner and shopping/receive history,
price observations, its own ingredient and unit forks — as one JSON file, and
restore it later. References to the global catalog (units, ingredients,
categories, OFF products) are encoded by natural key so the file is portable
across installs; references to household-owned rows use a synthetic key
assigned at export time, since the original database ids won't exist in the
target household. Import only succeeds against a household with no
conflicting data — a same-slug recipe or same-name store aborts the whole
restore inside one transaction, naming the exact collision, with nothing
partially applied. The Anthropic API key and user accounts are never
exported; the key must be re-entered after a restore.

### Added — Bulk OFF product-to-ingredient matcher (2026-07-31)

Added `npm run off:match`, a standalone script that matches every product in
the Open Food Facts mirror against the global ingredient catalog (exact slug,
alias, singularized slug, then trigram similarity above a configurable
threshold) and writes the results as `ProductBinding` rows under a dedicated
"OFF Auto-Match" household. That household's votes surface through the
existing ranked-consensus mechanism like any other household's, so a barcode
nobody has scanned yet still gets a sensible default category — a real
household's own override or vote still wins. Supports `--dry-run` and
`--sample <n>` for reviewing matches before committing to a write, and
`--fuzzy-threshold`/`--limit` for tuning and trial runs. A full run against the
925,530-product mirror completes in about ten minutes with flat memory usage
(no per-row Prisma calls — batched raw SQL for both the trigram lookup and the
writes, following the same pattern as `off:import`).

### Changed — Rename the app to Kitchen (2026-08-01)

Renamed the app from "Recipes" to "Kitchen" — page title, nav bar brand, root
`package.json` name, and the `@recipes/shared-types` workspace package (now
`@kitchen/shared-types`, updated across every importing file). The `/recipes`
route and its "Recipes" nav label are untouched: those name the recipe-collection
feature, not the app itself.

### Fixed — Stale model list in the tenancy classification test (2026-08-01)

`tenancy.spec.ts` hand-maintains a list of every Prisma model to check that
`tenancy.ts` classifies all of them; it was never updated when `ScanQueueEntry`
was added, so the "covers every model in the schema" test failed even though
`tenancy.ts` itself classified the model correctly.

## 0.2.1 (2026-08-01)

### Changed — Deployable frontend port (2026-08-01)

`docker-compose.yml`'s frontend host port and the backend's CORS
`FRONTEND_URL` are now overridable (`FRONTEND_PORT`, `FRONTEND_URL`), so a
second deployment on a host that already has something bound to
`127.0.0.1:8080` doesn't clash. Needed to run this app alongside another one
behind nginx vhosts for different domains on the same box.

## 0.2.0 (2026-08-01)

### Added — Scan several pantry items before stocking them (2026-08-01)

Added a "Scan multiple" flow on the pantry page: `app-barcode-scan` gained an
opt-in `continuous` mode (camera stays on, with a per-code cooldown and an
outline-flash/vibration confirmation on each read) so a shopping bag's worth
of barcodes can be scanned back-to-back into a queue, then stocked one at a
time afterward through the existing per-lot form. The queue lives server-side
(`ScanQueueEntry`, household-scoped, barcode-only — everything else is
re-resolved from `ProductsService.byBarcode()` on read) rather than in page
state, so it survives a refresh and shows up on another device via a "N
scanned items waiting to be stocked" banner. New `pantry/scan-queue`
endpoints (`GET`/`POST`/`DELETE :id`/`DELETE`); `PantryItemFormComponent`
gained a `prefill` input so it can seed straight from a queued lookup instead
of showing its own scan UI. Every scan (camera or manual) now also gets a
snackbar confirming what happened — "Added <product>." or "Already in the
queue." — instead of the queue changing with no acknowledgment.

### Added — Pantry form fills amount and unit from the scanned product (2026-07-31)

Picking a product by barcode or by name now prefills `how much` and `unit`
from the product's pack size (`packQuantity`/`packUnitId`), which are null
together or not at all. Only fills fields still at their empty/unset default,
so a rescan can't clobber an amount typed by hand.

### Added — mkcert HTTPS dev setup for phone camera scanning (2026-07-31)

Camera access requires a secure context, and the dev server was LAN-reachable
but plain HTTP — so `navigator.mediaDevices` was `undefined` when a phone
opened it over the network, and the barcode scanner's "Scan" button never
appeared even though the component itself was already correct. Added an
`https` `ng serve` configuration (`packages/frontend/angular.json`), a
`dev:frontend:https` script, and `docs/DEV-HTTPS.md` walking through mkcert
setup and trusting the local CA on iOS. `packages/frontend/tls/` is
gitignored — the certs are machine-specific and never committed.

## 0.1.0 (2026-07-31)

### Added — Vendor the git and playwright-skill Claude Code skills (2026-07-31)

Checked in `.claude/skills/git/` (this repo's commit/branch/changelog rules)
and `.claude/skills/playwright-skill/` (browser automation for manual UI
verification) so they travel with the repo instead of living only on one
machine. `playwright-skill`'s `node_modules/` is npm-installed on first use and
stays out of git (`.claude/skills/*/node_modules/` added to `.gitignore`). Also
added `.agents/plan.md` (the original build spec) and
`.cursor/plans/open_food_facts_products_68668fa1.plan.md` for reference.

### Added — GIN trigram indexes on product name/brand (2026-07-31)

`product_name_trgm_idx` and `product_brands_trgm_idx` keep OFF-catalog product
search (~1M rows) off a sequential scan, mirroring the existing ingredient
trigram indexes. Raw SQL migration, same reason as `add_pg_trgm`: Prisma cannot
express `gin_trgm_ops`, so `migrate dev` will propose dropping these as drift —
delete those lines from the generated SQL.

### Fixed — Recipe editor: amount edits now recompose the ingredient line (2026-07-31)

An unmatched ingredient line carries its amount inside `rawText` (no catalog
name to hold it separately). Editing the quantity or unit on such a line saved
fine but left the old amount sitting in the printed text — "200 g flour"
stayed "200 g flour" after the unit was changed to milligrams. `lineText()` now
recomposes `rawText` when the amount changes, not just on rename, and the
leading-amount-stripping logic shared by the recipe screen and the editor moved
to `withoutLeadingAmount()` in `shared/format.ts` so both stay in agreement.

### Changed — Move ERD and TODO under docs/ (2026-07-31)

Moved `ERD.md` and `TODO.md` into `docs/`, added `docs/README.md` as an index,
and added `docs/SIGNAL-FORMS.md` covering how Signal Forms are written here.
Trimmed `CLAUDE.md` to point at the vendored Angular skill and
`docs/SIGNAL-FORMS.md` instead of duplicating their content.

### Changed — Frontend OnPush + zoneless (2026-07-31)

Dropped `ChangeDetectionStrategy.Eager` from every component (Angular 22’s
OnPush default), switched bootstrap to `provideZonelessChangeDetection()`, and
removed the `zone.js` dependency. Template-bound state was already signals.

### Added — Shopping put-away: multi-location + undo (2026-07-31)

Receiving a shopping list now takes a default storage location plus optional
per-item overrides, so one trip can put milk in the fridge and pasta in the
pantry. Effects are grouped under a `ReceiveSession`;
`DELETE /shopping-lists/:id/receive` undoes a mistaken put-away (reverse
surviving lots, delete price observations, reopen the list as `ACTIVE`),
mirroring cook undo. The shopping list screen offers **Undo put-away** on every
completed list so a bad receive is fixable from the same place it happened.

### Changed — Product categories: consensus default + household override

Effective ingredient category for a barcode is now **live ranked consensus**
across households (global ingredients only), with an optional household
`product_binding` override. Stocking under the consensus default does not write
an override; changing the category (or picking one when consensus is empty)
does. Clearing the override restores the crowd default.

- `GET /products/by-barcode/:code` returns `override`, `consensus`,
  `effectiveIngredient`, and `source` (`override` | `consensus` | null).
- Pantry and shopping resolve via `effectiveCategory` (override then consensus).
- `/pantry/barcodes` retitled to product category overrides.

### Added — Open Food Facts product catalog (2026-07-31)

Barcode scanning on pantry intake, backed by an offline mirror of Open Food
Facts rather than a live API.

- **Global `product` table**, no `householdId`. Barcode is the primary key;
  name, brands, pack size, category and country tags, image URL, per-100g
  nutriments and Nutri-Score. Written by the import CLI and by no endpoint.
- **Household `product_binding`**, optional category override for a barcode.
  Default category is ranked consensus across households (see above).
- **`productId` on `pantry_item`, `shopping_list_item` and `price_observation`**,
  all optional. `brand` is kept alongside it and denormalized from the product
  on intake, so existing screens and the shopping generator are unchanged.
- **`npm run off:download`** fetches the monthly JSONL export;
  **`npm run off:import`** streams it into Postgres with a country filter
  (`en:united-states` by default), batched idempotent upserts, and a `--replace`
  that refuses to run while any product is referenced.
- **`GET /products/by-barcode/:code`** returns the global product, override,
  consensus, and effective category. Also `GET /products?q=`,
  `GET /products/bindings`, `PUT|DELETE /products/:code/binding`.
- **Barcode field on the pantry form**, with camera capture via `BarcodeDetector`
  where the browser has it and `@zxing/browser` (lazily loaded) where it does
  not. Manual entry is always available and is not a fallback.
- **`/pantry/barcodes`** lists and clears this household's category overrides.

Notes on the decisions that are easy to get wrong later:

- Barcodes are normalized identically by the importer and the API — 12-digit
  UPC-A left-padded to EAN-13, UPC-E expanded — because a US pack scans in a
  different format from the one OFF stores it under.
- A pack size that will not parse leaves `packQuantity` **and** `packUnitId`
  null and keeps `quantityRaw`. A number with no unit is not a size.
- Nothing is ever categorized automatically from OFF tags or name suggestions.
  An override is written only when the user changes the category (or picks one
  when consensus is empty). Stocking the consensus default does not pin one.
- A barcode that is not in the mirror is not an error; the manual flow takes
  over.

### Fixed

- **The OFF import ran out of memory on the real dump.** Writing each batch as
  `prisma.$transaction(rows.map(row => prisma.product.upsert(...)))` retained
  memory that was never reclaimed; a full import died with `Reached heap limit`
  about a fifth of the way through 12.5 GB. Measured over the same 400,000
  lines, per-row upserts held a 3,023 MB heap and 3,970 MB RSS against 359 MB /
  945 MB for a single multi-row `INSERT ... ON CONFLICT DO UPDATE`, which is
  also twice as fast. A parse-only pass over the same lines stays at 153 MB, so
  the streaming and parsing were never the problem.
- **Product images never loaded.** The importer read `image_small_url`, which
  exists in the Open Food Facts *API* but not in the JSONL export — so the
  column was always null and the product card never showed a picture. Nothing
  errored and every test passed, because the fixtures had been written to the
  API's shape; a completed import of 925,530 products contained one image. URLs
  are now constructed from the dump's nested `images` object, using the raw code
  for the directory path rather than the normalized barcode (a 12-digit code
  lives under `041/196/010/184`, and padding it to EAN-13 first 404s). Fixtures
  were rewritten to the real export shape.
- Batches are now deduplicated by barcode before writing. Postgres refuses a
  multi-row upsert that touches one key twice, and refuses the whole statement
  with it — and duplicates are ordinary here, since a 12-digit UPC-A and its
  13-digit EAN form normalize to the same barcode by design.
- Lines are pre-filtered for the country tag with a substring test before
  `JSON.parse`, which is the costliest step in the loop. The test can only
  produce false positives, which the real check then rejects.
- `prisma migrate dev` proposes dropping the hand-written `pg_trgm` GIN indexes
  every time, because they exist only in raw SQL. The drops were removed from
  `20260731180117_add_off_product_catalog` and must be removed from any future
  migration that regenerates them.
