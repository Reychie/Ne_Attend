const express = require('express');
const router = express.Router();
const { getModel } = require('../services/dataStore');
const Attendance = getModel('Attendance');
const Session = getModel('Session');
const User = getModel('User');
const { requireAuth } = require('../middleware/auth');

// Parse a date coming from the extension (usually dd/mm/yyyy) into a start-of-day Date
function parseSessionDay(dateInput) {
  if (dateInput instanceof Date && !isNaN(dateInput)) {
    const d = new Date(dateInput);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  if (typeof dateInput === 'string') {
    const parts = dateInput.split(/[\/\-]/).map((p) => p.trim());
    if (parts.length >= 3) {
      // Assume dd/mm/yyyy from extension
      let [dd, mm, yyyy] = parts;
      if (yyyy && yyyy.length === 2) {
        yyyy = `20${yyyy}`;
      }
      const iso = `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}T00:00:00.000Z`;
      const dt = new Date(iso);
      if (!isNaN(dt)) return dt;
    }
    const fallback = new Date(dateInput);
    if (!isNaN(fallback)) {
      fallback.setHours(0, 0, 0, 0);
      return fallback;
    }
  }
  // Last resort: today start
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function deriveParticipantStatus(participant = {}) {
  if (participant.rawStatus) {
    return String(participant.rawStatus).trim().toLowerCase();
  }
  if (participant.status) {
    return String(participant.status).trim().toLowerCase();
  }
  if (participant.leaveTime || participant.leaveTimeIso || participant.timeOut) {
    return 'left';
  }
  if (typeof participant.attendedDuration === 'number' && participant.attendedDuration < 60) {
    return 'late';
  }
  return 'present';
}

function formatStatusLabel(rawStatus) {
  switch ((rawStatus || '').toLowerCase()) {
    case 'left':
    case 'left meeting':
      return 'Left Meeting';
    case 'late':
      return 'Late';
    case 'joined':
    case 'just joined':
      return 'Just Joined';
    case 'present':
    default:
      return 'Present';
  }
}

function parseHms(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const [h = '0', m = '0', s = '0'] = timeStr.split(':');
  const hours = parseInt(h, 10);
  const minutes = parseInt(m, 10);
  const seconds = parseInt(s, 10);
  if ([hours, minutes, seconds].some((val) => Number.isNaN(val))) return null;
  return { hours, minutes, seconds };
}

function toIsoWithBase(timeValue, baseDate) {
  if (!timeValue) return null;
  const direct = new Date(timeValue);
  if (!Number.isNaN(direct.getTime())) {
    return direct;
  }
  const parsed = parseHms(timeValue);
  if (!parsed) return null;
  const base = baseDate ? new Date(baseDate) : new Date();
  if (Number.isNaN(base.getTime())) return null;
  base.setHours(parsed.hours, parsed.minutes, parsed.seconds, 0);
  return base;
}

function formatHmsFromDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const pad = (val) => String(val).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

// POST /api/attendance - Receive attendance data from extension
router.post('/', async (req, res) => {
  try {
    const { meetCode, date, startTime, stopTime, participants, groupId } = req.body;

    if (!meetCode || !date || !participants) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'meetCode, date, and participants are required'
      });
    }

    // Normalize session date (extension sends dd/mm/yyyy)
    const sessionDate = parseSessionDay(date);

    // Create or find session
    let session = await Session.findOne({ meetCode, sessionDate });
    
    // Parse start/end time strings like "4:40:55" into Date on the sessionDate
    function mergeTime(baseDate, timeStr) {
      if (!timeStr) return null;
      const [h='0', m='0', s='0'] = String(timeStr).split(':');
      const d = new Date(baseDate);
      d.setHours(parseInt(h,10)||0, parseInt(m,10)||0, parseInt(s,10)||0, 0);
      return d;
    }

    if (!session) {
      session = new Session({
        meetCode,
        sessionDate,
        startTime: mergeTime(sessionDate, startTime) || sessionDate,
        endTime: mergeTime(sessionDate, stopTime) || sessionDate,
        groupId: groupId || undefined,
        // ensure sessionId string exists (model also has default)
        sessionId: `sess_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
      });
      await session.save();
    } else {
      // Backfill missing fields if needed
      const needsUpdate = (!session.startTime || !session.endTime) || (!session.sessionDate);
      if (needsUpdate) {
        session.sessionDate = session.sessionDate || sessionDate;
        session.startTime = session.startTime || mergeTime(sessionDate, startTime) || sessionDate;
        session.endTime = session.endTime || mergeTime(sessionDate, stopTime) || sessionDate;
        if (groupId && !session.groupId) session.groupId = groupId;
        await session.save();
      }
    }

    // Process each participant
    const attendanceRecords = [];
    const emittedRows = [];
    
    for (const participant of participants) {
      const participantName = (participant.name || '').trim() || 'Unknown';
      const nameParts = participantName.split(/\s+/);
      const [firstName = 'Unknown', ...restName] = nameParts;
      const lastName = restName.join(' ') || 'User';

      // Find or create user
      let user = await User.findOne({
        firstName: { $regex: new RegExp(`^${firstName}`, 'i') },
        lastName: { $regex: new RegExp(`^${lastName}`, 'i') },
      });

      if (!user) {
        user = new User({
          firstName,
          lastName,
          email: `${firstName.toLowerCase()}_${Date.now()}@example.com`,
          role: 'student',
        });
        await user.save();
      }

      const joinDate =
        toIsoWithBase(
          participant.joinTimeIso || participant.timeIn || participant.joinTime,
          sessionDate,
        ) || null;
      const leaveDate =
        toIsoWithBase(
          participant.leaveTimeIso || participant.timeOut || participant.leaveTime,
          sessionDate,
        ) || null;

      const joinTime = participant.timeIn || participant.joinTime || formatHmsFromDate(joinDate);
      const leaveTime = participant.timeOut || participant.leaveTime || formatHmsFromDate(leaveDate);
      const durationSeconds =
        typeof participant.attendedDuration === 'number' && !Number.isNaN(participant.attendedDuration)
          ? participant.attendedDuration
          : 0;

      const rawStatus = deriveParticipantStatus(participant);
      const statusLabel = formatStatusLabel(rawStatus);

      // Create or update attendance record
      const attendanceData = {
        sessionId: session._id,
        userId: user._id,
        joinTime: joinTime || null,
        leaveTime: leaveTime || null,
        duration: durationSeconds,
        status: rawStatus === 'late' ? 'late' : rawStatus === 'left' ? 'present' : 'present',
      };

      const attendance = await Attendance.findOneAndUpdate(
        { sessionId: session._id, userId: user._id },
        attendanceData,
        { upsert: true, new: true },
      );

      attendanceRecords.push(attendance);
      emittedRows.push({
        userId: user._id,
        userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || participantName,
        studentId: user.studentId || null,
        durationSeconds,
        joinTime: attendance.joinTime || joinTime,
        joinTimeIso: joinDate ? joinDate.toISOString() : participant.joinTimeIso || null,
        leaveTime: attendance.leaveTime || leaveTime,
        leaveTimeIso: leaveDate ? leaveDate.toISOString() : participant.leaveTimeIso || null,
        status: statusLabel,
        rawStatus,
        meetCode,
        sessionDate: session.sessionDate ? session.sessionDate.toISOString() : sessionDate.toISOString(),
      });
    }

    // Emit realtime update
    try {
      const io = req.app.get('io');
      if (io) {
        io.emit('attendance:update', {
          type: 'attendance_saved',
          sessionId: session._id,
          attendance: emittedRows,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (e) {}

    res.json({
      success: true,
      message: 'Attendance data saved successfully',
      sessionId: session._id,
      attendanceCount: attendanceRecords.length,
      attendance: emittedRows,
    });

  } catch (error) {
    console.error('Error saving attendance:', error);
    res.status(500).json({
      error: 'Failed to save attendance data',
      message: error.message
    });
  }
});

// GET /api/attendance/summary/:groupId - Get attendance summary for a group (role-aware)
router.get('/summary/:groupId', requireAuth, async (req, res) => {
  try {
    const { groupId } = req.params;

    const pipeline = [
      {
        $lookup: {
          from: 'sessions',
          localField: 'sessionId',
          foreignField: '_id',
          as: 'session'
        }
      },
      { $unwind: '$session' },
      ...(groupId ? [{
        $match: { 'session.groupId': groupId }
      }] : []),
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
    ];

    if (req.auth?.role === 'instructor') {
      const mongoose = require('mongoose');
      pipeline.unshift({ $match: { instructorId: mongoose.Types.ObjectId(req.auth.userId) } });
    }

    const summary = await Attendance.aggregate(pipeline.concat([{
        $group: {
          _id: '$userId',
          firstName: { $first: '$user.firstName' },
          lastName: { $first: '$user.lastName' },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          lateCount: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
          },
          absentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
          },
          totalSessions: { $sum: 1 }
        }
      }, {
        $project: {
          _id: 1,
          fullName: { $concat: ['$firstName', ' ', '$lastName'] },
          presentCount: 1,
          lateCount: 1,
          absentCount: 1,
          totalSessions: 1,
          attendanceRate: {
            $multiply: [
              { $divide: ['$presentCount', '$totalSessions'] },
              100
            ]
          }
        }
      }]));

    res.json({
      success: true,
      data: summary
    });

  } catch (error) {
    console.error('Error fetching attendance summary:', error);
    res.status(500).json({
      error: 'Failed to fetch attendance summary',
      message: error.message
    });
  }
});

// GET /api/attendance/sessions - Get all sessions
router.get('/sessions', async (req, res) => {
  try {
    const sessions = await Session.find()
      .populate('groupId', 'groupName')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      data: sessions
    });

  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({
      error: 'Failed to fetch sessions',
      message: error.message
    });
  }
});

// GET /api/attendance/recent - Latest attendance records (role-aware)
router.get('/recent', requireAuth, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '50', 10), 200);

    const query = {};
    if (req.auth?.role === 'instructor') {
      query.instructorId = req.auth.userId;
    }

    const recentRecords = await Attendance.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('userId', 'firstName lastName studentId email')
      .populate('sessionId', 'meetCode groupId sessionDate startTime endTime')
      .lean();

    const normalized = recentRecords.map((record) => {
      const user = record.userId || {};
      const session = record.sessionId || {};
      const sessionDate = session.sessionDate ? new Date(session.sessionDate) : null;
      const joinDate = toIsoWithBase(record.joinTime, sessionDate || record.createdAt);
      const leaveDate = toIsoWithBase(record.leaveTime, sessionDate || record.updatedAt || record.createdAt);

      const rawStatus = record.status || 'present';
      const status = formatStatusLabel(rawStatus);

      return {
        attendanceId: record._id,
        userId: user._id || null,
        studentId: user.studentId || null,
        participantName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown',
        meetCode: session.meetCode || null,
        groupId: session.groupId || null,
        sessionDate: sessionDate ? sessionDate.toISOString() : null,
        joinTime: record.joinTime || (joinDate ? formatHmsFromDate(joinDate) : null),
        joinTimeIso: joinDate ? joinDate.toISOString() : null,
        leaveTime: record.leaveTime || (leaveDate ? formatHmsFromDate(leaveDate) : null),
        leaveTimeIso: leaveDate ? leaveDate.toISOString() : null,
        durationSeconds: typeof record.duration === 'number' ? record.duration : 0,
        status,
        rawStatus,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      };
    });

    res.json({ success: true, data: normalized });
  } catch (error) {
    console.error('Error fetching recent attendance:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch recent attendance', message: error.message });
  }
});

// PUT /api/attendance/:id/status - Update attendance status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['Present', 'Absent', 'Late'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be Present, Absent, or Late'
      });
    }

    const attendance = await Attendance.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('userId', 'firstName lastName email studentId')
     .populate('sessionId', 'meetCode date startTime stopTime');

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    res.json({
      success: true,
      message: 'Attendance status updated successfully',
      data: attendance
    });
  } catch (error) {
    console.error('Error updating attendance status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update attendance status',
      message: error.message
    });
  }
});

module.exports = router;
