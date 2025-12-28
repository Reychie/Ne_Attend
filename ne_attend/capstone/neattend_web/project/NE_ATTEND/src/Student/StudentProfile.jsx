import React, { useState } from 'react';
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

const StudentProfile = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [isEditingContact, setIsEditingContact] = useState(false);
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
  const [studentData, setStudentData] = useState({
    studentId: '20221223456',
    fullName: 'John Deck',
    email: 'john.deck@student.edu',
    phone: '+63 912 345 6789',
    dateOfBirth: '2003-05-15',
    address: '123 Main Street, Quezon City, Metro Manila',
    department: 'IT',
    section: 'IT3R1',
    course: 'BSIT',
    yearLevel: '3rd Year',
    semester: '2nd Semester',
    enrolledSubjects: [
      'IT ELECTIVE 1',
      'DATABASE MANAGEMENT',
      'WEB DEVELOPMENT',
      'SOFTWARE ENGINEERING',
      'CAPSTONE PROJECT 1'
    ],
    emergencyContact: 'Jane Deck',
    emergencyPhone: '+63 912 345 6790',
    guardianName: 'Jane Deck',
    guardianRelation: 'Mother',
    profilePicture: null,
    imageScale: 1,
    notifications: {
      emailAlerts: true,
      attendanceReminders: true,
      gradeUpdates: false,
      announcementAlerts: true
    }
  });

  const [activityLog] = useState([
    { date: '2025-10-22', action: 'Attended class', details: 'IT ELECTIVE 1 - 08:00 AM' },
    { date: '2025-10-22', action: 'Viewed announcement', details: 'Midterm exam schedule' },
    { date: '2025-10-21', action: 'Attended class', details: 'DATABASE MANAGEMENT - 10:00 AM' },
    { date: '2025-10-21', action: 'Late to class', details: 'WEB DEVELOPMENT - 13:00 PM' },
    { date: '2025-10-20', action: 'Attended class', details: 'SOFTWARE ENGINEERING - 08:00 AM' }
  ]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setStudentData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleNotificationChange = (key) => {
    setStudentData(prev => ({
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
        ...studentData,
        profilePicture,
        imageScale
      };
      console.log('Saving changes:', dataToSave);
      
      // Save to localStorage
      try {
        localStorage.setItem('studentProfileData', JSON.stringify(dataToSave));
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
  React.useEffect(() => {
    try {
      const savedData = localStorage.getItem('studentProfileData');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setStudentData(parsed);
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

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout(navigate);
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
    setStudentData(prev => ({ ...prev, profilePicture: tempImage, imageScale: tempScale }));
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
        }} onClick={() => navigate('/dashboard')}>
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
                Student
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
                }} onClick={() => { setIsDropdownOpen(false); navigate('/dashboard'); }}>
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
                id="profile-pic-upload"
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
                {!profilePicture && 'JD'}
              </div>
              
              {/* Upload/Edit Button */}
              <label
                htmlFor="profile-pic-upload"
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
                {studentData.fullName}
              </h1>
              <div style={{ fontSize: 16, opacity: 0.9, marginBottom: 4 }}>
                {studentData.course} • {studentData.yearLevel} • {studentData.section}
              </div>
              <div style={{ fontSize: 15, opacity: 0.8 }}>
                Student ID: {studentData.studentId}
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
              onClick={() => setActiveTab('academic')}
                style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'academic' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'academic' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-book-fill" style={{ marginRight: 8 }}></i>
              Academic Info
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
              Contact & Emergency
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
                        Student ID
                      </div>
                      <input
                        name="studentId"
                        style={isEditing ? editableInputStyle : inputStyle}
                        readOnly={true}
                        value={studentData.studentId}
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
                        value={studentData.fullName}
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
                        value={studentData.email}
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
                        value={studentData.phone}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Date of Birth
                      </div>
                      <input
                        name="dateOfBirth"
                        type="date"
                        style={isEditing ? editableInputStyle : inputStyle}
                        readOnly={!isEditing}
                        value={studentData.dateOfBirth}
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
                        value={studentData.department}
                        onChange={handleInputChange}
                      >
                        <option value="CITC">CITC</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Business">Business</option>
                      </select>
              </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Home Address
                      </div>
                      <textarea
                        name="address"
                        style={isEditing ? { ...textareaStyle, border: '1px solid #23225c', minHeight: 80 } : { ...textareaStyle, minHeight: 80 }}
                        readOnly={!isEditing}
                        value={studentData.address}
                        onChange={handleInputChange}
                        placeholder="Complete home address"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Academic Info Tab */}
              {activeTab === 'academic' && (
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
                    Academic Information
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Course / Program
                        </div>
                        <select
                          name="course"
                          style={isEditing ? editableInputStyle : inputStyle}
                          disabled={!isEditing}
                          value={studentData.course}
                          onChange={handleInputChange}
                        >
                          <option value="BSIT">BS Information Technology</option>
                          <option value="BSCS">BS Computer Science</option>
                        </select>
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Year Level
                        </div>
                        <select
                          name="yearLevel"
                          style={isEditing ? editableInputStyle : inputStyle}
                          disabled={!isEditing}
                          value={studentData.yearLevel}
                          onChange={handleInputChange}
                        >
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                        </select>
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                  Section
                </div>
                        <input
                          name="section"
                          style={isEditing ? editableInputStyle : inputStyle}
                          readOnly={!isEditing}
                          value={studentData.section}
                          onChange={handleInputChange}
                        />
              </div>

              <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Semester
                        </div>
                        <select
                          name="semester"
                          style={isEditing ? editableInputStyle : inputStyle}
                          disabled={!isEditing}
                          value={studentData.semester}
                          onChange={handleInputChange}
                        >
                          <option value="2nd Semester">2nd Semester</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #eee', paddingTop: 24 }}>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Enrolled Subjects
                      </h4>
                      <div style={{
                        border: '1px solid #e0e0e0',
                        borderRadius: 8,
                        maxHeight: 250,
                        overflow: 'auto',
                        background: '#f9fafd'
                      }}>
                        {studentData.enrolledSubjects.map((subject, index) => (
                          <div 
                            key={index}
                  style={{
                              padding: '14px 16px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 12,
                              borderBottom: index < studentData.enrolledSubjects.length - 1 ? '1px solid #e0e0e0' : 'none',
                              background: '#fff'
                            }}
                          >
                            <div style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              background: '#f0f9ff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#2563eb',
                              fontWeight: 700,
                              fontSize: 14
                            }}>
                              {index + 1}
                </div>
                            <span style={{ color: '#000', flex: 1, fontWeight: 500 }}>{subject}</span>
                            <span style={{ 
                              padding: '4px 12px', 
                              background: '#e8f5e8', 
                              color: '#2d7a2d',
                              borderRadius: 6,
                              fontSize: 13,
                              fontWeight: 600
                            }}>
                              Enrolled
                            </span>
              </div>
                        ))}
            </div>
          </div>
                  </div>
                </div>
              )}

              {/* Contact & Emergency Tab */}
              {activeTab === 'contact' && (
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
                      Contact & Emergency Information
                    </h3>
                    <button
                      onClick={() => {
                        if (isEditingContact) {
                          // Save changes
                          console.log('Saving contact information:', studentData);
                          // TODO: Add API call
                        }
                        setIsEditingContact(!isEditingContact);
                      }}
                      style={{
                        padding: '10px 20px',
                        borderRadius: 8,
                        border: 'none',
                        background: isEditingContact ? '#28a745' : '#23225c',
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
                      <i className={`bi ${isEditingContact ? 'bi-check-circle' : 'bi-pencil-fill'}`}></i>
                      {isEditingContact ? 'Save Changes' : 'Edit Contact Info'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Contact Information
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            <i className="bi bi-envelope-fill" style={{ marginRight: 8, color: '#23225c' }}></i>
                            Email Address
                          </div>
                          <input
                            name="email"
                            type="email"
                            style={isEditingContact ? editableInputStyle : inputStyle}
                            readOnly={!isEditingContact}
                            value={studentData.email}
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
                            style={isEditingContact ? editableInputStyle : inputStyle}
                            readOnly={!isEditingContact}
                            value={studentData.phone}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #eee', paddingTop: 24 }}>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Emergency Contact
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            Contact Name
                          </div>
                          <input
                            name="emergencyContact"
                            style={isEditingContact ? editableInputStyle : inputStyle}
                            readOnly={!isEditingContact}
                            value={studentData.emergencyContact}
                            onChange={handleInputChange}
                            placeholder="Emergency contact person"
                          />
                        </div>

                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            Contact Phone
                          </div>
                          <input
                            name="emergencyPhone"
                            type="tel"
                            style={isEditingContact ? editableInputStyle : inputStyle}
                            readOnly={!isEditingContact}
                            value={studentData.emergencyPhone}
                            onChange={handleInputChange}
                            placeholder="Emergency phone number"
                          />
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #eee', paddingTop: 24 }}>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Parent / Guardian Information
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            Guardian Name
                          </div>
                          <input
                            name="guardianName"
                            style={isEditingContact ? editableInputStyle : inputStyle}
                            readOnly={!isEditingContact}
                            value={studentData.guardianName}
                            onChange={handleInputChange}
                            placeholder="Parent or guardian name"
                          />
                        </div>

                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            Relationship
                          </div>
                          <select
                            name="guardianRelation"
                            style={isEditingContact ? editableInputStyle : inputStyle}
                            disabled={!isEditingContact}
                            value={studentData.guardianRelation}
                            onChange={handleInputChange}
                          >
                            <option value="Mother">Mother</option>
                            <option value="Father">Father</option>
                            <option value="Guardian">Guardian</option>
                            <option value="Other">Other</option>
                          </select>
            </div>
                      </div>
                    </div>

                    <div style={{ 
                      background: '#fff3cd', 
                      padding: 20, 
                      borderRadius: 12,
                      border: '1px solid #ffc107'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'start', gap: 12 }}>
                        <i className="bi bi-exclamation-triangle-fill" style={{ color: '#ff6b00', fontSize: 20, marginTop: 2 }}></i>
                        <div>
                          <div style={{ fontWeight: 600, color: '#856404', marginBottom: 4 }}>
                            Emergency Contact Information
                          </div>
                          <div style={{ fontSize: 14, color: '#856404', lineHeight: 1.6 }}>
                            This information will be used in case of emergencies. Please ensure all contact details are accurate and up-to-date.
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
                            checked={studentData.notifications.emailAlerts}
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
                            checked={studentData.notifications.attendanceReminders}
                            onChange={() => handleNotificationChange('attendanceReminders')}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Attendance Reminders</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Get notified before class schedules</div>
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
                            checked={studentData.notifications.gradeUpdates}
                            onChange={() => handleNotificationChange('gradeUpdates')}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Grade Updates</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Notifications when grades are posted</div>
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
                            checked={studentData.notifications.announcementAlerts}
                            onChange={() => handleNotificationChange('announcementAlerts')}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Announcement Alerts</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Instructor announcements and updates</div>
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
                  Your Attendance Performance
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

export default StudentProfile;
