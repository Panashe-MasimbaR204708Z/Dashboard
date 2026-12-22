# Meridian Sales Dashboard

A portfolio-ready sales analytics dashboard built with **React 19**, **Vite 8**, plain CSS, and **Recharts**. No backend — all data is generated client-side.

---

## Quick start

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

### Other commands

| Command | Purpose |
|---------|---------|
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Features

### Summary cards
Four KPI cards at the top of the page update live as you change filters:
- **Total Revenue** — sum of all order totals in the filtered set
- **Total Orders** — count of orders
- **Avg Order Value** — revenue ÷ orders
- **Top Category** — highest-revenue category

Each card (except Top Category) shows a percentage change badge versus the equal-length period immediately before the selected date range. When the full year is selected, a "Full year view" badge is shown instead.

### Line chart — Monthly Revenue
Shows revenue aggregated by calendar month. The Y-axis abbreviates to `$Xk`. Hovering a data point shows the exact formatted value.

### Bar chart — Revenue by Category
One bar per product category, sorted by revenue descending. Each bar has a distinct accent color.

### Orders table
- **Search** — filters across Order ID, customer name, product, and category simultaneously.
- **Sorting** — click any column header to sort ascending; click again to sort descending.
- **Pagination** — 10 rows per page with smart ellipsis for large page counts.
- **CSV export** — downloads only the rows currently visible after all filters and search are applied.

### Filters
- **Date range** — start and end date pickers narrow all cards, charts, and the table.
- **Category chips** — toggle one or more product categories; multiple selections are OR'd.
- **Clear** button resets everything to the default full-year view.

### Loading state
A full-screen spinner is shown for 100 ms on initial load to simulate an async data fetch.

### Empty state
If filters return zero results, the charts section is replaced with a friendly empty-state message, and the table also shows an inline empty state.

---

## Project structure

```
src/
├── data/
│   └── salesData.js          Generates 500 deterministic orders (Jan–Dec 2026)
├── utils/
│   └── calculations.js       Pure filter / aggregate / export functions — no React
├── components/
│   ├── Sidebar/              Fixed sidebar with collapse toggle
│   ├── FilterBar/            Date range + category chip filters
│   ├── SummaryCards/         Four KPI metric cards
│   ├── RevenueLineChart/     Recharts LineChart wrapper
│   ├── CategoryBarChart/     Recharts BarChart wrapper
│   ├── OrdersTable/          Searchable, sortable, paginated table + CSV export
│   ├── Spinner/              Full-screen loading overlay
│   └── EmptyState/           Zero-results illustration
├── App.jsx                   Root component — holds all filter state, derives data
├── App.css                   App-level layout overrides
├── index.css                 CSS custom properties, reset, shared utilities
└── main.jsx                  React 19 createRoot entry point
```

---

## Design decisions

| Decision | Reason |
|----------|--------|
| Plain CSS with custom properties | No build-time dependency; every variable is editable in one place; easy for reviewers to follow |
| Filter state in `App` only | Single source of truth; all derived data flows down as props |
| Calculations in `utils/` | Pure functions are easy to reason about and test independently of the UI |
| Recharts | Declarative, React-native API; lightest full-featured charting library |
| Seeded PRNG for data | Numbers are identical across reloads, so charts look consistent in demos |
| Sidebar collapses to icon bar | Gives back horizontal space on smaller screens without a hamburger menu |

### Accent color
The design uses a single indigo accent (`#6366f1`). To change it, edit `--accent` in `src/index.css`.

---

## Data model

Each order contains:

```
{
  id:        'ORD-1000',
  date:      '2026-03-15',
  customer:  'Emma Johnson',
  category:  'Furniture',
  product:   'Oak Side Table',
  quantity:  2,
  unitPrice: 189.99,
  total:     379.98,
  status:    'Completed'   // Completed | Shipped | Pending | Refunded
}
```

Categories: **Electronics**, **Furniture**, **Kitchenware**, **Textiles**, **Lighting**, **Outdoor**

---

## Extending the project

- **Dark mode** — add a `[data-theme="dark"]` block to `index.css` and a toggle button in the sidebar.
- **TypeScript** — rename files to `.tsx` / `.ts` and add type annotations; no logic changes required.
- **Real data** — replace `src/data/salesData.js` with an `async` fetch and wire it up in `App.jsx` using `useEffect`.
- **Unit tests** — `src/utils/calculations.js` exports pure functions; drop in Vitest and test them directly.
