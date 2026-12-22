import { useState, useEffect, useMemo } from 'react';
import { ORDERS, CATEGORIES_LIST, YEAR } from './data/salesData';
import {
  filterOrders,
  calcSummary,
  topCategory,
  groupByMonth,
  groupByCategory,
  getPreviousPeriodOrders,
} from './utils/calculations';

import Sidebar          from './components/Sidebar/Sidebar';
import FilterBar        from './components/FilterBar/FilterBar';
import SummaryCards     from './components/SummaryCards/SummaryCards';
import RevenueLineChart from './components/RevenueLineChart/RevenueLineChart';
import CategoryBarChart from './components/CategoryBarChart/CategoryBarChart';
import OrdersTable      from './components/OrdersTable/OrdersTable';
import Spinner          from './components/Spinner/Spinner';

import './index.css';
import './App.css';

const DEFAULT_FILTERS = {
  startDate: `${YEAR}-01-01`,
  endDate:   `${YEAR}-12-31`,
  categories: [],
};

export default function App() {
  const [loading, setLoading]         = useState(true);
  const [filters, setFilters]         = useState(DEFAULT_FILTERS);
  const [sidebarCollapsed, setSidebar] = useState(false);

  // Simulate async data load (100 ms)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 100);
    return () => clearTimeout(t);
  }, []);

  // ── Derived data (all pure, memoised) ──────────────────────────────────────
  const filtered = useMemo(
    () => filterOrders(ORDERS, filters),
    [filters]
  );

  const previous = useMemo(
    () => getPreviousPeriodOrders(ORDERS, filters),
    [filters]
  );

  const summary = useMemo(
    () => calcSummary(filtered, previous),
    [filtered, previous]
  );

  const topCat = useMemo(() => topCategory(filtered), [filtered]);

  const monthlyData   = useMemo(() => groupByMonth(filtered),   [filtered]);
  const categoryData  = useMemo(() => groupByCategory(filtered), [filtered]);

  if (loading) return <Spinner />;

  return (
    <div className="app-shell">
      <Sidebar onCollapseChange={setSidebar} />

      <main className={`main-content${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <header className="page-header">
          <h1>Sales Dashboard</h1>
          <p>Meridian Home Goods · Full Year {YEAR}</p>
        </header>

        <FilterBar
          filters={filters}
          onFiltersChange={setFilters}
          categories={CATEGORIES_LIST}
        />

        {filtered.length === 0 ? (
          <div className="card" style={{ padding: '64px 24px', textAlign: 'center' }}>
            <p style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-muted)' }}>
              No data matches the current filters.
            </p>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-subtle)', marginTop: 8 }}>
              Try widening the date range or clearing some categories.
            </p>
          </div>
        ) : (
          <>
            <SummaryCards summary={summary} topCat={topCat} />

            <div className="grid-2">
              <RevenueLineChart data={monthlyData} />
              <CategoryBarChart data={categoryData} />
            </div>

            <OrdersTable orders={filtered} />
          </>
        )}
      </main>
    </div>
  );
}
