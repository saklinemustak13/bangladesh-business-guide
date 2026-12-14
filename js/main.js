// Business in Bangladesh — site interactions
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
  };

  // Mobile menu
  const menuBtn = $('#menuBtn'), menu = $('#menu');
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false);
  }));

  // Active nav link while scrolling
  const links = $$('#menu a:not(.btn)');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => io.observe(s));

  // Hero staircase
  const steps = $('#steps');
  let s = '';
  for (let i = 0; i < 10; i++) {
    const x = 60 + i * 38, y = 370 - i * 26;
    s += `<rect x="${x}" y="${y}" width="${520 - x - 40}" height="26" fill="${i % 2 ? '#0d7a5b' : '#118a67'}"/>` +
         `<text x="${x + 10}" y="${y + 18}" fill="#fff" font-size="14" font-family="Anek Bangla" font-weight="700">${i + 1}</text>`;
  }
  steps.innerHTML = s;

  // Learning path tabs
  const levels = $$('.level'), list = $('#levelList');
  let done = store.get('bdb-done', {}), cur = 0;
  list.innerHTML = levels.map((l, i) =>
    `<button role="tab" id="tab-${i}" aria-controls="${l.id}" aria-selected="false"><b>${i + 1}</b><span>${l.dataset.title}</span></button>`).join('');
  const tabs = $$('button', list);
  const doneBox = $('#doneBox');

  function drawProgress() {
    const n = levels.filter(l => done[l.id]).length;
    $('#progFill').style.width = (n / levels.length * 100) + '%';
    $('#progText').textContent = `${n} of ${levels.length} done`;
    tabs.forEach((t, i) => t.classList.toggle('done', !!done[levels[i].id]));
  }
  function showLevel(i, scroll) {
    cur = Math.max(0, Math.min(levels.length - 1, i));
    levels.forEach((l, k) => { l.classList.toggle('on', k === cur); l.setAttribute('role', 'tabpanel'); });
    tabs.forEach((t, k) => t.setAttribute('aria-selected', k === cur));
    doneBox.checked = !!done[levels[cur].id];
    $('#prevLvl').disabled = cur === 0;
    $('#nextLvl').textContent = cur === levels.length - 1 ? 'Back to level 1' : 'Next level →';
    if (window.innerWidth < 860) tabs[cur].scrollIntoView({ inline: 'center', block: 'nearest' });
    if (scroll) $('#path').scrollIntoView();
  }
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showLevel(tabs.indexOf(b)); });
  list.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); showLevel(cur + 1); tabs[cur].focus(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); showLevel(cur - 1); tabs[cur].focus(); }
  });
  $('#prevLvl').addEventListener('click', () => showLevel(cur - 1, true));
  $('#nextLvl').addEventListener('click', () => showLevel(cur === levels.length - 1 ? 0 : cur + 1, true));
  doneBox.addEventListener('change', () => { done[levels[cur].id] = doneBox.checked; store.set('bdb-done', done); drawProgress(); });
  const fromHash = () => { const i = levels.findIndex(l => '#' + l.id === location.hash); if (i >= 0) showLevel(i, true); };
  addEventListener('hashchange', fromHash);
  showLevel(0); drawProgress(); fromHash();

  // Break-even calculator
  const P = [['F-commerce clothes', 15000, 900, 560, 120], ['Tea stall', 12000, 15, 8, 3000], ['Home tiffin', 8000, 120, 75, 400]];
  $('#presets').innerHTML = P.map((p, i) => `<button data-p="${i}">${p[0]}</button>`).join('');
  const inp = ['fx', 'pr', 'vc', 'ex'].map(id => $('#' + id));
  const tk = n => '৳' + Math.round(n).toLocaleString('en-IN');
  function calc() {
    const [fx, pr, vc, ex] = inp.map(i => +i.value || 0), m = pr - vc;
    $('#mg').textContent = tk(m);
    $('#mp').textContent = pr ? Math.round(m / pr * 100) + '%' : '—';
    if (m <= 0) { $('#be').textContent = 'No profit'; $('#bed').textContent = 'Price must be above cost per unit.'; }
    else { const be = Math.ceil(fx / m); $('#be').textContent = be.toLocaleString('en-IN') + ' units'; $('#bed').textContent = `≈ ${Math.ceil(be / 26)} per working day (26 days)`; }
    const pf = m * ex - fx;
    $('#pf').textContent = (pf < 0 ? '−' : '') + tk(Math.abs(pf));
    store.set('bdb-calc', inp.map(i => i.value));
  }
  const load = a => { inp.forEach((i, k) => i.value = a[k]); calc(); };
  $('#presets').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) load(P[b.dataset.p].slice(1)); });
  inp.forEach(i => i.addEventListener('input', calc));
  load(store.get('bdb-calc', null) || P[0].slice(1));

  // Mistakes accordion
  const M = [
    ['No written hisab', 'You cannot fix what you do not count. Write sales, costs, cash and baki every day.'],
    ['Mixing family and shop money', 'Personal spending hides real profit. Pay yourself a fixed salary from the business.'],
    ['Too much baki', 'Credit to friends and relatives is the quiet killer of small shops. Set limits and dates.'],
    ['Big shop, big rent too early', 'Prove sales from a small space or online before signing a large rent.'],
    ['Copying a crowded idea', 'If you look exactly like ten others, price becomes the only weapon. Find your difference.'],
    ['Pricing below cost', 'Discounts below cost train customers to wait for discounts and drain your cash.'],
    ['High-interest loans for slow stock', 'Borrow only for things that sell fast and pay the loan back.'],
    ['Ignoring complaints', 'One unanswered complaint on Facebook can cost many sales. Reply quickly and fix it.'],
    ['Delaying licences', 'Get papers before a raid or a big client asks — it also opens bank finance.'],
    ['Doing everything alone', 'Hire and delegate early, or growth stops at your own energy.']
  ];
  $('#faq').innerHTML = M.map((m, i) => `<details><summary><b>${i + 1}</b>${m[0]}</summary><p>${m[1]}</p></details>`).join('');

  $('#year').textContent = new Date().getFullYear();
})();
