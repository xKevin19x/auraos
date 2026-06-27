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
import { Ionicons } from '@expo/vector-icons';
import { SubPageHeader } from './sub-page-header';
import { Avatar } from '@/components/ui/avatar';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

interface PersonalInfoPageProps {
  onBack: () => void;
}

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export function PersonalInfoPage({ onBack }: PersonalInfoPageProps) {
  const { user, session } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      if (!session?.user?.id) {
        setIsLoading(false);
        return;
      }
      try {
        const { data } = await supabase
          .from('profiles')
          .select('name, email, phone')
          .eq('id', session.user.id)
          .single();

        if (data) {
          setName(data.name ?? user?.name ?? '');
          setEmail(data.email ?? user?.email ?? '');
          setPhone(data.phone ?? '');
        }
      } catch {
        // Use local data as fallback
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, [session?.user?.id, user?.name, user?.email]);

  const handleSave = useCallback(async () => {
    if (!session?.user?.id) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: name.trim(),
          phone: phone.trim(),
        })
        .eq('id', session.user.id);

      if (error) throw new Error(error.message);
      showAlert('Succès', 'Vos informations ont été mises à jour.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de la sauvegarde';
      showAlert('Erreur', msg);
    } finally {
      setIsSaving(false);
    }
  }, [session?.user?.id, name, phone]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <SubPageHeader title="Informations personnelles" onBack={onBack} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SubPageHeader title="Informations personnelles" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <Avatar name={name || 'U'} size={80} />
          <Pressable style={styles.changePhotoButton}>
            <Ionicons name="camera-outline" size={16} color={Colors.primaryLight} />
            <Text style={styles.changePhotoText}>Changer la photo</Text>
          </Pressable>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Nom complet</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Votre nom"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <View style={[styles.inputWrapper, styles.inputDisabled]}>
              <Text style={styles.inputDisabledText}>{email}</Text>
              <Ionicons name="lock-closed-outline" size={14} color={Colors.textMuted} />
            </View>
            <Text style={styles.hint}>{"L'email ne peut pas être modifié"}</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Téléphone</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="+33 6 12 34 56 78"
              placeholderTextColor={Colors.textMuted}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Save Button */}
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
  avatarSection: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  changePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.accentGlow,
  },
  changePhotoText: {
    ...Typography.captionMedium,
    color: Colors.primaryLight,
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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.lg,
    height: 52,
  },
  inputDisabled: {
    backgroundColor: Colors.surfaceElevated,
    opacity: 0.7,
  },
  inputDisabledText: {
    ...Typography.body,
    color: Colors.textSecondary,
    flex: 1,
  },
  hint: {
    ...Typography.small,
    color: Colors.textMuted,
    marginLeft: Spacing.xs,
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
