// ═══ Tropa Club · api/auto.js · ВЕРСІЯ a12 ═══
// a12 (v185) — ТЕКСТ ПОЯСНЕННЯ ВІД АНДРІЯ (28.12): «Гілка «Анонси/звіти/інфо» групи
//   Tropa Club — лише для читання 🙂. Усі повідомлення/питання/коментарі пиши в гілку
//   «Чат».» (для «Календар/розклад» — так само, зі своєю назвою). Якщо в повідомленні
//   людини був текст (чи підпис під фото), далі рядок «Твоє повідомлення — щоб не
//   писати заново, просто скопіюй його:», а сам текст — ОКРЕМИМ повідомленням, як є
//   (з жирним, курсивом, посиланнями), щоб його можна було утримати → «Копіювати».
// a11 (v184) — ПОЯСНЕННЯ ОДРАЗУ ПІСЛЯ ВИДАЛЕННЯ. Андрій (28.12): бот має писати
//   людині не «раз на 12 годин», а одразу після того, як видалив повідомлення, —
//   «тільки один раз, більше не треба. Або кожен раз одразу після кожної спроби».
//   Тепер це перемикач roDm: "each" (за замовчуванням) — після кожного видалення
//   (і після зміненого старого повідомлення теж), "once" — лише вперше (запам'ятовуємо
//   лише ті пояснення, що дійшли, — не дійшло, спробуємо наступного разу). Текст:
//   «Ви написали не в ту гілку…» + копія тексту людини, щоб не набирати заново.
// a10 (v183) — НА ПЕРЕВІРКУ ОДРАЗУ Й ГІЛКИ ЛИШЕ ДЛЯ ЧИТАННЯ.
//   • ppReview (ppReview, увімкнено): щойно в теці з'являється нова версія —
//     готовий пост чи варіанти картинок, — годинник (за ≤5 хв) надсилає її
//     власникові групи в чат з ботом, о будь-якій порі. Під постом —
//     «✅ Затвердити» (ppa:), «✏️ Змінити текст» (ppe:), «🔁 Переробити»
//     (ppr: → відповідь з тим, що змінити → st.rework) і «Готові пости».
//     Затвердив тут — одразу закриваємо перевірку й (у «Публікую сам»)
//     шлемо готовий пост для пересилання. Push «нові пости» за тією самою
//     версією вже не дублюємо. Уночі (22:00–08:00) — без звуку. Переслав пост
//     просто з перевірки — бот теж упізнає його (відбитки фото). Стан —
//     tg_settings «auto_pprv»; у застосунку — рядок «📨 … у вашому чаті з ботом».
//   • «Публікую сам»: час виходу вже минув (звіт затвердили після 21:00) —
//     інструкція «надішліть одразу», а не «запланувати» на минулий час.
//   • Поки пост у черзі Claude (claude_*), теку на Диску переглядаємо щоразу
//     (раз на 5 хв), а не раз на 15 хв, — нова версія швидше йде на перевірку.
//     Саме завдання «готові пости» з 27.12 запускається щогодини.
//   • roGuard (roOn, увімкнено): у гілках анонсів і календаря бот видаляє
//     повідомлення учасників (не власника, не адміністраторів, не від імені
//     групи, не ботів, не службові) і раз на 12 год пояснює людині в
//     особистих. Потрібне право «Видаляти повідомлення» (botRights.canDelete).
//     Лічильник і помилка — tg_settings «auto_ro» (op get → ro).
// a9 (v178) — «ПУБЛІКУЮ САМ» (ppManual, увімкнено за замовчуванням). Пост бота
//   людина рідним редактором Telegram змінити не може — лише своє
//   повідомлення. Тому бот більше не публікує сам: щойно пост затверджено,
//   він надсилає організаторові в чат з ботом ГОТОВИЙ ПОСТ (без кнопки —
//   посилання «Записатися» останнім рядком тексту) й коротку інструкцію:
//   переслати в гілку зі «Сховати ім'я відправника» як заплановане. Тоді пост —
//   його повідомлення: правиться рідним редактором і в «Запланованих», і після.
//   Коли пост з'являється в гілці (від організатора, те саме фото —
//   file_unique_id), бот позначає його опублікованим (#примітка відповідає
//   на нього), над копією — «✅ вийшов». Переслано з іменем бота — бот
//   попереджає (такий пост змінити не можна). Правки організатора в групі —
//   у _plan.json → style (Claude вчиться). Не з'явився за 15 хв після часу —
//   нагадування. «Вже опубліковано» в застосунку — позначити вручну.
// a7 (v176) — ПРАВКА ТЕКСТУ ПРЯМО В TELEGRAM. Повідомлення бота людина в
//   Telegram змінити не може (ні в групі, ні в чаті з ботом), тому правка —
//   відповіддю: під копією поста кнопка «✏️ Змінити текст» — бот надсилає
//   теперішній текст (з відкритою відповіддю); організатор копіює його,
//   виправляє як звичайне повідомлення (жирний, курсив, цитата, посилання
//   зберігаються) і надсилає. Так само — просто відповідь на копію, а ще
//   правка вже надісланої відповіді. Бот переводить форматування Telegram у
//   нашу розмітку (tgToMd) і міняє текст: до публікації — той, що вийде (і
//   копію), після — пост у групі. Відповідає лише власникові групи. Зв'язок
//   «повідомлення з текстом → пост» — tg_settings «auto_ppask».
// a6 (v175) — ЗАТВЕРДЖЕНЕ — ОДРАЗУ В TELEGRAM, ПРАВКИ ПІСЛЯ ПУБЛІКАЦІЇ.
//   • Ставити пости в «Заплановані повідомлення» Telegram бот не може (у Bot
//     API такого немає — лише у звичайних акаунтів). Тому щойно організатор
//     затвердив пост, годинник (за ≤5 хв) надсилає йому в приватний чат з
//     ботом точну копію: картинка, текст, кнопка й рядок «вийде … у гілці …».
//     Кому — власникові групи (getChatAdministrators → creator). Правка тексту
//     в застосунку оновлює копію; скасував затвердження — копія зникає; пост
//     вийшов — над копією «✅ Вийшов у групі». Вимикається: «Копія мені в
//     Telegram» (ppCopy). Копії — tg_settings «auto_ppk».
//   • «Редагувати текст» для вже опублікованого поста: у групі пост бота може
//     змінити лише бот — він і змінює (підпис під фото чи друге повідомлення),
//     кнопка лишається.
//   • _plan.json → style: мій текст і остаточний текст організатора для
//     останніх постів, де він правив, і що вже виходило в групі — щоб мої
//     сесії писали щоразу інакше, з тією самою будовою й посилом.
// a5 (v172) — «Інші варіанти» з коментарем на етапі варіантів — черга Claude.
// a4 (v171) — «ЗАПИС ПРОДОВЖЕНО». Організатор переніс дедлайн на пізніше, коли
//   запис уже відкритий, — годинник (c20) помічає це за 5 хвилин і:
//   • відповідає на анонс #приміткою «Запис до групи продовжено до суботи,
//     09.01, 22:00 ⏳» (з 08:00 до 22:00);
//   • виправляє дату дедлайну у своєму анонсі (готовий пост чи текст v168);
//   • надсилає «Запис продовжено» тим, хто ще не записаний (з 07:00 до 22:00);
//   • за новим дедлайном знову надсилає «Набір завершено».
//   Відомі дедлайни поїздок — tg_settings «auto_dl».
// a3 (v170) — #примітка і #нагадування: бот сам відповідає на анонс у гілці
//   анонсів (тексти організатора з його PDF). #примітка — «Нас вже N, а це
//   означає що поїздка 100% відбудеться 🎉», коли підтверджених стало не менше
//   мінімуму (не раніше ніж через 2 дні після анонсу, з 10:00 до 21:00).
//   #нагадування — напередодні дедлайну о 18:00: «Завтра о 22:00 набір до
//   групи закривається…» + рядок-заклик (його пише Claude разом з анонсом,
//   поле remind; немає — типовий за видом поїздки). Анонс бот не публікував
//   (виклали вручну) — окреме повідомлення з назвою й датою поїздки.
// a2 (v169) — ГОТОВІ ПОСТИ. Анонс, «Цікаві факти», звіт після поїздки й
//   календар місяця готує Claude (картинка в Canva + текст у стилі
//   організатора) і кладе в теку «Готові пости» на Диску. Організатор у
//   застосунку обирає картинку, затверджує чи просить переробити; бот
//   публікує затверджене в свій час (див. розділ «ГОТОВІ ПОСТИ» нижче).
//   Звіт о 21:00 замінив «Дякуємо + альбом»; текстовий розклад тепер
//   вимкнений за замовчуванням (його замінює календар-картинка).
//   Нове сповіщення «Ще можна записатися» (понеділок тижня поїздки) і
//   «Поспішіть!» — лише тим, хто ще не записаний (bookedEndpoints).
// a1 (v168) — АВТОМАТИЗАЦІЇ. Шість речей, які раніше організатор робив руками:
//   1. Бот сам веде групу: у понеділок о 18:00 (разом зі сповіщенням
//      «Відкрито запис») публікує в гілці анонсів збережений текст
//      оголошення з кнопкою «Записатися»; у гілці «Календар/розклад» тримає
//      одне закріплене повідомлення зі списком найближчих поїздок і сам його
//      оновлює; о 20:00 у день поїздки — «Дякуємо + альбом».
//   2. Мінімум учасників: за 2 дні до поїздки (о 18:00), якщо підтверджених
//      менше мінімуму (3), — сповіщення організаторові «Скасувати чи
//      залишити?».
//   3. Черга очікування: коли місць немає, людина стає в чергу; звільнилось
//      місце — перший у черзі записується сам (заявка — на підтвердження, як
//      звичайна) і отримує сповіщення.
//   4. Тижневий звіт: щонеділі о 19:00 — одне сповіщення організаторові.
//   5. Відгуки: наступного дня після поїздки об 11:00 — «Як вам поїздка?»
//      учасникам; оцінки й коментарі бачить організатор.
//   6. Резервна копія: щонеділі вночі — поїздки, записи, черга й відгуки
//      одним файлом на Google Диск організатора (через «міст», b7).
//
// Модулем користуються api/tg.js (кнопки організатора й дії учасників) і
// api/push-cron.js (усе, що за розкладом) — так само, як api/trains.js
// користується api/tg.js. Сама адреса <сайт>/api/auto лише показує, чи все
// налаштовано (без жодних секретів). Серверних функцій тепер 11 з 12
// дозволених на тарифі Hobby (api/db.js не використовується — його можна
// видалити з GitHub, тоді буде 10).
//
// Налаштування — у таблиці tg_settings (з supabase-v154.sql), ключ «auto».
// Черга й відгуки — таблиці trip_waitlist і trip_feedback (supabase-v168.sql).
// Телефони напряму ці таблиці не читають: лише сервер, службовим ключем.
// ═══════════════════════════════════════════════════════════════════

export const AUTO_VERSION = "a12";
const TZ = "Europe/Berlin";
const TG = "https://api.telegram.org";

// Типові налаштування: усе ввімкнено, але бот нічого не публікує, доки
// організатор не вкаже гілки (посилання на гілку групи).
export const AUTO_DEFAULTS = Object.freeze({
  annOn: true, annTopic: 0, annLink: "",       // анонс у гілці анонсів у пн о 18:00
  thanksOn: false,                             // v168 «Дякуємо + альбом» — з v169 замість нього звіт (ppZvit)
  schedOn: false, schedTopic: 0, schedLink: "",// текстовий розклад у гілці «Календар/розклад» (з v169 — календар-картинка)
  ppOn: true,                                  // v169: готові пости від Claude (затвердження й публікація)
  ppAnons: true, ppFakty: true, ppZvit: true, ppKal: true,
  ppCopy: true,                                // a6: копія затвердженого поста організаторові в чат з ботом
  ppManual: true,                              // a9: «Публікую сам» — бот не публікує, шле готовий пост для пересилання
  ppReview: true,                              // a10: нова версія поста — одразу організаторові в Telegram на перевірку
  roOn: true,                                  // a10: гілки анонсів і календаря — лише для читання (повідомлення учасників бот видаляє)
  roDm: "each",                                // a11: пояснення в особистих — "each" після кожного видалення, "once" лише вперше
  remindOn: true,                            // v174: субота першого тижня запису, 18:00 — «Ще можна записатися»
  noteOn: true,                                // v170: #примітка «поїздка 100% відбудеться» — відповідь на анонс
  lastCallOn: true,                            // v170: #нагадування напередодні дедлайну о 18:00 — відповідь на анонс
  extOn: true,                                 // v171: дедлайн перенесли на пізніше — #примітка, дата в анонсі, push
  minOn: true, minPeople: 3, minHour: 18,      // мінімум учасників — за 2 дні до поїздки
  wlOn: true,                                  // черга очікування
  weekOn: true,                                // тижневий звіт щонеділі о 19:00
  fbOn: true,                                  // відгук наступного дня об 11:00
  backupOn: true,                              // резервна копія щонеділі вночі
});
const MIN_DAYS_BEFORE = 2;      // мінімум перевіряємо за стільки днів до поїздки
const WEEK_HOUR = 19;           // тижневий звіт — неділя, 19:00
const FB_HOUR = 11;             // прохання про відгук — наступного дня, 11:00
const FB_DAYS = 3;              // ...і не пізніше, ніж за 3 дні після поїздки
const FB_ACCEPT_DAYS = 30;      // відгук приймаємо 30 днів після поїздки
const BACKUP_HOUR = 3;          // резервна копія — неділя, з 03:00
const SCHED_MAX = 12;           // скільки поїздок у закріпленому розкладі
const SCHED_RETRY_MIN = 30;     // після помилки розклад пробуємо знову не раніше ніж за 30 хв

// ── Оточення й база ─────────────────────────────────────────────────
export const autoEnv = () => ({
  url: process.env.SUPABASE_URL, svc: process.env.SUPABASE_SERVICE_ROLE_KEY, anon: process.env.SUPABASE_ANON_KEY,
  bot: String(process.env.TELEGRAM_BOT_TOKEN || "").trim(),
  group: String(process.env.TELEGRAM_GROUP || "").trim() || "@tropa_club",
});
const APP_HOST = () => String(process.env.VERCEL_PROJECT_PRODUCTION_URL || "tropa-club.vercel.app").replace(/^https?:\/\//, "").replace(/\/+$/, "");
export const appUrl = (path = "/") => `https://${APP_HOST()}${path}`;
const enc = encodeURIComponent;
const nowIso = () => new Date().toISOString();
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").replace(/[ \t]+/g, " ").trim().slice(0, n);
const oneLine = (v, n) => clean(v, n).replace(/\s+/g, " ");

async function db(E, method, path, body, extra, ms = 8000) {
  if (!E.url || !E.svc) throw Object.assign(new Error("у Vercel немає SUPABASE_URL чи SUPABASE_SERVICE_ROLE_KEY"), { status: 0 });
  const r = await fetch(`${E.url}/rest/v1/${path}`, {
    method,
    headers: { apikey: E.svc, Authorization: `Bearer ${E.svc}`, "Content-Type": "application/json", ...(extra || {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(ms),
  });
  const txt = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${path.split("?")[0]}: ${r.status} ${txt.slice(0, 160)}`), { status: r.status, body: txt });
  return txt ? JSON.parse(txt) : null;
}
// Функція бази. key — яким ключем (за замовчуванням службовим).
async function rpc(E, fn, body, key) {
  const k = key || E.svc;
  const r = await fetch(`${E.url}/rest/v1/rpc/${fn}`, {
    method: "POST", headers: { apikey: k, Authorization: `Bearer ${k}`, "Content-Type": "application/json" },
    body: JSON.stringify(body || {}), signal: AbortSignal.timeout(8000),
  });
  const txt = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${fn}: ${r.status} ${txt.slice(0, 200)}`), { status: r.status, body: txt });
  return txt ? JSON.parse(txt) : null;
}
// Функція бази може віддати один рядок і як об'єкт, і як масив з одного.
const one = (v) => (Array.isArray(v) ? v[0] || null : v);
export const pinOk = async (E, pin) => Boolean(pin) && (await rpc(E, "check_pin", { pin: String(pin) }).catch(() => null)) === true;
// Журнал push_log: ключ можна зайняти лише раз (той самий, що в годинника).
const claimKey = (E, key) => rpc(E, "push_log_claim", { p_key: key }, E.anon || E.svc).then((v) => v === true);
const releaseKey = (E, key) => rpc(E, "push_log_release_srv", { p_key: key });
// Таблиці v168 ще немає: база каже «не знайдено» (PGRST205 / 42P01).
export const missingTable = (e) => Boolean(e) && (e.status === 404 || e.status === 400)
  && /"code"\s*:\s*"(PGRST205|42P01|PGRST204|42703)"/.test(String(e.body || ""));
const SQL_HINT = "виконай supabase-v168.sql (Supabase → SQL Editor → New query → вставити файл → Run)";

// ── Час ─────────────────────────────────────────────────────────────
export function berlinParts(d = new Date()) {
  const p = {};
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(d).forEach((x) => { p[x.type] = x.value; });
  const hour = Number(p.hour) % 24;
  return { date: `${p.year}-${p.month}-${p.day}`, hour, minute: Number(p.minute), min: hour * 60 + Number(p.minute) };
}
export const addDays = (iso, n) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const daysBetween = (a, b) => Math.round((new Date(`${String(b).slice(0, 10)}T12:00:00Z`) - new Date(`${String(a).slice(0, 10)}T12:00:00Z`)) / 86400000);
const dowOf = (iso) => new Date(`${String(iso).slice(0, 10)}T12:00:00Z`).getUTCDay();
const WD_SHORT = { uk: ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"] };
const WD_LONG = {
  uk: ["Неділя", "Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ru: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"],
};
// «Сб, 27.12»
export const dayShort = (iso, lang = "uk") => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${(WD_SHORT[lang] || WD_SHORT.uk)[dowOf(iso)]}, ${m[3]}.${m[2]}` : ""; };
// «Субота, 27.12.26» — як у решті сповіщень.
const whenOf = (tr, lang) => { const m = String((tr && tr.date) || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${(WD_LONG[lang] || WD_LONG.uk)[dowOf(m[0])]}, ${m[3]}.${m[2]}.${m[1].slice(2)}` : ""; };
const tx = (v, lang) => { if (v == null) return ""; if (typeof v === "string") return v; return v[lang] || v.uk || v.en || v.ru || ""; };
const titleOf = (tr, lang = "uk") => oneLine(tx(tr && tr.title, lang), 120) || "Поїздка";
const langOf = (v) => { const l = String(v || "uk").slice(0, 2).toLowerCase(); return l === "en" || l === "de" ? "en" : l === "ru" ? "ru" : "uk"; };

// День відкриття запису — понеділок «за два тижні» (той самий, що openDayOf
// у push-cron.js, bookingOpenDay у tg.js і App.jsx). Міняти всі разом.
export function openDayOf(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "";
  const dow = dowOf(m[0]);
  return addDays(m[0], -((dow === 1 ? 7 : (dow + 6) % 7) + 7));
}
// Стан поїздки за годинником — так само, як autoStatus у застосунку:
// soon (запис ще не почався), open, closed (дедлайн минув), today, past,
// а ще ручні cancelled / postponed і службові draft / archived.
export function tripPhase(tr, nowB) {
  if (!tr) return "none";
  if (tr.draft === true) return "draft";
  if (tr.archived === true) return "archived";
  if (tr.status === "cancelled") return "cancelled";
  if (tr.status === "postponed") return "postponed";
  const date = String(tr.date || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "nodate";
  if (nowB.date > date) return "past";
  if (nowB.date === date) return "today";
  const od = openDayOf(date);
  if (od && (nowB.date < od || (nowB.date === od && nowB.min < 18 * 60))) return "soon";
  const dm = String(tr.deadline || "").match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/);
  if (dm && (nowB.date > dm[1] || (nowB.date === dm[1] && nowB.min >= Number(dm[2]) * 60 + Number(dm[3])))) return "closed";
  return "open";
}
const published = (tr) => tr && tr.draft !== true && tr.archived !== true;

// ── Налаштування (tg_settings) ──────────────────────────────────────
const KV_KEYS = ["auto", "auto_sched", "auto_backup", "auto_week", "auto_dl"];
const parseJson = (s, d) => { try { const v = JSON.parse(String(s || "")); return v && typeof v === "object" ? v : d; } catch { return d; } };
const intIn = (v, a, b, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= a && n <= b ? n : d; };
export function normCfg(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const b = (k) => (typeof r[k] === "boolean" ? r[k] : AUTO_DEFAULTS[k]);
  return {
    annOn: b("annOn"), annTopic: intIn(r.annTopic, 0, 2147483647, 0), annLink: clean(r.annLink, 200),
    thanksOn: b("thanksOn"),
    ppOn: b("ppOn"), ppAnons: b("ppAnons"), ppFakty: b("ppFakty"), ppZvit: b("ppZvit"), ppKal: b("ppKal"), ppCopy: b("ppCopy"), ppManual: b("ppManual"), ppReview: b("ppReview"), roOn: b("roOn"), roDm: r.roDm === "once" ? "once" : "each", remindOn: b("remindOn"), noteOn: b("noteOn"), lastCallOn: b("lastCallOn"), extOn: b("extOn"),
    schedOn: b("schedOn"), schedTopic: intIn(r.schedTopic, 0, 2147483647, 0), schedLink: clean(r.schedLink, 200),
    minOn: b("minOn"), minPeople: intIn(r.minPeople, 1, 50, AUTO_DEFAULTS.minPeople), minHour: intIn(r.minHour, 6, 22, AUTO_DEFAULTS.minHour),
    wlOn: b("wlOn"), weekOn: b("weekOn"), fbOn: b("fbOn"), backupOn: b("backupOn"),
  };
}
// Усе з tg_settings, що стосується автоматизацій: { cfg, stored, sched, backup, week, posts, error }.
export async function loadAuto(E, withPosts = false) {
  const out = { cfg: normCfg(null), stored: false, sched: {}, backup: {}, week: {}, posts: {}, ends: {}, dl: {}, error: "" };
  try {
    const keys = withPosts ? "or=(key.in.(auto,auto_sched,auto_backup,auto_week,auto_dl),key.like.auto_post*,key.like.auto_end*)" : `key=in.(${KV_KEYS.join(",")})`;
    const rows = (await db(E, "GET", `tg_settings?${keys}&select=key,value,updated_at`)) || [];
    for (const x of rows) {
      if (x.key === "auto") { out.cfg = normCfg(parseJson(x.value, {})); out.stored = true; }
      else if (x.key === "auto_sched") out.sched = parseJson(x.value, {});
      else if (x.key === "auto_backup") out.backup = parseJson(x.value, {});
      else if (x.key === "auto_week") out.week = parseJson(x.value, {});
      else if (x.key === "auto_dl") out.dl = parseJson(x.value, {});
      else if (x.key.startsWith("auto_post:")) out.posts[x.key.slice(10)] = parseJson(x.value, {});
      else if (x.key.startsWith("auto_end:")) out.ends[x.key.slice(9)] = parseJson(x.value, {});
    }
  } catch (e) {
    out.error = missingTable(e) ? "у базі немає таблиці tg_settings — виконай supabase-v168.sql" : `база не відповіла: ${String(e.message).slice(0, 100)}`;
  }
  return out;
}
async function putKV(E, key, value) {
  await db(E, "POST", "tg_settings?on_conflict=key", [{ key, value: typeof value === "string" ? value : JSON.stringify(value), updated_at: nowIso() }],
    { Prefer: "resolution=merge-duplicates,return=minimal" });
}
export async function saveCfg(E, cur, patch) {
  const next = normCfg({ ...(cur || {}), ...(patch || {}) });
  await putKV(E, "auto", next);
  PP_GC = { at: 0 };   // a10: гілки й «лише для читання» — одразу за новими налаштуваннями
  return next;
}

// ── Поїздки й місця ─────────────────────────────────────────────────
export async function loadTrips(E) {
  const rows = (await db(E, "GET", "trips?select=id,data")) || [];
  return rows.filter((r) => r && r.data && typeof r.data === "object").map((r) => ({ id: String(r.id), tr: r.data }));
}
async function loadTrip(E, id) {
  const rows = (await db(E, "GET", `trips?id=eq.${enc(id)}&select=id,data`)) || [];
  return rows[0] && rows[0].data ? rows[0].data : null;
}
export async function loadTaken(E) {
  const out = {};
  for (const c of ((await rpc(E, "booked_counts", {})) || [])) out[String(c.trip_id)] = Number(c.taken) || 0;
  return out;
}
// Записи поїздки (службовим ключем). Таблицю «bookings» застосунок напряму
// не читає, тож назви стовпців беремо з самих рядків: номер — id, поїздка —
// trip_id (запасні варіанти — tripId, trip). Не вийшло — порожньо.
const tripOfRow = (b) => String(b.trip_id != null ? b.trip_id : b.tripId != null ? b.tripId : b.trip != null ? b.trip : "");
export async function tripBookings(E, tripId) {
  try { return (await db(E, "GET", `bookings?trip_id=eq.${enc(tripId)}&select=*&limit=1000`)) || []; }
  catch (e) {
    if (e.status !== 400) throw e;
    const all = (await db(E, "GET", "bookings?select=*&limit=3000")) || [];
    return all.filter((b) => tripOfRow(b) === String(tripId));
  }
}
const isConfirmed = (st) => !["pending", "declined", "cancelled", "canceled", "rejected"].includes(String(st || ""));

// ── Сповіщення ──────────────────────────────────────────────────────
// Через api/push (той самий шлях, що й годинник). Адресні сповіщення —
// режим target (p9): старий push.js (p8) такого не знає й відповідає «no
// title», а не розсилає всім.
export async function pushSend(origin, { msgs, url, tag, onlyAdmin, endpoints }) {
  const target = Array.isArray(endpoints);
  if (target && endpoints.length === 0) return { ok: true, sent: 0, failed: 0, note: "немає кому — сповіщення на телефонах не ввімкнені" };
  const body = target
    ? { secret: process.env.PUSH_SECRET, target: { endpoints: endpoints.slice(0, 300), msgs, url: url || "/", tag: tag || "tropa" } }
    : { secret: process.env.PUSH_SECRET, msgs, url: url || "/", tag: tag || "tropa", onlyAdmin: Boolean(onlyAdmin) };
  let r;
  try {
    r = await fetch(`${origin}/api/push`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000) });
  } catch (e) { return { ok: false, unknown: true, sent: 0, failed: 0, note: `сервер надсилання не відповів (${String((e && e.message) || e).slice(0, 80)})` }; }
  let j = null;
  try { j = await r.json(); } catch { /* не JSON */ }
  if (target && r.ok && !(j && j.targeted)) return { ok: false, sent: 0, failed: 0, note: "на сервері старий api/push.js — завантаж новий (p9)" };
  if (target && j && j.error === "no title") return { ok: false, sent: 0, failed: 0, note: "на сервері старий api/push.js — завантаж новий (p9)" };
  if (!r.ok && j && j.error) return { ok: false, sent: 0, failed: 0, note: `сервер надсилання: ${String(j.error).slice(0, 100)}` };
  if (!r.ok) return { ok: false, unknown: true, sent: 0, failed: 0, note: `сервер надсилання: помилка ${r.status}` };
  const sent = Number(j && j.sent) || 0, failed = Number(j && j.failed) || 0;
  if (sent === 0 && failed > 0) return { ok: false, sent, failed, note: "жоден телефон не прийняв" };
  return { ok: true, sent, failed, note: j && j.note === "no subscribers" ? "жодної підписки" : "" };
}
// Сповіщення організаторові один раз на ключ (скажімо, «бот не опублікував
// анонс»): повтори годинника не засипають його однаковими сповіщеннями.
export async function notifyAdminOnce(E, origin, key, msgs, url) {
  let fresh = false;
  try { fresh = await claimKey(E, key); } catch { fresh = false; }
  if (!fresh) return false;
  const r = await pushSend(origin, { msgs, url: url || "/", tag: "auto-fail", onlyAdmin: true });
  return r.ok;
}
export const POST_FAIL_MSG = (tr, why, what = "анонс") => ({
  uk: { title: `Бот не опублікував ${what}`, body: `${titleOf(tr, "uk")}: ${why}. Опублікуй вручну або перевір «Автоматизації» в застосунку.` },
  en: { title: `The bot couldn't post the ${what === "анонс" ? "announcement" : "message"}`, body: `${titleOf(tr, "en")}: ${why}. Post it by hand or check “Automations” in the app.` },
  ru: { title: `Бот не опубликовал ${what === "анонс" ? "анонс" : "сообщение"}`, body: `${titleOf(tr, "ru")}: ${why}. Опубликуй вручную или проверь «Автоматизации» в приложении.` },
});
// Телефони людини в Telegram (прив'язані при вході, tg_devices).
async function endpointsOfUid(E, uid) {
  try { return ((await db(E, "GET", `tg_devices?uid=eq.${Number(uid)}&select=endpoint`)) || []).map((x) => x.endpoint).filter(Boolean); }
  catch { return []; }
}

// ── Telegram ────────────────────────────────────────────────────────
export async function tgCall(bot, method, params, ms = 8000) {
  if (!bot) return { ok: false, description: "немає TELEGRAM_BOT_TOKEN у Vercel" };
  let r;
  try {
    r = await fetch(`${TG}/bot${bot}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(params || {}), signal: AbortSignal.timeout(ms) });
  } catch (e) { return { ok: false, net: true, description: String((e && e.message) || e).slice(0, 120) }; }
  let j = null;
  try { j = await r.json(); } catch { j = null; }
  return j || { ok: false, net: true, description: `Telegram відповів ${r.status}` };
}
// Номер гілки з посилання: https://t.me/tropa_club/123 (гілка) чи
// https://t.me/tropa_club/123/456 (повідомлення в гілці) — береться перше
// число; так само t.me/c/1234567890/123/456. Просте число — теж підходить.
export function parseTopic(link) {
  const s = String(link || "").trim();
  if (/^\d{1,10}$/.test(s)) return { thread: Number(s), group: "" };
  const m = s.match(/^(?:https?:\/\/)?(?:www\.)?(?:t|telegram)\.me\/(c\/\d+|[A-Za-z0-9_]{4,})\/(\d{1,10})(?:\/(\d{1,10}))?\/?(?:[?#].*)?$/i);
  if (!m) return null;
  return { thread: Number(m[2]), group: m[1].startsWith("c/") ? "" : `@${m[1]}` };
}
const tgWhy = (j) => {
  const d = String((j && j.description) || "");
  if (j && j.net) return "Telegram не відповідає — спробуй ще раз";
  if (/thread not found|TOPIC_ID_INVALID|message thread/i.test(d)) return "гілку не знайдено — перевір посилання (з цієї групи?)";
  if (/TOPIC_CLOSED/i.test(d)) return "гілка закрита для бота — дай боту право «Керувати гілками»";
  if (/not enough rights|CHAT_ADMIN_REQUIRED|have no rights|CHAT_WRITE_FORBIDDEN/i.test(d)) return "бот не має права писати сюди — зроби його адміністратором групи";
  if (/chat not found/i.test(d)) return "бот не бачить групу — додай його в групу адміністратором";
  if (/bot was kicked|bot is not a member/i.test(d)) return "бота немає в групі — додай його адміністратором";
  if (/Unauthorized/i.test(d)) return "токен бота не приймається — перевір TELEGRAM_BOT_TOKEN";
  return d ? `Telegram: ${d.slice(0, 120)}` : "Telegram не відповів";
};
// Права бота в групі: чи адміністратор, чи може закріплювати й керувати гілками.
export async function botRights(T) {
  const me = await tgCall(T.bot, "getMe", {}, 6000);
  if (!(me && me.ok)) return { ok: false, why: tgWhy(me) };
  const m = await tgCall(T.bot, "getChatMember", { chat_id: T.group, user_id: me.result.id }, 6000);
  const r = m && m.ok ? m.result : null;
  return {
    ok: Boolean(r), why: r ? "" : tgWhy(m), username: me.result.username || "",
    admin: Boolean(r && (r.status === "administrator" || r.status === "creator")),
    canPin: Boolean(r && (r.status === "creator" || r.can_pin_messages === true)),
    canTopics: Boolean(r && (r.status === "creator" || r.can_manage_topics === true)),
    canDelete: Boolean(r && (r.status === "creator" || r.can_delete_messages === true)),   // a10: гілки лише для читання
  };
}
// Перевірка гілки: «друкує…» в ній на кілька секунд — нічого не публікує.
export async function checkTopic(T, link) {
  const p = parseTopic(link);
  if (!p) return { ok: false, why: "це не посилання на гілку — відкрий гілку в Telegram, утримай будь-яке повідомлення в ній → «Копіювати посилання»" };
  if (p.group && T.group.startsWith("@") && p.group.toLowerCase() !== T.group.toLowerCase()) return { ok: false, why: `посилання з іншої групи (${p.group}), а бот працює з ${T.group}` };
  if (p.thread <= 1) return { ok: false, why: "це загальна гілка — потрібна окрема гілка групи" };
  const j = await tgCall(T.bot, "sendChatAction", { chat_id: T.group, message_thread_id: p.thread, action: "typing" }, 6000);
  return j && j.ok ? { ok: true, thread: p.thread } : { ok: false, thread: p.thread, why: tgWhy(j) };
}
const msgLink = (T, thread, msg) => (T.group.startsWith("@") && msg ? `https://t.me/${T.group.slice(1)}/${thread ? `${thread}/` : ""}${msg}` : "");
const tripLink = (id, to) => appUrl(`/?trip=${enc(String(id))}${to ? `&to=${to}` : ""}`);
const NO_PREVIEW = { is_disabled: true };
const tgText = (s) => { const t = String(s || "").replace(/\r\n/g, "\n").trim(); return t.length > 4000 ? `${t.slice(0, 3990).replace(/\s+\S*$/, "")}…` : t; };

// ① Анонс поїздки: збережений організатором текст (tgPost у поїздці) +
//    кнопка «Записатися». Повертає { ok, msg, link, why }.
export function postTextOf(tr) {
  const p = tr && tr.tgPost;
  return p && typeof p === "object" && typeof p.text === "string" ? p.text.trim() : "";
}
export async function postAnnouncement(E, T, cfg, id, tr, by = "cron") {
  const text = postTextOf(tr);
  if (!text) return { ok: false, why: "у поїздки немає збереженого тексту для бота" };
  if (!cfg.annTopic) return { ok: false, why: "не вказано гілку для анонсів" };
  const j = await tgCall(T.bot, "sendMessage", {
    chat_id: T.group, message_thread_id: cfg.annTopic, text: tgText(text), link_preview_options: NO_PREVIEW,
    reply_markup: { inline_keyboard: [[{ text: "✍️ Записатися в застосунку", url: tripLink(id, "booking") }]] },
  });
  if (!(j && j.ok)) return { ok: false, why: tgWhy(j) };
  const msg = j.result && j.result.message_id;
  const rec = { msg, thread: cfg.annTopic, at: nowIso(), by };
  await putKV(E, `auto_post:${id}`, rec).catch(() => {});
  return { ok: true, msg, link: msgLink(T, cfg.annTopic, msg) };
}
// «Дякуємо + альбом» о 20:00 у день поїздки.
export async function postThanks(E, T, cfg, id, tr, albumId) {
  if (!cfg.annTopic) return { ok: false, why: "не вказано гілку для анонсів" };
  const name = titleOf(tr);
  const text = `🙏 Дякуємо всім, хто сьогодні був із нами на поїздці «${name}»!\n\n📸 Діліться фото й відео — у спільному альбомі поїздки в застосунку. Ваші кадри побачать усі учасники.`;
  const url = albumId ? appUrl(`/?trip=${enc(String(id))}&to=album&album=${enc(String(albumId))}`) : tripLink(id, "photos");
  const j = await tgCall(T.bot, "sendMessage", {
    chat_id: T.group, message_thread_id: cfg.annTopic, text, link_preview_options: NO_PREVIEW,
    reply_markup: { inline_keyboard: [[{ text: "📸 Відкрити альбом", url }]] },
  });
  if (!(j && j.ok)) return { ok: false, why: tgWhy(j) };
  await putKV(E, `auto_end:${id}`, { msg: j.result.message_id, at: nowIso() }).catch(() => {});
  return { ok: true, msg: j.result.message_id, link: msgLink(T, cfg.annTopic, j.result.message_id) };
}

// ② Розклад у гілці «Календар/розклад». Одне повідомлення: бот його
//    редагує, коли щось змінилось (нова поїздка, місця, стан запису).
const PLACE_EMOJI = { mountain: "🏔", lake: "🏞", city: "🏰", gorge: "🏞", forest: "🌲", valley: "🌄", river: "🌊", museum: "🏛", waterfall: "💦", bike: "🚲", quest: "🔑", boardgames: "🎲", market: "🎄" };
const hashOf = (s) => { let h = 5381; for (const ch of String(s)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0; return h.toString(36); };
export function scheduleOf(list, taken, wlCount, nowB) {
  const rows = (list || [])
    .filter(({ tr }) => published(tr) && tr.status !== "cancelled" && /^\d{4}-\d{2}-\d{2}/.test(String(tr.date || "")) && String(tr.date).slice(0, 10) >= nowB.date)
    .sort((a, b) => String(a.tr.date).localeCompare(String(b.tr.date)) || titleOf(a.tr).localeCompare(titleOf(b.tr)))
    .slice(0, SCHED_MAX);
  const blocks = [], buttons = [];
  for (const { id, tr } of rows) {
    const date = String(tr.date).slice(0, 10);
    const ph = tripPhase(tr, nowB);
    const spots = Number(tr.spots) || 0, tk = Number(taken[id]) || 0, left = Math.max(0, spots - tk), wl = Number(wlCount[id]) || 0;
    let state;
    if (ph === "postponed") state = `↪️ Перенесено${tr.postponedTo ? ` на ${oneLine(tr.postponedTo, 40)}` : ""}`;
    else if (ph === "today") state = "🥾 Сьогодні!";
    else if (ph === "soon") { const od = openDayOf(date); state = `⏳ Запис — з ${dayShort(od).toLowerCase()} о 18:00`; }
    else if (ph === "closed") state = "🔒 Запис закрито";
    else if (spots > 0 && left <= 0) state = `⛔ Місць немає${wl ? ` · у черзі ${wl}` : ""}`;
    else state = spots > 0 ? `✍️ Запис відкрито · вільно ${left} з ${spots}` : "✍️ Запис відкрито";
    const emoji = PLACE_EMOJI[tr.placeType] || "🥾";
    blocks.push(`${emoji} ${dayShort(date)} · ${titleOf(tr)}\n${state}`);
    buttons.push([{ text: `${emoji} ${date.slice(8, 10)}.${date.slice(5, 7)} · ${titleOf(tr).slice(0, 40)}`, url: tripLink(id) }]);
  }
  const head = "📆 Розклад поїздок Tropa Club";
  const body = blocks.length ? blocks.join("\n\n") : "Нових поїздок поки немає — стежте за анонсами 🙂";
  const tail = blocks.length ? "Натисніть на поїздку нижче — вона відкриється в застосунку." : "";
  buttons.push([{ text: "📲 Усі поїздки в застосунку", url: appUrl("/") }]);
  const core = [head, body, tail].filter(Boolean).join("\n\n");
  return { core, buttons, hash: hashOf(`${core}|${JSON.stringify(buttons)}`), count: rows.length };
}
const stamp = (nowB) => `🕐 Оновлено ${nowB.date.slice(8, 10)}.${nowB.date.slice(5, 7)} о ${String(nowB.hour).padStart(2, "0")}:${String(nowB.minute).padStart(2, "0")}`;
// Оновити розклад, якщо щось змінилось (force — у будь-якому разі).
export async function updateSchedule(E, T, cfg, prev, list, taken, wlCount, nowB, force = false) {
  if (!cfg.schedTopic) return { ok: false, note: "не вказано гілку розкладу" };
  const s = scheduleOf(list, taken, wlCount, nowB);
  const st = prev && typeof prev === "object" ? prev : {};
  const sameTopic = Number(st.thread) === cfg.schedTopic && st.msg;
  if (!force && sameTopic && st.hash === s.hash) return { ok: true, note: "без змін" };
  // Після помилки не смикаємо Telegram кожні 5 хвилин.
  if (!force && st.error && st.hash === s.hash && Date.now() - new Date(st.at || 0).getTime() < SCHED_RETRY_MIN * 60000) return { ok: false, note: `чекаю: ${st.error}` };
  const text = `${s.core}\n\n${stamp(nowB)}`;
  const markup = { inline_keyboard: s.buttons };
  let note = "", msg = sameTopic ? st.msg : 0, pinned = Boolean(sameTopic && st.pinned);
  if (msg) {
    const j = await tgCall(T.bot, "editMessageText", { chat_id: T.group, message_id: msg, text, link_preview_options: NO_PREVIEW, reply_markup: markup });
    const d = String((j && j.description) || "");
    if (j && j.ok) note = "оновлено";
    else if (/not modified/i.test(d)) note = "без змін";
    else if (/not found|MESSAGE_ID_INVALID|can't be edited/i.test(d)) { msg = 0; pinned = false; }
    else {
      const why = tgWhy(j);
      await putKV(E, "auto_sched", { ...st, error: why, at: nowIso(), hash: s.hash }).catch(() => {});
      return { ok: false, note: why };
    }
  }
  if (!msg) {
    const j = await tgCall(T.bot, "sendMessage", { chat_id: T.group, message_thread_id: cfg.schedTopic, text, disable_notification: true, link_preview_options: NO_PREVIEW, reply_markup: markup });
    if (!(j && j.ok)) {
      const why = tgWhy(j);
      await putKV(E, "auto_sched", { ...st, error: why, at: nowIso(), hash: s.hash }).catch(() => {});
      return { ok: false, note: why };
    }
    msg = j.result.message_id;
    const p = await tgCall(T.bot, "pinChatMessage", { chat_id: T.group, message_id: msg, disable_notification: true });
    pinned = Boolean(p && p.ok);
    note = pinned ? "опубліковано й закріплено" : `опубліковано, але не закріплено — ${/rights|ADMIN/i.test(String((p && p.description) || "")) ? "дай боту право «Закріплювати повідомлення»" : tgWhy(p)}`;
  }
  await putKV(E, "auto_sched", { msg, thread: cfg.schedTopic, hash: s.hash, at: nowIso(), pinned, trips: s.count, error: "" }).catch(() => {});
  return { ok: true, note, msg, link: msgLink(T, cfg.schedTopic, msg) };
}

// ── ③ Черга очікування ──────────────────────────────────────────────
// Стани: waiting — у черзі; promoting — саме записується (замок проти
// двох годинників водночас); booked — записано з черги (booking_id/token
// — ключі запису для застосунку людини); left — вийшла сама; removed —
// прибрав організатор; closed — запис закрився, місце так і не звільнилось.
const WL_COLS = "id,trip_id,uid,name,contact,people,show_name,lang,status,booking_id,booking_token,booked_status,note,created_at,updated_at";
export async function wlCounts(E) {
  const out = {};
  try { for (const r of ((await db(E, "GET", "trip_waitlist?status=eq.waiting&select=trip_id")) || [])) out[r.trip_id] = (out[r.trip_id] || 0) + 1; }
  catch { /* таблиці ще немає — черги теж */ }
  return out;
}
async function wlWaiting(E, tripId) {
  return (await db(E, "GET", `trip_waitlist?trip_id=eq.${enc(tripId)}&status=eq.waiting&select=id,uid,people,created_at&order=created_at.asc,id.asc`)) || [];
}
// Що бачить учасник: своє місце в черзі чи запис, зроблений з черги.
export async function wlMe(E, cfg, uid, tripId) {
  const rows = (await db(E, "GET", `trip_waitlist?trip_id=eq.${enc(tripId)}&uid=eq.${Number(uid)}&select=${WL_COLS}&order=created_at.desc&limit=5`)) || [];
  const w = rows.find((r) => r.status === "waiting" || r.status === "promoting");
  const b = rows.find((r) => r.status === "booked" && r.booking_id && r.booking_token);
  const out = { ok: true, on: cfg.wlOn, entry: null, booked: null };
  if (w) {
    const q = await wlWaiting(E, tripId);
    const pos = q.findIndex((x) => Number(x.id) === Number(w.id));
    out.entry = { status: "waiting", position: pos >= 0 ? pos + 1 : 1, total: q.length, name: w.name, contact: w.contact, people: w.people, showName: w.show_name !== false };
  }
  if (b && (!w || new Date(b.updated_at) > new Date(w.created_at))) {
    out.booked = { id: String(b.booking_id), token: String(b.booking_token), status: b.booked_status || "pending", name: b.name, contact: b.contact, people: b.people, showName: b.show_name !== false };
  }
  return out;
}
export async function wlJoin(E, cfg, who, a, nowB = berlinParts()) {
  if (!cfg.wlOn) return { status: 409, j: { error: "черга вимкнена", code: "off" } };
  const tripId = clean(a.tripId, 100);
  const name = oneLine(a.name, 60), contact = oneLine(a.contact, 80);
  const people = intIn(a.people, 1, 6, 0);
  if (!tripId || !name || !people) return { status: 400, j: { error: "вкажіть ім'я", code: "fields" } };
  const tr = await loadTrip(E, tripId);
  const ph = tripPhase(tr, nowB);
  if (!tr || ph === "draft" || ph === "archived" || ph === "none") return { status: 400, j: { error: "поїздки немає", code: "trip" } };
  if (ph === "soon") return { status: 409, j: { error: "запис ще не почався", code: "soon" } };
  if (ph !== "open") return { status: 409, j: { error: "запис закрито", code: "closed" } };
  const spots = Number(tr.spots) || 0;
  const taken = (await loadTaken(E))[tripId] || 0;
  if (spots <= 0 || taken + people <= spots) return { status: 409, j: { error: "місця є — записуйтесь звичайно", code: "free", left: Math.max(0, spots - taken) } };
  const row = { trip_id: tripId, uid: Number(who.uid), name, contact, people, show_name: a.showName !== false, lang: langOf(a.lang), status: "waiting", note: "", updated_at: nowIso() };
  const have = (await db(E, "GET", `trip_waitlist?trip_id=eq.${enc(tripId)}&uid=eq.${Number(who.uid)}&status=in.(waiting,promoting)&select=id`)) || [];
  if (have.length) await db(E, "PATCH", `trip_waitlist?id=eq.${have[0].id}`, { name, contact, people, show_name: row.show_name, lang: row.lang, updated_at: row.updated_at });
  else await db(E, "POST", "trip_waitlist", [row], { Prefer: "return=minimal" });
  return { status: 200, j: await wlMe(E, cfg, who.uid, tripId) };
}
export async function wlLeave(E, cfg, uid, tripId) {
  await db(E, "PATCH", `trip_waitlist?trip_id=eq.${enc(tripId)}&uid=eq.${Number(uid)}&status=eq.waiting`, { status: "left", updated_at: nowIso() });
  return wlMe(E, cfg, uid, tripId);
}
export async function wlList(E, tripId) {
  const rows = (await db(E, "GET", `trip_waitlist?trip_id=eq.${enc(tripId)}&status=neq.left&select=${WL_COLS}&order=created_at.asc,id.asc&limit=200`)) || [];
  let n = 0;
  return rows.map((r) => ({
    id: r.id, name: r.name, contact: r.contact, people: r.people, status: r.status === "promoting" ? "waiting" : r.status,
    position: r.status === "waiting" || r.status === "promoting" ? ++n : 0, bookedStatus: r.booked_status || "", note: r.note || "", at: r.created_at, updated: r.updated_at,
  }));
}
// Перед звичайним записом (api/tg.js, book_trip): черга має перевагу.
// Спершу записуємо з черги, кого можна; якщо хтось і далі чекає — новий
// запис не приймаємо («місць немає»: людина стане в чергу за ними). Місця
// людей, записаних з черги й ще не підтверджених, теж зайняті.
// Повертає { blocked, note }.
export async function wlGate(E, cfg, tripId, origin, people = 1) {
  if (!cfg.wlOn || !tripId) return { blocked: false };
  let waiting = [];
  try { waiting = await wlWaiting(E, tripId); } catch { return { blocked: false }; }
  if (waiting.length) {
    await wlPromote(E, { tripId, origin }).catch(() => []);
    try { waiting = await wlWaiting(E, tripId); } catch { waiting = []; }
    if (waiting.length) return { blocked: true, note: `у черзі ${waiting.length}` };
  }
  let reserved = 0;
  try {
    for (const r of ((await db(E, "GET", `trip_waitlist?trip_id=eq.${enc(tripId)}&status=eq.booked&booked_status=eq.pending&select=people`)) || [])) reserved += Number(r.people) || 1;
  } catch { reserved = 0; }
  if (!reserved) return { blocked: false };
  const tr = await loadTrip(E, tripId).catch(() => null);
  const spots = Number(tr && tr.spots) || 0;
  if (spots <= 0) return { blocked: false };
  const taken = (await loadTaken(E).catch(() => ({})))[tripId] || 0;
  return spots - taken - reserved < (Number(people) || 1) ? { blocked: true, note: `місця тримаються для черги (${reserved})` } : { blocked: false };
}
export async function wlRemove(E, id) {
  await db(E, "PATCH", `trip_waitlist?id=eq.${Number(id)}&status=eq.waiting`, { status: "removed", updated_at: nowIso() });
}
const WL_MSG = {
  pending: {
    uk: (w, n) => ({ title: "Звільнилось місце!", body: `Вас записано з черги на ${w} до ${n}. Заявка чекає підтвердження організатора — повідомимо, щойно він її прийме.` }),
    en: (w, n) => ({ title: "A spot opened up!", body: `You've been signed up from the waiting list for the trip to ${n} on ${w}. The organiser still has to approve it — we'll let you know.` }),
    ru: (w, n) => ({ title: "Освободилось место!", body: `Вас записали из очереди на ${w} до ${n}. Заявка ждёт подтверждения организатора — сообщим, как только он её примет.` }),
  },
  confirmed: {
    uk: (w, n) => ({ title: "Звільнилось місце!", body: `Вас записано з черги на ${w} до ${n}. До зустрічі!` }),
    en: (w, n) => ({ title: "A spot opened up!", body: `You've been signed up from the waiting list for the trip to ${n} on ${w}. See you there!` }),
    ru: (w, n) => ({ title: "Освободилось место!", body: `Вас записали из очереди на ${w} до ${n}. До встречи!` }),
  },
};
const ADMIN_WL_MSG = (who, n, title, w) => ({
  uk: { title: "Заявка з черги", body: `${who}${n > 1 ? ` (${n} особи)` : ""} — з черги на ${w} до ${title}: звільнилось місце. Підтвердіть заявку.` },
  en: { title: "Request from the waiting list", body: `${who}${n > 1 ? ` (${n} people)` : ""} — from the waiting list for ${title} on ${w}: a spot opened up. Please approve.` },
  ru: { title: "Заявка из очереди", body: `${who}${n > 1 ? ` (${n} чел.)` : ""} — из очереди на ${w} до ${title}: освободилось место. Подтвердите заявку.` },
});
const bookErr = (e) => String((e && (e.body || e.message)) || "");
// Звільнились місця — записати першого в черзі, кому вистачає місць. Поки
// заявка, записана з черги, чекає рішення організатора, наступного не
// записуємо: так місце не роздається двом.
// opts: { tripId?, origin, trips?, taken?, nowB? }. Повертає рядки звіту.
export async function wlPromote(E, opts = {}) {
  const nowB = opts.nowB || berlinParts();
  const where = opts.tripId ? `&trip_id=eq.${enc(opts.tripId)}` : "";
  let waiting = [];
  try { waiting = (await db(E, "GET", `trip_waitlist?status=in.(waiting,promoting)${where}&select=${WL_COLS}&order=created_at.asc,id.asc&limit=300`)) || []; }
  catch (e) { return [missingTable(e) ? `черга: ${SQL_HINT}` : `черга: база не відповіла (${String(e.message).slice(0, 80)})`]; }
  // Зависле «записується» (сервер упав на півдорозі) — назад у чергу за 10 хв.
  for (const w of waiting.filter((x) => x.status === "promoting" && Date.now() - new Date(x.updated_at).getTime() > 600000)) {
    await db(E, "PATCH", `trip_waitlist?id=eq.${w.id}&status=eq.promoting`, { status: "waiting", updated_at: nowIso() }).catch(() => {});
    w.status = "waiting";
  }
  waiting = waiting.filter((x) => x.status === "waiting");
  if (!waiting.length) return [];
  const report = [];
  const byTrip = new Map();
  for (const w of waiting) { if (!byTrip.has(w.trip_id)) byTrip.set(w.trip_id, []); byTrip.get(w.trip_id).push(w); }
  const taken = opts.taken || await loadTaken(E);
  const tripMap = new Map((opts.trips || []).map((x) => [String(x.id), x.tr]));
  for (const [tripId, list] of byTrip) {
    const tr = tripMap.get(String(tripId)) || await loadTrip(E, tripId).catch(() => null);
    const ph = tripPhase(tr, nowB);
    if (ph !== "open") {
      // Запис закрився (дедлайн, поїздка минула, скасована) — черга теж.
      if (["closed", "past", "today", "cancelled", "archived", "none"].includes(ph)) {
        await db(E, "PATCH", `trip_waitlist?trip_id=eq.${enc(tripId)}&status=eq.waiting`, { status: "closed", note: `запис закрито (${ph})`, updated_at: nowIso() }).catch(() => {});
        report.push(`черга ${tripId}: закрито (${ph}), людей ${list.length}`);
      }
      continue;
    }
    // Заявка з черги ще чекає рішення організатора?
    let outstanding = false;
    try {
      const pend = (await db(E, "GET", `trip_waitlist?trip_id=eq.${enc(tripId)}&status=eq.booked&booked_status=eq.pending&select=id,booking_id,booking_token`)) || [];
      for (const p of pend) {
        let st = "";
        try { const r = one(await rpc(E, "my_booking", { p_id: String(p.booking_id), p_token: String(p.booking_token) })); st = r ? String(r.status || "confirmed") : "gone"; }
        catch { st = "pending"; }   // база не відповіла — обережно: чекаємо
        if (st === "pending") outstanding = true;
        else await db(E, "PATCH", `trip_waitlist?id=eq.${p.id}`, { booked_status: st, updated_at: nowIso() }).catch(() => {});
      }
    } catch { outstanding = true; }
    if (outstanding) { report.push(`черга ${tripId}: заявка з черги чекає рішення — наступного не записуємо`); continue; }
    const spots = Number(tr.spots) || 0;
    let free = spots - (Number(taken[tripId]) || 0);
    if (spots <= 0 || free <= 0) { report.push(`черга ${tripId}: вільних місць немає (${list.length} у черзі)`); continue; }
    for (const w of list) {
      if (free <= 0) break;
      if (Number(w.people) > free) continue;
      // Замок: лише один сервер записує цю людину.
      const got = await db(E, "PATCH", `trip_waitlist?id=eq.${w.id}&status=eq.waiting`, { status: "promoting", updated_at: nowIso() }, { Prefer: "return=representation" }).catch(() => []);
      if (!Array.isArray(got) || !got.length) continue;
      let rec = null, err = "";
      try { rec = one(await rpc(E, "book_trip", { p_trip_id: String(tripId), p_name: w.name, p_contact: w.contact || "", p_people: Number(w.people) || 1, p_show_name: w.show_name !== false })); }
      catch (e) { err = bookErr(e); }
      if (!rec || !rec.id || !rec.token) {
        const closedNow = /Zapys zakryto/.test(err);
        await db(E, "PATCH", `trip_waitlist?id=eq.${w.id}`, { status: closedNow ? "closed" : "waiting", note: clean(err || "запис не вдався", 200), updated_at: nowIso() }).catch(() => {});
        report.push(`черга ${tripId}: ${w.name} — не записано (${clean(err, 80) || "немає відповіді"})`);
        break;
      }
      const status = String(rec.status || "confirmed");
      await db(E, "PATCH", `trip_waitlist?id=eq.${w.id}`, { status: "booked", booking_id: String(rec.id), booking_token: String(rec.token), booked_status: status, note: "", updated_at: nowIso() }).catch(() => {});
      // Рішення організатора прийде на телефон людини (booking_push).
      const eps = await endpointsOfUid(E, w.uid);
      if (eps[0]) await rpc(E, "booking_link_push", { p_id: String(rec.id), p_token: String(rec.token), p_endpoint: eps[0] }).catch(() => {});
      const lang = langOf(w.lang), title = titleOf(tr, lang);
      const msgs = {};
      for (const l of ["uk", "en", "ru"]) msgs[l] = WL_MSG[status === "pending" ? "pending" : "confirmed"][l](whenOf(tr, l), titleOf(tr, l));
      let pr = { ok: false, note: "без адреси сервера" };
      if (opts.origin) pr = await pushSend(opts.origin, { msgs, url: `/?trip=${enc(String(tripId))}&to=booking`, tag: `wl-${tripId}`, endpoints: eps });
      if (status === "pending" && opts.origin) {
        await pushSend(opts.origin, { msgs: ADMIN_WL_MSG(w.name, Number(w.people) || 1, titleOf(tr), whenOf(tr, "uk")), url: `/?trip=${enc(String(tripId))}&to=manage`, tag: "booking", onlyAdmin: true }).catch(() => {});
      }
      report.push(`черга ${tripId}: ${w.name} — записано (${status}), сповіщення: ${pr.ok ? `телефонів ${pr.sent}` : pr.note} · ${title}`);
      if (status === "pending") break;     // далі — коли організатор вирішить
      free -= Number(w.people) || 1;
      taken[tripId] = (Number(taken[tripId]) || 0) + (Number(w.people) || 1);
    }
  }
  return report;
}

// ── ⑤ Відгуки ───────────────────────────────────────────────────────
// Свій запис людина доводить ключем запису — тим самим, яким правила й
// знімала запис (my_booking). Відгук — один на запис; повторний — виправлення.
async function bookingOf(E, id, token) {
  if (!id || !token) return null;
  try { return one(await rpc(E, "my_booking", { p_id: String(id).slice(0, 80), p_token: String(token).slice(0, 200) })); }
  catch { return null; }
}
function fbWindow(tr, nowB) {
  const date = String((tr && tr.date) || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "nodate";
  if (nowB.date < date || (nowB.date === date && nowB.min < 20 * 60)) return "early";
  if (daysBetween(date, nowB.date) > FB_ACCEPT_DAYS) return "late";
  return "ok";
}
export async function fbMe(E, a) {
  const b = await bookingOf(E, a.bookingId, a.bookingToken);
  if (!b) return { status: 403, j: { error: "запис не знайдено", code: "booking" } };
  const rows = (await db(E, "GET", `trip_feedback?trip_id=eq.${enc(a.tripId)}&booking_id=eq.${enc(String(a.bookingId))}&select=rating,comment,public_ok,updated_at`)) || [];
  return { status: 200, j: { ok: true, feedback: rows[0] ? { rating: rows[0].rating, comment: rows[0].comment, publicOk: rows[0].public_ok, at: rows[0].updated_at } : null } };
}
export async function fbSend(E, cfg, who, a, nowB = berlinParts()) {
  if (!cfg.fbOn) return { status: 409, j: { error: "відгуки вимкнено", code: "off" } };
  const tripId = clean(a.tripId, 100);
  const rating = intIn(a.rating, 1, 5, 0);
  if (!tripId || !rating) return { status: 400, j: { error: "поставте оцінку", code: "rating" } };
  const tr = await loadTrip(E, tripId);
  if (!tr || !published(tr)) return { status: 400, j: { error: "поїздки немає", code: "trip" } };
  const win = fbWindow(tr, nowB);
  if (win !== "ok") return { status: 409, j: { error: win === "early" ? "поїздка ще не завершилась" : "час для відгуку минув", code: win } };
  const b = await bookingOf(E, a.bookingId, a.bookingToken);
  if (!b) return { status: 403, j: { error: "запис не знайдено", code: "booking" } };
  if (b.trip_id != null && String(b.trip_id) !== tripId) return { status: 403, j: { error: "запис з іншої поїздки", code: "booking" } };
  // my_booking не каже, з якої поїздки запис, — звіряємо зі списком записів поїздки.
  if (b.trip_id == null) {
    let ids = null;
    try { ids = new Set((await tripBookings(E, tripId)).map((x) => String(x.id))); } catch { ids = null; }
    if (ids && ids.size && !ids.has(String(a.bookingId))) return { status: 403, j: { error: "запис з іншої поїздки", code: "booking" } };
  }
  if (["declined", "rejected", "cancelled", "canceled"].includes(String(b.status || ""))) return { status: 403, j: { error: "запис не підтверджено", code: "booking" } };
  const row = {
    trip_id: tripId, booking_id: String(a.bookingId).slice(0, 80), uid: who && who.uid ? Number(who.uid) : null,
    name: oneLine(b.name || (who && who.name) || "", 60), rating, comment: clean(a.comment, 1000), public_ok: a.publicOk === true, updated_at: nowIso(),
  };
  await db(E, "POST", "trip_feedback?on_conflict=trip_id,booking_id", [row], { Prefer: "resolution=merge-duplicates,return=minimal" });
  return { status: 200, j: { ok: true } };
}
export async function fbList(E, tripId) {
  const f = tripId ? `trip_id=eq.${enc(tripId)}&` : "";
  const rows = (await db(E, "GET", `trip_feedback?${f}select=trip_id,name,rating,comment,public_ok,created_at,updated_at&order=updated_at.desc&limit=500`)) || [];
  const n = rows.length, avg = n ? rows.reduce((s, r) => s + (Number(r.rating) || 0), 0) / n : 0;
  return { ok: true, count: n, avg: Math.round(avg * 10) / 10, rows: rows.map((r) => ({ tripId: r.trip_id, name: r.name, rating: r.rating, comment: r.comment, publicOk: r.public_ok, at: r.updated_at })) };
}
// Кому надіслати «Як вам поїздка?»: телефони підтверджених учасників
// (прив'язка запису до телефона — booking_push, як для рішення організатора).
export async function fbTargets(E, tripId) {
  const rows = await tripBookings(E, tripId);
  const ids = rows.filter((b) => b && b.id != null && isConfirmed(b.status)).map((b) => String(b.id)).filter((x) => /^[A-Za-z0-9_-]{1,80}$/.test(x));
  if (!ids.length) return { endpoints: [], people: 0 };
  let done = new Set();
  try { done = new Set(((await db(E, "GET", `trip_feedback?trip_id=eq.${enc(tripId)}&select=booking_id`)) || []).map((x) => String(x.booking_id))); } catch { /* */ }
  const want = ids.filter((x) => !done.has(x));
  const eps = new Set();
  for (let i = 0; i < want.length; i += 80) {
    const part = want.slice(i, i + 80);
    for (const r of ((await db(E, "GET", `booking_push?booking_id=in.(${part.join(",")})&select=endpoint`)) || [])) if (r.endpoint) eps.add(r.endpoint);
  }
  return { endpoints: [...eps], people: want.length };
}
// v169: телефони тих, хто вже записаний (будь-яка не скасована заявка) —
// їм не треба «Ще можна записатися» й «Поспішіть!». Не вдалось прочитати —
// порожньо (тоді сповіщення піде всім, як раніше).
export async function bookedEndpoints(E, tripId) {
  try {
    const rows = await tripBookings(E, tripId);
    const ids = rows.filter((b) => b && b.id != null && !["declined", "cancelled", "canceled", "rejected"].includes(String(b.status || ""))).map((b) => String(b.id)).filter((x) => /^[A-Za-z0-9_-]{1,80}$/.test(x));
    const eps = new Set();
    for (let i = 0; i < ids.length; i += 80) {
      const part = ids.slice(i, i + 80);
      for (const r of ((await db(E, "GET", `booking_push?booking_id=in.(${part.join(",")})&select=endpoint`)) || [])) if (r.endpoint) eps.add(r.endpoint);
    }
    return [...eps];
  } catch { return []; }
}
export const FB_MSG = (tr) => {
  const out = {};
  for (const l of ["uk", "en", "ru"]) {
    const n = titleOf(tr, l), w = whenOf(tr, l);
    out[l] = {
      uk: { title: "Як вам поїздка?", body: `${n}, ${w}. Поставте оцінку й напишіть пару слів — так наступні поїздки стануть ще кращими.` },
      en: { title: "How was the trip?", body: `${n}, ${w}. Give it a rating and a few words — it helps make the next trips even better.` },
      ru: { title: "Как вам поездка?", body: `${n}, ${w}. Поставьте оценку и напишите пару слов — так следующие поездки станут ещё лучше.` },
    }[l];
  }
  return out;
};

// ── ② Мінімум учасників ────────────────────────────────────────────
export const MIN_MSG = (tr, taken, min) => {
  const out = {};
  for (const l of ["uk", "en", "ru"]) {
    const n = titleOf(tr, l), w = whenOf(tr, l);
    out[l] = {
      uk: { title: "Мало учасників", body: `${w} ${n}: записалось ${taken} з мінімум ${min}. За правилом поїздку скасовують за 2 дні — скасувати чи залишити?` },
      en: { title: "Too few participants", body: `${n}, ${w}: ${taken} signed up, minimum ${min}. By the rule the trip is cancelled 2 days before — cancel or keep it?` },
      ru: { title: "Мало участников", body: `${w} ${n}: записалось ${taken} из минимум ${min}. По правилу поездку отменяют за 2 дня — отменить или оставить?` },
    }[l];
  }
  return out;
};
export const minDue = (cfg, tr, nowB) => cfg.minOn && daysBetween(nowB.date, String((tr && tr.date) || "").slice(0, 10)) === MIN_DAYS_BEFORE && nowB.min >= cfg.minHour * 60;
export const fbDue = (cfg, tr, nowB) => {
  const d = daysBetween(String((tr && tr.date) || "").slice(0, 10), nowB.date);
  return cfg.fbOn && d >= 1 && d <= FB_DAYS && (d > 1 || nowB.min >= FB_HOUR * 60);
};
export const weekDue = (cfg, nowB) => cfg.weekOn && dowOf(nowB.date) === 0 && nowB.min >= WEEK_HOUR * 60;
export const backupDue = (cfg, nowB) => cfg.backupOn && dowOf(nowB.date) === 0 && nowB.min >= BACKUP_HOUR * 60;

// ── ④ Тижневий звіт ────────────────────────────────────────────────
const plural = (n, one, few, many) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many; };
export async function weekReport(E, au, list, taken, nowB) {
  const cfg = au.cfg;
  const from = addDays(nowB.date, 1), to = addDays(nowB.date, 7);
  let pending = {}, wl = {}, fb = null;
  try { for (const b of ((await db(E, "GET", "bookings?status=eq.pending&select=*&limit=2000")) || [])) { const t = tripOfRow(b); pending[t] = (pending[t] || 0) + 1; } } catch { pending = null; }
  wl = await wlCounts(E);
  try {
    const since = new Date(Date.now() - 7 * 86400000).toISOString();
    const rows = (await db(E, "GET", `trip_feedback?updated_at=gt.${enc(since)}&select=rating`)) || [];
    fb = { n: rows.length, avg: rows.length ? Math.round(rows.reduce((s, r) => s + (Number(r.rating) || 0), 0) / rows.length * 10) / 10 : 0 };
  } catch { fb = null; }
  const live = (list || []).filter(({ tr }) => published(tr) && tr.status !== "cancelled");
  const week = live.filter(({ tr }) => { const d = String(tr.date || "").slice(0, 10); return d >= from && d <= to; })
    .sort((a, b) => String(a.tr.date).localeCompare(String(b.tr.date)));
  const lines = [];
  for (const { id, tr } of week) {
    const tk = Number(taken[id]) || 0, spots = Number(tr.spots) || 0;
    const bits = [`${dayShort(tr.date)} ${titleOf(tr)} — ${tk}${spots ? ` з ${spots}` : ""}`];
    if (pending && pending[id]) bits.push(`чекають ${pending[id]}`);
    if (wl[id]) bits.push(`черга ${wl[id]}`);
    if (tr.status === "postponed") bits.push("перенесено");
    else if (cfg.minOn && tk < cfg.minPeople) bits.push(`⚠ менше ${cfg.minPeople}`);
    lines.push(bits.join(" · "));
  }
  if (!week.length) lines.push("Наступного тижня поїздок немає.");
  const opening = live.filter(({ tr }) => openDayOf(tr.date) === from);
  if (opening.length) {
    const noText = cfg.annOn && cfg.annTopic ? opening.filter(({ tr }) => !postTextOf(tr)) : [];
    lines.push(`Пн 18:00 відкривається запис: ${opening.map(({ tr }) => titleOf(tr)).join(", ")}${noText.length ? ` (без тексту для бота: ${noText.map(({ tr }) => titleOf(tr)).join(", ")})` : ""}`);
  }
  const drafts = (list || []).filter(({ tr }) => tr && tr.draft === true && tr.archived !== true);
  if (drafts.length) {
    const noPhoto = drafts.filter(({ tr }) => !String(tr.image || "").trim()).length;
    const noAbout = drafts.filter(({ tr }) => !String(tx(tr.about, "uk") || "").trim()).length;
    const miss = [noPhoto ? `без фото ${noPhoto}` : "", noAbout ? `без опису ${noAbout}` : ""].filter(Boolean).join(", ");
    lines.push(`Чернетки: ${drafts.length}${miss ? ` (${miss})` : ""}`);
  }
  if (fb && fb.n) lines.push(`Відгуки за тиждень: ${fb.n}, середня ${String(fb.avg).replace(".", ",")} ★`);
  if (cfg.backupOn && au.backup && au.backup.error) lines.push(`⚠ Резервна копія: ${au.backup.error}`);
  const title = week.length ? `Тиждень Tropa Club: ${week.length} ${plural(week.length, "поїздка", "поїздки", "поїздок")}` : "Тиждень Tropa Club";
  const body = lines.join("\n").slice(0, 1200);
  // Останній звіт видно й у панелі «Автоматизації».
  await putKV(E, "auto_week", { at: nowIso(), title, body }).catch(() => {});
  return { title, body, msgs: { uk: { title, body }, en: { title, body }, ru: { title, body } } };
}

// ── ⑥ Резервна копія на Google Диск ────────────────────────────────
const BACKUP_TABLES = ["trips", "bookings", "trip_waitlist", "trip_feedback", "tg_settings", "album_meta", "album_groups", "useful_sheets", "uploads", "blocklist"];
async function dumpTable(E, name) {
  const all = [];
  for (let off = 0; off < 20000; off += 1000) {
    const part = (await db(E, "GET", `${name}?select=*&limit=1000&offset=${off}`, undefined, undefined, 15000)) || [];
    all.push(...part);
    if (part.length < 1000) break;
  }
  return all;
}
export async function makeBackup(E, nowB = berlinParts()) {
  const url = process.env.DRIVE_BRIDGE_URL, secret = process.env.DRIVE_BRIDGE_SECRET;
  const tables = {}, missing = [];
  for (const t of BACKUP_TABLES) {
    try { tables[t] = await dumpTable(E, t); }
    catch (e) {
      if (e.status === 404 || missingTable(e)) { missing.push(t); continue; }
      throw new Error(`таблиця ${t}: ${String(e.message).slice(0, 100)}`);
    }
  }
  if (!tables.trips) throw new Error("не вдалося прочитати поїздки");
  const content = JSON.stringify({ app: "Tropa Club", kind: "backup", version: AUTO_VERSION, at: nowIso(), berlin: `${nowB.date} ${String(nowB.hour).padStart(2, "0")}:${String(nowB.minute).padStart(2, "0")}`, missing, tables });
  const counts = Object.fromEntries(Object.entries(tables).map(([k, v]) => [k, v.length]));
  let res = null;
  if (!url || !secret) res = { ok: false, error: "міст до Диска не налаштовано (DRIVE_BRIDGE_URL, DRIVE_BRIDGE_SECRET у Vercel)" };
  else {
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, redirect: "follow", body: JSON.stringify({ action: "backup", secret, day: nowB.date, content }), signal: AbortSignal.timeout(25000) });
      const txt = await r.text();
      let j = null;
      try { j = JSON.parse(txt); } catch { j = null; }
      if (!j) res = { ok: false, error: `міст відповів не JSON (${r.status})` };
      else if (j.error) res = { ok: false, error: j.error === "невідома дія" ? "міст старої версії — онови скрипт моста до b7" : `міст: ${String(j.error).slice(0, 120)}` };
      else res = { ok: true, name: j.name, id: j.id, size: Number(j.size) || content.length, kept: j.kept, folder: j.folder || "" };
    } catch (e) { res = { ok: false, error: `міст не відповів (${String((e && e.message) || e).slice(0, 80)})` }; }
  }
  const rec = { at: nowIso(), ok: res.ok, error: res.ok ? "" : res.error, name: res.name || "", size: res.size || content.length, counts, missing, folder: res.folder || "" };
  await putKV(E, "auto_backup", rec).catch(() => {});
  if (!res.ok) throw new Error(res.error);
  return rec;
}

// ═══════════════════════════════════════════════════════════════════
// ГОТОВІ ПОСТИ (a2, застосунок v169)
// Анонс, «Цікаві факти», звіт і календар місяця готує Claude: картинка —
// у Canva, у дизайні організатора, текст — у його стилі. Готове лягає в
// теку «Готові пости» на Google Диску (усередині «Контент Tropa Club»):
//   <ключ>.v<N>.json — опис версії (картинка, текст або варіанти картинок);
//   <ключ>.v<N>.jpg  — сама картинка (міст b8 сам завантажує її на Диск
//                      за посиланням із json: Canva віддає готовий дизайн
//                      посиланням, яке живе лише кілька годин).
// Ключ: anons-<поїздка>, fakty-<поїздка>, zvit-<поїздка>, kalendar-РРРР-ММ.
//
// Організатор у застосунку («Готові пости») обирає картинку, затверджує,
// просить переробити чи править текст — це пишеться в tg_settings
// (auto_pp:<ключ>). Затверджене бот публікує сам:
//   анонс   — у понеділок о 18:00, коли відкривається запис;
//   факти   — у вівторок тижня поїздки о 16:00;
//   звіт    — у день поїздки о 21:00 (фото й цитату дає організатор);
//   календар — щойно затверджено, у гілці «Календар/розклад», і закріплює.
// Затвердили пізніше — пост іде одразу, поки він ще має сенс.
// Що зараз кому робити — у файлі _plan.json тієї ж теки (його пише
// годинник, а читає Claude у своїх сесіях); організаторові — нагадування.
// ═══════════════════════════════════════════════════════════════════
export const PP_KINDS = ["anons", "fakty", "zvit", "kalendar"];
export const PP_LABEL = { anons: "Анонс", fakty: "Цікаві факти", zvit: "Звіт", kalendar: "Календар" };
const PP_KEY_RE = /^(?:(anons|fakty|zvit)-([A-Za-z0-9_-]{1,80})|kalendar-(\d{4}-\d{2}))$/;
const PP_JSON_RE = /^((?:anons|fakty|zvit)-[A-Za-z0-9_-]{1,80}|kalendar-\d{4}-\d{2})\.v(\d{1,3})\.json$/;
const PP_IMG_RE = /\.(?:jpe?g|png|webp)$/i;
const PP_SYNC_MIN = 15;              // як часто годинник переглядає теку на Диску
const PP_SYNC_FAST_MIN = 4;          // a10: …а поки пост у черзі Claude — щоразу (годинник — раз на 5 хв)
const PP_PLAN_MIN = 5;               // _plan.json — не частіше ніж раз на 5 хвилин
const PP_QUIET_FROM = 22 * 60;       // нагадування організаторові не будять:
const PP_QUIET_TO = 8 * 60;          //   з 22:00 до 08:00 чекають ранку
export const PP_CAPTION = 1024;      // підпис під фото в Telegram — до 1024 знаків
const PP_TRIES = 3;                  // спроб опублікувати, потім — сповіщення організаторові
const PP_URL = "/?to=posts";
const PLACE_LABEL = {
  mountain: "Гори", lake: "Озеро", city: "Місто", gorge: "Ущелина", forest: "Ліс", valley: "Долина", river: "Ріка",
  museum: "Музей", waterfall: "Водоспад", bike: "Вело", boardgames: "Настільні ігри", market: "Ярмарок", quest: "Квест",
};
const MONTH_UK = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const atCmp = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.min - b.min);
const atMinutes = (a, b) => daysBetween(a.date, b.date) * 1440 + (b.min - a.min);   // від a до b, хв
export const ppAtText = (a) => (a && a.date ? `${dayShort(a.date)} о ${hm(a.min)}` : "");
const monthAdd = (ym, n) => { const d = new Date(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1 + n, 1)); return d.toISOString().slice(0, 7); };
export const monthName = (ym) => `${MONTH_UK[Number(String(ym).slice(5, 7)) - 1] || ""} ${String(ym).slice(0, 4)}`.trim();
// Вівторок того тижня (пн–нд), на який припадає поїздка; якщо він не
// раніше за саму поїздку (поїздка в пн чи вт) — вівторок тижнем раніше.
export function tueOfTripWeek(date) {
  const monday = addDays(date, -((dowOf(date) + 6) % 7));
  let tue = addDays(monday, 1);
  if (tue >= date) tue = addDays(tue, -7);
  return tue;
}
// Великдень (григоріанський) — для рухомих свят.
function easterOf(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
// Свята в Баварії за місяць (державні — official; Святвечір, Великдень,
// Трійця й 31.12 — просто відомі дні, як у календарі організатора).
export function bavHolidays(ym) {
  const y = Number(String(ym).slice(0, 4));
  if (!y) return [];
  const e = easterOf(y);
  const all = [
    [`${y}-01-01`, "Новий рік", true], [`${y}-01-06`, "Три королі", true],
    [addDays(e, -2), "Страсна п'ятниця", true], [e, "Великдень", false], [addDays(e, 1), "Великодній понеділок", true],
    [`${y}-05-01`, "День праці", true], [addDays(e, 39), "Вознесіння", true], [addDays(e, 49), "Трійця", false],
    [addDays(e, 50), "Понеділок Трійці", true], [addDays(e, 60), "Тіло Господнє", true], [`${y}-08-15`, "Успіння", true],
    [`${y}-10-03`, "День єдності", true], [`${y}-11-01`, "Усіх святих", true],
    [`${y}-12-24`, "Святвечір", false], [`${y}-12-25`, "Різдво", true], [`${y}-12-26`, "Другий день Різдва", true], [`${y}-12-31`, "Новий Рік", false],
  ];
  return all.filter(([d]) => d.startsWith(ym)).map(([date, name, official]) => ({ date, name, official })).sort((a, b) => (a.date < b.date ? -1 : 1));
}

// ── Розмітка тексту поста ───────────────────────────────────────────
// Простіша за HTML, щоб організатор міг правити текст сам:
//   **жирний**   __підкреслений__   *курсив*   ~~закреслений~~
//   [текст](https://посилання)        рядок, що починається з «> », — цитата
// Те саме перетворення — у застосунку (mdBlocks у src/App.jsx): міняти разом.
const escH = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MD_LINK = /\[([^\]\n]{1,300})\]\((https?:\/\/[^\s)]{1,800})\)/g;
function mdInline(line) {
  let s = escH(line);
  s = s.replace(MD_LINK, (m, t, u) => `<a href="${u.replace(/"/g, "&quot;")}">${t}</a>`);
  s = s.replace(/\*\*(?=\S)([^*\n]*?\S)\*\*/g, "<b>$1</b>");
  s = s.replace(/__(?=\S)([^_\n]*?\S)__/g, "<u>$1</u>");
  s = s.replace(/~~(?=\S)([^~\n]*?\S)~~/g, "<s>$1</s>");
  s = s.replace(/(^|[^*\w])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![*\w])/g, "$1<i>$2</i>");
  return s;
}
// Теги мають бути правильно вкладені — інакше Telegram відмовить. Не так —
// null, і публікуємо простим текстом.
function htmlBalanced(html) {
  const stack = [];
  const re = /<(\/?)(b|i|u|s|a|blockquote)(?:\s[^>]*)?>/g;
  let m;
  while ((m = re.exec(html))) {
    if (!m[1]) stack.push(m[2]);
    else if (stack.pop() !== m[2]) return false;
  }
  return stack.length === 0;
}
export function mdToHtml(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let quote = null;
  const flush = () => { if (quote) { out.push(`<blockquote>${quote.join("\n")}</blockquote>`); quote = null; } };
  for (const ln of lines) {
    const q = ln.match(/^>\s?(.*)$/);
    if (q) { (quote = quote || []).push(mdInline(q[1])); continue; }
    flush();
    out.push(mdInline(ln));
  }
  flush();
  const html = out.join("\n").trim();
  return htmlBalanced(html) ? html : null;
}
// Текст без розмітки — так його бачить читач (і так рахує Telegram).
export function mdPlain(md) {
  return String(md || "").replace(/\r\n/g, "\n").split("\n").map((ln) => ln.replace(/^>\s?/, ""))
    .join("\n")
    .replace(MD_LINK, "$1")
    .replace(/\*\*(?=\S)([^*\n]*?\S)\*\*/g, "$1")
    .replace(/__(?=\S)([^_\n]*?\S)__/g, "$1")
    .replace(/~~(?=\S)([^~\n]*?\S)~~/g, "$1")
    .replace(/(^|[^*\w])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![*\w])/g, "$1$2")
    .trim();
}

// ── Міст до Диска (b8) ──────────────────────────────────────────────
export async function bridgeCall(action, payload, ms = 25000) {
  const url = process.env.DRIVE_BRIDGE_URL, secret = process.env.DRIVE_BRIDGE_SECRET;
  if (!url || !secret) throw new Error("міст до Диска не налаштовано (DRIVE_BRIDGE_URL, DRIVE_BRIDGE_SECRET у Vercel)");
  let r;
  try {
    r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, redirect: "follow", body: JSON.stringify({ ...(payload || {}), action, secret }), signal: AbortSignal.timeout(ms) });
  } catch (e) { throw new Error(`міст не відповів (${String((e && e.message) || e).slice(0, 80)})`); }
  const txt = await r.text();
  let j = null;
  try { j = JSON.parse(txt); } catch { j = null; }
  if (!j) throw new Error(`міст відповів не JSON (${r.status})`);
  if (j.error) throw new Error(j.error === "невідома дія" ? "міст старої версії — онови скрипт моста до b8" : `міст: ${String(j.error).slice(0, 160)}`);
  return j;
}

// ── Стан ────────────────────────────────────────────────────────────
// states — рішення організатора за ключами; cache — що лежить у теці на
// Диску (останній перегляд мостом); meta — службове (_plan.json, закріп).
export async function ppLoad(E) {
  const S = { states: {}, cache: { at: "", files: {}, drafts: {}, errors: [], folder: null }, meta: {}, textPosts: {}, copies: {}, reviews: {} };
  const rows = (await db(E, "GET", "tg_settings?or=(key.like.auto_pp:*,key.like.auto_post:*,key.in.(auto_ppc,auto_ppx,auto_ppk,auto_pprv))&select=key,value")) || [];
  for (const x of rows) {
    if (x.key === "auto_ppc") S.cache = { ...S.cache, ...parseJson(x.value, {}) };
    else if (x.key === "auto_ppx") S.meta = parseJson(x.value, {});
    // a6: копії затверджених постів у чаті організатора з ботом (пише лише годинник).
    else if (x.key === "auto_ppk") S.copies = parseJson(x.value, {});
    // a10: пости на перевірці в чаті організатора з ботом (пише лише годинник і кнопки).
    else if (x.key === "auto_pprv") S.reviews = parseJson(x.value, {});
    else if (x.key.startsWith("auto_pp:")) S.states[x.key.slice(8)] = parseJson(x.value, {});
    // v168: анонс, який бот уже опублікував текстом («Зберегти для бота»).
    else if (x.key.startsWith("auto_post:")) S.textPosts[x.key.slice(10)] = parseJson(x.value, {});
  }
  if (!S.cache.files || typeof S.cache.files !== "object") S.cache.files = {};
  if (!S.cache.drafts || typeof S.cache.drafts !== "object") S.cache.drafts = {};
  return S;
}
const ppSave = (E, key, st) => putKV(E, `auto_pp:${key}`, st);

// Версія з json на Диску → лише те, що потрібно застосунку й ботові.
function ppDraftOf(key, v, raw) {
  if (!raw || typeof raw !== "object") return null;
  if (raw.key && String(raw.key) !== key) return null;
  const stage = raw.stage === "options" ? "options" : raw.stage === "post" ? "post" : "";
  if (!stage) return null;
  const fileOk = (f) => (typeof f === "string" && f.startsWith(`${key}.`) && f.length <= 160 && PP_IMG_RE.test(f) && /^[A-Za-z0-9_.-]+$/.test(f) ? f : "");
  const d = { v, stage, made: clean(raw.made, 40), note: clean(raw.note, 600) };
  if (stage === "options") {
    d.slots = (Array.isArray(raw.slots) ? raw.slots : []).slice(0, 8).map((s, i) => ({
      id: clean(s && s.id, 12) || String(i + 1),
      label: clean(s && s.label, 90),
      items: (Array.isArray(s && s.items) ? s.items : []).slice(0, 6).map((it, j) => ({
        id: clean(it && it.id, 12) || String.fromCharCode(97 + j), file: fileOk(it && it.file), src: clean(it && it.src, 160), note: clean(it && it.note, 300),
      })).filter((it) => it.file),
    })).filter((s) => s.items.length);
    if (!d.slots.length) return null;
  } else {
    const img = raw.image && typeof raw.image === "object" ? raw.image : {};
    d.image = { file: fileOk(img.file), canva: clean(img.canva, 60) };
    // a3: рядок-заклик для #нагадування (лише в анонсі; необов'язковий).
    if (key.startsWith("anons-")) d.remind = clean(raw.remind, 220);
    d.text = String(raw.text == null ? "" : raw.text).replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, 6000).trim();
    if (!d.image.file || !d.text) return null;
  }
  return d;
}
// Перегляд теки мостом. Міст заодно завантажує на Диск картинки, яких там
// ще немає (за посиланнями з json).
export async function ppSync(E) {
  const j = await bridgeCall("posts_list", {}, 30000);
  const files = {};
  for (const f of (Array.isArray(j.files) ? j.files : [])) {
    if (f && f.name && f.id) files[String(f.name).slice(0, 200)] = { id: String(f.id).slice(0, 100), size: Number(f.size) || 0, mime: String(f.mime || "").slice(0, 60), at: String(f.at || "").slice(0, 40) };
  }
  const drafts = {}, errors = [];
  for (const x of (Array.isArray(j.drafts) ? j.drafts : [])) {
    const m = String((x && x.name) || "").match(PP_JSON_RE);
    if (!m) continue;
    let raw = null;
    try { raw = JSON.parse(String(x.text || "")); } catch { raw = null; }
    const d = ppDraftOf(m[1], Number(m[2]), raw);
    if (!d) { errors.push(`${x.name}: файл не прочитався`); continue; }
    d.at = String(x.at || "").slice(0, 40);
    d.json = String(x.name);
    (drafts[m[1]] = drafts[m[1]] || []).push(d);
  }
  for (const k of Object.keys(drafts)) drafts[k] = drafts[k].sort((a, b) => b.v - a.v).slice(0, 3);
  for (const e of (Array.isArray(j.errors) ? j.errors : [])) errors.push(String(e).slice(0, 200));
  const cache = { at: nowIso(), folder: j.folder && typeof j.folder === "object" ? { id: String(j.folder.id || ""), name: String(j.folder.name || ""), url: String(j.folder.url || "") } : null, files, drafts, errors: errors.slice(0, 12), fetched: Number(j.fetched) || 0 };
  await putKV(E, "auto_ppc", cache);
  return cache;
}

// ── Що треба зробити ────────────────────────────────────────────────
// Стан поста й чия черга: you — організатора, claude — моя, "" — нічия.
export const PP_TODO = {
  need_list: "you", need_inputs: "you", need_choice: "you", need_approval: "you", check: "you",
  claude_new: "claude", claude_post: "claude", claude_rework: "claude",
  approved: "", published: "", skipped: "", expired: "", waiting: "",
};
function ppStatus(it, now) {
  const { st, latest, kind } = it;
  if (st.pub && st.pub.at) return st.pub.unknown ? "check" : "published";
  if (st.skip) return "skipped";
  if (atCmp(now, it.end) > 0) return "expired";
  if (kind === "kalendar" && !(st.list && st.list.ok)) return "need_list";
  if (kind === "zvit" && !(st.inputs && st.inputs.ready)) return now.date < it.date ? "waiting" : "need_inputs";
  if (!latest) return "claude_new";
  if (latest.stage === "options") {
    // «Інші варіанти» з коментарем — це теж робота для Claude (до a5 загублювалось).
    if (st.rework && Number(st.rework.v) === latest.v) return "claude_rework";
    return st.choice && Number(st.choice.v) === latest.v ? "claude_post" : "need_choice";
  }
  if (st.approve && Number(st.approve.v) === latest.v) return "approved";
  if (st.rework && Number(st.rework.v) === latest.v) return "claude_rework";
  return "need_approval";
}
// Усі пости, що зараз мають сенс: поїздки (анонс, факти, звіт) і календар
// наступного місяця (з 15-го числа) чи поточного (до 10-го).
export function ppItems(list, taken, S, nowB, cfg) {
  const now = { date: nowB.date, min: nowB.min };
  const out = [];
  const files = S.cache.files || {};
  const decorate = (d) => {
    if (!d) return null;
    if (d.stage === "options") return { ...d, slots: d.slots.map((s) => ({ ...s, items: s.items.map((x) => ({ ...x, ready: Boolean(files[x.file]) })) })) };
    return { ...d, image: { ...d.image, ready: Boolean(files[d.image.file]) } };
  };
  const add = (key, kind, base) => {
    let st = S.states[key] || {};
    const drafts = (S.cache.drafts && S.cache.drafts[key]) || [];
    // Анонс, який бот уже виклав текстом (v168), — опублікований.
    const tp = kind === "anons" && S.textPosts ? S.textPosts[base.trip] : null;
    if (tp && tp.msg && !(st.pub && st.pub.at)) st = { ...st, pub: { at: tp.at || nowIso(), msg: tp.msg, thread: tp.thread, text: true, link: "" } };
    const fresh = !drafts.length && !Object.keys(st).length;
    // Перший запуск v169: те, що вже давно мало вийти (а організатор робив
    // його сам, вручну), не показуємо — інакше я взявся б готувати зайве.
    if (fresh && kind === "anons" && atMinutes(base.publishAt, now) > 24 * 60) return;
    if (fresh && kind === "fakty" && atMinutes(base.publishAt, now) > 12 * 60) return;
    if (fresh && kind === "zvit" && now.date > base.date) return;
    const it = { key, kind, label: PP_LABEL[kind], ...base, st, latest: decorate(drafts[0] || null), versions: drafts.map((d) => d.v) };
    if (atCmp(now, it.start) < 0 && !(st.pub && st.pub.at) && !drafts.length) return;
    it.status = ppStatus(it, now);
    // Давно минулі — не показуємо (опубліковане — ще 14 днів, для історії).
    const pubAge = st.pub && st.pub.at ? (Date.now() - Date.parse(st.pub.at)) / 86400000 : 0;
    if (it.status === "published" && pubAge > 14) return;
    if ((it.status === "expired" || it.status === "skipped") && daysBetween(it.end.date, now.date) > 3) return;
    it.todo = PP_TODO[it.status] || "";
    it.imageReady = Boolean(it.latest && it.latest.stage === "post" && it.latest.image.ready);
    it.due = it.status === "approved" && atCmp(now, it.publishAt) >= 0 && atCmp(now, it.end) <= 0;
    // a6: копія затвердженого в чаті організатора з ботом — стан для застосунку.
    it.manual = Boolean(cfg.ppManual);
    it.copy = ppCopyState(it, S.copies && S.copies[key], cfg);
    it.review = ppReviewState(it, S.reviews && S.reviews[key], cfg);   // a10
    it.reviewOn = Boolean(cfg.ppReview);
    out.push(it);
  };
  for (const { id, tr } of list) {
    if (!published(tr) || tr.status === "cancelled" || tr.status === "postponed") continue;
    const date = String(tr.date || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const base = { trip: id, date, title: titleOf(tr), place: PLACE_LABEL[tr.placeType] || "" };
    if (cfg.ppAnons) {
      const pub = { date: openDayOf(date), min: 18 * 60 };
      add(`anons-${id}`, "anons", { ...base, publishAt: pub, start: { date: addDays(pub.date, -21), min: 0 }, end: { date: addDays(date, -1), min: 23 * 60 + 59 } });
    }
    if (cfg.ppFakty) {
      const pub = { date: tueOfTripWeek(date), min: 16 * 60 };
      add(`fakty-${id}`, "fakty", { ...base, publishAt: pub, start: { date: addDays(pub.date, -10), min: 0 }, end: { date, min: 12 * 60 } });
    }
    if (cfg.ppZvit) {
      add(`zvit-${id}`, "zvit", { ...base, publishAt: { date, min: 21 * 60 }, start: { date: addDays(date, -2), min: 0 }, end: { date: addDays(date, 3), min: 23 * 60 + 59 } });
    }
  }
  if (cfg.ppKal) {
    const ym = nowB.date.slice(0, 7), day = Number(nowB.date.slice(8, 10));
    const months = [monthAdd(ym, 1), ym];
    for (const m of months) {
      const prev = monthAdd(m, -1);
      const trips = list.filter(({ tr }) => published(tr) && tr.status !== "cancelled" && String(tr.date || "").startsWith(m))
        .map(({ id, tr }) => ({ id, date: String(tr.date).slice(0, 10), title: titleOf(tr), place: PLACE_LABEL[tr.placeType] || "", status: String(tr.status || "") }))
        .sort((a, b) => (a.date < b.date ? -1 : 1));
      // Для поточного місяця — лише якщо календар ще в роботі чи щойно вийшов.
      if (m === ym && !(S.states[`kalendar-${m}`] || (S.cache.drafts && S.cache.drafts[`kalendar-${m}`]))) continue;
      if (m !== ym && day < 15) continue;
      add(`kalendar-${m}`, "kalendar", {
        month: m, date: `${m}-01`, title: monthName(m), trips, holidays: bavHolidays(m),
        publishAt: { date: `${prev}-15`, min: 0 }, start: { date: `${prev}-15`, min: 0 }, end: { date: `${m}-10`, min: 23 * 60 + 59 },
      });
    }
  }
  const rank = { you: 0, claude: 1, "": 2 };
  return out.sort((a, b) => (rank[a.todo] - rank[b.todo]) || atCmp(a.publishAt, b.publishAt));
}
// Для застосунку — без зайвого (і без внутрішніх подробиць стану).
export function ppView(it) {
  const st = it.st || {};
  return {
    key: it.key, kind: it.kind, label: it.label, trip: it.trip || "", month: it.month || "", date: it.date, title: it.title, place: it.place || "",
    status: it.status, todo: it.todo, due: it.due, imageReady: it.imageReady,
    publishAt: it.publishAt, publishText: it.kind === "kalendar" ? "щойно затвердите" : ppAtText(it.publishAt), end: it.end,
    latest: it.latest, versions: it.versions,
    choice: st.choice || null, approve: st.approve || null, rework: st.rework || null, edit: st.edit || null,
    inputs: st.inputs || null, list: st.list || null, pub: st.pub || null, fail: st.fail || null, skip: Boolean(st.skip),
    trips: it.trips || null, holidays: it.holidays || null,
    copy: it.copy || null, manual: Boolean(it.manual), review: it.review || null, reviewOn: Boolean(it.reviewOn),
  };
}
// a10: чи цей пост (його остання версія) уже в Telegram на перевірці — для застосунку.
function ppReviewState(it, rec, cfg) {
  if (!cfg.ppReview || !it.latest) return null;
  const kind = it.status === "need_approval" && it.latest.stage === "post" ? "post" : it.status === "need_choice" && it.latest.stage === "options" ? "choice" : "";
  if (!kind) return null;
  if (!rec || Number(rec.v) !== it.latest.v || rec.kind !== kind) return { state: kind === "post" && !it.imageReady ? "" : "wait", kind };
  if (rec.fail) return { state: (rec.n || 0) >= PP_RV_TRIES ? "failed" : "retry", kind, why: rec.fail, at: rec.at || "" };
  if (rec.head && !rec.closed) return { state: "sent", kind, at: rec.at || "" };
  return null;
}
// ── Копія затвердженого поста організаторові (a6) ───────────────────
// «Заплановані повідомлення» Telegram боти ставити не можуть — тому щойно
// пост затверджено, бот шле організаторові (власникові групи) в приватний
// чат точну копію з рядком «вийде … у гілці …». Пише лише годинник.
export const PP_COPY_TRIES = 3;
const ppMode = (cfg) => (cfg && cfg.ppManual ? "manual" : "auto");
const ppCopySig = (it, mode = "auto") => hashOf(`${mode}|${it.latest ? it.latest.v : 0}|${ppTextOf(it)}|${it.publishAt.date} ${it.publishAt.min}`);
// Чи потрібна копія: «Публікую сам» — завжди (це готовий пост для пересилання);
// інакше — за перемикачем «Копія мені в Telegram», крім календаря.
const ppWantsCopy = (it, cfg) => (cfg.ppManual ? true : Boolean(cfg.ppCopy) && it.kind !== "kalendar");
function ppCopyState(it, cp, cfg) {
  if (!ppWantsCopy(it, cfg)) return null;
  const mode = ppMode(cfg);
  if (it.status === "approved") {
    const sig = ppCopySig(it, mode);
    if (cp && cp.sig === sig && cp.msg && !cp.gone && !cp.done) return { state: "sent", at: cp.at || "", to: cp.to || "" };
    if (cp && cp.sig === sig && cp.fail) return { state: (cp.n || 0) >= PP_COPY_TRIES ? "failed" : "retry", at: cp.at || "", why: cp.fail };
    return { state: it.due && mode !== "manual" ? "" : "wait" };
  }
  if (it.status === "published" && cp && cp.msg && !cp.gone) return { state: "done", at: cp.at || "", to: cp.to || "" };
  return null;
}

// ── Публікація ──────────────────────────────────────────────────────
async function tgUpload(bot, method, fields, file, ms = 30000) {
  if (!bot) return { ok: false, description: "немає TELEGRAM_BOT_TOKEN у Vercel" };
  const form = new FormData();
  for (const [k, v] of Object.entries(fields || {})) {
    if (v === undefined || v === null || v === "") continue;
    form.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
  }
  if (file) form.append(file.field, new Blob([file.buf], { type: file.mime || "image/jpeg" }), file.name || "post.jpg");
  let r;
  try { r = await fetch(`${TG}/bot${bot}/${method}`, { method: "POST", body: form, signal: AbortSignal.timeout(ms) }); }
  catch (e) { return { ok: false, net: true, description: String((e && e.message) || e).slice(0, 120) }; }
  let j = null;
  try { j = await r.json(); } catch { j = null; }
  return j || { ok: false, net: true, description: `Telegram відповів ${r.status}` };
}
const parseErr = (j) => /can't parse entities|parse entities|unsupported start tag|can't find end/i.test(String((j && j.description) || ""));
function ppAlbumName(tr) {
  const m = String((tr && tr.date) || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "";
  const title = String(tx(tr.title, "uk") || "").replace(/[\\/]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90);
  return `${m[3]}.${m[2]}.${m[1].slice(2)}: ${title || "Поїздка"}`;
}
// Альбом поїздки (для кнопки під звітом). Немає — звіт іде без кнопки.
async function ppAlbumId(id, tr) {
  try { const j = await bridgeCall("album", { tripId: String(id), name: ppAlbumName(tr) }, 20000); return String(j.id || ""); }
  catch { return ""; }
}
function ppButtons(it, tr, nowB) {
  if (it.kind === "anons" || it.kind === "fakty") {
    const ph = tr ? tripPhase(tr, nowB) : "";
    const open = ph === "open" || ph === "soon";
    return { inline_keyboard: [[{ text: open ? "✍️ Записатися в застосунку" : "📱 Деталі в застосунку", url: tripLink(it.trip, open ? "booking" : "") }]] };
  }
  return null;
}
// Текст, що піде в групу: правка організатора (якщо є для цієї версії) або мій.
export const ppTextOf = (it) => {
  const d = it.latest;
  if (!d || d.stage !== "post") return "";
  const e = it.st && it.st.edit;
  return e && Number(e.v) === d.v && typeof e.text === "string" && e.text.trim() ? e.text : d.text;
};
// Опублікувати пост. Повертає { ok, msg, msg2, link, pinned, note, why, unknown }.
export async function ppPublish(E, T, cfg, it, tr, nowB, S) {
  const d = it.latest;
  if (!d || d.stage !== "post") return { ok: false, why: "немає готового поста" };
  const topic = it.kind === "kalendar" ? cfg.schedTopic : cfg.annTopic;
  if (!topic) return { ok: false, why: it.kind === "kalendar" ? "не вказано гілку «Календар/розклад» (Автоматизації)" : "не вказано гілку для анонсів (Автоматизації)" };
  const md = ppTextOf(it);
  const html = mdToHtml(md), plain = mdPlain(md);
  let file;
  try { file = await bridgeCall("posts_file", { name: d.image.file }, 25000); }
  catch (e) { return { ok: false, why: `картинка з Диска: ${e.message}` }; }
  const buf = Buffer.from(String(file.b64 || ""), "base64");
  if (buf.length < 100) return { ok: false, why: "картинка на Диску порожня" };
  const kb = ppButtons(it, tr, nowB);
  let albumKb = null;
  if (it.kind === "zvit" && tr) {
    const album = await ppAlbumId(it.trip, tr);
    if (album) albumKb = { inline_keyboard: [[{ text: "📸 Фото з поїздки", url: appUrl(`/?trip=${enc(String(it.trip))}&to=album&album=${enc(album)}`) }]] };
  }
  const markup = kb || albumKb;
  const long = plain.length > PP_CAPTION || it.forceLong === true;
  const base = { chat_id: T.group, message_thread_id: topic };
  const photo = { field: "photo", buf, mime: String(file.mime || "image/jpeg"), name: d.image.file };
  let note = "";
  const send1 = (asHtml) => tgUpload(T.bot, "sendPhoto", { ...base, ...(long ? {} : { caption: asHtml ? html : plain, parse_mode: asHtml ? "HTML" : "" }), ...(long ? {} : { reply_markup: markup }) }, photo);
  let r1 = await send1(Boolean(html));
  if (!(r1 && r1.ok) && !long && html && parseErr(r1)) { r1 = await send1(false); note = "розмітку Telegram не прийняв — пішов простий текст"; }
  // Telegram рахує довжину по-своєму: «задовгий підпис» — тоді фото й текст окремо.
  if (!(r1 && r1.ok) && !long && /caption is too long|MEDIA_CAPTION_TOO_LONG/i.test(String((r1 && r1.description) || ""))) {
    return ppPublish(E, T, cfg, { ...it, forceLong: true }, tr, nowB, S);
  }
  if (!(r1 && r1.ok)) return { ok: false, unknown: Boolean(r1 && r1.net), why: tgWhy(r1) };
  const msg = r1.result && r1.result.message_id;
  let msg2 = 0;
  if (long) {
    const send2 = (asHtml) => tgCall(T.bot, "sendMessage", { ...base, text: asHtml ? html : plain, ...(asHtml ? { parse_mode: "HTML" } : {}), link_preview_options: NO_PREVIEW, ...(markup ? { reply_markup: markup } : {}) }, 12000);
    let r2 = await send2(Boolean(html));
    if (!(r2 && r2.ok) && html && parseErr(r2)) { r2 = await send2(false); note = "розмітку Telegram не прийняв — пішов простий текст"; }
    if (r2 && r2.ok) msg2 = r2.result.message_id;
    else note = `фото вийшло, а текст — ні: ${tgWhy(r2)}. Допишіть текст вручну.`;
  }
  let pinned = null;
  if (it.kind === "kalendar" && msg) {
    const p = await tgCall(T.bot, "pinChatMessage", { chat_id: T.group, message_id: msg, disable_notification: true }, 8000);
    pinned = Boolean(p && p.ok);
    if (!pinned) note = `${note ? `${note} · ` : ""}не закріплено: ${tgWhy(p)}`;
    const prev = S && S.meta && S.meta.calPin;
    if (pinned && prev && prev.msg && prev.msg !== msg) await tgCall(T.bot, "unpinChatMessage", { chat_id: T.group, message_id: prev.msg }, 8000).catch(() => null);
    if (pinned && S) { S.meta = { ...(S.meta || {}), calPin: { msg, month: it.month, at: nowIso() } }; await putKV(E, "auto_ppx", S.meta).catch(() => {}); }
  }
  return { ok: true, msg, msg2, thread: topic, pinned, note, link: msgLink(T, topic, msg), kb: markup || null };
}
// Один пост: займаємо ключ у журналі (щоб не вийшло двічі), публікуємо,
// записуємо результат. by — «cron» чи «now» (кнопка в застосунку).
export async function ppPublishOnce(E, T, cfg, it, tr, nowB, S, origin, by) {
  const v = it.latest && it.latest.v;
  const jkey = `ppub:${it.key}:v${v}`;
  let fresh = false;
  try { fresh = await claimKey(E, jkey); } catch { fresh = false; }
  if (!fresh) return { ok: false, busy: true, why: "цей пост уже публікується чи опублікований" };
  const st = { ...(S.states[it.key] || {}) };
  const r = await ppPublish(E, T, cfg, it, tr, nowB, S);
  if (r.ok) {
    // a6: kb — кнопка під постом; без неї правка тексту в Telegram кнопку прибрала б.
    st.pub = { at: nowIso(), v, msg: r.msg, msg2: r.msg2 || 0, thread: r.thread, link: r.link || "", pinned: r.pinned, note: r.note || "", by, kb: r.kb || null };
    delete st.fail;
  } else if (r.unknown) {
    // Telegram не відповів: міг і опублікувати. Повтору не робимо (щоб не
    // задвоїти) — просимо організатора глянути в групу.
    st.pub = { at: nowIso(), v, unknown: true, note: r.why, by };
    await notifyAdminOnce(E, origin, `ppunk:${it.key}:v${v}`, { uk: { title: "Перевірте групу", body: `${it.label} · ${it.title}: Telegram не відповів — невідомо, чи вийшов пост. Якщо ні — натисніть «Опублікувати зараз».` } }, PP_URL).catch(() => {});
  } else {
    const n = ((st.fail && st.fail.v === v && st.fail.n) || 0) + 1;
    st.fail = { v, n, at: nowIso(), why: r.why };
    await releaseKey(E, jkey).catch(() => {});
    if (n >= PP_TRIES || by === "now") {
      if (by !== "now") await notifyAdminOnce(E, origin, `ppfail:${it.key}:v${v}`, { uk: { title: "Бот не опублікував пост", body: `${it.label} · ${it.title}: ${r.why}. Відкрийте «Готові пости».` } }, PP_URL).catch(() => {});
    }
  }
  S.states[it.key] = st;
  await ppSave(E, it.key, st).catch(() => {});
  return r;
}

// ── Правка тексту вже надісланого поста (a6) ────────────────────────
// ref — { msg, msg2 }: фото з підписом (msg2 = 0) чи фото й текст окремо.
// Підпис під фото довшим за 1024 знаки не зробиш — тоді tooLong.
const PP_TEXT_MAX = 4096;
async function ppRetext(T, chat, ref, md, kb) {
  const html = mdToHtml(md), plain = mdPlain(md);
  const long = Number(ref.msg2) > 0;
  if (!long && plain.length > PP_CAPTION) return { ok: false, tooLong: true, why: `текст задовгий для підпису під фото: ${plain.length} з ${PP_CAPTION} знаків — скоротіть` };
  if (long && plain.length > PP_TEXT_MAX) return { ok: false, tooLong: true, why: `текст задовгий: ${plain.length} з ${PP_TEXT_MAX} знаків — скоротіть` };
  const mk = kb ? { reply_markup: kb } : {};
  const call = (asHtml) => (long
    ? tgCall(T.bot, "editMessageText", { chat_id: chat, message_id: Number(ref.msg2), text: asHtml ? html : plain, ...(asHtml ? { parse_mode: "HTML" } : {}), link_preview_options: NO_PREVIEW, ...mk }, 10000)
    : tgCall(T.bot, "editMessageCaption", { chat_id: chat, message_id: Number(ref.msg), caption: asHtml ? html : plain, ...(asHtml ? { parse_mode: "HTML" } : {}), ...mk }, 10000));
  let j = await call(Boolean(html));
  let note = "";
  if (!(j && j.ok) && html && parseErr(j)) { j = await call(false); note = "розмітку Telegram не прийняв — пішов простий текст"; }
  if (j && j.ok) return { ok: true, note };
  const d = String((j && j.description) || "");
  if (/message is not modified/i.test(d)) return { ok: true, same: true };
  if (/caption is too long|MEDIA_CAPTION_TOO_LONG|message is too long|MESSAGE_TOO_LONG/i.test(d)) return { ok: false, tooLong: true, why: "Telegram каже, що текст задовгий — скоротіть" };
  if (/message to edit not found|MESSAGE_ID_INVALID/i.test(d)) return { ok: false, gone: true, why: "цього повідомлення вже немає в Telegram (його видалили?)" };
  if (/message can't be edited/i.test(d)) return { ok: false, why: "Telegram більше не дає змінити це повідомлення" };
  return { ok: false, why: tgWhy(j) };
}
// Кнопка під постом у групі — та сама, що при публікації (для анонсу й
// фактів — за теперішнім станом запису: «Записатися» чи «Деталі»).
async function ppGroupKb(E, key, st, nowB) {
  const m = String(key).match(/^(anons|fakty|zvit|kalendar)-(.+)$/);
  if (!m || m[1] === "kalendar") return null;
  const kind = m[1], id = m[2];
  const pub = st.pub || {};
  if (kind === "zvit" && pub.kb) return pub.kb;
  if (kind === "zvit" && "kb" in pub) return null;          // a6+: кнопки під звітом не було
  const tr = await loadTrip(E, id).catch(() => null);
  if (kind === "zvit") {
    if (!tr) return null;
    const album = await ppAlbumId(id, tr);
    return album ? { inline_keyboard: [[{ text: "📸 Фото з поїздки", url: appUrl(`/?trip=${enc(id)}&to=album&album=${enc(album)}`) }]] } : null;
  }
  return ppButtons({ kind, trip: id }, tr, nowB) || pub.kb || null;
}
// Пост уже в групі: текст там змінює бот (організатор пост бота в групі
// змінити не може).
async function ppEditPublished(E, T, key, st, md, nowB) {
  const pub = st.pub || {};
  const kb = await ppGroupKb(E, key, st, nowB);
  return ppRetext(T, T.group, { msg: pub.msg, msg2: pub.msg2 || 0 }, md, kb);
}

// ── Копії затверджених постів організаторові (a6) ───────────────────
// Власник групи — організатор: йому бот і шле копії. Кеш на 7 днів.
async function ppOrgUid(E, T, S) {
  const o = (S.meta && S.meta.org) || null;
  if (o && o.uid && Date.now() - Date.parse(o.at || 0) < 7 * 86400000) return o;
  const j = await tgCall(T.bot, "getChatAdministrators", { chat_id: T.group }, 8000);
  const owner = j && j.ok && Array.isArray(j.result) ? j.result.find((x) => x && x.status === "creator" && x.user && !x.user.is_bot) : null;
  if (!owner) return { uid: 0, why: j && j.ok ? "не знайшов власника групи" : tgWhy(j), net: Boolean(j && j.net) };
  const org = { uid: Number(owner.user.id), name: clean(owner.user.first_name, 40), at: nowIso() };
  S.meta = { ...(S.meta || {}), org };
  await putKV(E, "auto_ppx", S.meta).catch(() => {});
  return org;
}
const ppDmWhy = (j) => {
  const d = String((j && j.description) || "");
  if (j && j.net) return "Telegram не відповідає — спробую ще раз";
  if (/can't initiate|chat not found|user not found|PEER_ID_INVALID|have no access to the chat/i.test(d)) return "бот не може написати вам першим — відкрийте чат з ботом у Telegram і натисніть «Старт»";
  if (/blocked by the user|user is deactivated/i.test(d)) return "бот заблокований у вашому Telegram — розблокуйте його";
  return tgWhy(j);
};
const ppAtLow = (a) => { const x = ppAtText(a); return x.charAt(0).toLowerCase() + x.slice(1); };
const ppCopyHead = (it) => `🕒 ${it.label} · ${it.title} — вийде ${ppAtLow(it.publishAt)} у групі, гілка «Анонси/звіти/інфо».\n\nЦе копія лише для вас — учасники її не бачать. Змінити текст можна прямо тут: кнопка «✏️ Змінити текст» або відповідь на пост виправленим текстом.`;
// a7: «✏️ Змінити текст» — правка прямо в Telegram; PP_HEAD_V — версія рядка з кнопками.
const PP_HEAD_V = 2;
const ppCopyHeadKb = (key) => ({ inline_keyboard: [[{ text: "✏️ Змінити текст", callback_data: `ppe:${ppHash(key)}` }], [{ text: "📱 «Готові пости» в застосунку", url: appUrl(PP_URL) }]] });
// a9: «Публікую сам» — готовий пост і як його переслати.
const ppTopicName = (it) => (it.kind === "kalendar" ? "Календар/розклад" : "Анонси/звіти/інфо");
const ppManualHead = (it, long, nowB = null) => {
  // a10: час виходу вже минув (звіт затвердили після 21:00) — не «запланувати», а надіслати одразу.
  const past = it.kind !== "kalendar" && Boolean(nowB) && atCmp({ date: nowB.date, min: nowB.min }, it.publishAt) >= 0;
  const when = it.kind === "kalendar" || past ? "одразу" : ppAtLow(it.publishAt);
  return `📮 ${it.label} · ${it.title} — готовий. ${past ? "Час виходу вже настав — надішліть одразу" : `Запланувати: ${when}`}, гілка «${ppTopicName(it)}».\n\n`
    + `Перешліть — і пост буде вашим повідомленням, його можна буде змінювати:\n`
    + `1. ${long ? "Виділіть обидва повідомлення нижче (фото й текст)" : "Утримайте пост нижче"} → «Переслати» → Tropa Club → «${ppTopicName(it)}».\n`
    + `2. Торкніться пересланого над полем вводу → «Сховати ім'я відправника».\n`
    + `3. ${it.kind === "kalendar" ? "Надішліть — бот сам закріпить його." : past ? "Надішліть." : `Утримайте кнопку надсилання → «Запланувати повідомлення» → ${when}.`}`;
};
const ppManualHeadKb = () => ({ inline_keyboard: [[{ text: "📱 «Готові пости» в застосунку", url: appUrl(PP_URL) }]] });
const ppManualDone = (it, st) => `✅ ${it.label} · ${it.title} — вийшов у групі ${ppAtLow(berlinParts(new Date(st.pub.at)))}.\n\nЦе ваше повідомлення: змінюйте його в Telegram як завжди (утримати → «Змінити»).`;
const ppManualDoneKb = (st) => (st.pub && st.pub.link ? { inline_keyboard: [[{ text: "Відкрити в групі", url: st.pub.link }]] } : undefined);
// a9: у «Публікую сам» кнопки під постом немає (до свого повідомлення людина
// кнопку не додасть) — посилання йде останнім рядком тексту.
async function ppLinkLine(it, md, tr) {
  if (it.kind === "anons" || it.kind === "fakty") {
    if (String(md).includes(`trip=${enc(String(it.trip))}`)) return "";      // посилання вже є в тексті
    return `✍️ [Записатися в застосунку](${tripLink(it.trip, "booking")})`;
  }
  if (it.kind === "zvit" && tr) {
    const album = await ppAlbumId(it.trip, tr);
    return album ? `📸 [Фото з поїздки](${appUrl(`/?trip=${enc(String(it.trip))}&to=album&album=${enc(album)}`)})` : "";
  }
  return "";
}
const withLine = (md, line) => (line ? `${String(md).trimEnd()}\n\n${line}` : md);
const ppDoneHead = (it, st) => `✅ ${it.label} · ${it.title} — вийшов у групі ${ppAtLow(berlinParts(new Date(st.pub.at)))}.\n\nЗмінити текст у групі можна й зараз: кнопка «✏️ Змінити текст» або відповідь на пост виправленим текстом.`;
const ppDoneHeadKb = (key, st) => ({ inline_keyboard: [[{ text: "✏️ Змінити текст у групі", callback_data: `ppe:${ppHash(key)}` }], ...(st.pub && st.pub.link ? [[{ text: "Відкрити в групі", url: st.pub.link }]] : [])] });
async function ppDropCopy(T, cp) {
  let all = true;
  for (const id of [cp.head, cp.msg, cp.msg2].filter((x) => Number(x) > 0)) {
    const j = await tgCall(T.bot, "deleteMessage", { chat_id: cp.chat, message_id: Number(id) }, 8000);
    if (!(j && j.ok)) all = false;
  }
  // Старші за 48 годин Telegram видаляти не дає — тоді хоч позначаємо.
  if (!all && Number(cp.head) > 0) await tgCall(T.bot, "editMessageText", { chat_id: cp.chat, message_id: Number(cp.head), text: "♻️ Ця копія вже неактуальна.", link_preview_options: NO_PREVIEW }, 8000);
}
async function ppSendCopy(T, chat, it, tr, nowB, manual = false, kind = "") {
  const review = kind === "review";   // a10: на перевірку
  // a10: уночі (22:00–08:00) пост на перевірку приходить без звуку — уранці він уже чекає.
  const hush = review && ppHush(nowB) ? { disable_notification: true } : {};
  const d = it.latest;
  let file;
  try { file = await bridgeCall("posts_file", { name: d.image.file }, 25000); }
  catch (e) { return { ok: false, why: `картинка з Диска: ${e.message}` }; }
  const buf = Buffer.from(String(file.b64 || ""), "base64");
  if (buf.length < 100) return { ok: false, why: "картинка на Диску порожня" };
  // a9: «Публікую сам» — без кнопки, посилання останнім рядком; інструкція згори.
  const line = manual ? await ppLinkLine(it, ppTextOf(it), tr) : "";
  const md = withLine(ppTextOf(it), line);
  const html = mdToHtml(md), plain = mdPlain(md);
  const kb = manual ? null : ppButtons(it, tr, nowB);
  const head = await tgCall(T.bot, "sendMessage", { chat_id: chat, link_preview_options: NO_PREVIEW, ...hush,
    ...(review ? { text: ppRvHead(it, nowB), reply_markup: ppRvKb(it.key, d.v) } : manual ? { text: ppManualHead(it, plain.length > PP_CAPTION, nowB), reply_markup: ppManualHeadKb() } : { text: ppCopyHead(it), reply_markup: ppCopyHeadKb(it.key) }) }, 10000);
  if (!(head && head.ok)) return { ok: false, why: ppDmWhy(head) };
  const headId = head.result.message_id;
  const drop = async (ids) => { for (const id of ids) await tgCall(T.bot, "deleteMessage", { chat_id: chat, message_id: id }, 8000); };
  const photo = { field: "photo", buf, mime: String(file.mime || "image/jpeg"), name: d.image.file };
  let long = plain.length > PP_CAPTION;
  const send1 = (asHtml) => tgUpload(T.bot, "sendPhoto", { chat_id: chat, ...hush, ...(long ? {} : { caption: asHtml ? html : plain, parse_mode: asHtml ? "HTML" : "", ...(kb ? { reply_markup: kb } : {}) }) }, photo);
  let r1 = await send1(Boolean(html));
  if (!(r1 && r1.ok) && !long && html && parseErr(r1)) r1 = await send1(false);
  if (!(r1 && r1.ok) && !long && /caption is too long|MEDIA_CAPTION_TOO_LONG/i.test(String((r1 && r1.description) || ""))) { long = true; r1 = await send1(false); }
  if (!(r1 && r1.ok)) { await drop([headId]); return { ok: false, why: ppDmWhy(r1) }; }
  const msg = r1.result.message_id;
  let msg2 = 0;
  if (long) {
    const send2 = (asHtml) => tgCall(T.bot, "sendMessage", { chat_id: chat, ...hush, text: asHtml ? html : plain, ...(asHtml ? { parse_mode: "HTML" } : {}), link_preview_options: NO_PREVIEW, ...(kb ? { reply_markup: kb } : {}) }, 12000);
    let r2 = await send2(Boolean(html));
    if (!(r2 && r2.ok) && html && parseErr(r2)) r2 = await send2(false);
    if (!(r2 && r2.ok)) { await drop([msg, headId]); return { ok: false, why: ppDmWhy(r2) }; }
    msg2 = r2.result.message_id;
  }
  // a9: відбитки фото — щоб упізнати пересланий пост у групі.
  const uids = Array.isArray(r1.result && r1.result.photo) ? r1.result.photo.map((x) => String(x.file_unique_id || "")).filter(Boolean) : [];
  return { ok: true, head: headId, msg, msg2, uids, line };
}
const PP_COPY_RETRY_H = 6;           // три спроби не вдались — знову через 6 годин
// Годинник: надіслати, оновити чи прибрати копії; пост вийшов — позначити.
async function ppCopies(E, T, cfg, items, byId, nowB, S, late) {
  const copies = { ...(S.copies || {}) };
  const done = [];
  let dirty = false;
  const put = (key, val) => { copies[key] = val; dirty = true; };
  const mode = ppMode(cfg), manual = mode === "manual";
  for (const it of items) {
    if (late()) break;
    if (it.kind === "kalendar" && !manual) continue;  // календар бот публікує одразу після затвердження
    const cp = copies[it.key] || null;
    const live = Boolean(cp && cp.msg && !cp.gone && !cp.done);
    const cpMode = (cp && cp.mode) || "auto";
    if (it.status === "approved" && (!it.due || manual)) {
      if (!ppWantsCopy(it, cfg) || !it.imageReady) continue;
      const sig = ppCopySig(it, mode);
      if (cp && cp.sig === sig && live) {
        // Копія з v175 — без кнопки «✏️ Змінити текст»: додаємо.
        if (!manual && (cp.hv || 1) < PP_HEAD_V) {
          await tgCall(T.bot, "editMessageText", { chat_id: cp.chat, message_id: Number(cp.head), text: ppCopyHead(it), link_preview_options: NO_PREVIEW, reply_markup: ppCopyHeadKb(it.key) }, 8000);
          put(it.key, { ...cp, hv: PP_HEAD_V });
          done.push(`${it.key}: додав «✏️ Змінити текст»`);
        }
        continue;
      }
      if (cp && cp.sig === sig && cp.fail && (cp.n || 0) >= PP_COPY_TRIES && Date.now() - Date.parse(cp.at || 0) < PP_COPY_RETRY_H * 3600000) continue;
      const tr = it.trip ? byId[it.trip] : null;
      // Та сама версія, картинка й режим — лише міняємо текст (і рядок згори).
      if (live && cpMode === mode && cp.v === it.latest.v && cp.img === it.latest.image.file) {
        const md = manual ? withLine(ppTextOf(it), cp.line || "") : ppTextOf(it);
        const r = await ppRetext(T, cp.chat, cp, md, manual ? null : ppButtons(it, tr, nowB));
        if (r.ok) {
          const long = Number(cp.msg2) > 0;
          await tgCall(T.bot, "editMessageText", { chat_id: cp.chat, message_id: Number(cp.head), link_preview_options: NO_PREVIEW,
            ...(manual ? { text: ppManualHead(it, long, nowB), reply_markup: ppManualHeadKb() } : { text: ppCopyHead(it), reply_markup: ppCopyHeadKb(it.key) }) }, 8000);
          put(it.key, { ...cp, sig, hv: PP_HEAD_V, at: nowIso() });
          done.push(`${it.key}: оновив`);
          continue;
        }
      }
      if (live) await ppDropCopy(T, cp);
      const org = await ppOrgUid(E, T, S);
      if (!org.uid) {
        // Telegram не відповів — звичайна повторна спроба; інша причина — за 6 годин.
        const n0 = cp && cp.sig === sig && cp.fail ? cp.n || 0 : 0;
        put(it.key, { sig, fail: org.why || "не знайшов власника групи", n: org.net ? n0 + 1 : PP_COPY_TRIES, at: nowIso() });
        done.push(`${it.key}: ${org.why}`);
        continue;
      }
      const r = await ppSendCopy(T, org.uid, it, tr, nowB, manual);
      if (r.ok) {
        put(it.key, { sig, mode, chat: org.uid, to: org.name || "", head: r.head, msg: r.msg, msg2: r.msg2 || 0, v: it.latest.v, img: it.latest.image.file, hv: PP_HEAD_V, uids: r.uids || [], line: r.line || "", at: nowIso() });
        done.push(`${it.key}: ${manual ? "надіслав готовий пост" : "надіслав"}`);
      } else {
        const n = (cp && cp.sig === sig && cp.fail ? cp.n || 0 : 0);
        put(it.key, { sig, fail: r.why, n: (n >= PP_COPY_TRIES ? 0 : n) + 1, at: nowIso() });
        done.push(`${it.key}: ${r.why}`);
      }
    } else if (live) {
      const st = it.st || {};
      if (it.status === "published" && st.pub && (st.pub.msg || st.pub.manual)) {
        const isMan = Boolean(st.pub.manual);
        await tgCall(T.bot, "editMessageText", { chat_id: cp.chat, message_id: Number(cp.head), link_preview_options: NO_PREVIEW,
          ...(isMan ? { text: ppManualDone(it, st), ...(ppManualDoneKb(st) ? { reply_markup: ppManualDoneKb(st) } : {}) } : { text: ppDoneHead(it, st), reply_markup: ppDoneHeadKb(it.key, st) }) }, 8000);
        put(it.key, { ...cp, done: true, hv: PP_HEAD_V, at: nowIso() });
        done.push(`${it.key}: позначив «вийшов»`);
      } else if (it.status !== "approved" && it.status !== "check") {
        await ppDropCopy(T, cp);
        put(it.key, { ...cp, gone: true, at: nowIso() });
        done.push(`${it.key}: прибрав (затвердження скасовано)`);
      }
    } else if (cp && cp.done && !cp.gone && (cp.hv || 1) < PP_HEAD_V && cpMode === "auto" && it.status === "published" && it.st && it.st.pub && it.st.pub.msg && !it.st.pub.manual) {
      // Вийшов ще за v175 — додаємо «✏️ Змінити текст у групі».
      await tgCall(T.bot, "editMessageText", { chat_id: cp.chat, message_id: Number(cp.head), text: ppDoneHead(it, it.st), link_preview_options: NO_PREVIEW, reply_markup: ppDoneHeadKb(it.key, it.st) }, 8000);
      put(it.key, { ...cp, hv: PP_HEAD_V });
      done.push(`${it.key}: додав «✏️ Змінити текст у групі»`);
    }
  }
  if (dirty) { S.copies = copies; await putKV(E, "auto_ppk", copies); }
  return done.length ? `копії організаторові: ${done.join("; ")}` : "";
}

// ── На перевірку — одразу в Telegram (a10) ──────────────────────────
// Андрій (27.12): «ти маєш готувати [звіт] протягом максимум 1 години і
// одразу після цього кидати мені на перевірку». Щойно в теці з'являється
// нова версія — готовий пост (картинка й текст) чи варіанти картинок, —
// годинник (за ≤5 хв) надсилає її власникові групи в чат з ботом, о будь-якій
// порі (сповіщення Telegram організатор налаштовує сам). Під готовим постом —
// «✅ Затвердити», «✏️ Змінити текст», «🔁 Переробити» і «Готові пости» в
// застосунку. Затвердив тут — далі все, як із застосунку (у «Публікую сам»
// одразу приходить готовий пост для пересилання). Нова версія, затвердження
// чи переробка — над старою перевіркою пишемо, що з нею сталося, а сам пост
// прибираємо (щоб не переслати в групу не той). Стан — tg_settings «auto_pprv».
const PP_RV_TRIES = 3;
const ppHush = (nowB) => nowB.min >= PP_QUIET_FROM || nowB.min < PP_QUIET_TO;
const PP_APP_KB = () => ({ inline_keyboard: [[{ text: "📱 «Готові пости» в застосунку", url: appUrl(PP_URL) }]] });
const ppRvHead = (it, nowB) => {
  // Час виходу вже минув (звіт увечері після поїздки) — «одразу після затвердження».
  const past = Boolean(nowB) && atCmp({ date: nowB.date, min: nowB.min }, it.publishAt) >= 0;
  const when = it.kind === "kalendar" || past ? "одразу після затвердження" : ppAtLow(it.publishAt);
  return `🆕 ${it.label} · ${it.title} — готовий, перевірте.\n\nВихід: ${when}, гілка «${ppTopicName(it)}». Нижче — пост так, як він вийде. Затвердіть його, змініть текст або попросіть переробити.`;
};
const ppRvKb = (key, v) => ({ inline_keyboard: [
  [{ text: "✅ Затвердити", callback_data: `ppa:${ppHash(key)}:${v}` }],
  [{ text: "✏️ Змінити текст", callback_data: `ppe:${ppHash(key)}` }, { text: "🔁 Переробити", callback_data: `ppr:${ppHash(key)}:${v}` }],
  [{ text: "📱 «Готові пости» в застосунку", url: appUrl(PP_URL) }],
] });
const ppRvChoice = (it) => `🖼 ${it.label} · ${it.title} — варіанти картинок готові.\n\nОберіть картинку в застосунку («Готові пости») — після цього Claude складе пост, і я надішлю його вам сюди на перевірку.`;
const ppRvChoiceKb = () => ({ inline_keyboard: [[{ text: "📱 Обрати в застосунку", url: appUrl(PP_URL) }]] });
const ppRvClosed = (it, cur, cfg) => {
  const st = it.st || {};
  const name = `${it.label} · ${it.title}`;
  if (cur.kind === "choice") return st.choice && Number(st.choice.v) === cur.v ? `✅ ${name} — картинку обрано, Claude складає пост.` : `♻️ ${name} — ці варіанти вже неактуальні.`;
  if (st.approve && Number(st.approve.v) === cur.v) {
    return `✅ ${name} — затверджено.${cfg.ppManual ? " Готовий пост для пересилання — окремим повідомленням нижче." : ` Бот опублікує його ${it.kind === "kalendar" || it.due ? "одразу" : ppAtLow(it.publishAt)}.${ppWantsCopy(it, cfg) ? " Копія для вас — окремим повідомленням нижче." : ""}`}`;
  }
  if (st.pub && st.pub.at) return `✅ ${name} — уже в групі.`;
  if (st.rework && Number(st.rework.v) === cur.v) return `🔁 ${name} — передано Claude на переробку. Нову версію надішлю сюди, щойно буде готова (до години).`;
  return `♻️ ${name} — ця версія вже неактуальна.`;
};
async function ppReview(E, T, cfg, items, byId, nowB, S, late) {
  if (!cfg.ppReview) return "";
  const rv = { ...(await getKV(E, "auto_pprv", {}).catch(() => ({}))) };
  let dirty = false;
  const done = [];
  const put = (k, val) => { rv[k] = val; dirty = true; };
  const manual = ppMode(cfg) === "manual";
  for (const it of items) {
    if (late()) break;
    const v = it.latest ? it.latest.v : 0;
    const wantPost = it.status === "need_approval" && Boolean(it.latest) && it.latest.stage === "post";
    const wantChoice = it.status === "need_choice" && Boolean(it.latest) && it.latest.stage === "options";
    const kind = wantPost ? "post" : wantChoice ? "choice" : "";
    const cur = rv[it.key] || null;
    // Надіслане раніше вже не на часі (затвердили, переробка, нова версія) — так і пишемо.
    if (cur && cur.head && !cur.closed && !(cur.v === v && cur.kind === kind)) {
      for (const id of [cur.msg, cur.msg2].filter((x) => Number(x) > 0)) await tgCall(T.bot, "deleteMessage", { chat_id: cur.chat, message_id: Number(id) }, 8000).catch(() => null);
      await tgCall(T.bot, "editMessageText", { chat_id: cur.chat, message_id: Number(cur.head), text: ppRvClosed(it, cur, cfg), link_preview_options: NO_PREVIEW, reply_markup: PP_APP_KB() }, 8000).catch(() => null);
      put(it.key, { ...cur, closed: true, at: nowIso() });
      done.push(`${it.key}: v${cur.v} закрито`);
    }
    if (!kind) continue;
    if (wantPost && !it.imageReady) continue;               // картинку ще не завантажено на Диск — наступного разу
    const prev = rv[it.key] || null;
    const same = prev && prev.v === v && prev.kind === kind;
    if (same && prev.head && !prev.closed && !prev.fail) continue;   // уже на перевірці
    if (same && prev.fail && (prev.n || 0) >= PP_RV_TRIES && Date.now() - Date.parse(prev.at || 0) < PP_COPY_RETRY_H * 3600000) continue;
    const tries = (same && prev.fail ? prev.n || 0 : 0) + 1;
    const org = await ppOrgUid(E, T, S);
    if (!org.uid) { put(it.key, { v, kind, fail: org.why || "не знайшов власника групи", n: org.net ? tries : PP_RV_TRIES, at: nowIso() }); done.push(`${it.key}: ${org.why}`); continue; }
    if (wantChoice) {
      const j = await tgCall(T.bot, "sendMessage", { chat_id: org.uid, text: ppRvChoice(it), link_preview_options: NO_PREVIEW, reply_markup: ppRvChoiceKb(), ...(ppHush(nowB) ? { disable_notification: true } : {}) }, 10000);
      if (j && j.ok) { put(it.key, { v, kind, chat: org.uid, head: j.result.message_id, at: nowIso() }); done.push(`${it.key}: варіанти — повідомив`); }
      else { put(it.key, { v, kind, fail: ppDmWhy(j), n: tries, at: nowIso() }); done.push(`${it.key}: ${ppDmWhy(j)}`); }
      continue;
    }
    const r = await ppSendCopy(T, org.uid, it, it.trip ? byId[it.trip] : null, nowB, manual, "review");
    if (r.ok) { put(it.key, { v, kind, chat: org.uid, head: r.head, msg: r.msg, msg2: r.msg2 || 0, line: r.line || "", uids: r.uids || [], at: nowIso() }); done.push(`${it.key}: v${v} — на перевірку`); }
    else { put(it.key, { v, kind, fail: r.why, n: tries, at: nowIso() }); done.push(`${it.key}: ${r.why}`); }
  }
  if (dirty) await putKV(E, "auto_pprv", rv).catch(() => {});
  return done.length ? `на перевірку: ${done.join("; ")}` : "";
}
// Одразу після рішення в Telegram — закрити перевірку й (у «Публікую сам»)
// надіслати готовий пост для пересилання, не чекаючи годинника.
async function ppRvAfter(E, T, key) {
  const au = await loadAuto(E, false);
  const nowB = berlinParts();
  const { list, S, items } = await ppNow(E, au.cfg, nowB, false);
  const it = items.find((x) => x.key === key);
  if (it) {
    const byId = Object.fromEntries(list.map((x) => [x.id, x.tr]));
    await ppReview(E, T, au.cfg, [it], byId, nowB, S, () => false).catch(() => {});
    await ppCopies(E, T, au.cfg, [it], byId, nowB, S, () => false).catch(() => {});
  }
  await ppAfterChange(E, au.cfg, nowB);
}

// ── Гілки лише для читання (a10) ─────────────────────────────────────
// Андрій (27.12): «бот має обмежувати або видаляти будь-які повідомлення,
// які учасники надсилають у гілки «Анонси/звіти/інфо» та «Календар/розклад»,
// тому що ці гілки тільки для читання». Бот одразу видаляє там повідомлення
// учасників і одразу пише людині в особисті, куди писати (якщо вона колись
// відкривала бота): після кожного видалення чи лише вперше — перемикач roDm (a11). Не чіпає: власника й адміністраторів, повідомлення
// від імені групи, автоматичні пересилання з каналу, ботів і службові
// повідомлення. Саму людину не обмежує: обмеження в Telegram діють на всю
// групу, а не на одну гілку. Потрібне право бота «Видаляти повідомлення».
// Лічильник і остання помилка — tg_settings «auto_ro».
let RO_ADM = { at: 0, ids: null };
const RO_ADM_MIN = 10;          // список адміністраторів пам'ятаємо 10 хв
const RO_DM_KEEP = 500;          // a11: кому пояснення вже дійшло (для «лише вперше»)
// a12: копія тексту людини — окремим повідомленням; форматування — лише безпечне
// (custom_emoji боту без Fragment-імені Telegram не дозволяє, згадки й посилання
// він підсвітить сам).
const RO_ENT_OK = new Set(["bold", "italic", "underline", "strikethrough", "spoiler", "code", "pre", "text_link", "blockquote", "expandable_blockquote"]);
const RO_CONTENT = ["text", "photo", "video", "animation", "document", "audio", "voice", "video_note", "sticker", "poll", "contact", "location", "venue", "dice", "story", "game", "paid_media", "checklist"];
async function roAdmins(T) {
  if (RO_ADM.ids && Date.now() - RO_ADM.at < RO_ADM_MIN * 60000) return RO_ADM.ids;
  const j = await tgCall(T.bot, "getChatAdministrators", { chat_id: T.group }, 8000);
  if (!(j && j.ok && Array.isArray(j.result))) return null;   // не знаємо, хто адміністратор, — нічого не видаляємо
  RO_ADM = { at: Date.now(), ids: new Set(j.result.map((x) => Number(x && x.user && x.user.id)).filter(Boolean)) };
  return RO_ADM.ids;
}
export function roReset() { RO_ADM = { at: 0, ids: null }; }
const roTopicName = (cfg, thread) => (thread === Number(cfg.schedTopic) ? "Календар/розклад" : "Анонси/звіти/інфо");
export async function roGuard(E, T, msg, edited = false) {
  if (!msg || !msg.chat || !sameChat(T.group, msg.chat)) return false;
  const c = await ppGroupCtx(E);
  if (!c.cfg || !c.cfg.roOn) return false;
  const thread = Number(msg.message_thread_id) || 0;
  if (!thread || !c.topics.includes(thread)) return false;
  if (msg.sender_chat && Number(msg.sender_chat.id) === Number(msg.chat.id)) return false;   // адміністратор від імені групи
  if (msg.is_automatic_forward) return false;                                                // з прив'язаного каналу
  const asChannel = Boolean(msg.sender_chat);                                               // учасник пише від імені свого каналу
  const from = msg.from || {};
  if (!asChannel && from.is_bot) return false;                                               // боти, зокрема наш
  if (!RO_CONTENT.some((k) => msg[k] != null)) return false;                                // службові повідомлення не чіпаємо
  const uid = Number(from.id) || 0;
  if (!asChannel) {
    if (!uid || (c.org && uid === c.org)) return false;
    const adm = await roAdmins(T);
    if (!adm || adm.has(uid)) return false;
  }
  const d = await tgCall(T.bot, "deleteMessage", { chat_id: msg.chat.id, message_id: Number(msg.message_id) }, 8000);
  const ro = await getKV(E, "auto_ro", {}).catch(() => ({}));
  const at = nowIso();
  if (!(d && d.ok)) {
    const desc = String((d && d.description) || "");
    if (/message to delete not found/i.test(desc)) return false;                            // уже прибрали
    const why = /can't be deleted|not enough rights|CHAT_ADMIN_REQUIRED|administrator rights|have no rights/i.test(desc)
      ? "бот не може видаляти повідомлення — дайте йому право «Видаляти повідомлення»" : tgWhy(d);
    await putKV(E, "auto_ro", { ...ro, err: { at, why } }).catch(() => {});
    return false;
  }
  const dm = { ...(ro.dm || {}) };
  let told = false;
  // a11: пояснення — одразу після видалення: щоразу (roDm "each") чи лише вперше ("once").
  // Записуємо лише ті, що дійшли: людина ще не відкривала бота — спробуємо наступного разу.
  const once = c.cfg.roDm === "once";
  if (!asChannel && !(once && dm[uid])) {
    const own = msg.text != null ? String(msg.text) : msg.caption != null ? String(msg.caption) : "";
    const hasOwn = own.trim().length > 0;
    const j = await tgCall(T.bot, "sendMessage", { chat_id: uid, link_preview_options: NO_PREVIEW,
      text: `Гілка «${roTopicName(c.cfg, thread)}» групи Tropa Club — лише для читання 🙂. Усі повідомлення/питання/коментарі пиши в гілку «Чат».${hasOwn ? "\n\nТвоє повідомлення — щоб не писати заново, просто скопіюй його:" : ""}` }, 8000);   // a12: текст Андрія
    told = Boolean(j && j.ok);
    if (told) dm[uid] = at;
    // a12: сам текст — окремим повідомленням, як людина його написала.
    if (told && hasOwn) {
      const ents = (Array.isArray(msg.text != null ? msg.entities : msg.caption_entities) ? (msg.text != null ? msg.entities : msg.caption_entities) : [])
        .filter((e) => e && RO_ENT_OK.has(e.type));
      let k = await tgCall(T.bot, "sendMessage", { chat_id: uid, text: own, link_preview_options: NO_PREVIEW, ...(ents.length ? { entities: ents } : {}) }, 8000);
      if (!(k && k.ok) && ents.length) k = await tgCall(T.bot, "sendMessage", { chat_id: uid, text: own, link_preview_options: NO_PREVIEW }, 8000);   // форматування не прийняв — простим текстом
    }
  }
  const keep = Object.entries(dm).sort((a, b) => (String(a[1]) < String(b[1]) ? 1 : -1)).slice(0, RO_DM_KEEP);
  await putKV(E, "auto_ro", { n: (Number(ro.n) || 0) + 1, last: { at, thread, told }, dm: Object.fromEntries(keep) }).catch(() => {});
  return true;
}

// ── Зміна тексту поста — з застосунку чи з Telegram (a6/a7) ──────────
// Пост уже в групі — текст там змінює бот (організатор пост бота в групі
// змінити не може). Не вийшло в Telegram — нічого не зберігаємо.
// Повертає { ok, why, code, group, note, html, before, after }.
async function ppApplyEdit(E, T, cfg, key, rawText, nowB, vWant) {
  const S = await ppLoad(E);
  const st = { ...(S.states[key] || {}) };
  const latest = ((S.cache.drafts && S.cache.drafts[key]) || [])[0] || null;
  if (!latest || latest.stage !== "post" || (vWant != null && Number(vWant) !== latest.v)) return { ok: false, code: 409, why: "з'явилась новіша версія — оновіть список" };
  const v = latest.v;
  const text = String(rawText == null ? "" : rawText).replace(/\r\n/g, "\n").slice(0, 6000).trim();
  const pub = st.pub;
  const done = async (extra) => {
    await ppSave(E, key, st);
    ppAfterChange(E, cfg, nowB).catch(() => {});
    return { ok: true, ...extra };
  };
  if (pub && pub.at && pub.manual) return { ok: false, why: "цей пост опублікували ви — змініть його в Telegram (утримати → «Змінити»)" };
  if (pub && pub.at && !pub.unknown && Number(pub.msg) > 0) {
    if (Number(pub.v) !== v) return { ok: false, code: 409, why: "у групі інша версія цього поста — оновіть список" };
    const target = text || latest.text;
    const cur = pub.curText || (st.edit && Number(st.edit.v) === v && st.edit.text) || latest.text;
    let note = "";
    if (target !== cur) {
      const r = await ppEditPublished(E, T, key, st, target, nowB);
      if (!r.ok) return { ok: false, why: r.why };
      note = r.note || "";
    }
    if (!text || text === latest.text) delete st.edit;
    else st.edit = { v, text, at: nowIso() };
    st.pub = { ...pub, curText: target, editedAt: nowIso() };
    return done({ group: true, note, before: cur, after: target, st });
  }
  const before = (st.edit && Number(st.edit.v) === v && st.edit.text) || latest.text;
  if (!text || text === latest.text) delete st.edit;
  else st.edit = { v, text, at: nowIso() };
  // Змінили текст уже затвердженого — затвердження лишається: правив сам організатор.
  return done({ group: false, html: text ? mdToHtml(text) !== null : true, before, after: text || latest.text, st });
}

// ── Правка тексту прямо в Telegram (a7) ─────────────────────────────
// Форматування повідомлення Telegram (entities) → наша розмітка:
// **жирний**, *курсив*, __підкреслений__, ~~закреслений~~, [текст](посилання),
// рядки цитати з «> ». Вкладати стилі один в одний наша розмітка не вміє —
// тоді лишаємо зовнішній. Зсуви в entities — у UTF-16, як і рядки JS.
const TG_STYLE = { bold: "**", italic: "*", underline: "__", strikethrough: "~~" };
export function tgToMd(text, entities) {
  const s = String(text || "");
  const ents = (Array.isArray(entities) ? entities : [])
    .filter((e) => e && Number.isInteger(e.offset) && Number.isInteger(e.length) && e.length > 0 && e.offset >= 0 && e.offset + e.length <= s.length);
  const over = (a, b) => a.offset < b.offset + b.length && b.offset < a.offset + a.length;
  const inside = (a, b) => a.offset >= b.offset && a.offset + a.length <= b.offset + b.length;
  const links = ents.filter((e) => e.type === "text_link" && /^https?:\/\/[^\s)]+$/i.test(String(e.url || "")));
  const styles = [];
  for (const e of ents.filter((x) => TG_STYLE[x.type]).sort((a, b) => a.offset - b.offset || b.length - a.length)) {
    if (styles.some((o) => over(o, e))) continue;
    if (links.some((l) => over(l, e) && !inside(l, e) && !inside(e, l))) continue;
    styles.push(e);
  }
  // Діапазон → шматки по рядках, без пробілів по краях (інакше розмітка не спрацює).
  const segs = (a, b) => {
    const out = [];
    let i = a;
    while (i < b) {
      let j = s.indexOf("\n", i);
      if (j < 0 || j > b) j = b;
      let x = i, y = j;
      while (x < y && /\s/.test(s[x])) x++;
      while (y > x && /\s/.test(s[y - 1])) y--;
      if (y > x) out.push([x, y]);
      i = j + 1;
    }
    return out;
  };
  const ins = [];
  // rank: 0 — «> » на початку рядка; закриття — перед відкриттями; зовнішнє
  // відкривається першим і закривається останнім (за довжиною шматка).
  for (const e of styles) for (const [x, y] of segs(e.offset, e.offset + e.length)) {
    const m = TG_STYLE[e.type];
    ins.push({ pos: x, str: m, open: true, len: y - x, kind: 1 }, { pos: y, str: m, open: false, len: y - x, kind: 1 });
  }
  for (const e of links) for (const [x, y] of segs(e.offset, e.offset + e.length)) {
    ins.push({ pos: x, str: "[", open: true, len: y - x, kind: 2 }, { pos: y, str: `](${e.url})`, open: false, len: y - x, kind: 2 });
  }
  for (const e of ents.filter((x) => x.type === "blockquote" || x.type === "expandable_blockquote")) {
    const a = e.offset, b = e.offset + e.length;
    for (let p = a; p < b; p++) if (p === a ? (p === 0 || s[p - 1] === "\n") : s[p - 1] === "\n") ins.push({ pos: p, str: "> ", quote: true });
    if (a > 0 && s[a - 1] !== "\n") ins.push({ pos: a, str: "\n> ", quote: true });
  }
  ins.sort((p, q) => {
    if (p.pos !== q.pos) return p.pos - q.pos;
    if (p.quote !== q.quote) return p.quote ? -1 : 1;
    if (p.open !== q.open) return p.open ? 1 : -1;
    if (p.open) return q.len - p.len || p.kind - q.kind;     // ширше — назовні; стиль — поза посиланням
    return p.len - q.len || q.kind - p.kind;
  });
  let out = "", at = 0;
  for (const x of ins) { out += s.slice(at, x.pos) + x.str; at = x.pos; }
  out += s.slice(at);
  return out.replace(/\r\n/g, "\n").trim();
}
// Чи є в тексті розмітка (жирний, курсив, цитата, посилання…).
const hasMd = (md) => /\*\*|__|~~|(^|\n)>|\]\(https?:|(^|[^*\w])\*[^\s*]/.test(String(md || ""));
async function getKV(E, key, d) {
  const rows = (await db(E, "GET", `tg_settings?key=eq.${enc(key)}&select=value`)) || [];
  return rows[0] ? parseJson(rows[0].value, d) : d;
}
const PP_ASK_KEEP = 20, PP_ASK_MIN = 30;   // пам'ятаємо 20 останніх; без «Відповісти» — 30 хв
const ppHash = (key) => hashOf(`pp|${key}`);
async function ppRememberAsk(E, mid, rec) {
  const asks = await getKV(E, "auto_ppask", {}).catch(() => ({}));
  asks[String(mid)] = { ...rec, at: nowIso() };
  const keep = Object.entries(asks).sort((a, b) => (String(a[1].at) < String(b[1].at) ? 1 : -1)).slice(0, PP_ASK_KEEP);
  await putKV(E, "auto_ppask", Object.fromEntries(keep)).catch(() => {});
}
// Кнопки під копією чи постом на перевірці: «✏️ Змінити текст» (ppe:<відбиток
// ключа>), a10 — «✅ Затвердити» (ppa:<відбиток>:<версія>) і «🔁 Переробити» (ppr:…).
export async function ppTgButton(E, T, cq) {
  const uid = Number(cq && cq.from && cq.from.id);
  const answer = (t, alert = false) => tgCall(T.bot, "answerCallbackQuery", { callback_query_id: cq.id, ...(t ? { text: t, show_alert: alert } : {}) }, 4000).catch(() => null);
  const m = String((cq && cq.data) || "").match(/^pp([aer]):([a-z0-9]{1,16})(?::(\d{1,5}))?$/);
  if (!m || !uid) { await answer(); return null; }
  const op = m[1];
  const S = await ppLoad(E);
  const org = S.meta && S.meta.org;
  if (!org || Number(org.uid) !== uid) { await answer("Ця кнопка — лише для організатора."); return null; }
  // a10: кнопки є й під постом на перевірці — шукаємо серед копій і всіх готових постів.
  const keys = [...new Set([...Object.keys(S.copies || {}), ...Object.keys((S.cache && S.cache.drafts) || {})])];
  const key = keys.find((k) => ppHash(k) === m[2]);
  const latest = key ? ((S.cache.drafts && S.cache.drafts[key]) || [])[0] : null;
  if (op === "a" || op === "r") {
    if (!key || !latest) { await answer("Цього поста вже немає серед готових — відкрийте «Готові пости» в застосунку.", true); return null; }
    if (Number(m[3]) !== latest.v) { await answer("Уже є новіша версія — вона окремим повідомленням. Перевірте її.", true); return null; }
    const st0 = { ...(S.states[key] || {}) };
    if (st0.pub && st0.pub.at && !st0.pub.unknown) { await answer("Цей пост уже в групі.", true); return null; }
    if (op === "a") {
      if (latest.stage !== "post") { await answer("Це ще варіанти картинок — оберіть картинку в застосунку.", true); return null; }
      if (st0.approve && Number(st0.approve.v) === latest.v) { await answer("Уже затверджено."); return null; }
      st0.approve = { v: latest.v, at: nowIso(), by: "tg" };
      delete st0.rework; delete st0.fail;
      await ppSave(E, key, st0);
      await answer("✅ Затверджено");
      await ppRvAfter(E, T, key).catch(() => {});
      return null;
    }
    // «🔁 Переробити» — що саме змінити, людина пише відповіддю.
    await answer();
    const k0 = key.split("-")[0];
    const tr0 = k0 !== "kalendar" ? await loadTrip(E, key.slice(k0.length + 1)).catch(() => null) : null;
    const chat0 = cq.message && cq.message.chat ? cq.message.chat.id : uid;
    const j0 = await tgCall(T.bot, "sendMessage", { chat_id: chat0, link_preview_options: NO_PREVIEW,
      text: `🔁 ${PP_LABEL[k0] || "Пост"}${tr0 ? ` · ${titleOf(tr0)}` : ""} — що змінити? Напишіть відповіддю на це повідомлення: картинку, текст, тон — як вам потрібно. Claude переробить, і нова версія прийде сюди до години.`,
      reply_markup: { force_reply: true, input_field_placeholder: "Що змінити" } }, 8000);
    if (j0 && j0.ok && j0.result) await ppRememberAsk(E, j0.result.message_id, { key, op: "rework", v: latest.v });
    return null;
  }
  if (!key || !latest || latest.stage !== "post") { await answer("Цього поста вже немає серед готових — відкрийте «Готові пости» в застосунку.", true); return null; }
  const st = S.states[key] || {};
  const pubOk = Boolean(st.pub && st.pub.at && !st.pub.unknown && Number(st.pub.msg) > 0 && Number(st.pub.v) === latest.v);
  const cur = (pubOk && st.pub.curText) || (st.edit && Number(st.edit.v) === latest.v && st.edit.text) || latest.text;
  const chat = cq.message && cq.message.chat ? cq.message.chat.id : uid;
  const kind = key.split("-")[0];
  const tr = kind !== "kalendar" ? await loadTrip(E, key.slice(kind.length + 1)).catch(() => null) : null;
  const html = mdToHtml(cur), plain = mdPlain(cur);
  if (plain.length > 4000) { await answer("Текст задовгий, щоб правити його тут, — змініть його в застосунку («Готові пости»).", true); return null; }
  await answer();
  await tgCall(T.bot, "sendMessage", { chat_id: chat, link_preview_options: NO_PREVIEW,
    text: `✏️ ${PP_LABEL[kind] || "Пост"}${tr ? ` · ${titleOf(tr)}` : ""} — нижче теперішній текст${pubOk ? " (такий, як зараз у групі)" : ""}.\n\n1. Утримайте його → «Копіювати».\n2. Вставте в поле повідомлення (відповідь уже відкрита) і виправте. Жирний, курсив і посилання зберігаються.\n3. Надішліть — бот замінить текст ${pubOk ? "у пості в групі" : "у пості, який вийде"}.` }, 8000);
  const j = await tgCall(T.bot, "sendMessage", { chat_id: chat, text: html || plain, ...(html ? { parse_mode: "HTML" } : {}), link_preview_options: NO_PREVIEW,
    reply_markup: { force_reply: true, input_field_placeholder: "Виправлений текст поста" } }, 10000);
  if (j && j.ok && j.result) await ppRememberAsk(E, j.result.message_id, { key });
  return null;
}
// Повідомлення організатора в чаті з ботом: відповідь на копію поста чи на
// текст після «✏️ Змінити текст» (а також правка цієї відповіді) — новий
// текст поста. Інші повідомлення — не наші (null).
export async function ppTgMessage(E, T, msg) {
  const uid = Number(msg && msg.from && msg.from.id);
  const text = String((msg && (msg.text != null ? msg.text : msg.caption)) || "");
  if (!uid || /^\/[A-Za-z]/.test(text.trim())) return null;
  const S = await ppLoad(E);
  const org = S.meta && S.meta.org;
  if (!org || Number(org.uid) !== uid) return null;
  const asks = await getKV(E, "auto_ppask", {}).catch(() => ({}));
  const rid = msg.reply_to_message ? Number(msg.reply_to_message.message_id) : 0;
  let key = "", ask = null;
  if (rid) {
    if (asks[String(rid)] && asks[String(rid)].key) { ask = asks[String(rid)]; key = ask.key; }
    else {
      for (const [k, cp] of Object.entries(S.copies || {})) {
        if (cp && Number(cp.chat) === uid && [cp.head, cp.msg, cp.msg2].some((x) => Number(x) > 0 && Number(x) === rid)) { key = k; break; }
      }
      // a10: відповідь на пост на перевірці — теж новий текст.
      if (!key) {
        const rv = await getKV(E, "auto_pprv", {}).catch(() => ({}));
        for (const [k, x] of Object.entries(rv || {})) {
          if (x && !x.closed && Number(x.chat) === uid && [x.head, x.msg, x.msg2].some((y) => Number(y) > 0 && Number(y) === rid)) { key = k; break; }
        }
      }
    }
    if (!key) return null;
  } else {
    // Без «Відповісти» — лише одразу після «✏️ Змінити текст» чи «🔁 Переробити».
    const last = Object.values(asks).filter((a) => a && a.key && Date.now() - Date.parse(a.at || 0) < PP_ASK_MIN * 60000)
      .sort((a, b) => (String(a.at) < String(b.at) ? 1 : -1))[0];
    if (!last) return null;
    ask = last; key = last.key;
  }
  if (!PP_KEY_RE.test(key)) return null;
  const answer = (t, kb) => ({ method: "sendMessage", chat_id: msg.chat.id, text: t, link_preview_options: NO_PREVIEW,
    reply_parameters: { message_id: msg.message_id, allow_sending_without_reply: true }, ...(kb ? { reply_markup: kb } : {}) });
  // a10: «🔁 Переробити» — у відповіді те, що змінити.
  if (ask && ask.op === "rework") {
    if (msg.text == null) return answer("Напишіть, будь ласка, текстом, що змінити.");
    const comment = clean(msg.text, 1500);
    if (!comment) return answer("Порожньо — нічого не передав.");
    const S2 = await ppLoad(E);
    const latest = ((S2.cache.drafts && S2.cache.drafts[key]) || [])[0] || null;
    if (!latest || latest.v !== Number(ask.v)) return answer("Уже є новіша версія — перевірте її (вона окремим повідомленням).");
    const st = { ...(S2.states[key] || {}) };
    if (st.pub && st.pub.at && !st.pub.unknown) return answer("Цей пост уже в групі — переробляти пізно.");
    st.rework = { v: latest.v, comment, at: nowIso(), by: "tg" };
    delete st.approve;
    if (latest.stage === "options") delete st.choice;
    await ppSave(E, key, st);
    await ppRvAfter(E, T, key).catch(() => {});
    return answer("🔁 Передав Claude. Нова версія прийде сюди, щойно буде готова (до години).");
  }
  if (msg.text == null) return answer("Надішліть, будь ласка, новий текст поста текстовим повідомленням.");
  const md = tgToMd(msg.text, msg.entities);
  if (!md) return answer("Текст порожній — нічого не змінив.");
  const au = await loadAuto(E, false);
  const nowB = berlinParts();
  const r = await ppApplyEdit(E, T, au.cfg, key, md, nowB, null);
  if (!r.ok) return answer(`⚠️ Текст не змінено: ${r.why}.`);
  const warn = hasMd(r.before) && !hasMd(r.after)
    ? "\n\nУвага: у новому тексті немає жирного, курсиву чи посилань. Якщо це випадково — виділіть потрібні слова й зробіть їх жирними (меню форматування Telegram) і надішліть ще раз."
    : "";
  // Копія в цьому чаті — теж з новим текстом.
  try {
    const { list, S: S2, items } = await ppNow(E, au.cfg, nowB, false);
    const it = items.find((x) => x.key === key);
    const byId = Object.fromEntries(list.map((x) => [x.id, x.tr]));
    if (it && it.status === "approved") {
      await ppCopies(E, T, au.cfg, [it], byId, nowB, S2, () => false);
      return answer(`✅ Готово — так пост і вийде ${ppAtLow(it.publishAt)}.${warn}`);
    }
    if (r.group) {
      const cp = (S2.copies || {})[key];
      if (cp && cp.msg && !cp.gone) await ppRetext(T, cp.chat, cp, r.after, await ppGroupKb(E, key, r.st, nowB)).catch(() => null);
      const link = r.st && r.st.pub && r.st.pub.link;
      return answer(`✅ Пост у групі змінено.${r.note ? ` (${r.note})` : ""}${warn}`, link ? { inline_keyboard: [[{ text: "Відкрити в групі", url: link }]] } : null);
    }
    if (it && it.status === "need_approval") {
      // a10: пост на перевірці — оновлюємо й його.
      const rv = await getKV(E, "auto_pprv", {}).catch(() => ({}));
      const rec = rv && rv[key];
      if (rec && !rec.closed && rec.kind === "post" && Number(rec.v) === it.latest.v && Number(rec.msg) > 0) {
        const rkb = au.cfg.ppManual ? null : ppButtons(it, it.trip ? byId[it.trip] : null, nowB);   // кнопки — як вийде
        await ppRetext(T, rec.chat, rec, withLine(r.after, rec.line || ""), rkb).catch(() => null);
        return answer(`✅ Текст збережено — пост на перевірці оновлено. Затвердьте його кнопкою «✅ Затвердити» над постом.${warn}`);
      }
      return answer(`✅ Текст збережено. Пост ще не затверджено — затвердьте його в застосунку («Готові пости»).${warn}`);
    }
  } catch { /* копію оновить годинник */ }
  return answer(r.group ? `✅ Пост у групі змінено.${warn}` : `✅ Текст збережено.${warn}`);
}

// ── Пост організатора в гілці (a9) ───────────────────────────────────
// «Публікую сам»: організатор пересилає готовий пост з чату з ботом у гілку
// (зі «Сховати ім'я відправника», як заплановане). Коли пост з'являється,
// упізнаємо його за фото (file_unique_id копії) й позначаємо опублікованим.
let PP_GC = { at: 0 };
const sameChat = (g, chat) => {
  const s = String(g || "").trim();
  if (!s || !chat) return false;
  return s.startsWith("@") ? String(chat.username || "").toLowerCase() === s.slice(1).toLowerCase() : String(chat.id) === s;
};
async function ppGroupCtx(E) {
  if (PP_GC.at && Date.now() - PP_GC.at < 5 * 60000) return PP_GC;
  const [meta, au] = await Promise.all([getKV(E, "auto_ppx", {}).catch(() => ({})), loadAuto(E, false).catch(() => ({ cfg: normCfg(null) }))]);
  PP_GC = { at: Date.now(), org: Number(meta && meta.org && meta.org.uid) || 0, topics: [au.cfg.annTopic, au.cfg.schedTopic].map(Number).filter((x) => x > 0), cfg: au.cfg };
  return PP_GC;
}
export function ppGroupReset() { PP_GC = { at: 0 }; }
const ppStripLine = (md, line) => { const t = String(md || "").trimEnd(); return line && t.endsWith(line) ? t.slice(0, t.length - line.length).trimEnd() : t; };
async function ppNameOf(E, key) {
  const kind = String(key).split("-")[0];
  if (kind === "kalendar") return { label: PP_LABEL.kalendar, title: monthName(key.slice(9)) };
  const tr = await loadTrip(E, key.slice(kind.length + 1)).catch(() => null);
  return { label: PP_LABEL[kind] || "Пост", title: tr ? titleOf(tr) : "" };
}
export async function ppTgGroup(E, T, msg, edited = false) {
  if (!msg || !msg.chat || !sameChat(T.group, msg.chat)) return null;
  const c = await ppGroupCtx(E);
  const thread = Number(msg.message_thread_id) || 0;
  if (!c.topics.includes(thread)) return null;              // лише гілки анонсів і календаря
  const fromOrg = (c.org && msg.from && Number(msg.from.id) === c.org) || (msg.sender_chat && Number(msg.sender_chat.id) === Number(msg.chat.id));
  if (!fromOrg) return null;
  const hasPhoto = Array.isArray(msg.photo) && msg.photo.length > 0;
  if (!hasPhoto && msg.text == null && msg.caption == null) return null;
  const S = await ppLoad(E);
  const nowB = berlinParts();
  const copies = S.copies || {};
  if (edited) {
    // Організатор змінив свій пост — новий текст для навчання Claude.
    for (const [key, st0] of Object.entries(S.states || {})) {
      const pub = st0 && st0.pub;
      if (!pub || !pub.manual) continue;
      const isMain = Number(pub.msg) > 0 && Number(pub.msg) === Number(msg.message_id);
      const isText = Number(pub.msg2) > 0 && Number(pub.msg2) === Number(msg.message_id);
      if (!isMain && !isText) continue;
      if (isMain && Number(pub.msg2) > 0) return null;         // довгий пост: текст — у другому повідомленні
      const raw = msg.caption != null ? tgToMd(msg.caption, msg.caption_entities) : msg.text != null ? tgToMd(msg.text, msg.entities) : null;
      if (raw == null) return null;
      await ppSave(E, key, { ...st0, pub: { ...pub, curText: ppStripLine(raw, (copies[key] || (S.reviews || {})[key] || {}).line), editedAt: nowIso() } });
      ppAfterChange(E, c.cfg, nowB).catch(() => {});
      return null;
    }
    return null;
  }
  if (hasPhoto) {
    const uids = msg.photo.map((x) => String(x.file_unique_id || "")).filter(Boolean);
    let key = Object.keys(copies).find((k) => { const cp = copies[k]; return cp && !cp.gone && Array.isArray(cp.uids) && cp.uids.some((u) => uids.includes(u)); }) || "";
    let cp = key ? copies[key] : null;
    // a10: переслали пост просто з перевірки, не натиснувши «Затвердити», — теж упізнаємо.
    const rvs = S.reviews || {};
    let fromReview = false;
    if (!key) {
      key = Object.keys(rvs).find((k) => { const x = rvs[k]; return x && x.kind === "post" && Array.isArray(x.uids) && x.uids.some((u) => uids.includes(u)); }) || "";
      if (key) { cp = rvs[key]; fromReview = true; }
    }
    if (!key) return null;
    const st = { ...(S.states[key] || {}) };
    if (st.pub && st.pub.at && !st.pub.unknown && (Number(st.pub.msg) === Number(msg.message_id) || !st.pub.manual)) return null;
    const latest = ((S.cache.drafts && S.cache.drafts[key]) || [])[0] || null;
    const v = Number(cp.v) || (latest ? latest.v : 0);
    const cap = msg.caption != null ? ppStripLine(tgToMd(msg.caption, msg.caption_entities), cp.line) : "";
    const fwd = Boolean(msg.forward_origin || msg.forward_from || msg.forward_from_chat || msg.forward_sender_name || msg.forward_date);
    st.pub = { at: nowIso(), v, msg: Number(msg.message_id), msg2: 0, thread, link: msgLink(T, thread, msg.message_id), manual: true, by: "you", fwd, ...(cap ? { curText: cap } : {}) };
    delete st.fail;
    if (fromReview) { if (!(st.approve && Number(st.approve.v) === v)) st.approve = { v, at: nowIso(), by: "forward" }; delete st.rework; }
    S.states[key] = st;
    await ppSave(E, key, st);
    if (!cap) await putKV(E, "auto_ppwait", { key, thread, until: Date.now() + 3 * 60000 }).catch(() => {});
    const nm = await ppNameOf(E, key);
    // Календар закріплюємо самі (старий — відкріплюємо), як і раніше.
    if (key.startsWith("kalendar-")) {
      const p = await tgCall(T.bot, "pinChatMessage", { chat_id: T.group, message_id: Number(msg.message_id), disable_notification: true }, 8000);
      const prev = S.meta && S.meta.calPin;
      if (p && p.ok && prev && prev.msg && Number(prev.msg) !== Number(msg.message_id)) await tgCall(T.bot, "unpinChatMessage", { chat_id: T.group, message_id: Number(prev.msg) }, 8000).catch(() => null);
      if (p && p.ok) { S.meta = { ...(S.meta || {}), calPin: { msg: Number(msg.message_id), month: key.slice(9), at: nowIso() } }; await putKV(E, "auto_ppx", S.meta).catch(() => {}); }
    }
    if (cp.chat && cp.head) {
      const kb = ppManualDoneKb(st);
      await tgCall(T.bot, "editMessageText", { chat_id: cp.chat, message_id: Number(cp.head), text: ppManualDone(nm, st), link_preview_options: NO_PREVIEW, ...(kb ? { reply_markup: kb } : {}) }, 8000);
      if (fwd) {
        await tgCall(T.bot, "sendMessage", { chat_id: cp.chat, link_preview_options: NO_PREVIEW,
          text: `⚠️ ${nm.label} · ${nm.title}: пост у групі з підписом «Переслано від…» — таке повідомлення Telegram не дасть змінити. Якщо хочете правити його, видаліть пост у групі й перешліть ще раз, увімкнувши «Сховати ім'я відправника».` }, 8000);
      }
    }
    if (fromReview) await putKV(E, "auto_pprv", { ...rvs, [key]: { ...cp, closed: true, at: nowIso() } }).catch(() => {});
    else await putKV(E, "auto_ppk", { ...copies, [key]: { ...cp, done: true, at: nowIso() } }).catch(() => {});
    ppAfterChange(E, c.cfg, nowB).catch(() => {});
    return null;
  }
  // Довгий пост: текст іде окремим повідомленням одразу після фото.
  if (msg.text != null) {
    const w = await getKV(E, "auto_ppwait", {}).catch(() => ({}));
    if (!w || !w.key || Number(w.thread) !== thread || Date.now() > Number(w.until || 0)) return null;
    const st0 = S.states[w.key];
    const pub = st0 && st0.pub;
    if (!pub || !pub.manual || Number(pub.msg2) > 0) return null;
    await ppSave(E, w.key, { ...st0, pub: { ...pub, msg2: Number(msg.message_id), curText: ppStripLine(tgToMd(msg.text, msg.entities), (copies[w.key] || (S.reviews || {})[w.key] || {}).line) } });
    await putKV(E, "auto_ppwait", {}).catch(() => {});
    ppAfterChange(E, c.cfg, nowB).catch(() => {});
  }
  return null;
}

// ── Нагадування організаторові ──────────────────────────────────────
// Кожне — один раз (ключ у журналі). Кілька за раз — одним сповіщенням.
async function ppRemind(E, items, nowB, origin, cfg = {}) {
  if (nowB.min >= PP_QUIET_FROM || nowB.min < PP_QUIET_TO) return "нагадування — вранці (з 22:00 до 08:00 не будимо)";
  const now = { date: nowB.date, min: nowB.min };
  const cand = [];
  // a10: версія вже в Telegram на перевірці — push «нові пости» не дублюємо.
  const rv = cfg.ppReview ? await getKV(E, "auto_pprv", {}).catch(() => ({})) : {};
  const inTg = (it, v) => Boolean(rv && rv[it.key] && rv[it.key].head && !rv[it.key].fail && Number(rv[it.key].v) === v);
  for (const it of items) {
    const name = `${it.label} · ${it.title}`;
    const v = it.latest ? it.latest.v : 0;
    if (it.status === "need_choice" && !inTg(it, v)) cand.push({ key: `ppnew:${it.key}:v${v}`, line: `оберіть картинку — ${name}` });
    if (it.status === "need_approval" && !inTg(it, v)) cand.push({ key: `ppnew:${it.key}:v${v}`, line: `затвердьте — ${name}${it.kind === "kalendar" ? "" : ` (вихід ${ppAtText(it.publishAt)})`}` });
    if ((it.status === "need_choice" || it.status === "need_approval") && it.kind !== "kalendar") {
      const left = atMinutes(now, it.publishAt);
      if (left > 0 && left <= 6 * 60) cand.push({ key: `ppdue:${it.key}`, line: `через ${Math.max(1, Math.round(left / 60))} год має вийти — ${name}` });
      if (left <= 0) cand.push({ key: `pplate:${it.key}`, line: `не вийшло вчасно, чекає на вас — ${name}` });
    }
    if (it.status === "need_inputs" && now.min >= 17 * 60) cand.push({ key: `ppin:${it.key}`, line: `додайте фото й цитату до 20:00 — ${name}` });
    // a9: «Публікую сам» — пост мав уже вийти, а в гілці його немає.
    if (cfg.ppManual && it.status === "approved" && it.kind !== "kalendar" && -atMinutes(now, it.publishAt) >= 15) {
      cand.push({ key: `ppman:${it.key}:v${v}`, line: `ще не в групі — перешліть його з чату з ботом: ${name}` });
    }
    if (it.status === "need_list") {
      const d = Number(now.date.slice(8, 10));
      if (d >= 21 && now.min >= 10 * 60) cand.push({ key: `pplist:${it.key}:a`, line: `затвердьте поїздки на ${it.title.toLowerCase()} — після цього зроблю календар` });
      if (d >= 23 && now.min >= 10 * 60) cand.push({ key: `pplist:${it.key}:b`, line: `календар на ${it.title.toLowerCase()} чекає на ваш список поїздок` });
    }
  }
  const fresh = [];
  for (const c of cand) {
    let ok = false;
    try { ok = await claimKey(E, c.key); } catch { ok = false; }
    if (ok && !fresh.some((x) => x.line === c.line)) fresh.push(c);
  }
  if (!fresh.length) return "нагадувати нема про що";
  const one = fresh.length === 1;
  const body = one ? fresh[0].line.charAt(0).toUpperCase() + fresh[0].line.slice(1) + "." : fresh.slice(0, 5).map((x) => `• ${x.line}`).join("\n") + (fresh.length > 5 ? `\n…і ще ${fresh.length - 5}` : "");
  const r = await pushSend(origin, { msgs: { uk: { title: one ? "Готові пости" : `Готові пости: ${fresh.length} справи`, body } }, url: PP_URL, tag: "tropa-posts", onlyAdmin: true });
  return `нагадування: ${fresh.length}${r.ok ? "" : ` — не дійшло (${r.note})`}`;
}

// ── _plan.json для моїх сесій ───────────────────────────────────────
function ppTripInfo(id, tr, taken) {
  const spots = Number(tr.spots) || 0, tk = Number(taken[id]) || 0;
  const legs = Array.isArray(tr.legs) ? tr.legs.filter((l) => l && (l.from || l.to)) : [];
  const first = legs[0] || {}, last = legs[legs.length - 1] || {};
  const tmin = (s) => { const m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const a = tmin(first.fromTime), b = tmin(last.toTime);
  return {
    id, title: titleOf(tr), subtitle: oneLine(tx(tr.subtitle, "uk"), 200), date: String(tr.date || "").slice(0, 10), weekday: WD_LONG.uk[dowOf(tr.date)],
    type: String(tr.placeType || ""), typeLabel: PLACE_LABEL[tr.placeType] || "",
    about: clean(tx(tr.about, "uk"), 1800),
    route: (Array.isArray(tr.route) ? tr.route : []).map((p) => oneLine(tx(p && p.name, "uk"), 100)).filter(Boolean).slice(0, 12),
    bonus: (Array.isArray(tr.bonus) ? tr.bonus : []).map((x) => oneLine(tx(x && x.name, "uk"), 100)).filter(Boolean).slice(0, 6),
    cafes: (Array.isArray(tr.cafes) ? tr.cafes : []).map((c) => oneLine(tx(c && c.name, "uk"), 80)).filter(Boolean).slice(0, 6),
    difficulty: String(tr.difficulty || ""), distanceKm: tr.distanceKm || "", durationHrs: tr.durationHrs || "", ascentM: tr.ascentM || "",
    meetingPoint: oneLine(tx(tr.meetingPoint, "uk"), 200), meetTime: String(tr.meetTime || ""),
    trainOut: first.from ? `${first.from} ${first.fromTime || ""} → ${last.to || ""} ${last.toTime || ""}`.replace(/\s+/g, " ").trim() : "",
    travelMinutes: a != null && b != null && b > a ? b - a : null,
    returnTime: String(tr.returnTime || ""), priceNote: oneLine(tx(tr.priceNote, "uk"), 240),
    spots, taken: tk, left: spots ? Math.max(0, spots - tk) : null, deadline: String(tr.deadline || ""),
    link: tripLink(id, "booking"), appImage: typeof tr.image === "string" ? tr.image.slice(0, 400) : "",
    savedText: postTextOf(tr).slice(0, 2500),
  };
}
// a6: як організатор правив мої тексти (claude → final) і що вже виходило
// в групі — щоб кожен новий пост звучав інакше, а будова й посил лишались.
const PP_STYLE_EDITS = 8, PP_STYLE_RECENT = 4;
const sameTxt = (a, b) => String(a || "").replace(/\s+/g, " ").trim() === String(b || "").replace(/\s+/g, " ").trim();
export function ppStyle(S, byId = {}) {
  const rows = [];
  for (const [key, st] of Object.entries(S.states || {})) {
    const m = String(key).match(/^(anons|fakty|zvit|kalendar)-(.+)$/);
    if (!m || !st || typeof st !== "object") continue;
    const pubOk = Boolean(st.pub && st.pub.at && !st.pub.unknown && Number(st.pub.v) > 0);
    const v = pubOk ? Number(st.pub.v) : st.approve ? Number(st.approve.v) : 0;
    if (!v) continue;
    const d = ((S.cache.drafts && S.cache.drafts[key]) || []).find((x) => x && x.v === v && x.stage === "post" && x.text);
    if (!d) continue;
    // a9: пост, який опублікував сам організатор, — його остаточний текст.
    const manualTxt = pubOk && st.pub.manual && typeof st.pub.curText === "string" && st.pub.curText.trim() ? st.pub.curText : "";
    const mine = manualTxt || (st.edit && Number(st.edit.v) === v && typeof st.edit.text === "string" && st.edit.text.trim() ? st.edit.text : "");
    const tr = m[1] !== "kalendar" ? byId[m[2]] : null;
    rows.push({
      key, kind: m[1], title: tr ? titleOf(tr) : m[1] === "kalendar" ? monthName(m[2]) : "",
      at: String((pubOk ? st.pub.at : st.approve && st.approve.at) || ""),
      published: pubOk, claude: d.text, final: mine || d.text, edited: Boolean(mine) && !sameTxt(mine, d.text),
      group: pubOk ? String(st.pub.curText || mine || d.text) : "",
    });
  }
  rows.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  const recent = {};
  for (const k of ["anons", "fakty", "zvit", "kalendar"]) {
    recent[k] = rows.filter((r) => r.kind === k && r.published).slice(0, PP_STYLE_RECENT).map((r) => ({ key: r.key, title: r.title, at: r.at, text: r.group }));
  }
  return {
    about: "edits — мій текст (claude) і як його виправив організатор (final): що він прибирає, додає, як переформульовує — так і пиши далі. recent — що вже виходило в групі, за видами: новий пост того ж виду — з іншим хуком, іншим закликом і іншими зворотами. Будова й посил — незмінні: тригер, хук, інтерес, заклик (call to action), продаючий тон; факти, дати, місця, дедлайн — лише з поїздки.",
    edits: rows.filter((r) => r.edited).slice(0, PP_STYLE_EDITS).map((r) => ({ key: r.key, kind: r.kind, title: r.title, at: r.at, published: r.published, claude: r.claude, final: r.final })),
    recent,
  };
}
export function ppPlan(items, list, taken, S, nowB) {
  const byId = Object.fromEntries(list.map((x) => [x.id, x.tr]));
  const fileInfo = (name) => { const f = S.cache.files[name]; return f ? { file: name, id: f.id, url: `https://drive.google.com/uc?export=download&id=${f.id}` } : { file: name, missing: true }; };
  return {
    about: "Tropa Club — готові пости. Пише годинник застосунку; читає Claude. todo: claude — моя черга, you — організатора.",
    generated: `${nowB.date} ${hm(nowB.min)} (Europe/Berlin)`,
    folder: S.cache.folder || null,
    lastSync: S.cache.at || "",
    syncErrors: S.cache.errors || [],
    style: ppStyle(S, byId),
    items: items.filter((it) => it.status !== "expired" || it.latest).map((it) => {
      const st = it.st || {};
      const tr = it.trip ? byId[it.trip] : null;
      const nextV = (it.latest ? it.latest.v : 0) + 1;
      return {
        key: it.key, kind: it.kind, label: it.label, status: it.status, todo: it.todo,
        publishAt: it.kind === "kalendar" ? "одразу після затвердження" : `${it.publishAt.date} ${hm(it.publishAt.min)}`,
        latestPossible: `${it.end.date} ${hm(it.end.min)}`,
        nextVersion: nextV,
        nextFiles: { json: `${it.key}.v${nextV}.json`, image: `${it.key}.v${nextV}.jpg` },
        latest: it.latest ? { v: it.latest.v, stage: it.latest.stage, json: it.latest.json, image: it.latest.image || null, slots: it.latest.slots || null, text: it.latest.text || null } : null,
        choice: st.choice || null,
        rework: st.rework && it.latest && Number(st.rework.v) === it.latest.v ? st.rework.comment : null,
        editedText: st.edit && it.latest && Number(st.edit.v) === it.latest.v ? st.edit.text : null,
        inputs: st.inputs ? { quote: st.inputs.quote || "", photos: (st.inputs.photos || []).map(fileInfo), note: st.inputs.note || "" } : null,
        published: st.pub ? { at: st.pub.at, link: st.pub.link || "", unknown: Boolean(st.pub.unknown) } : null,
        trip: tr ? ppTripInfo(it.trip, tr, taken) : null,
        month: it.month ? { ym: it.month, name: it.title, trips: it.trips, holidays: it.holidays } : null,
      };
    }),
  };
}
async function ppWritePlan(E, S, plan, force = false) {
  const body = JSON.stringify(plan, null, 1);
  const h = hashOf(body.replace(/"generated":\s*"[^"]*"/, ""));
  if (!force && S.meta.planHash === h) return "без змін";
  if (!force && S.meta.planAt && Date.now() - Date.parse(S.meta.planAt) < PP_PLAN_MIN * 60000) return "оновлю за кілька хвилин";
  await bridgeCall("posts_put", { name: "_plan.json", text: body, mime: "application/json" }, 20000);
  S.meta = { ...(S.meta || {}), planHash: h, planAt: nowIso() };
  await putKV(E, "auto_ppx", S.meta).catch(() => {});
  return "оновлено";
}

// ── Годинник: раз на 5 хвилин ──────────────────────────────────────
// opts.deadline — до якої миті (Date.now()) ще можна братися за довгі справи.
export async function ppTick(E, T, cfg, list, taken, nowB, origin, opts = {}) {
  const notes = [];
  if (!cfg.ppOn) return ["готові пости вимкнені"];
  const late = () => opts.deadline && Date.now() > opts.deadline;
  let S;
  try { S = await ppLoad(E); } catch (e) { return [`готові пости: ${missingTable(e) ? "немає таблиці tg_settings" : String(e.message).slice(0, 100)}`]; }
  const hasBridge = Boolean(process.env.DRIVE_BRIDGE_URL && process.env.DRIVE_BRIDGE_SECRET);
  let items = ppItems(list, taken, S, nowB, cfg);
  // a10: поки пост у черзі Claude, дивимось теку частіше — нова версія швидше йде на перевірку.
  const waitClaude = items.some((it) => PP_TODO[it.status] === "claude");
  const stale = !S.cache.at || Date.now() - Date.parse(S.cache.at) > (waitClaude ? PP_SYNC_FAST_MIN : PP_SYNC_MIN) * 60000;
  // Затверджене вже на часі, а картинки ще не бачили на Диску — дивимось теку зараз.
  const needImg = items.some((it) => it.due && !it.imageReady);
  if (hasBridge && (stale || needImg || opts.forceSync) && !late()) {
    try { S.cache = await ppSync(E); notes.push(`тека на Диску: ${Object.keys(S.cache.drafts).length} постів${S.cache.fetched ? `, завантажено картинок ${S.cache.fetched}` : ""}`); }
    catch (e) { notes.push(`тека на Диску: ${String(e.message).slice(0, 120)}`); }
    items = ppItems(list, taken, S, nowB, cfg);
  }
  const byId = Object.fromEntries(list.map((x) => [x.id, x.tr]));
  // a9: «Публікую сам» — бот не публікує: організатор пересилає готовий пост.
  if (cfg.ppManual && items.some((x) => x.due)) notes.push(`час виходу настав — чекають, поки організатор перешле: ${items.filter((x) => x.due).map((x) => x.key).join(", ")}`);
  for (const it of items.filter((x) => x.due && !cfg.ppManual)) {
    if (late()) { notes.push(`${it.key}: не встиг — наступного разу`); break; }
    if (!it.imageReady) { notes.push(`${it.key}: картинки ще немає на Диску`); continue; }
    const st = it.st || {};
    if (st.fail && st.fail.v === it.latest.v && st.fail.n >= PP_TRIES) { notes.push(`${it.key}: ${PP_TRIES} спроби не вдались — чекає на організатора`); continue; }
    const r = await ppPublishOnce(E, T, cfg, it, it.trip ? byId[it.trip] : null, nowB, S, origin, "cron");
    notes.push(`${it.key}: ${r.ok ? `опубліковано${r.link ? ` — ${r.link}` : ""}${r.note ? ` (${r.note})` : ""}` : r.busy ? "уже публікується" : `не вийшло — ${r.why}`}`);
  }
  items = ppItems(list, taken, S, nowB, cfg);
  // a10: нове — одразу організаторові в Telegram на перевірку (до нагадувань: push за тією ж версією вже не дублюємо).
  if (!late()) {
    try { const n = await ppReview(E, T, cfg, items, byId, nowB, S, late); if (n) notes.push(n); }
    catch (e) { notes.push(`на перевірку: ${String(e.message).slice(0, 100)}`); }
  }
  try { notes.push(await ppRemind(E, items, nowB, origin, cfg)); } catch (e) { notes.push(`нагадування: ${String(e.message).slice(0, 100)}`); }
  // a6: копії затвердженого організаторові в чат з ботом.
  if (!late()) {
    try { const n = await ppCopies(E, T, cfg, items, byId, nowB, S, late); if (n) notes.push(n); }
    catch (e) { notes.push(`копії організаторові: ${String(e.message).slice(0, 100)}`); }
  }
  if (hasBridge && !late()) {
    try { notes.push(`_plan.json: ${await ppWritePlan(E, S, ppPlan(items, list, taken, S, nowB))}`); }
    catch (e) { notes.push(`_plan.json: ${String(e.message).slice(0, 120)}`); }
  }
  return notes;
}

// Аналог годинника для застосунку: список постів на зараз.
async function ppNow(E, cfg, nowB, forceSync) {
  const list = await loadTrips(E);
  const taken = await loadTaken(E).catch(() => ({}));
  const S = await ppLoad(E);
  let syncError = "";
  if (forceSync) {
    try { S.cache = await ppSync(E); } catch (e) { syncError = String(e.message).slice(0, 160); }
  }
  return { list, taken, S, items: ppItems(list, taken, S, nowB, cfg), syncError };
}
// Після рішення організатора — оновити _plan.json (щоб моя наступна сесія
// вже бачила рішення). Не вийшло — годинник допише за кілька хвилин.
async function ppAfterChange(E, cfg, nowB) {
  try {
    const { list, taken, S, items } = await ppNow(E, cfg, nowB, false);
    await ppWritePlan(E, S, ppPlan(items, list, taken, S, nowB), true);
  } catch { /* годинник допише */ }
}
// Кнопки «Готових постів» у застосунку (op починається з pp_).
async function ppAction(E, T, cfg, body, nowB, origin) {
  const op = String(body.op || "");
  if (op === "pp_list") {
    const { items, S, syncError } = await ppNow(E, cfg, nowB, body.refresh === true);
    return { status: 200, j: { ok: true, items: items.map(ppView), folder: S.cache.folder, syncAt: S.cache.at || "", syncErrors: S.cache.errors || [], syncError, bridge: Boolean(process.env.DRIVE_BRIDGE_URL && process.env.DRIVE_BRIDGE_SECRET), on: cfg.ppOn, review: Boolean(cfg.ppReview) } };
  }
  if (op === "pp_img") {
    const name = String(body.name || "");
    if (!/^[A-Za-z0-9_.-]{3,160}$/.test(name) || !PP_IMG_RE.test(name) || !/^(anons|fakty|zvit|kalendar)-/.test(name)) return { status: 400, j: { error: "не та назва файлу" } };
    try { const f = await bridgeCall("posts_file", { name, max: 6 * 1024 * 1024 }, 25000); return { status: 200, j: { ok: true, mime: f.mime || "image/jpeg", b64: f.b64 || "" } }; }
    catch (e) { return { status: 200, j: { ok: false, why: String(e.message).slice(0, 160) } }; }
  }
  const key = String(body.key || "");
  if (!PP_KEY_RE.test(key)) return { status: 400, j: { error: "невідомий пост" } };
  const S = await ppLoad(E);
  const st = { ...(S.states[key] || {}) };
  const drafts = (S.cache.drafts && S.cache.drafts[key]) || [];
  const latest = drafts[0] || null;
  const v = Number(body.v);
  const stale = () => !latest || v !== latest.v;
  const save = async (extra = {}) => {
    await ppSave(E, key, st);
    ppAfterChange(E, cfg, nowB).catch(() => {});
    return { status: 200, j: { ok: true, ...extra } };
  };
  if (op === "pp_choose") {
    if (stale() || latest.stage !== "options") return { status: 409, j: { error: "варіанти вже змінились — оновіть список" } };
    const picks = {};
    for (const s of latest.slots) {
      const want = String((body.picks || {})[s.id] || "");
      if (!s.items.some((x) => x.id === want)) return { status: 400, j: { error: `оберіть картинку${latest.slots.length > 1 ? ` для «${s.label || s.id}»` : ""}` } };
      picks[s.id] = want;
    }
    st.choice = { v, picks, note: clean(body.note, 600), at: nowIso() };
    delete st.rework;
    return save();
  }
  if (op === "pp_approve") {
    if (stale() || latest.stage !== "post") return { status: 409, j: { error: "з'явилась новіша версія — оновіть список" } };
    st.approve = { v, at: nowIso() };
    delete st.rework; delete st.fail;
    return save();
  }
  if (op === "pp_unapprove") { delete st.approve; return save(); }
  if (op === "pp_mark") {
    // a9: «Вже опубліковано» — організатор виклав пост сам, а бот його не впізнав.
    if (!latest || latest.stage !== "post") return { status: 409, j: { error: "спершу має бути готовий пост" } };
    if (st.pub && st.pub.at && !st.pub.unknown) return { status: 409, j: { error: "пост уже позначено опублікованим" } };
    st.pub = { at: nowIso(), v: latest.v, msg: 0, msg2: 0, thread: 0, link: "", manual: true, by: "you-mark" };
    delete st.fail;
    return save();
  }
  if (op === "pp_unmark") {
    if (!(st.pub && st.pub.by === "you-mark")) return { status: 409, j: { error: "цей пост позначено не вручну" } };
    delete st.pub;
    return save();
  }
  if (op === "pp_rework") {
    if (stale()) return { status: 409, j: { error: "з'явилась новіша версія — оновіть список" } };
    const comment = clean(body.comment, 1500);
    if (!comment) return { status: 400, j: { error: "напишіть, що змінити" } };
    st.rework = { v, comment, at: nowIso() };
    delete st.approve;
    if (latest.stage === "options") delete st.choice;
    return save();
  }
  if (op === "pp_edit") {
    if (stale() || latest.stage !== "post") return { status: 409, j: { error: "з'явилась новіша версія — оновіть список" } };
    const r = await ppApplyEdit(E, T, cfg, key, body.text, nowB, v);
    if (r.code === 409) return { status: 409, j: { error: r.why } };
    if (!r.ok) return { status: 200, j: { ok: false, why: r.why } };
    return { status: 200, j: r.group ? { ok: true, group: true, note: r.note || "" } : { ok: true, html: r.html } };
  }
  if (op === "pp_skip") { if (body.skip) st.skip = { at: nowIso() }; else delete st.skip; return save(); }
  if (op === "pp_list_ok") {
    if (!key.startsWith("kalendar-")) return { status: 400, j: { error: "це не календар" } };
    if (body.ok) st.list = { ok: true, at: nowIso(), note: clean(body.note, 600) };
    else delete st.list;
    return save();
  }
  if (op === "pp_inputs") {
    if (!key.startsWith("zvit-")) return { status: 400, j: { error: "фото й цитата — лише для звіту" } };
    const cur = st.inputs || {};
    st.inputs = {
      quote: body.quote !== undefined ? String(body.quote || "").replace(/\r\n/g, "\n").slice(0, 600).trim() : cur.quote || "",
      photos: Array.isArray(cur.photos) ? cur.photos : [],
      note: body.note !== undefined ? clean(body.note, 600) : cur.note || "",
      ready: body.ready !== undefined ? Boolean(body.ready) : Boolean(cur.ready),
      at: nowIso(),
    };
    if (st.inputs.ready && !st.inputs.photos.length) return { status: 400, j: { error: "додайте хоча б одне фото" } };
    return save({ inputs: st.inputs });
  }
  if (op === "pp_photo") {
    if (!key.startsWith("zvit-")) return { status: 400, j: { error: "фото — лише для звіту" } };
    const b64 = String(body.b64 || "");
    if (b64.length < 200 || b64.length > 4.2 * 1024 * 1024) return { status: 400, j: { error: "фото завелике чи порожнє" } };
    const cur = st.inputs || { quote: "", photos: [], ready: false };
    if ((cur.photos || []).length >= 4) return { status: 400, j: { error: "не більше 4 фото" } };
    const n = Math.max(0, ...((cur.photos || []).map((x) => Number((String(x).match(/\.foto(\d+)\./) || [])[1]) || 0))) + 1;
    const name = `${key}.foto${n}.jpg`;
    try { await bridgeCall("posts_put", { name, b64, mime: "image/jpeg" }, 28000); }
    catch (e) { return { status: 200, j: { ok: false, why: String(e.message).slice(0, 160) } }; }
    st.inputs = { ...cur, photos: [...(cur.photos || []), name], at: nowIso() };
    await ppSave(E, key, st);
    ppSync(E).catch(() => {});
    return { status: 200, j: { ok: true, name, inputs: st.inputs } };
  }
  if (op === "pp_photo_del") {
    const cur = st.inputs || { photos: [] };
    st.inputs = { ...cur, photos: (cur.photos || []).filter((x) => x !== String(body.name || "")), ready: false, at: nowIso() };
    return save({ inputs: st.inputs });
  }
  if (op === "pp_now") {
    const { list, S: S2, items } = await ppNow(E, cfg, nowB, true);
    const it = items.find((x) => x.key === key);
    if (!it) return { status: 404, j: { error: "поста зараз немає в плані" } };
    if (it.status === "published" && body.again !== true) return { status: 409, j: { error: "пост уже опубліковано", code: "again" } };
    if (!(it.status === "approved" || (it.status === "published" && body.again === true) || it.status === "check")) return { status: 409, j: { error: "спершу затвердьте пост" } };
    if (!it.imageReady) return { status: 409, j: { error: "картинки ще немає на Диску — зачекайте кілька хвилин" } };
    if (it.status !== "approved") { const st2 = { ...(S2.states[key] || {}) }; delete st2.pub; S2.states[key] = st2; await releaseKey(E, `ppub:${key}:v${it.latest.v}`).catch(() => {}); it.st = st2; }
    const tr = it.trip ? (list.find((x) => x.id === it.trip) || {}).tr : null;
    const r = await ppPublishOnce(E, T, cfg, it, tr, nowB, S2, origin, "now");
    ppAfterChange(E, cfg, nowB).catch(() => {});
    return { status: 200, j: r.ok ? { ok: true, link: r.link || "", note: r.note || "" } : { ok: false, why: r.why } };
  }
  return { status: 400, j: { error: "невідома дія", code: "op" } };
}

// ── #примітка і #нагадування (a3, v170) ─────────────────────────────
// Відповіді на анонс у гілці анонсів. Тексти — як в організатора (PDF).
export const NOTE_AFTER_DAYS = 2;      // #примітка — не раніше ніж через 2 дні після анонсу
const HOOKS = {
  market: "Нас чекає святкова атмосфера ярмарку ✨", city: "Попереду прогулянка затишними вуличками й нові відкриття 🏰",
  mountain: "Гори кличуть - буде красиво! 🏔", lake: "Попереду озеро, свіже повітря й гарні краєвиди 🏞",
  gorge: "Попереду природа, свіже повітря й гарні краєвиди 🌲", waterfall: "Попереду природа, свіже повітря й гарні краєвиди 🌲",
  river: "Попереду природа, свіже повітря й гарні краєвиди 🌲", valley: "Попереду природа, свіже повітря й гарні краєвиди 🌲",
  forest: "Попереду природа, свіже повітря й гарні краєвиди 🌲", museum: "Попереду цікава історія й нові враження 🏛",
  boardgames: "Буде весело - беріть гарний настрій! 🎲", bike: "Велодоріжки чекають - буде драйвово! 🚲", default: "Буде цікаво - приєднуйтесь! ✨",
};
// Повідомлення анонсу в групі, якщо його публікував бот (готовий пост чи текст v168).
export function annRefOf(S, id) {
  const st = (S && S.states && S.states[`anons-${id}`]) || {};
  if (st.pub && st.pub.msg && !st.pub.unknown) return { msg: Number(st.pub.msg2 || st.pub.msg), thread: Number(st.pub.thread) || 0 };
  const tp = S && S.textPosts ? S.textPosts[id] : null;
  if (tp && tp.msg) return { msg: Number(tp.msg), thread: Number(tp.thread) || 0 };
  return null;
}
export const noteText = (n) => `#примітка\n\nНас вже ${n}, а це означає що поїздка __100% відбудеться__ 🎉\n\n*Решта, підтягуйтесь до нас!*`;
export function lastCallText(tr, hook) {
  const m = String((tr && tr.deadline) || "").match(/T(\d{2}):(\d{2})/);
  return `#нагадування\n\n__Завтра о ${m ? `${m[1]}:${m[2]}` : "22:00"} набір до групи закривається.__\nХто ще не записався - поспішайте!\n${hook}`;
}
function hookOf(S, id, tr) {
  const list = (S && S.cache && S.cache.drafts && S.cache.drafts[`anons-${id}`]) || [];
  const d = list.find((x) => x.stage === "post" && x.remind);
  return (d && d.remind) || HOOKS[tr && tr.placeType] || HOOKS.default;
}
// kind: "note" (#примітка, n — скільки підтверджених) чи "last" (#нагадування).
export async function postAnnReply(E, T, cfg, id, tr, kind, n, nowB) {
  if (!cfg.annTopic) return { ok: false, why: "не вказано гілку для анонсів" };
  let S = null;
  try { S = await ppLoad(E); } catch { S = null; }
  const ref = annRefOf(S, id);
  const asReply = Boolean(ref && (!ref.thread || ref.thread === cfg.annTopic));
  let md = kind === "note" ? noteText(n) : lastCallText(tr, hookOf(S, id, tr));
  // Анонс виклали вручну (бот не знає його повідомлення) — окремий пост з назвою поїздки.
  if (!asReply) { const parts = md.split("\n\n"); md = [parts[0], `📆 **${whenOf(tr, "uk")}: ${titleOf(tr)}**`, ...parts.slice(1)].join("\n\n"); }
  const html = mdToHtml(md);
  const ph = tripPhase(tr, nowB);
  const kb = { inline_keyboard: [[{ text: ph === "open" ? "✍️ Записатися в застосунку" : "📱 Деталі в застосунку", url: tripLink(id, ph === "open" ? "booking" : "") }]] };
  const params = {
    chat_id: T.group, message_thread_id: cfg.annTopic, text: html || mdPlain(md), ...(html ? { parse_mode: "HTML" } : {}),
    link_preview_options: NO_PREVIEW, reply_markup: kb,
    ...(asReply ? { reply_parameters: { message_id: ref.msg, allow_sending_without_reply: true } } : {}),
  };
  let j = await tgCall(T.bot, "sendMessage", params);
  if (!(j && j.ok) && html && parseErr(j)) j = await tgCall(T.bot, "sendMessage", { ...params, text: mdPlain(md), parse_mode: undefined });
  if (!(j && j.ok)) return { ok: false, unknown: Boolean(j && j.net), why: tgWhy(j) };
  const msg = j.result && j.result.message_id;
  await putKV(E, `auto_${kind === "note" ? "note" : "last"}:${id}`, { msg, at: nowIso(), reply: asReply, n: kind === "note" ? n : undefined }).catch(() => {});
  return { ok: true, msg, reply: asReply, link: msgLink(T, cfg.annTopic, msg) };
}

// ── «Запис продовжено» (a4, v171) ───────────────────────────────────
// Дедлайн — рядок «2027-01-09T22:00» (берлінський час, як вписує організатор).
const WD_GEN = { uk: ["неділі", "понеділка", "вівторка", "середи", "четверга", "п'ятниці", "суботи"], ru: ["воскресенья", "понедельника", "вторника", "среды", "четверга", "пятницы", "субботы"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
// «суботи, 09.01, 22:00»
export function dlText(dl, lang = "uk") {
  const m = String(dl || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return "";
  return `${(WD_GEN[lang] || WD_GEN.uk)[dowOf(`${m[1]}-${m[2]}-${m[3]}`)]}, ${m[3]}.${m[2]}, ${m[4]}:${m[5]}`;
}
export const extNoteText = (dl) => `#примітка\n\nЗапис до групи продовжено до __${dlText(dl)}__ ⏳\n\n*Хто не встиг - саме час записатися! ✍️*`;
export const EXT_MSG = (tr, dl) => ({
  uk: { title: "Запис продовжено", body: `${whenOf(tr, "uk")} · ${titleOf(tr, "uk")}: запис продовжено до ${dlText(dl, "uk")}. Встигніть записатися!` },
  en: { title: "Sign-up extended", body: `${whenOf(tr, "en")} · ${titleOf(tr, "en")}: sign-up extended until ${dlText(dl, "en")}. There's still time!` },
  ru: { title: "Запись продлена", body: `${whenOf(tr, "ru")} · ${titleOf(tr, "ru")}: запись продлена до ${dlText(dl, "ru")}. Успейте записаться!` },
});
// У тексті анонсу міняємо старий дедлайн («п'ятниці, 08.01, 22:00» чи «08.01, 22:00»)
// на новий. Не знайшли — null (анонс не чіпаємо).
export function swapDeadline(text, oldDl, newDl) {
  const o = String(oldDl || "").match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  const n = String(newDl || "").match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!o || !n || !text) return null;
  const re = new RegExp(`(неділі|понеділка|вівторка|середи|четверга|п['’]ятниці|суботи)?(,?\\s*)${o[2]}\\.${o[1]}(\\.\\d{2,4})?(,?\\s*(?:о\\s*)?)${o[3]}:${o[4]}`, "i");
  if (!re.test(text)) return null;
  const nd = new Date(`${String(newDl).slice(0, 10)}T12:00:00Z`).getUTCDay();
  const y4 = String(newDl).slice(0, 4);
  return text.replace(re, (m0, wd, sep1, yr, sep2) => `${wd ? WD_GEN.uk[nd] : ""}${sep1}${n[2]}.${n[1]}${yr ? `.${yr.length > 3 ? y4 : y4.slice(2)}` : ""}${sep2}${n[3]}:${n[4]}`);
}
// Виправити дату у власному анонсі бота. Повертає рядок для звіту годинника.
async function extEditAnnouncement(E, T, cfg, id, tr, S, oldDl, newDl, nowB) {
  const st = (S.states && S.states[`anons-${id}`]) || {};
  const ph = tripPhase(tr, nowB);
  const kb = { inline_keyboard: [[{ text: ph === "open" ? "✍️ Записатися в застосунку" : "📱 Деталі в застосунку", url: tripLink(id, ph === "open" ? "booking" : "") }]] };
  if (st.pub && st.pub.msg && !st.pub.text && !st.pub.unknown) {
    const ver = ((S.cache.drafts && S.cache.drafts[`anons-${id}`]) || []).find((d) => d.v === Number(st.pub.v) && d.stage === "post");
    const base = st.pub.curText || (st.edit && Number(st.edit.v) === Number(st.pub.v) && st.edit.text) || (ver && ver.text) || "";
    const md = swapDeadline(base, oldDl, newDl);
    if (!md) return "дату в анонсі не знайшов — анонс без змін";
    const html = mdToHtml(md);
    const long = Boolean(st.pub.msg2);
    const j = long
      ? await tgCall(T.bot, "editMessageText", { chat_id: T.group, message_id: Number(st.pub.msg2), text: html || mdPlain(md), ...(html ? { parse_mode: "HTML" } : {}), link_preview_options: NO_PREVIEW, reply_markup: kb })
      : await tgCall(T.bot, "editMessageCaption", { chat_id: T.group, message_id: Number(st.pub.msg), caption: html || mdPlain(md), ...(html ? { parse_mode: "HTML" } : {}), reply_markup: kb });
    if (!(j && j.ok)) return `анонс не виправлено: ${tgWhy(j)}`;
    S.states[`anons-${id}`] = { ...st, pub: { ...st.pub, curText: md } };
    await ppSave(E, `anons-${id}`, S.states[`anons-${id}`]).catch(() => {});
    return "дату в анонсі виправлено";
  }
  const tp = S.textPosts && S.textPosts[id];
  if (tp && tp.msg) {
    const txt = swapDeadline(tp.curText || postTextOf(tr), oldDl, newDl);
    if (!txt) return "дату в анонсі не знайшов — анонс без змін";
    const j = await tgCall(T.bot, "editMessageText", { chat_id: T.group, message_id: Number(tp.msg), text: tgText(txt), link_preview_options: NO_PREVIEW, reply_markup: kb });
    if (!(j && j.ok)) return `анонс не виправлено: ${tgWhy(j)}`;
    await putKV(E, `auto_post:${id}`, { ...tp, curText: txt }).catch(() => {});
    return "дату в анонсі виправлено";
  }
  return "анонс публікували вручну — його бот не змінює";
}
// #примітка «Запис продовжено» + виправлена дата в анонсі.
export async function postExtension(E, T, cfg, id, tr, oldDl, newDl, nowB) {
  if (!cfg.annTopic) return { ok: false, why: "не вказано гілку для анонсів" };
  let S = null;
  try { S = await ppLoad(E); } catch { S = null; }
  const ref = annRefOf(S, id);
  const asReply = Boolean(ref && (!ref.thread || ref.thread === cfg.annTopic));
  let md = extNoteText(newDl);
  if (!asReply) { const parts = md.split("\n\n"); md = [parts[0], `📆 **${whenOf(tr, "uk")}: ${titleOf(tr)}**`, ...parts.slice(1)].join("\n\n"); }
  const html = mdToHtml(md);
  const ph = tripPhase(tr, nowB);
  const params = {
    chat_id: T.group, message_thread_id: cfg.annTopic, text: html || mdPlain(md), ...(html ? { parse_mode: "HTML" } : {}), link_preview_options: NO_PREVIEW,
    reply_markup: { inline_keyboard: [[{ text: ph === "open" ? "✍️ Записатися в застосунку" : "📱 Деталі в застосунку", url: tripLink(id, ph === "open" ? "booking" : "") }]] },
    ...(asReply ? { reply_parameters: { message_id: ref.msg, allow_sending_without_reply: true } } : {}),
  };
  const j = await tgCall(T.bot, "sendMessage", params);
  if (!(j && j.ok)) return { ok: false, unknown: Boolean(j && j.net), why: tgWhy(j) };
  let edit = "";
  try { edit = S ? await extEditAnnouncement(E, T, cfg, id, tr, S, oldDl, newDl, nowB) : ""; } catch (e) { edit = `анонс не виправлено: ${String((e && e.message) || e).slice(0, 80)}`; }
  return { ok: true, msg: j.result && j.result.message_id, reply: asReply, edit, link: msgLink(T, cfg.annTopic, j.result && j.result.message_id) };
}
// Відомі дедлайни (auto_dl): { <поїздка>: { d, prev, extAt } }.
export async function saveDeadlines(E, map) { await putKV(E, "auto_dl", map); }

// ── Кнопки організатора (через api/tg.js, дія «auto», з PIN) ──────────
// Повертає { status, j }.
export async function autoAction(E, body, ctx = {}) {
  const T = { bot: ctx.bot || autoEnv().bot, group: ctx.group || autoEnv().group };
  const op = String(body.op || "");
  const au = await loadAuto(E, op === "get");
  if (au.error && op !== "get") return { status: 409, j: { error: au.error, code: "sql" } };
  const nowB = berlinParts();
  // v169: «Готові пости».
  if (op.startsWith("pp_")) {
    try { return await ppAction(E, T, au.cfg, body, nowB, ctx.origin || appUrl("").replace(/\/$/, "")); }
    catch (e) { return { status: 200, j: { ok: false, why: missingTable(e) ? "у базі немає таблиці tg_settings — виконай supabase-v168.sql" : String((e && e.message) || e).slice(0, 200) } }; }
  }
  if (op === "get") {
    const out = { ok: true, version: AUTO_VERSION, cfg: au.cfg, stored: au.stored, error: au.error, sched: au.sched, backup: au.backup, week: au.week, posts: au.posts, ends: au.ends, group: T.group, bridge: Boolean(process.env.DRIVE_BRIDGE_URL && process.env.DRIVE_BRIDGE_SECRET) };
    out.tables = {};
    for (const t of ["trip_waitlist", "trip_feedback"]) {
      try { await db(E, "GET", `${t}?select=id&limit=1`); out.tables[t] = true; } catch (e) { out.tables[t] = !missingTable(e) && e.status !== 404 ? null : false; }
    }
    out.bot = T.bot ? await botRights(T) : { ok: false, why: "немає TELEGRAM_BOT_TOKEN у Vercel" };
    // a10: гілки лише для читання — скільки прибрано й остання помилка (без ідентифікаторів людей).
    try { const ro = await getKV(E, "auto_ro", {}); out.ro = { n: Number(ro.n) || 0, last: ro.last || null, err: ro.err || null }; } catch { out.ro = { n: 0, last: null, err: null }; }
    try { out.wl = await wlCounts(E); } catch { out.wl = {}; }
    return { status: 200, j: out };
  }
  if (op === "set") {
    const patch = body.patch && typeof body.patch === "object" ? { ...body.patch } : {};
    // Гілки міняються лише через «Перевірити» (op topic), не тут.
    delete patch.annTopic; delete patch.schedTopic; delete patch.annLink; delete patch.schedLink;
    const cfg = await saveCfg(E, au.cfg, patch);
    return { status: 200, j: { ok: true, cfg } };
  }
  if (op === "topic") {
    const which = body.which === "sched" ? "sched" : "ann";
    const link = clean(body.link, 200);
    if (!link) {
      const cfg = await saveCfg(E, au.cfg, which === "ann" ? { annTopic: 0, annLink: "" } : { schedTopic: 0, schedLink: "" });
      return { status: 200, j: { ok: true, cleared: true, cfg } };
    }
    const c = await checkTopic(T, link);
    if (!c.ok) return { status: 200, j: { ok: false, why: c.why, cfg: au.cfg } };
    const cfg = await saveCfg(E, au.cfg, which === "ann" ? { annTopic: c.thread, annLink: link } : { schedTopic: c.thread, schedLink: link });
    return { status: 200, j: { ok: true, thread: c.thread, cfg } };
  }
  if (op === "post_now") {
    const id = clean(body.tripId, 100);
    const tr = id ? await loadTrip(E, id) : null;
    if (!tr) return { status: 404, j: { error: "поїздки немає" } };
    if (!published(tr)) return { status: 409, j: { error: "поїздка в розробці чи в архіві — спершу опублікуй її" } };
    if (!postTextOf(tr)) return { status: 409, j: { error: "спершу збережи текст для бота" } };
    // Ключ годинника займаємо — тоді в понеділок о 18:00 другого анонсу не буде.
    const fresh = await claimKey(E, `tgann:${id}`).catch(() => true);
    if (!fresh && body.again !== true) return { status: 409, j: { error: "анонс уже публікувався", code: "again", post: au.posts[id] || null } };
    const r = await postAnnouncement(E, T, au.cfg, id, tr, "now");
    if (!r.ok) { if (fresh) await releaseKey(E, `tgann:${id}`).catch(() => {}); return { status: 200, j: { ok: false, why: r.why } }; }
    return { status: 200, j: { ok: true, msg: r.msg, link: r.link } };
  }
  if (op === "sched_now") {
    const list = await loadTrips(E);
    const r = await updateSchedule(E, T, au.cfg, au.sched, list, await loadTaken(E), await wlCounts(E), nowB, true);
    return { status: 200, j: r };
  }
  if (op === "backup_now") {
    try { const rec = await makeBackup(E, nowB); return { status: 200, j: { ok: true, backup: rec } }; }
    catch (e) { return { status: 200, j: { ok: false, why: String((e && e.message) || e).slice(0, 200) } }; }
  }
  if (op === "wl_list") {
    try { return { status: 200, j: { ok: true, rows: await wlList(E, clean(body.tripId, 100)) } }; }
    catch (e) { return { status: 200, j: { ok: false, why: missingTable(e) ? SQL_HINT : String(e.message).slice(0, 120) } }; }
  }
  if (op === "wl_remove") {
    await wlRemove(E, body.id);
    return { status: 200, j: { ok: true, rows: await wlList(E, clean(body.tripId, 100)) } };
  }
  if (op === "fb_list") {
    try { return { status: 200, j: await fbList(E, clean(body.tripId, 100)) }; }
    catch (e) { return { status: 200, j: { ok: false, why: missingTable(e) ? SQL_HINT : String(e.message).slice(0, 120) } }; }
  }
  return { status: 400, j: { error: "невідома дія", code: "op" } };
}

// ── <сайт>/api/auto — перевірка в браузері (без жодних секретів) ──────
// Чи збережено налаштування, чи є таблиці черги й відгуків (supabase-v168.sql),
// чи вказано гілки групи, чи налаштовано міст до Диска. Нічого не змінює.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const E = autoEnv();
  const out = { "версія": AUTO_VERSION };
  const au = await loadAuto(E).catch((e) => ({ error: String((e && e.message) || e).slice(0, 100) }));
  if (au.error) out["налаштування"] = au.error;
  else {
    out["налаштування"] = au.stored ? "збережено" : "типові (ще не змінювались)";
    out["гілка анонсів"] = au.cfg.annTopic ? "вказано" : "не вказано";
    out["гілка розкладу"] = au.cfg.schedTopic ? "вказано" : "не вказано";
    out["увімкнено"] = ["annOn", "schedOn", "ppOn", "ppAnons", "ppFakty", "ppZvit", "ppKal", "ppCopy", "ppManual", "ppReview", "roOn", "remindOn", "noteOn", "lastCallOn", "extOn", "minOn", "wlOn", "weekOn", "fbOn", "backupOn"].filter((k) => au.cfg[k]).join(", ");
    try {
      const S = await ppLoad(E);
      out["готові пости"] = S.cache.at ? `тека переглянута ${S.cache.at.slice(0, 16).replace("T", " ")} UTC · постів ${Object.keys(S.cache.drafts || {}).length}` : "тека ще не переглядалась";
      if (S.meta.planAt) out["_plan.json"] = `оновлено ${String(S.meta.planAt).slice(0, 16).replace("T", " ")} UTC`;
    } catch { out["готові пости"] = "не прочиталось"; }
  }
  for (const t of ["trip_waitlist", "trip_feedback"]) {
    try { await db(E, "GET", `${t}?select=id&limit=1`); out[t] = "є"; }
    catch (e) { out[t] = missingTable(e) || e.status === 404 ? "немає — виконай supabase-v168.sql" : "база не відповіла"; }
  }
  out["міст до Диска"] = process.env.DRIVE_BRIDGE_URL && process.env.DRIVE_BRIDGE_SECRET ? "налаштовано" : "не налаштовано";
  out["бот"] = E.bot ? "є токен" : "немає TELEGRAM_BOT_TOKEN";
  res.status(200).json(out);
}
