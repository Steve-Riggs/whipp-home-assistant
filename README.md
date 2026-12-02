# Whipp for Home Assistant

Unofficial meal-planning dashboard project. **v0.1.0 offline frontend prototype; no live integration yet.** Not affiliated with Whipp.

## Dashboard previews

### Light
![Light meal planner preview](docs/design/light.svg)

### Dark
![Dark meal planner preview](docs/design/dark.svg)

These replacement SVGs illustrate the prototype layout; they are not original design mock-ups or browser screenshots.

## Try the offline card

Clone or download this repository and open `demo/index.html` locally in a browser. Select Auto, Light or Dark and desktop, tablet or NSPanel width. All meal data is synthetic.

### Home Assistant manual preview

1. Copy `www/whipp-meal-card.js` to `/config/www/whipp-meal-card.js`.
2. Add a dashboard resource with URL `/local/whipp-meal-card.js?v=0.1.0` and type JavaScript module.
3. Add a manual dashboard card:

```yaml
type: custom:whipp-meal-card
theme: auto
layout: auto
```

Themes: auto, light, dark. Layouts: auto, weekly, compact. Compact shows tonight/tomorrow within the selected week (at the end of a week use next week to see Monday). This is an experimental frontend; not yet validated on real Home Assistant or NSPanel hardware. No HACS packaging yet.

## Current findings and blocker

An exploratory test authenticated, joined a household and read three weekly plans. Adding the test connection displaced an existing phone's household access. Leaving the household with the test connection allowed the phone to rejoin. The exact cause is unknown.

**Live household joining remains paused pending clarification from Whipp.** No backend, API credentials, session files, APKs or extracted catalogue are included.

See [research notes](docs/research.md) and [implementation plan](docs/plan.md).
