import { useCallback } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { useAuthStore } from '@/store/authStore';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface MenuItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  destructive?: boolean;
}

const settingsItems: MenuItem[] = [
  { id: '1', icon: 'business-outline', label: 'Entreprise', value: 'Ma PME' },
  { id: '2', icon: 'notifications-outline', label: 'Notifications' },
  { id: '3', icon: 'shield-checkmark-outline', label: 'Sécurité' },
  { id: '4', icon: 'language-outline', label: 'Langue', value: 'Français' },
  { id: '5', icon: 'moon-outline', label: 'Apparence', value: 'Sombre' },
];

const supportItems: MenuItem[] = [
  { id: '6', icon: 'help-circle-outline', label: 'Centre d\'aide' },
  { id: '7', icon: 'chatbubbles-outline', label: 'Contacter le support' },
  { id: '8', icon: 'document-text-outline', label: 'Conditions d\'utilisation' },
];

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      router.replace('/(auth)/login');
    } catch {
      // Force navigation even if signOut network call fails
      router.replace('/(auth)/login');
    }
  }, [logout, router]);

  const handleEditProfile = useCallback(() => {
    showAlert('Modifier le profil', 'L\'éditeur de profil sera disponible dans une prochaine mise à jour.');
  }, []);

  const handleUpgrade = useCallback(() => {
    showAlert('Upgrade Plan', 'Les plans premium seront disponibles prochainement. Vous serez notifié de leur disponibilité.');
  }, []);

  const handleSettingPress = useCallback((_id: string, label: string) => {
    showAlert(label, `Le paramètre "${label}" sera configurable dans une prochaine mise à jour.`);
  }, []);

  const handleSupportPress = useCallback((label: string) => {
    showAlert(label, 'Notre équipe support vous répondra sous 24h. Contactez-nous à support@aura-os.io');
  }, []);

  return (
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
        <View style={styles.userSection}>
          <Avatar name={user?.name ?? 'Utilisateur'} size={56} />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name ?? 'Utilisateur'}</Text>
            <Text style={styles.userEmail}>{user?.email ?? 'email@exemple.com'}</Text>
            <Text style={styles.userCompany}>{user?.company ?? 'Entreprise'}</Text>
          </View>
          <Pressable style={styles.editButton} onPress={handleEditProfile}>
            <Ionicons name="pencil-outline" size={16} color={Colors.primaryLight} />
          </Pressable>
        </View>
      </Card>

      {/* Plan info */}
      <Card style={styles.planCard}>
        <View style={styles.planContent}>
          <View style={styles.planLeft}>
            <Ionicons name="diamond-outline" size={20} color={Colors.primaryLight} />
            <View>
              <Text style={styles.planTitle}>Plan Pro</Text>
              <Text style={styles.planDesc}>5 agents actifs inclus</Text>
            </View>
          </View>
          <Pressable style={styles.upgradeButton} onPress={handleUpgrade}>
            <Text style={styles.upgradeText}>Upgrade</Text>
          </Pressable>
        </View>
      </Card>

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Paramètres</Text>
        <Card>
          {settingsItems.map((item, index) => (
            <View key={item.id}>
              <Pressable style={styles.menuItem} onPress={() => handleSettingPress(item.id, item.label)}>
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
              <Pressable style={styles.menuItem} onPress={() => handleSupportPress(item.label)}>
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
      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={Colors.error} />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </Pressable>

      {/* Version */}
      <Text style={styles.version}>AURA OS v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
});
