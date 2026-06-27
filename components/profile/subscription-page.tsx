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
import { SubPageHeader } from './sub-page-header';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface SubscriptionPageProps {
  onBack: () => void;
}

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

interface PlanOption {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  current: boolean;
  popular: boolean;
}

const plans: PlanOption[] = [
  {
    id: 'free',
    name: 'Starter',
    price: '0',
    period: '/mois',
    features: ['2 agents IA', '100 requêtes/mois', 'Tableau de bord basique'],
    current: false,
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '29',
    period: '/mois',
    features: ['5 agents IA', 'Requêtes illimitées', 'Rapports avancés', 'Support prioritaire'],
    current: true,
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '99',
    period: '/mois',
    features: ['Agents illimités', 'API dédiée', 'SLA garanti', 'Account manager', 'Intégrations sur mesure'],
    current: false,
    popular: false,
  },
];

const billingHistory = [
  { id: '1', date: '27 juin 2026', amount: '29,00 €', status: 'Payé' },
  { id: '2', date: '27 mai 2026', amount: '29,00 €', status: 'Payé' },
  { id: '3', date: '27 avril 2026', amount: '29,00 €', status: 'Payé' },
];

export function SubscriptionPage({ onBack }: SubscriptionPageProps) {
  const handleUpgrade = useCallback((planId: string) => {
    if (planId === 'pro') return;
    showAlert('Info', `Le changement de plan vers ${plans.find(p => p.id === planId)?.name} sera disponible prochainement.`);
  }, []);

  const handleManagePayment = useCallback(() => {
    showAlert('Méthode de paiement', 'La gestion des méthodes de paiement sera disponible prochainement.');
  }, []);

  return (
    <View style={styles.container}>
      <SubPageHeader title="Abonnement" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Current Plan */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plan actuel</Text>
          <View style={styles.currentPlanCard}>
            <View style={styles.currentPlanHeader}>
              <Ionicons name="diamond" size={24} color={Colors.primaryLight} />
              <View style={styles.currentPlanInfo}>
                <Text style={styles.currentPlanName}>Plan Pro</Text>
                <Text style={styles.currentPlanPrice}>29€/mois</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Actif</Text>
              </View>
            </View>
            <Text style={styles.renewalText}>Prochain renouvellement : 27 juillet 2026</Text>
          </View>
        </View>

        {/* Plans */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plans disponibles</Text>
          <View style={styles.plansContainer}>
            {plans.map((plan) => (
              <View
                key={plan.id}
                style={[
                  styles.planCard,
                  plan.current && styles.planCardCurrent,
                  plan.popular && styles.planCardPopular,
                ]}
              >
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularBadgeText}>Populaire</Text>
                  </View>
                )}
                <Text style={styles.planName}>{plan.name}</Text>
                <View style={styles.planPriceRow}>
                  <Text style={styles.planPrice}>{plan.price}€</Text>
                  <Text style={styles.planPeriod}>{plan.period}</Text>
                </View>
                <View style={styles.planFeatures}>
                  {plan.features.map((feature, idx) => (
                    <View key={idx} style={styles.featureRow}>
                      <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>
                <Pressable
                  style={[styles.planButton, plan.current && styles.planButtonCurrent]}
                  onPress={() => handleUpgrade(plan.id)}
                  disabled={plan.current}
                >
                  <Text style={[styles.planButtonText, plan.current && styles.planButtonTextCurrent]}>
                    {plan.current ? 'Plan actuel' : 'Choisir'}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        {/* Billing History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historique de facturation</Text>
          <View style={styles.historyCard}>
            {billingHistory.map((item, index) => (
              <View key={item.id}>
                <View style={styles.historyRow}>
                  <Text style={styles.historyDate}>{item.date}</Text>
                  <Text style={styles.historyAmount}>{item.amount}</Text>
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidBadgeText}>{item.status}</Text>
                  </View>
                </View>
                {index < billingHistory.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Méthode de paiement</Text>
          <Pressable style={styles.paymentCard} onPress={handleManagePayment}>
            <Ionicons name="card-outline" size={20} color={Colors.textSecondary} />
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Visa •••• 4242</Text>
              <Text style={styles.paymentExpiry}>Expire 12/2028</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </Pressable>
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
  currentPlanCard: {
    backgroundColor: Colors.accentGlow,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.primary,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  currentPlanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  currentPlanInfo: {
    flex: 1,
    gap: 2,
  },
  currentPlanName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  currentPlanPrice: {
    ...Typography.caption,
    color: Colors.primaryLight,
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
  renewalText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  plansContainer: {
    gap: Spacing.md,
  },
  planCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  planCardCurrent: {
    borderColor: Colors.primary,
  },
  planCardPopular: {
    backgroundColor: Colors.surfaceElevated,
  },
  popularBadge: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  popularBadgeText: {
    ...Typography.small,
    color: Colors.white,
    fontFamily: 'Inter_500Medium',
  },
  planName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  planPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
  },
  planPrice: {
    ...Typography.title,
    color: Colors.textPrimary,
  },
  planPeriod: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  planFeatures: {
    gap: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  planButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  planButtonCurrent: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  planButtonText: {
    ...Typography.captionMedium,
    color: Colors.white,
  },
  planButtonTextCurrent: {
    color: Colors.textMuted,
  },
  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  historyDate: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  historyAmount: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  paidBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    backgroundColor: Colors.successBg,
    borderRadius: BorderRadius.full,
  },
  paidBadgeText: {
    ...Typography.small,
    color: Colors.success,
    fontFamily: 'Inter_500Medium',
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  paymentInfo: {
    flex: 1,
    gap: 2,
  },
  paymentTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  paymentExpiry: {
    ...Typography.small,
    color: Colors.textMuted,
  },
});
