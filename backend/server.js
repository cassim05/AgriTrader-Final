const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 5, // limit each IP to 5 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/otp', limiter);

app.use(express.json());

// In-memory OTP storage (in production, use Redis or database)
const otpStore = new Map();

// Email transporter setup
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Generate random OTP
const generateOTP = (length = 6) => {
  return crypto.randomInt(100000, 999999).toString();
};

// Clean expired OTPs
const cleanExpiredOTPs = () => {
  const now = Date.now();
  const expiryTime = parseInt(process.env.OTP_EXPIRY_MINUTES) * 60 * 1000;
  
  for (const [email, otpData] of otpStore.entries()) {
    if (now - otpData.createdAt > expiryTime) {
      otpStore.delete(email);
    }
  }
};

// Clean expired OTPs every 5 minutes
setInterval(cleanExpiredOTPs, 5 * 60 * 1000);

// Admin users (in production, this would come from a database)
const adminUsers = [
  { email: 'admin@agritrader.com', password: 'password123', role: 'admin' },
  { email: 'superadmin@agritrader.com', password: 'superpass123', role: 'superadmin' }
];

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'AgriTrader Backend is running' });
});

// Generate and send OTP
app.post('/api/otp/generate', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }

    // Verify admin credentials
    const adminUser = adminUsers.find(user => 
      user.email.toLowerCase() === email.toLowerCase() && 
      user.password === password
    );

    if (!adminUser) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid admin credentials' 
      });
    }

    // Check if OTP already exists and is still valid
    const existingOTP = otpStore.get(email);
    const now = Date.now();
    const expiryTime = parseInt(process.env.OTP_EXPIRY_MINUTES) * 60 * 1000;

    if (existingOTP && (now - existingOTP.createdAt) < expiryTime) {
      return res.status(429).json({ 
        success: false, 
        message: 'OTP already sent. Please wait before requesting a new one.' 
      });
    }

    // Generate new OTP
    const otp = generateOTP(parseInt(process.env.OTP_LENGTH) || 6);
    const otpData = {
      otp,
      createdAt: now,
      attempts: 0,
      used: false
    };

    // Store OTP
    otpStore.set(email, otpData);

    // Send email
    const transporter = createTransporter();
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'AgriTrader Admin Login - OTP Verification',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c3e50;">AgriTrader Admin Login</h2>
          <p>Hello,</p>
          <p>You have requested to log in to the AgriTrader admin panel.</p>
          <p>Your verification code is:</p>
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <h1 style="color: #2c3e50; font-size: 32px; letter-spacing: 4px; margin: 0;">${otp}</h1>
          </div>
          <p><strong>This code will expire in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.</strong></p>
          <p>If you didn't request this code, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #7f8c8d; font-size: 12px;">
            This is an automated message from AgriTrader. Please do not reply to this email.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({ 
      success: true, 
      message: 'OTP sent successfully',
      expiresIn: parseInt(process.env.OTP_EXPIRY_MINUTES) * 60 * 1000
    });

  } catch (error) {
    console.error('Error generating OTP:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send OTP. Please try again.' 
    });
  }
});

// Verify OTP
app.post('/api/otp/verify', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and OTP are required' 
      });
    }

    const otpData = otpStore.get(email);

    if (!otpData) {
      return res.status(400).json({ 
        success: false, 
        message: 'No OTP found for this email. Please request a new one.' 
      });
    }

    // Check if OTP is expired
    const now = Date.now();
    const expiryTime = parseInt(process.env.OTP_EXPIRY_MINUTES) * 60 * 1000;

    if (now - otpData.createdAt > expiryTime) {
      otpStore.delete(email);
      return res.status(400).json({ 
        success: false, 
        message: 'OTP has expired. Please request a new one.' 
      });
    }

    // Check if OTP has been used
    if (otpData.used) {
      return res.status(400).json({ 
        success: false, 
        message: 'OTP has already been used. Please request a new one.' 
      });
    }

    // Check if too many attempts
    const maxAttempts = parseInt(process.env.OTP_MAX_ATTEMPTS) || 3;
    if (otpData.attempts >= maxAttempts) {
      otpStore.delete(email);
      return res.status(400).json({ 
        success: false, 
        message: 'Too many failed attempts. Please request a new OTP.' 
      });
    }

    // Verify OTP
    if (otpData.otp !== otp) {
      otpData.attempts += 1;
      return res.status(400).json({ 
        success: false, 
        message: `Invalid OTP. ${maxAttempts - otpData.attempts} attempts remaining.` 
      });
    }

    // OTP is valid - mark as used and remove from store
    otpData.used = true;
    otpStore.delete(email);

    // Find admin user
    const adminUser = adminUsers.find(user => 
      user.email.toLowerCase() === email.toLowerCase()
    );

    res.json({ 
      success: true, 
      message: 'OTP verified successfully',
      user: {
        email: adminUser.email,
        role: adminUser.role,
        name: adminUser.email.split('@')[0]
      }
    });

  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to verify OTP. Please try again.' 
    });
  }
});

// Resend OTP
app.post('/api/otp/resend', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }

    // Verify admin credentials
    const adminUser = adminUsers.find(user => 
      user.email.toLowerCase() === email.toLowerCase() && 
      user.password === password
    );

    if (!adminUser) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid admin credentials' 
      });
    }

    // Remove existing OTP if any
    otpStore.delete(email);

    // Generate new OTP
    const otp = generateOTP(parseInt(process.env.OTP_LENGTH) || 6);
    const otpData = {
      otp,
      createdAt: Date.now(),
      attempts: 0,
      used: false
    };

    // Store OTP
    otpStore.set(email, otpData);

    // Send email
    const transporter = createTransporter();
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'AgriTrader Admin Login - New OTP Verification',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c3e50;">AgriTrader Admin Login</h2>
          <p>Hello,</p>
          <p>You have requested a new verification code for the AgriTrader admin panel.</p>
          <p>Your new verification code is:</p>
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <h1 style="color: #2c3e50; font-size: 32px; letter-spacing: 4px; margin: 0;">${otp}</h1>
          </div>
          <p><strong>This code will expire in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.</strong></p>
          <p>If you didn't request this code, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #7f8c8d; font-size: 12px;">
            This is an automated message from AgriTrader. Please do not reply to this email.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({ 
      success: true, 
      message: 'New OTP sent successfully',
      expiresIn: parseInt(process.env.OTP_EXPIRY_MINUTES) * 60 * 1000
    });

  } catch (error) {
    console.error('Error resending OTP:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send new OTP. Please try again.' 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 AgriTrader Backend running on port ${PORT}`);
  console.log(`📧 Email OTP system ready`);
  console.log(`🔐 Admin users configured: ${adminUsers.length}`);
});

module.exports = app; 