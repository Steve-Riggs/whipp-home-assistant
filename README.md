# Whipp for Home Assistant

Unofficial meal-planning dashboard project. **v0.1.1 offline frontend prototype; no live integration yet.** Not affiliated with Whipp.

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
3. Open Whipp Meal Planner and install the `main` version.
4. Reload your browser. Marketplace registers the module resource automatically.
5. Add **Whipp Meal Planner** from the dashboard card picker. Use the visual editor to choose Appearance and Layout, or use the YAML below. If you previously registered the manual resource, remove that old resource to avoid duplicate loading.

Versioned releases are planned; this preview is packaged from the default branch.

### Home Assistant manual preview (alternative)

1. Copy `dist/whipp-meal-card.js` to `/config/www/whipp-meal-card.js`.
2. Add a dashboard resource with URL `/local/whipp-meal-card.js?v=0.1.1` and type JavaScript module.
3. Add a manual dashboard card:

```yaml
type: custom:whipp-meal-card
theme: auto
layout: auto
```

Themes: auto, light, dark. Layouts: auto, weekly, compact. Compact shows tonight/tomorrow within the selected week (at the end of a week use next week to see Monday). This is an experimental frontend; not yet validated on real Home Assistant or NSPanel hardware. Marketplace installation and initial card rendering have been confirmed by the project owner. The v0.1.1 visual editor still needs testing in Home Assistant.

## Visual editor (v0.1.1)

- Appearance: automatic, light or dark.
- Layout: automatic, weekly or compact.
- Changes are sent to Home Assistant's card preview and saved with the card configuration.
- YAML remains available for advanced use.

## Current findings and blocker

An exploratory test authenticated, joined a household and read three weekly plans. Adding the test connection displaced an existing phone's household access. Leaving the household with the test connection allowed the phone to rejoin. The exact cause is unknown.

**Live household joining remains paused pending clarification from Whipp.** No backend, API credentials, session files, APKs or extracted catalogue are included.

See [research notes](docs/research.md) and [implementation plan](docs/plan.md).
