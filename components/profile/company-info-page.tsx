import { useState, useCallback, useEffect } from 'react';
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
import { SubPageHeader } from './sub-page-header';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface CompanyInfoPageProps {
  onBack: () => void;
}

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export function CompanyInfoPage({ onBack }: CompanyInfoPageProps) {
  const { user, session } = useAuthStore();
  const [companyName, setCompanyName] = useState(user?.company ?? '');
  const [industry, setIndustry] = useState('');
  const [size, setSize] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!session?.user?.id) {
        setIsLoading(false);
        return;
      }
      try {
        const { data } = await supabase
          .from('profiles')
          .select('company, business_profile')
          .eq('id', session.user.id)
          .single();

        if (data) {
          setCompanyName(data.company ?? user?.company ?? '');
          const profile = data.business_profile as Record<string, string> | null;
          if (profile) {
            setIndustry(profile.domain ?? '');
            setSize(profile.company_size ?? '');
          }
        }
      } catch {
        // Use fallback
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [session?.user?.id, user?.company]);

  const handleSave = useCallback(async () => {
    if (!session?.user?.id) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          company: companyName.trim(),
          company_industry: industry.trim(),
          company_size: size.trim(),
          company_address: address.trim(),
          company_description: description.trim(),
        })
        .eq('id', session.user.id);

      if (error) throw new Error(error.message);
      showAlert('Succès', 'Les informations entreprise ont été mises à jour.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la sauvegarde';
      showAlert('Erreur', msg);
    } finally {
      setIsSaving(false);
    }
  }, [session?.user?.id, companyName, industry, size, address, description]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <SubPageHeader title="Informations entreprise" onBack={onBack} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SubPageHeader title="Informations entreprise" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>{"Nom de l'entreprise"}</Text>
            <TextInput
              style={styles.input}
              value={companyName}
              onChangeText={setCompanyName}
              placeholder="Ma PME"
              placeholderTextColor={Colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>{"Secteur d'activité"}</Text>
            <TextInput
              style={styles.input}
              value={industry}
              onChangeText={setIndustry}
              placeholder="Agriculture, Technologie, Commerce..."
              placeholderTextColor={Colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>{"Taille de l'entreprise"}</Text>
            <TextInput
              style={styles.input}
              value={size}
              onChangeText={setSize}
              placeholder="1-10, 11-50, 51-200..."
              placeholderTextColor={Colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Adresse</Text>
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Adresse de l'entreprise"
              placeholderTextColor={Colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Décrivez votre activité..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        <Pressable
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text style={styles.saveButtonText}>Enregistrer</Text>
          )}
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing['2xl'],
    paddingBottom: 100,
  },
  form: {
    gap: Spacing.xl,
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.lg,
    height: 52,
    ...Typography.body,
    color: Colors.textPrimary,
  },
  textArea: {
    height: 120,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    ...Typography.bodyMedium,
    color: Colors.white,
  },
});
