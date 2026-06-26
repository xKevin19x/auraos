import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/lib/theme';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[tabStyles.container, { paddingBottom: insets.bottom }]}>
      {/* Floating AURA Chat Button (rendered above the bar) */}
      <View style={tabStyles.floatingButtonWrapper}>
        <Pressable
          onPress={() => navigation.navigate('chat')}
          style={tabStyles.floatingButton}
        >
          <View style={tabStyles.floatingButtonRing}>
            <View style={tabStyles.floatingButtonInner}>
              <Ionicons name="chatbubble-ellipses" size={24} color="#FFFFFF" />
            </View>
          </View>
        </Pressable>
      </View>

      <View style={tabStyles.tabRow}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          // Center chat tab - render spacer for the floating button
          if (route.name === 'chat') {
            return (
              <View key={route.key} style={tabStyles.centerTab}>
                <Pressable onPress={onPress} style={tabStyles.centerTabPress}>
                  <View style={tabStyles.auraLabelRow}>
                    <Ionicons name="leaf" size={10} color={Colors.textMuted} />
                    <Text style={[
                      tabStyles.tabLabel,
                      isFocused && tabStyles.tabLabelActive,
                    ]}>AURA Chat</Text>
                  </View>
                </Pressable>
              </View>
            );
          }

          const tabConfig = getTabConfig(route.name, isFocused);

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={tabStyles.tabItem}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
            >
              <View style={tabStyles.iconWrapper}>
                <Ionicons
                  name={tabConfig.icon}
                  size={22}
                  color={tabConfig.color}
                />
                {tabConfig.badge ? (
                  <View style={tabStyles.badge}>
                    <Text style={tabStyles.badgeText}>{tabConfig.badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[
                tabStyles.tabLabel,
                isFocused && tabStyles.tabLabelActive,
                isFocused && { color: tabConfig.color },
              ]}>{tabConfig.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function getTabConfig(routeName: string, isFocused: boolean): {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  badge?: string;
} {
  switch (routeName) {
    case 'dashboard':
      return {
        icon: isFocused ? 'home' : 'home-outline',
        label: 'Accueil',
        color: isFocused ? '#06B6D4' : Colors.textMuted,
      };
    case 'agents':
      return {
        icon: isFocused ? 'leaf' : 'leaf-outline',
        label: 'Exploitations',
        color: isFocused ? '#06B6D4' : Colors.textMuted,
      };
    case 'reports':
      return {
        icon: isFocused ? 'notifications' : 'notifications-outline',
        label: 'Notifications',
        color: isFocused ? '#06B6D4' : Colors.textMuted,
        badge: '3',
      };
    case 'profile':
      return {
        icon: isFocused ? 'person-circle' : 'person-circle-outline',
        label: 'Profil',
        color: isFocused ? '#06B6D4' : Colors.textMuted,
      };
    default:
      return {
        icon: 'ellipse-outline',
        label: routeName,
        color: Colors.textMuted,
      };
  }
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="agents" />
      <Tabs.Screen name="chat" />
      <Tabs.Screen name="reports" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const tabStyles = StyleSheet.create({
  container: {
    backgroundColor: '#111118',
    borderTopWidth: 1,
    borderTopColor: 'rgba(30, 30, 46, 0.8)',
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingTop: 10,
    paddingBottom: 6,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
    minHeight: 48,
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  tabLabel: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: '#06B6D4',
  },
  centerTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 16,
    minHeight: 48,
  },
  centerTabPress: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  auraLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  floatingButtonWrapper: {
    position: 'absolute',
    top: -28,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  floatingButton: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingButtonRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2.5,
    borderColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    boxShadow: '0 0 16px rgba(124, 58, 237, 0.4)',
  },
  floatingButtonInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#1A1A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
