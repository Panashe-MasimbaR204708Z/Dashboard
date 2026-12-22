import './Spinner.css';

export default function Spinner() {
  return (
    <div className="spinner-overlay">
      <div className="spinner-wrap">
        <div className="spinner" />
        <p className="spinner-text">Loading dashboard…</p>
      </div>
    </div>
  );
}
