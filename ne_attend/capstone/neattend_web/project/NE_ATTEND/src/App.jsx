import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './Login';
import ForgotPassword from './ForgotPassword';
import RequireAuth from './components/auth/RequireAuth';
import Dashboard from './Student/Dashboard';
import AttendanceLogs from './Student/AttendanceLogs';
import Notes from './Student/Notes';
import Group from './Student/Group';
import StudentProfile from './Student/StudentProfile';
import InstructorDashboard from './Instructor/Dashboard';
import './App.css';
import Dashboard2 from './Instructor/Dashboard';
import History from './Instructor/History';
import Group2 from './Instructor/Subject';
import Note2 from './Instructor/Notes';
import CreateGroup from './Instructor/CreateGroup';
import GroupSettings from './Instructor/GroupSetting';
import Intructor_Profile from './Instructor/Instructor_Profile';
import ADDashboard from './Admin/ADDashboard';
import AdminProfile from './Admin/AdminProfile';
import CreateAccountForm from './Admin/components/CreateAccountForm';
import AttendanceReceiver from './components/AttendanceReceiver';

// New Instructor Pages
import InstructorAnnouncements from './Instructor/Announcements';

// New Student Pages
import StudentAnnouncements from './Student/Announcements';


function App() {
  return (
    <Router>
      <div className="App">
        <ToastContainer />
        <Routes>
          {/* Default route: Login page */}
        <Route path="/" element={<Login />} />
        <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/login" element={<Login />} />
          {/* Removed /signup route to avoid alternate form UI */}
          <Route path="/instructor-dashboard" element={<RequireAuth roles={["instructor"]}><Group2 /></RequireAuth>} />
          <Route path="/Note2" element={<RequireAuth roles={["instructor"]}><Note2 /></RequireAuth>} />
          <Route path="/Group2" element={<RequireAuth roles={["instructor"]}><Dashboard2 /></RequireAuth>} />
          <Route path="/history" element={<RequireAuth roles={["instructor"]}><History /></RequireAuth>} />
          <Route path="/admin/create-account" element={<RequireAuth roles={["admin"]}><CreateAccountForm /></RequireAuth>} />
          <Route path="/create-account" element={<CreateAccountForm />} />
          <Route path="/dashboard" element={<RequireAuth roles={["student"]}><Dashboard /></RequireAuth>} />
          <Route path="/attendance-logs" element={<RequireAuth roles={["student"]}><AttendanceLogs /></RequireAuth>} />
          <Route path="/notes" element={<RequireAuth roles={["student"]}><Notes /></RequireAuth>} />
          <Route path="/group" element={<RequireAuth roles={["student"]}><Group /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth roles={["student"]}><StudentProfile /></RequireAuth>} />
          
          <Route path="/create-group" element={<RequireAuth roles={["instructor"]}><CreateGroup /></RequireAuth>} />
          <Route path="/group-settings/:id" element={<RequireAuth roles={["instructor"]}><GroupSettings /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
          <Route path="/I_Profile" element={<Intructor_Profile />} />
          <Route path="/adminD" element={<RequireAuth roles={["admin"]}><ADDashboard /></RequireAuth>} />
          <Route path="/admin-profile" element={<RequireAuth roles={["admin"]}><AdminProfile /></RequireAuth>} />
          <Route path="/attendance-receiver" element={<AttendanceReceiver />} />
          
          {/* New Instructor Routes */}
          <Route path="/instructor-announcements" element={<RequireAuth roles={["instructor"]}><InstructorAnnouncements /></RequireAuth>} />
          
          {/* New Student Routes */}
          <Route path="/student-announcements" element={<RequireAuth roles={["student"]}><StudentAnnouncements /></RequireAuth>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
