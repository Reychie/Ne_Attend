const express = require('express');
const router = express.Router();
const { getModel } = require('../services/dataStore');
const User = getModel('User');

// GET /api/users - Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      error: 'Failed to fetch users',
      message: error.message
    });
  }
});

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      error: 'Failed to fetch user',
      message: error.message
    });
  }
});

// POST /api/users - Create new user
router.post('/', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      role,
      studentId,
      department,
      course,
      phone,
      schoolYear,
      semester,
      section,
      yearLevel,
      dateOfBirth,
      address,
      guardianName,
      guardianPhone,
      guardianRelation,
      emergencyContact,
      emergencyPhone,
      officeLocation,
      officeHours,
      education,
      experience,
      specialization,
      bio
    } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'firstName, lastName, and email are required'
      });
    }

    const user = new User({
      firstName,
      lastName,
      email,
      role: role || 'student',
      studentId,
      department,
      course,
      phone,
      schoolYear,
      semester,
      section,
      yearLevel,
      dateOfBirth,
      address,
      guardianName,
      guardianPhone,
      guardianRelation,
      emergencyContact,
      emergencyPhone,
      officeLocation,
      officeHours,
      education,
      experience,
      specialization,
      bio
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });

  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      error: 'Failed to create user',
      message: error.message
    });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      role,
      studentId,
      department,
      course,
      phone,
      schoolYear,
      semester,
      section,
      yearLevel,
      dateOfBirth,
      address,
      guardianName,
      guardianPhone,
      guardianRelation,
      emergencyContact,
      emergencyPhone,
      officeLocation,
      officeHours,
      education,
      experience,
      specialization,
      bio
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        firstName,
        lastName,
        email,
        role,
        studentId,
        department,
        course,
        phone,
        schoolYear,
        semester,
        section,
        yearLevel,
        dateOfBirth,
        address,
        guardianName,
        guardianPhone,
        guardianRelation,
        emergencyContact,
        emergencyPhone,
        officeLocation,
        officeHours,
        education,
        experience,
        specialization,
        bio
      },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });

  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      error: 'Failed to update user',
      message: error.message
    });
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      error: 'Failed to delete user',
      message: error.message
    });
  }
});

module.exports = router;
