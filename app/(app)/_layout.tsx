import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useStreakStore } from '@/src/store/streak-store';
import { theme } from '@/src/theme';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({ name, focused }: { name: IoniconsName; focused: boolean }) {
  return (
    <Ionicons
      name={name}
      size={22}
      color={focused ? theme.colors.primary : '#555555'}
    />
  );
}

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', gap: 3 }}>
      <Text style={{ fontSize: 10, color: focused ? theme.colors.primary : '#555555', lineHeight: 12 }}>
        {label}
      </Text>
      {focused && (
        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: theme.colors.primary }} />
      )}
    </View>
  );
}

export default function AppLayout() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    useStreakStore.getState().checkStreak();
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('antynuda_onboarding_done')
      .then((val) => {
        const done = val === 'true';
        setOnboardingDone(done);
        if (!done) router.replace('/onboarding' as never);
      })
      .catch(() => router.replace('/onboarding' as never))
      .finally(() => setReady(true));
  }, []);

  if (!ready || !onboardingDone) return null;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1C1C1C',
          borderTopColor: '#2A2A2E',
          borderTopWidth: 0.5,
          height: 70,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: '#555555',
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: 'Dom',
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label="Dom" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="(discover)"
        options={{
          title: 'Odkryj',
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'sparkles' : 'sparkles-outline'} focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label="Odkryj" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="(history)"
        options={{
          title: 'Historia',
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'time' : 'time-outline'} focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label="Historia" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="(profile)"
        options={{
          title: 'Profil',
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label="Profil" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
