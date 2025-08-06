# AgriTrader Backend - Email OTP System

This backend provides email-based One-Time Password (OTP) authentication for the AgriTrader admin login system.

## Features

- ✅ **Email OTP Generation**: Sends 6-digit OTP via email
- ✅ **OTP Verification**: Validates OTP with expiry and one-time use
- ✅ **Rate Limiting**: Prevents abuse with request limits
- ✅ **Security**: OTP expiry, attempt limits, and secure storage
- ✅ **Resend Functionality**: Allows requesting new OTP
- ✅ **Admin Authentication**: Verifies admin credentials before sending OTP

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
Copy `env.example` to `.env` and configure:

```bash
cp env.example .env
```

Edit `.env` with your settings:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Email Configuration (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com

# OTP Configuration
OTP_EXPIRY_MINUTES=5
OTP_LENGTH=6
OTP_MAX_ATTEMPTS=3

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=5

# Security
JWT_SECRET=your-jwt-secret-key
CORS_ORIGIN=http://localhost:3000
```

### 3. Gmail SMTP Setup

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. **Use the generated password** in `EMAIL_PASS`

### 4. Start the Server
```bash
npm start
# or for development
npm run dev
```

## API Endpoints

### Health Check
```
GET /api/health
```

### Generate OTP
```
POST /api/otp/generate
Content-Type: application/json

{
  "email": "admin@agritrader.com",
  "password": "password123"
}
```

### Verify OTP
```
POST /api/otp/verify
Content-Type: application/json

{
  "email": "admin@agritrader.com",
  "otp": "123456"
}
```

### Resend OTP
```
POST /api/otp/resend
Content-Type: application/json

{
  "email": "admin@agritrader.com",
  "password": "password123"
}
```

## Admin Users

Currently configured admin users:
- `admin@agritrader.com` / `password123`
- `superadmin@agritrader.com` / `superpass123`

## Security Features

- **OTP Expiry**: 5 minutes (configurable)
- **One-time Use**: OTP is invalidated after use
- **Attempt Limits**: 3 failed attempts per OTP
- **Rate Limiting**: 5 requests per 15 minutes per IP
- **Secure Storage**: In-memory with automatic cleanup

## Production Considerations

- Use Redis or database for OTP storage
- Implement proper logging
- Add SSL/TLS for email
- Use environment-specific configurations
- Implement proper error handling and monitoring 