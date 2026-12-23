// Everything on the page that is text: the list, the job picker, the credits. Works without WebGL.
(() => {
  const D = window.DATA, $ = (s) => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const names = { ui: 'Interface', motion: 'Motion', sites: 'Websites', 'three-d': '3D', mascots: 'Mascots', video: 'Video', decks: 'Slides', engineering: 'Engineering' };
  const about = {
    ui: 'Type, colour, spacing, buttons and states', motion: 'Animation, gestures and scroll', sites: 'Landing pages, sections and scroll films',
    'three-d': 'Three.js, shaders and models', mascots: 'Characters that live on a page', video: 'Launch films, captions and sound',
    decks: 'PowerPoint, web slides and diagrams', engineering: 'Specs, tests, debugging and review',
  };
  // From the pick-skill router: what to build with, then what to check it with.
  const jobs = [
    ['A landing page', ['frontend-design', 'copywriting'], 'better-interface'],
    ['Buttons and forms that feel good', ['tactile-design'], 'better-ui'],
    ['A live 3D scene', ['threejs-scene'], 'site-check'],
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

  // The eight groups
  App.packOrder = Object.keys(names).sort((a, b) => count[b] - count[a]);
  for (const p of App.packOrder) {
    const b = el('button', { type: 'button' }, el('b', { textContent: `${count[p]} ${names[p].toLowerCase().replace('3d', '3D')}` }), el('em', { textContent: about[p], style: 'font-style:normal' }));
    b.dataset.pack = p;
    b.onclick = () => { pick(p); $('#skills').scrollIntoView(); };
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
  let pack = '', all = false;
  const chips = [['', 'All', D.skills.length], ...App.packOrder.map((p) => [p, names[p], count[p]])].map(([p, label, n]) => {
    const b = el('button', { type: 'button' }, ...(p ? [el('i', { style: `--c:var(--${p})` })] : []), `${label} ${n}`);
    b.onclick = () => pick(p);
    b.dataset.pack = p;
    $('#filters').append(b);
    return b;
  });
  const rows = D.skills.map(([name, p, who, use, url]) => {
    const author = D.authors[who] || ['Made for this collection'];
    const title = url ? el('a', { href: url, textContent: name }) : el('b', { textContent: name });
    const row = el('li', {}, el('i', { style: `--c:var(--${p})`, title: names[p] }), title, el('p', { textContent: `${use}. ${url ? `By ${author[0]}` : author[0]}.` }));
    return { row, p, text: `${name} ${use} ${author[0]} ${who} ${names[p]}`.toLowerCase(), name };
  }).sort((a, b) => a.name.localeCompare(b.name));
  function show() {
    const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = rows.filter((r) => (!pack || r.p === pack) && words.every((w) => r.text.includes(w)));
    const some = all || words.length || pack ? hit : hit.slice(0, 24);
    $('#list').replaceChildren(...some.map((r) => r.row));
    $('#count').textContent = hit.length ? `${hit.length} ${hit.length === 1 ? 'skill' : 'skills'}` : 'No skill matches. Try a shorter word, or choose All.';
    $('#more').hidden = some.length === hit.length;
    $('#more').textContent = `Show all ${hit.length}`;
    chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.pack === pack));
  }
  function pick(p) { pack = p; $('#q').value = ''; show(); }
  $('#q').oninput = show;
  $('#more').onclick = () => { all = true; show(); };
  show();

  // Servers, references and credits
  for (const [name, who, what, url] of D.mcps)
    $('#servers').append(el('li', {}, el('a', { href: url }, el('b', { textContent: name }), el('span', { textContent: `${what}. ` }, el('small', { textContent: `By ${who}` })))));
  document.querySelectorAll('#servers span').forEach((s, i) => s.replaceChildren(`${D.mcps[i][2]}.`, el('small', { textContent: `By ${D.mcps[i][1]}` })));
  for (const [title, items] of D.references)
    $('#refs').append(el('div', {}, el('h4', { textContent: title }), el('ul', {}, ...items.map(([repo, use]) => el('li', {}, el('a', { href: `https://github.com/${repo}`, title: use, textContent: repo.split('/')[1] }))))));
  authors.filter((a) => a !== 'own' && D.skills.some((s) => s[2] === a)).forEach((a, i, list) => {
    $('#credits').append(el('a', { href: D.authors[a][1], textContent: D.authors[a][0] }), i < list.length - 2 ? ', ' : i === list.length - 2 ? ' and ' : '.');
  });

  const copy = async (button, text) => {
    const was = button.textContent;
    try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { button.textContent = 'Select and copy'; }
    setTimeout(() => (button.textContent = was), 1600);
  };
  document.querySelectorAll('.cmd button').forEach((b) => (b.onclick = () => copy(b, b.previousElementSibling.textContent)));
  $('#copysay').onclick = (e) => copy(e.currentTarget, `${jobs[App.job][0]}. ${$('#say').textContent}`);
})();
