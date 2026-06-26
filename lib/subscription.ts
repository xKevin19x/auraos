import { supabase } from './supabase';

export type SubscriptionStatus = 'free' | 'trial' | 'pro' | 'enterprise' | 'expired';

export interface SubscriptionInfo {
  status: SubscriptionStatus;
  provider: string | null;
  externalId: string | null;
}

/**
 * Links a subscription provider (Adapty) user ID to the Supabase profile.
 * Call this after Adapty identifies the user to keep subscription state in sync.
 */
export async function linkSubscriptionProvider(
  userId: string,
  provider: string,
  externalId: string
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({
      subscription_provider: provider,
      subscription_external_id: externalId,
    })
    .eq('id', userId);

  if (error) {
    throw new Error(`Failed to link subscription provider: ${error.message}`);
  }
}

/**
 * Updates the subscription status on the user's profile.
 * Typically called after verifying with Adapty webhook or client SDK.
 */
export async function updateSubscriptionStatus(
  userId: string,
  status: SubscriptionStatus
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ subscription_status: status })
    .eq('id', userId);

  if (error) {
    throw new Error(`Failed to update subscription status: ${error.message}`);
  }
}

/**
 * Fetches the current subscription info for a user.
 */
export async function getSubscriptionInfo(userId: string): Promise<SubscriptionInfo> {
  const { data, error } = await supabase
    .from('profiles')
    .select('subscription_status, subscription_provider, subscription_external_id')
    .eq('id', userId)
    .single();

  if (error) {
    throw new Error(`Failed to fetch subscription info: ${error.message}`);
  }

  return {
    status: (data?.subscription_status as SubscriptionStatus) ?? 'free',
    provider: data?.subscription_provider ?? null,
    externalId: data?.subscription_external_id ?? null,
  };
}
