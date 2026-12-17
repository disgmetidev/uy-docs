import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './style.css';
import { version } from 'uy-docs/package.json';
import { TYPES, describe, typed } from './describe.js';
import { EXAMPLES } from './examples.js';
import { highlight } from './highlight.js';
import { TEXT, languageFrom } from './i18n.js';
import { icon } from './icons.js';

const lang = languageFrom(location.search);
const text = TEXT[lang];
document.documentElement.lang = lang === 'es' ? 'es-UY' : 'en';
document.title = text.title;
document.querySelector('meta[name="description"]').content = text.description;
for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = text[node.dataset.i18n];
for (const link of document.querySelectorAll('[data-lang]')) {
  if (link.dataset.lang === lang) link.setAttribute('aria-current', 'true');
}
for (const node of document.querySelectorAll('[data-icon]')) node.prepend(icon(node.dataset.icon));

const element = (tag, text = '', className = '') =>
  Object.assign(document.createElement(tag), { textContent: text, className });

function card(type) {
  const node = element('article', '', 'card');
  const head = element('div', '', 'card-head');
  const label = element('label', type.name[lang]);
  label.prepend(icon(type.id));
  const status = element('span', '', 'status');
  const input = element('input');
  Object.assign(input, {
    id: `f-${type.id}`, placeholder: type.sample, inputMode: type.mode,
    autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, maxLength: 80,
  });
  label.htmlFor = input.id;
  const message = element('p', '', 'message');
  message.id = `m-${type.id}`;
  message.setAttribute('role', 'status');
  input.setAttribute('aria-describedby', message.id);
  const rows = element('dl');
  const sample = element('button', text.useSample, 'link');
  sample.type = 'button';
  head.append(label, status);
  const hint = element('p', `${type.hint[lang]}. `, 'hint');
  hint.append(sample);
  node.append(head, input, hint, message, rows);

  function render() {
    const result = describe(type.id, input.value, lang);
    node.dataset.state = result.state;
    status.textContent = result.label;
    message.textContent = result.message;
    input.setAttribute('aria-invalid', String(result.state === 'error'));
    rows.replaceChildren(...result.rows.map(([name, value]) => {
      const row = element('div');
      row.append(element('dt', name), element('dd', value));
      return row;
    }));
  }
  input.addEventListener('input', (event) => {
    // Only reformat at the end, so editing in the middle keeps the caret.
    if (input.selectionStart === input.value.length) {
      input.value = typed(type.id, input.value, Boolean(event.inputType?.startsWith('delete')));
    }
    render();
  });
  sample.addEventListener('click', () => {
    input.value = type.sample;
    render();
  });
  render();
  return node;
}

document.querySelector('#cards').append(...TYPES.map(card));

for (const box of document.querySelectorAll('[data-example]')) {
  const code = EXAMPLES[lang][box.dataset.example];
  const pre = element('pre');
  pre.tabIndex = 0;
  const content = element('code');
  content.append(...highlight(code).map(([kind, text]) => (kind ? element('span', text, kind) : text)));
  pre.append(content);
  const button = element('button', '', 'copy');
  button.type = 'button';
  const show = (label) => button.replaceChildren(icon('copy'), label);
  show(text.copy);
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      show(text.copied);
    } catch {
      show(text.copyFailed);
    }
    setTimeout(() => show(text.copy), 2000);
  });
  box.append(pre, button);
}

document.querySelector('#version').textContent = `v${version}`;

// The repository address is set by the deployment, so no account name lives in the source.
const repo = import.meta.env.VITE_REPO_URL;
if (repo) {
  for (const link of document.querySelectorAll('[data-repo]')) {
    link.href = repo + link.dataset.repo;
    link.hidden = false;
  }
  // The repository holds the documentation in both languages.
  document.querySelector('#docs').href = `${repo}/blob/HEAD/README${lang === 'es' ? '.es' : ''}.md`;
}

// Sections are visible by default; only those still below the screen fade in.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('pending');
      observer.unobserve(entry.target);
    }
  });
  for (const section of document.querySelectorAll('main > section')) {
    if (section.getBoundingClientRect().top < innerHeight) continue;
    section.classList.add('pending');
    observer.observe(section);
  }
}
