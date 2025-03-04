import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import TextInput from '../../components/shared/TextInput';
import Button from '../../components/shared/Button';
import theme from '../../utils/theme';

// Logo placeholder for now
const LogoPlaceholder = () => (
  <View style={styles.logoPlaceholder}>
    <Text style={styles.logoText}>Tile Cutting Guide</Text>
  </View>
);

// Types
interface LoginScreenProps {
  navigation: any;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { signIn, signInAnonymously, error: authError, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Handle login
  const handleLogin = async () => {
    // Validate fields
    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    try {
      setError('');
      await signIn(email.trim(), password);
    } catch (error: any) {
      setError(error.message || 'Login failed. Please try again.');
    }
  };

  // Handle anonymous login
  const handleGuestLogin = async () => {
    try {
      await signInAnonymously();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to continue as guest. Please try again.');
    }
  };

  // Navigate to register screen
  const handleRegister = () => {
    navigation.navigate('Register');
  };

  // Navigate to forgot password screen
  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        {/* Logo */}
        <LogoPlaceholder />

        <Text style={styles.title}>Log In</Text>
        <Text style={styles.subtitle}>Sign in to access your projects</Text>

        {/* Error message */}
        {(error || authError) && (
          <Text style={styles.errorText}>
            {error || authError}
          </Text>
        )}

        {/* Email input */}
        <TextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />

        {/* Password input */}
        <TextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry={!showPassword}
          rightIcon={showPassword ? 'eye-off' : 'eye'}
          onRightIconPress={() => setShowPassword(!showPassword)}
          style={styles.input}
        />

        {/* Forgot password link */}
        <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotPasswordContainer}>
          <Text style={styles.forgotPasswordText}>Forgot password?</Text>
        </TouchableOpacity>

        {/* Login button */}
        {isLoading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />
        ) : (
          <Button
            title="Log In"
            onPress={handleLogin}
            style={styles.button}
          />
        )}

        {/* Register link */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={handleRegister}>
            <Text style={styles.registerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Guest login */}
        <TouchableOpacity onPress={handleGuestLogin} style={styles.guestLoginContainer}>
          <Text style={styles.guestLoginText}>Continue without an account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: theme.spacing.xl,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoPlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: theme.colors.primary,
    borderRadius: 50,
    alignSelf: 'center',
    marginBottom: theme.spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  button: {
    marginTop: theme.spacing.md,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: theme.spacing.md,
  },
  forgotPasswordText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  errorText: {
    color: theme.colors.error,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: theme.spacing.lg,
  },
  registerText: {
    color: theme.colors.textSecondary,
  },
  registerLink: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  guestLoginContainer: {
    marginTop: theme.spacing.xl,
    alignItems: 'center',
  },
  guestLoginText: {
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  loader: {
    marginVertical: theme.spacing.md,
  },
});

export default LoginScreen; 