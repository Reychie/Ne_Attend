import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { logout } from '../utils/auth';

const AdminProfile = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [profilePicture, setProfilePicture] = useState(null);
  const [imageScale, setImageScale] = useState(1);
  const [showImageModal, setShowImageModal] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [tempScale, setTempScale] = useState(1);
  const [adminData, setAdminData] = useState({
    adminId: 'ADM-2025-001',
    firstName: 'Maria',
    lastName: 'Santos',
    fullName: 'Maria Santos',
    email: 'maria.santos@admin.edu',
    phone: '+63 917 123 4567',
    role: 'System Administrator',
    department: 'IT Administration',
    officeLocation: 'Admin Building, Room 205',
    officeHours: 'Mon-Fri: 08:00 AM - 05:00 PM',
    dateHired: '2020-06-15',
    bio: 'Experienced system administrator with over 10 years in educational technology management. Specializing in student information systems, attendance tracking, and digital infrastructure.',
    education: 'Master of Science in Information Systems',
    certifications: 'Certified Information Systems Security Professional (CISSP), Project Management Professional (PMP)',
    linkedin: '',
    username: 'maria.santos',
    lastLogin: '2025-10-23 09:45 AM',
    profilePicture: null,
    imageScale: 1,
    notifications: {
      emailAlerts: true,
      systemAlerts: true,
      userRegistrations: true,
      criticalIssues: true
    }
  });

  const [activityLog] = useState([
    { date: '2025-10-23', action: 'User account created', details: 'Created account for instructor John Smith' },
    { date: '2025-10-23', action: 'System settings updated', details: 'Modified late rule time to 15 minutes' },
    { date: '2025-10-22', action: 'Bulk user activation', details: 'Activated 15 student accounts' },
    { date: '2025-10-22', action: 'Report generated', details: 'Exported attendance analytics report' },
    { date: '2025-10-21', action: 'User permissions updated', details: 'Modified instructor access levels' }
  ]);

  const [systemStats] = useState({
    totalUsers: 156,
    activeInstructors: 23,
    activeStudents: 128,
    totalGroups: 42,
    activeSessions: 8,
    systemUptime: '99.8%'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAdminData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleNotificationChange = (key) => {
    setAdminData(prev => ({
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
        ...adminData,
        profilePicture,
        imageScale
      };
      console.log('Saving changes:', dataToSave);
      
      // Save to localStorage
      try {
        localStorage.setItem('adminProfileData', JSON.stringify(dataToSave));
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
      const savedData = localStorage.getItem('adminProfileData');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setAdminData(parsed);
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
    setAdminData(prev => ({ ...prev, profilePicture: tempImage, imageScale: tempScale }));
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
        }} onClick={() => navigate('/admin-dashboard')}>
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
                ADMIN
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
                }} onClick={() => { setIsDropdownOpen(false); navigate('/admin-dashboard'); }}>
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
                id="admin-profile-pic-upload"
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
                {!profilePicture && adminData.firstName.split('')[0] + adminData.lastName.split('')[0]}
              </div>
              
              {/* Upload/Edit Button */}
              <label
                htmlFor="admin-profile-pic-upload"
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
                {adminData.fullName}
              </h1>
              <div style={{ fontSize: 16, opacity: 0.9, marginBottom: 4 }}>
                {adminData.role} • {adminData.department}
              </div>
              <div style={{ fontSize: 15, opacity: 0.8 }}>
                Admin ID: {adminData.adminId}
              </div>
            </div>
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
              onClick={() => setActiveTab('office')}
              style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'office' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'office' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-building-fill" style={{ marginRight: 8 }}></i>
              Office & Contact
            </button>
            <button 
              onClick={() => setActiveTab('account')}
              style={{
                padding: '12px 24px',
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'account' ? '#23225c' : '#f8f9fa',
                color: activeTab === 'account' ? '#fff' : '#23225c',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                transition: 'all 0.2s'
              }}
            >
              <i className="bi bi-shield-fill" style={{ marginRight: 8 }}></i>
              Account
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
                        Admin ID
                      </div>
                      <input
                        name="adminId"
                        style={inputStyle}
                        readOnly={true}
                        value={adminData.adminId}
                      />
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Role / Title
                      </div>
                      <select
                        name="role"
                        style={isEditing ? editableInputStyle : inputStyle}
                        disabled={!isEditing}
                        value={adminData.role}
                        onChange={handleInputChange}
                      >
                        <option value="System Administrator">System Administrator</option>
                        <option value="Senior Administrator">Senior Administrator</option>
                        <option value="Administrator">Administrator</option>
                        <option value="Assistant Administrator">Assistant Administrator</option>
                      </select>
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        First Name
                      </div>
                      <input
                        name="firstName"
                        style={isEditing ? editableInputStyle : inputStyle}
                        readOnly={!isEditing}
                        value={adminData.firstName}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Last Name
                      </div>
                      <input
                        name="lastName"
                        style={isEditing ? editableInputStyle : inputStyle}
                        readOnly={!isEditing}
                        value={adminData.lastName}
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
                        value={adminData.email}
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
                        value={adminData.phone}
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
                        value={adminData.department}
                        onChange={handleInputChange}
                      >
                        <option value="IT Administration">IT Administration</option>
                        <option value="Academic Administration">Academic Administration</option>
                        <option value="Student Affairs">Student Affairs</option>
                        <option value="General Administration">General Administration</option>
                      </select>
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Date Hired
                      </div>
                      <input
                        name="dateHired"
                        type="date"
                        style={isEditing ? editableInputStyle : inputStyle}
                        readOnly={!isEditing}
                        value={adminData.dateHired}
                        onChange={handleInputChange}
                      />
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
                  <h3 style={{
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#23225c',
                    marginBottom: 24,
                  }}>
                    Professional Details
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                        Professional Biography
                      </div>
                      <textarea
                        name="bio"
                        style={isEditing ? { ...textareaStyle, border: '1px solid #23225c' } : textareaStyle}
                        readOnly={!isEditing}
                        value={adminData.bio}
                        onChange={handleInputChange}
                        placeholder="Share your professional background and experience..."
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Education Background
                        </div>
                        <input
                          name="education"
                          style={isEditing ? editableInputStyle : inputStyle}
                          readOnly={!isEditing}
                          value={adminData.education}
                          onChange={handleInputChange}
                          placeholder="Highest degree obtained"
                        />
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Certifications & Credentials
                        </div>
                        <textarea
                          name="certifications"
                          style={isEditing ? { ...textareaStyle, border: '1px solid #23225c', minHeight: 80 } : { ...textareaStyle, minHeight: 80 }}
                          readOnly={!isEditing}
                          value={adminData.certifications}
                          onChange={handleInputChange}
                          placeholder="List your professional certifications"
                        />
                      </div>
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
                            style={isEditing ? editableInputStyle : inputStyle}
                            readOnly={!isEditing}
                            value={adminData.linkedin}
                            onChange={handleInputChange}
                            placeholder="https://linkedin.com/in/yourprofile"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Office & Contact Tab */}
              {activeTab === 'office' && (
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
                    Office & Contact Information
                  </h3>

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
                            style={isEditing ? editableInputStyle : inputStyle}
                            readOnly={!isEditing}
                            value={adminData.email}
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
                            value={adminData.phone}
                            onChange={handleInputChange}
                          />
                        </div>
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
                            Office Location
                          </div>
                          <input
                            name="officeLocation"
                            style={isEditing ? editableInputStyle : inputStyle}
                            readOnly={!isEditing}
                            value={adminData.officeLocation}
                            onChange={handleInputChange}
                            placeholder="Building and room number"
                          />
                        </div>

                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                            <i className="bi bi-clock-fill" style={{ marginRight: 8, color: '#23225c' }}></i>
                            Office Hours
                          </div>
                          <input
                            name="officeHours"
                            style={isEditing ? editableInputStyle : inputStyle}
                            readOnly={!isEditing}
                            value={adminData.officeHours}
                            onChange={handleInputChange}
                            placeholder="e.g., Mon-Fri: 08:00 AM - 05:00 PM"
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
                            Contact Availability
                          </div>
                          <div style={{ fontSize: 14, color: '#1e40af', lineHeight: 1.6 }}>
                            Staff and users can see this information to reach out for administrative support and inquiries.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Account Tab */}
              {activeTab === 'account' && (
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
                    Account Information
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Username
                        </div>
                        <input
                          name="username"
                          style={inputStyle}
                          readOnly={true}
                          value={adminData.username}
                        />
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#000' }}>
                          Last Login
                        </div>
                        <input
                          style={inputStyle}
                          readOnly={true}
                          value={adminData.lastLogin}
                        />
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #eee', paddingTop: 24 }}>
                      <h4 style={{ fontWeight: 600, fontSize: 18, color: '#23225c', marginBottom: 16 }}>
                        Security Settings
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
                          <i className="bi bi-pc-display"></i>
                          View Active Sessions
                        </button>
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
                    Notification Settings
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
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
                            checked={adminData.notifications.emailAlerts}
                            onChange={() => handleNotificationChange('emailAlerts')}
                            disabled={!isEditing}
                            style={{ width: 18, height: 18, cursor: isEditing ? 'pointer' : 'not-allowed' }}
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
                            checked={adminData.notifications.systemAlerts}
                            onChange={() => handleNotificationChange('systemAlerts')}
                            disabled={!isEditing}
                            style={{ width: 18, height: 18, cursor: isEditing ? 'pointer' : 'not-allowed' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>System Alerts</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Critical system notifications and errors</div>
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
                            checked={adminData.notifications.userRegistrations}
                            onChange={() => handleNotificationChange('userRegistrations')}
                            disabled={!isEditing}
                            style={{ width: 18, height: 18, cursor: isEditing ? 'pointer' : 'not-allowed' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>User Registrations</div>
                            <div style={{ fontSize: 13, color: '#666' }}>New user account registrations and approvals</div>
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
                            checked={adminData.notifications.criticalIssues}
                            onChange={() => handleNotificationChange('criticalIssues')}
                            disabled={!isEditing}
                            style={{ width: 18, height: 18, cursor: isEditing ? 'pointer' : 'not-allowed' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Critical Issues</div>
                            <div style={{ fontSize: 13, color: '#666' }}>Immediate notifications for critical system issues</div>
                          </div>
                        </label>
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
                    Recent Administrative Activity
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
                          <i className="bi bi-shield-check"></i>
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

            {/* Right Side - System Stats Card */}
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
                  System Overview
                </h3>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: '#f9fafd',
                    borderRadius: 8
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="bi bi-people-fill" style={{ color: '#23225c', fontSize: 18 }}></i>
                      <span style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Total Users</span>
                    </div>
                    <span style={{ color: '#000', fontSize: 18, fontWeight: 700 }}>
                      {systemStats.totalUsers}
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: '#f9fafd',
                    borderRadius: 8
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="bi bi-person-badge-fill" style={{ color: '#23225c', fontSize: 18 }}></i>
                      <span style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Instructors</span>
                    </div>
                    <span style={{ color: '#000', fontSize: 18, fontWeight: 700 }}>
                      {systemStats.activeInstructors}
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: '#f9fafd',
                    borderRadius: 8
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="bi bi-person-fill" style={{ color: '#23225c', fontSize: 18 }}></i>
                      <span style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Students</span>
                    </div>
                    <span style={{ color: '#000', fontSize: 18, fontWeight: 700 }}>
                      {systemStats.activeStudents}
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: '#f9fafd',
                    borderRadius: 8
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="bi bi-collection-fill" style={{ color: '#23225c', fontSize: 18 }}></i>
                      <span style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Total Groups</span>
                    </div>
                    <span style={{ color: '#000', fontSize: 18, fontWeight: 700 }}>
                      {systemStats.totalGroups}
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: '#f9fafd',
                    borderRadius: 8
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="bi bi-camera-video-fill" style={{ color: '#23225c', fontSize: 18 }}></i>
                      <span style={{ fontWeight: 600, color: '#000', fontSize: 15 }}>Active Sessions</span>
                    </div>
                    <span style={{ color: '#7CFC00', fontSize: 18, fontWeight: 700 }}>
                      {systemStats.activeSessions}
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: '#e8f5e8',
                    borderRadius: 8,
                    border: '1px solid #7CFC00'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="bi bi-graph-up-arrow" style={{ color: '#2d7a2d', fontSize: 18 }}></i>
                      <span style={{ fontWeight: 600, color: '#2d7a2d', fontSize: 15 }}>System Uptime</span>
                    </div>
                    <span style={{ color: '#2d7a2d', fontSize: 18, fontWeight: 700 }}>
                      {systemStats.systemUptime}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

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

export default AdminProfile;

