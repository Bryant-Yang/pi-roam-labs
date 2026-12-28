# Changelog

## [0.5.1]

- Keep the Coding sidebar toggle inside Coding. Open Labs beside chat or, without a session, in a right-hand practice drawer with no message sender. Home and Switch app still open the standalone app.
- Handle clicks during session loading and test the split layout, drawer dismissal, and return to the original screen.

## [0.5.0]

- First public release as Pi Roam Labs, an independent community plugin. Previously known as Roam Playground.
- Keep the plugin ID `bryant.playground`, existing session tabs, lesson IDs and progress keys intact.
- Document installation from a tagged GitHub release in English, Simplified Chinese and Japanese.

## [0.4.0]

- Add a localized Roam Labs toggle under Search in the Coding sidebar and phone drawer. With no session open, it opens the standalone app.
- Start on Simulations from the sidebar or Labs from the Chat tab’s + menu. Both resume the current activity per conversation until page reload. Do not restore pending sends, resets or pasted progress codes.
- Bring a covered tab to the front. Close only the visible Roam Labs, not a neighbouring tool. The phone drawer closes on both open and close.
- Test real host navigation, keyboard activation, touch emulation, two independent session drafts, and all four studios across panel remounts.

## [0.3.0]

- Home now starts with four local simulations: memory recovery, multi-agent dispatch, prompt cache costs and a least-privilege Agent OS setup. The session pane still starts with the 17 practical labs.
- Link each simulation to its related prompt previews. Opening a link never delivers a message.
- Move the tool round and remote upload into guided field notes 10 and 11. Preserve all three previous simulation IDs on the corresponding content; new topics start unchecked.
- Show explanations without awarding verification for an incorrect or revealed answer. Extend coverage for narrow screens, simulated failures, progress migration and persistence after reload.

## [0.2.0]

- Find the guide on Home, in Switch app, and beside a session’s Chat tab.
- Five lab paths, prerequisites, explicit checkpoints, a local meter and two separate turns for the context comparison.
- Nine decision cards and three interactive models with predictions, explanations and 14 possible endings.
- Separate attempted prompts from self-verified results; preserve legacy progress as attempts.
- Corrected tool lifecycle, cache, uploads, permissions, recipient scope and UI labels across three languages.
- Test Home, app switching, the session pane and confirmed delivery in a full isolated Pi.

## [0.1.0]

- Home tile and session pane with 17 illustrated labs, 9 notes and 3 simulations.
- English, Simplified Chinese and Japanese. Follow Pi or choose a language in the guide.
- Confirm before sending. Local progress with explicit merge and reset.
