# Forest Guardians website

## Approved scope

- [x] Faithfully reproduce the supplied Forest Guardians static website from the provided dist source rather than redesigning or replacing it. Retain the website’s established visual design, layout, and interaction behavior.
- [x] Present the complete “The Forest Remembers” visual-novel story with its existing narrative flow and content. Support the story’s existing branching choices and resulting paths. Preserve all existing story progression, dialogue controls, and ending behavior included in the source.
- [x] Display the supplied original PNG character artwork throughout the appropriate story scenes. Use the supplied speech-box assets and preserve the existing dialogue presentation.
- [x] Ensure the completed website remains compatible with the supplied verify-story.cjs and verify-dialogue.cjs validation scripts.
- [x] Provide a working website in Preview with a static deployment declaration, route manifest, and project logo.
- [x] Replace the current Ranger Maya with the user’s supplied character, mirrored horizontally. Preserve the character’s transparency and full artwork, use it for Maya’s speaking and listening appearances, and leave story text and dialogue behavior unchanged.
- [x] Mirror Captain Careless horizontally and change his displayed name to exactly `^%?#"!`, including references in the story. Preserve his speech bubble, speaking animation, existing portrait artwork, and all story branches and other characters.

## Existing evidence

The initial import preserved all 14 supplied website files byte-for-byte. Both included verification scripts passed: 32 story paths, three endings, and 96 dialogue pagination cases. All JavaScript files passed syntax checks. HTTP checks confirmed the home page, exact route manifest JSON, and all static files served successfully on configured port 3000.

A read-only integration audit found no actionable defects. Its simulated DOM/timer harness exercised all 32 paths, 16 gated recovery branches, final-page choices, dialogue reveal, resize handling, transcript recording, restart, and creator studio saves, exports, and defaults. No browser-rendering or audible-output certification is claimed.

The website is served directly from dist/. The static publication declaration uses command true and output directory dist; no dependency installation or build step is needed. Auto Publish remains off; publication is controlled by the user.

## Ranger Maya update

A new PNG was created as an exact horizontal mirror of the supplied transparent WebP; the original upload was not modified. The complete image is retained, and its alpha bounds are used only as the portrait’s render-time viewBox. The image is uploaded to project storage. Maya’s standing pose is used both while speaking and listening, retaining the existing cream-and-gold dialogue bubble and speaking animation.

Verification passed: the mirror is pixel-exact and preserves RGBA transparency; Maya’s speaking and listening portrait calls use the new image; all story nodes, text, choices, rules, and other characters are unchanged. The supplied 32-path and 96-case verification scripts pass. Preview and its route manifest return HTTP 200, and project storage serves the exact mirrored PNG.

## December 1 narrative revision

- [x] Make the interaction between the player and Hayate even more intense and bitter, with sustained, personal rivalry exchanges rather than only short taunts. Preserve the hidden-name reveal and choice-dependent consequences.
- [x] Make the story scenes much longer throughout the five chapters, adding meaningful dialogue beats and character reactions while preserving the five decisions, all 48 paths, pagination, recovery gating, and three endings.
- [x] Make Pip much more helpless and ineffectual: he freezes, fumbles attempts to help, and relies on the player instead of functioning as a confident guide.
- [x] Make Maya scared and energetic: quick, flustered dialogue and visible anxiety, while retaining clear instructions to stay safe and obtain appropriate expert help.
- [x] Complete a read-only integration and narrative audit and fix confirmed issues. Include the delivered rewrite in the next checkpoint; keep publication separate.

The extended edition has 124 reachable nodes, 85–102 dialogue turns and 4,174–5,008 words per playthrough, around five times the preceding edition. All 48 paths retain five decisions, all three endings and the name reveal. All choice effects, labels, journal records and endpoints, and all original portrait metadata, are preserved.

The read-only audit confirmed meaningful character development and correct pagination, recovery gating, transcript, export and branch behavior. Its continuity findings were fixed for the all-protective path. The ember presentation now persists throughout the expanded pre-decision scene, and player choice responses face the relevant character. A preserving Studio migration prevents unchanged legacy defaults from replacing new dialogue while retaining genuine customizations and duration edits.

Final checks: story graph, 596 pagination cases, all character assets, JavaScript syntax, legacy migration regression tests, complete legacy-default migration, HTTP 200 for the site and modified scripts, and clean whitespace checks. This edition has source/HTTP validation and a read-only integration audit; no new browser or audible-output certification is claimed.

## Opening cinematic

- [x] Play the supplied NewForestGuardianmovie.mov as an opening video before the game starts. Preserve its full picture, duration and audio, using a browser-compatible format.
- [x] Provide an explicit Play button for reliable sound playback, native video controls and a Skip intro option. Reveal the existing name/start screen when the video ends or is skipped; stop video audio and keep all story choices unchanged.
- [x] Store the video durably in project storage, keep it out of Git, and keep the full 4:3 frame visible on desktop and mobile.

The full 13.833-second, 960 × 720 clip is encoded as H.264 MP4 with unchanged copied AAC audio. FFmpeg full decode succeeds. Durable video and poster respond HTTP 200 through stable Preview; video bytes match the converted file exactly, and HTTP 206 byte-range requests support seeking. The no-browser opening-controller regressions pass for Play/Resume, natural end, Skip, errors, skip/play races, sound preferences and hidden-page pause. Existing 48-path, 596-case pagination and Studio migration tests still pass. A read-only integration review found no remaining issues. No new browser playback certification is claimed.
