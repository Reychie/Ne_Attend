const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { createModelProxy } = require('../db/modelProxy');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  userPassword: {
    type: String,
    required: false
  },
  role: {
    type: String,
    enum: ['student', 'instructor', 'admin'],
    default: 'student'
  },
  studentId: {
    type: String,
    unique: true,
    sparse: true
  },
  schoolYear: {
    type: String,
    trim: true
  },
  semester: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    trim: true
  },
  course: {
    type: String,
    trim: true
  },
  profilePhotoUrl: {
    type: String,
    default: null
  },
  phone: {
    type: String,
    trim: true
  },
  // Student-specific fields
  section: {
    type: String,
    trim: true
  },
  yearLevel: {
    type: String,
    trim: true
  },
  dateOfBirth: {
    type: Date
  },
  address: {
    type: String,
    trim: true
  },
  guardianName: {
    type: String,
    trim: true
  },
  guardianPhone: {
    type: String,
    trim: true
  },
  guardianRelation: {
    type: String,
    trim: true
  },
  emergencyContact: {
    type: String,
    trim: true
  },
  emergencyPhone: {
    type: String,
    trim: true
  },
  // Instructor/Admin-specific fields
  officeLocation: {
    type: String,
    trim: true
  },
  officeHours: {
    type: String,
    trim: true
  },
  education: {
    type: String,
    trim: true
  },
  experience: {
    type: String,
    trim: true
  },
  specialization: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Hash password if modified
userSchema.pre('save', async function(next) {
  // Store password as provided (no hashing). Security risk: not recommended.
  return next();
});

// Compare password helper
userSchema.methods.comparePassword = function(candidatePassword) {
  if (!this.userPassword) return Promise.resolve(false);
  return Promise.resolve(this.userPassword === candidatePassword);
};

// Ensure virtual fields are serialized
userSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.userPassword;
    return ret;
  }
});

const User = createModelProxy('User', userSchema);
User.schema = userSchema;

module.exports = User;
