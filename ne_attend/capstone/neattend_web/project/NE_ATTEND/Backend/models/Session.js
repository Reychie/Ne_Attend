const mongoose = require('mongoose');
const { createModelProxy } = require('../db/modelProxy');

const sessionSchema = new mongoose.Schema({
  sessionId: {
  type: String,
  required: true,
  unique: true,
  trim: true,
  default: () => `sess_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
  },
  groupId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Group',
  required: false
  },
  // Normalized calendar day of the session (00:00:00 of that day)
  sessionDate: {
    type: Date,
    required: false
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  meetCode: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'active', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  attendanceCount: {
    type: Number,
    default: 0
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for faster queries
sessionSchema.index({ groupId: 1 });
sessionSchema.index({ startTime: 1 });
sessionSchema.index({ meetCode: 1 });
sessionSchema.index({ sessionDate: 1 });

const Session = createModelProxy('Session', sessionSchema);
Session.schema = sessionSchema;

module.exports = Session;

