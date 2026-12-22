// ═══ Tropa Club · api/push-cron.js · ВЕРСІЯ c20 ═══
// c21 (v174) — Б1 «Ще можна записатися» тепер у СУБОТУ ПЕРШОГО ТИЖНЯ запису о 18:00
//       (понеділок відкриття + 5 днів), а не в понеділок тижня поїздки; текст:
//       «дата · назва: залишилося N місць. Якщо ще не записалися — самий час це зробити».
// c20 (v171) — «ЗАПИС ПРОДОВЖЕНО». Годинник пам'ятає дедлайни поїздок
//       (tg_settings «auto_dl»). Організатор переніс дедлайн на пізніше
//       (щонайменше на годину), коли запис уже відкритий:
//       • з 08:00 до 22:00 — #примітка «Запис до групи продовжено до …»
//         відповіддю на анонс і виправлена дата в анонсі бота
//         (dlext:<id>:<новий дедлайн>);
//       • з 07:00 до 22:00 — сповіщення «Запис продовжено» тим, хто ще не
//         записаний (ext:<id>:<новий дедлайн>);
//       • «Набір завершено» — знову, за новим дедлайном (ключ close:<id>:<дедлайн>);
//       • #нагадування в перші 12 годин після продовження не дублюємо.
// c19 (v170) — #примітка і #нагадування в гілці анонсів (відповіддю на анонс;
//       логіка й тексти — api/auto.js, postAnnReply):
//       • #нагадування — напередодні дедлайну з 18:00 до 22:00, поки запис
//         відкритий і є місця (tglast:<id>:<день дедлайну>);
//       • #примітка — один раз, коли підтверджених не менше мінімуму, не
//         раніше ніж через 2 дні після відкриття запису, з 10:00 до 21:00 і
//         не пізніше ніж за 2 дні до дедлайну (tgnote:<id>).
// c18 (v169) — ГОТОВІ ПОСТИ й нові сповіщення:
//       • Б1: у понеділок тижня поїздки о 18:00 (до 22:00) — «Ще можна
//         записатися: дата · назва: залишилось N місць…» лише тим, хто ще
//         не записаний (remind:<id>:<понеділок>; push.js p10, режим except);
//       • Б2: «Лишається мало місць» — новий текст («Залишилось всього N
//         місць на … Поспішіть!») і теж лише тим, хто ще не записаний;
//       • «Дякуємо + альбом» (tgend) прибрано: замість нього — звіт о 21:00
//         з «Готових постів» (з кнопкою альбому);
//       • щоразу, в кінці: «Готові пости» (api/auto.js → ppTick) — тека на
//         Диску, публікація затвердженого, нагадування організаторові,
//         _plan.json для сесій Claude;
//       • текстовий анонс (tgann) — лише якщо анонсу з «Готових постів»
//         для поїздки немає.
// c17 (v168) — АВТОМАТИЗАЦІЇ за розкладом (логіка — api/auto.js,
//       налаштування — панель «Автоматизації» в застосунку):
//       • пн 18:00, разом із «Відкрито запис», — бот публікує в гілці
//         анонсів збережений текст оголошення (ключ tgann:<id>);
//       • у день поїздки о 20:00 — «Дякуємо + альбом» у ту саму гілку
//         (tgend:<id>);
//       • за 2 дні до поїздки о 18:00 — «Мало учасників» організаторові,
//         якщо підтверджених менше мінімуму (min:<id>:<дата>);
//       • наступного дня після поїздки об 11:00 — «Як вам поїздка?» лише
//         учасникам (fb:<id>, адресне сповіщення, push.js p9);
//       • неділя 19:00 — тижневий звіт організаторові (week:<дата>);
//       • неділя з 03:00 — резервна копія на Google Диск (backup:<дата>);
//       • щоразу: черга очікування (звільнилось місце — записати першого)
//         і закріплений розклад у гілці «Календар/розклад» (лише коли щось
//         змінилось). Звіт — у полі auto відповіді годинника.
// c16 — «Поїздка завершена» — о 20:00 у день поїздки, а не о 21:00 (так
//       попросив організатор 07.12). Тієї ж хвилини картка в застосунку
//       показує «Завершено» (App.jsx v156, TRIP_DONE_FROM): напис і
//       сповіщення не розходяться. Годинник озивається раз на 5 хв, тож
//       сповіщення приходить між 20:00 і 20:05.
// c15 — «Відкрито запис» (сповіщення про нову поїздку) — у понеділок о
//       18:00 ЗА ДВА ТИЖНІ, а не за тиждень (так попросив організатор
//       21.11): поїздка у вівторок–неділю — понеділок попереднього тижня
//       (за 8–13 днів), поїздка в понеділок — за 14 днів.
//       Пропущений понеділок більше не губить оголошення: якщо його день
//       минув, а поїздка ще попереду, воно піде найближчого понеділка о
//       18:00 (до дня поїздки). Так у тиждень переходу оголошення не
//       пропадуть, а поїздка, внесена пізно, однаково отримає своє.
//       Двічі одне оголошення не прийде: ключ open:<id> у push_log той
//       самий, що й у кнопки «Оголосити поїздку».
// c14 — у журналі надсилань видно, ЧОМУ котрийсь телефон не прийняв
//       сповіщення: коди відмов серверів Apple й Google (api/push.js p5),
//       напр. «відмови: 410×1» — підписка того телефона більше не дійсна.
//       Решта — без змін.
// c13 — зайняті місця (booked_counts) читає службовим ключем: з
//       supabase-v147.sql цю функцію публічний ключ не кличе. Звірку
//       поїздів (api/trains.js t5) питає зі своїм секретом (X-Cron-Secret):
//       без квитка входу чи секрету стан поїздів тепер не віддається.
// c12 — поїздки читає службовим ключем бази: з supabase-v147.sql
//       публічний ключ поїздок більше не бачить (їх видає лише сервер і лише
//       учасникам групи). Чернетки й архів годинник однаково пропускає.
// c11 — «Відкрито запис» — лише в ПОНЕДІЛОК о 18:00 перед поїздкою, хоч би
//       на який день вона припадала (так попросив організатор 04.11). Було
//       «рівно за шість діб», і для суботньої поїздки виходила неділя.
//       Поїздка в понеділок — оголошення в попередній понеділок.
//       Поїздки в архіві (App.jsx v146) сповіщень не розсилають, як і
//       чернетки. Раз на виклик годинник просить api/tg.js звірити, чи
//       учасники ще в Telegram-групі (вхід через Telegram, v146).
// c10 — «Мало місць» і «Місць немає» — лише до 22:00 (було до 23:00), так
//       попросив організатор 04.10; уночі чекають до 07:00.
//       Стан «Завершено», вибраний колись вручну, більше не вимикає
//       сповіщень: стан тепер рахується сам за годинником (App.jsx v141),
//       а вручну ставляться лише «Перенесено» й «Скасовано».
// c9 — сповіщення за розкладом більше не губляться мовчки.
//      • Не дійшло — повтор. Раніше ключ у журналі займався ДО надсилання,
//        і якщо сервер надсилання відповідав помилкою, сповіщення вважалось
//        надісланим назавжди. Тепер ключ звільняється, і наступний виклик
//        годинника (за 15 хв) пробує ще раз, поки сповіщення на часі; не
//        більше трьох повторів. Потрібен supabase-v140.sql.
//      • Журнал надсилань: кожне сповіщення за розкладом записується з
//        часом і кількістю телефонів, що його прийняли. Організатор бачить
//        його в панелі «Сповіщення» поїздки (App.jsx v140).
//      • Кожен вид сповіщення має власний тег (trip-<id>-close тощо). Раніше
//        всі сповіщення поїздки мали один тег, і на Android ранкове
//        «нагадування про збір» стирало з екрана вечірнє «набір завершено».
//      • Нагадування про збір — за ДВІ години (було три), так попросив
//        організатор 04.10. Текст без «прапорець., 09:25».
//      • «Мало місць» і «місць немає» вночі (23:00–07:00) не будять — ідуть о 07:00.
//      • Альбом на Диску (до 25 с чекання) — після сповіщень, а не між ними.
// c8 — альбом поїздки на Google Диску створюється сам: у день поїздки з
//      05:00 міст (Apps Script b3) робить теку «дд.мм.рр: Назва» в архіві
//      (або бере вже наявну). «Поїздка завершена» (з c16 — о 20:00) веде прямо в цей
//      альбом, де вгорі — «Додати фото або відео», і просить додати свої
//      фото. Немає моста b3 — сповіщення веде на список поїздок, як раніше.
// c7 — «Зміни в розкладі DB»: окреме сповіщення організаторові, щойно
//      звірка (api/trains.js t2) бачить зміну в самому розкладі — поїзда
//      немає, інший час відправлення чи прибуття, поїзд не доїде до
//      станції пересадки, скасовано, пересадку не встигнути. Одне
//      сповіщення на поїздку з усіма НОВИМИ змінами; кожна зміна
//      приходить лише раз. Звірка напередодні — увесь день, а не з 18:00:
//      DB викладає розклад приблизно за 16–18 год до поїзда, і новина
//      приходить, щойно її видно. Затримки й колії — як і раніше, окремо
//      про кожен поїзд. Вночі (23:00–05:00) тиша.
// c6 — звірка поїздів з табло Deutsche Bahn (api/trains.js): напередодні
//      з 18:00 і в день поїздки організаторові приходить сповіщення,
//      якщо поїзд скасовано, він запізнюється на 10+ хв, змінилась
//      колія чи час або поїзда немає в розкладі DB. Учасникам — ні:
//      повідомити групу вирішує організатор. Вночі (23:00–05:00) тиша.
//      Звірка йде ПІСЛЯ решти сповіщень і має власний таймаут: повільна
//      відповідь DB не затримає нагадування про збір.
//      Перенесена поїздка (стан «postponed») більше не розсилає сповіщень
//      за розкладом: її дата в базі — стара, а нова записана лише текстом.
// c5 — дата й місце збору мовою отримувача: день тижня береться з
//      календарної дати («Субота, 03.10.26» / «Saturday, 03.10.26»),
//      а не з підпису, який міг бути лише українським.
// c4 — кожне сповіщення веде у своє місце застосунку: «набір відкрито»
//      і «мало місць» — до запису, «місць немає» — до контактів,
//      нагадування — до місця збору, «завершено» — до списку поїздок.
// c3 — відмітку пульсу пише сам сервер службовим ключем бази; у звіті
//      видно, чи вона записалась. Потрібен supabase-cron-ping.sql.
// c2 — чернетки пропускаються: поїздка «в розробці» не розсилає
//      сповіщень зі своєю назвою. c1 — без цього захисту.
// ═══════════════════════════════════════════════════════════════════
// ГОДИННИК СПОВІЩЕНЬ
//
// Цю адресу смикає cron-job.org кожні 15 хвилин. Функція дивиться на
// всі поїздки й вирішує, чи настав час якогось зі сповіщень.
//
// ДВА РЕЖИМИ
//   ?secret=...            — робочий: надсилає те, що на часі
//   ?secret=...&debug=1    — звіт: НІЧОГО не надсилає, але пояснює
//                            по кожній поїздці, що спрацює й чому ні
//
// ПУЛЬС
// Кожен виклик лишає відмітку часу в базі. У режимі організатора видно,
// коли годинник озивався востаннє. Якщо «ніколи» — cron-job.org не
// працює, і шукати помилку в текстах сповіщень немає сенсу.
// Чи записалась відмітка — видно в полі "pulse" будь-якої відповіді.
//
// ЗАХИСТ ВІД ПОВТОРІВ
// Кожна відправка позначається унікальним ключем у таблиці push_log.
// Друга спроба з тим самим ключем нічого не робить.
//
// ЧАС
// Сервер працює за UTC, поїздки — за німецьким часом. Усі порівняння
// в поясі Europe/Berlin, інакше влітку все приїжджало б на дві години
// раніше.
// ═══════════════════════════════════════════════════════════════════

import {
  loadAuto, autoEnv, postAnnouncement, postTextOf, updateSchedule, wlPromote, wlCounts,
  fbTargets, FB_MSG, MIN_MSG, minDue, fbDue, weekDue, backupDue, weekReport, makeBackup,
  notifyAdminOnce, POST_FAIL_MSG, ppTick, ppLoad, tripPhase, bookedEndpoints, postAnnReply, NOTE_AFTER_DAYS,
  postExtension, saveDeadlines, EXT_MSG,
} from "./auto.js";

export const config = { maxDuration: 60 };

const TZ = "Europe/Berlin";
// Раніше кожне сповіщення мало вікно завширшки 20 хвилин: «рівно о 09:00
// плюс двадцять». Якщо годинник у ці хвилини не викликався — сервіс лежав,
// телефон спав, деплой ішов — момент втрачався НАЗАВЖДИ, бо наступна
// перевірка вже виходила за межі вікна.
// Тепер умова інша: «настав час АБО вже пізніше». Сповіщення піде при
// першій же нагоді після потрібного моменту, а від повторів захищає
// журнал push_log — там ключ можна зайняти лише один раз.
const CATCHUP = true;
const LOW_SPOTS = 5;      // коли лишається стільки місць — попереджаємо
const MEET_BEFORE = 120;  // нагадування про збір — за стільки хвилин (c9: було 180)
const MAX_RETRY = 3;      // скільки разів повторювати сповіщення, яке не дійшло
// «Поїздка завершена» — з цієї хвилини дня поїздки (c16: 20:00; було 21:00).
// Те саме число — TRIP_DONE_FROM у src/App.jsx: міняти обидва разом.
const TRIP_END_FROM = 20 * 60;
// «Мало місць» і «місць немає» — новини не термінові: вночі не будимо.
// Надсилаються з 07:00 до 22:00 (c10; до того — до 23:00).
const SPOTS_QUIET_FROM = 22 * 60;
const SPOTS_QUIET_TO = 7 * 60;

function berlinParts(d) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const p = {};
  f.formatToParts(d).forEach((x) => { p[x.type] = x.value; });
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute) };
}
const daysBetween = (a, b) =>
  Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 86400000);
const minutesOf = (v) => {
  const m = String(v == null ? "" : v).match(/(\d{1,2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
// Дата за N діб від заданої, у форматі РРРР-ММ-ДД.
const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
// День оголошення «Відкрито запис» (c15): понеділок за ДВА тижні.
// Вівторок–неділя — понеділок попереднього тижня (за 8–13 днів), поїздка
// в понеділок — за 14 днів. (c11: понеділок того ж тижня, за 1–7 днів.)
export const OPEN_WEEKS = 2;
export function openDayOf(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "";
  const dow = new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00Z`).getUTCDay(); // 0 — неділя
  const back = (dow === 1 ? 7 : (dow + 6) % 7) + 7 * (OPEN_WEEKS - 1);
  return addDays(`${m[1]}-${m[2]}-${m[3]}`, -back);
}
// Чи пора оголошувати зараз (c15): понеділок, 18:00 або пізніше, день
// оголошення настав (або минув — тоді найближчий понеділок), а поїздка
// ще не сьогодні й не в минулому.
export function openDueAt(tripDate, nowDate, nowMin) {
  const day = openDayOf(tripDate);
  if (!day || !nowDate) return false;
  const dow = new Date(`${nowDate}T12:00:00Z`).getUTCDay();
  return dow === 1 && nowMin >= 18 * 60 && nowDate >= day && nowDate < String(tripDate).slice(0, 10);
}
const hhmm = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const tx = (v, lang) => {
  if (v == null) return "";
  if (typeof v === "string") return v;
  return v[lang] || v.uk || v.en || v.ru || "";
};
// Дні тижня — ті самі, що в застосунку (App.jsx → WEEKDAYS).
const WEEKDAYS = {
  uk: ["Неділя", "Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ru: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"],
};
// Дата поїздки мовою отримувача: «Субота, 03.10.26» — так само, як на
// картці в застосунку. Раніше бралась з текстового підпису дати: у
// старих поїздках він лише український, і англійське сповіщення
// приходило з «Субота», а без підпису — з голим «2026-10-03».
// «на неділю, 27.12.26» — знахідний відмінок для «Залишилось … на …» (c18).
const WEEKDAYS_ACC = {
  uk: ["неділю", "понеділок", "вівторок", "середу", "четвер", "п'ятницю", "суботу"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ru: ["воскресенье", "понедельник", "вторник", "среду", "четверг", "пятницу", "субботу"],
};
const whenAcc = (tr, lang) => {
  const m = String((tr && tr.date) || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return tx(tr && tr.dateLabel, lang);
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00Z`);
  return `${(WEEKDAYS_ACC[lang] || WEEKDAYS_ACC.uk)[d.getUTCDay()]}, ${m[3]}.${m[2]}.${m[1].slice(2)}`;
};
const whenOf = (tr, lang) => {
  const m = String((tr && tr.date) || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const d = new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00Z`);
    return `${(WEEKDAYS[lang] || WEEKDAYS.uk)[d.getUTCDay()]}, ${m[3]}.${m[2]}.${m[1].slice(2)}`;
  }
  return tx(tr && tr.dateLabel, lang);
};

async function sb(fn, body) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body || {}),
  });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
}

// Функції бази, які може викликати лише сервер — службовим ключем
// (SUPABASE_SERVICE_ROLE_KEY у Vercel). Анонімний ключ, який є в кожному
// телефоні, їх не викличе.
async function sbService(fn, body) {
  const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!KEY) throw new Error("у Vercel немає SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${(await r.text()).slice(0, 160)}`);
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
}

// onlyAdmin — лише на пристрої організатора (так позначені в базі
// телефони, з яких входили з PIN).
//
// Відповідь — не просто «так/ні», а скільки телефонів прийняли (c9):
//   ok      — дійшло хоч до одного телефона або підписок немає взагалі;
//   unknown — сервер надсилання не відповів; чи пішло — невідомо, тож
//             повтору не робимо: він міг би задвоїти сповіщення.
// Раніше бралось лише «сервер відповів 200», навіть якщо жоден телефон
// сповіщення не прийняв.
// endpoints (c17) — адресне сповіщення лише на ці телефони (push.js p9,
// режим target). Порожній перелік — нікому, а не всім.
export async function sendPush(origin, msgs, tag, url, onlyAdmin, endpoints) {
  // c18: { except: [...] } — усім, КРІМ цих телефонів (push.js p10).
  if (endpoints && !Array.isArray(endpoints) && Array.isArray(endpoints.except)) {
    let r0;
    try {
      r0 = await fetch(`${origin}/api/push`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret: process.env.PUSH_SECRET, target: { all: true, except: endpoints.except.slice(0, 500), msgs, url: url || "/", tag } }), signal: AbortSignal.timeout(25000) });
    } catch (e) { return { ok: false, unknown: true, sent: 0, failed: 0, note: `сервер надсилання не відповів (${String((e && e.message) || e).slice(0, 80)})` }; }
    let j0 = null;
    try { j0 = await r0.json(); } catch { /* не JSON */ }
    // Старий push.js (p9) режиму «усім, крім» не знає й нікому не надсилає
    // («no targets»): тоді — звичайна розсилка всім, як до c18.
    if (r0.ok && j0 && j0.targeted && !j0.allMode) return sendPush(origin, msgs, tag, url, onlyAdmin);
    if (!r0.ok && j0 && j0.error === "no title") return sendPush(origin, msgs, tag, url, onlyAdmin);
    if (!r0.ok && j0 && j0.error) return { ok: false, sent: 0, failed: 0, note: `сервер надсилання: помилка ${r0.status} — ${String(j0.error).slice(0, 100)}` };
    if (!r0.ok) return { ok: false, unknown: true, sent: 0, failed: 0, note: `сервер надсилання: помилка ${r0.status} без пояснення — чи пішло, невідомо` };
    const sent0 = Number(j0 && j0.sent) || 0, failed0 = Number(j0 && j0.failed) || 0;
    if (sent0 === 0 && failed0 > 0) return { ok: false, sent: sent0, failed: failed0, note: "жоден телефон не прийняв" };
    return { ok: true, sent: sent0, failed: failed0, note: `крім записаних (${Number(j0 && j0.excluded) || 0})` };
  }
  const target = Array.isArray(endpoints);
  if (target && endpoints.length === 0) return { ok: true, sent: 0, failed: 0, note: "немає кому — у тих, хто їздив, сповіщення не ввімкнені" };
  let r;
  try {
    r = await fetch(`${origin}/api/push`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(target
        ? { secret: process.env.PUSH_SECRET, target: { endpoints, msgs, url: url || "/", tag } }
        : { secret: process.env.PUSH_SECRET, msgs, url: url || "/", tag, onlyAdmin: Boolean(onlyAdmin) }),
      signal: AbortSignal.timeout(25000),
    });
  } catch (e) {
    return { ok: false, unknown: true, sent: 0, failed: 0, note: `сервер надсилання не відповів (${String((e && e.message) || e).slice(0, 80)})` };
  }
  let j = null;
  try { j = await r.json(); } catch { /* не JSON */ }
  // Старий push.js (p8) адресного режиму не знає — відповідає «no title», нічого не розіславши.
  if (target && (!r.ok ? j && j.error === "no title" : !(j && j.targeted))) return { ok: false, sent: 0, failed: 0, note: "на сервері старий api/push.js — завантаж новий (p9)" };
  // Помилка з поясненням від самого api/push ({ error }) — він повертає її
  // лише ДО надсилання, тож повтор безпечний. Будь-що інше (Vercel 502/504
  // зі своєю сторінкою) могло статися вже після того, як телефони
  // сповіщення отримали: вважаємо «невідомо» й не повторюємо.
  if (!r.ok && j && j.error) return { ok: false, sent: 0, failed: 0, note: `сервер надсилання: помилка ${r.status} — ${String(j.error).slice(0, 100)}` };
  if (!r.ok) return { ok: false, unknown: true, sent: 0, failed: 0, note: `сервер надсилання: помилка ${r.status} без пояснення — чи пішло, невідомо` };
  const sent = Number(j && j.sent) || 0;
  const failed = Number(j && j.failed) || 0;
  const codes = codesText(j && j.codes);
  if (sent === 0 && failed > 0) return { ok: false, sent, failed, note: `жоден телефон не прийняв${codes ? ` (${codes})` : ""}` };
  return { ok: true, sent, failed, note: j && j.note === "no subscribers" ? "жодної підписки" : (failed > 0 && codes ? `відмови: ${codes}` : "") };
}
// Коди відмов серверів сповіщень одним рядком (c14): «410×2, 403×1».
// 410 і 404 — підписка телефона більше не дійсна; «без відповіді» — сервер
// сповіщень не відповів.
export function codesText(codes) {
  if (!codes || typeof codes !== "object") return "";
  return Object.entries(codes)
    .filter(([, n]) => Number(n) > 0)
    .sort(([a], [b]) => (a === "0") - (b === "0") || Number(a) - Number(b))
    .map(([k, n]) => `${k === "0" ? "без відповіді" : String(k).slice(0, 4)}×${Number(n)}`)
    .join(", ").slice(0, 90);
}

// Не дійшло — звільняємо ключ журналу, щоб наступний виклик годинника
// спробував ще раз (поки сповіщення на часі). Лічильник спроб — ключі
// «retry:<ключ>:1…3»: після третього повтору здаємось, інакше зламаний
// сервер надсилання смикався б кожні 15 хвилин без кінця.
// counterKey — на чому рахувати спроби (за замовчуванням сам ключ).
export async function allowRetry(key, others, counterKey) {
  const base = counterKey || key;
  for (let n = 1; n <= MAX_RETRY; n++) {
    let fresh = false;
    try { fresh = await sb("push_log_claim", { p_key: `retry:${base}:${n}` }); }
    catch (e) { return "повтору не буде: журнал недоступний"; }
    if (!fresh) continue;
    // Звільняємо всі ключі, навіть якщо якийсь не вдався: краще повторити
    // більшість, ніж жодного.
    let err = null;
    for (const k of [key, ...(others || [])]) {
      try { await sbService("push_log_release_srv", { p_key: k }); }
      catch (e) { err = String((e && e.message) || e); }
    }
    if (!err) return `повтор при наступному виклику годинника (${n} з ${MAX_RETRY})`;
    if (/SUPABASE_SERVICE_ROLE_KEY/.test(err)) return "повтору не буде: у Vercel немає SUPABASE_SERVICE_ROLE_KEY";
    if (/PGRST202|Could not find the function|: 404 /.test(err)) return "повтору не буде: у базі немає push_log_release_srv — виконай supabase-v140.sql";
    return `повтору не буде: ключ не звільнився (${err.slice(0, 100)})`;
  }
  return `повторів більше не буде — уже було ${MAX_RETRY}`;
}

// Журнал надсилань (c9): що, коли й скількам телефонам. Без
// supabase-v140.sql функції немає — тоді просто без запису.
async function journal(key, title, res) {
  try {
    await sbService("push_journal_add", {
      p_key: key, p_title: String(title || "").slice(0, 200),
      p_sent: Number(res && res.sent) || 0, p_failed: Number(res && res.failed) || 0,
      p_note: String((res && res.note) || "").slice(0, 300),
    });
    return true;
  } catch (e) {
    return false;
  }
}

// ── Поїзди: звірка з табло DB (api/trains.js) ────────────────────────
// Лише організаторові. Вночі тиша: зміну, знайдену між 23:00 і 05:00,
// надішлемо о п'ятій — ключ у журналі займається лише при надсиланні.
const TRAIN_QUIET_FROM = 23 * 60;
const TRAIN_QUIET_TO = 5 * 60;
const TRAIN_DELAY_PUSH = 10;          // запізнення від 10 хв — уже новина
const hashKey = (s) => {
  let h = 5381;
  for (const ch of String(s)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return h.toString(36);
};
const platformSig = (p) => String(p || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
// Що в поїзді не так — короткими мітками для ключа журналу. Новий набір
// міток — нове сповіщення; той самий — повтору не буде.
//   c — скасовано, nf — немає в розкладі, x — не доїде до станції,
//   t0851 — за DB відправлення о 08:51, a0951 — прибуття о 09:51,
//   d10 — затримка від 10 хв, p5 — колія 5.
export function trainIssues(leg) {
  if (!leg) return [];
  if (leg.state === "cancelled") return ["c"];
  if (leg.state === "notfound") return ["nf"];
  const out = [];
  if (leg.partialTo) out.push("x");
  // t1 (стара звірка) писала лише dbTime при стані «time».
  const dep = leg.depNow || (leg.state === "time" && !leg.arrNow ? leg.dbTime : "");
  if (dep) out.push(`t${String(dep).replace(":", "")}`);
  if (leg.arrNow) out.push(`a${String(leg.arrNow).replace(":", "")}`);
  if (Number(leg.delay) >= TRAIN_DELAY_PUSH) out.push(`d${Math.floor(Number(leg.delay) / 10) * 10}`);
  if (leg.platformNow) out.push(`p${platformSig(leg.platformNow)}`);
  return out;
}
// Зміни в самому розкладі — для зведеного сповіщення (c7). Затримка й
// колія — новини дня поїздки, вони йдуть окремо про кожен поїзд.
export const scheduleIssue = (i) => i === "c" || i === "nf" || i === "x" || /^[ta]\d{4}$/.test(i);
const TRAIN_TXT = {
  uk: {
    title: { c: "Поїзд скасовано", nf: "Поїзда немає в розкладі DB", x: "Поїзд не доїде до кінця", d: (n) => `Затримка поїзда +${n} хв`, p: "Змінилась колія", t: "Інший час за DB", a: "Інший час прибуття за DB" },
    train: "поїзд", at: "о", from: "з",
    c: "скасовано", nf: "у розкладі DB не знайдено — можливо, змінився розклад або в поїздці описка",
    nfShort: "немає в розкладі DB",
    x: (to) => `не доїде до ${to}`, d: (time, n) => `відправиться о ${time} (+${n} хв)`,
    p: (now, was, typed) => `колія ${now}${was ? ` замість ${was}` : typed ? ` (у поїздці ${typed})` : ""}`,
    t: (time) => `за DB відправлення о ${time}`,
    a: (time, typed) => `за DB прибуття о ${time}${typed ? ` (у поїздці ${typed})` : ""}`,
    miss: (at, arr, dep) => `пересадку в ${at} не встигнути: прибуття ${arr}, відправлення ${dep}`,
    tail: "Перевір на bahn.de.",
    sumTitle: "Зміни в розкладі DB", more: (n) => `і ще ${n}`, sumTail: "Перевір і онови «Як добираємось».",
  },
  en: {
    title: { c: "Train cancelled", nf: "Train not in the DB timetable", x: "Train won't run the full route", d: (n) => `Train delayed +${n} min`, p: "Platform changed", t: "Different time at DB", a: "Different arrival time at DB" },
    train: "train", at: "at", from: "from",
    c: "cancelled", nf: "not found in the DB timetable — the schedule may have changed or the trip has a typo",
    nfShort: "not in the DB timetable",
    x: (to) => `won't reach ${to}`, d: (time, n) => `departs at ${time} (+${n} min)`,
    p: (now, was, typed) => `platform ${now}${was ? ` instead of ${was}` : typed ? ` (trip says ${typed})` : ""}`,
    t: (time) => `DB departure at ${time}`,
    a: (time, typed) => `DB arrival at ${time}${typed ? ` (trip says ${typed})` : ""}`,
    miss: (at, arr, dep) => `connection at ${at} will be missed: arrives ${arr}, departs ${dep}`,
    tail: "Check bahn.de.",
    sumTitle: "DB timetable changes", more: (n) => `and ${n} more`, sumTail: "Check and update “Getting there”.",
  },
  ru: {
    title: { c: "Поезд отменён", nf: "Поезда нет в расписании DB", x: "Поезд не доедет до конца", d: (n) => `Задержка поезда +${n} мин`, p: "Изменился путь", t: "Другое время у DB", a: "Другое время прибытия у DB" },
    train: "поезд", at: "в", from: "из",
    c: "отменён", nf: "в расписании DB не найден — возможно, изменилось расписание или в поездке опечатка",
    nfShort: "нет в расписании DB",
    x: (to) => `не доедет до ${to}`, d: (time, n) => `отправится в ${time} (+${n} мин)`,
    p: (now, was, typed) => `путь ${now}${was ? ` вместо ${was}` : typed ? ` (в поездке ${typed})` : ""}`,
    t: (time) => `по DB отправление в ${time}`,
    a: (time, typed) => `по DB прибытие в ${time}${typed ? ` (в поездке ${typed})` : ""}`,
    miss: (at, arr, dep) => `на пересадку в ${at} не успеть: прибытие ${arr}, отправление ${dep}`,
    tail: "Проверь на bahn.de.",
    sumTitle: "Изменения в расписании DB", more: (n) => `и ещё ${n}`, sumTail: "Проверь и обнови «Как добраться».",
  },
};
const issueText = (T, leg, i, short) => {
  if (i === "c") return T.c;
  if (i === "nf") return short ? T.nfShort : T.nf;
  if (i === "x") return T.x(leg.partialTo);
  if (i.startsWith("d")) return T.d(leg.newTime, leg.delay);
  if (i.startsWith("p")) return T.p(leg.platformNow, leg.platformWas, leg.platformTyped);
  if (i.startsWith("t")) return T.t(leg.depNow || leg.dbTime);
  if (i.startsWith("a")) return T.a(leg.arrNow, leg.arrTyped);
  return "";
};
export function buildTrainMsg(tr, leg, issues) {
  const out = {};
  const order = ["c", "nf", "x", "d", "p", "t", "a"];
  const main = order.find((k) => issues.some((i) => i.startsWith(k) && (k !== "d" || /^d\d/.test(i)))) || "p";
  for (const lang of ["uk", "en", "ru"]) {
    const T = TRAIN_TXT[lang];
    const parts = issues.map((i) => issueText(T, leg, i)).filter(Boolean);
    const title = main === "d" ? T.title.d(leg.delay) : T.title[main];
    const head = `${whenOf(tr, lang)} ${tx(tr.title, lang)}: ${leg.train || T.train} ${T.at} ${leg.time} ${T.from} ${leg.from}`;
    out[lang] = { title, body: `${head} — ${parts.join("; ")}. ${T.tail}` };
  }
  return out;
}
// Зведене «Зміни в розкладі DB» (c7). items — лише НОВІ зміни:
//   { leg, issues } — про поїзд; { transfer } — пересадка, на яку не
//   встигнути. Не більше трьох у тексті, решта — «і ще N».
export function buildScheduleMsg(tr, items) {
  // Той самий поїзд DB часто стоїть у кількох картках (з Augsburg, з
  // Hochzoll, з Geltendorf). Однакову зміну одного поїзда кажемо раз, так
  // само й однакову пересадку.
  const groups = [];
  const seen = new Map();
  for (const it of items) {
    const gk = it.transfer
      ? `tr|${String(it.transfer.at).trim().toLowerCase()}|${it.transfer.arr}|${it.transfer.dep}`
      : `lg|${it.leg.dbTrip || it.leg.key}|${[...it.issues].sort().join(",")}`;
    if (seen.has(gk)) { if (it.leg) seen.get(gk).legs.push(it.leg); continue; }
    const g = { ...it, legs: it.leg ? [it.leg] : [] };
    seen.set(gk, g);
    groups.push(g);
  }
  const out = {};
  for (const lang of ["uk", "en", "ru"]) {
    const T = TRAIN_TXT[lang];
    const lines = groups.map((g) => {
      if (g.transfer) return T.miss(g.transfer.at, g.transfer.arr, g.transfer.dep);
      const leg = g.leg;
      const parts = g.issues.map((i) => issueText(T, leg, i, true)).filter(Boolean);
      const where = g.legs.map((l) => `${T.at} ${l.time} ${T.from} ${l.from}`).join(", ");
      return `${leg.train || T.train} ${where} — ${parts.join(", ")}`;
    });
    const shown = lines.slice(0, 3);
    if (lines.length > 3) shown.push(T.more(lines.length - 3));
    out[lang] = { title: T.sumTitle, body: `${whenOf(tr, lang)} ${tx(tr.title, lang)}: ${shown.join("; ")}. ${T.sumTail}` };
  }
  return out;
}

// ── Альбом поїздки на Google Диску (c8) ─────────────────────────────
// Теку створює «міст» — скрипт Google Apps Script в акаунті організатора
// (той самий, що копіює фото; версія b3 і новіша). Назва — як у решти
// альбомів: «04.10.26: Schongau (Lech)»; застосунок сам розкладає альбоми
// по роках за датою на початку назви. Міст не робить другої теки для тієї
// ж поїздки: знаходить свою за підписом в описі, а теку, створену вручну з
// тією самою датою, бере за свою.
export function albumName(tr) {
  const m = String((tr && tr.date) || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "";
  // String(): назва буває не рядком (старі записи) — тоді не падаємо.
  const title = String(tx(tr.title, "uk") || "").replace(/[\\/]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90);
  return `${m[3]}.${m[2]}.${m[1].slice(2)}: ${title || "Поїздка"}`;
}
async function bridgeAlbum(tr, id) {
  const url = process.env.DRIVE_BRIDGE_URL, secret = process.env.DRIVE_BRIDGE_SECRET;
  if (!url || !secret) throw new Error("міст до Диска не налаштовано");
  const name = albumName(tr);
  if (!name) throw new Error("у поїздки немає дати");
  const r = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, redirect: "follow",
    body: JSON.stringify({ action: "album", tripId: String(id), name, secret }),
    signal: AbortSignal.timeout(25000),
  });
  const txt = await r.text();
  let j = null;
  try { j = JSON.parse(txt); } catch { /* не JSON — найчастіше сторінка входу Google */ }
  if (!j) throw new Error(`міст відповів не JSON (${r.status})`);
  // Міст старішої версії (b2) цієї дії не знає.
  if (j.error) throw new Error(j.error === "невідома дія" ? "міст старої версії — потрібен b3" : `міст: ${j.error}`);
  if (!j.id) throw new Error("міст не повернув теку");
  return j;
}

// Куди веде натискання на сповіщення. Застосунок відкриває поїздку й
// прокручує до розділу, де з новиною можна щось зробити:
//   booking — запис у поїздку, contact — контакти організатора,
//   meeting — місце й час збору, home — список усіх поїздок.
// Без «to» — просто сторінка поїздки згори.
const goTo = (id, to) => {
  if (to === "home") return "/?to=home";
  const base = `/?trip=${encodeURIComponent(String(id))}`;
  return to ? `${base}&to=${to}` : base;
};
const GO = { open: "booking", low: "booking", full: "contact", close: "", meet: "meeting", end: "home" };
// Тег сповіщення — свій для кожного виду (c9). Телефон заміняє сповіщення
// з тим самим тегом новим: колись усі сповіщення поїздки мали тег
// «trip-<id>», і на Android ранкове нагадування про збір стирало з екрана
// вечірнє «набір завершено». (iPhone теги поки ігнорує й складає все
// стосом, тож там і раніше нічого не стиралось.)
export const tagOf = (id, kind) => `trip-${id}-${kind}`;

// «3 місця», «5 місць», «1 місце» — з правильним закінченням.
export function spotsWord(n, lang) {
  const d = n % 10, h = n % 100;
  if (lang === "en") return `${n} ${n === 1 ? "spot" : "spots"}`;
  const one = d === 1 && h !== 11, few = d >= 2 && d <= 4 && (h < 12 || h > 14);
  if (lang === "ru") return `${n} ${one ? "место" : few ? "места" : "мест"}`;
  return `${n} ${one ? "місце" : few ? "місця" : "місць"}`;
}
// Місце збору й час одним реченням: «Збір о 09:25: Вокзал …, платформа 4.»
// Раніше виходило «…прапорець., 09:25» — крапка з тексту місця, а за нею кома.
const meetLine = (lead, time, place) => {
  const p = String(place || "").trim();
  if (!p) return `${lead} ${time}.`;
  return `${lead} ${time}: ${p}${/[.!?…]$/.test(p) ? "" : "."}`;
};

// ── Тексти сповіщень трьома мовами ──────────────────────────────────
function build(kind, tr, extra) {
  const out = {};
  // Об'єкт нижче будується ЦІЛКОМ на кожному виклику, тож рядки для
  // «meet» обчислюються навіть тоді, коли потрібен «open». Без цієї
  // заглушки extra.place кидав помилку й валив усю функцію — саме тому
  // годинник віддавав 500, щойно якесь сповіщення ставало на часі.
  const e = extra || {};
  for (const lang of ["uk", "en", "ru"]) {
    const name = tx(tr.title, lang);
    const when = whenOf(tr, lang);
    // Місце збору теж кожною мовою: раніше воно бралось українське для всіх.
    const place = tx(tr.meetingPoint, lang) || e.station || "";
    out[lang] = ({
      open: {
        uk: { title: "Відкрито запис у групу", body: `Запис у групу на ${when} до ${name} відкритий. Встигніть записатися!` },
        en: { title: "Sign-up is open", body: `Sign-up for the trip to ${name} on ${when} is open. Grab your spot!` },
        ru: { title: "Открыта запись в группу", body: `Запись в группу на ${when} до ${name} открыта. Успейте записаться!` },
      },
      // c18: текст від організатора — «залишилось всього 5 місць на … Поспішіть!»
      low: {
        uk: { title: "Лишається мало місць", body: `Залишилось всього ${spotsWord(Number(e.n) || 0, "uk")} на ${whenAcc(tr, "uk")} — ${name}. Поспішіть!` },
        en: { title: "Only a few spots left", body: `Only ${spotsWord(Number(e.n) || 0, "en")} left for ${whenAcc(tr, "en")} — ${name}. Hurry up!` },
        ru: { title: "Остаётся мало мест", body: `Осталось всего ${spotsWord(Number(e.n) || 0, "ru")} на ${whenAcc(tr, "ru")} — ${name}. Поторопитесь!` },
      },
      // c21: субота першого тижня запису, 18:00 — тим, хто ще не записаний.
      remind: {
        uk: { title: "Ще можна записатися", body: `${when} · ${name}: залишилося ${spotsWord(Number(e.n) || 0, "uk")}. Якщо ще не записалися — самий час це зробити` },
        en: { title: "There's still time to sign up", body: `${when} · ${name}: ${spotsWord(Number(e.n) || 0, "en")} left. If you haven't signed up yet, now's the time!` },
        ru: { title: "Ещё можно записаться", body: `${when} · ${name}: осталось ${spotsWord(Number(e.n) || 0, "ru")}. Если ещё не записались — самое время это сделать!` },
      },
      // Місць немає — окреме сповіщення від «мало місць».
      full: {
        uk: { title: "Місця закінчились", body: `Місця на ${when} до ${name} закінчились. Зв'яжіться з організатором, можливо є вільне місце.` },
        en: { title: "No spots left", body: `The trip to ${name} on ${when} is full. Contact the organiser — a spot may free up.` },
        ru: { title: "Места закончились", body: `Места на ${when} до ${name} закончились. Свяжитесь с организатором, возможно есть свободное место.` },
      },
      close: {
        uk: { title: "Набір завершено", body: `Набір у групу на ${when} до ${name} завершений.` },
        en: { title: "Sign-up closed", body: `Sign-up for the trip to ${name} on ${when} is closed.` },
        ru: { title: "Набор завершён", body: `Набор в группу на ${when} до ${name} завершён.` },
      },
      meet: {
        uk: { title: "Нагадування про збір", body: `${when}, ${name}. ${meetLine("Збір о", e.time, place)} Приходьте вчасно.` },
        en: { title: "Meeting reminder", body: `${when}, ${name}. ${meetLine("Meet at", e.time, place)} Please be on time.` },
        ru: { title: "Напоминание о сборе", body: `${when}, ${name}. ${meetLine("Сбор в", e.time, place)} Приходите вовремя.` },
      },
      end: {
        uk: { title: "Поїздка завершена", body: `Поїздка ${name} завершена. До нових зустрічей!` },
        en: { title: "Trip finished", body: `The trip ${name} is over. See you next time!` },
        ru: { title: "Поездка завершена", body: `Поездка ${name} завершена. До новых встреч!` },
      },
      // c8: те саме сповіщення, коли є альбом поїздки, — веде в нього.
      endAlbum: {
        uk: { title: "Поїздка завершена", body: `Поїздка ${name} завершена. Дякуємо, що були з нами! Додайте свої фото й відео в спільний альбом.` },
        en: { title: "Trip finished", body: `The trip ${name} is over — thanks for joining! Add your photos and videos to the shared album.` },
        ru: { title: "Поездка завершена", body: `Поездка ${name} завершена. Спасибо, что были с нами! Добавьте свои фото и видео в общий альбом.` },
      },
    })[kind][lang];
  }
  return out;
}

const r404 = (e) => /404/.test(String((e && e.message) || ""));


export default async function handler(req, res) {
  const T0 = Date.now();   // c18: від цієї миті рахуємо час на довгі справи
  // Ключ приймаємо двома шляхами.
  //
  // Vercel, запускаючи розклад сам, НЕ вміє додавати ?secret= у адресу —
  // він надсилає заголовок Authorization: Bearer <CRON_SECRET>. Раніше
  // перевірявся лише ?secret=, тому автоматичний виклик відхилявся з
  // 403, і жодне сповіщення не йшло.
  //
  // Дописувати ключ у саму адресу в vercel.json не можна: репозиторій
  // відкритий, і ключ побачив би будь-хто.
  const fromQuery = (req.query && req.query.secret) || (req.body && req.body.secret);
  const auth = String((req.headers && req.headers.authorization) || "");
  const fromHeader = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const secret = fromQuery || fromHeader;
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    res.status(403).json({ error: "bad secret" });
    return;
  }

  const origin = `https://${req.headers.host}`;
  const debug = String((req.query && req.query.debug) || "") === "1";
  const nowB = berlinParts(new Date());
  const nowMin = nowB.hour * 60 + nowB.minute;
  const nowText = `${nowB.date} ${hhmm(nowMin)}`;
  const spotsQuiet = nowMin >= SPOTS_QUIET_FROM || nowMin < SPOTS_QUIET_TO;

  let trips = [], taken = {};
  try {
    // Службовий ключ (c12): публічний після supabase-v147.sql поїздок не бачить.
    const TK = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/trips?select=id,data`, {
      headers: { apikey: TK, Authorization: `Bearer ${TK}` },
    });
    trips = await r.json();
    // c13: службовим ключем — з supabase-v147.sql публічний цю функцію не кличе.
    const counts = await (process.env.SUPABASE_SERVICE_ROLE_KEY ? sbService : sb)("booked_counts", {});
    (counts || []).forEach((c) => { taken[c.trip_id] = Number(c.taken) || 0; });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
    return;
  }

  const planned = [];
  const report = [];
  const trainTrips = [];

  // c17: автоматизації. Не завантажились (немає таблиці, база мовчить) —
  // решта годинника працює, як і раніше.
  const AE = { url: process.env.SUPABASE_URL, svc: process.env.SUPABASE_SERVICE_ROLE_KEY, anon: process.env.SUPABASE_ANON_KEY };
  const AT = autoEnv();
  const nowA = { ...nowB, min: nowMin };
  const autoList = (trips || []).map((r) => ({ id: String(r && r.id), tr: (r && r.data) || {} }));
  const AU = await loadAuto(AE).catch((e) => ({ error: String((e && e.message) || e).slice(0, 120) }));
  const AC = AU && !AU.error ? AU.cfg : null;
  // c20: відомі дедлайни поїздок — щоб помітити «запис продовжено».
  const DL = (AU && !AU.error && AU.dl && typeof AU.dl === "object") ? AU.dl : {};
  const DLnext = { ...DL };
  let dlChanged = false;
  const dlMinutes = (a, b) => daysBetween(a.slice(0, 10), b.slice(0, 10)) * 1440 + (Number(b.slice(11, 13)) * 60 + Number(b.slice(14, 16))) - (Number(a.slice(11, 13)) * 60 + Number(a.slice(14, 16)));

  // Поїздки в розробці повністю пропускаємо. Без цього чернетка сама
  // розіслала б усім «набір відкрито» зі своєю назвою — тобто показала
  // б саме те, що від глядачів ховається. Пропускаємо ДО журналу
  // push_log: так жоден ключ не займається завчасно, і коли поїздку
  // опублікують, її сповіщення підуть як звичайно.
  // Архів (v146) — так само: поїздка, яку організатор прибрав в архів, не
  // розсилає нічого. Повернуть з архіву — сповіщення знову за розкладом.
  for (const row of (trips || []).filter((r) => !(r && r.data && (r.data.draft === true || r.data.archived === true)))) {
    // Одна зіпсована поїздка не має зупинити сповіщення решти (c9): помилка
    // в її даних іде у звіт, а цикл іде далі.
    try {
    const tr = row.data || {};
    const id = row.id;
    const name = tx(tr.title, "uk");
    const date = String(tr.date || "").trim();
    const status = String(tr.status || "upcoming");
    const why = [];

    if (!date) {
      report.push({ id, name, skip: "немає календарної дати — жодне сповіщення неможливе" });
      continue;
    }
    // «Завершено» тут більше не перевіряється (c10): минулу поїздку й так
    // нічого не чекає за датою, а збережене колись вручну «Завершено» на
    // майбутній поїздці мовчки вимикало б усі її сповіщення.
    if (status === "cancelled" || status === "postponed") {
      report.push({ id, name, date, skip: `стан «${status}» — сповіщення вимкнені` });
      continue;
    }

    const days = daysBetween(nowB.date, date);
    const tag = (kind) => tagOf(id, kind);

    // ① Набір відкрито — у ПОНЕДІЛОК о 18:00 за два тижні до поїздки (c15).
    //    Пропущені 18:00 (годинник не озвався) наздоганяються до опівночі.
    //    Минув сам понеділок (поїздку внесли пізно, тиждень переходу з c14) —
    //    оголошення піде найближчого понеділка о 18:00, поки поїздка
    //    попереду. Не в понеділок — ніколи: так домовлено з організатором.
    //    Повтору не буде: ключ open:<id> у push_log займається один раз.
    const openDay = openDayOf(date);
    const openDue = openDueAt(date, nowB.date, nowMin);
    if (openDue) planned.push({ key: `open:${id}`, tag: tag("open"), msgs: build("open", tr), url: goTo(id, GO.open) });
    else why.push(`open — потрібен понеділок ${openDay} після 18:00 (минув — найближчий понеділок до поїздки) · зараз ${nowB.date} ${hhmm(nowMin)}`);
    // c17: тієї ж хвилини бот публікує анонс у групі — збережений текст.
    if (AC && AC.annOn && AC.annTopic && openDue) {
      if (postTextOf(tr)) planned.push({ key: `tgann:${id}`, title: `Анонс у Telegram: ${name}`, job: async () => {
        // c18: анонс готується в «Готових постах» (є версія чи рішення) —
        // текстовий не публікуємо: інакше в групі було б два анонси.
        if (AC.ppOn && AC.ppAnons) {
          const PS = await ppLoad(AE).catch(() => null);
          const k = `anons-${id}`;
          if (PS && ((PS.cache.drafts && PS.cache.drafts[k]) || PS.states[k])) return "текстовий анонс не потрібен — анонс іде з «Готових постів»";
        }
        const r = await postAnnouncement(AE, AT, AC, id, tr);
        if (!r.ok) {
          // Анонс не вийшов — одразу кажемо організаторові (один раз), щоб він
          // встиг опублікувати сам; годинник однаково спробує ще.
          await notifyAdminOnce(AE, origin, `tgann-fail:${id}`, POST_FAIL_MSG(tr, r.why), goTo(id, "manage")).catch(() => {});
          throw new Error(r.why);
        }
        return `анонс опубліковано в групі${r.link ? ` — ${r.link}` : ""}`;
      } });
      else why.push("tgann — немає збереженого тексту для бота (Оголошення для Telegram → «Зберегти для бота»)");
    }
    // c17: мінімум учасників — за 2 дні до поїздки, лише організаторові.
    if (AC && minDue(AC, tr, nowA)) {
      if ((taken[id] || 0) < AC.minPeople) planned.push({ key: `min:${id}:${date}`, tag: tag("min"), admin: true, msgs: MIN_MSG(tr, taken[id] || 0, AC.minPeople), url: goTo(id, "manage") });
      else why.push(`min — підтверджених ${taken[id] || 0}, мінімум ${AC.minPeople}: усе гаразд`);
    }
    // c17: наступного дня після поїздки — «Як вам поїздка?» лише учасникам.
    if (AC && fbDue(AC, tr, nowA)) {
      planned.push({ key: `fb:${id}`, tag: tag("fb"), msgs: FB_MSG(tr), url: goTo(id, "feedback"), mustPrepare: true,
        prepare: async (p) => { const t = await fbTargets(AE, id); p.endpoints = t.endpoints; } });
    }

    // ② Лишається мало місць. Перевіряється щоразу, надсилається один раз.
    //    Вночі (22:00–07:00) чекає ранку: заявку можуть прийняти й опівночі,
    //    а будити через це всю групу не варто (c9; з c10 — від 22:00).
    const spots = Number(tr.spots) || 0;
    const left = spots - (taken[id] || 0);
    // c18: лише тим, хто ще не записаний (решті «поспішіть» ні до чого).
    const notBooked = async (p) => { p.endpoints = { except: await bookedEndpoints(AE, id) }; };
    // Б1 (c21): субота першого тижня запису — запис відкривається в понеділок
    // о 18:00 (openDayOf), отже субота = понеділок + 5 днів; з 18:00 до 22:00
    // (годинник ходить раз на 5 хв). Раніше (c18–c20) — понеділок тижня поїздки.
    const remindDay = openDayOf(date) ? addDays(openDayOf(date), 5) : "";
    const remindDue = Boolean(AC && AC.remindOn) && remindDay !== "" && nowB.date === remindDay
      && nowMin >= 18 * 60 && nowMin < 22 * 60 && days >= 1 && spots > 0 && left > 0 && tripPhase(tr, nowA) === "open";
    if (remindDue) planned.push({ key: `remind:${id}:${remindDay}`, tag: tag("remind"), msgs: build("remind", tr, { n: left }), url: goTo(id, "booking"), prepare: notBooked, alsoClaim: left <= LOW_SPOTS ? [`low:${id}`] : [] });
    else if (AC && AC.remindOn) why.push(`remind — субота першого тижня запису (${remindDay || "?"}), 18:00–22:00, запис відкритий і є місця`);
    if (days >= 0 && spots > 0 && left > 0 && left <= LOW_SPOTS) {
      if (spotsQuiet) why.push(`low — вільних ${left}, але з 22:00 до 07:00 не надсилаємо: піде о 07:00`);
      else if (!remindDue) planned.push({ key: `low:${id}`, tag: tag("low"), msgs: build("low", tr, { n: left }), url: goTo(id, GO.low), prepare: notBooked });
    } else why.push(`low — треба вільних 1–${LOW_SPOTS} · зараз ${left} з ${spots}`);
    // c20: «Запис продовжено» — дедлайн перенесли на пізніше, коли запис уже відкритий.
    const DL_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
    const curDl = String(tr.deadline || "").slice(0, 16);
    const nowStamp = `${nowB.date}T${hhmm(nowMin)}`;
    const openedNow = nowB.date > openDay || (nowB.date === openDay && nowMin >= 18 * 60);
    const dlRec = DL[id];
    if (!dlRec) { DLnext[id] = { d: curDl }; dlChanged = true; }
    else if (dlRec.d !== curDl) {
      const later = DL_RE.test(curDl) && DL_RE.test(String(dlRec.d || "")) && curDl > dlRec.d && dlMinutes(dlRec.d, curDl) >= 60;
      const isExt = later && openedNow && curDl > nowStamp;
      DLnext[id] = { d: curDl, prev: dlRec.d, from: isExt ? dlRec.d : (dlRec.from || null), extAt: isExt ? new Date().toISOString() : null };
      dlChanged = true;
    }
    const ext = DLnext[id];
    const extHappened = Boolean(AC && AC.extOn && ext && ext.extAt && ext.d === curDl);
    if (extHappened && curDl > nowStamp && tripPhase(tr, nowA) === "open") {
      if (AC.annTopic && nowMin >= 8 * 60 && nowMin < 22 * 60) {
        planned.push({ key: `dlext:${id}:${curDl}`, title: `Запис продовжено: ${name}`, job: async () => {
          const r = await postExtension(AE, AT, AC, id, tr, ext.from || ext.prev, curDl, nowA);
          if (!r.ok) { if (r.unknown) return `Telegram не відповів — перевірте гілку анонсів (${r.why})`; throw new Error(r.why); }
          return `#примітка «запис продовжено»${r.reply ? " відповіддю на анонс" : " окремим повідомленням"}; ${r.edit}${r.link ? ` — ${r.link}` : ""}`;
        } });
      } else why.push("dlext — #примітку про продовження публікуємо з 08:00 до 22:00");
      if (!spotsQuiet) planned.push({ key: `ext:${id}:${curDl}`, tag: tag("ext"), msgs: EXT_MSG(tr, curDl), url: goTo(id, "booking"), prepare: notBooked });
      else why.push("ext — «Запис продовжено» вночі не надсилаємо: піде о 07:00");
    }
    const extFresh = extHappened && Date.now() - Date.parse(ext.extAt) < 12 * 3600000;
    // c19: #нагадування й #примітка — відповіді на анонс у гілці анонсів.
    const dlm = String(tr.deadline || "").match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/);
    const openNow = tripPhase(tr, nowA) === "open";
    const replyJob = (kind, n) => async () => {
      const r = await postAnnReply(AE, AT, AC, id, tr, kind, n, nowA);
      if (!r.ok) { if (r.unknown) return `Telegram не відповів — перевірте гілку анонсів (${r.why})`; throw new Error(r.why); }
      return `${kind === "note" ? "#примітка" : "#нагадування"} опубліковано${r.reply ? " відповіддю на анонс" : " окремим повідомленням (анонс публікували вручну)"}${r.link ? ` — ${r.link}` : ""}`;
    };
    if (AC && AC.lastCallOn && AC.annTopic) {
      if (dlm && daysBetween(nowB.date, dlm[1]) === 1 && nowMin >= 18 * 60 && nowMin < 22 * 60 && spots > 0 && left > 0 && openNow && !extFresh)
        planned.push({ key: `tglast:${id}:${dlm[1]}`, title: `#нагадування: ${name}`, job: replyJob("last", left) });
      else why.push("tglast — напередодні дедлайну, 18:00–22:00, запис відкритий і є місця");
    }
    if (AC && AC.noteOn && AC.annTopic) {
      const tk = taken[id] || 0;
      if (openNow && spots > 0 && left > 0 && tk >= AC.minPeople && daysBetween(openDayOf(date), nowB.date) >= NOTE_AFTER_DAYS
        && nowMin >= 10 * 60 && nowMin < 21 * 60 && (!dlm || daysBetween(nowB.date, dlm[1]) >= 2))
        planned.push({ key: `tgnote:${id}`, title: `#примітка: ${name}`, job: replyJob("note", tk) });
      else why.push(`tgnote — підтверджених ${tk} з мінімуму ${AC.minPeople}; через ${NOTE_AFTER_DAYS} дні після відкриття запису, 10:00–21:00, не пізніше ніж за 2 дні до дедлайну`);
    }
    // Місць не лишилось узагалі — інше сповіщення, свій ключ.
    if (days >= 0 && spots > 0 && left <= 0) {
      if (spotsQuiet) why.push("full — місць немає, але з 22:00 до 07:00 не надсилаємо: піде о 07:00");
      else planned.push({ key: `full:${id}`, tag: tag("full"), msgs: build("full", tr), url: goTo(id, GO.full) });
    } else why.push(`full — треба 0 вільних · зараз ${left} з ${spots}`);

    // ③ Напередодні о 22:00 — набір завершено. Або пізніше, при першій
    //    нагоді: краще з запізненням, ніж ніколи.
    // Час беремо з ВАШОГО дедлайну, а не з жорстко зашитої 22:00.
    // І сповіщення НЕ переходить на наступну добу: раніше діяло просто
    // «настав час або пізніше», тож пропущений вечір означав, що «набір
    // завершено» прилітало вже після опівночі. Тепер, якщо доба
    // скінчилась, воно пропускається — краще не надіслати, ніж
    // розбудити людей о 00:15.
    // Дедлайн зберігається як «2026-09-04T21:00» — БЕЗ позначки поясу.
    // Через new Date() сервер читав це як час за Гринвічем, тобто на дві
    // години пізніше за баварський. Тому розбираємо рядок напряму: цифри
    // в ньому вже є берлінським часом, бо саме його вписує організатор.
    const dm = String(tr.deadline || "").match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/);
    const closeDay = dm ? dm[1] : addDays(date, -1);
    const closeMin = dm ? Number(dm[2]) * 60 + Number(dm[3]) : 22 * 60;
    const closeDue = nowB.date === closeDay && nowMin >= closeMin;
    // c20: після «запис продовжено» — свій ключ на кожен новий дедлайн, тож
    // «Набір завершено» прийде знову, за новим.
    if (closeDue) planned.push({ key: extHappened ? `close:${id}:${curDl}` : `close:${id}`, tag: tag("close"), msgs: build("close", tr), url: goTo(id, GO.close) });
    else why.push(`close — потрібен день ${closeDay} після ${hhmm(closeMin)} · зараз ${nowB.date} ${hhmm(nowMin)}`);

    if (days === 0) {
      const legs = Array.isArray(tr.journeys) && tr.journeys.length > 0
        ? (tr.journeys[0].legs || []) : (tr.legs || []);
      const firstLeg = legs.find((l) => l && String(l.fromTime || "").trim() !== "");
      // Пріоритет: окреме поле часу зустрічі → час у точці збору →
      // відправлення першого поїзда. Останнє найгірше: це час найдальшого
      // міста, а не збору групи.
      const meetMin = minutesOf(tr.meetTime)
        || minutesOf(tr.from && tr.from.time)
        || (firstLeg ? minutesOf(firstLeg.fromTime) : null);
      if (meetMin == null) {
        why.push("meet — час зустрічі не заповнено: нема від чого відлічувати дві години");
      } else {
        // За ДВІ години до збору (c9; з 18.09 було три — 04.10 організатор
        // попросив повернути дві).
        const remindAt = Math.max(0, meetMin - MEET_BEFORE);
        // Запасне місце — станція першого поїзда; саме місце збору build()
        // бере вже мовою отримувача.
        const station = firstLeg ? firstLeg.from : "";
        // Вікно від «за 2 години» до самого часу збору. Після збору
        // нагадування вже безглузде, тому далі не надсилаємо.
        if (nowMin >= remindAt && nowMin < meetMin) {
          planned.push({ key: `meet:${id}`, tag: tag("meet"), msgs: build("meet", tr, { station, time: hhmm(meetMin) }), url: goTo(id, GO.meet) });
        } else {
          why.push(`meet — збір ${hhmm(meetMin)}, вікно ${hhmm(remindAt)}–${hhmm(meetMin)} (за ${MEET_BEFORE / 60} год) · зараз ${hhmm(nowMin)}`);
        }
      }
      // ⑦ З 05:00 — альбом поїздки на Диску (c8). Ключ журналу займається
      //    один раз на поїздку; не вийшло — повтор при наступному виклику
      //    (c9, до трьох разів), а востаннє — о 20:00, разом зі сповіщенням
      //    «Поїздка завершена».
      if (nowMin >= 5 * 60) {
        planned.push({ key: `album:${id}:${date}`, title: `Альбом на Диску: ${albumName(tr)}`, job: async () => {
          const a = await bridgeAlbum(tr, id);
          return `альбом «${a.name}» ${a.created ? "створено" : a.adopted ? "знайдено (створений вручну)" : "уже є"}`;
        } });
      } else why.push(`album — у день поїздки з 05:00 · зараз ${hhmm(nowMin)}`);
      // ⑤ О 20:00 (c16; до того — о 21:00) — поїздка завершена. Або пізніше
      //    того ж вечора. Та сама година, що й «Завершено» на картці
      //    (App.jsx, TRIP_DONE_FROM) — міняти обидва разом. Веде в
      //    альбом поїздки, якщо міст його дав; інакше — на список поїздок.
      if (nowMin >= TRIP_END_FROM) {
        planned.push({
          key: `end:${id}`, tag: tag("end"), msgs: build("end", tr), url: goTo(id, GO.end),
          prepare: async (p) => {
            const a = await bridgeAlbum(tr, id);
            p.url = `${goTo(id, "album")}&album=${encodeURIComponent(String(a.id))}`;
            p.msgs = build("endAlbum", tr);
          },
        });
      } else why.push(`end — треба після ${hhmm(TRIP_END_FROM)} · зараз ${hhmm(nowMin)}`);
      // c18: «Дякуємо + альбом» (c17) прибрано — замість нього о 21:00 звіт
      // з «Готових постів» (ppTick нижче), з кнопкою альбому.
    } else {
      why.push(`meet — тільки в день поїздки · зараз днів ${days}`);
    }

    // ⑥ Поїзди: напередодні (увесь день) і в день поїздки. Поки до поїзда
    //    понад 18 годин, api/trains.js навіть не питає DB — «ще рано».
    if (days === 0 || days === 1) trainTrips.push({ id, tr, name });
    else why.push("trains — звірка з DB напередодні й у день поїздки");

    report.push({
      id, name, date, days, status,
      spots, taken: taken[id] || 0,
      meetTime: tr.meetTime || (tr.from && tr.from.time) || "не задано",
      why,
    });
    } catch (e) {
      report.push({ id: row && row.id, error: `поїздку пропущено через помилку в даних: ${String((e && e.message) || e).slice(0, 160)}` });
    }
  }

  // c20: запам'ятати дедлайни (лише справжній прохід, не ?debug=1). Поїздки,
  // яких уже немає чи які давно минули, — забуваємо.
  if (AC && !debug) {
    const alive = new Set((trips || []).filter((r) => r && r.data && String(r.data.date || "") >= addDays(nowB.date, -7)).map((r) => String(r.id)));
    for (const k of Object.keys(DLnext)) if (!alive.has(k)) { delete DLnext[k]; dlChanged = true; }
    if (dlChanged) await saveDeadlines(AE, DLnext).catch(() => {});
  }
  // c17: тижневий звіт (неділя 19:00) і резервна копія (неділя з 03:00).
  if (AC && weekDue(AC, nowA)) {
    planned.push({ key: `week:${nowB.date}`, tag: "week", admin: true, url: "/", mustPrepare: true,
      msgs: { uk: { title: "Тиждень Tropa Club", body: "" } },
      prepare: async (p) => { p.msgs = (await weekReport(AE, AU, autoList, taken, nowA)).msgs; } });
  }
  if (AC && backupDue(AC, nowA)) {
    planned.push({ key: `backup:${nowB.date}`, title: "Резервна копія на Google Диск", job: async () => {
      const b = await makeBackup(AE, nowA);
      return `копія ${b.name || ""} — ${Math.max(1, Math.round((b.size || 0) / 1024))} КБ`;
    } });
  }

  // Пульс. Ставимо ДО надсилання: навіть якщо далі щось впаде, буде
  // видно, що годинник живий і о котрій озивався.
  //
  // Відмітку пише сам сервер СЛУЖБОВИМ ключем бази — тим самим, яким
  // видаляються завантаження. Раніше функція в базі звіряла власну
  // копію CRON_SECRET, вписану прямо в її текст. Коли ключ замінили
  // (він засвітився на скріншоті), Vercel і cron-job.org отримали
  // новий, а копія в базі лишилась старою. База мовчки відхиляла кожну
  // відмітку, і з 20.09 здавалося, що годинник стоїть, хоча він
  // працював. Тепер ключ годинника живе лише у Vercel і cron-job.org, і
  // наступна заміна нічого не зламає.
  //
  // І помилка більше не ковтається мовчки: результат іде у відповідь —
  // і у звіт ?debug=1, і в історію викликів cron-job.org.
  //
  // Щоденний запасний виклик Vercel (о 08:00) відмітки не ставить (c9):
  // пульс показує, як часто озивається САМЕ cron-job.org — від нього
  // залежить, чи прийде нагадування вчасно. Vercel приходить із ключем у
  // заголовку, cron-job.org — з ?secret= в адресі.
  const viaVercel = !fromQuery && (Boolean(fromHeader) || /vercel-cron/i.test(String((req.headers && req.headers["user-agent"]) || "")));
  const beat = viaVercel ? "не ставимо: це запасний виклик Vercel" : await (async () => {
    try {
      await sbService("cron_ping", { p_note: `${nowText} · поїздок ${(trips || []).length} · на часі ${planned.length}` });
      return "записано";
    } catch (e) {
      // Найімовірніша причина — не виконано supabase-cron-ping.sql:
      // тоді в базі ще стара функція з двома параметрами.
      return `не записано: ${String((e && e.message) || e).slice(0, 200)}`;
    }
  })();

  // Спершу — сповіщення людям, потім довгі справи (альбом на Диску чекає
  // відповіді до 25 с), а звірка поїздів — наприкінці (див. c6).
  const sent = [], skipped = [];
  let journalOk = null;   // чи пишеться журнал надсилань (supabase-v140.sql)
  // Одне надсилання: результат — у журнал; не дійшло — дозвіл на повтор.
  const record = async (key, title, res, retryKeys, counterKey) => {
    let note = res.note || "";
    if (!res.ok && !res.unknown) note = `${note}${note ? " · " : ""}${await allowRetry(key, retryKeys, counterKey)}`;
    else if (res.unknown) note = `${note} · повтору не буде, щоб не задвоїти`;
    const okJ = await journal(key, title, { ...res, note });
    journalOk = journalOk === false ? false : okJ;
    const line = `${key}${res.ok ? `: прийняли ${res.sent}${res.failed ? `, не вдалось ${res.failed}` : ""}` : ""}${note ? ` — ${note}` : ""}`;
    (res.ok ? sent : skipped).push(line);
  };
  const deliver = async (list) => {
    for (const p of list) {
      // Зведене «Зміни в розкладі»: займаємо ключ кожної зміни окремо й
      // надсилаємо лише нові. Немає нових — нічого не надсилаємо.
      if (Array.isArray(p.items)) {
        const fresh = [];
        for (const it of p.items) {
          try { if (await sb("push_log_claim", { p_key: it.key })) fresh.push(it); }
          catch (e) { skipped.push(`${it.key}: журнал — ${e.message}`); }
        }
        if (fresh.length === 0) { skipped.push(`${p.key}: змін, яких ще не надсилали, немає`); continue; }
        let msgs = null;
        try { msgs = p.build(fresh); } catch (e) { skipped.push(`${p.key}: текст — ${String((e && e.message) || e).slice(0, 120)}`); continue; }
        const res = await sendPush(origin, msgs, p.tag, p.url, p.admin);
        // Не дійшло — звільняються ключі саме цих змін: наступний виклик
        // збере їх знову. Лічильник повторів — на цьому наборі змін: нова
        // зміна пізніше отримає власні три спроби.
        const batch = fresh.map((it) => it.key).sort();
        await record(p.key, msgs.uk && msgs.uk.title, res, batch, `${p.key}:${hashKey(batch.join("|"))}`);
        continue;
      }
      let fresh = false;
      try { fresh = await sb("push_log_claim", { p_key: p.key }); }
      catch (e) { skipped.push(`${p.key}: журнал — ${e.message}`); continue; }
      if (!fresh) { skipped.push(`${p.key}: вже надсилалось`); continue; }
      // Справа без сповіщення (c8: альбом поїздки). Не вийшло — повтор.
      if (p.job) {
        let done = "", why = "";
        try { done = await p.job(); }
        catch (e) { why = String((e && e.message) || e).slice(0, 160); }
        const note = done || `не вийшло: ${why} · ${await allowRetry(p.key)}`;
        (done ? sent : skipped).push(`${p.key}: ${note}`);
        const okJ = await journal(p.key, p.title || p.key, { sent: 0, failed: 0, note });
        journalOk = journalOk === false ? false : okJ;
        continue;
      }
      // Те, що варто робити лише перед справжнім надсиланням (c8: альбом
      // для «Поїздка завершена»). Не вийшло — сповіщення йде як раніше.
      if (p.prepare) {
        try { await p.prepare(p); }
        catch (e) {
          // c17: без підготовки (кому надсилати, текст звіту) не надсилаємо зовсім.
          if (p.mustPrepare) {
            await record(p.key, p.key, { ok: false, sent: 0, failed: 0, note: `не підготовлено: ${String((e && e.message) || e).slice(0, 120)}` });
            continue;
          }
          skipped.push(`${p.key}: без альбому — ${String((e && e.message) || e).slice(0, 120)}`);
        }
      }
      // Якщо надсилання впаде, це не має валити весь прохід: решта
      // сповіщень мусить дійти.
      const res = await sendPush(origin, p.msgs, p.tag, p.url, p.admin, p.endpoints);
      await record(p.key, p.msgs && p.msgs.uk && p.msgs.uk.title, res);
      // c18: Б1 уже сказало про кількість місць — «мало місць» того ж вечора зайве.
      if (res.ok && Array.isArray(p.alsoClaim)) for (const k of p.alsoClaim) { try { await sb("push_log_claim", { p_key: k }); } catch { /* не страшно */ } }
    }
  };
  // Сповіщення людям — першими; ті, що чекають на Диск, — за ними; дії без
  // сповіщення (альбом) — останніми.
  const rank = (p) => (p.job ? 2 : p.prepare ? 1 : 0);
  const ordered = planned.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map((x) => x.p);
  if (!debug) await deliver(ordered);

  // c17: черга очікування й розклад у групі — щоразу, без журналу: обидва
  // самі знають, чи є що робити (вільне місце; зміна в розкладі).
  const autoNotes = [];
  if (!AC) autoNotes.push(`автоматизації вимкнені: ${(AU && AU.error) || "не завантажились"}`);
  else if (!debug) {
    if (AC.wlOn) {
      try { autoNotes.push(...(await wlPromote(AE, { origin, trips: autoList, taken, nowB: nowA }))); }
      catch (e) { autoNotes.push(`черга: ${String((e && e.message) || e).slice(0, 120)}`); }
    }
    if (AC.schedOn && AC.schedTopic) {
      try {
        const r = await updateSchedule(AE, AT, AC, AU.sched, autoList, taken, await wlCounts(AE), nowA);
        autoNotes.push(`розклад у групі: ${r.note}`);
      } catch (e) { autoNotes.push(`розклад у групі: ${String((e && e.message) || e).slice(0, 120)}`); }
    }
  }
  // c18: «Готові пости» — після сповіщень людям. Довгі справи (тека на
  // Диску, публікація) — лише поки є час: функція живе до 60 с.
  if (AC && !debug) {
    try { autoNotes.push(...(await ppTick(AE, AT, AC, autoList, taken, nowA, origin, { deadline: T0 + 40000 }))); }
    catch (e) { autoNotes.push(`готові пости: ${String((e && e.message) || e).slice(0, 120)}`); }
  }

  // Звірка поїздів. Сам похід у DB робить api/trains.js — той самий, що
  // показує стан поїздів у застосунку; &fresh=… обходить двохвилинний кеш.
  const trainReport = [];
  const trainPlanned = [];
  const quiet = nowMin >= TRAIN_QUIET_FROM || nowMin < TRAIN_QUIET_TO;
  await Promise.all(trainTrips.map(async ({ id, tr, name }) => {
    const item = { id, name, legs: [] };
    trainReport.push(item);
    let j = null;
    try {
      // Власний таймаут: DB буває повільним, а годинник не може чекати
      // вічно (cron-job.org сам обриває виклик за 30 секунд).
      // c13: свій секрет — api/trains.js t5 без квитка чи секрету стану не віддає.
      const r = await fetch(`${origin}/api/trains?trip=${encodeURIComponent(String(id))}&fresh=${Date.now()}`, {
        headers: { "X-Cron-Secret": String(process.env.CRON_SECRET || "") }, signal: AbortSignal.timeout(15000),
      });
      j = await r.json();
    } catch (e) {
      item.error = `api/trains не відповів: ${String((e && e.message) || e).slice(0, 120)}`;
      return;
    }
    if (j && j.gate === true && j.error === "gate") { item.error = "api/trains не впустив годинник — перевір, що CRON_SECRET у Vercel задано"; return; }
    if (!j || j.configured === false) { item.note = "не налаштовано: у Vercel немає DB_CLIENT_ID і DB_API_KEY"; return; }
    if (j.auth === false) {
      item.error = "DB не приймає ключі";
      // Раз на добу кажемо організаторові, що звірка не працює: інакше він
      // думав би, що поїзди просто за розкладом.
      if (!quiet) trainPlanned.push({
        key: `trn-auth:${nowB.date}`, tag: "trains", admin: true, url: goTo(id, "travel"),
        msgs: {
          uk: { title: "Звірка поїздів з DB не працює", body: "DB не приймає ключі. Перевір DB_CLIENT_ID і DB_API_KEY у Vercel та підписку на Timetables." },
          en: { title: "DB train check is not working", body: "DB rejects the keys. Check DB_CLIENT_ID and DB_API_KEY in Vercel and the Timetables subscription." },
          ru: { title: "Сверка поездов с DB не работает", body: "DB не принимает ключи. Проверь DB_CLIENT_ID и DB_API_KEY в Vercel и подписку на Timetables." },
        },
      });
      return;
    }
    if (j.error) item.error = j.error;
    // Зміни розкладу збираємо в одне сповіщення на поїздку (c7). Кожна
    // зміна має власний ключ у журналі: прийде лише раз, а нова зміна
    // тієї ж поїздки — новим сповіщенням.
    const sched = [];
    for (const leg of (j.legs || [])) {
      const issues = trainIssues(leg);
      item.legs.push(`${leg.train || "поїзд"} ${leg.time} ${leg.from}: ${leg.state}${issues.length ? ` [${issues.join(",")}]` : ""}${leg.why ? ` — ${leg.why}` : ""}`);
      const plan = issues.filter(scheduleIssue);
      const live = issues.filter((i) => !scheduleIssue(i));
      if (plan.length) sched.push({ leg, issues: plan, key: `trs:${id}:${tr.date}:${hashKey(leg.key)}:${[...plan].sort().join(",")}` });
      if (live.length === 0) continue;
      if (quiet) { item.legs.push("  ↳ тиша 23:00–05:00 — надішлемо зранку"); continue; }
      // Окремий тег для кожного поїзда: два сповіщення поспіль не
      // заміщають одне одного на екрані телефона. Дата в ключі — щоб після
      // перенесення поїздки на інший день та сама зміна знову дійшла.
      trainPlanned.push({
        key: `trn:${id}:${tr.date}:${hashKey(leg.key)}:${[...live].sort().join(",")}`,
        tag: `trains-${id}-${hashKey(leg.key)}`, admin: true, url: goTo(id, "travel"),
        msgs: buildTrainMsg(tr, leg, live),
      });
    }
    for (const t of (j.transfers || [])) {
      item.legs.push(`пересадка ${t.at}: прибуття ${t.arr}, відправлення ${t.dep} — не встигнути`);
      sched.push({ transfer: t, key: `trs:${id}:${tr.date}:${hashKey(t.key)}:miss${String(t.arr).replace(":", "")}-${String(t.dep).replace(":", "")}` });
    }
    if (sched.length === 0) return;
    if (quiet) { item.legs.push("  ↳ зміни в розкладі — тиша 23:00–05:00, надішлемо зранку"); return; }
    trainPlanned.push({
      key: `trs:${id}:${tr.date}`, items: sched, tag: `trains-${id}-plan`, admin: true, url: goTo(id, "travel"),
      build: (fresh) => buildScheduleMsg(tr, fresh),
    });
  }));

  if (debug) {
    res.status(200).json({
      version: "c17",
      berlin: nowText,
      window: "від моменту й пізніше",
      trips: report,
      planned: ordered.concat(trainPlanned).map((p) => p.job ? (p.key.startsWith("album:") ? `${p.key} → дія: альбом «${albumName(trips.find((x) => p.key.startsWith(`album:${x.id}:`))?.data || {})}»` : `${p.key} → дія: ${p.title || p.key}`)
        : `${p.key}${p.items ? ` [змін: ${p.items.length}]` : ""} → ${p.url}${p.prepare ? " (або в альбом поїздки)" : ""}${p.admin ? " (лише організаторові)" : ""} · тег ${p.tag}`),
      meetBefore: `нагадування про збір — за ${MEET_BEFORE / 60} год`,
      schedulePreview: trainPlanned.filter((p) => p.items).map((p) => p.build(p.items).uk),
      trains: trainReport,
      pulse: beat,
      auto: AC ? { cfg: AC, notes: autoNotes } : autoNotes,
      note: "РЕЖИМ ЗВІТУ — нічого не надіслано",
    });
    return;
  }

  await deliver(trainPlanned);

  // Вхід через Telegram (v146): чи учасники ще в групі. Звіряє api/tg.js
  // невеликими порціями; хто вийшов — без доступу й без сповіщень. Наприкінці
  // і з власним таймаутом: сповіщення важливіші.
  // Раз на годину (перший виклик години) і не довше 6 с: cron-job.org
  // обриває виклик на 30-й секунді, а звірка поїздів уже могла забрати 15.
  let telegram = "не звірялось — лише в першу чверть години";
  if (nowB.minute < 15) try {
    const r = await fetch(`${origin}/api/tg`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sweep", secret: process.env.CRON_SECRET }),
      signal: AbortSignal.timeout(6000),
    });
    const j = await r.json().catch(() => null);
    telegram = !j ? `api/tg відповів ${r.status}` : j.gate === false ? "вхід через Telegram вимкнено"
      : j.error ? `помилка: ${String(j.error).slice(0, 120)}` : `звірено ${j.checked || 0}, вийшли ${j.left || 0}, без відповіді ${j.errors || 0}`;
  } catch (e) {
    telegram = r404(e) ? "api/tg ще немає" : `не відповів: ${String((e && e.message) || e).slice(0, 80)}`;
  }

  res.status(200).json({
    version: "c17", berlin: nowText, pulse: beat, planned: planned.length + trainPlanned.length, sent, skipped, auto: autoNotes,
    journal: journalOk === null ? "нічого не надсилалось" : journalOk ? "записано" : "не пишеться — виконай supabase-v140.sql",
    trains: trainReport, telegram,
  });
}
