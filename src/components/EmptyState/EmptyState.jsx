import './EmptyState.css';

export default function EmptyState({ title = 'No results', message = 'Try adjusting your filters.' }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
      </div>
      <p className="empty-title">{title}</p>
      <p className="empty-message">{message}</p>
    </div>
  );
}
