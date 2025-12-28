import React, { useState, useEffect } from 'react';

const EditUserModal = ({ isOpen, onClose, user, userType, onSave }) => {
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({ ...user });
    }
  }, [user]);

  if (!isOpen || !user) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate save operation
      await new Promise(resolve => setTimeout(resolve, 500));
      onSave(formData);
      onClose();
    } catch (error) {
      alert('Error saving user information');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div style={styles.overlay} onClick={handleOverlayClick}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes modalFadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .edit-modal-close {
          transition: all 0.3s ease;
        }
        .edit-modal-close:hover {
          background: rgba(255, 255, 255, 0.2) !important;
          transform: rotate(90deg);
        }
        .edit-modal-input {
          transition: all 0.2s ease;
        }
        .edit-modal-input:focus {
          border-color: #23225c !important;
          box-shadow: 0 0 0 3px rgba(35, 34, 92, 0.1) !important;
        }
        .edit-modal-cancel {
          transition: all 0.2s ease;
        }
        .edit-modal-cancel:hover {
          background: #6c757d !important;
          color: #fff !important;
        }
        .edit-modal-save {
          transition: all 0.2s ease;
        }
        .edit-modal-save:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4) !important;
        }
        .edit-modal-save:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>
              <i className={`bi ${userType === 'instructor' ? 'bi-person-badge' : 'bi-person-fill'}`} style={{ marginRight: 10 }}></i>
              Edit {userType === 'instructor' ? 'Instructor' : 'Student'} Information
            </h2>
            <p style={styles.subtitle}>Update user details and profile information</p>
          </div>
          <button onClick={onClose} style={styles.closeBtn} className="edit-modal-close" aria-label="Close modal">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Content */}
        <div style={styles.content}>
          {/* Basic Information Section */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <i className="bi bi-person-circle" style={{ marginRight: 8 }}></i>
              Basic Information
            </h3>
            <div style={styles.grid}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>First Name</label>
                <input
                  type="text"
                  value={formData.name?.split(' ')[0] || ''}
                  onChange={(e) => {
                    const lastName = formData.name?.split(' ').slice(1).join(' ') || '';
                    handleChange('name', `${e.target.value} ${lastName}`.trim());
                  }}
                  style={styles.input}
                  className="edit-modal-input"
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Last Name</label>
                <input
                  type="text"
                  value={formData.name?.split(' ').slice(1).join(' ') || ''}
                  onChange={(e) => {
                    const firstName = formData.name?.split(' ')[0] || '';
                    handleChange('name', `${firstName} ${e.target.value}`.trim());
                  }}
                  style={styles.input}
                  className="edit-modal-input"
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Email</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleChange('email', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone || ''}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                  placeholder="+63 912 345 6789"
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Password</label>
                <input
                  type="text"
                  value={formData.password || ''}
                  onChange={(e) => handleChange('password', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Status</label>
                <select
                  value={formData.active || 'Active'}
                  onChange={(e) => handleChange('active', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              {userType === 'student' && (
                <div style={{...styles.fieldGroup, gridColumn: '1 / -1'}}>
                  <label style={styles.label}>Address</label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="Complete residential address"
                    style={styles.input}
                    className="edit-modal-input"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Academic/Professional Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <i className="bi bi-building" style={{ marginRight: 8 }}></i>
              {userType === 'instructor' ? 'Professional Information' : 'Academic Information'}
            </h3>
            <div style={styles.grid}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Department</label>
                <select
                  value={formData.department || ''}
                  onChange={(e) => handleChange('department', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                >
                  <option value="">Select Department</option>
                  <option value="IT">IT</option>
                </select>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>{userType === 'instructor' ? 'Program' : 'Course'}</label>
                <select
                  value={formData.course || ''}
                  onChange={(e) => handleChange('course', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                >
                  <option value="">Select Course</option>
                  <option value="BSIT">BSIT</option>
                </select>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>School Year</label>
                <select
                  value={formData.schoolYear || ''}
                  onChange={(e) => handleChange('schoolYear', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                >
                  <option value="">Select School Year</option>
                  <option value="2025-2026">2025-2026</option>
                </select>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Semester</label>
                <select
                  value={formData.semester || ''}
                  onChange={(e) => handleChange('semester', e.target.value)}
                  style={styles.input}
                  className="edit-modal-input"
                >
                  <option value="">Select Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                </select>
              </div>

              {/* Student-Specific Fields */}
              {userType === 'student' && (
                <>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Section</label>
                    <input
                      type="text"
                      value={formData.section || ''}
                      onChange={(e) => handleChange('section', e.target.value)}
                      placeholder="e.g., BSIT 3A"
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Year Level</label>
                    <input
                      type="text"
                      value={formData.yearLevel || ''}
                      onChange={(e) => handleChange('yearLevel', e.target.value)}
                      placeholder="e.g., 3rd Year - BSIT 3A"
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Date of Birth</label>
                    <input
                      type="date"
                      value={formData.dateOfBirth || ''}
                      onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Guardian Name</label>
                    <input
                      type="text"
                      value={formData.guardianName || ''}
                      onChange={(e) => handleChange('guardianName', e.target.value)}
                      style={styles.input}
                      className="edit-modal-input"
                      placeholder="Parent or Guardian Full Name"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Guardian Phone</label>
                    <input
                      type="tel"
                      value={formData.guardianPhone || ''}
                      onChange={(e) => handleChange('guardianPhone', e.target.value)}
                      style={styles.input}
                      className="edit-modal-input"
                      placeholder="+63 912 345 6789"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Guardian Relation</label>
                    <select
                      value={formData.guardianRelation || ''}
                      onChange={(e) => handleChange('guardianRelation', e.target.value)}
                      style={styles.input}
                      className="edit-modal-input"
                    >
                      <option value="">Select Relation</option>
                      <option value="Mother">Mother</option>
                      <option value="Father">Father</option>
                      <option value="Guardian">Guardian</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </>
              )}

              {/* Instructor-Specific Fields */}
              {userType === 'instructor' && (
                <>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Office Location</label>
                    <input
                      type="text"
                      value={formData.officeLocation || ''}
                      onChange={(e) => handleChange('officeLocation', e.target.value)}
                      placeholder="e.g., Room 301, IT Building"
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Office Hours</label>
                    <input
                      type="text"
                      value={formData.officeHours || ''}
                      onChange={(e) => handleChange('officeHours', e.target.value)}
                      placeholder="e.g., Mon-Fri: 10:00 AM - 12:00 PM"
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Education</label>
                    <input
                      type="text"
                      value={formData.education || ''}
                      onChange={(e) => handleChange('education', e.target.value)}
                      placeholder="e.g., Master of Science in IT"
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Experience</label>
                    <input
                      type="text"
                      value={formData.experience || ''}
                      onChange={(e) => handleChange('experience', e.target.value)}
                      placeholder="e.g., 10 years"
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                  <div style={{...styles.fieldGroup, gridColumn: '1 / -1'}}>
                    <label style={styles.label}>Specialization</label>
                    <input
                      type="text"
                      value={formData.specialization || ''}
                      onChange={(e) => handleChange('specialization', e.target.value)}
                      placeholder="e.g., Web Development, Database Management"
                      style={styles.input}
                      className="edit-modal-input"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Emergency Contact Section - Student Only */}
          {userType === 'student' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                <i className="bi bi-exclamation-triangle" style={{ marginRight: 10 }}></i>
                Emergency Contact
              </h3>
              <div style={styles.grid}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Emergency Contact Name</label>
                  <input
                    type="text"
                    value={formData.emergencyContact || ''}
                    onChange={(e) => handleChange('emergencyContact', e.target.value)}
                    placeholder="Emergency contact person"
                    style={styles.input}
                    className="edit-modal-input"
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Emergency Contact Phone</label>
                  <input
                    type="tel"
                    value={formData.emergencyPhone || ''}
                    onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                    placeholder="+63 912 345 6789"
                    style={styles.input}
                    className="edit-modal-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Academic Performance Section - Student Only */}
          {userType === 'student' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                <i className="bi bi-graph-up" style={{ marginRight: 10 }}></i>
                Academic Performance
              </h3>
              <div style={styles.grid}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>GPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.0"
                    value={formData.gpa || ''}
                    onChange={(e) => handleChange('gpa', e.target.value)}
                    placeholder="e.g., 3.75"
                    style={styles.input}
                    className="edit-modal-input"
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Total Units</label>
                  <input
                    type="number"
                    value={formData.units || ''}
                    onChange={(e) => handleChange('units', e.target.value)}
                    placeholder="e.g., 21"
                    style={styles.input}
                    className="edit-modal-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Biography Section - Instructor Only */}
          {userType === 'instructor' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                <i className="bi bi-person-badge" style={{ marginRight: 10 }}></i>
                Professional Biography
              </h3>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Biography</label>
                <textarea
                  value={formData.bio || ''}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  placeholder="Enter professional biography..."
                  style={styles.textarea}
                  className="edit-modal-input"
                  rows={4}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button 
            onClick={onClose} 
            style={styles.cancelBtn} 
            className="edit-modal-cancel"
            disabled={isSaving}
          >
            <i className="bi bi-x-circle" style={{ marginRight: 8 }}></i>
            Cancel
          </button>
          <button 
            onClick={handleSave} 
            style={styles.saveBtn} 
            className="edit-modal-save"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <div style={styles.spinner}></div>
                <span style={{ marginLeft: 8 }}>Saving...</span>
              </>
            ) : (
              <>
                <i className="bi bi-check-circle" style={{ marginRight: 8 }}></i>
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
    padding: 20,
    animation: 'fadeIn 0.2s ease-out'
  },
  modal: {
    background: '#fff',
    borderRadius: 20,
    width: '90%',
    maxWidth: 900,
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    overflow: 'hidden',
    animation: 'modalFadeIn 0.3s ease-out'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '28px 32px',
    borderBottom: '2px solid #EFEFFB',
    background: 'linear-gradient(135deg, #23225c 0%, #35348a 100%)',
    color: '#fff'
  },
  title: {
    fontSize: 24,
    fontWeight: 800,
    margin: 0,
    color: '#fff',
    display: 'flex',
    alignItems: 'center'
  },
  subtitle: {
    fontSize: 14,
    color: '#d7d8ff',
    margin: '6px 0 0 0',
    fontWeight: 500
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    fontSize: 24,
    cursor: 'pointer',
    padding: 8,
    borderRadius: 8,
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    padding: '32px',
    background: '#f8f9fa'
  },
  section: {
    background: '#fff',
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    border: '1px solid #e9ecef'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#23225c',
    marginBottom: 20,
    paddingBottom: 12,
    borderBottom: '2px solid #EFEFFB',
    display: 'flex',
    alignItems: 'center'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: 20
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    fontSize: 13,
    fontWeight: 700,
    color: '#495057',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  input: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '2px solid #e9ecef',
    fontSize: 15,
    color: '#23225c',
    outline: 'none',
    transition: 'all 0.2s',
    fontWeight: 500,
    background: '#fff'
  },
  textarea: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '2px solid #e9ecef',
    fontSize: 15,
    color: '#23225c',
    outline: 'none',
    transition: 'all 0.2s',
    fontWeight: 500,
    background: '#fff',
    fontFamily: 'inherit',
    resize: 'vertical',
    minHeight: 100,
    lineHeight: 1.6
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    padding: '20px 32px',
    borderTop: '2px solid #EFEFFB',
    background: '#fff'
  },
  cancelBtn: {
    padding: '12px 24px',
    borderRadius: 10,
    border: '2px solid #6c757d',
    background: '#fff',
    color: '#6c757d',
    fontWeight: 700,
    fontSize: 15,
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center'
  },
  saveBtn: {
    padding: '12px 24px',
    borderRadius: 10,
    border: 'none',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
    display: 'flex',
    alignItems: 'center'
  },
  spinner: {
    width: 16,
    height: 16,
    border: '2px solid #ffffff40',
    borderTop: '2px solid #ffffff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  }
};

export default EditUserModal;

