// Views for RealDeal: the board (search + filters + grid) and one page per deal.
// Plain DOM rendering from data.js — no framework, no network, everything from this folder.

import { deals, CHECKED } from "./data.js";

export const money = (n) =>
  "$" + (Number.isInteger(n) ? n.toLocaleString("en-US") : n.toFixed(2));

export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;

export const VERDICTS = {
  real: { label: "● REAL DEAL", blurb: "A deep, verified cut — at least ~45% off, or a record low by a wide margin under the usual price." },
  good: { label: "● GOOD DEAL", blurb: "A solid 28–44% cut, or a smaller cut that is still the lowest price seen." },
  small: { label: "● SMALL CUT", blurb: "Under ~28% off. Real, but modest — Cyber Monday may do better." },
};

const checkedLabel = (iso) => {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";
};

export const categories = () => [...new Set(deals.map((d) => d.category))];
export const stores = () => [...new Set(deals.map((d) => d.store))].sort();

export function headerStats(el) {
  const best = deals.reduce((a, b) => (saved(b) > saved(a) ? b : a));
  const realCount = deals.filter((d) => d.verdict === "real").length;
  el.innerHTML = [
    `<span class="stat"><b>${deals.length}</b> deals</span>`,
    `<span class="stat"><b>${stores().length}</b> stores</span>`,
    `<span class="stat"><b>${realCount}</b> graded REAL</span>`,
    `<span class="stat">biggest saving <b>${money(saved(best))}</b></span>`,
    `<span class="stat">prices read <b>${checkedLabel(CHECKED)}</b></span>`,
  ].join("");
}

const state = { q: "", cat: "All", store: "All", minOff: 0, sort: "off" };

function filtered() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) =>
    (state.cat === "All" || d.category === state.cat) &&
    (state.store === "All" || d.store === state.store) &&
    pctOff(d) >= state.minOff &&
    (!q || (d.title + " " + d.store + " " + d.category).toLowerCase().includes(q))
  );
  const by = {
    off: (a, b) => pctOff(b) - pctOff(a),
    save: (a, b) => saved(b) - saved(a),
    cheap: (a, b) => a.price - b.price,
    pricey: (a, b) => b.price - a.price,
  }[state.sort];
  return out.sort(by);
}

function card(d) {
  return `<article class="card">
    <div class="card-top">
      <span class="cat">${d.category}</span>
      <span class="verdict ${d.verdict}">${VERDICTS[d.verdict].label}</span>
    </div>
    <h2><a href="#/deal/${d.id}">${d.title}</a></h2>
    <div class="store-line">at <b>${d.store}</b></div>
    <p class="card-note">${d.note}</p>
    <div class="price-row">
      <span class="price">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="save">−${pctOff(d)}% · save ${money(saved(d))}</span>
    </div>
    <div class="checked">Read ${checkedLabel(d.checked)} · Source: ${d.source}</div>
    <div class="card-actions">
      <a class="btn btn-store" href="${d.url}" target="_blank" rel="noopener">View at ${d.store}</a>
      <a class="btn btn-detail" href="#/deal/${d.id}">Why?</a>
    </div>
  </article>`;
}

export function boardView(root) {
  root.innerHTML = `
    <section class="hero">
      <h1>Black Friday deals, <span class="hl">graded honestly.</span></h1>
      <p>Every deal below was found during Black Friday week 2026 and read from the store's own Black Friday
      release or a named deals source that had checked the price at the store — the sale price, the usual price,
      the source and when we read it. Each one carries our verdict, because a red sticker is not the same thing
      as a real discount.</p>
    </section>
    <section class="toolbar" aria-label="Search and filters">
      <div class="search-row">
        <input type="search" id="q" placeholder="Search deals — try “OLED”, “Dyson”, “controller”…" aria-label="Search deals" value="${state.q}">
        <select id="store" aria-label="Filter by store">
          <option value="All">All stores</option>
          ${stores().map((s) => `<option ${s === state.store ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <select id="minoff" aria-label="Filter by discount">
          <option value="0">Any discount</option>
          <option value="25" ${state.minOff === 25 ? "selected" : ""}>25% off or more</option>
          <option value="40" ${state.minOff === 40 ? "selected" : ""}>40% off or more</option>
          <option value="50" ${state.minOff === 50 ? "selected" : ""}>50% off or more</option>
        </select>
        <select id="sort" aria-label="Sort deals">
          <option value="off" ${state.sort === "off" ? "selected" : ""}>Biggest % off</option>
          <option value="save" ${state.sort === "save" ? "selected" : ""}>Biggest $ saving</option>
          <option value="cheap" ${state.sort === "cheap" ? "selected" : ""}>Price: low to high</option>
          <option value="pricey" ${state.sort === "pricey" ? "selected" : ""}>Price: high to low</option>
        </select>
      </div>
      <div class="chips" role="group" aria-label="Filter by category">
        ${["All", ...categories()].map((c) =>
          `<button class="chip" data-cat="${c}" aria-pressed="${c === state.cat}">${c}</button>`).join("")}
      </div>
    </section>
    <p class="result-line" id="result-line"></p>
    <section class="grid" id="grid"></section>
    <section class="how">
      <h2>How we grade</h2>
      <div class="how-grid">
        ${Object.entries(VERDICTS).map(([k, v]) => `
          <div class="how-card"><h3><span class="verdict ${k}">${v.label}</span></h3><p>${v.blurb}</p></div>`).join("")}
      </div>
      <p style="margin-bottom:0">Grades weigh the size of the cut against the usual price, whether price trackers
      flagged the deal a record low, and whether another store beats it. A deal can be honestly graded SMALL CUT and
      still be worth buying — the Switch 2 bundle is the only console deal of the year.</p>
    </section>`;

  const grid = root.querySelector("#grid");
  const line = root.querySelector("#result-line");
  const render = () => {
    const out = filtered();
    line.innerHTML = `Showing <b>${out.length}</b> of ${deals.length} checked deals`;
    grid.innerHTML = out.length ? out.map(card).join("") :
      `<div class="empty">No deals match that search. Try a shorter word, or clear the filters.</div>`;
  };
  render();

  root.querySelector("#q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  root.querySelector("#store").addEventListener("change", (e) => { state.store = e.target.value; render(); });
  root.querySelector("#minoff").addEventListener("change", (e) => { state.minOff = Number(e.target.value); render(); });
  root.querySelector("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  root.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      state.cat = chip.dataset.cat;
      root.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      render();
    }));
}

export function dealView(root, id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    root.innerHTML = `<p class="result-line">That deal is not on the board.</p><a class="back" href="#/">← Back to all deals</a>`;
    return;
  }
  root.innerHTML = `
    <a class="back" href="#/">← Back to all deals</a>
    <article class="detail">
      <div class="card-top">
        <span class="cat">${d.category} · at ${d.store}</span>
        <span class="verdict ${d.verdict}">${VERDICTS[d.verdict].label}</span>
      </div>
      <h1>${d.title}</h1>
      <div class="price-row">
        <span class="price">${money(d.price)}</span>
        <span class="was">${money(d.was)}</span>
        <span class="save">−${pctOff(d)}% · save ${money(saved(d))}</span>
      </div>
      <dl class="detail-grid">
        <div class="fact"><dt>Store</dt><dd>${d.store}</dd></div>
        <div class="fact"><dt>Sale price</dt><dd>${money(d.price)}</dd></div>
        <div class="fact"><dt>Usual price</dt><dd>${money(d.was)}</dd></div>
        <div class="fact"><dt>You save</dt><dd>${money(saved(d))} (${pctOff(d)}%)</dd></div>
        <div class="fact"><dt>Price read (from source)</dt><dd>${checkedLabel(d.checked)}</dd></div>
        <div class="fact"><dt>Where we read it</dt><dd>${d.source}</dd></div>
      </dl>
      <div class="note-box">
        <h2>Is it really a deal?</h2>
        <p>${d.note}</p>
      </div>
      <p style="margin-top:1.1rem">
        <a class="btn btn-store" href="${d.url}" target="_blank" rel="noopener">View this product at ${d.store} →</a>
      </p>
    </article>`;
}
