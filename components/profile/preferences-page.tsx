import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  Pressable,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SubPageHeader } from './sub-page-header';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface PreferencesPageProps {
  onBack: () => void;
}

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

const languages = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
];

const currencies = [
  { code: 'EUR', label: 'Euro (EUR)', symbol: '€' },
  { code: 'USD', label: 'Dollar (USD)', symbol: '$' },
  { code: 'XOF', label: 'CFA (XOF)', symbol: 'CFA' },
];

export function PreferencesPage({ onBack }: PreferencesPageProps) {
  const [darkMode, setDarkMode] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(false);
  const [selectedLang, setSelectedLang] = useState('fr');
  const [selectedCurrency, setSelectedCurrency] = useState('EUR');

  const handleThemeToggle = useCallback((val: boolean) => {
    setDarkMode(val);
    if (!val) {
      showAlert('Info', 'Le mode clair sera disponible dans une prochaine mise à jour. Le thème sombre reste actif.');
      setDarkMode(true);
    }
  }, []);

  const handleSave = useCallback(() => {
    showAlert('Succès', 'Vos préférences ont été enregistrées.');
  }, []);

  return (
    <View style={styles.container}>
      <SubPageHeader title="Préférences" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Appearance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Apparence</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name="moon-outline" size={20} color={Colors.textSecondary} />
                <Text style={styles.rowLabel}>Mode sombre</Text>
              </View>
              <Switch
                value={darkMode}
                onValueChange={handleThemeToggle}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
          </View>
        </View>

        {/* Language */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Langue</Text>
          <View style={styles.card}>
            {languages.map((lang) => (
              <Pressable
                key={lang.code}
                style={styles.optionRow}
                onPress={() => setSelectedLang(lang.code)}
              >
                <Text style={styles.optionLabel}>{lang.label}</Text>
                {selectedLang === lang.code && (
                  <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name="notifications-outline" size={20} color={Colors.textSecondary} />
                <Text style={styles.rowLabel}>Notifications push</Text>
              </View>
              <Switch
                value={pushNotifs}
                onValueChange={setPushNotifs}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
            <View style={styles.separator} />
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name="mail-outline" size={20} color={Colors.textSecondary} />
                <Text style={styles.rowLabel}>Notifications par email</Text>
              </View>
              <Switch
                value={emailNotifs}
                onValueChange={setEmailNotifs}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
          </View>
        </View>

        {/* Currency */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Devise</Text>
          <View style={styles.card}>
            {currencies.map((curr) => (
              <Pressable
                key={curr.code}
                style={styles.optionRow}
                onPress={() => setSelectedCurrency(curr.code)}
              >
                <View style={styles.currencyRow}>
                  <Text style={styles.currencySymbol}>{curr.symbol}</Text>
                  <Text style={styles.optionLabel}>{curr.label}</Text>
                </View>
                {selectedCurrency === curr.code && (
                  <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Enregistrer les préférences</Text>
        </Pressable>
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
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  rowLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingVertical: Spacing.sm,
  },
  optionLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  currencySymbol: {
    ...Typography.bodyMedium,
    color: Colors.primaryLight,
    width: 36,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    ...Typography.bodyMedium,
    color: Colors.white,
  },
});
