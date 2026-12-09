// PowerSense public site: floor-plan simulator, language toggle, line figure.
const T = (k, fb) => (window.PS_I18N && window.PS_I18N.t(k)) || fb;

// Change this one line when the Instagram handle is confirmed (without the @).
const INSTAGRAM = 'powersense'; // PLACEHOLDER

const CIRCUITS = {
  lights: {
    rooms: ['bed', 'bath', 'kit', 'store', 'toilet', 'lobby', 'fam', 'maj'],
    ids: 'GF-LGT-001 … GF-LGT-008',
    fault: 'sim.f.lights',
    fb: ['Lights circuit: low power factor', 'Measured 0.42, limit 0.50, while the lights were on. A failing driver or fitting is a likely place to start.'],
  },
  sockets: {
    rooms: ['bed', 'bath', 'kit', 'lobby', 'fam', 'maj'],
    ids: 'GF-SKT-001 … GF-SKT-007 · GF-WH-001',
    fault: 'sim.f.sockets',
    fb: ['Sockets and water heater: overload', 'Measured 21.4 A on a 20 A breaker for 3 minutes. The water heater and a kettle were on together.'],
  },
  ac: {
    rooms: ['bed', 'lobby', 'fam', 'maj'],
    ids: 'GF-AC-001 · GF-AC-002 · GF-AC-003',
    fault: 'sim.f.ac',
    fb: ['AC circuit: overcurrent', 'Measured 27.5 A on a 25 A breaker. All three AC units started at the same time in the afternoon heat.'],
  },
};

const plan = document.getElementById('plan');
const alertBox = document.getElementById('alert');
const buttons = [...document.querySelectorAll('.brk')];
let active = null;
let touched = false;

function renderAlert() {
  if (!active) {
    alertBox.classList.remove('on');
    alertBox.innerHTML = `<p class="alert-idle">${T('sim.idle', 'All three circuits are healthy. Tap one above.')}</p>`;
    return;
  }
  const c = CIRCUITS[active];
  const [title, body] = [T(c.fault + '.t', c.fb[0]), T(c.fault + '.b', c.fb[1])];
  alertBox.classList.add('on');
  alertBox.innerHTML = `<p class="at">${title}</p><p>${body}</p><p class="ids" dir="ltr">${c.ids}</p>`;
}

function setFault(name) {
  active = active === name ? null : name;
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === active)));
  plan.classList.toggle('faulted', !!active);
  plan.querySelectorAll('.wire').forEach((w) => w.classList.toggle('bad', w.dataset.c === active));
  const hot = active ? CIRCUITS[active].rooms : [];
  plan.querySelectorAll('.rooms rect').forEach((r) => r.classList.toggle('hot', hot.includes(r.id.slice(2))));
  renderAlert();
}

buttons.forEach((b) => b.addEventListener('click', () => { touched = true; setFault(b.dataset.c); }));
// One orchestrated moment: after a short pause the AC circuit trips once, unless the visitor already tapped.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setTimeout(() => { if (!touched && !active) setFault('ac'); }, 2200);
}

// Instagram link
const ig = document.getElementById('ig');
document.getElementById('ig-handle').textContent = '@' + INSTAGRAM;
ig.href = 'https://www.instagram.com/' + INSTAGRAM + '/';

// Language toggle
const langBtn = document.getElementById('lang');
function applyLang(lang) {
  window.PS_I18N.apply(lang);
  langBtn.innerHTML = lang === 'ar' ? '<span lang="en">English</span>' : '<span lang="ar">العربية</span>';
  langBtn.setAttribute('aria-label', lang === 'ar' ? 'Switch language to English' : 'Switch language to Arabic');
  try { localStorage.setItem('ps.lang', lang); } catch {}
  renderAlert();
}
langBtn.addEventListener('click', () => applyLang(document.documentElement.lang === 'ar' ? 'en' : 'ar'));
let start = 'en';
try { start = new URLSearchParams(location.search).get('lang') || localStorage.getItem('ps.lang') || 'en'; } catch {}
if (start === 'ar') applyLang('ar');

// Line figure of a plug next to the device drawing (desktop and tablets only; it answers the pointer).
const hl = document.getElementById('hl-plug');
if (hl && matchMedia('(min-width: 700px) and (pointer: fine)').matches) {
  import('./hairline.js').then(({ plug }) => {
    plug(hl, { theme: 'light', play: true, intensity: 0.6, label: 'Line drawing of a plug moving towards a wall socket' });
  }).catch(() => hl.remove());
} else if (hl) { hl.remove(); }
