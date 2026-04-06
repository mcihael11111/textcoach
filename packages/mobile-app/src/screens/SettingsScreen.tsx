import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Switch, StyleSheet, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, radii } from '../theme';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import { TextCoachOverlay } from '../native/TextCoachOverlay';

export function SettingsScreen({ navigation }: any) {
  const { userId, email, signOut } = useAuth();
  const [plan, setPlan] = useState('free');
  const [overlayEnabled, setOverlayEnabled] = useState(false);
  const [accessibilityEnabled, setAccessibilityEnabled] = useState(false);
  const [overlayPermission, setOverlayPermission] = useState(false);

  useEffect(() => {
    if (userId) {
      api.getPlan(userId).then((r) => setPlan(r.plan || 'free')).catch(() => {});
      TextCoachOverlay.setUserId(userId);
    }
  }, [userId]);

  // Re-check permissions when screen is focused (user may return from Settings)
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'android') {
        checkPermissions();
      }
    }, [])
  );

  async function checkPermissions() {
    const [accessibility, overlay] = await Promise.all([
      TextCoachOverlay.isAccessibilityEnabled(),
      TextCoachOverlay.isOverlayPermissionGranted(),
    ]);
    setAccessibilityEnabled(accessibility);
    setOverlayPermission(overlay);
    setOverlayEnabled(accessibility && overlay);
  }

  function handleOverlayToggle(value: boolean) {
    if (value) {
      if (!overlayPermission) {
        TextCoachOverlay.requestOverlayPermission();
        return;
      }
      if (!accessibilityEnabled) {
        TextCoachOverlay.openAccessibilitySettings();
        return;
      }
      TextCoachOverlay.startOverlayService();
      setOverlayEnabled(true);
    } else {
      TextCoachOverlay.stopOverlayService();
      setOverlayEnabled(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{email || 'Not signed in'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Plan</Text>
        <Text style={styles.value}>{plan.charAt(0).toUpperCase() + plan.slice(1)}</Text>
      </View>

      {Platform.OS === 'android' && (
        <>
          <Text style={styles.sectionTitle}>Floating Coach</Text>

          <View style={[styles.card, styles.toggleCard]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.value}>Floating Icon</Text>
              <Text style={styles.label}>Show TextCoach icon over messaging apps</Text>
            </View>
            <Switch
              value={overlayEnabled}
              onValueChange={handleOverlayToggle}
              trackColor={{ false: colors.primaryMedium, true: colors.primary }}
              thumbColor="white"
            />
          </View>

          <View style={[styles.card, styles.statusCard]}>
            <View style={styles.statusRow}>
              <Text style={styles.label}>Overlay Permission</Text>
              <Text style={[styles.statusBadge, overlayPermission && styles.statusOk]}>
                {overlayPermission ? 'Granted' : 'Required'}
              </Text>
            </View>
            {!overlayPermission && (
              <TouchableOpacity onPress={() => TextCoachOverlay.requestOverlayPermission()}>
                <Text style={styles.linkText}>Grant Permission</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={[styles.card, styles.statusCard]}>
            <View style={styles.statusRow}>
              <Text style={styles.label}>Accessibility Service</Text>
              <Text style={[styles.statusBadge, accessibilityEnabled && styles.statusOk]}>
                {accessibilityEnabled ? 'Enabled' : 'Required'}
              </Text>
            </View>
            {!accessibilityEnabled && (
              <TouchableOpacity onPress={() => TextCoachOverlay.openAccessibilitySettings()}>
                <Text style={styles.linkText}>Enable in Settings</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Supported Apps</Text>
            <Text style={styles.value}>WhatsApp, SMS, Messenger, Instagram, Telegram, Slack, Discord, Signal</Text>
          </View>
        </>
      )}

      <TouchableOpacity
        style={styles.upgradeBtn}
        onPress={() => navigation?.navigate('Upgrade')}
      >
        <Text style={styles.upgradeBtnText}>Upgrade Plan</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.signOutBtn} onPress={signOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>TextCoach v2.0.0</Text>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white', padding: spacing.xl, paddingTop: 60 },
  title: { fontSize: typography.fontSizes.xl, fontWeight: typography.fontWeights.semibold, color: colors.textDark, marginBottom: spacing.lg },
  sectionTitle: { fontSize: typography.fontSizes.md, fontWeight: typography.fontWeights.semibold, color: colors.textDark, marginTop: spacing.lg, marginBottom: spacing.sm },
  card: { backgroundColor: colors.primaryLowest, borderRadius: radii.sm, padding: spacing.base, marginBottom: spacing.sm },
  toggleCard: { flexDirection: 'row', alignItems: 'center' },
  statusCard: {},
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusBadge: { fontSize: typography.fontSizes.xs, color: colors.error, fontWeight: typography.fontWeights.medium },
  statusOk: { color: '#22c55e' },
  linkText: { color: colors.primary, fontSize: typography.fontSizes.sm, fontWeight: typography.fontWeights.medium, marginTop: spacing.xs },
  label: { fontSize: typography.fontSizes.sm, color: colors.textMuted, marginBottom: 2 },
  value: { fontSize: typography.fontSizes.base, color: colors.textDark, fontWeight: typography.fontWeights.medium },
  upgradeBtn: { backgroundColor: colors.primary, borderRadius: radii.pill, padding: spacing.md, alignItems: 'center', marginTop: spacing.lg },
  upgradeBtnText: { color: 'white', fontWeight: typography.fontWeights.medium, fontSize: typography.fontSizes.base },
  signOutBtn: { borderWidth: 1, borderColor: colors.primaryMedium, borderRadius: radii.pill, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  signOutText: { color: colors.textMuted, fontWeight: typography.fontWeights.medium },
  version: { textAlign: 'center', color: colors.textMuted, fontSize: typography.fontSizes.xs, marginTop: spacing['2xl'] },
});
