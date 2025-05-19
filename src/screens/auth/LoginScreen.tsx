/**
 * LoginScreen.tsx
 * Screen for user login.
 */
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
import { Button as PaperButton } from 'react-native-paper';
import { LoginScreenNavigationProp } from '../../types/navigation';

interface LoginScreenProps {
  navigation: LoginScreenNavigationProp;
}

// Logo placeholder for now
const LogoPlaceholder = () => (
  <View style={styles.logoPlaceholder}>
    <Text style={styles.logoText}>Tile Cutting Guide</Text>
  </View>
);

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { login, error: authError, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      await login(email, password);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleGuestLogin = async () => {
    try {
      // TODO: Implement guest login
      Alert.alert('Info', 'Guest login is not implemented yet.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to continue as guest. Please try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        {/* Logo */}
        <LogoPlaceholder />

        <Text style={styles.title}>Login</Text>
        <Text style={styles.subtitle}>Sign in to access your projects</Text>

        {/* Error message */}
        {error && <Text style={styles.error}>{error}</Text>}

        {/* Email input */}
        <TextInput
          testID="email-input"
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Password input */}
        <TextInput
          testID="password-input"
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* Login button */}
        {isLoading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />
        ) : (
          <PaperButton mode="contained" onPress={handleLogin} style={styles.button}>
            Login
          </PaperButton>
        )}

        {/* Guest login */}
        <TouchableOpacity onPress={handleGuestLogin} style={styles.guestLoginContainer}>
          <Text style={styles.guestLoginText}>Continue without an account</Text>
        </TouchableOpacity>

        <PaperButton
          testID="create-account-button"
          mode="text"
          onPress={() => navigation.navigate('Register')}
          style={styles.button}
        >
          Create Account
        </PaperButton>

        <PaperButton
          testID="forgot-password-button"
          mode="text"
          onPress={() => navigation.navigate('ForgotPassword')}
          style={styles.button}
        >
          Forgot Password?
        </PaperButton>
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
  error: {
    color: 'red',
    marginBottom: theme.spacing.md,
    textAlign: 'center',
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