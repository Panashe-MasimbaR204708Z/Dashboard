import { formatCurrency, formatNumber } from '../../utils/calculations';
import './SummaryCards.css';

function ArrowUp() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
    </svg>
  );
}
function ArrowDown() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
    </svg>
  );
}

function MetricCard({ title, value, subValue, change, icon, accent }) {
  const changeDefined = change !== null && change !== undefined;
  const positive = change >= 0;

  return (
    <div className="metric-card card">
      <div className="metric-top">
        <span className="metric-label">{title}</span>
        <div className="metric-icon" style={{ background: accent + '1a', color: accent }}>
          {icon}
        </div>
      </div>
      <div className="metric-value">{value}</div>
      {subValue && <div className="metric-sub">{subValue}</div>}
      {changeDefined && (
        <div className={`badge ${positive ? 'up' : 'down'}`} style={{ marginTop: 8 }}>
          {positive ? <ArrowUp /> : <ArrowDown />}
          {Math.abs(change).toFixed(1)}% vs prev period
        </div>
      )}
      {!changeDefined && (
        <div className="badge neutral" style={{ marginTop: 8 }}>
          Full year view
        </div>
      )}
    </div>
  );
}

export default function SummaryCards({ summary, topCat }) {
  const { totalRevenue, totalOrders, avgOrderValue, revenueChange } = summary;

  return (
    <div className="grid-4 summary-cards">
      <MetricCard
        title="Total Revenue"
        value={formatCurrency(totalRevenue)}
        change={revenueChange}
        accent="#6366f1"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        }
      />
      <MetricCard
        title="Total Orders"
        value={formatNumber(totalOrders)}
        accent="#8b5cf6"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        }
      />
      <MetricCard
        title="Avg Order Value"
        value={formatCurrency(avgOrderValue)}
        accent="#06b6d4"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        }
      />
      <MetricCard
        title="Top Category"
        value={topCat ?? '—'}
        accent="#10b981"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        }
      />
    </div>
  );
}
