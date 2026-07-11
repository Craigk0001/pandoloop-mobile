import { Tabs } from "expo-router";

import { HapticTab } from "@/components/haptic-tab";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

export default function AppLayout() {
  const colorScheme = useColorScheme() ?? "light";
  console.log("[AppLayout]");
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tabIconSelected,
        tabBarInactiveTintColor: Colors[colorScheme].tabIconDefault,
        tabBarStyle: {
          backgroundColor: Colors[colorScheme].background,
          borderTopColor: colorScheme === "dark" ? "#333" : "#ddd",
          height: 50,
          paddingBottom: 0,
        },
        headerShown: false,
        headerTitleAlign: "center",
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 size={24} name="home" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(property-management)"
        options={{
          title: "Properties",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 size={24} name="search-location" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(key-management)"
        options={{
          title: "Keys",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 size={24} name="key" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 size={24} name="user" color={color} />
          ),
        }}
      />
    </Tabs>
  );
  // return !isLoggedIn ? <Redirect  href="/login"/> : <Slot/>
}

// import { Text } from 'react-native';

// console.log('LAYOUT FILE LOADED');

// export default function RootLayout() {
//   console.log('ROOT LAYOUT RENDER');
//   return <Text>Hello from layout</Text>;
// }
