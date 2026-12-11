(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  /* Theme toggle (respects prefers-color-scheme by default, persists manual pick) */
  const root = document.documentElement;
  const themeBtn = $('#themeToggle');
  const themeLabel = $('#themeLabel');
  const themeIcon = $('#themeIcon');
  const mqDark = matchMedia('(prefers-color-scheme: dark)');
  const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  const MOON = '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"/>';

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return mqDark.matches ? 'dark' : 'light';
  }
  function syncThemeUI() {
    const dark = currentTheme() === 'dark';
    if (themeLabel) themeLabel.textContent = dark ? 'Light' : 'Dark';
    if (themeIcon) themeIcon.innerHTML = dark ? SUN : MOON;
  }
  try {
    const saved = localStorage.getItem('quatric-theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {}
  syncThemeUI();
  mqDark.addEventListener('change', syncThemeUI);
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('quatric-theme', next); } catch {}
      syncThemeUI();
    });
  }

  /* Confetti */
  const colors = ['#0a9ab0', '#5b5bf0', '#ffb703', '#ff5d8f', '#3fd0e4', '#8ac926'];
  function confetti(x, y, n = 28) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      const a = Math.random() * Math.PI * 2;
      const d = 60 + Math.random() * 140;
      c.style.cssText =
        `left:${x}px;top:${y}px;background:${colors[i % colors.length]};` +
        `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 80}px;--r:${Math.random() * 720 - 360}deg;` +
        `border-radius:${Math.random() > .5 ? '50%' : '2px'}`;
      document.body.appendChild(c);
      c.addEventListener('animationend', () => c.remove(), { once: true });
    }
  }

  function burstOnWord(n = 64) {
    const w = $('.word');
    if (!w) { confetti(innerWidth / 2, innerHeight / 3, n); return; }
    const r = w.getBoundingClientRect();
    const visible = r.width > 0 && r.bottom > 0 && r.top < innerHeight;
    confetti(visible ? r.left + r.width / 2 : innerWidth / 2, visible ? r.top + r.height / 2 : 140, n);
  }

  /* Hero wordmark: click bursts confetti, 8 clicks on t knock it down, per-letter hover + gradient slice */
  const word = $('.word');
  const tLetter = $('.l-t');
  let tClicks = 0;
  if (tLetter) {
    tLetter.addEventListener('click', e => {
      e.stopPropagation();
      if (tLetter.classList.contains('fallen')) {
        tLetter.classList.remove('fallen');
        tLetter.classList.add('restoring');
        tClicks = 0;
        confetti(e.clientX, e.clientY, 16);
        return;
      }
      if (++tClicks === 8) {
        tLetter.classList.add('fallen');
        confetti(e.clientX, e.clientY, 24);
      } else {
        confetti(e.clientX, e.clientY, 12);
      }
    });
  }
  if (word) {
    word.addEventListener('click', e => {
      if (tLetter && tLetter.classList.contains('fallen')) {
        tLetter.classList.remove('fallen');
        tLetter.classList.add('restoring');
        tClicks = 0;
      }
      confetti(e.clientX, e.clientY, 36);
    });
  }

  const ls = $$('.l');
  const wt = $('.word-text');
  const slice = () => {
    if (!ls.length || !wt) return;
    const x0 = ls[0].offsetLeft;
    const W = wt.offsetWidth;
    ls.forEach(l => {
      l.style.cssText = `--W:${2 * W}px;--x0:${x0 - l.offsetLeft}px;--x1:${x0 - l.offsetLeft + 2 * W}px`;
    });
  };
  slice();
  addEventListener('resize', slice);
  document.fonts && document.fonts.ready.then(slice);
  if (!reduce) {
    ls.forEach(l => {
      l.addEventListener('pointerenter', () => {
        if (!l.classList.contains('fallen')) l.classList.add('go');
      });
      l.addEventListener('animationend', e => {
        if (e.animationName !== 't-fall') l.classList.remove('go', 'restoring');
      });
    });
  }

  /* Rotating hero taglines */
  const lines = [
    'Innovating the homebrew scene.',
    'Teaching old consoles new tricks.',
    'Fixing the Wii, one patch at a time.',
    'Your GameCube controller says hi.',
    'Solving mysteries nobody asked about.',
    'Now with 100% more Gecko codes.',
    'Plug in. Patch up. Play on.'
  ];
  let li = 0;
  const lede = $('#lede');
  if (lede) {
    lede.addEventListener('click', e => {
      li = (li + 1) % lines.length;
      lede.textContent = lines[li];
      confetti(e.clientX, e.clientY, 10);
    });
  }

  /* Subtle sparkle cursor trail (mouse only) */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    let last = 0;
    addEventListener('pointermove', e => {
      const t = performance.now();
      if (t - last < 65) return;
      last = t;
      const s = document.createElement('i');
      s.className = 'spark';
      s.style.cssText =
        `left:${e.clientX}px;top:${e.clientY}px;color:${colors[Math.floor(Math.random() * colors.length)]};` +
        `--x:${Math.random() * 30 - 15}px;font-size:${8 + Math.random() * 8}px`;
      s.textContent = '✦';
      document.body.appendChild(s);
      s.addEventListener('animationend', () => s.remove(), { once: true });
    }, { passive: true });
  }

  /* Scroll reveal with gentle stagger on highlight bento */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .1 });
    $$('.feat-tile, .summary-tile').forEach((c, i) => {
      c.style.setProperty('--d', (i % 4) * 60 + 'ms');
      c.classList.add('reveal');
      io.observe(c);
    });
  }

  /* Catalog filter (Projects, Recorders, Ports) */
  const catRows = $$('#catalog .cat-row');
  const catTabs = $$('#catTabs .tab-btn');
  const catSearch = $('#catSearch');
  const catPlat = $('#catPlat');
  const catCount = $('#catCount');
  const catEmpty = $('#catEmpty');
  let activeCat = 'all';

  function filterCatalog() {
    if (!catRows.length) return;
    const q = (catSearch ? catSearch.value : '').trim().toLowerCase();
    const p = catPlat ? catPlat.value : 'all';
    let shown = 0;
    catRows.forEach(row => {
      const okCat = activeCat === 'all' || row.dataset.cat === activeCat;
      const plats = (row.dataset.plats || '').split('|');
      const okPlat = p === 'all' || plats.includes(p);
      const okQ = !q || (row.dataset.search || '').includes(q);
      const ok = okCat && okPlat && okQ;
      row.hidden = !ok;
      if (ok) shown++;
    });
    if (catCount) catCount.textContent = `${shown} of ${catRows.length}`;
    if (catEmpty) catEmpty.hidden = shown > 0;
  }

  catTabs.forEach(btn => btn.addEventListener('click', () => {
    activeCat = btn.dataset.cat;
    catTabs.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    filterCatalog();
  }));
  if (catSearch) catSearch.addEventListener('input', filterCatalog);
  if (catPlat) catPlat.addEventListener('change', filterCatalog);
  const catReset = $('#catReset');
  if (catReset) {
    catReset.addEventListener('click', () => {
      activeCat = 'all';
      if (catSearch) catSearch.value = '';
      if (catPlat) catPlat.value = 'all';
      catTabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === 'all')));
      filterCatalog();
    });
  }

  /* Clicking hero summary tiles pre-selects their catalog tab when jumping */
  $$('[data-jump-cat]').forEach(tile => {
    tile.addEventListener('click', () => {
      const target = tile.dataset.jumpCat;
      const btn = catTabs.find(b => b.dataset.cat === target);
      if (btn) btn.click();
    });
  });

  /* Backwards-compatible legacy section hashes (#projects, #recorders, #ports) */
  function handleLegacyHash() {
    const map = { '#projects': 'tools', '#recorders': 'recorders', '#ports': 'ports' };
    const target = map[location.hash];
    if (!target) return;
    const btn = catTabs.find(b => b.dataset.cat === target);
    if (btn) btn.click();
    const sec = $('#catalog');
    if (sec) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  handleLegacyHash();
  addEventListener('hashchange', handleLegacyHash);

  /* Wii Patches table filter */
  const patchRows = $$('.patch-row');
  const patchTabs = $$('#patchTabs .tab-btn');
  const patchSearch = $('#patchSearch');
  const patchCount = $('#patchCount');
  const patchEmpty = $('#patchEmpty');
  let activePatch = 'all';

  function filterPatches() {
    if (!patchRows.length) return;
    const q = (patchSearch ? patchSearch.value : '').trim().toLowerCase();
    let shown = 0;
    patchRows.forEach(row => {
      const feats = (row.dataset.feats || '').split('|');
      const okF = activePatch === 'all' || feats.includes(activePatch);
      const okQ = !q || (row.dataset.search || '').includes(q);
      const ok = okF && okQ;
      row.hidden = !ok;
      if (ok) shown++;
    });
    if (patchCount) patchCount.textContent = `${shown} of ${patchRows.length}`;
    if (patchEmpty) patchEmpty.hidden = shown > 0;
  }
  patchTabs.forEach(btn => btn.addEventListener('click', () => {
    activePatch = btn.dataset.feat;
    patchTabs.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    filterPatches();
  }));
  if (patchSearch) patchSearch.addEventListener('input', filterPatches);

  /* Mac apps quick filter */
  const macCards = $$('.mac-card');
  const macSearch = $('#macSearch');
  const macCount = $('#macCount');
  if (macSearch) {
    macSearch.addEventListener('input', () => {
      const q = macSearch.value.trim().toLowerCase();
      let shown = 0;
      macCards.forEach(card => {
        const ok = !q || card.textContent.toLowerCase().includes(q);
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (macCount) macCount.textContent = `${shown} of ${macCards.length}`;
    });
  }

  /* Footer quips */
  const quips = [
    'Made with questionable amounts of caffeine.',
    'No Wiis were harmed. Some were bricked. Briefly.',
    'Ask me about the Wii. Please. Anyone.',
    'Try the Konami code. You know the one.',
    'This footer is clickable. Probably a mistake.',
    'Powered by curiosity and Gecko codes.'
  ];
  let qi = 0;
  const quip = $('#quip');
  if (quip) {
    quip.addEventListener('click', () => {
      qi = (qi + 1) % quips.length;
      quip.textContent = quips[qi];
    });
  }

  /* Konami code: Rainbow Party + Wii P1 pointer + poppable Homebrew Channel bubbles */
  let partyOn = false;
  let partyCleanups = [];

  function enableParty() {
    if (partyOn) return;
    partyOn = true;
    root.classList.add('party');
    burstOnWord(80);

    let popped = 0;
    const bar = document.createElement('div');
    bar.className = 'party-bar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span>Wii Party</span><span id="popCount">Popped: 0</span><button type="button" id="exitParty">Exit</button>';
    document.body.appendChild(bar);
    const popEl = $('#popCount', bar);
    $('#exitParty', bar).addEventListener('click', disableParty);

    const p1 = document.createElement('div');
    p1.className = 'wii-p1';
    p1.textContent = 'P1';
    p1.style.display = 'none';
    document.body.appendChild(p1);

    const onMove = e => {
      if (e.pointerType === 'touch') return;
      p1.style.display = 'inline-flex';
      p1.style.left = e.clientX + 'px';
      p1.style.top = e.clientY + 'px';
    };
    const onClick = e => {
      if (reduce) return;
      const rip = document.createElement('span');
      rip.className = 'wii-ripple';
      rip.style.left = e.clientX + 'px';
      rip.style.top = e.clientY + 'px';
      document.body.appendChild(rip);
      rip.addEventListener('animationend', () => rip.remove(), { once: true });
    };
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('click', onClick);

    const bubbles = new Set();
    let timer = 0;
    function spawnBubble() {
      if (!partyOn || reduce || bubbles.size > 14) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hbc-bubble';
      b.setAttribute('aria-label', 'Pop bubble');
      const sz = 28 + Math.random() * 28;
      b.style.width = sz + 'px';
      b.style.height = sz + 'px';
      b.style.left = (4 + Math.random() * 90) + 'vw';
      document.body.appendChild(b);
      bubbles.add(b);
      const anim = b.animate(
        [{ transform: 'translateY(0)' }, { transform: `translateY(-${innerHeight + 120}px)` }],
        { duration: 6500 + Math.random() * 4200, easing: 'linear' }
      );
      b.addEventListener('click', e => {
        e.stopPropagation();
        popped++;
        if (popEl) popEl.textContent = `Popped: ${popped}`;
        confetti(e.clientX, e.clientY, 16);
        anim.cancel();
        bubbles.delete(b);
        b.remove();
      });
      anim.onfinish = () => { bubbles.delete(b); b.remove(); };
    }
    if (!reduce) {
      for (let i = 0; i < 5; i++) setTimeout(spawnBubble, i * 240);
      timer = setInterval(spawnBubble, 900);
    }

    partyCleanups.push(() => {
      removeEventListener('pointermove', onMove);
      removeEventListener('click', onClick);
      clearInterval(timer);
      bar.remove();
      p1.remove();
      bubbles.forEach(b => b.remove());
      bubbles.clear();
    });
  }

  function disableParty() {
    if (!partyOn) return;
    partyOn = false;
    root.classList.remove('party');
    while (partyCleanups.length) {
      try { partyCleanups.pop()(); } catch {}
    }
  }

  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let pos = 0;
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && partyOn) { disableParty(); return; }
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
    if (pos === code.length) {
      pos = 0;
      partyOn ? disableParty() : enableParty();
    }
  });

  /* About-section vote: thumbs up spins a popup, thumbs down explodes and sends you back */
  $$('[data-vote]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const up = a.dataset.vote === 'up';
    const pop = document.createElement('div');
    pop.className = 'vote-pop ' + (up ? 'up' : 'down');
    pop.setAttribute('role', 'alertdialog');
    pop.innerHTML = '<div></div>';
    pop.firstChild.textContent = up ? "I'm having too much fun with Claude!" : 'No soup for you';
    document.body.append(pop);
    if (up) return pop.addEventListener('click', () => pop.remove());
    const boom = document.createElement('div');
    boom.className = 'vote-boom';
    boom.textContent = '💥';
    document.body.append(boom);
    setTimeout(() => history.length > 1 ? history.back() : location.assign(document.referrer || '/'), 1800);
  }));
})();
