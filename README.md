# Whipp for Home Assistant

Unofficial meal-planning dashboard project. **v0.5.0 offline frontend prototype; no live integration yet.** Not affiliated with Whipp.

## Dashboard previews

### Light
![Light meal planner preview](docs/design/light.svg)

### Dark
![Dark meal planner preview](docs/design/dark.svg)

These replacement SVGs illustrate the prototype layout; they are not original design mock-ups or browser screenshots.

## Try the offline card

Clone or download this repository and open `demo/index.html` locally in a browser. Select Auto, Light or Dark and desktop, tablet or NSPanel width. All meal data is synthetic.

### Home Assistant Marketplace (recommended)

1. Open Settings > Marketplace > Add from link.
2. Enter `https://github.com/Steve-Riggs/whipp-home-assistant` and select Dashboard if prompted.
3. Open Whipp Meal Planner and install the latest available version.
4. Reload your browser. Marketplace registers the module resource automatically.
5. Add **Whipp Meal Planner** from the dashboard card picker. Use the visual editor to choose Appearance and Layout, or use the YAML below. If you previously registered the manual resource, remove that old resource to avoid duplicate loading.

Versioned releases use GitHub release tags when published; the default branch remains available for development.

### Home Assistant manual preview (alternative)

1. Copy `dist/whipp-meal-card.js` to `/config/www/whipp-meal-card.js`.
2. Add a dashboard resource with URL `/local/whipp-meal-card.js?v=0.1.1` and type JavaScript module.
3. Add a manual dashboard card:

```yaml
type: custom:whipp-meal-card
theme: auto
layout: auto
```

Themes: auto, light, dark. Layouts: auto, weekly, compact, list, featured. Compact displays 1–4 upcoming days including across the Sunday/Monday boundary. The compact day setting appears directly below the Layout dropdown only when Compact is selected; Automatic uses two upcoming days on narrow screens. This is an experimental frontend; not yet validated on real Home Assistant or NSPanel hardware. Marketplace installation and initial card rendering have been confirmed by the project owner. The initial visual editor has been confirmed by the project owner; the expanded editor needs testing.

## Visual editor (v0.3.0)

- Appearance: automatic, light or dark.
- Layout: automatic, weekly, compact or vertical list.
- Custom heading, header and navigation visibility, cooking duration, today's highlight and accent, transparent background and 1–4 compact days.
- Existing YAML configurations retain their previous defaults.
- Changes are sent to Home Assistant's card preview and saved with the card configuration.
- YAML remains available for advanced use.

## New in v0.3.1

- Highlight today's meal and highlight accent now sit alongside the colour palette and custom colour controls.

## New in v0.3.0

- Full palettes: original, Home Assistant, slate, warm and custom.
- Custom card, meal tile, main text, secondary text, border, highlight background and highlight text colours. Custom overrides the theme palette; transparent background still takes precedence.
- Featured layout, font sizes, spacing and dates toggle.
- Interactive ingredient checklist in recipe details (temporary per open recipe; not a shopping list).
- No remote photographs or live data yet.

## New in v0.5.0

- Step-by-step cooking mode with large text, previous/next, progress and return to recipe. No timers or device wake locks.
- Optional Ingredients / Instructions tabs for in-card recipes below 490px card width. Existing layout remains the default.
- Optional Home Assistant to-do export: enable weekly shopping list, enter a `todo.*` entity (suggestions from HA), open the shopping list and confirm export. Only unchecked synthetic ingredients are added. Exact matching open items are skipped; nothing is deleted. Partial failures stop the export; check the destination before retrying. No automatic or two-way sync. Use a dedicated test list while demo data is active.
- Mocked browser tests only for HA writes; real HA validation still needed.

## New in v0.4.1

Recipe display defaults to **Replace meal planner (in-card)** when no explicit mode is set. Select a meal to replace the planner with its recipe; Back to meals returns to the same week and restores focus. The card can expand to fit the recipe. Inline and popup modes remain available; existing explicit choices are respected.

## New in v0.4.0

- Optional inline or modal recipe view (full-screen on mobile), serving adjustment from 1–8 with illustrative ingredient quantities.
- Optional weekly shopping checklist aggregates identical ingredients and units across seven demo meals at default servings. It is local to the card session, not synced or saved to HA To-do.
- Optional food-icon illustrations, or local JPG photographs. For local photos place files in `/config/www/whipp-recipes/`: `tomato-pasta.jpg`, `lemon-chicken.jpg`, `mushroom-risotto.jpg`, `bean-chilli.jpg`, `salmon.jpg`, `flatbreads.jpg`, `vegetable-roast.jpg`. Missing photos fall back to icons. No photos are bundled and no third-party image services are called.
- Corner radius and border visibility controls.
- Shopping, imagery and modal view are opt-in.

## Current findings and blocker

An exploratory test authenticated, joined a household and read three weekly plans. Adding the test connection displaced an existing phone's household access. Leaving the household with the test connection allowed the phone to rejoin. The exact cause is unknown.

**Live household joining remains paused pending clarification from Whipp.** No backend, API credentials, session files, APKs or extracted catalogue are included.

See [research notes](docs/research.md) and [implementation plan](docs/plan.md).
