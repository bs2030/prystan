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

  // Де дешевше: [назва, оренда €/м², купівля €/м², зарплата до податків €/рік]
  const reg = {
    'basilicata': ["Базиліката", 6.6, 987, 27767],
    'molise': ["Молізе", 6.6, 871, null],
    'calabria': ["Калабрія", 6.8, 853, 29146],
    'abruzzo': ["Абруццо", 8.1, 1216, null],
    'sicily': ["Сицилія", 8.2, 1071, 29482],
    'umbria': ["Умбрія", 8.3, 1055, null],
    'apulia': ["Апулія", 8.9, 1273, 29610],
    'marche': ["Марке", 9.4, 1498, null],
    'campania': ["Кампанія", 10.1, 1716, null],
    'piedmont': ["П'ємонт", 10.1, 1299, 34272],
    'friuli-venezia-giulia': ["Фріулі-Венеція-Джулія", 10.4, 1702, null],
    'liguria': ["Лігурія", 11.3, 2635, 34872],
    'veneto': ["Венето", 11.9, 2213, 33790],
    'emilia-romagna': ["Емілія-Романья", 12.4, 2106, 34295],
    'sardinia': ["Сардинія", 13.5, 2100, null],
    'trentino-alto-adige': ["Трентіно-Альто-Адідже", 13.9, 3509, 34522],
    'lazio': ["Лаціо", 15.4, 2376, 35222],
    'lombardy': ["Ломбардія", 18.7, 2644, 36331],
    'tuscany': ["Тоскана", 19.1, 2642, null],
    'aosta-valley': ["Валле-д'Аоста", 23.3, 2582, 33800]
  };
  const money = n => Math.round(n).toLocaleString('uk-UA').replace(/\s/g, '\u00a0') + '\u00a0€';
  const modes = {
    rent: { v: r => r[1] * 50, note: 'Середні ціни в оголошеннях, листопад 2026. Комунальних тут немає. У Тоскані, Сардинії та Валле-д\'Аості середню ціну може піднімати курортне житло.' },
    buy: { v: r => r[2], note: 'Середня ціна в оголошеннях за 1 м², листопад 2026. Без податків, нотаріуса й ремонту.' },
    pay: { v: r => r[3], note: 'Середня зарплата за рік до податків, приватний сектор, 2025. Для восьми областей перевіреного числа не знайшли, вони білі з пунктиром.' }
  };
  const list = id('de-list'), info = id('de-info');
  let mode = 'rent';
  const pick = k => {
    const r = reg[k], x = modes.pay.v(r);
    $('#map path, #de-list li').forEach(e => e.classList.toggle('on', e.dataset.r === k));
    info.innerHTML = '<b></b><span></span>'; info.firstChild.textContent = r[0];
    info.lastChild.textContent = `Оренда 50 м²: ${money(r[1] * 50)} на місяць. Купівля: ${money(r[2])} за м².` + (x ? ` Зарплата: ${money(x)} на рік.` : '');
  };
  const draw = () => {
    const { v, note } = modes[mode], rows = Object.entries(reg).filter(e => v(e[1])).sort((a, b) => (v(a[1]) - v(b[1])) * (mode === 'pay' ? -1 : 1));
    const all = rows.map(e => v(e[1])), lo = Math.min(...all), hi = Math.max(...all);
    $('#map path').forEach(e => { const x = v(reg[e.dataset.r]); e.style.setProperty('--t', x ? 12 + 88 * (x - lo) / (hi - lo) + '%' : ''); e.classList.toggle('no', !x); });
    list.innerHTML = rows.map(([k, r]) => `<li data-r="${k}"><button><span>${r[0]}</span><i style="width:${v(r) / hi * 100}%"></i><b>${money(v(r))}</b></button></li>`).join('');
    id('de-note').textContent = note;
    $('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
  };
  $('.seg button').forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; draw(); pick(list.firstElementChild.dataset.r); }));
  id('map').addEventListener('click', e => e.target.dataset.r && pick(e.target.dataset.r));
  list.addEventListener('click', e => { const l = e.target.closest('li'); if (l) pick(l.dataset.r); });
  draw(); pick('basilicata');

  // Посібник і чеклист. Адреси дає автор. Поки порожньо, на живому сайті блок схований.
  const MAIL = '', PAY = '';
  if (location.hostname === 'prystan.comptechm.com.ua' && !(MAIL && PAY)) id('posibnyk').hidden = true;
  if (PAY) id('buy').href = PAY;
  else id('buy').addEventListener('click', e => { e.preventDefault(); id('buy-st').textContent = 'Перегляд: оплату ще не підключено.'; });
  if (MAIL) { id('mail').action = MAIL; id('mail').method = 'post'; }
  else id('mail').addEventListener('submit', e => { e.preventDefault(); id('mail-st').textContent = 'Перегляд: пошту ще не підключено, адресу нікуди не надіслано.'; });
}

// Донат. Вікно один раз за візит: через 20 секунд або з половини сторінки. Закрили: мовчить добу, натиснули «Задонатити»: місяць.
{
  const pop = document.getElementById('pop'), KEY = 'prystan-donat', start = Date.now();
  const quiet = d => { try { localStorage.setItem(KEY, Date.now() + d * 864e5); } catch {} };
  let until = 0, done = false;
  try { until = +localStorage.getItem(KEY) || 0; } catch {}
  document.querySelectorAll('[data-donate]').forEach(a => a.addEventListener('click', () => quiet(30)));
  pop.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => pop.close()));
  pop.addEventListener('click', e => { if (e.target === pop) pop.close(); });
  // Не перебиваємо того, хто саме друкує в пошуку.
  const show = () => { if (done || document.hidden || document.activeElement.matches('input')) return; done = true; clearInterval(tick); quiet(1); pop.showModal(); };
  const tick = until > Date.now() ? 0 : setInterval(() => { const t = Date.now() - start; if (t > 2e4 || t > 5e3 && scrollY + innerHeight > document.documentElement.scrollHeight / 2) show(); }, 1000);
}
