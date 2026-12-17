// Edit page: change the words on any page of the site, right where they appear.
// Only when the site is opened from the editor on this computer (python3 edit.py serves it at
// 127.0.0.1:8124): every page then gets an Edit page button. On solgutt.com this file does nothing.
// Text the page writes from data (photo captions, collection names) isn't in the page's file, so it
// can't be changed here: change those in the editor itself. The menu and footer repeat on every page,
// so they're left alone too.
(() => {
  if (!/^(127\.0\.0\.1|localhost)$/.test(location.hostname) || location.port !== '8124') return;

  const file = decodeURIComponent(location.pathname.split('/').pop()) || 'index.html';
  const BLOCK = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,blockquote,td,th,label,summary';
  const INLINE = 'a,span,button,small,strong,em,b,i';
  const LEAVE = '.masthead, .site-foot, .page-edit, script, style, noscript, svg, template';
  const norm = el => el.textContent.replace(/\s+/g, ' ').trim();

  const css = document.createElement('style');
  css.textContent = `
    .page-edit { position: fixed; z-index: 1000; right: 18px; bottom: 18px; display: flex; gap: 8px; align-items: center;
      padding: 8px; border-radius: 999px; background: #1B0F07; color: #F1E4C8; box-shadow: 0 10px 30px rgb(0 0 0 / .5), 0 0 0 1px rgb(241 228 200 / .18);
      font: 500 14px/1 'Archivo', 'Helvetica Neue', Arial, sans-serif; font-variation-settings: 'wdth' 68; }
    .page-edit button { font: inherit; color: inherit; border: 0; cursor: pointer; padding: 9px 16px; border-radius: 999px; background: rgb(241 228 200 / .1); }
    .page-edit button.go { background: #E8A33A; color: #1B0F07; font-weight: 800; }
    .page-edit button:disabled { opacity: .5; cursor: default; }
    .page-edit span { padding: 0 8px; max-width: 34ch; line-height: 1.3; }
    .page-edit span.err { color: #FFB199; }
    [data-pe] { outline: 1px dashed rgb(232 163 58 / .55); outline-offset: 3px; cursor: text; border-radius: 1px; }
    [data-pe]:hover { outline-color: #E8A33A; }
    [data-pe]:focus { outline: 2px solid #EED853; outline-offset: 3px; }
    [data-pe].changed { outline-style: solid; outline-color: #E8A33A; }
  `;
  document.head.append(css);

  const bar = document.createElement('div');
  bar.className = 'page-edit';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Edit this page');
  document.body.append(bar);

  let editing = [], lastModified = '';
  const dirty = () => editing.filter(e => e.el.innerHTML !== e.original);

  function show(...nodes) { bar.replaceChildren(...nodes); }
  function button(label, onClick, cls) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; if (cls) b.className = cls;
    b.addEventListener('click', onClick);
    return b;
  }
  function note(text, err) {
    const s = document.createElement('span');
    s.textContent = text; if (err) s.className = 'err';
    return s;
  }
  const idle = () => show(button('Edit page', start, 'go'));

  // Which pieces of text come from the page's own file: the innermost heading, paragraph, list item,
  // caption… (or a stray link or label outside one). Each is found again on save by its tag, its words,
  // and which of the matching ones it is.
  function editableIn(doc) {
    const out = [];
    for (const el of doc.body.querySelectorAll(BLOCK + ',' + INLINE)) {
      if (el.closest(LEAVE) || !norm(el)) continue;
      const isBlock = el.matches(BLOCK);
      if (el.querySelector(BLOCK)) continue;
      if (!isBlock && (el.parentElement.closest(BLOCK + ',' + INLINE) || el.querySelector(INLINE))) continue;
      const tag = el.localName, text = norm(el);
      const n = [...doc.body.getElementsByTagName(tag)].filter(o => norm(o) === text).indexOf(el);
      out.push({ tag, text, n });
    }
    return out;
  }

  async function start() {
    show(note('Opening…'));
    let src;
    try {
      const res = await fetch(file, { cache: 'no-store' });
      if (!res.ok) throw new Error();
      lastModified = res.headers.get('Last-Modified') || '';
      src = await res.text();
    } catch {
      show(note('Couldn’t read this page’s file. Is edit.py still running?', true), button('Close', idle));
      return;
    }
    const doc = new DOMParser().parseFromString(src, 'text/html');
    // Page scripts may have added text since; match each piece from the file to what's on screen.
    const seen = new Map();
    editing = [];
    for (const item of editableIn(doc)) {
      const key = item.tag + '\n' + item.text;
      const live = [...document.body.getElementsByTagName(item.tag)].filter(o => !o.closest('.page-edit') && norm(o) === item.text);
      const i = seen.get(key) || 0; seen.set(key, i + 1);
      const el = live[i];
      if (!el) continue;
      el.dataset.pe = '';
      el.contentEditable = 'plaintext-only';
      if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
      el.spellcheck = true;
      editing.push({ el, original: el.innerHTML, ...item });
    }
    document.addEventListener('click', blockLinks, true);
    document.addEventListener('keydown', keys, true);
    document.addEventListener('input', mark, true);
    window.addEventListener('beforeunload', warn);
    status();
  }

  function status(msg, err) {
    const changed = dirty().length;
    show(
      note(msg || (editing.length ? (changed ? `${changed} change${changed > 1 ? 's' : ''} not saved` : 'Click any outlined text to change it.') : 'Nothing on this page can be edited here.'), err),
      button('Cancel', stop),
      Object.assign(button('Save', save, 'go'), { disabled: !changed }),
    );
  }

  function mark(e) {
    const item = editing.find(x => x.el === e.target || x.el.contains(e.target));
    if (!item) return;
    item.el.classList.toggle('changed', item.el.innerHTML !== item.original);
    status();
  }

  function blockLinks(e) {
    if (e.target.closest('.page-edit')) return;
    if (e.target.closest('a, button, summary')) e.preventDefault();
  }

  function keys(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); if (dirty().length) save(); return; }
    if (e.key === 'Enter' && e.target.closest('[data-pe]')) { e.preventDefault(); e.target.closest('[data-pe]').blur(); }
    if (e.key === 'Escape' && e.target.closest('[data-pe]')) e.target.closest('[data-pe]').blur();
  }

  function warn(e) { if (dirty().length) { e.preventDefault(); e.returnValue = ''; } }

  function finish() {
    for (const { el } of editing) { el.removeAttribute('contenteditable'); el.removeAttribute('data-pe'); el.classList.remove('changed'); }
    editing = [];
    document.removeEventListener('click', blockLinks, true);
    document.removeEventListener('keydown', keys, true);
    document.removeEventListener('input', mark, true);
    window.removeEventListener('beforeunload', warn);
  }

  function stop() {
    if (dirty().length && !confirm('Throw away your changes to this page?')) return;
    for (const e of editing) e.el.innerHTML = e.original;
    finish(); idle();
  }

  async function save() {
    const edits = dirty().map(({ el, original, tag, text, n }) => {
      let html = el.innerHTML;
      if (!original.includes('&nbsp;')) html = html.replace(/&nbsp;/g, ' ');
      return { tag, text, n, html: html.replace(/<br\s*\/?>\s*$/i, '') };
    });
    show(note('Saving…'));
    try {
      const res = await fetch('/__page_save', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file, lastModified, edits }) });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || 'Not saved.');
    } catch (err) {
      status(err.message || 'Not saved. Is edit.py still running?', true);
      return;
    }
    finish();
    show(note('Saved. Press Publish in the editor to put it live.'), button('Edit again', start, 'go'));
  }

  idle();
})();
