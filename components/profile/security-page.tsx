import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Switch,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SubPageHeader } from './sub-page-header';
import { supabase } from '@/lib/supabase';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface SecurityPageProps {
  onBack: () => void;
}

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export function SecurityPage({ onBack }: SecurityPageProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  const handleChangePassword = useCallback(async () => {
    if (!newPassword.trim()) {
      showAlert('Erreur', 'Veuillez entrer un nouveau mot de passe.');
      return;
    }
    if (newPassword.length < 6) {
      showAlert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }

    setIsChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw new Error(error.message);

      showAlert('Succès', 'Votre mot de passe a été modifié avec succès.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors du changement de mot de passe';
      showAlert('Erreur', msg);
    } finally {
      setIsChangingPassword(false);
    }
  }, [newPassword, confirmPassword]);

  const handleBiometricToggle = useCallback((val: boolean) => {
    setBiometricEnabled(val);
    if (val) {
      showAlert('Info', 'L\'authentification biométrique sera activée au prochain lancement.');
    }
  }, []);

  const handleTwoFactorToggle = useCallback((val: boolean) => {
    setTwoFactorEnabled(val);
    showAlert('Info', 'La double authentification sera disponible dans une prochaine mise à jour.');
    setTwoFactorEnabled(false);
  }, []);

  return (
    <View style={styles.container}>
      <SubPageHeader title="Sécurité" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Change password */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Changer le mot de passe</Text>
          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>Mot de passe actuel</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={styles.passwordInput}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Mot de passe actuel"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showCurrentPass}
                />
                <Pressable onPress={() => setShowCurrentPass(!showCurrentPass)} hitSlop={8}>
                  <Ionicons
                    name={showCurrentPass ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={Colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Nouveau mot de passe</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={styles.passwordInput}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Nouveau mot de passe"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={!showNewPass}
                />
                <Pressable onPress={() => setShowNewPass(!showNewPass)} hitSlop={8}>
                  <Ionicons
                    name={showNewPass ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={Colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Confirmer le mot de passe</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirmez le mot de passe"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
              />
            </View>

            <Pressable
              style={[styles.changeButton, isChangingPassword && styles.buttonDisabled]}
              onPress={handleChangePassword}
              disabled={isChangingPassword}
            >
              {isChangingPassword ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text style={styles.changeButtonText}>Modifier le mot de passe</Text>
              )}
            </Pressable>
          </View>
        </View>

        {/* Biometric & 2FA */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Authentification</Text>
          <View style={styles.card}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Ionicons name="finger-print-outline" size={20} color={Colors.textSecondary} />
                <View style={styles.toggleInfo}>
                  <Text style={styles.toggleLabel}>Biométrie</Text>
                  <Text style={styles.toggleDesc}>Face ID / Empreinte digitale</Text>
                </View>
              </View>
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
            <View style={styles.separator} />
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Ionicons name="shield-checkmark-outline" size={20} color={Colors.textSecondary} />
                <View style={styles.toggleInfo}>
                  <Text style={styles.toggleLabel}>Double authentification</Text>
                  <Text style={styles.toggleDesc}>Vérification par SMS ou app</Text>
                </View>
              </View>
              <Switch
                value={twoFactorEnabled}
                onValueChange={handleTwoFactorToggle}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
          </View>
        </View>

        {/* Sessions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sessions actives</Text>
          <View style={styles.card}>
            <View style={styles.sessionRow}>
              <View style={styles.sessionIcon}>
                <Ionicons name="phone-portrait-outline" size={18} color={Colors.success} />
              </View>
              <View style={styles.sessionInfo}>
                <Text style={styles.sessionDevice}>Cet appareil</Text>
                <Text style={styles.sessionDetails}>Session actuelle</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Actif</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.xl,
    paddingBottom: 100,
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.captionMedium,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
  },
  input: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.lg,
    height: 48,
    ...Typography.body,
    color: Colors.textPrimary,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.lg,
    height: 48,
    gap: Spacing.sm,
  },
  passwordInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    height: '100%',
  },
  changeButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  changeButtonText: {
    ...Typography.bodyMedium,
    color: Colors.white,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  toggleInfo: {
    gap: 2,
  },
  toggleLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  toggleDesc: {
    ...Typography.small,
    color: Colors.textMuted,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  sessionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionInfo: {
    flex: 1,
    gap: 2,
  },
  sessionDevice: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  sessionDetails: {
    ...Typography.small,
    color: Colors.textMuted,
  },
  activeBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.successBg,
    borderRadius: BorderRadius.full,
  },
  activeBadgeText: {
    ...Typography.small,
    color: Colors.success,
    fontFamily: 'Inter_500Medium',
  },
});
