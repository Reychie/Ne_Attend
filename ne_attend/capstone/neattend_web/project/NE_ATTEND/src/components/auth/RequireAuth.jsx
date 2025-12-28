import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const getStoredUser = () => {
  try {
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!user || !token) return null;
    return JSON.parse(user);
  } catch {
    return null;
  }
};

const RequireAuth = ({ children, roles }) => {
  const location = useLocation();
  const user = getStoredUser();
  const token = localStorage.getItem('token');

  if (!user || !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    // Redirect to role default page
    const roleToPath = {
      student: '/dashboard',
      instructor: '/instructor-dashboard',
      admin: '/adminD'
    };
    return <Navigate to={roleToPath[user.role] || '/login'} replace />;
  }

  return children;
};

export default RequireAuth;


