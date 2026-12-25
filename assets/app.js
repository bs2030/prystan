{
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const id = i => document.getElementById(i);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('prystan-' + k)); } catch { return null; } },
                  set(k, v) { try { localStorage.setItem('prystan-' + k, JSON.stringify(v)); } catch { /* сховище недоступне */ } } };
  document.documentElement.classList.add('js');

  // Мій шлях
  const tabs = $('.pick button');
  const show = (t, focus) => {
    tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; id(b.getAttribute('aria-controls')).hidden = !on; });
    if (focus) t.focus();
    store.set('path', t.id);
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(b));
    b.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  show(tabs.find(b => b.id === store.get('path')) || tabs[0]);

  // Перші 30 днів
  const done = store.get('steps') || {};
  $('#steps input').forEach(c => { c.checked = !!done[c.id]; c.addEventListener('change', () => { done[c.id] = c.checked; store.set('steps', done); }); });

  // Пошук у базі знань
  const box = id('q'), items = $('#baza details'), n = id('kb-n'), hello = n.textContent;
  const norm = t => t.toLowerCase().replace(/[’ʼ]/g, "'");
  const word = w => w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w; // відмінки
  const search = () => {
    const ws = norm(box.value).split(/\s+/).filter(w => w.length > 1).map(word);
    let k = 0;
    items.forEach(d => { const t = norm(d.closest('.topic').firstElementChild.textContent + ' ' + d.textContent), ok = ws.every(w => t.includes(w)); d.hidden = !ok; d.open = ok && ws.length > 0; k += ok; });
    $('#baza .topic').forEach(t => { t.hidden = !t.querySelector('details:not([hidden])'); });
    id('kb-none').hidden = k > 0;
    n.textContent = ws.length ? 'Знайдено відповідей: ' + k : hello;
  };
  box.addEventListener('input', search);
  id('find').addEventListener('submit', e => { e.preventDefault(); search(); id('baza').scrollIntoView(); });
  $('.chips a, .tags a').forEach(a => a.addEventListener('click', () => { if (box.value) { box.value = ''; search(); } }));
}
