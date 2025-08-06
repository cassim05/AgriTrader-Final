// Debug script to test admin user authentication
const mockUsers = [
  {
    id: '7',
    email: 'admin@agritrader.com',
    name: 'Admin User',
    phone: '(800) 555-0000',
    location: 'Chicago, IL',
    role: 'admin',
    twoFactorEnabled: true,
    createdAt: '2025-01-01T00:00:00Z'
  },
  {
    id: '8',
    email: 'superadmin@agritrader.com',
    name: 'Super Administrator',
    phone: '(800) 555-0001',
    location: 'San Francisco, CA',
    role: 'superadmin',
    twoFactorEnabled: true,
    createdAt: '2025-01-01T00:00:00Z'
  }
];

const validCredentials = [
  { email: 'admin@agritrader.com', password: 'password123' },
  { email: 'superadmin@agritrader.com', password: 'superpass123' }
];

// Test admin user lookup
console.log('Testing admin user lookup...');
const adminUser = mockUsers.find(u => u.email.toLowerCase() === 'admin@agritrader.com'.toLowerCase());
console.log('Admin user found:', adminUser ? 'YES' : 'NO');
if (adminUser) {
  console.log('Admin user role:', adminUser.role);
  console.log('Admin user 2FA enabled:', adminUser.twoFactorEnabled);
}

// Test password validation
console.log('\nTesting password validation...');
const isValidPassword = validCredentials.some(cred => 
  cred.email.toLowerCase() === 'admin@agritrader.com'.toLowerCase() && cred.password === 'password123'
);
console.log('Password valid:', isValidPassword);

// Test 2FA logic
console.log('\nTesting 2FA logic...');
const securitySettings = { twoFactorRequired: true };
const isAdmin = adminUser?.role === 'admin' || adminUser?.role === 'superadmin';
const requires2FA = isAdmin && securitySettings.twoFactorRequired;
console.log('Is admin:', isAdmin);
console.log('2FA required:', securitySettings.twoFactorRequired);
console.log('Should require 2FA:', requires2FA);

console.log('\nDebug complete!'); 