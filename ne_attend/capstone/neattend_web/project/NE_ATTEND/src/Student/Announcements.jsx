import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { logout } from '../utils/auth';

const navItems = [
  { icon: 'bi-speedometer2', label: 'DASHBOARD', path: '/dashboard' },
  { icon: 'bi-calendar-check', label: 'ATTENDANCE LOGS', path: '/attendance-logs' },
  { icon: 'bi-megaphone', label: 'ANNOUNCEMENTS', path: '/student-announcements' },
  { icon: 'bi-journal-text', label: 'NOTES', path: '/notes' },
  { icon: 'bi-people-fill', label: 'SUBJECT', path: '/group' },
  { icon: 'bi-box-arrow-right', label: 'LOGOUT', path: '/logout' },
];

const StudentAnnouncements = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchAnnouncements(parsedUser._id);
    }
  }, []);

  const fetchAnnouncements = async (studentId) => {
    try {
      setLoading(true);
      const response = await fetch(`http://127.0.0.1:8000/api/announcements/student/${studentId}`);
      const data = await response.json();

      if (data.success) {
        setAnnouncements(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (announcementId) => {
    try {
      await fetch(`http://127.0.0.1:8000/api/announcements/${announcementId}/read`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      });
      
      // Update local state
      setAnnouncements(announcements.map(a => 
        a._id === announcementId ? { ...a, isRead: true } : a
      ));
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleNavigation = (path) => {
    if (path === '/logout') {
      logout(navigate);
    } else {
      navigate(path);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#F44336';
      case 'high': return '#FF9800';
      case 'medium': return '#2196F3';
      default: return '#9E9E9E';
    }
  };

  const unreadCount = announcements.filter(a => !a.isRead).length;

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#f4f6fb', fontFamily: 'Segoe UI, sans-serif' }}>
      <aside style={{ width: 290, background: '#201B51', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', boxShadow: '2px 0 16px rgba(44,44,84,0.08)', height: '100vh' }}>
        <img src={logo} alt="Logo" style={{ width: 300, height: 200, objectFit: 'contain', borderRadius: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.10)', marginBottom: 60 }} />
        <nav style={{ width: '100%', overflowY: 'auto', flex: 1 }}>
          {navItems.map((item, idx) => (
            <SidebarItem key={item.label} icon={item.icon} label={item.label} path={item.path} isActive={location.pathname === item.path} isLast={idx === navItems.length - 1} onClick={() => handleNavigation(item.path)} />
          ))}
        </nav>
      </aside>

      <main style={{ flex: 1, padding: '48px 60px', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 36, color: '#23225c' }}>ANNOUNCEMENTS</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
            <div style={{ position: 'relative' }}>
              <i className="bi bi-bell-fill" style={{ fontSize: 22, color: '#23225c', cursor: 'pointer' }} onClick={() => setShowNotifications(!showNotifications)} />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: -6, right: -6, background: '#F44336', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                  {unreadCount}
                </span>
              )}
              {showNotifications && (
                <div style={{ position: 'absolute', right: 0, top: '130%', background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 250 }}>
                  <div style={{ padding: '10px 16px', fontSize: 14, color: '#23225c', borderBottom: '1px solid #eee' }}>{unreadCount} unread announcements</div>
                </div>
              )}
            </div>
            <img src="https://i.abcnewsfe.com/a/0a1c6627-6fdd-4cc3-8edf-d80790509c5a/emoji-1-abc-221220_1671573538915_hpEmbed_1x1.jpg" alt="Profile" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
            <div onClick={() => setShowDropdown(!showDropdown)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', border: '1px solid #ccc', borderRadius: 20, background: 'black', cursor: 'pointer', fontWeight: 700, fontSize: 16, minWidth: 100, color: '#fff' }}>
              Student Name <i className="bi bi-caret-down-fill" />
            </div>
            {showDropdown && (
              <div style={{ position: 'absolute', top: '100%', right: 0, background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 99, minWidth: 180 }}>
                <div onClick={() => navigate('/profile')} style={dropdownItemStyle}>View Profile</div>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#23225c' }}>Loading announcements...</div>
        ) : announcements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', background: '#fff', borderRadius: 16 }}>
            <i className="bi bi-megaphone" style={{ fontSize: 64, color: '#ccc' }}></i>
            <h3 style={{ color: '#666', fontSize: 20, margin: '16px 0 8px 0' }}>No Announcements</h3>
            <p style={{ color: '#999' }}>No announcements have been posted yet</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 20 }}>
            {announcements.map((announcement) => (
              <div 
                key={announcement._id} 
                style={{ 
                  background: '#fff', 
                  borderRadius: 16, 
                  padding: 24, 
                  boxShadow: '0 4px 16px rgba(0,0,0,0.06)', 
                  borderLeft: `4px solid ${getPriorityColor(announcement.priority)}`,
                  opacity: announcement.isRead ? 0.7 : 1,
                  cursor: 'pointer'
                }}
                onClick={() => !announcement.isRead && markAsRead(announcement._id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      {announcement.isPinned && <i className="bi bi-pin-fill" style={{ color: '#FF9800' }}></i>}
                      {!announcement.isRead && <span style={{ background: '#F44336', color: '#fff', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700 }}>NEW</span>}
                      <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#23225c' }}>{announcement.title}</h3>
                      <span style={{ padding: '4px 12px', borderRadius: 12, background: '#e3f2fd', color: getPriorityColor(announcement.priority), fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>
                        {announcement.priority}
                      </span>
                    </div>
                    <p style={{ color: '#666', fontSize: 15, lineHeight: 1.6, margin: '12px 0' }}>{announcement.content}</p>
                    <div style={{ display: 'flex', gap: 20, fontSize: 13, color: '#999', marginTop: 12 }}>
                      <div>
                        <i className="bi bi-person"></i> {announcement.instructorId?.firstName} {announcement.instructorId?.lastName}
                      </div>
                      <div>
                        <i className="bi bi-clock"></i> {new Date(announcement.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, isActive, isLast, onClick }) => {
  const [hover, setHover] = useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '18px 38px', cursor: 'pointer', fontWeight: 600, fontSize: 20, background: isActive ? '#35348a' : hover ? '#35348a' : 'transparent', marginBottom: isLast ? 0 : 12, borderTopLeftRadius: 30, borderBottomLeftRadius: 30, transition: 'background 0.2s' }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={onClick}>
      <i className={`bi ${icon}`} style={{ fontSize: 26, color: '#fff', marginRight: 22 }}></i>
      <span style={{ fontStyle: 'italic', color: '#fff', letterSpacing: 1 }}>{label}</span>
    </div>
  );
};

const dropdownItemStyle = { padding: '10px 16px', cursor: 'pointer', fontSize: 15, color: '#23225c', fontWeight: 500, borderBottom: '1px solid #eee', background: '#fff' };

export default StudentAnnouncements;

