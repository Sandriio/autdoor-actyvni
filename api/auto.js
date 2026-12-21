// ═══ Tropa Club · api/auto.js · ВЕРСІЯ a1 ═══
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

export const AUTO_VERSION = "a1";
const TZ = "Europe/Berlin";
const TG = "https://api.telegram.org";

// Типові налаштування: усе ввімкнено, але бот нічого не публікує, доки
// організатор не вкаже гілки (посилання на гілку групи).
export const AUTO_DEFAULTS = Object.freeze({
  annOn: true, annTopic: 0, annLink: "",       // анонс у гілці анонсів у пн о 18:00
  thanksOn: true,                              // «Дякуємо + альбом» о 20:00 у день поїздки (та сама гілка)
  schedOn: true, schedTopic: 0, schedLink: "", // закріплений розклад у гілці «Календар/розклад»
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
const KV_KEYS = ["auto", "auto_sched", "auto_backup", "auto_week"];
const parseJson = (s, d) => { try { const v = JSON.parse(String(s || "")); return v && typeof v === "object" ? v : d; } catch { return d; } };
const intIn = (v, a, b, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= a && n <= b ? n : d; };
export function normCfg(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const b = (k) => (typeof r[k] === "boolean" ? r[k] : AUTO_DEFAULTS[k]);
  return {
    annOn: b("annOn"), annTopic: intIn(r.annTopic, 0, 2147483647, 0), annLink: clean(r.annLink, 200),
    thanksOn: b("thanksOn"),
    schedOn: b("schedOn"), schedTopic: intIn(r.schedTopic, 0, 2147483647, 0), schedLink: clean(r.schedLink, 200),
    minOn: b("minOn"), minPeople: intIn(r.minPeople, 1, 50, AUTO_DEFAULTS.minPeople), minHour: intIn(r.minHour, 6, 22, AUTO_DEFAULTS.minHour),
    wlOn: b("wlOn"), weekOn: b("weekOn"), fbOn: b("fbOn"), backupOn: b("backupOn"),
  };
}
// Усе з tg_settings, що стосується автоматизацій: { cfg, stored, sched, backup, week, posts, error }.
export async function loadAuto(E, withPosts = false) {
  const out = { cfg: normCfg(null), stored: false, sched: {}, backup: {}, week: {}, posts: {}, ends: {}, error: "" };
  try {
    const keys = withPosts ? "or=(key.in.(auto,auto_sched,auto_backup,auto_week),key.like.auto_post*,key.like.auto_end*)" : `key=in.(${KV_KEYS.join(",")})`;
    const rows = (await db(E, "GET", `tg_settings?${keys}&select=key,value,updated_at`)) || [];
    for (const x of rows) {
      if (x.key === "auto") { out.cfg = normCfg(parseJson(x.value, {})); out.stored = true; }
      else if (x.key === "auto_sched") out.sched = parseJson(x.value, {});
      else if (x.key === "auto_backup") out.backup = parseJson(x.value, {});
      else if (x.key === "auto_week") out.week = parseJson(x.value, {});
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

// ── Кнопки організатора (через api/tg.js, дія «auto», з PIN) ──────────
// Повертає { status, j }.
export async function autoAction(E, body, ctx = {}) {
  const T = { bot: ctx.bot || autoEnv().bot, group: ctx.group || autoEnv().group };
  const op = String(body.op || "");
  const au = await loadAuto(E, op === "get");
  if (au.error && op !== "get") return { status: 409, j: { error: au.error, code: "sql" } };
  const nowB = berlinParts();
  if (op === "get") {
    const out = { ok: true, version: AUTO_VERSION, cfg: au.cfg, stored: au.stored, error: au.error, sched: au.sched, backup: au.backup, week: au.week, posts: au.posts, ends: au.ends, group: T.group, bridge: Boolean(process.env.DRIVE_BRIDGE_URL && process.env.DRIVE_BRIDGE_SECRET) };
    out.tables = {};
    for (const t of ["trip_waitlist", "trip_feedback"]) {
      try { await db(E, "GET", `${t}?select=id&limit=1`); out.tables[t] = true; } catch (e) { out.tables[t] = !missingTable(e) && e.status !== 404 ? null : false; }
    }
    out.bot = T.bot ? await botRights(T) : { ok: false, why: "немає TELEGRAM_BOT_TOKEN у Vercel" };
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
    out["увімкнено"] = ["annOn", "thanksOn", "schedOn", "minOn", "wlOn", "weekOn", "fbOn", "backupOn"].filter((k) => au.cfg[k]).join(", ");
  }
  for (const t of ["trip_waitlist", "trip_feedback"]) {
    try { await db(E, "GET", `${t}?select=id&limit=1`); out[t] = "є"; }
    catch (e) { out[t] = missingTable(e) || e.status === 404 ? "немає — виконай supabase-v168.sql" : "база не відповіла"; }
  }
  out["міст до Диска"] = process.env.DRIVE_BRIDGE_URL && process.env.DRIVE_BRIDGE_SECRET ? "налаштовано" : "не налаштовано";
  out["бот"] = E.bot ? "є токен" : "немає TELEGRAM_BOT_TOKEN";
  res.status(200).json(out);
}
