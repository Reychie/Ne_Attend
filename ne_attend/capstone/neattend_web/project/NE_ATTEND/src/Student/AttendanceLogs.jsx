import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import logo from '../assets/logo.png';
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

// Mock data - In production, this would come from API
const mockAttendanceData = [
  { id: 1, group: 'IT ELECTIVE 1', code: 'abc-defg-hjk', start: '7:00 AM', end: '8:30 AM', duration: 5400, date: '2025-01-15T07:00:00', status: 'Present' },
  { id: 2, group: 'DATABASE MANAGEMENT', code: 'xyz-abcd-efg', start: '10:00 AM', end: '11:30 AM', duration: 5400, date: '2025-01-15T10:00:00', status: 'Present' },
  { id: 3, group: 'IT ELECTIVE 1', code: 'abc-defg-hjk', start: '7:00 AM', end: '8:30 AM', duration: 5400, date: '2025-01-16T07:00:00', status: 'Late' },
  { id: 4, group: 'WEB DEVELOPMENT', code: 'web-dev-123', start: '1:00 PM', end: '2:30 PM', duration: 5400, date: '2025-01-16T13:00:00', status: 'Present' },
  { id: 5, group: 'DATABASE MANAGEMENT', code: 'xyz-abcd-efg', start: '10:00 AM', end: '11:30 AM', duration: 5400, date: '2025-01-17T10:00:00', status: 'Absent' },
  { id: 6, group: 'IT ELECTIVE 1', code: 'abc-defg-hjk', start: '7:00 AM', end: '8:30 AM', duration: 5400, date: '2025-01-18T07:00:00', status: 'Present' },
  { id: 7, group: 'WEB DEVELOPMENT', code: 'web-dev-123', start: '1:00 PM', end: '2:30 PM', duration: 5400, date: '2025-01-18T13:00:00', status: 'Present' },
  { id: 8, group: 'DATABASE MANAGEMENT', code: 'xyz-abcd-efg', start: '10:00 AM', end: '11:30 AM', duration: 2034, date: '2025-01-19T10:00:00', status: 'Late' },
  { id: 9, group: 'IT ELECTIVE 1', code: 'abc-defg-hjk', start: '7:00 AM', end: '8:30 AM', duration: 5400, date: '2025-01-22T07:00:00', status: 'Present' },
  { id: 10, group: 'WEB DEVELOPMENT', code: 'web-dev-123', start: '1:00 PM', end: '2:30 PM', duration: 5400, date: '2025-01-22T13:00:00', status: 'Absent' },
  { id: 11, group: 'DATABASE MANAGEMENT', code: 'xyz-abcd-efg', start: '10:00 AM', end: '11:30 AM', duration: 5400, date: '2025-01-23T10:00:00', status: 'Present' },
  { id: 12, group: 'IT ELECTIVE 1', code: 'abc-defg-hjk', start: '7:00 AM', end: '8:30 AM', duration: 5400, date: '2025-01-23T07:00:00', status: 'Present' },
];

const AttendanceLogs = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attendanceData, setAttendanceData] = useState([]);
  
  // Filter states
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  
  // Sorting state
  const [sortColumn, setSortColumn] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  const fetchAttendanceData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setAttendanceData(mockAttendanceData);
      setLoading(false);
    }, 500);
  };

  const handleNavigation = (path) => {
    if (path === '/logout') {
      logout(navigate);
    } else {
      navigate(path);
    }
  };

  const handleClearFilters = () => {
    setFilterSubject('all');
    setFilterStatus('all');
    setFilterDate('all');
    setSearchQuery('');
  };

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleExportCSV = () => {
    if (filteredAndSortedData.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Subject', 'Meeting Code', 'Start Time', 'End Time', 'Duration', 'Date', 'Status'];
    const csvData = filteredAndSortedData.map(record => [
      record.group,
      record.code,
      record.start,
      record.end,
      formatDuration(record.duration),
      new Date(record.date).toLocaleString(),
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
    link.setAttribute('download', `my_attendance_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Get unique subjects
  const uniqueSubjects = useMemo(() => {
    return [...new Set(attendanceData.map(record => record.group))];
  }, [attendanceData]);

  // Get unique dates when meetings occurred (sorted newest first)
  const availableDates = useMemo(() => {
    const datesSet = new Set();
    attendanceData.forEach(record => {
      const date = new Date(record.date);
      const dateStr = date.toLocaleDateString('en-CA'); // Format: YYYY-MM-DD
      datesSet.add(dateStr);
    });
    
    // Convert to array and sort (newest first)
    return Array.from(datesSet).sort((a, b) => new Date(b) - new Date(a));
  }, [attendanceData]);

  // Filter data by specific date
  const filterByDate = (record) => {
    if (filterDate === 'all') return true;
    
    const recordDate = new Date(record.date);
    const selectedDate = new Date(filterDate);
    
    // Compare dates (ignore time)
    return recordDate.getFullYear() === selectedDate.getFullYear() &&
           recordDate.getMonth() === selectedDate.getMonth() &&
           recordDate.getDate() === selectedDate.getDate();
  };

  // Filtered and sorted data
  const filteredAndSortedData = useMemo(() => {
    let filtered = attendanceData.filter(record => {
      const matchesSubject = filterSubject === 'all' || record.group === filterSubject;
      const matchesStatus = filterStatus === 'all' || record.status.toLowerCase() === filterStatus.toLowerCase();
      const matchesSearch = searchQuery === '' || 
        record.group.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDate = filterByDate(record);
      
      return matchesSubject && matchesStatus && matchesSearch && matchesDate;
    });

    // Sort data
    filtered.sort((a, b) => {
      let aVal, bVal;
      
      switch (sortColumn) {
        case 'date':
          aVal = new Date(a.date);
          bVal = new Date(b.date);
          break;
        case 'group':
          aVal = a.group;
          bVal = b.group;
          break;
        case 'status':
          aVal = a.status;
          bVal = b.status;
          break;
        case 'duration':
          aVal = a.duration;
          bVal = b.duration;
          break;
        default:
          return 0;
      }
      
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [attendanceData, filterSubject, filterStatus, filterDate, searchQuery, sortColumn, sortDirection]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = attendanceData.length;
    const present = attendanceData.filter(r => r.status === 'Present').length;
    const late = attendanceData.filter(r => r.status === 'Late').length;
    const absent = attendanceData.filter(r => r.status === 'Absent').length;
    const attendanceRate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    
    // Calculate streak
    const sortedByDate = [...attendanceData].sort((a, b) => new Date(b.date) - new Date(a.date));
    let streak = 0;
    for (let record of sortedByDate) {
      if (record.status === 'Present') {
        streak++;
      } else {
        break;
      }
    }
    
    return { total, present, late, absent, attendanceRate, streak };
  }, [attendanceData]);

  // Pie chart data
  const pieChartData = {
    labels: ['Present', 'Late', 'Absent'],
    datasets: [{
      data: [stats.present, stats.late, stats.absent],
      backgroundColor: ['#2ecc40', '#ffb700', '#ff4136'],
      borderColor: '#fff',
      borderWidth: 3,
    }]
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          font: { size: 13, weight: '600' },
          color: '#23225c'
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = stats.total;
            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  const notificationItems = [
    'Attendance marked for IT ELECTIVE 1',
    'You have perfect attendance this week!',
    'Reminder: Class tomorrow at 7:00 AM'
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'present': return '#2ecc40';
      case 'absent': return '#ff4136';
      case 'late': return '#ffb700';
      default: return '#888';
    }
  };

  const getStatusBadge = (status) => {
    return (
      <span style={{
        padding: '6px 14px',
        borderRadius: 12,
        background: getStatusColor(status),
        color: '#fff',
        fontWeight: 700,
        fontSize: 13,
        display: 'inline-block',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        {status}
      </span>
    );
  };

  const getSortIcon = (column) => {
    if (sortColumn !== column) {
      return <i className="bi bi-arrow-down-up" style={{ marginLeft: 6, fontSize: 12, opacity: 0.3 }}></i>;
    }
    return sortDirection === 'asc' 
      ? <i className="bi bi-arrow-up" style={{ marginLeft: 6, fontSize: 12 }}></i>
      : <i className="bi bi-arrow-down" style={{ marginLeft: 6, fontSize: 12 }}></i>;
  };

  const getAttendanceRateColor = (rate) => {
    if (rate >= 90) return '#2ecc40';
    if (rate >= 75) return '#ffb700';
    return '#ff4136';
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', fontFamily: 'Segoe UI, sans-serif', background: '#f4f6fb', overflow: 'hidden' }}>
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
      <main style={{ flex: 1, padding: '48px 60px', height: '100vh', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 36, color: '#23225c' }}>MY ATTENDANCE LOGS</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
            <div style={{ position: 'relative' }}>
              <i className="bi bi-bell-fill" style={{ fontSize: 22, color: '#23225c', cursor: 'pointer' }} onClick={() => setShowNotifications(!showNotifications)}></i>
              {showNotifications && (
                <div style={{ position: 'absolute', right: 0, top: '130%', background: '#fff', border: '1px solid #ccc', borderRadius: 10, boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 250 }}>
                  {notificationItems.map((note, idx) => (
                    <div key={idx} style={{ padding: '10px 16px', fontSize: 14, color: '#23225c', borderBottom: idx < notificationItems.length - 1 ? '1px solid #eee' : 'none' }}>{note}</div>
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

        {/* Personal Statistics Dashboard */}
        <div style={{ 
          background: '#fff', 
          borderRadius: 16, 
          boxShadow: '0 4px 16px rgba(0,0,0,0.06)', 
          padding: 32,
          marginBottom: 32
        }}>
          <h3 style={{ 
            margin: '0 0 24px 0', 
            fontWeight: 800, 
            fontSize: 24, 
            color: '#23225c',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            borderBottom: '2px solid #EFEFFB',
            paddingBottom: 16
          }}>
            <i className="bi bi-graph-up-arrow"></i> MY ATTENDANCE OVERVIEW
          </h3>

          <div style={{ display: 'flex', gap: 32, alignItems: 'stretch' }}>
            {/* Statistics Cards */}
            <div style={{ flex: 2, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
              {/* Total Classes */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 12,
                padding: 24,
                color: '#fff',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}>
                <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 8, fontWeight: 600 }}>
                  <i className="bi bi-calendar-check" style={{ marginRight: 6 }}></i>
                  Total Classes
                </div>
                <div style={{ fontSize: 40, fontWeight: 800 }}>{stats.total}</div>
              </div>

              {/* Attendance Rate */}
              <div style={{
                background: `linear-gradient(135deg, ${getAttendanceRateColor(stats.attendanceRate)}dd 0%, ${getAttendanceRateColor(stats.attendanceRate)} 100%)`,
                borderRadius: 12,
                padding: 24,
                color: '#fff',
                boxShadow: `0 4px 12px ${getAttendanceRateColor(stats.attendanceRate)}50`
              }}>
                <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 8, fontWeight: 600 }}>
                  <i className="bi bi-percent" style={{ marginRight: 6 }}></i>
                  Attendance Rate
                </div>
                <div style={{ fontSize: 40, fontWeight: 800 }}>{stats.attendanceRate}%</div>
                {stats.attendanceRate < 75 && (
                  <div style={{ fontSize: 11, marginTop: 8, background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: 6, display: 'inline-block' }}>
                    <i className="bi bi-exclamation-triangle"></i> At Risk
                  </div>
                )}
              </div>

              {/* Present Count */}
              <div style={{
                background: 'linear-gradient(135deg, #2ecc40dd 0%, #2ecc40 100%)',
                borderRadius: 12,
                padding: 20,
                color: '#fff',
                boxShadow: '0 4px 12px rgba(46, 204, 64, 0.3)'
              }}>
                <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 6, fontWeight: 600 }}>
                  <i className="bi bi-check-circle-fill" style={{ marginRight: 6 }}></i>
                  Present
                </div>
                <div style={{ fontSize: 32, fontWeight: 800 }}>{stats.present}</div>
              </div>

              {/* Late Count */}
              <div style={{
                background: 'linear-gradient(135deg, #ffb700dd 0%, #ffb700 100%)',
                borderRadius: 12,
                padding: 20,
                color: '#fff',
                boxShadow: '0 4px 12px rgba(255, 183, 0, 0.3)'
              }}>
                <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 6, fontWeight: 600 }}>
                  <i className="bi bi-clock-fill" style={{ marginRight: 6 }}></i>
                  Late
                </div>
                <div style={{ fontSize: 32, fontWeight: 800 }}>{stats.late}</div>
              </div>

              {/* Absent Count */}
              <div style={{
                background: 'linear-gradient(135deg, #ff4136dd 0%, #ff4136 100%)',
                borderRadius: 12,
                padding: 20,
                color: '#fff',
                boxShadow: '0 4px 12px rgba(255, 65, 54, 0.3)'
              }}>
                <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 6, fontWeight: 600 }}>
                  <i className="bi bi-x-circle-fill" style={{ marginRight: 6 }}></i>
                  Absent
                </div>
                <div style={{ fontSize: 32, fontWeight: 800 }}>{stats.absent}</div>
              </div>

              {/* Current Streak */}
              <div style={{
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                borderRadius: 12,
                padding: 20,
                color: '#fff',
                boxShadow: '0 4px 12px rgba(245, 87, 108, 0.3)'
              }}>
                <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 6, fontWeight: 600 }}>
                  <i className="bi bi-fire" style={{ marginRight: 6 }}></i>
                  Current Streak
                </div>
                <div style={{ fontSize: 32, fontWeight: 800 }}>{stats.streak} days</div>
              </div>
            </div>

            {/* Pie Chart */}
            <div style={{ 
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f8f9fa',
              borderRadius: 12,
              padding: 20
            }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#23225c', marginBottom: 16 }}>
                Status Breakdown
              </div>
              <div style={{ width: 220, height: 220 }}>
                <Pie data={pieChartData} options={pieChartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div style={{ 
          background: '#fff', 
          borderRadius: 16, 
          boxShadow: '0 4px 16px rgba(0,0,0,0.06)', 
          padding: 24, 
          marginBottom: 24 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showFilters ? 20 : 0 }}>
            <h3 style={{ 
              margin: 0, 
              fontSize: 20, 
              fontWeight: 700, 
              color: '#23225c', 
              display: 'flex', 
              alignItems: 'center', 
              gap: 10 
            }}>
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
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 16 }}>
                {/* Subject Filter */}
                <div>
                  <label style={labelStyle}>Subject / Group</label>
                  <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} style={filterInputStyle}>
                    <option value="all">All Subjects</option>
                    {uniqueSubjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div>
                  <label style={labelStyle}>Status</label>
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={filterInputStyle}>
                    <option value="all">All Status</option>
                    <option value="Present">Present</option>
                    <option value="Late">Late</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>

                {/* Specific Date Filter */}
                <div>
                  <label style={labelStyle}>Specific Date</label>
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

                {/* Search Bar */}
                <div>
                  <label style={labelStyle}>Search</label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search group or code..."
                    style={filterInputStyle}
                  />
                </div>
              </div>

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
                <i className="bi bi-x-circle"></i> Clear All Filters
              </button>
            </>
          )}
        </div>

        {/* Summary Bar */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 24,
          background: '#fff',
          padding: '16px 24px',
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
        }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: '#23225c' }}>
              Showing: <span style={{ color: '#201B51' }}>{filteredAndSortedData.length}</span> of {stats.total} records
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <span style={{ fontSize: 15, color: '#2ecc40', fontWeight: 600 }}>
                <i className="bi bi-check-circle-fill"></i> {filteredAndSortedData.filter(r => r.status === 'Present').length}
              </span>
              <span style={{ fontSize: 15, color: '#ffb700', fontWeight: 600 }}>
                <i className="bi bi-clock-fill"></i> {filteredAndSortedData.filter(r => r.status === 'Late').length}
              </span>
              <span style={{ fontSize: 15, color: '#ff4136', fontWeight: 600 }}>
                <i className="bi bi-x-circle-fill"></i> {filteredAndSortedData.filter(r => r.status === 'Absent').length}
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
            <i className="bi bi-download"></i> Export CSV
          </button>
        </div>

        {/* Attendance Table */}
        <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)', padding: 36 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#666' }}>
              <div style={{ 
                width: 50, 
                height: 50, 
                border: '5px solid #f3f3f3', 
                borderTop: '5px solid #201B51', 
                borderRadius: '50%', 
                margin: '0 auto 20px', 
                animation: 'spin 1s linear infinite' 
              }}></div>
              <p style={{ fontSize: 16, fontWeight: 600 }}>Loading your attendance records...</p>
            </div>
          ) : filteredAndSortedData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#666' }}>
              <i className="bi bi-inbox" style={{ fontSize: 64, color: '#ccc', marginBottom: 16, display: 'block' }}></i>
              <p style={{ fontSize: 20, fontWeight: 700, color: '#23225c', marginBottom: 8 }}>No attendance records found</p>
              <p style={{ fontSize: 15, color: '#999' }}>
                {attendanceData.length === 0 ? "You don't have any attendance records yet" : "Try adjusting your filters to see results"}
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                <thead>
                  <tr style={{ background: '#EFEFFB', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                    <th style={thStyle} onClick={() => handleSort('group')}>
                      SUBJECT / GROUP {getSortIcon('group')}
                    </th>
                    <th style={thStyle}>MEETING CODE</th>
                    <th style={thStyle}>START TIME</th>
                    <th style={thStyle}>END TIME</th>
                    <th style={thStyle} onClick={() => handleSort('duration')}>
                      DURATION {getSortIcon('duration')}
                    </th>
                    <th style={thStyle} onClick={() => handleSort('date')}>
                      DATE & TIME {getSortIcon('date')}
                    </th>
                    <th style={thStyle} onClick={() => handleSort('status')}>
                      STATUS {getSortIcon('status')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSortedData.map((row, idx) => (
                    <tr key={row.id} style={{
                      borderBottom: '1px solid #e0e0e0',
                      background: idx % 2 === 0 ? '#f9f9f9' : '#fff',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                    onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? '#f9f9f9' : '#fff'}
                    >
                      <td style={tdStyle}>
                        <span style={{
                          background: '#EFEFFB',
                          padding: '6px 12px',
                          borderRadius: 6,
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#201B51'
                        }}>
                          {row.group}
                        </span>
                      </td>
                      <td style={{...tdStyle, fontFamily: 'monospace', fontSize: 14}}>{row.code}</td>
                      <td style={tdStyle}>{row.start}</td>
                      <td style={tdStyle}>{row.end}</td>
                      <td style={{...tdStyle, fontWeight: 700}}>{formatDuration(row.duration)}</td>
                      <td style={tdStyle}>{new Date(row.date).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}</td>
                      <td style={tdStyle}>{getStatusBadge(row.status)}</td>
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

const SidebarItem = ({ icon, label, path, isActive, isLast, onClick }) => {
  const [hover, setHover] = useState(false);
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
  fontSize: 15,
  letterSpacing: 0.5,
  background: '#EFEFFB',
  color: '#23225c',
  borderBottom: '2px solid #ddd',
  cursor: 'pointer',
  userSelect: 'none',
  whiteSpace: 'nowrap'
};

const tdStyle = {
  padding: '16px 20px',
  fontWeight: 600,
  color: '#333',
  fontSize: 15,
  verticalAlign: 'middle',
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
  width: '100%',
  transition: 'border 0.2s'
};

const labelStyle = {
  display: 'block',
  marginBottom: 6,
  fontSize: 13,
  fontWeight: 700,
  color: '#23225c',
  textTransform: 'uppercase',
  letterSpacing: '0.5px'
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

export default AttendanceLogs;
