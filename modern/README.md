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
- Improved responsiveness and visual hierarchy for desktop and mobile popup-like usage

## Legacy-to-modern mapping

- Legacy `Student Services` -> `modern/sites.json` entry `Student Services`
- Legacy `OWL` -> `modern/sites.json` entry `OWL`
- Legacy `Events` -> `modern/sites.json` entry `Events`
- Legacy `WebMail` -> `modern/sites.json` entry `WebMail`
- Legacy `Discord` -> `modern/sites.json` entry `Discord`
- Legacy top-level logo/title context -> preserved as modern page header and title

## Rejected approaches

- Not replacing the original extension popup (preserves historical implementation as required).
- Not introducing a backend (the legacy surface is purely static so the rebuild remains static and low-risk).
- Not converting to a non-Chrome-only app in this increment; this keeps scope aligned with the existing stack.

## Quick run

Open `modern/index.html` directly to use the rebuilt surface.

```text
modern/index.html
```

## Extension boundary

- Legacy files (`popup.html`, `css/popup.css`, `js/popup.js`, `manifest.json`) are intentionally untouched.
- This modernization is additive and isolated to `modern/`.

## Next logical improvement

- Wire this `modern/` surface into extension flow by adding a "Try modern" action in the legacy popup once core behavior is further validated.
