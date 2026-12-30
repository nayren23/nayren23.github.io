const root = document.documentElement;
const fr = root.lang === 'fr';
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
const theme = byId<HTMLButtonElement>('theme-toggle');
theme?.addEventListener('click', () => {
  const dark = root.classList.toggle('dark');
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* preference storage unavailable */ }
  theme.setAttribute('aria-pressed', String(!dark));
});
theme?.setAttribute('aria-pressed', String(!root.classList.contains('dark')));

const mobile = byId('mobile-menu');
const menu = byId<HTMLButtonElement>('mobile-menu-btn');
function closeMenu(restoreFocus = false) {
  const wasOpen = mobile && !mobile.classList.contains('hidden');
  mobile?.classList.add('hidden');
  menu?.setAttribute('aria-expanded', 'false');
  if (restoreFocus && wasOpen) menu?.focus();
}
menu?.addEventListener('click', () => {
  const hidden = mobile?.classList.toggle('hidden');
  menu.setAttribute('aria-expanded', String(!hidden));
});
mobile?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu()));

const langLink = byId<HTMLAnchorElement>('lang-toggle');
langLink?.addEventListener('click', () => { if (location.hash) langLink.hash = location.hash; });

// Reveal is progressive enhancement: content remains visible without JavaScript.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  root.classList.add('js-reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.06 });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}

const timeFormatter = new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
  timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit'
});
const zoneFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', timeZoneName: 'shortOffset' });
const clockElement = byId('live-clock');
const footerYear = byId('footer-year');
const zone = byId('paris-timezone');
function updateFooterYear(now = new Date()) {
  const year = String(now.getFullYear());
  if (footerYear && footerYear.textContent !== year) footerYear.textContent = year;
}
function clock() {
  const now = new Date();
  updateFooterYear(now);
  if (!clockElement) return;
  clockElement.textContent = timeFormatter.format(now) + ' (Paris)';
  if (zone) {
    const offset = zoneFormatter.formatToParts(now).find(p => p.type === 'timeZoneName')?.value ?? 'Europe/Paris';
    if (zone.textContent !== offset) zone.textContent = offset;
  }
}
let clockVisible = !('IntersectionObserver' in window);
let clockTimer: ReturnType<typeof setInterval> | undefined;
function updateClockSchedule() {
  if (clockTimer !== undefined) clearInterval(clockTimer);
  if (!document.hidden) {
    clock();
    // The second-by-second update is useful only while the clock is in view.
    if (clockElement && clockVisible) clockTimer = setInterval(clock, 1000);
  }
}
if (clockElement && 'IntersectionObserver' in window) {
  const clockObserver = new IntersectionObserver(([entry]) => {
    clockVisible = entry.isIntersecting;
    updateClockSchedule();
  });
  clockObserver.observe(clockElement);
}
updateClockSchedule();
document.addEventListener('visibilitychange', updateClockSchedule);
// Keep the footer current even if the clock is offscreen at the year rollover.
setInterval(updateFooterYear, 60_000);

const tabs = document.querySelectorAll<HTMLButtonElement>('.tab-btn');
const panes = document.querySelectorAll<HTMLElement>('.tab-content');
tabs.forEach(button => button.addEventListener('click', () => {
  tabs.forEach(tab => {
    const active = tab === button;
    tab.setAttribute('aria-pressed', String(active));
    tab.classList.toggle('bg-white', active);
    tab.classList.toggle('dark:bg-zinc-800', active);
    tab.classList.toggle('text-zinc-900', active);
    tab.classList.toggle('dark:text-white', active);
    tab.classList.toggle('shadow-sm', active);
    tab.classList.toggle('text-zinc-600', !active);
    tab.classList.toggle('dark:text-zinc-400', !active);
  });
  panes.forEach(pane => pane.classList.toggle('hidden', pane.id !== 'tab-' + button.dataset.tab));
}));

const cards = document.querySelectorAll<HTMLElement>('.project-card');
const filters = document.querySelectorAll<HTMLButtonElement>('.filter-btn');
filters.forEach(filter => filter.addEventListener('click', () => {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
  const selected = filter.dataset.filter ?? 'all';
  let count = 0;
  cards.forEach(card => {
    const categories = card.dataset.category?.split(' ') ?? [];
    card.hidden = selected !== 'all' && !categories.includes(selected);
    if (!card.hidden) count++;
  });
  setText('project-filter-status', fr ? `${count} projet(s) affiché(s)` : `${count} project(s) displayed`);
}));

const projectModal = byId<HTMLDialogElement>('project-modal');
const cvModal = byId<HTMLDialogElement>('cv-modal');
let activeModal: HTMLDialogElement | null = null;
let returnFocus: HTMLElement | null = null;
function showModal(modal: HTMLDialogElement | null, trigger: HTMLElement) {
  if (!modal || modal.open) return;
  returnFocus = trigger;
  activeModal = modal;
  modal.showModal();
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  activeModal?.close();
}
function onModalClosed() {
  document.body.style.overflow = '';
  activeModal = null;
  returnFocus?.focus();
  returnFocus = null;
}
function setText(id: string, value: string | undefined) {
  const element = byId(id);
  if (element) element.textContent = value ?? '';
}
function openProject(card: HTMLElement, trigger: HTMLButtonElement) {
  setText('modal-title', card.dataset.projectTitle);
  setText('modal-meta', card.dataset.projectMeta);
  setText('modal-desc', card.dataset.projectDesc);
  setText('modal-contribution', card.dataset.projectContribution);
  const projectLink = byId<HTMLAnchorElement>('modal-project-link');
  if (projectLink) {
    const url = card.dataset.projectUrl;
    if (url) {
      projectLink.href = url;
      projectLink.classList.remove('hidden');
      projectLink.classList.add('inline-flex');
    } else {
      projectLink.removeAttribute('href');
      projectLink.classList.remove('inline-flex');
      projectLink.classList.add('hidden');
    }
  }
  const stack = byId('modal-stack');
  if (stack) {
    stack.replaceChildren();
    for (const item of JSON.parse(card.dataset.projectStack ?? '[]') as string[]) {
      const badge = document.createElement('span');
      badge.className = 'px-2.5 py-1 rounded-md text-xs font-mono bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10';
      badge.textContent = item;
      stack.appendChild(badge);
    }
  }
  showModal(projectModal, trigger);
}
cards.forEach(card => {
  const trigger = card.querySelector<HTMLButtonElement>('.project-trigger');
  trigger?.addEventListener('click', () => openProject(card, trigger));
});
byId('close-project-modal')?.addEventListener('click', closeModal);
byId('close-cv-modal')?.addEventListener('click', closeModal);
byId('open-cv-btn')?.addEventListener('click', event => showModal(cvModal, event.currentTarget as HTMLElement));
byId('cv-journey')?.addEventListener('click', () => {
  const journey = byId('parcours');
  if (journey) {
    journey.setAttribute('tabindex', '-1');
    returnFocus = journey;
  }
  closeModal();
});
[projectModal, cvModal].forEach(modal => {
  modal?.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  modal?.addEventListener('close', onModalClosed);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !activeModal) closeMenu(true);
});

const email = 'rayanchouchane23@gmail.com';
const copy = byId('copy-email-btn');
copy?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email);
    setText('copy-label', fr ? 'Copié !' : 'Copied!');
    setTimeout(() => setText('copy-label', fr ? "Copier l'e-mail" : 'Copy email'), 2000);
  } catch {
    setText('copy-label', fr ? 'Copier manuellement' : 'Copy manually');
  }
});
const form = byId<HTMLFormElement>('contact-form');
form?.addEventListener('submit', event => {
  event.preventDefault();
  const name = byId<HTMLInputElement>('name')?.value ?? '';
  const sender = byId<HTMLInputElement>('email')?.value ?? '';
  const message = byId<HTMLTextAreaElement>('message')?.value ?? '';
  window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Portfolio - ' + name) + '&body=' + encodeURIComponent(message + '\n\n' + name + ' (' + sender + ')');
});
