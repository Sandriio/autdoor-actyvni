// ═══ Tropa Club · api/tg.js · ВЕРСІЯ g12 ═══
// g12 (v183) — ГІЛКИ ЛИШЕ ДЛЯ ЧИТАННЯ І ПЕРЕВІРКА ПОСТІВ У TELEGRAM (логіка — у
//      api/auto.js, a10):
//      • повідомлення в групі спершу йде в roGuard: у гілках анонсів і
//        календаря повідомлення учасника бот видаляє (і пояснює людині в
//        особистих); пости власника й адміністраторів ідуть далі, як раніше;
//      • кнопки під постом на перевірці — «✅ Затвердити» (ppa:…) і
//        «🔁 Переробити» (ppr:…) — ідуть у ppTgButton разом із «✏️ Змінити текст».
// g11 (v179) — ФОТО НА ДИСКУ ЛИШЕ ДЛЯ УЧАСНИКІВ. Тека архіву на Google Диску
//      більше не відкрита за посиланням, тож перелік альбомів і файлів
//      застосунок бере тут, а не з Диска напряму:
//      • дія media { token, folder, kind } — що лежить у теці (теки, фото й
//        відео), лише з чинним квитком учасника (чи організатора). Питає міст
//        (Apps Script b9, media_list); відповідь пам'ятаємо 60 с. Міст ще b8
//        (не знає дії) — { ok:false, code:"bridge-old" }: застосунок тоді
//        читає Диск напряму, як раніше (працює, поки тека відкрита);
//      • дія media_admin { pin, op } — панель організатора «Фото на Google
//        Диску»: info (стан, scan — ще й порахувати файли), close (один крок
//        закриття теки), open (повернути доступ за посиланням — лише перегляд).
// g10 (v178) — «ПУБЛІКУЮ САМ»: повідомлення й правки в групі (лише гілки
//      анонсів і календаря, лише від організатора) йдуть у ppTgGroup
//      (api/auto.js, a9): бот упізнає пересланий організатором готовий пост,
//      позначає його опублікованим, а правки — передає Claude для навчання.
//      Решта повідомлень у групі, як і раніше, без відповіді.
// g9 (v176) — ПРАВКА ТЕКСТУ ПОСТА ПРЯМО В TELEGRAM (логіка — у api/auto.js, a7):
//      • кнопка «✏️ Змінити текст» під копією поста (callback «ppe:…») —
//        бот надсилає організаторові теперішній текст з відкритою відповіддю;
//      • відповідь організатора на копію чи на цей текст (і правка вже
//        надісланої відповіді — тому webhook тепер слухає ще edited_message)
//        — новий текст поста: до публікації — той, що вийде, після — у групі.
//      Решта повідомлень у чаті з ботом, як і раніше, без відповіді.
// g8 (v169) — «Готові пости»: кнопки організатора (дія auto, op pp_…) йдуть
//      у api/auto.js (a2); сюди додано лише адресу сайту для сповіщень.
// g7 (v168) — АВТОМАТИЗАЦІЇ (логіка — у api/auto.js):
//      • дія auto { pin, op } — панель «Автоматизації» організатора:
//        налаштування, перевірка гілок групи, «опублікувати зараз», розклад
//        і резервна копія вручну, черга й відгуки поїздки;
//      • черга очікування для учасника: wl_me, wl_join, wl_leave (з квитком
//        — людину впізнаємо за номером у Telegram);
//      • відгук після поїздки: fb_me, fb_send (свій запис доводить ключ
//        запису, як і при правці);
//      • запис (book_trip): черга має перевагу — спершу записуємо з черги,
//        і поки хтось чекає, новий запис відповідає «місць немає»;
//      • учасник зняв свій запис (cancel_booking) — одразу записуємо
//        першого з черги, не чекаючи годинника.
// g6 (v166) — ЗАПИС НЕ РАНІШЕ ЗА ОФІЦІЙНИЙ ПОЧАТОК: записатися на поїздку
//      можна з понеділка о 18:00 «за два тижні» (поїздка у вівторок–неділю
//      — понеділок попереднього тижня, у понеділок — за 14 днів). Це та
//      сама хвилина, коли годинник надсилає «Відкрито запис» (push-cron.js,
//      openDayOf). Раніше сервер відмовляє («Zapys shche ne pochavsia»),
//      хоч би що надіслав телефон: кнопка в застосунку теж неактивна
//      (App.jsx v166). Організатор, як і раніше, додає людей сам у будь-
//      який час — його запис іде не через цей сервер.
// g5 (v154) — ВХІД НЕ МОЖНА ПОЗИЧИТИ: один пристрій на учасника.
//      Раніше не-учасник міг натиснути «Увійти» у своєму телефоні, переслати
//      посилання знайомому з групи — і той, натиснувши «Start», відчиняв
//      йому застосунок під своїм іменем. А один вхід діяв на скількох
//      завгодно телефонах. Тепер:
//      • Кожен вхід — окремий запис (таблиця tg_sessions), прив'язаний до
//        пристрою. Одночасно діє не більше N входів на людину (за
//        замовчуванням 1; організатор міняє 1 / 2 / 3 у панелі «Доступ через
//        Telegram» — tg_settings). Новий вхід понад межу закриває найдавніше
//        використаний: там застосунок просить увійти знову («moved»), а
//        сповіщення на тому пристрої вимикаються.
//      • Після «Start» бот питає: «Увійти на пристрої «Android · Chrome»?»
//        або «Перенести вхід з «…» на «…»?» — кнопки «Так» / «Ні» і
//        попередження не підтверджувати посилань, які надіслав хтось інший.
//        Повторний вхід на тому самому пристрої — без питань.
//      • Код входу видається лише пристрою, який його попросив (відбиток
//        пристрою dev); без відбитка (старий застосунок) — лише один раз.
//        Переслане посилання нікого не впустить.
//      • Кодом, яким уже скористався один акаунт Telegram, інший не увійде.
//      • Квитки, видані до v154, діють далі: перший, що озветься, займає
//        вільне місце, решта — «вхід перенесено, увійди знову».
//      • Хто вийшов із групи — його входи закриваються.
//      • Членство звіряється не рідше ніж раз на 3 години (було 6).
//      • Без supabase-v154.sql усе працює, як у g4; /api/tg і панель
//        організатора кажуть «виконай supabase-v154.sql».
// g4 (v149) — записуючи підписку на сповіщення (дія rpc, push_subscribe),
//      сервер каже телефону, чи база вже знала цю підписку (заголовок
//      X-Tropa-Push: known | new). Телефон, чию підписку сервер сповіщень
//      Apple чи Google оголосив недійсною (база її через це прибрала), досі
//      щоразу записував ту саму мертву адресу наново — і так і лишався без
//      сповіщень. Тепер, почувши «new» про підписку, яку вже записував,
//      застосунок створює на телефоні нову. Решта — без змін.
// g3 (v147) — двері більше не відчиняються через збій. Щойно хтось хоч раз
//      увійшов через бота, перевірка лишається ввімкненою за будь-якої
//      помилки (Telegram мовчить, бот втратив права, база не відповіла).
//      Відчинено лише тоді, коли бота немає, TELEGRAM_GATE=off, у базі немає
//      таблиць входу або ще ніхто ніколи не входив. Що саме зламалось —
//      видно в панелі організатора й за адресою /api/tg.
//      • Записи на поїздки й підписка на сповіщення — теж лише тут (дія rpc)
//        і лише з квитком: supabase-v147.sql забирає ці функції бази в
//        публічного ключа. Хто вийшов із групи, не запишеться, не побачить
//        списку учасників і не підпишеться на сповіщення в обхід застосунку.
//      • Квиток організатора за PIN діє 14 днів (було 180) і поновлюється
//        щоразу, як організатор входить у свій режим із PIN.
//      • Звірку квитків використовує й api/trains.js (функція admit).
//      • «Таблиць входу немає» — лише коли база прямо каже «таблицю не
//        знайдено» (404 з кодом PGRST205/42P01) і через бота ще ніхто не
//        входив; випадкове «404» у тексті помилки двері більше не відчиняє.
//      • Тестова збірка Vercel (preview) без діючого входу даних не віддає.
//      • Запис — лише на опубліковану поїздку; підписка й запис звіряють
//        квиток без хвилинної пам'яті; годинник вимикає телефони тих, хто
//        вийшов, навіть якщо їх устигли прив'язати знову.
//      • Поки є проблема з ботом, «вимкнути сповіщення без входу» не діє.
// g2 (v147) — поїздки тепер видає ЛИШЕ цей сервер (дія trips) і лише тим,
//      кого пускає вхід через Telegram. Пряме читання таблиці поїздок
//      публічним ключем закриває supabase-v147.sql — після нього людина,
//      що вийшла з групи, не дістане поїздок і в обхід застосунку.
//      Членство звіряється частіше: не рідше ніж раз на 6 годин (було 20).
//      Тимчасовий збій Telegram більше не відчиняє двері: якщо вхід уже
//      працював, він лишається чинним, поки Telegram не відповість знову.
// ═══════════════════════════════════════════════════════════════════
// ВХІД ЧЕРЕЗ TELEGRAM — застосунок лише для учасників групи (v146)
//
// ЯК ЦЕ ПРАЦЮЄ
//  1. Людина відкриває застосунок і натискає «Увійти через Telegram».
//     Застосунок бере тут одноразовий код (begin) разом із відбитком свого
//     пристрою і відкриває бота: t.me/<бот>?start=<код>.
//  2. Людина тисне «Start» у Telegram. Telegram надсилає це сюди
//     (webhook). Сервер питає Telegram, чи людина в групі (getChatMember).
//     Не в групі — бот пропонує приєднатися. У групі — бот питає «Увійти
//     на пристрої …?» (g5), і людина натискає «Так».
//  3. Застосунок, поки чекав, питав про свій код (poll) — і отримує
//     підписаний квиток (token) з номером входу. Квиток лежить у телефоні;
//     підробити його не можна (підпис ключем, виведеним зі службового
//     ключа бази).
//  4. При кожному відкритті застосунок показує квиток (check). Сервер
//     звіряє, чи цей вхід ще чинний (g5) і чи людина ще в групі — Telegram
//     питає не рідше ніж раз на 3 години. Вийшла — доступ закрито, а
//     сповіщення на її телефони більше не йдуть. Якщо бот — адміністратор
//     групи, Telegram сам повідомляє про вихід (chat_member), і доступ
//     закривається одразу.
//
// ЗМІННІ СЕРЕДОВИЩА (Vercel → Settings → Environment Variables)
//  • TELEGRAM_BOT_TOKEN — токен бота від @BotFather. Живе ЛИШЕ тут.
//    Немає токена — перевірки немає зовсім: застосунок відкритий, як до v146.
//  • TELEGRAM_GROUP — необов'язково: група, якщо не @tropa_club
//    (@назва або числовий номер на кшталт -1001234567890).
//  • TELEGRAM_GATE=off — тимчасово вимкнути перевірку, не видаляючи бота.
//  • SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY,
//    PUSH_SECRET, CRON_SECRET — ті самі, що вже є.
// Потрібен supabase-v146.sql (таблиці tg_members, tg_logins, tg_devices),
// для «один пристрій на учасника» — ще supabase-v154.sql (tg_sessions,
// tg_settings і нові стовпці).
//
// ДІЇ (POST { action })
//   status            — чи ввімкнено перевірку (для застосунку без квитка)
//   begin { dev, device } — новий одноразовий код і посилання на бота
//   poll { nonce, dev }   — чи підтвердив Telegram цей код
//   check { token, dev, device } — чи квиток дійсний і людина ще в групі
//   link { token, endpoint } — прив'язати push-підписку телефона до входу
//   pin { pin }       — квиток організатора за PIN (без Telegram)
//   admin { pin }     — зведення для організатора
//   setlimit { pin, n } — скільки пристроїв на учасника (1–3; g5)
//   cleanup { pin }   — вимкнути сповіщення телефонам без входу
//   sweep { secret }  — звірка (кличе годинник push-cron)
//   trips { token }   — поїздки для учасника (g2)
//   rpc { fn, args, token } — функції бази від імені учасника: записи на
//                       поїздки й підписка на сповіщення (g3, перелік RPC_MEMBER)
// GET — перевірка налаштувань без секретів; заодно ставить webhook.
// ═══════════════════════════════════════════════════════════════════

import crypto from "crypto";
import zlib from "zlib";
import { autoAction, loadAuto, wlMe, wlJoin, wlLeave, wlGate, wlPromote, fbMe, fbSend, missingTable as autoMissing, ppTgButton, ppTgMessage, ppTgGroup, roGuard } from "./auto.js";

export const config = { maxDuration: 30 };
export const VERSION = "g12";

// g6: початок запису — понеділок о 18:00 «за два тижні» (берлінський час).
// Те саме правило — openDayOf у push-cron.js і bookingOpenDay у App.jsx.
export function bookingOpenDay(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "";
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00Z`);
  const dow = d.getUTCDay(); // 0 — неділя
  const back = (dow === 1 ? 7 : (dow + 6) % 7) + 7;
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}
export function bookingNotYet(iso, now = new Date()) {
  const day = bookingOpenDay(iso);
  if (!day) return false;
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  const min = Number(p.hour) * 60 + Number(p.minute);
  return date < day || (date === day && min < 18 * 60);
}

const TG = "https://api.telegram.org";
const NONCE_MIN = 30;            // код входу живе 30 хвилин
const RECHECK_H = 3;             // членство звіряємо, якщо минуло 3+ години (g5; було 6)
const SWEEP_LIMIT = 40;          // скільки людей звіряє один виклик годинника
const ADMIN_DAYS = 14;           // квиток організатора (за PIN) діє 14 днів; поновлюється з кожним входом за PIN (g3; було 180)
const DEV_MAX = 3;               // межа «пристроїв на учасника» в панелі: від 1 до 3 (g5)
const SESS_TOUCH_MIN = 10;       // «востаннє відкривав» записуємо не частіше (g5)
const SESS_KEEP_DAYS = 60;       // закриті входи зберігаємо стільки — для «переносили вхід» у панелі (g5)
const IN = ["creator", "administrator", "member"];
// Функції бази, які застосунок кличе від імені учасника (g3). З
// supabase-v147.sql публічний ключ їх не кличе — лише цей сервер (дія rpc).
// Функції організатора з PIN тут немає: їх захищає сам PIN.
export const RPC_MEMBER = [
  "booked_counts", "trip_guests", "book_trip", "my_booking", "claim_booking",
  "cancel_booking", "update_booking", "booking_link_push", "push_subscribe",
];
// Дії, що лишають слід: квиток для них звіряємо без хвилинної пам'яті.
const LASTING = ["push_subscribe", "booking_link_push", "book_trip", "claim_booking"];
// Тестова збірка Vercel (preview) бачить ту саму базу. Без діючого входу
// через Telegram вона даних не віддає зовсім — інакше її адреса відкривала
// б усе кожному.
const PREVIEW_NO = { gate: true, ok: false, reason: "preview", error: "тестова збірка без входу через Telegram — дані не віддаються" };

const env = () => ({
  bot: String(process.env.TELEGRAM_BOT_TOKEN || "").trim(),
  // Ключ підпису квитків — від службового ключа бази, а не від токена бота:
  // так заміна токена бота не розлогінює всіх учасників.
  sess: String(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.TELEGRAM_BOT_TOKEN || "").trim(),
  group: String(process.env.TELEGRAM_GROUP || "").trim() || "@tropa_club",
  off: /^(off|0|no|false|ні)$/i.test(String(process.env.TELEGRAM_GATE || "").trim()),
  url: process.env.SUPABASE_URL, svc: process.env.SUPABASE_SERVICE_ROLE_KEY, anon: process.env.SUPABASE_ANON_KEY,
});
const APP_HOST = () => String(process.env.VERCEL_PROJECT_PRODUCTION_URL || "tropa-club.vercel.app").replace(/^https?:\/\//, "").replace(/\/+$/, "");
const appUrl = (path = "/") => `https://${APP_HOST()}${path}`;

const b64u = (b) => Buffer.from(b).toString("base64url");
const sessionKey = (secret) => crypto.createHash("sha256").update(`tropa-session|${secret}`).digest();
export const hookSecret = (bot) => crypto.createHash("sha256").update(`tropa-hook|${bot}`).digest("hex").slice(0, 48);
// Адреса webhook несе відбиток секрету: замінили токен бота — адреса інша,
// і сервер сам перереєструє webhook із новим секретом (інакше Telegram
// слав би старий секрет, і кожне «Start» відбивалося б).
const hookPath = (bot) => `/api/tg?h=${hookSecret(bot).slice(0, 10)}`;
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const nameOf = (u) => clean([u && u.first_name, u && u.last_name].filter(Boolean).join(" "), 60) || clean(u && u.username, 40) || "учасник";
const NONCE_RE = /^[A-Za-z0-9_-]{16,64}$/;
const SID_RE = /^[A-Za-z0-9_-]{16,40}$/;     // номер входу (g5)
const DEV_RE = /^[A-Za-z0-9_-]{16,64}$/;     // відбиток пристрою, як його надсилає застосунок (g5)
const isIn = (st) => IN.includes(st) || st === "restricted";
const nowIso = () => new Date().toISOString();

// ── Квиток ──────────────────────────────────────────────────────────
// { u: номер у Telegram (0 — організатор за PIN), n: ім'я, t: коли,
//   s: номер входу (g5; у квитках до v154 немає), a: 1 — організатор,
//   e: до коли діє (лише в організатора) }
export function signToken(secret, payload) {
  const body = b64u(JSON.stringify(payload));
  const sig = b64u(crypto.createHmac("sha256", sessionKey(secret)).update(body).digest());
  return `${body}.${sig}`;
}
export function readToken(secret, token) {
  const m = String(token || "").match(/^([A-Za-z0-9_-]{8,600})\.([A-Za-z0-9_-]{20,100})$/);
  if (!m || !secret) return null;
  const want = b64u(crypto.createHmac("sha256", sessionKey(secret)).update(m[1]).digest());
  const a = Buffer.from(want), b = Buffer.from(m[2]);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(m[1], "base64url").toString("utf8"));
    if (!p || typeof p !== "object") return null;
    if (p.a === 1) {
      const now = Date.now() / 1000;
      if (!Number(p.e) || now > Number(p.e)) return null;
      // g3: не довше 14 днів від видачі — і для квитків, виданих ще на півроку.
      if (!Number(p.t) || now - Number(p.t) > ADMIN_DAYS * 86400 + 300) return null;
      return { admin: true, uid: 0, name: clean(p.n, 60) || "організатор" };
    }
    const uid = Number(p.u);
    if (!Number.isSafeInteger(uid) || uid <= 0) return null;
    const s = typeof p.s === "string" && SID_RE.test(p.s) ? p.s : "";
    return { admin: false, uid, name: clean(p.n, 60), s };
  } catch { return null; }
}
// g5: номер входу для квитка, виданого до v154 (у ньому немає s). Для того
// самого квитка — завжди той самий: так старий квиток займає місце лише раз.
export const legacySid = (token) => `L${crypto.createHash("sha256").update(`tropa-legacy|${String(token)}`).digest("hex").slice(0, 23)}`;
// Відбиток пристрою зберігаємо не як є, а його хеш.
export const devHash = (dev) => crypto.createHash("sha256").update(`tropa-dev|${String(dev)}`).digest("base64url").slice(0, 32);
const newSid = () => b64u(crypto.randomBytes(15));

// ── Пристрій: коротко «ОС|браузер|1», де 1 — застосунок з іконки (g5) ──
const DEV_PART = /[^A-Za-z0-9 ._-]/g;
export function devNorm(v) {
  const s = String(v == null ? "" : v);
  if (!s || s.length > 80) return "";
  const [os = "", br = "", a = "0"] = s.split("|");
  const o = os.replace(DEV_PART, "").trim().slice(0, 20);
  const b = br.replace(DEV_PART, "").trim().slice(0, 24);
  if (!o && !b) return "";
  return `${o}|${b}|${a === "1" ? "1" : "0"}`;
}
// Старий застосунок назви пристрою не надсилає — беремо з браузера.
export function uaDevice(ua) {
  const u = String(ua || "");
  const os = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows"
    : /CrOS/.test(u) ? "Chromebook" : /Macintosh|Mac OS X/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "";
  const br = /SamsungBrowser/.test(u) ? "Samsung Internet" : /EdgA|EdgiOS|Edg\//.test(u) ? "Edge" : /OPR\/|Opera/.test(u) ? "Opera"
    : /Firefox|FxiOS/.test(u) ? "Firefox" : /CriOS|Chrome/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "";
  return os || br ? `${os}|${br}|0` : "";
}
const DEV_WORDS = {
  uk: { app: "застосунок з іконки", none: "пристрій без назви" },
  en: { app: "home-screen app", none: "unnamed device" },
  ru: { app: "приложение с иконки", none: "устройство без названия" },
};
export function devFmt(c, lang = "uk") {
  const W = DEV_WORDS[lang] || DEV_WORDS.uk;
  const [os = "", br = "", a = ""] = String(c || "").split("|");
  return [os, a === "1" ? W.app : br].filter(Boolean).join(" · ") || W.none;
}
const devOs = (c) => String(c || "").split("|")[0] || "";
const devApp = (c) => String(c || "").split("|")[2] === "1";
// «сьогодні о 12:10», «вчора о 18:20», «28.11 о 09:15» — за берлінським часом.
const WHEN = { uk: ["сьогодні о", "вчора о", "о"], en: ["today at", "yesterday at", "at"], ru: ["сегодня в", "вчера в", "в"] };
export function whenTxt(iso, lang = "uk", nowMs = Date.now()) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  const W = WHEN[lang] || WHEN.uk;
  const parts = (x) => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(x).map((p) => [p.type, p.value]));
  const a = parts(d), n = parts(new Date(nowMs)), y = parts(new Date(nowMs - 86400000));
  const hm = `${a.hour}:${a.minute}`;
  if (a.day === n.day && a.month === n.month) return `${W[0]} ${hm}`;
  if (a.day === y.day && a.month === y.month) return `${W[1]} ${hm}`;
  return `${a.day}.${a.month} ${W[2]} ${hm}`;
}

// ── Telegram ────────────────────────────────────────────────────────
export async function tgCall(bot, method, params, ms = 8000) {
  let r;
  try {
    r = await fetch(`${TG}/bot${bot}/${method}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params || {}), signal: AbortSignal.timeout(ms),
    });
  } catch (e) {
    return { ok: false, net: true, description: String((e && e.message) || e).slice(0, 120) };
  }
  let j = null;
  try { j = await r.json(); } catch { j = null; }
  if (!j) return { ok: false, net: true, description: `Telegram відповів ${r.status}` };
  return j;
}
// Чи людина в групі: { state: "in" | "out" | "error", status, why }.
// «error» — Telegram не відповів або бот не бачить групи: тоді нікого не
// виганяємо (краще пропустити, ніж зачинити двері своїм).
export async function memberState(bot, group, uid) {
  const j = await tgCall(bot, "getChatMember", { chat_id: group, user_id: uid });
  if (j && j.ok && j.result) {
    const st = String(j.result.status || "");
    const inside = IN.includes(st) || (st === "restricted" && j.result.is_member === true);
    // Статус для бази — однозначний: «restricted» лише для тих, хто в групі;
    // обмежений, що вийшов, — «left» (інакше наступна перевірка пустила б).
    return { state: inside ? "in" : "out", status: inside ? st : (st === "kicked" ? "kicked" : "left") };
  }
  const d = String((j && j.description) || "");
  if (j && !j.net && /user not found|participant_id_invalid|member not found|USER_ID_INVALID/i.test(d)) return { state: "out", status: "left" };
  return { state: "error", status: "", why: d.slice(0, 120) || "Telegram не відповів" };
}
let BOT_ME = null;
let BOT_NET = false;   // останній getMe не вдався через мережу, а не через токен
async function botMe(bot) {
  if (BOT_ME && BOT_ME.token === bot) return BOT_ME.me;
  const j = await tgCall(bot, "getMe", {}, 6000);
  BOT_NET = Boolean(j && j.net);
  if (j && j.ok && j.result) { BOT_ME = { token: bot, me: j.result }; return j.result; }
  return null;
}
let HOOK_DONE = false;
// Готовність. Поки вхід ще жодного разу не працював, перевірка вмикається
// лише коли все налаштовано — бот відповідає, бачить групу й він у ній
// адміністратор, webhook стоїть на цю адресу з чинним секретом, а в базі
// є таблиці входу. Так помилка в першому налаштуванні не зачиняє двері всім.
// g3: щойно хтось хоч раз увійшов через бота, перевірка лишається
// ввімкненою за будь-якої помилки — і тимчасової (Telegram мовчить), і
// сталої (бот втратив права, токен відкликали, webhook не ставиться).
// Хто вже увійшов, заходить, як і раніше; хто вийшов із групи — ні; нові
// входи чекають, доки організатор не виправить (причину видно в його
// панелі — поле problem — і за адресою /api/tg). Відчиняє двері лише
// TELEGRAM_GATE=off, відсутність бота чи таблиць входу у базі.
// Відповідь пам'ятаємо 10 хвилин (невдалу чи вимушену — 2).
let READY = null;
export function resetReady() { READY = null; BOT_ME = null; HOOK_DONE = false; SEEN.clear(); SESS = null; }
async function ready(C, E) {
  if (READY && READY.bot === C.bot && Date.now() - READY.at < (READY.ok ? 600000 : 120000)) return READY;
  let why = "";
  const me = await botMe(C.bot);
  if (!me) why = BOT_NET ? "Telegram не відповідає" : "бот не відповідає або токен неправильний — перевір TELEGRAM_BOT_TOKEN";
  if (!why) {
    const g = await tgCall(C.bot, "getChat", { chat_id: C.group }, 6000);
    if (!(g && g.ok)) why = g && g.net ? "Telegram не відповідає" : `бот не бачить групу ${C.group} — додай його в групу адміністратором`;
  }
  if (!why) {
    const bm = await tgCall(C.bot, "getChatMember", { chat_id: C.group, user_id: me.id }, 6000);
    const st = bm && bm.ok && bm.result ? String(bm.result.status || "") : "";
    if (st !== "administrator" && st !== "creator") why = bm && bm.net ? "Telegram не відповідає" : `бот не адміністратор групи ${C.group} — зроби його адміністратором (права можна не давати)`;
  }
  if (!why) {
    try { await db(E, "GET", "tg_logins?select=nonce&limit=1"); }
    catch (e) { why = setupHint(e) || "база не відповіла"; }
  }
  if (!why) {
    const h = await ensureHook(C.bot).catch(() => ({ ok: false, why: "Telegram не відповів", net: true }));
    if (!h.ok) why = `webhook не встановлено (${h.why || "невідомо чому"})`;
    else HOOK_DONE = true;
  }
  if (why) {
    // Чи вхід уже колись працював: готовність була на цьому сервері або
    // хтось уже входив через бота. Не вдалось навіть спитати базу — теж
    // вважаємо, що так: краще не пустити, ніж пустити всіх. Відчинено лише
    // тоді, коли таблиці людей справді немає або в ній порожньо.
    let used = Boolean(READY && READY.ok);
    if (!used) {
      try { const rows = await db(E, "GET", "tg_members?select=uid&limit=1"); used = Array.isArray(rows) && rows.length > 0; }
      catch (e) { used = !isMissingTable(e); }
    }
    if (used) { READY = { bot: C.bot, at: Date.now() - 480000, ok: true, why: "", assumed: why }; return READY; }
  }
  READY = { bot: C.bot, at: Date.now(), ok: !why, why };
  return READY;
}
const isProd = () => !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
// Webhook — адреса, куди Telegram шле «Start». Ставимо лише з основної
// адреси сайту: тестова збірка Vercel не має перехоплювати бота.
// g5: ще й натискання кнопок «Так» / «Ні» (callback_query).
// g9: ще edited_message — організатор виправив свою відповідь з текстом поста.
const HOOK_UPDATES = ["message", "chat_member", "callback_query", "edited_message"];
async function ensureHook(bot) {
  if (!isProd()) return { ok: false, why: "не основна збірка" };
  const want = appUrl(hookPath(bot));
  const info = await tgCall(bot, "getWebhookInfo", {}, 6000);
  if (info && info.net) return { ok: false, net: true, why: "Telegram не відповів" };
  const cur = info && info.ok && info.result ? info.result : null;
  const updates = cur && Array.isArray(cur.allowed_updates) ? cur.allowed_updates : [];
  if (cur && cur.url === want && HOOK_UPDATES.every((u) => updates.includes(u))) return { ok: true, set: false };
  const j = await tgCall(bot, "setWebhook", { url: want, secret_token: hookSecret(bot), allowed_updates: HOOK_UPDATES, drop_pending_updates: true }, 8000);
  return j && j.ok ? { ok: true, set: true } : { ok: false, net: Boolean(j && j.net), why: clean(j && j.description, 120) };
}

// ── База (службовий ключ; таблиці закриті для телефонів) ─────────────
async function db(E, method, path, body, extra) {
  const r = await fetch(`${E.url}/rest/v1/${path}`, {
    method,
    headers: { apikey: E.svc, Authorization: `Bearer ${E.svc}`, "Content-Type": "application/json", ...(extra || {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const txt = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${path.split("?")[0]}: ${r.status} ${txt.slice(0, 160)}`), { status: r.status, body: txt });
  return txt ? JSON.parse(txt) : null;
}
const upsert = (E, table, rows, key) => db(E, "POST", `${table}?on_conflict=${key}`, rows, { Prefer: "resolution=merge-duplicates,return=minimal" });
async function rpc(E, fn, body, key) {
  const k = key || E.svc;
  const r = await fetch(`${E.url}/rest/v1/rpc/${fn}`, {
    method: "POST", headers: { apikey: k, Authorization: `Bearer ${k}`, "Content-Type": "application/json" },
    body: JSON.stringify(body || {}), signal: AbortSignal.timeout(8000),
  });
  const txt = await r.text();
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${txt.slice(0, 160)}`);
  return txt ? JSON.parse(txt) : null;
}
const pinOk = async (E, pin) => Boolean(pin) && (await rpc(E, "check_pin", { pin: String(pin) }).catch(() => null)) === true;
// Таблиць входу справді немає (supabase-v146.sql не виконано): база
// відповідає 404 з кодом «таблицю не знайдено». Будь-який інший збій
// (тимчасова помилка, «404» десь у тексті відповіді) — не про налаштування.
const isMissingTable = (e) => Boolean(e) && e.status === 404
  && /tg_(members|logins|devices)/.test(`${e.message || ""} ${e.body || ""}`)
  && /"code"\s*:\s*"(PGRST205|42P01)"/.test(String(e.body || ""));
const setupHint = (e) => (isMissingTable(e) ? "у базі немає таблиць входу — виконай supabase-v146.sql" : "");
// g5: немає таблиці чи стовпця з supabase-v154.sql.
const isMissingV154 = (e) => Boolean(e) && (e.status === 400 || e.status === 404)
  && /"code"\s*:\s*"(42703|42P01|PGRST204|PGRST205)"/.test(String(e.body || ""));

// ── Входи (g5): один пристрій на учасника ───────────────────────────
// SESS — чи виконано supabase-v154.sql і скільки пристроїв дозволено.
// Пам'ятаємо хвилину. Таблиць немає — працюємо, як g4. Інший збій бази
// не вимикає входів, які вже діяли на цьому сервері.
let SESS = null;
export async function sessInfo(E, force = false) {
  if (!force && SESS && Date.now() - SESS.at < (SESS.ok ? 60000 : 30000)) return SESS;
  try {
    const got = await Promise.all([
      db(E, "GET", "tg_settings?key=eq.devices&select=value"),
      db(E, "GET", "tg_sessions?select=sid&limit=1"),
      db(E, "GET", "tg_logins?select=dev,device,sid&limit=1"),
      db(E, "GET", "tg_devices?select=sid&limit=1"),
    ]);
    const v = parseInt(String((got[0] && got[0][0] && got[0][0].value) || "1"), 10);
    SESS = { ok: true, limit: Math.min(DEV_MAX, Math.max(1, Number.isFinite(v) ? v : 1)), at: Date.now() };
  } catch (e) {
    if (!isMissingV154(e) && SESS && SESS.ok) { SESS = { ...SESS, at: Date.now() - 30000 }; return SESS; }
    SESS = { ok: false, limit: 0, at: Date.now(), why: isMissingV154(e) ? "sql" : "db" };
  }
  return SESS;
}
const SESS_COLS = "sid,uid,dev,device,created_at,last_seen,ended_at,ended_why";
// Входи людини: чинні (найновіші спершу) і — якщо заданий — сам вхід sid,
// навіть закритий.
async function sessRows(E, uid, sid) {
  const f = sid && SID_RE.test(sid) ? `or=(ended_at.is.null,sid.eq.${sid})` : "ended_at=is.null";
  return (await db(E, "GET", `tg_sessions?uid=eq.${uid}&${f}&select=${SESS_COLS}&order=created_at.desc`)) || [];
}
async function endSids(E, sids, why) {
  const list = (sids || []).filter((s) => SID_RE.test(String(s || "")));
  if (!list.length) return;
  await db(E, "PATCH", `tg_sessions?sid=in.(${list.join(",")})&ended_at=is.null`, { ended_at: nowIso(), ended_why: why });
}
async function endAll(E, uid, why) {
  await db(E, "PATCH", `tg_sessions?uid=eq.${uid}&ended_at=is.null`, { ended_at: nowIso(), ended_why: why });
}
// Що станеться з чинними входами, якщо цей пристрій (відбиток devH) увійде:
// той самий пристрій — замінюється; з решти лишаються (межа − 1) найсвіжіше
// використаних, інші закриваються.
function plan(act, limit, devH) {
  const same = devH ? act.filter((x) => x.dev && x.dev === devH) : [];
  const others = act.filter((x) => !same.includes(x)).sort((a, b) => new Date(b.last_seen) - new Date(a.last_seen));
  const room = Math.max(0, limit - 1);
  return { same, keep: others.slice(0, room), gone: others.slice(room) };
}
async function dropEndpoints(E, eps) {
  let n = 0;
  for (const ep of eps) {
    try { await rpc(E, "push_unsubscribe", { p_endpoint: ep }, E.anon || E.svc); n++; } catch { continue; }   // наступного разу
    try { await db(E, "DELETE", `tg_devices?endpoint=eq.${encodeURIComponent(ep)}`); } catch { /* */ }
  }
  return n;
}
// Push-підписки людини, що не належать жодному з її чинних входів, вимикаємо.
async function syncDevices(E, uid, keepSids) {
  const keep = new Set((keepSids || []).filter(Boolean));
  let rows = [];
  try { rows = (await db(E, "GET", `tg_devices?uid=eq.${uid}&select=endpoint,sid`)) || []; } catch { return 0; }
  return dropEndpoints(E, rows.filter((r) => !keep.has(String(r.sid || ""))).map((r) => r.endpoint));
}
async function linkDevice(E, endpoint, uid, sid) {
  const S = await sessInfo(E);
  const row = { endpoint, uid, linked_at: nowIso() };
  if (S.ok) row.sid = sid && SID_RE.test(sid) ? sid : null;
  await upsert(E, "tg_devices", [row], "endpoint");
}
// Код входу береться в роботу лише раз: два натискання «Так» поспіль чи два
// сервери водночас не відкриють двох входів.
async function takeLogin(E, nonce, from) {
  const got = await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(nonce)}&state=in.(${from.join(",")})`, { state: "busy" }, { Prefer: "return=representation" });
  return Array.isArray(got) && got.length > 0;
}
// Відкрити вхід: новий запис, код — «ok» з номером входу, зайві входи —
// закрити, їхні сповіщення — вимкнути. Збій — код повертається в стан
// back (людина може натиснути ще раз).
async function approve(E, S, row, uid, name, back) {
  let act;
  try { act = await sessRows(E, uid, ""); }
  catch (e) { await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(row.nonce)}`, { state: back }).catch(() => {}); throw e; }
  const { same, keep, gone } = plan(act, S.limit, row.dev);
  const sid = newSid();
  const now = nowIso();
  try {
    await db(E, "POST", "tg_sessions", [{ sid, uid, dev: row.dev || "", device: row.device || "", created_at: now, last_seen: now }], { Prefer: "return=minimal" });
  } catch (e) {
    await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(row.nonce)}`, { state: back }).catch(() => {});
    throw e;
  }
  try {
    await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(row.nonce)}`, { state: "ok", uid, name, sid, reason: "", done_at: now });
  } catch (e) {
    await endSids(E, [sid], "error").catch(() => {});
    await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(row.nonce)}`, { state: back }).catch(() => {});
    throw e;
  }
  // Далі — прибирання. Не вдалось — звірка квитка доробить сама: зайвий
  // вхід понад межу закривається при першому ж його показі.
  if (same.length) await endSids(E, same.map((x) => x.sid), "relogin").catch(() => {});
  if (gone.length) await endSids(E, gone.map((x) => x.sid), "moved").catch(() => {});
  seenDrop(uid);
  await syncDevices(E, uid, [sid, ...keep.map((x) => x.sid)]).catch(() => 0);
  return { sid, gone };
}

async function saveMember(E, uid, u, state) {
  const now = nowIso();
  const row = { uid, status: state.state === "in" ? (state.status || "member") : (state.status === "kicked" ? "kicked" : "left"), checked_at: now, last_seen: now };
  if (u) { row.name = nameOf(u); row.username = clean(u.username, 40); }
  await upsert(E, "tg_members", [row], "uid");
}
// Людина вийшла з групи: її телефони більше не отримують сповіщень.
async function dropDevices(E, uid) {
  let rows = [];
  try { rows = await db(E, "GET", `tg_devices?uid=eq.${uid}&select=endpoint`); } catch { rows = []; }
  let n = 0;
  for (const r of rows || []) {
    try { await rpc(E, "push_unsubscribe", { p_endpoint: r.endpoint }, E.anon || E.svc); n++; } catch { /* наступного разу */ }
  }
  if ((rows || []).length) { try { await db(E, "DELETE", `tg_devices?uid=eq.${uid}`); } catch { /* */ } }
  return n;
}
// Вийшла з групи — і входи закриваємо (g5): повернеться — увійде заново.
async function goneFromGroup(E, uid) {
  const S = await sessInfo(E);
  if (S.ok) await endAll(E, uid, "left").catch(() => {});
  return dropDevices(E, uid).catch(() => 0);
}

// ── Тексти бота (мова — з Telegram людини) ──────────────────────────
const BOT_TXT = {
  uk: {
    ok: (n) => `✅ Готово, ${n}! Повертайся в застосунок Tropa Club — вхід уже відкрито.`,
    open: "Відкрити Tropa Club",
    out: (g) => `Застосунок Tropa Club — лише для учасників групи ${g}. Приєднайся до групи, а тоді знову натисни «Увійти через Telegram» у застосунку.`,
    join: "Приєднатися до групи",
    old: "Це посилання для входу застаріло. Повернись у застосунок Tropa Club і натисни «Увійти через Telegram» ще раз.",
    err: "Зараз не вдалося перевірити групу. Спробуй за хвилину або напиши організатору.",
    hello: "Привіт! Це бот застосунку Tropa Club. Щоб увійти, відкрий застосунок і натисни «Увійти через Telegram».",
    warn: "⚠️ Якщо посилання для входу тобі надіслав хтось інший — натисни «Ні». Інакше застосунком під твоїм іменем користуватиметься інша людина.",
    askFirst: (n, d, one) => `🔐 ${n}, увійти в Tropa Club на пристрої «${d}»?${one ? "\n\nЗастосунок працює на одному пристрої: якщо потім увійдеш на іншому, на цьому він вийде." : ""}`,
    askMore: (n, d, list, max) => `🔐 ${n}, увійти в Tropa Club ще й на пристрої «${d}»?\n\nЗараз вхід відкрито на: ${list}. Можна не більше ${max} пристроїв.`,
    askMove: (n, d, list, max) => `🔐 ${n}, ти вже користуєшся Tropa Club на пристрої ${list}.\n\n${max === 1 ? "Застосунок працює лише на одному пристрої." : `Вхід можна відкрити не більше ніж на ${max} пристроях.`} Перенести вхід на «${d}»? Тоді там застосунок вийде, а сповіщення вимкнуться.`,
    iosHint: "💡 Якщо ти просто відкрив посилання з Telegram — натисни «Ні» і відкрий Tropa Club з іконки на екрані телефона.",
    yesFirst: "✅ Так, увійти", yesMove: "✅ Так, перенести сюди", no: "✋ Ні",
    done: (n, d) => `✅ Готово, ${n}! Вхід відкрито на «${d}». Повертайся в застосунок Tropa Club.`,
    doneMove: (n, d, list) => `✅ Готово, ${n}! Вхід перенесено на «${d}», на ${list} застосунок вийшов. Повертайся в застосунок Tropa Club.`,
    declined: "Гаразд, вхід не відкрито. Якщо ти не натискав «Увійти через Telegram» у застосунку — нічого робити не треба.",
    used: "Цим посиланням для входу вже скористався інший акаунт Telegram. Повернись у застосунок Tropa Club і натисни «Увійти через Telegram» ще раз.",
    already: "Цей вхід уже підтверджено — повертайся в застосунок Tropa Club.",
    seen: (w) => `востаннє ${w}`,
    cbOk: "Готово",
  },
  en: {
    ok: (n) => `✅ Done, ${n}! Go back to the Tropa Club app — you're signed in.`,
    open: "Open Tropa Club",
    out: (g) => `The Tropa Club app is only for members of the group ${g}. Join the group, then tap “Sign in with Telegram” in the app again.`,
    join: "Join the group",
    old: "This sign-in link has expired. Go back to the Tropa Club app and tap “Sign in with Telegram” again.",
    err: "Couldn't check the group right now. Try again in a minute or write to the organiser.",
    hello: "Hi! This is the Tropa Club app bot. To sign in, open the app and tap “Sign in with Telegram”.",
    warn: "⚠️ If someone else sent you this sign-in link, tap “No”. Otherwise another person will use the app under your name.",
    askFirst: (n, d, one) => `🔐 ${n}, sign in to Tropa Club on “${d}”?${one ? "\n\nThe app works on one device: if you later sign in on another one, it signs out on this one." : ""}`,
    askMore: (n, d, list, max) => `🔐 ${n}, also sign in to Tropa Club on “${d}”?\n\nYou're currently signed in on: ${list}. Up to ${max} devices are allowed.`,
    askMove: (n, d, list, max) => `🔐 ${n}, you already use Tropa Club on ${list}.\n\n${max === 1 ? "The app works on one device only." : `You can be signed in on at most ${max} devices.`} Move your sign-in to “${d}”? The app will sign out there and notifications will stop.`,
    iosHint: "💡 If you just opened a link from Telegram, tap “No” and open Tropa Club from the icon on your home screen.",
    yesFirst: "✅ Yes, sign in", yesMove: "✅ Yes, move it here", no: "✋ No",
    done: (n, d) => `✅ Done, ${n}! You're signed in on “${d}”. Go back to the Tropa Club app.`,
    doneMove: (n, d, list) => `✅ Done, ${n}! Your sign-in moved to “${d}”; ${list} was signed out. Go back to the Tropa Club app.`,
    declined: "OK, no sign-in. If you didn't tap “Sign in with Telegram” in the app, there's nothing to do.",
    used: "Another Telegram account has already used this sign-in link. Go back to the Tropa Club app and tap “Sign in with Telegram” again.",
    already: "This sign-in is already confirmed — go back to the Tropa Club app.",
    seen: (w) => `last used ${w}`,
    cbOk: "Done",
  },
  ru: {
    ok: (n) => `✅ Готово, ${n}! Возвращайся в приложение Tropa Club — вход уже открыт.`,
    open: "Открыть Tropa Club",
    out: (g) => `Приложение Tropa Club — только для участников группы ${g}. Вступи в группу, а затем снова нажми «Войти через Telegram» в приложении.`,
    join: "Вступить в группу",
    old: "Эта ссылка для входа устарела. Вернись в приложение Tropa Club и нажми «Войти через Telegram» ещё раз.",
    err: "Сейчас не удалось проверить группу. Попробуй через минуту или напиши организатору.",
    hello: "Привет! Это бот приложения Tropa Club. Чтобы войти, открой приложение и нажми «Войти через Telegram».",
    warn: "⚠️ Если ссылку для входа тебе прислал кто-то другой — нажми «Нет». Иначе приложением под твоим именем будет пользоваться другой человек.",
    askFirst: (n, d, one) => `🔐 ${n}, войти в Tropa Club на устройстве «${d}»?${one ? "\n\nПриложение работает на одном устройстве: если потом войдёшь на другом, на этом оно выйдет." : ""}`,
    askMore: (n, d, list, max) => `🔐 ${n}, войти в Tropa Club ещё и на устройстве «${d}»?\n\nСейчас вход открыт на: ${list}. Можно не больше ${max} устройств.`,
    askMove: (n, d, list, max) => `🔐 ${n}, ты уже пользуешься Tropa Club на устройстве ${list}.\n\n${max === 1 ? "Приложение работает только на одном устройстве." : `Вход можно открыть не больше чем на ${max} устройствах.`} Перенести вход на «${d}»? Тогда там приложение выйдет, а уведомления отключатся.`,
    iosHint: "💡 Если ты просто открыл ссылку из Telegram — нажми «Нет» и открой Tropa Club с иконки на экране телефона.",
    yesFirst: "✅ Да, войти", yesMove: "✅ Да, перенести сюда", no: "✋ Нет",
    done: (n, d) => `✅ Готово, ${n}! Вход открыт на «${d}». Возвращайся в приложение Tropa Club.`,
    doneMove: (n, d, list) => `✅ Готово, ${n}! Вход перенесён на «${d}», на ${list} приложение вышло. Возвращайся в приложение Tropa Club.`,
    declined: "Хорошо, вход не открыт. Если ты не нажимал «Войти через Telegram» в приложении — ничего делать не нужно.",
    used: "По этой ссылке для входа уже вошёл другой аккаунт Telegram. Вернись в приложение Tropa Club и нажми «Войти через Telegram» ещё раз.",
    already: "Этот вход уже подтверждён — возвращайся в приложение Tropa Club.",
    seen: (w) => `последний раз ${w}`,
    cbOk: "Готово",
  },
};
const langOf = (u) => { const l = String((u && u.language_code) || "uk").slice(0, 2).toLowerCase(); return l === "en" ? "en" : l === "ru" || l === "be" || l === "kk" ? "ru" : "uk"; };
const groupLink = (g) => (/^@[A-Za-z0-9_]{4,}$/.test(g) ? `https://t.me/${g.slice(1)}` : "");
const reply = (chatId, text, buttons) => ({
  method: "sendMessage", chat_id: chatId, text,
  ...(buttons && buttons.length ? { reply_markup: { inline_keyboard: buttons.map((b) => [b]) } } : {}),
});
// Пристрої для тексту бота: «Android · Chrome» (востаннє сьогодні о 12:10).
const devList = (rows, lang) => rows.map((x) => {
  const w = whenTxt(x.last_seen, lang);
  return `«${devFmt(x.device, lang)}»${w ? ` (${BOT_TXT[lang].seen(w)})` : ""}`;
}).join(", ");
async function loginRow(E, nonce) {
  return ((await db(E, "GET", `tg_logins?nonce=eq.${encodeURIComponent(nonce)}&select=*`)) || [])[0] || null;
}

// ── Webhook: «Start» у боті, кнопки «Так» / «Ні» і вихід із групи ──────
export async function onUpdate(E, C, up) {
  // Вихід / повернення в групу (бот має бути адміністратором групи).
  if (up && up.chat_member) {
    const cm = up.chat_member;
    const chat = cm.chat || {};
    const ours = String(chat.id) === C.group || (chat.username && `@${String(chat.username).toLowerCase()}` === C.group.toLowerCase());
    const u = cm.new_chat_member && cm.new_chat_member.user;
    if (!ours || !u || !u.id || u.is_bot) return null;
    const st = String(cm.new_chat_member.status || "");
    const inside = IN.includes(st) || (st === "restricted" && cm.new_chat_member.is_member === true);
    if (!inside) seenDrop(u.id);
    try {
      await saveMember(E, u.id, u, { state: inside ? "in" : "out", status: inside ? st : (st === "kicked" ? "kicked" : "left") });
      if (!inside) await goneFromGroup(E, u.id);
    } catch { /* звірка годинника наздожене */ }
    return null;
  }
  // g9: «✏️ Змінити текст» під копією поста — правка тексту прямо в Telegram;
  // g12: «✅ Затвердити» й «🔁 Переробити» під постом на перевірці.
  if (up && up.callback_query && /^pp[aer]:/.test(String(up.callback_query.data || ""))) {
    try { return await ppTgButton(E, { bot: C.bot, group: C.group }, up.callback_query); } catch { return null; }
  }
  if (up && up.callback_query) return onButton(E, C, up.callback_query);
  // g10: повідомлення й правки в групі — можливо, це пост організатора («Публікую сам»).
  const gm = up && (up.message || up.edited_message);
  if (gm && gm.chat && (gm.chat.type === "supergroup" || gm.chat.type === "group")) {
    // g12: гілки анонсів і календаря — лише для читання: повідомлення учасника бот прибирає.
    try { if (await roGuard(E, { bot: C.bot, group: C.group }, gm, Boolean(up.edited_message))) return null; } catch { /* далі, як завжди */ }
    try { await ppTgGroup(E, { bot: C.bot, group: C.group }, gm, Boolean(up.edited_message)); } catch { /* не наша справа */ }
    return null;
  }
  // g9: організатор виправив уже надіслану відповідь — ще раз міняємо текст поста.
  if (up && up.edited_message) {
    const em = up.edited_message;
    if (!em.chat || em.chat.type !== "private" || !em.from || em.from.is_bot) return null;
    try { return await ppTgMessage(E, { bot: C.bot, group: C.group }, em); } catch { return null; }
  }
  const msg = up && up.message;
  if (!msg || !msg.chat || msg.chat.type !== "private" || !msg.from || msg.from.is_bot) return null;
  const text = String(msg.text || "").trim();
  if (!/^\/start\b/.test(text)) {
    // g9: відповідь організатора на копію поста — новий текст поста (решта — без відповіді).
    try { return await ppTgMessage(E, { bot: C.bot, group: C.group }, msg); } catch { return null; }
  }
  const lang = langOf(msg.from);
  const L = BOT_TXT[lang];
  const nonce = text.split(/\s+/)[1] || "";
  if (!NONCE_RE.test(nonce)) return reply(msg.chat.id, L.hello, [{ text: L.open, url: appUrl("/") }]);
  let row = null;
  try { row = await loginRow(E, nonce); } catch { row = null; }
  const age = row ? (Date.now() - new Date(row.created_at).getTime()) / 60000 : Infinity;
  if (!row || age > NONCE_MIN) return reply(msg.chat.id, L.old, [{ text: L.open, url: appUrl("/") }]);
  const uid = msg.from.id;
  // g5: кодом, яким уже скористався інший акаунт, — ні; підтверджений — не вдруге.
  if (row.uid && Number(row.uid) !== Number(uid)) return reply(msg.chat.id, L.used);
  if (row.state === "ok" || row.state === "used") return reply(msg.chat.id, L.already);
  if (row.state === "busy") return null;   // саме відкривається — натискання «Так» уже в роботі
  const ms = await memberState(C.bot, C.group, uid);
  if (ms.state === "error") {
    try { await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(nonce)}`, { state: "error", reason: clean(ms.why, 120), done_at: nowIso() }); } catch { /* */ }
    return reply(msg.chat.id, L.err);
  }
  try { await saveMember(E, uid, msg.from, ms); } catch { /* квиток однаково видамо */ }
  const name = nameOf(msg.from);
  if (ms.state !== "in") {
    try {
      await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(nonce)}`, { state: "no", uid, name, reason: ms.status || "out", done_at: nowIso() });
    } catch {
      return reply(msg.chat.id, L.err);
    }
    const jl = groupLink(C.group);
    return reply(msg.chat.id, L.out(C.group.startsWith("@") ? C.group : "Tropa Club"), jl ? [{ text: L.join, url: jl }] : []);
  }
  const S = await sessInfo(E);
  if (!S.ok) {
    // supabase-v154.sql ще не виконано — як у g4: одразу.
    try {
      await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(nonce)}`, { state: "ok", uid, name, reason: "", done_at: nowIso() });
    } catch {
      return reply(msg.chat.id, L.err);
    }
    // Без кнопки-посилання: на телефоні вона відкрила б сайт у браузері, а
    // не встановлений застосунок, і людина лишилась би не там. Застосунок
    // сам побачить вхід, щойно до нього повернутись.
    return reply(msg.chat.id, L.ok(name));
  }
  let act;
  try { act = await sessRows(E, uid, ""); } catch { return reply(msg.chat.id, L.err); }
  const dev = devFmt(row.device, lang);
  // Той самий пристрій (вийшов і входить знову) — без питань.
  if (row.dev && act.some((x) => x.dev && x.dev === row.dev)) {
    let mine = false;
    try { mine = await takeLogin(E, nonce, ["wait", "no", "error", "declined", "confirm"]); } catch { return reply(msg.chat.id, L.err); }
    if (!mine) return null;
    try { await approve(E, S, row, uid, name, "wait"); } catch { return reply(msg.chat.id, L.err); }
    return reply(msg.chat.id, L.done(name, dev));
  }
  try {
    await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(nonce)}`, { state: "confirm", uid, name, reason: "", done_at: nowIso() });
  } catch {
    return reply(msg.chat.id, L.err);
  }
  const { keep, gone } = plan(act, S.limit, row.dev);
  // iPhone: застосунок з іконки й браузер — різні «пристрої». Хто з
  // застосунку натиснув посилання в Telegram, той, найпевніше, не хоче
  // переносити вхід у браузер.
  const hint = gone.some((x) => devApp(x.device) && devOs(x.device) && devOs(x.device) === devOs(row.device) && !devApp(row.device));
  const ask = gone.length ? L.askMove(name, dev, devList(gone, lang), S.limit)
    : keep.length ? L.askMore(name, dev, devList(keep, lang), S.limit)
    : L.askFirst(name, dev, S.limit === 1);
  return {
    method: "sendMessage", chat_id: msg.chat.id,
    text: `${ask}\n\n${hint ? `${L.iosHint}\n\n` : ""}${L.warn}`,
    reply_markup: { inline_keyboard: [
      [{ text: gone.length ? L.yesMove : L.yesFirst, callback_data: `mv:${nonce}` }],
      [{ text: L.no, callback_data: `no:${nonce}` }],
    ] },
  };
}

// Кнопки під питанням бота (g5): «mv:<код>» — так, «no:<код>» — ні.
async function onButton(E, C, cq) {
  const from = cq.from || {};
  const lang = langOf(from);
  const L = BOT_TXT[lang];
  const chatId = cq.message && cq.message.chat && cq.message.chat.id;
  const msgId = cq.message && cq.message.message_id;
  const answer = (t) => tgCall(C.bot, "answerCallbackQuery", { callback_query_id: cq.id, ...(t ? { text: t } : {}) }, 4000).catch(() => null);
  const edit = (t) => (chatId && msgId ? { method: "editMessageText", chat_id: chatId, message_id: msgId, text: t } : null);
  const m = String(cq.data || "").match(/^(mv|no):([A-Za-z0-9_-]{16,64})$/);
  if (!m || !from.id) { await answer(); return null; }
  let row = null;
  try { row = await loginRow(E, m[2]); } catch { await answer(); return edit(L.err); }
  const age = row ? (Date.now() - new Date(row.created_at).getTime()) / 60000 : Infinity;
  if (!row || Number(row.uid) !== Number(from.id)) { await answer(); return edit(L.old); }
  if (row.state === "ok" || row.state === "used") { await answer(); return edit(L.already); }
  if (row.state === "busy") { await answer(); return null; }
  if (row.state !== "confirm" || age > NONCE_MIN) { await answer(); return edit(L.old); }
  const name = row.name || nameOf(from);
  const dev = devFmt(row.device, lang);
  if (m[1] === "no") {
    try { await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(row.nonce)}&state=eq.confirm`, { state: "declined", done_at: nowIso() }); } catch { /* */ }
    await answer();
    return edit(L.declined);
  }
  // «Так». Членство звірене хвилини тому, під час «Start»; якщо людина за
  // цей час вийшла з групи, chat_member уже записав це в базу.
  let mem = null;
  try { mem = ((await db(E, "GET", `tg_members?uid=eq.${from.id}&select=status`)) || [])[0] || null; } catch { mem = null; }
  if (mem && !isIn(mem.status)) {
    try { await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(row.nonce)}`, { state: "no", reason: mem.status, done_at: nowIso() }); } catch { /* */ }
    await answer();
    return edit(L.out(C.group.startsWith("@") ? C.group : "Tropa Club"));
  }
  const S = await sessInfo(E);
  let mine = false;
  try { mine = await takeLogin(E, row.nonce, ["confirm"]); } catch { await answer(); return edit(L.err); }
  if (!mine) { await answer(); return null; }
  if (!S.ok) {
    try { await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(row.nonce)}`, { state: "ok", uid: Number(from.id), name, reason: "", done_at: nowIso() }); }
    catch { await answer(); return edit(L.err); }
    await answer(L.cbOk);
    return edit(L.ok(name));
  }
  let res;
  try { res = await approve(E, S, row, Number(from.id), name, "confirm"); }
  catch { await answer(); return edit(L.err); }
  await answer(L.cbOk);
  return edit(res.gone.length ? L.doneMove(name, dev, res.gone.map((x) => `«${devFmt(x.device, lang)}»`).join(", ")) : L.done(name, dev));
}

// ── Квиток → чи пускати ─────────────────────────────────────────────
// Щойно перевірений квиток пам'ятаємо хвилину: застосунок, відкриваючись,
// питає кілька речей одразу (поїздки, місця, учасники), і зайвий раз
// питати базу ні до чого. Вихід із групи (chat_member) і новий вхід на
// іншому пристрої забувають відразу.
const SEEN = new Map();
const SEEN_MS = 60000;
const seenGet = (token) => {
  const h = SEEN.get(token);
  if (!h) return null;
  if (Date.now() - h.at > SEEN_MS) { SEEN.delete(token); return null; }
  return h.r;
};
const seenPut = (token, uid, r) => {
  if (SEEN.size >= 400) SEEN.delete(SEEN.keys().next().value);
  SEEN.set(token, { at: Date.now(), uid, r });
};
const seenDrop = (uid) => { for (const [k, v] of SEEN) if (v.uid === uid) SEEN.delete(k); };
const movedTo = (act) => ({ ok: false, reason: "moved", device: (act[0] && act[0].device) || "", at: (act[0] && act[0].created_at) || "" });

// noMemo — не брати з пам'яті: для дій, що лишають слід (підписка на
// сповіщення, запис), — щоб вихід із групи, який щойно обробив інший
// сервер, діяв відразу.
// opts (g5): { devHash, device, exact } — відбиток і назва пристрою, що
// показує квиток (exact — назву дав сам застосунок, а не браузер): ними
// позначається вхід, який займає старий квиток (до v154).
export async function checkToken(E, C, token, noMemo = false, opts = {}) {
  const p = readToken(C.sess, token);
  if (!p) return { ok: false, reason: "bad" };
  if (p.admin) return { ok: true, admin: true, name: p.name };
  const key = String(token);
  const hit = noMemo ? null : seenGet(key);
  if (hit) return hit;
  const S = await sessInfo(E);
  const mySid = p.s || legacySid(token);
  const sq = S.ok ? sessRows(E, p.uid, mySid).catch(() => null) : Promise.resolve(null);
  let row = null, dbDown = false;
  try { row = ((await db(E, "GET", `tg_members?uid=eq.${p.uid}&select=*`)) || [])[0] || null; }
  catch { dbDown = true; }
  const srows = await sq;
  // ── Вхід (g5): чи цей пристрій — серед чинних входів людини ──
  // Не вдалося спитати базу — входів не звіряємо (як і членства: краще
  // пропустити свого, ніж зачинити двері через збій).
  let own = null, claim = false, relogin = false;
  if (S.ok && Array.isArray(srows)) {
    own = srows.find((x) => x.sid === mySid) || null;
    const act = srows.filter((x) => !x.ended_at);
    if (own && !own.ended_at) {
      if (!act.slice(0, S.limit).some((x) => x.sid === mySid)) {
        // Входів більше, ніж дозволено (межу зменшили; два старі квитки
        // озвались водночас) — найстаріші понад межу закриваються.
        await endSids(E, [mySid], "limit").catch(() => {});
        await syncDevices(E, p.uid, act.slice(0, S.limit).map((x) => x.sid)).catch(() => 0);
        return movedTo(act.filter((x) => x.sid !== mySid));
      }
    } else if (own || p.s) {
      // Вхід закрито (перенесли на інший пристрій, людина виходила з
      // групи) або його вже немає в базі.
      if (act.length) return movedTo(act);
      relogin = true;
    } else if (act.length >= S.limit) {
      // Старий квиток (до v154), а місця вже зайняті іншими входами.
      return movedTo(act);
    } else claim = true;
  }
  // ── Членство в групі ──
  const fresh = row && (Date.now() - new Date(row.checked_at).getTime()) / 3600000 < RECHECK_H;
  let soft = "";
  if (row && fresh) {
    if (!isIn(row.status)) return { ok: false, reason: "left" };
    await db(E, "PATCH", `tg_members?uid=eq.${p.uid}`, { last_seen: nowIso() }).catch(() => {});
  } else {
    // Давно не звіряли, людини немає в базі або база не відповіла (g3: тоді
    // не пускаємо наосліп, а питаємо Telegram).
    const ms = await memberState(C.bot, C.group, p.uid);
    if (ms.state === "error") {
      // Telegram мовчить — віримо останньому відомому стану.
      if (row && !isIn(row.status)) return { ok: false, reason: "left" };
      soft = dbDown ? "база й Telegram не відповіли" : ms.why;
    } else {
      if (!dbDown) { try { await saveMember(E, p.uid, null, ms); } catch { /* */ } }
      if (ms.state === "out") {
        seenDrop(p.uid);
        if (!dbDown) await goneFromGroup(E, p.uid);
        return { ok: false, reason: "left" };
      }
    }
  }
  if (relogin) return { ok: false, reason: "relogin" };
  if (claim) {
    // Старий квиток займає вільне місце — тепер це його вхід.
    const now = nowIso();
    await db(E, "POST", "tg_sessions?on_conflict=sid", [{ sid: mySid, uid: p.uid, dev: opts.devHash || "", device: opts.device || "", created_at: now, last_seen: now }],
      { Prefer: "resolution=ignore-duplicates,return=minimal" }).catch(() => {});
  } else if (own) {
    const patch = {};
    if (!(Date.now() - new Date(own.last_seen).getTime() < SESS_TOUCH_MIN * 60000)) patch.last_seen = nowIso();
    if (!own.dev && opts.devHash) patch.dev = opts.devHash;
    // Назва пристрою: точна (від застосунку, з «застосунок з іконки») —
    // замість узятої з браузера.
    const sameDev = !own.dev || !opts.devHash || own.dev === opts.devHash;
    if (opts.device && own.device !== opts.device && ((opts.exact && sameDev) || !own.device)) patch.device = opts.device;
    if (Object.keys(patch).length) await db(E, "PATCH", `tg_sessions?sid=eq.${own.sid}`, patch).catch(() => {});
  }
  const r = { ok: true, uid: p.uid, name: (row && row.name) || p.name, sid: S.ok ? mySid : "" };
  if (soft) r.soft = soft;
  else if (!dbDown && !claim) seenPut(key, p.uid, r);
  return r;
}

// Для інших серверів (api/trains.js): чи пускати запит із цим квитком до
// даних поїздок. Перевірки входу немає або вона ще не діє — пускаємо всіх.
export async function admit(token) {
  const C = env();
  if (!C.bot || C.off) return isProd() ? { ok: true, gate: false } : { ok: false, gate: true, reason: "preview" };
  const E = { url: C.url, svc: C.svc, anon: C.anon };
  const rd = await ready(C, E);
  if (!rd.ok) return isProd() ? { ok: true, gate: false } : { ok: false, gate: true, reason: "preview" };
  const who = await checkToken(E, C, token);
  return who.ok ? { ok: true, gate: true, admin: Boolean(who.admin) } : { ok: false, gate: true, reason: who.reason || "bad" };
}

// ── Звірка (годинник) ───────────────────────────────────────────────
export async function sweep(E, C) {
  const before = new Date(Date.now() - RECHECK_H * 3600000).toISOString();
  const out = { checked: 0, left: 0, errors: 0, pushOff: 0 };
  let rows = [];
  try {
    rows = await db(E, "GET", `tg_members?status=in.(creator,administrator,member,restricted)&checked_at=lt.${encodeURIComponent(before)}&select=uid,status&order=checked_at.asc&limit=${SWEEP_LIMIT}`);
  } catch (e) { return { ...out, error: setupHint(e) || String(e.message).slice(0, 120) }; }
  // По вісім одночасно: 40 людей — за секунду-дві, а не за десять.
  const list = rows || [];
  for (let i = 0; i < list.length; i += 8) {
    await Promise.all(list.slice(i, i + 8).map(async (r) => {
      const ms = await memberState(C.bot, C.group, r.uid);
      if (ms.state === "error") { out.errors++; return; }
      out.checked++;
      try { await saveMember(E, r.uid, null, ms); } catch { out.errors++; return; }
      if (ms.state === "out") { seenDrop(r.uid); out.left++; out.pushOff += await goneFromGroup(E, r.uid); }
    }));
  }
  // Телефони тих, хто вже вийшов, але знову опинився прив'язаним (скажімо,
  // підписався в ту саму хвилину, коли виходив): вимикаємо й їх.
  try {
    const devs = (await db(E, "GET", "tg_devices?select=uid")) || [];
    const uids = [...new Set(devs.map((d) => Number(d.uid)).filter((u) => Number.isSafeInteger(u) && u > 0))].slice(0, 300);
    if (uids.length) {
      const gone = (await db(E, "GET", `tg_members?uid=in.(${uids.join(",")})&status=in.(left,kicked)&select=uid`)) || [];
      for (const g of gone) out.pushOff += await dropDevices(E, Number(g.uid)).catch(() => 0);
    }
  } catch { /* наступного разу */ }
  // g5: сповіщення пристроїв, чий вхід закрито (перенесли на інший пристрій),
  // і старі закриті входи.
  const S = await sessInfo(E);
  if (S.ok) {
    try { out.pushOff += await sweepSessions(E); } catch { /* наступного разу */ }
    try { await db(E, "DELETE", `tg_sessions?ended_at=lt.${encodeURIComponent(new Date(Date.now() - SESS_KEEP_DAYS * 86400000).toISOString())}`); } catch { /* */ }
  }
  // Старі коди входу прибираємо: потрібні лише пів години.
  try { await db(E, "DELETE", `tg_logins?created_at=lt.${encodeURIComponent(new Date(Date.now() - 86400000).toISOString())}`); } catch { /* */ }
  return out;
}
// Підписки, що не належать жодному чинному входу. Прив'язана до закритого
// входу — вимикаємо одразу. Без входу (прив'язана ще до v154) — лише коли
// людина вже має чинний вхід, відкритий понад годину тому, а підписку
// відтоді ніхто не поновлював: свій пристрій поновлює її при кожному
// відкритті застосунку, тож це підписка іншого пристрою.
async function sweepSessions(E) {
  const devs = (await db(E, "GET", "tg_devices?select=endpoint,uid,sid,linked_at")) || [];
  if (!devs.length) return 0;
  const act = (await db(E, "GET", "tg_sessions?ended_at=is.null&select=sid,uid,created_at")) || [];
  const live = new Set(act.map((x) => x.sid));
  const first = new Map();
  for (const s of act) {
    const t = new Date(s.created_at).getTime(), u = Number(s.uid);
    if (!first.has(u) || t < first.get(u)) first.set(u, t);
  }
  const hourAgo = Date.now() - 3600000;
  const drop = devs.filter((d) => {
    if (d.sid) return !live.has(d.sid);
    const t0 = first.get(Number(d.uid));
    return t0 !== undefined && t0 < hourAgo && new Date(d.linked_at).getTime() < t0;
  }).slice(0, 30).map((d) => d.endpoint);
  return dropEndpoints(E, drop);
}

async function pushLists(E) {
  const all = await rpc(E, "push_list", { p_secret: process.env.PUSH_SECRET, p_only_admin: false }, E.anon || E.svc);
  const adm = await rpc(E, "push_list", { p_secret: process.env.PUSH_SECRET, p_only_admin: true }, E.anon || E.svc).catch(() => []);
  return { all: (all || []).map((x) => x.endpoint).filter(Boolean), admin: new Set((adm || []).map((x) => x.endpoint)) };
}

// Відповідь JSON; великі (список поїздок) — стиснуто gzip: Vercel пропускає
// з функції не більше 4,5 МБ, а поїздок з роками більшає.
function sendJson(req, res, status, obj) {
  const raw = Buffer.from(JSON.stringify(obj));
  res.setHeader("Cache-Control", "no-store");
  const ae = String((req.headers && req.headers["accept-encoding"]) || "");
  if (raw.length > 20000 && /\bgzip\b/i.test(ae) && typeof res.end === "function") {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Encoding", "gzip");
    res.setHeader("Vary", "Accept-Encoding");
    res.statusCode = status;
    res.end(zlib.gzipSync(raw));
    return;
  }
  res.status(status).json(obj);
}

// ── Фото на Диску (g11): перелік через міст ─────────────────────────
// Тека архіву закрита — Диск напряму застосунку нічого не покаже. Перелік
// дає міст (Apps Script від імені власника теки); сервер лише перевіряє,
// хто питає, і пам'ятає відповідь хвилину (учасники дивляться ті самі теки).
const MEDIA_ID = /^[A-Za-z0-9_-]{10,100}$/;
const MEDIA_TTL = 60000;
const MEDIA_MEM = new Map();
export function mediaReset() { MEDIA_MEM.clear(); }
async function bridgeAsk(action, payload, ms = 25000) {
  const url = process.env.DRIVE_BRIDGE_URL, secret = process.env.DRIVE_BRIDGE_SECRET;
  if (!url || !secret) return { code: "nobridge", error: "міст до Диска не налаштовано (DRIVE_BRIDGE_URL, DRIVE_BRIDGE_SECRET у Vercel)" };
  let r;
  try {
    r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, redirect: "follow", body: JSON.stringify({ ...(payload || {}), action, secret }), signal: AbortSignal.timeout(ms) });
  } catch (e) { return { code: "bridge", error: `міст не відповів (${String((e && e.message) || e).slice(0, 80)})` }; }
  const txt = await r.text();
  let j = null;
  try { j = JSON.parse(txt); } catch { j = null; }
  if (!j) return { code: "bridge", error: `міст відповів не JSON (${r.status})` };
  if (j.error === "невідома дія") return { code: "bridge-old", error: "міст старої версії — онови скрипт моста до b9" };
  if (j.error) return { code: String(j.code || "bridge").slice(0, 20), error: `міст: ${String(j.error).slice(0, 240)}`, state: j.state || null };
  return { j };
}
export async function mediaList(folder, kind, fresh) {
  const f = MEDIA_ID.test(String(folder || "")) ? String(folder) : "";
  const k = ["folders", "media", "both"].includes(kind) ? kind : "media";
  const key = `${f || "root"}|${k}`;
  const hit = MEDIA_MEM.get(key);
  if (!fresh && hit && Date.now() - hit.at < MEDIA_TTL) return { status: 200, j: { ...hit.v, cached: true } };
  const a = await bridgeAsk("media_list", { folderId: f, kind: k });
  if (a.code === "bridge-old" || a.code === "nobridge") return { status: 200, j: { ok: false, code: a.code, error: a.error } };
  if (a.code) return { status: a.code === "folder" || a.code === "service" ? 404 : 502, j: { ok: false, code: a.code, error: a.error } };
  const j = a.j;
  const v = {
    ok: true,
    folders: Array.isArray(j.folders) ? j.folders : undefined,
    files: Array.isArray(j.files) ? j.files : undefined,
    pending: Number(j.pending) || 0,
    closed: Boolean(j.closed),
  };
  if (!v.pending) {
    if (MEDIA_MEM.size >= 200) MEDIA_MEM.delete(MEDIA_MEM.keys().next().value);
    MEDIA_MEM.set(key, { at: Date.now(), v });
  }
  return { status: 200, j: v };
}
export async function mediaAdmin(op, body) {
  const map = { info: "archive_info", close: "archive_close", open: "archive_open" };
  if (!map[op]) return { status: 400, j: { ok: false, error: "невідома дія", code: "op" } };
  const a = await bridgeAsk(map[op], op === "info" ? { scan: Boolean(body.scan) } : op === "close" ? { restart: Boolean(body.restart) } : {}, 27000);
  if (op !== "info") MEDIA_MEM.clear();
  if (a.code) return { status: 200, j: { ok: false, code: a.code, error: a.error, state: a.state || null } };
  return { status: 200, j: { ...a.j, ok: true } };
}

export default async function handler(req, res) {
  const C = env();
  const E = { url: C.url, svc: C.svc, anon: C.anon };
  const wanted = Boolean(C.bot) && !C.off;
  const ua = String((req.headers && req.headers["user-agent"]) || "");

  // Telegram шле оновлення з секретним заголовком — лише його й слухаємо.
  const hdr = String((req.headers && (req.headers["x-telegram-bot-api-secret-token"] || req.headers["X-Telegram-Bot-Api-Secret-Token"])) || "");
  if (req.method === "POST" && hdr) {
    if (!C.bot || hdr !== hookSecret(C.bot)) { res.status(403).json({ error: "bad hook" }); return; }
    let ans = null;
    try { ans = await onUpdate(E, C, req.body || {}); } catch { ans = null; }
    res.status(200).json(ans || {});
    return;
  }

  if (req.method === "GET") {
    const rd = wanted ? await ready(C, E) : null;
    const rep = { "версія": VERSION, "перевірка входу": !wanted ? (C.bot ? "вимкнена (TELEGRAM_GATE=off)" : "вимкнена — немає TELEGRAM_BOT_TOKEN у Vercel; застосунок відкритий для всіх")
      : rd.ok ? (rd.assumed ? `увімкнена, але зараз проблема: ${rd.assumed}. Хто вже увійшов, заходить як і раніше; нові входи не спрацюють, доки це не виправиш` : "увімкнена")
      : `ще не діє — ${rd.why}; поки застосунок відкритий для всіх`, "група": C.group };
    if (C.bot) {
      const me = await botMe(C.bot);
      rep["бот"] = me ? `@${me.username}` : "токен не приймається — перевір TELEGRAM_BOT_TOKEN";
      if (me) {
        const g = await tgCall(C.bot, "getChat", { chat_id: C.group }, 6000);
        rep["група знайдена"] = g && g.ok ? `так — «${clean(g.result.title, 60)}»` : `ні — бот не бачить ${C.group}: додай бота в групу (${clean(g && g.description, 80)})`;
        const bm = await tgCall(C.bot, "getChatMember", { chat_id: C.group, user_id: me.id }, 6000);
        const st = bm && bm.ok && bm.result ? bm.result.status : "";
        rep["бот — адміністратор групи"] = st === "administrator" ? "так" : st ? `ні (${st}) — зроби бота адміністратором: без цього Telegram може не відповідати про учасників` : "невідомо";
        const h = await ensureHook(C.bot);
        rep["webhook"] = h.ok ? (h.set ? "щойно встановлено" : "так") : `ні — ${h.why}`;
      }
    }
    try {
      const m = await db(E, "GET", "tg_members?select=status");
      rep["увійшло людей"] = (m || []).filter((x) => isIn(x.status)).length;
      rep["вийшли з групи"] = (m || []).filter((x) => !isIn(x.status)).length;
    } catch (e) { rep["база"] = setupHint(e) || `не відповіла: ${String(e.message).slice(0, 100)}`; }
    const S = await sessInfo(E, true);
    rep["один пристрій на учасника"] = S.ok ? (S.limit === 1 ? "діє — вхід лише на одному пристрої" : `діє — до ${S.limit} пристроїв на учасника`)
      : S.why === "sql" ? "ще не діє — виконай supabase-v154.sql" : "невідомо — база не відповіла";
    if (S.ok) {
      try { rep["чинних входів"] = ((await db(E, "GET", "tg_sessions?ended_at=is.null&select=sid")) || []).length; } catch { /* */ }
    }
    res.status(200).json(rep);
    return;
  }
  if (req.method !== "POST") { res.status(405).json({ error: "лише POST" }); return; }

  const body = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
  const action = String(body.action || "");
  try {
    // Для дій застосунку перевірка діє, лише коли все налаштовано (ready).
    const needReady = ["status", "check", "begin", "poll", "link", "pin", "trips", "rpc", "wl_me", "wl_join", "wl_leave", "fb_me", "fb_send", "media"].includes(action);
    const rd = wanted && needReady ? await ready(C, E) : null;
    const gate = wanted && (!needReady || Boolean(rd && rd.ok));
    const devOpts = () => {
      const d = String(body.dev || "");
      const exact = devNorm(body.device);
      return { devHash: DEV_RE.test(d) ? devHash(d) : "", device: exact || uaDevice(ua), exact: Boolean(exact) };
    };
    if (action === "status") {
      const S = gate ? await sessInfo(E) : null;
      res.status(200).json({ gate, group: C.group, join: groupLink(C.group), devices: S && S.ok ? S.limit : 0 });
      return;
    }

    // Поїздки для учасника (g2): лише опубліковані й не з архіву, і лише
    // з чинним квитком. Перевірки входу ще немає (бота не налаштовано) —
    // віддаємо всім, як раніше віддавала сама база.
    if (action === "trips") {
      if (!gate && !isProd()) { res.status(403).json(PREVIEW_NO); return; }
      let who = null;
      if (gate) {
        who = await checkToken(E, C, body.token, false, devOpts());
        if (!who.ok) { res.status(403).json({ gate: true, ok: false, reason: who.reason || "bad", group: C.group, join: groupLink(C.group) }); return; }
      }
      let rows = null;
      try { rows = await db(E, "GET", "trips?select=data&order=updated_at.asc"); }
      catch (e) { res.status(502).json({ error: "база не відповіла — спробуй ще раз", code: "db" }); return; }
      const all = (rows || []).map((x) => x && x.data).filter((x) => x && typeof x === "object");
      const trips = all.filter((t) => t.draft !== true && t.archived !== true);
      const teasers = all.filter((t) => t.draft === true && t.archived !== true).map((t) => String(t.heroGradient || ""));
      sendJson(req, res, 200, { gate, ok: true, trips, teasers });
      return;
    }

    // g11: що лежить у теці архіву на Диску — лише учасникам (як і поїздки).
    if (action === "media") {
      res.setHeader("Cache-Control", "no-store");
      if (!gate && !isProd()) { res.status(403).json(PREVIEW_NO); return; }
      if (gate) {
        const who = await checkToken(E, C, body.token, false, devOpts());
        if (!who.ok) { res.status(403).json({ gate: true, ok: false, reason: who.reason || "bad", group: C.group, join: groupLink(C.group) }); return; }
      }
      const r = await mediaList(body.folder, body.kind, Boolean(body.fresh));
      res.status(r.status).json(r.j);
      return;
    }
    // g11: панель організатора «Фото на Google Диску».
    if (action === "media_admin") {
      res.setHeader("Cache-Control", "no-store");
      if (!(await pinOk(E, body.pin))) { res.status(403).json({ error: "потрібен PIN організатора", code: "pin" }); return; }
      const r = await mediaAdmin(String(body.op || "info"), body);
      res.status(r.status).json(r.j);
      return;
    }

    if (action === "check") {
      if (!gate) { res.status(200).json({ gate: false, ok: true }); return; }
      const S = await sessInfo(E);
      const { uid, sid, ...r } = await checkToken(E, C, body.token, false, devOpts());   // номер у Telegram телефону ні до чого
      res.status(200).json({ gate: true, group: C.group, join: groupLink(C.group), devices: S.ok ? S.limit : 0, ...r });
      return;
    }

    // Функції бази від імені учасника (g3): записи на поїздки, список
    // учасників, підписка на сповіщення. Публічний ключ їх більше не кличе
    // (supabase-v147.sql) — лише цей сервер службовим ключем і лише для
    // того, кого пускає вхід через Telegram. Відповідь бази — як є: застосунок
    // читає її так само, як читав би напряму. Заголовок X-Tropa-Rpc каже
    // застосунку, що відповів саме цей сервер, а не старий.
    if (action === "rpc") {
      res.setHeader("X-Tropa-Rpc", VERSION);
      res.setHeader("Cache-Control", "no-store");
      const fn = String(body.fn || "");
      if (!RPC_MEMBER.includes(fn)) { res.status(400).json({ error: "ця функція — не через сервер", code: "fn" }); return; }
      const args = body.args && typeof body.args === "object" && !Array.isArray(body.args) ? body.args : {};
      if (!gate && !isProd()) { res.status(403).json(PREVIEW_NO); return; }
      let who = null;
      if (gate) {
        who = await checkToken(E, C, body.token, LASTING.includes(fn), devOpts());
        if (!who.ok) { res.status(403).json({ gate: true, ok: false, reason: who.reason || "bad", group: C.group, join: groupLink(C.group) }); return; }
      }
      // Записатись можна лише на опубліковану поїздку. Службовий ключ бачить
      // і чернетки, тож сервер перевіряє це сам, хоч би як була написана
      // функція бази. Відповідь — та сама, що й «запис закрито».
      if (fn === "book_trip" || fn === "claim_booking") {
        let t = null;
        try { t = ((await db(E, "GET", `trips?id=eq.${encodeURIComponent(String(args.p_trip_id || ""))}&select=data`)) || [])[0]; }
        catch { res.status(502).json({ error: "база не відповіла — спробуй ще раз", code: "db" }); return; }
        const d = t && t.data;
        if (!d || d.draft === true || (fn === "book_trip" && d.archived === true)) {
          res.status(400).json({ code: "P0001", details: null, hint: null, message: "Zapys zakryto" });
          return;
        }
        // g6: до понеділка 18:00 «за два тижні» запис ще не почався.
        if (fn === "book_trip" && bookingNotYet(d.date)) {
          res.status(400).json({ code: "P0001", details: null, hint: null, message: "Zapys shche ne pochavsia" });
          return;
        }
        // g7: черга має перевагу. Не більше 8 с — запис не має висіти.
        if (fn === "book_trip") {
          const au = await loadAuto(E).catch(() => null);
          const q = au && !au.error ? await Promise.race([
            wlGate(E, au.cfg, String(args.p_trip_id || ""), `https://${req.headers.host}`, Number(args.p_people) || 1).catch(() => ({ blocked: false })),
            new Promise((ok) => setTimeout(() => ok({ blocked: false }), 8000)),
          ]) : { blocked: false };
          if (q.blocked) {
            res.status(400).json({ code: "P0001", details: null, hint: q.note || null, message: "Nemaye vilnykh mists" });
            return;
          }
        }
      }
      // g4: чи база вже знала цю підписку — питаємо ДО запису. Порожній
      // перелік чи помилку вважаємо «невідомо»: інакше збій у налаштуваннях
      // змусив би всі телефони перестворювати підписки.
      let pushWas = "";
      if (fn === "push_subscribe") {
        const ep0 = String(args.p_endpoint || "").trim();
        try {
          const all = await rpc(E, "push_list", { p_secret: process.env.PUSH_SECRET, p_only_admin: false }, E.anon || E.svc);
          if (ep0 && Array.isArray(all) && all.length > 0) pushWas = all.some((x) => x && x.endpoint === ep0) ? "known" : "new";
        } catch { pushWas = ""; }
      }
      let r = null, txt = "";
      try {
        r = await fetch(`${E.url}/rest/v1/rpc/${fn}`, {
          method: "POST", headers: { apikey: E.svc, Authorization: `Bearer ${E.svc}`, "Content-Type": "application/json" },
          body: JSON.stringify(args), signal: AbortSignal.timeout(10000),
        });
        txt = await r.text();
      } catch { res.status(502).json({ error: "база не відповіла — спробуй ще раз", code: "db" }); return; }
      // Нова підписка на сповіщення — одразу до людини й до її входу (g5):
      // вийде з групи чи перенесе вхід на інший пристрій — сповіщення на
      // цей телефон вимкнуться самі.
      if (r.ok && fn === "push_subscribe" && who && who.ok && !who.admin && who.uid) {
        const ep = String(args.p_endpoint || "").trim();
        if (/^https:\/\/\S{10,600}$/.test(ep)) {
          try { await linkDevice(E, ep, who.uid, who.sid); } catch { /* застосунок прив'яже сам (link) */ }
        }
      }
      if (r.ok && pushWas) res.setHeader("X-Tropa-Push", pushWas);
      // g7: місце звільнилось — одразу записуємо першого з черги (до 8 с).
      if (r.ok && fn === "cancel_booking") {
        await Promise.race([
          wlPromote(E, { origin: `https://${req.headers.host}` }).catch(() => []),
          new Promise((ok) => setTimeout(ok, 8000)),
        ]);
      }
      res.statusCode = r.status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(txt);
      return;
    }

    // g7: черга очікування — лише з квитком (людина = номер у Telegram).
    if (action === "wl_me" || action === "wl_join" || action === "wl_leave") {
      res.setHeader("Cache-Control", "no-store");
      const tripId = String(body.tripId || "").slice(0, 100);
      if (!tripId) { res.status(400).json({ error: "немає поїздки", code: "trip" }); return; }
      if (!gate) { res.status(200).json({ ok: true, on: false, why: "gate" }); return; }
      const who = await checkToken(E, C, body.token, action !== "wl_me", devOpts());
      if (!who.ok) { res.status(403).json({ gate: true, ok: false, reason: who.reason || "bad", group: C.group, join: groupLink(C.group) }); return; }
      if (who.admin || !who.uid) { res.status(200).json({ ok: true, on: false, why: "admin" }); return; }
      const au = await loadAuto(E);
      if (au.error) { res.status(200).json({ ok: true, on: false, why: "sql" }); return; }
      try {
        if (action === "wl_me") { res.status(200).json(await wlMe(E, au.cfg, who.uid, tripId)); return; }
        if (action === "wl_leave") { res.status(200).json(await wlLeave(E, au.cfg, who.uid, tripId)); return; }
        const r = await wlJoin(E, au.cfg, who, { ...body, tripId });
        res.status(r.status).json(r.j);
      } catch (e) {
        if (autoMissing(e)) { res.status(200).json({ ok: true, on: false, why: "sql" }); return; }
        res.status(502).json({ error: "база не відповіла — спробуй ще раз", code: "db" });
      }
      return;
    }
    // g7: відгук після поїздки. Свій запис доводить ключ запису; з увімкненим
    // входом — ще й квиток учасника.
    if (action === "fb_me" || action === "fb_send") {
      res.setHeader("Cache-Control", "no-store");
      let who = null;
      if (gate) {
        who = await checkToken(E, C, body.token, action === "fb_send", devOpts());
        if (!who.ok) { res.status(403).json({ gate: true, ok: false, reason: who.reason || "bad", group: C.group, join: groupLink(C.group) }); return; }
      }
      const tripId = String(body.tripId || "").slice(0, 100);
      if (!tripId) { res.status(400).json({ error: "немає поїздки", code: "trip" }); return; }
      const au = await loadAuto(E);
      if (au.error) { res.status(200).json({ ok: true, on: false, why: "sql" }); return; }
      try {
        const r = action === "fb_me" ? await fbMe(E, { ...body, tripId }) : await fbSend(E, au.cfg, who, { ...body, tripId });
        res.status(r.status).json({ on: au.cfg.fbOn, ...r.j });
      } catch (e) {
        if (autoMissing(e)) { res.status(200).json({ ok: true, on: false, why: "sql" }); return; }
        res.status(502).json({ error: "база не відповіла — спробуй ще раз", code: "db" });
      }
      return;
    }
    // g7: панель «Автоматизації» організатора (api/auto.js).
    if (action === "auto") {
      res.setHeader("Cache-Control", "no-store");
      if (!(await pinOk(E, body.pin))) { res.status(403).json({ error: "потрібен PIN організатора", code: "pin" }); return; }
      // g8 (v169): origin — щоб «Готові пости» могли надіслати сповіщення організаторові.
      const r = await autoAction(E, body, { bot: C.bot, group: C.group, origin: `https://${req.headers.host}` });
      res.status(r.status).json(r.j);
      return;
    }

    if (action === "begin") {
      if (!gate) { res.status(200).json({ gate: false }); return; }
      const me = await botMe(C.bot);
      if (!me) { res.status(502).json({ gate: true, error: "бот Telegram зараз не відповідає — спробуй за хвилину", code: "bot" }); return; }
      // Webhook перевіряємо раз на запуск функції: без нього «Start» у
      // боті нікуди б не дійшов.
      if (!HOOK_DONE) { const h = await ensureHook(C.bot).catch(() => ({ ok: false })); HOOK_DONE = Boolean(h && h.ok); }
      const S = await sessInfo(E);
      const nonce = b64u(crypto.randomBytes(18));
      const row = { nonce };
      if (S.ok) {
        // g5: код видамо лише цьому пристрою; назва — для питання в боті.
        const o = devOpts();
        row.dev = o.devHash;
        row.device = o.device;
      }
      try { await db(E, "POST", "tg_logins", [row], { Prefer: "return=minimal" }); }
      catch (e) { res.status(500).json({ gate: true, error: setupHint(e) || "база не відповіла — спробуй ще раз", code: "db" }); return; }
      res.status(200).json({ gate: true, nonce, bot: me.username, group: C.group, join: groupLink(C.group), link: `https://t.me/${me.username}?start=${nonce}`, ttlMin: NONCE_MIN, devices: S.ok ? S.limit : 0 });
      return;
    }

    if (action === "poll") {
      if (!gate) { res.status(200).json({ gate: false }); return; }
      const nonce = String(body.nonce || "");
      if (!NONCE_RE.test(nonce)) { res.status(400).json({ gate: true, state: "expired" }); return; }
      let row = null;
      try { row = await loginRow(E, nonce); }
      catch { res.status(200).json({ gate: true, state: "wait" }); return; }
      const age = row ? (Date.now() - new Date(row.created_at).getTime()) / 60000 : Infinity;
      if (!row || age > NONCE_MIN + 30) { res.status(200).json({ gate: true, state: "expired" }); return; }
      // g5: код — лише для пристрою, що його попросив. Пересланий код
      // (посилання з ним) іншому пристрою нічого не дасть.
      if (row.dev) {
        const d = String(body.dev || "");
        if (!DEV_RE.test(d) || devHash(d) !== row.dev) { res.status(200).json({ gate: true, state: "expired" }); return; }
      }
      if (row.state === "ok" && row.uid) {
        if (!row.dev) {
          // Без відбитка пристрою (старий застосунок або supabase-v154.sql
          // ще не виконано) квиток видаємо лише раз.
          let got = null;
          try { got = await db(E, "PATCH", `tg_logins?nonce=eq.${encodeURIComponent(nonce)}&state=eq.ok`, { state: "used" }, { Prefer: "return=representation" }); }
          catch { res.status(200).json({ gate: true, state: "wait" }); return; }
          if (!Array.isArray(got) || !got.length) { res.status(200).json({ gate: true, state: "expired" }); return; }
        }
        const payload = { u: Number(row.uid), n: row.name || "", t: Math.floor(Date.now() / 1000) };
        if (row.sid && SID_RE.test(row.sid)) payload.s = row.sid;
        res.status(200).json({ gate: true, state: "ok", name: row.name || "", token: signToken(C.sess, payload) });
        return;
      }
      if (row.state === "no") { res.status(200).json({ gate: true, state: "no", group: C.group, join: groupLink(C.group) }); return; }
      if (row.state === "error") { res.status(200).json({ gate: true, state: "error", why: row.reason || "" }); return; }
      if (row.state === "confirm" || row.state === "busy") { res.status(200).json({ gate: true, state: age > NONCE_MIN ? "expired" : "confirm" }); return; }
      if (row.state === "declined") { res.status(200).json({ gate: true, state: "declined" }); return; }
      if (row.state === "used") { res.status(200).json({ gate: true, state: "expired" }); return; }
      res.status(200).json({ gate: true, state: age > NONCE_MIN ? "expired" : "wait" });
      return;
    }

    if (action === "link") {
      if (!gate) { res.status(200).json({ gate: false }); return; }
      const p = readToken(C.sess, body.token);
      const endpoint = String(body.endpoint || "").trim();
      if (!p || !/^https:\/\/\S{10,600}$/.test(endpoint)) { res.status(400).json({ error: "bad" }); return; }
      if (p.admin) { res.status(200).json({ ok: true, admin: true }); return; }
      // g5: прив'язуємо лише з чинним входом — і до самого входу.
      const who = await checkToken(E, C, body.token, true, devOpts());
      if (!who.ok) { res.status(403).json({ gate: true, ok: false, reason: who.reason || "bad" }); return; }
      await linkDevice(E, endpoint, who.uid, who.sid);
      res.status(200).json({ ok: true });
      return;
    }

    if (action === "pin") {
      if (!gate) { res.status(200).json({ gate: false }); return; }
      if (!(await pinOk(E, body.pin))) { res.status(403).json({ error: "PIN не підійшов", code: "pin" }); return; }
      const now = Math.floor(Date.now() / 1000);
      res.status(200).json({ ok: true, token: signToken(C.sess, { u: 0, n: "організатор", t: now, a: 1, e: now + ADMIN_DAYS * 86400 }) });
      return;
    }

    // g5: скільки пристроїв на одного учасника (організатор, з PIN).
    if (action === "setlimit") {
      if (!(await pinOk(E, body.pin))) { res.status(403).json({ error: "потрібен PIN організатора", code: "pin" }); return; }
      const n = Number(body.n);
      if (!Number.isInteger(n) || n < 1 || n > DEV_MAX) { res.status(400).json({ error: `від 1 до ${DEV_MAX}`, code: "n" }); return; }
      const S = await sessInfo(E, true);
      if (!S.ok) { res.status(409).json({ error: S.why === "sql" ? "спершу виконай supabase-v154.sql" : "база не відповіла — спробуй ще раз", code: "sql" }); return; }
      await upsert(E, "tg_settings", [{ key: "devices", value: String(n), updated_at: nowIso() }], "key");
      SESS = null; SEEN.clear();
      res.status(200).json({ ok: true, limit: n });
      return;
    }

    if (action === "admin" || action === "cleanup") {
      if (!(await pinOk(E, body.pin))) { res.status(403).json({ error: "потрібен PIN організатора", code: "pin" }); return; }
      const rdA = wanted ? await ready(C, E) : null;
      const out = { gate: wanted && Boolean(rdA && rdA.ok), configured: Boolean(C.bot), off: C.off, notReady: rdA && !rdA.ok ? rdA.why : "", problem: rdA && rdA.ok && rdA.assumed ? rdA.assumed : "", group: C.group, version: VERSION };
      if (C.bot) { const me = await botMe(C.bot); out.bot = me ? me.username : ""; }
      let members = [], devices = [];
      try {
        members = (await db(E, "GET", "tg_members?select=uid,status,name,last_seen&order=last_seen.desc")) || [];
        devices = (await db(E, "GET", "tg_devices?select=endpoint,uid")) || [];
      } catch (e) { out.dbError = setupHint(e) || String(e.message).slice(0, 120); }
      const leftIds = new Set(members.filter((m) => !isIn(m.status)).map((m) => Number(m.uid)));
      out.members = members.length - leftIds.size;
      out.left = leftIds.size;
      out.recent = members.filter((m) => !leftIds.has(Number(m.uid))).slice(0, 5).map((m) => clean(m.name, 40));
      // g5: входи — чи діє правило, межа, скільки чинних, хто переносив вхід.
      const S = await sessInfo(E, true);
      out.sess = S.ok ? { on: true, limit: S.limit } : { on: false, why: S.why };
      if (S.ok) {
        try {
          const act = (await db(E, "GET", "tg_sessions?ended_at=is.null&select=uid")) || [];
          out.active = act.length;
          const since = new Date(Date.now() - 30 * 86400000).toISOString();
          const mv = (await db(E, "GET", `tg_sessions?ended_why=eq.moved&ended_at=gt.${encodeURIComponent(since)}&select=uid`)) || [];
          const cnt = new Map();
          for (const x of mv) cnt.set(Number(x.uid), (cnt.get(Number(x.uid)) || 0) + 1);
          const nameBy = new Map(members.map((m) => [Number(m.uid), clean(m.name, 40) || "учасник"]));
          out.moved30 = mv.length;
          out.moves = [...cnt.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([u, n]) => ({ name: nameBy.get(u) || "учасник", n }));
        } catch { /* */ }
      }
      let lists = null;
      try { lists = await pushLists(E); } catch (e) { out.pushError = String(e.message).slice(0, 120); }
      if (lists) {
        const linked = new Set(devices.filter((d) => !leftIds.has(Number(d.uid))).map((d) => d.endpoint));
        const unlinked = lists.all.filter((ep) => !linked.has(ep) && !lists.admin.has(ep));
        out.pushTotal = lists.all.length;
        out.pushLinked = lists.all.filter((ep) => linked.has(ep)).length;
        out.pushAdmin = lists.all.filter((ep) => lists.admin.has(ep)).length;
        out.pushUnlinked = unlinked.length;
        if (action === "cleanup") {
          if (out.dbError) { res.status(500).json({ error: out.dbError }); return; }
          // Поки вхід не діє, ніхто не може прив'язати телефон — «без входу»
          // тоді всі. Вимкнули б сповіщення всім учасникам.
          if (!out.gate) { res.status(409).json({ error: "вхід через Telegram ще не діє — поки він не працює, вимикати сповіщення не можна (вимкнулись би в усіх)", code: "gate" }); return; }
          // Поки є проблема з ботом, нові входи не працюють — учасники, які
          // саме зараз хотіли б увійти, лишились би без сповіщень.
          if (out.problem) { res.status(409).json({ error: `спершу виправ проблему: ${out.problem}`, code: "problem" }); return; }
          let removed = 0;
          for (const ep of unlinked) {
            try { await rpc(E, "push_unsubscribe", { p_endpoint: ep }, E.anon || E.svc); removed++; } catch { /* наступного разу */ }
          }
          out.removed = removed;
          out.pushUnlinked = unlinked.length - removed;
          out.pushTotal -= removed;
        }
      }
      res.status(200).json(out);
      return;
    }

    if (action === "sweep") {
      if (!process.env.CRON_SECRET || String(body.secret || "") !== process.env.CRON_SECRET) { res.status(403).json({ error: "bad secret" }); return; }
      if (!wanted) { res.status(200).json({ gate: false, note: "перевірка входу вимкнена" }); return; }
      res.status(200).json({ gate: true, ...(await sweep(E, C)) });
      return;
    }

    res.status(400).json({ error: "невідома дія", code: "action" });
  } catch (e) {
    res.status(500).json({ error: setupHint(e) || String((e && e.message) || e).slice(0, 160), code: "server" });
  }
}
