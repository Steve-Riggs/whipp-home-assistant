# Implementation plan

1. Build a standalone dashboard card using synthetic meal-plan data.
2. Implement per-card Auto / Light / Dark themes and responsive weekly/compact layouts.
3. Add accessible recipe navigation, week switching and empty/loading/error states.
4. Test touch interaction and text fit at 480 × 480, tablet and desktop sizes.
5. Resolve supported data access and membership behaviour with Whipp.
6. Implement the Home Assistant integration only once the connection contract is established; keep authentication server-side and out of dashboard configuration.
7. Validate reconnects, token refresh, access revocation and preservation of existing phone memberships before enabling live use.

No roadmap item is represented as complete merely because it appears in a design image.
