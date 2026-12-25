// Everything on the page that is text: the list, the job picker, the credits. Works without WebGL.
(() => {
  const D = window.DATA,
    $ = (s) => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const names = { ui: 'Interface', motion: 'Motion', sites: 'Websites', 'three-d': '3D', mascots: 'Mascots', video: 'Video', decks: 'Slides', engineering: 'Engineering', blender: 'Blender' };
  const about = {
    ui: 'Type, colour, spacing, buttons and states',
    motion: 'Animation, gestures and scroll',
    sites: 'Landing pages, sections and scroll films',
    'three-d': 'Three.js, shaders and models',
    mascots: 'Characters that live on a page',
    video: 'Launch films, captions and sound',
    decks: 'PowerPoint, web slides and diagrams',
    engineering: 'Specs, tests, debugging and review',
    blender: 'Models, rigs, light and renders',
  };
  // From the pick-skill router: what to build with, then what to check it with.
  const jobs = [
    ['A landing page', ['frontend-design', 'copywriting'], 'better-interface'],
    ['Buttons and forms that feel good', ['tactile-design'], 'better-ui'],
    ['A live 3D scene', ['threejs-scene'], 'site-check'],
    ['A 3D model in Blender', ['blender-core'], 'blender-asset-qa'],
    ['A page that plays like a film', ['scroll-film'], 'jury'],
    ['One good animation', ['animate'], 'review-animations'],
    ['A mascot that reacts', ['state-driven-mascot'], ''],
    ['A launch video', ['brag-slim'], ''],
    ['A Vox-style mystery video', ['case-file-story'], ''],
    ['A PowerPoint deck', ['ghost-deck-skeleton', 'pptx'], 'partner-review-checklist'],
    ['A fix for a stubborn bug', ['diagnosing-bugs'], 'matt-code-review'],
  ];
  const App = (window.App = { names, jobs, job: 0, onJob: () => {}, el });

  const count = {};
  for (const s of D.skills) count[s[1]] = (count[s[1]] || 0) + 1;
  const authors = Object.keys(D.authors);
  const numbers = { skills: D.skills.length, authors: new Set(D.skills.map((s) => s[2]).filter((a) => a !== 'own')).size };
  document.querySelectorAll('[data-n]').forEach((n) => (n.textContent = numbers[n.dataset.n]));

  // The headline lands letter by letter
  const h = $('h1'),
    words = h.textContent.split(' ');
  h.setAttribute('aria-label', h.textContent);
  let n = 0;
  h.replaceChildren(...words.flatMap((w) => [el('span', { className: 'w', ariaHidden: 'true' }, ...[...w].map((c) => el('span', { textContent: c, style: `--n:${n++}` }))), ' ']));

  // The groups
  App.packOrder = Object.keys(names).sort((a, b) => count[b] - count[a]);
  for (const p of App.packOrder) {
    const b = el(
      'button',
      { type: 'button' },
      el('b', { textContent: `${count[p]} ${names[p].toLowerCase().replace('3d', '3D')}` }),
      el('em', { textContent: about[p], style: 'font-style:normal' }),
    );
    b.dataset.pack = p;
    b.onclick = () => {
      pick(p);
      $('#skills').scrollIntoView();
    };
    b.onpointerenter = () => (App.lit = p);
    b.onpointerleave = () => (App.lit = '');
    $('#packs').append(b);
  }

  // The job picker
  const say = ([, build, check]) => `Use ${build.join(' and ')} to build it${check ? `, then ${check} to check it` : ''}.`;
  jobs.forEach((job, i) => {
    const b = el('button', { type: 'button', textContent: job[0] });
    b.onclick = () => choose(i);
    $('#joblist').append(b);
  });
  function choose(i) {
    App.job = i;
    [...$('#joblist').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('#say').textContent = say(jobs[i]);
    App.onJob(i);
  }
  choose(0);

  // The list
  let pack = '',
    all = false;
  const best = D.skills.filter((s) => s[5]).length,
    pic = (p, core = 0) => el('i', { style: `--c:var(--${p});--p:var(--pic-${p}-${core})` });
  const chips = [['', 'All', D.skills.length], ['core', 'Recommended', best], ...App.packOrder.map((p) => [p, names[p], count[p]])].map(([p, label, n]) => {
    const b = el('button', { type: 'button' }, ...(names[p] ? [pic(p)] : []), `${label} ${n}`);
    b.onclick = () => pick(p);
    b.dataset.pack = p;
    $('#filters').append(b);
    return b;
  });
  const rows = D.skills
    .map(([name, p, who, use, url, core]) => {
      const author = D.authors[who] || ['Made for this collection'];
      const title = url ? el('a', { href: url, textContent: name }) : el('b', { textContent: name });
      const row = el(
        'li',
        {},
        pic(p, core),
        el('div', {}, title, el('p', { textContent: `${use}.` }), el('small', { textContent: url ? `${names[p]} by ${author[0]}` : `${names[p]}, made for this collection` })),
      );
      return { row, p, core, text: `${name} ${use} ${author[0]} ${who} ${names[p]}`.toLowerCase(), name };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  function show() {
    const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = rows.filter((r) => (!pack || (pack === 'core' ? r.core : r.p === pack)) && words.every((w) => r.text.includes(w)));
    const some = all || words.length || pack ? hit : hit.slice(0, 18);
    $('#list').replaceChildren(...some.map((r) => r.row));
    $('#count').textContent = hit.length ? `${hit.length} ${hit.length === 1 ? 'skill' : 'skills'}` : 'No skill matches. Try a shorter word, or choose All.';
    $('#more').hidden = some.length === hit.length;
    $('#more').textContent = `Show all ${hit.length}`;
    chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.pack === pack));
  }
  function pick(p) {
    pack = p;
    $('#q').value = '';
    show();
  }
  $('#q').oninput = show;
  $('#more').onclick = () => {
    all = true;
    show();
  };
  show();

  // Servers, references and credits
  const look = {
    blender: ['three-d', 1],
    'chrome-devtools': ['sites', 0],
    spline: ['three-d', 0],
    rive: ['mascots', 1],
    excalidraw: ['ui', 0],
    'nano-banana': ['motion', 1],
    'blender-official': ['engineering', 1],
  };
  const shelf = Object.keys(look),
    place = (m) => (shelf.indexOf(m[0]) + 99) % 99;
  for (const [name, who, what, url, ready] of [...D.mcps].sort((a, b) => place(a) - place(b))) {
    const [p, core] = look[name] || ['engineering', 0];
    $('#servers').append(
      el(
        'li',
        { style: `--t:var(--${p})` },
        el(
          'a',
          { href: url },
          el('b', { textContent: name }),
          el('span', { textContent: `${what}.` }),
          el('small', { textContent: `By ${who}. ${ready ? 'One command to add' : 'Set up by hand'}` }),
          pic(p, core),
        ),
      ),
    );
  }
  for (const [title, items] of D.references)
    $('#refs').append(
      el(
        'div',
        {},
        el('h4', { textContent: title }),
        el('ul', {}, ...items.map(([repo, use]) => el('li', {}, el('a', { href: `https://github.com/${repo}`, title: use, textContent: repo.split('/')[1] })))),
      ),
    );
  authors
    .filter((a) => a !== 'own' && D.skills.some((s) => s[2] === a))
    .forEach((a, i, list) => {
      $('#credits').append(el('a', { href: D.authors[a][1], textContent: D.authors[a][0] }), i < list.length - 2 ? ', ' : i === list.length - 2 ? ' and ' : '.');
    });

  const copy = async (button, text) => {
    const was = button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select and copy';
    }
    setTimeout(() => (button.textContent = was), 1600);
  };
  document.querySelectorAll('.cmd button').forEach((b) => (b.onclick = () => copy(b, b.previousElementSibling.textContent)));
  $('#copysay').onclick = (e) => copy(e.currentTarget, `${jobs[App.job][0]}. ${$('#say').textContent}`);
})();
