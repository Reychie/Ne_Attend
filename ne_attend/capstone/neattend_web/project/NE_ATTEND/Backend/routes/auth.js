const express = require('express');
const jwt = require('jsonwebtoken');
const { getModel } = require('../services/dataStore');
const User = getModel('User');
const VerificationCode = getModel('VerificationCode');
const nodemailer = require('nodemailer');
// Using Nodemailer (SMTP) only for verification code delivery

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// Register
router.post('/register', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role = 'student',
      studentId,
      department,
      course,
      phone,
      schoolYear,
      semester,
      section,
      yearLevel,
      dateOfBirth,
      address,
      guardianName,
      guardianPhone,
      guardianRelation,
      emergencyContact,
      emergencyPhone,
      officeLocation,
      officeHours,
      education,
      experience,
      specialization,
      bio
    } = req.body;

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const normalizedRole = (role || 'student').toLowerCase();
    const normalizedPhone = typeof phone === 'string' ? phone.replace(/\D/g, '') : '';

    const missingBase = [];
    if (!firstName?.trim()) missingBase.push('firstName');
    if (!lastName?.trim()) missingBase.push('lastName');
    if (!normalizedEmail) missingBase.push('email');
    if (!password) missingBase.push('password');
    if (!normalizedPhone) missingBase.push('phone');

    if (missingBase.length) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: `Missing: ${missingBase.join(', ')}`
      });
    }

    if (password.length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Password too short',
        message: 'Password must be at least 10 characters'
      });
    }

    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'Weak password',
        message: 'Password must include at least one uppercase letter'
      });
    }

    if (!/[0-9]/.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'Weak password',
        message: 'Password must include at least one number'
      });
    }

    if (!/[^a-zA-Z0-9]/.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'Weak password',
        message: 'Password must include at least one special character'
      });
    }

    if (!/[a-z]/.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'Weak password',
        message: 'Password must include at least one lowercase letter'
      });
    }

    const roleErrors = [];
    if (normalizedRole === 'student') {
      if (!studentId?.trim()) roleErrors.push('studentId');
      if (!section?.trim()) roleErrors.push('section');
      if (!yearLevel?.trim()) roleErrors.push('yearLevel');
      if (!dateOfBirth) roleErrors.push('dateOfBirth');
      if (!guardianName?.trim()) roleErrors.push('guardianName');
      if (!guardianPhone?.trim()) roleErrors.push('guardianPhone');
    } else if (['instructor', 'admin'].includes(normalizedRole)) {
      if (!officeLocation?.trim()) roleErrors.push('officeLocation');
      if (!officeHours?.trim()) roleErrors.push('officeHours');
    }

    if (roleErrors.length) {
      return res.status(400).json({
        success: false,
        error: 'Missing role-specific fields',
        message: `Missing: ${roleErrors.join(', ')}`
      });
    }

    let parsedDob;
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      if (Number.isNaN(dob.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid dateOfBirth',
          message: 'dateOfBirth must be a valid date string'
        });
      }
      parsedDob = dob;
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    if (studentId?.trim()) {
      const existsStudent = await User.findOne({ studentId: studentId.trim() });
      if (existsStudent) {
        return res.status(400).json({ success: false, error: 'Student ID already exists' });
      }
    }

    const user = new User({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      userPassword: password,
      role: normalizedRole,
      studentId: studentId?.trim() || undefined,
      phone: normalizedPhone,
      department,
      course,
      schoolYear,
      semester,
      section,
      yearLevel,
      dateOfBirth: parsedDob,
      address,
      guardianName,
      guardianPhone,
      guardianRelation,
      emergencyContact,
      emergencyPhone,
      officeLocation,
      officeHours,
      education,
      experience,
      specialization,
      bio
    });

    try {
      await user.save();
    } catch (err) {
      if (err && err.code === 11000) {
        // Duplicate key (email or studentId)
        return res.status(400).json({
          success: false,
          error: 'Duplicate value',
          message: err.keyPattern?.email ? 'Email already exists' :
                   err.keyPattern?.studentId ? 'Student ID already exists' :
                   'Duplicate key error'
        });
      }
      throw err;
    }
    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { user: user.toJSON(), token }
    });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to register', message: e.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, data: { user: user.toJSON(), token } });
  } catch (e) {
    res.status(500).json({ error: 'Failed to login', message: e.message });
  }
});

// Verify token
router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    res.json({ success: true, data: { user: user.toJSON() } });
  } catch (e) {
    res.status(401).json({ error: 'Invalid token', message: e.message });
  }
});

module.exports = router;

/**
 * Email confirmation: send & verify
 */
const MAIL_USER = process.env.MAIL_USER;
const MAIL_PASS = process.env.MAIL_PASS;
const MAIL_FROM = process.env.MAIL_FROM || 'no-reply@neattend.local';
const MAIL_HOST = process.env.MAIL_HOST;
const MAIL_PORT = process.env.MAIL_PORT ? Number(process.env.MAIL_PORT) : undefined;
const MAIL_SECURE = process.env.MAIL_SECURE === 'true' || MAIL_PORT === 465;
const MAIL_REQUIRE_TLS = process.env.MAIL_REQUIRE_TLS !== 'false';
const MAIL_POOL = process.env.MAIL_POOL === 'true';
const MAIL_WARMUP = process.env.MAIL_WARMUP === 'true';
const MAIL_CONN_TIMEOUT = process.env.MAIL_CONNECTION_TIMEOUT ? Number(process.env.MAIL_CONNECTION_TIMEOUT) : 15000;
const MAIL_GREETING_TIMEOUT = process.env.MAIL_GREETING_TIMEOUT ? Number(process.env.MAIL_GREETING_TIMEOUT) : 10000;
const MAIL_SOCKET_TIMEOUT = process.env.MAIL_SOCKET_TIMEOUT ? Number(process.env.MAIL_SOCKET_TIMEOUT) : 15000;

const SMTP_ENABLED = Boolean(MAIL_HOST && MAIL_PORT && MAIL_USER && MAIL_PASS);

// Cached SMTP transporter (fallback when HTTP provider not configured)
// Create a singleton only when SMTP is configured
let smtpTransporter = null;

if (SMTP_ENABLED) {
  smtpTransporter = nodemailer.createTransport({
    host: MAIL_HOST,
    port: MAIL_PORT,
    secure: MAIL_SECURE,
    requireTLS: MAIL_REQUIRE_TLS && !MAIL_SECURE,
    auth: { user: MAIL_USER, pass: MAIL_PASS },
    pool: MAIL_POOL,
    maxConnections: Number(process.env.MAIL_MAX_CONNECTIONS || 5),
    maxMessages: Number(process.env.MAIL_MAX_MESSAGES || 200),
    rateLimit: Number(process.env.MAIL_RATE_LIMIT || 20),
    connectionTimeout: MAIL_CONN_TIMEOUT,
    greetingTimeout: MAIL_GREETING_TIMEOUT,
    socketTimeout: MAIL_SOCKET_TIMEOUT,
    // Hardening
    disableFileAccess: true,
    disableUrlAccess: true
  });

  if (MAIL_WARMUP) {
    smtpTransporter.verify()
      .then(() => {
        console.log(`SMTP pool warmed (host=${MAIL_HOST}, port=${MAIL_PORT}).`);
      })
      .catch(err => {
        console.warn('SMTP warmup skipped:', err.message);
      });

    const keepAliveMs = Number(process.env.MAIL_KEEP_ALIVE_MS || 120000);
    const keepAlive = setInterval(() => {
      smtpTransporter.verify().catch(() => {});
    }, keepAliveMs);
    if (typeof keepAlive.unref === 'function') {
      keepAlive.unref();
    }
  }
} else {
  console.warn('SMTP email disabled: set MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASS to enable email delivery.');
}

async function sendVerificationEmail(to, subject, text, html) {
  if (!smtpTransporter) {
    console.info(`[SMTP disabled] Skipping email to ${to}. Subject: ${subject}. Text: ${text}`);
    return {
      accepted: [to],
      rejected: [],
      messageId: 'smtp-disabled',
      pending: [to]
    };
  }

  return smtpTransporter.sendMail({
    from: MAIL_FROM,
    to,
    subject,
    text,
    html,
    priority: 'high',
    headers: { 'X-Priority': '1', 'X-MSMail-Priority': 'High', 'Importance': 'high' }
  });
}

// Test email configuration endpoint
router.get('/test-email-config', async (req, res) => {
  try {
    res.json({
      success: true,
      provider: smtpTransporter ? 'smtp' : 'disabled',
      config: {
        mailFrom: MAIL_FROM,
        smtpUser: MAIL_USER ? 'Set' : 'Not set',
        enabled: SMTP_ENABLED,
        pool: MAIL_POOL,
        host: MAIL_HOST || null,
        port: MAIL_PORT || null,
        secure: MAIL_SECURE,
        warmup: MAIL_WARMUP
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to load email configuration', message: error.message });
  }
});

router.post('/send-code', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { email, purpose = 'register' } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // Generate 6-digit code
    const code = (Math.floor(100000 + Math.random() * 900000)).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Use Promise.all for parallel database operations
    const [deleteResult, createResult] = await Promise.all([
      VerificationCode.deleteMany({ email, purpose, consumed: false }),
      VerificationCode.create({ email, code, purpose, expiresAt })
    ]);

    console.log(`📧 Preparing to send code to ${email}...`);

    const subject = 'NE-Attend code';
    // Minimal payload for fastest processing in SMTP pipeline
    const text = `Code: ${code} (expires in 10m)`;
    const html = undefined; // prefer text-only to minimize processing

    // Fire-and-forget sending via SMTP
    const emailPromise = sendVerificationEmail(email, subject, text, html);
    
    // Respond immediately to client
    const responseTime = Date.now() - startTime;
    console.log(`⚡ Response sent in ${responseTime}ms`);
    
    res.json({ 
      success: true, 
      message: 'Code sent', 
      code: code, // Include code for debugging (remove in production)
      timestamp: new Date().toISOString(),
      responseTime: `${responseTime}ms`
    });

    // Handle email sending result (log only)
    emailPromise.then(info => {
      const totalTime = Date.now() - startTime;
      console.log(`✅ Email delivered to ${email} in ${totalTime}ms - Message ID: ${info.messageId}`);
    }).catch(error => {
      const totalTime = Date.now() - startTime;
      console.error(`❌ Email delivery failed to ${email} after ${totalTime}ms:`, error.message);
    });

  } catch (e) {
    const totalTime = Date.now() - startTime;
    console.error(`❌ Error in send-code after ${totalTime}ms:`, e);
    res.status(500).json({ 
      error: 'Failed to send code', 
      message: e.message,
      responseTime: `${totalTime}ms`
    });
  }
});

router.post('/verify-code', async (req, res) => {
  try {
    const { email, code, purpose = 'register' } = req.body;
    if (!email || !code) return res.status(400).json({ error: 'Email and code are required' });

    const entry = await VerificationCode.findOne({ email, purpose, consumed: false }).sort({ createdAt: -1 });
    if (!entry) return res.status(400).json({ error: 'No active code. Please request a new one.' });
    if (entry.expiresAt < new Date()) return res.status(400).json({ error: 'Code expired. Please request a new one.' });
    if (entry.code !== code) return res.status(400).json({ error: 'Invalid code.' });

    entry.consumed = true;
    await entry.save();
    res.json({ success: true, message: 'Code verified' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to verify code', message: e.message });
  }
});

/**
 * Forgot password: request, verify, reset
 */
router.post('/forgot/request', async (req, res) => {
  const startTime = Date.now();
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      // Explicit validation per request: email must exist
      return res.status(404).json({ error: 'Email not found. Please check and try again.' });
    }

    const code = (Math.floor(100000 + Math.random() * 900000)).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Parallel DB ops (delete old codes, create new one)
    await Promise.all([
      VerificationCode.deleteMany({ email: normalizedEmail, purpose: 'reset', consumed: false }),
      VerificationCode.create({ email: normalizedEmail, code, purpose: 'reset', expiresAt })
    ]);

    // Respond immediately (email sending in background)
    const responseTime = Date.now() - startTime;
    console.log(`Forgot request ready in ${responseTime}ms for ${normalizedEmail}`);
    res.json({ success: true, message: 'If the email exists, a code has been sent' });

    // Background email send (fire-and-forget)
    sendVerificationEmail(
      normalizedEmail,
      'Reset your NE-Attend password',
      `Code: ${code} (expires in 10m)`,
      undefined
    ).then(() => {
      const total = Date.now() - startTime;
      console.log(`✅ Forgot-password code delivered to ${normalizedEmail} in ${total}ms`);
    }).catch(err => {
      console.warn('Forgot-password email failed:', err.message);
    });

  } catch (e) {
    res.status(500).json({ error: 'Failed to process request', message: e.message });
  }
});

router.post('/forgot/verify', async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ error: 'Email and code are required' });
    const normalizedEmail = String(email).toLowerCase().trim();
    const entry = await VerificationCode.findOne({ email: normalizedEmail, purpose: 'reset', consumed: false }).sort({ createdAt: -1 });
    if (!entry) return res.status(400).json({ error: 'No active code. Request a new one.' });
    if (entry.expiresAt < new Date()) return res.status(400).json({ error: 'Code expired.' });
    if (entry.code !== code) return res.status(400).json({ error: 'Invalid code.' });
    res.json({ success: true, message: 'Code valid' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to verify code', message: e.message });
  }
});

router.post('/forgot/reset', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) return res.status(400).json({ error: 'Missing fields' });

    const normalizedEmail = String(email).toLowerCase().trim();
    const entry = await VerificationCode.findOne({ email: normalizedEmail, purpose: 'reset', consumed: false }).sort({ createdAt: -1 });
    if (!entry) return res.status(400).json({ error: 'No active code. Request a new one.' });
    if (entry.expiresAt < new Date()) return res.status(400).json({ error: 'Code expired.' });
    if (entry.code !== code) return res.status(400).json({ error: 'Invalid code.' });

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const trimmedNew = String(newPassword);
    if (trimmedNew.length < 6) return res.status(400).json({ error: 'Password too short' });

    // Prevent reusing the current password
    if (String(user.userPassword) === trimmedNew) {
      return res.status(400).json({ error: 'New password must be different from your current password.' });
    }

    user.userPassword = trimmedNew; // per project: plaintext as requested
    await user.save();

    entry.consumed = true;
    await entry.save();

    res.json({ success: true, message: 'Password reset successful' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to reset password', message: e.message });
  }
});

// Check if a userId (studentId) already exists and has a password set
router.post('/check-user-id', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'Missing userId' });
    }
    const user = await User.findOne({ studentId: userId }).lean();
    if (!user) {
      return res.json({ success: true, exists: false, hasPassword: false });
    }
    const hasPassword = typeof user.userPassword === 'string' && user.userPassword.length > 0;
    return res.json({ success: true, exists: true, hasPassword });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Check if email exists
router.post('/check-email', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }

    // Normalize email to lowercase for consistent checking
    const normalizedEmail = email.toLowerCase().trim();
    
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') } 
    });

    res.json({ 
      success: true, 
      exists: !!user,
      message: user ? 'Email already exists' : 'Email is available'
    });
  } catch (error) {
    console.error('Error checking email:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to check email', 
      message: error.message 
    });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  try {
    // In a production app, you might want to blacklist the token
    // For now, we'll just return success since JWT tokens are stateless
    res.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (error) {
    console.error('Error during logout:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to logout', 
      message: error.message 
    });
  }
});


