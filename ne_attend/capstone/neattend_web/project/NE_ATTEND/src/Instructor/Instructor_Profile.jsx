import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { logout, isAdmin } from '../utils/auth';

ChartJS.register(ArcElement, Tooltip, Legend);

const pieData = [
  { label: 'Present', value: 62.5, color: '#7CFC00' },
  { label: 'Absent', value: 25, color: '#FF5A5A' },
  { label: 'Late', value: 12.5, color: '#FFE066' },
];

const PieChart = ({ data }) => {
  const chartData = {
    labels: data.map(d => d.label),
    datasets: [
      {
        data: data.map(d => d.value),
        backgroundColor: data.map(d => d.color),
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${context.parsed}%`;
          },
        },
      },
    },
  };

  return (
    <div style={{ width: 320, height: 320 }}>
      <Pie data={chartData} options={options} />
    </div>
  );
};

const courseData = {
  BSIT: {
    subjects: [
      'IT ELECTIVE 1',
      'IT ELECTIVE 2',
      'IT ELECTIVE 3',
      'DATABASE MANAGEMENT',
      'WEB DEVELOPMENT',
      'MOBILE DEVELOPMENT',
      'NETWORKING',
      'PROGRAMMING'
    ],
    sections: {
      'IT3': ['IT3R1', 'IT3R2', 'IT3R3', 'IT3R4', 'IT3R5'],
      'IT2': ['IT2R1', 'IT2R2', 'IT2R3', 'IT2R4', 'IT2R5'],
      'IT1': ['IT1R1', 'IT1R2', 'IT1R3', 'IT1R4', 'IT1R5']
    }
  }
};

const InstructorProfile = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [profilePicture, setProfilePicture] = useState(null);
  const [imageScale, setImageScale] = useState(1);
  const [showImageModal, setShowImageModal] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [tempScale, setTempScale] = useState(1);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isEditingProfessional, setIsEditingProfessional] = useState(false);
  const [instructorData, setInstructorData] = useState({
    instructorId: '20221223456',
    fullName: 'Mr. Angelo Alejo',
    email: 'angelo.alejo@gmail.com',
    phone: '+63 912 345 6789',
    department: 'IT',
    course: 'BSIT',
    subjects: ['IT ELECTIVE 1', 'DATABASE MANAGEMENT'],
    sections: ['IT3R1', 'IT3R2'],
    officeRoom: 'Room 301, IT Building',
    officeHours: 'Mon-Fri: 10:00 AM - 12:00 PM',
    bio: 'Experienced IT instructor with a passion for teaching web development and database management. Committed to helping students achieve their full potential.',
    education: 'Master of Science in Information Technology',
    experience: '8 years',
    specialization: 'Web Development, Database Design, Cloud Computing',
    linkedin: '',
    researchGate: '',
    profilePicture: null,
    imageScale: 1,
    notifications: {
      emailAlerts: true,
      studentMessages: true,
      attendanceReports: false,
      systemUpdates: true
    }
  });

  const [activityLog] = useState([
    { date: '2025-10-22', action: 'Logged in', details: 'Login from Windows PC' },
    { date: '2025-10-22', action: 'Updated group settings', details: 'IT3R1 - Database Management' },
    { date: '2025-10-21', action: 'Posted announcement', details: 'Midterm exam schedule' },
    { date: '2025-10-21', action: 'Edited attendance', details: 'Changed status for 3 students' },
    { date: '2025-10-20', action: 'Created new group', details: 'IT3R2 - Web Development' }
  ]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInstructorData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNotificationChange = (key) => {
    setInstructorData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key]
      }
    }));
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes including profile picture and zoom
      const dataToSave = {
        ...instructorData,
        profilePicture,
        imageScale
      };
      console.log('Saving changes:', dataToSave);
      
      // Save to localStorage
      try {
        localStorage.setItem('instructorProfileData', JSON.stringify(dataToSave));
        alert('Profile saved successfully!');
      } catch (error) {
        console.error('Error saving profile:', error);
        alert('Error saving profile. Please try again.');
      }
      
      // TODO: Add API call to save data to backend
    }
    setIsEditing(!isEditing);
  };

  // Load saved profile data from localStorage on mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('instructorProfileData');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setInstructorData(parsed);
        if (parsed.profilePicture) {
          setProfilePicture(parsed.profilePicture);
        }
        if (parsed.imageScale) {
          setImageScale(parsed.imageScale);
        }
      }
    } catch (error) {
      console.error('Error loading saved profile:', error);
    }
  }, []);

  const handleLogout = () => {
    logout(navigate);
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      alert('Password must be at least 6 characters long!');
      return;
    }
    
    // TODO: Add API call to change password
    console.log('Changing password...', { currentPassword: passwordData.currentPassword });
    
    alert('Password changed successfully!');
    setShowPasswordModal(false);
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('Please select a valid image file (JPG, PNG, GIF, or WEBP)');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      
      // Read and show in modal for resizing
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempImage(reader.result);
        setTempScale(1); // Start at 100%
        setShowImageModal(true); // Open resize modal
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfilePicture = () => {
    // Apply the temp image and scale
    setProfilePicture(tempImage);
    setImageScale(tempScale);
    setInstructorData(prev => ({ ...prev, profilePicture: tempImage, imageScale: tempScale }));
    setShowImageModal(false);
  };

  const handleCancelProfilePicture = () => {
    // Discard changes
    setTempImage(null);
    setTempScale(1);
    setShowImageModal(false);
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    fontSize: 16,
    border: '1px solid #e0e0e0',
    borderRadius: 8,
    marginBottom: 18,
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    background: isEditing ? '#fff' : '#f9fafd',
    color: '#000',
    transition: 'border 0.2s, background 0.2s',
  };

  const editableInputStyle = {
    ...inputStyle,
    background: '#fff',
    border: '1px solid #23225c',
  };

  const textareaStyle = {
    ...inputStyle,
    minHeight: 100,
    resize: 'vertical',
    fontFamily: 'inherit'
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f4f6fb' }}>
      {/* Main Content */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        position: 'relative',
      }}>
        {/* Back Button */}
        <div style={{
          position: 'absolute',
          top: 32,
          left: 48,
          cursor: 'pointer',
          fontSize: 28,
          color: '#232323',
          zIndex: 10
        }} onClick={() => navigate('/instructor-dashboard')}>
          <i className="bi bi-arrow-left"></i>
        </div>

        {/* Profile Dropdown */}
        <div style={{
          position: 'absolute',
          top: 32,
          right: 48,
          zIndex: 10,
        }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              borderRadius: 50,
              padding: '10px 20px',
              display: 'flex',
              alignItems: 'center',
              background: '#23225c',
              color: '#ffffff',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            }} onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
              <span style={{
                fontWeight: 'bold',
                fontSize: '16px',
                letterSpacing: '0.5px',
              }}>
                Instructor
              </span>
              <i className="bi bi-caret-down-fill" style={{ marginLeft: 12, fontSize: 14 }}></i>
            </div>

            {isDropdownOpen && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: 12,
                background: '#fff',
                borderRadius: 12,
                boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
                minWidth: 200,
              }}>
                <div style={{
                  padding: '12px 20px',
                  cursor: 'pointer',
                  fontSize: 16,
                  color: '#333',
                  borderBottom: '1px solid #eee'
                }} onClick={() => { setIsDropdownOpen(false); navigate('/instructor-dashboard'); }}>
                  Dashboard
                </div>
                <div style={{
                  padding: '12px 20px',
                  cursor: 'pointer',
                  fontSize: 16,
                  color: '#333',
                }} onClick={handleLogout}>
                  Logout
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Header Section */}
        <div style={{
          background: 'linear-gradient(135deg, #23225c 0%, #1A1850 100%)',
          padding: '48px 48px 32px 48px',
          color: '#fff',
          marginBottom: 32
        }}>
          <div style={{
            maxWidth: 1400,
          margin: '0 auto',
          display: 'flex',
            alignItems: 'center',
          gap: 32,
            marginTop: 40
          }}>
            {/* Editable Profile Picture */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <input
                type="file"
                id="instructor-profile-pic-upload"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleProfilePictureChange}
              />
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: profilePicture ? `url(${profilePicture})` : '#D9D9D9',
                  backgroundSize: `${imageScale * 100}%`,
                  backgroundPosition: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 36,
                  color: '#666',
                  fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
              >
                {!profilePicture && instructorData.fullName.split(' ').map(n => n[0]).join('')}
              </div>
              
              {/* Upload/Edit Button */}
              <label
                htmlFor="instructor-profile-pic-upload"
                style={{
                  background: '#10b981',
                  color: '#fff',
                  padding: '8px 16px',
                  borderRadius: 20,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)';
                }}
              >
                <i className="bi bi-camera-fill"></i>
                {profilePicture ? 'Change Photo' : 'Upload Photo'}
              </label>
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{ 
                margin: 0, 
                fontSize: 32, 
                fontWeight: 800,
                marginBottom: 8 
              }}>
                {instructorData.fullName}
              </h1>
              <div style={{ fontSize: 16, opacity: 0.9, marginBottom: 4 }}>
                {instructorData.department} • {instructorData.course}
              </div>
              <div style={{ fontSize: 15, opacity: 0.8 }}>
                ID: {instructorData.instructorId}
              </div>
            </div>
            {isAdmin() && (
              <button 
                onClick={handleEditToggle}
                style={{
                  padding: '12px 32px',
                  fontSize: 16,
                  fontWeight: 600,
                  borderRadius: 8,
                  cursor: 'pointer',
                  border: 'none',
                  background: isEditing ? '#28a745' : '#7CFC00',
                  color: '#000',
                  transition: 'background 0.2s',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }}
              >
                {isEditing ? 'Save Changes' : 'Edit Profile'}
              </button>
            )}
          </div>
        </div>

        {/* Tabs and Content */}
        <div style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '0 48px 48px 48px',
        }}>
          {/* Tab Buttons */}
          <div style={{
            display: 'flex',
            gap: 12,
            marginBottom: 24,
            borderBottom: '2px solid #e0e0e0',
            paddingBottom: 0
          }}>
            <button 
              onClick={() => setActiveTab('personal')}
              style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'personal' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'personal' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-person-fill" style={{ marginRight: 8 }}></i>
              Personal Info
            </button>
            <button 
              onClick={() => setActiveTab('professional')}
              style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'professional' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'professional' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-briefcase-fill" style={{ marginRight: 8 }}></i>
              Professional
            </button>
            <button 
              onClick={() => setActiveTab('contact')}
              style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'contact' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'contact' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-telephone-fill" style={{ marginRight: 8 }}></i>
              Contact & Office
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'settings' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'settings' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-gear-fill" style={{ marginRight: 8 }}></i>
              Settings
            </button>
            <button 
              onClick={() => setActiveTab('activity')}
              style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'activity' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'activity' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-clock-history" style={{ marginRight: 8 }}></i>
              Activity Log
            </button>
          </div>

          {/* Tab Content */}
          <div style={{ display: 'flex', gap: 32 }}>
            {/* Left Side - Main Content */}
            <div style={{ flex: 2 }}>
              {/* Personal Info Tab */}
              {activeTab === 'personal' && (
          <div style={{
            background: '#fff',
                  borderRadius: 16,
            boxShadow: '0 4px 24px rgba(44,44,84,0.10)',
                  padding: '32px',
          }}>
                  <h3 style={{
                fontWeight: 700,
                fontSize: 22,
                color: '#23225c',
                    marginBottom: 24,
                  }}>
                    Personal Information
                  </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
                    gap: 24,
            }}>
              <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                  Instructor ID
                </div>
                <input
                  name="instructorId"
                  style={isEditing ? editableInputStyle : inputStyle}
                  readOnly={!isEditing}
                  value={instructorData.instructorId}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                  Full Name
                </div>
                <input
                  name="fullName"
                  style={isEditing ? editableInputStyle : inputStyle}
                  readOnly={!isEditing}
                  value={instructorData.fullName}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                  Email Address
                </div>
                <input
                  name="email"
                        type="email"
                  style={isEditing ? editableInputStyle : inputStyle}
                  readOnly={!isEditing}
                  value={instructorData.email}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Phone Number
                      </div>
                      <input
                        name="phone"
                        type="tel"
                        style={isEditing ? editableInputStyle : inputStyle}
                        readOnly={!isEditing}
                        value={instructorData.phone}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                  Department
                </div>
                <select
                  name="department"
                  style={isEditing ? editableInputStyle : inputStyle}
                  disabled={!isEditing}
                  value={instructorData.department}
                  onChange={handleInputChange}
                >
                  <option value="CITC">CITC</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Business">Business</option>
                </select>
              </div>

              <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                  Course
                </div>
                <select
                  name="course"
                  style={isEditing ? editableInputStyle : inputStyle}
                  disabled={!isEditing}
                  value={instructorData.course}
                  onChange={handleInputChange}
                >
                  <option value="BSIT">BS Information Technology</option>
                  <option value="BSCS">BS Computer Science</option>
                </select>
              </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Subjects
                </div>
                <div style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: 8,
                  maxHeight: 200,
                  overflow: 'auto',
                  background: isEditing ? '#fff' : '#f9fafd'
                }}>
                  {courseData[instructorData.course]?.subjects.map((subject) => (
                    <div 
                      key={subject}
                      style={{
                              padding: '10px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        borderBottom: '1px solid #e0e0e0',
                        cursor: isEditing ? 'pointer' : 'default',
                        background: instructorData.subjects.includes(subject) ? '#f0f9ff' : 'transparent'
                      }}
                      onClick={() => {
                        if (!isEditing) return;
                        setInstructorData(prev => ({
                          ...prev,
                          subjects: prev.subjects.includes(subject) 
                            ? prev.subjects.filter(s => s !== subject)
                            : [...prev.subjects, subject]
                        }));
                      }}
                    >
                      <input 
                        type="checkbox"
                        checked={instructorData.subjects.includes(subject)}
                        onChange={() => {}}
                        disabled={!isEditing}
                        style={{ cursor: isEditing ? 'pointer' : 'default' }}
                      />
                            <span style={{ color: '#000', flex: 1 }}>{subject}</span>
                    </div>
                  ))}
                </div>
              </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Sections
                </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {Object.entries(courseData[instructorData.course]?.sections || {}).map(([year, sections]) => (
                    <div key={year}>
                      <div style={{ 
                        fontWeight: 600, 
                        fontSize: 14, 
                        color: '#666', 
                              marginBottom: 8,
                        borderBottom: '1px solid #eee',
                              paddingBottom: 6
                      }}>
                        {year}
                      </div>
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                              gap: 10
                      }}>
                        {sections.map((section) => (
                          <div
                            key={section}
                            style={{
                                    padding: '10px 14px',
                                    borderRadius: 8,
                              border: '1px solid #e0e0e0',
                              cursor: isEditing ? 'pointer' : 'default',
                              background: instructorData.sections.includes(section) 
                                ? '#f0f9ff' 
                                : isEditing ? '#fff' : '#f9fafd',
                                    color: '#000',
                              fontSize: 14,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8
                            }}
                            onClick={() => {
                              if (!isEditing) return;
                              setInstructorData(prev => ({
                                ...prev,
                                sections: prev.sections.includes(section)
                                  ? prev.sections.filter(s => s !== section)
                                  : [...prev.sections, section]
                              }));
                            }}
                          >
                            <input 
                              type="checkbox"
                              checked={instructorData.sections.includes(section)}
                              onChange={() => {}}
                              disabled={!isEditing}
                              style={{ cursor: isEditing ? 'pointer' : 'default' }}
                            />
                            {section}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                </div>
              </div>
            </div>
              )}

              {/* Professional Tab */}
              {activeTab === 'professional' && (
                <div style={{
                  background: '#fff',
                  borderRadius: 16,
                  boxShadow: '0 4px 24px rgba(44,44,84,0.10)',
                  padding: '32px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h3 style={{
                      fontWeight: 700,
                      fontSize: 22,
                      color: '#23225c',
                      margin: 0
                    }}>
                      Professional Details
                    </h3>
                    <button
                      onClick={() => {
                        if (isEditingProfessional) {
                          // Save changes
                          console.log('Saving professional details:', instructorData);
                          // TODO: Add API call
                        }
                        setIsEditingProfessional(!isEditingProfessional);
                      }}
                      style={{
                        padding: '10px 20px',
                        borderRadius: 8,
                        border: 'none',
                        background: isEditingProfessional ? '#28a745' : '#23225c',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8
                      }}
                    >
                      <i className={`bi ${isEditingProfessional ? 'bi-check-circle' : 'bi-pencil-fill'}`}></i>
                      {isEditingProfessional ? 'Save Changes' : 'Edit Professional Info'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        About Me / Teaching Philosophy
                      </div>
                      <textarea
                        name="bio"
                        style={isEditingProfessional ? { ...textareaStyle, border: '1px solid #23225c' } : textareaStyle}
                        readOnly={!isEditingProfessional}
                        value={instructorData.bio}
                        onChange={handleInputChange}
                        placeholder="Share your teaching philosophy and experience..."
                      />
          </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Education Background
                        </div>
                        <input
                          name="education"
                          style={isEditingProfessional ? editableInputStyle : inputStyle}
                          readOnly={!isEditingProfessional}
                          value={instructorData.education}
                          onChange={handleInputChange}
                          placeholder="Highest degree obtained"
                        />
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Years of Experience
                        </div>
                        <input
                          name="experience"
                          style={isEditingProfessional ? editableInputStyle : inputStyle}
                          readOnly={!isEditingProfessional}
                          value={instructorData.experience}
                          onChange={handleInputChange}
                          placeholder="e.g., 8 years"
                        />
                      </div>
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Specialization / Expertise Areas
                      </div>
                      <input
                        name="specialization"
                        style={isEditingProfessional ? editableInputStyle : inputStyle}
                        readOnly={!isEditingProfessional}
                        value={instructorData.specialization}
                        onChange={handleInputChange}
                        placeholder="List your areas of expertise"
                      />
                    </div>

                    <div style={{ borderTop: '1px solid #eee', paddingTop: 24, marginTop: 8 }}>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Professional Links
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            <i className="bi bi-linkedin" style={{ marginRight: 8, color: '#0077b5' }}></i>
                            LinkedIn Profile
                          </div>
                          <input
                            name="linkedin"
                            type="url"
                            style={isEditingProfessional ? editableInputStyle : inputStyle}
                            readOnly={!isEditingProfessional}
                            value={instructorData.linkedin}
                            onChange={handleInputChange}
                            placeholder="https://linkedin.com/in/yourprofile"
                          />
                        </div>

                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            <i className="bi bi-book" style={{ marginRight: 8, color: '#00d0b1' }}></i>
                            ResearchGate Profile
                          </div>
                          <input
                            name="researchGate"
                            type="url"
                            style={isEditingProfessional ? editableInputStyle : inputStyle}
                            readOnly={!isEditingProfessional}
                            value={instructorData.researchGate}
                            onChange={handleInputChange}
                            placeholder="https://researchgate.net/profile/yourprofile"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Contact & Office Tab */}
              {activeTab === 'contact' && (
          <div style={{
            background: '#fff',
                  borderRadius: 16,
            boxShadow: '0 4px 24px rgba(44,44,84,0.10)',
                  padding: '32px',
                }}>
                  <h3 style={{
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#23225c',
                    marginBottom: 24,
                  }}>
                    Contact & Office Information
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          <i className="bi bi-envelope-fill" style={{ marginRight: 8, color: '#23225c' }}></i>
                          Email Address
                        </div>
                        <input
                          name="email"
                          type="email"
                          style={isEditing ? editableInputStyle : inputStyle}
                          readOnly={!isEditing}
                          value={instructorData.email}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          <i className="bi bi-telephone-fill" style={{ marginRight: 8, color: '#23225c' }}></i>
                          Phone Number
                        </div>
                        <input
                          name="phone"
                          type="tel"
                          style={isEditing ? editableInputStyle : inputStyle}
                          readOnly={!isEditing}
                          value={instructorData.phone}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #eee', paddingTop: 24 }}>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Office Details
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            <i className="bi bi-geo-alt-fill" style={{ marginRight: 8, color: '#23225c' }}></i>
                            Office Room / Location
                          </div>
                          <input
                            name="officeRoom"
                            style={isEditing ? editableInputStyle : inputStyle}
                            readOnly={!isEditing}
                            value={instructorData.officeRoom}
                            onChange={handleInputChange}
                            placeholder="Room number and building"
                          />
                        </div>

                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            <i className="bi bi-clock-fill" style={{ marginRight: 8, color: '#23225c' }}></i>
                            Office Hours / Consultation Schedule
                          </div>
                          <input
                            name="officeHours"
                            style={isEditing ? editableInputStyle : inputStyle}
                            readOnly={!isEditing}
                            value={instructorData.officeHours}
                            onChange={handleInputChange}
                            placeholder="e.g., Mon-Fri: 10:00 AM - 12:00 PM"
                          />
                        </div>
                      </div>
                    </div>

            <div style={{
                      background: '#f0f9ff', 
                      padding: 20, 
                      borderRadius: 12,
                      border: '1px solid #bfdbfe'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'start', gap: 12 }}>
                        <i className="bi bi-info-circle-fill" style={{ color: '#2563eb', fontSize: 20, marginTop: 2 }}></i>
                        <div>
                          <div style={{ fontWeight: 600, color: '#1e40af', marginBottom: 4 }}>
                            Contact Information
                          </div>
                          <div style={{ fontSize: 14, color: '#1e40af', lineHeight: 1.6 }}>
                            Students can see this information to schedule consultations or reach out for academic guidance.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div style={{
                  background: '#fff',
                  borderRadius: 16,
                  boxShadow: '0 4px 24px rgba(44,44,84,0.10)',
                  padding: '32px',
                }}>
                  <h3 style={{
              fontWeight: 700,
              fontSize: 22,
              color: '#23225c',
                    marginBottom: 24,
                  }}>
                    Account Settings
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                    {/* Notification Preferences */}
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Notification Preferences
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <label style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '14px 16px',
                          background: '#f9fafd',
                          borderRadius: 8,
                          cursor: 'pointer'
                        }}>
                          <input 
                            type="checkbox"
                            checked={instructorData.notifications.emailAlerts}
                            onChange={() => handleNotificationChange('emailAlerts')}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Email Alerts</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Receive email notifications for important updates</div>
            </div>
                        </label>

                        <label style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '14px 16px',
                          background: '#f9fafd',
                          borderRadius: 8,
                          cursor: 'pointer'
                        }}>
                          <input 
                            type="checkbox"
                            checked={instructorData.notifications.studentMessages}
                            onChange={() => handleNotificationChange('studentMessages')}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Student Messages</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Get notified when students send messages</div>
                          </div>
                        </label>

                        <label style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '14px 16px',
                          background: '#f9fafd',
                          borderRadius: 8,
                          cursor: 'pointer'
                        }}>
                          <input 
                            type="checkbox"
                            checked={instructorData.notifications.attendanceReports}
                            onChange={() => handleNotificationChange('attendanceReports')}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Attendance Reports</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Weekly attendance summary reports</div>
                          </div>
                        </label>

                        <label style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '14px 16px',
                          background: '#f9fafd',
                          borderRadius: 8,
                          cursor: 'pointer'
                        }}>
                          <input 
                            type="checkbox"
                            checked={instructorData.notifications.systemUpdates}
                            onChange={() => handleNotificationChange('systemUpdates')}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>System Updates</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Platform updates and maintenance notifications</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Security Settings */}
                    <div style={{ borderTop: '1px solid #eee', paddingTop: 24 }}>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Security
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <button 
                          onClick={() => setShowPasswordModal(true)}
                          style={{
                            padding: '12px 20px',
                            background: '#fff',
                            border: '1px solid #e0e0e0',
                            borderRadius: 8,
                            fontSize: 15,
                            fontWeight: 600,
                            color: '#23225c',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => e.target.style.background = '#f9fafd'}
                          onMouseLeave={(e) => e.target.style.background = '#fff'}
                        >
                          <i className="bi bi-key-fill"></i>
                          Change Password
                        </button>

                        <button style={{
                          padding: '12px 20px',
                          background: '#fff',
                          border: '1px solid #e0e0e0',
                          borderRadius: 8,
                          fontSize: 15,
                          fontWeight: 600,
                          color: '#23225c',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#f9fafd'}
                        onMouseLeave={(e) => e.target.style.background = '#fff'}
                        >
                          <i className="bi bi-shield-lock-fill"></i>
                          Enable Two-Factor Authentication
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Activity Log Tab */}
              {activeTab === 'activity' && (
            <div style={{
                  background: '#fff',
                  borderRadius: 16,
                  boxShadow: '0 4px 24px rgba(44,44,84,0.10)',
                  padding: '32px',
                }}>
                  <h3 style={{
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#23225c',
                    marginBottom: 24,
                  }}>
                    Recent Activity
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {activityLog.map((activity, index) => (
                      <div 
                        key={index}
                        style={{
                          padding: '16px 0',
                          borderBottom: index < activityLog.length - 1 ? '1px solid #eee' : 'none',
              display: 'flex',
                          gap: 16
                        }}
                      >
                        <div style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: '#f0f9ff',
                          display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
                          color: '#2563eb',
                          fontSize: 18,
                          flexShrink: 0
                        }}>
                          <i className="bi bi-clock-history"></i>
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: '#000', marginBottom: 4 }}>
                            {activity.action}
                          </div>
                          <div style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>
                            {activity.details}
                          </div>
                          <div style={{ fontSize: 13, color: '#999' }}>
                            {new Date(activity.date).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Side - Performance Card */}
            <div style={{ flex: 1 }}>
              <div style={{
                background: '#fff',
                borderRadius: 16,
                boxShadow: '0 4px 24px rgba(44,44,84,0.10)',
                padding: '32px',
                position: 'sticky',
                top: 20
              }}>
                <h3 style={{
                  fontWeight: 700,
                  fontSize: 20,
                  marginBottom: 20,
                  color: '#23225c',
                }}>
                  Class Performance Overview
                </h3>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 24,
            }}>
              <PieChart data={pieData} />
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                    gap: 14,
                    width: '100%'
              }}>
                {pieData.map((item, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    alignItems: 'center',
                        gap: 12,
                        padding: '10px 14px',
                        background: '#f9fafd',
                        borderRadius: 8
                  }}>
                    <span style={{
                          width: 16,
                          height: 16,
                      borderRadius: 4,
                      background: item.color,
                    }}></span>
                    <span style={{
                      fontWeight: 600,
                          color: '#000',
                          fontSize: 15,
                          flex: 1
                    }}>
                      {item.label}
                    </span>
                    <span style={{
                          color: '#000',
                          fontSize: 16,
                          fontWeight: 700
                    }}>
                      {item.value}%
                    </span>
                  </div>
                ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div style={{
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
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 16,
            width: '90%',
            maxWidth: 500,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{
              background: 'linear-gradient(135deg, #23225c 0%, #35348a 100%)',
              padding: '24px 28px',
              borderBottom: '3px solid #FFD600'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, color: '#fff', fontSize: 22, fontWeight: 700 }}>
                  <i className="bi bi-key-fill" style={{ marginRight: 10 }}></i>
                  Change Password
                </h3>
                <button 
                  onClick={() => setShowPasswordModal(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    fontSize: 24,
                    cursor: 'pointer',
                    padding: 8,
                    borderRadius: 8
                  }}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '28px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontWeight: 600, 
                    fontSize: 14, 
                    color: '#495057', 
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: 8,
                      border: '2px solid #e9ecef',
                      fontSize: 15,
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    placeholder="Enter current password"
                  />
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    fontWeight: 600, 
                    fontSize: 14, 
                    color: '#495057', 
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: 8,
                      border: '2px solid #e9ecef',
                      fontSize: 15,
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    placeholder="Enter new password (min 6 characters)"
                  />
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    fontWeight: 600, 
                    fontSize: 14, 
                    color: '#495057', 
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: 8,
                      border: '2px solid #e9ecef',
                      fontSize: 15,
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    placeholder="Confirm new password"
                  />
                </div>

                {passwordData.newPassword && passwordData.confirmPassword && 
                 passwordData.newPassword !== passwordData.confirmPassword && (
                  <div style={{
                    padding: '10px 14px',
                    background: '#f8d7da',
                    border: '1px solid #f5c6cb',
                    borderRadius: 6,
                    color: '#721c24',
                    fontSize: 14
                  }}>
                    <i className="bi bi-exclamation-triangle-fill" style={{ marginRight: 8 }}></i>
                    Passwords do not match!
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
              padding: '20px 28px',
              borderTop: '2px solid #EFEFFB',
              background: '#f8f9fa'
            }}>
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                }}
                style={{
                  padding: '10px 24px',
                  borderRadius: 8,
                  border: '2px solid #6c757d',
                  background: '#fff',
                  color: '#6c757d',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordChange}
                disabled={!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                style={{
                  padding: '10px 24px',
                  borderRadius: 8,
                  border: 'none',
                  background: passwordData.currentPassword && passwordData.newPassword && passwordData.confirmPassword ? '#28a745' : '#ccc',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: passwordData.currentPassword && passwordData.newPassword && passwordData.confirmPassword ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 12px rgba(40, 167, 69, 0.3)'
                }}
              >
                <i className="bi bi-check-circle" style={{ marginRight: 8 }}></i>
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Resize Modal */}
      {showImageModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            backdropFilter: 'blur(4px)'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCancelProfilePicture();
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 20,
              padding: 40,
              maxWidth: 500,
              width: '90%',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              animation: 'modalSlideIn 0.3s ease-out'
            }}
          >
            <style>{`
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
            `}</style>
            
            <h2 style={{
              margin: '0 0 24px 0',
              fontSize: 24,
              fontWeight: 700,
              color: '#23225c',
              display: 'flex',
              alignItems: 'center',
              gap: 10
            }}>
              <i className="bi bi-image"></i>
              Resize Profile Picture
            </h2>

            {/* Image Preview */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              marginBottom: 24
            }}>
              <div
                style={{
                  width: 200,
                  height: 200,
                  borderRadius: '50%',
                  background: `url(${tempImage})`,
                  backgroundSize: `${tempScale * 100}%`,
                  backgroundPosition: 'center',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                  border: '4px solid #f0f0f0',
                  overflow: 'hidden'
                }}
              />
            </div>

            {/* Zoom Controls */}
            <div style={{
              background: '#f8f9fa',
              padding: 20,
              borderRadius: 12,
              marginBottom: 24
            }}>
              <label style={{
                display: 'block',
                fontSize: 14,
                fontWeight: 600,
                color: '#495057',
                marginBottom: 12,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Adjust Image Size
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16
              }}>
                <button
                  onClick={() => setTempScale(Math.max(0.5, tempScale - 0.1))}
                  style={{
                    background: '#fff',
                    border: '2px solid #e0e0e0',
                    borderRadius: 8,
                    width: 40,
                    height: 40,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    color: '#23225c',
                    fontWeight: 700,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#23225c';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#fff';
                    e.currentTarget.style.color = '#23225c';
                  }}
                >
                  <i className="bi bi-dash-lg"></i>
                </button>
                
                <div style={{
                  flex: 1,
                  background: '#e9ecef',
                  height: 8,
                  borderRadius: 4,
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    width: `${((tempScale - 0.5) / 1.5) * 100}%`,
                    background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                    transition: 'width 0.2s ease',
                    borderRadius: 4
                  }} />
                </div>

                <button
                  onClick={() => setTempScale(Math.min(2, tempScale + 0.1))}
                  style={{
                    background: '#fff',
                    border: '2px solid #e0e0e0',
                    borderRadius: 8,
                    width: 40,
                    height: 40,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    color: '#23225c',
                    fontWeight: 700,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#23225c';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#fff';
                    e.currentTarget.style.color = '#23225c';
                  }}
                >
                  <i className="bi bi-plus-lg"></i>
                </button>

                <span style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#23225c',
                  minWidth: 60,
                  textAlign: 'center'
                }}>
                  {Math.round(tempScale * 100)}%
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={handleCancelProfilePicture}
                style={{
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
                  alignItems: 'center',
                  gap: 8
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#6c757d';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.color = '#6c757d';
                }}
              >
                <i className="bi bi-x-circle"></i>
                Cancel
              </button>
              <button
                onClick={handleSaveProfilePicture}
                style={{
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
                  alignItems: 'center',
                  gap: 8
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                }}
              >
                <i className="bi bi-check-circle"></i>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorProfile;
