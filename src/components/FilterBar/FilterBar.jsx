import './FilterBar.css';

export default function FilterBar({ filters, onFiltersChange, categories }) {
  function handleDate(field, value) {
    onFiltersChange({ ...filters, [field]: value });
  }

  function toggleCategory(cat) {
    const current = filters.categories;
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    onFiltersChange({ ...filters, categories: next });
  }

  function clearAll() {
    onFiltersChange({ startDate: '', endDate: '', categories: [] });
  }

  const hasFilters =
    filters.startDate || filters.endDate || filters.categories.length > 0;

  return (
    <div className="filter-bar card">
      <div className="filter-bar-inner">
        {/* Date range */}
        <div className="filter-group">
          <label className="filter-label">From</label>
          <input
            type="date"
            className="input"
            value={filters.startDate}
            onChange={(e) => handleDate('startDate', e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label className="filter-label">To</label>
          <input
            type="date"
            className="input"
            value={filters.endDate}
            onChange={(e) => handleDate('endDate', e.target.value)}
          />
        </div>

        {/* Category chips */}
        <div className="filter-group filter-group-cats">
          <label className="filter-label">Categories</label>
          <div className="cat-chips">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`cat-chip${filters.categories.includes(cat) ? ' active' : ''}`}
                onClick={() => toggleCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Clear */}
        {hasFilters && (
          <button className="btn btn-outline filter-clear" onClick={clearAll}>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
