const mongoose = require('mongoose');
const { createModelProxy } = require('../db/modelProxy');

const groupSchema = new mongoose.Schema({
  groupName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: false
  },
  timeSchedule: {
    type: Date,
    required: true
  },
  timeScheduleLocal: {
    type: String, // e.g., '07:30 PM' local clock time for readability in DB
    required: false,
    trim: true
  },
  day: {
    type: String,
    required: true,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  },
  meetingLink: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  section: {
    type: String,
    required: true,
    trim: true
  },
  lateRuleTime: {
    type: Number,
    default: 15, // minutes
    min: 5,
    max: 60
  },
  members: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    lastSessionAccess: {
      type: Date,
      default: null
    },
    isRestricted: {
      type: Boolean,
      default: false
    },
    restrictionReason: {
      type: String,
      default: null
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
// Note: meetingLink already has an index due to unique: true
groupSchema.index({ instructorId: 1 });
groupSchema.index({ 'members.userId': 1 });

const Group = createModelProxy('Group', groupSchema);
Group.schema = groupSchema;

module.exports = Group;
