// DealBeacon's views: the HTML each page is built from. All text here is
// the site's own; prices and verdicts come from deals.js, never invented.

import { CHECKED_DATE, deals } from "./deals.js";
import {
  VERDICT_LABEL,
  discountOf,
  distinctValues,
  sameProductElsewhere,
  savingOf,
} from "./filters.js";

export const CATEGORIES = distinctValues(deals, "category");
export const STORES = distinctValues(deals, "store");

function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// A small CSS-drawn mark per category — no images anywhere on the site.
const CATEGORY_MARKS = {
  Audio: "♪",
  TVs: "▣",
  Computing: "▤",
  Gaming: "✦",
  "Smart home": "⌂",
  Kitchen: "♨",
  Home: "❖",
  Toys: "★",
};

export function categoryMark(category) {
  return CATEGORY_MARKS[category] || "●";
}

function verdictPill(deal) {
  return `<span class="verdict verdict-${deal.verdict}">${VERDICT_LABEL[deal.verdict]}</span>`;
}

function dealCard(deal) {
  const pct = discountOf(deal);
  const save = savingOf(deal);
  return `<article class="card">
    <div class="card-top">
      <span class="mark" aria-hidden="true">${categoryMark(deal.category)}</span>
      <span class="card-cat">${escapeHtml(deal.category)}</span>
      <span class="card-store">${escapeHtml(deal.store)}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h3>
    <div class="card-prices">
      <span class="price">${money(deal.price)}</span>
      <span class="was">was ${money(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="card-save">You save ${money(save)}</p>
    ${verdictPill(deal)}
    <p class="card-note">${escapeHtml(deal.note)}</p>
    <div class="card-foot">
      <a class="store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
      <span class="checked">Checked ${escapeHtml(deal.checked)}</span>
    </div>
  </article>`;
}

function filterBar(state, shownCount) {
  const categoryOptions = ["All", ...CATEGORIES]
    .map(
      (c) =>
        `<option value="${escapeHtml(c)}"${state.category === c ? " selected" : ""}>${escapeHtml(c)}</option>`,
    )
    .join("");
  const storeOptions = ["All", ...STORES]
    .map(
      (s) =>
        `<option value="${escapeHtml(s)}"${state.store === s ? " selected" : ""}>${escapeHtml(s)}</option>`,
    )
    .join("");
  const verdictOptions = ["All", "new-low", "strong", "fair", "modest"]
    .map(
      (v) =>
        `<option value="${v}"${state.verdict === v ? " selected" : ""}>${v === "All" ? "Any verdict" : VERDICT_LABEL[v]}</option>`,
    )
    .join("");
  const sortOptions = [
    ["discount", "Biggest discount %"],
    ["saving", "Biggest saving $"],
    ["priceLow", "Price: low to high"],
    ["priceHigh", "Price: high to low"],
    ["verdict", "Best verdict first"],
    ["name", "Name A–Z"],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`,
    )
    .join("");
  const discountButtons = [0, 20, 40, 50]
    .map(
      (d) =>
        `<button type="button" class="chip${state.minDiscount === d ? " active" : ""}" data-min="${d}">${d === 0 ? "Any discount" : d + "% off or more"}</button>`,
    )
    .join("");
  const isDefault =
    !state.q &&
    state.category === "All" &&
    state.store === "All" &&
    state.minDiscount === 0 &&
    state.verdict === "All" &&
    state.sort === "discount";
  return `<section class="filters" aria-label="Find deals">
    <div class="search-row">
      <label class="search-box">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input id="search" type="search" placeholder="Search deals — try “lego”, “dyson”, “tv”…" value="${escapeHtml(state.q)}" autocomplete="off">
      </label>
      <button type="button" id="reset" class="reset"${isDefault ? " disabled" : ""}>Reset filters</button>
    </div>
    <div class="filter-row">
      <label>Category
        <select id="category">${categoryOptions}</select>
      </label>
      <label>Store
        <select id="store">${storeOptions}</select>
      </label>
      <label>Verdict
        <select id="verdict">${verdictOptions}</select>
      </label>
      <label>Sort by
        <select id="sort">${sortOptions}</select>
      </label>
    </div>
    <div class="chip-row" role="group" aria-label="Minimum discount">${discountButtons}</div>
    <p class="count" id="count" aria-live="polite">Showing <strong>${shownCount}</strong> of <strong>${deals.length}</strong> deals · all prices checked ${CHECKED_DATE}</p>
  </section>`;
}

export function listView(state, shown) {
  const totalSaving = deals.reduce((sum, d) => sum + savingOf(d), 0);
  const maxPct = Math.max(...deals.map(discountOf));
  return `<section class="hero">
    <p class="kicker">Black Friday · Nov 27 — Cyber Monday · Nov 30, 2026</p>
    <h1>Real deals, checked today.<br><span>No inflated “was” prices.</span></h1>
    <p class="lede">Every price on this board was read at the store named — or in a deals source that names the store — on <strong>${CHECKED_DATE}</strong>. Each deal carries an honest verdict: a true low, a strong cut, a fair price, or a modest one.</p>
    <dl class="stats">
      <div><dt>Deals checked</dt><dd>${deals.length}</dd></div>
      <div><dt>Stores</dt><dd>${STORES.length}</dd></div>
      <div><dt>Categories</dt><dd>${CATEGORIES.length}</dd></div>
      <div><dt>Deepest cut</dt><dd>−${maxPct}%</dd></div>
      <div><dt>Combined saving</dt><dd>${money(totalSaving)}</dd></div>
    </dl>
  </section>
  ${filterBar(state, shown.length)}
  <section class="grid" id="grid" aria-label="Deals">
    ${shown.length ? shown.map(dealCard).join("") : `<p class="empty">No deals match those filters. <button type="button" id="reset-empty" class="reset">Clear the filters</button></p>`}
  </section>
  <section class="method">
    <h2>How we check a deal</h2>
    <ol>
      <li><strong>Read the store.</strong> The sale price and the usual price come from the store's own page, or from a deals source that names the store and the date it checked.</li>
      <li><strong>Do the maths.</strong> The discount shown is computed from those two prices — never from a headline claim.</li>
      <li><strong>Call it honestly.</strong> <em>New low</em> means the lowest price the source has seen; <em>strong</em> is a deep genuine cut; <em>fair</em> is a decent price that has been seen before; <em>modest</em> is a small saving on a product that rarely drops.</li>
      <li><strong>Drop what we cannot verify.</strong> If a price cannot be traced to a store or a named source, the deal is not listed.</li>
    </ol>
    <p class="method-note">Prices move fast on Black Friday weekend and can sell out. Always confirm the price on the store's page before you buy — the link on each card takes you straight there.</p>
  </section>`;
}

export function dealView(deal) {
  const pct = discountOf(deal);
  const save = savingOf(deal);
  const others = sameProductElsewhere(deals, deal);
  const othersHtml = others.length
    ? `<section class="compare">
        <h2>Same product at other stores</h2>
        <table>
          <thead><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr></thead>
          <tbody>
            ${[deal, ...others]
              .sort((a, b) => a.price - b.price)
              .map(
                (d) =>
                  `<tr${d.id === deal.id ? ' class="here"' : ""}><td>${escapeHtml(d.store)}</td><td>${money(d.price)}</td><td>−${discountOf(d)}%</td><td>${d.id === deal.id ? "You are here" : `<a href="#/deal/${d.id}">View deal</a>`}</td></tr>`,
              )
              .join("")}
          </tbody>
        </table>
        <p class="compare-note">The cheapest store on the board is listed first. Prices were all checked ${CHECKED_DATE}.</p>
      </section>`
    : "";
  return `<nav class="crumbs"><a href="#/">← All deals</a> · ${escapeHtml(deal.category)} · ${escapeHtml(deal.store)}</nav>
  <article class="detail">
    <div class="detail-mark" aria-hidden="true">${categoryMark(deal.category)}</div>
    <h1>${escapeHtml(deal.title)}</h1>
    <p class="detail-store">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
    <div class="detail-prices">
      <span class="price big">${money(deal.price)}</span>
      <span class="was big">was ${money(deal.was)}</span>
      <span class="pct big">−${pct}%</span>
    </div>
    <p class="detail-save">You save ${money(save)} off the usual price of ${money(deal.was)}.</p>
    ${verdictPill(deal)}
    <p class="detail-note">${escapeHtml(deal.note)}</p>
    <dl class="detail-facts">
      <div><dt>Store</dt><dd>${escapeHtml(deal.store)}</dd></div>
      <div><dt>Sale price</dt><dd>${money(deal.price)}</dd></div>
      <div><dt>Usual price</dt><dd>${money(deal.was)}</dd></div>
      <div><dt>Discount</dt><dd>−${pct}% (save ${money(save)})</dd></div>
      <div><dt>Price checked</dt><dd>${escapeHtml(deal.checked)}</dd></div>
      <div><dt>Source</dt><dd>${escapeHtml(deal.source)}</dd></div>
      ${deal.ends ? `<div><dt>Sale ends</dt><dd>${escapeHtml(deal.ends)}</dd></div>` : ""}
    </dl>
    <p><a class="store-link big-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View this product at ${escapeHtml(deal.store)} ↗</a></p>
  </article>
  ${othersHtml}`;
}

export function missingView(id) {
  return `<p class="empty">No deal called “${escapeHtml(id)}” is on this board.</p>
  <p><a href="#/">← Back to all deals</a></p>`;
}
