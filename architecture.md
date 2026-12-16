# Forest Guardians architecture

Forest Guardians is a static, dependency-free HTML/CSS/JavaScript visual novel. The current illustrated forest aesthetic, typography, supplied portraits, stage layout and minigame design are preserved. There is no backend, database, bundler or required package installation.

## Project structure

`dist/` is the canonical playable site and the Manus static output directory. `dist/index.html` loads story/model, dialogue and Studio helpers, original arcade modules and wrapper, transitions/music/credits, the novel engine, forest art/performance observer and opening-film controller. `dist/assets/` contains the supplied portraits and speech boxes. `dist/assets/media/` contains the browser-ready opening film/poster and the two compact lo-fi MP3s; the film and track bytes are preserved from the prior delivered assets.

The root `index.html` is only a small entry page for branch-based GitHub Pages. It redirects with `location.replace` to `./dist/`, preserving the search string and fragment. It includes a visible link if JavaScript is disabled. Keeping this entry separate avoids copying the entire game, introducing a document base that breaks fragment links, or changing the existing Manus output. The root `.nojekyll` marker serves the repository as plain static files. GitHub Pages is already configured for `main` and `/`; no custom Actions workflow is required.

All browser-loaded game/media paths are document-relative, so the game works both at a server root and below `/The-Forest-Guardian/dist/`. Google Fonts remains an optional external typography enhancement with the existing CSS font fallbacks; gameplay and its media do not depend on it. Educational evidence links remain external navigation links.

The `verify-*.cjs` scripts check story, pagination, Studio migration, opening media lifecycle, arcade models, the minigame bridge, credits and performance controllers. A hosting verifier checks the root entry, portable asset paths and actual HTTP retrieval at both root and project-prefixed paths without modifying the deployed repository or game state.

## Hosting and state

Manus Preview and any separate Manus static publication continue serving `dist/`. GitHub Pages serves `main` from the repository root and enters `dist/` via the root page. No hosting credentials are embedded in browser files. Progress/reflections are per-tab; sound, speed, music preferences and Studio edits use the browser’s origin-local storage, so they do not automatically transfer between Manus and GitHub Pages domains. Existing Pages deployments may rebuild on pushes to main; no new publication or visibility setting is enabled by this preparation.
