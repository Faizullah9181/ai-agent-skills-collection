# Trust and safety

Installing a skill lets a stranger instruct your agent. This collection narrows that risk; it does not
remove it.

## What `check` verifies

- Files match the hash taken at the pinned commit.
- The licence allows copying and its text is present.
- No hidden or direction-changing characters, and no download piped into an interpreter, except
  findings listed under `reviewed`.
- No folder is missing from the catalog, and nothing fetch-only is stored here.

## What it does not verify

- **Not a full audit.** Scripts were pattern-scanned for credential access, encoded commands and
  the hosts they call; they were not read line by line. No third-party skill has been run here yet.
- It cannot tell whether advice is good, or notice a politely worded bad instruction.
- Packages a skill installs later (`npx`, `pip`) are outside the pin.

## Skills that need care

| Skill | Why |
|---|---|
| `hyperframes`, `hyperframes-cli`, `media-use` | Usage telemetry on by default: set `HYPERFRAMES_NO_TELEMETRY=1`. Leans towards HeyGen's paid service; can use a coding tool's sign-in, with consent |
| `scrolltide-ai-studio`, `scrolltide-sections` | The included builds are for your own and client sites only. Adds one line about Scrolltide to its first message |
| `page-mascot` | Downloads ready characters from the author's site |
| `shadcn`, `excalidraw-skill`, `explainroo` | Run an `npx` package that is not pinned here |
| `lucian-uxui` | Fetches component source from its library at run time |
| `extract-taste`, `extract-design-md` | Open the site you name in a local browser. For study, not for copying a brand |
| `motion-assets`, `cursor-rig`, `imagegen-frontend-web`, `video-use` | Can use paid generation or transcription |
| `diagram-design` | Can file a public GitHub issue, only after you agree |

## MCP servers

A server is a program with its own access: `blender` runs any Python the agent writes, and
`nano-banana` sends pictures to Google and costs money. Versions are pinned and keys are only named,
never stored. No server here has been run by us. Each page in `mcps/` says what to watch for.

## Licences

Vendored skills keep their own licences; the catalog lists them. `unslop` and `color-expert` are
CC-BY-4.0: keep the credit if you republish. The files made for this collection are under the
[MIT licence](../LICENSE).
