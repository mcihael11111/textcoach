import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import * as AppleAuthentication from 'expo-apple-authentication';
import { colors, typography, spacing, radii } from '../theme';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/auth';

export function SignInScreen() {
  const { signInWithEmail, signUpWithEmail, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);

  const anyLoading = loading || googleLoading || appleLoading;

  async function handleEmailSubmit() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }

    if (mode === 'signUp') {
      if (password !== confirmPassword) {
        Alert.alert('Password Mismatch', 'Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        Alert.alert('Weak Password', 'Password must be at least 6 characters.');
        return;
      }
      try {
        await signUpWithEmail(email, password);
        Alert.alert('Check Your Email', 'We sent you a confirmation link. Please verify your email, then sign in.');
        setMode('signIn');
        setConfirmPassword('');
      } catch (e: any) {
        Alert.alert('Sign Up Failed', e.message);
      }
    } else {
      try {
        await signInWithEmail(email, password);
      } catch (e: any) {
        Alert.alert('Sign In Failed', e.message);
      }
    }
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    try {
      const redirectUri = makeRedirectUri({ scheme: 'textcoach', path: 'auth/callback' });
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUri,
          skipBrowserRedirect: true,
        },
      });
      if (error) throw error;
      if (data.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
        if (result.type === 'success' && result.url) {
          const url = new URL(result.url);
          const code = url.searchParams.get('code');
          if (code) {
            const { error: sessionError } = await supabase.auth.exchangeCodeForSession(code);
            if (sessionError) throw sessionError;
            // AuthContext's onAuthStateChange listener handles the rest
          }
        }
      }
    } catch (e: any) {
      Alert.alert('Sign In Failed', e.message);
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleAppleSignIn() {
    setAppleLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (credential.identityToken) {
        const { error } = await supabase.auth.signInWithIdToken({
          provider: 'apple',
          token: credential.identityToken,
        });
        if (error) throw error;
        // AuthContext's onAuthStateChange listener handles the rest
      }
    } catch (e: any) {
      if (e.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign In Failed', e.message);
      }
    } finally {
      setAppleLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.logo}>TextCoach</Text>
      <Text style={styles.subtitle}>
        {mode === 'signIn' ? 'Sign in to start coaching' : 'Create your account'}
      </Text>

      <TouchableOpacity
        style={[styles.socialButton, anyLoading && styles.disabled]}
        onPress={handleGoogleSignIn}
        disabled={anyLoading}
      >
        {googleLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text style={styles.socialText}>Continue with Google</Text>
        )}
      </TouchableOpacity>

      {Platform.OS === 'ios' && (
        <TouchableOpacity
          style={[styles.socialButton, styles.appleButton, anyLoading && styles.disabled]}
          onPress={handleAppleSignIn}
          disabled={anyLoading}
        >
          {appleLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={[styles.socialText, { color: 'white' }]}>Continue with Apple</Text>
          )}
        </TouchableOpacity>
      )}

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.textMuted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {mode === 'signUp' && (
        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          placeholderTextColor={colors.textMuted}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
      )}

      <TouchableOpacity
        style={[styles.emailButton, anyLoading && styles.disabled]}
        onPress={handleEmailSubmit}
        disabled={anyLoading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.emailButtonText}>
            {mode === 'signIn' ? 'Sign In' : 'Sign Up'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => {
          setMode(mode === 'signIn' ? 'signUp' : 'signIn');
          setConfirmPassword('');
        }}
      >
        <Text style={styles.toggleText}>
          {mode === 'signIn'
            ? "Don't have an account? Sign Up"
            : 'Already have an account? Sign In'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: 'white', padding: spacing.xl, justifyContent: 'center' },
  logo: { fontSize: 28, fontWeight: typography.fontWeights.bold, color: colors.primary, textAlign: 'center', marginBottom: spacing.xs },
  subtitle: { fontSize: typography.fontSizes.base, color: colors.textMuted, textAlign: 'center', marginBottom: spacing['2xl'] },
  socialButton: { borderWidth: 1, borderColor: colors.primaryMedium, borderRadius: radii.pill, padding: spacing.md, marginBottom: spacing.sm, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  appleButton: { backgroundColor: '#000', borderColor: '#000' },
  socialText: { fontSize: typography.fontSizes.base, fontWeight: typography.fontWeights.medium, color: colors.textDark },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.primaryLowest },
  dividerText: { marginHorizontal: spacing.sm, color: colors.textMuted, fontSize: typography.fontSizes.sm },
  input: { borderWidth: 1, borderColor: colors.primaryMedium, borderRadius: radii.sm, padding: spacing.md, marginBottom: spacing.sm, fontSize: typography.fontSizes.base, color: colors.textDark },
  emailButton: { backgroundColor: colors.primary, borderRadius: radii.pill, padding: spacing.base, alignItems: 'center', marginTop: spacing.sm, minHeight: 48, justifyContent: 'center' },
  emailButtonText: { color: 'white', fontSize: typography.fontSizes.md, fontWeight: typography.fontWeights.medium },
  disabled: { opacity: 0.6 },
  toggleButton: { marginTop: spacing.lg, alignItems: 'center', padding: spacing.md },
  toggleText: { color: colors.primary, fontSize: typography.fontSizes.sm },
});
