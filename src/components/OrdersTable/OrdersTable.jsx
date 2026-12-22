import { useState, useMemo } from 'react';
import { searchOrders, sortOrders, exportToCSV, formatCurrency } from '../../utils/calculations';
import EmptyState from '../EmptyState/EmptyState';
import './OrdersTable.css';

const PAGE_SIZE = 10;

const COLUMNS = [
  { key: 'id',         label: 'Order ID',  sortable: true },
  { key: 'date',       label: 'Date',      sortable: true },
  { key: 'customer',   label: 'Customer',  sortable: true },
  { key: 'category',   label: 'Category',  sortable: true },
  { key: 'product',    label: 'Product',   sortable: true },
  { key: 'quantity',   label: 'Qty',       sortable: true },
  { key: 'total',      label: 'Total',     sortable: true },
  { key: 'status',     label: 'Status',    sortable: true },
];

function SortIcon({ direction }) {
  if (!direction)
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="sort-icon neutral">
        <line x1="12" y1="5" x2="12" y2="19"/><polyline points="5 12 12 5 19 12"/>
      </svg>
    );
  if (direction === 'asc')
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="sort-icon active">
        <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
      </svg>
    );
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="sort-icon active">
      <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
    </svg>
  );
}

function statusClass(status) {
  return status.toLowerCase();
}

export default function OrdersTable({ orders }) {
  const [query, setQuery]     = useState('');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage]       = useState(1);

  // Reset to page 1 when orders or query changes
  const processed = useMemo(() => {
    const searched = searchOrders(orders, query);
    const sorted   = sortOrders(searched, sortKey, sortDir);
    return sorted;
  }, [orders, query, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const pageRows   = processed.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function handleSort(key) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  }

  function handleQuery(e) {
    setQuery(e.target.value);
    setPage(1);
  }

  function handleExport() {
    exportToCSV(processed);
  }

  return (
    <div className="card orders-card">
      {/* Toolbar */}
      <div className="table-toolbar">
        <div>
          <p className="card-title" style={{ marginBottom: 0 }}>Recent Orders</p>
          <p className="table-count">
            {processed.length} order{processed.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="toolbar-right">
          <div className="search-wrap">
            <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              className="input search-input"
              placeholder="Search orders…"
              value={query}
              onChange={handleQuery}
            />
          </div>
          <button className="btn btn-primary" onClick={handleExport}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      {processed.length === 0 ? (
        <EmptyState
          title="No orders found"
          message="Try adjusting your search or clearing the filters."
        />
      ) : (
        <>
          <div className="table-scroll">
            <table className="orders-table">
              <thead>
                <tr>
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      onClick={col.sortable ? () => handleSort(col.key) : undefined}
                      className={col.sortable ? 'sortable' : ''}
                    >
                      <span className="th-inner">
                        {col.label}
                        {col.sortable && (
                          <SortIcon direction={sortKey === col.key ? sortDir : null} />
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id">{order.id}</td>
                    <td>{order.date}</td>
                    <td>{order.customer}</td>
                    <td>
                      <span className="category-tag">{order.category}</span>
                    </td>
                    <td>{order.product}</td>
                    <td className="num">{order.quantity}</td>
                    <td className="num">{formatCurrency(order.total)}</td>
                    <td>
                      <span className={`status-pill ${statusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <span className="page-info">
              Page {safePage} of {totalPages}
            </span>
            <div className="page-btns">
              <button
                className="btn btn-outline page-btn"
                disabled={safePage === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹ Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => {
                  if (totalPages <= 7) return true;
                  if (p === 1 || p === totalPages) return true;
                  if (Math.abs(p - safePage) <= 1) return true;
                  return false;
                })
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('…');
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === '…' ? (
                    <span key={`ellipsis-${idx}`} className="page-ellipsis">…</span>
                  ) : (
                    <button
                      key={item}
                      className={`btn page-btn${item === safePage ? ' active' : ' btn-outline'}`}
                      onClick={() => setPage(item)}
                    >
                      {item}
                    </button>
                  )
                )}
              <button
                className="btn btn-outline page-btn"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next ›
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
