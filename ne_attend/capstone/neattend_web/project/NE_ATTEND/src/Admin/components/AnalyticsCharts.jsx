import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { generateAnalyticsData } from '../constants/adminConfig';

/**
 * Analytics Charts Component
 * Displays various charts for dashboard analytics
 */
const AnalyticsCharts = ({ instructors = [], students = [] }) => {
  // Generate time-series data
  const timeSeriesData = useMemo(() => generateAnalyticsData(), []);

  // Calculate department distribution
  const departmentData = useMemo(() => {
    const allUsers = [...instructors, ...students];
    const deptCount = allUsers.reduce((acc, user) => {
      acc[user.department] = (acc[user.department] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(deptCount).map(([name, value]) => ({ name, value }));
  }, [instructors, students]);

  // Calculate active vs inactive
  const statusData = useMemo(() => {
    const allUsers = [...instructors, ...students];
    const activeCount = allUsers.filter((u) => u.active === 'Active').length;
    const inactiveCount = allUsers.filter((u) => u.active === 'Inactive').length;

    return [
      { name: 'Active', value: activeCount },
      { name: 'Inactive', value: inactiveCount },
    ];
  }, [instructors, students]);

  // Calculate subject enrollment (for instructors)
  const subjectData = useMemo(() => {
    const subjectCount = {};

    instructors.forEach((instructor) => {
      instructor.subjects?.forEach((subject) => {
        if (!subjectCount[subject.name]) {
          subjectCount[subject.name] = 0;
        }
        subject.sections?.forEach((section) => {
          subjectCount[subject.name] += section.students?.length || 0;
        });
      });
    });

    return Object.entries(subjectCount)
      .map(([name, students]) => ({ name, students }))
      .slice(0, 5); // Top 5 subjects
  }, [instructors]);

  const COLORS = ['#23225c', '#4CAF50', '#FF9800', '#F44336', '#9C27B0', '#00BCD4'];

  return (
    <>
      <style>
        {`
          .analytics-charts-scrollable::-webkit-scrollbar {
            width: 8px;
          }
          
          .analytics-charts-scrollable::-webkit-scrollbar-track {
            background: #f0f0f0;
            border-radius: 4px;
          }
          
          .analytics-charts-scrollable::-webkit-scrollbar-thumb {
            background: #23225c;
            border-radius: 4px;
          }
          
          .analytics-charts-scrollable::-webkit-scrollbar-thumb:hover {
            background: #1a1a45;
          }

          .analytics-charts-scrollable {
            scroll-behavior: smooth;
          }
        `}
      </style>
      <div style={styles.scrollableContainer} className="analytics-charts-scrollable">
        <div style={styles.container}>
      {/* Attendance Trend */}
      <div style={styles.chartCard}>
        <h4 style={styles.chartTitle}>Attendance Trend (Last 7 Days)</h4>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={timeSeriesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" style={{ fontSize: 12 }} />
            <YAxis style={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="attendance" stroke="#23225c" strokeWidth={2} name="Attendance %" />
            <Line type="monotone" dataKey="late" stroke="#FF9800" strokeWidth={2} name="Late" />
            <Line type="monotone" dataKey="absent" stroke="#F44336" strokeWidth={2} name="Absent" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Department Distribution */}
      <div style={styles.chartCard}>
        <h4 style={styles.chartTitle}>Users by Department</h4>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={departmentData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {departmentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Active vs Inactive */}
      <div style={styles.chartCard}>
        <h4 style={styles.chartTitle}>User Status</h4>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={statusData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" style={{ fontSize: 12 }} />
            <YAxis style={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#23225c" name="Users" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Subject Enrollment */}
      {subjectData.length > 0 && (
        <div style={styles.chartCard}>
          <h4 style={styles.chartTitle}>Top Enrolled Subjects</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={subjectData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" style={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" width={150} style={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="students" fill="#4CAF50" name="Students Enrolled" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
        </div>
      </div>
    </>
  );
};

const styles = {
  scrollableContainer: {
    maxHeight: '600px',
    overflowY: 'auto',
    overflowX: 'hidden',
    paddingRight: 8,
    marginTop: 20,
    // Custom scrollbar styling
    scrollbarWidth: 'thin',
    scrollbarColor: '#23225c #f0f0f0',
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  chartCard: {
    background: '#fff',
    borderRadius: 12,
    padding: 20,
    border: '1px solid #e9ecef',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#23225c',
    marginBottom: 16,
    marginTop: 0,
  },
};

export default AnalyticsCharts;

