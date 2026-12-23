// <state-mascot state="idle|thinking|success|error|sleep">
// A no-dependency SVG mascot. Redraw the shapes; keep the group classes and the state logic.
// A classic script, not a module, so a page opened straight from disk can load it too.

{
  const STATES = ['idle', 'thinking', 'success', 'error', 'sleep'];
  const ONCE = { success: 700 }; // plays once, then returns to idle
  const SLEEP_AFTER = 60_000;
  const LOOK = 4; // furthest the pupils travel, in SVG units (eyes are 28 wide)

  const template = document.createElement('template');
  template.innerHTML = `
  <style>
    :host { display: inline-block; width: 160px; aspect-ratio: 1; }
    :host([hidden]) { display: none; }
    svg { display: block; width: 100%; height: 100%; overflow: visible; }
    g { transform-box: fill-box; }
    .shell { fill: var(--mascot-body, #f2a65a); }
    .ink { fill: var(--mascot-ink, #23201d); }
    .white { fill: #fff; }
    .line { fill: none; stroke: var(--mascot-ink, #23201d); stroke-width: 5; stroke-linecap: round; }
    .antenna { stroke: var(--mascot-body, #f2a65a); }
    .glow { fill: var(--mascot-accent, #3f8f83); }

    .hop, .squash, .stem, .lids, .pupils, .mouth { transition: transform 220ms cubic-bezier(.2, .8, .2, 1); }
    .squash { transform-origin: 50% 100%; }
    .stem { transform-origin: 50% 100%; }
    .lids { transform-origin: 50% 50%; }
    .pupils { transform: translate(var(--x, 0px), var(--y, 0px)); transition-duration: 120ms; }
    .face { opacity: 0; transition: opacity 120ms; }
    .open, .smile { opacity: 1; }

    .squash { animation: breathe 3.2s ease-in-out infinite; }
    .blink .lids { transform: scaleY(.08); transition-duration: 70ms; }

    [data-state=thinking] .pupils { transform: translate(3px, -4px); }
    [data-state=thinking] .stem { animation: sway 1.2s ease-in-out infinite; }
    [data-state=thinking] .smile, [data-state=error] .smile { opacity: 0; }
    [data-state=thinking] .flat, [data-state=error] .flat { opacity: 1; }

    [data-state=success] .open, [data-state=sleep] .open { opacity: 0; }
    [data-state=success] .happy, [data-state=sleep] .shut { opacity: 1; }
    [data-state=success] .hop { animation: hop 700ms cubic-bezier(.3, 0, .3, 1); }

    [data-state=error] .hop { animation: shake 500ms ease-in-out; }
    [data-state=error] .stem { transform: rotate(38deg); }

    [data-state=sleep] .squash { animation-duration: 5.5s; }
    [data-state=sleep] .stem { transform: rotate(24deg); }

    .poked .squash { transform: scale(1.07, .88); animation: none; }
    .still *, .still { animation-play-state: paused !important; }

    @keyframes breathe { 50% { transform: scale(1.015, .98); } }
    @keyframes sway { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(12deg); } }
    @keyframes hop {
      0% { transform: none; } 18% { transform: translateY(4px) scale(1.06, .9); }
      50% { transform: translateY(-26px) scale(.96, 1.06); }
      82% { transform: translateY(2px) scale(1.05, .93); } 100% { transform: none; }
    }
    @keyframes shake { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }

    @media (prefers-reduced-motion: reduce) {
      *, .hop, .squash, .stem, .lids, .pupils { animation: none !important; transition: none !important; }
    }
  </style>
  <svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">
    <g class="root" data-state="idle">
      <g class="hop"><g class="squash">
        <g class="stem">
          <path class="line antenna" d="M80 48 V20" />
          <circle class="glow" cx="80" cy="15" r="9" />
        </g>
        <rect class="shell" x="24" y="42" width="112" height="104" rx="46" />
        <g class="face open"><g class="lids">
          <ellipse class="white" cx="58" cy="88" rx="14" ry="17" />
          <ellipse class="white" cx="102" cy="88" rx="14" ry="17" />
          <g class="pupils"><circle class="ink" cx="58" cy="89" r="8" /><circle class="ink" cx="102" cy="89" r="8" /></g>
        </g></g>
        <path class="line face happy" d="M46 92 q12 -16 24 0 M90 92 q12 -16 24 0" />
        <path class="line face shut" d="M46 88 q12 10 24 0 M90 88 q12 10 24 0" />
        <path class="line face smile" d="M70 116 q10 9 20 0" />
        <path class="line face flat" d="M71 119 h18" />
      </g></g>
    </g>
  </svg>`;

  class StateMascot extends HTMLElement {
    static observedAttributes = ['state'];
    #root;
    #abort;
    #seen;
    #timers = {};
    #calm = matchMedia('(prefers-reduced-motion: reduce)');

    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true));
      this.#root = this.shadowRoot.querySelector('.root');
    }

    get state() {
      return this.getAttribute('state') ?? 'idle';
    }

    set state(next) {
      if (!STATES.includes(next)) throw new RangeError(`Unknown mascot state: ${next}`);
      this.setAttribute('state', next);
    }

    attributeChangedCallback(_, before, after) {
      if (before === after) return;
      this.#root.dataset.state = STATES.includes(after) ? after : 'idle';
      clearTimeout(this.#timers.once);
      if (ONCE[after]) this.#timers.once = setTimeout(() => (this.state = 'idle'), ONCE[after]);
    }

    connectedCallback() {
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      addEventListener('pointermove', (event) => this.#look(event), { signal, passive: true });
      for (const type of ['pointermove', 'keydown', 'scroll', 'pointerdown']) {
        addEventListener(type, () => this.#stayAwake(), { signal, passive: true });
      }
      this.addEventListener('pointerdown', () => this.#poke(), { signal });
      document.addEventListener('visibilitychange', () => this.#pause(document.hidden), { signal });
      this.#seen = new IntersectionObserver(([entry]) => this.#pause(!entry.isIntersecting));
      this.#seen.observe(this);
      this.#blinkSoon();
      this.#stayAwake();
    }

    disconnectedCallback() {
      this.#abort.abort();
      this.#seen.disconnect();
      Object.values(this.#timers).forEach(clearTimeout);
    }

    #look({ clientX, clientY }) {
      if (this.#calm.matches) return;
      const box = this.getBoundingClientRect();
      const x = clientX - (box.left + box.width / 2);
      const y = clientY - (box.top + box.height / 2);
      const reach = LOOK * Math.min(1, Math.hypot(x, y) / (box.width || 1));
      const angle = Math.atan2(y, x);
      this.#root.style.setProperty('--x', `${(Math.cos(angle) * reach).toFixed(2)}px`);
      this.#root.style.setProperty('--y', `${(Math.sin(angle) * reach).toFixed(2)}px`);
    }

    #poke() {
      if (this.#calm.matches) return;
      this.#root.classList.add('poked');
      clearTimeout(this.#timers.poke);
      this.#timers.poke = setTimeout(() => this.#root.classList.remove('poked'), 150);
    }

    #blinkSoon() {
      this.#timers.blink = setTimeout(() => {
        if (!this.#calm.matches) {
          this.#root.classList.add('blink');
          setTimeout(() => this.#root.classList.remove('blink'), 110);
        }
        this.#blinkSoon();
      }, 2000 + Math.random() * 4000);
    }

    #stayAwake() {
      if (this.state === 'sleep') this.state = 'idle';
      clearTimeout(this.#timers.sleep);
      this.#timers.sleep = setTimeout(() => {
        if (this.state === 'idle') this.state = 'sleep';
      }, SLEEP_AFTER);
    }

    #pause(paused) {
      this.#root.classList.toggle('still', paused);
    }
  }

  customElements.define('state-mascot', StateMascot);
}
