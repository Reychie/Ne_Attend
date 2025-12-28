import React, { useState } from 'react';

const ViewUserModal = ({ isOpen, onClose, user, userType }) => {
  const [expandedSections, setExpandedSections] = useState({});

  if (!isOpen || !user) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const toggleSection = (subjectIdx, sectionIdx) => {
    const key = `${subjectIdx}-${sectionIdx}`;
    setExpandedSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div style={styles.overlay} onClick={handleOverlayClick}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .view-modal-close:hover {
          background: rgba(255, 255, 255, 0.2) !important;
          transform: rotate(90deg);
        }
        .student-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(40, 167, 69, 0.2);
          border-color: #28a745;
          background: #e8f5e9 !important;
        }
        .expand-toggle-btn:hover {
          background: rgba(35, 34, 92, 0.1) !important;
          transform: scale(1.1);
        }
        .students-header-hover:hover {
          background: #e9ecef !important;
          box-shadow: 0 2px 8px rgba(40, 167, 69, 0.15);
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
            max-height: 0;
          }
          to {
            opacity: 1;
            transform: translateY(0);
            max-height: 500px;
          }
        }
        .students-grid-animated {
          animation: slideDown 0.3s ease-out forwards;
        }
      `}</style>
      
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <img src={user.profile} alt={user.name} style={styles.profileImage} />
            <div>
              <h2 style={styles.title}>{user.name}</h2>
              <p style={styles.subtitle}>
                {userType === 'instructor' ? (
                  <>
                    <i className="bi bi-person-badge" style={{ marginRight: 6 }}></i>
                    Instructor
                  </>
                ) : (
                  <>
                    <i className="bi bi-mortarboard-fill" style={{ marginRight: 6 }}></i>
                    Student
                  </>
                )}
                <span style={{ margin: '0 8px', opacity: 0.5 }}>•</span>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: 12,
                  background: user.active === 'Active' ? '#28a74550' : '#dc354550',
                  color: user.active === 'Active' ? '#28a745' : '#dc3545',
                  fontWeight: 700,
                  fontSize: 12
                }}>
                  {user.active}
                </span>
              </p>
            </div>
          </div>
          <button onClick={onClose} style={styles.closeBtn} className="view-modal-close" aria-label="Close modal">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Content */}
        <div style={styles.content}>
          {/* Basic Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <i className="bi bi-person-circle" style={{ marginRight: 10 }}></i>
              Basic Information
            </h3>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>
                  <i className="bi bi-card-text" style={{ marginRight: 6 }}></i>
                  User ID
                </div>
                <div style={styles.infoValue}>{user.id}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>
                  <i className="bi bi-envelope" style={{ marginRight: 6 }}></i>
                  Email
                </div>
                <div style={styles.infoValue}>{user.email}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>
                  <i className="bi bi-telephone" style={{ marginRight: 6 }}></i>
                  Phone
                </div>
                <div style={styles.infoValue}>{user.phone || 'N/A'}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>
                  <i className="bi bi-key" style={{ marginRight: 6 }}></i>
                  Password
                </div>
                <div style={{...styles.infoValue, fontFamily: 'monospace'}}>{user.password}</div>
              </div>
              {userType === 'student' && user.address && (
                <div style={{...styles.infoItem, gridColumn: '1 / -1'}}>
                  <div style={styles.infoLabel}>
                    <i className="bi bi-geo-alt" style={{ marginRight: 6 }}></i>
                    Address
                  </div>
                  <div style={styles.infoValue}>{user.address}</div>
                </div>
              )}
            </div>
          </div>

          {/* Academic/Professional Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <i className="bi bi-building" style={{ marginRight: 10 }}></i>
              {userType === 'instructor' ? 'Professional Information' : 'Academic Information'}
            </h3>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>
                  <i className="bi bi-diagram-3" style={{ marginRight: 6 }}></i>
                  Department
                </div>
                <div style={styles.infoValue}>{user.department}</div>
              </div>
              {user.course && (
                <div style={styles.infoItem}>
                  <div style={styles.infoLabel}>
                    <i className="bi bi-book" style={{ marginRight: 6 }}></i>
                    {userType === 'instructor' ? 'Program' : 'Course'}
                  </div>
                  <div style={styles.infoValue}>{user.course}</div>
                </div>
              )}
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>
                  <i className="bi bi-calendar-event" style={{ marginRight: 6 }}></i>
                  School Year
                </div>
                <div style={styles.infoValue}>{user.schoolYear}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>
                  <i className="bi bi-calendar3" style={{ marginRight: 6 }}></i>
                  Semester
                </div>
                <div style={styles.infoValue}>{user.semester}</div>
              </div>

              {/* Student-Specific Fields */}
              {userType === 'student' && (
                <>
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-layout-text-sidebar" style={{ marginRight: 6 }}></i>
                      Section
                    </div>
                    <div style={styles.infoValue}>{user.section}</div>
                  </div>
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-bar-chart-steps" style={{ marginRight: 6 }}></i>
                      Year Level
                    </div>
                    <div style={styles.infoValue}>{user.yearLevel}</div>
                  </div>
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-cake2" style={{ marginRight: 6 }}></i>
                      Date of Birth
                    </div>
                    <div style={styles.infoValue}>
                      {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      }) : 'N/A'}
                    </div>
                  </div>
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-person-hearts" style={{ marginRight: 6 }}></i>
                      Guardian Name
                    </div>
                    <div style={styles.infoValue}>{user.guardianName || 'N/A'}</div>
                  </div>
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-telephone-forward" style={{ marginRight: 6 }}></i>
                      Guardian Phone
                    </div>
                    <div style={styles.infoValue}>{user.guardianPhone || 'N/A'}</div>
                  </div>
                  {user.guardianRelation && (
                    <div style={styles.infoItem}>
                      <div style={styles.infoLabel}>
                        <i className="bi bi-person-lines-fill" style={{ marginRight: 6 }}></i>
                        Guardian Relation
                      </div>
                      <div style={styles.infoValue}>{user.guardianRelation}</div>
                    </div>
                  )}
                </>
              )}

              {/* Instructor-Specific Fields */}
              {userType === 'instructor' && (
                <>
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-geo-alt" style={{ marginRight: 6 }}></i>
                      Office Location
                    </div>
                    <div style={styles.infoValue}>{user.officeLocation}</div>
                  </div>
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-clock-history" style={{ marginRight: 6 }}></i>
                      Office Hours
                    </div>
                    <div style={styles.infoValue}>{user.officeHours}</div>
                  </div>
                  {user.education && (
                    <div style={styles.infoItem}>
                      <div style={styles.infoLabel}>
                        <i className="bi bi-mortarboard" style={{ marginRight: 6 }}></i>
                        Education
                      </div>
                      <div style={styles.infoValue}>{user.education}</div>
                    </div>
                  )}
                  {user.experience && (
                    <div style={styles.infoItem}>
                      <div style={styles.infoLabel}>
                        <i className="bi bi-briefcase" style={{ marginRight: 6 }}></i>
                        Experience
                      </div>
                      <div style={styles.infoValue}>{user.experience}</div>
                    </div>
                  )}
                  {user.specialization && (
                    <div style={{...styles.infoItem, gridColumn: '1 / -1'}}>
                      <div style={styles.infoLabel}>
                        <i className="bi bi-star" style={{ marginRight: 6 }}></i>
                        Specialization
                      </div>
                      <div style={styles.infoValue}>{user.specialization}</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Emergency Contact Section - Student Only */}
          {userType === 'student' && (user.emergencyContact || user.emergencyPhone) && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                <i className="bi bi-exclamation-triangle" style={{ marginRight: 10 }}></i>
                Emergency Contact
              </h3>
              <div style={styles.infoGrid}>
                {user.emergencyContact && (
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-person-fill-exclamation" style={{ marginRight: 6 }}></i>
                      Contact Name
                    </div>
                    <div style={styles.infoValue}>{user.emergencyContact}</div>
                  </div>
                )}
                {user.emergencyPhone && (
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-telephone-plus" style={{ marginRight: 6 }}></i>
                      Contact Phone
                    </div>
                    <div style={styles.infoValue}>{user.emergencyPhone}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Academic Performance - Student Only */}
          {userType === 'student' && (user.gpa || user.units) && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                <i className="bi bi-graph-up" style={{ marginRight: 10 }}></i>
                Academic Performance
              </h3>
              <div style={styles.infoGrid}>
                {user.gpa && (
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-award" style={{ marginRight: 6 }}></i>
                      GPA
                    </div>
                    <div style={{...styles.infoValue, color: parseFloat(user.gpa) >= 3.5 ? '#28a745' : '#23225c', fontWeight: 700}}>
                      {user.gpa}
                    </div>
                  </div>
                )}
                {user.units && (
                  <div style={styles.infoItem}>
                    <div style={styles.infoLabel}>
                      <i className="bi bi-journal-check" style={{ marginRight: 6 }}></i>
                      Total Units
                    </div>
                    <div style={styles.infoValue}>{user.units} units</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Biography Section - Instructor Only */}
          {userType === 'instructor' && user.bio && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                <i className="bi bi-person-badge" style={{ marginRight: 10 }}></i>
                Biography
              </h3>
              <div style={styles.bioText}>
                {user.bio}
              </div>
            </div>
          )}

          {/* Subjects Section */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <i className="bi bi-book" style={{ marginRight: 10 }}></i>
              {userType === 'instructor' ? 'Teaching Assignments' : 'Enrolled Subjects'}
            </h3>
            <div style={styles.subjectsGrid}>
              {user.subjects && user.subjects.length > 0 ? (
                user.subjects.map((subject, idx) => (
                  <div key={idx} style={styles.subjectCard}>
                    <div style={styles.subjectHeader}>
                      <i className="bi bi-journal-text" style={{ marginRight: 8, color: '#23225c' }}></i>
                      <span style={styles.subjectName}>{subject.name}</span>
                    </div>
                    <div style={styles.sectionsContainer}>
                      {subject.sections.map((section, secIdx) => {
                        const sectionKey = `${idx}-${secIdx}`;
                        const isExpanded = expandedSections[sectionKey];
                        
                        return (
                          <div key={secIdx} style={styles.sectionItem}>
                            <div style={styles.sectionBadge}>
                              <i className="bi bi-people" style={{ marginRight: 6, fontSize: 14 }}></i>
                              {section.name}
                            </div>
                            {userType === 'instructor' && section.students && section.students.length > 0 && (
                              <div style={styles.studentsList}>
                                <div 
                                  style={styles.studentsHeader}
                                  className="students-header-hover"
                                  onClick={() => toggleSection(idx, secIdx)}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                                    <i className="bi bi-person-badge" style={{ marginRight: 6, fontSize: 13, color: '#28a745' }}></i>
                                    <span style={styles.studentsCount}>
                                      {section.students.length} {section.students.length === 1 ? 'Student' : 'Students'}
                                    </span>
                                  </div>
                                  <button 
                                    style={styles.expandButton}
                                    className="expand-toggle-btn"
                                    aria-label={isExpanded ? 'Collapse students' : 'Expand students'}
                                  >
                                    <i className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`} style={{ fontSize: 14 }}></i>
                                  </button>
                                </div>
                                {isExpanded && (
                                  <div style={styles.studentsGrid} className="students-grid-animated">
                                    {section.students.map((student, studIdx) => (
                                      <div key={studIdx} style={styles.studentItem} className="student-item">
                                        <img src={student.profile} alt={student.name} style={styles.studentAvatar} />
                                        <span style={styles.studentName}>{student.name}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                            {userType === 'student' && section.instructor && section.instructor.length > 0 && (
                              <div style={styles.instructorList}>
                                {section.instructor.map((inst, instIdx) => (
                                  <div key={instIdx} style={styles.instructorItem}>
                                    <img src={inst.profile} alt={inst.name} style={styles.instructorAvatar} />
                                    <span style={styles.instructorName}>{inst.name}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div style={styles.noData}>
                  <i className="bi bi-inbox" style={{ fontSize: 48, color: '#ccc', marginBottom: 12 }}></i>
                  <p>No subjects assigned</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button onClick={onClose} style={styles.closeButton}>
            <i className="bi bi-x-circle" style={{ marginRight: 8 }}></i>
            Close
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
    background: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(6px)',
    padding: 20,
    animation: 'fadeIn 0.2s ease-out'
  },
  modal: {
    background: '#fff',
    borderRadius: 20,
    width: '90%',
    maxWidth: 1000,
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 25px 70px rgba(0,0,0,0.4)',
    overflow: 'hidden',
    animation: 'modalSlideIn 0.3s ease-out'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '32px',
    background: 'linear-gradient(135deg, #23225c 0%, #35348a 100%)',
    color: '#fff',
    borderBottom: '3px solid #FFD600'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 20
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: '50%',
    border: '4px solid #fff',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    objectFit: 'cover'
  },
  title: {
    fontSize: 28,
    fontWeight: 800,
    margin: '0 0 8px 0',
    color: '#fff'
  },
  subtitle: {
    fontSize: 16,
    color: '#d7d8ff',
    margin: 0,
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center'
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    fontSize: 24,
    cursor: 'pointer',
    padding: 12,
    borderRadius: 10,
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    padding: '32px',
    background: '#f8f9fa'
  },
  section: {
    background: '#fff',
    borderRadius: 16,
    padding: 28,
    marginBottom: 24,
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    border: '1px solid #e9ecef'
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 800,
    color: '#23225c',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottom: '3px solid #EFEFFB',
    display: 'flex',
    alignItems: 'center'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 24
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: '#6c757d',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    display: 'flex',
    alignItems: 'center'
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 600,
    color: '#23225c',
    padding: '12px 16px',
    background: '#f8f9fa',
    borderRadius: 8,
    border: '1px solid #e9ecef'
  },
  subjectsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: 20
  },
  subjectCard: {
    background: '#fff',
    border: '2px solid #e9ecef',
    borderRadius: 12,
    padding: 20,
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  },
  subjectHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottom: '2px solid #EFEFFB'
  },
  subjectName: {
    fontSize: 17,
    fontWeight: 700,
    color: '#23225c'
  },
  sectionsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12
  },
  sectionItem: {
    background: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    border: '1px solid #e9ecef'
  },
  sectionBadge: {
    fontSize: 15,
    fontWeight: 600,
    color: '#495057',
    marginBottom: 8,
    display: 'flex',
    alignItems: 'center'
  },
  studentsBadge: {
    fontSize: 13,
    color: '#28a745',
    fontWeight: 600,
    background: '#d4edda',
    padding: '4px 10px',
    borderRadius: 6,
    display: 'inline-block'
  },
  studentsList: {
    marginTop: 12,
    background: '#fff',
    padding: 12,
    borderRadius: 8,
    border: '1px solid #e0e0e0'
  },
  studentsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    background: '#f8f9fa',
    borderRadius: 6,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    marginBottom: 10
  },
  studentsCount: {
    fontSize: 13,
    color: '#28a745',
    fontWeight: 600
  },
  expandButton: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#23225c',
    transition: 'all 0.2s ease',
    marginLeft: 8
  },
  studentsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 10
  },
  studentItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    background: '#f8f9fa',
    borderRadius: 6,
    border: '1px solid #dee2e6',
    transition: 'all 0.2s ease'
  },
  studentAvatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: '2px solid #28a745',
    objectFit: 'cover'
  },
  studentName: {
    fontSize: 14,
    fontWeight: 600,
    color: '#23225c',
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  instructorList: {
    marginTop: 8
  },
  instructorItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    background: '#fff',
    borderRadius: 6,
    border: '1px solid #dee2e6'
  },
  instructorAvatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: '2px solid #23225c'
  },
  instructorName: {
    fontSize: 14,
    fontWeight: 600,
    color: '#23225c'
  },
  noData: {
    textAlign: 'center',
    padding: 40,
    color: '#999',
    fontSize: 15
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    padding: '20px 32px',
    borderTop: '2px solid #EFEFFB',
    background: '#fff'
  },
  closeButton: {
    padding: '12px 28px',
    borderRadius: 10,
    border: '2px solid #23225c',
    background: '#23225c',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    boxShadow: '0 4px 12px rgba(35, 34, 92, 0.3)'
  },
  bioText: {
    fontSize: 15,
    lineHeight: 1.8,
    color: '#495057',
    padding: '16px',
    background: '#f8f9fa',
    borderRadius: 8,
    border: '1px solid #e9ecef',
    textAlign: 'justify'
  }
};

export default ViewUserModal;

