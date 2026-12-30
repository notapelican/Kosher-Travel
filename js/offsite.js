// Reviews published elsewhere (blogs, forums), kept in data/offsite.json.
//
// They fill the site while it has few reports of its own. In lists they look
// like any other report, signed with where they came from, and always come
// after the site's own. Opening one (review.html?web=<id>) names the source and
// links to it in the byline; keep that line, it is the credit to whoever wrote
// the original. They never touch the reviews table, and no average on
// the site is based on them.
//
// `rating` is out of 5. rating_from says where it comes from: "source" is the
// reviewer's own score converted, "estimate" is our reading of the text. An
// estimate is marked ≈ and explained on the review's page, so nobody takes it
// for a score the writer gave. No rating means no kosher meal was judged.
//
// An admin turns them all on or off from the Admin page; the choice is in
// site_settings under "offsite".
import { supabase, esc, stars, airlineLogo, formatDate, parseFlightNumber } from "./app.js?v=2026-12-30";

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

/** Best or worst first on the meal score sorts, unrated last; otherwise newest first, as loaded. */
export function sortOffsite(rows, sort) {
  if (sort !== "best" && sort !== "worst") return rows;
  const dir = sort === "best" ? -1 : 1;
  return [...rows].sort((a, b) => (a.rating == null) - (b.rating == null) || dir * ((a.rating ?? 0) - (b.rating ?? 0)));
}

/** "2019", "2019-04" or "2019-04-12", shown only as precisely as it is known. */
function sourceDate(value) {
  if (!value) return "";
  if (/^\d{4}$/.test(value)) return value;
  if (/^\d{4}-\d{2}$/.test(value)) return formatDate(`${value}-15`, { month: "short", year: "numeric" });
  return formatDate(value);
}

/** The same card as reviewCard() in app.js; full is for the review's own page. */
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
  const named = author && author !== site && !["Reader comment", "Contributor"].includes(author);
  const estimate = r.rating_from === "estimate";
  const badge = r.rating == null ? "" : `<div class="score-badge">${stars(r.rating, { fractional: true })}
        <div class="num">${estimate ? "≈" : ""}${esc(r.rating)}<small>/5 meal</small></div></div>`;
  const when = { flown: "Flown", posted: "Posted" }[r.date_kind];   // old reviews need to look old
  const date = r.date ? esc([when, sourceDate(r.date)].filter(Boolean).join(" ")) : "";
  return `
    <article class="review offsite${full ? " full" : ""}"${full ? "" : ` data-href="${href}"`}>
      <div class="review-top">
        <div>
          <div class="review-head">${airlineLogo(r.airline_iata, r.airline)}<h3>${
            full ? title : `<a class="review-link" href="${href}">${title}</a>`}</h3></div>
          ${route ? `<div class="route">${esc(route)}</div>` : ""}
        </div>
        ${badge}
      </div>
      ${tags ? `<div class="meta">${tags}</div>` : ""}
      <div class="review-body">
        <p class="comment">${esc(r.summary)}</p>
        ${r.quote ? `<blockquote>“${esc(r.quote)}”</blockquote>` : ""}
      </div>
      ${full ? "" : `<a class="review-more" href="${href}">More</a>`}
      <div class="byline">${full
        ? `Summarized from ${named ? `<b>${esc(author)}</b>, ` : ""}<a href="${esc(url)}" target="_blank" rel="noopener nofollow">${esc(site)}</a>`
        : `<b>${esc(site)}</b>`}${date ? ` · ${date}` : ""}${
        full && r.rating != null ? ` · ${estimate ? "Stars are our estimate from the review" : "Stars converted from the reviewer’s score out of 10"}` : ""}</div>
    </article>`;
}
