---
name: state-driven-mascot
description: Design and build an animated mascot for a website or app that shows real states (idle, thinking, success, error, sleep), follows the cursor and reacts when poked. Covers choosing between SVG, sprites, Rive, video and 3D, character design rules, timing, accessibility and performance, with a working no-dependency web component. Use when someone asks for a mascot, a character, a companion, a buddy, or "something alive" on a page.
---

# State-driven mascot

A mascot earns its place by telling the visitor something: the app is working, that went through,
that failed, nothing is happening. Decide what it says before what it looks like.

## 1. Settle three things

Decide these and say them in one line each; ask only if the answer would change the build.

- **Job.** Which app events does it react to? Name the real ones (`upload started`, `form error`).
  A mascot with no events is an illustration: use a still or a short loop instead.
- **Place.** One home on the page (hero, empty state, corner of a form). It must never cover a
  control, sit beside a payment or delete button, or appear on more than one spot at once.
- **Character.** One sentence: what it is, one trait, one thing it never does.

## 2. Choose how it is made

| You need | Use | Skill or tool |
|---|---|---|
| Flat character, app states, no paid tools | SVG in a web component | Start from `assets/mascot.js` here |
| A drawn head that looks at the cursor | Sprite sheet of poses | `page-mascot`, or `cursor-rig` for your own character |
| Rich character with many blended states | Rive state machine | `expo-mascot` for the rig, `rive` for the runtime |
| Painted or 3D-render look with body actions | Video with transparency | `alpha-cutout` |
| A character inside a 3D scene | Rigged GLB | `threejs-react-three-fiber`, `threejs-asset-pipeline` |

Start with SVG unless the look rules it out: it is the only row that needs no paid tool, stays
sharp at every size and can be themed with CSS.

## 3. Draw it so it can move

- **Reads at 32px.** Fill it solid black at 32px; if you cannot tell what it is, simplify.
- **Big face, few parts.** Eyes take a quarter to a third of the head's width. Body, two eyes, a
  mouth and one signature part (ears, antenna, tail) are enough.
- **One group per moving part**, each with its pivot where the joint is: ears at their base, body
  at its feet. Set `transform-box: fill-box` and a `transform-origin` in percent.
- **Two or three colours**, taken from the page's tokens, and checked on light and dark.
- **Original.** No resemblance to a known character or another product's mascot.

## 4. States

One state at a time, set from app code. The names are the contract; the drawing can change.

| State | Movement | How long |
|---|---|---|
| `idle` | Breathing, 2% squash; a blink every 2 to 6 s at random; eyes follow the cursor | Until something happens |
| `thinking` | Eyes up and to one side, signature part sways, 1.2 s loop | While the work runs |
| `success` | One hop with squash and stretch, happy eyes | 700 ms once, then `idle` |
| `error` | Two small head shakes, flat mouth. Sorry, never mocking | 500 ms once, hold the face until the user acts |
| `sleep` | Eyes shut, slower breathing | After 60 s without input |
| poke | Quick squash and look at the pointer | 300 ms, returns to the current state |

- Entering a state must work from the middle of any other. Use transitions or springs from the
  current value; do not restart a keyframe loop from zero.
- `success` and `error` follow the real result. Never play `success` early to feel fast.
- Skip `thinking` for work shorter than about 400 ms, or the face flickers.
- Eyes move at most 15% of the eye's width. Further looks frightened.

## 5. Rules that are not optional

- **Reduced motion:** with `prefers-reduced-motion: reduce`, change the face and stop everything
  that loops, hops or follows the cursor. The state must still be readable.
- **The mascot is never the only message.** Every state it shows also exists as text. The drawing
  is `aria-hidden`; success and errors go in the page's own live region.
- **Can be dismissed** if it stays on screen while people work. Remember the choice.
- **Pauses** when off screen (`IntersectionObserver`) or in a hidden tab.
- **No sound** unless the user turned it on.
- **Budget:** transform and opacity only; under 30 KB for SVG, 150 KB for sprites or Rive
  including its runtime where possible. Reserve its box so nothing shifts when it loads.

## 6. Build and check

`assets/mascot.js` is a complete example: `<state-mascot>`, no dependencies, themed by the CSS
variables `--mascot-body`, `--mascot-ink` and `--mascot-accent`. Copy it, redraw the shapes inside
the named groups for the character you settled in step 1, and keep the state logic.

```html
<state-mascot id="buddy" style="width: 160px"></state-mascot>
<script defer src="./mascot.js"></script>
<script type="module">
  const buddy = document.querySelector('#buddy');
  buddy.state = 'thinking';
  const ok = await upload().then(() => true, () => false);
  buddy.state = ok ? 'success' : 'error';
</script>
```

Open `assets/demo.html` to see every state. Then check yours in a browser and look at the
screenshots, on light and dark: each state at full size and at 32px; two states set 100 ms apart
(no jump); reduced motion on; the pointer at all four corners. Report what you saw, and say so if
you could not run a browser.
