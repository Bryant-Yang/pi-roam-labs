import type { Course } from "./types.ts";

export const en: Course = {
	labs: [
		{
			name: "Remote Control",
			caption: "Send Pi a reading of 73. Watch the title.",
			why: "A widget can send a value to the main agent, and Pi can run code in one open frame. Can you tell which parts of the meter will survive a reload?",
			watch: "Set the meter to 73 and click Check energy. Find 73 in chat and wait for “Pi was here” on the meter. Predict what will happen to the title and reading, then reload the page. Switching tabs doesn’t count.",
			prompt:
				"Create and open an HTML widget called Energy Meter in this session. Give it a matching heading, a 0–100 slider with a numeric readout and ±1 buttons. Use one top-level pi.state key for the reading, pi.presence for the open frame count and no external resources. Only on Check energy, use pi.send to send the reading to this chat. Wait for me to send 73. Then acknowledge the reading and use frames and run (Write required) only in my confirmed frame. If several are open, ask me which is mine and wait. If unsure, do nothing. Flash the border once and change just the DOM heading to “Pi was here”. Don’t change state, save a version or predict the reload result.",
			warning:
				"Pi needs Editor to create the shared widget and Write to run code in your frame. Check energy sends a message as you (Send required).",
		},
		{
			name: "Sketch Together",
			caption: "Circle one step for Pi to redraw.",
			why: "Send to agent passes your note and the coordinates of the visible area, not a snapshot or a selected shape. Pi needs a fresh look before drawing.",
			watch: "Press P for the pen, then pick red from the palette. Circle the gateway. Click the Send to agent bubble, add “Split the circled step into two stacked boxes; leave the rest alone” and press Send. Check both neighboring steps.",
			prompt:
				"Create and open a Canvas board called Request Path in this session. Draw a simplified route: phone browser → gateway that checks access → session worker on the host. Use colors, boxes, an ellipse, arrows and short labels. Leave space to split the gateway. Wait for my note, then use view({board, region}) on the region I sent to inspect the current drawing. Change only the step I circled and its connections. If the mark is unclear, ask before editing.",
			warning:
				"Pi needs Editor to create the shared board. Session viewers see live changes. Sending the coordinates and note to chat requires Send.",
		},
		{
			name: "Margin Notes",
			caption: "Send two comments in one batch.",
			why: "The document saves edits as you type. A comment quotes the passage as it stands when you send it. If someone deleted the text, there’s no quote.",
			watch: "In the rendered document, select a sentence, choose Comment, write “Make this concrete” and click Add. Repeat on a second sentence with “Shorten this”. Click Send once. Compare both quotes in chat with the revised passages.",
			prompt:
				"Use Markdown documents to create and open Product Brief in this session, not a file on disk. Write about 150 words on a fictional neighborhood tool library: the problem, a first release and one measure of success. Wait for my batch of comments. Then reread the document and use targeted edit calls only on the passages I marked. If a passage is missing or ambiguous, ask instead of guessing.",
			warning:
				"Pi needs Editor to create the document. Session viewers can see it. Posting comments and quotes to chat requires Send.",
		},
		{
			name: "Line by Line",
			caption: "Pin two review threads to a diff.",
			why: "In Changes, Pi starts threads on lines that still exist in the file on disk. A deleted line on the old side won’t work as an anchor for Pi.",
			watch: "Check the original and scratch paths before approving the switch. In Changes, open the uncommitted diff. Reply to one thread, click Save, then Send 1 comment. Resolve the other. Ask Pi to switch back and verify the original folder before any cleanup.",
			prompt:
				"As the main agent, record the original machine and folder. Check for Git, Work, command execution, session configuration and VCS review tools. If anything is missing or isolation is uncertain, stop. Use explicit paths in a unique new temp folder outside all repos. Initialize a local Git repo there and commit a correct calc.js with add and multiply, using a fictional author for this commit only. Leave two uncommitted bugs: make add subtract and multiply divide. Touch no existing repo, global settings or remotes. Show both paths and wait for my explicit approval before switching this session to the scratch folder. Then leave one VCS comment on each changed expression still in the new file. On my request, switch back and verify the original location. Only after verification and separate approval, remove just this demo folder and report the outcome.",
			warning:
				"Creates a temporary repo, commit and edits. Switching the main agent’s folder changes the session default. The prompt asks Pi to wait; it isn’t a permission check.",
		},
		{
			name: "Shared Terminal",
			caption: "Take over at Pi’s Python prompt.",
			why: "You and Pi can use the same terminal. Pi needs Work and a compatible pi-env daemon. You need machine Use (normally session Editor) to type or close it; Participants can watch.",
			watch: "Open Terminals → Co-pilot and compare the three rows with Pi’s report. Once Pi finishes and you see >>>, enter 7 * 8. At the next >>> enter exit(), then close this terminal with ×. If you can only watch, ask Pi to do that for you.",
			prompt:
				"Use Terminals, not a shell tool. Open a new Co-pilot window with python3 -I -i. Only use this new window. Wait for the Python >>> prompt before typing anything. Use send to enter a two-line loop printing multiplication rows 1–3 for columns 1–9. Send the blank line that runs it. Use capture to report just those three rows, then leave Python open for me. If the terminal or Python prompt is unavailable, stop and explain. Don’t install anything.",
			warning: "Starts a persistent terminal and runs Python. Closing the browser page does not stop the program.",
		},
		{
			name: "Two Perspectives",
			caption: "Which helper can cite an earlier rule?",
			why: "On the first turn of a new chat there is no history to inherit. Send the setup separately, wait for a reply, then give both helpers the same task.",
			watch: "In a clean main chat, send the separate setup from Roam Labs first. Wait for Pi’s reply, then send the prompt below in the same chat. Open Subagents above the composer. Compare what each helper cites with the setup. A lucky guess isn’t proof; check the task text for clues.",
			prompt:
				"Stop if there is no previous turn. As the main agent, start two subagents in parallel on the same model with tools: [] and wait: true. Keep both available for follow-up. Use context: 'fresh' for A and context: 'fork' for B. Give each exactly this task and nothing else: “Propose a collaborative checklist for a team in three bullets. First, explicitly cite any pre-existing constraint from the previous turn, or say ‘unknown’ if you can’t find one. Don’t guess.” If you can’t run this comparison, explain why. Otherwise show both replies verbatim, labeled by context, without correcting them or sending hints.",
			warning:
				"Starts two model runs that may incur charges. One helper receives earlier chat. Use a practice conversation with no sensitive information.",
		},
		{
			name: "Session Post",
			caption: "Send a paper plane. Match the return tag.",
			why: "Only the main agent can start this exchange. An open inbox in the same agent network normally allows new messages. A reply grant alone allows one message back, not a new exchange.",
			watch: "Name a dedicated test session you own and confirm the exact match. If there isn’t one, create one yourself and ask Pi to check again. In this chat, match the incoming sender and unique marker to the outgoing request. A delivery receipt isn’t a reply.",
			prompt:
				"Use only Agent to agent list and send. First ask me to name a test session I own. Match only that name with may: 'start'; don’t expose other sessions. Wait for my explicit confirmation of the unique eligible target and my ownership. If missing or uncertain, send nothing and ask me to set up my own test session, then recheck. Never contact anyone else, create sessions, change settings, read other chats or call answer or stop. Generate a unique marker for this run. Show it here and send only this request once, substituting the marker: “Use send to reply to this sender with [marker] and a two-line rhyme about a paper plane. Include nothing else.” Accept only an incoming message from that exact session with that marker. Otherwise report ‘No matching reply yet’. Don’t poll or retry.",
			warning:
				"A message to your confirmed test session can trigger a paid model run there. Both sessions’ readers may see the exchange.",
		},
		{
			name: "Session X-Ray",
			caption: "Read a model call’s token bill.",
			why: "Session Info needs Configure (normally session Editor). The Trace chart counts new input plus cache reads and writes. In a call’s details, Input means new tokens only. Providers may omit cache figures.",
			watch: "Open + → Session Info → Trace. Expand a model call and compare its figures with the chart. Use Show entry on an earlier prompt change. Prompt reconstructs what’s in effect now, not that past request. Visit Context, Tasks and Data, keeping private details on screen only.",
			prompt:
				"Read only pi:pi-roam and pi.debug. In three sentences, guide me through Session Info: how to compare total input with cache reads and writes in Trace, how Prompt uses pi.system entries, and which of the five Durable documents in Data tracks usage. Label anything the docs don’t establish. Don’t access or quote my session data; pi.debug is a pane for people, not an agent query tool.",
		},
		{
			name: "Memory Relay",
			caption: "Recover a code and prove where it came from.",
			why: "A handoff replaces the active context, not the transcript. A correct number alone won’t show whether Pi looked it up or saw it in the handoff note.",
			watch: "Check Pi’s tool report first. If ready, explicitly ask for the handoff. Open Context handed off and check the note for clues. Then ask: “Search our pre-handoff chat for ‘practice code’. Read the original message, using read in tail mode if indexing is incomplete. Quote only the code and cite the entry.” Check both history steps and the source.",
			prompt:
				"In this practice conversation the fictional practice code is Juniper-8426-Starship. Don’t repeat it. First verify that direct handoff, history search and read, and the pi.search plugin are available. If any is missing or uncertain, stop. Explain what changes and report the checks. Ask me for explicit approval and end your turn. This message is not approval. Only after I personally ask for the handoff in a later message, call handoff directly, never from a script. Use only this note: “We’re testing history search. Wait for my question.” Include no code, digits or clues. Don’t look anything up until I ask.",
			warning:
				"Use a practice chat. A handoff replaces the active context but leaves earlier messages in history. The wait for approval is a prompt instruction, not a system lock.",
		},
		{
			name: "Tool Switchboard",
			caption: "Plan a workspace for code review only.",
			why: "Override here lets you adjust inherited tools for one branch. Disable here hides the whole inherited item below that point. Disable Coding tools and you lose read along with write.",
			watch: "Open Settings → Things and find an inherited item. In its ⋯ menu, compare Override here and Disable here without selecting either. Which switches would keep read and line comments while removing other ways to write?",
			prompt:
				"Use pi:pi-roam and only visible things metadata (from, inEffect, may) to map inherited tool and instruction settings. Don’t open files, read instruction bodies or reveal private content. Propose a project override that keeps read and VCS comments but turns off write, edit and bash. Check the plan for other routes: Terminals, MCP, plugin tools, agent messaging and machine Work. Distinguish a person’s usual Editor rights over coding tools from Admin controls for agents and the agent network. Explain why this isn’t system-wide read-only access. Advice only; create and change nothing.",
		},
		{
			name: "Model Finder",
			caption: "Count models without running them.",
			why: "Code mode lists tool namespaces. A targeted api lookup describes one of them. A model catalog can be visible even when just one model tool is on; a listed model doesn’t guarantee a successful call.",
			watch: "Expand the code mode step. Pick one category and add the model counts across providers. Compare the total with Pi’s. Can you distinguish an empty list from a missing tool or a failed lookup?",
			prompt:
				"Group visible tools using code mode’s namespace list or ALL_TOOLS. Then look up api(\"pi__model_tools__tools\"). If available, call models({type}) separately for 'image' and 'classifier'. List model names by provider. For each type, sum models.length across provider groups. Report missing tools, errors and empty results separately. Don’t infer that generation or classification is enabled from the catalog. Don’t run either, inspect credentials or change settings.",
		},
		{
			name: "Plugin Workshop",
			caption: "Sketch a focus counter for Home.",
			why: "A native plugin can store a shared count on the server with thingValue. Its web view displays the count. A Home tile needs a separate homePart registration.",
			watch: "Follow one imagined click through the text preview: Home tile → counter → increment. Who may change the count? Where would the data stay if the plugin source were removed? There’s no live tile in this lab.",
			prompt:
				"Text preview only. Read pi:writing-plugins and the counter and Home tile recipes in pi:recipes. Sketch Focus Pulse, a native app that counts completed focus sessions. Show a text mockup of one increment, then outline the server kind, thingValue, permissions, web view and separate homePart tile. List proposed files, checks and removal steps, including retained data. Explain the Work requirement on This device and when deployment happens. Don’t create a plugin, write files, install, apply, remove or change anything.",
			warning:
				"Text only. The “new” tool writes and installs a plugin. “install” deploys it to this Pi. Removing a source leaves its data behind.",
		},
		{
			name: "Sandbox Probe",
			caption: "Pass a counter between two scripts.",
			why: "Code mode runs JavaScript in QuickJS compiled to WebAssembly. A script reaches the host through tools, not ordinary browser or Node APIs. Its conversation store can outlive the script.",
			watch: "Check the four typeof results, then compare the counts from two successful calls in the same conversation. Look for 1 → 2 and verify the total from 25 repeats of the four order sizes.",
			prompt:
				'Run two separate code mode calls in this conversation. Start each script with this exact first line:\n// @options: {"max_output_tokens":1200}\nCall no tools inside either script. Use no files, network or personal data. First: report typeof fetch, process, setTimeout and WebAssembly, plus ALL_TOOLS.length if available. Summarize 100 fictional orders with quantities cycling 1, 2, 3, 4. Return the count and total units, not the records. Pick a unique demo key, verify it’s unused with load, then store and report a counter of 1. Only after success, load that same key in the second call, verify 1, increment, store and report it. Clear only that key with store(key, undefined) and verify cleanup.',
			warning: "Stores a demo counter in this conversation. If the second call fails, the key may remain.",
		},
		{
			name: "Cache Detective",
			caption: "Does an unchanged prefix mean a cache hit?",
			why: "After a reset or compaction, Durable records a full baseline. Later pi.system entries hold changed sections or tool declarations, not word-by-word edits. A stable prefix makes reuse possible, not certain.",
			watch: "With Configure (normally Editor), open + → Session Info. Prompt shows the current reconstruction. In Trace, use Show entry for earlier changes. Compare Cache read across calls; total input includes new Input, Cache read and Cache write. If figures are missing, leave the hit rate unknown.",
			prompt:
				"Use pi.debug and, if available locally, the System Prompt section of the installed pi-durable/README.md. Flag any missing source. Invent a baseline and one changed section. Compare a model that accepts positional system updates with one that needs the update at the front. Show how a tool declaration change could break either prefix. Guide me through Prompt and Trace in Session Info. Label examples as hypothetical, not measured hits. Don’t inspect my session, change settings, tools or prompts, or run a benchmark.",
		},
		{
			name: "Digital Darkroom",
			caption: "Measure a JPEG resize and rotation.",
			why: "The pi-images decoder can shrink a JPEG as it decodes and apply the orientation you supply. Use a fresh job for each measurement so making the sample doesn’t inflate the reported memory peak.",
			watch: "Compare the same 4000 × 3000 JPEG at orientations 1 and 6. For 6, fit reports an upright source of 3000 × 4000. Does the decoded output fit the 2000-pixel square without stretching? Compare dimensions before comparing times.",
			prompt:
				"Check for local script execution on the session machine and a resolvable @earendil-works/pi-images package and WASM. If missing, stop. Use a local script, not QuickJS, in a unique new temp directory. No downloads, installs or personal images. Use compileImages and openImageJob. Make a 4000 × 3000 color-bar BMP in memory and convert it to JPEG in a separate setup job. For orientations 1 and 6 use fresh jobs on that same JPEG. Time only fit(bytes, 2000, 2000, orientation) and jpeg(80), separately. Check for undefined and copy encoded views with slice() before reuse. Verify output dimensions by decoding in separate jobs. Report stored, upright (from) and output sizes, input/output bytes, milliseconds and each measured job’s memoryBytes (peak WASM memory, not process RAM). In finally close all jobs and clean up only this run’s files and folder. Report actual cleanup, including failures.",
			warning:
				"Runs a local benchmark using CPU, memory and temporary storage. Check the cleanup report for leftovers.",
		},
		{
			name: "Inbox Experiment",
			caption: "Answer while Pi keeps working.",
			why: "An Inbox question returns a receipt right away. The first answer or decline closes it. Omitting the recipient could reach several people, and asking just you doesn’t make your answer private.",
			watch: "If Pi verifies you as the sole recipient, leave the question open while Pi explains the other request types. In Inbox, choose a review style and click Submit. Find your answer in chat. If Pi can’t verify the recipient, expect a text example only.",
			prompt:
				"Verify that ask and request_schema are available, plus my sender ID and eligibility to receive a question. If you can’t verify both or address me alone, stop at a text example. Send nothing. Otherwise use workspace ask once with to: [myPersonId], substituting my verified person ID as the sole recipient. Never omit to, use a group or retry. Ask which review style I prefer: quick verdict, line comments or guided walkthrough. Continue without waiting. Use request_schema only to inspect a Markdown document prefill schema, not to submit a form. Explain who approves Admin elevation, how it expires or is revoked, and why a grant above the session makes it Private without automatically restoring sharing afterward. Never call ask_elevation, send other requests or change access.",
			warning:
				"May send one real Inbox question to you alone. Anyone who can read this conversation can see your answer. Use no sensitive information.",
		},
		{
			name: "Interface Tailor",
			caption: "Sketch a badge beneath a final answer.",
			why: "AnswerFoot controls the row below a finished final answer. A plugin can render BuiltIn alongside a badge. A control beside Send belongs in the composer instead.",
			watch: "Compare the text mockup with a finished answer in chat. Which existing controls stay? Try imagining the narrow version with no quote action or timestamp. Nothing in the real footer changes.",
			prompt:
				"Text preview only. Read pi:ui-extension-points on token replacement, AnswerFoot and ComposerParts. Sketch a native plugin with a small Custom Token badge below finished final answers. Show wide and narrow text mockups. Keep BuiltIn with its existing controls; account for missing onQuote and optional time. Contrast replacing AnswerFoot with adding a composerPart in the controls slot beside Send. List proposed files, scope, checks and rollback. Don’t track read receipts, write files, create a plugin, install, apply or change anything.",
			warning:
				"Text only, with no read tracking. Both “new” and “install” can deploy a plugin that changes the interface for other users of this Pi.",
		},
	],
	cards: [
		{
			name: "Interrupts and Replay",
			caption: "When is it safe to retry a write?",
			title: "A restart isn’t the same as pressing Stop",
			points: [
				"Locally, each code mode script has its own worker thread and a 64 MiB QuickJS heap limit. A timeout is optional: timeout_ms sets a deadline. Stop ends the script.",
				"After a restart, Durable can replay an interrupted script, feeding it previously recorded results in order. A changed sandbox or an expired deadline can prevent that.",
				"An unfinished tool call follows its own replay policy. Writes normally report an interruption rather than run again. The external change may already have happened.",
			],
			takeaway:
				"Check the destination before retrying. When designing a write, give it a stable key so a retry can recognize work already done.",
		},
		{
			name: "Widget or Plugin?",
			caption: "Build the same shared counter two ways.",
			title: "When does a counter need a native plugin?",
			points: [
				"For a shared tally in a session, an HTML widget can hold the count in pi.state and update every open copy. Simultaneous writes to the same key can overwrite one another.",
				"For a native counter, the server can store the value and enforce permissions. The web view shows the tally. A worker can offer Pi an increment tool.",
				"Want a dedicated entry in the session’s + menu? A plugin registers a sidePart. A Home tile takes a separate homePart registration.",
			],
			takeaway:
				"Start with a widget if all you need is a shared number and a button. Choose a plugin for a dedicated entry point or server-enforced counting rules.",
		},
		{
			name: "Tunnels and Meshes",
			caption: "Can someone with the address get in?",
			title: "Reaching Pi and getting permission are separate steps",
			points: [
				"An owner signs the Pi in to Radius and enables remote access. Pi connects out to the relay and gets an address people can open in a browser.",
				"Pi syncs who may connect when the link opens and when access changes. The address alone grants no role inside Pi.",
				"A private mesh such as Tailscale connects devices. To reach Pi through it, also check the address Pi listens on and which Host names it accepts.",
			],
			takeaway:
				"Check the route, sign-in and Pi role separately. A working network connection doesn’t make a guest an Editor.",
		},
		{
			name: "Data and Types",
			caption: "Does a longer title need a migration?",
			title: "A rule for new input isn’t always a storage rule",
			points: [
				"If the title limit lives in request validation, raising it from 80 to 120 characters can leave the stored text column alone.",
				"A TypeScript brand keeps session IDs and thing IDs distinct at compile time. Both still store as strings. The brand can’t verify an ID received from outside.",
				"Renaming a stored column changes the schema fingerprint. Plan a migration and test it against an old database.",
			],
			takeaway:
				"Ask what changed: the input you accept, the types your code checks or the records you already have?",
		},
		{
			name: "Roles and Delegation",
			caption: "Who can act on whose behalf?",
			title: "Sharing a session can share the reach of its agent",
			points: [
				"People, groups and agents use the same roles. Each kind of thing maps roles to actions such as Read or Write.",
				"By default, agents are Editors in their own session and inherit at most Participant from above. A separate grant or elevation can give them more power.",
				"Starting contact normally requires the same agent network and an open target inbox. A one-time reply grant allows one send back, not reading answers or stopping the other agent.",
			],
			takeaway:
				"Before inviting someone, read the sharing notice. Check which agent tools they could direct, the network boundary and the target inbox.",
		},
		{
			name: "Inside the Terminal",
			caption: "What survives a browser reload?",
			title: "The process, screen and environment have different lifetimes",
			points: [
				"The machine’s pi-env daemon keeps a program running when you close the page. Closing the terminal itself or archiving its session kills the program.",
				"Ghostty’s WebAssembly library interprets the terminal display. A server-side copy supplies the screen when a page reconnects.",
				"Separately, shell-env follows variables requested on Pi’s server machine. It rereads login settings when startup files change, or the registry on Windows.",
			],
			takeaway:
				"Reconnect to see the running shell. Don’t expect a browser reload or a server variable change to update a running remote process.",
		},
		{
			name: "Approvals and Votes",
			caption: "Everyone replied. Did everyone approve?",
			title: "A closed request is not a green light",
			points: [
				"A plugin’s beforeTool hook can allow a call, block it or pause it for an Inbox decision.",
				"An ordinary Question closes on the first answer or decline. A plugin’s own request type can require a quorum, majority(field) or a response from everyone.",
				"When the request settles, the call wakes and the checks run again. Bind approval to the exact arguments so a changed request doesn’t inherit an earlier yes.",
			],
			takeaway: "Define both when voting ends and what counts as approval. Three replies can include two no votes.",
		},
		{
			name: "Under the Hood",
			caption: "What’s safe to share in a diagnostic?",
			title: "A trace and an error message can reveal different things",
			points: [
				"pi-schema compiles JSON schemas into reusable validators without evaluating generated source code. Checking a value’s shape doesn’t remove private text.",
				"pi-mcp handles tool discovery and calls across protocol versions. pi-ai adapts conversation context to model providers. Neither task is a privacy check.",
				"Durable keeps message bodies, tool arguments and results out of span attributes. A failure status can still include up to 500 characters of diagnostic text containing user data.",
			],
			takeaway: "Start with an operation ID and duration. Read and redact error details before sharing a trace.",
		},
		{
			name: "Device Policy",
			caption: "Test a lock without changing the owner.",
			title: "Is remote access locked or just out of reach?",
			points: [
				"Use an isolated test server with Radius signed in. Keep the same signed-in Pi owner and start with remote access off in both cases. Change only the policy lock.",
				"Without a lock, verify the owner can enable remote access. With remote: false and lock: true, use openPage to check that the switch is read-only.",
				"On testServer, try the same change to true as that owner. Verify the server refuses it and remote access stays off. Test visibility for other roles separately.",
			],
			takeaway:
				"A Viewer and a non-owner Admin may both lack the switch even without a lock. Test an owner who could otherwise change it.",
		},
	],
};
