import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/Button';
import { ArrowLeft, Mail, Lock, Shield, Clock, RefreshCw } from 'lucide-react-native';

export default function AdminLoginScreen() {
  const router = useRouter();
  const { login, generateOTP, resendOTP } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [loginStep, setLoginStep] = useState<'credentials' | '2fa'>('credentials');
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingOTP, setIsGeneratingOTP] = useState(false);
  const [isResendingOTP, setIsResendingOTP] = useState(false);
  const [codeExpiry, setCodeExpiry] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isLocked, setIsLocked] = useState(false);
  const [twoFactorAttempts, setTwoFactorAttempts] = useState(0);

  // Countdown timer for OTP expiry
  useEffect(() => {
    if (codeExpiry && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setCodeExpiry(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [codeExpiry, timeRemaining]);

  const handleInitialLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    try {
      setIsLoading(true);
      console.log('🔑 ADMIN LOGIN: Attempting initial login for:', email.trim());
      console.log('🔑 ADMIN LOGIN: Current loginStep before login:', loginStep);
      console.log('🔑 ADMIN LOGIN: Current requiresTwoFactor before login:', requiresTwoFactor);

      const loginResult = await login(email.trim(), password);
      console.log('🔑 ADMIN LOGIN: Login result:', loginResult);
      console.log('🔑 ADMIN LOGIN: Login result type:', typeof loginResult);
      console.log('🔑 ADMIN LOGIN: Login result === "requires_2fa":', loginResult === 'requires_2fa');

      if (loginResult === 'requires_2fa') {
        console.log('🔑 ADMIN LOGIN: 2FA required, showing 2FA screen');
        setRequiresTwoFactor(true);
        setLoginStep('2fa');
        
        // Generate OTP
        await handleGenerateOTP();
        
        Alert.alert(
          '2FA Required',
          'Please check your email for the verification code.',
          [{ text: 'OK' }]
        );
        console.log('🔑 ADMIN LOGIN: Returning early to prevent redirect');
        return; // Prevent fallthrough to redirect
      } else if (loginResult === true) {
        console.log('🔑 ADMIN LOGIN: Login successful, redirecting to dashboard');
        router.replace('/admin/dashboard');
      } else {
        console.log('🔑 ADMIN LOGIN: Login failed');
        Alert.alert('Error', 'Invalid credentials');
      }
    } catch (error) {
      console.error('🔑 ADMIN LOGIN: Login error:', error);
      Alert.alert('Error', 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateOTP = async () => {
    try {
      setIsGeneratingOTP(true);
      console.log('🔑 ADMIN LOGIN: Generating OTP for:', email);
      
      const response = await generateOTP(email.trim(), password);
      console.log('🔑 ADMIN LOGIN: OTP generation response:', response);
      
      if (response.success) {
        setCodeExpiry(response.expiresIn / 1000); // Convert to seconds
        setTimeRemaining(response.expiresIn / 1000);
        setTwoFactorAttempts(0);
        setIsLocked(false);
        
        console.log('🔑 ADMIN LOGIN: OTP sent successfully');
      } else {
        Alert.alert('Error', response.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('🔑 ADMIN LOGIN: OTP generation error:', error);
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    } finally {
      setIsGeneratingOTP(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setIsResendingOTP(true);
      console.log('🔑 ADMIN LOGIN: Resending OTP for:', email);
      
      const response = await resendOTP(email.trim(), password);
      console.log('🔑 ADMIN LOGIN: OTP resend response:', response);
      
      if (response.success) {
        setCodeExpiry(response.expiresIn / 1000);
        setTimeRemaining(response.expiresIn / 1000);
        setTwoFactorAttempts(0);
        setIsLocked(false);
        
        Alert.alert('Success', 'New verification code sent to your email');
        console.log('🔑 ADMIN LOGIN: OTP resent successfully');
      } else {
        Alert.alert('Error', response.message || 'Failed to resend OTP');
      }
    } catch (error) {
      console.error('🔑 ADMIN LOGIN: OTP resend error:', error);
      Alert.alert('Error', 'Failed to resend OTP. Please try again.');
    } finally {
      setIsResendingOTP(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!twoFactorCode.trim()) {
      Alert.alert('Error', 'Please enter the verification code');
      return;
    }

    try {
      setIsLoading(true);
      console.log('🔑 ADMIN LOGIN: Verifying OTP:', twoFactorCode);
      
      const loginResult = await login(email.trim(), password, twoFactorCode.trim());
      console.log('🔑 ADMIN LOGIN: OTP verification result:', loginResult);
      
      if (loginResult === true) {
        console.log('🔑 ADMIN LOGIN: OTP verified, redirecting to dashboard');
        router.replace('/admin/dashboard');
      } else {
        console.log('🔑 ADMIN LOGIN: OTP verification failed');
        setTwoFactorAttempts(prev => prev + 1);
        
        if (twoFactorAttempts >= 2) { // 3 attempts total
          setIsLocked(true);
          Alert.alert('Account Locked', 'Too many failed attempts. Please try again later.');
        } else {
          Alert.alert('Error', 'Invalid verification code. Please try again.');
        }
      }
    } catch (error) {
      console.error('🔑 ADMIN LOGIN: OTP verification error:', error);
      Alert.alert('Error', 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderCredentialsStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Admin Login</Text>
      </View>

      <Text style={styles.subtitle}>
        Enter your admin credentials to access the dashboard
      </Text>

      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <Mail size={20} color={Colors.textLight} style={styles.inputIcon} />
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

        <View style={styles.inputWrapper}>
          <Lock size={20} color={Colors.textLight} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLoading}
          />
        </View>
      </View>

      <Button
        title={isLoading ? "Signing In..." : "Sign In"}
        onPress={handleInitialLogin}
        style={styles.loginButton}
        disabled={isLoading}
      />

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Verifying credentials...</Text>
        </View>
      )}
    </View>
  );

  const render2FAStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            setLoginStep('credentials');
            setRequiresTwoFactor(false);
            setTwoFactorCode('');
            setCodeExpiry(null);
            setTimeRemaining(0);
          }}
        >
          <ArrowLeft size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Two-Factor Authentication</Text>
      </View>

      <View style={styles.twoFactorContainer}>
        <Shield size={48} color={Colors.primary} style={styles.twoFactorIcon} />
        <Text style={styles.twoFactorTitle}>Security Verification</Text>
        <Text style={styles.twoFactorSubtitle}>
          We've sent a verification code to your email address
        </Text>
        <Text style={styles.emailText}>{email}</Text>

        {codeExpiry && timeRemaining > 0 && (
          <View style={styles.timerContainer}>
            <Clock size={16} color={Colors.warning} />
            <Text style={styles.timerText}>
              Code expires in {formatTime(timeRemaining)}
            </Text>
          </View>
        )}

        {codeExpiry && timeRemaining === 0 && (
          <View style={styles.expiredContainer}>
            <Text style={styles.expiredText}>Code has expired</Text>
            <TouchableOpacity
              style={styles.resendButton}
              onPress={handleResendOTP}
              disabled={isResendingOTP}
            >
              <RefreshCw size={16} color={Colors.primary} />
              <Text style={styles.resendText}>
                {isResendingOTP ? 'Sending...' : 'Resend Code'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.otpInput}
            placeholder="Enter 6-digit code"
            value={twoFactorCode}
            onChangeText={setTwoFactorCode}
            keyboardType="number-pad"
            maxLength={6}
            editable={!isLocked && !isLoading}
          />
        </View>

        <Button
          title={isLoading ? "Verifying..." : "Verify Code"}
          onPress={handleVerifyOTP}
          style={styles.verifyButton}
          disabled={isLoading || isLocked || (codeExpiry !== null && timeRemaining === 0)}
        />

        {isLocked && (
          <Text style={styles.lockedText}>
            Too many failed attempts. Please try again later.
          </Text>
        )}

        {twoFactorAttempts > 0 && !isLocked && (
          <Text style={styles.attemptsText}>
            {3 - twoFactorAttempts} attempts remaining
          </Text>
        )}
      </View>

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Verifying code...</Text>
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loginStep === 'credentials' ? renderCredentialsStep() : render2FAStep()}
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
    padding: 20,
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    marginBottom: 30,
    lineHeight: 24,
  },
  inputContainer: {
    marginBottom: 30,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  loginButton: {
    marginTop: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.textLight,
  },
  twoFactorContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  twoFactorIcon: {
    marginBottom: 20,
  },
  twoFactorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  twoFactorSubtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 24,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.warningLight,
    borderRadius: 8,
  },
  timerText: {
    marginLeft: 8,
    fontSize: 14,
    color: Colors.warning,
    fontWeight: '600',
  },
  expiredContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  expiredText: {
    fontSize: 16,
    color: Colors.error,
    marginBottom: 12,
  },
  resendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
  },
  resendText: {
    marginLeft: 8,
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  otpInput: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    height: 56,
    fontSize: 18,
    textAlign: 'center',
    letterSpacing: 4,
    fontWeight: '600',
  },
  verifyButton: {
    marginTop: 20,
  },
  lockedText: {
    marginTop: 16,
    fontSize: 14,
    color: Colors.error,
    textAlign: 'center',
  },
  attemptsText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.warning,
    textAlign: 'center',
  },
});