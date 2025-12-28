/**
 * Authentication utility functions
 */

/**
 * Clear all authentication data from localStorage
 */
export const clearAuthData = () => {
  try {
    // Clear all authentication-related localStorage items
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('ca_email');
    localStorage.removeItem('ca_password');
    localStorage.removeItem('ca_firstName');
    localStorage.removeItem('ca_lastName');
    localStorage.removeItem('ca_role');
    localStorage.removeItem('ca_department');
    localStorage.removeItem('ca_course');
    localStorage.removeItem('ca_userId');
    localStorage.removeItem('ca_verificationCode');
    
    // Note: We preserve 'rememberedEmail' and 'rememberMe' for "Remember Me" functionality
    // Users can manually uncheck "Remember Me" to clear saved credentials
    
    console.log('✅ Authentication data cleared from localStorage');
  } catch (error) {
    console.error('❌ Error clearing authentication data:', error);
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  try {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
      return false;
    }
    
    // Parse user data to check if it's valid
    const userData = JSON.parse(user);
    return !!(userData && userData._id && userData.role);
  } catch (error) {
    console.error('❌ Error checking authentication:', error);
    return false;
  }
};

/**
 * Get current user data
 */
export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('❌ Error getting current user:', error);
    return null;
  }
};

/**
 * Get current user token
 */
export const getAuthToken = () => {
  try {
    return localStorage.getItem('token');
  } catch (error) {
    console.error('❌ Error getting auth token:', error);
    return null;
  }
};

/**
 * Logout function that clears auth data and optionally calls backend
 */
export const logout = async (navigate, showNotification = true) => {
  try {
    // Get current token for backend logout
    const token = getAuthToken();
    
    // Call backend logout endpoint (optional, for token blacklisting in production)
    if (token) {
      try {
        await fetch('http://127.0.0.1:8000/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        console.log('✅ Backend logout successful');
      } catch (backendError) {
        console.warn('⚠️ Backend logout failed, but continuing with local logout:', backendError);
      }
    }
    
    // Clear all authentication data
    clearAuthData();
    
    // Show notification if requested
    if (showNotification) {
      console.log('👋 User logged out successfully');
    }
    
    // Navigate to login page
    if (navigate) {
      navigate('/login', { replace: true });
    }
    
    return true;
  } catch (error) {
    console.error('❌ Error during logout:', error);
    
    // Even if there's an error, clear local data and navigate
    clearAuthData();
    if (navigate) {
      navigate('/login', { replace: true });
    }
    
    return false;
  }
};

/**
 * Check if user has specific role
 */
export const hasRole = (requiredRole) => {
  try {
    const user = getCurrentUser();
    return user && user.role === requiredRole;
  } catch (error) {
    console.error('❌ Error checking user role:', error);
    return false;
  }
};

/**
 * Check if user is instructor
 */
export const isInstructor = () => hasRole('instructor');

/**
 * Check if user is student
 */
export const isStudent = () => hasRole('student');

/**
 * Check if user is admin
 */
export const isAdmin = () => hasRole('admin');
