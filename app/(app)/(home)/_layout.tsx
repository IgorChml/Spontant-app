import Stack from 'expo-router/stack';

export default function HomeStack() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerBlurEffect: 'systemMaterial',
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="activity"
        options={{ title: 'Aktywność', headerLargeTitle: false }}
      />
      <Stack.Screen name="challenge-landing" options={{ headerShown: false }} />
      <Stack.Screen name="completion" options={{ headerShown: false }} />
    </Stack>
  );
}
