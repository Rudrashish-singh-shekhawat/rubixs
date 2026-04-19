import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#05080f', borderTopColor: '#1f2937' },
        tabBarActiveTintColor: '#7bc0ff',
        tabBarInactiveTintColor: '#7082a8',
      }}>
      <Tabs.Screen name="index" options={{ title: 'Cube' }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore' }} />
    </Tabs>
  );
}
