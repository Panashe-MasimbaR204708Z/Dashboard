/**
 * Pure calculation helpers — no React, no side-effects.
 * All functions take plain arrays/objects and return plain values.
 */

/** ── Filtering ──────────────────────────────────────────────────────────── */

/**
 * Filter the master orders array by date range and selected categories.
 * @param {Array}  orders
 * @param {string} startDate  'YYYY-MM-DD' or ''
 * @param {string} endDate    'YYYY-MM-DD' or ''
 * @param {Array}  categories string[] — empty means "all"
 */
export function filterOrders(orders, { startDate, endDate, categories }) {
  return orders.filter((o) => {
    if (startDate && o.date < startDate) return false;
    if (endDate && o.date > endDate) return false;
    if (categories.length > 0 && !categories.includes(o.category)) return false;
    return true;
  });
}

/** ── Summary metrics ─────────────────────────────────────────────────────── */

/**
 * Compute the four KPI card values.
 * @param {Array} current  filtered orders for the selected period
 * @param {Array} previous orders for the equal-length period immediately before
 * @returns {{ totalRevenue, totalOrders, avgOrderValue, revenueChange }}
 *   revenueChange is a % change (number), null when previous revenue = 0
 */
export function calcSummary(current, previous) {
  const totalRevenue = current.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = current.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const prevRevenue = previous.reduce((sum, o) => sum + o.total, 0);
  const revenueChange =
    prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : null;

  return { totalRevenue, totalOrders, avgOrderValue, revenueChange };
}

/**
 * Find the best-performing category by revenue in the current set.
 */
export function topCategory(orders) {
  const totals = {};
  for (const o of orders) {
    totals[o.category] = (totals[o.category] ?? 0) + o.total;
  }
  let best = null;
  let bestVal = 0;
  for (const [cat, val] of Object.entries(totals)) {
    if (val > bestVal) { best = cat; bestVal = val; }
  }
  return best;
}

/** ── Chart aggregations ──────────────────────────────────────────────────── */

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Group orders by calendar month, returning an array of 12 entries.
 * Months with no orders still appear with revenue: 0.
 */
export function groupByMonth(orders) {
  const byMonth = Array.from({ length: 12 }, (_, i) => ({
    month: MONTH_LABELS[i],
    revenue: 0,
  }));
  for (const o of orders) {
    const m = new Date(o.date).getMonth();
    byMonth[m].revenue += o.total;
  }
  // Round to 2 dp for clean tooltip values
  for (const row of byMonth) row.revenue = Math.round(row.revenue * 100) / 100;
  return byMonth;
}

/**
 * Group orders by category, sorted descending by revenue.
 */
export function groupByCategory(orders) {
  const totals = {};
  for (const o of orders) {
    totals[o.category] = (totals[o.category] ?? 0) + o.total;
  }
  return Object.entries(totals)
    .map(([category, revenue]) => ({ category, revenue: Math.round(revenue * 100) / 100 }))
    .sort((a, b) => b.revenue - a.revenue);
}

/** ── Previous-period helper ─────────────────────────────────────────────── */

/**
 * Given the active date range, derive the equal-length period that
 * immediately precedes it, then filter orders to that window.
 *
 * If no date range is set (full dataset), returns an empty array so the
 * revenueChange badge is hidden rather than showing a meaningless number.
 */
export function getPreviousPeriodOrders(orders, { startDate, endDate }) {
  if (!startDate || !endDate) return [];

  const start = new Date(startDate);
  const end = new Date(endDate);
  const lengthMs = end - start;

  const prevEnd = new Date(start.getTime() - 1); // day before start
  const prevStart = new Date(prevEnd.getTime() - lengthMs);

  const ps = prevStart.toISOString().split('T')[0];
  const pe = prevEnd.toISOString().split('T')[0];

  return orders.filter((o) => o.date >= ps && o.date <= pe);
}

/** ── Search & sort (for the table) ─────────────────────────────────────── */

/**
 * Full-text search across customer, product and category columns.
 */
export function searchOrders(orders, query) {
  if (!query.trim()) return orders;
  const q = query.toLowerCase();
  return orders.filter(
    (o) =>
      o.customer.toLowerCase().includes(q) ||
      o.product.toLowerCase().includes(q) ||
      o.category.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q)
  );
}

/**
 * Sort an array of orders by a column key.
 * @param {Array}  orders
 * @param {string} key    field name
 * @param {'asc'|'desc'} direction
 */
export function sortOrders(orders, key, direction) {
  if (!key) return orders;
  return [...orders].sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'string') {
      return direction === 'asc'
        ? av.localeCompare(bv)
        : bv.localeCompare(av);
    }
    return direction === 'asc' ? av - bv : bv - av;
  });
}

/** ── CSV export ─────────────────────────────────────────────────────────── */

const CSV_COLUMNS = [
  { key: 'id',         label: 'Order ID' },
  { key: 'date',       label: 'Date' },
  { key: 'customer',   label: 'Customer' },
  { key: 'category',   label: 'Category' },
  { key: 'product',    label: 'Product' },
  { key: 'quantity',   label: 'Qty' },
  { key: 'unitPrice',  label: 'Unit Price' },
  { key: 'total',      label: 'Total' },
  { key: 'status',     label: 'Status' },
];

function escapeCsv(val) {
  const str = String(val);
  return str.includes(',') || str.includes('"') || str.includes('\n')
    ? `"${str.replace(/"/g, '""')}"`
    : str;
}

/**
 * Trigger a CSV download for the provided orders array.
 * Works in all modern browsers via a temporary <a> element.
 */
export function exportToCSV(orders, filename = 'meridian-orders.csv') {
  const header = CSV_COLUMNS.map((c) => c.label).join(',');
  const rows = orders.map((o) =>
    CSV_COLUMNS.map((c) => escapeCsv(o[c.key])).join(',')
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** ── Formatting helpers (used in UI but logic stays here) ───────────────── */

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}
