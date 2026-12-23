# MCP servers

A skill tells an agent how to do something. An MCP server gives it a tool to do it with,
such as control of Blender or a browser. Folders are by author, as in `skills/`.

Generated from `catalog/mcps.json` by `python scripts/skills.py index`. Do not edit.

## Ready to use

| Server | Author | What it does | Needs | Licence |
|---|---|---|---|---|
| [`blender`](../mcps/ahujasid/blender/README.md) | [Siddharth Ahuja](https://github.com/ahujasid) | Lets an agent build and change scenes in an open Blender | Blender with its add-on, uv | GPL-3.0 |
| [`chrome-devtools`](../mcps/chromedevtools/chrome-devtools/README.md) | [Chrome DevTools](https://github.com/ChromeDevTools) | Opens your page in Chrome, checks it and measures its speed | Node, Chrome | BSD-3-Clause |
| [`excalidraw`](../mcps/yctimlin/excalidraw/README.md) | [yctimlin](https://github.com/yctimlin) | Draws and edits whiteboard diagrams on a live canvas | Node | MIT |
| [`nano-banana`](../mcps/conechoai/nano-banana/README.md) | [ConEchoAI](https://github.com/ConechoAI) | Makes and edits images with Google's Nano Banana | Node 18+, a Gemini API key (paid) | MIT |
| [`spline`](../mcps/splinetool/spline/README.md) | [Spline](https://github.com/splinetool) | Builds editable 3D scenes and sites in Spline | A Spline account | MIT |

```powershell
agent-skills mcp blender --to ../my-project
```

This adds the server to one project. Nothing is added to your whole computer, and `setup`
never adds a server: each one runs a program or sends data somewhere, so choose them one by
one. Versions are pinned.

## Set up by hand

| Server | Author | What it does | Needs | Licence |
|---|---|---|---|---|
| [`blender-official`](../mcps/blender/blender-official/README.md) | [Blender Lab](https://www.blender.org) | Blender's official way to let an agent read and build scenes | Blender 5.1 or later, Claude Desktop | see its page |
| [`rive`](../mcps/rive-app/rive/README.md) | [Rive](https://github.com/rive-app) | Lets an agent inspect and edit a character or animation open in Rive | The Rive desktop app | see its page |
