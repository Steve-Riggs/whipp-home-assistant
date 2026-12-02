# Research notes

## Evidence

Inspection of a user-provided Android installation found Firebase anonymous authentication, callable household join/access functions and Firestore weekly-plan synchronisation. Plan entries reference recipe IDs and include day, slot, cooked status and optional servings. The installed app bundles recipe content and images.

A local exploratory test successfully joined and read weekly plans. This establishes technical feasibility for that test only, not a stable or supported API contract. Saved-session reconnection was not verified before testing was stopped.

## Household membership incident

The household initially had two phones. Joining a separate test identity succeeded, but one phone lost household membership. The test identity was removed using the leave operation, and the affected phone successfully rejoined.

The exact cause remains unknown. Do not describe the behaviour as a confirmed two-device limit or assume it was caused by a particular authentication field.

## Questions for Whipp

1. Is a supported read-only API, calendar feed, export or shared link available?
2. How should third-party clients authenticate and refresh access?
3. What are the household membership limits, and can joining replace an existing member?
4. Can a dashboard access plans without occupying a phone's membership slot?
5. What refresh frequency is appropriate?
6. May recipe content and images be displayed, cached or distributed by a community integration?

## Development constraints

Keep live household access disabled until the membership behaviour is understood. Do not extract or reuse a phone's session as a workaround. Do not distribute the APK or bundled catalogue. Use synthetic fixtures for implementation and never commit user codes, refresh tokens or session files.

Official starting points: https://www.whipp.app/ and https://www.whipp.app/privacy
