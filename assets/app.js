/* Experience Benchmarks · guide. Vanilla JS, hash routing, no build step. */
(() => {
  const G = window.GUIDE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const IMG = id => `img/${id}.jpg`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const F = G.findings;
  const bySlug = Object.fromEntries(F.map(f => [f.slug, f]));
  const area = Object.fromEntries(G.areas.map(a => [a.code, a]));
  const prob = Object.fromEntries(G.problems.map(p => [p.key, p]));
  const prin = Object.fromEntries(G.principles.map(p => [p.key, p]));
  const brandBy = Object.fromEntries(G.brands.map(b => [b.slug, b]));
  const brandByName = Object.fromEntries(G.brands.map(b => [b.name, b]));
  const hero = f => f.hero || f.groups[0].rows[0][0].id;
  const firstSentence = s => (s.match(/^.*?[.!?](\s|$)/) || [s])[0].trim();
  const SHORT = { '02': 'Brand', '03': 'Navigation', '04': 'Content', '05': 'Booking', '06': 'Account', '07': 'Staterooms', '08': '3D Tours' };
  const SEARCH_ICON = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="1.6"/></svg>`;

  let hio;
  const FOOTER = `<footer class="site-foot"><div class="wrap">
      <div class="ft-logos"><img src="brand/hal-logo.svg" alt="Holland America Line" class="ft-hal"><i></i><img src="brand/logo-sbn.svg" alt="Seabourn" class="ft-sbn"></div>
      <p>Questions? Vidal Men / <a href="mailto:vimen@hollandamerica.com">vimen@hollandamerica.com</a></p>
    </div></footer>`;

  /* ---------------- header ---------------- */
  $('#areaNav').innerHTML = G.areas.map(a => `<a href="#/area/${a.code}" data-code="${a.code}">${esc(SHORT[a.code])}</a>`).join('') +
    `<span class="nav-sep" aria-hidden="true"></span><a href="#/" data-jump="gallery">Concept Explorations</a>`;
  const markNav = code => $$('#areaNav a').forEach(a => a.classList.toggle('on', a.dataset.code === code));

  /* ---------------- reveal ---------------- */
  let io;
  const observe = root => {
    io && io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.classList.contains('irow-watch')) e.target.classList.add('dots-on'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: .02 });
    $$('.rv, .irow-watch', root).forEach(el => io.observe(el));
  };

  /* ---------------- search ---------------- */
  const hay = f => [f.title, f.brand, f.brands.join(' '), (f.tags || []).join(' '), area[f.area].name, prob[f.problem]?.title, prin[f.principle]?.title, f.why, f.hal, f.sbn].join(' ').toLowerCase();
  const HAY = new Map(F.map(f => [f, hay(f)]));
  const search = q => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return F.map(f => {
      const h = HAY.get(f);
      if (!terms.every(t => h.includes(t))) return null;
      const strong = [f.title, f.brand, (f.tags || []).join(' '), area[f.area].name].join(' ').toLowerCase();
      return { f, s: terms.reduce((n, t) => n + (strong.includes(t) ? 3 : 1), 0) };
    }).filter(Boolean).sort((a, b) => b.s - a.s).map(r => r.f);
  };
  const tagsFor = (f, q = '') => {
    const ws = q.toLowerCase().split(/\s+/).filter(Boolean);
    return (f.tags || []).map(t => `<span class="chip${ws.some(w => t.toLowerCase().includes(w)) ? ' hit' : ''}">${esc(t)}</span>`).join('');
  };

  /* ---------------- shared bits ---------------- */
  const card = (f, opts = {}) => `<a class="fc rv" href="#/b/${f.slug}">
      <div class="im"><img loading="lazy" src="${IMG(hero(f))}" alt=""></div>
      <div class="meta"><span>${esc(f.brand)}</span>${opts.area ? `<span>${esc(area[f.area].name)}</span>` : ''}</div>
      <h3>${esc(f.title)}</h3>
      ${opts.nugget !== false ? `<p>${esc(firstSentence(f.why))}</p>` : ''}
      ${opts.takeaway ? `<p class="take"><b>For HAL and Seabourn</b>${esc(firstSentence(f.hal))}</p>` : ''}
      ${opts.tags !== false && f.tags?.length ? `<div class="chips">${tagsFor(f)}</div>` : ''}
    </a>`;
  // optical size per logo, relative to the default height (compact stacked marks run larger)
  const LOGO_H = { 'four-seasons-yachts': 1.9, 'marriott-bonvoy': 1.85, 'le-petit-pali-laguna-beach': 1.8, 'virgin-hotels': 1.6, 'ihg-one-rewards': 1.35, 'atmos-rewards': 1.15, 'barclay-adu': 1.05, 'hotel-bardo': 1.05, 'ikea': 1.1, '1-800-contacts': .8, 'starbucks': .7, 'warby-parker': .75, 'ralph-lauren': .75, 'rocket-mortgage': .85, 'sas': 1.1, 'sls-hotels': 1.1 };
  const logoBox = b => b.logo
    ? `<img src="${b.logo}" alt="${esc(b.name)}" loading="lazy" style="--lh:${LOGO_H[b.slug] || 1}"${b.slug === 'ikea' ? ' class="keep-tone"' : ''}>`
    : `<span class="wordmark">${esc(b.name)}</span>`;

  /* concept gallery items */
  const C = G.concepts;
  const BRAND_NAME = { hal: 'Holland America Line', sbn: 'Seabourn' };
  const ratio = id => { const d = C.dims[id]; return d ? d[0] / d[1] : 1.5; };
  const GALLERY = [
    ...C.brand.hal.map(t => ({ id: t.id, brand: 'hal', kind: 'brand', title: 'Brand expression', from: C.brand.from })),
    ...C.brand.sbn.map(t => ({ id: t.id, brand: 'sbn', kind: 'brand', title: t.name, from: C.brand.from })),
    ...C.story.map(m => ({ id: m.hal, brand: 'hal', kind: 'story', title: `Alaska · ${m.kind}`, from: m.from })),
    ...C.story.map(m => ({ id: m.sbn, brand: 'sbn', kind: 'story', title: `Japan · ${m.kind}`, from: m.from })),
  ].map((g, i) => ({ ...g, i, r: ratio(g.id) }));

  /* white line icons for the area covers */
  const ICON = {
    '02': '<path d="M24 5l3.6 15.4L43 24l-15.4 3.6L24 43l-3.6-15.4L5 24l15.4-3.6z"/>',
    '03': '<circle cx="24" cy="24" r="17"/><path d="M24 11l4.5 13L24 37l-4.5-13z"/><path d="M19.5 24h9"/>',
    '04': '<path d="M24 14c-5-4-12-4-17-2v24c5-2 12-2 17 2 5-4 12-4 17-2V12c-5-2-12-2-17 2z"/><path d="M24 14v24"/>',
    '05': '<rect x="8" y="11" width="32" height="29" rx="2"/><path d="M8 19h32M16 7v8M32 7v8M18 29l4 4 8-8"/>',
    '06': '<rect x="6" y="12" width="36" height="25" rx="3"/><circle cx="16.5" cy="22" r="4"/><path d="M10 32c1.5-4 11.5-4 13 0M28 21h9M28 27h6"/>',
    '07': '<path d="M6 12v26M6 31h36v7M42 31v-5a4 4 0 0 0-4-4H22v9"/><rect x="10" y="21" width="9" height="6" rx="2"/>',
    '08': '<path d="M24 6l16 9v18l-16 9-16-9V15z"/><path d="M8 15l16 9 16-9M24 24v18"/>',
  };
  const icon = code => `<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[code] || ''}</svg>`;

  /* justified collage: every piece keeps its own aspect ratio, rows alternate in height */
  function layoutCollage(root = app) {
    $$('.collage', root).forEach(c => {
      if (c.offsetParent === null) return;
      const W = c.clientWidth, gap = W < 700 ? 8 : 14;
      const heights = W < 700 ? [210, 150] : [380, 270, 320];
      const items = $$('.ci', c);
      // 1. break into rows at alternating target heights
      const rows = [];
      let row = [], sum = 0;
      items.forEach(el => {
        el._r = +el.dataset.r;
        row.push(el); sum += el._r;
        const target = heights[rows.length % heights.length];
        if (sum * target + gap * (row.length - 1) >= W) { rows.push(row); row = []; sum = 0; }
      });
      if (row.length) {
        // a short last row folds into the row above, so nothing is left stranded
        const fill = (row.reduce((n, el) => n + el._r, 0) * heights[rows.length % heights.length]) / W;
        if (fill < .6 && rows.length) rows[rows.length - 1].push(...row); else rows.push(row);
      }
      // 2. justify each row to the full width; heights follow from the pieces' own ratios
      rows.forEach((r, i) => {
        const s = r.reduce((n, el) => n + el._r, 0);
        let h = (W - 1 - gap * (r.length - 1)) / s;
        if (i === rows.length - 1) h = Math.min(h, heights[i % heights.length] * 1.15);
        r.forEach(el => { el.style.width = (el._r * h).toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; });
      });
    });
  }
  let lt; addEventListener('resize', () => { clearTimeout(lt); lt = setTimeout(() => layoutCollage(), 120); });

  /* ---------------- HOME ---------------- */
  const gstate = { kind: 'brand' };
  let closeDrop = () => {};
  const ALL_TAGS = [...new Set(G.findings.flatMap(f => f.tags || []))].sort(() => .5 - Math.random());
  function home() {
    const collage = brand => `
      <div class="stack-head">${brand === 'hal' ? '<img src="brand/hal-logo.svg" alt="Holland America Line" class="sh-hal">' : '<img src="brand/logo-sbn.svg" alt="Seabourn" class="sh-sbn">'}</div>
      <div class="collage" data-brand="${brand}">${GALLERY.filter(g => g.brand === brand && g.kind === gstate.kind).map(g => `
        <button class="ci" data-r="${g.r.toFixed(4)}" data-lb="${g.id}" data-lbt="${esc(BRAND_NAME[g.brand])} · ${esc(g.title)}" data-gi="${g.i}"><img loading="lazy" src="${IMG(g.id)}" alt="${esc(BRAND_NAME[g.brand])}, ${esc(g.title)}"></button>`).join('')}
      </div>`;

    app.innerHTML = `
    <div class="stage" id="stage">
    <section class="hero" id="hero">
      <img class="hero-img" src="brand/hero-ships.jpg" alt="A Holland America Line ship and a Seabourn ship under way at sea">
      <div class="hero-in wrap">
        <h1><span class="nw">Digital Experience</span><br class="dk"> Benchmarks</h1>
        <div class="finder">
          ${SEARCH_ICON}
          <input id="homeSearch" type="search" autocomplete="off" aria-label="Search a pattern, brand or problem">
          <span class="ghost" id="ghost" aria-hidden="true"><span class="gt"></span><i></i></span>
          <div class="drop" id="drop"></div>
        </div>
        <div class="quick marquee"><div class="mq-track">${[0, 1].map(k => ALL_TAGS.map(t => `<button data-q="${esc(t)}"${k ? ' tabindex="-1" aria-hidden="true"' : ''}>${esc(t)}</button>`).join('')).join('')}</div></div>
      </div>
      <button class="to-concepts" id="toConcepts">${icon('02')}View Concept Explorations</button>
      <button class="cue" id="cue" aria-label="Scroll to experience areas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>
    </section>

    <section class="deck-wrap" id="areas">
      <div class="wrap bh deck-bh"><h2>Experience areas</h2>
        <div class="deck-nav"><button data-dir="-1" aria-label="Previous areas">←</button><button data-dir="1" aria-label="Next areas">→</button></div>
      </div>
      <div class="deck" id="deck">${G.areas.map((a, i) => {
        return `<a class="dc" href="#/area/${a.code}" style="--i:${i}">
          <span class="ic">${icon(a.code)}</span>
          <span class="tx"><h3>${esc(a.name)}</h3><p>${esc(a.short)}</p></span>
        </a>`;
      }).join('')}</div>
    </section>
    </div>

    <section class="block wrap" id="gallery">
      <div class="bh">
        <h2>Concept Explorations</h2>
        <div class="seg" data-g="kind"><button data-v="brand">Brand expression</button><button data-v="story">Content &amp; storytelling</button></div>
      </div>
      <div id="collages"></div>
    </section>

    <section class="block wrap" id="problems">
      <div class="bh"><h2>Design problems</h2><p>The same benchmarks, grouped by the guest problem they answer.</p></div>
      <div class="prob-list">${G.problems.map(p => `
        <a href="#/index?by=problem&k=${p.key}"><b>${esc(p.title)}</b><span>${esc(p.desc)}</span></a>`).join('')}
      </div>
    </section>

    <section class="block wrap" id="brands">
      <div class="bh"><h2>Brands referenced</h2></div>
      <div class="brand-grid">${G.brands.map(b => `<a class="bx" href="#/brand/${b.slug}"><span class="lg">${logoBox(b)}</span>${b.logo ? `<span class="nm">${esc(b.name)}</span>` : ''}</a>`).join('')}</div>
    </section>

    ${FOOTER}`;

    // concept collages
    const drawG = () => {
      $$('.seg button', app).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === gstate.kind));
      $('#collages').innerHTML = `<div class="cstack">${collage('hal')}</div><div class="cstack">${collage('sbn')}</div>`;
      layoutCollage();
    };
    $$('.seg button', app).forEach(b => b.addEventListener('click', () => { gstate.kind = b.dataset.v; drawG(); }));
    drawG();

    // area deck
    const deck = $('#deck');
    const syncNav = () => {
      $('.deck-nav [data-dir="-1"]', app).disabled = deck.scrollLeft < 8;
      $('.deck-nav [data-dir="1"]', app).disabled = deck.scrollLeft + deck.clientWidth > deck.scrollWidth - 8;
    };
    $$('.deck-nav button', app).forEach(b => b.addEventListener('click', () => {
      const step = $('.dc', deck).getBoundingClientRect().width + 16;
      deck.scrollBy({ left: +b.dataset.dir * step * 2, behavior: 'smooth' });
    }));
    deck.addEventListener('scroll', syncNav, { passive: true });
    $('#toConcepts').addEventListener('click', () => scrollTo({ top: $('#gallery').getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }));
    $('#cue').addEventListener('click', () => scrollTo({ top: $('#areas').offsetTop, behavior: 'smooth' }));
    syncNav();

    // the header sits transparent on the hero, then turns solid once the hero scrolls away
    hio && hio.disconnect();
    hio = new IntersectionObserver(([e]) => document.body.classList.toggle('over-hero', e.isIntersecting), { rootMargin: '-61px 0px 0px 0px' });
    hio.observe($('#hero'));
    document.body.classList.add('is-home', 'over-hero');

    // inline search
    const inp = $('#homeSearch'), drop = $('#drop');
    const show = () => {
      const q = inp.value.trim();
      if (!q) { drop.classList.remove('on'); drop.innerHTML = ''; return; }
      const rs = search(q);
      drop.innerHTML = rs.length
        ? rs.slice(0, 7).map(f => `<a href="#/b/${f.slug}"><img src="${IMG(hero(f))}" alt=""><span class="t"><b>${esc(f.title)}</b><small>${esc(f.brand)} · ${esc(area[f.area].name)}</small></span><span class="chips">${tagsFor(f, q)}</span></a>`).join('') +
          (rs.length > 7 ? `<button class="more" data-q="${esc(q)}">See all results</button>` : '')
        : `<p class="none">Nothing matches “${esc(q)}”. Try a pattern like “filters” or a brand like “Oura”.</p>`;
      drop.classList.add('on');
      drop.style.maxHeight = Math.max(160, innerHeight - drop.getBoundingClientRect().top - 20) + 'px';
    };
    drop.addEventListener('wheel', e => {
      e.preventDefault();
      drop.scrollTop += e.deltaY;
    }, { passive: false });
    closeDrop = () => drop.classList.remove('on');
    inp.addEventListener('input', show);

    // typed prompts in the idle state; they stop as soon as the field is focused
    const ghost = $('#ghost'), gt = $('.gt', ghost);
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const SOURCES = [G.principles.map(p => p.title), ALL_TAGS, G.areas.map(a => a.name)];
    const PROMPTS = Array.from({ length: 24 }, (_, i) => pick(SOURCES[i % 3]).toLowerCase());
    let gi = 0, gc = 0, gdir = 1, gtimer = null;
    const typeTick = () => {
      if (!document.contains(ghost)) return;
      const t = PROMPTS[gi];
      gc += gdir;
      gt.textContent = t.slice(0, gc);
      let wait = gdir > 0 ? 55 + Math.random() * 60 : 28;
      if (gdir > 0 && gc >= t.length) { gdir = -1; wait = 1700; }
      else if (gdir < 0 && gc <= 0) { gdir = 1; gi = (gi + 1) % PROMPTS.length; wait = 380; }
      gtimer = setTimeout(typeTick, wait);
    };
    const stopGhost = () => { clearTimeout(gtimer); gtimer = null; ghost.classList.add('off'); };
    const startGhost = () => {
      if (inp.value || gtimer || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (!inp.value && !gtimer) { gt.textContent = PROMPTS[0]; ghost.classList.remove('off'); }
        return;
      }
      ghost.classList.remove('off'); gc = 0; gdir = 1; gtimer = setTimeout(typeTick, 600);
    };
    inp.addEventListener('focus', stopGhost);
    inp.addEventListener('blur', () => { if (!inp.value) startGhost(); });
    startGhost();
    inp.addEventListener('focus', show);
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' && inp.value.trim()) openIndex(null, null, inp.value.trim());
      if (e.key === 'Escape') { inp.value = ''; show(); }
    });
    drop.addEventListener('click', e => { const m = e.target.closest('.more'); if (m) openIndex(null, null, m.dataset.q); });
    $$('.quick button', app).forEach(b => b.addEventListener('click', () => { inp.value = b.dataset.q; inp.focus(); show(); }));
  }
  document.addEventListener('click', e => { if (!e.target.closest('.finder, .quick')) closeDrop(); });
  document.addEventListener('click', e => { if (!e.target.closest('.dot')) $$('.dot.open').forEach(d => d.classList.toggle('open', false)); });

  /* ---------------- AREA ---------------- */
  function areaPage(code) {
    const a = area[code]; if (!a) return home();
    const fs = a.findings.map(s => bySlug[s]);
    const bs = [...new Set(fs.flatMap(f => f.brands))];
    const i = G.areas.indexOf(a);
    const prev = G.areas[i - 1], next = G.areas[i + 1];
    const concept = code === '02' ? 'brand' : code === '04' ? 'story' : null;
    app.innerHTML = `
    <div class="wrap">
      <header class="page-head">
        <div class="trail"><a href="#/">Experience areas</a><span>/</span><span>${esc(a.name)}</span></div>
        <h1>${esc(a.name)}</h1>
        <div class="ph-grid">
          <p class="lede">${esc(a.summary)}</p>
          <dl>
            <dt>Brands</dt><dd>${bs.length ? bs.map(b => `<a href="#/brand/${brandByName[b].slug}">${esc(b)}</a>`).join(', ') : 'Layout study'}</dd>
            ${concept ? `<dt>Concepts</dt><dd><a href="#/" data-jump="gallery" data-kind="${concept}">${concept === 'brand' ? 'Brand expression' : 'Storytelling'} explorations →</a></dd>` : ''}
          </dl>
        </div>
      </header>
      <div class="grid3">${fs.map(f => card(f, { takeaway: true })).join('')}</div>
      <nav class="pager">
        ${prev ? `<a href="#/area/${prev.code}"><span>Previous area</span><b>${esc(prev.name)}</b></a>` : '<span></span>'}
        ${next ? `<a href="#/area/${next.code}"><span>Next area</span><b>${esc(next.name)}</b></a>` : '<a href="#/"><span>Back to</span><b>All experience areas</b></a>'}
      </nav>
    </div>`;
  }

  /* ---------------- BRAND ---------------- */
  function brandPage(slug) {
    const b = brandBy[slug]; if (!b) return home();
    const fs = b.findings.map(s => bySlug[s]);
    const areas = [...new Set(fs.map(f => f.area))];
    const links = [];
    fs.forEach(f => f.links.forEach(([l, u]) => { if (u && !links.some(x => x[1] === u)) links.push([l, u]); }));
    app.innerHTML = `
    <div class="wrap">
      <header class="page-head brand-head">
        <div class="trail"><a href="#/" data-jump="brands">Brands referenced</a><span>/</span><span>${esc(b.name)}</span></div>
        <div class="bh-row">
          <div class="logo-lg">${logoBox(b)}</div>
          <div class="bh-info">
            <h1>${esc(b.name)}</h1>
            <dl>
              <dt>Appears in</dt><dd>${areas.map(c => `<a href="#/area/${c}">${esc(area[c].name)}</a>`).join(', ')}</dd>
              ${links.length ? `<dt>Sources</dt><dd class="src">${links.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join('')}</dd>` : ''}
            </dl>
          </div>
        </div>
      </header>
      <div class="grid3">${fs.map(f => card(f, { area: true, takeaway: true })).join('')}</div>
      <nav class="pager">
        <a href="#/" data-jump="brands"><span>Back to</span><b>All brands</b></a><span></span>
      </nav>
    </div>`;
  }

  /* ---------------- FINDING ---------------- */
  function findingPage(slug) {
    const f = bySlug[slug]; if (!f) return home();
    const a = area[f.area];
    const list = a.findings, i = list.indexOf(slug);
    const prev = bySlug[list[i - 1]], next = bySlug[list[i + 1]];
    const dotsFor = id => f.callouts.filter(c => c.img === id);
    const placed = new Set(f.callouts.map(c => c.n));
    const legendIn = ids => {
      const ns = new Set(f.callouts.filter(c => ids.includes(c.img)).map(c => c.n));
      return f.legend.filter(l => ns.has(l.n));
    };
    const orphan = f.legend.filter(l => !placed.has(l.n));
    const tipFor = n => { const l = f.legend.find(x => x.n === n); return l ? `<span class="tip" role="tooltip"><b>${esc(l.label)}</b>${l.desc ? esc(l.desc) : ''}</span>` : ''; };

    const shot = im => {
      const ds = dotsFor(im.id);
      const cap = im.cap ? `<figcaption><b>${esc(im.cap.title || im.cap.eyebrow)}</b>${esc(im.cap.line)}</figcaption>`
        : im.label ? `<figcaption>${esc(im.label)}</figcaption>` : '';
      return `<figure class="shot ${im.kind}" style="flex:${(im.W / im.H).toFixed(4)} 1 0">
        <div class="frame"><div class="inner">
          <img loading="lazy" src="${IMG(im.id)}" width="${im.W}" height="${im.H}" alt="" data-lb="${im.id}" data-lbt="${esc(f.brand)} · ${esc(f.title)}">
          ${ds.map((c, k) => `<button class="dot${c.x > .62 ? ' tl' : ''}${c.y > .7 ? ' tu' : ''}" data-n="${c.n}" style="left:${c.x * 100}%;top:${c.y * 100}%;--d:${.2 + k * .05}s" aria-label="Callout ${c.n}">${c.n}${tipFor(c.n)}</button>`).join('')}
        </div></div>${cap}</figure>`;
    };
    const groups = f.groups.map((g, gi) => {
      const ids = g.rows.flat().map(im => im.id);
      let lg = legendIn(ids);
      if (gi === f.groups.length - 1) lg = lg.concat(orphan);
      return `<section class="group">
        ${g.eyebrow ? `<div class="gcap"><h3>${esc(g.title || g.eyebrow)}</h3>${g.line ? `<p>${esc(g.line)}</p>` : ''}</div>` : ''}
        <div class="rowset">${g.rows.map(row => `
          ${row[0].sub ? `<div class="row-sub">${esc(row[0].sub)}</div>` : ''}
          <div class="irow irow-watch" style="width:${(row[0].rw * 100).toFixed(2)}%">${row.map(shot).join('')}</div>`).join('')}
        </div>
        ${lg.length ? `<ol class="legend">${lg.map(l => `<li data-n="${l.n}"><span class="k">${l.n}</span><span>${esc(l.label)}${l.desc ? `<small>${esc(l.desc)}</small>` : ''}</span></li>`).join('')}</ol>` : ''}
      </section>`;
    }).join('');

    const appLabel = f.sbn ? 'For Holland America' : 'For HAL and Seabourn';
    const more = list.filter(s => s !== slug).map(s => bySlug[s]);

    app.innerHTML = `
    <div class="wrap">
      <header class="f-head">
        <div class="trail"><a href="#/area/${a.code}">${esc(a.name)}</a><span>/</span><span>${esc(f.brand)}</span></div>
        <h1>${esc(f.title)}</h1>
        <div class="f-tags">
          ${f.problem ? `<a class="tag" href="#/index?by=problem&k=${f.problem}">${esc(prob[f.problem].title)}</a>` : ''}
          ${(f.tags || []).map(t => `<button class="chip" data-q="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
      </header>
      <div class="spread">
        <div class="copy">
          <section><h4>Why it works</h4><p class="why">${esc(f.why)}</p></section>
          <section><h4>${appLabel}</h4><p>${esc(f.hal)}</p></section>
          ${f.sbn ? `<section><h4>For Seabourn</h4><p>${esc(f.sbn)}</p></section>` : ''}
          ${f.principle ? `<section><h4>Principle</h4><p>${esc(prin[f.principle].title)}</p></section>` : ''}
          ${f.links.length ? `<section class="sources"><h4>Sources</h4>${f.links.map(([l, u]) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}<span>↗</span></a>` : `<span class="nolink">${esc(l)}</span>`).join('')}</section>` : ''}
          ${f.brands.length ? `<section><h4>Brand</h4><p class="brand-links">${f.brands.map(b => `<a href="#/brand/${brandByName[b].slug}">${esc(b)}</a>`).join(', ')}</p></section>` : ''}
        </div>
        <div class="media">
          ${f.callouts.length ? `<button class="dots-toggle" id="dotsToggle"><i></i><span>Hide callouts</span></button>` : ''}
          ${groups}
        </div>
      </div>
      ${f.seen.length ? `
      <section class="seen">
        <div class="bh"><h2>In the Concept Explorations</h2></div>
        <div class="mods">${f.seen.map(m => `<a class="mod" href="#/" data-jump="gallery" data-kind="${m.board ? 'brand' : 'story'}">
          <div class="pr"><img loading="lazy" src="${IMG(m.hal)}" alt=""><img loading="lazy" src="${IMG(m.sbn)}" alt=""></div>
          <span>${esc(m.kind)}</span></a>`).join('')}</div>
      </section>` : ''}
      ${more.length ? `<section class="related">
        <div class="bh"><h2>More in ${esc(a.name)}</h2><a href="#/area/${a.code}">View the area</a></div>
        <div class="grid4">${more.map(x => card(x, { tags: false })).join('')}</div>
      </section>` : ''}
      <nav class="pager">
        ${prev ? `<a href="#/b/${prev.slug}"><span>Previous</span><b>${esc(prev.title)}</b></a>` : `<a href="#/area/${a.code}"><span>Back to</span><b>${esc(a.name)}</b></a>`}
        ${next ? `<a href="#/b/${next.slug}"><span>Next</span><b>${esc(next.title)}</b></a>` : `<a href="#/area/${a.code}"><span>Back to</span><b>${esc(a.name)}</b></a>`}
      </nav>
    </div>`;

    // callout hover sync
    $$('.group', app).forEach(g => {
      const lg = $('.legend', g);
      const hot = n => {
        $$('.dot', g).forEach(d => d.classList.toggle('hot', d.dataset.n == n));
        $$('.irow', g).forEach(r => r.classList.toggle('has-hot', n != null));
        if (lg) { lg.classList.toggle('has-hot', n != null); $$('li', lg).forEach(li => li.classList.toggle('hot', li.dataset.n == n)); }
      };
      $$('.dot', g).forEach(d => {
        d.addEventListener('mouseenter', () => hot(d.dataset.n));
        d.addEventListener('mouseleave', () => { if (!d.classList.contains('open')) hot(null); });
        d.addEventListener('click', e => {
          e.stopPropagation();
          const was = d.classList.contains('open');
          $$('.dot.open', app).forEach(x => x.classList.remove('open'));
          d.classList.toggle('open', !was); hot(was ? null : d.dataset.n);
        });
      });
      lg && $$('li', lg).forEach(li => { li.addEventListener('mouseenter', () => hot(li.dataset.n)); li.addEventListener('mouseleave', () => hot(null)); });
    });
    const dt = $('#dotsToggle');
    const syncDt = () => dt && ($('span', dt).textContent = document.body.classList.contains('hide-dots') ? 'Show callouts' : 'Hide callouts');
    dt && dt.addEventListener('click', () => { document.body.classList.toggle('hide-dots'); syncDt(); });
    syncDt();
    $$('.f-tags .chip', app).forEach(b => b.addEventListener('click', () => openIndex(null, null, b.dataset.q)));
    requestAnimationFrame(fitTall);
  }

  /* tall captures (full-page screenshots) scroll inside a window */
  function fitTall() {
    const max = innerHeight * .82;
    $$('.irow', app).forEach(r => {
      const frames = $$('.frame', r);
      frames.forEach(fr => { fr.classList.remove('scroll'); fr.style.maxHeight = ''; $('.scroll-hint', fr)?.remove(); });
      frames.forEach(fr => {
        if (fr.getBoundingClientRect().height > innerHeight * .95) {
          fr.classList.add('scroll'); fr.style.maxHeight = max + 'px';
          fr.insertAdjacentHTML('beforeend', '<span class="scroll-hint">Scroll the capture</span>');
          fr.addEventListener('scroll', () => { const h = $('.scroll-hint', fr); if (h) h.style.opacity = fr.scrollTop > 40 ? 0 : 1; }, { passive: true });
        }
      });
    });
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fitTall, 200); });

  /* ---------------- INDEX / SEARCH OVERLAY ---------------- */
  const idx = $('#index');
  const state = { by: 'area', k: null, q: '' };
  const keysFor = by => {
    if (by === 'area') return G.areas.map(a => ({ k: a.code, t: a.name }));
    if (by === 'problem') return G.problems.map(p => ({ k: p.key, t: p.title }));
    return G.brands.map(b => ({ k: b.name, t: b.name }));
  };
  const match = (f, by, k) => !k ? true : by === 'area' ? f.area === k : by === 'problem' ? f.problem === k : f.brands.includes(k);
  function renderIndex() {
    $$('.tabs button', idx).forEach(b => b.setAttribute('aria-pressed', b.dataset.by === state.by));
    $('#keys').innerHTML = `<button data-k="" aria-pressed="${!state.k}">All benchmarks</button>` +
      keysFor(state.by).map(o => `<button data-k="${esc(o.k)}" aria-pressed="${state.k === o.k}">${esc(o.t)}</button>`).join('');
    const q = state.q.trim();
    const pool = q ? search(q) : F;
    const res = pool.filter(f => match(f, state.by, state.k));
    let head = q ? `Results for “${q}”` : 'All benchmarks', sub = '';
    if (state.k) {
      const name = state.by === 'area' ? area[state.k].name : state.by === 'problem' ? prob[state.k].title : state.k;
      head = q ? `${name}: “${q}”` : name;
      if (state.by === 'problem') sub = prob[state.k].desc;
      if (state.by === 'area') sub = area[state.k].summary;
    }
    $('#results').innerHTML = `<div class="sum"><h3>${esc(head)}</h3>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
      <div class="grid3">${res.map(f => card(f, { area: state.by !== 'area' || !state.k })).join('') || '<p class="none">No benchmarks match. Try a broader word, or clear the filter.</p>'}</div>`;
    $$('#results .fc').forEach(el => el.classList.add('in'));
    $$('#keys button').forEach(b => b.addEventListener('click', () => { state.k = b.dataset.k || null; renderIndex(); }));
  }
  const openIndex = (by, k, q) => {
    if (by) state.by = by; state.k = k || null;
    if (q != null) { state.q = q; $('#search').value = q; }
    renderIndex(); idx.classList.add('open'); idx.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    if (!by) setTimeout(() => $('#search').focus(), 50);
  };
  const closeIndex = () => { idx.classList.remove('open'); idx.setAttribute('aria-hidden', 'true'); document.documentElement.style.overflow = ''; };
  $('#openIndex').addEventListener('click', () => openIndex(null, null, null));
  $('#closeIndex').addEventListener('click', () => { closeIndex(); if (location.hash.startsWith('#/index')) history.replaceState(null, '', lastPage); });
  $$('.tabs button', idx).forEach(b => b.addEventListener('click', () => { state.by = b.dataset.by; state.k = null; renderIndex(); }));
  $('#search').addEventListener('input', e => { state.q = e.target.value; renderIndex(); });
  idx.addEventListener('click', e => { if (e.target.closest('.fc')) closeIndex(); });

  /* ---------------- LIGHTBOX ---------------- */
  const lb = $('#lb'); let lbList = [], lbI = 0;
  const lbShow = () => {
    const el = lbList[lbI];
    $('#lbTitle').textContent = el.dataset.lbt || '';
    $('#lbBody').innerHTML = `<div class="inner"><img src="${IMG(el.dataset.lb)}" alt=""></div>`;
    const g = el.dataset.gi != null ? GALLERY[+el.dataset.gi] : null;
    $('#lbFrom').innerHTML = g ? `Drawn from ${g.from.map(s => `<a href="#/b/${s}">${esc(bySlug[s].brand)}, ${esc(bySlug[s].title)}</a>`).join(' · ')}` : '';
    $('#lbPrev').style.visibility = lbI > 0 ? 'visible' : 'hidden';
    $('#lbNext').style.visibility = lbI < lbList.length - 1 ? 'visible' : 'hidden';
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-lb]');
    if (t && !e.target.closest('.dot')) {
      const scope = t.closest('.media') || t.closest('.gallery') || app;
      lbList = $$('[data-lb]', scope).filter(el => !el.closest('[hidden]'));
      lbI = Math.max(0, lbList.indexOf(t));
      lbShow(); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    }
    const j = e.target.closest('[data-jump]');
    if (j) {
      e.preventDefault();
      if (idx.classList.contains('open')) closeIndex();
      pendingJump = j.dataset.jump;
      if (j.dataset.kind) gstate.kind = j.dataset.kind;
      if (route() === 'home' && !j.dataset.kind) {
        const el = document.getElementById(pendingJump); pendingJump = null;
        if (el) requestAnimationFrame(() => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }));
      }
      else if (route() === 'home') { home(); observe(app); jump(); } else location.hash = '#/';
    }
  });
  const lbClose = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
  $('#lbClose').addEventListener('click', lbClose);
  $('#lbFrom').addEventListener('click', e => { if (e.target.closest('a')) lbClose(); });
  $('#lbPrev').addEventListener('click', () => { if (lbI > 0) { lbI--; lbShow(); } });
  $('#lbNext').addEventListener('click', () => { if (lbI < lbList.length - 1) { lbI++; lbShow(); } });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (lb.classList.contains('open')) lbClose(); else if (idx.classList.contains('open')) $('#closeIndex').click(); }
    if (lb.classList.contains('open')) { if (e.key === 'ArrowLeft') $('#lbPrev').click(); if (e.key === 'ArrowRight') $('#lbNext').click(); }
    if (e.key === '/' && !e.target.closest('input')) { e.preventDefault(); openIndex(null, null, null); }
  });

  /* ---------------- ROUTER ---------------- */
  let lastPage = '#/', pendingJump = null;
  const route = () => {
    const h = location.hash.replace(/^#\/?/, '');
    if (h.startsWith('index')) return 'index';
    if (h.startsWith('area/')) return 'area';
    if (h.startsWith('brand/')) return 'brand';
    if (h.startsWith('b/')) return 'b';
    return 'home';
  };
  const jump = () => {
    if (!pendingJump) return;
    const el = document.getElementById(pendingJump); pendingJump = null;
    if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 72, behavior: 'auto' });
  };
  function render() {
    const h = location.hash.replace(/^#\/?/, '');
    const r = route();
    if (r === 'index') {
      const p = new URLSearchParams(h.split('?')[1] || '');
      if (!app.innerHTML) home();
      openIndex(p.get('by') || 'area', p.get('k'), p.get('q'));
      return;
    }
    closeIndex();
    lastPage = location.hash || '#/';
    const seg = h.split('/')[1];
    if (r === 'area') areaPage(seg);
    else if (r === 'b') findingPage(seg);
    else if (r === 'brand') brandPage(seg);
    else home();
    if (r !== 'home') {
      app.insertAdjacentHTML('beforeend', FOOTER);
      hio && hio.disconnect();
      document.body.classList.remove('over-hero', 'is-home', 'nav-fill');
    }
    markNav(r === 'area' ? seg : r === 'b' ? bySlug[seg]?.area : null);
    scrollTo(0, 0);
    observe(app);
    if (pendingJump) requestAnimationFrame(jump);
    stageScroll();
    requestAnimationFrame(fitHero);
  }
  // home stage: area deck rises over the pinned hero; hero blurs, cards turn white once in place
  let stageTick = false;
  const stageScroll = () => {
    if (stageTick) return;
    stageTick = true;
    requestAnimationFrame(() => {
      stageTick = false;
      const stage = document.getElementById('stage'), areas = document.getElementById('areas');
      if (!stage || !areas) return;
      const vh = innerHeight, top = areas.getBoundingClientRect().top;
      // on phones the area section is shorter than the screen: pin only the hero's lower part behind it
      const hero = document.getElementById('hero'), A = areas.offsetHeight;
      hero.style.top = innerWidth <= 700 ? Math.min(0, A - hero.offsetHeight) + 'px' : '';
      const p = Math.min(1, Math.max(0, 1 - top / Math.min(vh, A)));
      stage.style.setProperty('--p', p.toFixed(3));
      stage.classList.toggle('settled', p > .82);
      stage.classList.toggle('rising', p > .35);
      const deckTop = document.getElementById('deck').getBoundingClientRect().top;
      document.body.classList.toggle('nav-fill', deckTop < 190);
    });
  };
  addEventListener('scroll', stageScroll, { passive: true });
  addEventListener('resize', stageScroll);

  // phones: size and place the ships into the space between the tag row and the bottom bar
  // (ships occupy roughly 31%-88% of the photo's height), so the whole hero fits one screen
  const fitHero = () => {
    const hero = document.getElementById('hero'), img = hero && hero.querySelector('.hero-img');
    if (!img) return;
    if (innerWidth > 700) { img.removeAttribute('style'); return; }
    const H = hero.clientHeight, bar = 84;
    const content = hero.querySelector('.quick').getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
    const avail = H - content - bar - 12;
    const ih = Math.max(220, Math.min(1.85 * innerWidth * 941 / 1672, avail / .6));
    const iw = ih * 1672 / 941;
    const gap = Math.max(10, (avail - .57 * ih) / 2);
    img.style.cssText = `top:${Math.round(content + gap - .31 * ih)}px;bottom:auto;width:${Math.round(iw)}px;right:${Math.round(-.025 * iw)}px;left:auto;height:auto`;
  };
  addEventListener('resize', fitHero);
  document.fonts && document.fonts.ready.then(fitHero);
  addEventListener('hashchange', render);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  render();
})();
