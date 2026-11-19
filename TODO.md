# Forest Guardians website

## Approved scope

- [x] Faithfully reproduce the supplied Forest Guardians static website from the provided dist source rather than redesigning or replacing it. Retain the website’s established visual design, layout, and interaction behavior.
- [x] Present the complete “The Forest Remembers” visual-novel story with its existing narrative flow and content. Support the story’s existing branching choices and resulting paths. Preserve all existing story progression, dialogue controls, and ending behavior included in the source.
- [x] Display the supplied original PNG character artwork throughout the appropriate story scenes. Use the supplied speech-box assets and preserve the existing dialogue presentation.
- [x] Ensure the completed website remains compatible with the supplied verify-story.cjs and verify-dialogue.cjs validation scripts.
- [x] Provide a working website in Preview with a static deployment declaration, route manifest, and project logo.

## Evidence

All 14 supplied website files are byte-for-byte identical to the archive. Both included verification scripts pass: 32 story paths, three endings, and 96 dialogue pagination cases. All JavaScript files pass syntax checks. HTTP checks confirm the home page, exact route manifest JSON, and all 15 static files are served successfully on the configured port 3000.

A read-only integration audit found no actionable defects. Its simulated DOM/timer harness exercised all 32 paths, 16 gated recovery branches, final-page choices, dialogue reveal, resize handling, transcript recording, restart, and creator studio saves, exports, and defaults. No browser-rendering or audible-output certification is claimed.

The website is served directly from dist/. The static publication declaration uses command true and output directory dist; no dependency installation or build step is needed. The canonical Git push records the saved website checkpoint. Auto Publish remains off; publication is controlled by the user.
