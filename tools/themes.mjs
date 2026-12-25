// Writes the second colour scheme for every page: node tools/themes.mjs
// Reads each page's own CSS, works out whether it is a light or a dark design, and writes the opposite scheme to
// assets/themes/<name>.css. Run it again after changing colours. By-hand corrections live in FIXES below.
import fs from "node:fs";
import path from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const FIXES = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/theme-fixes.json"), "utf8"));
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const NAMED = { white: "#fff", black: "#000", red: "#f00", gray: "#808080", grey: "#808080", gold: "#ffd700", orange: "#ffa500" };
const COLOR = /#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*\)|(?<![\w-])(?:white|black|red|gr[ae]y|gold|orange)(?![\w-])/gi;

function parse(text) {
  let t = text.toLowerCase(); t = NAMED[t] ?? t;
  if (t[0] === "#") { let h = t.slice(1); if (h.length < 5) h = [...h].map((c) => c + c).join(""); const n = h.match(/../g).map((x) => parseInt(x, 16)); return { r: n[0] / 255, g: n[1] / 255, b: n[2] / 255, a: n[3] === undefined ? 1 : n[3] / 255 }; }
  const p = t.slice(t.indexOf("(") + 1, -1).split(/[\s,/]+/).filter(Boolean), num = (x, m) => (x.endsWith("%") ? parseFloat(x) / 100 : parseFloat(x) / m), a = p[3] === undefined ? 1 : num(p[3], 1);
  if (t.startsWith("rgb")) return { r: num(p[0], 255), g: num(p[1], 255), b: num(p[2], 255), a };
  const h = parseFloat(p[0]) / 30, s = num(p[1], 100), l = num(p[2], 100), f = (n) => { const k = (n + h) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return { r: f(0), g: f(8), b: f(4), a };
}
function toLch({ r, g, b, a }) {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(A, B), h: Math.atan2(B, A), a };
}
function toRgb({ L, C, h, a }) {
  for (let c = C; ; c -= 0.004) {
    const A = Math.max(c, 0) * Math.cos(h), B = Math.max(c, 0) * Math.sin(h), l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const v = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || v.every((x) => x > -0.0005 && x < 1.0005)) { const [r, g, b] = v.map((x) => gam(Math.min(1, Math.max(0, x)))); return { r, g, b, a }; }
  }
}
const hex = ({ r, g, b, a }) => "#" + [r, g, b, ...(a < 0.999 ? [a] : [])].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
const lum = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const contrast = (x, y) => { const [a, b] = [lum(x), lum(y)].sort((p, q) => q - p); return (a + 0.05) / (b + 0.05); };

/** New value for one colour. `use`: bg, fg (text), bd (line) or sh (shadow). `to`: the scheme being written. */
let tint = 0; // hue of the current page, so grey surfaces do not look out of place
function shift(text, use, to, page) {
  const c = toLch(parse(text)); let { L, C } = c; const vivid = C > 0.11 && L > 0.38 && L < 0.9;
  if (to === "dark") {
    if (use === "bg") {
      if (c.a < 0.35 && L < 0.5) L = 0.95;                               // faint dark tint becomes a faint light tint
      else if (vivid || L < 0.5) return text;                            // buttons and dark panels stay
      else { L = page ? 0.17 : L > 0.985 ? 0.215 : Math.min(0.36, 0.18 + (0.985 - L) * 1.1); C = Math.min(C, 0.045); if (C < 0.012) { C = 0.012; c.h = tint; } }
    } else if (use === "fg") { if (L >= 0.7) return text; L = Math.max(0.76, 0.99 - 0.4 * L); C = Math.min(C, 0.15); }
    else if (use === "bd") { if (c.a < 0.5 && L < 0.5) L = 0.95; else if (vivid) return text; else { L = L > 0.5 ? 0.33 : 0.5; C = Math.min(C, 0.04); } }
    else { if (L < 0.7 || c.a < 0.9) return text; L = 0.33; C = Math.min(C, 0.03); }
  } else {
    if (use === "bg") {
      if (c.a < 0.35 && L > 0.6) { L = 1; C = 0; c.a = Math.max(0.65, c.a); }
      else if (vivid || L > 0.55) return text;
      else { L = page ? 0.965 : Math.min(0.995, 0.93 + 0.2 * L); C = Math.min(C, 0.02); }
    } else if (use === "fg") { if (L <= 0.5) return text; L = Math.min(0.47, Math.max(0.2, 1.05 - 0.85 * L)); C = Math.min(C * 1.1, 0.17); }
    else if (use === "bd") { if (c.a < 0.5 && L > 0.5) { L = 0.25; c.a = Math.max(c.a, 0.13); } else if (vivid) return text; else { L = 0.86; C = Math.min(C, 0.03); } }
    else { if (c.a >= 0.3 && L < 0.4) c.a *= 0.35; else return text; }
  }
  return hex(toRgb({ ...c, L, C }));
}

/** Style rules as { media, selector, decls }. Keyframes and font faces are left out. */
function rules(css, media = "") {
  const out = []; let i = 0; css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  while (i < css.length) {
    let j = i, q = "";
    for (; j < css.length; j++) { const ch = css[j]; if (q) { if (ch === q) q = ""; } else if (ch === '"' || ch === "'") q = ch; else if (ch === "{" || ch === ";") break; }
    if (j >= css.length) break;
    const head = css.slice(i, j).trim();
    if (css[j] === ";") { i = j + 1; continue; }
    let depth = 1, k = j + 1; q = "";
    for (; k < css.length && depth; k++) { const ch = css[k]; if (q) { if (ch === q) q = ""; } else if (ch === '"' || ch === "'") q = ch; else if (ch === "{") depth++; else if (ch === "}") depth--; }
    const body = css.slice(j + 1, k - 1); i = k;
    if (/^@(media|supports)/.test(head)) out.push(...rules(body, media ? `${media}|${head}` : head));
    else if (head[0] !== "@") out.push({ media, selector: head.replace(/\s+/g, " "), decls: split(body) });
  }
  return out;
}
function split(body) {
  const parts = []; let cur = "", depth = 0, q = "";
  for (const ch of body) { if (q) { if (ch === q) q = ""; } else if (ch === '"' || ch === "'") q = ch; else if (ch === "(") depth++; else if (ch === ")") depth--; if (ch === ";" && !depth && !q) { parts.push(cur); cur = ""; } else cur += ch; }
  return [...parts, cur].map((d) => { const at = d.indexOf(":"); return at < 0 ? null : [d.slice(0, at).trim(), d.slice(at + 1).trim()]; }).filter(Boolean);
}
const useOf = (p) => (/^background(-color|-image)?$/.test(p) ? "bg" : /^(color|fill|stroke|caret-color|-webkit-text-fill-color|text-decoration(-color)?)$/.test(p) ? "fg" : /^(border|outline|column-rule)/.test(p) && !/radius|width|style|spacing|collapse|offset/.test(p) ? "bd" : p === "box-shadow" ? "sh" : null);
/** Put the theme attribute on the root element, whatever the selector starts with. */
const scope = (sel, to) => split_(sel).map((s) => (/^(:root|html)\b/.test(s) ? s.replace(/^(:root|html)/, `:root[data-theme=${to}]`) : `:root[data-theme=${to}] ${s}`)).join(",");
const split_ = (sel) => { const out = []; let cur = "", d = 0; for (const ch of sel) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { out.push(cur.trim()); cur = ""; } else cur += ch; } return [...out, cur.trim()]; };

const MIXED = new Set(["deal-dossier"]); // dark design with light sections: needs a dark version of those as well
export function convert(css, name, force) {
  if (/\[data-theme/.test(css)) return { css: (FIXES[name] ?? []).join("\n"), native: "light", own: true };
  const all = rules(css).filter((r) => !/\bprint\b/.test(r.media)), vars = new Map(), out = [];
  for (const r of all) for (const [p, v] of r.decls) if (p.startsWith("--") && !vars.has(p)) vars.set(p, v);
  const flat = (v, n = 0) => (n > 5 ? v : v.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, k) => (vars.has(k) ? flat(vars.get(k), n + 1) : m)));
  const first = (v) => { const m = flat(v).match(COLOR); return m ? parse(m[0]) : null; };
  const dark = (r) => r.media.includes("prefers-color-scheme");
  let bg = null;
  for (const r of all) if (!r.media && split_(r.selector).some((s) => /^(html|body)$/.test(s))) for (const [p, v] of r.decls) if (/^background(-color)?$/.test(p) && first(v)) bg = first(v);
  const native = bg && toLch(bg).L < 0.5 ? "dark" : "light", to = force ?? (native === "dark" ? "light" : "dark");
  let ink = null;
  for (const r of all) if (!r.media && split_(r.selector).some((s) => /^(html|body)$/.test(s))) for (const [p, v] of r.decls) if (p === "color" && first(v)) ink = first(v);
  tint = [bg, ink].filter(Boolean).map(toLch).sort((a, b) => b.C - a.C)[0]?.h ?? 0;
  // Pages that already have both schemes: make the media query follow the switch.
  const own = all.filter(dark);
  if (own.length) {
    for (const r of own) {
      const scheme = /light/.test(r.media) ? "light" : "dark", sel = scope(r.selector, scheme);
      out.push(`${sel}{${r.decls.map(([p, v]) => `${p}:${v}`).join(";")}}`);
      // Undo the system's choice when the visitor picked the other scheme.
      const other = scheme === "dark" ? "light" : "dark";
      const back = r.decls.map(([p]) => { const base = all.filter((x) => !dark(x) && !x.media && split_(x.selector).some((s) => split_(r.selector).includes(s))).flatMap((x) => x.decls).filter(([q]) => q === p || (p === "background" && q.startsWith("background"))).pop(); return base ? `${base[0]}:${base[1]}` : null; }).filter(Boolean);
      if (back.length) out.push(`${scope(r.selector, other)}{${back.join(";")}}`);
    }
    return { css: out.join("\n") + (FIXES[name] ? `\n${FIXES[name].join("\n")}` : ""), native, own: true };
  }
  const change = (v, use, page) => v.replace(/var\((--[\w-]+)(,[^)]*)?\)/g, (m, k, d) => (vars.has(k) && flat(vars.get(k)).match(COLOR) ? `var(${k}-${use}${d ?? ""})` : m))
    .replace(/url\("data:image\/svg[^"]*"\)|url\([^)]*\)/g, (u) => u.replace(/%23([0-9a-f]{3,6})\b/gi, (m, h) => `%23${shift(`#${h}`, "bg", to).slice(1)}`).replace(/#/g, "\u0001")).replace(COLOR, (c) => shift(c, use, to, page)).replace(/\u0001/g, "#");
  for (const r of all) {
    const page = split_(r.selector).some((s) => /^(html|body)$/.test(s)), decls = [];
    const clip = r.decls.some(([p, v]) => /background-clip$/.test(p) && v.includes("text"));
    const back = r.decls.find(([p]) => /^background(-color)?$/.test(p)), newBack = back && !clip && first(back[1]) && parse(shift(hex(first(back[1])), "bg", to, page));
    // A dark, colourless button would vanish on a dark page, so it swaps to light with dark text.
    const own_ = back && first(back[1]) && toLch(first(back[1]));
    if (to === "dark" && own_ && own_.a > 0.9 && own_.L < 0.4 && own_.C < 0.09 && split_(r.selector).every((s) => /(btn|button|cta)[\w-]*(:[\w-]+(\([^)]*\))?)*$/i.test(s) && !/(footer|dark|hero|panel|banner|section|box)/i.test(s))) {
      decls.push([back[0], hex(toRgb({ L: /:hover|:active/.test(r.selector) ? 0.86 : 0.95, C: 0.01, h: tint, a: 1 }))], ["color", "#14161f"]);
      out.push(`${scope(r.selector, to)}{${decls.map(([p, v]) => `${p}:${v}`).join(";")}}`); continue;
    }
    for (const [p, v] of r.decls) {
      if (p.startsWith("--")) { if (flat(v).match(COLOR)) for (const use of ["bg", "fg", "bd", "sh"]) decls.push([`${p}-${use}`, change(v, use)]); continue; }
      let use = useOf(p); if (!use) continue;
      if (!flat(v).match(COLOR)) { decls.push([p, v]); continue; } // "none" or "0" has to keep winning over themed rules
      if (use === "bg" && clip) use = "fg";
      if (p === "color" && newBack && newBack.a > 0.6) {
        // Text on its own background: keep whichever colour reads better.
        const old = first(v), next = parse(shift(hex(old), "fg", to));
        if (contrast(old, newBack) >= contrast(next, newBack)) { decls.push([p, v]); continue; }
      }
      decls.push([p, change(v, use, page && use === "bg")]);
    }
    if (decls.some(([p]) => p === "background")) decls.push(...r.decls.filter(([p]) => /^(-webkit-)?background-(size|position|repeat|clip|origin|attachment)$/.test(p)));
    if (!decls.length) continue;
    const rule = `${scope(r.selector, to)}{${decls.map(([p, v]) => `${p}:${v}`).join(";")}}`;
    out.push(r.media ? r.media.split("|").reduceRight((inner, m) => `${m}{${inner}}`, rule) : rule);
  }
  return { css: out.join("\n") + (FIXES[name] ? `\n${FIXES[name].join("\n")}` : ""), native, own: false };
}

const pages = fs.readdirSync(ROOT, { recursive: true }).filter((f) => f.endsWith(".html") && !/^(dist|docs|tools|node_modules|matchtales)\//.test(f) && !f.startsWith("google")).sort();
const done = new Map(); let count = 0;
fs.rmSync(path.join(ROOT, "assets/themes"), { recursive: true, force: true }); fs.mkdirSync(path.join(ROOT, "assets/themes"));
for (const page of pages) {
  const file = path.join(ROOT, page); let html = fs.readFileSync(file, "utf8");
  html = html.replace(/\n?[ \t]*<!-- theme -->[\s\S]*?<!-- \/theme -->/g, "");
  if (/http-equiv="refresh"/i.test(html)) continue; // redirects show nothing
  const sheets = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"[^>]*>/g)].map((m) => m[1]).filter((h) => !h.startsWith("http") && !h.endsWith("service-bar.css")).map((h) => (h.startsWith("/") ? h.slice(1) : path.posix.join(path.posix.dirname(page), h)));
  const abs = (text, dir) => text.replace(/url\((["']?)(?!["']|data:|https?:|\/|#)([^)"']+)\1\)/g, (m, q, u) => `url(${q}/${path.posix.join(dir, u)}${q})`);
  const css = sheets.map((s) => abs(fs.readFileSync(path.join(ROOT, s), "utf8"), path.posix.dirname(s))).join("\n") + [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => abs(m[1], path.posix.dirname(page))).join("\n");
  if (!done.has(css)) {
    const base = page.replace(/\.html$/, "").replace(/\/index$/, "").replace(/\//g, "-"), name = base === "index" || base === "404" ? "home" : base, r = convert(css, name);
    if (MIXED.has(name)) r.css = `${convert(css, name, "dark").css}\n${r.css}`;
    fs.writeFileSync(path.join(ROOT, `assets/themes/${name}.css`), `/* Made by tools/themes.mjs. Do not edit. */\n${r.css}\n`);
    done.set(css, { name, ...r });
  }
  const { name } = done.get(css);
  const add = `\n  <!-- theme --><script src="/assets/theme.js"></script><link rel="stylesheet" href="/assets/theme.css"><link rel="stylesheet" media="screen" href="/assets/themes/${name}.css"><!-- /theme -->`;
  const at = html.search(/\s*<\/head>/i);
  if (at === -1) { console.log("no </head>:", page); continue; }
  html = `${html.slice(0, at)}${add}${html.slice(at)}`;
  fs.writeFileSync(file, html); count++;
}
for (const d of done.values()) console.log(d.name.padEnd(28), "design:", d.native, d.own ? "(had both)" : "");
console.log(count, "pages,", done.size, "themes");
