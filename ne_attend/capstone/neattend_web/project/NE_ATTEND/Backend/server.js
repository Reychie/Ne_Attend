const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();
const {
  getStatus,
  connectivity,
  getCloudConnection,
  getLocalConnection,
  isCloudOnline,
} = require('./db/connectionManager');
const { startSyncWorker } = require('./services/syncWorker');
const { getModel } = require('./services/dataStore');

const User = getModel('User');

const PARTICIPANT_CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const participantIdentityCache = new Map();

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function deriveRawStatus(participant = {}) {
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
  if (participant.isLive === false) {
    return 'left';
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
  const parts = timeStr.split(':').map(Number);
  if (!parts.length || parts.some((n) => Number.isNaN(n))) return null;
  const [h = 0, m = 0, s = 0] = parts;
  return { h, m, s };
}

function toIsoWithBase(timeValue, baseDate) {
  if (!timeValue) return null;

  const tryDate = new Date(timeValue);
  if (!Number.isNaN(tryDate.getTime())) {
    return tryDate;
  }

  const parsed = parseHms(timeValue);
  if (!parsed) return null;

  const base = baseDate ? new Date(baseDate) : new Date();
  if (Number.isNaN(base.getTime())) {
    return null;
  }
  base.setHours(parsed.h || 0, parsed.m || 0, parsed.s || 0, 0);
  return base;
}

function formatHmsFromDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const pad = (val) => String(val).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

async function resolveParticipantIdentity(name) {
  const key = (name || '').trim().toLowerCase();
  if (!key) {
    return { displayName: 'Unknown' };
  }

  const cached = participantIdentityCache.get(key);
  if (cached && Date.now() - cached.cachedAt < PARTICIPANT_CACHE_TTL) {
    return cached;
  }

  const nameParts = key.split(/\s+/).filter(Boolean);
  const [first = '', ...rest] = nameParts;
  const last = rest.join(' ');

  const query = {};
  if (first) {
    query.firstName = { $regex: new RegExp(`^${escapeRegex(first)}`, 'i') };
  }
  if (last) {
    query.lastName = { $regex: new RegExp(`^${escapeRegex(last)}`, 'i') };
  }

  let user = null;
  if (Object.keys(query).length) {
    user = await User.findOne(query)
      .select('_id firstName lastName studentId')
      .lean()
      .catch(() => null);
  }

  if (!user && first) {
    user = await User.findOne({
      $or: [
        { firstName: { $regex: new RegExp(`^${escapeRegex(first)}`, 'i') } },
        { lastName: { $regex: new RegExp(`^${escapeRegex(first)}`, 'i') } },
        { studentId: { $regex: new RegExp(`^${escapeRegex(first)}`, 'i') } },
      ],
    })
      .select('_id firstName lastName studentId')
      .lean()
      .catch(() => null);
  }

  const identity = user
    ? {
        userId: String(user._id),
        studentId: user.studentId || null,
        displayName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || name,
      }
    : { displayName: name };

  participantIdentityCache.set(key, { ...identity, cachedAt: Date.now() });
  return identity;
}

async function normalizeParticipant(participant = {}, options = {}) {
  const timestamp = options.timestamp ? new Date(options.timestamp) : new Date();
  const sessionDateBase = options.sessionDate ? new Date(options.sessionDate) : new Date(timestamp);
  sessionDateBase.setHours(0, 0, 0, 0);

  const identity = await resolveParticipantIdentity(participant.name);

  const joinDate =
    toIsoWithBase(
      participant.joinTimeIso || participant.timeIn || participant.joinTime,
      sessionDateBase,
    ) || null;
  const leaveDate =
    toIsoWithBase(
      participant.leaveTimeIso || participant.timeOut || participant.leaveTime,
      sessionDateBase,
    ) || null;

  const joinTime = participant.timeIn || participant.joinTime || formatHmsFromDate(joinDate);
  const leaveTime = participant.timeOut || participant.leaveTime || formatHmsFromDate(leaveDate);

  const rawStatus = deriveRawStatus(participant);
  const statusLabel = formatStatusLabel(rawStatus);

  const durationSeconds =
    typeof participant.attendedDuration === 'number' && !Number.isNaN(participant.attendedDuration)
      ? participant.attendedDuration
      : 0;

  return {
    meetCode: options.meetCode || participant.meetCode || options.defaultMeetCode || null,
    name: identity.displayName || participant.name || 'Unknown',
    participantId: identity.userId || participant.participantId || null,
    studentId: identity.studentId || null,
    joinTime: joinTime || null,
    joinTimeIso: joinDate ? joinDate.toISOString() : participant.joinTimeIso || null,
    leaveTime: leaveTime || null,
    leaveTimeIso: leaveDate ? leaveDate.toISOString() : participant.leaveTimeIso || null,
    durationSeconds,
    status: statusLabel,
    rawStatus,
    isLive: rawStatus !== 'left',
    lastSeen: new Date().toISOString(),
  };
}

async function normalizeParticipantsList(participants = [], options = {}) {
  return Promise.all(
    participants.map((participant) => normalizeParticipant(participant, options)),
  );
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET','POST'] }
});
app.set('io', io);
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize connections
const localConn = getLocalConnection();
const cloudConn = getCloudConnection();

const logStatus = (label, status) => {
  const masked = (uri) => {
    if (!uri) return '<none>';
    try { return uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:****@'); } catch { return uri; }
  };
  const info = masked(status.uri);
  console.log(`🔌 ${label} (${info}) → ${status.status}`);
  if (status.lastError) {
    console.log(`   ↳ last error: ${status.lastError.message || status.lastError}`);
  }
};

if (localConn) {
  connectivity.once('local:connected', () => console.log('✅ Local MongoDB ready'));
}

if (cloudConn) {
  connectivity.once('cloud:connected', () => console.log('✅ Cloud MongoDB ready'));
  connectivity.on('cloud:error', (err) => {
    console.error('⚠️  Cloud Mongo error:', err.message);
  });
}

connectivity.on('status', (status) => {
  logStatus('Cloud', status.cloud);
  logStatus('Local', status.local);
});

// Emit initial status snapshot
const initialStatus = getStatus();
logStatus('Cloud', initialStatus.cloud);
logStatus('Local', initialStatus.local);

startSyncWorker();

// Import routes
const attendanceRoutes = require('./routes/attendance');
const userRoutes = require('./routes/users');
const groupRoutes = require('./routes/groups');
const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const communicationsRoutes = require('./routes/communications');

// Use routes
app.use('/api/attendance', attendanceRoutes);
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api', communicationsRoutes);

// Realtime progress endpoint for live monitoring without persisting
app.post('/api/attendance/progress', async (req, res) => {
  try {
    const payload = req.body || {};
    const io = req.app.get('io');

    const meetCode = payload.meetCode || (payload.participant && payload.participant.meetCode) || null;
    const timestampIso = payload.timestamp || new Date().toISOString();
    const sessionDate = payload.sessionDate || timestampIso;

    let broadcastPayload;

    if (payload.type === 'join' || payload.type === 'leave') {
      const participant = await normalizeParticipant(payload.participant || {}, {
        meetCode,
        timestamp: timestampIso,
        sessionDate,
        defaultMeetCode: meetCode,
      });

      const currentParticipants = await normalizeParticipantsList(
        payload.currentParticipants || [],
        {
          meetCode,
          timestamp: timestampIso,
          sessionDate,
          defaultMeetCode: meetCode,
        },
      );

      broadcastPayload = {
        type: 'participant_change',
        eventType: payload.type,
        meetCode,
        participant,
        currentParticipants,
        timestamp: timestampIso,
        sessionDate,
      };

      console.log(`📡 Broadcasted ${payload.type} event for: ${participant.name}`);
    } else {
      const participants = await normalizeParticipantsList(
        payload.participants || payload.currentParticipants || [],
        {
          meetCode,
          timestamp: timestampIso,
          sessionDate,
          defaultMeetCode: meetCode,
        },
      );

      broadcastPayload = {
        type: 'attendance_progress',
        meetCode,
        participants,
        timestamp: timestampIso,
        sessionDate,
      };

      console.log('📡 Broadcasted progress update');
    }

    if (io && broadcastPayload) {
      io.emit('attendance:update', broadcastPayload);
    }

    res.json({ success: true, message: 'Update broadcasted', payload: broadcastPayload });
  } catch (error) {
    console.error('Error broadcasting update:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'NE-Attend API is running',
    timestamp: new Date().toISOString(),
    db: {
      cloudOnline: isCloudOnline(),
      connections: getStatus(),
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API Health Check: http://localhost:${PORT}/api/health`);
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected for realtime updates:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected from realtime updates:', socket.id);
  });
});
