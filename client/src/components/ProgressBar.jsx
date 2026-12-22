export default function ProgressBar({ value = 0, max = 100, label, variant = '' }) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, Number(value) || 0));
  const variantClass = variant ? `progress-bar--${variant}` : '';

  return (
    <progress
      className={`progress-bar ${variantClass}`}
      value={clamped}
      max={safeMax}
      aria-label={label}
    />
  );
}
