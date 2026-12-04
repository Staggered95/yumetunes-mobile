import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{ headerShown: false }}
      tabBar={() => null}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="artists" />
      <Tabs.Screen name="animes" />
      <Tabs.Screen name="library" />
    </Tabs>
  );
}