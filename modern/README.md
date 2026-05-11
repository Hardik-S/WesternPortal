# Western Portal Modern Surface (legacy rebuilder)

## Original behavior preserved

The original extension popup exposed a small set of Western resources from `popup.html` with direct links.

This rebuild keeps the same functional goal:
- Open Western portal destinations in one place
- Reduce context switching for student workflows
- Preserve the same legacy destinations as baseline functionality

## New behavior added

- Rebuilt as a standalone `modern/` surface (separate from `popup.html`).
- Introduced a data-driven list in `sites.json` for easier updates of destinations.
- Added:
  - Search by title/description/URL
  - Category chips for quick filtering
  - Recent-launch memory using local storage
  - Per-card details and clearer action UX
  - Sort controls, clear-search, and clear-recent actions
  - Persistent usage ranking stored in local storage
  - Empty-state handling when filters return no matches
  - Copy destination link actions per card
- Improved responsiveness and visual hierarchy for desktop and popup-like usage

## Logical extension in this run

- Kept the same destination set and preserved extension behavior, then added a continuity-safe extension bridge:
  - `popup.html` now links to `modern/index.html` as an opt-in modern experience.
  - Modern surface now adds deterministic sorting, robust localStorage parsing, clearer search/recent actions, and usage ranking.
- Added safer handling for malformed local storage so launch history cannot break rendering.

## Legacy-to-modern mapping

- Legacy `Student Services` -> `modern/sites.json` entry `Student Services`
- Legacy `OWL` -> `modern/sites.json` entry `OWL`
- Legacy `Events` -> `modern/sites.json` entry `Events`
- Legacy `WebMail` -> `modern/sites.json` entry `WebMail`
- Legacy `Discord` -> `modern/sites.json` entry `Discord`
- Legacy top-level logo/title context -> preserved as modern page header and title

## Rejected approaches

- Not replacing the original extension popup (preserves historical implementation as required).
- Not introducing a backend (the legacy surface is static so the rebuild remains static and low-risk).
- Not converting to a non-Chrome-only app in this increment; this keeps scope aligned with the existing stack.

## Quick run

Open `modern/index.html` directly, or use the new `Open modern experience` link in `popup.html` to launch the modern surface from the extension flow.

## Extension boundary

- Legacy files (`popup.html`, `css/popup.css`, `js/popup.js`, `manifest.json`) are intentionally untouched in behavior.
- This modernization is additive and isolated to `modern/`, plus an opt-in navigation action from legacy popup.

## Next logical improvement

- Add usage snapshot export and optional restore/import workflow for quick handoff and portability.
