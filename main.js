/* =========================================================
   Ghulam Mustafa | Portfolio scripts
   ========================================================= */

// ---------- Personal settings (edit these) ----------
const CONFIG = {
  email: 'your.email@example.com',          // TODO: your real email
  github: 'https://github.com/YOUR-USERNAME', // TODO: your GitHub profile
  linkedin: 'https://www.linkedin.com/in/ghulam-mustafa01/',
  timezone: 'Asia/Karachi'
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Apply config to the page
$$('[data-email-text]').forEach(el => (el.textContent = CONFIG.email));
$$('#githubLink, .js-github').forEach(a => (a.href = CONFIG.github));
$('#year').textContent = new Date().getFullYear();

// ---------- Safe storage ----------
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }
};

// ---------- Theme ----------
const root = document.documentElement;
const savedTheme = store.get('theme');
if (savedTheme) root.dataset.theme = savedTheme; // dark is the default

function toggleTheme() {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  store.set('theme', root.dataset.theme);
  document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === 'light' ? '#f4f2ed' : '#0a0a0a';
  readColors();
}
$('#themeToggle').addEventListener('click', toggleTheme);

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---------- Preloader ----------
document.body.classList.add('is-loading');
(function runLoader() {
  const countEl = $('#loaderCount');
  const bar = $('#loaderBar');
  let n = 0;
  const finish = () => {
    const loader = $('#loader');
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 1100);
    document.body.classList.remove('is-loading');
    document.body.classList.add('loaded');
  };
  if (prefersReduced) { finish(); return; }
  const tick = setInterval(() => {
    n += Math.ceil(Math.random() * 9);
    if (n >= 100) { n = 100; clearInterval(tick); setTimeout(finish, 250); }
    countEl.textContent = n;
    bar.style.width = n + '%';
  }, 40);
})();

// ---------- Nav: scrolled state, hide on scroll down, active link ----------
const nav = $('#nav');
const progress = $('#progress');
const navAnchors = $$('#navLinks a');
const sections = navAnchors.map(a => $(a.getAttribute('href'))).filter(Boolean);
let lastY = 0;

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 30);
  nav.classList.toggle('hidden', y > lastY && y > 500 && !$('#navLinks').classList.contains('open'));
  lastY = y;

  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  let current = null;
  sections.forEach(sec => { if (y >= sec.offsetTop - window.innerHeight * 0.4) current = sec; });
  navAnchors.forEach(a => a.classList.toggle('active', current && a.getAttribute('href') === '#' + current.id));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const burger = $('#burger');
burger.addEventListener('click', () => {
  const open = $('#navLinks').classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
navAnchors.forEach(a => a.addEventListener('click', () => {
  $('#navLinks').classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}));

// ---------- Custom cursor + magnetic buttons ----------
if (finePointer && !prefersReduced) {
  const ring = $('#cursor');
  const dot = $('#cursorDot');
  let mx = -100, my = -100, rx = -100, ry = -100;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    document.body.classList.add('has-cursor');
  });
  document.addEventListener('mouseleave', () => document.body.classList.remove('has-cursor'));

  (function follow() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  })();

  document.addEventListener('mouseover', e => {
    if (e.target.closest('a, button, .work-card, summary, input[type="range"], label.f')) ring.classList.add('hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('a, button, .work-card, summary, input[type="range"], label.f')) ring.classList.remove('hover');
  });

  $$('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
      btn.style.transform = '';
      setTimeout(() => (btn.style.transition = ''), 600);
    });
  });
}

// ---------- Hero canvas: interactive dot field ----------
let colors = {};
function readColors() {
  const cs = getComputedStyle(root);
  colors.accent = cs.getPropertyValue('--accent').trim();
  colors.text = cs.getPropertyValue('--text').trim();
}
readColors();

(function heroCanvas() {
  const canvas = $('#heroCanvas');
  const ctx = canvas.getContext('2d');
  const GAP = 30;
  let w, h, dots = [], dpr, running = true, t = 0;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = GAP / 2; y < h; y += GAP) {
      for (let x = GAP / 2; x < w; x += GAP) dots.push({ x, y });
    }
  }

  function hexToRgb(hex) {
    const v = hex.replace('#', '');
    const full = v.length === 3 ? v.split('').map(c => c + c).join('') : v;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function draw() {
    if (!running) return;
    t += 0.012;
    ctx.clearRect(0, 0, w, h);
    const [ar, ag, ab] = hexToRgb(colors.accent || '#d4ff3f');
    const [tr, tg, tb] = hexToRgb(colors.text || '#f2f0eb');
    const R = 170;

    for (const d of dots) {
      const dx = d.x - mouse.x, dy = d.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const wave = (Math.sin(d.x * 0.008 + t) + Math.cos(d.y * 0.01 + t * 0.8)) * 0.5;
      let x = d.x, y = d.y, size = 1, alpha = 0.12 + wave * 0.06;
      let col = `rgba(${tr},${tg},${tb},`;

      if (dist < R) {
        const f = 1 - dist / R;
        const push = f * f * 22;
        x += (dx / (dist || 1)) * push;
        y += (dy / (dist || 1)) * push;
        size = 1 + f * 2.2;
        alpha = 0.25 + f * 0.75;
        col = `rgba(${ar},${ag},${ab},`;
      }
      ctx.fillStyle = col + Math.max(alpha, 0.04) + ')';
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!prefersReduced) requestAnimationFrame(draw);
  }

  const hero = $('.hero');
  hero.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
  hero.addEventListener('touchmove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.touches[0].clientX - r.left; mouse.y = e.touches[0].clientY - r.top;
  }, { passive: true });

  new IntersectionObserver(([entry]) => {
    const was = running;
    running = entry.isIntersecting;
    if (running && !was) draw();
  }).observe(hero);

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (prefersReduced) draw(); }, 150); });
  resize();
  draw();
})();

// ---------- Rotating hero word ----------
(function rotator() {
  const el = $('#rotator');
  const words = ['sell.', 'convert.', 'load fast.', 'scale.'];
  let i = 0;
  if (prefersReduced) return;
  setInterval(() => {
    el.classList.add('out');
    setTimeout(() => {
      i = (i + 1) % words.length;
      el.textContent = words[i];
      el.classList.remove('out');
    }, 400);
  }, 2600);
})();

// ---------- Split headings into words ----------
$$('.split').forEach(el => {
  let i = 0;
  const wrapWords = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span');
          w.className = 'w';
          const inner = document.createElement('span');
          inner.textContent = part;
          inner.style.setProperty('--i', i++);
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        wrapWords(child);
      }
    });
  };
  wrapWords(el);
});

// ---------- Reveal on scroll + counters ----------
function countUp(el) {
  const target = +el.dataset.count;
  const dur = 1400;
  const start = performance.now();
  (function step(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
    const idx = Math.max(0, siblings.indexOf(el));
    el.style.transitionDelay = (idx % 4) * 0.08 + 's';
    el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
    revealObs.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal, .split').forEach(el => revealObs.observe(el));

// ---------- Spotlight effect on bento tiles ----------
$$('.tile').forEach(tile => {
  tile.addEventListener('mousemove', e => {
    const r = tile.getBoundingClientRect();
    tile.style.setProperty('--mx', e.clientX - r.left + 'px');
    tile.style.setProperty('--my', e.clientY - r.top + 'px');
  });
});

// ---------- Live Karachi clock ----------
(function clock() {
  const el = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: CONFIG.timezone });
  const tick = () => (el.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 1000);
})();

// ---------- Project filters ----------
$$('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const f = btn.dataset.filter;
    $$('.work-card').forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('is-hidden', !show);
      if (show) { card.classList.remove('in'); requestAnimationFrame(() => card.classList.add('in')); }
    });
  });
});

// ---------- Case study modal ----------
const PROJECTS = {
  popwise: {
    tag: 'My product · Shopify app',
    title: 'PopWise',
    summary: 'A Shopify app I designed and built myself, getting ready for launch on the Shopify App Store.',
    problem: 'Pop-ups are one of the easiest ways for a store to collect leads and promote offers, but most pop-up apps feel spammy, slow the store down, or need a lot of setup.',
    approach: 'I built PopWise from scratch as a full Shopify app: the merchant-facing admin, the storefront logic that decides when to show each pop-up, and the integration with the store theme.',
    result: 'The app is built and being prepared for the Shopify App Store. It is my first product made for other merchants, rather than for a single client.',
    stack: ['Shopify app', 'Shopify APIs', 'JavaScript']
  },
  amort: {
    tag: 'My product · Live',
    title: 'AmortizationCalculator.pro',
    summary: 'A free online loan calculator that I designed, built and grow myself.',
    problem: 'Most loan calculators are slow, packed with ads, or hide the full payment schedule. People just want a clear answer about what a loan will really cost them.',
    approach: 'I built a fast, clean calculator that shows the monthly payment, total interest and a full month-by-month schedule. I also handle SEO, backlink outreach and partnership enquiries.',
    result: 'The site is live and growing. Running it taught me how products work beyond the code: search, content and marketing too.',
    stack: ['JavaScript', 'HTML/CSS', 'SEO', 'Outreach'],
    link: 'https://amortizationcalculator.pro'
  },
  hyva: {
    tag: 'CRO & UX audit · Client',
    title: 'Hyva Wellness',
    summary: 'A conversion and UX audit for a Shopify brand selling a zero-sugar drink mix for pregnancy nausea.',
    problem: 'For a product like this, trust is everything. Shoppers need to feel safe before they buy, and the store had to make that case quickly, especially on mobile.',
    approach: 'I went through the whole buying journey (navigation, product page, trust signals, mobile layout and checkout) and compared it with competing brands. Every finding came with a concrete fix.',
    result: 'A prioritised action plan, with quick wins first, that the brand can hand straight to a developer.',
    stack: ['CRO', 'UX audit', 'Mobile', 'Competitor research'],
    link: 'https://hyvawellness.com'
  },
  stratos: {
    tag: 'CRO & UX audit · Client',
    title: 'Stratos Wellness',
    summary: 'A full-funnel conversion audit for a Shopify wellness store.',
    problem: 'The store was getting visitors, but too many left before checkout, and the team did not know which problems to fix first.',
    approach: 'I reviewed every step from landing to checkout: product page clarity, trust signals, mobile experience and checkout friction, then ranked each issue by impact and effort.',
    result: 'A clear roadmap of conversion fixes, ordered so the team could start with the changes that matter most.',
    stack: ['CRO', 'UX', 'Funnel analysis', 'Reporting']
  },
  slider: {
    tag: 'Shopify development · Client',
    title: 'Variant-aware product slider',
    summary: 'A custom product page section rebuilt from a static grid into an interactive slider.',
    problem: 'The product page showed all images in a static grid. On mobile it ran very long, and the images did not update when a shopper picked a different variant.',
    approach: 'I rebuilt it step by step: a two-up layout with arrow navigation, then variant switching. Liquid outputs the product data as JSON, and lightweight vanilla JavaScript handles the interaction, with no heavy libraries.',
    result: 'A cleaner, faster product gallery that always shows the variant the shopper selected, and that the merchant can still manage from the theme editor.',
    stack: ['Liquid', 'JSON', 'Vanilla JS', 'CSS']
  },
  b2b: {
    tag: 'Shopify B2B · Client',
    title: 'Gated wholesale storefront',
    summary: 'A login-protected wholesale store with separate brand areas.',
    problem: 'A wholesale business wanted different buyers to see different brands and products, while keeping the catalogue hidden from the public.',
    approach: 'I scoped a storefront with landing pages for each brand, login walls and customer tagging, so access is controlled by the account a buyer logs in with. I also put together the pricing structure for each stage of the project.',
    result: 'A clear technical scope and phased pricing for a private B2B store, built on Shopify instead of a costly custom platform.',
    stack: ['Shopify', 'Locksmith', 'Customer tags', 'Scoping']
  },
  dealposts: {
    tag: 'Automation · Client',
    title: 'Automated deal-post images',
    summary: 'A tool that creates branded social media graphics for product deals automatically.',
    problem: 'The client was designing a new image by hand every time a product went on sale, which was slow and gave inconsistent results.',
    approach: 'I designed a tool that reads product and deal data from Shopify metafields and renders a branded image on the server with Supabase Edge Functions, so no design work is needed.',
    result: 'A full technical spec for an automated flow: a deal goes live, and a consistent, on-brand image is ready to post.',
    stack: ['Supabase', 'Edge Functions', 'Shopify metafields', 'Image rendering']
  }
};

const modal = $('#modal');
let lastFocus = null;

function openModal(id) {
  const p = PROJECTS[id];
  if (!p) return;
  lastFocus = document.activeElement;
  $('#mTag').textContent = p.tag;
  $('#mTitle').textContent = p.title;
  $('#mSummary').textContent = p.summary;
  $('#mProblem').textContent = p.problem;
  $('#mApproach').textContent = p.approach;
  $('#mResult').textContent = p.result;
  $('#mStack').innerHTML = p.stack.map(s => `<span>${s}</span>`).join('');
  const link = $('#mLink');
  if (p.link) { link.href = p.link; link.hidden = false; } else link.hidden = true;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.modal-close').focus();
}
function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = '';
  if (lastFocus) lastFocus.focus();
}
$$('.work-card').forEach(card => {
  card.addEventListener('click', () => openModal(card.dataset.id));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card.dataset.id); } });
});
$$('[data-close]').forEach(el => el.addEventListener('click', closeModal));

// ---------- Amortization calculator ----------
(function calculator() {
  const iA = $('#iAmount'), iR = $('#iRate'), iY = $('#iYears');
  const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money0 = n => '$' + Math.round(n).toLocaleString('en-US');
  const svg = $('#calcChart');
  const W = 600, H = 320, PAD = 8;

  function setFill(input) {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty('--fill', p + '%');
  }

  function update() {
    const P = +iA.value, annual = +iR.value, years = +iY.value;
    [iA, iR, iY].forEach(setFill);
    $('#oAmount').textContent = money0(P);
    $('#oRate').textContent = annual.toFixed(2) + '%';
    $('#oYears').textContent = years + (years === 1 ? ' year' : ' years');

    const r = annual / 100 / 12, n = years * 12;
    const pay = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));

    // build yearly points
    let bal = P, cumInt = 0;
    const balPts = [[0, P]], intPts = [[0, 0]];
    for (let i = 1; i <= n; i++) {
      const interest = bal * r;
      cumInt += interest;
      bal = Math.max(0, bal - (pay - interest));
      if (i % 12 === 0 || i === n) { balPts.push([i, bal]); intPts.push([i, cumInt]); }
    }
    const total = pay * n, totalInt = total - P;
    $('#rMonthly').textContent = money(pay);
    $('#rInterest').textContent = money0(totalInt);
    $('#rTotal').textContent = money0(total);

    const maxY = Math.max(P, cumInt) * 1.05;
    const X = m => PAD + (m / n) * (W - PAD * 2);
    const Y = v => H - PAD - (v / maxY) * (H - PAD * 2);
    const line = pts => pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
    const balLine = line(balPts), intLine = line(intPts);

    let grid = '';
    for (let g = 1; g <= 3; g++) {
      const y = PAD + ((H - PAD * 2) / 4) * g;
      grid += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 5"/>`;
    }

    svg.innerHTML = `
      <defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/>
        <stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      ${grid}
      <path d="${balLine} L ${X(n)} ${H - PAD} L ${X(0)} ${H - PAD} Z" fill="url(#cg)"/>
      <path d="${balLine}" fill="none" stroke="var(--accent)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      <path d="${intLine}" fill="none" stroke="var(--text)" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 6" vector-effect="non-scaling-stroke"/>
    `;

    const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => `<span>Yr ${Math.round(years * f)}</span>`).join('');
    $('#chartAxis').innerHTML = ticks;

    const pp = (P / total) * 100;
    $('#barPrincipal').style.width = pp + '%';
    $('#barInterest').style.width = 100 - pp + '%';
    $('#pctPrincipal').textContent = `Principal ${pp.toFixed(0)}%`;
    $('#pctInterest').textContent = `Interest ${(100 - pp).toFixed(0)}%`;
  }
  [iA, iR, iY].forEach(i => i.addEventListener('input', update));
  update();
})();

// ---------- Footer name: scale to fit the width exactly ----------
(function fitFooter() {
  const el = $('#footerBig');
  const fit = () => {
    const box = el.parentElement.clientWidth;
    el.style.fontSize = '100px';
    const w = el.scrollWidth;
    el.style.fontSize = Math.floor((100 * box / w) * 0.99) + 'px';
  };
  fit();
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

// ---------- Copy email ----------
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(CONFIG.email);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = CONFIG.email; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove();
  }
  const label = $('#copyLabel');
  label.textContent = 'Copied ✓';
  setTimeout(() => (label.textContent = 'Copy'), 1800);
  toast('Email copied to clipboard');
}
$('#copyEmail').addEventListener('click', copyEmail);

// ---------- Contact form ----------
$$('.pill').forEach(p => p.addEventListener('click', () => {
  $$('.pill').forEach(x => x.classList.remove('is-on'));
  p.classList.add('is-on');
}));

$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#fName'), email = $('#fEmail'), msg = $('#fMsg');
  const status = $('#formStatus');
  let ok = true;
  [name, email, msg].forEach(f => {
    const bad = !f.value.trim() || (f === email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
    f.parentElement.classList.toggle('err', bad);
    if (bad) ok = false;
  });
  if (!ok) {
    status.textContent = 'Please fill in every field with a valid email.';
    status.className = 'form-status small bad';
    return;
  }
  const type = $('.pill.is-on').textContent;
  const subject = encodeURIComponent(`[${type}] Project enquiry from ${name.value.trim()}`);
  const body = encodeURIComponent(`${msg.value.trim()}\n\nFrom: ${name.value.trim()} (${email.value.trim()})\nType: ${type}`);
  window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
  status.textContent = 'Thanks! Your email app is opening with the message ready to send.';
  status.className = 'form-status small ok';
  e.target.reset();
});

// ---------- Command palette (Ctrl/Cmd + K) ----------
const palette = $('#palette');
const pInput = $('#paletteInput');
const pList = $('#paletteList');
const go = sel => () => $(sel).scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
const COMMANDS = [
  { label: 'Go to About', hint: 'section', run: go('#about') },
  { label: 'Go to Services', hint: 'section', run: go('#services') },
  { label: 'Go to Selected work', hint: 'section', run: go('#work') },
  { label: 'Try the live calculator demo', hint: 'section', run: go('#demo') },
  { label: 'Visit Hyva Wellness', hint: 'link', run: () => window.open('https://hyvawellness.com', '_blank', 'noopener') },
  { label: 'Go to Experience', hint: 'section', run: go('#experience') },
  { label: 'Contact me', hint: 'section', run: go('#contact') },
  { label: 'Toggle light / dark theme', hint: 'action', run: toggleTheme },
  { label: 'Copy my email address', hint: 'action', run: copyEmail },
  { label: 'Open LinkedIn', hint: 'link', run: () => window.open(CONFIG.linkedin, '_blank', 'noopener') },
  { label: 'Open GitHub', hint: 'link', run: () => window.open(CONFIG.github, '_blank', 'noopener') },
  ...Object.entries(PROJECTS).map(([id, p]) => ({ label: 'Case study: ' + p.title, hint: 'project', run: () => openModal(id) }))
];
let filtered = COMMANDS, sel = 0;

function renderPalette() {
  const q = pInput.value.trim().toLowerCase();
  filtered = COMMANDS.filter(c => c.label.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(filtered.length - 1, 0));
  pList.innerHTML = filtered.length
    ? filtered.map((c, i) => `<li role="option" data-i="${i}" class="${i === sel ? 'sel' : ''}" aria-selected="${i === sel}"><span>${c.label}</span><span class="mono">${c.hint}</span></li>`).join('')
    : '<li class="empty">No results</li>';
  const active = pList.querySelector('.sel');
  if (active) active.scrollIntoView({ block: 'nearest' });
}
function openPalette() {
  palette.hidden = false;
  pInput.value = ''; sel = 0;
  renderPalette();
  setTimeout(() => pInput.focus(), 20);
}
function closePalette() { palette.hidden = true; }
function runSelected(i = sel) {
  const c = filtered[i];
  if (!c) return;
  closePalette();
  setTimeout(c.run, 60);
}

$('#openPalette').addEventListener('click', openPalette);
$$('[data-pclose]').forEach(el => el.addEventListener('click', closePalette));
pInput.addEventListener('input', () => { sel = 0; renderPalette(); });
pList.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) runSelected(+li.dataset.i); });
pList.addEventListener('mousemove', e => {
  const li = e.target.closest('li[data-i]');
  if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; renderPalette(); }
});

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    palette.hidden ? openPalette() : closePalette();
    return;
  }
  if (!palette.hidden) {
    if (e.key === 'Escape') closePalette();
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(filtered.length, 1); renderPalette(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(filtered.length, 1); renderPalette(); }
    else if (e.key === 'Enter') { e.preventDefault(); runSelected(); }
    return;
  }
  if (!modal.hidden && e.key === 'Escape') closeModal();
});

// Show Ctrl instead of ⌘ on non-Mac systems
if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
  $('#openPalette .mono').textContent = 'Ctrl K';
}

// Friendly console message for anyone inspecting the code
console.log('%cHi there 👋', 'font-size:20px;font-weight:bold');
console.log('Designed & hand-coded by Ghulam Mustafa. Press Ctrl/⌘ + K to explore.');
