import React, { useState, useEffect } from 'react';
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

const Subject = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let instructorId = null;
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      instructorId = user && user._id ? user._id : null;
    } catch {}

    if (!instructorId) {
      setError('Not authenticated. Please login again.');
      setLoading(false);
      return;
    }

    const fetchGroups = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/groups/user/${instructorId}`);
        const data = await res.json();
        if (data.success) {
          const mapped = (data.data || []).map(g => ({
            id: g._id,
            section: g.section || g.groupName || 'Untitled',
            instructor: g.instructorId ? `Mr. ${g.instructorId.firstName} ${g.instructorId.lastName}` : 'Instructor',
            title: g.description || g.groupName || 'IT ELECTIVE',
            time: g.timeSchedule ? new Date(g.timeSchedule).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—',
            members: Array.isArray(g.members) ? g.members.length : 0,
            timeScheduleLocal: g.timeScheduleLocal || null,
            day: g.day || null,
            createdAt: g.createdAt || null,
            subjectId: g.subjectId || null,
            meetingLink: g.meetingLink || null
          }));
          setGroups(mapped);
        } else {
          setError(data.message || data.error || 'Failed to load subjects');
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, []);

  const handleNavigation = (path) => {
    if (path === '/logout') {
      logout(navigate);
    } else {
      navigate(path);
    }
  };

  const notificationItems = [
    'New student joined IT Elective class',
    'Section IT3R9 meeting scheduled',
    'Attendance report ready for IT311',
  ];

  const filteredGroups = groups.filter(card => {
    return card.section.toLowerCase().includes(searchTerm.toLowerCase()) &&
           (!filterSubject || card.title === filterSubject);
  });

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#f4f6fb', fontFamily: 'Segoe UI, sans-serif' }}>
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

      <main style={{ flex: 1, padding: '48px 60px', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 36, color: '#23225c' }}>SUBJECT</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
            <div style={{ position: 'relative' }}>
              <i
                className="bi bi-bell-fill"
                style={{ fontSize: 22, color: '#23225c', cursor: 'pointer' }}
                onClick={() => setShowNotifications(!showNotifications)}
              />
              {showNotifications && (
                <div style={{ position: 'absolute', right: 0, top: '130%', background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 250 }}>
                  {notificationItems.map((note, idx) => (
                    <div key={idx} style={{ padding: '10px 16px', fontSize: 14, color: '#23225c', borderBottom: '1px solid #eee' }}>{note}</div>
                  ))}
                </div>
              )}
            </div>
            <img
              src="https://i.abcnewsfe.com/a/0a1c6627-6fdd-4cc3-8edf-d80790509c5a/emoji-1-abc-221220_1671573538915_hpEmbed_1x1.jpg"
              alt="Profile"
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
            />
            <div onClick={() => setShowDropdown(!showDropdown)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', border: '1px solid #ccc', borderRadius: 20, background: 'black', cursor: 'pointer', fontWeight: 700, fontSize: 16, minWidth: 100, color: '#fff' }}>
              Instructor Name <i className="bi bi-caret-down-fill" />
            </div>
            {showDropdown && (
              <div style={{ position: 'absolute', top: '100%', right: 0, background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 99, minWidth: 180 }}>
                <div onClick={() => navigate('/I_Profile')} style={dropdownItemStyle}>View Profile</div>
                <div onClick={() => alert('Settings')} style={dropdownItemStyle}>Settings</div>
              </div>
            )}
          </div>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 30,
          gap: 20
        }}>
          <div style={{ flex: 1, maxWidth: 400 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#fff',
              borderRadius: 8,
              padding: '8px 16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <i className="bi bi-search" style={{ color: '#23225c', fontSize: 18 }}></i>
              <input
                type="text"
                placeholder="Search sections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  padding: '8px 12px',
                  fontSize: 16,
                  width: '100%',
                  color: '#000000',
                  background: 'transparent',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              style={{
                padding: '12px 20px',
                borderRadius: 8,
                border: '1px solid #ddd',
                fontSize: 15,
                color: '#ffffff',
                background: '#23225c',
                cursor: 'pointer'
              }}
            >
              <option value="">All Subjects</option>
              <option value="IT ELECTIVE">IT ELECTIVE</option>
              <option value="PROGRAMMING">PROGRAMMING</option>
              <option value="DATABASE">DATABASE</option>
            </select>

            <button
              onClick={() => navigate('/create-group')}
              style={{
                background: '#7CFC00',
                color: '#23225c',
                border: 'none',
                padding: '12px 24px',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 2px 8px rgba(124,252,0,0.3)'
              }}
            >
              CREATE SUBJECT <i className="bi bi-plus-lg"></i>
            </button>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: 20,
          marginBottom: 40
        }}>
          <StatCard icon="bi-people-fill" label="Total Students" value="258" color="#4CAF50" />
          <StatCard icon="bi-collection" label="Active Subjects" value="6" color="#2196F3" />
          <StatCard icon="bi-clock-history" label="Classes Today" value="3" color="#FF9800" />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 40
        }}>
          {loading && (
            <div style={{ gridColumn: '1 / -1', color: '#23225c' }}>Loading subjects...</div>
          )}
          {error && !loading && (
            <div style={{ gridColumn: '1 / -1', color: '#b91c1c' }}>Error: {error}</div>
          )}
          {!loading && !error && filteredGroups.length === 0 && (
            <div style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '60px 20px',
              color: '#666',
              fontSize: '18px'
            }}>
              <i className="bi bi-book" style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }}></i>
              <p>No subjects found. Create your first subject to get started!</p>
            </div>
          )}
          {!loading && !error && filteredGroups.map((card, idx) => (
            <SubjectCard
              key={idx}
              {...card}
              onViewDetails={() => {
                setSelectedGroup(card);
                setShowDetailsModal(true);
              }}
            />
          ))}
        </div>

        {showCreateModal && (
          <CreateSubjectModal onClose={() => setShowCreateModal(false)} />
        )}

        {showDetailsModal && selectedGroup && (
          <SubjectDetailsModal
            group={selectedGroup}
            onClose={() => setShowDetailsModal(false)}
          />
        )}
      </main>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <div style={{
    background: '#fff',
    borderRadius: 12,
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    flex: 1,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  }}>
    <div style={{
      width: 48,
      height: 48,
      borderRadius: 12,
      background: `${color}15`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <i className={`bi ${icon}`} style={{ fontSize: 24, color: color }}></i>
    </div>
    <div>
      <div style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: '#23225c' }}>{value}</div>
    </div>
  </div>
);

const SubjectCard = ({ id, section, instructor, title, time, members, meetingLink }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const navigate = useNavigate();

  const handleStartMeeting = () => {
    if (meetingLink) {
      window.open(meetingLink, '_blank');
    } else {
      alert('No meeting link available for this subject');
    }
  };

  return (
    <>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
        transition: 'transform 0.2s',
      }}>
        <div
          onClick={() => {
            if (id) {
              navigate(`/group-settings/${id}`);
            } else {
              console.warn('No valid subject ID available for navigation');
            }
          }}
          style={{
            background: '#23225c',
            padding: '20px',
            color: '#fff',
            cursor: id ? 'pointer' : 'default',
            transition: 'background 0.2s',
            opacity: id ? 1 : 0.7,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{section}</h3>
          <p style={{ margin: '8px 0 0 0', fontSize: 15 }}>{instructor}</p>
        </div>

        <div style={{ background: '#FFD600', padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="bi bi-camera-video-fill" style={{ fontSize: 24, color: '#23225c' }}></i>
              <span style={{ fontWeight: 700, color: '#23225c', fontSize: 18 }}>{title}</span>
            </div>
            <div style={{ marginTop: 4, color: '#23225c', fontSize: 14 }}>{time}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                style={actionButtonStyle}
                onClick={handleStartMeeting}
              >
                <i className="bi bi-camera-video-fill"></i>
                Start
              </button>
              <button
                style={actionButtonStyle}
                onClick={() => setShowDetails(true)}
              >
                <i className="bi bi-people-fill"></i>
                Info
              </button>
              <button
                style={actionButtonStyle}
                onClick={() => setShowMembers(true)}
              >
                <i className="bi bi-people"></i>
                Members
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="bi bi-people-fill" style={{ fontSize: 20, color: '#23225c' }}></i>
              <span style={{ fontWeight: 700, color: '#23225c' }}>{members}</span>
            </div>
          </div>
        </div>
      </div>

      {showDetails && (
        <SubjectDetailsModal
          group={{ section, instructor, title, time, members }}
          onClose={() => setShowDetails(false)}
        />
      )}

      {showMembers && (
        <SubjectMembersModal
          groupId={id}
          onClose={() => setShowMembers(false)}
        />
      )}
    </>
  );
};

const actionButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  padding: '6px 12px',
  borderRadius: 6,
  border: 'none',
  background: 'rgba(35, 34, 92, 0.1)',
  color: '#23225c',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'background 0.2s',
};

const CreateSubjectModal = ({ onClose }) => (
  <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
    <div style={{ background: '#fff', padding: 40, borderRadius: 16, width: '90%', maxWidth: 500 }}>
      <h2 style={{ margin: '0 0 24px 0', color: '#23225c', fontSize: 24, fontWeight: 800 }}>Create New Subject</h2>
      <form>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, color: '#23225c', fontWeight: 600 }}>Section</label>
          <input type="text" style={inputStyle} placeholder="Enter section" />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, color: '#23225c', fontWeight: 600 }}>Subject</label>
          <input type="text" style={inputStyle} placeholder="Enter subject" />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', marginBottom: 8, color: '#23225c', fontWeight: 600 }}>Schedule</label>
          <input type="text" style={inputStyle} placeholder="Enter schedule" />
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} style={{ ...buttonStyle, background: '#ff4444' }}>Cancel</button>
          <button type="submit" style={{ ...buttonStyle, background: '#7CFC00' }}>Create</button>
        </div>
      </form>
    </div>
  </div>
);

const SubjectDetailsModal = ({ group, onClose }) => (
  <div style={{
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  }}>
    <div style={{
      background: '#fff',
      padding: 40,
      borderRadius: 16,
      width: '90%',
      maxWidth: 600,
      position: 'relative'
    }}>
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 20,
          right: 20,
          background: 'transparent',
          border: 'none',
          fontSize: 24,
          color: '#23225c',
          cursor: 'pointer'
        }}
      >
        ×
      </button>

      <h2 style={{
        margin: '0 0 32px 0',
        color: '#23225c',
        fontSize: 32,
        fontWeight: 800,
        borderBottom: '2px solid #23225c',
        paddingBottom: 8
      }}>
        DETAILS
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '16px 24px' }}>
        <DetailRow label="Subject Name:" value={group.title} />
        <DetailRow label="Schedule:" value={group.timeScheduleLocal || `${group.day || 'TBD'} at ${group.time || 'TBD'}`} />
        <DetailRow label="Time Duration:" value="1 hour" />
        <DetailRow label="Date Created:" value={group.createdAt ? new Date(group.createdAt).toLocaleDateString() : 'N/A'} />
        <DetailRow label="Section:" value={group.section} />
        <DetailRow label="Subject ID:" value={group.subjectId || 'N/A'} />
      </div>

      <div style={{
        marginTop: 32,
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 12
      }}>
        <button
          onClick={onClose}
          style={{
            padding: '10px 24px',
            borderRadius: 8,
            border: 'none',
            background: '#23225c',
            color: '#fff',
            fontSize: 15,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Close
        </button>
      </div>
    </div>
  </div>
);

const DetailRow = ({ label, value }) => (
  <>
    <div style={{
      color: '#23225c',
      fontSize: 16,
      fontWeight: 600
    }}>
      {label}
    </div>
    <div style={{
      color: '#23225c',
      fontSize: 16
    }}>
      {value}
    </div>
  </>
);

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

const SubjectMembersModal = ({ groupId, onClose }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/groups/${groupId}`);
      const data = await res.json();
      if (data.success && data.data && Array.isArray(data.data.members)) {
        setStudents(data.data.members);
      } else {
        setStudents([]);
      }
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!groupId) return;
    fetchMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  const handleDelete = async (member) => {
    const memberId = member._id || member.id || member.memberId;
    if (!window.confirm(`Delete ${member.firstName} ${member.lastName}?`)) return;
    setDeletingId(memberId);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/groups/${groupId}/members/${memberId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        await fetchMembers();
      } else {
        alert(data.message || 'Failed to delete member');
      }
    } catch (e) {
      alert('Failed to delete member: ' + e.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#fff',
        padding: 28,
        borderRadius: 12,
        width: '92%',
        maxWidth: 760,
        position: 'relative',
        maxHeight: '86vh',
        overflowY: 'auto',
      }}>
        <button onClick={onClose} style={{
          position: 'absolute',
          top: 14,
          right: 14,
          background: 'transparent',
          border: 'none',
          fontSize: 22,
          color: '#23225c',
          cursor: 'pointer'
        }}>×</button>

        <h3 style={{ margin: '4px 0 18px 0', fontSize: 22, fontWeight: 800, color: '#23225c', borderBottom: '2px solid #23225c', paddingBottom: 8 }}>
          Subject Members
        </h3>

        {loading ? (
          <div style={{ color: '#23225c' }}>Loading students...</div>
        ) : students.length === 0 ? (
          <div style={{ color: '#666' }}>No members found.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {students.map((s) => {
              const memberId = s._id || s.id || s.memberId;
              return (
                <div key={memberId} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  background: '#f9f9ff',
                  borderRadius: 10,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.03)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
                    <img
                      src={s.profilePicture || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                      alt="profile"
                      style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', border: '2px solid #23225c' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#23225c' }}>
                        {s.firstName || 'Unknown'} {s.lastName || ''}
                      </div>
                      <div style={{ fontSize: 13, color: '#555' }}>{s.studentId || s.memberId || 'N/A'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      padding: '6px 16px',
                      borderRadius: 20,
                      fontWeight: 700,
                      fontSize: 14,
                      background: s.status === 'Active' ? '#28a74520' : '#dc354520',
                      color: s.status === 'Active' ? '#28a745' : '#dc3545',
                      border: `2px solid ${s.status === 'Active' ? '#28a745' : '#dc3545'}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6
                    }}>
                      <i className={`bi ${s.status === 'Active' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`}></i>
                      {s.status === 'Active' ? 'Active' : 'Inactive'}
                    </div>
                    <button onClick={() => handleDelete(s)} style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: 'none',
                      background: '#ff4d4d',
                      color: '#fff',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#e63939'}
                    onMouseOut={(e) => e.target.style.background = '#ff4d4d'}>
                      {deletingId === memberId ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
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

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #ddd',
  borderRadius: 8,
  fontSize: 14,
  color: '#23225c',
};

const buttonStyle = {
  padding: '8px 16px',
  border: 'none',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 700,
  color: '#23225c',
  cursor: 'pointer',
};

export default Subject;

