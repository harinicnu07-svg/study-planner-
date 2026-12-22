const mongoose = require('mongoose');
const StudySession = require('../models/StudySession');
const {
  getLocalDateKey,
  parseStudyDate,
  getUtcDayBounds,
  isValidReminderTime,
  calculateDailySummary,
} = require('../utils/dateUtils');

const VALID_STATUSES = ['Pending', 'Completed'];

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function validateSessionPayload(body, { partial = false } = {}) {
  const data = {};
  const errors = {};

  if (!partial || body?.subject !== undefined) {
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
    if (!subject) {
      errors.subject = 'Subject is required.';
    } else if (subject.length > 100) {
      errors.subject = 'Subject cannot exceed 100 characters.';
    } else {
      data.subject = subject;
    }
  }

  if (!partial || body?.topic !== undefined) {
    const topic = typeof body?.topic === 'string' ? body.topic.trim() : '';
    if (!topic) {
      errors.topic = 'Topic is required.';
    } else if (topic.length > 160) {
      errors.topic = 'Topic cannot exceed 160 characters.';
    } else {
      data.topic = topic;
    }
  }

  if (!partial || body?.studyDate !== undefined) {
    const parsedDate = parseStudyDate(body?.studyDate);
    if (!parsedDate) {
      errors.studyDate = 'Please provide a valid study date in YYYY-MM-DD format.';
    } else {
      data.studyDate = parsedDate.date;
    }
  }

  if (!partial || body?.duration !== undefined) {
    const durationNum =
      typeof body?.duration === 'number'
        ? body.duration
        : typeof body?.duration === 'string' && body.duration.trim() !== ''
          ? Number(body.duration)
          : Number.NaN;

    if (!Number.isFinite(durationNum) || durationNum <= 0) {
      errors.duration = 'Duration must be a number greater than zero minutes.';
    } else if (durationNum > 1440) {
      errors.duration = 'Duration cannot exceed 1440 minutes (24 hours).';
    } else {
      data.duration = Math.round(durationNum);
    }
  }

  if (!partial || body?.reminderTime !== undefined) {
    const reminderTime = typeof body?.reminderTime === 'string' ? body.reminderTime.trim() : '';
    if (!isValidReminderTime(reminderTime)) {
      errors.reminderTime = 'Reminder time must be in valid 24-hour HH:mm format.';
    } else {
      data.reminderTime = reminderTime;
    }
  }

  if (body?.status !== undefined) {
    const status = typeof body.status === 'string' ? body.status.trim() : '';
    if (!VALID_STATUSES.includes(status)) {
      errors.status = 'Status must be either Pending or Completed.';
    } else {
      data.status = status;
    }
  } else if (!partial) {
    data.status = 'Pending';
  }

  return { data, errors };
}

/**
 * @route   POST /api/sessions
 * @access  Private
 */
async function createSession(req, res, next) {
  try {
    const { data, errors } = validateSessionPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: Object.values(errors)[0],
        errors,
      });
    }

    const session = await StudySession.create({
      ...data,
      user: req.user._id,
    });

    return res.status(201).json({
      message: 'Study session created successfully.',
      session,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   GET /api/sessions
 * @access  Private
 */
async function getSessions(req, res, next) {
  try {
    const filter = { user: req.user._id };

    if (req.query.status) {
      const statusParam = String(req.query.status).trim();
      if (!VALID_STATUSES.includes(statusParam)) {
        return res.status(400).json({
          message: 'Status filter must be either Pending or Completed.',
        });
      }
      filter.status = statusParam;
    }

    if (req.query.date) {
      const bounds = getUtcDayBounds(String(req.query.date));
      if (!bounds) {
        return res.status(400).json({
          message: 'Date filter must be a valid YYYY-MM-DD date.',
        });
      }
      filter.studyDate = { $gte: bounds.start, $lte: bounds.end };
    }

    if (req.query.search && String(req.query.search).trim()) {
      const term = String(req.query.search).trim().slice(0, 100);
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ subject: regex }, { topic: regex }];
    }

    const sessions = await StudySession.find(filter).sort({ studyDate: 1, reminderTime: 1, createdAt: -1 });

    return res.status(200).json({
      count: sessions.length,
      sessions,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   GET /api/sessions/today
 * @access  Private
 */
async function getTodaySessions(req, res, next) {
  try {
    const requestedDate = req.query.date ? String(req.query.date).trim() : getLocalDateKey(new Date());
    const bounds = getUtcDayBounds(requestedDate);

    if (!bounds) {
      return res.status(400).json({
        message: 'Query date must be a valid YYYY-MM-DD date.',
      });
    }

    const sessions = await StudySession.find({
      user: req.user._id,
      studyDate: { $gte: bounds.start, $lte: bounds.end },
    }).sort({ reminderTime: 1, createdAt: 1 });

    const summary = calculateDailySummary(sessions, bounds.dateKey);

    return res.status(200).json({
      date: bounds.dateKey,
      summary,
      count: sessions.length,
      sessions,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   GET /api/sessions/:id
 * @access  Private
 */
async function getSessionById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid study session ID format.' });
    }

    const session = await StudySession.findOne({ _id: id, user: req.user._id });
    if (!session) {
      return res.status(404).json({ message: 'Study session not found.' });
    }

    return res.status(200).json({ session });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   PUT /api/sessions/:id
 * @access  Private
 */
async function updateSession(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid study session ID format.' });
    }

    const { data, errors } = validateSessionPayload(req.body, { partial: false });
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: Object.values(errors)[0],
        errors,
      });
    }

    const session = await StudySession.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: data },
      { returnDocument: 'after', runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ message: 'Study session not found.' });
    }

    return res.status(200).json({
      message: 'Study session updated successfully.',
      session,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   PATCH /api/sessions/:id/status
 * @access  Private
 */
async function updateSessionStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid study session ID format.' });
    }

    const status = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Status must be either Pending or Completed.',
        errors: { status: 'Status must be either Pending or Completed.' },
      });
    }

    const session = await StudySession.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: { status } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ message: 'Study session not found.' });
    }

    return res.status(200).json({
      message: `Session marked as ${status}.`,
      session,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * @route   DELETE /api/sessions/:id
 * @access  Private
 */
async function deleteSession(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid study session ID format.' });
    }

    const deleted = await StudySession.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Study session not found.' });
    }

    return res.status(200).json({
      message: 'Study session deleted successfully.',
      deletedId: deleted._id.toString(),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createSession,
  getSessions,
  getTodaySessions,
  getSessionById,
  updateSession,
  updateSessionStatus,
  deleteSession,
};
