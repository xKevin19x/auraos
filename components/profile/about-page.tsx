import { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { SubPageHeader } from './sub-page-header';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface AboutPageProps {
  onBack: () => void;
}

const auraLogo = require('@/assets/aura-logo.png');

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

interface LegalItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}

export function AboutPage({ onBack }: AboutPageProps) {
  const handleTerms = useCallback(() => {
    showAlert('Conditions d\'utilisation', 'Les conditions générales d\'utilisation d\'AURA OS régissent l\'utilisation de nos services. Dernière mise à jour : 1er juin 2026. Consultez la version complète sur aura-os.io/terms');
  }, []);

  const handlePrivacy = useCallback(() => {
    showAlert('Politique de confidentialité', 'Nous protégeons vos données conformément au RGPD. Vos informations ne sont jamais vendues à des tiers. Consultez notre politique complète sur aura-os.io/privacy');
  }, []);

  const handleLicenses = useCallback(() => {
    showAlert('Licences', 'AURA OS utilise des bibliothèques open-source. La liste complète des licences est disponible sur aura-os.io/licenses');
  }, []);

  const handleSocial = useCallback((platform: string) => {
    showAlert(platform, `Suivez-nous sur ${platform} : @auraos_app`);
  }, []);

  const legalItems: LegalItem[] = [
    { id: '1', icon: 'document-text-outline', label: 'Conditions d\'utilisation', onPress: handleTerms },
    { id: '2', icon: 'shield-outline', label: 'Politique de confidentialité', onPress: handlePrivacy },
    { id: '3', icon: 'code-slash-outline', label: 'Licences open-source', onPress: handleLicenses },
  ];

  return (
    <View style={styles.container}>
      <SubPageHeader title="À propos" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* App Info */}
        <View style={styles.appInfo}>
          <Image source={auraLogo} style={styles.logo} contentFit="contain" />
          <Text style={styles.appName}>AURA OS</Text>
          <Text style={styles.appTagline}>{"Votre Cerveau Numérique d'Entreprise"}</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Version 1.0.0</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.descriptionCard}>
          <Text selectable style={styles.descriptionText}>
            {"AURA OS est une plateforme de gestion intelligente conçue pour les PME. Grâce à l'intelligence artificielle, nous automatisons vos processus métier et vous aidons à prendre des décisions éclairées."}
          </Text>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Légal</Text>
          <View style={styles.card}>
            {legalItems.map((item, index) => (
              <View key={item.id}>
                <Pressable style={styles.menuItem} onPress={item.onPress}>
                  <Ionicons name={item.icon} size={20} color={Colors.textSecondary} />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                </Pressable>
                {index < legalItems.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </View>
        </View>

        {/* Social Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Réseaux sociaux</Text>
          <View style={styles.socialRow}>
            <Pressable style={styles.socialButton} onPress={() => handleSocial('LinkedIn')}>
              <Ionicons name="logo-linkedin" size={22} color="#0077B5" />
            </Pressable>
            <Pressable style={styles.socialButton} onPress={() => handleSocial('Twitter')}>
              <Ionicons name="logo-twitter" size={22} color="#1DA1F2" />
            </Pressable>
            <Pressable style={styles.socialButton} onPress={() => handleSocial('Instagram')}>
              <Ionicons name="logo-instagram" size={22} color="#E4405F" />
            </Pressable>
            <Pressable style={styles.socialButton} onPress={() => handleSocial('YouTube')}>
              <Ionicons name="logo-youtube" size={22} color="#FF0000" />
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>AURA OS 2026</Text>
          <Text style={styles.footerText}>Tous droits réservés</Text>
          <Text style={styles.footerLink}>aura-os.io</Text>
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
  appInfo: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xl,
  },
  logo: {
    width: 80,
    height: 80,
  },
  appName: {
    ...Typography.title,
    color: Colors.textPrimary,
  },
  appTagline: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  versionBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  versionText: {
    ...Typography.small,
    color: Colors.textMuted,
    fontFamily: 'Inter_500Medium',
  },
  descriptionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  descriptionText: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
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
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 32,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  socialButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.xl,
  },
  footerText: {
    ...Typography.small,
    color: Colors.textMuted,
  },
  footerLink: {
    ...Typography.captionMedium,
    color: Colors.primaryLight,
    marginTop: Spacing.xs,
  },
});
