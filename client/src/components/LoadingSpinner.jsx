export default function LoadingSpinner({ label = 'Loading…', size = 'md', light = false }) {
  const sizeClass = size === 'sm' ? 'spinner--sm' : '';
  const lightClass = light ? 'spinner--light' : '';

  return (
    <span className="spinner-wrap" role="status">
      <span className={`spinner ${sizeClass} ${lightClass}`} aria-hidden="true" />
      {label ? <span>{label}</span> : <span className="visually-hidden">Loading</span>}
    </span>
  );
}
