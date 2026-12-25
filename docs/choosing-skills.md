# Choosing skills

The router skill holds the job-by-job table and the conflict rules:
[`pick-skill`](../skills/own/pick-skill/SKILL.md). This page is for people: what to
install for a project, and how to ask.

## What to install

| Project | Install | Ask for |
|---|---|---|
| Landing page | `--pack ui --pack sites` | "Use pick-skill. Landing page for ..., one scroll moment: ..." |
| 3D or scroll site | `--pack sites --pack three-d` | "Use threejs-scene. The camera circles ... as I scroll" |
| Model or render in Blender | `--pack blender`, and the `blender` MCP server for a Blender you have open | "Use blender-core. A ... with ..., lit like ..., as a GLB for the web" |
| Web app or dashboard | `--pack ui --pack motion --skill scrolltide-ui` | "Use tactile-design for the settings screen, then better-interface" |
| Mascot | `--pack mascots` | "Use state-driven-mascot. It reacts to upload, success and failure" |
| Launch video | `--pack video` | "Use brag-slim on this repo" |
| Pitch deck as PPT | `--pack decks` | "Use ghost-deck-skeleton first, show me the titles, then pptx" |
| Any code | add `--pack engineering` | "Use tdd" or "Use diagnosing-bugs" |

Emil Kowalski's, Matt Pocock's and Addy Osmani's skills are all here. If they are already in
`~/.claude/skills`, the installer skips them.

## Matt or Addy?

They cover the same jobs. One default each, so they do not compete:

| Job | Default | Instead when |
|---|---|---|
| Tests first | Matt, `tdd` | |
| Debugging | Matt, `diagnosing-bugs` | |
| Writing a spec | Addy, `spec-driven-development` | You use Matt's issue flow: `to-spec`, `to-tickets` |
| Code review | Matt, `matt-code-review` | There is no spec: Addy, `code-review-and-quality` |
| Vague request | Matt, `grilling` | |
| Site quality | Addy, `web-quality-audit` and its siblings | |

## Before you start

- **Paid services.** Image, video, voice and image-to-3D generation cost money. The "Needs" column
  in the catalog says which skills use them.
- **Tools.** The `blender-*` skills need Blender 5.2 or 5.3. Video skills need FFmpeg. Browser checks need Node and Playwright. Slidev needs Node
  22.22 or later, HyperFrames 22.19 or later. Rendering PowerPoint to images needs LibreOffice.
- **Remotion** is free only for individuals, non-profits and companies of up to three people.
- **One main style at a time.** If the project has a look, write it into `DESIGN.md` first
  (`create-design-md`): every skill then has something to obey.
