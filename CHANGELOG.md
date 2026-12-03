# v0.5.0 – Cooking mode and shopping-list export

- Guided cooking steps with large text, progress, previous/next and finish/back controls.
- Optional small-screen recipe tabs and tighter mobile spacing.
- Optional, confirmed export of unchecked demo shopping items to a selected Home Assistant to-do list. Skips exact matching open entries and reports partial failures. No deletions or automatic sync.
- Conditional editor controls and regression tests, including mock HA export.
- No Whipp connectivity or bundled photographs.

# v0.4.1 – In-card recipe navigation

- Default recipe display now replaces the meal planner within the card, rather than appending below it.
- Back to meals restores the selected week and focus. Recipe content uses two columns on wide cards and one on small cards.
- Servings and checklist remain usable without leaving the recipe view. Inline and popup remain selectable, with explicit settings preserved.
- Browser regression tests cover compact takeover, back navigation, focus and explicit inline mode.

# v0.4.0 – Recipe tools and appearance

- Recipe popup/full-screen mobile option, scalable illustrative ingredient quantities, default servings and interactive checklist.
- Optional weekly shopping checklist, grouped by ingredient and unit; temporary, per card, no external writes.
- Optional food illustrations or local JPG photos with fallback; no bundled photography.
- Corner radius and border visibility controls.
- Added regression assertions for new features; offline demo only.

# v0.3.1 – Colour settings organisation

- Moved highlight accent and today's highlight toggle directly below the colour palette/custom colour controls, before Layout.
- Preserves existing card configuration and colour behaviour.
- Added an editor field-order regression test.

# v0.3.0 – Colours, featured layout and recipe interaction

- Five colour palettes including Home Assistant colours and seven custom colour pickers, visible only in Custom mode.
- Featured meal layout, three text sizes, three spacing options and optional dates.
- Interactive ingredient checklist in recipe details (temporary, resets on changing recipe or week).
- Browser regression tests for custom colour validation, conditional editor, featured layout and checkboxes.
- Existing configurations retain defaults. No live data or recipe photography yet.

# v0.2.2 – Compact editor field order

- Compact-only settings now appear directly beneath the Layout dropdown, ahead of Card title.
- Hidden in Automatic, Weekly and List; retained preferences are unchanged.
- Added browser regression assertions for the editor field order.

# v0.2.1 – Conditional settings and release workflow fix

- Compact day count appears only for Compact layout. The saved preference is retained when switching layouts.
- Automatic layout uses two upcoming meals on narrow screens.
- Release validation runs on Ubuntu 24.04 LTS to support the pinned Chromium/Playwright dependencies.
- Includes all v0.2.0 features (expanded visual editor, vertical list, Sunday/Monday carryover).
- Offline sample data only.

# v0.2.0 – Dashboard customisation

- Expanded visual editor: title, header, navigation, cooking duration, today highlight, accent outline, transparent background and compact day count.
- Vertical list layout and compact dates spanning the next week.
- Existing configuration preserved; no live Whipp access.
- Initial Marketplace installation and earlier editor confirmed by owner. New features require real-device testing.
