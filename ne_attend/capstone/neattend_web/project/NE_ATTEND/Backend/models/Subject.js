const mongoose = require('mongoose');
const { createModelProxy } = require('../db/modelProxy');

const subjectSchema = new mongoose.Schema({
  subjectName: {
    type: String,
    required: true,
    trim: true
  },
  subjectCode: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  description: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  },
  credits: {
    type: Number,
    required: true,
    min: 1,
    max: 6
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
subjectSchema.index({ subjectCode: 1 });
subjectSchema.index({ department: 1 });

const Subject = createModelProxy('Subject', subjectSchema);
Subject.schema = subjectSchema;

module.exports = Subject;
