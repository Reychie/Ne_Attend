const express = require('express');
const router = express.Router();
const { getModel } = require('../services/dataStore');
const Group = getModel('Group');
const User = getModel('User');

// GET /api/groups - Get all groups
router.get('/', async (req, res) => {
  try {
    const groups = await Group.find()
      .populate('instructorId', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: groups
    });

  } catch (error) {
    console.error('Error fetching groups:', error);
    res.status(500).json({
      error: 'Failed to fetch groups',
      message: error.message
    });
  }
});

// GET /api/groups/:id - Get group by ID
router.get('/:id', async (req, res) => {
  try {
    // Validate ObjectId format
    const { id } = req.params;
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid group ID format'
      });
    }

    const group = await Group.findById(id)
      .populate('instructorId', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email');

    if (!group) {
      return res.status(404).json({
        success: false,
        error: 'Group not found'
      });
    }

    res.json({
      success: true,
      data: group
    });

  } catch (error) {
    console.error('Error fetching group:', error);
    res.status(500).json({
      error: 'Failed to fetch group',
      message: error.message
    });
  }
});

// POST /api/groups - Create new group
router.post('/', async (req, res) => {
  try {
    const { 
      groupName, 
      description, 
      instructorId, 
      subjectId,
      timeSchedule,
      day,
      meetingLink,
      section,
      lateRuleTime,
      members 
    } = req.body;

    if (!groupName || !instructorId || !timeSchedule || !day || !meetingLink || !section) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'groupName, instructorId, timeSchedule, day, meetingLink, and section are required'
      });
    }

    // Verify instructor exists
    const instructor = await User.findById(instructorId);
    if (!instructor) {
      return res.status(400).json({
        error: 'Instructor not found'
      });
    }

    // Normalize meetingLink
    const normalizedMeetingLink = String(meetingLink).trim();

    // Check if meeting link already exists
    const existingGroup = await Group.findOne({ meetingLink: normalizedMeetingLink });
    if (existingGroup) {
      return res.status(400).json({
        error: 'Meeting link already exists',
        message: 'Please choose a different meeting link'
      });
    }

    // Resolve members: allow emails and/or userId objects
    let resolvedMembers = [];
    if (Array.isArray(members) && members.length > 0) {
      for (const m of members) {
        let email = null;
        let userId = null;
        if (typeof m === 'string') {
          email = m.trim().toLowerCase();
        } else if (m && typeof m === 'object') {
          if (m.email) email = String(m.email).trim().toLowerCase();
          if (m.userId) userId = String(m.userId);
        }
        if (!userId && email) {
          // find or create user by email (as student by default)
          let user = await User.findOne({ email });
          if (!user) {
            user = await User.create({ firstName: 'Member', lastName: 'User', email, role: 'student', userPassword: '' });
          }
          userId = user._id;
        }
        if (userId) {
          resolvedMembers.push({ userId, status: 'pending' });
        }
      }
    }

    const group = new Group({
      groupName,
      description,
      instructorId,
      subjectId,
      timeSchedule: new Date(timeSchedule),
      day,
      meetingLink: normalizedMeetingLink,
      section,
      lateRuleTime: lateRuleTime || 15,
      members: resolvedMembers
    });

    await group.save();

    // Populate the response
    await group.populate('instructorId', 'firstName lastName email');
    await group.populate('members.userId', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      data: group
    });

  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({
      error: 'Failed to create group',
      message: error.message
    });
  }
});

// PUT /api/groups/:id - Update group
router.put('/:id', async (req, res) => {
  try {
    const { groupName, description, members, timeSchedule, day, meetingLink, section, lateRuleTime } = req.body;

    const updateDoc = {};
    if (typeof groupName === 'string') updateDoc.groupName = groupName;
    if (typeof description === 'string') updateDoc.description = description;
    if (typeof day === 'string') updateDoc.day = day;
    if (typeof section === 'string') updateDoc.section = section;
    if (typeof lateRuleTime !== 'undefined') updateDoc.lateRuleTime = Number(lateRuleTime);
    if (typeof timeSchedule === 'string' || timeSchedule instanceof Date) {
      const ts = new Date(timeSchedule);
      if (!isNaN(ts.getTime())) updateDoc.timeSchedule = ts;
    }
    if (typeof meetingLink === 'string') {
      const normalizedMeetingLink = meetingLink.trim();
      // Ensure uniqueness if changed
      const existingWithLink = await Group.findOne({ meetingLink: normalizedMeetingLink, _id: { $ne: req.params.id } });
      if (existingWithLink) {
        return res.status(400).json({ error: 'Meeting link already exists', message: 'Please choose a different meeting link' });
      }
      updateDoc.meetingLink = normalizedMeetingLink;
    }

    // Resolve members (accept emails or userIds)
    if (Array.isArray(members)) {
      const resolved = [];
      for (const m of members) {
        let email = null;
        let userId = null;
        if (typeof m === 'string') email = m.trim().toLowerCase();
        else if (m && typeof m === 'object') {
          if (m.email) email = String(m.email).trim().toLowerCase();
          if (m.userId) userId = String(m.userId);
        }
        if (!userId && email) {
          let user = await User.findOne({ email });
          if (!user) {
            user = await User.create({ firstName: 'Member', lastName: 'User', email, role: 'student', userPassword: '' });
          }
          userId = user._id;
        }
        if (userId) resolved.push({ userId, status: 'pending' });
      }
      updateDoc.members = resolved;
    }

    const group = await Group.findByIdAndUpdate(
      req.params.id,
      updateDoc,
      { new: true, runValidators: true }
    )
      .populate('instructorId', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email');

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    res.json({ success: true, message: 'Group updated successfully', data: group });

  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({ error: 'Failed to update group', message: error.message });
  }
});

// POST /api/groups/:id/members - Add member to group
router.post('/:id/members', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'userId is required'
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({
        error: 'User not found'
      });
    }

    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    // Check if user is already a member
    const existingMember = group.members.find(
      member => member.userId.toString() === userId
    );

    if (existingMember) {
      return res.status(400).json({
        error: 'User is already a member of this group'
      });
    }

    group.members.push({ userId });
    await group.save();

    await group.populate('members.userId', 'firstName lastName email');

    res.json({
      success: true,
      message: 'Member added successfully',
      data: group
    });

  } catch (error) {
    console.error('Error adding member:', error);
    res.status(500).json({
      error: 'Failed to add member',
      message: error.message
    });
  }
});

// DELETE /api/groups/:id - Delete group
router.delete('/:id', async (req, res) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);

    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    res.json({
      success: true,
      message: 'Group deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({
      error: 'Failed to delete group',
      message: error.message
    });
  }
});

// GET /api/groups/validate/:meetingLink - Validate if user can join meeting
router.get('/validate/:meetingLink', async (req, res) => {
  try {
    const { meetingLink } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'userId is required'
      });
    }

    const group = await Group.findOne({ meetingLink, isActive: true })
      .populate('instructorId', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email');

    if (!group) {
      return res.status(404).json({
        error: 'Group not found',
        message: 'Invalid meeting link or group is inactive'
      });
    }

    // Check if user is a member of this group
    const isMember = group.members.some(member => 
      member.userId._id.toString() === userId && member.status === 'approved'
    );

    // Check if user is the instructor
    const isInstructor = group.instructorId._id.toString() === userId;

    if (!isMember && !isInstructor) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You are not authorized to join this meeting',
        authorized: false
      });
    }

    res.json({
      success: true,
      authorized: true,
      group: {
        id: group._id,
        groupName: group.groupName,
        section: group.section,
        instructor: group.instructorId,
        meetingLink: group.meetingLink,
        timeSchedule: group.timeSchedule,
        day: group.day
      }
    });

  } catch (error) {
    console.error('Error validating group access:', error);
    res.status(500).json({
      error: 'Failed to validate group access',
      message: error.message
    });
  }
});

// POST /api/groups/:id/join-request - Student requests to join group
router.post('/:id/join-request', async (req, res) => {
  try {
    const { userId } = req.body;
    const groupId = req.params.id;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'userId is required'
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({
        error: 'User not found'
      });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    // Check if user is already a member
    const existingMember = group.members.find(
      member => member.userId.toString() === userId
    );

    if (existingMember) {
      return res.status(400).json({
        error: 'User is already a member of this group',
        status: existingMember.status
      });
    }

    // Add user as pending member
    group.members.push({ 
      userId, 
      status: 'pending',
      joinedAt: new Date()
    });
    await group.save();

    await group.populate('members.userId', 'firstName lastName email');

    res.json({
      success: true,
      message: 'Join request submitted successfully',
      data: group
    });

  } catch (error) {
    console.error('Error processing join request:', error);
    res.status(500).json({
      error: 'Failed to process join request',
      message: error.message
    });
  }
});

// PUT /api/groups/:id/members/:memberId/approve - Approve member request
router.put('/:id/members/:memberId/approve', async (req, res) => {
  try {
    const { id: groupId, memberId } = req.params;
    const { status } = req.body; // 'approved' or 'rejected'

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid status',
        message: 'Status must be either "approved" or "rejected"'
      });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    const member = group.members.find(
      m => m.userId.toString() === memberId
    );

    if (!member) {
      return res.status(404).json({
        error: 'Member not found'
      });
    }

    member.status = status;
    await group.save();

    await group.populate('members.userId', 'firstName lastName email');

    res.json({
      success: true,
      message: `Member request ${status} successfully`,
      data: group
    });

  } catch (error) {
    console.error('Error updating member status:', error);
    res.status(500).json({
      error: 'Failed to update member status',
      message: error.message
    });
  }
});

// GET /api/groups/user/:userId - Get groups for a specific user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Find all userIds that share the same email as the target user (handles placeholder user created by invite)
    const targetUser = await User.findById(userId).lean();
    let userIdSet = [userId];
    if (targetUser && targetUser.email) {
      const sameEmailUsers = await User.find({ email: targetUser.email }).select('_id').lean();
      userIdSet = Array.from(new Set([userId, ...sameEmailUsers.map(u => String(u._id))]));
    }

    const groups = await Group.find({
      isActive: true,
      $or: [
        { instructorId: { $in: userIdSet } },
        { members: { $elemMatch: { userId: { $in: userIdSet }, status: { $in: ['approved', 'pending'] } } } }
      ]
    })
    .populate('instructorId', 'firstName lastName email')
    .populate('members.userId', 'firstName lastName email')
    .sort({ createdAt: -1 });

    res.json({ success: true, data: groups });

  } catch (error) {
    console.error('Error fetching user groups:', error);
    res.status(500).json({
      error: 'Failed to fetch user groups',
      message: error.message
    });
  }
});

// POST /api/groups/:id/session-access - Track when student accesses session
router.post('/:id/session-access', async (req, res) => {
  try {
    const { userId } = req.body;
    const groupId = req.params.id;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'userId is required'
      });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    // Find the member and update their last session access
    const member = group.members.find(m => m.userId.toString() === userId);
    if (!member) {
      return res.status(404).json({
        error: 'User is not a member of this group'
      });
    }

    member.lastSessionAccess = new Date();
    member.isRestricted = false; // Remove restriction when they access
    member.restrictionReason = null;
    
    await group.save();

    res.json({
      success: true,
      message: 'Session access recorded',
      data: {
        lastSessionAccess: member.lastSessionAccess,
        isRestricted: member.isRestricted
      }
    });

  } catch (error) {
    console.error('Error recording session access:', error);
    res.status(500).json({
      error: 'Failed to record session access',
      message: error.message
    });
  }
});

// POST /api/groups/:id/check-late-rule - Check and apply late rule restrictions
router.post('/:id/check-late-rule', async (req, res) => {
  try {
    const groupId = req.params.id;
    const { sessionStartTime } = req.body;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    const sessionStart = new Date(sessionStartTime);
    const lateThreshold = new Date(sessionStart.getTime() + (group.lateRuleTime * 60 * 1000));
    const now = new Date();

    let restrictedCount = 0;
    let restrictedMembers = [];

    // Check each member
    for (const member of group.members) {
      if (member.status === 'approved') {
        // If member hasn't accessed the session and it's past the late threshold
        if (!member.lastSessionAccess || member.lastSessionAccess > lateThreshold) {
          if (now > lateThreshold) {
            member.isRestricted = true;
            member.restrictionReason = `Late access - joined after ${group.lateRuleTime} minutes`;
            restrictedCount++;
            restrictedMembers.push({
              userId: member.userId,
              reason: member.restrictionReason
            });
          }
        }
      }
    }

    await group.save();

    res.json({
      success: true,
      message: `Late rule applied. ${restrictedCount} members restricted.`,
      data: {
        restrictedCount,
        restrictedMembers,
        lateThreshold,
        lateRuleTime: group.lateRuleTime
      }
    });

  } catch (error) {
    console.error('Error applying late rule:', error);
    res.status(500).json({
      error: 'Failed to apply late rule',
      message: error.message
    });
  }
});

// PUT /api/groups/:id/members/:memberId/restriction - Update member restriction status
router.put('/:id/members/:memberId/restriction', async (req, res) => {
  try {
    const { id: groupId, memberId } = req.params;
    const { isRestricted, restrictionReason } = req.body;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    const member = group.members.find(m => m.userId.toString() === memberId);
    if (!member) {
      return res.status(404).json({
        error: 'Member not found'
      });
    }

    member.isRestricted = isRestricted;
    member.restrictionReason = restrictionReason || null;

    await group.save();

    res.json({
      success: true,
      message: `Member restriction ${isRestricted ? 'applied' : 'removed'}`,
      data: {
        memberId,
        isRestricted: member.isRestricted,
        restrictionReason: member.restrictionReason
      }
    });

  } catch (error) {
    console.error('Error updating member restriction:', error);
    res.status(500).json({
      error: 'Failed to update member restriction',
      message: error.message
    });
  }
});

// GET /api/groups/:id/restricted-members - Get list of restricted members
router.get('/:id/restricted-members', async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId)
      .populate('members.userId', 'firstName lastName email')
      .select('members');

    if (!group) {
      return res.status(404).json({
        error: 'Group not found'
      });
    }

    const restrictedMembers = group.members.filter(member => 
      member.isRestricted && member.status === 'approved'
    );

    res.json({
      success: true,
      data: restrictedMembers.map(member => ({
        userId: member.userId,
        firstName: member.userId.firstName,
        lastName: member.userId.lastName,
        email: member.userId.email,
        restrictionReason: member.restrictionReason,
        lastSessionAccess: member.lastSessionAccess
      }))
    });

  } catch (error) {
    console.error('Error fetching restricted members:', error);
    res.status(500).json({
      error: 'Failed to fetch restricted members',
      message: error.message
    });
  }
});

module.exports = router;
