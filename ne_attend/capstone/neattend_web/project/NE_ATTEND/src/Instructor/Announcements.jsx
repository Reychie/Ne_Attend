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

const Announcements = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'medium',
    isPinned: false,
    targetAudience: 'all'
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchAnnouncements(parsedUser._id);
    }
  }, []);

  const fetchAnnouncements = async (instructorId) => {
    try {
      setLoading(true);
      const response = await fetch(`http://127.0.0.1:8000/api/announcements/instructor/${instructorId}`);
      const data = await response.json();

      if (data.success) {
        setAnnouncements(data.data || []);
      } else {
        setError(data.message || 'Failed to fetch announcements');
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
      setError('Failed to fetch announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content || !user) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const url = editingAnnouncement
        ? `http://127.0.0.1:8000/api/announcements/${editingAnnouncement._id}`
        : 'http://127.0.0.1:8000/api/announcements';

      const method = editingAnnouncement ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          instructorId: user._id
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(editingAnnouncement ? 'Announcement updated!' : 'Announcement posted!');
        setShowForm(false);
        setFormData({ title: '', content: '', priority: 'medium', isPinned: false, targetAudience: 'all' });
        setEditingAnnouncement(null);
        fetchAnnouncements(user._id);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to save announcement');
      }
    } catch (err) {
      console.error('Error saving announcement:', err);
      setError('Failed to save announcement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/announcements/${id}`, { method: 'DELETE' });
      const data = await response.json();

      if (data.success) {
        setSuccess('Announcement deleted!');
        fetchAnnouncements(user._id);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to delete');
      }
    } catch (err) {
      setError('Failed to delete announcement');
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
              {showNotifications && (
                <div style={{ position: 'absolute', right: 0, top: '130%', background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 250 }}>
                  <div style={{ padding: '10px 16px', fontSize: 14, color: '#23225c', borderBottom: '1px solid #eee' }}>New responses received</div>
                </div>
              )}
            </div>
            <img src="https://i.abcnewsfe.com/a/0a1c6627-6fdd-4cc3-8edf-d80790509c5a/emoji-1-abc-221220_1671573538915_hpEmbed_1x1.jpg" alt="Profile" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
            <div onClick={() => setShowDropdown(!showDropdown)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', border: '1px solid #ccc', borderRadius: 20, background: 'black', cursor: 'pointer', fontWeight: 700, fontSize: 16, minWidth: 100, color: '#fff' }}>
              Instructor <i className="bi bi-caret-down-fill" />
            </div>
            {showDropdown && (
              <div style={{ position: 'absolute', top: '100%', right: 0, background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 99, minWidth: 180 }}>
                <div onClick={() => navigate('/I_Profile')} style={dropdownItemStyle}>View Profile</div>
              </div>
            )}
          </div>
        </div>

        {success && <div style={{ background: '#d4edda', color: '#155724', padding: 12, borderRadius: 8, marginBottom: 20, border: '1px solid #c3e6cb' }}>{success}</div>}
        {error && <div style={{ background: '#f8d7da', color: '#721c24', padding: 12, borderRadius: 8, marginBottom: 20, border: '1px solid #f5c6cb' }}>{error}</div>}

        <div style={{ marginBottom: 24 }}>
          <button onClick={() => { setShowForm(true); setEditingAnnouncement(null); setFormData({ title: '', content: '', priority: 'medium', isPinned: false, targetAudience: 'all' }); }} style={{ background: '#7CFC00', color: '#23225c', padding: '12px 24px', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 15 }}>
            <i className="bi bi-plus-lg"></i> POST ANNOUNCEMENT
          </button>
        </div>

        {showForm && (
          <div style={{ background: '#fff', padding: 40, borderRadius: 16, marginBottom: 30, boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#23225c', fontSize: 24, fontWeight: 700 }}>{editingAnnouncement ? 'Edit Announcement' : 'New Announcement'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Title *</label>
                <input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} style={inputStyle} required />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Content *</label>
                <textarea value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} rows={6} style={inputStyle} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Priority</label>
                  <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })} style={inputStyle}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', marginTop: 28 }}>
                    <input type="checkbox" checked={formData.isPinned} onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })} style={{ marginRight: 8 }} />
                    <span style={{ color: '#23225c', fontWeight: 600 }}>Pin this announcement</span>
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => { setShowForm(false); setEditingAnnouncement(null); }} style={{ ...buttonStyle, background: '#ff4444' }}>Cancel</button>
                <button type="submit" disabled={loading} style={{ ...buttonStyle, background: '#201B51', opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Posting...' : (editingAnnouncement ? 'Update' : 'Post')}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading && !showForm ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#23225c' }}>Loading announcements...</div>
        ) : announcements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', background: '#fff', borderRadius: 16 }}>
            <i className="bi bi-megaphone" style={{ fontSize: 64, color: '#ccc' }}></i>
            <h3 style={{ color: '#666', fontSize: 20, margin: '16px 0 8px 0' }}>No Announcements</h3>
            <p style={{ color: '#999' }}>Post your first announcement to get started</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 20 }}>
            {announcements.map((announcement) => (
              <div key={announcement._id} style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', borderLeft: `4px solid ${getPriorityColor(announcement.priority)}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      {announcement.isPinned && <i className="bi bi-pin-fill" style={{ color: '#FF9800' }}></i>}
                      <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#23225c' }}>{announcement.title}</h3>
                      <span style={{ padding: '4px 12px', borderRadius: 12, background: '#e3f2fd', color: getPriorityColor(announcement.priority), fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>
                        {announcement.priority}
                      </span>
                    </div>
                    <p style={{ color: '#666', fontSize: 15, lineHeight: 1.6, margin: '12px 0' }}>{announcement.content}</p>
                    <div style={{ fontSize: 13, color: '#999', marginTop: 12 }}>
                      Posted: {new Date(announcement.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { setEditingAnnouncement(announcement); setFormData({ title: announcement.title, content: announcement.content, priority: announcement.priority, isPinned: announcement.isPinned, targetAudience: announcement.targetAudience }); setShowForm(true); }} style={{ padding: '8px 12px', background: '#FFD600', color: '#23225c', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button onClick={() => handleDelete(announcement._id)} style={{ padding: '8px 12px', background: '#ff4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
                      <i className="bi bi-trash"></i>
                    </button>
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
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', padding: '18px 38px', cursor: 'pointer', fontWeight: 600, fontSize: 20, background: isActive ? '#35348a' : hover ? '#35348a' : 'transparent', marginBottom: isLast ? 0 : 12, borderTopLeftRadius: 30, borderBottomLeftRadius: 30, transition: 'background 0.2s' }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={onClick}>
      <i className={`bi ${icon}`} style={{ fontSize: 26, color: '#fff', marginRight: 22 }}></i>
      <span style={{ fontStyle: 'italic', color: '#fff', textAlign: 'left' }}>{label}</span>
    </div>
  );
};

const dropdownItemStyle = { padding: '10px 16px', cursor: 'pointer', fontSize: 15, color: '#23225c', fontWeight: 500, borderBottom: '1px solid #eee', background: '#fff' };
const labelStyle = { display: 'block', marginBottom: 8, color: '#23225c', fontWeight: 600, fontSize: 14 };
const inputStyle = { width: '100%', padding: '12px 16px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15, color: '#333', backgroundColor: '#fff', outline: 'none' };
const buttonStyle = { padding: '12px 24px', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, color: '#fff', cursor: 'pointer' };

export default Announcements;

