// Reviews published elsewhere (blogs, forums), kept in data/offsite.json.
//
// They fill the site while it has few reports of its own. In lists they look
// like any other report, signed with where they came from, and always come
// after the site's own. Opening one (review.html?web=<id>) says it is from
// around the web and links to the original. They never touch the reviews
// table and carry no score, so no average on the site is based on them.
//
// An admin turns them all on or off from the Admin page; the choice is in
// site_settings under "offsite".
import { supabase, esc, airlineLogo, formatDate, parseFlightNumber } from "./app.js?v=2026-12-28";

const SETTING = "offsite";

/** Whether they are shown. On until an admin turns them off; throws if the setting cannot be read. */
export async function offsiteEnabled() {
  const { data, error } = await supabase.from("site_settings").select("value").eq("key", SETTING).maybeSingle();
  if (error) throw error;
  return data?.value?.enabled !== false;
}

export async function saveOffsiteEnabled(enabled) {
  const { error } = await supabase.from("site_settings")
    .upsert({ key: SETTING, value: { enabled }, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
}

async function fetchReviews() {
  const res = await fetch("data/offsite.json", { cache: "no-cache" });
  const { reviews } = res.ok ? await res.json() : {};
  return (reviews || [])
    .filter((r) => r.id && /^https:\/\//.test(r.source?.url || ""))      // no source link, no card
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
}

let cache;
/** Every off-site review, newest first; none if they are turned off or do not load. */
export function loadOffsite() {
  return (cache ??= Promise.all([offsiteEnabled(), fetchReviews()])
    .then(([enabled, rows]) => (enabled ? rows : []))
    .catch(() => []));
}

export const offsiteHref = (r) => `review.html?web=${encodeURIComponent(r.id)}`;

const matchesPlace = (place, wanted) => (place || "").toLowerCase().includes(wanted.toLowerCase());

/** The same filters as the reports list. A detail the source did not give never matches a filter on it. */
export function filterOffsite(rows, f) {
  return rows.filter((r) => {
    if (f.diets?.length) return false;                              // sources do not say
    if (f.from && !matchesPlace(r.origin, f.from)) return false;
    if (f.to && !matchesPlace(r.destination, f.to)) return false;
    if (f.airline && r.airline !== f.airline) return false;
    if (f.hechsher && r.hechsher !== f.hechsher) return false;
    if (f.cabin && r.cabin !== f.cabin) return false;
    if (f.flight) {
      const own = parseFlightNumber(r.flight_number);
      return Boolean(own) && own.iata + own.number === f.flight.iata + f.flight.number;
    }
    return !f.flightRaw || (r.flight_number || "").toLowerCase().includes(f.flightRaw.toLowerCase());
  });
}

/** "2019", "2019-04" or "2019-04-12", shown only as precisely as it is known. */
function sourceDate(value) {
  if (!value) return "";
  if (/^\d{4}$/.test(value)) return value;
  if (/^\d{4}-\d{2}$/.test(value)) return formatDate(`${value}-15`, { month: "short", year: "numeric" });
  return formatDate(value);
}

/** The same card as reviewCard() in app.js, without a score; full is for the review's own page. */
export function offsiteCard(r, { full = false } = {}) {
  const href = esc(offsiteHref(r));
  const title = esc([r.airline, r.flight_number].filter(Boolean).join(" "));
  const route = [r.origin, r.destination].filter(Boolean).join(" → ");
  const tags = [
    r.hechsher ? `<span class="tag hechsher">${esc(r.hechsher)}</span>` : "",
    r.caterer ? `<span class="tag">Catered by ${esc(r.caterer)}</span>` : "",
    r.meal_type ? `<span class="tag">${esc(r.meal_type)}</span>` : "",
    r.cabin ? `<span class="tag">${esc(r.cabin)}</span>` : ""
  ].join("");
  const { site, author, url } = r.source;
  const date = r.date ? esc(sourceDate(r.date)) : "";
  return `
    <article class="review offsite${full ? " full" : ""}"${full ? "" : ` data-href="${href}"`}>
      <div class="review-top">
        <div>
          <div class="review-head">${airlineLogo(r.airline_iata, r.airline)}<h3>${
            full ? title : `<a class="review-link" href="${href}">${title}</a>`}</h3></div>
          ${route ? `<div class="route">${esc(route)}</div>` : ""}
        </div>
      </div>
      ${tags ? `<div class="meta">${tags}</div>` : ""}
      <div class="review-body">
        <p class="comment">${esc(r.summary)}</p>
        ${r.quote ? `<blockquote>“${esc(r.quote)}”</blockquote>` : ""}
      </div>
      ${full ? "" : `<a class="review-more" href="${href}">More</a>`}
      <div class="byline">${full && author ? `<b>${esc(author)}</b> on ` : ""}<b>${esc(site)}</b>${
        date ? ` · ${full ? (r.date_kind === "flown" ? "flown " : "posted ") : ""}${date}` : ""}</div>
      ${full ? `<div class="offsite-source">
        <b>From around the web</b>
        <p>This review was published on ${esc(site)}, not posted on Kosher Travel. We summarized it, and it
          does not count toward any score here. The meal may have changed since.</p>
        <a href="${esc(url)}" target="_blank" rel="noopener nofollow">Read the original on ${esc(site)} ↗</a>
      </div>` : ""}
    </article>`;
}
