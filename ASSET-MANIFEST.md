# BBMate asset manifest

| Asset key | Runtime override (local only) | Fallback committed asset | Purpose | Status |
|---|---|---|---|---|
| brand-logo | `assets-local/bbmate.svg` | `icons/bbmate.svg` | Boot, authentication, and app brand mark | Fallback is BBMate-authored; override is user-local and untracked |

The browser tries the optional local override. If it is absent (including on hosted builds), its image error handler switches to the committed BBMate-authored fallback. Never put third-party BBM artwork in this repository or public deployment.
