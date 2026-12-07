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

## Imported folder-version minigames

- [x] Extract the actual minigames from Forest-Guardians-source(2).zip into this website: Canopy Crossing, Guide the Water, Lookout Run and Seeds of Return. Preserve their original levels, pixel art, rotating-channel puzzle, keyboard/touch controls, objective gates, checkpoints and sound effects.
- [x] Connect the games to the corresponding protective choices as in the folder version: rejecting clearing, protecting peatland water, reporting the ember and supporting expert-led restoration. Continue the current story after success; Back returns to the originating choices without committing effects or duplicating journal entries.
- [x] Keep the website's expanded 48-path story, bitter Hayate rivalry/name reveal, current character artwork, exaggerated fire/muted aftermath sky, Studio migration and opening video. Do not replace the live site with the archive's older story, engine, art or environmental animation scenes.
- [x] Restart/reset must dispose active minigame animation, input and sound; the existing Sound toggle controls minigame effects. Keep game panels usable on mobile without page-top scroll jumps.
- [x] Verify imported models, puzzle completion and the story/game bridge with source-based checks and a read-only integration audit; save the completed website as a checkpoint without publishing it.

The arcade model, painter, runtime and both styles are byte-for-byte archive originals. The wrapper alone adds support detection, explicit shared-audio disposal and removed forced scrolling. Protective effects and journal entries commit only on successful Continue; Back restores the exact choice, partner and transcript. Harmful choices retain their existing immediate damage presentation. The updated story-engine URL is versioned to avoid reusing a cached pre-minigame engine.

The original arcade verifier passes for gates, hazards, retained checkpoints, rafts, mud and eight audio cues. New source-based integration checks pass for all four games, the actual channel-puzzle solution, modeled arcade completion through the real runtime, retry/Back/story restart, typing/pagination gates, shared sound cleanup, no forced minigame scroll and all 48 story paths. Existing graph, 596 pagination cases, Studio migration and opening-controller tests still pass. HTTP checks return 200 for all game modules/styles, the page, versioned engine and route manifest. Protected story/art/fire/opening files match their prior checkpoint exactly.

A read-only integration audit found no confirmed blocker, missing dependency or actionable bug. It confirmed markup/script order, isolated responsive styling, callback/state separation, disposal and preservation. The test harness uses a stub painter/DOM and simulated completed arcade gates; no new browser rendering, audible-output or end-to-end platformer playtest certification is claimed. Auto Publish remains off.

## December 7 end credits and bloopers

- [x] At the end of every story path, show rolling end credits against a dark-green screen while funny, animated character blooper scenes play alongside them. Preserve the ending result, reflection, transcript, minigames, opening and current story.
- [x] Use the user's credits exactly: AI USED: MANUS; CHARACTER DESIGN: SUZE; ASSISTANT: UZU; OPENING SCENE: SUZE; SPEACIAL GUEST: RANGER MAYA; VILLAIN: HAYATE; MC: Y/N (you!); PIP: PIP; DIRECTOR: UZU; PRODUCER: SUZE; VOICE ACTORS: MOM (But backed out last min); IDEA: IDK MAN; SPEACIAL EVENT: CODEFEST 2026 SINGAPORE. Keep the supplied spelling and capitalization.
- [x] After the credits, add a funny joke of exactly three sentences. Reuse the current character artwork for non-canon outtakes. Provide pause/resume, replay and return-to-ending controls; respect reduced motion and stop the sequence when closed or the story restarts.
- [x] Verify credits content/timing/lifecycle and all ending hooks with source-based checks, existing regressions, HTTP readiness and a read-only integration audit. Save the change as a checkpoint with publication separate.

The full-viewport dark-green sequence runs an 84-second native scroll alongside four four-line animated outtakes, using the original portraits: Hayate's backwards entrance, Pip's cue cards, Maya's banana safety checklist and the hot-mic dinner interruption. The supplied 13 credit strings are exact. A three-sentence joke follows the list, and the roll stops at its beginning. Pause/resume, manual reading, next outtake line, replay, Escape and Back to ending are provided. Reduced-motion mode starts manual/static; page visibility and closure stop the RAF loop. Story restart closes credits without replaying the opening film or stealing name-entry focus.

Source-based credit tests pass for exact content, three sentences, four scenes, timing/scroll completion, pause/resume/replay, visibility, manual reading, reduced motion, safe player labels and idempotent cleanup. All 48 paths exercise automatic credits, return to the intact ending, replay with unchanged state/journal/transcript and restart cleanup. Existing graph, 596 pagination cases, Studio, opening and arcade regressions pass. All original story/model/art/assets/minigame/film modules are unchanged, and the new versioned scripts/styles plus page/routes return HTTP 200.

A read-only integration audit confirmed the wiring and found one shared paragraph-color conflict; explicit cream text now fixes outtake/joke contrast on dark green, with a regression assertion. No browser-rendering, new recorded-voice or generated-video certification is claimed. Publication remains off.

## December 7 performance, fades and lo-fi music

- [x] Address the user's report that the site is too laggy by reducing unnecessary animation/layout work, suspending covered/offscreen forest effects, reusing portraits and keeping smooth lightweight scene effects. Preserve existing story paths, minigame mechanics, fire appearance, artwork, exact credits and joke.
- [x] Fade between gameplay scenes instead of hard cutting, and change the end-credit blooper visual scene with every sentence (not only every group of lines). Respect reduced motion and preserve clean restart/Back/Continue behavior.
- [x] Add two different original chill instrumental lo-fi tracks: one during gameplay and a different one at the end credits. Do not play either background track during the opening film; its original audio remains untouched. Provide mute/music controls, avoid overlapping tracks and stop background music on hidden pages and story restart.
- [x] Verify the new performance/transition/music lifecycle and existing story/credits/minigame regressions. Save the finished update as a checkpoint with publication separate.

Evidence: all eight verification scripts pass, including the 49/49 native-media/WAAPI/observer lifecycle cases, 34 sentence-shot changes with four cached actors, exact credits/joke, 596 pagination cases and all 48 actual engine/minigame paths. A read-only integration audit found no integration blockers; the separate lifecycle harness exposed three edge cases (blocked retry, stale AbortError and hidden-page fade creation), all corrected and rechecked. Targeted cloud Preview debugging confirmed opening audio players remain unloaded/paused; gameplay uses only its lo-fi player; credits switch exclusively to their different player and pause all 123 forest animation timelines. Pausing invisible effects reduced active normal-forest CSS timelines from 123 to 2; a two-second cloud browser frame sample had 120 frames, median 16.8ms and p95 16.9ms. This is a scoped environment sample, not a guarantee on every device or a full audible/performance certification. Existing story, model, character assets, minigames and opening film/audio source are unchanged. Both compact music assets return HTTP 200 audio/mpeg from durable project storage. Save via the intended non-force main push; publication remains separate and off.
