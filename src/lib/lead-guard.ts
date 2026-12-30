// @ts-nocheck

// Lead screen for public forms (RazoRSharp Networks, Dec 30, 2026).
// Blocks the patterns seen in spam bots: honeypot fields, throwaway or non-existent email
// domains, impossible phone numbers, and Latin filler text from fake-data generators.
// Real people are not affected. Pure server-side; no client changes needed.
// screenLead(body) returns { ok: true } or { ok: false, status, error, reason, silent }.
// silent = respond as if it worked (bots only); otherwise show `error` to the person.
import { promises as dns } from "node:dns";
const LATIN = new Set(["abduco", "abeo", "abscido", "absconditus", "absens", "absorbeo", "absque", "abstergo", "absum", "abundans", "abutor", "accedo", "accendo", "acceptus", "accommodo", "accusamus", "accusantium", "accusator", "acerbitas", "acervus", "acidus", "acies", "acquiro", "acsi", "adamo", "adaugeo", "addo", "adduco", "ademptio", "adeo", "adeptio", "adfectus", "adfero", "adficio", "adflicto", "adhaero", "adhuc", "adicio", "adimpleo", "adinventitias", "adipisci", "adipiscor", "adiuvo", "administratio", "admiratio", "admitto", "admoneo", "admoveo", "adnuo", "adopto", "adsidue", "adstringo", "adsuesco", "adulatio", "adulescens", "aduro", "advenio", "adversus", "advoco", "aedificium", "aeger", "aegre", "aegrotatio", "aegrus", "aequitas", "aequus", "aestas", "aestivus", "aestus", "aetas", "aeternus", "aggero", "aggredior", "agnitio", "agnosco", "aiunt", "alienus", "alii", "alioqui", "aliqua", "aliquam", "aliquid", "alius", "allatus", "altus", "alveus", "amaritudo", "ambitus", "ambulo", "amet", "amicitia", "amiculum", "amissio", "amita", "amitto", "amor", "amoveo", "amplitudo", "amplus", "angulus", "angustus", "animadverto", "annus", "anser", "antea", "antepono", "antiquus", "aperiam", "aperio", "aperte", "apostolus", "appello", "appono", "appositus", "approbo", "apto", "aptus", "apud", "aranea", "arbitro", "arbustum", "arca", "arceo", "arcesso", "architecto", "arguo", "arma", "armarium", "articulus", "artificiose", "arto", "ascisco", "ascit", "asperiores", "aspernatur", "aspicio", "asporto", "assumenda", "astrum", "atavus", "ater", "atque", "atqui", "atrocitas", "atrox", "attero", "attollo", "attonbitus", "auctor", "auctus", "audacia", "audax", "audentia", "audeo", "aufero", "autem", "autus", "auxilium", "avaritia", "avarus", "aveho", "averto", "baiulus", "balbus", "barba", "bardus", "basium", "beatae", "beatus", "bellicus", "bellum", "beneficium", "benevolentia", "benigne", "bestia", "bibo", "blandior", "blanditiis", "cado", "caecus", "caelestis", "caelum", "calamitas", "calco", "callide", "candidus", "canis", "canonicus", "capillus", "capio", "capitulus", "capto", "carcer", "careo", "cariosus", "carpo", "carus", "casso", "caterva", "cattus", "caute", "caveo", "cavus", "cedo", "celebrer", "celer", "celo", "cena", "cenaculum", "ceno", "censura", "cerno", "cernuus", "certe", "certus", "cervus", "cetera", "chirographum", "cibo", "cibus", "cilicium", "cimentarius", "ciminatio", "cinis", "circumvenio", "civis", "civitas", "clamo", "clarus", "claudeo", "clementia", "clibanus", "coadunatio", "coaegresco", "coepi", "coerceo", "cognatus", "cogo", "cohaero", "cohibeo", "cohors", "colligo", "collum", "colo", "combibo", "comburo", "cometes", "comis", "commemoro", "comminor", "commodi", "communis", "comparo", "compello", "complectus", "compono", "comprehendo", "comptus", "concido", "conculco", "condico", "conduco", "confero", "confido", "conforto", "confugo", "congregatio", "conicio", "coniecto", "conitor", "coniuratio", "conor", "conscendo", "consectetur", "consequatur", "consequuntur", "conservo", "considero", "conspergo", "constans", "consuasor", "contabesco", "contego", "contigo", "conturbo", "conventus", "convoco", "copia", "copiose", "corporis", "correptius", "corrigo", "corroboro", "corrumpo", "corrupti", "coruscus", "cotidie", "crapula", "cras", "crastinus", "creber", "crebro", "creo", "creptio", "crepusculum", "cresco", "creta", "cribro", "crinis", "cruciamentum", "crudelis", "cruentus", "crur", "crustulum", "cubicularis", "cubitum", "cubo", "cuius", "culpo", "cultellus", "cultura", "cumque", "cunae", "cunctatio", "cupiditas", "cupiditate", "cupio", "cuppedia", "cura", "curatio", "curiositas", "curis", "curo", "currus", "cursim", "curso", "curto", "curtus", "curvo", "custodia", "damnatio", "damno", "dapifer", "debeo", "debilito", "debitis", "decens", "decerno", "decet", "decimus", "decipio", "decretum", "decumbo", "dedecor", "dedico", "deduco", "defaeco", "defendo", "defero", "defessus", "defetiscor", "deficio", "defleo", "defluo", "defungo", "degenero", "degero", "degusto", "deinde", "delectatio", "delectus", "delego", "deleniti", "deleo", "delibero", "delinquo", "deludo", "demens", "demergo", "demitto", "demonstro", "demoror", "demulceo", "demum", "denego", "denique", "denuncio", "denuo", "deorsum", "depereo", "depono", "depopulo", "deporto", "depraedor", "deprimo", "depromo", "depulso", "deputo", "derelinquo", "derideo", "deripio", "deserunt", "desidero", "desino", "desipio", "desolo", "desparatus", "despecto", "dignissimos", "distinctio", "dolore", "dolorem", "doloremque", "dolores", "doloribus", "dolorum", "ducimus", "eaque", "earum", "eius", "eligendi", "enim", "eveniet", "excepturi", "exercitationem", "expedita", "explicabo", "facere", "facilis", "fuga", "fugiat", "fugit", "harum", "illo", "illum", "impedit", "incidunt", "infit", "inflammatio", "inventore", "ipsa", "ipsam", "ipsum", "iste", "itaque", "iusto", "labore", "laboriosam", "laborum", "laudantium", "magnam", "magni", "maiores", "maxime", "molestiae", "molestias", "mollitia", "natus", "necessitatibus", "nemo", "neque", "nesciunt", "nobis", "numquam", "occaecati", "ocer", "odio", "odit", "officia", "officiis", "omnis", "optio", "paens", "pariatur", "patior", "patria", "patrocinor", "patruus", "pauci", "paulatim", "peccatus", "pecco", "pecto", "pectus", "pecus", "peior", "perferendis", "perspiciatis", "placeat", "porro", "possimus", "praesentium", "quae", "quaerat", "quam", "quas", "quia", "quibusdam", "quidem", "quis", "quisquam", "quos", "ratione", "recusandae", "reiciendis", "repellat", "repellendus", "reprehenderit", "repudiandae", "rerum", "saepe", "sapiente", "sequi", "similique", "sint", "socius", "sodalitas", "soleo", "solio", "solitudo", "solium", "sollicito", "soluta", "solutio", "solvo", "somniculosus", "somnus", "sonitus", "sono", "sophismata", "sordeo", "sortitus", "spargo", "speciosus", "spectaculum", "sperno", "spero", "spes", "spoliatio", "sponte", "stabilis", "stillicidium", "stips", "strenuus", "strues", "stultus", "suadeo", "suasoria", "subiungo", "subnecto", "subseco", "substantia", "subvenio", "succedo", "succurro", "sufficio", "suffoco", "suffragium", "suggero", "sulum", "summisse", "summopere", "sumptus", "sunt", "supellex", "suppellex", "supplanto", "suppono", "surgo", "sursum", "suscipio", "suscipit", "suspendo", "sustineo", "suus", "synagoga", "tabella", "tabernus", "tabesco", "tabgo", "taceo", "tactus", "talio", "talis", "tamdiu", "tamen", "tametsi", "tamisium", "tamquam", "tantillus", "tantum", "tardus", "tego", "temeritas", "temperantia", "templum", "tempora", "temporibus", "temptatio", "tempus", "tenax", "tendo", "teneo", "tener", "tenetur", "tenus", "tepesco", "tepidus", "terebro", "tergeo", "tergiversatio", "tergo", "termes", "terminatio", "tero", "terreo", "territo", "tersus", "testimonium", "texo", "textilis", "textor", "textus", "thalassinus", "theatrum", "theologus", "thymbra", "thymum", "tibi", "timidus", "timor", "tolero", "tollo", "tondeo", "torqueo", "torrens", "totam", "totidem", "toties", "totus", "tracto", "trado", "traho", "tredecim", "tremo", "trepide", "tribuo", "tricesimus", "triduana", "tripudio", "tristis", "triumphus", "trucido", "truculenter", "tubineus", "tumultus", "tunc", "turba", "turpis", "tutamen", "tutis", "tyrannus", "uberrime", "ulciscor", "ullam", "ullus", "ulterius", "ultio", "umerus", "umquam", "undique", "unus", "urbanus", "usitas", "ustilo", "ustulo", "usus", "uter", "uterque", "utilis", "utique", "utor", "utpote", "utrimque", "utroque", "utrum", "uxor", "vaco", "vacuus", "vado", "valde", "valens", "valeo", "valetudo", "validus", "vapulus", "varietas", "varius", "vehemens", "velit", "velociter", "velut", "venia", "veniam", "venio", "ventito", "ventosus", "ventus", "venustas", "verbera", "verbum", "vere", "verecundia", "vereor", "vergo", "veritatis", "vero", "verto", "verumtamen", "verus", "vesco", "vespillo", "vester", "vestrum", "vetus", "vicinus", "vicissitudo", "victus", "viduo", "vigilo", "vilicus", "vilis", "vilitas", "vinco", "vindico", "vinitor", "vinum", "virgo", "viridis", "viriliter", "vitiosus", "vitium", "vito", "vobis", "vociferor", "voco", "volaticus", "volo", "volubilis", "voluntarius", "volup", "voluptas", "voluptate", "voluptatem", "voluptates", "voluptatibus", "voluptatum", "volutabrum", "vorax", "voro", "votum", "voveo", "vulariter", "vulgaris", "vulgivagus", "vulnero", "vulnus", "vulpes", "vulticulus", "xiphias"]);
const DISPOSABLE = new Set(["10minutemail.com", "10minutemail.net", "1secmail.com", "1secmail.net", "1secmail.org", "33mail.com", "anonaddy.me", "burnermail.io", "crazymailing.com", "dcctb.com", "discard.email", "dispostable.com", "dpptd.com", "emailfake.com", "emailondeck.com", "esiix.com", "fakeinbox.com", "fakemail.net", "getairmail.com", "getnada.com", "grr.la", "guerrillamail.com", "guerrillamail.net", "guerrillamail.org", "guerrillamailblock.com", "harakirimail.com", "inboxkitten.com", "jetable.org", "kzccv.com", "laafd.com", "linshiyouxiang.net", "mail.gw", "mail.tm", "mailcatch.com", "mailchuwee.com", "maildrop.cc", "mailinator.com", "mailnesia.com", "mailpoof.com", "mailsac.com", "mailtemp.net", "mintemail.com", "moakt.com", "mohmal.com", "mvrht.com", "mytemp.email", "nada.email", "qiott.com", "rteet.com", "sharklasers.com", "spambox.us", "spamgourmet.com", "temp-mail.io", "temp-mail.org", "tempail.com", "tempinbox.com", "tempmail.com", "tempmail.net", "tempmailo.com", "tempr.email", "throwawaymail.com", "tmail.ws", "tmpmail.net", "tmpmail.org", "trashmail.com", "trashmail.de", "trashmail.net", "txcct.com", "vjuum.com", "wwjmp.com", "xojxe.com", "yoggm.com", "yopmail.com", "yopmail.fr", "yopmail.net"]);

const HONEYPOT_KEYS = ["company_website", "website_url", "hp", "_hp", "honeypot", "_gotcha", "bot_field", "botField", "url_confirm", "fax_number"];
const EMAIL_KEY = /e-?mail/i;
const PHONE_KEY = /phone|mobile|cell|tel(?!l)|sms_number/i;
const SKIP_TEXT_KEY = /e-?mail|phone|mobile|tel|url|website|link|id$|^id|token|utm|source|page|referrer|slug|consent|path|plan|tier|coupon|code/i;

function walk(obj, fn, depth = 0, prefix = "") {
  if (!obj || typeof obj !== "object" || depth > 3) return;
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === "object") walk(v, fn, depth + 1, k);
    else fn(k, v, prefix);
  }
}

export function validPhone(raw) {
  const s = String(raw || "").trim();
  if (!s) return true;
  const digits = s.replace(/\D/g, "");
  if (/^(\d)\1+$/.test(digits)) return false;
  if (s.startsWith("+") && !s.startsWith("+1")) return digits.length >= 8 && digits.length <= 15;
  let d = digits;
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  if (d.length !== 10) return false;
  // NANP: area code and exchange start 2-9; area code second digit is not 9.
  return /^[2-9][0-8]\d[2-9]\d{6}$/.test(d);
}

export function isFiller(text) {
  const words = String(text || "").toLowerCase().match(/[a-z]+/g) || [];
  const counted = words.filter((w) => w.length >= 4);
  if (!counted.length) return false;
  const latin = counted.filter((w) => LATIN.has(w)).length;
  return latin >= 1 && latin / counted.length >= 0.6;
}

async function domainResolves(domain) {
  const timeout = new Promise((r) => setTimeout(() => r("timeout"), 1500));
  const lookup = (async () => {
    try { const mx = await dns.resolveMx(domain); if (mx && mx.length) return true; } catch (e) { if (!["ENOTFOUND", "ENODATA", "ESERVFAIL"].includes(e && e.code)) return "unknown"; }
    try { const a = await dns.resolve4(domain); return !!(a && a.length); } catch (e) { return ["ENOTFOUND", "ENODATA"].includes(e && e.code) ? false : "unknown"; }
  })();
  const r = await Promise.race([lookup, timeout]);
  return r !== false; // only a definite "does not exist" fails
}

export async function screenLead(body, { honeypot = true } = {}) {
  if (!body || typeof body !== "object") return { ok: true };
  const emails = []; const phones = []; const texts = []; let honey = false;
  walk(body, (k, v) => {
    if (HONEYPOT_KEYS.includes(k) && v !== undefined && v !== null && String(v).trim() !== "") honey = true;
    if (typeof v !== "string") return;
    const val = v.trim(); if (!val) return;
    if (EMAIL_KEY.test(k) && val.includes("@")) emails.push(val.toLowerCase());
    else if (PHONE_KEY.test(k)) phones.push(val);
    else if (!SKIP_TEXT_KEY.test(k) && val.length <= 5000) texts.push(val);
  });
  if (honey && honeypot) return { ok: false, silent: true, status: 200, reason: "honeypot" };
  if (texts.some(isFiller)) return { ok: false, silent: true, status: 200, reason: "filler_text" };
  for (const p of phones) if (!validPhone(p)) return { ok: false, status: 400, reason: "invalid_phone", error: "Please enter a valid phone number." };
  for (const e of emails) {
    const domain = e.split("@").pop() || "";
    if (DISPOSABLE.has(domain)) return { ok: false, status: 400, reason: "disposable_email", error: "Please use your real email address." };
    if (!(await domainResolves(domain))) return { ok: false, status: 400, reason: "email_domain_missing", error: "That email address doesn't look right. Please check it." };
  }
  return { ok: true };
}

// Vercel BotID, invisible bot check. BOTID_MODE: "log" (default) records the verdict only,
// "enforce" also blocks, "off" skips it. Routes must be listed in instrumentation-client.
export async function botVerdict() {
  const mode = (process.env.BOTID_MODE || "log").toLowerCase();
  if (mode === "off") return { isBot: false, mode };
  try {
    const { checkBotId } = await import("botid/server");
    const v = await checkBotId();
    return { isBot: !!(v && v.isBot), mode };
  } catch {
    return { isBot: false, mode, error: true };
  }
}

function mask(e) { const [u, d] = String(e || "").split("@"); return d ? `${u.slice(0, 2)}***@${d}` : ""; }

// One call for route handlers: returns a Response to send back when the request is blocked, or null.
export async function leadGate(body, { form = "form", bot = true, honeypot = true } = {}) {
  const verdict = await screenLead(body, { honeypot });
  let botv = { isBot: false, mode: "off" };
  if (bot) botv = await botVerdict();
  const emailField = (() => { let x = ""; walk(body, (k, v) => { if (!x && typeof v === "string" && EMAIL_KEY.test(k)) x = v; }); return x; })();
  if (botv.mode !== "off") console.log(JSON.stringify({ event: "botid", form, isBot: botv.isBot, mode: botv.mode, email: mask(emailField) }));
  if (!verdict.ok) {
    console.warn(JSON.stringify({ event: "lead_blocked", form, reason: verdict.reason, email: mask(emailField) }));
    if (verdict.silent) return Response.json({ ok: true, success: true }, { status: 200 });
    return Response.json({ ok: false, error: verdict.error }, { status: verdict.status });
  }
  if (botv.isBot && botv.mode === "enforce") {
    console.warn(JSON.stringify({ event: "lead_blocked", form, reason: "botid", email: mask(emailField) }));
    return Response.json({ ok: true, success: true }, { status: 200 });
  }
  return null;
}
