const express = require('express');
const router = express.Router();
const { getModel } = require('../services/dataStore');
const Announcement = getModel('Announcement');
const User = getModel('User');

// ==================== ANNOUNCEMENTS ====================

// POST /api/announcements - Create announcement
router.post('/announcements', async (req, res) => {
  try {
    const {
      title,
      content,
      instructorId,
      subjectIds,
      groupIds,
      isPinned,
      attachments,
      priority,
      expiresAt,
      targetAudience
    } = req.body;

    if (!title || !content || !instructorId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: title, content, instructorId'
      });
    }

    const announcement = new Announcement({
      title,
      content,
      instructorId,
      subjectIds: subjectIds || [],
      groupIds: groupIds || [],
      isPinned: isPinned || false,
      attachments: attachments || [],
      priority: priority || 'medium',
      expiresAt: expiresAt || null,
      targetAudience: targetAudience || 'all'
    });

    await announcement.save();

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: announcement
    });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create announcement',
      error: error.message
    });
  }
});

// GET /api/announcements/instructor/:id - Get instructor's announcements
router.get('/announcements/instructor/:instructorId', async (req, res) => {
  try {
    const { instructorId } = req.params;
    const { groupId } = req.query;

    const filter = { instructorId };
    if (groupId) {
      filter.groupIds = groupId;
    }

    // Only show non-expired announcements
    filter.$or = [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } }
    ];

    const announcements = await Announcement.find(filter)
      .populate('groupIds', 'groupName section')
      .sort({ isPinned: -1, createdAt: -1 });

    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Error fetching instructor announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements',
      error: error.message
    });
  }
});

// GET /api/announcements/student/:studentId - Get announcements for student
router.get('/announcements/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { groupId } = req.query;

    // Build filter for announcements visible to this student
    const filter = {
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    if (groupId) {
      filter.groupIds = groupId;
    } else {
      // Get all announcements for "all" audience or student's groups
      filter.$and = [
        {
          $or: [
            { targetAudience: 'all' },
            { groupIds: { $exists: true, $ne: [] } }
          ]
        }
      ];
    }

    const announcements = await Announcement.find(filter)
      .populate('instructorId', 'firstName lastName')
      .populate('groupIds', 'groupName section')
      .sort({ isPinned: -1, createdAt: -1 });

    // Add read status for each announcement
    const announcementsWithStatus = announcements.map(announcement => {
      const isRead = announcement.readBy.some(
        read => read.userId.toString() === studentId
      );
      
      return {
        ...announcement.toObject(),
        isRead
      };
    });

    res.json({
      success: true,
      data: announcementsWithStatus
    });
  } catch (error) {
    console.error('Error fetching student announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements',
      error: error.message
    });
  }
});

// GET /api/announcements/:id - Get single announcement
router.get('/announcements/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('instructorId', 'firstName lastName email')
      .populate('groupIds', 'groupName section');

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Error fetching announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcement',
      error: error.message
    });
  }
});

// PUT /api/announcements/:id/read - Mark announcement as read
router.put('/announcements/:id/read', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required'
      });
    }

    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    // Check if already marked as read
    const alreadyRead = announcement.readBy.some(
      read => read.userId.toString() === userId
    );

    if (!alreadyRead) {
      announcement.readBy.push({
        userId,
        readAt: new Date()
      });
      await announcement.save();
    }

    res.json({
      success: true,
      message: 'Announcement marked as read'
    });
  } catch (error) {
    console.error('Error marking announcement as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark announcement as read',
      error: error.message
    });
  }
});

// PUT /api/announcements/:id - Update announcement
router.put('/announcements/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      message: 'Announcement updated successfully',
      data: announcement
    });
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update announcement',
      error: error.message
    });
  }
});

// DELETE /api/announcements/:id - Delete announcement
router.delete('/announcements/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete announcement',
      error: error.message
    });
  }
});

module.exports = router;

