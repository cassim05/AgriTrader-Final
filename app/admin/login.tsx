import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { Shield, Eye, EyeOff, Lock, User, Clock, RefreshCw } from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { Colors } from '@/constants/colors';

export default function AdminLoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [twoFactorCode, setTwoFactorCode] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState<boolean>(false);
  const [twoFactorAttempts, setTwoFactorAttempts] = useState<number>(0);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [lockoutTime, setLockoutTime] = useState<number>(0);
  const [codeExpiry, setCodeExpiry] = useState<number>(0);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [loginStep, setLoginStep] = useState<'credentials' | '2fa'>('credentials');

  // Timer effects
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (lockoutTime > 0) {
      interval = setInterval(() => {
        setLockoutTime(prev => {
          if (prev <= 1) {
            setIsLocked(false);
            setTwoFactorAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [lockoutTime]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (codeExpiry > 0) {
      interval = setInterval(() => {
        setCodeExpiry(prev => {
          if (prev <= 1) {
            Alert.alert('Code Expired', 'Your 2FA code has expired. Please request a new one.');
            setTwoFactorCode('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [codeExpiry]);

  const handleInitialLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    try {
      console.log('🔑 ADMIN LOGIN: Attempting initial login for:', email.trim());
      
      // Try login to check if 2FA is required
      const loginResult = await login(email.trim(), password);
      console.log('🔑 ADMIN LOGIN: Login result:', loginResult);
      
      if (loginResult === 'requires_2fa') {
        console.log('🔑 ADMIN LOGIN: 2FA required, showing 2FA screen');
        
        // Reset all 2FA related state
        setTwoFactorCode('');
        setTwoFactorAttempts(0);
        setIsLocked(false);
        setLockoutTime(0);
        setCodeExpiry(300); // 5 minutes
        
        // Switch to 2FA step
        setLoginStep('2fa');
        setRequiresTwoFactor(true);
        
        console.log('🔑 ADMIN LOGIN: State updated - loginStep:', '2fa', 'requiresTwoFactor:', true);
        
        Alert.alert(
          '2FA Required', 
          'Credentials verified! Please enter your 6-digit verification code to complete login.',
          [{ text: 'OK' }]
        );
      } else if (loginResult === true) {
        console.log('🔑 ADMIN LOGIN: Login successful without 2FA, preparing to redirect to dashboard');
        
        // Clear any 2FA state
        setRequiresTwoFactor(false);
        setTwoFactorCode('');
        setCodeExpiry(0);
        setLoginStep('credentials');
        
        // Clear form data
        setEmail('');
        setPassword('');
        
        console.log('🔑 ADMIN LOGIN: About to navigate to /admin/dashboard');
        
        // Use setTimeout to ensure state updates are processed
        setTimeout(() => {
          console.log('🔑 ADMIN LOGIN: Executing router.replace("/admin/dashboard")');
          router.replace('/admin/dashboard');
        }, 100);
      } else {
        console.log('🔑 ADMIN LOGIN: Login failed with result:', loginResult);
        // Reset 2FA state on failed login
        setRequiresTwoFactor(false);
        setTwoFactorCode('');
        setCodeExpiry(0);
        setLoginStep('credentials');
        // Error message is already shown by the auth store
      }
    } catch (error) {
      console.error('🔑 ADMIN LOGIN: Login error:', error);
      // Reset 2FA state on error
      setRequiresTwoFactor(false);
      setTwoFactorCode('');
      setCodeExpiry(0);
      setLoginStep('credentials');
      Alert.alert('Error', 'Login failed. Please try again.');
    }
  };



  const handleTwoFactorLogin = async () => {
    if (isLocked) {
      Alert.alert('Account Locked', `Too many failed attempts. Try again in ${Math.ceil(lockoutTime / 60)} minutes.`);
      return;
    }

    if (!twoFactorCode.trim()) {
      Alert.alert('Error', 'Please enter your 2FA code');
      return;
    }

    if (twoFactorCode.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit code');
      return;
    }

    if (codeExpiry <= 0) {
      Alert.alert('Code Expired', 'Your 2FA code has expired. Please request a new one.');
      return;
    }

    try {
      console.log('Attempting 2FA login with code:', twoFactorCode.trim());
      console.log('Email:', email.trim());
      
      // Attempt full login with 2FA code
      const loginResult = await login(email.trim(), password, twoFactorCode.trim());
      console.log('2FA login result:', loginResult);
      
      if (loginResult === true) {
        console.log('🔑 ADMIN LOGIN: 2FA login successful, preparing to redirect to dashboard');
        
        // Reset all state
        setTwoFactorAttempts(0);
        setIsLocked(false);
        setLockoutTime(0);
        setCodeExpiry(0);
        setRequiresTwoFactor(false);
        setTwoFactorCode('');
        setLoginStep('credentials');
        
        // Clear form data
        setEmail('');
        setPassword('');
        
        console.log('🔑 ADMIN LOGIN: About to navigate to /admin/dashboard after 2FA');
        
        // Use setTimeout to ensure state updates are processed
        setTimeout(() => {
          console.log('🔑 ADMIN LOGIN: Executing router.replace("/admin/dashboard") after 2FA');
          router.replace('/admin/dashboard');
        }, 100);
      } else {
        console.log('2FA login failed - invalid code');
        
        // Handle failed 2FA attempt
        const newAttempts = twoFactorAttempts + 1;
        setTwoFactorAttempts(newAttempts);
        
        if (newAttempts >= 3) {
          setIsLocked(true);
          setLockoutTime(300); // 5 minutes lockout
          Alert.alert('Account Locked', 'Too many failed 2FA attempts. Account locked for 5 minutes.');
        } else {
          Alert.alert('Invalid Code', `Invalid 2FA code. ${3 - newAttempts} attempts remaining.`);
        }
        setTwoFactorCode('');
      }
    } catch (error) {
      console.error('2FA Login error:', error);
      Alert.alert('Error', '2FA verification failed. Please try again.');
      setTwoFactorCode('');
    }
  };

  const handleResendCode = async () => {
    if (isResending) return;
    
    setIsResending(true);
    try {
      // Simulate sending new code
      await new Promise(resolve => setTimeout(resolve, 2000));
      setCodeExpiry(300); // Reset to 5 minutes
      setTwoFactorCode('');
      Alert.alert('Code Sent', 'A new verification code has been sent.');
    } catch (error) {
      Alert.alert('Error', 'Failed to resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToLogin = () => {
    setRequiresTwoFactor(false);
    setTwoFactorCode('');
    setTwoFactorAttempts(0);
    setCodeExpiry(0);
    setIsLocked(false);
    setLockoutTime(0);
    setLoginStep('credentials');
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Shield size={48} color={Colors.primary} />
          </View>
          <Text style={styles.title}>Admin Access</Text>
          <Text style={styles.subtitle}>
            Secure login for AgriTrader administrators
          </Text>
        </View>

        <View style={styles.form}>
          {/* Debug info */}
          {__DEV__ && (
            <View style={styles.debugContainer}>
              <Text style={styles.debugText}>Debug: loginStep = {loginStep}</Text>
              <Text style={styles.debugText}>Debug: requiresTwoFactor = {requiresTwoFactor.toString()}</Text>
              <Text style={styles.debugText}>Debug: codeExpiry = {codeExpiry}</Text>
              <Text style={styles.debugText}>Debug: email = {email}</Text>
              <Text style={styles.debugText}>Debug: isLocked = {isLocked.toString()}</Text>
              <Text style={styles.debugText}>Debug: attempts = {twoFactorAttempts}</Text>
              <Text style={styles.debugText}>Debug: isLoading = {isLoading.toString()}</Text>
              {loginStep === '2fa' && (
                <Text style={[styles.debugText, { color: 'green', fontWeight: 'bold' as const }]}>✅ 2FA SCREEN SHOWING</Text>
              )}
              {loginStep === 'credentials' && (
                <Text style={[styles.debugText, { color: 'red', fontWeight: 'bold' as const }]}>🔐 LOGIN SCREEN SHOWING</Text>
              )}
            </View>
          )}
          
          {loginStep === 'credentials' ? (
            // Step 1: Email and Password
            <>
              <View style={styles.inputContainer}>
                <User size={20} color={Colors.textLight} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Admin Email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
              </View>

              <View style={styles.inputContainer}>
                <Lock size={20} color={Colors.textLight} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color={Colors.textLight} />
                  ) : (
                    <Eye size={20} color={Colors.textLight} />
                  )}
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                onPress={handleInitialLogin}
                disabled={isLoading}
              >
                <Text style={styles.loginButtonText}>
                  {isLoading ? 'Verifying...' : 'Continue'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            // Step 2: Two-Factor Authentication
            <>
              <View style={styles.twoFactorHeader}>
                <Text style={styles.twoFactorTitle}>Two-Factor Authentication</Text>
                <Text style={styles.twoFactorSubtitle}>
                  Enter the 6-digit code to complete your login
                </Text>
                {codeExpiry > 0 && (
                  <View style={styles.timerContainer}>
                    <Clock size={16} color={Colors.warning} />
                    <Text style={styles.timerText}>
                      Code expires in {formatTime(codeExpiry)}
                    </Text>
                  </View>
                )}
              </View>

              <View style={[styles.inputContainer, isLocked && styles.inputDisabled]}>
                <Shield size={20} color={isLocked ? Colors.textLight : Colors.primary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.codeInput]}
                  placeholder="Enter 6-digit code"
                  value={twoFactorCode}
                  onChangeText={setTwoFactorCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!isLoading && !isLocked && codeExpiry > 0}
                  autoFocus={true}
                />
              </View>

              {isLocked && (
                <View style={styles.lockoutContainer}>
                  <Text style={styles.lockoutText}>
                    Account locked for {Math.ceil(lockoutTime / 60)} minutes
                  </Text>
                  <Text style={styles.lockoutSubtext}>
                    Too many failed attempts. Please wait before trying again.
                  </Text>
                </View>
              )}

              {twoFactorAttempts > 0 && !isLocked && (
                <View style={styles.attemptsContainer}>
                  <Text style={styles.attemptsText}>
                    {3 - twoFactorAttempts} attempts remaining
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.loginButton, 
                  (isLoading || isLocked || codeExpiry <= 0) && styles.loginButtonDisabled
                ]}
                onPress={handleTwoFactorLogin}
                disabled={isLoading || isLocked || codeExpiry <= 0}
              >
                <Text style={styles.loginButtonText}>
                  {isLoading ? 'Verifying...' : 'Verify & Login'}
                </Text>
              </TouchableOpacity>

              <View style={styles.twoFactorActions}>
                <TouchableOpacity
                  style={[styles.secondaryButton, isResending && styles.secondaryButtonDisabled]}
                  onPress={handleResendCode}
                  disabled={isResending || isLocked}
                >
                  <RefreshCw size={16} color={isResending ? Colors.textLight : Colors.primary} />
                  <Text style={[styles.secondaryButtonText, isResending && styles.secondaryButtonTextDisabled]}>
                    {isResending ? 'Sending...' : 'Resend Code'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.spacer} />

                <TouchableOpacity
                  style={styles.backButton}
                  onPress={handleBackToLogin}
                  disabled={isLoading}
                >
                  <Text style={styles.backButtonText}>← Back to Login</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <View style={styles.securityNotice}>
            <Text style={styles.securityText}>
              This is a secure admin portal. All login attempts are logged and monitored.
            </Text>
          </View>

          <View style={styles.testCredentials}>
            <Text style={styles.testTitle}>Test Credentials:</Text>
            <Text style={styles.testText}>Admin: admin@agritrader.com / password123</Text>
            <Text style={styles.testText}>Super Admin: superadmin@agritrader.com / superpass123</Text>
            <Text style={styles.testText}>2FA Code: 123456</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 16,
  },
  eyeIcon: {
    padding: 4,
  },
  loginButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    backgroundColor: Colors.textLight,
    shadowOpacity: 0,
    elevation: 0,
  },
  loginButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  twoFactorHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  twoFactorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  twoFactorSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 12,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warning + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  timerText: {
    fontSize: 12,
    color: Colors.warning,
    marginLeft: 6,
    fontWeight: '500',
  },
  codeInput: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: '600' as const,
    letterSpacing: 4,
    textAlign: 'center',
  },
  inputDisabled: {
    backgroundColor: Colors.background,
    opacity: 0.6,
  },
  lockoutContainer: {
    backgroundColor: Colors.error + '10',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  lockoutText: {
    fontSize: 14,
    color: Colors.error,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  lockoutSubtext: {
    fontSize: 12,
    color: Colors.error,
    textAlign: 'center',
  },
  attemptsContainer: {
    backgroundColor: Colors.warning + '10',
    borderRadius: 8,
    padding: 8,
    marginBottom: 16,
  },
  attemptsText: {
    fontSize: 12,
    color: Colors.warning,
    textAlign: 'center',
    fontWeight: '500',
  },
  twoFactorActions: {
    marginTop: 16,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    marginHorizontal: 4,
  },
  secondaryButtonDisabled: {
    borderColor: Colors.textLight,
    backgroundColor: Colors.background,
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  secondaryButtonTextDisabled: {
    color: Colors.textLight,
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  backButtonText: {
    color: Colors.textLight,
    fontSize: 14,
  },
  securityNotice: {
    backgroundColor: Colors.warning + '20',
    borderRadius: 8,
    padding: 12,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
  },
  securityText: {
    fontSize: 14,
    color: Colors.warning,
    textAlign: 'center',
  },
  testCredentials: {
    backgroundColor: Colors.info + '20',
    borderRadius: 8,
    padding: 16,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
  },
  testTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.info,
    marginBottom: 8,
  },
  testText: {
    fontSize: 12,
    color: Colors.info,
    marginBottom: 4,
  },
  debugContainer: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    marginBottom: 10,
    borderRadius: 5,
  },
  debugText: {
    fontSize: 12,
    color: '#666',
  },
  spacer: {
    height: 12,
  },
});