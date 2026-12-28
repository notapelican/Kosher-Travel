// Reviews published elsewhere (blogs, forums), kept in data/offsite.json.
//
// They fill the site while it has few reports of its own, and are kept apart
// from them on purpose: they never touch the database, are always labelled,
// link to the original, and carry no score, so no average on the site is
// based on them. To retire them, empty the "reviews" list in the JSON file:
// every place that shows them then disappears.
import { esc, airlineLogo, formatDate, parseFlightNumber } from "./app.js?v=2026-12-28";

let cache;
/** Every off-site review, newest first; an empty list if the file does not load. */
export function loadOffsite() {
  return (cache ??= fetch("data/offsite.json", { cache: "no-cache" })
    .then((res) => (res.ok ? res.json() : { reviews: [] }))
    .then(({ reviews }) => (reviews || [])
      .filter((r) => /^https:\/\//.test(r.source?.url || ""))      // no source link, no card
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))))
    .catch(() => []));
}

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

export function offsiteCard(r) {
  const title = [r.airline, r.flight_number].filter(Boolean).join(" ");
  const route = [r.origin, r.destination].filter(Boolean).join(" → ");
  const tags = [
    r.hechsher ? `<span class="tag hechsher">${esc(r.hechsher)}</span>` : "",
    r.caterer ? `<span class="tag">Catered by ${esc(r.caterer)}</span>` : "",
    r.meal_type ? `<span class="tag">${esc(r.meal_type)}</span>` : "",
    r.cabin ? `<span class="tag">${esc(r.cabin)}</span>` : ""
  ].join("");
  const { site, author, url } = r.source;
  return `
    <article class="review offsite">
      <div class="review-top">
        <div>
          <div class="review-head">${airlineLogo(r.airline_iata, r.airline)}<h3>${esc(title)}</h3></div>
          ${route ? `<div class="route">${esc(route)}</div>` : ""}
        </div>
        <div class="offsite-flag">Off-site review</div>
      </div>
      ${tags ? `<div class="meta">${tags}</div>` : ""}
      <div class="review-body">
        <p class="comment">${esc(r.summary)}</p>
        ${r.quote ? `<blockquote>“${esc(r.quote)}”</blockquote>` : ""}
      </div>
      <div class="byline">${author ? `<b>${esc(author)}</b> on ` : ""}<b>${esc(site)}</b>${
        r.date ? ` · ${r.date_kind === "flown" ? "flown" : "posted"} ${esc(sourceDate(r.date))}` : ""}</div>
      <a class="offsite-link" href="${esc(url)}" target="_blank" rel="noopener nofollow">Read the original on ${esc(site)} ↗</a>
    </article>`;
}
