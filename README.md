# Food Recipe Finder 🍲

A responsive recipe search app built with **pure HTML, CSS and Vanilla JavaScript (ES6+)**.
It uses the free [TheMealDB API](https://www.themealdb.com/api/json/v1/1/search.php?s=chicken)
(no API key needed). Built as a beginner-friendly portfolio project — no frameworks,
no build tools, easy to read and explain in interviews.

> <!-- Screenshot here -->
> **Screenshot:** _Add a screenshot of the app here (e.g. `screenshot.png`)._

> **Live demo:** _Add your demo link here (e.g. GitHub Pages / Netlify URL)._

---

## Features

- 🔍 Meal search by name with **400ms debounce** (no request per keystroke)
- 🗂️ Filter by category (category list loaded from the API)
- 📱 Responsive card grid: photo, name, category
- 📖 Details modal: full ingredient list + cooking instructions
  (closes with ✕ button, outside click, or `ESC`)
- ❤️ Favorites saved in `localStorage` under **one key `"favorites"`**
  as a JSON array of meal IDs (survives page refresh)
- 🌙 Dark / light theme toggle, persisted in `localStorage`
- 🌍 Bilingual UI: **English / فارسی** toggle with LTR/RTL switch
  (meal data itself stays English — the API has no Persian)
- ⏳ Loading spinner + friendly error/empty states, no console errors

## Tech stack

- HTML5 (semantic tags, `label`s, image `alt`s, `aria-live` status)
- CSS3 (mobile-first, CSS variables for theming, media queries)
- Vanilla JavaScript ES6+ (`async/await`, `fetch`, `debounce`, `localStorage`)
- API: TheMealDB (`search.php`, `filter.php`, `list.php`, `lookup.php`)

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Semantic skeleton: header (title + theme/lang buttons), search + filter controls, loading/error/grid sections, details modal, footer |
| `style.css` | Mobile-first responsive styles, light/dark themes via `[data-theme]`, RTL-ready (driven by `dir` on `<html>`) |
| `script.js` | Single file, logically split: constants + `i18n` dictionary → API functions → UI/render functions → main wiring (`debounce`, events, `init`) |

## How to run

No install, no build step. Pick one:

**Option A — just open it:**
1. Double-click `index.html` (opens via `file://`, works fine).

**Option B — Live Server (recommended, e.g. for the language toggle and fetch):**
1. Open the project folder in VS Code.
2. Install the *Live Server* extension.
3. Right-click `index.html` → **Open with Live Server**.

Then type a meal name (e.g. `chicken`) or pick a category.

## API reference (TheMealDB, free)

- Search: `https://www.themealdb.com/api/json/v1/1/search.php?s={query}`
- Filter by category: `https://www.themealdb.com/api/json/v1/1/filter.php?c={category}`
- Category list: `https://www.themealdb.com/api/json/v1/1/list.php?c=list`
- Meal details: `https://www.themealdb.com/api/json/v1/1/lookup.php?i={id}`

## Notes for reviewers

- Favorites use **one** key: `localStorage.setItem('favorites', JSON.stringify([id1, id2]))`,
  so a future "My Favorites" view only needs one `getItem` + a `lookup` loop.
- Filter responses carry no `strCategory`, so the selected category name is passed
  as a fallback label when rendering those cards.
- A tiny request counter (`latestRequestId`) ignores stale/slow responses.
