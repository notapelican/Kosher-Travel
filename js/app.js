import { createClient } from "./vendor/supabase.js?v=2026-12-28b";
import { SUPABASE_URL, SUPABASE_ANON_KEY, SITE_NAME, GOOGLE_CLIENT_ID } from "./config.js?v=2026-12-28b";
import { EXPERIENCE_SCORES, DIETS, dietIcon } from "./options.js?v=2026-12-28b";
import { applyDesign, cachedDesign, currentDesign, PRESETS } from "./design.js?v=2026-12-28b";
export { applyDesign, currentDesign, PRESETS };

export const isConfigured =
  !SUPABASE_URL.includes("YOUR-PROJECT-REF") && !SUPABASE_ANON_KEY.startsWith("YOUR-");

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

export const PHOTO_BUCKET = "meal-photos";

/* ----------------------------------------------------------------- design */
// First paint uses the cached choice (also applied by the inline script in
// each page's <head>); the live setting is fetched and applied right after.
applyDesign(cachedDesign());
export const designReady = isConfigured
  ? supabase.from("site_settings").select("value").eq("key", "design").maybeSingle()
      .then(({ data }) => applyDesign(data?.value || cachedDesign()))
      .catch(() => currentDesign())
  : Promise.resolve(currentDesign());

export async function saveDesign(value) {
  const { error } = await supabase.from("site_settings")
    .upsert({ key: "design", value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
  return applyDesign(value);
}

/**
 * The logo: an airliner's tail fin with a fork as its livery. One color
 * (currentColor), so it works on any background and in either theme. LOGO is
 * the mark alone, for empty states; WORDMARK is the mark locked up with the
 * name, for the header. The name is outlined Overpass ExtraBold, so it needs no
 * web font and looks the same in every skin. The favicon and home screen icon
 * are the same mark on a teal tile, in img/.
 */
export const LOGO = `
  <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M2.75 28.57L2.53 28.83L2.42 29.01L2.35 29.20L2.3 29.40L2.29 29.60L2.33 29.94L2.45 30.26L2.56 30.43L2.69 30.59L2.96 30.80L3.15 30.89L3.34 30.96L3.68 31.00L12.57 31.00L15.36 20.56L15.52 19.80L15.56 19.37L15.54 19.00L15.49 18.66L15.4 18.37L15.27 18.11L15.12 17.85L14.36 16.93L14.07 16.47L13.96 16.18L13.89 15.88L13.85 15.31L13.91 14.66L14.03 14.13L16.17 6.20L16.33 5.94L16.57 5.70L16.83 5.55L17.16 5.45L17.43 5.46L17.68 5.56L17.85 5.73L17.93 5.87L17.96 5.99L17.97 6.16L17.94 6.37L16.46 11.89L16.47 12.15L16.51 12.26L16.58 12.36L16.68 12.44L16.79 12.49L16.92 12.51L17.11 12.51L17.39 12.44L17.58 12.31L17.75 12.15L17.9 11.89L19.38 6.37L19.5 6.08L19.69 5.84L19.89 5.66L20.1 5.55L20.34 5.47L20.61 5.45L20.81 5.49L20.99 5.59L21.12 5.73L21.18 5.84L21.23 5.99L21.24 6.16L21.21 6.34L19.72 11.96L19.76 12.21L19.81 12.31L19.9 12.40L20.12 12.50L20.37 12.51L20.66 12.44L20.85 12.31L21.02 12.15L21.17 11.89L22.65 6.37L22.73 6.16L22.83 5.99L22.96 5.84L23.24 5.61L23.55 5.48L23.88 5.45L24.15 5.52L24.28 5.61L24.39 5.73L24.46 5.87L24.49 5.99L24.49 6.28L22.39 14.12L22.23 14.64L22.05 15.11L21.84 15.51L21.61 15.86L21.36 16.19L21.1 16.47L20.71 16.81L19.43 17.76L18.89 18.23L18.63 18.51L18.39 18.82L18.17 19.18L17.96 19.58L17.77 20.04L17.61 20.56L14.82 31.00L23.97 31.00L24.24 30.96L24.5 30.87L24.73 30.73L24.93 30.55L25.1 30.33L25.19 30.15L25.29 29.76L28.21 2.54L28.21 2.27L28.14 1.93L27.98 1.62L27.76 1.36L27.6 1.24L27.36 1.11L27.09 1.03L26.89 1.00L17.01 1.00L16.74 1.03L16.42 1.13L16.19 1.26L15.99 1.44L15.83 1.65L15.71 1.89L13.07 8.76L11 14.38L10.11 16.74L9.16 19.04L8.17 21.21L7.46 22.60L6.71 23.90L5.91 25.12L5.49 25.70L5.04 26.28L4.14 27.30L3.64 27.80Z"/></svg>`;

export const WORDMARK = `
  <svg viewBox="0 0 426 64" fill="currentColor" aria-hidden="true"><path d="M0.93 57.14L0.48 57.65L0.27 58.01L0.12 58.39L0.03 58.79L0 59.20L0.08 59.88L0.33 60.52L0.54 60.87L0.81 61.18L1.35 61.60L1.72 61.79L2.11 61.92L2.79 62.00L20.56 62.00L26.16 41.12L26.47 39.61L26.54 38.75L26.51 37.99L26.4 37.33L26.22 36.74L25.97 36.21L25.66 35.70L24.15 33.86L23.57 32.93L23.34 32.35L23.2 31.77L23.12 30.63L23.26 29.32L23.5 28.26L27.78 12.39L28.13 11.83L28.57 11.40L29.09 11.09L29.75 10.91L30.28 10.92L30.8 11.13L31.13 11.45L31.28 11.73L31.35 11.99L31.36 12.33L31.3 12.73L28.35 23.78L28.36 24.30L28.45 24.53L28.6 24.72L28.78 24.87L29.01 24.98L29.26 25.03L29.64 25.03L30.2 24.87L30.6 24.63L30.93 24.30L31.22 23.78L34.19 12.75L34.44 12.15L34.75 11.73L35.11 11.40L35.56 11.13L36.11 10.94L36.65 10.90L37.04 10.98L37.41 11.18L37.67 11.45L37.79 11.67L37.88 11.99L37.9 12.33L37.85 12.68L34.86 23.91L34.94 24.42L35.05 24.63L35.22 24.80L35.67 25.01L36.18 25.03L36.6 24.93L37.13 24.63L37.46 24.30L37.76 23.78L40.73 12.73L40.88 12.33L41.08 11.99L41.34 11.67L41.91 11.22L42.53 10.96L43.18 10.90L43.73 11.05L43.99 11.22L44.2 11.45L44.35 11.73L44.42 11.99L44.41 12.57L40.21 28.24L39.89 29.29L39.52 30.21L39.1 31.02L38.65 31.73L38.14 32.38L37.63 32.93L36.85 33.63L34.29 35.51L33.2 36.47L32.69 37.02L32.21 37.65L31.76 38.36L31.35 39.16L30.98 40.08L30.66 41.12L25.06 62.00L43.37 62.00L43.91 61.92L44.42 61.74L44.89 61.46L45.29 61.10L45.75 60.42L45.93 59.91L46.01 59.51L51.84 5.08L51.84 4.53L51.7 3.86L51.39 3.25L50.95 2.73L50.51 2.40L50.14 2.21L49.75 2.08L49.21 2.00L29.44 2.00L28.91 2.05L28.27 2.26L27.81 2.53L27.41 2.88L27.08 3.31L26.84 3.79L21.57 17.52L17.43 28.76L15.64 33.48L13.76 38.07L11.77 42.42L10.34 45.20L8.85 47.79L7.26 50.25L6.42 51.41L5.51 52.57L3.72 54.60L2.7 55.61ZM65.4 62V21.4H73.7V40.7L89 21.4H99L87 36L101.3 62H91.5L81.3 43.1L73.7 52.5V62ZM115.3 62.7Q109 62.7 105.4 58.6Q101.7 54.4 101.7 47.2Q101.7 42.5 103.4 39Q105.1 35.5 108.1 33.6Q111.2 31.7 115.3 31.7Q119.5 31.7 122.5 33.6Q125.6 35.5 127.2 39Q128.9 42.4 128.9 47.2Q128.9 52 127.2 55.5Q125.6 59 122.6 60.8Q119.5 62.7 115.3 62.7ZM115.3 55Q118 55 119.5 53Q121 50.9 121 47.2Q121 43.5 119.5 41.4Q118 39.3 115.3 39.3Q112.7 39.3 111.2 41.4Q109.7 43.5 109.7 47.2Q109.7 50.9 111.2 53Q112.7 55 115.3 55ZM144.4 62.7Q140.8 62.7 137.5 61.2Q134.3 59.6 132.4 57.1L137.5 52.8Q139 54.3 140.9 55.2Q142.9 56.1 144.7 56.1Q146.7 56.1 147.8 55.5Q148.9 54.8 148.9 53.6Q148.9 52.9 148.4 52.3Q147.8 51.7 146.4 51Q145.1 50.3 142.4 49.4Q137.4 47.6 135.3 45.4Q133.3 43.3 133.3 40Q133.3 36.3 136.3 34Q139.3 31.7 144.2 31.7Q147.5 31.7 150.3 32.9Q153.1 34.2 155.1 36.5L150 40.8Q147.4 38.2 144 38.2Q142.4 38.2 141.4 38.8Q140.4 39.4 140.4 40.3Q140.4 41.3 141.6 42Q142.8 42.8 146.1 43.8Q149.6 44.9 151.8 46.2Q154 47.6 155 49.4Q156 51.2 156 53.6Q156 57.9 152.9 60.3Q149.8 62.7 144.4 62.7ZM162.1 62V23.8L170.1 20.1V35.1Q171.5 33.4 173.5 32.5Q175.5 31.7 178.1 31.7Q181.4 31.7 183.7 33Q186 34.4 187.2 37Q188.4 39.5 188.4 43V62H180.4V46.3Q180.4 42.6 179.3 41Q178.2 39.3 175.5 39.3Q172.7 39.3 171.4 41Q170.1 42.7 170.1 46.2V62ZM208.2 62.7Q203.9 62.7 200.8 60.8Q197.6 58.9 196 55.5Q194.3 52 194.3 47.1Q194.3 42.4 196 38.9Q197.7 35.4 200.8 33.5Q204 31.7 208.2 31.7Q211.9 31.7 214.9 33.2Q217.9 34.7 219.6 37.8Q221.4 41 221.4 45.7Q221.4 46.5 221.4 47.7Q221.3 48.8 221.2 49.9H202.1Q202.1 51.8 202.9 53.1Q203.7 54.4 205 55.2Q206.4 55.9 208.2 55.9Q210.5 55.9 212 55.2Q213.5 54.5 214.9 52.9L219.5 57.5Q217.5 59.9 214.7 61.3Q211.9 62.7 208.2 62.7ZM202.2 43.9H213.7Q213.6 42.1 212.9 40.9Q212.2 39.7 211 39.1Q209.8 38.5 208.1 38.5Q205.7 38.5 204.1 39.8Q202.5 41.2 202.2 43.9ZM227.2 62V32.4H235.2V35.3Q235.9 33.8 237.7 32.7Q239.4 31.7 241.1 31.7Q244.4 31.7 246.7 34L245.6 41.3Q244.4 40.2 243.2 39.8Q242 39.4 240.6 39.4Q238.9 39.4 237.7 40.1Q236.5 40.9 235.8 42.4Q235.2 43.9 235.2 45.9V62ZM274.1 62V29.4H262.5V21.4H294.1V29.4H282.4V62ZM295.7 62V32.4H303.7V35.3Q304.4 33.8 306.1 32.7Q307.9 31.7 309.6 31.7Q312.9 31.7 315.2 34L314.1 41.3Q312.9 40.2 311.7 39.8Q310.5 39.4 309.1 39.4Q307.4 39.4 306.2 40.1Q305 40.9 304.3 42.4Q303.7 43.9 303.7 45.9V62ZM327.5 62.7Q322.6 62.7 319.8 60.1Q316.9 57.5 316.9 53Q316.9 50.1 318.4 48Q319.9 45.8 322.6 44.6Q325.2 43.4 328.8 43.4Q330.7 43.4 332.4 43.7Q334.2 44 335.5 44.6V42.8Q335.5 40.6 334.1 39.5Q332.8 38.3 330.2 38.3Q328.1 38.3 325.7 39.1Q323.4 39.9 321 41.5L318.6 35.3Q321.2 33.5 324.4 32.6Q327.7 31.7 331 31.7Q337.2 31.7 340.3 34.5Q343.3 37.4 343.3 43.1V62H335.5V59.7Q334.1 61.2 332 61.9Q330 62.7 327.5 62.7ZM329.4 56Q331.1 56 332.7 55.4Q334.2 54.8 335.5 53.6V50.7Q334.3 50.2 332.9 49.9Q331.5 49.6 330.1 49.6Q327.6 49.6 326.1 50.5Q324.7 51.4 324.7 53Q324.7 54.4 325.9 55.2Q327.2 56 329.4 56ZM357.7 62 346.8 32.4H355.1L361.1 49.3Q361.3 49.9 361.6 50.6Q361.8 51.4 361.9 52.1Q362.1 51.4 362.3 50.6Q362.6 49.9 362.8 49.3L368.7 32.4H377L366.2 62ZM393.2 62.7Q388.9 62.7 385.8 60.8Q382.6 58.9 380.9 55.5Q379.3 52 379.3 47.1Q379.3 42.4 381 38.9Q382.7 35.4 385.8 33.5Q389 31.7 393.2 31.7Q396.9 31.7 399.9 33.2Q402.9 34.7 404.6 37.8Q406.4 41 406.4 45.7Q406.4 46.5 406.4 47.7Q406.3 48.8 406.2 49.9H387.1Q387.1 51.8 387.9 53.1Q388.7 54.4 390 55.2Q391.4 55.9 393.2 55.9Q395.4 55.9 397 55.2Q398.5 54.5 399.9 52.9L404.5 57.5Q402.5 59.9 399.7 61.3Q396.9 62.7 393.2 62.7ZM387.2 43.9H398.7Q398.6 42.1 397.9 40.9Q397.2 39.7 396 39.1Q394.8 38.5 393.1 38.5Q390.7 38.5 389.1 39.8Q387.5 41.2 387.2 43.9ZM412.4 62V23.7L420.4 20.1V62Z"/></svg>`;

/* ------------------------------------------------------------------ utils */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

export function stars(rating, { fractional = false } = {}) {
  const value = Number(rating) || 0;
  if (!fractional) {
    const n = Math.round(value);
    return `<span class="stars" role="img" aria-label="${n} out of 5">${
      "★".repeat(n)}<span class="off">${"★".repeat(5 - n)}</span></span>`;
  }
  // Averages get a partial fill, so 4.5 does not read as a perfect 5.
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return `<span class="stars fractional" role="img" aria-label="${value.toFixed(1)} out of 5">`
    + `<span class="off">★★★★★</span>`
    + `<span class="fill" style="width:${pct.toFixed(1)}%">★★★★★</span></span>`;
}

export function formatDate(value, opts = { dateStyle: "medium" }) {
  if (!value) return "";
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, opts);
}

export function timeAgo(value) {
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return "";
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 90) return "just now";
  const m = s / 60, h = m / 60, d = h / 24;
  if (h < 1) return `${Math.round(m)} min ago`;
  if (d < 1) return `${Math.round(h)}h ago`;
  if (d < 14) return `${Math.round(d)}d ago`;
  if (d < 60) return `${Math.round(d / 7)}w ago`;
  if (d < 365) return `${Math.round(d / 30)}mo ago`;
  return `${Math.round(d / 365)}y ago`;
}

/* --------------------------------------------------------------- airlines */

let airlinesCache;
/** Every airline the site knows, from the airlines table, cached per page. */
export async function loadAirlines() {
  if (airlinesCache) return airlinesCache;
  if (!isConfigured) return (airlinesCache = []);
  const { data } = await supabase.from("airlines").select("iata, icao, name, logo_url, active").order("name");
  return (airlinesCache = (data || []).filter((a) => a.active !== false));
}

/** Where a logo comes from when the airlines table has none: a public CDN keyed by IATA code. */
export function airlineLogoUrl(iata, logoUrl) {
  if (logoUrl) return logoUrl;
  return iata ? `https://images.kiwi.com/airlines/64/${encodeURIComponent(iata)}.png` : "";
}

/** Logo tile that falls back to the airline code if the image does not load. */
export function airlineLogo(iata, name = "", logoUrl = "", { large = false } = {}) {
  const url = airlineLogoUrl(iata, logoUrl);
  const code = esc(iata || (name || "?").slice(0, 2).toUpperCase());
  return `<span class="al-logo${large ? " lg" : ""}${url ? "" : " no-img"}" title="${esc(name)}">
    ${url ? `<img src="${esc(url)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('no-img')">` : ""}
    <span class="code">${code}</span></span>`;
}

/* ----------------------------------------------------------------- flights */

/** "LY 26", "ly026", "LY-26" -> { iata, number, display } or null. */
export function parseFlightNumber(raw) {
  const m = String(raw ?? "").trim().toUpperCase().match(/^([A-Z0-9]{2})[\s-]*0*(\d{1,4})$/);
  return m ? { iata: m[1], number: m[2], display: `${m[1]} ${m[2]}` } : null;
}

const flightMemo = new Map();
/**
 * Asks the flight-lookup Edge Function whether a flight exists.
 * Resolves to { found, flight } / { found:false, reason } / { unavailable:true }
 * when the function is not deployed, so callers can degrade gracefully.
 */
export async function lookupFlight(raw) {
  const parsed = parseFlightNumber(raw);
  if (!parsed) return { found: false, reason: "That does not look like a flight number (e.g. LY 26)." };
  const key = parsed.iata + parsed.number;
  if (flightMemo.has(key)) return flightMemo.get(key);
  const promise = (async () => {
    try {
      const { data, error } = await supabase.functions.invoke("flight-lookup", { body: { flight: parsed.display } });
      if (error || !data || data.error) return { unavailable: true, reason: data?.error || error?.message };
      return data;
    } catch (e) {
      return { unavailable: true, reason: e.message };
    }
  })();
  flightMemo.set(key, promise);
  return promise;
}

export function photoUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function notify(container, message, kind = "") {
  if (!container) return;
  container.className = `notice ${kind}`.trim();
  container.textContent = message;
  container.hidden = !message;
}

export function fillDatalist(id, values) {
  const list = document.getElementById(id);
  if (list) list.innerHTML = values.map((v) => `<option value="${esc(v)}"></option>`).join("");
}

export function fillSelect(select, values, placeholder) {
  if (!select) return;
  select.innerHTML =
    (placeholder ? `<option value="">${esc(placeholder)}</option>` : "") +
    values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
}

/* ------------------------------------------------------------------- auth */

let cachedProfile;

export async function currentUser() {
  const { data } = await supabase.auth.getUser();
  return data?.user ?? null;
}

export async function currentProfile({ refresh = false } = {}) {
  if (cachedProfile !== undefined && !refresh) return cachedProfile;
  const user = await currentUser();
  if (!user) return (cachedProfile = null);
  const { data } = await supabase
    .from("profiles")
    .select("id, email, display_name, is_admin, is_banned")
    .eq("id", user.id)
    .maybeSingle();
  // The row is created by a trigger; fall back to the auth record if it is
  // not visible yet (very first login).
  return (cachedProfile = data ?? {
    id: user.id, email: user.email, display_name: null, is_admin: false, is_banned: false
  });
}

export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.href }
  });
  if (error) throw error;
}

/**
 * Google sign-in without leaving the site. Google Identity Services renders
 * its own button; when the visitor picks an account we hand the resulting ID
 * token to Supabase. The consent screen then names this domain rather than
 * the Supabase project, because nothing redirects there. Supabase requires a
 * nonce: the raw value goes to Supabase, its SHA-256 hash to Google.
 */
let gisLoading;
function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return (gisLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load Google sign-in."));
    document.head.append(script);
  }));
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function renderGoogleButton(container, onError) {
  await loadGoogleIdentity();
  const rawNonce = crypto.randomUUID() + crypto.randomUUID();
  const hashedNonce = await sha256Hex(rawNonce);
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    nonce: hashedNonce,
    use_fedcm_for_prompt: true,
    callback: async ({ credential }) => {
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google", token: credential, nonce: rawNonce
      });
      if (error) return onError(error);
      window.location.reload();
    }
  });
  container.innerHTML = "";
  window.google.accounts.id.renderButton(container, {
    type: "standard", theme: "outline", size: "large", shape: "pill",
    text: "continue_with", width: Math.min(360, container.clientWidth || 320)
  });
}

export async function signInWithEmail(email) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.href }
  });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
  cachedProfile = undefined;
  window.location.reload();
}

/** Opens the sign-in dialog and resolves once the user is signed in (or cancels). */
export function openAuthDialog() {
  let dialog = $("#auth-dialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "auth-dialog";
    dialog.className = "sheet";
    dialog.innerHTML = `
      <h2 style="margin:0 0 6px">Sign in</h2>
      <p style="margin:0 0 18px;color:var(--muted);font-size:14px">
        Ratings are tied to an account so we can keep out spam. Rate as many meals as you like.
      </p>
      <div id="auth-google-gis" class="gis-slot" hidden></div>
      <button class="primary block" id="auth-google">Continue with Google</button>
      <div style="text-align:center;color:var(--muted);font-size:12px;margin:14px 0">or</div>
      <form id="auth-email-form">
        <div class="field">
          <label for="auth-email">Email a sign-in link</label>
          <input type="email" id="auth-email" required placeholder="you@example.com" autocomplete="email">
        </div>
        <button type="submit" class="block">Send link</button>
      </form>
      <div class="notice" id="auth-msg" hidden style="margin:14px 0 0"></div>
      <button id="auth-cancel" class="ghost block" style="margin-top:14px">Cancel</button>`;
    document.body.append(dialog);
  }
  const msg = $("#auth-msg", dialog);
  notify(msg, "");

  const fallback = $("#auth-google", dialog);
  fallback.onclick = async () => {
    try { await signInWithGoogle(); }
    catch (e) { notify(msg, e.message || "Google sign-in is not enabled yet.", "error"); }
  };
  if (GOOGLE_CLIENT_ID) {
    const slot = $("#auth-google-gis", dialog);
    slot.hidden = false;
    fallback.hidden = true;
    renderGoogleButton(slot, (e) => notify(msg, e.message || "Google sign-in failed.", "error"))
      .catch(() => { slot.hidden = true; fallback.hidden = false; });
  }
  $("#auth-email-form", dialog).onsubmit = async (event) => {
    event.preventDefault();
    const button = event.target.querySelector("button");
    button.disabled = true;
    try {
      await signInWithEmail($("#auth-email", dialog).value.trim());
      notify(msg, "Check your email for the sign-in link.", "ok");
    } catch (e) {
      notify(msg, e.message || "Could not send the link.", "error");
    } finally {
      button.disabled = false;
    }
  };
  $("#auth-cancel", dialog).onclick = () => dialog.close();
  dialog.showModal();
  return dialog;
}

/* ----------------------------------------------------------------- header */

/** Tab bar / nav destinations. `icon` is a path drawn at 24x24. */
const NAV = [
  { href: "index.html", label: "Browse", short: "Browse",
    icon: "M4 7h16M4 12h16M4 17h10" },
  { href: "airlines.html", label: "Airlines", short: "Airlines",
    icon: "M12 3l7 9h-4l-3 9-3-9H5l7-9z" },
  { href: "submit.html", label: "Rate a meal", short: "Rate",
    icon: "M12 5v14M5 12h14" },
  { href: "mine.html", label: "My ratings", short: "Mine", signedIn: true,
    icon: "M20 21a8 8 0 10-16 0M12 11a4 4 0 100-8 4 4 0 000 8z" },
  { href: "admin.html", label: "Admin", short: "Admin", adminOnly: true,
    icon: "M12 3l8 4v6c0 4-3.4 7.2-8 8-4.6-.8-8-4-8-8V7l8-4z" }
];

function navFor(profile) {
  return NAV.filter((item) =>
    (!item.signedIn || profile) && (!item.adminOnly || profile?.is_admin));
}

function icon(path) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

export async function renderHeader(active) {
  const header = $("#site-header");
  if (!header) return null;
  const profile = isConfigured ? await currentProfile() : null;
  const items = navFor(profile);
  const current = (href) => (active === href ? ' aria-current="page"' : "");

  header.innerHTML = `
    <div class="wrap">
      <a class="brand" href="index.html" aria-label="${esc(SITE_NAME)}">${WORDMARK}</a>
      <nav class="nav" aria-label="Main">
        ${items.map((item) =>
          `<a class="navlink" href="${item.href}"${current(item.href)}>${esc(item.label)}</a>`).join("")}
      </nav>
      <div class="header-account">
        ${profile
          ? `<span class="whoami">${esc(profile.display_name || profile.email)}</span>
             <button class="small" id="nav-signout">Sign out</button>`
          : `<button class="small primary" id="nav-signin">Sign in</button>`}
      </div>
    </div>`;

  $("#nav-signout", header)?.addEventListener("click", signOut);
  $("#nav-signin", header)?.addEventListener("click", () => openAuthDialog());

  // Bottom tab bar: the primary navigation on phones, hidden from 860px up.
  let tabbar = $("#tabbar");
  if (!tabbar) {
    tabbar = document.createElement("nav");
    tabbar.id = "tabbar";
    tabbar.className = "tabbar";
    tabbar.setAttribute("aria-label", "Main");
    document.body.append(tabbar);
  }
  tabbar.innerHTML = items.map((item) => `
    <a href="${item.href}"${current(item.href)}>
      ${icon(item.icon)}<span>${esc(item.short)}</span>
    </a>`).join("");

  return profile;
}

export function renderSetupWarning() {
  const target = $("#page-notice") || $("main .wrap") || document.body;
  const box = document.createElement("div");
  box.className = "notice error";
  box.innerHTML = `<b>Not connected yet.</b> Add your Supabase project URL and anon key to
    <code>js/config.js</code>, and run <code>supabase/schema.sql</code> in the Supabase SQL editor.
    See the <a href="https://github.com/notapelican/Kosher-Travel#setup">setup steps</a>.`;
  target.prepend(box);
}

/** Empty state with the logo watermarked above it. */
export function emptyState(title, body = "") {
  return `<div class="empty">
    <span class="empty-mark">${LOGO}</span>
    <b>${esc(title)}</b>
    ${body}
  </div>`;
}

/* ---------------------------------------------------- review card + photos */

/**
 * The meals on a report, in order. Rows from reviews_public carry them as
 * `meals`; rows read from reviews with review_meals(*) embedded carry
 * `review_meals`; a report saved before meals had their own table has its
 * one meal in its own columns.
 */
export function reportMeals(review) {
  const rows = review.meals ?? review.review_meals;
  if (Array.isArray(rows) && rows.length) {
    return [...rows].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  }
  if (review.rating == null) return [];
  return [{ position: 1, meal_type: review.meal_type, meal_name: review.meal_name, hechsher: review.hechsher,
            rating: review.rating, comment: review.comment, photos: review.photos || [] }];
}

/** Every stored photo of a report row read with review_meals(photos) embedded, legacy ones included. */
export function reportPhotoPaths(row) {
  return [...new Set([...(row?.photos || []), ...(row?.review_meals || []).flatMap((m) => m.photos || [])])];
}

export function reviewHref(review) {
  return `review.html?id=${encodeURIComponent(review.id)}`;
}

/**
 * A report card. In a list (the default) the whole card opens the report's
 * own page; with full (on that page) it links nowhere and each meal of a
 * several-meal report shows its own photos.
 */
export function reviewCard(review, { actions = "", bylineNote = "", full = false } = {}) {
  const meals = reportMeals(review);
  const several = meals.length > 1;
  const only = meals[0] || {};
  const rating = meals.length
    ? meals.reduce((sum, m) => sum + Number(m.rating || 0), 0) / meals.length
    : Number(review.rating) || 0;
  const seals = [...new Set(meals.map((m) => (m.hechsher || "").trim()).filter(Boolean))];
  const caterers = [...new Set(meals.map((m) => (m.caterer || "").trim()).filter(Boolean))];
  const dietBadges = (keys) => {
    const known = DIETS.filter((d) => (keys || []).includes(d.key));
    return known.length
      ? `<div class="diets">${known.map((d) => `<span class="diet" title="${esc(d.label)}">${dietIcon(d.key)}${esc(d.label)}</span>`).join("")}</div>`
      : "";
  };

  const route = [review.origin_city || review.origin_iata, review.destination_city || review.destination_iata].filter(Boolean).join(" → ");
  const tags = [
    ...seals.map((seal) => `<span class="tag hechsher">${esc(seal)}</span>`),
    ...caterers.map((name) => `<span class="tag">Catered by ${esc(name)}</span>`),
    !several && only.meal_type ? `<span class="tag">${esc(only.meal_type)}</span>` : "",
    review.cabin_class ? `<span class="tag">${esc(review.cabin_class)}</span>` : "",
    review.flight_date ? `<span class="tag">Flown ${esc(formatDate(review.flight_date))}</span>` : "",
    review.aircraft ? `<span class="tag">${esc(review.aircraft)}</span>` : ""
  ].join("");

  const photoPaths = meals.length ? meals.flatMap((m) => m.photos || []) : (review.photos || []);
  const photoTags = (paths) => paths
    .map((p) => `<img src="${esc(photoUrl(p))}" alt="Photo of the meal" loading="lazy"
                      decoding="async" data-full="${esc(photoUrl(p))}">`)
    .join("");
  // A list card shows at most four photos; the fourth says how many more the report has.
  const LIST_PHOTOS = 4;
  const photos = full
    ? (several ? "" : photoTags(photoPaths))
    : photoTags(photoPaths.slice(0, photoPaths.length > LIST_PHOTOS ? LIST_PHOTOS - 1 : LIST_PHOTOS))
      + (photoPaths.length > LIST_PHOTOS
        ? `<span class="photo-more" data-more="+${photoPaths.length - LIST_PHOTOS + 1}">${photoTags([photoPaths[LIST_PHOTOS - 1]])}</span>` : "");

  // Several meals: one line each with its own score; the seal is repeated
  // per meal only when the meals do not all carry the same one.
  const mealList = several
    ? `<ol class="meal-list">${meals.map((m, i) => `
        <li>
          <div class="meal-line">
            <span class="meal-what"><b>${esc(m.meal_type || `Meal ${i + 1}`)}</b>${
              m.meal_name ? ` ${esc(m.meal_name)}` : ""}</span>
            <span class="meal-score">${stars(m.rating)}<span class="n">${esc(m.rating)}</span></span>
          </div>
          ${(seals.length > 1 && m.hechsher) || (caterers.length > 1 && m.caterer)
            ? `<div class="meal-seal">${esc([seals.length > 1 ? m.hechsher : "", caterers.length > 1 && m.caterer ? `catered by ${m.caterer}` : ""].filter(Boolean).join(" · "))}</div>` : ""}
          ${dietBadges(m.diets)}
          ${m.comment ? `<p class="comment">${esc(m.comment)}</p>` : ""}
          ${full && m.photos?.length ? `<div class="photos">${photoTags(m.photos)}</div>` : ""}
        </li>`).join("")}</ol>`
    : "";

  const scored = EXPERIENCE_SCORES.filter(({ key }) => review[key]);
  // The experience panel stands on its own: a reviewer may leave scores, a
  // write-up, or both.
  const experience = (scored.length || review.experience_notes)
    ? `<div class="subscores">
         <div class="subscores-head">The travel experience</div>
         ${scored.map(({ key, label }) => `
           <div class="subscore">
             <span>${esc(label)}</span>
             <span class="meter"><i style="width:${(review[key] / 5) * 100}%"></i></span>
             <span class="val">${esc(review[key])}<span class="hint">/5</span></span>
           </div>`).join("")}
         ${review.experience_notes
            ? `<p class="experience-notes">${esc(review.experience_notes)}</p>` : ""}
       </div>`
    : "";

  const title = [review.airline, review.flight_number].filter(Boolean).join(" ");
  const byline = review.is_anonymous ? "Anonymous" : (review.author_name || "Traveler");
  const logo = review.airline_iata || review.airline
    ? airlineLogo(review.airline_iata, review.airline, review.airline_logo_url) : "";
  const operated = review.codeshare && review.operating_iata && review.operating_iata !== review.airline_iata
    ? `<div class="operated">Operated by ${esc(review.operating_iata)}</div>` : "";
  const badge = several
    ? `${stars(rating, { fractional: true })}
       <div class="num">${esc(rating.toFixed(1))}<small>/5 · ${meals.length} meals</small></div>`
    : `${stars(rating)}
       <div class="num">${esc(rating)}<small>/5 meal</small></div>`;

  return `
    <article class="review${several ? " several" : ""}${full ? " full" : ""}" data-id="${esc(review.id)}"${
      full ? "" : ` data-href="${esc(reviewHref(review))}"`}>
      <div class="review-top">
        <div>
          <div class="review-head">${logo}<h3>${full
            ? esc(title || "Unknown flight")
            : `<a class="review-link" href="${esc(reviewHref(review))}">${esc(title || "Unknown flight")}</a>`}</h3></div>
          ${operated}
          <div class="route">${esc(route)}${
            !several && only.meal_name ? `<span class="sep">·</span>${esc(only.meal_name)}` : ""}</div>
        </div>
        <div class="score-badge">${badge}</div>
      </div>
      ${tags ? `<div class="meta">${tags}</div>` : ""}
      <div class="review-body">
        ${several ? "" : dietBadges(only.diets)}
        ${!several && only.comment ? `<p class="comment">${esc(only.comment)}</p>` : ""}
        ${mealList}
        ${experience}
      </div>
      ${full ? "" : `<a class="review-more" href="${esc(reviewHref(review))}">More</a>`}
      ${photos ? `<div class="photos">${photos}</div>` : ""}
      <div class="byline"><b>${esc(byline)}</b>${
        bylineNote ? ` <span class="hint">${esc(bylineNote)}</span>` : ""} · ${esc(formatDate(review.created_at))}</div>
      ${review.is_hidden ? `<div class="hidden-flag">Hidden from the public list</div>` : ""}
      ${actions ? `<div class="row-actions">${actions}</div>` : ""}
    </article>`;
}

/**
 * Long reports are cut to a fixed height in lists, faded out, with a More
 * link to the full report. Which cards need it depends on the width they are
 * laid out at, so it is re-checked whenever a card's body changes size (a
 * resize, a design switch) and once web fonts have loaded.
 */
const clampWatch = typeof ResizeObserver === "function"
  ? new ResizeObserver((entries) => { for (const entry of entries) markClamped(entry.target); })
  : null;

function markClamped(body) {
  const card = body.closest(".review");
  if (!card) return;
  card.classList.toggle("is-clamped", body.scrollHeight > body.clientHeight + 2);
}

export function clampReviews(root = document) {
  for (const body of root.querySelectorAll(".reviews .review-body")) {
    markClamped(body);
    clampWatch?.observe(body);
  }
  document.fonts?.ready.then(() => { for (const body of root.querySelectorAll(".reviews .review-body")) markClamped(body); });
}

/**
 * Makes a click anywhere on a report card open that report, photos included,
 * so a card behaves the same wherever you click it. Buttons and links inside
 * the card (Edit, Delete) keep their own behavior, selecting text does not
 * navigate, and Ctrl/Cmd-click or a middle click opens a new tab like a link.
 */
export function enableReviewLinks(root = document) {
  const target = (event) => {
    const card = event.target.closest(".review[data-href]");
    if (!card || !root.contains(card)) return null;
    if (event.target.closest("a, button, input, select, textarea, label, summary, dialog")) return null;
    if (String(window.getSelection?.() || "").trim()) return null;
    return card.dataset.href;
  };
  root.addEventListener("click", (event) => {
    const href = target(event);
    if (!href) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey) window.open(href, "_blank", "noopener");
    else window.location.href = href;
  });
  root.addEventListener("auxclick", (event) => {
    const href = event.button === 1 && target(event);
    if (href) window.open(href, "_blank", "noopener");
  });
}

/** Click any review photo to open it full size. Used on a report's own page. */
export function enablePhotoLightbox(root = document) {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.innerHTML = `<img alt="Meal photo, full size">`;
  dialog.addEventListener("click", () => dialog.close());
  document.body.append(dialog);

  root.addEventListener("click", (event) => {
    const img = event.target.closest(".photos img");
    if (!img) return;
    dialog.querySelector("img").src = img.dataset.full || img.src;
    dialog.showModal();
  });
}
