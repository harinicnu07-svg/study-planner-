export default function ProgressRing({ value = 0, label = 'Today', size = 136 }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const display = Number.isInteger(clamped) ? `${clamped}%` : `${clamped.toFixed(1)}%`;

  return (
    <div className="progress-ring-wrapper">
      <progress
        className="progress-ring"
        value={clamped}
        max={100}
        aria-label={`${label} completion progress`}
        aria-valuetext={`${display} completed`}
        style={{
          '--progress-value': clamped,
          '--ring-size': `${size}px`,
        }}
      />
      <div className="progress-ring-content" aria-hidden="true">
        <span className="progress-ring-percent">{display}</span>
        <span className="progress-ring-label">{label}</span>
      </div>
    </div>
  );
}
