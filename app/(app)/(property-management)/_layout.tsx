import { Stack } from "expo-router";

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function PropertyManagementLayout() {
  const colorScheme = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerTitleAlign: "center",
        headerTintColor: Colors[colorScheme ?? "light"].tint,
        headerStyle: {
          backgroundColor: Colors[colorScheme ?? "light"].background,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Properties",
          headerLeft: () => null,
        }}
      />

      <Stack.Screen
        name="[propertyId]"
        options={{
          title: "Overview",
          presentation: "card",
          headerShown: false,
        }}
      />
    </Stack>
  );
}
