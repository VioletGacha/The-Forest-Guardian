# Forest Guardians: The Forest Remembers

Suzanna's Codefest prototype is now a branching visual novel about SDG 15, with one connected Southeast Asian forest and a volunteer from Singapore.

## Play

Serve dist/ with any static web server, or open dist/index.html. There is no build step or dependency installation. Enter a player name, read character dialogue, and make five decisions through five chapters. There are 48 paths and three endings. The notebook records the current journey; progress and reflections last for the page visit.

Original synthesized voice-like sounds follow the letter-by-letter dialogue. Audio begins only after a user gesture. Mute and text speed preferences persist in this browser. Instant text and reduced-motion preferences skip typing animation. No Nintendo audio or assets are used.

### Extended rivalry edition — December 1

The story now contains 124 reachable dialogue nodes. A complete path includes 85–102 spoken turns and approximately 4,174–5,008 words, around five times the previous edition. New scenes deepen the player's bitter rivalry with Hayate and react to protective or harmful choices without changing their effects. Hayate's true name remains hidden until the shared reveal scene.

Pip is frightened and ineffectual: he freezes, drops things, confuses routes, and depends on the others. Maya speaks in quick, anxious bursts and is visibly scared, but still directs everyone to stay safe and seek appropriate adult or trained help. The player remains angry without turning the forest's protection into a physical revenge plot.

The existing artwork, exaggerated slash-and-burn fire, muted post-burn sky, five decisions, recovery duration, partial recovery rules and three endings remain in place. Text still paginates within the existing dialogue box; longer scenes do not depend on a taller box.

## Edit

- dist/story.js contains characters, editable dialogue, branch variants, choices, graph links, invented damage values, and recovery duration.
- dist/model.js contains the pure rules for cumulative damage, conditional ignition, partial recovery, and ending selection.
- dist/novel.js contains dialogue, sound, creator controls, portraits, journal, and state handling.
- dist/forest-art.js contains the original animated SVG forest. styles.css provides the base theme; novel.css provides the visual novel layout.

Use Suzanna's studio in the footer to edit any dialogue line or branch variant and the recovery duration. Save each edited line before selecting another. Export the saved script as story.js to replace dist/story.js and republish. Creator edits stay in browser storage, separate from the earlier simulation's settings. Current dialogue stays unchanged; edits appear the next time that line plays. Synthesized sound is a narration placeholder; recorded media may be added later.

`dist/story-edits.js` migrates saves from the immediately preceding edition without losing genuine customized lines. Old unchanged defaults are no longer reapplied over the rewrite. Current saves contain only actual differences from this edition, including custom branch text and recovery duration; sound and speed preferences are unchanged.

## Story and educational model

The five decisions concern listening to a character, slash-and-burn clearing, peatland drainage, a smouldering cigarette, and the restoration response. Choices persist across chapters. In this deliberately simplified story, ignoring an ember causes fire only if earlier clearing or drainage has left drier fuel; damp vegetation does not ignite on the alternate branch. This is an illustrative condition, not a prediction or a guarantee of real fire behaviour. A cigarette does not always cause a fire. No real incident or smoking regulation is asserted.

Expert-led restoration unfolds over 12 seconds by default, representing much longer real timescales. It recovers 60% of the invented score loss, never fully repairing damage. Clearing and fire remove mature trees; seedlings do not replace them. Rewetting improves water conditions without replacing lost peat. Prevention, partial recovery, and unresolved risks lead to distinct endings. The habitat is a fictional regional composite, not a specific Singapore forest or scientific model.

Children do not handle smouldering cigarettes or fight fires. They alert Ranger Maya from safety; safe disposal and fire response are handled by appropriate adults or trained responders. The site links to NParks, UNEP, and the US Forest Service for background.

## Verification

The extended story graph is checked across all 48 paths for cycles, missing links, unreachable scenes, five decisions per playthrough, the name reveal, all three endings, cumulative state, conditional ignition, and incomplete recovery. This edition is validated with source inspection, JavaScript syntax checks, pagination tests, HTTP readiness, and a read-only integration audit, not a new browser certification.

## Player portrait

The player portrait is dist/assets/player-guardian.png, a transparent cutout based on Suzanna's supplied character reference. It appears in the speaking position for player dialogue and beside the current speaker while a decision is available. It hides when the next character speaks or the story restarts. The source image retains the white hair, floral horned mask, white costume, and sage-green accents.

Asset preparation used the built-in image generation editor. Prompt: Use case: background-extraction / identity-preserve. Edit target: the supplied image. Create a clean transparent PNG cutout of THIS EXACT illustrated chibi character for a visual-novel player portrait. Remove the entire forest background, keeping the whole character including hair, horned floral animal mask resting on left side of head, white ears/horns, sage-green leaf decorations, long off-white hair, grey-violet eyes, pale face, white outfit, sage green cuffs, sash and hanging belt tail, cross-body pouch, white trousers and white-grey boots. Preserve the same face, drawing style, colors, pose, proportions and costume details as closely as possible. Character alone, full body entirely visible, edges clean, a small transparent margin, no background or ground shadow, no text or new objects. Do not redesign the character. This is an extraction of the supplied character, not an alternative character.

## In-scene conversations

The forest stage now contains both actors, the supplied speech-box artwork, dialogue pagination, choice cards, and recovery feedback. The player remains on the left; the current conversation partner remains on the right during player replies. The speaker moves gently while text unfolds; instant text and reduced-motion settings skip that movement.

Hero pose 1 and Villain pose 1 are used directly from the supplied PNGs. Inline SVG view boxes remove transparent margins at render time without changing the artwork. The player's earlier portrait is the listening/thinking pose. Hero and villain speech boxes retain the supplied colours and decoration; Maya and Pip use the matching cream-and-gold style.

Character settings in dist/story.js now support bubble ('hero', 'villain', or 'neutral'), defaultPose, talkingPose, and poses. Each image pose declares src, viewBox [x,y,width,height], and original size [width,height]. Nodes can optionally set pose for the speaker, playerPose for the listening player, or partner to select the right-hand character. These metadata fields are included when exporting the story from the creator studio.

Dialogue is measured and paginated to fit the foreground box. Pages do not create extra transcript records or advance the story graph. Choices appear only after the final page. Recovery begins after its explanation is read and blocks progression until complete. Resizing preserves the reader's approximate position without duplicating the transcript. Full unpaginated lines remain in the dialogue history and creator editor.

Checks: `node verify-story.cjs` covers all 48 story paths. `node verify-dialogue.cjs` covers 596 pagination cases, including player choice replies, plus long words, Unicode, all four characters' asset references, and pose defaults. `node verify-studio.cjs` checks legacy migration, preserved custom edits, branch text, recovery duration, difference-only saves, and malformed storage handling.

## Opening film

The supplied `NewForestGuardianmovie.mov` appears as a pre-game opening, before name entry. The full 13.833-second, 960 × 720 film is converted to H.264 MP4 with its original AAC audio copied unchanged. Its 4:3 picture uses `object-fit: contain`; no content is cropped. The original upload is not modified.

Players press **Play opening film** for sound-enabled playback, use native video controls to pause/seek, or choose **Skip intro**. Finishing or skipping reveals the existing name/start screen, stops the video, releases its media source and focuses name entry without forced scrolling. Story progress does not start during the film. A new page load shows the opening again; restarting a played story returns directly to name entry. Playback/network failures retain the Skip option.

The video and poster live in project storage, not Git: `/manus-storage/public/forest-guardians-opening_567c87e9.mp4` and `/manus-storage/public/forest-guardians-opening-poster_3d5b1986.jpg`. `dist/opening.js` owns playback and completion; `dist/opening.css` owns the responsive screen. `node verify-opening.cjs` checks the pre-game gate, playback controls, completion, failure fallback, skip race, sound preference, hidden-page pause and markup wiring without a browser.
