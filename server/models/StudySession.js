const mongoose = require('mongoose');
const { TIME_REGEX, formatDateKeyFromStored } = require('../utils/dateUtils');

const studySessionSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      minlength: [1, 'Subject cannot be empty'],
      maxlength: [100, 'Subject cannot exceed 100 characters'],
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      minlength: [1, 'Topic cannot be empty'],
      maxlength: [160, 'Topic cannot exceed 160 characters'],
    },
    studyDate: {
      type: Date,
      required: [true, 'Study date is required'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be greater than zero'],
      max: [1440, 'Duration cannot exceed 1440 minutes (24 hours)'],
      validate: {
        validator(val) {
          return typeof val === 'number' && Number.isFinite(val) && val > 0;
        },
        message: 'Duration must be a valid number greater than zero',
      },
    },
    reminderTime: {
      type: String,
      required: [true, 'Reminder time is required'],
      trim: true,
      match: [TIME_REGEX, 'Reminder time must be in 24-hour HH:mm format'],
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['Pending', 'Completed'],
        message: 'Status must be either Pending or Completed',
      },
      default: 'Pending',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Session owner is required'],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.dateKey = formatDateKeyFromStored(ret.studyDate);
        ret.user = ret.user ? ret.user.toString() : undefined;
        delete ret.__v;
        return ret;
      },
    },
  }
);

studySessionSchema.index({ user: 1, studyDate: 1, reminderTime: 1 });

module.exports = mongoose.model('StudySession', studySessionSchema);
