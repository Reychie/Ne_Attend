import React, { useState, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { showSuccess, showError } from '../utils/toastUtils';
const DASHBOARD_ALERT_KEY = 'adminAccountStatus';

const departmentCourseOptions = {
  'College of Information Technology and Computing': [
    'Information Technology',
    'Computer Science'
  ],
  'College of Engineering and Architecture': [
    'Civil Engineering',
    'Electrical Engineering'
  ]
};

const defaultDepartment = Object.keys(departmentCourseOptions)[0] || '';
const defaultCourse = defaultDepartment
  ? (departmentCourseOptions[defaultDepartment][0] || '')
  : '';

const CreateAccountForm = () => {
  const navigate = useNavigate();
  const abortControllerRef = useRef(null);

  // Form state
  const [formData, setFormData] = useState({
    // Basic Information
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userId: '',
    phone: '',
    
    // Role & Academic Info
    role: 'student',
    schoolYear: '2025-2026',
    semester: '2nd Semester',
    department: defaultDepartment,
    course: defaultCourse,
    
    // Student-specific
    section: '',
    yearLevel: '',
    dateOfBirth: '',
    address: '',
    guardianName: '',
    guardianPhone: '',
    guardianRelation: '',
    emergencyContact: '',
    emergencyPhone: '',
    
    // Instructor/Admin-specific
    officeLocation: '',
    officeHours: '',
    education: '',
    experience: '',
    specialization: '',
    bio: ''
  });

  // Validation & UI state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidatingEmail, setIsValidatingEmail] = useState(false);
  const [isValidatingUserId, setIsValidatingUserId] = useState(false);
  const [emailAvailability, setEmailAvailability] = useState({ status: 'idle', message: '' });
  const [emailExists, setEmailExists] = useState(false);

  // Password strength calculator
  const calculatePasswordStrength = useCallback((password) => {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return Math.min(strength, 6);
  }, []);

  const passwordMeetsRequirements = useMemo(() => {
    const password = formData.password || '';
    return (
      password.length >= 10 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^a-zA-Z0-9]/.test(password)
    );
  }, [formData.password]);

  // Field validators
  const validators = {
    firstName: (value) => {
      if (!value.trim()) return 'First name is required';
      if (value.trim().length < 2) return 'First name must be at least 2 characters';
      if (value.trim().length > 50) return 'First name must be less than 50 characters';
      if (!/^[a-zA-Z\s'-]+$/.test(value)) return 'First name can only contain letters';
      return null;
    },
    
    lastName: (value) => {
      if (!value.trim()) return 'Last name is required';
      if (value.trim().length < 2) return 'Last name must be at least 2 characters';
      if (value.trim().length > 50) return 'Last name must be less than 50 characters';
      if (!/^[a-zA-Z\s'-]+$/.test(value)) return 'Last name can only contain letters';
      return null;
    },
    
    email: (value) => {
      if (!value.trim()) return 'Email is required';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.trim())) return 'Please enter a valid email address';
      return null;
    },
    
    password: (value) => {
      if (!value) return 'Password is required';
      if (value.length < 10) return 'Password must be at least 10 characters';
      if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
      if (!/[0-9]/.test(value)) return 'Password must contain at least one number';
      if (!/[^a-zA-Z0-9]/.test(value)) return 'Password must contain at least one special character';
      if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
      return null;
    },
    
    confirmPassword: (value, formData) => {
      if (!value) return 'Please confirm your password';
      if (value !== formData.password) return 'Passwords do not match';
      return null;
    },
    
    userId: (value) => {
      if (!value.trim()) return 'User ID is required';
      if (value.trim().length < 3) return 'User ID must be at least 3 characters';
      if (value.trim().length > 50) return 'User ID must be less than 50 characters';
      if (!/^[\w-]+$/.test(value.trim())) return 'User ID can only contain letters, numbers, hyphens, and underscores';
      return null;
    },
    
    phone: (value) => {
      const digitsOnly = value.replace(/\D/g, '');
      if (!digitsOnly) return 'Phone number is required';
      if (!/^\d+$/.test(digitsOnly)) return 'Phone number must contain digits only';
      if (digitsOnly.length !== 11) return 'Phone number must be exactly 11 digits';
      return null;
    },
    
    section: (value, formData) => {
      if (formData.role === 'student' && !value.trim()) return 'Section is required for students';
      return null;
    },
    
    yearLevel: (value, formData) => {
      if (formData.role === 'student' && !value) return 'Year level is required for students';
      return null;
    },
    
    dateOfBirth: (value, formData) => {
      if (formData.role === 'student' && !value) return 'Date of birth is required for students';
      if (formData.role === 'student' && value) {
        const age = (new Date() - new Date(value)) / (365.25 * 24 * 60 * 60 * 1000);
        if (age < 15) return 'Student must be at least 15 years old';
      }
      return null;
    },
    
    guardianName: (value, formData) => {
      if (formData.role === 'student' && !value.trim()) return 'Guardian name is required for students';
      return null;
    },
    
    guardianPhone: (value, formData) => {
      if (formData.role === 'student' && !value.trim()) return 'Guardian phone is required for students';
      return null;
    },
    
    officeLocation: (value, formData) => {
      if ((formData.role === 'instructor' || formData.role === 'admin') && !value.trim()) {
        return 'Office location is required';
      }
      return null;
    },
    
    officeHours: (value, formData) => {
      if ((formData.role === 'instructor' || formData.role === 'admin') && !value.trim()) {
        return 'Office hours are required';
      }
      return null;
    }
  };

  // Handle field change
  const handleChange = (field, value) => {
    setFormData(prev => {
      if (field === 'department') {
        const availableCourses = departmentCourseOptions[value] || [];
        const nextCourse = availableCourses.includes(prev.course)
          ? prev.course
          : (availableCourses[0] || '');
        return { ...prev, department: value, course: nextCourse };
      }
      if (field === 'phone') {
        const digitsOnly = value.replace(/\D/g, '').slice(0, 11);
        return { ...prev, phone: digitsOnly };
      }

      return { ...prev, [field]: value };
    });
    
    // Update password strength
    if (field === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }

    if (field === 'department' && errors.course) {
      setErrors(prev => ({ ...prev, course: null }));
    }

    if (field === 'email') {
      setEmailAvailability({ status: 'idle', message: '' });
      setEmailExists(false);
    }
  };

  // Handle field blur
  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    
    // Validate field
    if (validators[field]) {
      const error = validators[field](formData[field], formData);
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  // Fast API call helper
  const makeFastApiCall = useCallback(async (url, options, timeout = 5000) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        cache: 'no-cache',
        mode: 'cors'
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please try again.');
      }
      throw error;
    }
  }, []);

  // Validate email uniqueness
  const validateEmailUniqueness = useCallback(async () => {
    if (!formData.email.trim() || errors.email) return;
    
    setIsValidatingEmail(true);
    setEmailAvailability({ status: 'checking', message: 'Checking email availability...' });
    try {
      const response = await makeFastApiCall('http://127.0.0.1:8000/api/auth/check-email', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ email: formData.email.trim() })
      }, 3000);

      if (response.ok) {
        const data = await response.json();
        if (data.exists) {
          setErrors(prev => ({ ...prev, email: 'This email already exists. Please use a different email.' }));
          setEmailExists(true);
          setEmailAvailability({ status: 'taken', message: 'Email already exists.' });
        } else {
          setEmailExists(false);
          setEmailAvailability({ status: 'available', message: 'Email is available.' });
        }
      }
    } catch (err) {
      console.error('Email validation error:', err);
      setEmailAvailability({ status: 'error', message: 'Unable to verify email right now.' });
    } finally {
      setIsValidatingEmail(false);
    }
  }, [formData.email, errors.email, makeFastApiCall]);

  // Validate User ID uniqueness
  const validateUserIdUniqueness = useCallback(async () => {
    if (!formData.userId.trim() || errors.userId) return;
    
    setIsValidatingUserId(true);
    try {
      const response = await makeFastApiCall('http://127.0.0.1:8000/api/auth/check-user-id', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ userId: formData.userId.trim() })
      }, 3000);

      if (response.ok) {
        const data = await response.json();
        if (data.exists) {
          setErrors(prev => ({ ...prev, userId: 'This User ID already exists. Please use a different ID.' }));
        }
      }
    } catch (err) {
      console.error('User ID validation error:', err);
    } finally {
      setIsValidatingUserId(false);
    }
  }, [formData.userId, errors.userId, makeFastApiCall]);

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isSubmitting) return;

    // Validate all fields
    const newErrors = {};
    Object.keys(validators).forEach(field => {
      const error = validators[field](formData[field], formData);
      if (error) newErrors[field] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTouched(Object.keys(validators).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
      return;
    }

    if (emailExists) {
      setErrors(prev => ({ ...prev, email: 'This email already exists. Please use a different email.' }));
      setTouched(prev => ({ ...prev, email: true }));
      return;
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 11) {
      setErrors(prev => ({ ...prev, phone: 'Phone number must be exactly 11 digits' }));
      setTouched(prev => ({ ...prev, phone: true }));
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare payload
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        studentId: formData.userId.trim(),
        phone: phoneDigits,
        department: formData.department,
        course: formData.course,
        schoolYear: formData.schoolYear,
        semester: formData.semester
      };

      // Add role-specific fields
      if (formData.role === 'student') {
        Object.assign(payload, {
          section: formData.section.trim(),
          yearLevel: formData.yearLevel,
          dateOfBirth: formData.dateOfBirth,
          address: formData.address.trim(),
          guardianName: formData.guardianName.trim(),
          guardianPhone: formData.guardianPhone.trim(),
          guardianRelation: formData.guardianRelation.trim(),
          emergencyContact: formData.emergencyContact.trim(),
          emergencyPhone: formData.emergencyPhone.trim()
        });
      } else if (formData.role === 'instructor' || formData.role === 'admin') {
        Object.assign(payload, {
          officeLocation: formData.officeLocation.trim(),
          officeHours: formData.officeHours.trim(),
          education: formData.education.trim(),
          experience: formData.experience.trim(),
          specialization: formData.specialization.trim(),
          bio: formData.bio.trim()
        });
      }

      const response = await fetch('http://127.0.0.1:8000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      let result;
      try {
        result = await response.json();
      } catch (parseError) {
        throw new Error('Failed to process server response.');
      }

      if (!response.ok || !result?.success) {
        const message = result?.message || result?.error || 'Account creation failed. Please try again.';
        showError(message);
        sessionStorage.setItem(
          DASHBOARD_ALERT_KEY,
          JSON.stringify({ type: 'error', message })
        );
        return;
      }

      const successMessage = `Account created successfully for ${formData.firstName} ${formData.lastName}!`;
      showSuccess(successMessage, { autoClose: 4000 });
      sessionStorage.setItem(
        DASHBOARD_ALERT_KEY,
        JSON.stringify({ type: 'success', message: successMessage })
      );
      await new Promise(resolve => setTimeout(resolve, 600));
      navigate('/adminD');
    } catch (error) {
      console.error('Submission error:', error);
      const fallbackMessage = error.message || 'An unexpected error occurred. Please try again.';
      showError(fallbackMessage);
      sessionStorage.setItem(
        DASHBOARD_ALERT_KEY,
        JSON.stringify({ type: 'error', message: fallbackMessage })
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Get password strength label and color
  const getPasswordStrengthInfo = () => {
    if (!formData.password) return { label: '', color: '#ccc' };
    if (passwordMeetsRequirements) return { label: 'Strong • Meets requirements', color: '#10b981' };
    return { label: 'Incomplete requirements', color: '#ff4444' };
  };

  const strengthInfo = getPasswordStrengthInfo();
  const strengthPercent = Math.min(passwordStrength, 5) / 5 * 100;

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .create-account-input:focus {
          border-color: #23225c !important;
          box-shadow: 0 0 0 3px rgba(35, 34, 92, 0.1) !important;
        }
        
        .create-account-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4) !important;
        }
        
        .create-account-cancel:hover {
          background: #6c757d !important;
          color: #fff !important;
        }
      `}</style>

      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => navigate('/adminD')} style={styles.backButton}>
          <i className="bi bi-arrow-left" style={{ marginRight: 8 }}></i>
          Back to Dashboard
        </button>
        <h1 style={styles.title}>
          <i className="bi bi-person-plus-fill" style={{ marginRight: 12 }}></i>
          Create New Account
        </h1>
        <p style={styles.subtitle}>Fill in all required information to create a new user account</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Role Selection */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <i className="bi bi-person-badge" style={{ marginRight: 8 }}></i>
            User Role
          </h2>
          <div style={styles.roleSelection}>
            {['student', 'instructor', 'admin'].map(role => (
              <label key={role} style={styles.roleOption}>
                <input
                  type="radio"
                  name="role"
                  value={role}
                  checked={formData.role === role}
                  onChange={(e) => handleChange('role', e.target.value)}
                  style={styles.radio}
                />
                <span style={styles.roleLabel}>
                  <i className={`bi ${role === 'student' ? 'bi-person-fill' : role === 'instructor' ? 'bi-person-badge' : 'bi-shield-fill-check'}`} 
                     style={{ marginRight: 8 }}></i>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Basic Information */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <i className="bi bi-person-circle" style={{ marginRight: 8 }}></i>
            Basic Information
          </h2>
          <div style={styles.grid}>
            {/* First Name */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                First Name <span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                onBlur={() => handleBlur('firstName')}
                style={{
                  ...styles.input,
                  borderColor: touched.firstName && errors.firstName ? '#ff4444' : '#e9ecef'
                }}
                className="create-account-input"
                placeholder="Enter first name"
              />
              {touched.firstName && errors.firstName && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {errors.firstName}
                </span>
              )}
            </div>

            {/* Last Name */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Last Name <span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                onBlur={() => handleBlur('lastName')}
                style={{
                  ...styles.input,
                  borderColor: touched.lastName && errors.lastName ? '#ff4444' : '#e9ecef'
                }}
                className="create-account-input"
                placeholder="Enter last name"
              />
              {touched.lastName && errors.lastName && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {errors.lastName}
                </span>
              )}
            </div>

            {/* Email */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Email Address <span style={styles.required}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => {
                    handleBlur('email');
                    validateEmailUniqueness();
                  }}
                  style={{
                    ...styles.input,
                    borderColor: touched.email && errors.email ? '#ff4444' : '#e9ecef',
                    paddingRight: isValidatingEmail ? 40 : 16
                  }}
                  className="create-account-input"
                  placeholder="user@example.com"
                />
                {isValidatingEmail && (
                  <div style={styles.inputSpinner}></div>
                )}
              </div>
              {touched.email && errors.email && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {errors.email}
                </span>
              )}
              {!errors.email && emailAvailability.status === 'available' && (
                <span style={styles.successText}>
                  <i className="bi bi-check-circle" style={{ marginRight: 4 }}></i>
                  {emailAvailability.message}
                </span>
              )}
              {!errors.email && emailAvailability.status === 'taken' && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {emailAvailability.message}
                </span>
              )}
              {!errors.email && emailAvailability.status === 'checking' && (
                <span style={styles.helperText}>
                  <i className="bi bi-arrow-repeat" style={{ marginRight: 4 }}></i>
                  {emailAvailability.message}
                </span>
              )}
              {!errors.email && emailAvailability.status === 'error' && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-triangle" style={{ marginRight: 4 }}></i>
                  {emailAvailability.message}
                </span>
              )}
            </div>

            {/* User ID */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                User ID <span style={styles.required}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={formData.userId}
                  onChange={(e) => handleChange('userId', e.target.value)}
                  onBlur={() => {
                    handleBlur('userId');
                    validateUserIdUniqueness();
                  }}
                  style={{
                    ...styles.input,
                    borderColor: touched.userId && errors.userId ? '#ff4444' : '#e9ecef',
                    paddingRight: isValidatingUserId ? 40 : 16
                  }}
                  className="create-account-input"
                  placeholder="Enter unique user ID"
                />
                {isValidatingUserId && (
                  <div style={styles.inputSpinner}></div>
                )}
              </div>
              {touched.userId && errors.userId && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {errors.userId}
                </span>
              )}
            </div>

            {/* Phone */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Phone Number <span style={styles.required}>*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                style={{
                  ...styles.input,
                  borderColor: touched.phone && errors.phone ? '#ff4444' : '#e9ecef'
                }}
                className="create-account-input"
                placeholder="+63 912 345 6789"
              />
              {touched.phone && errors.phone && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {errors.phone}
                </span>
              )}
            </div>

            {/* Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Password <span style={styles.required}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                  style={{
                    ...styles.input,
                    borderColor: touched.password && errors.password ? '#ff4444' : '#e9ecef',
                    paddingRight: 40
                  }}
                  className="create-account-input"
                  placeholder="Enter strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                  aria-label="Toggle password visibility"
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
              {formData.password && (
                <div style={styles.strengthMeter}>
                  <div style={styles.strengthBar}>
                    <div style={{
                      ...styles.strengthFill,
                      width: `${strengthPercent}%`,
                      background: strengthInfo.color
                    }}></div>
                  </div>
                  <span style={{ ...styles.strengthLabel, color: strengthInfo.color }}>
                    {strengthInfo.label}
                  </span>
                </div>
              )}
              {touched.password && errors.password && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {errors.password}
                </span>
              )}
            </div>

            {/* Confirm Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Confirm Password <span style={styles.required}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  style={{
                    ...styles.input,
                    borderColor: touched.confirmPassword && errors.confirmPassword ? '#ff4444' : '#e9ecef',
                    paddingRight: 40
                  }}
                  className="create-account-input"
                  placeholder="Re-enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeButton}
                  aria-label="Toggle confirm password visibility"
                >
                  <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
              {touched.confirmPassword && errors.confirmPassword && (
                <span style={styles.errorText}>
                  <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                  {errors.confirmPassword}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Academic/Professional Information */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <i className="bi bi-building" style={{ marginRight: 8 }}></i>
            {formData.role === 'student' ? 'Academic Information' : 'Professional Information'}
          </h2>
          <div style={styles.grid}>
            {/* School Year */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>School Year</label>
              <select
                value={formData.schoolYear}
                onChange={(e) => handleChange('schoolYear', e.target.value)}
                style={styles.input}
                className="create-account-input"
              >
                <option value="2025-2026">2025-2026</option>
                <option value="2026-2027">2026-2027</option>
              </select>
            </div>

            {/* Semester */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Semester</label>
              <select
                value={formData.semester}
                onChange={(e) => handleChange('semester', e.target.value)}
                style={styles.input}
                className="create-account-input"
              >
                <option value="1st Semester">1st Semester</option>
                <option value="2nd Semester">2nd Semester</option>
              </select>
            </div>

            {/* Department */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Department</label>
              <select
                value={formData.department}
                onChange={(e) => handleChange('department', e.target.value)}
                style={styles.input}
                className="create-account-input"
              >
                {Object.keys(departmentCourseOptions).map(dept => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Course */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Course</label>
              <select
                value={formData.course || ''}
                onChange={(e) => handleChange('course', e.target.value)}
                style={styles.input}
                className="create-account-input"
              >
                {(departmentCourseOptions[formData.department] || []).map(course => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Student-Specific Fields */}
        {formData.role === 'student' && (
          <>
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>
                <i className="bi bi-book" style={{ marginRight: 8 }}></i>
                Student Details
              </h2>
              <div style={styles.grid}>
                {/* Section */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>
                    Section <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.section}
                    onChange={(e) => handleChange('section', e.target.value)}
                    onBlur={() => handleBlur('section')}
                    style={{
                      ...styles.input,
                      borderColor: touched.section && errors.section ? '#ff4444' : '#e9ecef'
                    }}
                    className="create-account-input"
                    placeholder="e.g., BSIT 3A"
                  />
                  {touched.section && errors.section && (
                    <span style={styles.errorText}>
                      <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                      {errors.section}
                    </span>
                  )}
                </div>

                {/* Year Level */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>
                    Year Level <span style={styles.required}>*</span>
                  </label>
                  <select
                    value={formData.yearLevel}
                    onChange={(e) => handleChange('yearLevel', e.target.value)}
                    onBlur={() => handleBlur('yearLevel')}
                    style={{
                      ...styles.input,
                      borderColor: touched.yearLevel && errors.yearLevel ? '#ff4444' : '#e9ecef'
                    }}
                    className="create-account-input"
                  >
                    <option value="">-- Select Year Level --</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                  {touched.yearLevel && errors.yearLevel && (
                    <span style={styles.errorText}>
                      <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                      {errors.yearLevel}
                    </span>
                  )}
                </div>

                {/* Date of Birth */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>
                    Date of Birth <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                    onBlur={() => handleBlur('dateOfBirth')}
                    style={{
                      ...styles.input,
                      borderColor: touched.dateOfBirth && errors.dateOfBirth ? '#ff4444' : '#e9ecef'
                    }}
                    className="create-account-input"
                  />
                  {touched.dateOfBirth && errors.dateOfBirth && (
                    <span style={styles.errorText}>
                      <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                      {errors.dateOfBirth}
                    </span>
                  )}
                </div>

                {/* Address */}
                <div style={{...styles.fieldGroup, gridColumn: '1 / -1'}}>
                  <label style={styles.label}>Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    style={styles.input}
                    className="create-account-input"
                    placeholder="Complete residential address"
                  />
                </div>
              </div>
            </div>

            {/* Guardian Information */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>
                <i className="bi bi-people" style={{ marginRight: 8 }}></i>
                Guardian Information
              </h2>
              <div style={styles.grid}>
                {/* Guardian Name */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>
                    Guardian Name <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.guardianName}
                    onChange={(e) => handleChange('guardianName', e.target.value)}
                    onBlur={() => handleBlur('guardianName')}
                    style={{
                      ...styles.input,
                      borderColor: touched.guardianName && errors.guardianName ? '#ff4444' : '#e9ecef'
                    }}
                    className="create-account-input"
                    placeholder="Parent or Guardian Full Name"
                  />
                  {touched.guardianName && errors.guardianName && (
                    <span style={styles.errorText}>
                      <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                      {errors.guardianName}
                    </span>
                  )}
                </div>

                {/* Guardian Phone */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>
                    Guardian Phone <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.guardianPhone}
                    onChange={(e) => handleChange('guardianPhone', e.target.value)}
                    onBlur={() => handleBlur('guardianPhone')}
                    style={{
                      ...styles.input,
                      borderColor: touched.guardianPhone && errors.guardianPhone ? '#ff4444' : '#e9ecef'
                    }}
                    className="create-account-input"
                    placeholder="+63 912 345 6789"
                  />
                  {touched.guardianPhone && errors.guardianPhone && (
                    <span style={styles.errorText}>
                      <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                      {errors.guardianPhone}
                    </span>
                  )}
                </div>

                {/* Guardian Relation */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Guardian Relation</label>
                  <select
                    value={formData.guardianRelation}
                    onChange={(e) => handleChange('guardianRelation', e.target.value)}
                    style={styles.input}
                    className="create-account-input"
                  >
                    <option value="">-- Select Relation --</option>
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>
                <i className="bi bi-exclamation-triangle" style={{ marginRight: 8 }}></i>
                Emergency Contact
              </h2>
              <div style={styles.grid}>
                {/* Emergency Contact Name */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Emergency Contact Name</label>
                  <input
                    type="text"
                    value={formData.emergencyContact}
                    onChange={(e) => handleChange('emergencyContact', e.target.value)}
                    style={styles.input}
                    className="create-account-input"
                    placeholder="Emergency contact person"
                  />
                </div>

                {/* Emergency Contact Phone */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Emergency Contact Phone</label>
                  <input
                    type="tel"
                    value={formData.emergencyPhone}
                    onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                    style={styles.input}
                    className="create-account-input"
                    placeholder="+63 912 345 6789"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Instructor/Admin-Specific Fields */}
        {(formData.role === 'instructor' || formData.role === 'admin') && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>
              <i className="bi bi-briefcase" style={{ marginRight: 8 }}></i>
              Professional Details
            </h2>
            <div style={styles.grid}>
              {/* Office Location */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Office Location <span style={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.officeLocation}
                  onChange={(e) => handleChange('officeLocation', e.target.value)}
                  onBlur={() => handleBlur('officeLocation')}
                  style={{
                    ...styles.input,
                    borderColor: touched.officeLocation && errors.officeLocation ? '#ff4444' : '#e9ecef'
                  }}
                  className="create-account-input"
                  placeholder="e.g., Room 301, IT Building"
                />
                {touched.officeLocation && errors.officeLocation && (
                  <span style={styles.errorText}>
                    <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                    {errors.officeLocation}
                  </span>
                )}
              </div>

              {/* Office Hours */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Office Hours <span style={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.officeHours}
                  onChange={(e) => handleChange('officeHours', e.target.value)}
                  onBlur={() => handleBlur('officeHours')}
                  style={{
                    ...styles.input,
                    borderColor: touched.officeHours && errors.officeHours ? '#ff4444' : '#e9ecef'
                  }}
                  className="create-account-input"
                  placeholder="e.g., Mon-Fri: 10:00 AM - 12:00 PM"
                />
                {touched.officeHours && errors.officeHours && (
                  <span style={styles.errorText}>
                    <i className="bi bi-exclamation-circle" style={{ marginRight: 4 }}></i>
                    {errors.officeHours}
                  </span>
                )}
              </div>

              {/* Education */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Education</label>
                <input
                  type="text"
                  value={formData.education}
                  onChange={(e) => handleChange('education', e.target.value)}
                  style={styles.input}
                  className="create-account-input"
                  placeholder="e.g., Master of Science in IT"
                />
              </div>

              {/* Experience */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Experience</label>
                <input
                  type="text"
                  value={formData.experience}
                  onChange={(e) => handleChange('experience', e.target.value)}
                  style={styles.input}
                  className="create-account-input"
                  placeholder="e.g., 10 years"
                />
              </div>

              {/* Specialization */}
              <div style={{...styles.fieldGroup, gridColumn: '1 / -1'}}>
                <label style={styles.label}>Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => handleChange('specialization', e.target.value)}
                  style={styles.input}
                  className="create-account-input"
                  placeholder="e.g., Web Development, Database Management"
                />
              </div>

              {/* Bio */}
              {formData.role === 'instructor' && (
                <div style={{...styles.fieldGroup, gridColumn: '1 / -1'}}>
                  <label style={styles.label}>Professional Biography</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => handleChange('bio', e.target.value)}
                    style={styles.textarea}
                    className="create-account-input"
                    placeholder="Enter professional biography..."
                    rows={4}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={styles.actions}>
          <button
            type="button"
            onClick={() => navigate('/adminD')}
            style={styles.cancelButton}
            className="create-account-cancel"
            disabled={isSubmitting}
          >
            <i className="bi bi-x-circle" style={{ marginRight: 8 }}></i>
            Cancel
          </button>
          <button
            type="submit"
            style={styles.submitButton}
            className="create-account-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div style={styles.spinner}></div>
                <span style={{ marginLeft: 8 }}>Creating Account...</span>
              </>
            ) : (
              <>
                <i className="bi bi-check-circle" style={{ marginRight: 8 }}></i>
                Create Account
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f8f9fa',
    padding: '40px 20px',
    fontFamily: 'Segoe UI, Arial, sans-serif'
  },
  header: {
    maxWidth: 1200,
    margin: '0 auto 32px',
    background: 'linear-gradient(135deg, #23225c 0%, #35348a 100%)',
    borderRadius: 16,
    padding: 32,
    color: '#fff',
    position: 'relative'
  },
  backButton: {
    position: 'absolute',
    top: 24,
    right: 24,
    background: 'rgba(255, 255, 255, 0.2)',
    border: 'none',
    color: '#fff',
    padding: '10px 20px',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center'
  },
  title: {
    fontSize: 32,
    fontWeight: 800,
    margin: '0 0 8px 0',
    display: 'flex',
    alignItems: 'center'
  },
  subtitle: {
    fontSize: 16,
    color: '#d7d8ff',
    margin: 0,
    fontWeight: 500
  },
  form: {
    maxWidth: 1200,
    margin: '0 auto',
    background: '#fff',
    borderRadius: 16,
    padding: 40,
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
  },
  section: {
    marginBottom: 40,
    paddingBottom: 40,
    borderBottom: '2px solid #f0f0f0'
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#23225c',
    marginBottom: 24,
    display: 'flex',
    alignItems: 'center'
  },
  roleSelection: {
    display: 'flex',
    gap: 16,
    flexWrap: 'wrap'
  },
  roleOption: {
    flex: 1,
    minWidth: 200,
    display: 'flex',
    alignItems: 'center',
    padding: 16,
    border: '2px solid #e9ecef',
    borderRadius: 12,
    cursor: 'pointer',
    transition: 'all 0.2s',
    background: '#fff'
  },
  radio: {
    width: 20,
    height: 20,
    marginRight: 12,
    cursor: 'pointer',
    accentColor: '#23225c'
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: 600,
    color: '#23225c',
    display: 'flex',
    alignItems: 'center'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: 24
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    fontSize: 14,
    fontWeight: 700,
    color: '#495057',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  required: {
    color: '#ff4444',
    marginLeft: 4
  },
  input: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '2px solid #e9ecef',
    fontSize: 15,
    color: '#23225c',
    outline: 'none',
    transition: 'all 0.2s',
    fontWeight: 500,
    background: '#fff'
  },
  textarea: {
    padding: '12px 16px',
    borderRadius: 8,
    border: '2px solid #e9ecef',
    fontSize: 15,
    color: '#23225c',
    outline: 'none',
    transition: 'all 0.2s',
    fontWeight: 500,
    background: '#fff',
    fontFamily: 'inherit',
    resize: 'vertical',
    minHeight: 100,
    lineHeight: 1.6
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'transparent',
    border: 'none',
    color: '#6c757d',
    cursor: 'pointer',
    fontSize: 18,
    padding: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  strengthMeter: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginTop: 8
  },
  strengthBar: {
    flex: 1,
    height: 6,
    background: '#e9ecef',
    borderRadius: 3,
    overflow: 'hidden'
  },
  strengthFill: {
    height: '100%',
    transition: 'all 0.3s ease',
    borderRadius: 3
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  helperText: {
    color: '#6c757d',
    fontSize: 12,
    marginTop: 6,
    display: 'flex',
    alignItems: 'center',
    fontWeight: 500
  },
  successText: {
    color: '#10b981',
    fontSize: 12,
    marginTop: 6,
    display: 'flex',
    alignItems: 'center',
    fontWeight: 600
  },
  errorText: {
    color: '#ff4444',
    fontSize: 13,
    marginTop: 6,
    display: 'flex',
    alignItems: 'center',
    fontWeight: 500
  },
  inputSpinner: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    width: 20,
    height: 20,
    border: '2px solid #e9ecef',
    borderTop: '2px solid #23225c',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 16,
    marginTop: 40,
    paddingTop: 32,
    borderTop: '2px solid #f0f0f0'
  },
  cancelButton: {
    padding: '14px 28px',
    borderRadius: 10,
    border: '2px solid #6c757d',
    background: '#fff',
    color: '#6c757d',
    fontWeight: 700,
    fontSize: 16,
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center'
  },
  submitButton: {
    padding: '14px 28px',
    borderRadius: 10,
    border: 'none',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 16,
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
    display: 'flex',
    alignItems: 'center'
  },
  spinner: {
    width: 20,
    height: 20,
    border: '2px solid #ffffff40',
    borderTop: '2px solid #ffffff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  }
};

export default CreateAccountForm;

