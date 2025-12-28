const mongoose = require('mongoose');
const { createModelProxy } = require('../db/modelProxy');

const attendanceSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true
  },
  // The instructor account that collected/owns this attendance record
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Snapshot of student full name at time of collection
  studentName: {
    type: String,
    trim: true
  },
  joinTime: {
    type: String
  },
  leaveTime: {
    type: String
  },
  duration: {
    type: Number,
    default: 0 // in minutes
  },
  status: {
    type: String,
    enum: ['present', 'late', 'absent'],
    default: 'absent'
  }
}, {
  timestamps: true
});

// Ensure uniqueness per session, per student, per instructor
attendanceSchema.index({ sessionId: 1, userId: 1, instructorId: 1 }, { unique: true });

const Attendance = createModelProxy('Attendance', attendanceSchema);
Attendance.schema = attendanceSchema;

module.exports = Attendance;
