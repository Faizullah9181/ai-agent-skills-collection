# AI Agent Skills Collection

**362 skills for Claude Code, Codex, Cursor, Gemini CLI and GitHub Copilot, by 79 authors, plus MCP
servers and references. One command to set up, add and update them.**

**[Browse every skill on the website](https://faizullah9181.github.io/ai-agent-skills-collection/)**

[![The website: 362 skills as 3D toys around the words Hand your agent the right skill](site/preview.jpg)](https://faizullah9181.github.io/ai-agent-skills-collection/)

Agent skills (`SKILL.md`) for engineering, UI and web design, 3D websites, animation, mascots, video,
PowerPoint and slide decks. More kinds, such as model training and AI examples, will follow.

This is a collection for personal development use. Almost everything in it was made by other people:
**[every author is credited below](#credits), with a link to the original.**

| Folder | What is in it |
|---|---|
| [`skills/`](skills) | How to do a job, by author |
| [`mcps/`](mcps/README.md) | 7 MCP servers: tools for the agent, such as Blender and Chrome, with setup for each agent |
| [`references/`](references/README.md) | 39 libraries, apps and prompt collections, by topic |
| [`site/`](site) | The source of [the website](https://faizullah9181.github.io/ai-agent-skills-collection/): every skill as a 3D toy, with search |
| [`docs/`](docs/README.md) | Which skill when, and how it works |

## Install on any computer

You need git and Python 3.11 or later. While the repository is private, also sign in once with
`gh auth login` and `gh auth setup-git`. With [uv](https://docs.astral.sh/uv/):

```powershell
uv tool install git+https://github.com/Faizullah9181/ai-agent-skills-collection
```

```powershell
agent-skills setup
```

Without uv, clone it and use `python scripts/skills.py` wherever this page says `agent-skills`:

```powershell
git clone https://github.com/Faizullah9181/ai-agent-skills-collection.git; cd ai-agent-skills-collection; python scripts/skills.py setup
```

`setup` finds the agents on the computer and gives each the best UI, website and engineering skills.
Skills you already have are left alone. Restart the agent afterwards.

| Agent | Skills go to |
|---|---|
| Claude Code | `~/.claude/skills` |
| Codex, Cursor, Gemini CLI, GitHub Copilot | `~/.agents/skills` |
| Another agent that reads `.agents/skills` | add `--agent other` |

## Everyday commands

| I want to | Command |
|---|---|
| Update everything, everywhere | `agent-skills update` |
| Also take each author's newest version | `agent-skills update --latest` |
| Add skills from GitHub | `agent-skills add OWNER/REPO --pack ui` |
| Start a new kind of skill | `agent-skills add OWNER/REPO --pack model-training --about "Training models"` |
| Install one author's skills | `agent-skills setup --author mattpocock` |
| Install other packs | `agent-skills setup --pack video --pack decks` |
| Install the best of every pack | `agent-skills setup --pack all` |
| Install into one project | `agent-skills setup --to ../my-site` |
| See what there is | `agent-skills list` |
| See the MCP servers | `agent-skills mcp` |
| Add an MCP server to a project | `agent-skills mcp blender --to ../my-project` |

`update` keeps skills you edited and does not bring back ones you deleted. `--latest` holds a new
version back if it fails the safety scan, changes its licence or has moved. The scan is basic, so read
what changed.

To share added skills with your other computers, add them in a clone, commit and push. The others
get them with `agent-skills update`.

**Two or three packs work better than all of them.** Claude Code gives skill descriptions about 1% of
its context, and competing style rules make the output worse.

## Packs

| Pack | For | Start with |
|---|---|---|
| `engineering` | Specs, tests, debugging, performance, accessibility | `tdd`, `diagnosing-bugs`, `web-quality-audit` |
| `ui` | Type, colour, spacing, buttons, badges, states, review | `frontend-design`, `better-interface`, `emil-design-eng` |
| `motion` | Animation, gestures, GSAP | `animate`, `gsap-scrolltrigger` |
| `sites` | Landing pages, sections, reviews, scroll films | `scrolltide-ai-studio`, `walk-in`, `reviews-section` |
| `three-d` | Three.js, shaders, backgrounds, 3D assets | `threejs-scene`, `scrolltide-shaders`, `papercraft` |
| `blender` | Modelling, rigging, light, renders and export in Blender | `blender-core`, `blender-lighting-lookdev` |
| `mascots` | Characters that react | `state-driven-mascot`, `page-mascot` |
| `video` | Launch videos, demos, sound, editing | `brag-slim`, `hyperframes`, `map-story-collage`, `case-file-story` |
| `decks` | PowerPoint, HTML slides, diagrams, charts | `pptx`, `frontend-slides`, `diagram-design` |

Not sure? Ask your agent to use [`pick-skill`](skills/own/pick-skill/SKILL.md), which `setup` always
installs. Every skill with its author, needs and licence: [docs/catalog.md](docs/catalog.md).

## Credits

Thank you to everyone here. Each author has a folder in [`skills/`](skills) with a page linking to
their work. The skills belong to them, under their own licences. This collection is not affiliated
with or endorsed by any of them. If one is useful to you, star or follow the original.

<!-- credits:start -->
| Author | Skills | Original | Folder | Licence |
|---|---|---|---|---|
| [arjun shukla](https://github.com/arjun988) | 95 | [arjun988/blender-skills](https://github.com/arjun988/blender-skills) | [`arjun988`](skills/arjun988) | MIT |
| [Addy Osmani](https://github.com/addyosmani) | 32 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills), [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | [`addyosmani`](skills/addyosmani) | MIT |
| [EL4CTEO](https://github.com/EL4CTEO) | 28 | [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) | [`el4cteo`](skills/el4cteo) | MIT |
| [Matt Pocock](https://github.com/mattpocock) | 28 | [mattpocock/skills](https://github.com/mattpocock/skills) | [`mattpocock`](skills/mattpocock) | MIT |
| [Emil Kowalski](https://github.com/emilkowalski) | 23 | [emilkowalski/skills](https://github.com/emilkowalski/skills) | [`emilkowalski`](skills/emilkowalski) | MIT |
| [CloudAI-X](https://github.com/CloudAI-X) | 18 | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | [`cloudai-x`](skills/cloudai-x) | MIT |
| [Jakub Krehel](https://github.com/jakubkrehel) | 11 | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | [`jakubkrehel`](skills/jakubkrehel) | MIT |
| [GreenSock](https://github.com/greensock) | 8 | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | [`greensock`](skills/greensock) | MIT |
| [m0h](https://github.com/Moh4696) | 8 | [Moh4696/open-3d-skills](https://github.com/Moh4696/open-3d-skills) | [`moh4696`](skills/moh4696) | MIT |
| [Meng To](https://github.com/MengTo) | 6 | [MengTo/Skills](https://github.com/MengTo/Skills) | [`mengto`](skills/mengto) | MIT |
| [andreworia](https://github.com/andreworia) | 5 | [andreworia/claude-powerpoint-skills](https://github.com/andreworia/claude-powerpoint-skills) | [`andreworia`](skills/andreworia) | MIT |
| [Anthropic](https://github.com/anthropics) | 5 | [anthropics/skills](https://github.com/anthropics/skills) | [`anthropics`](skills/anthropics) | Apache-2.0 |
| [Corey Haines](https://github.com/coreyhaines31) | 5 | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | [`coreyhaines31`](skills/coreyhaines31) | MIT |
| [Julien Thibeaut](https://github.com/ibelick) | 5 | [ibelick/skills](https://github.com/ibelick/skills) | [`ibelick`](skills/ibelick) | MIT |
| [scrolltide](https://github.com/scrolltide) | 5 | [scrolltide/ai-studio-skill](https://github.com/scrolltide/ai-studio-skill), [scrolltide/components-skill](https://github.com/scrolltide/components-skill), [scrolltide/sections-skill](https://github.com/scrolltide/sections-skill), [scrolltide/shaders-skill](https://github.com/scrolltide/shaders-skill), [scrolltide/ui-skill](https://github.com/scrolltide/ui-skill) | [`scrolltide`](skills/scrolltide) | MIT; MIT instructions and scripts; library builds © Scrolltide, use in sites only |
| [HeyGen](https://github.com/heygen-com) | 4 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | [`heygen-com`](skills/heygen-com) | Apache-2.0 |
| [Google Gemini](https://github.com/google-gemini) | 3 | [google-gemini/demolab](https://github.com/google-gemini/demolab) | [`google-gemini`](skills/google-gemini) | Apache-2.0 |
| [Vercel Labs](https://github.com/vercel-labs) | 3 | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | [`vercel-labs`](skills/vercel-labs) | MIT; MIT (stated in the skill) |
| [Bruce](https://x.com/Bruceisrich) | 2 | [bruce-case-story-file.pages.dev](https://bruce-case-story-file.pages.dev), [bruce-map-animation.pages.dev](https://bruce-map-animation.pages.dev) | [`bruceisrich`](skills/bruceisrich) | not stated; free download from the author |
| [Dembrandt](https://github.com/dembrandt) | 2 | [dembrandt/dembrandt-skills](https://github.com/dembrandt/dembrandt-skills) | [`dembrandt`](skills/dembrandt) | MIT |
| [iart-ai](https://github.com/iart-ai) | 2 | [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills) | [`iart-ai`](skills/iart-ai) | MIT |
| [Julio Barbosa](https://github.com/juliobsz) | 2 | [juliobsz/skills](https://github.com/juliobsz/skills) | [`juliobsz`](skills/juliobsz) | MIT |
| [akula_lin](https://github.com/maobao-ai) | 2 | [maobao-ai/banana3-25d-parallax](https://github.com/maobao-ai/banana3-25d-parallax), [maobao-ai/banana3-3d-poster](https://github.com/maobao-ai/banana3-3d-poster) | [`maobao-ai`](skills/maobao-ai) | MIT |
| [Simone Leonelli](https://github.com/MustBeSimo) | 2 | [MustBeSimo/web-design-studio](https://github.com/MustBeSimo/web-design-studio) | [`mustbesimo`](skills/mustbesimo) | MIT |
| [Otabek Abdiraimov](https://github.com/abdiraimov-otabek) | 1 | [abdiraimov-otabek/dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) | [`abdiraimov-otabek`](skills/abdiraimov-otabek) | MIT |
| [Anshu Chimala](https://github.com/achimala) | 1 | [achimala/dream-loop](https://github.com/achimala/dream-loop) | [`achimala`](skills/achimala) | MIT |
| [Alisa](https://github.com/Alisa0808) | 1 | [Alisa0808/vox-director](https://github.com/Alisa0808/vox-director) | [`alisa0808`](skills/alisa0808) | MIT |
| [Bart](https://github.com/Barty-Bart) | 1 | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | [`barty-bart`](skills/barty-bart) | MIT |
| [Browser Use](https://github.com/browser-use) | 1 | [browser-use/video-use](https://github.com/browser-use/video-use) | [`browser-use`](skills/browser-use) | MIT |
| [Cathryn Lavery](https://github.com/cathrynlavery) | 1 | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | [`cathrynlavery`](skills/cathrynlavery) | MIT |
| [Caylent](https://github.com/caylent) | 1 | [caylent/tufte-data-viz](https://github.com/caylent/tufte-data-viz) | [`caylent`](skills/caylent) | MIT |
| [ChromeDevTools](https://github.com/ChromeDevTools) | 1 | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | [`chromedevtools`](skills/chromedevtools) | BSD |
| [darkroom.engineering](https://github.com/darkroomengineering) | 1 | [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | [`darkroomengineering`](skills/darkroomengineering) | MIT |
| [Dex Hünter](https://github.com/dexhunter) | 1 | [dexhunter/seedance2-skill](https://github.com/dexhunter/seedance2-skill) | [`dexhunter`](skills/dexhunter) | MIT |
| [Diego Fernandes](https://github.com/diego3g) | 1 | [diego3g/craft](https://github.com/diego3g/craft) | [`diego3g`](skills/diego3g) | MIT |
| [Expo](https://github.com/expo) | 1 | [expo/skills](https://github.com/expo/skills) | [`expo`](skills/expo) | MIT |
| [Fatih Aydost](https://github.com/fatihaydost) | 1 | [fatihaydost/brand-identity-skill](https://github.com/fatihaydost/brand-identity-skill) | [`fatihaydost`](skills/fatihaydost) | MIT |
| [Georges Petrov](https://github.com/gmpetrov) | 1 | [gmpetrov/agent-screenplay](https://github.com/gmpetrov/agent-screenplay) | [`gmpetrov`](skills/gmpetrov) | MIT |
| [Google Labs Code](https://github.com/google-labs-code) | 1 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | [`google-labs-code`](skills/google-labs-code) | Apache-2.0 |
| [Grant Evans](https://github.com/gwevans) | 1 | [gwevans/skills](https://github.com/gwevans/skills) | [`gwevans`](skills/gwevans) | MIT |
| [Damir Sokolovsky](https://github.com/heydamir) | 1 | [heydamir/unslop](https://github.com/heydamir/unslop) | [`heydamir`](skills/heydamir) | CC-BY-4.0 |
| [img2x](https://github.com/img2threejs) | 1 | [img2threejs/img2threejs](https://github.com/img2threejs/img2threejs) | [`img2threejs`](skills/img2threejs) | Apache-2.0 |
| [Jaksen Charles](https://github.com/Jaksenc) | 1 | [Jaksenc/icon-design](https://github.com/Jaksenc/icon-design) | [`jaksenc`](skills/jaksenc) | MIT |
| [JCodesMore](https://github.com/JCodesMore) | 1 | [JCodesMore/ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template) | [`jcodesmore`](skills/jcodesmore) | MIT |
| [AI不止语](https://github.com/jnMetaCode) | 1 | [jnMetaCode/ai-shortfilm-prompts](https://github.com/jnMetaCode/ai-shortfilm-prompts) | [`jnmetacode`](skills/jnmetacode) | MIT |
| [Shogo Kajiyama](https://github.com/kajisho5) | 1 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | [`kajisho5`](skills/kajisho5) | MIT |
| [Kosta](https://github.com/kosta4a) | 1 | [kosta4a/tactile-design](https://github.com/kosta4a/tactile-design) | [`kosta4a`](skills/kosta4a) | MIT |
| [Latent Spaces](https://github.com/latent-spaces) | 1 | [latent-spaces/brag](https://github.com/latent-spaces/brag) | [`latent-spaces`](skills/latent-spaces) | MIT |
| [Leon Lin](https://github.com/Leonxlnx) | 1 | [Leonxlnx/imagegen-skills](https://github.com/Leonxlnx/imagegen-skills) | [`leonxlnx`](skills/leonxlnx) | MIT |
| [LottieFiles](https://github.com/LottieFiles) | 1 | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | [`lottiefiles`](skills/lottiefiles) | MIT |
| [Lucas](https://github.com/lucasmarkes) | 1 | [lucasmarkes/hairline](https://github.com/lucasmarkes/hairline) | [`lucasmarkes`](skills/lucasmarkes) | MIT |
| [Magic UI](https://github.com/magicuidesign) | 1 | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | [`magicuidesign`](skills/magicuidesign) | MIT |
| [MakerJackie](https://github.com/makerjackie) | 1 | [makerjackie/livelings](https://github.com/makerjackie/livelings) | [`makerjackie`](skills/makerjackie) | MIT (engine) + CC-BY-4.0 (characters) |
| [David Aerne](https://github.com/meodai) | 1 | [meodai/skill.color-expert](https://github.com/meodai/skill.color-expert) | [`meodai`](skills/meodai) | CC-BY-4.0 |
| [Microsoft](https://github.com/microsoft) | 1 | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) | [`microsoft`](skills/microsoft) | Apache-2.0 |
| [Motionsites AI](https://github.com/Motionsites-AI) | 1 | [Motionsites-AI/walk-in-skill](https://github.com/Motionsites-AI/walk-in-skill) | [`motionsites-ai`](skills/motionsites-ai) | MIT |
| [Nate Herk](https://github.com/nateherkai) | 1 | [nateherkai/scroll-craft](https://github.com/nateherkai/scroll-craft) | [`nateherkai`](skills/nateherkai) | MIT |
| [Nico Bailon](https://github.com/nicobailon) | 1 | [nicobailon/visual-explainer](https://github.com/nicobailon/visual-explainer) | [`nicobailon`](skills/nicobailon) | MIT |
| [Kamran Ahmed](https://github.com/nilbuild) | 1 | [nilbuild/page-mascot](https://github.com/nilbuild/page-mascot) | [`nilbuild`](skills/nilbuild) | MIT |
| [NolanLai](https://github.com/nolangz) | 1 | [nolangz/pixel2motion](https://github.com/nolangz/pixel2motion) | [`nolangz`](skills/nolangz) | MIT |
| [nonlineartom](https://github.com/nonlineartom) | 1 | [nonlineartom/gradient-backdrops](https://github.com/nonlineartom/gradient-backdrops) | [`nonlineartom`](skills/nonlineartom) | MIT |
| [Or Ron](https://github.com/OrRon) | 1 | [OrRon/EpicInfographics](https://github.com/OrRon/EpicInfographics) | [`orron`](skills/orron) | MIT |
| [PixiJS](https://github.com/pixijs) | 1 | [pixijs/pixijs](https://github.com/pixijs/pixijs) | [`pixijs`](skills/pixijs) | MIT |
| [Qualixar](https://github.com/qualixar) | 1 | [qualixar/brief2motion](https://github.com/qualixar/brief2motion) | [`qualixar`](skills/qualixar) | MIT |
| [Ross](https://github.com/rossark0) | 1 | [rossark0/rossark-motion-skill](https://github.com/rossark0/rossark-motion-skill) | [`rossark0`](skills/rossark0) | MIT |
| [Ryan Brown](https://github.com/ryanbbrown) | 1 | [ryanbbrown/revealjs-skill](https://github.com/ryanbbrown/revealjs-skill) | [`ryanbbrown`](skills/ryanbbrown) | MIT |
| [Samuel Berthe](https://github.com/samber) | 1 | [samber/developer-relations-skills](https://github.com/samber/developer-relations-skills) | [`samber`](skills/samber) | MIT |
| [Lucian](https://github.com/Seokwoooo) | 1 | [Seokwoooo/lucian-uxui](https://github.com/Seokwoooo/lucian-uxui) | [`seokwoooo`](skills/seokwoooo) | MIT |
| [shadcn/ui](https://github.com/shadcn-ui) | 1 | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | [`shadcn-ui`](skills/shadcn-ui) | MIT |
| [Slidev](https://github.com/slidevjs) | 1 | [slidevjs/slidev](https://github.com/slidevjs/slidev) | [`slidevjs`](skills/slidevjs) | MIT |
| [Spline](https://github.com/splinetool) | 1 | [splinetool/spline-skills](https://github.com/splinetool/spline-skills) | [`splinetool`](skills/splinetool) | MIT |
| [Praneeth Kawya Thathsara](https://github.com/uianimation) | 1 | [uianimation/rive-skill](https://github.com/uianimation/rive-skill) | [`uianimation`](skills/uianimation) | MIT |
| [Vincent Schmalbach](https://github.com/vincentsch) | 1 | [vincentsch/explainroo](https://github.com/vincentsch/explainroo) | [`vincentsch`](skills/vincentsch) | MIT |
| [WH-2099](https://github.com/WH-2099) | 1 | [WH-2099/mermaid-skill](https://github.com/WH-2099/mermaid-skill) | [`wh-2099`](skills/wh-2099) | MIT |
| [Ryan](https://github.com/wheresryan22) | 1 | [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy) | [`wheresryan22`](skills/wheresryan22) | MIT |
| [Seth Hobson](https://github.com/wshobson) | 1 | [wshobson/agents](https://github.com/wshobson/agents) | [`wshobson`](skills/wshobson) | MIT |
| [Shikhar](https://github.com/xikhar) | 1 | [xikhar/papercraft](https://github.com/xikhar/papercraft) | [`xikhar`](skills/xikhar) | MIT |
| [yctimlin](https://github.com/yctimlin) | 1 | [yctimlin/mcp_excalidraw](https://github.com/yctimlin/mcp_excalidraw) | [`yctimlin`](skills/yctimlin) | MIT |
| [Zara Zhang](https://github.com/zarazhangrui) | 1 | [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides) | [`zarazhangrui`](skills/zarazhangrui) | MIT |
<!-- credits:end -->

Skills are pinned copies. Nothing is edited except a name where two clashed, and some large demo
files are left out. Skills whose licence
does not clearly allow copying are never stored here: they are downloaded from the author when you
install them. Authors who want something changed or removed can open an issue.

The files made for this repository are under the [MIT licence](LICENSE); that does not cover other
people's skills.

Three skills were [made for this collection](skills/own/README.md). The authors of the MCP servers and
references are credited on [their](mcps/README.md) [own pages](references/README.md).

## More

[Which skill when](docs/choosing-skills.md) · [How it works](docs/architecture.md) ·
[Trust and safety](docs/security.md) · [Adding a skill](CONTRIBUTING.md)
