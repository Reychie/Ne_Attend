import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

const CreateGroup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    groupName: '',
    timeSchedule: '',
    day: '',
    meetingLink: '',
    lateRuleTime: '15',
    section: '',
    description: '',
    date: '',
    time: ''
  });
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      if ((name === 'date' || name === 'time') && newData.date && newData.time) {
        newData.timeSchedule = `${newData.date}T${newData.time}:00`;
      }
      return newData;
    });
  };

  const handleCreateGroup = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.groupName || !formData.date || !formData.time || !formData.day || !formData.meetingLink || !formData.section) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    const timeSchedule = `${formData.date}T${formData.time}:00`;

    try {
      let instructorId = undefined;
      try {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        if (user && user._id) instructorId = user._id;
      } catch {}
      if (!instructorId) {
        setError('Not authenticated. Please login again.');
        setLoading(false);
        return;
      }

      const groupData = {
        groupName: formData.groupName,
        description: formData.description,
        instructorId,
        timeSchedule: timeSchedule,
        timeScheduleLocal: new Date(`${formData.date}T${formData.time}:00`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        day: formData.day,
        meetingLink: formData.meetingLink,
        section: formData.section,
        lateRuleTime: parseInt(formData.lateRuleTime),
        members: members.map(email => email)
      };

      const response = await fetch('http://127.0.0.1:8000/api/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(groupData)
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Subject created successfully!');
        setTimeout(() => {
          navigate('/Group2');
        }, 2000);
      } else {
        setError(result.message || result.error || 'Failed to create subject');
      }
    } catch (error) {
      setError(`Failed to create subject: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // --- INVITE MODAL LOGIC ---
  const handleInvite = () => {
    setShowInviteModal(true);
  };

  const handleSearchUser = async () => {
    if (!searchEmail.trim()) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/users/search?email=${encodeURIComponent(searchEmail)}`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setSearchResults(data);
      } else if (data.email) {
        setSearchResults([data]);
      } else {
        setSearchResults([]);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleAddMember = (email) => {
    if (!members.includes(email)) {
      setMembers(prev => [...prev, email]);
    }
    setShowInviteModal(false);
    setSearchEmail('');
    setSearchResults([]);
  };

  const removeMember = (index) => {
    setMembers(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalContent}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.backButton} onClick={() => navigate('/instructor-dashboard')}>
            <i className="bi bi-arrow-left" style={{ fontSize: 24 }}></i>
          </div>
          <h2 style={styles.title}>SUBJECT</h2>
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
              placeholder="IT ELECTIVE"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>DESCRIPTION</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter group description..."
              style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
            />
          </div>

          <div style={styles.rowContainer}>
            <div style={styles.halfWidth}>
              <label style={styles.label}>DATE</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                style={styles.input}
                required
              />
            </div>
            <div style={styles.halfWidth}>
              <label style={styles.label}>TIME</label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>DAY</label>
            <select
              name="day"
              value={formData.day}
              onChange={handleInputChange}
              style={styles.input}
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
              placeholder="abc-defg-hijk"
              style={styles.input}
            />
          </div>

          <div style={styles.rowContainer}>
            <div style={styles.halfWidth}>
              <label style={styles.label}>LATE RULE TIME</label>
              <select
                name="lateRuleTime"
                value={formData.lateRuleTime}
                onChange={handleInputChange}
                style={styles.select}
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
                placeholder="Section Name"
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <div style={styles.memberHeader}>
              <label style={styles.label}>MEMBER</label>
              <button type="button" onClick={handleInvite} style={styles.inviteButton}>
                Invite
              </button>
            </div>
            <div style={styles.memberList}>
              {members.length === 0 ? (
                <div style={styles.emptyState}>
                  <i className="bi bi-people" style={{ fontSize: 24, color: '#ccc', marginBottom: 8 }}></i>
                  <p style={{ color: '#666', margin: 0 }}>No members added yet</p>
                </div>
              ) : (
                members.map((email, idx) => (
                  <div key={idx} style={styles.memberItem}>
                    <div style={styles.memberAvatar}>
                      <i className="bi bi-person-fill"></i>
                    </div>
                    <span style={styles.memberEmail}>{email}</span>
                    <button
                      type="button"
                      onClick={() => removeMember(idx)}
                      style={styles.removeButton}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {error && <div style={styles.errorMessage}><i className="bi bi-exclamation-triangle-fill"></i>{error}</div>}
          {success && <div style={styles.successMessage}><i className="bi bi-check-circle-fill"></i>{success}</div>}

          <div style={styles.buttonContainer}>
            <button
              type="button"
              onClick={handleCreateGroup}
              style={styles.saveButton}
              disabled={loading}
            >
              {loading ? (
                <>
                  <i className="bi bi-hourglass-split"></i> Creating...
                </>
              ) : (
                <>
                  <i className="bi bi-plus-circle"></i> Create Subject
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* --- INVITE MEMBER MODAL --- */}
      {showInviteModal && (
        <div style={styles.inviteOverlay}>
          <div style={styles.inviteModal}>
            <div style={styles.inviteHeader}>
              <h3 style={{ margin: 0, color: '#23225c' }}>Invite Member</h3>
              <button onClick={() => setShowInviteModal(false)} style={styles.closeButton}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
            <div style={{ marginTop: 16 }}>
              <input
                type="email"
                placeholder="Search by email..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                style={styles.input}
              />
              <button
                onClick={handleSearchUser}
                disabled={searching}
                style={{ ...styles.inviteButton, width: '100%', marginTop: 12 }}
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </div>
            <div style={{ marginTop: 16 }}>
              {searchResults.length > 0 ? (
                searchResults.map((user, idx) => (
                  <div key={idx} style={styles.searchItem}>
                    <i className="bi bi-person-circle" style={{ color: '#23225c', fontSize: 20 }}></i>
                    <span style={{ flex: 1, marginLeft: 10 }}>{user.email}</span>
                    <button
                      style={styles.addBtn}
                      onClick={() => handleAddMember(user.email)}
                    >
                      Add
                    </button>
                  </div>
                ))
              ) : (
                !searching && <p style={{ color: '#666', textAlign: 'center' }}>No results</p>
              )}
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
    color: '#23225c'
  },
  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    color: '#23225c'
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
    color: '#23225c'
  },
  input: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#000000' // Changed to black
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
    color: '#000000' // Changed to black
  },
  memberHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  inviteButton: {
    backgroundColor: '#7CFC00',
    color: '#23225c',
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
    color: '#000000' // Changed to black
  },
  buttonContainer: {
    display: 'flex',
    justifyContent: 'flex-end', // Changed from space-between
    marginTop: 32
  },
  rightButtons: {
    display: 'flex',
    gap: 16
  },
  saveButton: {
    padding: '12px 24px',
    backgroundColor: '#23225c',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    ':disabled': {
      backgroundColor: '#ccc',
      cursor: 'not-allowed'
    }
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#666'
  },
  removeButton: {
    background: 'transparent',
    border: 'none',
    color: '#ff4444',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto'
  },
  errorMessage: {
    background: '#f8d7da',
    color: '#721c24',
    border: '1px solid #f5c6cb',
    borderRadius: 8,
    padding: '12px 16px',
    marginBottom: 16,
    display: 'flex',
    alignItems: 'center',
    gap: 8
  },
  successMessage: {
    background: '#d4edda',
    color: '#155724',
    border: '1px solid #c3e6cb',
    borderRadius: 8,
    padding: '12px 16px',
    marginBottom: 16,
    display: 'flex',
    alignItems: 'center',
    gap: 8
  },
    inviteOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1100,
  },
  inviteModal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 400,
    padding: 24,
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
  },
  inviteHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeButton: {
    border: 'none',
    background: 'transparent',
    color: '#23225c',
    cursor: 'pointer',
    fontSize: 18,
  },
  searchItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid #eee',
  },
  addBtn: {
    backgroundColor: '#23225c',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '6px 12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export default CreateGroup;