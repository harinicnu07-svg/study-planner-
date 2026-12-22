import { Link } from 'react-router-dom';
import {
  classifyReminder,
  formatDisplayDate,
  formatMinutes,
  formatTime12Hour,
  getSessionDateKey,
} from '../utils/dateUtils';
import {
  BellIcon,
  CalendarIcon,
  CheckCircleIcon,
  EditIcon,
  TimerIcon,
  TrashIcon,
  UndoIcon,
} from './Icons';
import { ReminderBadge, SessionStatusBadge } from './StatusBadge';

export default function SessionCard({
  session,
  now,
  onToggleStatus,
  onRequestDelete,
  isUpdating = false,
  showDate = true,
}) {
  const reminder = classifyReminder(session, now);
  const dateKey = getSessionDateKey(session);
  const isCompleted = session.status === 'Completed';
  const nextStatus = isCompleted ? 'Pending' : 'Completed';

  return (
    <li className={`session-card session-card--${reminder.variant}`}>
      <div className="session-main">
        <div className="session-title-row">
          <span className="session-subject">{session.subject}</span>
          <ReminderBadge reminder={reminder} />
          {!isCompleted ? <SessionStatusBadge status={session.status} /> : null}
        </div>

        <h3 className="session-topic">{session.topic}</h3>

        <div className="session-meta-row">
          {showDate ? (
            <span className="session-meta-item">
              <CalendarIcon size={14} />
              <span>{formatDisplayDate(dateKey)}</span>
            </span>
          ) : null}
          <span className="session-meta-item mono-num">
            <BellIcon size={14} />
            <span>{formatTime12Hour(session.reminderTime)}</span>
          </span>
          <span className="session-meta-item mono-num">
            <TimerIcon size={14} />
            <span>{formatMinutes(session.duration)}</span>
          </span>
        </div>
      </div>

      <div className="session-actions">
        <button
          type="button"
          className={`btn btn--sm ${isCompleted ? 'btn--warning' : 'btn--success'}`}
          disabled={isUpdating}
          onClick={() => onToggleStatus(session, nextStatus)}
          aria-label={
            isCompleted
              ? `Mark ${session.topic} back as pending`
              : `Mark ${session.topic} as completed`
          }
        >
          {isCompleted ? <UndoIcon size={14} /> : <CheckCircleIcon size={14} />}
          <span>{isUpdating ? 'Saving…' : isCompleted ? 'Mark Pending' : 'Mark Complete'}</span>
        </button>

        <Link
          to={`/sessions/${session.id}/edit`}
          className="btn btn--sm btn--secondary"
          aria-label={`Edit ${session.topic}`}
        >
          <EditIcon size={14} />
          <span>Edit</span>
        </Link>

        <button
          type="button"
          className="btn btn--sm btn--danger-ghost"
          disabled={isUpdating}
          onClick={() => onRequestDelete(session)}
          aria-label={`Delete ${session.topic}`}
        >
          <TrashIcon size={14} />
          <span>Delete</span>
        </button>
      </div>
    </li>
  );
}
