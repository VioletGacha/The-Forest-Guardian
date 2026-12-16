# Forest Guardians requirements

## Game and presentation

Preserve Suzanna’s current Forest Guardians visual novel and supplied character artwork. Keep 124 story nodes, 48 branching paths, five decisions, three endings, the bitter Hayate rivalry and hidden-name reveal, helpless Pip, anxious energetic Maya, the exaggerated clearing fire and grey-red aftermath sky. Do not reintroduce the background bird or replace newer story content with the older folder version. Retain dialogue pagination, notebook, transcript, reflection, Studio edits and their migration behavior.

The four imported minigames must retain their objective gates, checkpoints, keyboard/touch controls and effects. Protective choices commit once on successful Continue; Back and restart dispose the game without incorrectly committing or duplicating journey records.

Play the supplied opening film before name entry, preserving its full picture and original audio. Play/Resume, native controls and Skip remain available. Gameplay and credits have distinct chill instrumental lo-fi tracks, neither during the film or name entry. Preserve music/Sound controls, user-gesture gating, no overlapping tracks, hidden-tab suspension, and restart cleanup.

Keep the lighter animation behavior, opacity-only scene fades, reduced-motion handling and forest suspension while hidden, offscreen or covered. End credits automatically open at every ending against dark green, with the exact 13 requested credits, 34 sentence-level blooper shots, the existing three-sentence joke, pause/manual reading/replay/Back controls and no story-state changes. The earlier scope and verification history are recorded in TODO.md.

## GitHub and GitHub Pages

The active authorized repository is VioletGacha/The-Forest-Guardian, selected by the owner during the GitHub connection. Push updates to this existing repository, not a new one, and make sure the published link shows the actual illustrated, interactive game rather than just documentation or a README. The repository README must prominently link to the playable game. Prepare the existing static project for GitHub Pages without adding a backend or custom GitHub Actions workflow. The repository’s existing Pages source is main, root folder, with HTTPS enabled.

A repository-root entry must open the game under its project subdirectory and preserve query strings and section fragments. All required character artwork, opening video/poster and both music tracks must be committed, referenced by portable relative paths and served directly on Pages, with no Manus storage gateway or expiring asset links required. This supersedes the older requirement to keep video and music out of Git. Do not alter the film/audio content, game logic or visual design as part of hosting preparation.

Include a .nojekyll marker and concise hosting instructions. Verify both root and repository-subdirectory serving, local media availability/types and existing behavior regressions. Preserve existing repository history; do not force-push or change visibility, Pages settings or Manus publication settings. Pushing main may trigger the already-enabled GitHub Pages deployment; only report the site live after checking GitHub’s deployment and the public response.
