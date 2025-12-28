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

const History = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  
  // Filter states
  const [filterGroupName, setFilterGroupName] = useState('all');
  const [filterStudentName, setFilterStudentName] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    fetchAttendanceHistory();
  }, []);

  const fetchAttendanceHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://127.0.0.1:8000/api/attendance/recent');
      const data = await response.json();

      if (data.success) {
        // Filter out instructors/hosts, only keep students
        const studentRecords = (data.data || []).filter(record => {
          const userRole = record.user?.role;
          return !userRole || userRole === 'student';
        });
        setAttendanceData(studentRecords);
      }
    } catch (error) {
      console.error('Error fetching attendance history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    setEditingId(record._id);
    setEditStatus(record.status || 'Present');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditStatus('');
  };

  const handleSaveStatus = async (recordId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/attendance/${recordId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editStatus })
      });

      const data = await response.json();

      if (data.success) {
        setAttendanceData(attendanceData.map(record =>
          record._id === recordId ? { ...record, status: editStatus } : record
        ));
        setEditingId(null);
        setEditStatus('');
        alert('Status updated successfully!');
      } else {
        alert(data.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status');
    }
  };

  const handleNavigation = (path) => {
    if (path === '/logout') {
      logout(navigate);
    } else {
      navigate(path);
    }
  };

  const handleClearFilters = () => {
    setFilterGroupName('all');
    setFilterStudentName('');
    setFilterStatus('all');
    setFilterDate('all');
  };

  const handleExportCSV = () => {
    if (filteredData.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Student Name', 'Student ID', 'Subject Name', 'Duration', 'Date', 'Status'];
    const csvData = filteredData.map(record => [
      record.fullName || 'Unknown',
      record.user?.studentId || 'N/A',
      record.groupName || 'N/A',
      formatDuration(record.duration),
      new Date(record.createdAt).toLocaleString(),
      record.status
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `attendance_history_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const notificationItems = [
    'New student joined IT Elective class',
    'Attendance report generated',
    'Class schedule updated',
    'Meeting started in Room 301'
  ];

  // Get unique group names for filter dropdown
  const uniqueGroupNames = [...new Set(attendanceData.map(record => record.groupName).filter(Boolean))];

  // Get available dates based on selected group
  const availableDates = React.useMemo(() => {
    // Filter attendance data by selected group
    const relevantData = filterGroupName === 'all' 
      ? attendanceData 
      : attendanceData.filter(record => record.groupName === filterGroupName);
    
    // Extract unique dates from relevant data
    const datesSet = new Set();
    relevantData.forEach(record => {
      const date = new Date(record.createdAt);
      const dateStr = date.toLocaleDateString('en-CA'); // Format: YYYY-MM-DD
      datesSet.add(dateStr);
    });
    
    // Convert to array and sort (newest first)
    return Array.from(datesSet).sort((a, b) => new Date(b) - new Date(a));
  }, [attendanceData, filterGroupName]);

  // Reset date filter if selected date is not available for current group
  React.useEffect(() => {
    if (filterDate !== 'all' && !availableDates.includes(filterDate)) {
      setFilterDate('all');
    }
  }, [filterGroupName, availableDates, filterDate]);

  // Advanced filtering logic
  const filteredData = attendanceData.filter(record => {
    // Group name filter
    const matchesGroupName = filterGroupName === 'all' || record.groupName === filterGroupName;
    
    // Student name filter
    const matchesStudentName = filterStudentName === '' || 
      (record.fullName && record.fullName.toLowerCase().includes(filterStudentName.toLowerCase()));
    
    // Status filter (case-insensitive)
    const matchesStatus = filterStatus === 'all' || 
      (record.status || '').toLowerCase() === filterStatus.toLowerCase();
    
    // Date filter
    let matchesDate = true;
    if (filterDate !== 'all' && filterDate !== '') {
      const recordDate = new Date(record.createdAt);
      const recordDateStr = recordDate.toLocaleDateString('en-CA');
      matchesDate = recordDateStr === filterDate;
    }
    
    return matchesGroupName && matchesStudentName && matchesStatus && matchesDate;
  });

  // Calculate group statistics based on filtered data (reflects selected Group and Date)
  const groupStats = React.useMemo(() => {
    // Use filtered data but only apply Group and Date filters for statistics
    const statsData = attendanceData.filter(record => {
      const matchesGroupName = filterGroupName === 'all' || record.groupName === filterGroupName;
      let matchesDate = true;
      if (filterDate !== 'all' && filterDate !== '') {
        const recordDate = new Date(record.createdAt);
        const recordDateStr = recordDate.toLocaleDateString('en-CA');
        matchesDate = recordDateStr === filterDate;
      }
      return matchesGroupName && matchesDate;
    });

    const stats = {};
    
    statsData.forEach(record => {
      const groupName = record.groupName || 'Unknown Group';
      if (!stats[groupName]) {
        stats[groupName] = {
          groupName,
          totalRecords: 0,
          present: 0,
          absent: 0,
          late: 0,
          totalStudents: new Set(),
          dates: new Set()
        };
      }
      
      stats[groupName].totalRecords++;
      stats[groupName].totalStudents.add(record.userId);
      
      // Track unique dates
      const recordDate = new Date(record.createdAt);
      const recordDateStr = recordDate.toLocaleDateString('en-CA');
      stats[groupName].dates.add(recordDateStr);
      
      // Handle both capitalized and lowercase status values
      const statusLower = (record.status || '').toLowerCase();
      if (statusLower === 'present') stats[groupName].present++;
      else if (statusLower === 'absent') stats[groupName].absent++;
      else if (statusLower === 'late') stats[groupName].late++;
    });
    
    // Calculate attendance rate and format data
    return Object.values(stats).map(group => ({
      ...group,
      uniqueStudents: group.totalStudents.size,
      uniqueDates: group.dates.size,
      attendanceRate: group.totalRecords > 0 
        ? Math.round(((group.present + group.late) / group.totalRecords) * 100) 
        : 0
    })).sort((a, b) => b.attendanceRate - a.attendanceRate);
  }, [attendanceData, filterGroupName, filterDate]);

  const getStatusColor = (status) => {
    const statusLower = (status || '').toLowerCase();
    switch (statusLower) {
      case 'present': return '#2ecc40';  // Green
      case 'absent': return '#ff4136';   // Red
      case 'late': return '#ffb700';     // Yellow
      default: return '#888';            // Gray
    }
  };

  const getStatusBadge = (status) => {
    // Ensure status is capitalized for display
    const displayStatus = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : 'Unknown';
    
    return (
      <span style={{
        padding: '6px 12px',
        borderRadius: 12,
        background: getStatusColor(status),
        color: '#fff',
        fontWeight: 700,
        fontSize: 14,
        display: 'inline-block',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        {displayStatus}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#f4f6fb', fontFamily: 'Segoe UI, sans-serif' }}>
      {/* Sidebar */}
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

      {/* Main Content */}
      <main style={{ flex: 1, padding: '48px 60px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 36, color: '#23225c' }}>ATTENDANCE HISTORY</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <i className="bi bi-bell-fill" style={{ fontSize: 22, color: '#23225c', cursor: 'pointer' }} onClick={() => setShowNotifications(!showNotifications)} />
              {showNotifications && (
                <div style={{ position: 'absolute', right: 0, top: '130%', background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 250 }}>
                  {notificationItems.map((note, idx) => (
                    <div key={idx} style={{ padding: '10px 16px', fontSize: 14, color: '#23225c', borderBottom: '1px solid #eee' }}>{note}</div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Profile Section */}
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

        {/* Group Attendance Performance Statistics */}
        {groupStats.length > 0 && (
          <div style={{ 
            background: '#fff', 
            borderRadius: 16, 
            boxShadow: '0 4px 16px rgba(0,0,0,0.06)', 
            padding: 32,
            marginBottom: 36 
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, paddingBottom: 16, borderBottom: '2px solid #EFEFFB' }}>
              <div>
                <h3 style={{ margin: '0 0 6px 0', fontWeight: 800, fontSize: 24, color: '#23225c', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <i className="bi bi-bar-chart-fill" style={{ fontSize: 26 }}></i> 
                  SUBJECT ATTENDANCE PERFORMANCE
                </h3>
                <p style={{ margin: 0, fontSize: 14, color: '#888' }}>
                  {filterGroupName === 'all' && filterDate === 'all' ? (
                    'Comprehensive attendance statistics across all subjects and dates'
                  ) : (
                    <>
                      {filterGroupName !== 'all' && (
                        <span style={{ fontWeight: 600, color: '#201B51' }}>
                          <i className="bi bi-funnel-fill"></i> Subject: {filterGroupName}
                        </span>
                      )}
                      {filterGroupName !== 'all' && filterDate !== 'all' && ' • '}
                      {filterDate !== 'all' && (
                        <span style={{ fontWeight: 600, color: '#201B51' }}>
                          <i className="bi bi-calendar-check"></i> Date: {new Date(filterDate).toLocaleDateString('en-US', { 
                            weekday: 'long',
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </span>
                      )}
                      {filterGroupName === 'all' && filterDate === 'all' && 'All subjects and dates'}
                    </>
                  )}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {(filterGroupName !== 'all' || filterDate !== 'all') && (
                  <div style={{
                    background: '#FFD600',
                    padding: '8px 16px',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: '0 2px 6px rgba(255, 214, 0, 0.3)'
                  }}>
                    <i className="bi bi-filter-circle-fill" style={{ fontSize: 16, color: '#201B51' }}></i>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#201B51' }}>
                      Filtered View
                    </span>
                  </div>
                )}
                <div style={{
                  background: '#EFEFFB',
                  padding: '10px 20px',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <i className="bi bi-collection" style={{ fontSize: 18, color: '#201B51' }}></i>
                  <span style={{ fontSize: 16, fontWeight: 700, color: '#201B51' }}>
                    {groupStats.length} {groupStats.length === 1 ? 'Group' : 'Groups'}
                  </span>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: 32, 
              marginBottom: 24,
              padding: '12px 0',
              borderBottom: '1px solid #f0f0f0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 16, height: 16, borderRadius: 4, background: '#2ecc40' }}></div>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>Present</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 16, height: 16, borderRadius: 4, background: '#ffb700' }}></div>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>Late</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 16, height: 16, borderRadius: 4, background: '#ff4136' }}></div>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>Absent</span>
              </div>
            </div>

            {/* Scrollable Graph Container */}
            <div style={{ 
              overflowX: 'auto',
              overflowY: 'hidden',
              maxHeight: 600
            }}>
              <div style={{ 
                minWidth: groupStats.length > 4 ? `${groupStats.length * 200}px` : '100%',
                padding: '20px 10px'
              }}>
                {/* Chart */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'flex-end',
                  gap: 40,
                  height: 400,
                  borderBottom: '3px solid #201B51',
                  paddingBottom: 20
                }}>
                  {groupStats.map((group, idx) => {
                    const maxValue = Math.max(...groupStats.map(g => g.totalRecords));
                    const presentHeight = (group.present / maxValue) * 100;
                    const lateHeight = (group.late / maxValue) * 100;
                    const absentHeight = (group.absent / maxValue) * 100;
                    const totalHeight = presentHeight + lateHeight + absentHeight;
                    const performanceColor = group.attendanceRate >= 80 ? '#10b981' : 
                                           group.attendanceRate >= 60 ? '#f59e0b' : '#ef4444';

                    return (
                      <div key={idx} style={{ 
                        flex: '0 0 auto',
                        minWidth: 160,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 12
                      }}>
                        {/* Attendance Rate Badge */}
                        <div style={{
                          background: performanceColor,
                          color: '#fff',
                          padding: '8px 16px',
                          borderRadius: 8,
                          fontWeight: 800,
                          fontSize: 18,
                          boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                          minWidth: 70,
                          textAlign: 'center'
                        }}>
                          {group.attendanceRate}%
                        </div>

                        {/* Bar Chart */}
                        <div style={{
                          position: 'relative',
                          width: 140,
                          height: 360,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'flex-end',
                          alignItems: 'center'
                        }}>
                          {/* Total Records Label */}
                          <div style={{
                            position: 'absolute',
                            top: -30,
                            fontSize: 14,
                            fontWeight: 700,
                            color: '#201B51'
                          }}>
                            {group.totalRecords}
                          </div>

                          {/* Stacked Bars */}
                          <div style={{
                            width: '100%',
                            height: `${Math.max(totalHeight, 5)}%`,
                            minHeight: 40,
                            display: 'flex',
                            flexDirection: 'column-reverse',
                            borderRadius: '12px 12px 0 0',
                            overflow: 'hidden',
                            boxShadow: '0 -4px 16px rgba(0,0,0,0.1)',
                            transition: 'transform 0.3s ease',
                            cursor: 'pointer'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'scaleY(1.05)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'scaleY(1)';
                          }}>
                            {/* Present Bar */}
                            {group.present > 0 && (
                              <div style={{
                                height: `${(group.present / group.totalRecords) * 100}%`,
                                background: 'linear-gradient(180deg, #2ecc40 0%, #27ae34 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: 16,
                                minHeight: group.present > 0 ? 30 : 0
                              }}>
                                {group.present}
                              </div>
                            )}
                            
                            {/* Late Bar */}
                            {group.late > 0 && (
                              <div style={{
                                height: `${(group.late / group.totalRecords) * 100}%`,
                                background: 'linear-gradient(180deg, #ffb700 0%, #e6a500 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: 16,
                                minHeight: group.late > 0 ? 30 : 0
                              }}>
                                {group.late}
                              </div>
                            )}
                            
                            {/* Absent Bar */}
                            {group.absent > 0 && (
                              <div style={{
                                height: `${(group.absent / group.totalRecords) * 100}%`,
                                background: 'linear-gradient(180deg, #ff4136 0%, #e6392f 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: 16,
                                minHeight: group.absent > 0 ? 30 : 0
                              }}>
                                {group.absent}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Group Info */}
                        <div style={{ 
                          textAlign: 'center',
                          marginTop: 16,
                          width: '100%'
                        }}>
                          <div style={{
                            fontSize: 15,
                            fontWeight: 700,
                            color: '#23225c',
                            marginBottom: 6,
                            lineHeight: 1.3,
                            wordWrap: 'break-word'
                          }}>
                            {group.groupName}
                          </div>
                          <div style={{
                            fontSize: 13,
                            color: '#888',
                            fontWeight: 500
                          }}>
                            {group.uniqueStudents} {group.uniqueStudents === 1 ? 'Student' : 'Students'}
                          </div>
                          {filterDate !== 'all' && (
                            <div style={{
                              fontSize: 12,
                              color: '#201B51',
                              fontWeight: 600,
                              marginTop: 4,
                              background: '#EFEFFB',
                              padding: '4px 8px',
                              borderRadius: 6,
                              display: 'inline-block'
                            }}>
                              {new Date(filterDate).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </div>
                          )}
                          {filterDate === 'all' && group.uniqueDates > 1 && (
                            <div style={{
                              fontSize: 12,
                              color: '#666',
                              fontWeight: 500,
                              marginTop: 4
                            }}>
                              {group.uniqueDates} {group.uniqueDates === 1 ? 'Session' : 'Sessions'}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Summary Footer */}
            <div style={{ 
              marginTop: 24,
              paddingTop: 20,
              borderTop: '2px solid #EFEFFB',
              display: 'flex',
              justifyContent: 'space-around',
              flexWrap: 'wrap',
              gap: 16
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#2ecc40', marginBottom: 4 }}>
                  {groupStats.reduce((sum, g) => sum + g.present, 0)}
                </div>
                <div style={{ fontSize: 13, color: '#666', fontWeight: 600 }}>Total Present</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#ffb700', marginBottom: 4 }}>
                  {groupStats.reduce((sum, g) => sum + g.late, 0)}
                </div>
                <div style={{ fontSize: 13, color: '#666', fontWeight: 600 }}>Total Late</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#ff4136', marginBottom: 4 }}>
                  {groupStats.reduce((sum, g) => sum + g.absent, 0)}
                </div>
                <div style={{ fontSize: 13, color: '#666', fontWeight: 600 }}>Total Absent</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#201B51', marginBottom: 4 }}>
                  {Math.round(groupStats.reduce((sum, g) => sum + g.attendanceRate, 0) / groupStats.length)}%
                </div>
                <div style={{ fontSize: 13, color: '#666', fontWeight: 600 }}>Average Rate</div>
              </div>
            </div>
          </div>
        )}

        {/* Filter Section */}
        <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showFilters ? 20 : 0 }}>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#23225c', display: 'flex', alignItems: 'center', gap: 10 }}>
              <i className="bi bi-funnel-fill"></i> Filter Records
            </h3>
            <button onClick={() => setShowFilters(!showFilters)} style={{
              background: 'transparent',
              border: 'none',
              color: '#201B51',
              cursor: 'pointer',
              fontSize: 16,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}>
              {showFilters ? <><i className="bi bi-chevron-up"></i> Hide Filters</> : <><i className="bi bi-chevron-down"></i> Show Filters</>}
            </button>
          </div>

          {showFilters && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 16 }}>
                {/* Group Name Filter */}
                <div>
                  <label style={labelStyle}>Subject Name</label>
                  <select value={filterGroupName} onChange={(e) => setFilterGroupName(e.target.value)} style={filterInputStyle}>
                    <option value="all">All Subjects</option>
                    {uniqueGroupNames.map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>

                {/* Student Name Filter */}
                <div>
                  <label style={labelStyle}>Student Name</label>
                  <input
                    type="text"
                    value={filterStudentName}
                    onChange={(e) => setFilterStudentName(e.target.value)}
                    placeholder="Search by name..."
                    style={filterInputStyle}
                  />
                </div>

                {/* Status Filter */}
                <div>
                  <label style={labelStyle}>Status</label>
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={filterInputStyle}>
                    <option value="all">All Status</option>
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Late">Late</option>
                  </select>
                </div>

                {/* Date Filter */}
                <div>
                  <label style={labelStyle}>Date</label>
                  <select value={filterDate} onChange={(e) => setFilterDate(e.target.value)} style={filterInputStyle}>
                    <option value="all">All Dates</option>
                    {availableDates.map(dateStr => {
                      const dateObj = new Date(dateStr);
                      const displayDate = dateObj.toLocaleDateString('en-US', { 
                        weekday: 'short',
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      });
                      return (
                        <option key={dateStr} value={dateStr}>
                          {displayDate}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={handleClearFilters} style={{
                  padding: '10px 20px',
                  background: '#888',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}>
                  <i className="bi bi-x-circle"></i> Clear Filters
                </button>
              </div>
            </>
          )}
        </div>

        {/* Summary and Export */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18, fontWeight: 600, color: '#555' }}>
                Total Records: <strong style={{ color: '#201B51' }}>{filteredData.length}</strong>
              </span>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <span style={{ fontSize: 16, color: '#2ecc40', fontWeight: 700 }}>
                <i className="bi bi-check-circle-fill"></i> Present: {filteredData.filter(r => (r.status || '').toLowerCase() === 'present').length}
              </span>
              <span style={{ fontSize: 16, color: '#ff4136', fontWeight: 700 }}>
                <i className="bi bi-x-circle-fill"></i> Absent: {filteredData.filter(r => (r.status || '').toLowerCase() === 'absent').length}
              </span>
              <span style={{ fontSize: 16, color: '#ffb700', fontWeight: 700 }}>
                <i className="bi bi-clock-fill"></i> Late: {filteredData.filter(r => (r.status || '').toLowerCase() === 'late').length}
              </span>
            </div>
          </div>
          
          <button onClick={handleExportCSV} style={{
            padding: '12px 24px',
            background: '#201B51',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 15,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 2px 8px rgba(32, 27, 81, 0.3)'
          }}>
            <i className="bi bi-download"></i> Export to CSV
          </button>
        </div>

        {/* History Table */}
        <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', padding: 36 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#666' }}>
              <div className="spinner" style={{ width: 50, height: 50, border: '5px solid #f3f3f3', borderTop: '5px solid #201B51', borderRadius: '50%', margin: '0 auto 20px', animation: 'spin 1s linear infinite' }}></div>
              <p>Loading attendance history...</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#666' }}>
              <i className="bi bi-inbox" style={{ fontSize: 64, color: '#ccc', marginBottom: 16, display: 'block' }}></i>
              <p style={{ fontSize: 18, fontWeight: 600 }}>No attendance records found</p>
              <p style={{ fontSize: 14, color: '#999' }}>Try adjusting your filters</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 17 }}>
                <thead>
                <tr style={{ background: '#EFEFFB', textAlign: 'left' }}>
                  <th style={thStyle}>STUDENT NAME</th>
                  <th style={thStyle}>STUDENT ID</th>
                  <th style={thStyle}>GROUP NAME</th>
                  <th style={thStyle}>DURATION</th>
                  <th style={thStyle}>DATE & TIME</th>
                  <th style={thStyle}>STATUS</th>
                  <th style={thStyle}>ACTIONS</th>
                </tr>
                </thead>
                <tbody>
                  {filteredData.map((record, idx) => (
                    <tr key={record._id} style={{ borderBottom: '1px solid #e0e0e0', background: idx % 2 === 0 ? '#f9f9f9' : '#fff' }}>
                      <td style={tdStyle}>{record.fullName || 'Unknown'}</td>
                      <td style={tdStyle}>{record.user?.studentId || 'N/A'}</td>
                      <td style={tdStyle}>
                        <span style={{ background: '#EFEFFB', padding: '6px 12px', borderRadius: 6, fontSize: 15, fontWeight: 700, color: '#201B51' }}>
                          {record.groupName || 'N/A'}
                        </span>
                      </td>
                      <td style={tdStyle}>{formatDuration(record.duration)}</td>
                      <td style={tdStyle}>{new Date(record.createdAt).toLocaleString()}</td>
                      <td style={tdStyle}>
                        {editingId === record._id ? (
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            style={{
                              padding: '8px 12px',
                              borderRadius: 8,
                              border: '2px solid #201B51',
                              fontSize: 15,
                              fontWeight: 600,
                              cursor: 'pointer',
                              outline: 'none'
                            }}
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Late">Late</option>
                          </select>
                        ) : (
                          getStatusBadge(record.status)
                        )}
                      </td>
                      <td style={tdStyle}>
                        {editingId === record._id ? (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              onClick={() => handleSaveStatus(record._id)}
                              style={{
                                background: '#2ecc40',
                                color: '#fff',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: 6,
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: 14
                              }}
                            >
                              <i className="bi bi-check-lg"></i> Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              style={{
                                background: '#888',
                                color: '#fff',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: 6,
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: 14
                              }}
                            >
                              <i className="bi bi-x-lg"></i> Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEdit(record)}
                            style={{
                              background: '#FFD600',
                              color: '#201B51',
                              border: 'none',
                              padding: '8px 16px',
                              borderRadius: 6,
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: 14
                            }}
                          >
                            <i className="bi bi-pencil-square"></i> Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const formatDuration = (seconds) => {
  if (!seconds) return '0:00:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const SidebarItem = ({ icon, label, isActive, isLast, onClick }) => {
  const [hover, setHover] = useState(false);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '18px 38px',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: 20,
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
      <span style={{ fontStyle: 'italic', color: '#fff', textAlign: 'left' }}>{label}</span>
    </div>
  );
};

const thStyle = {
  padding: '16px 20px',
  fontWeight: 800,
  fontSize: 16,
  background: '#EFEFFB',
  color: '#23225c',
  borderBottom: '2px solid #ddd',
  whiteSpace: 'nowrap'
};

const tdStyle = {
  padding: '16px 20px',
  fontWeight: 600,
  color: '#333',
  fontSize: 15,
};

const filterInputStyle = {
  padding: '10px 14px',
  borderRadius: 8,
  border: '1px solid #ddd',
  fontSize: 15,
  color: '#23225c',
  background: '#fff',
  cursor: 'pointer',
  fontWeight: 500,
  outline: 'none',
  width: '100%'
};

const labelStyle = {
  display: 'block',
  marginBottom: 6,
  fontSize: 14,
  fontWeight: 600,
  color: '#23225c'
};

const dropdownItemStyle = {
  padding: '10px 16px',
  cursor: 'pointer',
  fontSize: 15,
  color: '#23225c',
  fontWeight: 500,
  borderBottom: '1px solid #eee',
  background: '#fff',
};

export default History;
