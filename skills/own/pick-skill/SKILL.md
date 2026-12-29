---
name: pick-skill
description: Router for the AI Agent Skills Collection. Picks the right skill, or a short sequence of skills, for a job - code, tests, debugging, review, website, landing page, 3D or scroll site, Blender model or render, component polish, animation, mascot, reviews, video, slide deck, diagram - and settles which one wins when they disagree. Use at the start of a task, when several skills could apply, or when the user asks "which skill should I use".
---

# Pick a skill

Choose the fewest skills that cover the job: usually one to build and one to check. Name them in one
line, load them in order, and start. Do not read this table back to the user.

If a skill below is not available, install it from the ai-agent-skills-collection repository:
`python scripts/skills.py install --skill NAME --to PROJECT`. If you cannot, say which one is
missing and carry on with the closest you have.

## By job

| The job | Build with | Then check with |
|---|---|---|
| New page or site, look undecided | `frontend-design`, `copywriting` | `better-interface` |
| Page with one big scroll moment | `scrolltide-ai-studio` | its own `scrollshot.mjs` |
| Scroll film from footage you have | `scroll-film` | `jury` |
| Layered scroll story with generated images | `nano-banana-parallax` (paid) | `jury` |
| Walk through a real place | `walk-in` | `jury` |
| Live 3D scene or product | `threejs-scene`; in React, `threejs-react-three-fiber` | `site-check` |
| 3D model too heavy | `threejs-asset-pipeline` | `site-check` |
| Model, rig, light or render in Blender | `blender-core`, then the one `blender-*` skill for the step | `blender-asset-qa` |
| Photo of an object into an editable three.js model | `img2threejs`, always with `--profile procedural-generic` | `site-check` |
| Scene that should look like folded paper | `papercraft` | `site-check` |
| Show how a machine or system works, as a cutaway drawing | `anatomy` | its own `capture.mjs` |
| 3D scene matched to a target picture, time and tokens to spend | `dream-loop`, alone (can be paid) | |
| Animated background | `scrolltide-shaders` | its own `shadercheck.mjs` |
| Award-style site, time and tokens to spend | `awwwards`, alone | `jury` |
| Reviews or testimonials | `reviews-section` | `better-layout` |
| Pricing, footer, contact section | `scrolltide-sections` | its own `sectioncheck.mjs` |
| Buttons, badges, fields, padding | `tactile-design`, or the project's own system | `better-ui` |
| Dashboard or app screen | `scrolltide-ui` | `break-ui` |
| Type, colour or spacing feels off | `better-typography`, `better-colors`, `better-layout` | |
| Looks AI-made | `unslop` | `better-interface` |
| App screen, form or table that is cluttered or wordy | `deslop-ui`; not for showpiece pages, where it strips the character | `break-ui` |
| One animation | `animate` | `review-animations` |
| Several things moving together | `choreograph` | `review-animations` |
| Drag, swipe, sheet | `gestures` | `interrupt-ui` |
| Smooth scrolling | `lenis` | |
| Fast 2D graphics, particles, a game | `pixijs` | |
| Pinned or scrubbed scroll timeline | `gsap-core`, `gsap-scrolltrigger` | `scroll-audit` |
| Physical, playful component | `scrolltide-components` | its own `componentcheck.mjs` |
| Mascot that shows app states | `state-driven-mascot` | |
| Mascot head that follows the cursor | `page-mascot`; for your own character `cursor-rig` | |
| Launch video from a repo or URL | `brag-slim` | |
| Vox-style video: a story on a map | `map-story-collage` | |
| Vox-style video: a crime, mystery or disaster | `case-file-story` | |
| Vox-style video, made automatically with AI images | `vox-director` (paid) | |
| Photo or product shot into a moving 3D video | `banana3-25d-parallax`, `banana3-3d-poster` (paid) | |
| Designed motion video | `hyperframes`, then `sound-effects` | |
| Product demo recording | `screenplay` | |
| Cut, caption, resize footage | `ffmpeg-skill` | |
| PowerPoint the client will edit | `ghost-deck-skeleton`, `action-title-writer`, `pptx` | `partner-review-checklist` |
| Talk or web deck | `ghost-deck-skeleton`, `frontend-slides` | `partner-review-checklist` |
| Diagram / infographic / chart | `diagram-design` / `epic-infographics` / `tufte-data-viz` | |
| One generated image, cutout or upscale | `research-visuals` (paid) | |
| Before launch | `web-quality-audit` | `accessibility`, `core-web-vitals`, `seo` |

For code: `grilling` when the request is vague, `spec-driven-development` for something new, `tdd` to
build logic, `diagnosing-bugs` when it breaks, `matt-code-review` before merging.

For Blender, the `blender-*` skills come first: they ship scripts and check their work. Skills without
that prefix (`vehicle-artist`, `noir-style`, `unity-export` and so on) add a look, a genre or an engine.
Some name settings that newer versions of Blender dropped, so check them.

Choosing a library, a prompt collection or an MCP server (Blender, Chrome, Spline, image generation)?
Read [references/tools.md](references/tools.md).

## When skills disagree

Highest first:

1. What the user said.
2. The project's `DESIGN.md`, tokens and existing components.
3. The defaults below.
4. The skill that owns the job in the table. Any other skill gives way.

| Question | Default |
|---|---|
| Press feedback | `scale(0.97)` |
| Interface motion | 150 to 250ms, never over 300ms; drawers and full-page moves up to 500ms |
| Labels and buttons | Sentence case; no all-caps tracked eyebrow labels |
| Easing | Ease-out to enter; never ease-in for something the user triggered |
| Colour | One accent; everything else neutral or meaning something |

**One page builder at a time.** `scrolltide-ai-studio`, `awwwards`, `scroll-craft`, `walk-in`,
`nano-banana-parallax` and `brief2motion` each bring a complete house style. Two together give you neither.

## Always

- Never invent customers, quotes, logos, ratings or numbers. Use marked placeholders and list them.
- Respect reduced motion, keep focus visible, and check at 360px as well as desktop.
- Ask before anything that spends money (image, video, voice or 3D generation) and give an estimate.
  This beats a skill that says to use a key it finds, as `dream-loop` does.
- Look at the result in a browser before calling it done. If you could not, say so.
