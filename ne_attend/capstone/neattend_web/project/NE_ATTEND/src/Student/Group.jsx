import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';
import logo from '../assets/logo.png';
import { logout } from '../utils/auth';

const navItems = [
  { icon: 'bi-speedometer2', label: 'DASHBOARD', path: '/dashboard' },
  { icon: 'bi-calendar-check', label: 'ATTENDANCE LOGS', path: '/attendance-logs' },
  { icon: 'bi-megaphone', label: 'ANNOUNCEMENTS', path: '/student-announcements' },
  { icon: 'bi-journal-text', label: 'NOTES', path: '/notes' },
  { icon: 'bi-people-fill', label: 'SUBJECT', path: '/group' },
  { icon: 'bi-box-arrow-right', label: 'LOGOUT', path: '/logout' },
];

// No hardcoded demo data - only show real groups from database

const Group = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [modalIdx, setModalIdx] = useState(null);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [groupId, setGroupId] = useState('');
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load user's groups on component mount
  useEffect(() => {
    const loadUserGroups = async () => {
      try {
        setLoading(true);
        // Get real userId from localStorage
        let userId = null;
        try {
          const u = localStorage.getItem('user');
          const parsed = u ? JSON.parse(u) : null;
          userId = parsed && parsed._id ? parsed._id : null;
        } catch {}
        if (!userId) {
          setError('Not authenticated. Please login again.');
          setLoading(false);
          return;
        }
        
        const response = await fetch(`http://127.0.0.1:8000/api/groups/user/${userId}`);
        const result = await response.json();
        
        if (result.success) {
          setGroups(result.data || []);
        } else {
          setError('Failed to load groups');
        }
      } catch (error) {
        console.error('Error loading groups:', error);
        setError('Failed to load groups');
      } finally {
        setLoading(false);
      }
    };

    loadUserGroups();
  }, []);

  const handleNavigation = (path) => {
    if (path === '/logout') {
      logout(navigate);
    } else {
      navigate(path);
    }
  };

  const handleJoinRequest = async (e) => {
    e.preventDefault();
    try {
      let userId = null;
      try {
        const u = localStorage.getItem('user');
        const parsed = u ? JSON.parse(u) : null;
        userId = parsed && parsed._id ? parsed._id : null;
      } catch {}
      if (!userId) {
        alert('Not authenticated. Please login again.');
        return;
      }
      
      const response = await fetch(`http://127.0.0.1:8000/api/groups/${groupId}/join-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId })
      });

      const result = await response.json();
      
      if (result.success) {
        alert('Join request submitted successfully!');
        setGroupId('');
        setShowJoinModal(false);
        // Reload groups to show updated status
        window.location.reload();
      } else {
        alert(result.message || 'Failed to submit join request');
      }
    } catch (error) {
      console.error('Error submitting join request:', error);
      alert('Failed to submit join request');
    }
  };

  const dropdownItemStyle = {
    padding: '10px 16px',
    cursor: 'pointer',
    fontSize: 15,
    color: '#23225c',
    fontWeight: 500,
    borderBottom: '1px solid #eee',
    background: '#fff'
  };

  const notificationItems = [
    'New assignment added in IT Elective.',
    'Attendance marked successfully.',
    'Reminder: Meeting today at 3PM.',
  ];

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', fontFamily: 'Segoe UI, sans-serif', background: '#f4f6fb', overflow: 'hidden' }}>
      <aside style={{ width: 290, background: '#201B51', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', boxShadow: '2px 0 16px rgba(44,44,84,0.08)', height: '100vh' }}>
        <img src={logo} alt="Logo" style={{ width: 300, height: 200, objectFit: 'contain', borderRadius: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.10)', marginBottom: 60 }} />
        <nav style={{ width: '100%' }}>
          {navItems.map((item, idx) => (
            <SidebarItem key={item.label} icon={item.icon} label={item.label} path={item.path} isActive={location.pathname === item.path} isLast={idx === navItems.length - 1} onClick={() => handleNavigation(item.path)} />
          ))}
        </nav>
      </aside>

      <main style={{ flex: 1, padding: '48px 60px', height: '100vh', overflowY: 'auto', background: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 36, color: '#23225c' }}>SUBJECT</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
            <div style={{ position: 'relative' }}>
              <i className="bi bi-bell-fill" style={{ fontSize: 22, color: '#23225c', cursor: 'pointer' }} onClick={() => setShowNotifications(!showNotifications)}></i>
              {showNotifications && (
                <div style={{ position: 'absolute', right: 0, top: '130%', background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 250 }}>
                  {notificationItems.map((note, idx) => (
                    <div key={idx} style={{ padding: '10px 16px', fontSize: 14, color: '#23225c', borderBottom: '1px solid #eee' }}>{note}</div>
                  ))}
                </div>
              )}
            </div>
            <img src="https://i.abcnewsfe.com/a/0a1c6627-6fdd-4cc3-8edf-d80790509c5a/emoji-1-abc-221220_1671573538915_hpEmbed_1x1.jpg" alt="Profile" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
            <div onClick={() => setShowDropdown(!showDropdown)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', border: '1px solid #ccc', borderRadius: 20, background: 'black', cursor: 'pointer', fontWeight: 700, fontSize: 16, minWidth: 100, color: '#fff' }}>
              Student Name <i className="bi bi-caret-down-fill"></i>
            </div>
            {showDropdown && (
              <div style={{ position: 'absolute', top: '100%', right: 0, background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 99, minWidth: 180 }}>
                <div onClick={() => navigate('/profile')} style={dropdownItemStyle}>View Profile</div>
                <div onClick={() => alert('Settings')} style={dropdownItemStyle}>Settings</div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
          <button 
            onClick={() => setShowJoinModal(true)} 
            style={{ 
              background: '#7CFC00', 
              color: '#23225c', 
              fontWeight: 700, 
              fontSize: 16, 
              padding: '10px 28px', 
              borderRadius: 8, 
              border: 'none', 
              cursor: 'pointer', 
              boxShadow: '0 2px 8px rgba(44,44,84,0.08)', 
              letterSpacing: 1, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8 
            }}
          >
            REQUEST TO JOIN <span style={{ fontSize: 22, marginLeft: 6 }}>+</span>
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <i className="bi bi-hourglass-split" style={{ fontSize: 48, color: '#23225c', marginBottom: 16 }}></i>
            <p style={{ color: '#666', fontSize: 18 }}>Loading your subjects...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <i className="bi bi-exclamation-triangle" style={{ fontSize: 48, color: '#dc3545', marginBottom: 16 }}></i>
            <p style={{ color: '#dc3545', fontSize: 18 }}>{error}</p>
          </div>
        ) : groups.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <i className="bi bi-people" style={{ fontSize: 64, color: '#ccc', marginBottom: 20, display: 'block' }}></i>
            <h3 style={{ color: '#666', fontSize: 20, marginBottom: 8, fontWeight: 600 }}>No Subjects Found</h3>
            <p style={{ color: '#999', fontSize: 16, marginBottom: 24 }}>You're not enrolled in any subjects yet</p>
            <p style={{ color: '#666', fontSize: 14 }}>Request to join a subject using the "Request to Join Subject" button above</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 40 }}>
            {groups.map((group, idx) => (
              <GroupCard 
                key={group._id} 
                group={group}
                onDotsClick={() => setModalIdx(idx)} 
              />
            ))}
          </div>
        )}
        {modalIdx !== null && groups[modalIdx] && (
          <GroupDetailsModal card={groups[modalIdx]} onClose={() => setModalIdx(null)} />
        )}

        {showJoinModal && (
          <div style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            width: '100vw', 
            height: '100vh', 
            background: 'rgba(0,0,0,0.25)', 
            zIndex: 9999, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <div style={{ 
              background: '#fff', 
              borderRadius: 16, 
              padding: 36, 
              width: 400,
              maxWidth: '90vw',
              boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
              position: 'relative'
            }}>
              <button 
                onClick={() => setShowJoinModal(false)} 
                style={{ 
                  position: 'absolute', 
                  top: 18, 
                  right: 18, 
                  background: 'transparent', 
                  border: 'none', 
                  fontSize: 28, 
                  color: '#232323', 
                  cursor: 'pointer', 
                  fontWeight: 700 
                }}
              >
                &times;
              </button>
              <h2 style={{ 
                margin: '0 0 24px 0', 
                fontSize: 24, 
                fontWeight: 700, 
                color: 'black' 
              }}>
                Request to Join Subject
              </h2>
              <form onSubmit={handleJoinRequest}>
                <div style={{ marginBottom: 24 }}>
                  <label 
                    htmlFor="groupId" 
                    style={{ 
                      display: 'block', 
                      marginBottom: 8, 
                      fontSize: 15, 
                      fontWeight: 600, 
                      color: 'black' 
                    }}
                  >
                    Enter Group ID
                  </label>
                  <input
                    id="groupId"
                    type="text"
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    placeholder="abc-defg-hijk"
                    style={{
                      width: '85',
                      padding: '12px 16px',
                      fontSize: 16,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      background: '#fff',
                      color: 'black'
                    }}
                    required
                  />
                </div>
                <div style={{ 
                  display: 'flex', 
                  gap: 12, 
                  justifyContent: 'flex-end' 
                }}>
                  <button
                    type="button"
                    onClick={() => setShowJoinModal(false)}
                    style={{
                      padding: '10px 24px',
                      border: 'none',
                      borderRadius: 8,
                      fontSize: 15,
                      fontWeight: 600,
                      background: '#ff4444',
                      color: '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '10px 24px',
                      border: 'none',
                      borderRadius: 8,
                      fontSize: 15,
                      fontWeight: 600,
                      background: '#7CFC00',
                      color: '#23225c',
                      cursor: 'pointer'
                    }}
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, path, isActive, isLast, onClick }) => {
  const [hover, setHover] = React.useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={onClick} style={{ display: 'flex', alignItems: 'center', padding: '18px 38px', cursor: 'pointer', fontWeight: 600, fontSize: 20, background: isActive ? '#35348a' : hover ? '#35348a' : 'transparent', marginBottom: isLast ? 0 : 12, borderTopLeftRadius: 30, borderBottomLeftRadius: 30, transition: 'background 0.2s' }}>
      <i className={`bi ${icon}`} style={{ fontSize: 26, color: '#fff', marginRight: 22 }}></i>
      <span style={{ fontStyle: 'italic', color: '#fff', letterSpacing: 1 }}>{label}</span>
    </div>
  );
};

const GroupCard = ({ group, onDotsClick }) => {
  const instructorName = group.instructorId ? 
    `${group.instructorId.firstName} ${group.instructorId.lastName}` : 
    'Unknown Instructor';
  
  // Show total invited members (same behavior as instructor cards)
  const totalMembers = Array.isArray(group.members) ? group.members.length : 0;
  
  const scheduleTime = group.timeScheduleLocal || (group.timeSchedule ? 
    new Date(group.timeSchedule).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    }) : 'TBD');

  // Check if current user is restricted
  let currentUserId = null;
  try {
    const u = localStorage.getItem('user');
    const parsed = u ? JSON.parse(u) : null;
    currentUserId = parsed && parsed._id ? parsed._id : null;
  } catch {}
  const currentUserMember = group.members ? 
    group.members.find(m => m.userId.toString() === currentUserId) : null;
  
  const isRestricted = currentUserMember ? currentUserMember.isRestricted : false;
  const restrictionReason = currentUserMember ? currentUserMember.restrictionReason : null;
  
  // Check if session is currently active
  const now = new Date();
  const sessionTime = group.timeSchedule ? new Date(group.timeSchedule) : null;
  const isSessionActive = sessionTime && now >= sessionTime && now <= new Date(sessionTime.getTime() + 2 * 60 * 60 * 1000); // 2 hours window

  // Handle click to open Google Meet link
  const handleCardClick = (e) => {
    // Prevent click if dots button was clicked
    if (e.target.closest('.three-dots-button')) {
      return;
    }
    
    if (group.meetingLink) {
      // Open Google Meet link in new tab
      window.open(group.meetingLink, '_blank');
    } else {
      alert('No meeting link available for this group');
    }
  };

  return (
    <div 
      style={{ 
        background: '#fff', 
        borderRadius: 16, 
        overflow: 'hidden', 
        boxShadow: '0 2px 8px rgba(44,44,84,0.08)', 
        minHeight: 220, 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'flex-start', 
        width: '100%',
        border: isRestricted ? '3px solid #dc3545' : 'none',
        opacity: isRestricted ? 0.7 : 1,
        cursor: 'pointer',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
      }}
      onClick={handleCardClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(44,44,84,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(44,44,84,0.08)';
      }}
    >
      {/* Restriction Banner */}
      {isRestricted && (
        <div style={{ 
          background: '#dc3545', 
          color: 'white', 
          padding: '8px 16px', 
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          🚫 RESTRICTED: {restrictionReason}
        </div>
      )}
      
      <div style={{ background: '#23225c', padding: '20px 18px 10px 18px', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 22, letterSpacing: 1, lineHeight: 1 }}>{group.groupName}</div>
        <div style={{ fontWeight: 400, fontSize: 15, color: '#fff', marginTop: 6 }}>{instructorName}</div>
        <div style={{ fontSize: 12, color: '#fff', marginTop: 8, opacity: 0.8 }}>
          <i className="bi bi-cursor" style={{ marginRight: 4 }}></i>
          Click to join meeting
        </div>
      </div>
      <div style={{ background: '#FFD600', padding: '18px', borderBottomLeftRadius: 16, borderBottomRightRadius: 16, display: 'flex', flexDirection: 'column', height: 120, justifyContent: 'space-between', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <i className="bi bi-camera-video-fill" style={{ fontSize: 28, color: '#23225c', marginTop: 2 }}></i>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 16, color: '#23225c', lineHeight: 1 }}>{group.section}</span>
            <span style={{ fontWeight: 500, fontSize: 13, color: '#23225c', marginTop: 2 }}>
              {group.day} at {scheduleTime}
            </span>
            {isSessionActive && (
              <span style={{ 
                fontWeight: 600, 
                fontSize: 12, 
                color: '#28a745', 
                marginTop: 2,
                background: '#d4edda',
                padding: '2px 6px',
                borderRadius: '4px'
              }}>
                🔴 LIVE SESSION
              </span>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', width: '100%' }}>
          <i className="bi bi-three-dots three-dots-button" style={{ fontSize: 24, color: '#23225c', opacity: 0.8, cursor: 'pointer' }} onClick={onDotsClick}></i>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="bi bi-people-fill" style={{ fontSize: 28, color: '#23225c' }}></i>
            <span style={{ fontWeight: 700, fontSize: 20, color: '#23225c' }}>{totalMembers}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const GroupDetailsModal = ({ card, onClose }) => (
  <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.25)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ background: '#fff', border: '1px solid #232323', borderRadius: 6, padding: 36, minWidth: 420, maxWidth: 600, width: '90vw', boxShadow: '0 8px 32px rgba(0,0,0,0.18)', position: 'relative' }}>
      <button onClick={onClose} style={{ position: 'absolute', top: 18, right: 18, background: 'transparent', border: 'none', fontSize: 28, color: '#232323', cursor: 'pointer', fontWeight: 700 }}>&times;</button>
      <div style={{ fontStyle: 'italic', fontWeight: 700, fontSize: 32, marginBottom: 18, color: 'black' }}>DETAILS</div>
      <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 14, columnGap: 18, fontSize: 20, marginBottom: 36, color: "Black" }}>
        <div>Group Name:</div><div>{card.groupName || card.section || 'N/A'}</div>
        <div>Schedule:</div><div>{card.timeScheduleLocal || card.day || 'N/A'}</div>
        <div>Section:</div><div>{card.section || 'N/A'}</div>
        <div>Instructor:</div><div>{card.instructorId?.firstName && card.instructorId?.lastName ? `${card.instructorId.firstName} ${card.instructorId.lastName}` : 'N/A'}</div>
        <div>Meeting Link:</div><div>{card.meetingLink ? 'Available' : 'Not set'}</div>
        <div>Members:</div><div>{card.members?.length || 0}</div>
      </div>
      <div style={{ fontStyle: 'italic', fontWeight: 700, fontSize: 24, marginBottom: 10, color: 'black' }}>Group Information</div>
      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 10, fontSize: 19, color: 'black' }}>
        <div>Status:</div><div>{card.members?.find(m => {
          try {
            const user = JSON.parse(localStorage.getItem('user'));
            return m.userId === user?._id;
          } catch {
            return false;
          }
        })?.status || 'Not enrolled'}</div>
        <div>Joined:</div><div>{card.members?.find(m => {
          try {
            const user = JSON.parse(localStorage.getItem('user'));
            return m.userId === user?._id;
          } catch {
            return false;
          }
        })?.joinedAt ? new Date(card.members.find(m => {
          try {
            const user = JSON.parse(localStorage.getItem('user'));
            return m.userId === user?._id;
          } catch {
            return false;
          }
        }).joinedAt).toLocaleDateString() : 'N/A'}</div>
      </div>
    </div>
  </div>
);

export default Group;
