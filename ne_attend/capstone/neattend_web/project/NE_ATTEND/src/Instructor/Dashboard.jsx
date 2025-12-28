import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/Logologin.png';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { logout } from '../utils/auth';

const navItems = [
  { icon: 'bi-speedometer2', label: 'DASHBOARD', path: '/instructor-dashboard' },
  { icon: 'bi-people-fill', label: 'REAL-TIME STATUS', path: '/Group2' },
  { icon: 'bi-megaphone', label: 'ANNOUNCEMENTS', path: '/instructor-announcements' },
  { icon: 'bi-clock-history', label: 'HISTORY', path: '/history' },
  { icon: 'bi-journal-text', label: 'NOTES', path: '/Note2' },
  { icon: 'bi-box-arrow-right', label: 'LOGOUT', path: '/logout' },
];

// Removed hardcoded meetingData to prevent data redundancy

const notificationItems = [
  'New student joined IT Elective class',
  'Attendance report generated',
  'Class schedule updated',
  'Meeting started in Room 301'
];

const HMS_REGEX = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/;

const STORAGE_KEYS = {
  live: 'instructorRealtimeLiveRows',
  historical: 'instructorRealtimeHistoricalRows',
  all: 'instructorRealtimeAllRows',
};

const isBrowser = () => typeof window !== 'undefined';

const loadStoredRows = (key) => {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn(`Unable to parse stored rows for ${key}:`, error);
    return [];
  }
};

const persistRows = (key, rows) => {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(rows));
  } catch (error) {
    console.warn(`Unable to persist rows for ${key}:`, error);
  }
};

const clearStoredRows = (key) => {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Unable to clear stored rows for ${key}:`, error);
  }
};

const parseTimestamp = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  const isoCandidate = new Date(value);
  if (!Number.isNaN(isoCandidate.getTime())) return isoCandidate;
  if (typeof value === 'string') {
    const match = value.match(HMS_REGEX);
    if (match) {
      const [, hh, mm, ss = '0'] = match;
      const date = new Date();
      date.setHours(parseInt(hh, 10) || 0, parseInt(mm, 10) || 0, parseInt(ss, 10) || 0, 0);
      return date;
    }
  }
  return null;
};

const formatTimeDisplay = (value, fallback) => {
  const parsed = value instanceof Date ? value : parseTimestamp(value);
  if (!parsed) return fallback || 'N/A';
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const deriveRawStatus = (participant) => {
  if (participant && typeof participant.rawStatus === 'string' && participant.rawStatus.trim()) {
    return participant.rawStatus.trim().toLowerCase();
  }
  if (participant && typeof participant.status === 'string' && participant.status.trim()) {
    return participant.status.trim().toLowerCase();
  }
  if (participant && (participant.leaveTime || participant.leaveTimeIso || participant.timeOut)) {
    return 'left';
  }
  if (!participant || !participant.attendedDuration) return 'joined';
  if ((participant.attendedDuration || 0) < 60) return 'late';
  return 'present';
};

const formatStatusLabel = (rawStatus) => {
  switch ((rawStatus || '').toLowerCase()) {
    case 'left':
    case 'left meeting':
      return 'Left Meeting';
    case 'joined':
      return 'Just Joined';
    case 'late':
      return 'Late';
    case 'present':
    default:
      return 'Present';
  }
};

const formatDurationFromSeconds = (seconds) => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const buildDisplayRow = (participant = {}, options = {}) => {
  const {
    defaultGroup,
    defaultDate,
    isLiveOverride,
    markNew = false,
    markLeft = false,
  } = options;

  const rawStatus = deriveRawStatus(participant);
  const statusLabel = participant.status || formatStatusLabel(rawStatus);

  const joinDate = parseTimestamp(participant.joinTimeIso || participant.joinTime);
  const leaveDate = parseTimestamp(participant.leaveTimeIso || participant.leaveTime || participant.timeOut);

  const recordId =
    participant.recordId ||
    participant.entryId ||
    participant.attendanceId ||
    participant._id ||
    participant.id ||
    null;

  const durationSeconds =
    typeof participant.durationSeconds === 'number'
      ? participant.durationSeconds
      : typeof participant.attendedDuration === 'number'
      ? participant.attendedDuration
      : typeof participant.duration === 'number'
      ? participant.duration
      : 0;

  const sessionDateIso =
    participant.sessionDate ||
    (joinDate ? joinDate.toISOString() : defaultDate ? new Date(defaultDate).toISOString() : null);

  const meetCode = participant.meetCode || participant.group || defaultGroup || 'Session';

  const name = participant.name || participant.userName || 'Unknown';

  const rawIdentifier =
    participant.participantId || participant.userId || participant.studentId || `${name}-${meetCode}`;
  const key =
    typeof rawIdentifier === 'string'
      ? rawIdentifier
      : rawIdentifier
      ? String(rawIdentifier)
      : `${name}-${meetCode}`;

  const joinIso = joinDate ? joinDate.toISOString() : participant.joinTimeIso || null;
  const leaveIso = leaveDate ? leaveDate.toISOString() : participant.leaveTimeIso || null;

  const entryTokens = [
    recordId,
    participant.eventId,
    participant.eventUuid,
    participant.changeSeq,
    participant.sequenceNumber,
    joinIso,
    leaveIso,
    sessionDateIso,
    participant.rawStatus,
  ].filter(Boolean);

  const row = {
    key,
    meetCode,
    group: meetCode,
    sessionDate: sessionDateIso,
    participantId:
      typeof participant.participantId === 'string'
        ? participant.participantId
        : participant.participantId
        ? String(participant.participantId)
        : participant.userId
        ? String(participant.userId)
        : null,
    studentId:
      typeof participant.studentId === 'string'
        ? participant.studentId
        : participant.studentId
        ? String(participant.studentId)
        : null,
    name,
    durationSeconds,
    duration: formatDurationFromSeconds(durationSeconds),
    rawStatus,
    status: statusLabel,
    log: statusLabel,
    recordId,
    entryId:
      entryTokens.join('|') ||
      `${key ?? 'anon'}|${joinIso ?? ''}|${leaveIso ?? ''}|${sessionDateIso ?? ''}|${participant.lastSeen ?? ''}`,
    isLive:
      typeof isLiveOverride === 'boolean'
        ? isLiveOverride
        : typeof participant.isLive === 'boolean'
        ? participant.isLive
        : rawStatus !== 'left',
    isLeft: markLeft || rawStatus === 'left',
    isNew: markNew || rawStatus === 'joined',
    joinTime: participant.joinTime || null,
    joinTimeIso: joinIso,
    joinTimeDisplay: formatTimeDisplay(joinDate || participant.joinTime, '—'),
    leaveTime: participant.leaveTime || participant.timeOut || null,
    leaveTimeIso: leaveIso,
    leaveTimeDisplay: formatTimeDisplay(leaveDate || participant.leaveTime || participant.timeOut, '—'),
    timeOut: formatTimeDisplay(leaveDate || participant.leaveTime || participant.timeOut, '—'),
    lastSeen: participant.lastSeen || new Date().toISOString(),
  };

  if (!row.sessionDate) {
    row.sessionDate = row.joinTimeIso || defaultDate || new Date().toISOString();
  }

  row.dateDisplay = row.sessionDate ? new Date(row.sessionDate).toISOString().split('T')[0] : null;

  return row;
};

const Dashboard2 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [liveRows, setLiveRowsState] = useState(() => loadStoredRows(STORAGE_KEYS.live));
  const [historicalRows, setHistoricalRowsState] = useState(() => loadStoredRows(STORAGE_KEYS.historical));
  const [allRows, setAllRows] = useState(() => loadStoredRows(STORAGE_KEYS.all)); // Combined and deduplicated rows
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState('all'); // all, present, late, absent

  const updateLiveRows = (updater, options = {}) => {
    setLiveRowsState((prevRows) => {
      const resolved = typeof updater === 'function' ? updater(prevRows) : updater;
      const nextRows = Array.isArray(resolved) ? resolved : [];
      if (!options.allowEmpty && nextRows.length === 0) {
        return prevRows;
      }
      persistRows(STORAGE_KEYS.live, nextRows);
      return nextRows;
    });
  };

  const updateHistoricalRows = (updater, options = {}) => {
    setHistoricalRowsState((prevRows) => {
      const resolved = typeof updater === 'function' ? updater(prevRows) : updater;
      const nextRows = Array.isArray(resolved) ? resolved : [];
      if (!options.allowEmpty && nextRows.length === 0) {
        return prevRows;
      }
      persistRows(STORAGE_KEYS.historical, nextRows);
      return nextRows;
    });
  };

  // Function to deduplicate and combine rows
  const combineAndDeduplicateRows = (live, historical) => {
    const combined = [...live, ...historical];
    const uniqueRows = [];
    const seen = new Set();

    combined.forEach(row => {
      const key =
        row.entryId ||
        row.recordId ||
        row.participantId ||
        row.studentId ||
        row.key ||
        `${row.name}-${row.group}`;
      
      if (!seen.has(key)) {
        seen.add(key);
        uniqueRows.push(row);
      } else {
        // If duplicate found, prioritize live data over historical
        const existingIndex = uniqueRows.findIndex(r => {
          const candidateKey =
            r.entryId ||
            r.recordId ||
            r.participantId ||
            r.studentId ||
            r.key ||
            `${r.name}-${r.group}`;
          return candidateKey === key;
        });
        if (existingIndex !== -1 && row.isLive && !uniqueRows[existingIndex].isLive) {
          uniqueRows[existingIndex] = row;
        }
      }
    });

    return uniqueRows;
  };

  const isFieldMissing = (value) =>
    value === undefined || value === null || value === '—' || value === '';

  const mergeRowWithExisting = (incomingRow, existingRow) => {
    if (!existingRow) return incomingRow;
    const merged = { ...existingRow, ...incomingRow };
    const fieldsToPreserve = [
      'joinTime',
      'joinTimeIso',
      'joinTimeDisplay',
      'timeIn',
      'duration',
      'durationSeconds',
      'entryId',
      'sessionDate',
      'dateDisplay',
    ];

    fieldsToPreserve.forEach((field) => {
      if (isFieldMissing(incomingRow?.[field]) && !isFieldMissing(existingRow?.[field])) {
        merged[field] = existingRow[field];
      }
    });

    return merged;
  };

  // Update allRows whenever liveRows or historicalRows change
  useEffect(() => {
    const combined = combineAndDeduplicateRows(liveRows, historicalRows);
    setAllRows(combined);
    setLastUpdated(new Date());
    persistRows(STORAGE_KEYS.all, combined);
  }, [liveRows, historicalRows]);

  // Calculate statistics
  const statistics = React.useMemo(() => {
    const total = allRows.length;
    const present = allRows.filter(row => {
      const status = row.isNew ? 'Just Joined' : row.isLeft ? 'Left Meeting' : row.log;
      return status === 'Present' || status === '🟢 Present' || (!row.isLeft && row.isLive);
    }).length;
    const late = allRows.filter(row => row.log === 'Late').length;
    const absent = allRows.filter(row => row.log === 'Absent' || row.isLeft).length;
    return { total, present, late, absent };
  }, [allRows]);

  // Filter rows based on status filter
  const filteredRows = React.useMemo(() => {
    if (statusFilter === 'all') return allRows;
    if (statusFilter === 'present') return allRows.filter(row => {
      const status = row.isNew ? 'Just Joined' : row.isLeft ? 'Left Meeting' : row.log;
      return status === 'Present' || status === '🟢 Present' || (!row.isLeft && row.isLive);
    });
    if (statusFilter === 'late') return allRows.filter(row => row.log === 'Late');
    if (statusFilter === 'absent') return allRows.filter(row => row.log === 'Absent' || row.isLeft);
    return allRows;
  }, [allRows, statusFilter]);

  // No API fetch: rely solely on locally persisted values.

  useEffect(() => {
    const socket = io('http://127.0.0.1:8000', {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });
    
    socket.on('connect', () => {
      console.log('✅ Connected to realtime server:', socket.id);
      setIsConnected(true);
    });
    
    socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error);
      setIsConnected(false);
    });
    
    socket.on('attendance:update', (payload) => {
      console.log('📡 Received realtime update:', payload);

      const baseOptions = {
        defaultGroup: payload.meetCode,
        defaultDate: payload.sessionDate,
      };

      if (payload.type === 'participant_change') {
        const { eventType, participant, currentParticipants } = payload;
        const participantRow = buildDisplayRow(participant || {}, {
          ...baseOptions,
          isLiveOverride: eventType === 'leave' ? false : undefined,
          markNew: eventType === 'join',
          markLeft: eventType === 'leave',
        });

        const mappedCurrent = (currentParticipants || []).map((p) =>
          buildDisplayRow(p, {
            ...baseOptions,
            isLiveOverride: typeof p.isLive === 'boolean' ? p.isLive : undefined,
            markNew:
              eventType === 'join' &&
              (p.participantId === participantRow.participantId ||
                p.studentId === participantRow.studentId ||
                p.name === participantRow.name),
          }),
        );

        if (eventType === 'leave') {
          updateLiveRows((prevRows) => {
            const prevMap = new Map(prevRows.map((row) => [row.key, row]));
            const mergedParticipant = mergeRowWithExisting(participantRow, prevMap.get(participantRow.key));
            const mergedCurrent = mappedCurrent
              .filter((row) => row.key !== participantRow.key)
              .map((row) => mergeRowWithExisting(row, prevMap.get(row.key)));
            const filteredPrev = prevRows.filter((row) => row.key !== participantRow.key);
            return [mergedParticipant, ...mergedCurrent, ...filteredPrev];
          });
        } else if (mappedCurrent.length > 0) {
          updateLiveRows((prevRows) => {
            const prevMap = new Map(prevRows.map((row) => [row.key, row]));
            return mappedCurrent.map((row) => mergeRowWithExisting(row, prevMap.get(row.key)));
          });
        } else {
          updateLiveRows((prevRows) => {
            const prevMap = new Map(prevRows.map((row) => [row.key, row]));
            const mergedParticipant = mergeRowWithExisting(participantRow, prevMap.get(participantRow.key));
            const filteredPrev = prevRows.filter((row) => row.key !== participantRow.key);
            return [mergedParticipant, ...filteredPrev];
          });
        }
      } else if (payload.type === 'attendance_progress') {
        const participants = payload.participants || [];
        const rows = participants.map((participant) =>
          buildDisplayRow(participant, {
            ...baseOptions,
            isLiveOverride: typeof participant.isLive === 'boolean' ? participant.isLive : undefined,
          }),
        );
        updateLiveRows((prevRows) => {
          const prevMap = new Map(prevRows.map((row) => [row.key, row]));
          return rows.map((row) => mergeRowWithExisting(row, prevMap.get(row.key)));
        });
      } else if (payload.type === 'attendance_saved') {
        const attendance = payload.attendance || [];
        const rows = attendance.map((record) =>
          buildDisplayRow(
            {
              ...record,
              name: record.userName,
              participantId: record.userId,
            },
            { ...baseOptions, isLiveOverride: false },
          ),
        );
        updateLiveRows((prevRows) => {
          const prevMap = new Map(prevRows.map((row) => [row.key, row]));
          return rows.map((row) => mergeRowWithExisting(row, prevMap.get(row.key)));
        });
      }
    });
    
    socket.on('disconnect', () => {
      console.log('🔌 Disconnected from realtime server');
      setIsConnected(false);
    });
    
    return () => {
      console.log('🧹 Cleaning up socket connection');
      socket.disconnect();
    };
  }, []);

  // Helper function to calculate duration
  const calculateDuration = (startTime, endTime) => {
    const start = new Date(`2000-01-01 ${startTime}`);
    const end = new Date(`2000-01-01 ${endTime}`);
    const diff = end - start;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleNavigation = (path) => {
    if (path === '/logout') {
      logout(navigate);
    } else {
      navigate(path);
    }
  };

  const handleClearDisplay = () => {
    updateLiveRows([], { allowEmpty: true });
    updateHistoricalRows([], { allowEmpty: true });
    clearStoredRows(STORAGE_KEYS.live);
    clearStoredRows(STORAGE_KEYS.historical);
    clearStoredRows(STORAGE_KEYS.all);
    setAllRows([]);
    setLastUpdated(new Date());
  };

  const dropdownItemStyle = {
    padding: '10px 16px',
    cursor: 'pointer',
    fontSize: 15,
    color: '#23225c',
    fontWeight: 500,
    borderBottom: '1px solid #eee',
    background: '#fff',
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#f4f6fb', fontFamily: 'Segoe UI, sans-serif' }}>
      <style>
        {`
          @keyframes pulse {
            0% { 
              transform: scale(1); 
              opacity: 1;
            }
            50% { 
              transform: scale(1.05); 
              opacity: 0.8;
            }
            100% { 
              transform: scale(1); 
              opacity: 1;
            }
          }
          .status-filter-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          }
          .table-row:hover {
            background: #f0f4ff !important;
            transform: scale(1.005);
            box-shadow: 0 2px 8px rgba(35, 34, 92, 0.1);
          }
        `}
      </style>
      {/* Sidebar */}
      <aside style={{ width: 290, background: '#201B51', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', boxShadow: '2px 0 16px rgba(44,44,84,0.08)', height: '100vh' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 60 }}>
          <img src={logo} alt="Logo" style={{ width: 300, height: 200, objectFit: 'contain', borderRadius: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }} />
        </div>
        <nav style={{ width: '100%' }}>
          {navItems.map((item, idx) => (
            <SidebarItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              path={item.path}
              isActive={location.pathname === item.path}
              isLast={idx === navItems.length - 1}
              onClick={() => handleNavigation(item.path)}
            />
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: '48px 60px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h2 style={{ margin: 0, fontWeight: 800, fontSize: 36, color: '#23225c' }}>REAL-TIME STATUS</h2>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 20,
                background: isConnected ? '#d4edda' : '#f8d7da',
                border: `2px solid ${isConnected ? '#28a745' : '#dc3545'}`,
                fontSize: 13,
                fontWeight: 700,
                color: '#000'
              }}>
                <div style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: isConnected ? '#28a745' : '#dc3545',
                  animation: isConnected ? 'pulse 2s infinite' : 'none'
                }}></div>
                {isConnected ? 'Live' : 'Offline'}
              </div>
            </div>
            <div style={{ fontSize: 13, color: '#666', marginTop: 6, fontStyle: 'italic' }}>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
            <div style={{ position: 'relative' }}>
              <i 
                className="bi bi-bell-fill" 
                style={{ fontSize: 22, color: '#23225c', cursor: 'pointer' }} 
                onClick={() => setShowNotifications(!showNotifications)}
              />
              {showNotifications && (
                <div style={{ 
                  position: 'absolute', 
                  right: 0, 
                  top: '130%', 
                  background: '#fff',
                  border: '1px solid #ccc',
                  borderRadius: 10,
                  boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                  zIndex: 100,
                  minWidth: 250 
                }}>
                  {notificationItems.map((note, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        padding: '10px 16px', 
                        fontSize: 14, 
                        color: '#23225c', 
                        borderBottom: '1px solid #eee' 
                      }}
                    >
                      {note}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <img 
              src="https://i.abcnewsfe.com/a/0a1c6627-6fdd-4cc3-8edf-d80790509c5a/emoji-1-abc-221220_1671573538915_hpEmbed_1x1.jpg" 
              alt="Profile" 
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} 
            />
            <div 
              onClick={() => setShowDropdown(!showDropdown)} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 10, 
                padding: '8px 16px', 
                border: '1px solid #ccc', 
                borderRadius: 20, 
                background: 'black', 
                cursor: 'pointer', 
                fontWeight: 700, 
                fontSize: 16, 
                minWidth: 100, 
                color: '#fff' 
              }}
            >
              Instructor Name <i className="bi bi-caret-down-fill" />
            </div>
            {showDropdown && (
              <div style={{ 
                position: 'absolute', 
                top: '100%', 
                right: 0, 
                background: '#fff',
                border: '1px solid #ccc',
                borderRadius: 10,
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                zIndex: 99,
                minWidth: 180 
              }}>
                <div onClick={() => navigate('/I_Profile')} style={dropdownItemStyle}>View Profile</div>
                <div onClick={() => alert('Settings')} style={dropdownItemStyle}>Settings</div>
              </div>
            )}
          </div>
        </div>

        {/* Statistics Summary */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          gap: 20, 
          marginBottom: 30 
        }}>
          <div style={{
            background: '#fff',
            padding: 24,
            borderRadius: 12,
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            border: '2px solid #e9ecef',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#23225c', marginBottom: 8 }}>{statistics.total}</div>
            <div style={{ fontSize: 14, color: '#666', fontWeight: 600 }}>Total Participants</div>
          </div>
          <div style={{
            background: '#d4edda',
            padding: 24,
            borderRadius: 12,
            boxShadow: '0 2px 12px rgba(40, 167, 69, 0.2)',
            border: '2px solid #28a745',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#28a745', marginBottom: 8 }}>{statistics.present}</div>
            <div style={{ fontSize: 14, color: '#155724', fontWeight: 600 }}>Present</div>
          </div>
          <div style={{
            background: '#fff3cd',
            padding: 24,
            borderRadius: 12,
            boxShadow: '0 2px 12px rgba(255, 183, 0, 0.2)',
            border: '2px solid #ffb700',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#d39e00', marginBottom: 8 }}>{statistics.late}</div>
            <div style={{ fontSize: 14, color: '#856404', fontWeight: 600 }}>Late</div>
          </div>
          <div style={{
            background: '#f8d7da',
            padding: 24,
            borderRadius: 12,
            boxShadow: '0 2px 12px rgba(220, 53, 69, 0.2)',
            border: '2px solid #dc3545',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#dc3545', marginBottom: 8 }}>{statistics.absent}</div>
            <div style={{ fontSize: 14, color: '#721c24', fontWeight: 600 }}>Absent</div>
          </div>
        </div>

        {/* Grid */}
        <div style={{ display: 'flex', gap: 40, marginBottom: 40 }}>
          {/* Table */}
          <div style={{ flex: 2, background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', padding: 36 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 800, fontSize: 26, margin: 0, color: '#23225c' }}>REAL-TIME MEETING STATUS</h3>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  onClick={() => setStatusFilter('all')}
                  className="status-filter-btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: statusFilter === 'all' ? '2px solid #23225c' : '2px solid #e9ecef',
                    background: statusFilter === 'all' ? '#23225c' : '#fff',
                    color: statusFilter === 'all' ? '#fff' : '#23225c',
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  All ({statistics.total})
                </button>
                <button
                  onClick={() => setStatusFilter('present')}
                  className="status-filter-btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: statusFilter === 'present' ? '2px solid #28a745' : '2px solid #e9ecef',
                    background: statusFilter === 'present' ? '#28a745' : '#fff',
                    color: statusFilter === 'present' ? '#fff' : '#28a745',
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  Present ({statistics.present})
                </button>
                <button
                  onClick={() => setStatusFilter('late')}
                  className="status-filter-btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: statusFilter === 'late' ? '2px solid #ffb700' : '2px solid #e9ecef',
                    background: statusFilter === 'late' ? '#ffb700' : '#fff',
                    color: statusFilter === 'late' ? '#fff' : '#d39e00',
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  Late ({statistics.late})
                </button>
                <button
                  onClick={() => setStatusFilter('absent')}
                  className="status-filter-btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: statusFilter === 'absent' ? '2px solid #dc3545' : '2px solid #e9ecef',
                    background: statusFilter === 'absent' ? '#dc3545' : '#fff',
                    color: statusFilter === 'absent' ? '#fff' : '#dc3545',
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  Absent ({statistics.absent})
                </button>
                <button
                  onClick={handleClearDisplay}
                  style={{
                    padding: '8px 20px',
                    borderRadius: 8,
                    border: '2px solid #dc3545',
                    background: '#dc3545',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  Clear Display
                </button>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 17 }}>
              <thead>
                <tr style={{ background: '#EFEFFB', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                  <th style={thStyle}>GROUP</th>
                  <th style={thStyle}>DATE</th>
                  <th style={thStyle}>PARTICIPANT ID</th>
                  <th style={thStyle}>PARTICIPANT NAME</th>
                  <th style={thStyle}>TIME IN</th>
                  <th style={thStyle}>TIME OUT</th>
                  <th style={thStyle}>DURATION</th>
                  <th style={thStyle}>LOG</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, idx) => (
                  <tr key={idx} className="table-row" style={{ 
                    borderBottom: '1px solid #e0e0e0', 
                    background: row.isLive ? 
                      (row.isNew ? '#fff3cd' : row.isLeft ? '#f8d7da' : '#e8f5e8') : 
                      (idx % 2 === 0 ? '#f9f9f9' : '#fff'),
                    borderLeft: row.isLive ? 
                      (row.isNew ? '4px solid #ffc107' : row.isLeft ? '4px solid #dc3545' : '4px solid #28a745') : 
                      'none',
                    animation: row.isNew ? 'pulse 2s ease-in-out' : 'none',
                    transition: 'all 0.2s ease'
                  }}>
                    <td style={tdStyle}>
                      {row.isLive ? 
                        (row.isNew ? '🟡 JOINING' : row.isLeft ? '🔴 LEFT' : '🔴 LIVE') : 
                        row.group || row.meetCode || 'Session'}
                    </td>
                    <td style={tdStyle}>
                      {row.dateDisplay || new Date().toISOString().split('T')[0]}
                    </td>
                    <td style={tdStyle}>
                      {row.studentId || row.participantId || generateStudentId(row.name)}
                    </td>
                    <td style={tdStyle}>
                      {row.isLive ? 
                        (row.isNew ? `🆕 ${row.name}` : row.isLeft ? `👋 ${row.name}` : `👤 ${row.name}`) : 
                        row.name}
                    </td>
                    <td style={tdStyle}>
                      {row.joinTimeDisplay || formatTimeDisplay(row.joinTime, '—')}
                    </td>
                    <td style={tdStyle}>
                      {row.isLive
                        ? row.isLeft
                          ? row.leaveTimeDisplay || formatTimeDisplay(row.leaveTime, '—')
                          : '—'
                        : row.leaveTimeDisplay || formatTimeDisplay(row.leaveTime, '—')}
                    </td>
                    <td style={tdStyle}>{row.duration}</td>
                    <td style={tdStyle}>
                      {(() => {
                        let status, bgColor, textColor, icon, borderColor;
                        
                        if (row.isLive) {
                          if (row.isNew) {
                            status = 'Just Joined';
                            bgColor = '#fff3cd';
                            textColor = '#856404';
                            borderColor = '#ffc107';
                            icon = 'bi-door-open';
                          } else if (row.isLeft) {
                            status = 'Left Meeting';
                            bgColor = '#f8d7da';
                            textColor = '#721c24';
                            borderColor = '#dc3545';
                            icon = 'bi-box-arrow-left';
                          } else {
                            status = 'Present';
                            bgColor = '#d4edda';
                            textColor = '#155724';
                            borderColor = '#28a745';
                            icon = 'bi-check-circle-fill';
                          }
                        } else {
                          if (row.log === 'Present') {
                            status = 'Present';
                            bgColor = '#d4edda';
                            textColor = '#155724';
                            borderColor = '#28a745';
                            icon = 'bi-check-circle-fill';
                          } else if (row.log === 'Late') {
                            status = 'Late';
                            bgColor = '#fff3cd';
                            textColor = '#856404';
                            borderColor = '#ffb700';
                            icon = 'bi-clock-fill';
                          } else if (row.log === 'Absent') {
                            status = 'Absent';
                            bgColor = '#f8d7da';
                            textColor = '#721c24';
                            borderColor = '#dc3545';
                            icon = 'bi-x-circle-fill';
                          } else {
                            status = row.log;
                            bgColor = '#e9ecef';
                            textColor = '#495057';
                            borderColor = '#6c757d';
                            icon = 'bi-info-circle';
                          }
                        }
                        
                        return (
                          <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '6px 14px',
                            borderRadius: 20,
                            background: bgColor,
                            color: textColor,
                            border: `2px solid ${borderColor}`,
                            fontWeight: 700,
                            fontSize: 14
                          }}>
                            <i className={`bi ${icon}`} style={{ fontSize: 13 }}></i>
                            {status}
                          </div>
                        );
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredRows.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: '#999'
              }}>
                <i className="bi bi-inbox" style={{ fontSize: 48, marginBottom: 12, display: 'block' }}></i>
                <div style={{ fontSize: 16, fontWeight: 600 }}>
                  {statusFilter === 'all' ? 'No attendance data yet' : `No ${statusFilter} participants`}
                </div>
                <div style={{ fontSize: 14, marginTop: 8 }}>
                  {statusFilter !== 'all' && 'Try selecting a different filter'}
                </div>
              </div>
            )}
          </div>

          {/* Policy */}
          <div style={{ flex: 1, background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', padding: 36 }}>
            <h3 style={{ fontWeight: 800, fontSize: 26, marginBottom: 20, color: '#23225c' }}>POLICY</h3>
            <ul style={{ paddingLeft: 22, fontSize: 18, marginBottom: 20, color: '#23225c' }}>
              <li>3 Lates = 1 Absent</li>
              <li>3 Consecutive Absent = D/F</li>
            </ul>
            <div style={{ fontStyle: 'italic', color: '#444', fontSize: 16 }}>
              Student must follow the rules. Participation will reflect their performance.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, isActive, isLast, onClick }) => {
  const [hover, setHover] = useState(false);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '18px 38px',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: 20,
        background: isActive ? '#35348a' : hover ? '#35348a' : 'transparent',
        marginBottom: isLast ? 0 : 12,
        borderTopLeftRadius: 30,
        borderBottomLeftRadius: 30,
        transition: 'background 0.2s',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
    >
      <i className={`bi ${icon}`} style={{ fontSize: 26, color: '#fff', marginRight: 22 }}></i>
      <span style={{ fontStyle: 'italic', color: '#fff', textAlign: 'left' }}>{label}</span>
    </div>
  );
};

const thStyle = {
  padding: '16px 20px',
  fontWeight: 800,
  fontSize: 18,
  background: '#EFEFFB',
  color: '#23225c',
  borderBottom: '2px solid #ddd',
};

const tdStyle = {
  padding: '16px 20px',
  fontWeight: 600,
  color: '#333',
  fontSize: 17,
};

function statusColor(status) {
  if (status === 'Present') return '#2ecc40';
  if (status === 'Absent') return '#ff4136';
  if (status === 'Late') return '#ffb700';
  if (status === 'Left Meeting') return '#6c757d';
  return '#888';
}

// Determine attendance status based on participant data
function determineAttendanceStatus(participant) {
  const rawStatus = deriveRawStatus(participant);
  const label = formatStatusLabel(rawStatus);
  if (label) return label;

  const attendedDuration = participant.attendedDuration || 0;
  const joinTime = parseTimestamp(
    participant.joinTimeIso || participant.joinTime || participant.joinTimeRaw
  ) || new Date();
  const meetingStartTime = new Date(); // Fallback reference
  
  const lateThreshold = 15 * 60; // 15 minutes in seconds
  const isLate = attendedDuration < lateThreshold &&
                 (meetingStartTime - joinTime) > (lateThreshold * 1000);
  
  if (attendedDuration < 60) return 'Absent';
  if (isLate) return 'Late';
  return 'Present';
}

// Generate student ID based on name
function generateStudentId(name) {
  const hash = name.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  return `2025-${Math.abs(hash).toString().padStart(3, '0')}`;
}

export default Dashboard2;
