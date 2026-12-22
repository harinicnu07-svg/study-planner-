export default function StatCard({ label, value, meta, icon, variant = '' }) {
  const variantClass = variant ? `stat-card--${variant}` : '';

  return (
    <article className={`stat-card ${variantClass}`}>
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="stat-value">{value}</p>
      {meta ? <p className="stat-meta">{meta}</p> : null}
    </article>
  );
}
