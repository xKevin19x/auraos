import { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { PersonalInfoPage } from '@/components/profile/personal-info-page';
import { CompanyInfoPage } from '@/components/profile/company-info-page';
import { PreferencesPage } from '@/components/profile/preferences-page';
import { SecurityPage } from '@/components/profile/security-page';
import { SubscriptionPage } from '@/components/profile/subscription-page';
import { HelpSupportPage } from '@/components/profile/help-support-page';
import { AboutPage } from '@/components/profile/about-page';
import { useAuthStore } from '@/store/authStore';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

type SubPage =
  | 'personal-info'
  | 'company-info'
  | 'preferences'
  | 'security'
  | 'subscription'
  | 'help-support'
  | 'about'
  | null;

interface MenuItem {
  id: SubPage;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
}

const settingsItems: MenuItem[] = [
  { id: 'personal-info', icon: 'person-outline', label: 'Informations personnelles' },
  { id: 'company-info', icon: 'business-outline', label: 'Informations entreprise' },
  { id: 'preferences', icon: 'settings-outline', label: 'Préférences' },
  { id: 'security', icon: 'shield-checkmark-outline', label: 'Sécurité' },
  { id: 'subscription', icon: 'diamond-outline', label: 'Abonnement / Plan' },
];

const supportItems: MenuItem[] = [
  { id: 'help-support', icon: 'help-circle-outline', label: 'Aide & Support' },
  { id: 'about', icon: 'information-circle-outline', label: 'À propos' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [currentSubPage, setCurrentSubPage] = useState<SubPage>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setShowLogoutModal(false);
      router.replace('/(auth)/login');
    } catch {
      setShowLogoutModal(false);
      router.replace('/(auth)/login');
    } finally {
      setIsLoggingOut(false);
    }
  }, [logout, router]);

  const handleBack = useCallback(() => {
    setCurrentSubPage(null);
  }, []);

  const handleNavigate = useCallback((page: SubPage) => {
    setCurrentSubPage(page);
  }, []);

  // Render sub-pages
  if (currentSubPage === 'personal-info') {
    return <PersonalInfoPage onBack={handleBack} />;
  }
  if (currentSubPage === 'company-info') {
    return <CompanyInfoPage onBack={handleBack} />;
  }
  if (currentSubPage === 'preferences') {
    return <PreferencesPage onBack={handleBack} />;
  }
  if (currentSubPage === 'security') {
    return <SecurityPage onBack={handleBack} />;
  }
  if (currentSubPage === 'subscription') {
    return <SubscriptionPage onBack={handleBack} />;
  }
  if (currentSubPage === 'help-support') {
    return <HelpSupportPage onBack={handleBack} />;
  }
  if (currentSubPage === 'about') {
    return <AboutPage onBack={handleBack} />;
  }

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + 100 },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profil</Text>
        </View>

        {/* User card */}
        <Card variant="elevated">
          <Pressable style={styles.userSection} onPress={() => handleNavigate('personal-info')}>
            <Avatar name={user?.name ?? 'Utilisateur'} size={56} />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name ?? 'Utilisateur'}</Text>
              <Text style={styles.userEmail}>{user?.email ?? 'email@exemple.com'}</Text>
              <Text style={styles.userCompany}>{user?.company ?? 'Entreprise'}</Text>
            </View>
            <View style={styles.editButton}>
              <Ionicons name="chevron-forward" size={16} color={Colors.primaryLight} />
            </View>
          </Pressable>
        </Card>

        {/* Plan info */}
        <Pressable onPress={() => handleNavigate('subscription')}>
          <Card style={styles.planCard}>
            <View style={styles.planContent}>
              <View style={styles.planLeft}>
                <Ionicons name="diamond-outline" size={20} color={Colors.primaryLight} />
                <View>
                  <Text style={styles.planTitle}>Plan Pro</Text>
                  <Text style={styles.planDesc}>5 agents actifs inclus</Text>
                </View>
              </View>
              <View style={styles.upgradeButton}>
                <Text style={styles.upgradeText}>Gérer</Text>
              </View>
            </View>
          </Card>
        </Pressable>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Paramètres</Text>
          <Card>
            {settingsItems.map((item, index) => (
              <View key={item.id}>
                <Pressable style={styles.menuItem} onPress={() => handleNavigate(item.id)}>
                  <Ionicons name={item.icon} size={20} color={Colors.textSecondary} />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <View style={styles.menuRight}>
                    {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
                    <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                  </View>
                </Pressable>
                {index < settingsItems.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </Card>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <Card>
            {supportItems.map((item, index) => (
              <View key={item.id}>
                <Pressable style={styles.menuItem} onPress={() => handleNavigate(item.id)}>
                  <Ionicons name={item.icon} size={20} color={Colors.textSecondary} />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                </Pressable>
                {index < supportItems.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </Card>
        </View>

        {/* Logout */}
        <Pressable style={styles.logoutButton} onPress={() => setShowLogoutModal(true)}>
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </Pressable>

        {/* Version */}
        <Text style={styles.version}>AURA OS v1.0.0</Text>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrapper}>
              <Ionicons name="log-out-outline" size={28} color={Colors.error} />
            </View>
            <Text style={styles.modalTitle}>Se déconnecter</Text>
            <Text style={styles.modalMessage}>
              Êtes-vous sûr de vouloir vous déconnecter de votre compte AURA OS ?
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancelButton}
                onPress={() => setShowLogoutModal(false)}
                disabled={isLoggingOut}
              >
                <Text style={styles.modalCancelText}>Annuler</Text>
              </Pressable>
              <Pressable
                style={[styles.modalConfirmButton, isLoggingOut && styles.buttonDisabled]}
                onPress={handleLogout}
                disabled={isLoggingOut}
              >
                <Text style={styles.modalConfirmText}>
                  {isLoggingOut ? 'Déconnexion...' : 'Confirmer'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xl,
  },
  header: {
    gap: Spacing.xs,
  },
  title: {
    ...Typography.title,
    color: Colors.textPrimary,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  userEmail: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  userCompany: {
    ...Typography.small,
    color: Colors.textMuted,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planCard: {
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.accentGlow,
  },
  planContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  planTitle: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  planDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  upgradeButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
  },
  upgradeText: {
    ...Typography.captionMedium,
    color: Colors.white,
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
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    minHeight: 48,
  },
  menuLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  menuValue: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 32,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.errorBg,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    minHeight: 52,
  },
  logoutText: {
    ...Typography.bodyMedium,
    color: Colors.error,
  },
  version: {
    ...Typography.small,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing['2xl'],
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    gap: Spacing.md,
  },
  modalIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
  },
  modalMessage: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    width: '100%',
  },
  modalCancelButton: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
  },
  modalConfirmButton: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    ...Typography.bodyMedium,
    color: Colors.white,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
