# Forest Guardians: The Forest Remembers

## [Play the game](https://violetgacha.github.io/The-Forest-Guardian/)

Open the link above to play the illustrated, interactive game in your browser. This GitHub repository page displays the source code and documentation; GitHub Pages runs the actual game. Watch or skip the opening film, enter your name, then choose **Begin your story**.

Suzanna's Codefest prototype is now a branching visual novel about SDG 15, with one connected Southeast Asian forest and a volunteer from Singapore.

## GitHub Pages hosting

The repository is ready for GitHub Pages using **Deploy from a branch → main → /(root)** in [Settings → Pages](https://github.com/VioletGacha/The-Forest-Guardian/settings/pages). Those settings were already enabled when this hosting preparation began; no custom Actions workflow, npm install or build command is required. Pushing changes to `main` lets GitHub rebuild the existing Pages site. The root `index.html` opens `./dist/`, preserving the query string and section fragment, and `.nojekyll` keeps the static files out of Jekyll processing. The same relative links work below the repository's project path or a different static-host path.

The opening film, its poster, both lo-fi tracks and all supplied character artwork are now committed under `dist/assets/`. There are no Manus storage gateway links or expiring URLs needed to play. Google Fonts is an optional external styling enhancement with existing font fallbacks; the evidence links are external reading links. Browser preferences and Studio edits belong to each hosting domain and do not automatically transfer from Manus to GitHub Pages.

Keep editing the canonical game files in `dist/`; there is no generated copy to synchronize. To preview exactly the Pages directory layout, run `python3 -m http.server 8000` from the repository root, then open the printed local address. `node verify-pages.cjs` checks the root entry, relative paths, committed media and real HTTP retrieval both at a host root and under `/The-Forest-Guardian/`. Run the existing `verify-*.cjs` scripts for story and controller regressions. No repository visibility, Pages source or Manus publication setting is changed by these code changes.

## Play

Serve dist/ with any static web server, or open dist/index.html. There is no build step or dependency installation. Enter a player name, read character dialogue, and make five decisions through five chapters. There are 48 paths and three endings. The notebook records the current journey; progress and reflections last for the page visit.

Original synthesized voice-like sounds follow the letter-by-letter dialogue. Audio begins only after a user gesture. Mute and text speed preferences persist in this browser. Instant text and reduced-motion preferences skip typing animation. No Nintendo audio or assets are used.

### Lighter scenes, fades and lo-fi — December 7

Gameplay dialogue and choice replies now fade in with a short opacity-only surface, including transitions into minigames and their story outcomes. Repeated clicks cancel the earlier fade instead of queuing stale scene callbacks. Reduced-motion mode skips fades. Identical character poses and speech-box artwork reuse their DOM rather than rebuilding every line.

The forest pauses its CSS/SVG animations while the stage is offscreen, the tab is hidden, or opening/name-entry/minigame/ending/credits screens cover it. The observer-based controller adds no polling loop. Smoke uses two moving groups instead of 16 independently animated circles inside blur filters, and invisible fire/smoke effects stay paused during normal and aftermath scenes. Existing intense fire, ash sky, character artwork and game mechanics remain. Credits cache their scroll geometry, limit DOM updates to 30fps and reuse four actors instead of rebuilding portraits at every beat. The four outtakes now contain 34 individual sentence-level shots, each with a changed background, camera composition and prop, plus a short fade. This reduces avoidable work; it is not a guarantee of frame rate on every device.

Two original, instrumental lo-fi tracks stream from the site's bundled media: warm Rhodes/guitar gameplay music (about 3:12) and a distinct cozy felt-piano credits theme (about 1:24). Neither plays during the opening film or name entry; the film's original audio is untouched. Only one background track plays at once. **Music on/off** is available in the toolbar and inside credits; **Sound** mutes both effects and music. Music preferences persist, hidden tabs pause playback, replay restarts the credits theme, and story restart/closing credits stop it. A blocked browser autoplay shows **Play music** for an explicit retry. Audio uses native looping media at low volume and lazy loading, not per-frame synthesis.

The files `dist/scene-transitions.js`, `music.js`, `forest-performance.js` and `performance.css` isolate the new lifecycles. The compact MP3s are `dist/assets/media/forest-gameplay-lofi.mp3` (2,301,850 bytes) and `dist/assets/media/forest-credits-lofi.mp3` (1,008,789 bytes), committed for portable hosting. `node verify-performance.cjs` passes 49 native-media/WAAPI/observer lifecycle cases; the other seven source regressions cover credits, all 48 story paths and the existing story, dialogue, Studio, opening and arcade behavior. Targeted Preview inspection was used specifically to investigate the reported animation lag, not as an exhaustive device certification.

### End credits and outtakes — December 7

Every ending now opens a full-screen, dark-green end-credit sequence. All 13 supplied credits appear exactly as requested, including `SPEACIAL`, `MC: Y/N (you!)` and Mom's last-minute voice-acting withdrawal. The 84-second roll plays alongside four fictional animated character outtakes: Hayate's backwards entrance, Pip's lost cue cards, Maya's emergency banana checklist and a hot-mic dinner interruption. They reuse the existing character artwork, do not add recorded voices, and never change the actual story or notebook. A three-sentence coding joke follows the credit list, with the roll stopping at its beginning for reading.

Use **Pause credits**, **Replay credits**, **Next blooper sentence** or **Back to ending**. Escape also closes the screen. The original ending, reflection and transcript remain underneath; **Watch credits & bloopers** on the ending card reopens the sequence. Scrolling manually pauses the roll. Reduced-motion mode starts with readable, manually scrollable credits and static portraits; Resume explicitly enables scrolling if wanted. Hidden tabs freeze the sequence, and closing or restarting cancels its animation frame. Both credits and outtakes remain in separate, concurrent panels on desktop and mobile, with inner scrolling on short screens.

`dist/credits-content.js` contains the exact credit strings, outtake lines and final joke; `dist/credits.js` owns playback and cleanup, and `dist/credits.css` owns the isolated screen. `node verify-credits.cjs` checks content, timing and lifecycle with DOM/RAF stubs. The 48-path minigame/story harness also verifies automatic credits at every ending without state or transcript changes. Source/HTTP checks and a read-only audit support the implementation; no new browser-rendering or recorded-video certification is claimed.

### Folder-version minigames — December 1

The four original minigames from `Forest-Guardians-source(2).zip` now run inside the existing story stage. They appear after you finish reading your reply to the corresponding protective choice:

| Minigame | Story choice | Objective |
| --- | --- | --- |
| Canopy Crossing | Protect the standing forest instead of clearing it | Collect five survey flags, jump rolling timber, ride the ranger lift, and reach the exit gate. |
| Guide the Water | Keep peatland water protected instead of draining it | Rotate four channel pieces to connect the source to both peat pools. |
| Lookout Run | Alert Maya about the smouldering ember | Radio from five posts, time crossings around haze gusts, and reach the gate. |
| Seeds of Return | Support expert-led restoration | Cross runoff on rafts, launch seed packets into five prepared beds, and reach the gate. |

Use **Arrow keys or A/D** to move, **Space** to jump, and **X** to radio or send seeds. On-screen touch controls provide the same actions. Gold trail-map dots mark unfinished objectives; green dots mark completed ones. Hazards and missed landings return you to a checkpoint without losing completed objectives. Every arcade level requires all five objectives and the exit gate.

**Restart challenge** resets the current level or puzzle. **Back to choices** returns to the original decision, with the abandoned reply removed from the transcript and no challenge effects committed to the notebook or forest state. A win reveals **Continue story**, which commits that choice exactly once and resumes the newer narrative. The site's Sound toggle also controls game effects. Story restart disposes the active game and returns to name entry without replaying the opening film.

Only the minigame modules and styles were imported: `dist/guardian-arcade-model.js`, `guardian-arcade-art.js`, `guardian-arcade.js`, `guardian-games.js`, and their two CSS files. The archive's older story, portraits, engine and separate environmental animations were not substituted. The latest story, Hayate reveal, exaggerated fire/ashen sky, current artwork, Studio edits and opening video remain. The existing partial-restoration timeline still runs after its story explanation is read.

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

`node verify-arcade.cjs` retains the archive's checks for objective gates, hazard timing, checkpoints, raft motion, mud and eight sound cues. `node verify-minigames.cjs` checks the actual water-puzzle solution, the real arcade runtime's completion/disposal path with simulated completed gates, retry/Back/restart, transcript and state isolation, paginated replies, shared sound cleanup, no forced minigame scrolling, script order and all 48 story paths through the new bridge. Its DOM/RAF stubs are not a browser rendering test or an end-to-end platformer playtest.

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

The video and poster are committed at `dist/assets/media/forest-guardians-opening.mp4` and `dist/assets/media/forest-guardians-opening-poster.jpg`; the bytes are unchanged from the previously delivered project-storage assets. `dist/opening.js` owns playback and completion; `dist/opening.css` owns the responsive screen. `node verify-opening.cjs` checks the pre-game gate, playback controls, completion, failure fallback, skip race, sound preference, hidden-page pause and markup wiring without a browser.
