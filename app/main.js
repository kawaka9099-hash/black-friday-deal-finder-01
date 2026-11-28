// DealBeacon's boot: read the state from the hash, render the page, and
// wire every control so it updates the hash — a filtered view is a link,
// and the back button works. The site renders entirely from its own files;
// it makes no network request.

import { deals } from "./deals.js";
import {
  applyFilters,
  readState,
  sortDeals,
  stateToHash,
} from "./filters.js";
import { dealView, listView, missingView } from "./views.js";

const app = document.getElementById("app");

function render() {
  window.__shotReady = false;
  const state = readState(location.hash);
  if (state.view === "deal") {
    const deal = deals.find((d) => d.id === state.dealId);
    document.title = `${deal ? deal.title : "Deal not found"} | DealBeacon`;
    app.innerHTML = deal ? dealView(deal) : missingView(state.dealId);
  } else {
    const shown = sortDeals(applyFilters(deals, state), state.sort);
    document.title = "DealBeacon — Black Friday 2026 deals, checked today";
    app.innerHTML = listView(state, shown);
    wireFilters(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function go(next) {
  location.hash = stateToHash(next);
}

function wireFilters(state) {
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const verdict = document.getElementById("verdict");
  const sort = document.getElementById("sort");
  const reset = document.getElementById("reset");
  const resetEmpty = document.getElementById("reset-empty");

  // Typing searches live; the hash updates once you pause, so the view stays
  // a shareable link without rewriting it on every keystroke.
  let timer = null;
  search.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => go({ ...state, q: search.value }), 350);
  });
  search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      clearTimeout(timer);
      go({ ...state, q: search.value });
    }
  });
  category.addEventListener("change", () => go({ ...state, category: category.value }));
  store.addEventListener("change", () => go({ ...state, store: store.value }));
  verdict.addEventListener("change", () => go({ ...state, verdict: verdict.value }));
  sort.addEventListener("change", () => go({ ...state, sort: sort.value }));

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () =>
      go({ ...state, minDiscount: Number(chip.dataset.min) }),
    );
  });

  const clear = () =>
    go({ q: "", category: "All", store: "All", minDiscount: 0, verdict: "All", sort: "discount" });
  if (reset) reset.addEventListener("click", clear);
  if (resetEmpty) resetEmpty.addEventListener("click", clear);
}

window.addEventListener("hashchange", render);
render();
