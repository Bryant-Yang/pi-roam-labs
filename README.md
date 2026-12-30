# Pi Roam Labs

[简体中文](README.zh-CN.md) · [日本語](README.ja.md)

![Four simulations: memory, delegation, caching and permissions](media/cover-en.webp)

**Why did a helper miss the new gate, even though you just typed it?** Try the same assignment with `fresh` and `fork`, move the change one turn earlier, and compare their drafts. No model or live session is needed.

Pi Roam Labs is an independent Pi Roam plugin with **4 local simulations, 17 practical labs and 11 field notes**. The UI, exercises, safety notes and prompts are available in English, Simplified Chinese and Japanese. Tested against Pi Roam 1.12.0.

## Install

Review the source before you install. With Pi Roam 1.12.0 running, use the owner account on the Pi host. Install from npm (or pin the GitHub release tag); no npm sign-in or separate build is needed.

```sh
pi-roam plugin install npm:pi-roam-labs
# or pin the GitHub tag:
pi-roam plugin install git:github.com/Bryant-Yang/pi-roam-labs@v0.5.1
```

Open **Roam Labs** under **Search** in the Coding sidebar, or choose **Pi Roam Labs** on Home. If you already use the folder version, update that copy instead of installing a second source with the same ID.

![The Roam Labs toggle under Search and the simulations beside chat](media/sidebar-en.webp)

## Start with a simulation

| Simulation | Try this | Related labs |
| --- | --- | --- |
| Agent memory lab | Choose Handoff, search the seat, then read the original message. Was the search snippet enough? Compare with Compaction. | 09, 08 |
| Multi-agent control tower | Move a gate change across a turn boundary. Stop a helper, then deliver one message and try to reply twice. | 06, 07 |
| Cache cost lab | Change the directory or a tool, then switch off the cache. Compare matching blocks with simulated reads. Points are illustrative, not prices or token counts. | 14, 08 |
| Agent OS Builder | Give a reviewer a team rule and read access to the plan, but no right to edit it. | 10, 11, 12 |

Simulations use only example data. No messages, commands, model calls, permission changes or real uploads. Answer the final question and choose **I verified this**. Related labs open a prompt preview, never a send action. The tool round and interrupted upload are now guided examples in **Field notes 10 and 11**. Existing checks for these activities and the cache still follow their original content.

## Open it

- **Open beside chat:** In the expanded Coding sidebar, choose **Roam Labs** below **Search**. On a phone, tap ☰ first. The flag fills when the panel is visible. Choose it again to close just this tab, or to bring it forward if another tab covered it. On desktop, Labs opens to the right of chat. Without an open session, a right-hand drawer keeps your current screen in place and lets you practice without sending messages.
- **Pick up where you left off:** On first use, the sidebar opens Simulations; **+** beside Chat opens Labs. After that, both return to the same activity in this conversation. Lesson choices, filters and position stay in page memory until you reload. Closing discards any unconfirmed send, pending reset and pasted progress code. Closing does not cancel a message already sent.
- **Explore without sending:** Home → Pi Roam Labs, or Cmd/Ctrl+K → Switch app… → Pi Roam Labs. Direct route on your Pi: `/?app=bryant.playground.app`.
- **Try a prompt:** In a practice session, use **+ beside the Chat tab**, not the sidebar’s + New. Choose **Pi Roam Labs**. Open a lab, check prerequisites, read the entire prompt, then use **Try in this session → Send to Pi**. No Send permission? You can still copy the text. When busy the message queues. If delivery is uncertain, check chat before retrying.
- **Practice safely:** Choose Labs in the panel. LAB 01 has a local charge meter. LAB 06 uses two separately confirmed turns in the same practice conversation; wait for a reply between them. LAB 12 and 17 request text plans only.

## Install from a local folder or remove

Alternatively, as the owner on a running Pi, open Plugins → Add plugin and select the absolute path of the **extracted plugin folder** containing `plugin.json`, not an archive or its parent. Keep the folder in place. CLI equivalent:

```sh
pi-roam plugin install /absolute/path/to/pi-roam-labs
```

The host supplies its own React and public `/v1` contracts. No separate server, build step, npm install or API key is required for browsing. To remove, use the source’s Remove action in Plugins. Reset progress in Guide first if desired. Removing the plugin does not undo lab actions or remove created items.

## Privacy and permissions

No analytics, remote images or automatic prompts. The plugin does not read conversation history to grade you. A confirmed send is a normal message from you to the current conversation, visible to its readers. It may consume model credits or trigger tools. The session's tools, roles and environment determine what can actually run. Prompt instructions are **not** security controls. Use a non-sensitive practice session. Check recipients, chat visibility, files and cleanup. Some labs create shared items, start processes, contact another test session or change context. Review any follow-up actions individually.

Language, attempts and self-verifications are stored per account in this browser. Sending is an attempt, not verification. **Guide → Your progress** exports a portable JSON code; importing merges only known IDs. Old widget flags, lab numbers such as `1, 3, 7` and v1 arrays import as attempts. Store a backup before clearing browser data. Simulated values are examples, not benchmarks or proof of model behavior.

## Develop and verify

Use Node ≥26.15.1. In a source checkout use `npm ci`; from an extracted package use `npm install` to obtain dev dependencies. Run `npm run check`, `npm test`, `npm run test:page`, `npm run test:e2e`. For browser tests set `CHROMIUM_BIN` to an installed Chromium headless shell if it is not autodetected. The full host test starts an isolated Pi and uses a scripted provider, not your live sessions. A passing test suite does not mean every lab was run on your machine.

Contributions: keep stable lesson IDs, align all three translations including cautions, cite the relevant version of Pi's docs or source, and add a regression test for changed behavior. Useful references in Pi: `pi:pi-roam`, `pi:recipes`, `pi:ui-extension-points`, `pi.debug` and the plugin docs named in each lab.

MIT · Community project, not an official Pi Roam release.
