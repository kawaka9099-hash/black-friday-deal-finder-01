// DealBeacon's filter and sort logic: one pure function per job, so the
// list page and the detail page's "same product elsewhere" box share them.

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function verdictRank(deal) {
  return { "new-low": 0, strong: 1, fair: 2, modest: 3 }[deal.verdict] ?? 2;
}

export const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong deal",
  fair: "Fair deal",
  modest: "Modest cut",
};

// Read the finder's state from the location hash, so a filtered view (and a
// screenshot of one) is a plain link: #/?q=lego&category=Toys&min=50
export function readState(hash) {
  const raw = (hash || "").replace(/^#\/?/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  const state = {
    view: "list",
    dealId: null,
    q: params.get("q") || "",
    category: params.get("category") || "All",
    store: params.get("store") || "All",
    minDiscount: Number(params.get("min") || 0),
    verdict: params.get("verdict") || "All",
    sort: params.get("sort") || "discount",
  };
  const dealMatch = path.match(/^deal\/([^/]+)$/);
  if (dealMatch) {
    state.view = "deal";
    state.dealId = decodeURIComponent(dealMatch[1]);
  }
  return state;
}

export function stateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("category", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.verdict !== "All") params.set("verdict", state.verdict);
  if (state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  return "#/" + (query ? "?" + query : "");
}

export function applyFilters(allDeals, state) {
  const q = state.q.trim().toLowerCase();
  return allDeals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountOf(deal) < state.minDiscount) return false;
    if (state.verdict !== "All" && deal.verdict !== state.verdict) return false;
    if (q) {
      const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    return true;
  });
}

const SORTS = {
  discount: (a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a),
  saving: (a, b) => savingOf(b) - savingOf(a) || discountOf(b) - discountOf(a),
  priceLow: (a, b) => a.price - b.price || discountOf(b) - discountOf(a),
  priceHigh: (a, b) => b.price - a.price || discountOf(b) - discountOf(a),
  verdict: (a, b) => verdictRank(a) - verdictRank(b) || discountOf(b) - discountOf(a),
  name: (a, b) => a.title.localeCompare(b.title),
};

export function sortDeals(deals, sortKey) {
  const compare = SORTS[sortKey] || SORTS.discount;
  return [...deals].sort(compare);
}

export function sameProductElsewhere(allDeals, deal) {
  return allDeals
    .filter((other) => other.id !== deal.id && other.title === deal.title)
    .sort((a, b) => a.price - b.price);
}

export function distinctValues(allDeals, key) {
  return [...new Set(allDeals.map((deal) => deal[key]))].sort();
}
