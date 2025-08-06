import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { User, AdminRole, AdminPermission, SecuritySettings, AuditLogEntry } from '@/types';
import { mockUsers } from '@/mocks/users';
import { apiService } from '@/services/api';

// In a real app, this would be replaced with actual authentication logic
const STORAGE_KEY = 'agritrader-auth';

export const [AuthContext, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [adminRoles, setAdminRoles] = useState<AdminRole[]>([]);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorRequired: true,
    sessionTimeout: 60,
    maxLoginAttempts: 3,
    lockoutDuration: 30,
    passwordMinLength: 8,
    requirePasswordChange: false
  });
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [loginAttempts, setLoginAttempts] = useState<Record<string, { count: number; lastAttempt: string; lockedUntil?: string; twoFactorAttempts?: number; twoFactorLockedUntil?: string }>>({});

  useEffect(() => {
    loadUser();
    loadAdminRoles();
    loadAuditLog();
  }, []);

  const loadUser = async () => {
    try {
      setIsLoading(true);
      const storedUser = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        
        // Check if user is suspended
        if (userData.isSuspended && userData.suspendedUntil) {
          const suspendedUntil = new Date(userData.suspendedUntil);
          if (suspendedUntil > new Date()) {
            Alert.alert('Account Suspended', `Your account is suspended until ${suspendedUntil.toLocaleDateString()}`);
            await logout();
            return;
          } else {
            // Suspension expired, clear it
            userData.isSuspended = false;
            userData.suspendedUntil = undefined;
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
          }
        }
        
        setUser(userData);
        setIsAuthenticated(true);
        
        // Update last login
        if (userData.id) {
          await updateLastLogin(userData.id);
        }
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const loadAdminRoles = async () => {
    try {
      const storedRoles = await AsyncStorage.getItem('admin-roles');
      if (storedRoles) {
        setAdminRoles(JSON.parse(storedRoles));
      } else {
        // Initialize default admin roles
        const defaultRoles = getDefaultAdminRoles();
        setAdminRoles(defaultRoles);
        await AsyncStorage.setItem('admin-roles', JSON.stringify(defaultRoles));
      }
    } catch (error) {
      console.error('Failed to load admin roles:', error);
    }
  };
  
  const loadAuditLog = async () => {
    try {
      const storedLog = await AsyncStorage.getItem('audit-log');
      if (storedLog) {
        setAuditLog(JSON.parse(storedLog));
      }
    } catch (error) {
      console.error('Failed to load audit log:', error);
    }
  };

  const login = async (email: string, password: string, twoFactorCode?: string): Promise<boolean | 'requires_2fa'> => {
    try {
      setIsLoading(true);
      console.log('🔐 AUTH STORE: Starting login process for:', email);
      console.log('🔐 AUTH STORE: 2FA code provided:', !!twoFactorCode);
      
      // Check if user is locked out (general lockout)
      const userAttempts = loginAttempts[email.toLowerCase()];
      if (userAttempts?.lockedUntil) {
        const lockoutEnd = new Date(userAttempts.lockedUntil);
        if (lockoutEnd > new Date()) {
          console.log('🔐 AUTH STORE: User is locked out until:', lockoutEnd);
          await logAuditEvent('login_attempt_blocked', 'unknown', 'unknown', {
            email,
            reason: 'account_locked',
            lockoutEnd: lockoutEnd.toISOString(),
            ipAddress: '127.0.0.1',
            timestamp: new Date().toISOString()
          });
          Alert.alert('Account Locked', `Too many failed attempts. Try again after ${lockoutEnd.toLocaleTimeString()}`);
          return false;
        }
      }
      
      // Check 2FA lockout specifically
      if (userAttempts?.twoFactorLockedUntil && twoFactorCode) {
        const twoFactorLockoutEnd = new Date(userAttempts.twoFactorLockedUntil);
        if (twoFactorLockoutEnd > new Date()) {
          console.log('🔐 AUTH STORE: 2FA is locked out until:', twoFactorLockoutEnd);
          await logAuditEvent('2fa_attempt_blocked', 'unknown', 'unknown', {
            email,
            reason: '2fa_locked',
            lockoutEnd: twoFactorLockoutEnd.toISOString(),
            ipAddress: '127.0.0.1',
            timestamp: new Date().toISOString()
          });
          Alert.alert('2FA Locked', `Too many failed 2FA attempts. Try again after ${twoFactorLockoutEnd.toLocaleTimeString()}`);
          return false;
        }
      }
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Find user
      console.log('🔐 AUTH STORE: Looking for user with email:', email);
      console.log('🔐 AUTH STORE: Available users:', mockUsers.map(u => ({ email: u.email, role: u.role })));
      const foundUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      console.log('🔐 AUTH STORE: Found user:', foundUser ? foundUser.email : 'NOT FOUND');
      
      if (!foundUser) {
        console.log('🔐 AUTH STORE: User not found');
        await recordFailedLogin(email, 'invalid_credentials');
        Alert.alert('Error', 'Invalid email or password');
        return false;
      }
      
      // Validate password (in real app, this would be hashed comparison)
      const validCredentials = [
        { email: 'admin@agritrader.com', password: 'password123' },
        { email: 'superadmin@agritrader.com', password: 'superpass123' }
      ];
      
      console.log('🔐 AUTH STORE: Validating password for:', email);
      const isValidPassword = validCredentials.some(cred => 
        cred.email.toLowerCase() === email.toLowerCase() && cred.password === password
      );
      
      console.log('🔐 AUTH STORE: Password valid:', isValidPassword);
      
      if (!isValidPassword) {
        console.log('🔐 AUTH STORE: Invalid password');
        await recordFailedLogin(email, 'invalid_credentials');
        Alert.alert('Error', 'Invalid email or password');
        return false;
      }
      
      // Check if user is suspended
      if (foundUser.isSuspended && foundUser.suspendedUntil) {
        const suspendedUntil = new Date(foundUser.suspendedUntil);
        if (suspendedUntil > new Date()) {
          console.log('🔐 AUTH STORE: User is suspended until:', suspendedUntil);
          await logAuditEvent('login_attempt_suspended', foundUser.id, foundUser.role, {
            email: foundUser.email,
            suspendedUntil: suspendedUntil.toISOString(),
            ipAddress: '127.0.0.1',
            timestamp: new Date().toISOString()
          });
          Alert.alert('Account Suspended', `Your account is suspended until ${suspendedUntil.toLocaleDateString()}`);
          return false;
        }
      }
      
      console.log('🔐 AUTH STORE: User role:', foundUser.role);
      console.log('🔐 AUTH STORE: 2FA required:', securitySettings.twoFactorRequired);
      console.log('🔐 AUTH STORE: Is admin/superadmin:', foundUser.role === 'admin' || foundUser.role === 'superadmin');
      console.log('🔐 AUTH STORE: 2FA condition check:', (foundUser.role === 'admin' || foundUser.role === 'superadmin') && securitySettings.twoFactorRequired);
      
      // Check 2FA for admin users
      if ((foundUser.role === 'admin' || foundUser.role === 'superadmin') && securitySettings.twoFactorRequired) {
        console.log('🔐 AUTH STORE: Entering 2FA check block');
        
        if (!twoFactorCode) {
          console.log('🔐 AUTH STORE: 2FA required, no code provided - returning requires_2fa');
          // Log 2FA requirement
          await logAuditEvent('2fa_required', foundUser.id, foundUser.role, {
            email: foundUser.email,
            ipAddress: '127.0.0.1',
            timestamp: new Date().toISOString()
          });
          return 'requires_2fa'; // Return special value to indicate 2FA is required
        }
        
        console.log('🔐 AUTH STORE: Verifying 2FA code:', twoFactorCode);
        
        try {
          // Call backend to verify OTP
          const otpResponse = await apiService.verifyOTP(email, twoFactorCode);
          console.log('🔐 AUTH STORE: OTP verification response:', otpResponse);
          
          if (otpResponse.success) {
            console.log('🔐 AUTH STORE: 2FA code valid');
            
            // Log successful 2FA
            await logAuditEvent('2fa_success', foundUser.id, foundUser.role, {
              email: foundUser.email,
              ipAddress: '127.0.0.1',
              timestamp: new Date().toISOString()
            });
          } else {
            console.log('🔐 AUTH STORE: Invalid 2FA code');
            await recordFailed2FA(email);
            await logAuditEvent('2fa_failed', foundUser.id, foundUser.role, {
              email: foundUser.email,
              code: twoFactorCode,
              ipAddress: '127.0.0.1',
              timestamp: new Date().toISOString()
            });
            return false;
          }
        } catch (error) {
          console.log('🔐 AUTH STORE: OTP verification failed:', error);
          await recordFailed2FA(email);
          await logAuditEvent('2fa_failed', foundUser.id, foundUser.role, {
            email: foundUser.email,
            code: twoFactorCode,
            ipAddress: '127.0.0.1',
            timestamp: new Date().toISOString()
          });
          return false;
        }
      } else {
        console.log('🔐 AUTH STORE: Skipping 2FA check - not admin or 2FA not required');
      }
      
      console.log('🔐 AUTH STORE: Login successful, setting user state');
      
      // Clear failed login attempts
      const updatedAttempts = { ...loginAttempts };
      delete updatedAttempts[email.toLowerCase()];
      setLoginAttempts(updatedAttempts);
      
      // Update user with last login
      const updatedUser = {
        ...foundUser,
        lastLogin: new Date().toISOString()
      };
      
      console.log('🔐 AUTH STORE: Setting user:', updatedUser.email, 'Role:', updatedUser.role);
      console.log('🔐 AUTH STORE: Setting isAuthenticated to true');
      
      setUser(updatedUser);
      setIsAuthenticated(true);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
      
      // Log successful login
      await logAuditEvent('user_login_success', updatedUser.id, updatedUser.role, {
        email: updatedUser.email,
        loginTime: new Date().toISOString(),
        ipAddress: '127.0.0.1',
        userAgent: 'AgriTrader Mobile App',
        twoFactorUsed: !!(twoFactorCode && (foundUser.role === 'admin' || foundUser.role === 'superadmin'))
      });
      
      console.log('🔐 AUTH STORE: Login process complete, returning true');
      return true;
    } catch (error) {
      console.error('🔐 AUTH STORE: Login error:', error);
      await logAuditEvent('login_error', 'unknown', 'unknown', {
        email,
        error: error instanceof Error ? error.message : 'Unknown error',
        ipAddress: '127.0.0.1',
        timestamp: new Date().toISOString()
      });
      Alert.alert('Error', 'Failed to login. Please try again.');
      return false;
    } finally {
      console.log('🔐 AUTH STORE: Setting isLoading to false');
      setIsLoading(false);
    }
  };

  // Generate OTP for admin login
  const generateOTP = async (email: string, password: string) => {
    try {
      console.log('🔐 AUTH STORE: Generating OTP for:', email);
      const response = await apiService.generateOTP(email, password);
      console.log('🔐 AUTH STORE: OTP generation response:', response);
      return response;
    } catch (error) {
      console.error('🔐 AUTH STORE: OTP generation failed:', error);
      throw error;
    }
  };

  // Resend OTP for admin login
  const resendOTP = async (email: string, password: string) => {
    try {
      console.log('🔐 AUTH STORE: Resending OTP for:', email);
      const response = await apiService.resendOTP(email, password);
      console.log('🔐 AUTH STORE: OTP resend response:', response);
      return response;
    } catch (error) {
      console.error('🔐 AUTH STORE: OTP resend failed:', error);
      throw error;
    }
  };

  const register = async (
    email: string, 
    password: string, 
    name: string, 
    phone?: string,
    location?: string
  ) => {
    try {
      setIsLoading(true);
      
      // Check if user already exists
      const existingUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        Alert.alert('Error', 'User with this email already exists');
        return false;
      }
      
      // Create new user
      const newUser: User = {
        id: (mockUsers.length + 1).toString(),
        email,
        name,
        phone: phone || '',
        location: location || '',
        role: 'user',
        createdAt: new Date().toISOString()
      };
      
      // In a real app, you would save to database
      console.log('🔐 AUTH STORE: Created new user:', newUser);
      
      // Log registration
      await logAuditEvent('user_registration', newUser.id, newUser.role, {
        email: newUser.email,
        registrationTime: new Date().toISOString(),
        ipAddress: '127.0.0.1',
        userAgent: 'AgriTrader Mobile App'
      });
      
      Alert.alert('Success', 'Account created successfully! Please log in.');
      return true;
    } catch (error) {
      console.error('🔐 AUTH STORE: Registration error:', error);
      Alert.alert('Error', 'Failed to create account. Please try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      console.log('🔐 AUTH STORE: Logging out user');
      
      if (user) {
        await logAuditEvent('user_logout', user.id, user.role, {
          email: user.email,
          logoutTime: new Date().toISOString(),
          ipAddress: '127.0.0.1',
          userAgent: 'AgriTrader Mobile App'
        });
      }
      
      setUser(null);
      setIsAuthenticated(false);
      await AsyncStorage.removeItem(STORAGE_KEY);
      
      console.log('🔐 AUTH STORE: Logout complete');
    } catch (error) {
      console.error('🔐 AUTH STORE: Logout error:', error);
    }
  };

  const updateProfile = async (updatedUser: Partial<User>) => {
    try {
      if (!user) return false;
      
      const newUserData = { ...user, ...updatedUser };
      setUser(newUserData);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUserData));
      
      await logAuditEvent('profile_updated', user.id, user.role, {
        email: user.email,
        updateTime: new Date().toISOString(),
        updatedFields: Object.keys(updatedUser)
      });
      
      return true;
    } catch (error) {
      console.error('Failed to update profile:', error);
      return false;
    }
  };

  const recordFailedLogin = async (email: string, reason: string = 'invalid_credentials') => {
    const now = new Date().toISOString();
    const normalizedEmail = email.toLowerCase();
    const currentAttempts = loginAttempts[normalizedEmail] || { count: 0, lastAttempt: now };
    
    const newCount = currentAttempts.count + 1;
    const isLocked = newCount >= securitySettings.maxLoginAttempts;
    const lockoutEnd = isLocked ? new Date(Date.now() + securitySettings.lockoutDuration * 60 * 1000).toISOString() : undefined;
    
    setLoginAttempts({
      ...loginAttempts,
      [normalizedEmail]: {
        count: newCount,
        lastAttempt: now,
        lockedUntil: lockoutEnd
      }
    });
    
    // Log failed login attempt
    await logAuditEvent('login_attempt_failed', 'unknown', 'unknown', {
      email,
      reason,
      attemptCount: newCount,
      isLocked,
      lockoutEnd
    });
  };

  const recordFailed2FA = async (email: string) => {
    const now = new Date().toISOString();
    const normalizedEmail = email.toLowerCase();
    const currentAttempts = loginAttempts[normalizedEmail] || { count: 0, lastAttempt: now, twoFactorAttempts: 0 };
    
    const newTwoFactorCount = (currentAttempts.twoFactorAttempts || 0) + 1;
    const isTwoFactorLocked = newTwoFactorCount >= 3; // 3 attempts for 2FA
    const twoFactorLockoutEnd = isTwoFactorLocked ? new Date(Date.now() + 5 * 60 * 1000).toISOString() : undefined; // 5 minutes
    
    setLoginAttempts({
      ...loginAttempts,
      [normalizedEmail]: {
        ...currentAttempts,
        twoFactorAttempts: newTwoFactorCount,
        twoFactorLockedUntil: twoFactorLockoutEnd,
      }
    });
    
    // Log failed 2FA attempt
    await logAuditEvent('2fa_attempt_failed', 'unknown', 'unknown', {
      email,
      attemptCount: newTwoFactorCount,
      isLocked: isTwoFactorLocked,
      lockoutEnd: twoFactorLockoutEnd,
    });
  };

  const updateLastLogin = async (userId: string) => {
    try {
      // In a real app, this would update the database
      console.log('🔐 AUTH STORE: Updated last login for user:', userId);
    } catch (error) {
      console.error('Failed to update last login:', error);
    }
  };

  const logAuditEvent = async (
    action: string,
    performedBy: string,
    performedByRole: string,
    details: Record<string, any>
  ) => {
    try {
      const auditEntry: AuditLogEntry = {
        id: Date.now().toString(),
        action,
        performedBy,
        performedByRole,
        details,
        timestamp: new Date().toISOString(),
        ipAddress: details.ipAddress || '127.0.0.1',
        userAgent: details.userAgent || 'AgriTrader Mobile App'
      };
      
      const updatedLog = [...auditLog, auditEntry];
      setAuditLog(updatedLog);
      await AsyncStorage.setItem('audit-log', JSON.stringify(updatedLog));
      
      console.log('🔐 AUTH STORE: Audit log entry:', auditEntry);
    } catch (error) {
      console.error('Failed to log audit event:', error);
    }
  };

  const getDefaultAdminRoles = (): AdminRole[] => {
    return [
      {
        id: 'superadmin',
        name: 'Super Administrator',
        description: 'Full system access with all permissions',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        permissions: [
          { id: 'users_all', name: 'All Users', resource: 'users', action: 'create', description: 'Full user management' },
          { id: 'listings_all', name: 'All Listings', resource: 'listings', action: 'create', description: 'Full listing management' },
          { id: 'payments_all', name: 'All Payments', resource: 'payments', action: 'create', description: 'Full payment management' },
          { id: 'admin_all', name: 'All Admin', resource: 'admin', action: 'create', description: 'Full admin access' },
          { id: 'audit_read', name: 'Read Audit', resource: 'audit', action: 'read', description: 'View audit logs' },
          { id: 'settings_all', name: 'All Settings', resource: 'settings', action: 'create', description: 'Full settings management' }
        ]
      },
      {
        id: 'admin',
        name: 'Administrator',
        description: 'Standard admin access with most permissions',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        permissions: [
          { id: 'users_read', name: 'Read Users', resource: 'users', action: 'read', description: 'View user profiles' },
          { id: 'users_update', name: 'Update Users', resource: 'users', action: 'update', description: 'Update user information' },
          { id: 'listings_all', name: 'All Listings', resource: 'listings', action: 'create', description: 'Full listing management' },
          { id: 'payments_read', name: 'Read Payments', resource: 'payments', action: 'read', description: 'View payment information' },
          { id: 'payments_update', name: 'Update Payments', resource: 'payments', action: 'update', description: 'Update payment status' },
          { id: 'admin_read', name: 'Read Admin', resource: 'admin', action: 'read', description: 'View admin information' },
          { id: 'admin_update', name: 'Update Admin', resource: 'admin', action: 'update', description: 'Update admin settings' },
          { id: 'audit_read', name: 'Read Audit', resource: 'audit', action: 'read', description: 'View audit logs' },
          { id: 'settings_read', name: 'Read Settings', resource: 'settings', action: 'read', description: 'View system settings' },
          { id: 'settings_update', name: 'Update Settings', resource: 'settings', action: 'update', description: 'Update system settings' }
        ]
      },
      {
        id: 'moderator',
        name: 'Content Moderator',
        description: 'Limited admin access for content moderation',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        permissions: [
          { id: 'listings_read', name: 'Read Listings', resource: 'listings', action: 'read', description: 'View listings' },
          { id: 'listings_update', name: 'Update Listings', resource: 'listings', action: 'update', description: 'Update listings' },
          { id: 'users_read', name: 'Read Users', resource: 'users', action: 'read', description: 'View user profiles' },
          { id: 'audit_read', name: 'Read Audit', resource: 'audit', action: 'read', description: 'View audit logs' }
        ]
      }
    ];
  };

  const hasPermission = (resource: string, action: string): boolean => {
    if (!user) return false;
    
    // Superadmin has all permissions
    if (user.role === 'superadmin') return true;
    
    // Check role-based permissions
    const userRole = adminRoles.find(role => role.id === user.role);
    if (!userRole) return false;
    
    const permission = userRole.permissions.find(p => p.resource === resource && p.action === action);
    return !!permission;
  };

  const canAccessEscrowAdmin = (): boolean => {
    return hasPermission('payments', 'read') || user?.role === 'superadmin';
  };

  const canApproveEscrow = (): boolean => {
    return hasPermission('payments', 'update') || user?.role === 'superadmin';
  };

  const canSuspendUsers = (): boolean => {
    return hasPermission('users', 'update') || user?.role === 'superadmin';
  };

  const suspendUser = async (userId: string, reason: string, duration: number) => {
    try {
      if (!canSuspendUsers()) {
        throw new Error('Insufficient permissions');
      }
      
      // In a real app, this would update the database
      console.log('🔐 AUTH STORE: Suspending user:', userId, 'for', duration, 'minutes');
      
      await logAuditEvent('user_suspended', user!.id, user!.role, {
        suspendedUserId: userId,
        reason,
        duration,
        suspendedBy: user!.email,
        timestamp: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error('Failed to suspend user:', error);
      return false;
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    adminRoles,
    securitySettings,
    auditLog,
    login,
    generateOTP,
    resendOTP,
    register,
    logout,
    updateProfile,
    hasPermission,
    canAccessEscrowAdmin,
    canApproveEscrow,
    canSuspendUsers,
    suspendUser,
    logAuditEvent
  };
});