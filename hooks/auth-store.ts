import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { User, AdminRole, AdminPermission, SecuritySettings, AuditLogEntry } from '@/types';
import { mockUsers } from '@/mocks/users';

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
      
      // Check 2FA for admin users
      if ((foundUser.role === 'admin' || foundUser.role === 'superadmin') && securitySettings.twoFactorRequired) {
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
        
        // Verify 2FA code
        if (twoFactorCode !== '123456') { // Mock 2FA code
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
        
        console.log('🔐 AUTH STORE: 2FA code valid');
        
        // Log successful 2FA
        await logAuditEvent('2fa_success', foundUser.id, foundUser.role, {
          email: foundUser.email,
          ipAddress: '127.0.0.1',
          timestamp: new Date().toISOString()
        });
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

  const register = async (
    email: string, 
    password: string, 
    name: string, 
    phone?: string, 
    location?: string
  ) => {
    try {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if user already exists
      const existingUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        Alert.alert('Error', 'Email already in use');
        return false;
      }
      
      // In a real app, this would create a user in the database
      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        name,
        phone,
        location,
        role: 'user',
        createdAt: new Date().toISOString()
      };
      
      setUser(newUser);
      setIsAuthenticated(true);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', 'Failed to register. Please try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Log logout event
      if (user) {
        await logAuditEvent('user_logout', user.id, user.role, {
          email: user.email,
          logoutTime: new Date().toISOString()
        });
      }
      
      await AsyncStorage.removeItem(STORAGE_KEY);
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (updatedUser: Partial<User>) => {
    try {
      if (!user) return false;
      
      const newUser = { ...user, ...updatedUser };
      setUser(newUser);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
      return true;
    } catch (error) {
      console.error('Update profile error:', error);
      return false;
    }
  };

  const recordFailedLogin = async (email: string, reason: string = 'invalid_credentials') => {
    const normalizedEmail = email.toLowerCase();
    const now = new Date().toISOString();
    const currentAttempts = loginAttempts[normalizedEmail] || { count: 0, lastAttempt: now, twoFactorAttempts: 0 };
    
    const newCount = currentAttempts.count + 1;
    const isLocked = newCount >= securitySettings.maxLoginAttempts;
    const lockoutEnd = isLocked ? new Date(Date.now() + securitySettings.lockoutDuration * 60 * 1000).toISOString() : undefined;
    
    const updatedAttempts = {
      ...loginAttempts,
      [normalizedEmail]: {
        ...currentAttempts,
        count: newCount,
        lastAttempt: now,
        lockedUntil: lockoutEnd
      }
    };
    
    setLoginAttempts(updatedAttempts);
    
    // Log failed attempt
    await logAuditEvent('login_failed', 'unknown', 'unknown', {
      email,
      reason,
      attemptCount: newCount,
      isLocked,
      lockoutEnd,
      ipAddress: '127.0.0.1',
      timestamp: now
    });
  };
  
  const recordFailed2FA = async (email: string) => {
    const normalizedEmail = email.toLowerCase();
    const now = new Date().toISOString();
    const currentAttempts = loginAttempts[normalizedEmail] || { count: 0, lastAttempt: now, twoFactorAttempts: 0 };
    
    const newTwoFactorCount = (currentAttempts.twoFactorAttempts || 0) + 1;
    const isTwoFactorLocked = newTwoFactorCount >= 3; // 3 attempts for 2FA
    const twoFactorLockoutEnd = isTwoFactorLocked ? new Date(Date.now() + 5 * 60 * 1000).toISOString() : undefined; // 5 minutes
    
    const updatedAttempts = {
      ...loginAttempts,
      [normalizedEmail]: {
        ...currentAttempts,
        twoFactorAttempts: newTwoFactorCount,
        twoFactorLockedUntil: twoFactorLockoutEnd,
        lastAttempt: now
      }
    };
    
    setLoginAttempts(updatedAttempts);
    
    // Log failed 2FA attempt
    await logAuditEvent('2fa_attempt_failed', 'unknown', 'unknown', {
      email,
      attemptCount: newTwoFactorCount,
      isLocked: isTwoFactorLocked,
      lockoutEnd: twoFactorLockoutEnd,
      ipAddress: '127.0.0.1',
      timestamp: now
    });
  };
  
  const updateLastLogin = async (userId: string) => {
    if (user && user.id === userId) {
      const updatedUser = {
        ...user,
        lastLogin: new Date().toISOString()
      };
      setUser(updatedUser);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    }
  };
  
  const logAuditEvent = async (
    action: string,
    performedBy: string,
    performedByRole: string,
    details: Record<string, any>
  ) => {
    const auditEntry: AuditLogEntry = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      action,
      performedBy,
      performedByRole,
      details,
      ipAddress: '127.0.0.1', // In a real app, get actual IP
      userAgent: 'AgriTrader Mobile App'
    };
    
    const updatedLog = [auditEntry, ...auditLog].slice(0, 1000); // Keep last 1000 entries
    setAuditLog(updatedLog);
    await AsyncStorage.setItem('audit-log', JSON.stringify(updatedLog));
  };
  
  const getDefaultAdminRoles = (): AdminRole[] => {
    return [
      {
        id: 'superadmin',
        name: 'Super Administrator',
        description: 'Full system access with all permissions',
        isActive: true,
        permissions: [
          { id: 'all', name: 'All Permissions', resource: '*', action: 'create', description: 'Full system access' },
          { id: 'all_read', name: 'All Read', resource: '*', action: 'read', description: 'Read all resources' },
          { id: 'all_update', name: 'All Update', resource: '*', action: 'update', description: 'Update all resources' },
          { id: 'all_delete', name: 'All Delete', resource: '*', action: 'delete', description: 'Delete all resources' },
          { id: 'all_approve', name: 'All Approve', resource: '*', action: 'approve', description: 'Approve all actions' },
          { id: 'all_reject', name: 'All Reject', resource: '*', action: 'reject', description: 'Reject all actions' },
          { id: 'all_suspend', name: 'All Suspend', resource: '*', action: 'suspend', description: 'Suspend users and transactions' }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'admin',
        name: 'Administrator',
        description: 'Standard admin access with most permissions',
        isActive: true,
        permissions: [
          { id: 'listings_read', name: 'Read Listings', resource: 'listings', action: 'read', description: 'View all listings' },
          { id: 'listings_update', name: 'Update Listings', resource: 'listings', action: 'update', description: 'Edit listings' },
          { id: 'listings_delete', name: 'Delete Listings', resource: 'listings', action: 'delete', description: 'Remove listings' },
          { id: 'users_read', name: 'Read Users', resource: 'users', action: 'read', description: 'View user profiles' },
          { id: 'users_suspend', name: 'Suspend Users', resource: 'users', action: 'suspend', description: 'Suspend user accounts' },
          { id: 'transactions_read', name: 'Read Transactions', resource: 'transactions', action: 'read', description: 'View transactions' },
          { id: 'escrow_approve', name: 'Approve Escrow', resource: 'escrow', action: 'approve', description: 'Approve escrow releases' },
          { id: 'disputes_read', name: 'Read Disputes', resource: 'disputes', action: 'read', description: 'View payment disputes' },
          { id: 'disputes_update', name: 'Resolve Disputes', resource: 'disputes', action: 'update', description: 'Resolve payment disputes' }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'moderator',
        name: 'Moderator',
        description: 'Limited admin access for content moderation',
        isActive: true,
        permissions: [
          { id: 'listings_read', name: 'Read Listings', resource: 'listings', action: 'read', description: 'View all listings' },
          { id: 'listings_update', name: 'Update Listings', resource: 'listings', action: 'update', description: 'Edit listings' },
          { id: 'users_read', name: 'Read Users', resource: 'users', action: 'read', description: 'View user profiles' },
          { id: 'reports_read', name: 'Read Reports', resource: 'reports', action: 'read', description: 'View user reports' },
          { id: 'reports_update', name: 'Handle Reports', resource: 'reports', action: 'update', description: 'Process user reports' }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  };
  
  const hasPermission = (resource: string, action: string): boolean => {
    if (!user || !isAuthenticated) return false;
    
    // Superadmin has all permissions
    if (user.role === 'superadmin') return true;
    
    // Find user's role
    const userRole = adminRoles.find(role => role.id === user.role);
    if (!userRole || !userRole.isActive) return false;
    
    // Check specific permission
    return userRole.permissions.some(permission => 
      (permission.resource === resource || permission.resource === '*') &&
      (permission.action === action || permission.id === 'all')
    );
  };
  
  const canAccessEscrowAdmin = (): boolean => {
    return hasPermission('escrow', 'read') || hasPermission('transactions', 'read');
  };
  
  const canApproveEscrow = (): boolean => {
    return hasPermission('escrow', 'approve');
  };
  
  const canSuspendUsers = (): boolean => {
    return hasPermission('users', 'suspend');
  };
  
  const suspendUser = async (userId: string, reason: string, duration: number) => {
    if (!canSuspendUsers()) {
      Alert.alert('Access Denied', 'You do not have permission to suspend users');
      return false;
    }
    
    try {
      const suspendedUntil = new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toISOString();
      
      // In a real app, this would update the user in the database
      // For now, we'll just log the action
      await logAuditEvent('user_suspended', user?.id || 'unknown', user?.role || 'unknown', {
        targetUserId: userId,
        reason,
        suspendedUntil,
        duration
      });
      
      Alert.alert('Success', `User suspended until ${new Date(suspendedUntil).toLocaleDateString()}`);
      return true;
    } catch (error) {
      console.error('Error suspending user:', error);
      Alert.alert('Error', 'Failed to suspend user');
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
    register,
    logout,
    updateProfile,
    logAuditEvent,
    hasPermission,
    canAccessEscrowAdmin,
    canApproveEscrow,
    canSuspendUsers,
    suspendUser
  };
});