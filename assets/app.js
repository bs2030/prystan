{
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const id = i => document.getElementById(i);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('prystan-' + k)); } catch { return null; } },
                  set(k, v) { try { localStorage.setItem('prystan-' + k, JSON.stringify(v)); } catch { /* сховище недоступне */ } } };
  document.documentElement.classList.add('js');

  // Грядки на малюнку
  const rows = [[640, 1080, 410, -9], [612, 1120, 446, -9], [588, 1160, 486, -9], [566, 1180, 528, -9]];
  id('beds').innerHTML = rows.map(([a, b, y, h], r) => Array.from({ length: 11 }, (_, i) => {
    const t = i / 10, x = a + (b - a) * t, yy = y - 26 * Math.sin(Math.PI * Math.min(t * 0.9 + 0.05, 1)) * 0.75;
    const fruit = (i + r) % 3 === 0 ? `<circle cx="${x + 7}" cy="${yy - 2}" r="5" fill="var(--boat)"/>` : '';
    return `<path d="M${x} ${yy + 4}q-15-4-13-19q9 1 13 9q0-13 5-19q7 7 3 19q6-8 14-7q-1 14-14 17Z" fill="var(--leaf)"/>${fruit}`;
  }).join('')).join('');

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

  // Будинок: середні ціни в оголошеннях, €/м² (джерела у data/facts.json)
  const prov = [['Реджо-Калабрія', 6.46, 833], ['Козенца', 7.45, 958], ['Катандзаро', 11.95, 990]];
  const eur = n => Math.round(n).toLocaleString('uk-UA').replace(/\s/g, '\u00a0') + '\u00a0€';
  const area = id('area'), saved = store.get('calc');
  if (saved) { area.value = saved.area; if (saved.buy) id('m-buy').checked = true; }
  const note = id('calc-note').firstChild;
  const calc = () => {
    const buy = id('m-buy').checked, m = +area.value, v = prov.map(p => (buy ? p[2] : p[1]) * m), top = Math.max(...v);
    id('area-o').value = m;
    id('bars').innerHTML = prov.map((p, i) => `<div class="bar"><span>${p[0]}</span><i style="width:${v[i] / top * 100}%"></i><b>${eur(v[i])}</b></div>`).join('');
    note.textContent = (buy ? 'Ціна будинку без податків, нотаріуса й ремонту. ' : 'На місяць, без комунальних і застави. ')
      + 'Рахуємо за середніми цінами в оголошеннях по провінціях, реальна ціна залежить від села, стану будинку й сезону. ';
    store.set('calc', { area: m, buy });
  };
  area.addEventListener('input', calc);
  $('input[name=mode]').forEach(r => r.addEventListener('change', calc));
  calc();

  // Перші 30 днів
  const done = store.get('steps') || {};
  $('#steps input').forEach(c => { c.checked = !!done[c.id]; c.addEventListener('change', () => { done[c.id] = c.checked; store.set('steps', done); }); });

  // Чати: посилання дає лише автор, порожнє поле означає «ще не відкрито»
  fetch('data/community.json').then(r => r.json()).then(list => {
    const ul = id('chats'); ul.textContent = '';
    for (const c of list) {
      const li = document.createElement('li'); li.append(c.city);
      const ok = /^https:\/\/t\.me\//.test(c.url), el = document.createElement(ok ? 'a' : 'span');
      el.textContent = ok ? 'приєднатися' : 'ще не відкрито'; if (ok) el.href = c.url;
      li.append(el); ul.append(li);
    }
  }).catch(() => { /* лишається список із HTML */ });
}
