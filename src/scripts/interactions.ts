import { createIcons, ArrowDownRight, ArrowUpRight, Check, CheckCircle2, Cloud, Copy, Download, ExternalLink, FileDown, FileText, Github, HeartHandshake, Linkedin, Mail, MapPin, Menu, Moon, Send, ShieldCheck, Sun, X, Workflow, GitBranch, Network, Database } from 'lucide';

const icons = { ArrowDownRight, ArrowUpRight, Check, CheckCircle2, Cloud, Copy, Download, ExternalLink, FileDown, FileText, Github, HeartHandshake, Linkedin, Mail, MapPin, Menu, Moon, Send, ShieldCheck, Sun, X, Workflow, GitBranch, Network, Database };
createIcons({ icons, attrs: { 'aria-hidden': 'true' } });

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
function closeMenu() {
  mobile?.classList.add('hidden');
  menu?.setAttribute('aria-expanded', 'false');
}
menu?.addEventListener('click', () => {
  const hidden = mobile?.classList.toggle('hidden');
  menu.setAttribute('aria-expanded', String(!hidden));
});
mobile?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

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

function clock() {
  const element = byId('live-clock');
  if (!element) return;
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit' };
  element.textContent = now.toLocaleTimeString(fr ? 'fr-FR' : 'en-GB', options) + ' (Paris)';
  const zone = byId('paris-timezone');
  if (zone) zone.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', timeZoneName: 'shortOffset' }).formatToParts(now).find(p => p.type === 'timeZoneName')?.value ?? 'Europe/Paris';
}
clock();
setInterval(clock, 1000);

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
  cards.forEach(card => { card.hidden = filter.dataset.filter !== 'all' && card.dataset.category !== filter.dataset.filter; });
}));

const projectModal = byId('project-modal');
const cvModal = byId('cv-modal');
let activeModal: HTMLElement | null = null;
let returnFocus: HTMLElement | null = null;
function showModal(modal: HTMLElement | null, trigger: HTMLElement) {
  if (!modal) return;
  returnFocus = trigger;
  activeModal = modal;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  modal.querySelector<HTMLElement>('button')?.focus();
}
function closeModal() {
  if (!activeModal) return;
  activeModal.classList.add('hidden');
  activeModal.classList.remove('flex');
  document.body.style.overflow = '';
  activeModal = null;
  returnFocus?.focus();
  returnFocus = null;
}
function setText(id: string, value: string | undefined) {
  const element = byId(id);
  if (element) element.textContent = value ?? '';
}
function openProject(card: HTMLElement) {
  setText('modal-title', card.dataset.projectTitle);
  setText('modal-meta', card.dataset.projectMeta);
  setText('modal-desc', card.dataset.projectDesc);
  setText('modal-contribution', card.dataset.projectContribution);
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
  showModal(projectModal, card);
}
cards.forEach(card => {
  card.addEventListener('click', () => openProject(card));
  card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProject(card); } });
});
byId('close-project-modal')?.addEventListener('click', closeModal);
byId('close-cv-modal')?.addEventListener('click', closeModal);
byId('open-cv-btn')?.addEventListener('click', event => showModal(cvModal, event.currentTarget as HTMLElement));
byId('cv-journey')?.addEventListener('click', () => { closeModal(); byId('parcours')?.scrollIntoView(); });
[projectModal, cvModal].forEach(modal => modal?.addEventListener('click', event => { if (event.target === modal) closeModal(); }));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeModal(); closeMenu(); }
  if (event.key !== 'Tab' || !activeModal) return;
  const focusable = Array.from(activeModal.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]'));
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first || !last) return;
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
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
