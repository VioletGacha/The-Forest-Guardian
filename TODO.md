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
