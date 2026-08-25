# TODO / Roadmap

Backlog of larger initiatives not yet scheduled. Each is a multi-step effort —
plan it out (explore the relevant code, ask clarifying questions, write an
implementation plan) before starting work on it.

Grouped by priority. High = do next; Medium = queued behind it; Low = deferred,
not now. Priority reflects when it gets picked up, not size or importance —
read an entry's own notes for prerequisites rather than inferring them from the
tier.

## High

## Medium

- [ ] **Meal prep: let a planned meal span multiple days on the calendar**
  ```
  PlannedMeal.date (packages/backend/prisma/schema.prisma) is a single Date, so
  a batch-cooked meal eaten across several days has no way to occupy more than
  one calendar cell today — it either gets duplicated as separate entries (no
  shared cook session) or only shows on the day it was cooked. Needs a
  date-range or leftover-linked representation, plus deciding how cooking one
  such entry interacts with CookSession (does eating it later re-deduct, or is
  the deduction one-time at cook and the extra days purely a calendar display?).
  ```

- [ ] **Let the paste-import review screen set a description**
  ```
  The review step after pasting a recipe has no description input. The word
  does not appear anywhere in
  packages/frontend/src/app/recipes/recipe-import.component.ts: `draftModel` is
  `{ title, servings, ingredients, steps }` (line 538), the template offers
  Title and Servings and nothing else alongside them (lines 192-207), and the
  payload built in save() (line 811) omits `description`, so every imported
  recipe is created with it null. The only way to add one is to save, land on
  the detail page, and open the edit form — a second trip for something the user
  had in front of them at paste time.

  ParserService.parse (packages/backend/src/parser/parser.service.ts:55) also
  returns no description, so a blurb sitting in the pasted blob above the
  ingredients is discarded rather than offered back.

  Wanted: a description on the review form that reaches createRecipe with the
  rest of the draft.

  Already solved, do not rebuild: everything downstream. CreateRecipeDto takes
  `description` (recipes/dto/recipe.dto.ts:101), RecipesService.create trims and
  nulls it (recipes.service.ts:206), recipeHash covers it, search matches it
  (recipes.service.ts:767), and it renders on the list card
  (recipe-list.component.ts:93) and detail page (recipe-detail.component.ts:47).
  The gap is only the import form.

  Open: whether the parser attempts to extract a description from the blob (the
  free text before the first ingredient is a plausible heuristic and a plausible
  source of junk) or the field is purely manual; and whether it copies the
  edit form's 2000-char maxLength validator (recipe-form.component.ts:485) or
  the two forms should share one validation definition rather than repeating it.
  ```

- [ ] **Google/Discord (or other) OAuth login**
  ```
  Auth today is local (packages/backend/src/auth/) with no external identity
  provider wired in. Add OAuth login via Google and/or Discord as an
  alternative to the existing email/password + reset-link flow. Decide:
  account linking (does an OAuth login merge into an existing email-matched
  household user, or always create a new one), and whether AES-256-GCM
  household API key storage or any tenancy assumption needs to change for
  OAuth-only users.
  ```
