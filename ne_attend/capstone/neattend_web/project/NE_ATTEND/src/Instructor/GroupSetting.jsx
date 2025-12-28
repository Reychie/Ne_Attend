import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

const GroupSettings = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    groupName: '',
    timeSchedule: '',
    day: '',
    meetingLink: '',
    lateRuleTime: '15',
    section: ''
  });
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [originalTimeSchedule, setOriginalTimeSchedule] = useState('');
  const [dirty, setDirty] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const toLocalTimeInput = (dateLike) => {
    if (!dateLike) return '';
    const d = new Date(dateLike);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  useEffect(() => {
    const abort = new AbortController();
    const fetchGroup = async () => {
      setLoading(true);
      setError('');
      try {
        let currentUserId = null;
        try {
          const u = localStorage.getItem('user');
          const parsed = u ? JSON.parse(u) : null;
          currentUserId = parsed && parsed._id ? parsed._id : null;
        } catch {}
        const res = await fetch(`http://127.0.0.1:8000/api/groups/${id}` , { signal: abort.signal });
        const data = await res.json();
        if (data.success && data.data) {
          const g = data.data;
          if (currentUserId && g.instructorId && g.instructorId._id && g.instructorId._id !== currentUserId) {
            setError('You do not have access to this group.');
            setLoading(false);
            return;
          }
          setOriginalTimeSchedule(g.timeSchedule || '');
          setFormData({
            groupName: g.groupName || '',
            timeSchedule: toLocalTimeInput(g.timeSchedule),
            day: g.day || '',
            meetingLink: g.meetingLink || '',
            lateRuleTime: String(typeof g.lateRuleTime === 'number' ? g.lateRuleTime : 15),
            section: g.section || ''
          });
          setMembers((g.members || []).map(m => m.userId?.email || ''));
        } else {
          setError(data.message || data.error || 'Failed to load group');
        }
      } catch (e) {
        if (e.name === 'AbortError') return;
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchGroup();
    return () => abort.abort();
  }, [id]);

  const handleDeleteGroup = async () => {
    if (!isEditing) return;
    if (!window.confirm('Are you sure you want to delete this group?')) return;
    try {
      await fetch(`http://127.0.0.1:8000/api/groups/${id}`, { method: 'DELETE' });
      navigate('/Group2');
    } catch {}
  };

  const handleInvite = () => {
    if (!isEditing) return;
    setShowInviteModal(true);
  };

  const handleInviteConfirm = () => {
    if (inviteEmail && inviteEmail.trim()) {
      const emailTrimmed = inviteEmail.trim();
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailTrimmed)) {
        alert('Please enter a valid email address');
        return;
      }
      // Check if email already exists
      if (members.includes(emailTrimmed)) {
        alert('This email is already in the member list');
        return;
      }
      setMembers(prev => [...prev, emailTrimmed]);
      setDirty(true);
      setInviteEmail('');
      setShowInviteModal(false);
    }
  };

  const handleInviteCancel = () => {
    setInviteEmail('');
    setShowInviteModal(false);
  };

  const [saving, setSaving] = useState(false);

  const handleSaveChanges = async () => {
    if (saving) return;
    try {
      setSaving(true);
      // Preserve original date part; update only time (in local tz)
      let newTimeScheduleISO = originalTimeSchedule || new Date().toISOString();
      if (formData.timeSchedule) {
        const base = originalTimeSchedule ? new Date(originalTimeSchedule) : new Date();
        const [hh, mm] = formData.timeSchedule.split(':');
        base.setHours(parseInt(hh || '0', 10), parseInt(mm || '0', 10), 0, 0);
        newTimeScheduleISO = base.toISOString();
      }

      const body = {
        groupName: formData.groupName,
        description: formData.groupName,
        timeSchedule: newTimeScheduleISO,
        timeScheduleLocal: (() => {
          if (!formData.timeSchedule) return '';
          const [hh, mm] = formData.timeSchedule.split(':');
          const d = new Date(); d.setHours(parseInt(hh||'0',10), parseInt(mm||'0',10), 0, 0);
          return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        })(),
        day: formData.day,
        meetingLink: (formData.meetingLink || '').trim(),
        section: formData.section,
        lateRuleTime: parseInt(formData.lateRuleTime || '15', 10),
        members: members.map(e => ({ email: e }))
      };
      const res = await fetch(`http://127.0.0.1:8000/api/groups/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.message || data.error || 'Failed to save');
        return;
      }
      const g = data.data;
      setOriginalTimeSchedule(g.timeSchedule || newTimeScheduleISO);
      setFormData({
        groupName: g.groupName || '',
        timeSchedule: toLocalTimeInput(g.timeSchedule),
        day: g.day || '',
        meetingLink: g.meetingLink || '',
        lateRuleTime: String(typeof g.lateRuleTime === 'number' ? g.lateRuleTime : 15),
        section: g.section || ''
      });
      setMembers((g.members || []).map(m => m.userId?.email || ''));
      setIsEditing(false);
      setDirty(false);
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (e) => {
    if (!isEditing) return;
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setDirty(true);
  };

  const handleStartSession = async () => {
    if (isEditing || dirty) {
      await handleSaveChanges();
    }
    navigate('/Group2');
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalContent}>
        {loading && <div>Loading...</div>}
        {error && !loading && <div style={{ color:'#b91c1c' }}>Error: {error}</div>}
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.backButton} onClick={() => navigate('/Group2')}>
            <i className="bi bi-arrow-left" style={{ fontSize: 24 }}></i>
          </div>
          <h2 style={styles.title}>SUBJECT SETTINGS</h2>
          <button 
            onClick={() => isEditing ? handleSaveChanges() : setIsEditing(true)}
            style={{
              ...styles.editButton,
              backgroundColor: isEditing ? '#7CFC00' : '#23225c',
              opacity: saving ? 0.7 : 1,
              cursor: saving ? 'not-allowed' : 'pointer'
            }}
            disabled={saving}
          >
            {isEditing ? (saving ? 'Saving...' : 'Save Changes') : 'Edit Subject'}
          </button>
        </div>

        {/* Form */}
        <div style={styles.formContainer}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>SUBJECT NAME</label>
            <input 
              type="text"
              name="groupName"
              value={formData.groupName}
              onChange={handleInputChange}
              style={{
                ...styles.input,
                backgroundColor: isEditing ? '#fff' : '#f5f5f5',
                cursor: isEditing ? 'text' : 'default'
              }}
              readOnly={!isEditing}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>TIME SCHEDULE</label>
            <input 
              type="time"
              name="timeSchedule"
              value={formData.timeSchedule}
              onChange={handleInputChange}
              style={{
                ...styles.input,
                backgroundColor: isEditing ? '#fff' : '#f5f5f5',
                cursor: isEditing ? 'text' : 'default'
              }}
              readOnly={!isEditing}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>DAY</label>
            <select 
              name="day"
              value={formData.day}
              onChange={handleInputChange}
              style={{
                ...styles.select,
                backgroundColor: isEditing ? '#fff' : '#f5f5f5',
                cursor: isEditing ? 'pointer' : 'default'
              }}
              disabled={!isEditing}
            >
              <option value="">Select Day</option>
              <option value="monday">Monday</option>
              <option value="tuesday">Tuesday</option>
              <option value="wednesday">Wednesday</option>
              <option value="thursday">Thursday</option>
              <option value="friday">Friday</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>MEETING LINK</label>
            <input 
              type="text"
              name="meetingLink"
              value={formData.meetingLink}
              onChange={handleInputChange}
              style={{
                ...styles.input,
                backgroundColor: isEditing ? '#fff' : '#f5f5f5',
                cursor: isEditing ? 'text' : 'default'
              }}
              readOnly={!isEditing}
            />
          </div>

          <div style={styles.rowContainer}>
            <div style={styles.halfWidth}>
              <label style={styles.label}>LATE RULE TIME</label>
              <select 
                name="lateRuleTime"
                value={formData.lateRuleTime}
                onChange={handleInputChange}
                style={{
                  ...styles.select,
                  backgroundColor: isEditing ? '#fff' : '#f5f5f5',
                  cursor: isEditing ? 'pointer' : 'default'
                }}
                disabled={!isEditing}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
              </select>
            </div>
            <div style={styles.halfWidth}>
              <label style={styles.label}>SECTION</label>
              <input 
                type="text"
                name="section"
                value={formData.section}
                onChange={handleInputChange}
                style={{
                  ...styles.input,
                  backgroundColor: isEditing ? '#fff' : '#f5f5f5',
                  cursor: isEditing ? 'text' : 'default'
                }}
                readOnly={!isEditing}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <div style={styles.memberHeader}>
              <label style={styles.label}>MEMBER</label>
              <button 
                type="button"
                onClick={handleInvite}
                style={{
                  ...styles.inviteButton,
                  opacity: isEditing ? 1 : 0.5,
                  cursor: isEditing ? 'pointer' : 'not-allowed'
                }}
                disabled={!isEditing}
              >
                Invite
              </button>
            </div>
            <div style={styles.memberList}>
              {members.map((email, idx) => (
                <div key={idx} style={styles.memberItem}>
                  <div style={styles.memberAvatar}>
                    <i className="bi bi-person-fill"></i>
                  </div>
                  <span style={styles.memberEmail}>{email}</span>
                  {isEditing && (
                    <button style={styles.removeButton}>
                      <i className="bi bi-x-lg"></i>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={styles.buttonContainer}>
            <button 
              type="button"
              onClick={handleDeleteGroup}
              style={{
                ...styles.deleteButton,
                opacity: isEditing ? 1 : 0.5,
                cursor: isEditing ? 'pointer' : 'not-allowed'
              }}
              disabled={!isEditing}
            >
              DELETE Group
            </button>
            <button 
              type="button"
              onClick={handleStartSession}
              style={styles.startButton}
            >
              Start Session
            </button>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div style={styles.inviteModalOverlay} onClick={handleInviteCancel}>
          <div style={styles.inviteModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.inviteModalHeader}>
              <h3 style={styles.inviteModalTitle}>Invite Participant</h3>
              <button style={styles.closeButton} onClick={handleInviteCancel}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
            <div style={styles.inviteModalBody}>
              <label style={styles.label}>STUDENT EMAIL</label>
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleInviteConfirm()}
                placeholder="Enter student email address"
                style={styles.inviteInput}
                autoFocus
              />
            </div>
            <div style={styles.inviteModalFooter}>
              <button style={styles.cancelButton} onClick={handleInviteCancel}>
                Cancel
              </button>
              <button style={styles.confirmButton} onClick={handleInviteConfirm}>
                Invite
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '90%',
    maxWidth: 800,
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: '32px 40px'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 32
  },
  backButton: {
    cursor: 'pointer',
    marginRight: 24,
    color: 'black' // Changed from '#23225c'
  },
  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    color: 'black' // Changed from '#23225c'
  },
  formContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  },
  label: {
    fontSize: 14,
    fontWeight: 600,
    color: 'black' // Changed from '#23225c'
  },
  input: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 16,
    color: 'black' // Added color
  },
  rowContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 24
  },
  halfWidth: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  },
  select: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 16,
    backgroundColor: '#fff',
    color: 'black' // Added color
  },
  memberHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  inviteButton: {
    backgroundColor: '#7CFC00',
    color: 'black', // Changed from '#23225c'
    border: 'none',
    padding: '8px 24px',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer'
  },
  memberList: {
    border: '1px solid #ddd',
    borderRadius: 8,
    maxHeight: 200,
    overflowY: 'auto'
  },
  memberItem: {
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    borderBottom: '1px solid #eee'
  },
  memberAvatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    backgroundColor: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  memberEmail: {
    fontSize: 15,
    color: 'black' // Changed from '#333'
  },
  buttonContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 32
  },
  rightButtons: {
    display: 'flex',
    gap: 16
  },
  deleteButton: {
    padding: '12px 24px',
    backgroundColor: '#ff4444',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    width: '200px'
  },
  saveButton: {
    padding: '12px 24px',
    backgroundColor: '#23225c',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer'
  },
  startButton: {
    padding: '12px 24px',
    backgroundColor: '#7CFC00',
    color: 'black', // Changed from '#23225c'
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer'
  },
  editButton: {
    padding: '8px 20px',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    marginLeft: 'auto'
  },
  removeButton: {
    background: 'none',
    border: 'none',
    color: '#ff4444',
    cursor: 'pointer',
    marginLeft: 'auto',
    padding: 4
  },
  inviteModalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000
  },
  inviteModalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 500,
    padding: 0,
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
    animation: 'slideIn 0.3s ease-out'
  },
  inviteModalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #eee'
  },
  inviteModalTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 700,
    color: 'black'
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: 18,
    cursor: 'pointer',
    color: '#666',
    padding: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  inviteModalBody: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12
  },
  inviteInput: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 16,
    backgroundColor: '#fff',
    color: 'black',
    outline: 'none',
    transition: 'border-color 0.2s'
  },
  inviteModalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    padding: '16px 24px',
    borderTop: '1px solid #eee'
  },
  cancelButton: {
    padding: '10px 24px',
    backgroundColor: '#f5f5f5',
    color: 'black',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  confirmButton: {
    padding: '10px 24px',
    backgroundColor: '#7CFC00',
    color: 'black',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  }
};

export default GroupSettings;