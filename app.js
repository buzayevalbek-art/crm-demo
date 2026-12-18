{
'use strict';
/* ===== Утилиты ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('ru-RU');
const num = n => nf.format(Math.round(n));
const tg = n => nf.format(Math.round(n)) + ' ₸';
const mln = n => (n / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' млн ₸';
const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + nf.format(Math.abs(Math.round(n))) + '%';
const FMT = { num, tg, mln, pct: sgn, p: n => Math.round(n) + '%' };
const MARGIN = 0.36;      // валовая маржа с заказа (после оборудования и монтажа)
const PLAN = 12e6;        // план выручки на месяц
const DAY = 15, DAYS = 31; // сегодня 15 декабря

const I = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  cam: '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4M12 17h.01"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  upr: '<path d="M7 17 17 7M7 7h10v10"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z"/>',
  clip: '<path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'
};
const ic = (n, s = 18) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ===== Демо-данные ===== */
const MON = [
  ['Янв', 5.8, .52, 4.2, 26], ['Фев', 5.4, .50, 3.9, 24], ['Мар', 6.6, .58, 4.7, 30], ['Апр', 7.2, .64, 5.1, 33],
  ['Май', 8.1, .70, 5.7, 37], ['Июн', 8.9, .76, 6.2, 40], ['Июл', 8.6, .74, 6.0, 39], ['Авг', 9.2, .78, 6.4, 42],
  ['Сен', 9.9, .82, 6.9, 45], ['Окт', 10.4, .86, 7.2, 48], ['Ноя', 11.0, .90, 7.55, 52], ['Дек', 7.1, .56, 4.9, 35]
].map(([m, rev, ad, cost, o]) => ({ m, rev: rev * 1e6, ad: ad * 1e6, cost: cost * 1e6, o }));
const DEC = MON[11];

// Креативы: [расход, заявки, замеры, продажи, выручка] за декабрь (1–15) и ноябрь; cpm — цена 1000 показов, ctr — % кликов, fr — частота (из рекламного кабинета)
const CR = [
  { id: 'c1', cpm: 620, ctr: 1.6, fr: 1.8, n: '«Кто ворует посылки из подъезда?»', f: 'Reels', ch: 'Instagram', tag: 'Домофоны', dec: [92000, 34, 15, 9, 1620000], nov: [148000, 52, 22, 12, 2240000] },
  { id: 'c2', cpm: 780, ctr: 1.2, fr: 2.1, n: '«Видеонаблюдение для дома от 89 900 ₸»', f: 'Карусель', ch: 'Instagram', tag: 'Камеры', dec: [118000, 41, 17, 10, 1480000], nov: [196000, 63, 25, 14, 2050000] },
  { id: 'c3', cpm: 540, ctr: 0.9, fr: 1.6, n: '«Бесплатный замер за 24 часа»', f: 'Stories', ch: 'Instagram', tag: 'Все услуги', dec: [76000, 22, 9, 5, 810000], nov: [132000, 38, 15, 8, 1320000] },
  { id: 'c4', cpm: 700, ctr: 1.1, fr: 1.9, n: '«Ворота открываются с телефона»', f: 'Reels', ch: 'Instagram', tag: 'Автоворота', dec: [84000, 14, 7, 4, 1360000], nov: [121000, 19, 9, 5, 1710000] },
  { id: 'c5', cpm: 950, ctr: 0.6, fr: 2.4, n: '«Турникеты для бизнес-центров»', f: 'Видео', ch: 'Facebook', tag: 'Турникеты', dec: [58000, 6, 3, 1, 940000], nov: [96000, 9, 4, 2, 1880000] },
  { id: 'c6', cpm: 650, ctr: 0.8, fr: 2.6, n: '«Скидка 15% на комплект из 4 камер»', f: 'Reels', ch: 'Instagram', tag: 'Камеры', dec: [72000, 12, 4, 1, 120000], nov: [118000, 21, 6, 2, 260000] },
  { id: 'c7', cpm: 1500, ctr: 3.5, fr: 1.3, n: 'Карточка компании', f: 'Профиль', ch: '2ГИС', tag: 'Все услуги', dec: [30000, 7, 5, 1, 230000], nov: [30000, 11, 7, 3, 690000] },
  { id: 'c8', cpm: 310, ctr: 0.5, fr: 1.4, n: '«Монтаж за один день»', f: 'Видео', ch: 'TikTok', tag: 'Камеры', dec: [30000, 3, 1, 0, 0], nov: [60000, 8, 2, 0, 0] },
  { id: 'c10', org: 1, n: 'Ссылка в профиле и сторис', f: 'Профиль', ch: 'Instagram', tag: 'Все услуги', dec: [0, 11, 5, 3, 420000], nov: [0, 14, 6, 3, 510000] },
  { id: 'c11', org: 1, n: 'Ссылка в профиле и под видео', f: 'Профиль', ch: 'TikTok', tag: 'Все услуги', dec: [0, 5, 2, 1, 160000], nov: [0, 6, 2, 1, 190000] },
  { id: 'c9', n: 'Рекомендации и повторные', f: '', ch: 'Сарафан', tag: 'Все услуги', dec: [0, 9, 7, 4, 540000], nov: [0, 13, 10, 6, 850000] }
];

const CITIES = ['Алматы', 'Қонаев', 'Талгар', 'Каскелен', 'Астана', 'Шымкент'];
// buy — закупка под заказ: что купили, сколько, по какой цене и где; it — списано со склада: [индекс товара в ST, количество]; pts — точки монтажа; paid — сколько оплачено
const CL = [
  { n: 'Асель Нурланова', ph: '+7 701 555 18 42', city: 'Алматы', adr: 'мкр. Самал-2, 58, кв. 14', type: 'Квартира', o: 'Видеодомофон Commax + 2 камеры', sum: 186000, src: 'c1', d: 14, st: 'Монтаж', buy: [{ n: 'Видеодомофон 7"', q: 1, p: 41000, s: 'Домофон-Опт' }, { n: 'Вызывная панель', q: 1, p: 17500, s: 'Домофон-Опт' }, { n: 'IP-камера 2 Мп уличная', q: 2, p: 14500, s: 'Видеомаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 6000, s: 'Строймаркет' }], it: [[12, 1]], pts: 4, mat: 0, paid: 93000 },
  { n: 'ОСИ «Нурлы Тау»', ph: '+7 727 555 40 11', city: 'Алматы', adr: 'пр. Аль-Фараби, 17', type: 'ЖК / ОСИ', o: '16 камер, регистраторы и вызывные панели на 4 подъезда', sum: 2350000, src: 'c1', d: 12, st: 'Монтаж', buy: [{ n: 'IP-камера 2 Мп уличная', q: 16, p: 14500, s: 'Видеомаркет' }, { n: 'Видеорегистратор 8 каналов', q: 2, p: 38000, s: 'Видеомаркет' }, { n: 'Жёсткий диск 2 ТБ', q: 4, p: 29000, s: 'Видеомаркет' }, { n: 'Вызывная панель', q: 4, p: 17500, s: 'Домофон-Опт' }, { n: 'Кабель UTP 5e, бухта 305 м', q: 6, p: 21000, s: 'Строймаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 180000, s: 'Строймаркет' }], it: [[12, 8]], pts: 24, mat: 0, paid: 1175000 },
  { n: 'Тимур Жаксыбеков', ph: '+7 777 555 63 09', city: 'Алматы', adr: 'п. Таусамалы, ул. Жибек Жолы, 9', type: 'Частный дом', o: 'Привод откатных ворот + 4 камеры', sum: 412000, src: 'c4', d: 11, st: 'Завершён', buy: [{ n: 'Привод откатных ворот', q: 1, p: 118000, s: 'Ворота Центр' }, { n: 'IP-камера 2 Мп уличная', q: 4, p: 14500, s: 'Видеомаркет' }, { n: 'Видеорегистратор 8 каналов', q: 1, p: 38000, s: 'Видеомаркет' }, { n: 'Жёсткий диск 2 ТБ', q: 1, p: 29000, s: 'Видеомаркет' }, { n: 'Кабель UTP 5e, бухта 305 м', q: 1, p: 21000, s: 'Строймаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 12000, s: 'Строймаркет' }], it: [], pts: 6, mat: 0, paid: 412000 },
  { n: 'ТОО «Береке Логистик»', ph: '+7 727 555 72 30', city: 'Алматы', adr: 'ул. Бекмаханова, 93', type: 'Бизнес', o: 'Турникет-трипод PERCo + 4 считывателя карт', sum: 940000, src: 'c5', d: 10, st: 'Монтаж', buy: [{ n: 'Турникет-трипод', q: 1, p: 420000, s: 'СКУД-Опт' }, { n: 'Считыватель карт доступа', q: 4, p: 16000, s: 'СКУД-Опт' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 25000, s: 'Строймаркет' }], it: [[12, 2]], pts: 8, mat: 0, paid: 470000 },
  { n: 'Мадина Омарова', ph: '+7 705 555 21 77', city: 'Қонаев', adr: 'ул. Кунаева, 12', type: 'Частный дом', o: 'Комплект: 4 камеры + регистратор + диск', sum: 289000, src: 'c2', d: 9, st: 'Завершён', buy: [{ n: 'IP-камера 2 Мп уличная', q: 4, p: 14500, s: 'Видеомаркет' }, { n: 'Видеорегистратор 8 каналов', q: 1, p: 38000, s: 'Видеомаркет' }, { n: 'Жёсткий диск 2 ТБ', q: 1, p: 29000, s: 'Видеомаркет' }, { n: 'Кабель UTP 5e, бухта 305 м', q: 1, p: 21000, s: 'Строймаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 5000, s: 'Строймаркет' }], it: [], pts: 4, mat: 0, paid: 289000 },
  { n: 'Сергей Ким', ph: '+7 701 555 90 14', city: 'Алматы', adr: 'мкр. Орбита-3, 21', type: 'Квартира', o: 'Wi-Fi камеры EZVIZ ×2 по акции −15%', sum: 52000, src: 'c6', d: 8, st: 'Завершён', buy: [{ n: 'Wi-Fi камера для дома', q: 2, p: 13900, s: 'Видеомаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 2000, s: 'Строймаркет' }], it: [], pts: 2, mat: 0, paid: 52000 },
  { n: 'Айдос Бекетов', ph: '+7 747 555 33 50', city: 'Талгар', adr: 'ул. Абая, 44', type: 'Частный дом', o: 'Распашные ворота Nice + видеодомофон', sum: 448000, src: 'c4', d: 7, st: 'Завершён', buy: [{ n: 'Привод распашных ворот', q: 1, p: 186000, s: 'Ворота Центр' }, { n: 'Видеодомофон 7"', q: 1, p: 41000, s: 'Домофон-Опт' }, { n: 'Вызывная панель', q: 1, p: 17500, s: 'Домофон-Опт' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 9000, s: 'Строймаркет' }], it: [[12, 1]], pts: 5, mat: 0, paid: 448000 },
  { n: 'Кафе «Самса Үй»', ph: '+7 708 555 12 66', city: 'Алматы', adr: 'ул. Толе би, 120', type: 'Бизнес', o: '6 камер 4 Мп + регистратор + диск 2 ТБ', sum: 418000, src: 'c3', d: 5, st: 'Сервис', buy: [{ n: 'IP-камера 4 Мп купольная', q: 6, p: 21000, s: 'Видеомаркет' }, { n: 'Видеорегистратор 8 каналов', q: 1, p: 38000, s: 'Видеомаркет' }, { n: 'Жёсткий диск 2 ТБ', q: 1, p: 29000, s: 'Видеомаркет' }, { n: 'Кабель UTP 5e, бухта 305 м', q: 1, p: 21000, s: 'Строймаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 8000, s: 'Строймаркет' }], it: [], pts: 6, mat: 0, paid: 418000 },
  { n: 'Гульнара Ахметова', ph: '+7 702 555 48 03', city: 'Алматы', adr: 'ЖК «Хан Тенгри», 3/2', type: 'Квартира', o: 'Видеодомофон + вызывная панель', sum: 121000, src: 'c9', d: 4, st: 'Сервис', buy: [{ n: 'Видеодомофон 7"', q: 1, p: 41000, s: 'Домофон-Опт' }, { n: 'Вызывная панель', q: 1, p: 17500, s: 'Домофон-Опт' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 3000, s: 'Строймаркет' }], it: [], pts: 2, mat: 0, paid: 121000 },
  { n: 'Ерболат Сапаров', ph: '+7 771 555 85 19', city: 'Алматы', adr: 'мкр. Акжар, ул. Дауленова, 5', type: 'Частный дом', o: '8 камер + регистратор на 8 каналов', sum: 468000, src: 'c2', d: 3, st: 'Завершён', buy: [{ n: 'IP-камера 2 Мп уличная', q: 8, p: 14500, s: 'Видеомаркет' }, { n: 'Видеорегистратор 8 каналов', q: 1, p: 38000, s: 'Видеомаркет' }, { n: 'Жёсткий диск 2 ТБ', q: 1, p: 29000, s: 'Видеомаркет' }, { n: 'Кабель UTP 5e, бухта 305 м', q: 2, p: 21000, s: 'Строймаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 9000, s: 'Строймаркет' }], it: [[12, 2]], pts: 8, mat: 0, paid: 468000 },
  { n: 'Автомойка «Жуу»', ph: '+7 700 555 27 41', city: 'Қонаев', adr: 'трасса Алматы — Қонаев, 34 км', type: 'Бизнес', o: '4 камеры + доступ с телефона', sum: 268000, src: 'c7', d: 2, st: 'Завершён', buy: [{ n: 'IP-камера 2 Мп уличная', q: 4, p: 14500, s: 'Видеомаркет' }, { n: 'Видеорегистратор 8 каналов', q: 1, p: 38000, s: 'Видеомаркет' }, { n: 'Жёсткий диск 2 ТБ', q: 1, p: 29000, s: 'Видеомаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 6000, s: 'Строймаркет' }], it: [], pts: 4, mat: 0, paid: 268000 },
  { n: 'Дина Абенова', ph: '+7 776 555 61 28', city: 'Каскелен', adr: 'ул. Наурызбай батыра, 7', type: 'Частный дом', o: 'Wi-Fi камера в детскую', sum: 24900, src: 'c2', d: 1, st: 'Завершён', buy: [{ n: 'Wi-Fi камера для дома', q: 1, p: 13900, s: 'Видеомаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 1000, s: 'Строймаркет' }], it: [], pts: 1, mat: 0, paid: 24900 }
];
// Как CRM определяет источник заявки: метка рекламы Meta, код в готовом тексте ссылки, фраза 2ГИС или менеджер уточняет сам
const WA = 'wa.me/77275550077';
const SRCW = [
  { k: 'meta', t: 'Таргет Instagram и Facebook', how: 'Метка рекламы приходит вместе с первым сообщением автоматически: видно даже, какой креатив.', link: 'Кнопка «Отправить сообщение» в рекламе', txt: '—', ids: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'] },
  { k: 'ig', t: 'Instagram без рекламы', how: 'Своя ссылка в шапке профиля и в сторис. Клиент нажимает — в WhatsApp уже набран текст с меткой «IG».', link: 'dozor.kz/wa/ig', txt: 'Здравствуйте! Пишу из Instagram (IG)', ids: ['c10'] },
  { k: 'tt', t: 'TikTok', how: 'Своя ссылка в профиле и под видео с меткой «TT». Для рекламы в TikTok — отдельная ссылка с меткой «TTA».', link: 'dozor.kz/wa/tt', txt: 'Здравствуйте! Пишу из TikTok (TT)', ids: ['c11', 'c8'] },
  { k: 'gis', t: '2ГИС', how: 'В 2ГИС у кнопки WhatsApp свой готовый текст. CRM узнаёт его по словам «2ГИС» / «2GIS» в первом сообщении.', link: 'Кнопка WhatsApp в карточке 2ГИС', txt: 'готовый текст 2ГИС', ids: ['c7'] },
  { k: 'sar', t: 'Сарафан и повторные', how: 'Метки нет. Менеджер спрашивает «Откуда о нас узнали?» и выбирает источник в карточке. Повторного клиента CRM узнаёт по номеру.', link: 'Номер +7 727 555 00 77', txt: '—', ids: ['c9'] }
];
const srcWay = l => { const c = crBy(l.src); if (l.sm) return 'менеджер указал вручную'; if (!c) return null; const w = SRCW.find(x => x.ids.includes(c.id)); return { meta: 'по метке рекламы Meta', ig: 'по метке «IG» в тексте ссылки', tt: c.id === 'c8' ? 'по метке «TTA» в тексте ссылки' : 'по метке «TT» в тексте ссылки', gis: 'по фразе «2ГИС» в первом сообщении', sar: 'менеджер уточнил у клиента' }[w?.k] || null; };
const srcPick = l => `<div class="srcq">${ic('alert', 15)}<span>Источник не определён: в сообщении нет метки. Спросите клиента «Откуда о нас узнали?» и выберите:</span><select data-src="${l.id}" aria-label="Источник"><option value="">Выбрать источник…</option>${CR.map(c => `<option value="${c.id}">${esc(c.ch)}${c.f ? ' · ' + esc(c.f) : ''}${c.id === 'c9' ? '' : ' — ' + esc(c.n)}</option>`).join('')}</select></div>`;
function srcCard() {
  return `<div class="card srcc" style="margin-top:14px"><div class="ch"><div><h3>Как CRM узнаёт, откуда пишут</h3><div class="sub">Один номер WhatsApp на все каналы. Источник определяется по первому сообщению — менеджер ничего не делает</div></div></div>
  <div class="scroll"><table class="tbl" style="min-width:760px"><thead><tr><th>Канал</th><th>Как определяем</th><th>Ссылка и готовый текст</th><th class="r">Заявок</th></tr></thead><tbody>
  ${SRCW.map(w => `<tr><td class="nm"><b>${w.t}</b></td><td class="sub" style="max-width:320px;white-space:normal">${w.how}</td><td>${w.link.startsWith('dozor') ? `<code>${w.link}</code> <button class="mini" data-act="lcopy" data-arg="${w.link}">${ic('copy', 13)}Копировать</button><div class="sub" style="margin-top:4px">«${esc(w.txt)}»</div>` : `<span class="sub">${esc(w.link)}</span>`}</td><td class="r"><b>${num(w.ids.reduce((a, id) => a + crBy(id)[S.per][1], 0))}</b></td></tr>`).join('')}
  </tbody></table></div>
  <p class="sub" style="margin:12px 0 0">UTM-метки WhatsApp сам не передаёт, поэтому ссылка ведёт сначала на сайт компании: сайт записывает переход с UTM и открывает WhatsApp с готовым текстом, в котором стоит метка. Если клиент стёр текст или пишет без метки, в карточке появится «Источник не определён», и менеджер выберет его сам.</p></div>`;
}
const BASE = 1249; // клиенты, загруженные из старых таблиц
// Способы оплаты. Каждый платёж клиента: день, сумма, способ, кто принял деньги
const PM = {
  cash: { n: 'Наличные', c: '#3E9B57' },
  kaspi: { n: 'Kaspi перевод / QR', c: '#E2453C' },
  kred: { n: 'Kaspi рассрочка', c: '#F08A3C' },
  card: { n: 'Карта через терминал', c: '#3D7BE0' },
  bank: { n: 'Расчётный счёт (счёт на оплату)', c: '#7A5AF0' },
  tr: { n: 'Перевод из другого банка', c: '#8C8577' }
};
const PMO = Object.entries(PM).map(([k, v]) => [k, v.n]);
const TAKERS = ['Айгерим', 'Ерлан', 'Данияр', 'Руслан', 'Алмас'];
const SEEDP = {
  'Асель Нурланова': [[14, 93000, 'kaspi', 'Айгерим']],
  'ОСИ «Нурлы Тау»': [[12, 1175000, 'bank', 'Айгерим']],
  'Тимур Жаксыбеков': [[11, 412000, 'kred', 'Айгерим']],
  'ТОО «Береке Логистик»': [[10, 470000, 'bank', 'Айгерим']],
  'Мадина Омарова': [[9, 145000, 'cash', 'Айгерим'], [11, 144000, 'cash', 'Ерлан']],
  'Сергей Ким': [[8, 52000, 'card', 'Айгерим']],
  'Айдос Бекетов': [[7, 448000, 'kred', 'Айгерим']],
  'Кафе «Самса Үй»': [[5, 418000, 'bank', 'Айгерим']],
  'Гульнара Ахметова': [[4, 121000, 'cash', 'Данияр']],
  'Ерболат Сапаров': [[3, 200000, 'kaspi', 'Айгерим'], [6, 268000, 'cash', 'Ерлан']],
  'Автомойка «Жуу»': [[2, 268000, 'tr', 'Айгерим']],
  'Дина Абенова': [[1, 24900, 'kaspi', 'Айгерим']]
};
const payN = () => CL.forEach(c => { if (!c.pays) c.pays = SEEDP[c.n] ? SEEDP[c.n].map(([d, v, m, by]) => ({ d, v, m, by })) : c.paid ? [{ d: c.d, v: c.paid, m: 'kaspi', by: 'Айгерим' }] : []; });
const pmTag = m => `<span class="pmt" style="--c:${PM[m].c}">${PM[m].n.replace(' (счёт на оплату)', '')}</span>`;

const STAGES = ['Новая', 'В переписке', 'Замер назначен', 'Замер проведён', 'Продажа', 'Отказ'];
const LD = [
  { id: 1, n: 'Нурлан', ph: '+7 707 555 31 20', city: 'Алматы', need: 'Камеры на частный дом, 4–6 шт', src: 'c2', t: '4 мин назад', st: 0 },
  { id: 2, n: 'Жанар', ph: '+7 701 555 77 02', city: 'Алматы', need: 'Домофон в подъезд, от ОСИ', src: 'c1', t: '11 мин назад', st: 0 },
  { id: 3, n: 'Ольга', ph: '+7 705 555 14 88', city: 'Қонаев', need: 'Откатные ворота с приводом', src: 'c4', t: '26 мин назад', st: 0 },
  { id: 4, n: 'Арман', ph: '+7 777 555 50 61', city: 'Алматы', need: 'Камеры в магазин, 8 шт', src: 'c3', t: '1 ч назад', st: 1 },
  { id: 5, n: 'Бахыт', ph: '+7 702 555 90 33', city: 'Талгар', need: 'Видеодомофон в дом', src: 'c1', t: '2 ч назад', st: 1 },
  { id: 6, n: 'Светлана', ph: '+7 708 555 42 17', city: 'Алматы', need: 'Wi-Fi камера, присматривать за няней', src: 'c6', t: '3 ч назад', st: 1 },
  { id: 7, n: 'ТОО «Аспан Строй»', ph: '+7 727 555 66 90', city: 'Алматы', need: 'Турникеты на проходную, 2 шт', src: 'c5', t: 'вчера', st: 2 },
  { id: 8, n: 'Ринат', ph: '+7 771 555 08 45', city: 'Алматы', need: '8 камер + регистратор на склад', src: 'c2', t: 'вчера', st: 2 },
  { id: 9, n: 'Алия', ph: '+7 747 555 29 73', city: 'Алматы', need: 'Распашные ворота с пультом', src: 'c4', t: 'вчера', st: 2 },
  { id: 10, n: 'ОСИ «Достык 5»', ph: '+7 727 555 11 34', city: 'Алматы', need: 'Камеры во двор и 3 подъезда', src: 'c1', t: '2 дня назад', st: 3, sum: 1180000 },
  { id: 11, n: 'Ержан', ph: '+7 776 555 83 52', city: 'Алматы', need: '4 камеры + доступ с телефона', src: 'c7', t: '3 дня назад', st: 3, sum: 214000 },
  { id: 12, n: 'Асель Нурланова', ph: '+7 701 555 18 42', city: 'Алматы', need: 'Видеодомофон + 2 камеры', src: 'c1', t: '14 дек', st: 4, sum: 186000 },
  { id: 13, n: 'Тимур Жаксыбеков', ph: '+7 777 555 63 09', city: 'Алматы', need: 'Ворота + 4 камеры', src: 'c4', t: '11 дек', st: 4, sum: 412000 },
  { id: 14, n: 'Кайрат', ph: '+7 700 555 91 26', city: 'Алматы', need: 'Камера на дачу', src: 'c8', t: '2 дня назад', st: 5, why: 'Дорого' },
  { id: 17, n: 'Алина', ph: '+7 707 555 66 21', city: 'Алматы', need: 'Камера в квартиру, смотреть за котом', src: 'c11', t: '15 мин назад', st: 0, msg: 'Здравствуйте! Пишу из TikTok (TT) Сколько стоит камера в квартиру, смотреть за котом?', tm0: '11:20' },
  { id: 18, n: 'Мирас', ph: '+7 701 555 48 90', city: 'Алматы', need: 'Видеодомофон в частный дом', src: 'c10', t: '37 мин назад', st: 0, msg: 'Здравствуйте! Пишу из Instagram (IG) Нужен видеодомофон в частный дом', tm0: '10:58' },
  { id: 16, n: 'Ербол', ph: '+7 778 555 12 90', city: 'Алматы', need: 'Спрашивает про работу монтажником', src: '', t: '7 мин назад', st: 0, msg: 'Здравствуйте! Вы набираете монтажников? Опыт 2 года, свой инструмент', tm0: '11:28' },
  { id: 15, n: 'Марина', ph: '+7 705 555 37 64', city: 'Алматы', need: 'Комплект 4 камеры по акции', src: 'c6', t: '4 дня назад', st: 5, why: 'Купила сама на маркетплейсе' }
];

// Чаты, которые не заявки: поставщики, кандидаты, прочее. Их ведёт Дана, в воронку они не попадают
const KIND = { sup: 'Поставщик', job: 'Кандидат', oth: 'Другое' };
const OC = [
  { id: 504, nb: 1, n: 'Самат · «Кабель Опт»', ph: '+7 705 555 88 14', city: 'Алматы', need: 'Предлагают поставки кабеля UTP и гофры', k: 'sup', to: 'd', tr: { by: 'Айгерим', tm: '11:20', cm: 'Предлагают кабель, сравни цены с Видеомаркетом' } },
  { id: 501, nb: 1, n: 'Ерлан · Видеомаркет', ph: '+7 727 555 31 08', city: 'Алматы', need: 'Счёт за камеры Hikvision 2 Мп, 20 шт, и регистратор', k: 'sup', to: 'd' },
  { id: 502, nb: 1, n: 'Бауыржан', ph: '+7 776 555 40 62', city: 'Алматы', need: 'Кандидат в монтажники, опыт 3 года', k: 'job', to: 'd' },
  { id: 503, nb: 1, n: 'Сергей · Домофон-Опт', ph: '+7 727 555 19 77', city: 'Алматы', need: 'Поставка Commax CDV-70, 15 шт', k: 'sup', to: 'd', dn: 1 }
];
const WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const TODAY = 1; // вторник, 15 декабря
const TY = { zam: 'Замер', mon: 'Монтаж', srv: 'Сервис' };
const EV = [
  { d: 0, s: 9, du: 4, ty: 'mon', c: 'ОСИ «Нурлы Тау»', a: 'пр. Аль-Фараби, 17', w: 'Ерлан, Руслан' },
  { d: 0, s: 11, du: 1, ty: 'zam', c: 'Ринат', a: 'ул. Рыскулова, 140', w: 'Айгерим' },
  { d: 0, s: 14, du: 3, ty: 'mon', c: 'Асель Нурланова', a: 'мкр. Самал-2, 58', w: 'Данияр' },
  { d: 1, s: 9, du: 5, ty: 'mon', c: 'ОСИ «Нурлы Тау»', a: 'пр. Аль-Фараби, 17', w: 'Ерлан, Руслан' },
  { d: 1, s: 10, du: 1, ty: 'zam', c: 'ТОО «Аспан Строй»', a: 'ул. Суюнбая, 89', w: 'Айгерим' },
  { d: 1, s: 12.5, du: 1, ty: 'zam', c: 'Алия', a: 'мкр. Алгабас, 6', w: 'Айгерим' },
  { d: 1, s: 15, du: 2, ty: 'srv', c: 'Гульнара Ахметова', a: 'ЖК «Хан Тенгри», 3/2', w: 'Данияр' },
  { d: 1, s: 17, du: 1, ty: 'zam', c: 'Бахыт', a: 'Талгар, ул. Ленина, 22', w: 'Айгерим' },
  { d: 2, s: 9, du: 6, ty: 'mon', c: 'ТОО «Береке Логистик»', a: 'ул. Бекмаханова, 93', w: 'Ерлан, Данияр' },
  { d: 2, s: 11, du: 1, ty: 'zam', c: 'ОСИ «Достык 5»', a: 'пр. Достык, 5', w: 'Айгерим' },
  { d: 2, s: 15, du: 1, ty: 'zam', c: 'Арман', a: 'ул. Жибек Жолы, 53', w: 'Айгерим' },
  { d: 3, s: 10, du: 4, ty: 'mon', c: 'Ринат', a: 'ул. Рыскулова, 140', w: 'Ерлан, Руслан' },
  { d: 3, s: 14, du: 1, ty: 'zam', c: 'Ержан', a: 'мкр. Айнабулак-3, 88', w: 'Айгерим' },
  { d: 4, s: 9, du: 5, ty: 'mon', c: 'Алия', a: 'мкр. Алгабас, 6', w: 'Ерлан' },
  { d: 4, s: 12, du: 1, ty: 'zam', c: 'Ольга', a: 'Қонаев, ул. Абая, 3', w: 'Айгерим' },
  { d: 5, s: 10, du: 3, ty: 'srv', c: 'Кафе «Самса Үй»', a: 'ул. Толе би, 120', w: 'Данияр' }
];

const SCATS = ['Камеры', 'Регистраторы', 'Домофоны', 'Турникеты', 'Ворота', 'Расходники'];
const ST = [
  { n: 'IP-камера 2 Мп уличная', m: 'Hikvision DS-2CD1023G0E-I', c: 'Камеры', q: 6, min: 4, b: 14500, p: 24900 },
  { n: 'IP-камера 4 Мп купольная', m: 'Dahua IPC-HDW1431S', c: 'Камеры', q: 4, min: 2, b: 21000, p: 34900 },
  { n: 'Wi-Fi камера для дома', m: 'EZVIZ C6N', c: 'Камеры', q: 2, min: 2, b: 13900, p: 22900 },
  { n: 'Видеорегистратор 8 каналов', m: 'Hikvision DS-7108NI-Q1/8P', c: 'Регистраторы', q: 2, min: 1, b: 38000, p: 59900 },
  { n: 'Жёсткий диск 2 ТБ', m: 'WD Purple WD23PURZ', c: 'Регистраторы', q: 3, min: 2, b: 29000, p: 42000 },
  { n: 'Видеодомофон 7"', m: 'Commax CDV-70H2', c: 'Домофоны', q: 1, min: 1, b: 41000, p: 64900 },
  { n: 'Вызывная панель', m: 'Commax DRC-4CPN3', c: 'Домофоны', q: 1, min: 1, b: 17500, p: 27900 },
  { n: 'Турникет-трипод', m: 'PERCo TTR-04.1', c: 'Турникеты', q: 0, min: 0, b: 420000, p: 590000 },
  { n: 'Считыватель карт доступа', m: 'PERCo IR15', c: 'Турникеты', q: 3, min: 2, b: 16000, p: 26000 },
  { n: 'Привод откатных ворот', m: 'DoorHan Sliding-800', c: 'Ворота', q: 0, min: 0, b: 118000, p: 169000 },
  { n: 'Привод распашных ворот', m: 'Nice Wingo 2024', c: 'Ворота', q: 0, min: 0, b: 186000, p: 259000 },
  { n: 'Кабель UTP 5e, бухта 305 м', m: 'Cat5e, уличный', c: 'Расходники', q: 5, min: 3, b: 21000, p: 32000 },
  { n: 'Блок питания 12 В 5 А', m: 'в металлическом боксе', c: 'Расходники', q: 9, min: 4, b: 4800, p: 8500 }
];
const MV = [
  { d: '15 дек', in: 0, n: 'IP-камера 2 Мп уличная', q: 8, o: 'ОСИ «Нурлы Тау»' },
  { d: '15 дек', in: 0, n: 'Видеорегистратор 8 каналов', q: 1, o: 'ОСИ «Нурлы Тау»' },
  { d: '14 дек', in: 1, n: 'IP-камера 2 Мп уличная', q: 40, o: 'Поставщик, накладная № 1182' },
  { d: '14 дек', in: 0, n: 'Видеодомофон 7"', q: 1, o: 'Асель Нурланова' },
  { d: '12 дек', in: 0, n: 'Турникет-трипод', q: 1, o: 'ТОО «Береке Логистик»' },
  { d: '11 дек', in: 0, n: 'Привод откатных ворот', q: 1, o: 'Тимур Жаксыбеков' }
];

const EXP = [
  { k: 'Закупка под заказы', v: 2840000 }, { k: 'Зарплаты', v: 1310000 }, { k: 'Реклама', v: 560000 },
  { k: 'Налоги', v: 270000 }, { k: 'Топливо и авто', v: 220000 }, { k: 'Аренда склада', v: 180000 }, { k: 'Связь и сервисы', v: 80000 }
];
const SAL = [
  { n: 'Айгерим Сеитова', r: 'Менеджер по продажам', sch: 'Оклад 250 000 ₸ + 3% от выручки', calc: () => 250000 + DEC.rev * 0.03, paid: false },
  { n: 'Ерлан Касымов', r: 'Монтажник', sch: '10 000 ₸ за точку · 38 точек', calc: () => 380000, paid: true },
  { n: 'Данияр Ахметов', r: 'Монтажник', sch: '10 000 ₸ за точку · 33 точки', calc: () => 330000, paid: false },
  { n: 'Руслан Ибраев', r: 'Помощник монтажника', sch: 'Оклад', calc: () => 137000, paid: true }
];
const RP = [
  { n: 'Продажи 2023–2025.xlsx', s: 'Загружено 3 декабря · 1 184 строки', k: 'XLSX' },
  { n: 'Склад — остатки.xlsx', s: 'Загружено 3 декабря · 212 строк', k: 'XLSX' },
  { n: 'Зарплаты 2025.xlsx', s: 'Загружено 4 декабря · 96 строк', k: 'XLSX' },
  { n: 'Заявки из Instagram', s: 'Google Таблица · обновляется каждый час · 2 406 строк', k: 'SHEETS' }
];

/* ===== Состояние ===== */
const S = { v: 1, r: 'own', s: 'dash', cday: 1, per: 'dec', ch: 'Все', sel: 'c1', q: '', cst: 'Все', scat: 'Все', sq: '', dr: 'month', da: '2026-12-01', db: '2026-12-15', hl: 0, cid: 0, cf: 'all', cmo: 0, cinf: 0, ow: 0, chq: '', draft: '' };
const LAST = {};

const NAV = [
  { id: 'dash', t: 'Обзор', i: 'grid', g: 'Продажи', r: 'own' },
  { id: 'day', t: 'Мой день', i: 'grid', g: 'Продажи', r: 'mgr' },
  { id: 'leads', t: 'Заявки', i: 'inbox', g: 'Продажи', r: 'own mgr', b: () => LD.filter(l => l.st === 0).length },
  { id: 'chat', t: 'Чаты', i: 'msg', g: 'Продажи', b: () => waitN() },
  { id: 'cal', t: 'Календарь', i: 'cal', g: 'Продажи', r: 'own mgr' },
  { id: 'clients', t: 'Клиенты', i: 'users', g: 'Продажи', r: 'own mgr' },
  { id: 'ads', t: 'Сквозная аналитика', sh: 'Аналитика', i: 'target', g: 'Маркетинг', r: 'own' },
  { id: 'stock', t: 'Склад', i: 'box', g: 'Учёт', b: () => low().length },
  { id: 'money', t: 'Финансы', i: 'wallet', g: 'Учёт', r: 'own' },
  { id: 'reports', t: 'Отчёты', i: 'file', g: 'Учёт', r: 'own' }
];
// Два кабинета: владелец видит всё, менеджер — свою работу с заявками и клиентами
const ROLES = { own: { n: 'Алмас, владелец', av: 'АЛ' }, mgr: { n: 'Айгерим, менеджер по клиентам', av: 'АЙ' }, zak: { n: 'Дана, закуп и персонал', av: 'ДА' } };
// Приветствие по времени суток на устройстве: утро 5–11, день 12–17, вечер 18–22, ночь 23–4
const hello = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'Доброе утро' : h >= 12 && h < 18 ? 'Добрый день' : h >= 18 && h < 23 ? 'Добрый вечер' : 'Доброй ночи'; };
const HOME = { own: 'dash', mgr: 'day', zak: 'chat' };
const navFor = (r = S.r) => NAV.filter(n => !n.r || n.r.split(' ').includes(r));

/* ===== Расчёты ===== */
const cr = (c, p = S.per) => {
  const [sp, ld, ms, sl, rv] = c[p];
  return { sp, ld, ms, sl, rv, cpl: ld ? sp / ld : 0, cac: sl ? sp / sl : 0, romi: sp ? (rv * MARGIN - sp) / sp * 100 : null };
};
const tot = (list, p = S.per) => list.reduce((a, c) => { const x = cr(c, p); a.sp += x.sp; a.ld += x.ld; a.ms += x.ms; a.sl += x.sl; a.rv += x.rv; return a; }, { sp: 0, ld: 0, ms: 0, sl: 0, rv: 0 });
const romiOf = t => t.sp ? (t.rv * MARGIN - t.sp) / t.sp * 100 : 0;
const paid = list => list.filter(c => c.ch !== 'Сарафан' && !c.org);
const status = r => r === null ? ['Бесплатно', 'info'] : r >= 100 ? ['Окупается', 'good'] : r >= 0 ? ['На грани', 'warn'] : ['Не окупается', 'bad'];
const low = () => ST.filter(s => s.q < s.min);
const crBy = id => CR.find(c => c.id === id);
const srcName = id => { const c = crBy(id); return c ? (c.f ? `${c.ch} · ${c.f}` : c.ch) : 'Не определён'; };
const hh = s => `${Math.floor(s)}:${s % 1 ? '30' : '00'}`;
const profit = m => m.rev - m.ad - m.cost;
const syncDec = () => { DEC.ad = EXP.find(e => e.k === 'Реклама').v; DEC.cost = EXP.filter(e => e.k !== 'Реклама').reduce((a, e) => a + e.v, 0); };
syncDec();
/* ===== Период на «Обзоре» ===== */
// Данные лежат по месяцам: декабрь — по 15-е число, остальные месяцы целиком. Каждый день берёт свою долю месяца
// (будни больше, выходные меньше), поэтому «сегодня» и «вчера» отличаются, а сумма за месяц сходится с отчётом.
const D0 = new Date(2026, 11, DAY);
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const MSH = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const dLbl = d => `${d.getDate()} ${MSH[d.getMonth()]}`;
const pIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const rLbl = (a, b) => +a === +b ? dLbl(a) : a.getMonth() === b.getMonth() ? `${a.getDate()}–${dLbl(b)}` : `${dLbl(a)} – ${dLbl(b)}`;
const RNG = [['today', 'Сегодня'], ['yest', 'Вчера'], ['7', '7 дней'], ['14', '14 дней'], ['30', '30 дней'], ['month', 'Декабрь']];
const DW = {};
const rnd = x => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };
// k — показатель: 0 расход, 1 заявки, 2 замеры, 3 продажи, 4 выручка, 5 прибыль; у каждого свой разброс по дням
const dayW = (m, k) => DW[m + ':' + k] || (DW[m + ':' + k] = (() => {
  const n = m === 11 ? DAY : new Date(2026, m + 1, 0).getDate();
  const w = Array.from({ length: n }, (_, i) => { const wd = new Date(2026, m, i + 1).getDay(); return (0.65 + rnd(m * 31 + i + 1) * 0.7) * (wd === 0 ? 0.55 : wd === 6 ? 0.8 : 1) * (0.75 + rnd((m * 31 + i + 1) * 7 + k * 101) * 0.5); });
  const s = w.reduce((a, b) => a + b, 0); return w.map(v => v / s);
})());
const range = (k = S.dr) => {
  let a, b;
  if (k === 'own') { a = pIso(S.da); b = pIso(S.db); }
  else { b = k === 'yest' ? addD(D0, -1) : D0; a = k === 'today' || k === 'yest' ? b : k === 'month' ? new Date(2026, 11, 1) : addD(D0, 1 - +k); }
  return { a, b, n: Math.round((b - a) / 864e5) + 1, lbl: rLbl(a, b) };
};
// Сводка за отрезок: креативы пишутся в c[key], чтобы tot() и romiBars() работали как с месяцем
const rAgg = (a, b, key) => {
  const W = {};
  for (let d = a; d <= b; d = addD(d, 1)) { if (d.getFullYear() !== 2026 || d > D0) continue; const m = d.getMonth(); W[m] = W[m] || [0, 0, 0, 0, 0, 0]; W[m].forEach((_, k) => { W[m][k] += dayW(m, k)[d.getDate() - 1]; }); }
  CR.forEach(c => { c[key] = [0, 0, 0, 0, 0]; for (const m in W) { const k = +m >= 10 ? 1 : MON[m].rev / MON[10].rev; (+m === 11 ? c.dec : c.nov).forEach((v, i) => { c[key][i] += v * W[m][i] * k; }); } });
  const sum = (f, k) => Object.entries(W).reduce((s, [m, w]) => s + f(MON[m]) * w[k], 0);
  return { t: tot(CR, key), pd: tot(paid(CR), key), rev: sum(m => m.rev, 4), pr: sum(profit, 5), lbl: rLbl(a, b) };
};
// Воронка: заявка → переписка → замер назначен → замер проведён → продажа
const fsteps = t => {
  const ld = Math.round(t.ld), ms = Math.round(t.ms), sl = Math.round(t.sl), ch = Math.round(ld * 0.87), zn = Math.max(ms, Math.min(ch, Math.round(ms * 1.22)));
  return [{ l: 'Заявки', v: ld }, { l: 'В переписке', v: ch }, { l: 'Замер назначен', v: zn }, { l: 'Замер проведён', v: ms }, { l: 'Продажа', v: sl }];
};
const dlt = (x, y, lbl) => { if (!y) return ''; const d = (x - y) / y * 100; return `<em class="${d >= 0 ? 'good' : 'bad'}-t">${d >= 0 ? '↑' : '↓'} ${Math.abs(Math.round(d))}%</em> к ${lbl}`; };
const dpick = R => `<div class="dp"><button class="btn ghost" data-act="dpo" aria-haspopup="true" aria-expanded="false">${ic('cal', 16)}<span>${S.dr === 'own' ? R.lbl : S.dr === 'month' ? 'Декабрь, 1–15' : RNG.find(x => x[0] === S.dr)[1]}</span>${ic('chev', 14)}</button>
  <div class="dpm" hidden><div class="dpl">${RNG.map(([k, l]) => `<button class="${S.dr === k ? 'on' : ''}" data-act="dr" data-arg="${k}"><span>${l}</span><small>${range(k).lbl}</small></button>`).join('')}</div>
  <div class="dpc${S.dr === 'own' ? ' on' : ''}"><b>Свои даты</b><div class="dpi"><label>С<input type="date" id="da" value="${S.da}" min="2026-01-01" max="2026-12-15"></label><label>По<input type="date" id="db" value="${S.db}" min="2026-01-01" max="2026-12-15"></label></div><button class="btn" data-act="dra">Показать</button></div></div></div>`;
const PT = 10000; // монтажнику за одну точку
const econ = c => {
  const eq = (c.it || []).reduce((a, [i, q]) => a + ST[i].b * q, 0);
  const buy = (c.buy || []).reduce((a, r) => a + r.q * r.p, 0);
  const lab = (c.pts || 0) * PT, mat = c.mat || 0, ext = (c.ext || []).reduce((a, e) => a + e.v, 0);
  const x = crBy(c.src) ? cr(crBy(c.src), 'dec') : null;
  const ad = x && x.sp && x.sl ? x.sp / x.sl : 0, bon = c.sum * 0.03;
  const cost = buy + eq + lab + mat + ext + ad + bon, pr = c.sum - cost;
  return { buy, pur: buy + eq, eq, lab, mat, ext, ad, bon, cost, pr, m: c.sum ? pr / c.sum * 100 : 0, debt: Math.max(0, c.sum - (c.paid || 0)) };
};
const addPurchase = v => { const e = EXP.find(x => x.k === 'Закупка под заказы'); if (e && v) { e.v += v; syncDec(); } };
const debtors = () => CL.filter(c => econ(c).debt > 0);

/* ===== Мелкие компоненты ===== */
const kpi = (l, v, f, s, cls = '', extra = '') =>
  `<div class="card kpi ${cls}"><div class="l"><span>${l}</span>${extra}</div><div class="v" data-n="${v}" data-f="${f}" data-k="${S.s}${l}">${FMT[f](v)}</div><div class="s">${s}</div></div>`;
const badge = (t, c = '', dot = true) => `<span class="badge ${c}${dot ? ' dot' : ''}">${t}</span>`;
const chip = (on, act, arg, t) => `<button class="chip${on ? ' on' : ''}" data-act="${act}" data-arg="${esc(arg)}">${t}</button>`;
const funnel = steps => {
  const mx = steps[0].v || 1;
  return `<div class="fn">${steps.map((s, i) => `<div class="fr"><div class="t"><span>${s.l}</span><b>${num(s.v)}</b></div><div class="trk"><i style="width:${Math.max(2, s.v / mx * 100)}%;--d:${i};opacity:${1 - i * 0.16}"></i></div>${i ? `<div class="cv">${steps[i - 1].v ? Math.round(s.v / steps[i - 1].v * 100) : 0}% от предыдущего шага</div>` : ''}</div>`).join('')}</div>`;
};
const romiBars = (list, p = S.per) => {
  const rows = list.map(c => ({ c, r: cr(c, p).romi })).filter(x => x.r !== null).sort((a, b) => b.r - a.r);
  const mx = Math.max(...rows.map(x => Math.abs(x.r)), 1);
  return `<div class="hb">${rows.map((x, i) => {
    const [, cl] = status(x.r);
    return `<div class="hr cl" data-act="pick" data-arg="${x.c.id}"><span class="n" title="${esc(x.c.n)}">${esc(x.c.n)}</span><div class="trk"><i style="width:${Math.max(3, Math.abs(x.r) / mx * 100)}%;--d:${i};background:var(--${cl === 'good' ? 'good' : cl === 'warn' ? 'warn' : 'bad'})"></i></div><span class="val ${cl}-t">${sgn(x.r)}</span></div>`;
  }).join('')}</div>`;
};
const donut = parts => {
  const r = 54, C = 2 * Math.PI * r, t = parts.reduce((a, p) => a + p.v, 0) || 1;
  let off = 0;
  const segs = parts.map(p => {
    const len = p.v / t * C;
    const s = `<circle r="${r}" cx="70" cy="70" fill="none" stroke="${p.c}" stroke-width="18" stroke-dasharray="${Math.max(len - 2, 0)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;
    off += len; return s;
  }).join('');
  return `<div class="dn"><svg class="donut" viewBox="0 0 140 140" role="img" aria-label="Заявки по каналам">${segs}<text x="70" y="72" text-anchor="middle" class="dv">${num(t)}</text><text x="70" y="90" text-anchor="middle" class="dl">заявок</text></svg>
  <ul>${parts.map(p => `<li><i style="background:${p.c}"></i>${esc(p.l)}<b>${num(p.v)}</b></li>`).join('')}</ul></div>`;
};
const ring = (p, sz = 46) => {
  const r = 18, C = 2 * Math.PI * r;
  return `<svg class="ring" width="${sz}" height="${sz}" viewBox="0 0 46 46"><circle class="bg" cx="23" cy="23" r="${r}" fill="none" stroke-width="5"/><circle class="fg" cx="23" cy="23" r="${r}" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C * Math.min(p, 100) / 100} ${C}" transform="rotate(-90 23 23)"/><text x="23" y="27" text-anchor="middle">${Math.round(p)}%</text></svg>`;
};
const legend = () => `<div class="lg"><span><i style="background:var(--c-rev)"></i>Выручка</span><span><i style="background:var(--c-prof)"></i>Прибыль</span><span><i style="border:1px dashed var(--mute)"></i>Прогноз декабря</span></div>`;
const mbar = m => { const k = m < 0 ? 'bad' : m < 15 ? 'warn' : 'good'; return `<div class="mg"><div class="trk"><i style="width:${Math.min(100, Math.max(3, Math.abs(m)))}%;background:var(--${k})"></i></div><span class="${k}-t">${Math.round(m)}%</span></div>`; };
const stB = s => badge(s, { 'Новый': 'info', 'Монтаж': 'warn', 'Завершён': 'good', 'Сервис': '' }[s]);

/* ===== Разделы ===== */
const VIEWS = {
  dash() {
    const R = range(), A = rAgg(R.a, R.b, 'cur'), isM = S.dr === 'month', B = isM ? rAgg(new Date(2026, 10, 1), new Date(2026, 10, DAY), 'prv') : rAgg(addD(R.a, -R.n), addD(R.a, -1), 'prv');
    const t = A.t, pd = A.pd, romi = romiOf(pd), pr = A.pr, rev = A.rev, vs = B.lbl;
    const fc = DEC.rev / DAY * DAYS, planP = PLAN / DAYS * R.n;
    const today = EV.filter(e => e.d === TODAY).sort((a, b) => a.s - b.s);
    const neg = CR.filter(c => { const r = cr(c, 'dec').romi; return r !== null && r < 0; });
    const n0 = LD.filter(l => l.st === 0).length;
    const zDone = EV.filter(e => e.ty === 'zam' && e.d < TODAY).length, zPlan = EV.filter(e => e.ty === 'zam' && e.d >= TODAY).length;
    const monPlan = EV.filter(e => e.ty === 'mon' && e.d >= TODAY).length;
    const inR = c => { const d = new Date(2026, 11, c.d); return d >= R.a && d <= R.b; };
    const ec = CL.map((c, i) => ({ c, i, e: econ(c) })).filter(x => inR(x.c)).sort((a, b) => b.e.m - a.e.m);
    const loss = CL.map((c, i) => ({ c, i, e: econ(c) })).filter(x => x.e.pr < 0), dbt = debtors(), dSum = dbt.reduce((a, c) => a + econ(c).debt, 0);
    const sVal = ST.reduce((a, x) => a + x.q * x.b, 0), crPct = t.ld ? t.sl / t.ld * 100 : 0;
    const att = [
      ...loss.map(x => ({ i: 'alert', c: 'bad', t: `${x.c.n}: заказ в минус`, s: `После всех расходов ${tg(x.e.pr)} · открыть разбор`, act: 'cli', arg: x.i })),
      { i: 'wallet', c: 'warn', t: `${dbt.length} клиента должны ${mln(dSum)}`, s: dbt.slice(0, 2).map(c => c.n).join(', ') + '…', act: 'go', arg: 'clients' },
      ...neg.map(c => ({ i: 'alert', c: 'bad', t: `${c.ch}: ${c.n} в минусе`, s: `ROMI ${sgn(cr(c, 'dec').romi)} · потрачено ${tg(c.dec[0])}`, act: 'pick', arg: c.id })),
      { i: 'box', c: 'warn', t: `${low().length} товара заканчиваются на складе`, s: low().slice(0, 2).map(s => s.n).join(', ') + '…', act: 'go', arg: 'stock' },
      { i: 'msg', c: 'info', t: (n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'клиент ждёт' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'клиента ждут' : 'клиентов ждут'} ответа в WhatsApp`)(LD.filter(l => chInfo(l).wait).length), s: (w => w ? `Дольше всех ждёт ${w.l.n} — ${wTag(w.x.wm)}` : 'Открыть чаты')(LD.map(l => ({ l, x: chInfo(l) })).filter(r => r.x.wm !== null).sort((a, b) => b.x.wm - a.x.wm)[0]), act: 'chats', arg: 'wait' }
    ];
    return `
<div class="ph"><div><h1>${hello()}, Алмас</h1><p>Вторник, 15 декабря. Сегодня ${today.length} выездов, ${n0} новые заявки и ${neg.length} креатива, которые не окупаются.</p></div>
<div class="pa">${dpick(R)}<button class="btn ghost" data-act="lead">${ic('plus', 16)}Заявка</button></div></div>
<div class="grid k5">
  ${kpi(isM ? 'Выручка за декабрь' : 'Выручка', rev, 'mln', isM ? `Прогноз на месяц ${mln(fc)}<div class="pb"><i style="width:${Math.min(100, DEC.rev / PLAN * 100)}%"></i></div>` : `${dlt(rev, B.rev, vs)}<div class="pb"><i style="width:${Math.min(100, rev / planP * 100)}%"></i></div>`, 'hero', badge(Math.round(rev / (isM ? PLAN : planP) * 100) + '% плана', '', false))}
  ${kpi('Продажи', t.sl, 'num', `Чек ${tg(t.sl ? t.rv / t.sl : 0)} · ${dlt(t.sl, B.t.sl, vs)}`)}
  ${kpi('Заявки', t.ld, 'num', `Цена ${tg(pd.ld ? pd.sp / pd.ld : 0)} · ${dlt(t.ld, B.t.ld, vs)}`)}
  ${kpi('Окупаемость рекламы', romi, 'pct', `Вложили ${tg(pd.sp)}, ROMI`, '', badge(romi >= 100 ? 'окупается' : romi >= 0 ? 'на грани' : 'в минусе', romi >= 100 ? 'good' : romi >= 0 ? 'warn' : 'bad'))}
  ${kpi('Чистая прибыль', pr, 'mln', isM ? 'После рекламы, закупа и зарплат' : `${dlt(pr, B.pr, vs)} · после всех расходов`)}
</div>
<div class="grid k5">
  ${kpi('Замеры проведены', t.ms, 'num', `Из ${num(fsteps(t)[2].v)} назначенных · в календаре впереди ${zPlan}`)}
  ${kpi('Монтажи', CL.filter(c => c.st === 'Монтаж').length, 'num', `Объектов в работе · ещё ${monPlan} в календаре`)}
  ${kpi('Конверсия в продажу', crPct, 'p', `Заявка → замер ${Math.round(t.ld ? t.ms / t.ld * 100 : 0)}% · замер → продажа ${Math.round(t.ms ? t.sl / t.ms * 100 : 0)}%`)}
  ${kpi('Остатки на складе', sVal, 'mln', `По закупу · ${low().length} позиций заканчиваются`, '', low().length ? badge('заказать', 'bad') : '')}
  ${kpi('Клиенты должны', dSum, 'tg', `${dbt.length} клиента не доплатили`)}
</div>
<div class="grid g21">
  <div class="card"><div class="ch"><div><h3>Выручка и прибыль по месяцам</h3><div class="sub">2026 год · декабрь по 15-е число</div></div>${legend()}</div>
    <div class="cw"><svg class="chart" data-chart="months" style="height:270px" role="img" aria-label="Выручка и прибыль по месяцам"></svg></div></div>
  <div class="card"><div class="ch"><div><h3>Воронка · ${R.lbl}</h3><div class="sub">Сколько клиентов переходит на следующий этап</div></div><a class="lnk" href="#${S.r}-leads">Заявки ${ic('arrow', 14)}</a></div>
    ${funnel(fsteps(t))}<p class="sub" style="margin:14px 0 0">Из заявки в продажу: <b style="color:var(--ink)">${Math.round(t.ld ? t.sl / t.ld * 100 : 0)}%</b></p></div>
</div>
<div class="grid g21">
  <div class="card"><div class="ch"><div><h3>Сколько заработали на каждом клиенте</h3><div class="sub">Заказы за ${R.lbl} · заказ минус закупка, монтаж, реклама и бонус менеджера</div></div><a class="lnk" href="#${S.r}-clients">Все клиенты ${ic('arrow', 14)}</a></div>
    <div class="scroll top5" style="max-height:430px"><table class="tbl" style="min-width:760px"><thead><tr><th>Клиент</th><th class="r">Заказ</th><th class="r">Закупка</th><th class="r">Все расходы</th><th class="r">Чистая прибыль</th><th>Маржа</th></tr></thead><tbody>
    ${ec.map(x => `<tr class="cl" data-act="cli" data-arg="${x.i}" tabindex="0"><td class="nm"><b>${esc(x.c.n)}</b><span>${esc(x.c.o)}</span></td><td class="r">${tg(x.c.sum)}</td><td class="r">${tg(x.e.pur)}</td><td class="r">${tg(x.e.cost)}</td><td class="r ${x.e.pr < 0 ? 'bad' : 'good'}-t"><b>${tg(x.e.pr)}</b></td><td>${mbar(x.e.m)}</td></tr>`).join('') || `<tr><td colspan="6" class="sub" style="padding:18px 4px">За этот период новых заказов нет. Выберите период длиннее.</td></tr>`}
    </tbody></table></div></div>
  <div class="card"><div class="ch"><div><h3>Работа менеджера</h3><div class="sub">Айгерим Сеитова · ${R.lbl}</div></div><a class="lnk" href="#mgr-day">Её кабинет ${ic('arrow', 14)}</a></div>
    ${[['inbox', 'Заявок обработано', `${num(t.ld)} · ответ в среднем за 7 мин`], ['cal', 'Довела до замера', `${num(t.ms)} · ${Math.round(t.ld ? t.ms / t.ld * 100 : 0)}% заявок`], ['check', 'Продаж', `${num(t.sl)} на ${mln(rev)}`], ['alert', 'Отказов', `${num(t.ld * 0.21)} · чаще всего «дорого»`], ['wallet', 'Начислено зарплаты', isM ? `${tg(SAL[0].calc())} · оклад + 3%` : `${tg(250000 / DAYS * R.n + rev * 0.03)} · оклад за ${R.n} дн. + 3%`]].map(([i, a, b]) => `<div class="li"><span class="ico">${ic(i, 18)}</span><div class="tx"><b>${a}</b><span>${b}</span></div></div>`).join('')}</div>
</div>
<div class="grid g3">
  <div class="card"><div class="ch"><div><h3>Какие креативы окупаются</h3><div class="sub">ROMI · ${R.lbl} · нажмите, чтобы открыть</div></div></div>${romiBars(paid(CR), 'cur')}</div>
  <div class="card"><div class="ch"><div><h3>Сегодня в календаре</h3><div class="sub">Замеры, монтажи и сервис</div></div><a class="lnk" href="#${S.r}-cal">Неделя ${ic('arrow', 14)}</a></div>
    ${today.map(e => `<div class="li cl" data-act="evo" data-arg="${evN() || e.id}" role="button" tabindex="0"><span class="tm">${hh(e.s)}</span><div class="tx"><b>${TY[e.ty]} · ${esc(e.c)}</b><span>${esc(e.a)} · ${esc(e.w)}</span></div></div>`).join('')}</div>
  <div class="card"><div class="ch"><div><h3>Требует внимания</h3><div class="sub">Что стоит сделать сегодня</div></div></div>
    ${att.map(a => `<div class="li cl" data-act="${a.act}" data-arg="${a.arg}"><span class="ico ${a.c}">${ic(a.i, 18)}</span><div class="tx"><b>${esc(a.t)}</b><span>${esc(a.s)}</span></div>${ic('arrow', 16)}</div>`).join('')}</div>
</div>`;
  },

  day() {
    const t = tot(CR, 'dec'), n0 = LD.filter(l => l.st === 0), today = EV.filter(e => e.d === TODAY).sort((a, b) => a.s - b.s);
    const tasks = [
      ...LD.filter(l => l.st === 3).map(l => ({ i: 'msg', c: 'warn', t: `Дожать до продажи: ${l.n}`, s: `Замер проведён ${l.t} · смета ${tg(l.sum)}`, act: 'go', arg: 'leads' })),
      ...debtors().map(c => ({ i: 'wallet', c: 'info', t: `Напомнить об оплате: ${c.n}`, s: `Осталось доплатить ${tg(econ(c).debt)}`, act: 'cli', arg: CL.indexOf(c) })),
      { i: 'check', c: 'good', t: 'Попросить отзыв: Автомойка «Жуу»', s: 'Монтаж завершён 2 декабря', act: 'cli', arg: CL.findIndex(c => c.n.includes('Жуу')) }
    ];
    return `
<div class="ph"><div><h1>${hello()}, Айгерим</h1><p>Вторник, 15 декабря. ${n0.length} новые заявки ждут ответа, ${today.length} выездов и ${tasks.length} задач на сегодня.</p></div>
<div class="pa"><button class="btn ghost" data-act="zam">${ic('cal', 16)}На замер</button><button class="btn ghost" data-act="lead">${ic('plus', 16)}Заявка</button></div></div>
<div class="grid k5">
  ${kpi('Мои продажи за декабрь', DEC.rev, 'mln', `План 12 млн ₸<div class="pb"><i style="width:${Math.min(100, DEC.rev / PLAN * 100)}%"></i></div>`, 'hero', badge(Math.round(DEC.rev / PLAN * 100) + '% плана', '', false))}
  ${kpi('Ждут ответа', n0.length, 'num', 'Самая давняя — 26 минут', '', n0.length ? badge('ответить', 'bad') : '')}
  ${kpi('Выезды сегодня', today.length, 'num', `Замеров ${today.filter(e => e.ty === 'zam').length} · монтажей ${today.filter(e => e.ty === 'mon').length}`)}
  ${kpi('Моя конверсия', t.ld ? t.sl / t.ld * 100 : 0, 'p', `${t.sl} продаж из ${t.ld} заявок`)}
  ${kpi('Моя зарплата', SAL[0].calc(), 'tg', 'Оклад 250 000 ₸ + 3% от продаж')}
</div>
<div class="grid g3">
  <div class="card"><div class="ch"><div><h3>Ответить сейчас</h3><div class="sub">Новые заявки из рекламы</div></div><a class="lnk" href="#${S.r}-leads">Все заявки ${ic('arrow', 14)}</a></div>
    ${n0.map(l => `<div class="li"><button class="wa" data-act="chat" data-arg="${l.id}" title="Открыть чат" aria-label="Открыть чат">${ic('msg', 16)}</button><div class="tx"><b>${esc(l.n)} · ${esc(l.city)}</b><span>${esc(l.need)} · ${esc(srcName(l.src))} · ${esc(l.t)}</span></div><button class="mini acc" data-act="mv" data-arg="${l.id}">Взять</button></div>`).join('') || '<p class="sub">Все заявки разобраны</p>'}</div>
  <div class="card"><div class="ch"><div><h3>Сегодня выезды</h3><div class="sub">Замеры, монтажи и сервис</div></div><a class="lnk" href="#${S.r}-cal">Календарь ${ic('arrow', 14)}</a></div>
    ${today.map(e => `<div class="li cl" data-act="evo" data-arg="${evN() || e.id}" role="button" tabindex="0"><span class="tm">${hh(e.s)}</span><div class="tx"><b>${TY[e.ty]} · ${esc(e.c)}</b><span>${esc(e.a)} · ${esc(e.w)}</span></div></div>`).join('')}</div>
  <div class="card"><div class="ch"><div><h3>Задачи</h3><div class="sub">Система собирает их сама</div></div></div>
    ${tasks.map(a => `<div class="li cl" data-act="${a.act}" data-arg="${a.arg}"><span class="ico ${a.c}">${ic(a.i, 18)}</span><div class="tx"><b>${esc(a.t)}</b><span>${esc(a.s)}</span></div>${ic('arrow', 16)}</div>`).join('')}</div>
</div>`;
  },

  leads() {
    const cols = STAGES.map((st, i) => {
      const ls = LD.filter(l => l.st === i);
      const sum = ls.reduce((a, l) => a + (l.sum || 0), 0);
      return `<div class="col${i === 5 ? ' rej' : ''}"><h4>${st}<span class="badge">${ls.length}</span>${sum ? `<small>${tg(sum)}</small>` : ''}</h4>
      ${ls.map(l => { const ne = evOf(l)[0]; return `<div class="lc" data-act="lopen" data-arg="${l.id}" role="button" tabindex="0" aria-label="Открыть карточку: ${esc(l.n)}"><div class="lt"><b>${esc(l.n)}</b><span class="sub">${esc(l.t)}</span></div>
        <div>${esc(l.need)}</div>
        <div class="meta"><span class="badge">${esc(srcName(l.src))}</span>${ic('pin', 13)}${esc(l.city)}</div>
        ${ne && l.st < 4 ? `<div class="lev t-${ne.ty}">${ic('cal', 13)}${TY[ne.ty]} · ${WEEK[ne.d].toLowerCase()} ${14 + ne.d}, ${hh(ne.s)}</div>` : ''}${l.sum ? `<div class="sum">${tg(l.sum)}</div>` : ''}${l.why ? `<div class="sub">Причина: ${esc(l.why)}</div>` : ''}
        ${i < 4 ? `<div class="la"><button class="wa" data-act="chat" data-arg="${l.id}" title="Открыть чат" aria-label="Открыть чат">${ic('msg', 16)}</button><div class="sp"></div><button class="mini" data-act="rej" data-arg="${l.id}">Отказ</button><button class="mini acc" data-act="mv" data-arg="${l.id}">${i === 3 ? 'Продано' : i === 2 ? 'Проведён' : i === 1 ? 'На замер' : 'Дальше'} ${ic('arrow', 14)}</button></div>` : ''}
      </div>`; }).join('')}</div>`;
    }).join('');
    const t = tot(CR, 'dec');
    return `
<div class="ph"><div><h1>Заявки</h1><p>Всё, что приходит с рекламы. Нажмите на карточку, чтобы открыть всё о клиенте: контакты, переписку, выезды и историю.</p></div>
<div class="pa"><button class="btn ghost" data-act="flow">${ic('msg', 16)}Как появляется заявка</button><button class="btn ghost" data-act="zam">${ic('cal', 16)}На замер</button><button class="btn" data-act="lead">${ic('plus', 16)}Новая заявка</button></div></div>
<div class="grid k5">
  ${kpi('Заявок за декабрь', t.ld, 'num', 'С рекламы, 2ГИС и по рекомендации')}
  ${kpi('Дошли до замера', t.ms / t.ld * 100, 'p', `${t.ms} замеров`)}
  ${kpi('Купили', t.sl / t.ld * 100, 'p', `${t.sl} продаж из ${t.ld} заявок`)}
  ${kpi('Время первого ответа', 7, 'num', 'минут в среднем, цель до 10')}
</div>
<div class="card cvc"><div class="ch"><div><h3>Конверсия по этапам</h3><div class="sub">Декабрь, 1–15 · какая часть клиентов доходит до следующего шага</div></div></div>
  <div class="cvs">${fsteps(t).map((s, i, a) => `${i ? `<span class="cva">${ic('arrow', 14)}<b>${a[i - 1].v ? Math.round(s.v / a[i - 1].v * 100) : 0}%</b></span>` : ''}<div class="cvi"><span>${s.l}</span><b>${num(s.v)}</b></div>`).join('')}</div></div>
<div class="kb">${cols}</div>`;
  },

  cal() {
    evN();
    const H0 = 8, H1 = 20, PX = 52;
    let g = `<div class="cg"><div></div>${WEEK.map((w, i) => `<div class="dh${i === TODAY ? ' td' : ''}${i === S.cday ? ' sel' : ''}">${w}<b>${14 + i}</b></div>`).join('')}
      <div class="hc">${Array.from({ length: H1 - H0 }, (_, k) => `<span style="top:${k * PX}px">${H0 + k}:00</span>`).join('')}</div>`;
    g += WEEK.map((w, d) => {
      const evs = EV.filter(e => e.d === d).sort((a, b) => a.s - b.s);
      let ends = [], grp = [], gEnd = 0;
      const flush = () => { grp.forEach(e => { e.n = ends.length; }); ends = []; grp = []; };
      evs.forEach(e => {
        if (e.s >= gEnd) flush();
        let l = ends.findIndex(x => x <= e.s); if (l < 0) l = ends.length;
        ends[l] = e.s + e.du; e.l = l; grp.push(e); gEnd = Math.max(gEnd, e.s + e.du);
      });
      flush();
      return `<div class="dc${d === TODAY ? ' td' : ''}${d === S.cday ? ' sel' : ''}" style="height:${(H1 - H0) * PX}px">${d === TODAY ? `<i class="now" style="top:${(11.6 - H0) * PX}px"></i>` : ''}${evs.map((e, k) => `<div class="ev t-${e.ty}${e.id === S.hl ? ' nw' : ''}" data-act="evo" data-arg="${e.id}" role="button" tabindex="0" style="top:${(e.s - H0) * PX}px;height:${e.du * PX - 4}px;left:calc(${e.l / e.n * 100}% + 2px);width:calc(${100 / e.n}% - 4px);animation-delay:${k * 30}ms" title="${esc(`${hh(e.s)} ${TY[e.ty]} · ${e.c} · ${e.a} · ${e.w}`)}"><b>${hh(e.s)} ${TY[e.ty]}</b><span>${esc(e.c)}</span>${e.du > 1 && e.n === 1 ? `<small>${esc(e.a)}</small><small>${esc(e.w)}</small>` : e.du > 1 ? `<small>${esc(e.w)}</small>` : ''}</div>`).join('')}</div>`;
    }).join('') + '</div>';
    const today = EV.filter(e => e.d === S.cday).sort((a, b) => a.s - b.s);
    const cnt = ty => EV.filter(e => e.ty === ty).length;
    const dT = S.cday === TODAY ? 'Сегодня, вторник' : `${WDF[S.cday][0].toUpperCase() + WDF[S.cday].slice(1)}, ${14 + S.cday} декабря`;
    return `
<div class="ph"><div><h1>Календарь</h1><p>14–20 декабря. Новая запись сразу встаёт сюда и подсвечивается. Нажмите на выезд, чтобы открыть, перенести или отменить.</p></div>
<div class="pa"><div class="lg"><span><i style="background:var(--info)"></i>Замер · ${cnt('zam')}</span><span><i style="background:var(--acc)"></i>Монтаж · ${cnt('mon')}</span><span><i style="background:var(--warn)"></i>Сервис · ${cnt('srv')}</span></div><button class="btn" data-act="zam">${ic('plus', 16)}Записать на замер</button></div></div>
<div class="grid g31">
  <div class="card"><div class="dsel" role="tablist" aria-label="День недели">${WEEK.map((w, i) => `<button role="tab" aria-selected="${i === S.cday}" class="${i === S.cday ? 'on' : ''}${i === TODAY ? ' td' : ''}" data-act="cday" data-arg="${i}"><span>${w}</span><b>${14 + i}</b><i>${EV.filter(e => e.d === i).length || ''}</i></button>`).join('')}</div><div class="scroll">${g}</div></div>
  <div class="card"><div class="ch"><div><h3>${dT}</h3><div class="sub">${today.length ? `${today.length} ${today.length === 1 ? 'выезд' : today.length < 5 ? 'выезда' : 'выездов'} · нажмите, чтобы открыть` : 'Выездов нет'}</div></div></div>
    ${today.map(e => `<div class="li cl${e.id === S.hl ? ' nw' : ''}" data-act="evo" data-arg="${e.id}" role="button" tabindex="0"><span class="ico ${e.ty === 'zam' ? 'info' : e.ty === 'mon' ? 'good' : 'warn'}">${ic(e.ty === 'zam' ? 'ruler' : 'tool', 18)}</span><div class="tx"><b>${hh(e.s)} · ${esc(e.c)}</b><span>${TY[e.ty]} · ${esc(e.a)}<br>${esc(e.w)}</span></div></div>`).join('')}
    <div class="ch" style="margin:18px 0 8px"><h3>Загрузка мастеров</h3></div>
    ${[['Айгерим', 'замеры', 9], ['Ерлан', 'монтаж', 30], ['Данияр', 'монтаж', 16], ['Руслан', 'монтаж', 13]].map(([n, r, h]) => `<div class="fr" style="margin-bottom:10px"><div class="t"><span>${n} · ${r}</span><b>${h} ч</b></div><div class="trk" style="height:8px"><i style="width:${h / 40 * 100}%"></i></div></div>`).join('')}
  </div>
</div>`;
  },

  clients() {
    const t = tot(CR, 'dec');
    const inWork = CL.filter(c => c.st === 'Монтаж').length;
    const rej = LD.filter(l => l.st === 5).length + 109, own = S.r === 'own';
    const all = CL.map(econ), prS = all.reduce((a, e) => a + e.pr, 0), cS = all.reduce((a, e) => a + e.cost, 0), dS = all.reduce((a, e) => a + e.debt, 0);
    return `
<div class="ph"><div><h1>Клиенты</h1><p>Вся база в одном месте: кто, где живёт, что заказал, на какую сумму и с какой рекламы пришёл${own ? ', сколько на него потратили и сколько заработали' : ''}. Нажмите на клиента, чтобы открыть карточку.</p></div></div>
<div class="grid k5">
  ${kpi('Всего клиентов', BASE + CL.length, 'num', 'Включая 1 249 из старых таблиц', 'hero')}
  ${kpi('Новые в декабре', t.sl, 'num', `${CR[8].dec[3]} пришли по рекомендации`)}
  ${own ? kpi('Заработали на клиентах', prS, 'mln', `Декабрь · закупка ${mln(all.reduce((a, e) => a + e.pur, 0))} · все расходы ${mln(cS)}`) : kpi('Сейчас в монтаже', inWork, 'num', 'Объекты в работе')}
  ${kpi('Должны доплатить', dS, 'tg', `${debtors().length} клиента с остатком`)}
  ${kpi('Не купили после заявки', rej, 'num', 'Можно вернуть рассылкой')}
</div>
<div class="card">
  <div class="tools"><label class="inp s">${ic('search', 16)}<input id="cq" placeholder="Имя, телефон, адрес, заказ" value="${esc(S.q)}" autocomplete="off"></label>
  <div class="chips">${['Все', 'Новый', 'Монтаж', 'Завершён', 'Сервис'].map(s => chip(S.cst === s, 'cst', s, s)).join('')}</div></div>
  <div class="scroll"><table class="tbl" style="min-width:1100px"><thead><tr><th>Клиент</th><th>Город и адрес</th><th>Что заказал</th><th class="r">Сумма</th>${own ? '<th class="r">Закупка</th><th class="r">Чистая прибыль</th>' : '<th class="r">Оплата</th>'}<th>Откуда пришёл</th><th class="r">Дата</th><th>Статус</th></tr></thead><tbody id="ctb">${clientRows()}</tbody></table></div>
</div>`;
  },

  ads() {
    const list = CR.filter(c => S.ch === 'Все' || c.ch === S.ch);
    const t = tot(list), p = tot(paid(list)), romi = romiOf(p);
    const chans = ['Все', ...new Set(CR.map(c => c.ch))];
    const sel = list.find(c => c.id === S.sel) || list[0];
    const x = cr(sel), [stl, stc] = status(x.romi);
    const ret = x.sp ? (x.rv * MARGIN) / x.sp : 0;
    const advice = { good: 'Окупается. Можно поднять бюджет на 20–30% и следить, чтобы цена заявки не выросла.', warn: 'На грани. Заявки есть, но до замера доходят плохо: проверьте аудиторию и первое сообщение менеджера.', bad: 'Не окупается. Остановите показ или замените креатив, деньги лучше перевести в окупаемые.', info: 'Бесплатный канал: заявки без затрат на рекламу. Просите довольных клиентов о рекомендации и отзыве.' }[stc];
    const byCh = [...new Set(CR.map(c => c.ch))].map((ch, i) => ({ l: ch, v: tot(CR.filter(c => c.ch === ch)).ld, c: `var(--c${Math.min(i + 1, 5)})` })).sort((a, b) => b.v - a.v).map((p2, i) => ({ ...p2, c: `var(--c${Math.min(i + 1, 5)})` }));
    const rows = list.map(c => {
      const r = cr(c), [l, cl] = status(r.romi);
      return `<tr class="cl${c.id === sel.id ? ' sel' : ''}${c.off ? ' off' : ''}" data-act="sel" data-arg="${c.id}" tabindex="0">
        <td class="nm"><b>${esc(c.n)}</b><span>${esc(c.ch)}${c.f ? ' · ' + esc(c.f) : ''} · ${esc(c.tag)}${c.off ? ' · остановлен' : ''}</span></td>
        <td class="r">${r.sp ? tg(r.sp) : '—'}</td><td class="r">${r.ld}</td><td class="r">${r.sp ? tg(r.cpl) : '—'}</td><td class="r">${r.ms}</td><td class="r">${r.sl}</td>
        <td class="r">${r.sp && r.sl ? tg(r.cac) : '—'}</td><td class="r"><b>${tg(r.rv)}</b></td><td class="r ${cl}-t"><b>${r.romi === null ? '∞' : sgn(r.romi)}</b></td><td>${badge(l, cl)}</td></tr>`;
    }).join('');
    return `
<div class="ph"><div><h1>Сквозная аналитика</h1><p>Путь каждого тенге: креатив → заявка → замер → продажа → деньги в кассе. Видно, какая реклама окупается, а какая съедает бюджет.</p></div>
<div class="pa chips">${chip(S.per === 'dec', 'per', 'dec', 'Декабрь, 1–15')}${chip(S.per === 'nov', 'per', 'nov', 'Ноябрь')}</div></div>
<div class="chips" style="margin-bottom:14px">${chans.map(c => chip(S.ch === c, 'ch', c, c)).join('')}</div>
<div class="grid k5">
  ${kpi('ROMI рекламы', romi, 'pct', `Каждый 1 ₸ рекламы принёс ${(p.sp ? (p.rv * MARGIN) / p.sp : 0).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ₸ прибыли`, 'hero')}
  ${kpi('Расход на рекламу', p.sp, 'tg', `${paid(list).length} платных источников`)}
  ${kpi('Заявки', t.ld, 'num', `Цена заявки ${tg(p.ld ? p.sp / p.ld : 0)}`)}
  ${kpi('Продажи', t.sl, 'num', `Цена продажи ${tg(p.sl ? p.sp / p.sl : 0)}`)}
  ${kpi('Выручка', t.rv, 'mln', `Маржа ${Math.round(MARGIN * 100)}% → ${mln(t.rv * MARGIN)} валовой прибыли`)}
</div>
<div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Креативы</h3><div class="sub">Нажмите на креатив — откроется подробная карточка: кабинет, заявки, конверсия, окупаемость</div></div>
  <div class="lg"><span>${badge('Окупается', 'good')}</span><span>${badge('На грани', 'warn')}</span><span>${badge('Не окупается', 'bad')}</span></div></div>
  <div class="scroll"><table class="tbl" style="min-width:1060px"><thead><tr><th>Креатив</th><th class="r">Расход</th><th class="r">Заявки</th><th class="r">Цена заявки</th><th class="r">Замеры</th><th class="r">Продажи</th><th class="r">Цена продажи</th><th class="r">Выручка</th><th class="r">ROMI</th><th>Статус</th></tr></thead><tbody>${rows}</tbody></table></div></div>
<div class="grid g3">
  <div class="card"><div class="ch"><div><h3>${esc(sel.n)}</h3><div class="sub">${esc(sel.ch)}${sel.f ? ' · ' + esc(sel.f) : ''}</div></div>${badge(stl, stc)}</div>
    ${funnel([{ l: 'Заявки', v: x.ld }, { l: 'Замеры', v: x.ms }, { l: 'Продажи', v: x.sl }])}
    <p style="margin:16px 0 6px">${x.sp ? `Вложили <b>${tg(x.sp)}</b>, получили <b>${tg(x.rv)}</b> выручки. 1 ₸ рекламы вернул <b>${ret.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ₸</b> прибыли.` : `Выручка <b>${tg(x.rv)}</b> без затрат на рекламу.`}</p>
    <p class="sub" style="margin:0 0 14px">${advice}</p>
    ${x.sp ? `<button class="btn ghost" data-act="off" data-arg="${sel.id}">${ic('pause', 16)}${sel.off ? 'Снова запустить' : 'Пометить к остановке'}</button>` : ''}</div>
  <div class="card"><div class="ch"><div><h3>ROMI по креативам</h3><div class="sub">Сколько процентов прибыли сверх вложенного</div></div></div>${romiBars(paid(list))}</div>
  <div class="card"><div class="ch"><div><h3>Откуда заявки</h3><div class="sub">По каналам за период</div></div></div>${donut(byCh)}</div>
</div>${srcCard()}`;
  },

  stock() {
    const units = ST.reduce((a, s) => a + s.q, 0), val = ST.reduce((a, s) => a + s.q * s.b, 0);
    return `
<div class="ph"><div><h1>Склад</h1><p>Основное оборудование покупается под заказ и записывается в карточку клиента. Здесь — то, что осталось после объектов, и расходники: если взяли со склада, это тоже уйдёт в расходы на клиента.</p></div>
<div class="pa"><button class="btn ghost" data-act="out">${ic('down', 16)}Списать на объект</button><button class="btn" data-act="inc">${ic('plus', 16)}Приход товара</button></div></div>
<div class="grid k5">
  ${kpi('Стоимость склада', val, 'mln', 'По закупочным ценам', 'hero')}
  ${kpi('Единиц на складе', units, 'num', `${ST.length} позиций в ${SCATS.length} категориях`)}
  ${kpi('Заканчиваются', low().length, 'num', 'Ниже минимального остатка', '', low().length ? badge('заказать', 'bad') : '')}
  ${kpi('Средняя наценка', ST.reduce((a, s) => a + (s.p / s.b - 1) * 100, 0) / ST.length, 'p', 'Продажа к закупу')}
</div>
<div class="grid g31">
  <div class="card">
    <div class="tools"><label class="inp s">${ic('search', 16)}<input id="sq" placeholder="Товар или модель" value="${esc(S.sq)}" autocomplete="off"></label>
    <div class="chips">${['Все', ...SCATS].map(c => chip(S.scat === c, 'scat', c, c)).join('')}</div></div>
    <div class="scroll"><table class="tbl" style="min-width:820px"><thead><tr><th>Товар</th><th>Категория</th><th>Остаток</th><th class="r">Закуп</th><th class="r">Продажа</th><th class="r">Наценка</th><th>Статус</th></tr></thead><tbody id="stb">${stockRows()}</tbody></table></div>
  </div>
  <div class="card"><div class="ch"><div><h3>Движение товара</h3><div class="sub">Последние операции</div></div></div>
    ${MV.slice(0, 8).map(m => `<div class="li"><span class="ico ${m.in ? 'good' : ''}">${ic(m.in ? 'down' : 'upr', 16)}</span><div class="tx"><b>${m.in ? '+' : '−'}${m.q} · ${esc(m.n)}</b><span>${esc(m.d)} · ${esc(m.o)}</span></div></div>`).join('')}</div>
</div>`;
  },

  money() {
    const exp = DEC.ad + DEC.cost, pr = profit(DEC), mxE = Math.max(...EXP.map(e => e.v));
    const salT = SAL.reduce((a, s) => a + s.calc(), 0);
    return `
<div class="ph"><div><h1>Финансы</h1><p>Деньги бизнеса за декабрь: сколько пришло, куда ушло и сколько осталось. Зарплаты считаются сами по схеме каждого сотрудника.</p></div>
<div class="pa"><button class="btn" data-act="exp">${ic('plus', 16)}Добавить расход</button></div></div>
<div class="grid k5">
  ${kpi('Чистая прибыль', pr, 'mln', `Рентабельность ${Math.round(pr / DEC.rev * 100)}%`, 'hero')}
  ${kpi('Выручка', DEC.rev, 'mln', `${t0().sl} продаж`)}
  ${kpi('Расходы', exp, 'mln', 'Вместе с рекламой и зарплатами')}
  ${kpi('Фонд зарплат', salT, 'tg', `${SAL.length} сотрудника`)}
</div>
<div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Выручка и прибыль по месяцам</h3><div class="sub">Наведите на месяц, чтобы увидеть расходы</div></div>${legend()}</div>
  <div class="cw"><svg class="chart" data-chart="months" style="height:280px" role="img" aria-label="Выручка и прибыль по месяцам"></svg></div></div>
${payCard()}
<div class="grid g12">
  <div class="card"><div class="ch"><div><h3>Расходы по статьям</h3><div class="sub">Декабрь · всего ${tg(exp)}</div></div></div>
    <div class="hb">${EXP.slice().sort((a, b) => b.v - a.v).map((e, i) => `<div class="hr"><span class="n">${esc(e.k)}</span><div class="trk"><i style="width:${e.v / mxE * 100}%;--d:${i}"></i></div><span class="val">${(e.v / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} млн</span></div>`).join('')}</div></div>
  <div class="card"><div class="ch"><div><h3>Зарплаты за декабрь</h3><div class="sub">Начисляются автоматически по продажам и монтажам</div></div></div>
    <div class="scroll"><table class="tbl" style="min-width:620px"><thead><tr><th>Сотрудник</th><th>Схема</th><th class="r">Начислено</th><th>Статус</th><th></th></tr></thead><tbody>
    ${SAL.map((s, i) => `<tr><td class="nm"><b>${esc(s.n)}</b><span>${esc(s.r)}</span></td><td class="sub c-wide">${esc(s.sch)}</td><td class="r"><b>${tg(s.calc())}</b></td><td>${s.paid ? badge('Выплачено', 'good') : badge('К выплате', 'warn')}</td><td class="r c-btn"><button class="mini" data-act="pay" data-arg="${i}">${s.paid ? 'Отменить' : 'Выплатить'}</button></td></tr>`).join('')}
    </tbody></table></div></div>
</div>`;
  },

  reports() {
    const rows = MON.map(m => `<tr><td><b>${m.m}${m === DEC ? ' (1–15)' : ''}</b></td><td class="r">${tg(m.rev)}</td><td class="r">${tg(m.ad)}</td><td class="r">${tg(m.cost)}</td><td class="r"><b>${tg(profit(m))}</b></td><td class="r">${m.o}</td><td class="r good-t">${sgn((m.rev * MARGIN - m.ad) / m.ad * 100)}</td></tr>`).join('');
    return `
<div class="ph"><div><h1>Отчёты</h1><p>Старые таблицы подключены к системе, новые отчёты собираются сами каждый месяц. Любой отчёт можно скопировать в Excel.</p></div>
<div class="pa"><button class="btn" data-act="csv">${ic('copy', 16)}Скопировать для Excel</button></div></div>
<div class="grid g12">
  <div class="card"><div class="ch"><div><h3>Подключённые таблицы</h3><div class="sub">Импорт из Excel и Google Таблиц</div></div></div>
    <div id="rpl">${RP.map(r => `<div class="li"><span class="ico">${ic('sheet', 18)}</span><div class="tx"><b>${esc(r.n)}</b><span>${esc(r.s)}</span></div><span class="ftag${r.k === 'SHEETS' ? ' sh' : ''}">${r.k}</span></div>`).join('')}</div>
    <label class="drop" id="drop" for="up">${ic('upload', 22)}<b>Перетащите старый отчёт сюда</b><span class="sub">.xlsx, .xls или .csv — колонки сопоставим с полями CRM</span></label>
    <input type="file" id="up" accept=".xlsx,.xls,.csv" hidden></div>
  <div class="card"><div class="ch"><div><h3>Сводка по месяцам, 2026</h3><div class="sub">Собирается автоматически из продаж, рекламы и расходов</div></div></div>
    <div class="scroll"><table class="tbl" style="min-width:720px"><thead><tr><th>Месяц</th><th class="r">Выручка</th><th class="r">Реклама</th><th class="r">Прочие расходы</th><th class="r">Прибыль</th><th class="r">Продажи</th><th class="r">ROMI</th></tr></thead><tbody>${rows}</tbody></table></div></div>
</div>
<div class="grid g3">
  ${[['Ноябрь 2026', 'Прибыль 2,55 млн ₸ · 52 продажи'], ['Октябрь 2026', 'Прибыль 2,34 млн ₸ · 48 продаж'], ['Сентябрь 2026', 'Прибыль 2,18 млн ₸ · 45 продаж']].map(([m, s]) => `<div class="card"><div class="ch"><div><h3>${m}</h3><div class="sub">${s}</div></div>${badge('Готов', 'good')}</div>
    ${['Прибыли и убытки', 'Окупаемость рекламы', 'Остатки склада', 'Зарплаты'].map(r => `<div class="li"><span class="ico">${ic('file', 16)}</span><div class="tx"><b>${r}</b></div></div>`).join('')}</div>`).join('')}
</div>`;
  }
};
const t0 = () => tot(CR, 'dec');

// Оплаты по способам: сумма, сколько клиентов, сколько платежей; касса наличных — у кого деньги
function payCard() {
  payN();
  const all = CL.flatMap(c => (c.pays || []).map(p => ({ ...p, c: c.n }))), tot = all.reduce((a, p) => a + p.v, 0) || 1;
  const rows = Object.keys(PM).map(m => { const ps = all.filter(p => p.m === m); return { m, v: ps.reduce((a, p) => a + p.v, 0), n: ps.length, cl: new Set(ps.map(p => p.c)).size }; }).sort((a, b) => b.v - a.v);
  const cash = all.filter(p => p.m === 'cash'), cashT = cash.reduce((a, p) => a + p.v, 0);
  const byP = TAKERS.map(t => ({ t, v: cash.filter(p => p.by === t).reduce((a, p) => a + p.v, 0) })).filter(x => x.v);
  return `<div class="card pyc" style="margin-bottom:14px"><div class="ch"><div><h3>Как платят клиенты</h3><div class="sub">Декабрь, 1–15 · ${all.length} платежей на ${tg(tot)}. Способ указывают при каждой оплате.</div></div></div>
  <div class="pyg">
    <div><div class="pys" role="img" aria-label="Доли способов оплаты">${rows.filter(r => r.v).map(r => `<i style="flex:${r.v};background:${PM[r.m].c}" title="${PM[r.m].n}: ${Math.round(r.v / tot * 100)}%"></i>`).join('')}</div>
      <table class="tbl pyt"><thead><tr><th>Способ</th><th class="r">Клиентов</th><th class="r">Платежей</th><th class="r">Сумма</th><th class="r">Доля</th></tr></thead><tbody>
      ${rows.map(r => `<tr${r.v ? '' : ' class="off"'}><td>${pmTag(r.m)}</td><td class="r" data-l="Клиентов"><b>${r.cl}</b></td><td class="r" data-l="Платежей">${r.n}</td><td class="r" data-l="Сумма"><b>${tg(r.v)}</b></td><td class="r sub" data-l="Доля">${Math.round(r.v / tot * 100)}%</td></tr>`).join('')}
      </tbody></table></div>
    <div class="cashb"><span class="sub">Касса · наличные</span><b class="cbig">${tg(cashT)}</b><span class="sub">${(n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'клиент заплатил' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'клиента заплатили' : 'клиентов заплатили'}`)(new Set(cash.map(p => p.c)).size)} наличными</span>
      <h4>У кого наличные</h4>${byP.map(x => `<div class="fr"><div class="t"><span>${esc(x.t)}</span><b>${tg(x.v)}</b></div><div class="trk" style="height:6px"><i style="width:${x.v / cashT * 100}%;background:${PM.cash.c}"></i></div></div>`).join('')}
      <h4>Последние</h4>${cash.sort((a, b) => b.d - a.d).slice(0, 3).map(p => `<div class="py"><span>${esc(p.c)}</span><span class="sub">${p.d} дек · ${esc(p.by)}</span><b>${tg(p.v)}</b></div>`).join('')}</div>
  </div></div>`;
}
function clientRows() {
  const q = S.q.trim().toLowerCase();
  const fl = CL.filter(c => (S.cst === 'Все' || c.st === S.cst) && (!q || (c.n + c.ph + c.adr + c.o + c.city).toLowerCase().includes(q)));
  const own = S.r === 'own';
  return fl.map(c => { const e = econ(c); return `<tr class="cl crw${own ? ' own' : ''}" data-act="cli" data-arg="${CL.indexOf(c)}" tabindex="0"><td class="nm c-n"><b>${esc(c.n)}</b><span>${esc(c.ph)}</span></td><td class="nm c-a"><b>${esc(c.city)}</b><span>${esc(c.adr)}</span></td><td class="nm c-o" style="max-width:260px"><b style="font-weight:500">${esc(c.o)}</b><span>${esc(c.type)}</span></td><td class="r c-s"><b>${tg(c.sum)}</b></td>${own ? `<td class="r c-c">${tg(e.pur)}</td><td class="r c-p ${e.pr < 0 ? 'bad' : 'good'}-t"><b>${tg(e.pr)}</b></td>` : `<td class="r c-pay ${e.debt ? 'warn' : 'good'}-t">${e.debt ? 'Остаток ' + tg(e.debt) : 'Полностью'}<small class="pmw">${[...new Set((c.pays || []).map(p => PM[p.m].n.replace(' (счёт на оплату)', '')))].join(', ')}</small></td>`}<td class="c-src"><span class="badge">${esc(srcName(c.src))}</span></td><td class="r sub c-d">${c.d} дек</td><td class="c-st">${stB(c.st)}</td></tr>`; }).join('')
    || '<tr><td colspan="9" class="sub" style="text-align:center;padding:32px">Никого не нашли</td></tr>';
}
function stockRows() {
  const q = S.sq.trim().toLowerCase();
  const fl = ST.map((s, i) => ({ s, i })).filter(({ s }) => (S.scat === 'Все' || s.c === S.scat) && (!q || (s.n + s.m).toLowerCase().includes(q)));
  return fl.map(({ s, i }) => {
    const lo = s.q < s.min;
    return `<tr class="sr"><td class="nm"><b>${esc(s.n)}</b><span>${esc(s.m)}</span></td><td class="sub c-cat">${esc(s.c)}</td>
    <td class="c-q"><div class="stp"><button data-act="q" data-arg="${i}:-1" aria-label="Минус один">−</button><b>${s.q}</b><button data-act="q" data-arg="${i}:1" aria-label="Плюс один">+</button></div><div class="lvl${lo ? ' low' : ''}"><i style="width:${Math.min(100, s.q / (s.min * 2) * 100)}%"></i></div></td>
    <td class="r c-b">${tg(s.b)}</td><td class="r c-p">${tg(s.p)}</td><td class="r c-m">${Math.round((s.p / s.b - 1) * 100)}%</td>
    <td class="c-st">${!s.q && !s.min ? badge('Под заказ', 'info') : lo ? badge(`Мало, минимум ${s.min}`, 'bad') : badge('В наличии', 'good')}</td></tr>`;
  }).join('') || '<tr><td colspan="7" class="sub" style="text-align:center;padding:32px">Ничего не нашли</td></tr>';
}

/* ===== График по месяцам ===== */
function drawMonths(svg) {
  const W = svg.clientWidth, H = svg.clientHeight;
  if (!W || !H) return;
  const lol = S.v === 2, P = { l: 38, r: 8, t: 16, b: 26 };
  const fc = DEC.rev / DAY * DAYS;
  const max = Math.ceil(Math.max(fc, PLAN, ...MON.map(m => m.rev)) / 4e6) * 4e6;
  const n = MON.length, cw = (W - P.l - P.r) / n;
  const y = v => P.t + (H - P.t - P.b) * (1 - Math.max(0, v) / max), y0 = y(0);
  let s = '';
  for (let k = 0; k <= 4; k++) { const v = max * k / 4, yy = y(v); s += `<line class="gl" x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}"/><text class="ax" x="${P.l - 8}" y="${yy + 4}" text-anchor="end">${v ? v / 1e6 + 'м' : '0'}</text>`; }
  const yp = y(PLAN);
  s += `<line class="plan" x1="${P.l}" x2="${W - P.r}" y1="${yp}" y2="${yp}"/><text class="pl" x="${P.l + 6}" y="${yp - 6}">План 12 млн</text>`;
  MON.forEach((m, i) => {
    const cx = P.l + cw * i + cw / 2, pr = profit(m), cur = i === n - 1;
    let g = '';
    if (lol) {
      const a = cx - 4, b = cx + 4;
      if (cur) g += `<line class="ghost" x1="${a}" x2="${a}" y1="${y0}" y2="${y(fc)}"/><circle class="ghost" cx="${a}" cy="${y(fc)}" r="4.5"/>`;
      g += `<line class="rev bar" style="--i:${i}" x1="${a}" x2="${a}" y1="${y0}" y2="${y(m.rev)}"/><circle class="rev dp" style="--i:${i}" cx="${a}" cy="${y(m.rev)}" r="5"/>`;
      g += `<line class="prof bar" style="--i:${i}" x1="${b}" x2="${b}" y1="${y0}" y2="${y(pr)}"/><circle class="prof dp" style="--i:${i}" cx="${b}" cy="${y(pr)}" r="3.5"/>`;
    } else {
      const bw = Math.max(8, Math.min(cw * 0.58, 34)), x = cx - bw / 2, rx = Math.min(10, bw / 2);
      if (cur) g += `<rect class="ghost" x="${x}" y="${y(fc)}" width="${bw}" height="${y0 - y(fc)}" rx="${rx}"/>`;
      g += `<rect class="rev bar" style="--i:${i}" x="${x}" y="${y(m.rev)}" width="${bw}" height="${y0 - y(m.rev)}" rx="${rx}"/>`;
      g += `<rect class="prof bar" style="--i:${i}" x="${x}" y="${y(pr)}" width="${bw}" height="${y0 - y(pr)}" rx="${rx}"/>`;
    }
    g += `<text class="ax" x="${cx}" y="${H - 6}" text-anchor="middle">${cw < 30 ? m.m[0] : m.m}</text><rect class="hit" data-i="${i}" x="${P.l + cw * i}" y="${P.t}" width="${cw}" height="${H - P.t - P.b}"/>`;
    s += `<g class="col" data-i="${i}">${g}</g>`;
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s;
}
const tip = $('#tip');
function chartHover(svg) {
  svg.onmousemove = e => {
    const h = e.target.closest('.hit');
    if (!h) return hideTip(svg);
    const i = +h.dataset.i, m = MON[i];
    svg.classList.add('hov');
    $$('g.col', svg).forEach(g => g.classList.toggle('h', +g.dataset.i === i));
    tip.innerHTML = `<b>${m.m} 2026${i === 11 ? ', 1–15' : ''}</b><div><span>Выручка</span><span>${tg(m.rev)}</span></div><div><span>Реклама</span><span>${tg(m.ad)}</span></div><div><span>Прочие расходы</span><span>${tg(m.cost)}</span></div><div><span>Прибыль</span><b style="margin:0">${tg(profit(m))}</b></div><div><span>Продажи</span><span>${m.o}</span></div>${i === 11 ? `<div><span>Прогноз месяца</span><span>${tg(m.rev / DAY * DAYS)}</span></div>` : ''}`;
    const r = tip.getBoundingClientRect();
    let x = e.clientX + 16, yy = e.clientY - r.height / 2;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 16;
    tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, yy)) + 'px';
    tip.classList.add('on');
  };
  svg.onmouseleave = () => hideTip(svg);
}
function hideTip(svg) { tip.classList.remove('on'); svg.classList.remove('hov'); $$('g.col', svg).forEach(g => g.classList.remove('h')); }
const chartRO = new ResizeObserver(es => es.forEach(e => drawMonths(e.target)));

/* ===== Числа с прокруткой ===== */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(root) {
  $$('[data-n]', root).forEach(el => {
    const to = +el.dataset.n, f = FMT[el.dataset.f], k = el.dataset.k, from = LAST[k] ?? 0;
    LAST[k] = to;
    if (reduce || from === to) { el.textContent = f(to); return; }
    const t0 = performance.now(), D = 800;
    const step = t => { const p = Math.min(1, (t - t0) / D), e = 1 - (1 - p) ** 3; el.textContent = f(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ===== Каркас ===== */
const navA = (n, cls) => `<a class="${cls}${S.s === n.id ? ' on' : ''}" href="#${S.r}-${n.id}" data-id="${n.id}">${ic(n.i, 17)}<span class="t">${cls === 'it' ? n.t : (n.sh || n.t)}</span>${n.b ? `<span class="cnt">${n.b()}</span>` : ''}</a>`;
function shell() {
  const v = S.v, nav = navFor(), groups = [...new Set(nav.map(n => n.g))], own = S.r === 'own';
  const brand = `<a class="brand" href="#${S.r}-dash"><span class="logo">${ic('cam', 18)}</span><span>Дозор<small>Видеонаблюдение и доступ</small></span></a>`;
  $('#side').innerHTML = v === 2
    ? `${brand}<button class="btn new" data-act="sale">${ic('plus', 16)}Новая продажа</button>
       ${groups.map(g => `<div class="grp">${g}</div>${nav.filter(n => n.g === g).map(n => navA(n, 'it')).join('')}`).join('')}
       <div class="goal" id="goal"></div>`
    : v === 1
      ? `<a class="logo" href="#${S.r}-${HOME[S.r]}" title="Обзор">${ic('cam', 20)}</a><hr>
       ${S.r === 'zak' ? `<button class="rb" data-act="inc" title="Приход товара" aria-label="Приход товара">${ic('box')}</button>` : `<button class="rb" data-act="lead" title="Новая заявка" aria-label="Новая заявка">${ic('inbox')}</button>
       <button class="rb" data-act="zam" title="Записать на замер" aria-label="Записать на замер">${ic('cal')}</button>
       ${own ? `<button class="rb" data-act="inc" title="Приход товара" aria-label="Приход товара">${ic('box')}</button>
       <button class="rb" data-act="exp" title="Добавить расход" aria-label="Добавить расход">${ic('wallet')}</button>` : `<button class="rb" data-act="out" title="Списать товар на клиента" aria-label="Списать товар на клиента">${ic('box')}</button>`}`}
       <div class="sp"></div><span class="av" title="${ROLES[S.r].n}">${ROLES[S.r].av}</span>`
      : '';
  $('#top').innerHTML = `${brand}<nav class="nav" aria-label="Разделы">${nav.map(n => navA(n, '')).join('')}</nav><div class="sp"></div>
    <label class="search">${ic('search', 16)}<input id="q" placeholder="Клиент, телефон, товар" autocomplete="off" aria-label="Поиск"><kbd>⌘K</kbd></label>
    <span class="live">15 декабря, вторник</span>
    <a class="ib" href="#${S.r}-${S.r === 'zak' ? 'chat' : 'leads'}" title="${S.r === 'zak' ? 'Новые сообщения' : 'Новые заявки'}" aria-label="Уведомления">${ic('bell', 18)}<span class="dot"></span></a>
    ${S.r !== 'mgr' ? '' : `<button class="btn sale" data-act="sale" aria-label="Новая продажа">${ic('plus', 16)}<span class="t">Новая продажа</span></button>`}
    `;
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { S.q = e.target.value; S.cst = 'Все'; e.target.value = ''; go('clients'); } });
}
function refreshNav() {
  $$('[data-id]').forEach(a => {
    a.classList.toggle('on', a.dataset.id === S.s);
    const n = NAV.find(x => x.id === a.dataset.id), c = $('.cnt', a);
    if (n && n.b && c) c.textContent = n.b();
  });
  $$('#vs a').forEach(a => a.classList.toggle('on', a.dataset.r === S.r));
  const nv = $('.top .nav'), na = nv && $('a.on', nv);
  if (na && nv.scrollWidth > nv.clientWidth) { const l = na.getBoundingClientRect().left - nv.getBoundingClientRect().left + nv.scrollLeft - (nv.clientWidth - na.offsetWidth) / 2; nv.scrollTo({ left: Math.max(0, l), behavior: S.navd ? 'smooth' : 'auto' }); S.navd = 1; }
  const g = $('#goal');
  if (g) g.innerHTML = `${ring(DEC.rev / PLAN * 100)}<div><b>План декабря</b><span>${mln(DEC.rev)} из 12 млн</span></div>`;
}

/* Подписи колонок для таблиц: на телефоне строки превращаются в карточки */
function labelTables() {
  $$('.tbl').forEach(t => {
    const hs = $$('thead th', t).map(th => th.textContent.trim());
    $$('tbody tr', t).forEach(tr => [...tr.children].forEach((td, i) => { if (!td.hasAttribute('data-l')) td.setAttribute('data-l', td.colSpan > 1 ? '' : hs[i] || ''); }));
  });
}
let lblQ = 0;
new MutationObserver(() => { if (!lblQ) lblQ = requestAnimationFrame(() => { lblQ = 0; labelTables(); }); }).observe(document.body, { childList: true, subtree: true });

/* ===== Чаты WhatsApp ===== */
// Переписка идёт через официальный WhatsApp Business API (YCloud): все сообщения клиента и менеджера хранятся в CRM.
// Строка — разделитель дня; [время, кто, текст, 1 = ответа не требует]. Кто: c клиент, m менеджер в CRM, p менеджер с телефона, o владелец, s отметка системы.
const NOWM = 11 * 60 + 35; // сейчас 11:35, 15 декабря
const CH = {
  504: ['Сегодня', ['11:16', 'c', 'Здравствуйте! Мы «Кабель Опт», производим кабель UTP и гофру. Хотим предложить вам оптовые цены, можно прайс отправить?'], ['11:20', 's', 'Айгерим передала чат Дане · Поставщик · «Предлагают кабель, сравни цены с Видеомаркетом»']],
  501: ['Сегодня', ['10:12', 'd', 'Ерлан, добрый день! Нужна цена на IP-камеру 2 Мп Hikvision, 20 шт, и регистратор на 16 каналов'], ['10:31', 'c', 'Добрый день! 2 Мп — 13 900 ₸ при 20 шт, регистратор — 61 000 ₸. Счёт выставить?'], ['10:33', 'd', 'Да, выставляйте на ТОО, реквизиты те же'], ['11:31', 'c', '📎 Счёт №418 Видеомаркет.pdf']],
  502: ['Вчера', ['17:40', 'c', 'Здравствуйте! Видел объявление, вы ищете монтажника? Опыт 3 года, камеры и СКУД'], ['17:52', 'd', 'Здравствуйте, Бауыржан! Да, ищем. Приходите на собеседование в четверг, 17 декабря, в 11:00 — ул. Тимирязева, 42'], ['17:55', 'c', 'Хорошо, буду', 1]],
  503: ['12 декабря', ['12:10', 'd', 'Сергей, добрый день! Когда будет поставка Commax CDV-70?'], ['12:30', 'c', 'В пятницу, 15 штук держим под вас'], ['12:31', 'd', 'Отлично, спасибо!'], ['12:40', 'c', '👍', 1]],
  1: ['Сегодня', ['11:31', 'c', 'Здравствуйте! Увидел рекламу в Instagram. Хочу камеры на частный дом, штук 4–6. Сколько будет стоить?']],
  2: ['Сегодня', ['11:24', 'c', 'Добрый день. Я председатель ОСИ, нужен домофон в подъезд на 40 квартир. Вы работаете с ОСИ?']],
  3: ['Сегодня', ['11:09', 'c', 'Здравствуйте, нужны откатные ворота с приводом. Дом в Қонаеве, туда выезжаете?'], ['11:12', 'c', 'Ширина проёма примерно 5 метров']],
  4: ['Сегодня', ['10:18', 'c', 'Салем! Нужны камеры в магазин, 8 штук. Чтобы смотреть с телефона'], ['10:19', 's', 'Новая → В переписке · Айгерим взяла заявку'], ['10:24', 'm', 'Здравствуйте, Арман! Меня зовут Айгерим, компания «Дозор». Какая площадь магазина и есть ли уже проводка?'], ['10:29', 'c', 'Примерно 120 квадратов, проводки нет'], ['10:31', 'm', 'Понятно. Предлагаю бесплатный замер: мастер посмотрит магазин и за полчаса посчитает точную смету. Завтра в 15:00 удобно?'], ['10:34', 'c', 'Да, давайте завтра в 15:00', 1]],
  5: ['Сегодня', ['09:38', 'c', 'Здравствуйте, сколько стоит видеодомофон в частный дом?'], ['09:43', 'm', 'Здравствуйте, Бахыт! Комплект с вызывной панелью и монтажом — от 89 900 ₸. Точная цена зависит от расстояния от калитки до дома. В Талгар выезжаем бесплатно.'], ['09:47', 'c', 'Скиньте какие есть'], ['09:52', 'm', '🖼 Три варианта: Commax 7", Hikvision 7" и Tantos 10". Самый популярный — первый, у него запись по движению.'], ['09:58', 'c', 'Второй нравится. Подумаю и вечером напишу', 1]],
  6: ['Сегодня', ['08:34', 'c', 'Хочу Wi-Fi камеру в квартиру, присматривать за няней. Скидка по акции ещё действует?'], ['08:41', 'p', 'Здравствуйте, Светлана! Да, до 20 декабря −15%: камера EZVIZ с установкой выйдет 19 500 ₸ вместо 22 900 ₸. Видео смотрите с телефона.'], ['10:52', 'c', 'А звук она тоже записывает? И что будет, если пропадёт интернет?']],
  7: ['Вчера', ['15:02', 'c', 'Добрый день! ТОО «Аспан Строй». Нужны 2 турникета на проходную, сотрудников около 60. Нужен счёт на ТОО'], ['15:10', 'm', 'Добрый день! Работаем с ТОО по счёту, выставляем ЭСФ. Чтобы подобрать турникеты и считыватели, нужен замер. Завтра в 10:00 удобно?'], ['15:16', 'c', 'Да, приезжайте. Ул. Суюнбая, 89, спросить Марата'], ['15:17', 's', 'В переписке → Замер назначен · вт, 15 дек, 10:00'], ['15:18', 'm', 'Записала: вторник, 15 декабря, 10:00, ул. Суюнбая, 89. Накануне напомню 🙂'], 'Сегодня', ['08:30', 'm', '✉ Напоминание о замере|Марат, сегодня в 10:00 у вас замер. Мастер позвонит за 30 минут до приезда.'], ['08:44', 'c', 'Ждём', 1]],
  8: ['13 декабря', ['17:40', 'c', 'Нужно 8 камер и регистратор на склад, ул. Рыскулова 140'], ['17:46', 'm', 'Здравствуйте, Ринат! Склад отапливается? Нужна ли съёмка ночью по периметру?'], ['17:52', 'c', 'Не отапливается, ночью обязательно'], ['17:55', 'm', 'Тогда ставим уличные камеры с ИК-подсветкой. Приглашаю на бесплатный замер: понедельник, 14 декабря, 11:00?'], ['17:56', 'c', 'Ок', 1], ['17:56', 's', 'В переписке → Замер назначен · пн, 14 дек, 11:00']],
  9: ['Вчера', ['12:05', 'c', 'Здравствуйте! Хочу распашные ворота с пультом, мкр. Алгабас'], ['12:11', 'm', 'Здравствуйте, Алия! Какая ширина ворот и есть ли рядом электричество?'], ['12:20', 'c', '3,5 метра, свет есть'], ['12:23', 'm', 'Отлично, подойдёт привод Nice. Мастер приедет на бесплатный замер — завтра в 12:30 удобно?'], ['12:25', 'c', 'Да', 1], ['12:25', 's', 'В переписке → Замер назначен · вт, 15 дек, 12:30']],
  10: ['12 декабря', ['10:15', 'c', 'Здравствуйте. ОСИ «Достык 5». Нужны камеры во двор и в 3 подъезда'], ['10:22', 'm', 'Здравствуйте! Записываю на бесплатный замер: 13 декабря в 11:00 подойдёт?'], ['10:30', 'c', 'Да', 1], ['10:30', 's', 'В переписке → Замер назначен'], '13 декабря', ['14:05', 's', 'Замер назначен → Замер проведён · смета 1 180 000 ₸'], ['14:10', 'm', '📎 Смета_ОСИ_Достык5.pdf'], ['14:11', 'm', 'Добрый день! Отправляю смету по итогам замера: 14 камер, 2 регистратора и монтаж — 1 180 000 ₸. Можно оплатить в два этапа.'], ['16:40', 'c', 'Получили. Вынесем на собрание жильцов в четверг и ответим', 1]],
  11: ['10 декабря', ['18:02', 'c', 'Здравствуйте! Нашёл вас в 2ГИС. Нужны 4 камеры, чтобы смотреть дом с телефона'], ['18:09', 'm', 'Здравствуйте, Ержан! Запишу на бесплатный замер — 12 декабря в 10:00 удобно?'], ['18:15', 'c', 'Да', 1], ['18:15', 's', 'В переписке → Замер назначен'], '12 декабря', ['11:00', 's', 'Замер назначен → Замер проведён · смета 214 000 ₸'], ['11:20', 'm', '📎 Смета_Ержан.pdf'], ['11:21', 'm', 'Ержан, добрый день! Смета на 4 камеры с доступом с телефона — 214 000 ₸. Монтаж за один день.'], ['11:48', 'c', 'Спасибо, посмотрю', 1]],
  12: ['Вчера', ['10:02', 'c', 'Здравствуйте, по смете всё устраивает. Когда сможете поставить?'], ['10:06', 'm', 'Асель, отлично! Монтаж — сегодня с 14:00. Предоплата 50% — 93 000 ₸.'], ['10:07', 'm', '✉ Оплата Kaspi|Ссылка на оплату через Kaspi: kaspi.kz/pay/dozor · 93 000 ₸. После оплаты пришлите, пожалуйста, чек.'], ['10:25', 'c', 'Оплатила 👍'], ['10:26', 's', 'Замер проведён → Продажа · 186 000 ₸, предоплата 93 000 ₸'], ['10:27', 'm', 'Спасибо! Мастер Данияр будет у вас в 14:00.'], ['10:30', 'c', 'Спасибо, ждём!', 1]],
  13: ['10 декабря', ['16:00', 'c', 'Смета устраивает, давайте ставить ворота и камеры'], ['16:05', 's', 'Замер проведён → Продажа · 412 000 ₸'], ['16:06', 'm', 'Отлично, Тимур! Монтаж — завтра, 11 декабря, с 9:00. Мастера Ерлан и Руслан.'], ['16:10', 'c', '👍', 1]],
  14: ['13 декабря', ['19:10', 'c', 'Здравствуйте! Пишу из TikTok (TTA) Сколько стоит камера на дачу?'], ['19:15', 'm', 'Здравствуйте! Уличная камера с установкой — от 45 000 ₸. Если на даче нет интернета, поставим камеру с сим-картой.'], ['19:40', 'c', 'Дороговато, подумаю', 1], ['19:41', 's', 'В переписке → Отказ · причина: дорого']],
  15: ['11 декабря', ['12:00', 'c', 'Комплект из 4 камер по акции сколько стоит?'], ['12:04', 'm', 'Здравствуйте, Марина! Комплект с регистратором и монтажом — 169 000 ₸ вместо 199 000 ₸.'], ['12:30', 'c', 'Я уже купила сама на маркетплейсе, спасибо', 1], ['12:31', 's', 'В переписке → Отказ · купила сама']]
};
// Переписка клиента из показа «Как это работает» растёт вместе с его этапом
const chTL = st => [
  'Сегодня', ['11:34', 'c', 'Здравствуйте! Сколько стоит домофон и 2 камеры в частный дом?'],
  ...(st >= 1 ? [['11:37', 's', 'Новая → В переписке · автоматически после первого ответа'], ['11:37', 'm', 'Здравствуйте, Даурен! Зависит от двора и проводки. Приедем на бесплатный замер — когда вам удобно?'], ['11:39', 'c', 'Завтра после 15:00 👍', 1]] : []),
  ...(st >= 2 ? [['11:41', 's', 'В переписке → Замер назначен · ср, 16 дек, 15:00'], ['11:41', 'm', '✉ Запись на замер|Даурен, записали вас на бесплатный замер: среда, 16 декабря, 15:00. Адрес: мкр. Каменское плато, ул. Тау, 18.']] : []),
  ...(st >= 3 ? ['16 декабря', ['16:10', 's', 'Замер назначен → Замер проведён · смета 268 000 ₸'], ['16:12', 'm', '📎 Смета_Даурен.pdf'], ['16:20', 'c', 'Всё устраивает. Когда сможете поставить?']] : []),
  ...(st >= 4 ? [['16:25', 's', 'Замер проведён → Продажа · 268 000 ₸, предоплата 134 000 ₸'], ['16:26', 'm', 'Спасибо, Даурен! Монтаж — пятница, 18 декабря, с 10:00.'], ['16:30', 'c', 'Отлично, ждём', 1]] : [])
];
const TPL = [
  ['Приветствие', 'Здравствуйте, {n}! Меня зовут Айгерим, компания «Дозор». Подскажите, какой у вас объект: дом, квартира или бизнес?'],
  ['Запись на замер', '{n}, приглашаем на бесплатный замер: мастер посмотрит объект и за 30 минут посчитает точную смету. Когда вам удобно?'],
  ['Смета', '{n}, отправляю смету по итогам замера. Если есть вопросы по составу — отвечу здесь.'],
  ['Оплата Kaspi', '{n}, ссылка на оплату через Kaspi: kaspi.kz/pay/dozor. После оплаты пришлите, пожалуйста, чек.'],
  ['Отзыв', '{n}, спасибо, что выбрали нас! Оцените, пожалуйста, работу мастеров в 2ГИС — это нам очень поможет.']
];
const RPL = ['Хорошо, спасибо!', 'Понятно 👍', 'Спасибо, подумаю и напишу', 'Договорились'];
let CLK = NOWM;
const clk = () => { CLK++; return `${String(Math.floor(CLK / 60)).padStart(2, '0')}:${String(CLK % 60).padStart(2, '0')}`; };
const tmM = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const dAge = d => d === 'Сегодня' ? 0 : d === 'Вчера' ? 1 : DAY - parseInt(d, 10);
const fname = l => /[«"]/.test(l.n) ? l.n : l.n.split(' ')[0];
const avc = n => `--h:${[...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) * 47 % 360}`;
const ini = n => n.split(' · ')[0].replace(/[«»"ТОО]|ОСИ/g, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || n[0];
// Откуда взялась карточка: из рекламы она создаётся сама по первому сообщению в WhatsApp
const bornTx = l => {
  if (l.man) return 'Заявку создал менеджер вручную: клиент позвонил';
  const c = crBy(l.src);
  if (!c) return 'Карточка создана автоматически · в сообщении нет метки источника, уточните у клиента';
  if (c.org) return `Карточка создана автоматически · ${c.ch}, ${c.n.toLowerCase()} · метка «${c.ch === 'TikTok' ? 'TT' : 'IG'}»`;
  if (c.ch === 'TikTok') return 'Карточка создана автоматически · реклама TikTok · метка «TTA»';
  if (c.ch === 'Сарафан') return 'Карточка создана автоматически: клиент написал в WhatsApp сам, источник — рекомендация';
  if (c.ch === '2ГИС') return 'Карточка создана автоматически · 2ГИС, распознана фраза «2ГИС» в сообщении';
  return `Карточка создана автоматически · реклама ${c.ch} · ${c.f} ${c.n}`;
};
// Вся переписка заявки: сохранённая история + то, что написали в этой сессии
function msgsOf(l) {
  const base = l.id === TL.id ? chTL(l.st) : CH[l.id] || (l.man ? ['Сегодня', [l.tm0 || '11:35', 's', bornTx(l)]] : ['Сегодня', [l.tm0 || '11:35', 'c', l.msg || `Здравствуйте! ${l.need}`]]);
  const out = [], mx = l.mx || [];
  let day = '';
  for (const e of base) { if (typeof e === 'string') { day = e; continue; } if (!out.length && !l.man && !l.nb) out.push({ day, tm: e[0], w: 's', tx: bornTx(l), born: 1 }); out.push({ day, tm: e[0], w: e[1], tx: e[2], ok: !!e[3] }); }
  mx.forEach(m => out.push({ day: 'Сегодня', ...m }));
  return out;
}
// Сводка по чату: ждёт ли клиент, сколько минут, как быстро ответили первый раз
function chInfo(l) {
  const ms = msgsOf(l), real = ms.filter(m => m.w !== 's'), last = real[real.length - 1];
  const wait = !!last && last.w === 'c' && !last.ok && (l.k ? !l.dn : l.st < 5);
  const wm = wait && last.day === 'Сегодня' ? NOWM - tmM(last.tm) : null;
  const fc = real.find(m => m.w === 'c'), fr = fc && real.find(m => m.w !== 'c' && (m.day !== fc.day || tmM(m.tm) >= tmM(fc.tm)));
  const first = fc && fr && fr.day === fc.day ? tmM(fr.tm) - tmM(fc.tm) : null;
  const lc = [...real].reverse().find(m => m.w === 'c');
  const age = lc ? dAge(lc.day) : 9, open = !!lc && (age < 0 || age === 0 || (age === 1 && tmM(lc.tm) > NOWM));
  return { ms, last, wait, wm, first, open, unread: wait ? (k => k < 0 ? real.length : k)(real.slice().reverse().findIndex(m => m.w !== 'c')) : 0, nOut: real.filter(m => m.w !== 'c').length, nIn: real.filter(m => m.w === 'c').length, key: (last ? (dAge(last.day) * -1440 + tmM(last.tm)) : 0) };
}
const WHO = { a: 'Айгерим', d: 'Дана', o: 'Алмас' };
const ME = () => S.r === 'own' ? 'o' : S.r === 'zak' ? 'd' : 'a';
const allCh = () => [...LD, ...OC];
const chBy = id => allCh().find(x => x.id === +id);
const resp = l => l.to || (l.k ? 'd' : 'a');
const mine = l => S.r === 'own' || resp(l) === ME();
const waitN = () => allCh().filter(l => mine(l) && chInfo(l).wait).length;
const TPLZ = [
  ['Запрос цены', 'Добрый день! Компания «Дозор», отдел закупа. Пришлите, пожалуйста, прайс и сроки поставки.'],
  ['Счёт получили', 'Спасибо, счёт получили. Оплатим сегодня до 18:00, пришлём платёжку сюда.'],
  ['Собеседование', '{n}, приглашаем на собеседование: ул. Тимирязева, 42. Удобно в четверг в 11:00?'],
  ['Спасибо', 'Спасибо! Если будут вопросы — пишите на этот номер.']
];
const RPLZ = ['Хорошо, договорились', 'Принято, спасибо', 'Ок, жду'];
const tplFor = l => S.r === 'zak' || l.k ? TPLZ : TPL;
const note = (l, tx) => { (l.mx = l.mx || []).push({ tm: clk(), w: 's', tx }); };
const mvTo = (l, to, extra = '') => { const f = l.st; l.st = to; note(l, `${STAGES[f]} → ${STAGES[to]}${extra}`); };
const wTag = m => m < 60 ? `${m} мин` : `${Math.floor(m / 60)} ч ${m % 60 ? (m % 60) + ' мин' : ''}`.trim();
const dShort = d => d === 'Сегодня' ? '' : d === 'Вчера' ? 'вчера' : d.replace(' декабря', ' дек');

function bubble(m, own) {
  if (m.w === 's') return `<div class="mn${m.born ? ' born' : ''}">${ic(m.born ? 'plus' : 'arrow', 12)}<span>${esc(m.tx)}</span><time>${m.tm}</time></div>`;
  const out = m.w !== 'c';
  let body = esc(m.tx), cls = '';
  if (m.tx.startsWith('✉ ')) { const [n, t] = m.tx.slice(2).split('|'); body = `<span class="tpl">${ic('file', 12)}Шаблон «${esc(n)}»</span>${esc(t)}`; }
  else if (m.tx.startsWith('📎 ')) { cls = ' fl'; body = `<span class="fi">${ic('file', 20)}</span><span><b>${esc(m.tx.replace(/^\S+\s/, ''))}</b><small>PDF · 240 КБ</small></span>`; }
  else if (m.tx.startsWith('🖼 ')) { body = `<span class="ph3">${['Commax', 'Hikvision', 'Tantos'].map(x => `<i>${ic('cam', 18)}<s>${x}</s></i>`).join('')}</span>${esc(m.tx.replace(/^\S+\s/, ''))}`; }
  const me = ME() === 'a' ? 'm' : ME();
  const who = m.w === 'p' ? 'с телефона' : m.w === 'o' ? 'Владелец' : out && m.w !== me ? { m: 'Айгерим', d: 'Дана' }[m.w] : '';
  return `<div class="mb ${out ? 'out' : 'in'}${cls}${m.fresh ? ' fresh' : ''}">${who ? `<em>${who}</em>` : ''}<div class="bt">${body}</div><span class="mt">${m.tm}${out ? `<i class="tk${m.fresh ? '' : ' rd'}">${ic('check', 12)}${ic('check', 12)}</i>` : ''}</span></div>`;
}

VIEWS.chat = function () {
  const own = S.r === 'own';
  const zak = S.r === 'zak', me = ME();
  const all = allCh().filter(mine).map(l => ({ l, x: chInfo(l) })).sort((a, b) => b.x.key - a.x.key);
  const q = (S.chq || '').toLowerCase();
  const F = { all: () => true, wait: r => r.x.wait, work: r => !r.l.k && r.l.st >= 1 && r.l.st <= 3, done: r => r.l.k ? r.l.dn : r.l.st >= 4, a: r => resp(r.l) === 'a', d: r => resp(r.l) === 'd', sup: r => r.l.k === 'sup', job: r => r.l.k === 'job' };
  if (!['all', 'wait', ...(own ? ['a', 'd'] : zak ? ['sup', 'job'] : ['work', 'done'])].includes(S.cf)) S.cf = 'all';
  const list = all.filter(F[S.cf || 'all']).filter(r => !q || (r.l.n + r.l.ph + r.l.need).toLowerCase().includes(q));
  if (!all.some(r => r.l.id === S.cid)) S.cid = all[0]?.l.id;
  const l = chBy(S.cid), x = chInfo(l), lk = !!l.k;
  const W = all.filter(r => r.x.wait), late = W.filter(r => r.x.wm !== null && r.x.wm > 10);
  const fr = all.map(r => r.x.first).filter(v => v !== null), avgF = fr.length ? Math.round(fr.reduce((a, b) => a + b, 0) / fr.length) : 0;
  let day = '';
  const msgs = x.ms.map(m => { const d = m.day !== day ? `<div class="cd"><span>${m.day}</span></div>` : ''; day = m.day; return d + bubble(m, own); }).join('');
  const ev = EV.find(e => e.ty === 'zam' && e.c === l.n);
  const nextL = ['Взять в работу', 'Записать на замер', 'Замер проведён', 'Оформить продажу'][l.st];
  const canWrite = !own || S.ow;
  const fl = (k, t, n) => `<button class="chip${(S.cf || 'all') === k ? ' on' : ''}" data-act="cf" data-arg="${k}">${t}${n !== undefined ? ` <b>${n}</b>` : ''}</button>`;
  return `
<div class="ph"><div><h1>Чаты</h1><p>${zak ? `Закуп, поставщики и персонал. Пишете с того же номера WhatsApp, что и Айгерим, — человек разницы не замечает. Сюда приходят чаты, которые передала Айгерим.` : own ? `Вся переписка с одного номера WhatsApp: Айгерим ведёт клиентов, Дана — поставщиков и персонал. Первый ответ в среднем за ${avgF} мин, сейчас ждут ответа ${W.length}${late.length ? `, из них дольше 10 минут — ${late.length}` : ''}.` : `WhatsApp прямо в CRM: пишите клиенту и двигайте заявку по воронке, не выходя из чата. Ждут ответа: ${W.length}.`}</p></div>
<div class="pa"><span class="wbadge">${ic('msg', 14)}WhatsApp Business · +7 727 555 00 77 · подключён</span>${zak ? '' : `<button class="btn ghost" data-act="flow">${ic('plus', 16)}Как появляется заявка</button>`}</div></div>
<div class="chatw${S.cmo ? ' open' : ''}${S.cinf ? ' info' : ''}">
  <section class="chl card" aria-label="Список чатов">
    <div class="chs"><span class="csr">${ic('search', 16)}<input id="chq" placeholder="Имя, телефон, запрос" value="${esc(S.chq || '')}" aria-label="Поиск по чатам"></span>
      <div class="chips">${fl('all', 'Все')}${fl('wait', 'Ждут ответа', W.length)}${own ? fl('a', 'Айгерим') + fl('d', 'Дана', all.filter(F.d).length) : zak ? fl('sup', 'Поставщики') + fl('job', 'Кандидаты') : fl('work', 'В работе') + fl('done', 'Закрытые')}</div></div>
    <div class="cll">${list.map(({ l: c, x: i }) => {
      const lm = i.last, mw = me === 'a' ? 'm' : me, pre = lm && lm.w !== 'c' ? (lm.w === mw ? 'Вы: ' : lm.w === 'p' ? 'С телефона: ' : ({ m: 'Айгерим', d: 'Дана', o: 'Алмас' }[lm.w] || '') + ': ') : '';
      const txt = lm ? lm.tx.replace(/^✉ ([^|]+)\|/, 'Шаблон «$1»: ').replace(/^📎 /, '📎 ').replace(/^🖼 /, 'Фото: ') : '';
      return `<button class="ci${c.id === l.id ? ' on' : ''}" data-act="chat" data-arg="${c.id}"><span class="cav" style="${avc(c.n)}">${esc(ini(c.n))}</span>
      <span class="cm"><span class="r1"><b>${esc(c.n)}</b><time>${lm ? (dShort(lm.day) || lm.tm) : ''}</time></span>
      <span class="r2"><span class="lt">${esc(pre + txt)}</span>${i.wait ? `<i class="ub${i.wm !== null && i.wm > 10 ? ' late' : ''}">${i.unread}</i>` : ''}</span>
      <span class="r3">${c.k ? badge(KIND[c.k] + (c.dn ? ' · решено' : ''), c.dn ? 'good' : '', false) : badge(STAGES[c.st], c.st === 5 ? 'bad' : c.st === 4 ? 'good' : c.st >= 2 ? 'warn' : c.st === 1 ? 'info' : '', false)}${own && resp(c) === 'd' ? '<span class="whot">Дана</span>' : ''}${i.wait && i.wm !== null ? `<span class="wt${i.wm > 10 ? ' late' : ''}">ждёт ${wTag(i.wm)}</span>` : i.wait ? '<span class="wt">ждёт ответа</span>' : ''}</span></span></button>`;
    }).join('') || '<p class="sub" style="padding:16px">Ничего не нашлось</p>'}</div>
  </section>
  <section class="chm card" aria-label="Переписка">
    <header class="chh"><button class="ib bk" data-act="cback" aria-label="К списку чатов">${ic('arrow', 18)}</button><span class="cav" style="${avc(l.n)}">${esc(ini(l.n))}</span>
      <div class="tx"><b>${esc(l.n)}</b><span>${esc(l.ph)} · ${lk ? `${KIND[l.k]} · ведёт Дана` : esc(srcName(l.src))}</span></div>
      ${lk ? badge(KIND[l.k], '', false) : badge(STAGES[l.st], l.st === 5 ? 'bad' : l.st === 4 ? 'good' : l.st >= 2 ? 'warn' : 'info', false)}
      <button class="ib inf" data-act="cinfo" aria-label="Карточка заявки">${ic('file', 18)}</button></header>
    <div class="cmsg" id="cmsg">${msgs}</div>
    <footer class="chf">
      ${!x.open ? `<div class="w24">${ic('alert', 16)}<span>${x.nIn ? `${lk ? 'Контакт' : 'Клиент'} не писал больше 24 часов.` : 'Клиент ещё не писал в WhatsApp.'} WhatsApp разрешает начать разговор только шаблоном — выберите его ниже.</span></div>` : ''}
      ${canWrite ? `<div class="tpls">${tplFor(l).map(([n], i) => `<button class="chip" data-act="tpl" data-arg="${i}">${n}</button>`).join('')}</div>
      <form class="cmp" id="cmp"><button type="button" class="ib" data-act="att" aria-label="Прикрепить файл">${ic('clip', 18)}</button><textarea id="ctx" rows="1" placeholder="${x.open ? (own ? 'Вы пишете от имени компании' : lk ? 'Сообщение' : 'Сообщение клиенту') : 'Только шаблон: окно 24 часа закрыто'}"${x.open ? '' : ' disabled'} aria-label="Сообщение"></textarea><button class="btn snd" aria-label="Отправить"${x.open ? '' : ' disabled'}>${ic('send', 18)}</button></form>`
      : `<div class="ro">${ic('users', 16)}<span>Переписку ведёт ${WHO[resp(l)]}. Вы видите каждое её сообщение в реальном времени.</span><button class="mini" data-act="cown">Написать самому</button></div>`}
    </footer>
  </section>
  <aside class="chp card" aria-label="Карточка заявки">
    <button class="ib bk2" data-act="cinfo" aria-label="Назад к переписке">${ic('x', 16)}</button>
    <div class="cph"><span class="cav lg" style="${avc(l.n)}">${esc(ini(l.n))}</span><b>${esc(l.n)}</b><span>${esc(l.ph)} · ${esc(l.city)}</span></div>
    ${lk ? `<dl class="kv"><dt>Кто это</dt><dd>${KIND[l.k]}</dd><dt>Вопрос</dt><dd>${esc(l.need)}</dd><dt>Ведёт</dt><dd>Дана · закуп и персонал</dd>
      ${l.tr ? `<dt>Передал${l.tr.by === 'Алмас' ? '' : 'а'}</dt><dd>${esc(l.tr.by)}, сегодня в ${l.tr.tm}${l.tr.cm ? `<br><span class="sub">«${esc(l.tr.cm)}»</span>` : ''}</dd>` : ''}</dl>
      <div class="trn">${ic('alert', 15)}<span>Это не заявка: контакт не попадает в воронку, конверсию и окупаемость рекламы.</span></div>
      ${own ? `<div class="ctl"><h4>Контроль переписки</h4><div><span>Сообщений</span><b>${x.nIn} от контакта · ${x.nOut} от Даны</b></div><div><span>Сейчас</span><b class="${x.wait ? (x.wm !== null && x.wm > 10 ? 'bad-t' : 'warn-t') : 'good-t'}">${x.wait ? `ждёт ответа${x.wm !== null ? ' ' + wTag(x.wm) : ''}` : l.dn ? 'вопрос решён' : 'ответ дан'}</b></div></div>` : ''}
      <div class="cpa">${l.dn ? `<button class="btn ghost" data-act="cdn" data-arg="${l.id}">Вернуть в работу</button>` : `<button class="btn" data-act="cdn" data-arg="${l.id}">${ic('check', 16)}Вопрос решён</button>`}<button class="mini" data-act="ctr" data-arg="${l.id}">${ic('users', 14)}Это клиент — передать Айгерим</button></div>
    ` : `${crBy(l.src) ? '' : srcPick(l)}<dl class="kv"><dt>Запрос</dt><dd>${esc(l.need)}</dd><dt>Источник</dt><dd>${esc(srcName(l.src))}${srcWay(l) ? `<br><span class="sub">${srcWay(l)}</span>` : ''}</dd><dt>Ведёт</dt><dd>Айгерим</dd>
      ${ev ? `<dt>Замер</dt><dd>${WEEK[ev.d]}, ${14 + ev.d} дек, ${hh(ev.s)}</dd>` : ''}${l.sum ? `<dt>Смета</dt><dd><b>${tg(l.sum)}</b></dd>` : ''}${l.why ? `<dt>Отказ</dt><dd>${esc(l.why)}</dd>` : ''}${l.tr ? `<dt>Передал${l.tr.by === 'Алмас' ? '' : 'а'}</dt><dd>${esc(l.tr.by)}${l.tr.cm ? ` · «${esc(l.tr.cm)}»` : ''}</dd>` : ''}</dl>
    ${own ? `<div class="ctl"><h4>Контроль переписки</h4>
      <div><span>Первый ответ</span><b class="${x.first === null ? '' : x.first <= 10 ? 'good-t' : 'bad-t'}">${x.first === null ? (x.wait ? 'ещё нет' : '—') : x.first + ' мин'}</b></div>
      <div><span>Сообщений</span><b>${x.nIn} от клиента · ${x.nOut} от менеджера</b></div>
      <div><span>Сейчас</span><b class="${x.wait ? (x.wm !== null && x.wm > 10 ? 'bad-t' : 'warn-t') : 'good-t'}">${x.wait ? `клиент ждёт${x.wm !== null ? ' ' + wTag(x.wm) : ''}` : l.st >= 4 ? 'сделка закрыта' : 'ответ дан'}</b></div>
      <p class="sub">Цель — ответить на новую заявку за 10 минут. Если клиент ждёт дольше, чат подсвечивается красным.</p></div>` : ''}
    <h4>Этап воронки</h4>
    <div class="stg">${STAGES.slice(0, 5).map((s, i) => `<button class="${l.st === 5 ? '' : i < l.st ? 'done' : i === l.st ? 'cur' : ''}" data-act="cstg" data-arg="${l.id}:${i}"><i>${i < l.st && l.st !== 5 ? ic('check', 12) : ''}</i>${s}</button>`).join('')}</div>
    <div class="cpa">${l.st < 4 ? `<button class="btn" data-act="cmv" data-arg="${l.id}">${nextL} ${ic('arrow', 16)}</button><button class="mini" data-act="crej" data-arg="${l.id}">Отказ</button>` : l.st === 5 ? `<button class="btn ghost" data-act="cstg" data-arg="${l.id}:1">Вернуть в работу</button>` : `<p class="sub">Продажа оформлена. Клиент — в базе, монтаж — в календаре.</p>`}</div>
    ${l.st < 4 ? `<button class="mini trb" data-act="ctr" data-arg="${l.id}">${ic('users', 14)}Не клиент? Передать Дане</button>` : ''}`}
  </aside>
</div>`;
};

// Демо: клиент с рекламы пишет в WhatsApp — CRM сама создаёт карточку
const NEWC = [['Айдана', '+7 708 555 64 31', 'c2', 'Здравствуйте! Хочу видеонаблюдение для дома, 2 камеры во двор. Сколько стоит?', '2 камеры во двор частного дома'], ['Мейрам', '+7 747 555 20 88', 'c1', 'Добрый день! Нужен видеодомофон в подъезд, увидел ваше видео про посылки', 'Видеодомофон в подъезд'], ['Камила', '+7 701 555 73 19', 'c4', 'Здравствуйте, хочу ворота, чтобы открывались с телефона. Цена?', 'Автоматические ворота с управлением с телефона']];
let newI = 0;
function flowDemo() {
  const [n, ph, src, msg, need] = NEWC[newI++ % NEWC.length], c = crBy(src), id = 800 + newI;
  LD.unshift({ id, n, ph, city: 'Алматы', need, src, t: 'только что', st: 0, msg, tm0: clk() });
  c.dec[1]++;
  lastFocus = document.activeElement;
  modal.innerHTML = `<div class="dlg wide flow" role="dialog" aria-modal="true" aria-label="Как заявка попадает в CRM"><div class="ch" style="margin:0"><h3>Как заявка попадает в CRM</h3><button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div>
  <p class="sub">Менеджер ничего не вводит: карточка появляется сама за 1–2 секунды после первого сообщения.</p>
  <div class="fw">
    <div class="fs" style="--i:0"><span class="n">1</span><div class="vis ad"><div class="ah"><i class="logo">${ic('cam', 12)}</i><b>dozor.kz</b><small>Реклама</small></div><div class="ai">${ic('cam', 28)}<span>${esc(c.n)}</span></div><div class="ab">${ic('msg', 14)}Отправить сообщение</div></div>
      <b>Клиент видит рекламу</b><span>${esc(c.ch)} · ${esc(c.f)}. Нажимает «Отправить сообщение» — открывается WhatsApp с номером компании.</span></div>
    <div class="fs" style="--i:1"><span class="n">2</span><div class="vis wa3"><div class="wm">${esc(msg)}<small>только что</small></div><div class="tagr">${ic('target', 13)}метка рекламы: ${esc(c.ch)} · ${esc(c.f)}</div></div>
      <b>Пишет в WhatsApp</b><span>Вместе с сообщением WhatsApp передаёт в CRM, с какой именно рекламы пришёл человек.</span></div>
    <div class="fs" style="--i:2"><span class="n">3</span><div class="vis lc2"><div class="lt"><b>${esc(n)}</b><span class="sub">только что</span></div><div>${esc(need)}</div><div class="meta"><span class="badge">${esc(srcName(src))}</span><span class="badge info">Новая</span></div></div>
      <b>CRM создаёт карточку</b><span>Имя и номер — из WhatsApp, запрос — из сообщения, источник — креатив. Заявка встаёт в «Новая», менеджеру приходит уведомление, у креатива +1 заявка.</span></div>
  </div>
  <div class="fx"><div>${ic('msg', 16)}<span><b>Написал не с рекламы</b> — карточка тоже создаётся сама, источник «WhatsApp напрямую». Менеджер может уточнить его.</span></div><div>${ic('users', 16)}<span><b>Позвонил по телефону или пришёл лично</b> — менеджер создаёт заявку вручную кнопкой «Новая заявка».</span></div></div>
  <div class="fa"><button type="button" class="btn ghost" data-act="close">Закрыть</button><button type="button" class="btn" data-act="flowgo" data-arg="${id}">Открыть чат ${ic('arrow', 16)}</button></div></div>`;
  modal.hidden = false;
  render(); refreshNav();
  toast(`${ic('msg', 16)}Новое сообщение в WhatsApp: ${esc(n)} · создана заявка`);
}
// Передать чат: Айгерим ↔ Дана. Номер WhatsApp тот же, переписка уходит целиком
function trForm(l) {
  const cur = resp(l), to = cur === 'a' ? 'd' : 'a', me = ME(), by = WHO[me];
  const fields = to === 'd' ? [{ k: 'k', l: 'Кто это', t: 'select', o: [['sup', 'Поставщик'], ['job', 'Кандидат на работу'], ['oth', 'Другое']], v: /работ|монтажник|вакан/i.test(l.need + (l.msg || '')) ? 'job' : 'sup' }] : [];
  fields.push({ k: 'cm', l: `Комментарий для ${to === 'd' ? 'Даны' : 'Айгерим'}`, t: 'area', ph: to === 'd' ? 'Например: спрашивает про вакансию монтажника, пригласи на собеседование' : 'Например: хочет камеры на склад, запиши на замер' });
  form(`Передать чат ${to === 'd' ? 'Дане' : 'Айгерим'}`, to === 'd'
    ? 'Дана ведёт закуп, поставщиков и персонал. Чат уйдёт к ней со всей перепиской, человек продолжит писать на тот же номер. Контакт перестанет считаться заявкой и не испортит воронку.'
    : 'Айгерим ведёт клиентов. Чат вернётся в воронку как новая заявка со всей перепиской.', fields, d => {
    const cm = (d.cm || '').trim(), verb = me === 'o' ? 'передал' : 'передала';
    if (to === 'd') { const i = LD.indexOf(l); if (i >= 0) LD.splice(i, 1); l.k = d.k; l.to = 'd'; l.dn = 0; OC.unshift(l); }
    else { const i = OC.indexOf(l); if (i >= 0) OC.splice(i, 1); delete l.k; l.to = 'a'; l.dn = 0; if (l.st === undefined || l.st === 5) l.st = 0; l.city = l.city || 'Алматы'; l.src = l.src || ''; l.t = 'только что'; LD.unshift(l); }
    l.tr = { by, tm: clk(), cm };
    note(l, `${by} ${verb} чат ${to === 'd' ? 'Дане · ' + KIND[l.k] : 'Айгерим · клиент'}${cm ? ` · «${cm}»` : ''}`); l.tr.tm = l.mx[l.mx.length - 1].tm;
    if (!mine(l)) Object.assign(S, { cid: 0, cmo: 0, cinf: 0 });
    if (S.s === 'chat') render(); else go('chat');
    toast(`${ic('check', 16)}Чат передан ${to === 'd' ? 'Дане' : 'Айгерим'}. Она получила уведомление.`);
  });
}
function sendMsg(tx, tplName) {
  const l = chBy(S.cid); if (!l || !tx.trim()) return;
  const w = S.r === 'own' ? 'o' : S.r === 'zak' ? 'd' : 'm';
  const m = { tm: clk(), w, tx: tplName ? `✉ ${tplName}|${tx}` : tx.trim(), fresh: true };
  (l.mx = l.mx || []).push(m);
  if (!l.k && l.st === 0) { note(l, 'Новая → В переписке · автоматически после первого ответа'); l.st = 1; }
  S.draft = ''; render(); refreshNav();
  setTimeout(() => { m.fresh = false; const t = $('#cmsg .mb.fresh .tk'); if (t) { t.classList.add('rd'); t.closest('.mb').classList.remove('fresh'); } }, 1400);
  if (l.rp) return; l.rp = 1;
  setTimeout(() => {
    if (S.s === 'chat' && S.cid === l.id) { const b = $('#cmsg'); if (b) { b.insertAdjacentHTML('beforeend', '<div class="mb in typing"><div class="bt"><i></i><i></i><i></i></div></div>'); b.scrollTop = b.scrollHeight; } }
  }, 1500);
  setTimeout(() => {
    l.mx.push({ tm: clk(), w: 'c', tx: (l.k ? RPLZ : RPL)[l.id % (l.k ? RPLZ : RPL).length], ok: true });
    if (S.s === 'chat') { const keep = $('#ctx')?.value; render(); if (keep) $('#ctx').value = keep; }
  }, 3600);
}

/* ===== Рендер ===== */
const view = $('#view');
function render(still = true) {
  payN();
  view.classList.toggle('still', still);
  view.innerHTML = VIEWS[S.s]();
  $$('svg[data-chart]', view).forEach(svg => {
    if (!still) { svg.classList.add('anim'); setTimeout(() => svg.classList.remove('anim'), 1600); }
    drawMonths(svg); chartHover(svg); chartRO.observe(svg);
  });
  countUp(view);
  refreshNav();
  bindView();
}
function bindView() {
  const cmsg = $('#cmsg', view); if (cmsg) cmsg.scrollTop = cmsg.scrollHeight;
  const nw = $('.ev.nw', view);
  if (nw) { const sc = nw.closest('.scroll'); if (sc) sc.scrollTop = Math.max(0, nw.offsetTop - 120); clearTimeout(hlT); hlT = setTimeout(() => { S.hl = 0; $$('.nw', view).forEach(x => x.classList.remove('nw')); }, 6000); }
  const cmp = $('#cmp', view);
  if (cmp) {
    const ta = $('#ctx', cmp), autoH = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; };
    ta.value = S.draft || ''; autoH();
    ta.addEventListener('input', () => { S.draft = ta.value; autoH(); });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); cmp.requestSubmit(); } });
    cmp.addEventListener('submit', e => { e.preventDefault(); if (!ta.value.trim()) return; sendMsg(ta.value); const t = $('#ctx'); if (t && matchMedia('(min-width:821px)').matches) t.focus(); });
  }
  const chq = $('#chq', view);
  if (chq) chq.addEventListener('input', e => { S.chq = e.target.value; render(); const q = $('#chq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); });
  const cq = $('#cq', view);
  if (cq) cq.addEventListener('input', e => { S.q = e.target.value; $('#ctb').innerHTML = clientRows(); });
  const sq = $('#sq', view);
  if (sq) sq.addEventListener('input', e => { S.sq = e.target.value; $('#stb').innerHTML = stockRows(); });
  const up = $('#up', view), drop = $('#drop', view);
  if (up) {
    const take = f => { if (!f) return; RP.unshift({ n: f.name, s: `Новый файл · ${Math.max(1, Math.round(f.size / 1024))} КБ · ждёт сопоставления колонок`, k: f.name.toLowerCase().endsWith('.csv') ? 'CSV' : 'XLSX' }); render(); toast(`Файл «${f.name}» добавлен. В рабочей версии здесь откроется сопоставление колонок.`); };
    up.addEventListener('change', e => take(e.target.files[0]));
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); take(e.dataTransfer.files[0]); });
  }
}
let swapT, hlT;
function show(s, anim) {
  if (!anim) { S.s = s; render(false); return; }
  clearTimeout(swapT);
  view.classList.remove('in'); view.classList.add('out');
  swapT = setTimeout(() => {
    S.s = s; render(false);
    view.classList.remove('out'); void view.offsetWidth; view.classList.add('in');
    scrollTo({ top: 0 });
  }, reduce ? 0 : 180);
}
function route() {
  const m = /^#(own|mgr|zak|v\d)-([a-z]+)$/.exec(location.hash);
  const r = m && (m[1] === 'mgr' || m[1] === 'zak') ? m[1] : 'own';
  const s = m && VIEWS[m[2]] && navFor(r).some(n => n.id === m[2]) ? m[2] : HOME[r];
  if (!m || m[1] !== r || m[2] !== s) history.replaceState(null, '', `#${r}-${s}`);
  const vChanged = r !== S.r || !S.ready;
  S.r = r; document.documentElement.dataset.v = 1; document.documentElement.dataset.r = r;
  if (vChanged) { S.ready = true; S.s = s; shell(); show(s, false); scrollTo({ top: 0 }); view.classList.remove('in'); void view.offsetWidth; view.classList.add('in'); }
  else if (s !== S.s) show(s, true);
  tip.classList.remove('on');
}
const go = s => { if (S.s === s) render(); else location.hash = `#${S.r}-${s}`; };

/* ===== Формы ===== */
const modal = $('#modal');
// Строка закупки: что купили, сколько, почём, где
const rowH = (r = {}) => `<div class="rr"><input name="bn" value="${esc(r.n || '')}" placeholder="Что купили, например IP-камера 2 Мп" list="catl" aria-label="Что купили"><input name="bq" type="number" min="0" step="1" inputmode="numeric" value="${r.q ?? 1}" aria-label="Количество, шт"><input name="bp" type="number" min="0" step="1" inputmode="numeric" value="${r.p ?? ''}" placeholder="Цена, ₸" aria-label="Цена за штуку, ₸"><input name="bs" value="${esc(r.s || '')}" placeholder="Где купили" list="supl" aria-label="Где купили"><button type="button" class="rx" data-act="delrow" aria-label="Убрать позицию">${ic('x', 14)}</button></div>`;
const SUPS = ['Видеомаркет', 'Домофон-Опт', 'СКУД-Опт', 'Ворота Центр', 'Строймаркет'];
const readRows = fd => fd.getAll('bn').map((n, i) => ({ n: n.trim(), q: Math.max(0, Math.round(+fd.getAll('bq')[i] || 0)), p: Math.max(0, +fd.getAll('bp')[i] || 0), s: (fd.getAll('bs')[i] || '').trim() || '—' })).filter(r => r.n && r.q);
const rowsSum = rs => rs.reduce((a, r) => a + r.q * r.p, 0);
const field = f => {
  if (f.t === 'rows') return `<div class="fl full rows"><span>${f.l}</span><div class="rh" aria-hidden="true"><span>Что купили</span><span>Шт</span><span>Цена, ₸</span><span>Где купили</span><span></span></div><div class="rlist">${(f.v && f.v.length ? f.v : [{}]).map(rowH).join('')}</div>
    <button type="button" class="mini" data-act="addrow">${ic('plus', 14)}Добавить позицию</button>
    <datalist id="catl">${ST.map(x => `<option value="${esc(x.n)}">`).join('')}<option value="Кабель, крепёж, гофра"></datalist><datalist id="supl">${SUPS.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>`;
  const id = 'f-' + f.k, v = f.v ?? '';
  const a = `id="${id}" name="${f.k}"${f.req ? ' required' : ''}`;
  if (f.t === 'area') return `<label class="fl full" for="${id}">${f.l}<textarea ${a} rows="2"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}>${esc(v)}</textarea></label>`;
  const c = f.t === 'select'
    ? `<select ${a}>${f.o.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}"${String(ov) === String(v) ? ' selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`
    : `<input ${a} type="${f.t || 'text'}" value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${f.list ? ` list="${f.list}" autocomplete="off"` : ''}${f.t === 'number' ? ' min="0" step="1" inputmode="numeric"' : ''}>`;
  return `<label class="fl${f.w ? ' full' : ''}" for="${id}">${f.l}${c}</label>`;
};
let lastFocus;
function form(title, sub, fields, save, live) {
  lastFocus = document.activeElement;
  modal.innerHTML = `<form class="dlg${fields.some(f => f.t === 'rows') ? ' wide' : ''}" id="frm" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="ch" style="margin:0"><h3>${esc(title)}</h3><button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div><p class="sub">${sub}</p>
  <div class="fg">${fields.map(field).join('')}</div>${live ? '<div class="fpv" aria-live="polite"></div>' : ''}<div class="fa"><button type="button" class="btn ghost" data-act="close">Отмена</button><button class="btn" type="submit">${ic('check', 16)}Сохранить</button></div></form>`;
  modal.hidden = false;
  const frm = $('#frm');
  frm.addEventListener('submit', e => { e.preventDefault(); const fd = new FormData(frm), d = Object.fromEntries(fd); closeM(); save(d, fd); });
  frm.addEventListener('input', e => {
    if (e.target.name === 'bn') { const it = ST.find(x => x.n === e.target.value), pi = e.target.parentNode.querySelector('[name=bp]'); if (it && !pi.value) pi.value = it.b; }
    if (e.target.name === 'ty') { const du = $('[name=du]', frm); if (du) du.value = DUR[e.target.value]; }
    if (e.target.name === 'c' && $('[name=ph]', frm)) { const l = LD.find(x => x.n.toLowerCase() === e.target.value.trim().toLowerCase()); if (l) { const ph = $('[name=ph]', frm), ad = $('[name=a]', frm); if (!ph.value) ph.value = l.ph; if (!ad.value && l.adr) ad.value = l.adr; } }
    if (live) $('.fpv', frm).innerHTML = live(new FormData(frm));
  });
  if (live) $('.fpv', frm).innerHTML = live(new FormData(frm));
  setTimeout(() => { const f = $('input,select', frm); if (f) f.focus(); }, 50);
}
function closeM() { modal.hidden = true; modal.innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
const crOpts = () => CR.map(c => [c.id, `${c.ch}${c.f ? ' · ' + c.f : ''} — ${c.n}`]);

function saleForm(l) {
  form(l ? `Продажа: ${l.n}` : 'Новая продажа', 'Клиент сразу попадёт в базу, а выручка — в окупаемость креатива, с которого он пришёл.', [
    { k: 'n', l: 'Имя клиента', req: 1, v: l?.n },
    { k: 'ph', l: 'Телефон', t: 'tel', req: 1, v: l?.ph, ph: '+7 700 000 00 00' },
    { k: 'city', l: 'Город', t: 'select', o: CITIES, v: l?.city },
    { k: 'type', l: 'Объект', t: 'select', o: ['Частный дом', 'Квартира', 'ЖК / ОСИ', 'Бизнес'], v: l?.type },
    { k: 'adr', l: 'Адрес', w: 1, ph: 'Улица, дом, квартира', v: l?.adr },
    { k: 'o', l: 'Что заказал', req: 1, w: 1, v: l?.need, ph: 'Например: 4 камеры, регистратор и монтаж' },
    { k: 'sum', l: 'Сумма заказа, ₸', t: 'number', req: 1, v: l?.sum },
    { k: 'paid', l: 'Предоплата, ₸', t: 'number', v: l?.paid ?? 0 },
    { k: 'pm', l: 'Как оплатил', t: 'select', o: PMO, v: 'kaspi' },
    { k: 'src', l: 'Откуда пришёл', t: 'select', o: crOpts(), v: l?.src || 'c2' },
    { k: 'pts', l: 'Точек монтажа', t: 'number', v: l?.pts ?? 0 },
    { k: 'buy', l: 'Закупка под этот заказ', t: 'rows', v: l?.buy }
  ], (d, fd) => {
    const sum = Math.max(0, +d.sum || 0), buy = readRows(fd);
    CL.unshift({ n: d.n, ph: d.ph, city: d.city, adr: d.adr || '—', type: d.type, o: d.o, sum, src: d.src, d: DAY, st: 'Новый', buy, it: [], pts: Math.max(0, +d.pts || 0), mat: 0, ext: [], paid: Math.min(sum, Math.max(0, +d.paid || 0)) });
    CL[0].pays = CL[0].paid ? [{ d: DAY, v: CL[0].paid, m: d.pm, by: S.r === 'own' ? 'Алмас' : 'Айгерим' }] : [];
    const c = crBy(d.src); if (c) { c.dec[3]++; c.dec[4] += sum; }
    DEC.rev += sum; DEC.o++; addPurchase(rowsSum(buy));
    if (l) mvTo(l, 4, ` · ${tg(sum)}`);
    render();
    toast(`${ic('check', 16)}Продажа на ${tg(sum)} записана${CL[0].paid ? ` · предоплата ${tg(CL[0].paid)} · ${PM[d.pm].n}` : ''}`);
  }, fd => {
    const b = rowsSum(readRows(fd)), lab = Math.max(0, +fd.get('pts') || 0) * PT, sum = +fd.get('sum') || 0;
    return `<div><span>Закупка</span><b>${tg(b)}</b></div><div><span>Монтаж</span><b>${tg(lab)}</b></div><div><span>Сумма заказа</span><b>${tg(sum)}</b></div><div><span>Останется после закупки и монтажа</span><b class="${sum - b - lab < 0 ? 'bad' : 'good'}-t">${tg(sum - b - lab)}</b></div>`;
  });
}
function leadForm() {
  form('Новая заявка', 'Если клиент пишет в WhatsApp, карточка создаётся сама. Вручную — только если клиент позвонил или пришёл лично.', [
    { k: 'n', l: 'Имя', req: 1 }, { k: 'ph', l: 'Телефон', t: 'tel', req: 1, ph: '+7 700 000 00 00' },
    { k: 'city', l: 'Город', t: 'select', o: CITIES }, { k: 'src', l: 'Откуда', t: 'select', o: crOpts(), v: 'c3' },
    { k: 'need', l: 'Что нужно', w: 1, req: 1, ph: 'Например: камеры на дом' }
  ], d => {
    LD.unshift({ id: Date.now(), n: d.n, ph: d.ph, city: d.city, need: d.need, src: d.src, t: 'только что', st: 0, man: 1, tm0: clk() });
    const c = crBy(d.src); if (c) c.dec[1]++;
    render(); toast(`${ic('check', 16)}Заявка от ${esc(d.n)} добавлена`);
  });
}
const DUR = { zam: 1, mon: 3, srv: 2 };
const WDF = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
const dayL = d => `${WEEK[d].toLowerCase()}, ${14 + d} дек`;
const crew = w => String(w || '').split(/,\s*/).filter(Boolean);
const gSfx = w => crew(w).length > 1 ? 'ы' : w === 'Айгерим' ? 'а' : '';
// У каждого выезда есть номер и связь с заявкой
let EVS = 0;
const evN = () => EV.forEach(e => { if (!e.id) e.id = ++EVS; if (!e.lid) { const l = LD.find(x => x.n === e.c && (e.ty === 'zam' ? x.st === 2 : x.st >= 4)); if (l) { e.lid = l.id; if (!l.adr) l.adr = e.a; } } if (!e.ph && e.lid) e.ph = LD.find(x => x.id === e.lid)?.ph; });
const evOf = l => (evN(), EV.filter(e => e.lid === l.id).sort((a, b) => a.d - b.d || a.s - b.s));
// Кто в это время уже занят
const busy = (d, s, du, w, skip) => EV.filter(e => e !== skip && e.d === d && e.s < s + du && s < e.s + e.du && crew(e.w).some(p => crew(w).includes(p)));
function zamForm(l, ev) {
  evN();
  const hours = []; for (let h = 8; h <= 19; h++) { hours.push([h, `${h}:00`]); if (h < 19) hours.push([h + 0.5, `${h}:30`]); }
  const ty0 = ev?.ty || (l && l.st >= 3 ? 'mon' : 'zam');
  const act = LD.filter(x => x.st < 5);
  form(ev ? `Перенести: ${TY[ev.ty].toLowerCase()} · ${ev.c}` : l ? `Записать: ${l.n}` : 'Записать в календарь',
    `Выезд сразу появится в календаре у менеджера и мастера${l ? ', а в чате клиента — отметка' : ''}.<datalist id="ldl">${act.map(x => `<option value="${esc(x.n)}">`).join('')}</datalist>`, [
    { k: 'c', l: 'Клиент', req: 1, v: ev?.c ?? l?.n, list: 'ldl', ph: 'Имя или из списка заявок' }, { k: 'ph', l: 'Телефон', t: 'tel', v: ev?.ph ?? l?.ph, ph: '+7 7__ ___ __ __' },
    { k: 'a', l: 'Адрес', req: 1, v: ev?.a ?? l?.adr, w: 1, ph: 'Улица, дом, квартира или ориентир' },
    { k: 'ty', l: 'Что делаем', t: 'select', o: [['zam', 'Замер'], ['mon', 'Монтаж'], ['srv', 'Сервис']], v: ty0 },
    { k: 'w', l: 'Кто едет', t: 'select', o: ['Айгерим', 'Ерлан', 'Данияр', 'Руслан', 'Ерлан, Руслан', 'Ерлан, Данияр'], v: ev?.w ?? (ty0 === 'zam' ? 'Айгерим' : 'Ерлан') },
    { k: 'd', l: 'День', t: 'select', o: WEEK.map((w, i) => [i, `${w}, ${14 + i} декабря${i === TODAY ? ' · сегодня' : ''}`]), v: ev?.d ?? l?.zd ?? 2 },
    { k: 's', l: 'Время', t: 'select', o: hours, v: ev?.s ?? l?.zs ?? 11 },
    { k: 'du', l: 'Сколько займёт', t: 'select', o: [[0.5, '30 минут'], [1, '1 час'], [1.5, '1,5 часа'], [2, '2 часа'], [3, '3 часа'], [4, '4 часа'], [5, '5 часов'], [6, '6 часов']], v: ev?.du ?? DUR[ty0] },
    { k: 'cm', l: 'Комментарий для мастера', t: 'area', v: ev?.cm, ph: 'Например: код домофона 25, позвонить за 30 минут, нужна лестница' }
  ], d => {
    const o = { d: +d.d, s: +d.s, du: +d.du, ty: d.ty, c: d.c.trim(), ph: (d.ph || '').trim(), a: d.a.trim(), w: d.w, cm: (d.cm || '').trim() };
    const lead = l || LD.find(x => x.n.toLowerCase() === o.c.toLowerCase());
    if (lead) { o.lid = lead.id; if (!lead.adr) lead.adr = o.a; }
    const when = `${dayL(o.d)}, ${hh(o.s)}`;
    let e = ev;
    if (ev) { const was = `${dayL(ev.d)}, ${hh(ev.s)}`; Object.assign(ev, o); if (lead && was !== when) note(lead, `${TY[ev.ty]} перенесён: ${was} → ${when}`); }
    else {
      e = { ...o, id: ++EVS, by: S.r === 'own' ? 'Алмас, владелец' : 'Айгерим, менеджер', at: clk() }; EV.push(e);
      if (lead && o.ty === 'zam' && lead.st < 2) mvTo(lead, 2, ` · ${when}`);
      else if (lead) note(lead, `${TY[o.ty]} записан · ${when} · ${o.w}`);
    }
    S.cday = o.d; S.hl = e.id;
    if (S.s === 'chat') render(); else go('cal');
    toast(`${ic('check', 16)}${TY[o.ty]} · ${esc(o.c)} · ${WEEK[o.d]}, ${hh(o.s)} — в календаре${S.s === 'chat' ? ` <button class="tl" data-act="evgo" data-arg="${e.id}">Показать</button>` : ''}`);
  }, fd => {
    const d = +fd.get('d'), s = +fd.get('s'), du = +fd.get('du'), w = fd.get('w'), b = busy(d, s, du, w, ev);
    const end = `${Math.floor(s + du)}:${(s + du) % 1 ? '30' : '00'}`;
    if (s + du > 20) return `<div class="fpw bad">${ic('alert', 16)}<span>Выезд закончится после 20:00. Выберите время раньше.</span></div>`;
    return b.length ? `<div class="fpw warn">${ic('alert', 16)}<span><b>${esc(w)} в это время занят${gSfx(w)}:</b> ${b.map(e => `${hh(e.s)}–${hh(e.s + e.du)} ${TY[e.ty].toLowerCase()} · ${esc(e.c)}`).join('; ')}. Можно записать, но лучше выбрать другое время.</span></div>`
      : `<div class="fpw ok">${ic('check', 16)}<span>${WEEK[d]}, ${14 + d} декабря, ${hh(s)}–${end} · ${esc(w)} ${gSfx(w) ? 'свободн' + gSfx(w) : 'свободен'}</span></div>`;
  });
}
// Карточка выезда из календаря
function evOpen(id, conf) {
  evN();
  const e = EV.find(x => x.id === +id); if (!e) return;
  const l = e.lid && LD.find(x => x.id === e.lid);
  if (modal.hidden) lastFocus = document.activeElement;
  const ico = e.ty === 'zam' ? 'ruler' : 'tool', cls = e.ty === 'zam' ? 'info' : e.ty === 'mon' ? 'good' : 'warn';
  modal.innerHTML = `<div class="dlg evd" role="dialog" aria-modal="true" aria-label="${esc(TY[e.ty] + ' · ' + e.c)}">
  <div class="ch" style="margin:0"><div class="evh"><span class="ico ${cls}">${ic(ico, 20)}</span><div><h3>${TY[e.ty]} · ${esc(e.c)}</h3><div class="sub">${WDF[e.d][0].toUpperCase() + WDF[e.d].slice(1)}, ${14 + e.d} декабря · ${hh(e.s)}–${hh(e.s + e.du)}</div></div></div><button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div>
  <dl class="kv evk">
    <dt>Адрес</dt><dd>${esc(e.a)}</dd>
    <dt>Кто едет</dt><dd>${esc(e.w)}</dd>
    ${e.ph ? `<dt>Телефон</dt><dd><a href="tel:${e.ph.replace(/[^\d+]/g, '')}">${esc(e.ph)}</a></dd>` : ''}
    ${l ? `<dt>Заявка</dt><dd>${esc(l.need)} · <span class="badge${l.st === 5 ? ' bad' : ''}">${STAGES[l.st]}</span></dd>` : ''}
    ${e.cm ? `<dt>Комментарий</dt><dd>${esc(e.cm)}</dd>` : ''}
    ${e.by ? `<dt>Записал</dt><dd>${esc(e.by)} · сегодня в ${e.at}</dd>` : ''}
  </dl>
  ${conf ? `<div class="cnf">${ic('alert', 16)}<span>Отменить выезд? Он пропадёт из календаря у мастера${l && e.ty === 'zam' && l.st === 2 ? ', а заявка вернётся в «В переписке»' : ''}.</span><button class="btn ghost" data-act="evo" data-arg="${e.id}">Нет</button><button class="btn bad" data-act="evdel" data-arg="${e.id}">Да, отменить</button></div>` : ''}
  <div class="fa l">${l ? `<button class="wa" data-act="evchat" data-arg="${l.id}" title="Открыть чат" aria-label="Открыть чат">${ic('msg', 16)}</button><button class="btn ghost" data-act="lopen" data-arg="${l.id}">${ic('users', 16)}Карточка клиента</button>` : ''}
    <div class="sp"></div>
    ${conf ? '' : `<button class="btn ghost" data-act="evx" data-arg="${e.id}">Отменить выезд</button><button class="btn ghost" data-act="evmv" data-arg="${e.id}">${ic('clock', 16)}Перенести</button>`}
    ${!conf && l && e.ty === 'zam' && l.st === 2 ? `<button class="btn" data-act="evdone" data-arg="${l.id}">${ic('check', 16)}Замер проведён</button>` : ''}</div>
  </div>`;
  modal.hidden = false;
  setTimeout(() => { const b = $(conf ? '[data-act="evdel"]' : '[data-act="close"]', modal); if (b) b.focus(); }, 50);
}
// Полная карточка заявки
const NXT = ['Взять в работу', 'Записать на замер', 'Замер проведён', 'Оформить продажу'];
function leadOpen(id) {
  const l = LD.find(x => x.id === +id); if (!l) return;
  if (modal.hidden) lastFocus = document.activeElement;
  const x = chInfo(l), c = crBy(l.src), evs = evOf(l), hist = x.ms.filter(m => m.w === 's'), last = x.ms.filter(m => m.w !== 's').slice(-3);
  const steps = STAGES.slice(0, 5).map((s, i) => `<li class="${l.st === 5 ? '' : i < l.st ? 'dn' : i === l.st ? 'on' : ''}"><i>${i < l.st && l.st !== 5 ? ic('check', 12) : i + 1}</i><span>${s}</span></li>`).join('');
  modal.innerHTML = `<div class="dlg wide ldd" role="dialog" aria-modal="true" aria-label="${esc(l.n)}">
  <div class="ch" style="margin:0"><div class="evh"><span class="cav" style="${avc(l.n)}">${esc((l.n.match(/«(.)/) || [0, l.n[0]])[1])}</span><div><h3>${esc(l.n)}</h3><div class="sub">${esc(l.city)} · заявка ${esc(l.t)}${x.wait && x.wm != null ? ` · <b class="${x.wm > 10 ? 'bad' : 'warn'}-t">ждёт ответа ${wTag(x.wm)}</b>` : ''}</div></div></div><button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div>
  ${l.st === 5 ? `<div class="cnf rej">${ic('x', 16)}<span><b>Отказ</b>${l.why ? ' · ' + esc(l.why) : ''}</span><button class="btn ghost" data-act="lback" data-arg="${l.id}">Вернуть в работу</button></div>` : `<ol class="lstp">${steps}</ol>`}
  ${!c && l.st < 5 ? srcPick(l) : ''}
  <div class="ldg">
    <div>
      <h4>О клиенте</h4>
      <dl class="kv">
        <dt>Телефон</dt><dd class="ph"><a href="tel:${l.ph.replace(/[^\d+]/g, '')}">${esc(l.ph)}</a><a class="ib sm" href="tel:${l.ph.replace(/[^\d+]/g, '')}" title="Позвонить" aria-label="Позвонить">${ic('phone', 14)}</a><button class="wa sm" data-act="evchat" data-arg="${l.id}" title="Открыть чат" aria-label="Открыть чат">${ic('msg', 14)}</button></dd>
        <dt>Город</dt><dd>${esc(l.city)}</dd>
        <dt>Адрес</dt><dd>${l.adr ? esc(l.adr) : '<span class="sub">ещё не знаем — уточнить при записи на замер</span>'}</dd>
        <dt>Что нужно</dt><dd>${esc(l.need)}</dd>
        <dt>Откуда</dt><dd>${c ? `${esc(c.ch)}${c.f ? ' · ' + esc(c.f) : ''}<br><span class="sub">${esc(c.n)}${srcWay(l) ? ' · ' + srcWay(l) : ''}</span>` : 'Не определён'}</dd>
        ${l.sum ? `<dt>Смета</dt><dd><b>${tg(l.sum)}</b></dd>` : ''}
        <dt>Менеджер</dt><dd>Айгерим</dd>
      </dl>
      <h4>Заметка</h4>
      <textarea id="lnote" class="lnote" data-id="${l.id}" rows="3" placeholder="Что важно помнить: бюджет, когда удобно звонить, кто принимает решение">${esc(l.nt || '')}</textarea>
      <div class="sub lns" aria-live="polite"></div>
    </div>
    <div>
      <h4>Выезды <span class="sub">· ${evs.length ? evs.length : 'нет'}</span></h4>
      ${evs.length ? evs.map(e => `<button class="evr t-${e.ty}" data-act="evo" data-arg="${e.id}"><i></i><span><b>${TY[e.ty]} · ${WEEK[e.d]}, ${14 + e.d} дек, ${hh(e.s)}</b><small>${esc(e.a)} · ${esc(e.w)}</small></span>${ic('arrow', 14)}</button>`).join('') : `<div class="emp sub">В календаре пока ничего нет.</div>`}
      ${l.st < 5 ? `<button class="mini" data-act="lzam" data-arg="${l.id}">${ic('plus', 14)}Записать в календарь</button>` : ''}
      <h4>Переписка <span class="sub">· ${x.nIn} от клиента, ${x.nOut} от нас</span></h4>
      <div class="lmsg">${last.map(m => `<div class="${m.w === 'c' ? 'in' : 'out'}"><span>${esc(m.tx.replace(/^✉ [^|]*\|/, '').replace(/^\S+\s/, s => /^[📎🖼]/u.test(s) ? '' : s)).slice(0, 120)}</span><time>${dShort(m.day) ? dShort(m.day) + ', ' : ''}${m.tm}</time></div>`).join('') || '<div class="sub">Сообщений пока нет</div>'}</div>
      <button class="mini" data-act="evchat" data-arg="${l.id}">${ic('msg', 14)}Открыть чат</button>
      <h4>История</h4>
      <ul class="lh">${hist.slice(-5).reverse().map(m => `<li><time>${dShort(m.day) || 'сегодня'} ${m.tm}</time><span>${esc(m.tx)}</span></li>`).join('')}</ul>
    </div>
  </div>
  <div class="fa l"><button class="btn ghost" data-act="ledit" data-arg="${l.id}">${ic('edit', 16)}Изменить</button>${l.st < 4 ? `<button class="btn ghost" data-act="ctr" data-arg="${l.id}">${ic('users', 16)}Передать Дане</button>` : ''}<div class="sp"></div>
    ${l.st < 4 ? `<button class="btn ghost" data-act="lrej" data-arg="${l.id}">Отказ</button><button class="btn" data-act="lmv" data-arg="${l.id}">${NXT[l.st]} ${ic('arrow', 16)}</button>` : ''}</div>
  </div>`;
  modal.hidden = false;
  setTimeout(() => { const b = $('[data-act="close"]', modal); if (b) b.focus(); }, 50);
}
function leadEdit(l) {
  form(`Изменить: ${l.n}`, 'Данные обновятся в заявке, чате и календаре.', [
    { k: 'n', l: 'Имя', req: 1, v: l.n }, { k: 'ph', l: 'Телефон', t: 'tel', req: 1, v: l.ph },
    { k: 'city', l: 'Город', v: l.city }, { k: 'adr', l: 'Адрес', v: l.adr },
    { k: 'need', l: 'Что нужно', w: 1, v: l.need }
  ], d => {
    const old = l.n; Object.assign(l, { n: d.n.trim(), ph: d.ph.trim(), city: d.city.trim(), adr: d.adr.trim(), need: d.need.trim() });
    EV.forEach(e => { if (e.lid === l.id) { if (e.c === old) e.c = l.n; e.ph = l.ph; } });
    render(); leadOpen(l.id); toast(`${ic('check', 16)}Карточка обновлена`);
  });
}
// Замер проведён: менеджер вписывает сумму сметы
function doneForm(l) {
  form(`Замер проведён: ${l.n}`, 'Сумма сметы появится в карточке и в колонке «Замер проведён». Клиенту можно сразу отправить смету в чат.', [
    { k: 'sum', l: 'Сумма сметы, ₸', t: 'number', req: 1, v: l.sum }
  ], d => { l.sum = Math.max(0, +d.sum || 0); mvTo(l, 3, ` · смета ${tg(l.sum)}`); render(); toast(`${ic('check', 16)}${esc(l.n)} → Замер проведён`); });
}
function expForm() {
  form('Новый расход', 'Расход сразу уменьшит прибыль месяца.', [
    { k: 'k', l: 'Статья', t: 'select', o: EXP.map(e => e.k).filter(k => k !== 'Реклама') },
    { k: 'v', l: 'Сумма, ₸', t: 'number', req: 1 }, { k: 'c', l: 'Комментарий', w: 1, ph: 'Например: бензин на выезды' }
  ], d => { const e = EXP.find(x => x.k === d.k); e.v += Math.max(0, +d.v || 0); syncDec(); render(); toast(`${ic('check', 16)}Расход ${tg(+d.v || 0)} добавлен`); });
}
function stockForm(out, ci) {
  form(out ? 'Списать на клиента' : 'Приход товара', out ? 'Товар уйдёт со склада, а его закупочная цена — в расходы на этого клиента.' : 'Поставка от поставщика пополнит остаток.', [
    { k: 'i', l: 'Товар', t: 'select', w: 1, o: ST.map((s, i) => [i, `${s.n} · ${s.m} · осталось ${s.q}`]) },
    { k: 'q', l: 'Количество', t: 'number', req: 1, v: 1 },
    out ? { k: 'o', l: 'Клиент', t: 'select', o: CL.map((c, i) => [i, c.n]), v: ci ?? 0 } : { k: 'o', l: 'Поставщик', req: 1 }
  ], d => {
    const s = ST[+d.i], q = Math.max(1, Math.round(+d.q || 1)), c = out ? CL[+d.o] : null;
    s.q = out ? Math.max(0, s.q - q) : s.q + q;
    if (c) { c.it = c.it || []; const ex = c.it.find(x => x[0] === +d.i); if (ex) ex[1] += q; else c.it.push([+d.i, q]); }
    MV.unshift({ d: '15 дек', in: out ? 0 : 1, n: s.n, q, o: c ? c.n : d.o });
    if (ci !== undefined) { render(); clientCard(ci); }
    else if (S.s === 'stock') render(); else go('stock');
    toast(`${ic('check', 16)}${out ? 'Списано' : 'Принято'}: ${q} × ${esc(s.n)}`);
  });
}

/* ===== Карточка клиента ===== */
function clientCard(i) {
  const c = CL[+i]; if (!c) return;
  const e = econ(c), own = S.r === 'own';
  const rows = [...(c.buy || []).map(r => ({ n: r.n, s: r.s, q: r.q, p: r.p })), ...(c.it || []).map(([k, q]) => ({ n: ST[k].n, s: 'со склада', q, p: ST[k].b }))];
  const items = rows.map(r => `<tr><td class="nm"><b>${esc(r.n)}</b><span>${esc(r.s)}</span></td><td class="r">${r.q}</td><td class="r">${tg(r.p)}</td><td class="r"><b>${tg(r.q * r.p)}</b></td></tr>`).join('')
    || '<tr><td colspan="4" class="sub" style="padding:16px 0">Закупку под этот заказ ещё не записали</td></tr>';
  const pl = n => n % 10 === 1 && n % 100 !== 11 ? 'точка' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'точки' : 'точек';
  const parts = [['Закупка под заказ', e.buy], ['Со склада', e.eq], [`Монтаж: ${c.pts || 0} ${pl(c.pts || 0)} × ${tg(PT)}`, e.lab], ['Материалы', e.mat], ...(c.ext || []).map(x => [x.k, x.v]), ['Реклама: стоимость привлечения', e.ad], ['Бонус менеджера 3%', e.bon]].filter(p => p[1] > 0);
  const mx = Math.max(...parts.map(p => p[1]), 1), pp = c.sum ? Math.min(100, (c.paid || 0) / c.sum * 100) : 0;
  modal.innerHTML = `<div class="dlg wide" role="dialog" aria-modal="true" aria-label="${esc(c.n)}">
  <div class="ch" style="margin:0"><div><h3>${esc(c.n)}</h3><div class="sub">${esc(c.ph)} · ${esc(c.city)}, ${esc(c.adr)} · ${esc(c.type)}</div></div><div class="cta">${stB(c.st)}<button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div></div>
  <p class="sub" style="margin:10px 0 0">Заказ: <b style="color:var(--ink)">${esc(c.o)}</b> · пришёл с «${esc(srcName(c.src))}» · продажа ${c.d} декабря</p>
  <div class="cs">
    <div><span>Сумма заказа</span><b>${tg(c.sum)}</b><em>выручка</em></div>
    <div><span>Закупка под заказ</span><b>${tg(e.pur)}</b><em>${c.sum ? Math.round(e.pur / c.sum * 100) : 0}% от суммы</em></div>
    ${own ? `<div><span>Все расходы</span><b>${tg(e.cost)}</b><em>закупка, монтаж, реклама</em></div>
    <div><span>Чистая прибыль</span><b class="${e.pr < 0 ? 'bad' : 'good'}-t">${tg(e.pr)}</b><em class="${e.m < 0 ? 'bad' : e.m < 15 ? '' : 'good'}-t">маржа ${Math.round(e.m)}%</em></div>`
    : `<div><span>Оплачено</span><b>${tg(c.paid || 0)}</b></div><div><span>Осталось доплатить</span><b class="${e.debt ? 'warn' : 'good'}-t">${tg(e.debt)}</b></div>`}
  </div>
  <div class="cg2">
    ${own ? `<div><h4>Куда ушли деньги</h4><div class="hb">${parts.map((p, j) => `<div class="hr"><span class="n" title="${esc(p[0])}">${esc(p[0])}</span><div class="trk"><i style="width:${Math.max(3, p[1] / mx * 100)}%;--d:${j}"></i></div><span class="val">${tg(p[1])}</span></div>`).join('')}</div>
      <p class="sub" style="margin:12px 0 0">${e.pr < 0 ? 'Клиент в минус: реклама, выезд и монтаж стоили дороже маленького заказа. Для таких заявок стоит назначить минимальную сумму заказа или платный выезд.' : `Выручка ${tg(c.sum)} − все расходы ${tg(e.cost)} = <b style="color:var(--ink)">${tg(e.pr)}</b> чистыми. С каждого 1 ₸ заказа осталось ${(e.pr / c.sum).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₸.`}</p></div>` : ''}
    <div class="bsec"${own ? '' : ' style="grid-column:1/-1"'}><h4>Закупка под заказ <span class="sub">· что купили, где и почём</span></h4><div class="scroll"><table class="tbl" style="min-width:380px"><thead><tr><th>Что купили</th><th class="r">Шт</th><th class="r">Цена</th><th class="r">Сумма</th></tr></thead><tbody>${items}</tbody></table></div>
      <div class="btot"><span>Итого закупка</span><b>${tg(e.pur)}</b></div></div>
  </div>
  <h4>Оплата</h4>
  <div class="pb" style="height:8px"><i style="width:${pp}%"></i></div><p class="sub" style="margin:8px 0 0">Оплачено ${tg(c.paid || 0)} из ${tg(c.sum)}${e.debt ? ` · осталось ${tg(e.debt)}` : ' · оплачено полностью'}</p>
  <div class="pyl">${(c.pays || []).map(p => `<div class="py">${pmTag(p.m)}<span class="sub">${p.d} дек · принял${p.by === 'Айгерим' ? 'а' : ''} ${esc(p.by)}</span><b>${tg(p.v)}</b></div>`).join('') || '<p class="sub">Платежей пока нет</p>'}</div>
  <div class="fa l"><a class="wa" href="https://wa.me/${c.ph.replace(/\D/g, '')}" target="_blank" rel="noopener" title="Написать в WhatsApp" aria-label="WhatsApp">${ic('msg', 16)}</a>
    <button class="btn ghost" data-act="cbuy" data-arg="${+i}">${ic('plus', 16)}Добавить закупку</button>
    <button class="btn ghost" data-act="cout" data-arg="${+i}">${ic('box', 16)}Со склада</button>
    <button class="btn ghost" data-act="cexp" data-arg="${+i}">${ic('wallet', 16)}Другой расход</button>
    ${e.debt ? `<button class="btn" data-act="cpay" data-arg="${+i}">${ic('check', 16)}Внести оплату</button>` : ''}</div>
  </div>`;
  modal.hidden = false;
  setTimeout(() => { const b = $('[data-act="close"]', modal); if (b) b.focus(); }, 50);
}
const PER = { dec: 'Декабрь, 1–15', nov: 'Ноябрь' };
// Метрики рекламного кабинета: показы, охват, клики
const cab = (c, p = S.per) => {
  const x = cr(c, p); if (!c.cpm || !x.sp) return null;
  const im = x.sp / c.cpm * 1000, cl = im * c.ctr / 100;
  return { im, rch: im / c.fr, cl, ctr: c.ctr, cpm: c.cpm, cpc: cl ? x.sp / cl : 0, fr: c.fr };
};
// Заявки по дням: детерминированное распределение
const daily = (c, p = S.per) => {
  const n = p === 'dec' ? DAY : 30, ld = cr(c, p).ld, sd = +c.id.slice(1);
  const w = Array.from({ length: n }, (_, d) => 1 + 0.55 * Math.sin(d * 1.3 + sd) + 0.35 * Math.cos(d * 0.7 + sd * 2) + (d % 7 === 5 || d % 7 === 6 ? -0.4 : 0.1));
  const tw = w.reduce((a, b) => a + Math.max(.1, b), 0), raw = w.map(v => Math.max(.1, v) / tw * ld), out = raw.map(Math.floor);
  let rest = ld - out.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).slice(0, rest).forEach(([, i]) => out[i]++);
  return out;
};
// Сравнение с другим месяцем; vol — объёмный показатель, приводим к тому же числу дней
const cmp = (a, b, f, lowGood = false, vol = false) => {
  if (!b) return '';
  const k = vol ? (S.per === 'dec' ? DAY / 30 : 30 / DAY) : 1, bb = b * k;
  const d = (a - bb) / bb * 100, good = lowGood ? d <= 0 : d >= 0;
  return `<em class="${Math.abs(d) < 1 ? '' : good ? 'good-t' : 'bad-t'}">${d > 0 ? '↑' : d < 0 ? '↓' : ''} ${Math.abs(Math.round(d))}% ${vol ? (S.per === 'dec' ? 'к 1–15 ноября' : 'к темпу декабря') : '· было ' + f(bb)}</em>`;
};
function crCard(id) {
  const c = crBy(id); if (!c) return;
  S.sel = id;
  const p = S.per, o = p === 'dec' ? 'nov' : 'dec', x = cr(c, p), y = cr(c, o), k = cab(c, p), ky = cab(c, o);
  const [stl, stc] = status(x.romi), pr = x.rv * MARGIN - x.sp, prY = y.rv * MARGIN - y.sp;
  const chk = x.sl ? x.rv / x.sl : 0, chkY = y.sl ? y.rv / y.sl : 0;
  const pc = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
  const oN = p === 'dec' ? ['ноябрём', 'ноябре'] : ['декабрём', 'декабре'];
  const t = (l, v, sub = '', cl = '') => `<div><span>${l}</span><b${cl ? ` class="${cl}-t"` : ''}>${v}</b>${sub}</div>`;
  const per = (a, b) => b ? (a / b).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) : '—';
  const leads = LD.filter(l => l.src === id).map(l => ({ n: l.n, s: l.need, st: STAGES[l.st], c: l.st === 5 ? 'bad' : l.st === 4 ? 'good' : l.st >= 2 ? 'warn' : 'info', sum: l.sum, act: '' }));
  const cls = CL.filter(cl => cl.src === id && !leads.some(l => l.n === cl.n)).map(cl => ({ n: cl.n, s: cl.o, st: 'Клиент', c: 'good', sum: cl.sum, act: `data-act="cli" data-arg="${CL.indexOf(cl)}"` }));
  const ppl = [...leads, ...cls];
  const cities = {}; [...LD.filter(l => l.src === id), ...CL.filter(cl => cl.src === id)].forEach(r => { cities[r.city] = (cities[r.city] || 0) + 1; });
  const dd = daily(c, p), dmx = Math.max(...dd, 1);
  const advice = { good: 'Окупается. Можно поднять бюджет на 20–30% и следить, чтобы цена заявки не выросла.', warn: 'На грани. Заявки есть, но до замера доходят плохо: проверьте аудиторию и первое сообщение менеджера.', bad: 'Не окупается. Остановите показ или замените креатив, деньги лучше перевести в окупаемые.', info: 'Бесплатный канал: заявки без затрат на рекламу. Просите довольных клиентов о рекомендации и отзыве.' }[stc];
  const steps = [{ l: 'Заявки', v: x.ld }, { l: 'Замеры', v: x.ms }, { l: 'Продажи', v: x.sl }];
  modal.innerHTML = `<div class="dlg wide" role="dialog" aria-modal="true" aria-label="${esc(c.n)}">
  <div class="ch" style="margin:0"><div><h3>${esc(c.n)}</h3><div class="sub">${esc(c.ch)}${c.f ? ' · ' + esc(c.f) : ''} · ${esc(c.tag)}${c.off ? ' · помечен к остановке' : ''}</div></div><div class="cta">${badge(stl, stc)}<button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div></div>
  <div class="chips" style="margin-top:12px">${chip(p === 'dec', 'cper', 'dec', PER.dec)}${chip(p === 'nov', 'cper', 'nov', PER.nov)}</div>
  ${k ? `<h4>Рекламный кабинет <span class="sub">· подтягивается из ${esc(c.ch)}</span></h4>
  <div class="cs">
    ${t('Потрачено', tg(x.sp), cmp(x.sp, y.sp, tg, false, true))}
    ${t('Показы', num(k.im), ky ? cmp(k.im, ky.im, num, false, true) : '')}
    ${t('Охват', num(k.rch), `<em>частота ${k.fr.toLocaleString('ru-RU')}</em>`)}
    ${t('Клики', num(k.cl), `<em>CTR ${k.ctr.toLocaleString('ru-RU')}%</em>`)}
    ${t('Цена 1000 показов', tg(k.cpm))}
    ${t('Цена клика', tg(k.cpc))}
    ${t('Цена заявки', x.ld ? tg(x.cpl) : '—', cmp(x.cpl, y.cpl, tg, true))}
    ${t('Клик → заявка', (x.ld / k.cl * 100).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + '%', '<em>сколько кликнувших написали</em>')}
  </div>` : `<p class="sub" style="margin:14px 0 0">${x.sp ? 'Платное размещение без рекламного кабинета: учитываем только расход.' : 'Бесплатный источник: рекламного кабинета нет, считаем только заявки и продажи.'}</p>`}
  <h4>Результат в CRM <span class="sub">· сравнение с ${oN[0]}${p === 'dec' ? ' за те же дни' : ''}</span></h4>
  <div class="cs">
    ${t('Заявки', num(x.ld), cmp(x.ld, y.ld, num, false, true))}
    ${t('Замеры', num(x.ms), `<em>${pc(x.ms, x.ld)} заявок дошли до замера</em>`)}
    ${t('Продажи', num(x.sl), `<em>${pc(x.sl, x.ms)} замеров стали продажей</em>`)}
    ${t('Цена продажи', x.sp && x.sl ? tg(x.cac) : '—', x.sp && x.sl ? cmp(x.cac, y.cac, tg, true) : '')}
    ${t('Средний чек', chk ? tg(chk) : '—', cmp(chk, chkY, tg))}
    ${t('Выручка', tg(x.rv), cmp(x.rv, y.rv, tg, false, true))}
    ${t('Прибыль с рекламы', tg(pr), `<em>маржа ${Math.round(MARGIN * 100)}% минус реклама</em>`, pr < 0 ? 'bad' : 'good')}
    ${t('ROMI', x.romi === null ? '∞' : sgn(x.romi), x.romi !== null && y.romi !== null ? `<em>в ${oN[1]} ${sgn(y.romi)}</em>` : '', stc === 'info' ? '' : stc)}
  </div>
  <div class="cg2">
    <div><h4>Воронка и конверсия</h4>${funnel(steps)}
      <p class="sub" style="margin:12px 0 0">Из заявки в продажу: <b style="color:var(--ink)">${pc(x.sl, x.ld)}</b>. ${x.sp ? `1 ₸ рекламы вернул <b style="color:var(--ink)">${per(x.rv * MARGIN, x.sp)} ₸</b> прибыли.` : ''}</p></div>
    <div><h4>Кто пришёл с креатива</h4>
      ${ppl.length ? ppl.map(r => `<div class="li${r.act ? ' cl' : ''}" ${r.act}><div class="tx"><b>${esc(r.n)}</b><span>${esc(r.s)}${r.sum ? ' · ' + tg(r.sum) : ''}</span></div>${badge(r.st, r.c)}</div>`).join('') : '<p class="sub">В текущей воронке заявок с этого креатива нет.</p>'}
      ${Object.keys(cities).length ? `<p class="sub" style="margin:10px 0 0">Города: ${Object.entries(cities).sort((a, b) => b[1] - a[1]).map(([n, v]) => `${esc(n)} ${v}`).join(' · ')}</p>` : ''}</div>
  </div>
  <h4>Заявки по дням <span class="sub">· ${PER[p].toLowerCase()}</span></h4>
  <div class="db" role="img" aria-label="Заявки по дням">${dd.map((v, i) => `<i style="height:${Math.max(4, v / dmx * 100)}%;--d:${i}" title="${i + 1} ${p === 'dec' ? 'дек' : 'ноя'}: ${v} заяв."><s>${v || ''}</s></i>`).join('')}</div>
  <div class="dbx"><span>1</span><span>${dd.length}</span></div>
  <p class="sub" style="margin:16px 0 0">${advice}</p>
  <div class="fa l">${x.sp ? `<button class="btn ghost" data-act="coff" data-arg="${c.id}">${ic('pause', 16)}${c.off ? 'Снова запустить' : 'Пометить к остановке'}</button>` : ''}<button class="btn" data-act="close">Закрыть</button></div>
  </div>`;
  if (modal.hidden) { modal.hidden = false; setTimeout(() => { const b = $('[data-act="close"]', modal); if (b) b.focus(); }, 50); }
}
function cBuyForm(i) {
  const c = CL[+i];
  form(`Закупка: ${c.n}`, 'Что купили под этот заказ: оборудование, кабель, крепёж. Сумма сразу уйдёт в расходы на клиента и в закупку месяца.', [
    { k: 'buy', l: 'Позиции', t: 'rows' }
  ], (d, fd) => { const rs = readRows(fd); (c.buy = c.buy || []).push(...rs); addPurchase(rowsSum(rs)); render(); clientCard(i); toast(`${ic('check', 16)}Закупка ${tg(rowsSum(rs))} записана на клиента`); },
  fd => `<div><span>Итого закупка</span><b>${tg(rowsSum(readRows(fd)))}</b></div>`);
}
function cExpForm(i) {
  const c = CL[+i];
  form(`Другой расход: ${c.n}`, 'Доставка, аренда техники, субподрядчик — всё, что потратили на этот объект, кроме закупки.', [
    { k: 'k', l: 'На что', t: 'select', o: ['Доставка и топливо', 'Аренда автовышки', 'Субподрядчик', 'Прочее'] },
    { k: 'v', l: 'Сумма, ₸', t: 'number', req: 1 }
  ], d => { const v = Math.max(0, +d.v || 0); (c.ext = c.ext || []).push({ k: d.k, v }); render(); clientCard(i); toast(`${ic('check', 16)}Расход ${tg(v)} записан на клиента`); });
}
function cPayForm(i) {
  payN();
  const c = CL[+i], dbt = econ(c).debt;
  form(`Оплата: ${c.n}`, `Осталось доплатить ${tg(dbt)}.`, [
    { k: 'v', l: 'Сумма, ₸', t: 'number', req: 1, v: dbt },
    { k: 'm', l: 'Как оплатил', t: 'select', o: PMO, v: /ТОО|ОСИ/.test(c.n) ? 'bank' : 'kaspi' },
    { k: 'by', l: 'Кто принял деньги', t: 'select', o: TAKERS, v: S.r === 'own' ? 'Алмас' : 'Айгерим' }
  ], d => { const v = Math.min(dbt, Math.max(0, +d.v || 0)); if (!v) return; payN(); c.pays.push({ d: DAY, v, m: d.m, by: d.by }); c.paid = (c.paid || 0) + v; render(); clientCard(i); toast(`${ic('check', 16)}Оплата ${tg(v)} принята · ${PM[d.m].n}`); }, fd => fd.get('m') === 'cash' ? `<div class="fpw warn">${ic('alert', 16)}<span>Наличные: деньги будут числиться у того, кто принял, пока он не сдаст их в кассу.</span></div>` : fd.get('m') === 'kred' ? `<div class="fpw ok">${ic('check', 16)}<span>Рассрочка Kaspi: Kaspi перечисляет компании всю сумму, клиент платит банку частями.</span></div>` : '');
}

/* ===== Действия ===== */
let toastT;
function toast(h) { const t = $('#toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
const ACT = {
  sale: () => saleForm(), lead: () => leadForm(), zam: () => zamForm(), exp: () => expForm(), inc: () => stockForm(false), out: () => stockForm(true), close: closeM,
  go: s => go(s),
  cli: i => { lastFocus = document.activeElement; clientCard(i); },
  cout: i => stockForm(true, +i), cexp: i => cExpForm(i), cpay: i => cPayForm(i), cbuy: i => cBuyForm(i),
  addrow: (a, el) => { const rb = $('.rlist', el.closest('.rows')); rb.insertAdjacentHTML('beforeend', rowH()); $('input', rb.lastElementChild).focus(); el.closest('form').dispatchEvent(new Event('input')); },
  delrow: (a, el) => { const r = el.closest('.rr'), rb = r.parentNode, f = el.closest('form'); if (rb.children.length > 1) r.remove(); else $$('input', r).forEach(x => { x.value = x.name === 'bq' ? 1 : ''; }); f.dispatchEvent(new Event('input')); },
  pick: id => { S.sel = id; S.ch = 'Все'; if (S.s !== 'ads') go('ads'); else render(); lastFocus = null; crCard(id); },
  sel: id => { lastFocus = document.activeElement; S.sel = id; render(); crCard(id); },
  cper: v => { S.per = v; render(); crCard(S.sel); },
  coff: id => { const c = crBy(id); c.off = !c.off; render(); crCard(id); toast(c.off ? `${ic('pause', 16)}Креатив помечен к остановке` : `${ic('check', 16)}Креатив снова в работе`); },
  per: p => { S.per = p; render(); },
  chat: id => { if (+id !== S.cid) S.draft = ''; Object.assign(S, { cid: +id, cmo: 1, cinf: 0, ow: 0 }); if (S.s !== 'chat') go('chat'); else render(); },
  chats: f => { Object.assign(S, { cf: f || 'all', cmo: 0, cinf: 0 }); go('chat'); },
  cf: f => { S.cf = f; render(); },
  cback: () => { S.cmo = 0; render(); },
  cinfo: () => { S.cinf = !S.cinf; render(); },
  cown: () => { S.ow = 1; render(); $('#ctx')?.focus(); },
  tpl: i => {
    const l = chBy(S.cid), [n, t] = tplFor(l)[+i], tx = t.replace('{n}', fname(l).split(' · ')[0]), ta = $('#ctx');
    if (ta && !ta.disabled) { ta.value = tx; S.draft = tx; ta.dispatchEvent(new Event('input')); ta.focus(); }
    else { sendMsg(tx, n); toast(`${ic('check', 16)}Шаблон «${n}» отправлен`); }
  },
  att: () => toast('Здесь прикрепляют фото, PDF со сметой или голосовое — клиент получит их в WhatsApp.'),
  cstg: a => {
    const [id, to] = a.split(':').map(Number), l = LD.find(x => x.id === id); if (!l || l.st === to) return;
    if (to === 2 && l.st < 2) return zamForm(l);
    if (to === 3 && l.st < 3) return doneForm(l);
    if (to === 4) return saleForm(l);
    if (l.st === 5) l.why = '';
    mvTo(l, to); render(); toast(`${esc(l.n)} → ${STAGES[to]}`);
  },
  cmv: id => ACT.mv(id),
  flow: () => flowDemo(),
  lcopy: t => { navigator.clipboard?.writeText('https://' + t).catch(() => {}); toast(`${ic('check', 16)}Ссылка ${esc(t)} скопирована`); },
  ctr: id => { const l = chBy(id); if (l) trForm(l); },
  cdn: id => { const l = chBy(id); if (!l) return; l.dn = l.dn ? 0 : 1; note(l, l.dn ? `${WHO[ME()]}: вопрос решён` : 'Вопрос снова в работе'); render(); toast(l.dn ? `${ic('check', 16)}Вопрос закрыт` : 'Вопрос снова в работе'); },
  lopen: id => leadOpen(id),
  ledit: id => { const l = LD.find(x => x.id === +id); if (l) leadEdit(l); },
  lzam: id => { const l = LD.find(x => x.id === +id); if (l) zamForm(l); },
  lmv: id => { const l = LD.find(x => x.id === +id); if (!l) return; closeM(); ACT.mv(id); if (modal.hidden) leadOpen(id); },
  lrej: id => { closeM(); ACT.rej(id); leadOpen(id); },
  lback: id => { const l = LD.find(x => x.id === +id); if (!l) return; l.why = ''; mvTo(l, 1, ' · вернули в работу'); render(); leadOpen(id); },
  evo: id => evOpen(id),
  evx: id => evOpen(id, 1),
  evmv: id => { const e = EV.find(x => x.id === +id); if (e) zamForm(e.lid && LD.find(x => x.id === e.lid), e); },
  evdel: id => {
    const k = EV.findIndex(x => x.id === +id); if (k < 0) return;
    const [e] = EV.splice(k, 1), l = e.lid && LD.find(x => x.id === e.lid);
    if (l) { if (e.ty === 'zam' && l.st === 2 && !evOf(l).some(x => x.ty === 'zam')) mvTo(l, 1, ` · замер ${dayL(e.d)} отменён`); else note(l, `${TY[e.ty]} ${dayL(e.d)}, ${hh(e.s)} отменён`); }
    closeM(); render(); toast(`${TY[e.ty]} · ${esc(e.c)} отменён`);
  },
  evdone: id => { const l = LD.find(x => x.id === +id); if (l) doneForm(l); },
  evchat: id => { closeM(); ACT.chat(id); },
  evgo: id => { S.hl = +id; const e = EV.find(x => x.id === +id); if (e) S.cday = e.d; $('#toast').classList.remove('on'); go('cal'); },
  flowgo: id => { closeM(); ACT.chat(id); },
  crej: id => ACT.rej(id),
  dpo: (a, el) => { const m = el.nextElementSibling, o = m.hidden; m.hidden = !o; el.setAttribute('aria-expanded', o); if (o) ($('.on', m) || $('button', m)).focus(); },
  dr: k => { S.dr = k; render(); },
  dra: () => {
    let a = $('#da').value, b = $('#db').value;
    if (!a || !b) return toast('Выберите обе даты');
    if (a > b) [a, b] = [b, a];
    Object.assign(S, { dr: 'own', da: a, db: b }); render();
  },
  cday: d => { S.cday = +d; render(); },
  ch: c => { S.ch = c; render(); },
  cst: s => { S.cst = s; $('#ctb').innerHTML = clientRows(); $$('[data-act="cst"]').forEach(b => b.classList.toggle('on', b.dataset.arg === s)); },
  scat: c => { S.scat = c; $('#stb').innerHTML = stockRows(); $$('[data-act="scat"]').forEach(b => b.classList.toggle('on', b.dataset.arg === c)); },
  q: a => { const [i, d] = a.split(':').map(Number); ST[i].q = Math.max(0, ST[i].q + d); $('#stb').innerHTML = stockRows(); refreshNav(); },
  off: id => { const c = crBy(id); c.off = !c.off; render(); toast(c.off ? `${ic('pause', 16)}Креатив помечен к остановке` : `${ic('check', 16)}Креатив снова в работе`); },
  pay: i => { const s = SAL[+i]; s.paid = !s.paid; render(); toast(s.paid ? `${ic('check', 16)}${esc(s.n)}: выплачено ${tg(s.calc())}` : 'Выплата отменена'); },
  mv: id => {
    const l = LD.find(x => x.id === +id); if (!l) return;
    if (l.st === 3) return saleForm(l);
    if (l.st === 1) return zamForm(l);
    if (l.st === 2) return doneForm(l);
    mvTo(l, l.st + 1); render(); toast(`${esc(l.n)} → ${STAGES[l.st]}`);
  },
  rej: id => { const l = LD.find(x => x.id === +id); if (!l) return; l.why = 'Отметил менеджер'; mvTo(l, 5); render(); toast(`${esc(l.n)} → отказ`); },
  csv: async () => {
    const lines = [['Месяц', 'Выручка', 'Реклама', 'Прочие расходы', 'Прибыль', 'Продажи'].join('\t'), ...MON.map(m => [m.m, Math.round(m.rev), Math.round(m.ad), Math.round(m.cost), Math.round(profit(m)), m.o].join('\t'))].join('\n');
    try { await navigator.clipboard.writeText(lines); toast(`${ic('check', 16)}Таблица скопирована. Вставьте её в Excel.`); } catch { toast('Браузер не дал скопировать. Выделите таблицу вручную.'); }
  }
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (!e.target.closest('.dp')) $$('.dpm').forEach(m => { m.hidden = true; m.previousElementSibling.setAttribute('aria-expanded', false); });
  if (!a) { if (e.target === modal) closeM(); return; }
  if (a.tagName === 'A' && a.classList.contains('wa')) return;
  e.preventDefault();
  ACT[a.dataset.act]?.(a.dataset.arg, a);
});
document.addEventListener('change', e => {
  const sel = e.target.closest('select[data-src]'); if (!sel || !sel.value) return;
  const l = chBy(sel.dataset.src); if (!l) return;
  l.src = sel.value; l.sm = 1; const c = crBy(sel.value); c.dec[1]++;
  note(l, `Источник указан вручную: ${srcName(sel.value)}`);
  const inModal = !!sel.closest('#modal'); render(); if (inModal) leadOpen(l.id);
  toast(`${ic('check', 16)}Источник сохранён: ${esc(srcName(sel.value))}. Заявка засчитана в аналитику.`);
});
document.addEventListener('input', e => {
  if (e.target.id !== 'lnote') return;
  const l = LD.find(x => x.id === +e.target.dataset.id); if (!l) return;
  l.nt = e.target.value; const s = $('.lns', modal); if (s) { s.textContent = 'Сохранено'; clearTimeout(s._t); s._t = setTimeout(() => { s.textContent = ''; }, 1400); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden) closeM();
  if (e.key === 'Escape') { const m = $('.dpm:not([hidden])'); if (m) { m.hidden = true; m.previousElementSibling.focus(); } }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { const q = $('#q'); if (q && q.offsetParent) { e.preventDefault(); q.focus(); } }
  if (e.key === 'Enter' && e.target.matches('tr[data-act]')) ACT[e.target.dataset.act](e.target.dataset.arg);
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]:not(button)')) { e.preventDefault(); ACT[e.target.dataset.act](e.target.dataset.arg, e.target); }
});
/* ===== Показ процесса: путь одного клиента от рекламы до прибыли ===== */
const TL = { id: 990, n: 'Даурен', ph: '+7 705 555 47 12', city: 'Алматы', need: 'Видеодомофон + 2 камеры во двор', src: 'c1', t: 'только что', st: 0, adr: 'мкр. Каменское плато, ул. Тау, 18', type: 'Частный дом', sum: 268000, paid: 134000, zd: 2, zs: 15, pts: 4,
  buy: [{ n: 'Видеодомофон 7"', q: 1, p: 41000, s: 'Домофон-Опт' }, { n: 'Вызывная панель', q: 1, p: 17500, s: 'Домофон-Опт' }, { n: 'IP-камера 2 Мп уличная', q: 2, p: 14500, s: 'Видеомаркет' }, { n: 'Кабель, крепёж, гофра', q: 1, p: 7000, s: 'Строймаркет' }] };
const T = { on: false, i: 0, orig: null, el: null, raf: 0 };
const tourData = () => JSON.parse(JSON.stringify({ LD, OC, CL, EV, ST, CR, MON, MV, EXP }));
function tourRestore(d) {
  ['LD', 'OC', 'CL', 'EV', 'ST', 'CR', 'MV', 'EXP'].forEach(k => { const a = { LD, OC, CL, EV, ST, CR, MV, EXP }[k]; a.splice(0, a.length, ...JSON.parse(JSON.stringify(d[k]))); });
  MON.forEach((m, i) => Object.assign(m, d.MON[i]));
}
const tLead = () => LD.find(l => l.id === TL.id);
const tCli = () => CL.findIndex(c => c.n === TL.n);
// Действия по шагам: каждое опирается на предыдущие
const TA = [
  () => { LD.unshift({ id: TL.id, n: TL.n, ph: TL.ph, city: TL.city, need: TL.need, src: TL.src, t: TL.t, st: 0 }); crBy('c1').dec[1]++; },
  () => { tLead().st = 1; tLead().t = '5 мин назад'; },
  () => { EV.push({ d: TL.zd, s: TL.zs, du: 1, ty: 'zam', c: TL.n, a: TL.adr, w: 'Айгерим' }); tLead().st = 2; crBy('c1').dec[2]++; },
  () => { const l = tLead(); l.st = 3; l.sum = TL.sum; l.t = '16 дек'; },
  () => {
    CL.unshift({ n: TL.n, ph: TL.ph, city: TL.city, adr: TL.adr, type: TL.type, o: TL.need, sum: TL.sum, src: TL.src, d: DAY, st: 'Новый', buy: TL.buy.map(r => ({ ...r })), it: [], pts: TL.pts, mat: 0, ext: [], paid: TL.paid });
    const c = crBy('c1'); c.dec[3]++; c.dec[4] += TL.sum; DEC.rev += TL.sum; DEC.o++; addPurchase(rowsSum(TL.buy)); tLead().st = 4;
  },
  () => {
    const c = CL[tCli()]; c.it = [[12, 1]]; c.st = 'Монтаж';
    c.it.forEach(([k, q]) => { ST[k].q = Math.max(0, ST[k].q - q); MV.unshift({ d: '18 дек', in: 0, n: ST[k].n, q, o: TL.n }); });
    EV.push({ d: 4, s: 14, du: 3, ty: 'mon', c: TL.n, a: TL.adr, w: 'Данияр' });
  }
];
const has = (sel, txt) => $$(sel).find(e => e.textContent.includes(txt));
const chat = `<div class="wchat"><div class="m in">Здравствуйте! Сколько стоит домофон и 2 камеры в частный дом?</div><div class="m out">Здравствуйте, Даурен! Зависит от двора и проводки. Приедем на бесплатный замер — когда удобно?</div><div class="m in">Завтра после 15:00 👍</div></div>`;
const TS_ALL = [
  { lv: 0, r: 'mgr', s: 'day', t: 'Путь одного клиента', x: 'Пройдём весь процесс на примере. Даурен листает Instagram и видит рекламу компании. Нажимайте «Дальше»: система сама сделает каждый шаг, а вы увидите, что в этот момент видят менеджер и владелец.',
    ex: `<div class="tad"><span>Instagram · Reels · реклама</span><b>«Кто ворует посылки из подъезда?»</b><i>${ic('msg', 14)}Написать в WhatsApp</i></div>` },
  { lv: 1, r: 'mgr', s: 'day', t: 'Заявка пришла с рекламы', x: 'Даурен нажал «Написать в WhatsApp» под рекламой. Заявка сама появилась у менеджера в «Ответить сейчас» с пометкой, с какого креатива она пришла. У креатива +1 заявка.', f: () => has('.li', TL.n) },
  { lv: 1, r: 'mgr', s: 'chat', cid: TL.id, cinf: 1, t: 'Карточка создаётся сама', x: 'Менеджер ничего не вводит. WhatsApp передаёт в CRM первое сообщение Даурена вместе с меткой рекламы, и система сама создаёт карточку: имя и номер — из WhatsApp, запрос — из сообщения, источник — креатив «Кто ворует посылки из подъезда?», этап «Новая». Это видно первой отметкой в чате.', f: () => [$('#cmsg .mn.born'), $('.chp .kv')] },
  { lv: 2, r: 'mgr', s: 'chat', cid: TL.id, t: 'Менеджер отвечает в WhatsApp', x: 'Айгерим отвечает клиенту прямо в CRM, в разделе «Чаты». После первого ответа заявка сама переехала в «В переписке» — это видно отметкой в переписке.', f: () => $('.chm') },
  { lv: 2, r: 'mgr', s: 'leads', t: 'Записывает на замер', x: 'Менеджер нажимает «На замер». Имя уже из заявки, остаётся вписать адрес, день и время и выбрать, кто едет. Нажмите «Дальше» — запись сохранится.', m: () => zamForm({ ...TL }), f: () => $('.dlg') },
  { lv: 3, r: 'mgr', s: 'cal', cday: TL.zd, t: 'Замер в календаре', x: 'Выезд стоит в среду, 16 декабря, в 15:00. Его видят и менеджер, и замерщик. Заявка в воронке перешла в «Замер назначен».', f: () => has('.cg .dc.sel .ev', TL.n) },
  { lv: 4, r: 'mgr', s: 'leads', t: 'Замер проведён — есть смета', x: 'На месте замерщик посчитал смету: 268 000 ₸. Менеджер отмечает «Замер проведён» и отправляет клиенту смету. Карточка переходит в эту колонку с суммой.', f: () => has('.lc', TL.n) },
  { lv: 4, r: 'mgr', s: 'leads', t: 'Клиент согласен — продажа и закупка', x: 'Менеджер нажимает «Продано». Имя, телефон и город уже из заявки. Вписывает адрес, сумму, предоплату и сразу список закупки под этот заказ: что купить, сколько, почём и где. Внизу видно, сколько останется после закупки и монтажа.', m: () => saleForm({ ...TL, ...tLead() }), f: () => $('.dlg .rows') },
  { lv: 5, r: 'mgr', s: 'clients', t: 'Клиент в базе', x: 'Даурен появился в базе: имя, телефон, город, адрес, заказ и сумма. Источник — тот же Reels, поэтому продажа и выручка засчитались этой рекламе.', f: () => has('.tbl tbody tr', TL.n) },
  { lv: 6, r: 'mgr', s: 'clients', t: 'Закупились и едут на монтаж', x: 'Мастер купил всё по списку у поставщиков и поехал к клиенту. В карточке видно, что купили, где и почём, плюс блок питания, взятый со склада. Монтаж стоит в календаре на пятницу.', m: () => clientCard(tCli()), f: () => $('.dlg .bsec') },
  { lv: 6, r: 'own', s: 'ads', t: 'Владелец видит окупаемость рекламы', x: 'Тем временем у владельца: у креатива +1 заявка, +1 замер, +1 продажа и +268 000 ₸ выручки. ROMI пересчитался сам, и видно, стоит ли дальше вкладывать в эту рекламу.', m: () => crCard('c1'), f: () => $$('.dlg .cs')[1] || $('.dlg .cs') },
  { lv: 6, r: 'own', s: 'clients', t: 'Сколько заработали на клиенте', x: 'Владелец видит по каждому заказу: выручку, закупку под него и все расходы — монтаж, рекламу, бонус менеджера. Итог — чистая прибыль и маржа.', m: () => clientCard(tCli()), f: () => [$('.dlg .cs'), $('.dlg .cg2>div')],
    ex: `<div class="tch">${['Реклама', 'Заявка', 'WhatsApp', 'Замер', 'Продажа', 'Закупка', 'Монтаж', 'Прибыль'].map(x => `<span>${x}</span>`).join('')}</div>` }
];
// Отдельный показ: рабочий процесс менеджера от новой заявки до оплаты и зарплаты
const card = h => $$('.card').find(c => c.querySelector('h3')?.textContent === h);
const chainM = `<div class="tch">${['Заявка', 'Ответ', 'Замер назначен', 'Замер проведён', 'Продажа', 'Закупка', 'Монтаж', 'Оплата'].map(x => `<span>${x}</span>`).join('')}</div>`;
const TS_MGR = [
  { lv: 0, r: 'mgr', s: 'day', t: 'Работа менеджера от А до Я', x: 'Покажем, чем занимается менеджер: от новой заявки до оплаты и его зарплаты. Нажимайте «Дальше»: система сама сделает каждый шаг, а вы увидите, что нажимает менеджер и что появляется на экране.', ex: chainM },
  { lv: 0, r: 'mgr', s: 'day', t: 'Утро: экран «Мой день»', x: 'Менеджер открывает CRM и сразу видит главное: продажи за месяц и сколько осталось до плана, сколько заявок ждут ответа, сколько выездов сегодня, свою конверсию и уже начисленную зарплату.', f: () => $('.grid.k5') },
  { lv: 1, r: 'mgr', s: 'day', t: 'Новая заявка — ответить за 10 минут', x: 'Заявка с рекламы сама появилась в «Ответить сейчас»: имя, город, что нужно, с какой рекламы и сколько минут ждёт ответа. Чем быстрее ответ, тем выше шанс продажи. Время ответа видит и владелец.', f: () => has('.li', TL.n) },
  { lv: 1, r: 'mgr', s: 'chat', cid: TL.id, cinf: 1, t: 'Карточка создаётся сама', x: 'Менеджер ничего не вводит. WhatsApp передаёт в CRM первое сообщение Даурена вместе с меткой рекламы, и система сама создаёт карточку: имя и номер — из WhatsApp, запрос — из сообщения, источник — креатив «Кто ворует посылки из подъезда?», этап «Новая». Это видно первой отметкой в чате.', f: () => [$('#cmsg .mn.born'), $('.chp .kv')] },
  { lv: 1, r: 'mgr', s: 'leads', t: 'Если клиент позвонил', x: 'Не все пишут в WhatsApp. Если клиент позвонил или пришёл по рекомендации, менеджер нажимает «Новая заявка» и вносит имя, телефон, город, откуда клиент и что ему нужно. Дальше заявка идёт по тем же этапам.', m: () => leadForm(), f: () => $('.dlg') },
  { lv: 1, r: 'mgr', s: 'leads', t: 'Доска заявок', x: 'Все заявки разложены по этапам: Новая → В переписке → Замер назначен → Замер проведён → Продажа. Под доской видно, какой процент клиентов доходит до следующего этапа. Менеджер двигает карточку вправо кнопкой «Дальше», поэтому в любой момент видно, кто из клиентов на каком шаге.', f: () => $('.kb .col') },
  { lv: 2, r: 'mgr', s: 'chat', cid: TL.id, t: 'Переписка в WhatsApp', x: 'Весь WhatsApp — внутри CRM, в разделе «Чаты». Менеджер уточняет объект, отвечает готовыми шаблонами и предлагает бесплатный замер. После первого ответа заявка сама переходит в «В переписке».', f: () => $('.chm') },
  { lv: 2, r: 'mgr', s: 'chat', cid: TL.id, cinf: 1, t: 'Воронка прямо из чата', x: 'Справа — карточка заявки: откуда клиент, что хочет, этапы воронки. Менеджер жмёт «Записать на замер», «Замер проведён» или «Оформить продажу», не выходя из переписки. Каждый шаг остаётся отметкой в чате.', f: () => $('.chp') },
  { lv: 2, r: 'mgr', s: 'chat', cid: 16, cinf: 1, t: 'Пишет не клиент — передать Дане', x: 'На тот же номер пишут не только клиенты. Ербол спрашивает про работу монтажником. Айгерим нажимает «Не клиент? Передать Дане», выбирает «Кандидат» и пишет комментарий. Чат уходит к Дане со всей перепиской и перестаёт считаться заявкой, поэтому не портит воронку и окупаемость рекламы.', f: () => $('.chp [data-act="ctr"]') },
  { lv: 2, r: 'zak', s: 'chat', cid: 504, cinf: 1, t: 'Кабинет Даны: закуп и персонал', x: 'У второго менеджера свой вход и свои чаты: поставщики, кандидаты, прочие вопросы. Она пишет с того же номера WhatsApp, человек разницы не замечает. В чате видно, кто передал и с каким комментарием. Если это всё-таки клиент — «Передать Айгерим», и чат вернётся в воронку.', f: () => [$$('#cmsg .mn').pop(), $('.chp .kv')] },
  { lv: 2, r: 'mgr', s: 'leads', t: 'Запись на замер', x: 'Клиент согласен — менеджер нажимает «На замер». Имя уже подставлено. Остаётся вписать адрес, выбрать день, время (шаг 30 минут), что делаем — замер, монтаж или сервис — и кто едет.', m: () => zamForm({ ...TL }), f: () => $('.dlg') },
  { lv: 3, r: 'mgr', s: 'cal', cday: TL.zd, t: 'Замер в календаре', x: 'Выезд встал в календарь на среду, 15:00. Его видят менеджер и тот, кто едет. По календарю видно, кто из мастеров свободен, и выезды не накладываются друг на друга.', f: () => has('.cg .dc.sel .ev', TL.n) },
  { lv: 4, r: 'mgr', s: 'leads', t: 'Замер проведён — смета клиенту', x: 'Замерщик посчитал смету: 268 000 ₸. Менеджер нажимает «Проведён», отправляет клиенту смету, и карточка встаёт в колонку «Замер проведён» с суммой. Сумма в колонке — это деньги, которые ещё можно заработать.', f: () => has('.lc', TL.n) },
  { lv: 4, r: 'mgr', s: 'day', t: 'Задачи ставятся сами', x: 'Пока клиент думает, у менеджера появилась задача «Дожать». Так же сами появляются «Напомнить об оплате» для тех, кто не доплатил, и «Попросить отзыв» после монтажа. Держать это в голове не нужно.', f: () => card('Задачи') },
  { lv: 4, r: 'mgr', s: 'leads', t: 'Клиент согласен — продажа', x: 'Менеджер нажимает «Продано». Имя, телефон и город уже заполнены из заявки. Он вписывает адрес, тип объекта, что заказано, сумму, предоплату и число точек монтажа.', m: () => saleForm({ ...TL, ...tLead() }), f: () => $('.dlg .fg') },
  { lv: 4, r: 'mgr', s: 'leads', t: 'Список закупки под заказ', x: 'В той же форме — что купить под этот заказ: позиция, количество, цена и поставщик. По этому списку мастер едет закупаться. Внизу сразу видно, сколько останется после закупки и монтажа.', m: () => saleForm({ ...TL, ...tLead() }), f: () => [$('.dlg .rows'), $('.dlg .fpv')] },
  { lv: 5, r: 'mgr', s: 'clients', t: 'Клиент в базе', x: 'После сохранения клиент сам попал в базу: имя, телефон, адрес, заказ, сумма и с какой рекламы пришёл. Заявка ушла в «Продажа», продажа засчиталась менеджеру и рекламе.', f: () => has('.tbl tbody tr', TL.n) },
  { lv: 6, r: 'mgr', s: 'cal', cday: 4, t: 'Монтаж в календаре', x: 'Менеджер ставит монтаж на пятницу, 14:00, на мастера Данияра. Мастер закупается по списку и едет на объект. Если на месте что-то докупили, менеджер добавит это в карточку клиента.', f: () => has('.cg .dc.sel .ev', TL.n) },
  { lv: 6, r: 'mgr', s: 'clients', t: 'Оплата и расходы по клиенту', x: 'В карточке видно сумму, закупку, сколько оплачено и сколько осталось. Когда клиент доплачивает, менеджер нажимает «Внести оплату». Здесь же — «Добавить закупку», «Со склада» и «Другой расход». Прибыль компании менеджер не видит.', m: () => clientCard(tCli()), f: () => [$('.dlg .pb'), $('.dlg .fa')] },
  { lv: 6, r: 'own', s: 'chat', cid: 6, t: 'Владелец видит всю переписку', x: 'В кабинете владельца тот же раздел «Чаты»: каждый диалог менеджера, время первого ответа и кто сейчас ждёт. Светлана ждёт ответа 43 минуты — чат подсвечен красным. Фильтр «Дана» показывает переписку второго менеджера с поставщиками и кандидатами. При необходимости владелец может написать клиенту сам.', f: () => [$('.chl'), $('.chp .ctl') || $('.chm')] },
  { lv: 6, r: 'mgr', s: 'day', t: 'Итог: продажи и зарплата', x: 'Продажа сразу добавилась в «Мои продажи», а к зарплате — 3% от суммы заказа, в этом случае +8 040 ₸. Менеджер видит, сколько заработал и сколько осталось до плана, а владелец — всю его работу без отчётов.', f: () => $('.grid.k5'), ex: chainM }
];
const SHOWS = { all: TS_ALL, mgr: TS_MGR };
let TS = TS_ALL;
const guide = document.createElement('div'); guide.id = 'guide'; guide.setAttribute('role', 'dialog'); guide.setAttribute('aria-label', 'Как работает CRM');
const spot = document.createElement('div'); spot.id = 'spot';
document.body.append(spot, guide);
new ResizeObserver(() => document.body.style.setProperty('--gh', guide.offsetHeight + 'px')).observe(guide);
function tourNav(r, s) {
  const rc = r !== S.r;
  history.replaceState(null, '', `#${r}-${s}`);
  S.r = r; document.documentElement.dataset.r = r;
  if (rc) shell();
  S.s = s; render(false);
  view.classList.remove('in'); void view.offsetWidth; view.classList.add('in');
  scrollTo({ top: 0 });
}
function tourStep(i) {
  T.i = Math.max(0, Math.min(TS.length - 1, i));
  const st = TS[T.i];
  modal.hidden = true; modal.innerHTML = '';
  tourRestore(T.orig);
  for (let k = 0; k < st.lv; k++) TA[k]();
  Object.assign(S, { per: 'dec', ch: 'Все', cst: 'Все', q: '', sq: '', scat: 'Все', sel: 'c1', dr: 'month' });
  if (st.cday !== undefined) S.cday = st.cday;
  if (st.cid) Object.assign(S, { cid: st.cid, cmo: 1, cinf: st.cinf || 0, ow: 0, cf: 'all', chq: '', draft: '' });
  tourNav(st.r, st.s);
  if (st.m) { st.m(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
  const last = T.i === TS.length - 1;
  guide.innerHTML = `<div class="gh"><span>Шаг ${T.i + 1} из ${TS.length} · ${st.r === 'own' ? 'кабинет владельца' : st.r === 'zak' ? 'кабинет Даны: закуп и персонал' : 'кабинет менеджера'}</span><button class="gx" data-t="x" aria-label="Закрыть показ">${ic('x', 16)}</button></div>
    <div class="gp"><i style="width:${(T.i + 1) / TS.length * 100}%"></i></div>
    <h3>${st.t}</h3><p>${st.x}</p>${st.ex || ''}
    <div class="gb">${T.i ? `<button class="gbk" data-t="b">Назад</button>` : ''}<div class="sp"></div>${last ? `<button class="gbk" data-t="m">Другой показ</button><button class="gnx" data-t="x">Готово</button>` : `<button class="gnx" data-t="n">${T.i ? 'Дальше' : 'Начать'} ${ic('arrow', 15)}</button>`}</div>`;
  T.el = null; spot.classList.remove('on');
  setTimeout(() => { tourFocus(); const n = $('.gnx', guide); if (n) n.focus({ preventScroll: true }); }, st.m ? 120 : 60);
}
const findT = () => { const f = TS[T.i].f; if (!f) return null; const r = f(); return Array.isArray(r) ? r.filter(Boolean) : r ? [r] : null; };
function tourFocus() {
  const els = findT(); if (!els || !els.length) return;
  T.el = els;
  const el = els[0], kb = el.closest('.kb');
  if (kb) { const col = el.closest('.col'); kb.scrollLeft = col.offsetLeft - kb.offsetLeft - 16; }
  const dlg = el.closest('.dlg');
  if (dlg) { const r = el.getBoundingClientRect(), d = dlg.getBoundingClientRect(); dlg.scrollTop += r.top - d.top - 24; }
  else {
    const mob = innerWidth <= 820, top = mob ? guide.offsetHeight + 20 : 90, bot = mob ? innerHeight : innerHeight - (innerWidth < 1100 ? guide.offsetHeight + 40 : 0);
    const r = rectOf(els), room = bot - top;
    scrollBy({ top: r.height > room - 20 ? r.top - top - 8 : r.top + r.height / 2 - (top + room / 2), behavior: 'auto' });
  }
  spot.classList.add('on');
}
const rectOf = els => { const rs = els.map(e => e.getBoundingClientRect()); const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)), rr = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom)); return { left: l, top: t, width: rr - l, height: b - t }; };
function tourLoop() {
  if (!T.on) return;
  if (T.el && T.el.some(e => !e.isConnected)) T.el = findT();
  if (T.el && T.el.length) { const r = rectOf(T.el), p = 6; Object.assign(spot.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + p * 2 + 'px', height: r.height + p * 2 + 'px' }); }
  T.raf = requestAnimationFrame(tourLoop);
}
function tourMenu() {
  modal.hidden = true; modal.innerHTML = ''; T.el = null; spot.classList.remove('on');
  guide.innerHTML = `<div class="gh"><span>Демо-показ</span><button class="gx" data-t="x" aria-label="Закрыть показ">${ic('x', 16)}</button></div>
    <h3 style="margin-top:8px">Что показать?</h3><p>Система сама пройдёт каждый шаг. Листать можно кнопками или стрелками на клавиатуре.</p>
    <div class="gm"><button data-t="all"><b>Весь путь заказа</b><span>${TS_ALL.length} шагов · от рекламы до прибыли владельца</span></button>
    <button data-t="mgr"><b>Работа менеджера от А до Я</b><span>${TS_MGR.length} шагов · заявки, замеры, продажи, оплата</span></button></div>`;
  setTimeout(() => $(`.gm [data-t="${S.r === 'mgr' ? 'mgr' : 'all'}"]`, guide).focus({ preventScroll: true }), 60);
}
function tourStart() {
  if (!T.orig) T.orig = tourData();
  T.on = true; document.body.classList.add('tour');
  tip.classList.remove('on');
  tourMenu(); cancelAnimationFrame(T.raf); tourLoop();
}
const tourShow = k => { TS = SHOWS[k]; tourStep(0); };
function tourEnd() {
  T.on = false; cancelAnimationFrame(T.raf); document.body.classList.remove('tour');
  spot.classList.remove('on'); guide.innerHTML = '';
  modal.hidden = true; modal.innerHTML = '';
  render();
}
guide.addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  ({ n: () => tourStep(T.i + 1), b: () => tourStep(T.i - 1), r: () => tourStep(0), m: tourMenu, all: () => tourShow('all'), mgr: () => tourShow('mgr'), x: tourEnd })[b.dataset.t]();
});
// Во время показа экран только смотрят: клики и ввод не меняют демо
document.addEventListener('click', e => {
  if (e.target.closest('[data-tour]')) { e.preventDefault(); e.stopPropagation(); tourStart(); return; }
  if (T.on && !e.target.closest('#guide')) { e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('submit', e => { if (T.on) { e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('focusin', e => { if (T.on && e.target.closest('#modal') && e.target.matches('input,select')) e.target.blur(); }, true);
document.addEventListener('keydown', e => {
  if (!T.on) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); tourEnd(); }
  else if (!$('.gp', guide)) return;
  else if (e.key === 'ArrowRight' && T.i < TS.length - 1) { e.preventDefault(); tourStep(T.i + 1); }
  else if (e.key === 'ArrowLeft' && T.i) { e.preventDefault(); tourStep(T.i - 1); }
  else if (e.key === 'Enter' && !e.target.closest('#guide')) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
addEventListener('resize', () => { if (T.on && T.el) spot.classList.add('on'); });
addEventListener('hashchange', route);
route();
}
