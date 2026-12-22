import { AlertCircleIcon, BellIcon, CheckCircleIcon, ClockIcon } from './Icons';

export function ReminderBadge({ reminder }) {
  if (!reminder) return null;

  let icon = <ClockIcon size={13} />;
  if (reminder.key === 'COMPLETED') {
    icon = <CheckCircleIcon size={13} />;
  } else if (reminder.key === 'DUE_NOW') {
    icon = <span className="pulse-dot" aria-hidden="true" />;
  } else if (reminder.key === 'OVERDUE') {
    icon = <AlertCircleIcon size={13} />;
  } else if (reminder.key === 'UPCOMING') {
    icon = <BellIcon size={13} />;
  }

  return (
    <span className={`badge badge--${reminder.variant}`} title={reminder.description}>
      {icon}
      <span>{reminder.label}</span>
    </span>
  );
}

export function SessionStatusBadge({ status }) {
  const isCompleted = status === 'Completed';
  return (
    <span className={`badge ${isCompleted ? 'badge--completed' : 'badge--pending'}`}>
      {isCompleted ? <CheckCircleIcon size={13} /> : <ClockIcon size={13} />}
      <span>{isCompleted ? 'Completed' : 'Pending'}</span>
    </span>
  );
}
