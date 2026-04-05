import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Line, G } from 'react-native-svg';
import { Colors, Typography, BorderRadius, Spacing, Shadows } from '../theme';
import PlotBookLogo from '../components/PlotBookLogo';
import OTPInput from '../components/OTPInput';
import { useAuth } from '../data/AuthContext';
import { getUserByPhone, createUser } from '../data/dbHelpers';

interface LoginScreenProps { }

const LoginScreen: React.FC<LoginScreenProps> = () => {
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 15,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleSendOTP = useCallback(() => {
    if (phone.length < 10) { return; }
    setIsLoading(true);
    setTimeout(() => {
      setOtpSent(true);
      setResendTimer(30);
      setIsLoading(false);
    }, 1000);
  }, [phone]);

  const handleVerifyOTP = useCallback(async () => {
    if (otp.length < 6) { return; }
    setIsLoading(true);
    try {
      let user = await getUserByPhone(phone);
      let userId: string;
      if (user) {
        userId = user.id;
      } else {
        userId = await createUser('User ' + phone.slice(-4), phone);
      }
      await login(userId);
    } catch (error) {
      console.error('[Login] Failed to verify OTP or login', error);
      // fallback in case of error could remain here
    } finally {
      setIsLoading(false);
    }
  }, [otp, phone, login]);

  const handleResendOTP = useCallback(() => {
    if (resendTimer > 0) { return; }
    setResendTimer(30);
  }, [resendTimer]);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {/* Background grid pattern */}
      <View style={styles.gridPattern}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <G opacity={0.04}>
            {Array(20)
              .fill(0)
              .map((_, i) => (
                <React.Fragment key={`grid-${i}`}>
                  <Line
                    x1={0}
                    y1={i * 40}
                    x2="100%"
                    y2={i * 40}
                    stroke={Colors.primaryDark}
                    strokeWidth={0.5}
                  />
                  <Line
                    x1={i * 40}
                    y1={0}
                    x2={i * 40}
                    y2="100%"
                    stroke={Colors.primaryDark}
                    strokeWidth={0.5}
                  />
                </React.Fragment>
              ))}
          </G>
        </Svg>
      </View>

      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}>
        {/* Logo + Tagline */}
        <View style={styles.logoSection}>
          <PlotBookLogo size={72} />
          <Text style={styles.appName}>PlotBook</Text>
          <Text style={styles.tagline}>Apni colony, apna hisaab</Text>
        </View>

        {/* Login Form */}
        <View style={styles.formSection}>
          {!otpSent ? (
            <>
              <Text style={styles.formTitle}>Login with Phone</Text>
              <View style={styles.phoneInputContainer}>
                <View style={styles.prefixContainer}>
                  <Text style={styles.prefix}>+91</Text>
                </View>
                <TextInput
                  style={styles.phoneInput}
                  placeholder="Enter phone number"
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
              <TouchableOpacity
                style={[
                  styles.ctaButton,
                  phone.length < 10 && styles.ctaButtonDisabled,
                ]}
                onPress={handleSendOTP}
                disabled={phone.length < 10 || isLoading}
                activeOpacity={0.8}>
                <Text style={styles.ctaButtonText}>
                  {isLoading ? 'Sending...' : 'Send OTP'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.formTitle}>Verify OTP</Text>
              <Text style={styles.otpSubtext}>
                Enter the 6-digit code sent to +91 {phone}
              </Text>
              <View style={styles.otpContainer}>
                <OTPInput value={otp} onChange={setOtp} />
              </View>
              <TouchableOpacity
                style={[
                  styles.ctaButton,
                  otp.length < 6 && styles.ctaButtonDisabled,
                ]}
                onPress={handleVerifyOTP}
                disabled={otp.length < 6 || isLoading}
                activeOpacity={0.8}>
                <Text style={styles.ctaButtonText}>
                  {isLoading ? 'Verifying...' : 'Verify & Login'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.resendButton}
                onPress={handleResendOTP}
                disabled={resendTimer > 0}>
                <Text
                  style={[
                    styles.resendText,
                    resendTimer > 0 && styles.resendTextDisabled,
                  ]}>
                  {resendTimer > 0
                    ? `Resend OTP in ${resendTimer}s`
                    : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  gridPattern: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: Spacing.massive,
  },
  appName: {
    ...Typography.h1,
    color: Colors.primary,
    marginTop: Spacing.md,
    fontSize: 32,
    letterSpacing: -0.5,
  },
  tagline: {
    ...Typography.bodySecondary,
    marginTop: Spacing.xs,
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  formSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xxl,
    ...Shadows.cardElevated,
  },
  formTitle: {
    ...Typography.h3,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
  },
  prefixContainer: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  prefix: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  phoneInput: {
    flex: 1,
    ...Typography.input,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
  },
  ctaButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadows.card,
  },
  ctaButtonDisabled: {
    backgroundColor: Colors.disabled,
  },
  ctaButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
  otpSubtext: {
    ...Typography.bodySecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  otpContainer: {
    marginBottom: Spacing.xl,
  },
  resendButton: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  resendText: {
    ...Typography.label,
    color: Colors.primary,
  },
  resendTextDisabled: {
    color: Colors.textTertiary,
  },
});

export default LoginScreen;
