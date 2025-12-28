import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { logout } from '../utils/auth';
ChartJS.register(ArcElement, Tooltip, Legend);

const navItems = [
  { icon: 'bi-speedometer2', label: 'DASHBOARD', path: '/dashboard' },
  { icon: 'bi-calendar-check', label: 'ATTENDANCE LOGS', path: '/attendance-logs' },
  { icon: 'bi-megaphone', label: 'ANNOUNCEMENTS', path: '/student-announcements' },
  { icon: 'bi-journal-text', label: 'NOTES', path: '/notes' },
  { icon: 'bi-people-fill', label: 'SUBJECT', path: '/group' },
  { icon: 'bi-box-arrow-right', label: 'LOGOUT', path: '/logout' },
];

const summaryData = [
  { label: 'PRESENT', value: 5, color: '#7CFC00' },
  { label: 'ABSENT', value: 2, color: '#FF6666' },
  { label: 'LATE', value: 4, color: '#FFD700' },
];

const attendanceRows = [
  { group: 'IT ELECTIVE', code: 'abc-defg-hjk', start: '7:00', end: '8:30', duration: '01:30:00', date: '6/2/25', status: 'Present' },
  { group: 'IT ELECTIVE', code: 'abc-defg-hjk', start: '7:00', end: '8:30', duration: '01:30:00', date: '6/2/25', status: 'Late' },
  { group: 'IT ELECTIVE', code: 'abc-defg-hjk', start: '7:00', end: '8:30', duration: '01:30:00', date: '6/4/25', status: 'Absent' },
  { group: 'IT ELECTIVE', code: 'abc-defg-hjk', start: '7:00', end: '8:30', duration: '01:30:00', date: '6/6/25', status: 'Present' },
  { group: 'IT ELECTIVE', code: 'abc-defg-hjk', start: '7:00', end: '8:30', duration: '00:30:34', date: '6/6/25', status: 'Present' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);

  // Attendance Receiver State
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showAttendanceReceiver, setShowAttendanceReceiver] = useState(false);

  // Listen for attendance data from extension
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data && event.data.type === 'ATTENDANCE_DATA') {
        setAttendanceData(event.data.payload);
        setMessage('Attendance data received from extension!');
        setShowAttendanceReceiver(true);
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Check localStorage for stored data
    const storedData = localStorage.getItem('neattend_attendance_data');
    if (storedData) {
      setAttendanceData(JSON.parse(storedData));
      localStorage.removeItem('neattend_attendance_data');
      setShowAttendanceReceiver(true);
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  // Handle saving attendance data
  const handleSaveAttendance = async () => {
    if (!attendanceData) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(attendanceData)
      });

      const result = await response.json();
      
      if (result.success) {
        setMessage('Attendance data saved successfully!');
        setAttendanceData(null);
        setShowAttendanceReceiver(false);
      } else {
        setMessage('Error saving attendance data: ' + result.error);
      }
    } catch (error) {
      setMessage('Error saving attendance data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (path) => {
    if (path === '/logout') {
      logout(navigate);
    } else {
      navigate(path);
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
    <div style={{ display: 'flex', width: '100vw', height: '100vh', minWidth: '100vw', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif', background: '#f4f6fb', overflow: 'hidden' }}>
      <aside style={{ width: 290, background: '#201B51', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', boxShadow: '2px 0 16px rgba(44,44,84,0.08)', height: '100vh' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 60 }}>
          <img src={logo} alt="Logo" style={{ width: 300, height: 200, objectFit: 'contain', borderRadius: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }} />
        </div>
        <nav style={{ width: '100%' }}>
          {navItems.map((item, idx) => (
            <SidebarItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              path={item.path}
              isActive={location.pathname === item.path}
              isLast={idx === navItems.length - 1}
              onClick={() => handleNavigation(item.path)}
            />
          ))}
        </nav>
      </aside>

      <main style={{ flex: 1, padding: '48px 60px', height: '100vh', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 36, color: '#23225c' }}>DASHBOARD</h2>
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

        <div style={{ display: 'flex', gap: 40, marginBottom: 40 }}>
          {summaryData.map((item) => (
            <div key={item.label} style={{ flex: 1, background: item.color, borderRadius: 18, padding: '40px 0', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', minWidth: 180 }}>
              <div style={{ fontSize: 64, fontWeight: 700 }}>{item.value}</div>
              <div style={{ fontSize: 22, fontWeight: 600, marginTop: 10 }}>{item.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 40, marginBottom: 40 }}>
          <div style={{ flex: 2, background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', padding: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Pie
              data={{
                labels: summaryData.map((d) => d.label),
                datasets: [
                  {
                    data: summaryData.map((d) => d.value),
                    backgroundColor: summaryData.map((d) => d.color),
                    borderWidth: 1,
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { font: { size: 14 }, color: '#23225c' },
                  },
                },
              }}
              style={{ maxWidth: 280, maxHeight: 280 }}
            />
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', padding: 36, minHeight: 280 }}>
            <h3 style={{ fontWeight: 800, fontSize: 26, margin: 0, marginBottom: 20, color: '#23225c' }}>POLICY</h3>
            <ul style={{ paddingLeft: 22, fontSize: 18, margin: 0, marginBottom: 20, color: '#23225c' }}>
              <li>3 Lates = 1 Absent</li>
              <li>3 Consecutive Absent = D/F</li>
            </ul>
            <div style={{ fontStyle: 'italic', color: '#444', fontSize: 16 }}>
              Student must have follow the rules, the participation of the students will reflect their performance.
            </div>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)', padding: 36 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 17 }}>
            <thead>
              <tr style={{ background: '#EFEFFB', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                <th style={thStyle}>SUBJECT</th>
                <th style={thStyle}>MEETING CODE</th>
                <th style={thStyle}>SESSION START TIME</th>
                <th style={thStyle}>SESSION END TIME</th>
                <th style={thStyle}>DURATION</th>
                <th style={thStyle}>DATE</th>
                <th style={thStyle}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {attendanceRows.map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e0e0e0', background: idx % 2 === 0 ? '#f9f9f9' : '#fff' }}>
                  <td style={tdStyle}>{row.group}</td>
                  <td style={tdStyle}>{row.code}</td>
                  <td style={tdStyle}>{row.start}</td>
                  <td style={tdStyle}>{row.end}</td>
                  <td style={tdStyle}>{row.duration}</td>
                  <td style={tdStyle}>{row.date}</td>
                  <td style={{ ...tdStyle, color: statusColor(row.status), fontWeight: 700 }}>{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Attendance Receiver Modal */}
      {showAttendanceReceiver && (
        <div style={{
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
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '800px',
            maxHeight: '80vh',
            overflowY: 'auto',
            width: '90%',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#23225c' }}>📊 Attendance Data Received</h2>
              <button
                onClick={() => setShowAttendanceReceiver(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#666'
                }}
              >
                ×
              </button>
            </div>

            {message && (
              <div style={{
                padding: '12px',
                marginBottom: '20px',
                backgroundColor: message.includes('Error') ? '#ffebee' : '#e8f5e8',
                color: message.includes('Error') ? '#c62828' : '#2e7d32',
                borderRadius: '6px',
                border: `1px solid ${message.includes('Error') ? '#ffcdd2' : '#c8e6c9'}`
              }}>
                {message}
              </div>
            )}

            {attendanceData && (
              <>
                <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 10px 0', color: '#23225c' }}>Meeting Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <p style={{ margin: '5px 0' }}><strong>Meet Code:</strong> {attendanceData.meetCode}</p>
                    <p style={{ margin: '5px 0' }}><strong>Date:</strong> {attendanceData.date}</p>
                    <p style={{ margin: '5px 0' }}><strong>Start Time:</strong> {attendanceData.startTime}</p>
                    <p style={{ margin: '5px 0' }}><strong>End Time:</strong> {attendanceData.stopTime}</p>
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#23225c' }}>
                    Participants ({attendanceData.participants.length})
                  </h3>
                  <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '6px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f5f5f5' }}>
                          <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>Name</th>
                          <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>Join Time</th>
                          <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>Duration (min)</th>
                          <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>Leave Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceData.participants.map((participant, index) => (
                          <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '12px' }}>{participant.name}</td>
                            <td style={{ padding: '12px' }}>{participant.joinTime}</td>
                            <td style={{ padding: '12px' }}>{participant.attendedDuration}</td>
                            <td style={{ padding: '12px' }}>{participant.leaveTime || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                  <button
                    onClick={handleSaveAttendance}
                    disabled={loading}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: loading ? '#ccc' : '#1976d2',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                  >
                    {loading ? 'Saving...' : '💾 Save Attendance Data'}
                  </button>
                  <button
                    onClick={() => setShowAttendanceReceiver(false)}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SidebarItem = ({ icon, label, path, isActive, isLast, onClick }) => {
  const [hover, setHover] = React.useState(false);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '18px 38px',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: 20,
        letterSpacing: 0.5,
        background: isActive ? '#35348a' : hover ? '#35348a' : 'transparent',
        marginBottom: isLast ? 0 : 12,
        borderTopLeftRadius: 30,
        borderBottomLeftRadius: 30,
        transition: 'background 0.2s',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
    >
      <i className={`bi ${icon}`} style={{ fontSize: 26, color: '#fff', marginRight: 22 }}></i>
      <span style={{ fontStyle: 'italic', color: '#fff', letterSpacing: 1 }}>{label}</span>
    </div>
  );
};

const thStyle = {
  padding: '16px 20px',
  fontWeight: 800,
  fontSize: 18,
  letterSpacing: 0.5,
  background: '#EFEFFB',
  color: '#23225c',
  borderBottom: '2px solid #ddd',
};

const tdStyle = {
  padding: '16px 20px',
  fontWeight: 600,
  color: '#333',
  fontSize: 17,
  verticalAlign: 'middle',
};

function statusColor(status) {
  if (status === 'Present') return '#2ecc40';
  if (status === 'Absent') return '#ff4136';
  if (status === 'Late') return '#ffb700';
  return '#888';
}

export default Dashboard;
