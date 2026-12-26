# The 13th Floor — director's pre-production plan

## Locked source
The user's hook and complete script are the source of truth. No paraphrasing, added dialogue, rewritten ending, or extra narration. The opening hook is a cold-open teaser; the story then begins again at the elevator entry exactly as supplied.

## Format and pace
- Psychological horror; second-person POV.
- Target duration: 45–65 seconds, determined by the approved performed narration.
- Vertical 9:16, 1080×1920, 30 fps.
- 3D toon environment + flat 2D cut-out characters, using the kit's Remotion / Three.js / rig engine.
- The user's exact English script remains unchanged. On-screen signs may use only story-native details (e.g. identical apartment plaques and floor indicators).
- Reference camera grammar: roughly 4-second takes, continuous camera movement between subjects, little static holding, edits only on a spatial change or a deliberate reveal. Push-ins land on the spoken noun/action; pull-backs reveal spatial contradictions.

## Story rule
Treat the story as supernatural horror, not as a factual explainer. Do not invent a rational explanation or add the kit's rival/mockery beat where it would damage the supplied story. The repeat of the hallway and the protagonist's double are the two escalating visual contradictions.

## Cast
Reuse the kit's existing `teen` cut-out as the resident. Use the same rig, identity, proportions, face and outfit for both the resident and the double. Never create a visually different "evil twin". Stage the second copy only for the final reveal. Expressions: tired/neutral → puzzled → alarmed → listening dread → disbelief → controlled panic → shock. Use the rig's look-at, blink, posture and gesture controls; avoid static pasted character poses.

## World and hero set
Build a single coherent apartment building at night:
1. **Elevator cabin:** brushed steel / dark blue metal walls, brass button panel, floor display, ceiling light, reflective back panel and sliding doors. The 13 button must be a physical button that changes state at the spoken cue; the resident's hand must visibly stay away from it.
2. **12th-floor hallway:** long perspective, warm ceiling/sconce pools against cool midnight ambient, patterned worn carpet, repeated identical doors and identical apartment plaques. One door at the far end is ajar.
3. **Open apartment / impossible elevator:** the doorframe remains an apartment doorway, but the space beyond resolves into the same elevator cabin. This is a motivated spatial impossibility, not a random portal effect.
4. **Security call insert:** the resident's phone and hand in close framing; keep the environment/staging continuous.
5. **Loop return:** return to the same hallway composition and lighting, but the open door is now behind the resident. Preserve recognizable layout so the viewer knows it is the same corridor.

Apartment plaque design: `1204` repeated on every door as a consistent visual prop. The elevator panel has buttons 1–12 and a separate 13 button that is unlit until the story cue. The floor indicator must never suggest the building officially has a 13th floor.

## Shot list — camera director
Timing is provisional until the approved voice and measured word alignment exist. The shot boundaries below are visual intentions, not guessed final timestamps. Use one continuous camera take per beat and travel between subjects inside each take.

| Take | Narration beat | Staging / action | Camera grammar |
|---|---|---|---|
| 01 — impossible button | Hook: 12th floor / tonight / nonexistent destination | Start on the floor indicator at 12; drift to the empty button row; the 13 button illuminates without contact. | ECU indicator → fast push/arc to button 13 → short creep. Low angle. |
| 02 — entering | Enter elevator / tired / wants to go home | Resident enters, shoulders low, lets doors close. | Start outside cabin, travel through the closing doors, settle into a 3/4 MS. |
| 03 — press 12 | Press 12 / halfway up | Hand presses 12; lift rises; floor indicator climbs. | Follow hand down, then tilt/push with indicator. |
| 04 — 13 | Another button lights / 13 / didn't press it | The 13 button lights while the resident's hand is visibly lowered and away. Resident recoils a fraction. | ECU button, pull back to include the resident's hand and face in one frame; make the negative space legible. |
| 05 — doors | Lift stops / doors open / same floor | Doors slide open onto the familiar 12th-floor corridor. | Start behind resident, travel forward through the doors, then pull back to reveal hallway depth. |
| 06 — duplicates | Same carpet / lights / doors / every door has same number | The camera tracks past repeated doors, all carrying plaque 1204. | Lateral dolly down the corridor with a push on each repeated 1204; use parallax from near doorframes. |
| 07 — open door | One door open at the end | Door at the vanishing point stands slightly open; warm light is absent inside. | High angle looking down the corridor → push toward doorway; hold a slow creep. |
| 08 — your voice | Someone calls your name / it's your voice | Darkness contains a barely readable matching silhouette, not a new monster design; the resident listens and freezes. | Push toward the gap, then rack attention back to the resident's face via a reverse arc. |
| 09 — security | Calls building security / something strange / only 12 floors | Phone close-up with a live call; resident's face catches the cold screen glow; the floor-count contradiction lands. | High-angle insert on phone → pan/tilt to a tight reaction close-up. |
| 10 — ground | Rush back / press Ground / doors open | Resident runs back into the lift and presses Ground. | Follow/run track into cabin; tilt with the finger to GROUND. |
| 11 — loop | Doors open / same hallway | Doors reveal the same corridor, same framing, same carpet and lights. | Match the composition of Take 05 to make the loop unmistakable; creep forward. |
| 12 — behind you | Open apartment is behind you / look inside | Resident turns; the previously distant open doorway is now immediately behind. | Continuous 180° shoulder arc; reveal door over the resident's shoulder. |
| 13 — double / sting | Someone in elevator presses 13 / it's you / final two lines | Through the apartment doorway is the elevator cabin. A second, identical resident stands inside and presses 13. Final reveal is the same rig and costume. | Travel through doorway into cabin; ECU finger on 13 → fast pull-back to reveal the double → settle on matching face. End 0.1–0.5 s after final spoken word. |

## Camera / edit constraints
- Aim for about 4 seconds per take; final length and shot boundaries follow measured narration.
- Keep camera drift active through holds. Target a move roughly every 2 seconds, with push-in the default and pull-back as a reveal.
- At least one low-angle shot and one high-angle shot are explicit above.
- Use hidden cuts only if an unavoidable staging change needs concealing. Prefer camera travel through doorframes and foreground wipes.
- No random zooms, constant jitter, glitch effects or cut spam.
- Subject-driven keys are required; no generic preset camera montage.

## Acting and logic gates
- Resident uses the existing cut-out rig; character must stay consistent across all shots and the double.
- Hand-to-button contact must be visible at 12, 13 (double only), and Ground.
- At the first 13-light cue, the resident's hand must be outside the button-panel zone.
- Door, floor and elevator geometry must remain spatially coherent. The impossible transition happens only through the open apartment at the end.
- No floating feet, foot sliding, body intersections, camera through walls, head crops or subjects hidden for 5+ frames.
- Run TypeScript type-check and kit logic/framing gates before any preview render. A failed hard gate blocks render.

## Look and sound
- Night palette: midnight indigo and muted teal metal, deep warm-brown ink, cream carpet, amber practical lights, restrained vermilion alarm accent. Keep black levels deep but retain readable detail.
- Cool ambient fill; localized warm light pools from corridor fixtures; button 13 gets a small, motivated amber glow. No uniform orange wash.
- Render both Lite and Full previews; compare like-for-like frames and select based on the actual result.
- Generate the music bed with the kit's procedural `tools/music.py`; target the kit mix hierarchy and stop the bed dead on the final sting.
- Add real CC0 SFX only after the user approves the source/filename/size list. Planned cues: lift motor/cable, button tone, door motor, light buzz, shoes on carpet, distant voice texture, call connect/static, turn, final button press. Swishes are tied to actual camera moves, not arbitrary cuts.
- No downloaded music, no unlicensed effects.

## Review gate
Render representative stills/contact sheet from the actual coded scene and show all planned takes plus the character view(s), elevator panel states, repeated hallway and final double reveal. Inspect the whole contact sheet and check the framing/logic reports. Do not run the full MP4 render until the user approves the stills.
