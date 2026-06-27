import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SubPageHeader } from './sub-page-header';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface HelpSupportPageProps {
  onBack: () => void;
}

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const faqItems: FaqItem[] = [
  {
    id: '1',
    question: 'Comment ajouter un nouvel agent IA ?',
    answer: 'Rendez-vous dans l\'onglet "Exploitations" et utilisez le bouton "Ajouter un agent". Vous pourrez choisir parmi nos agents spécialisés selon votre secteur d\'activité.',
  },
  {
    id: '2',
    question: 'Comment modifier mon abonnement ?',
    answer: 'Allez dans Profil > Abonnement pour voir les plans disponibles et changer votre forfait. Les changements prennent effet immédiatement.',
  },
  {
    id: '3',
    question: 'Mes données sont-elles sécurisées ?',
    answer: 'Oui, toutes vos données sont chiffrées en transit et au repos. Nous utilisons des infrastructures certifiées et conformes au RGPD.',
  },
  {
    id: '4',
    question: 'Comment contacter le support ?',
    answer: 'Utilisez le formulaire ci-dessous ou envoyez un email à support@aura-os.io. Notre équipe répond sous 24h en jours ouvrés.',
  },
  {
    id: '5',
    question: 'Puis-je exporter mes données ?',
    answer: 'Oui, vous pouvez exporter vos données depuis Profil > Paramètres > Exporter les données. Les exports sont disponibles en format CSV et JSON.',
  },
];

export function HelpSupportPage({ onBack }: HelpSupportPageProps) {
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleToggleFaq = useCallback((id: string) => {
    setExpandedFaq((prev) => (prev === id ? null : id));
  }, []);

  const handleSendContact = useCallback(async () => {
    if (!contactSubject.trim() || !contactMessage.trim()) {
      showAlert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }
    setIsSending(true);
    // Simulate sending
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSending(false);
    showAlert('Message envoyé', 'Notre équipe vous répondra sous 24h.');
    setContactSubject('');
    setContactMessage('');
  }, [contactSubject, contactMessage]);

  const handleBugReport = useCallback(() => {
    showAlert('Signaler un bug', 'Envoyez un email détaillé à bugs@aura-os.io avec une capture d\'écran si possible.');
  }, []);

  const handleDocumentation = useCallback(() => {
    showAlert('Documentation', 'La documentation complète est disponible sur docs.aura-os.io');
  }, []);

  return (
    <View style={styles.container}>
      <SubPageHeader title="Aide & Support" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Pressable style={styles.quickAction} onPress={handleDocumentation}>
            <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(6, 182, 212, 0.1)' }]}>
              <Ionicons name="book-outline" size={20} color="#06B6D4" />
            </View>
            <Text style={styles.quickActionText}>Documentation</Text>
          </Pressable>
          <Pressable style={styles.quickAction} onPress={handleBugReport}>
            <View style={[styles.quickActionIcon, { backgroundColor: Colors.errorBg }]}>
              <Ionicons name="bug-outline" size={20} color={Colors.error} />
            </View>
            <Text style={styles.quickActionText}>Signaler un bug</Text>
          </Pressable>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Questions fréquentes</Text>
          <View style={styles.faqContainer}>
            {faqItems.map((item) => (
              <View key={item.id}>
                <Pressable
                  style={styles.faqQuestion}
                  onPress={() => handleToggleFaq(item.id)}
                >
                  <Text style={styles.faqQuestionText}>{item.question}</Text>
                  <Ionicons
                    name={expandedFaq === item.id ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={Colors.textMuted}
                  />
                </Pressable>
                {expandedFaq === item.id && (
                  <View style={styles.faqAnswer}>
                    <Text selectable style={styles.faqAnswerText}>{item.answer}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Contact Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contacter le support</Text>
          <View style={styles.contactCard}>
            <View style={styles.field}>
              <Text style={styles.label}>Sujet</Text>
              <TextInput
                style={styles.input}
                value={contactSubject}
                onChangeText={setContactSubject}
                placeholder="Objet de votre demande"
                placeholderTextColor={Colors.textMuted}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Message</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={contactMessage}
                onChangeText={setContactMessage}
                placeholder="Décrivez votre problème ou question..."
                placeholderTextColor={Colors.textMuted}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
            </View>
            <Pressable
              style={[styles.sendButton, isSending && styles.sendButtonDisabled]}
              onPress={handleSendContact}
              disabled={isSending}
            >
              {isSending ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <>
                  <Ionicons name="send-outline" size={16} color={Colors.white} />
                  <Text style={styles.sendButtonText}>Envoyer</Text>
                </>
              )}
            </Pressable>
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
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  quickAction: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    ...Typography.captionMedium,
    color: Colors.textPrimary,
    textAlign: 'center',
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
  faqContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  faqQuestionText: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    flex: 1,
  },
  faqAnswer: {
    padding: Spacing.lg,
    paddingTop: 0,
    backgroundColor: Colors.surfaceElevated,
  },
  faqAnswerText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  contactCard: {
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
  textArea: {
    height: 120,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  sendButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    ...Typography.bodyMedium,
    color: Colors.white,
  },
});
