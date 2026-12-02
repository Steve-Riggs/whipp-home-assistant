# Whipp for Home Assistant

Unofficial meal-planning dashboard project. **Design stage: no installable integration or working dashboard card yet.** Not affiliated with Whipp.

## Dashboard concepts

### Light
![Light kitchen dashboard and compact NSPanel concept](docs/design/light.png)

### Dark
![Dark kitchen dashboard and compact NSPanel concept](docs/design/dark.png)

These are AI-generated visual mock-ups, not screenshots of implemented software. Food photos and day assignments are illustrative.

## Planned features

- Weekly menu with tonight's meal highlighted and previous/next week navigation.
- Recipe details with ingredients and instructions, subject to supported data access.
- Compact 480 × 480 NSPanel layout showing tonight and tomorrow.
- Auto, Light and Dark appearance settings per card. Auto follows Home Assistant's theme.
- Clear connection, last-sync and stale-data status.
- Read-only meal display, with planning changes made in Whipp.

## Current findings and blocker

An exploratory test authenticated, joined a household and read three weekly plans successfully. However, adding the test connection displaced an existing phone's household access. Leaving the household with the test connection allowed that phone to rejoin.

**Further live household joining is paused pending clarification from Whipp.** The cause is not yet established; do not assume that an advertised device allowance guarantees safe third-party membership.

Support has been contacted about an API or another supported access method. Offline dashboard development can proceed with sample data.

See [research notes](docs/research.md) and [implementation plan](docs/plan.md).

## Repository scope

Contains design mock-ups and project documentation only. No household codes, login sessions, APKs, extracted recipe catalogue or live-joining test script are included.
